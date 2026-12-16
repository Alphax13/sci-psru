"""Verify the extracted no-dev package in a temporary cPanel-like directory layout."""
from pathlib import Path
import os, tempfile, zipfile, shutil, subprocess, socket, time, json, urllib.request, urllib.error, base64
root=Path(__file__).resolve().parent.parent
php=os.environ.get('PHP_BINARY') or (str(root/'.tools/php/php.exe') if os.name=='nt' else 'php')
with tempfile.TemporaryDirectory(prefix='sci-php-package-') as temp:
    temp=Path(temp); incoming=temp/'incoming'; home=temp/'home';home.mkdir()
    with zipfile.ZipFile(root/'dist/sci-website-v2.zip') as archive:
        for name in archive.namelist():
            if not (incoming/name).resolve().is_relative_to(incoming.resolve()):raise RuntimeError('Unsafe ZIP entry')
        archive.extractall(incoming)
    shutil.move(str(incoming/'sci-api'),home/'sci-api')
    shutil.move(str(incoming/'website'),home/'public_html')
    shutil.move(str(incoming/'public-sci-api'),home/'public_html/sci-api')
    database=temp/'test.sqlite';database.touch()
    env={**os.environ,'APP_ENV':'production','APP_DEBUG':'false','APP_KEY':'base64:'+base64.b64encode(os.urandom(32)).decode(),'DB_CONNECTION':'sqlite','DB_DATABASE':str(database),'SESSION_DRIVER':'file','CACHE_STORE':'file','QUEUE_CONNECTION':'sync','CMS_PUBLIC_PREFIX':'/sci-api'}
    env['WORDPRESS_NEWS_ENABLED']='false'
    for args in [['migrate','--force'],['db:seed','--class=FacultySeeder','--force']]:
        subprocess.run([php,'artisan',*args],cwd=home/'sci-api',env=env,check=True,stdout=subprocess.DEVNULL)
    router=temp/'router.php'
    entry=str(home/'public_html/sci-api/index.php').replace('\\','/')
    router.write_text("<?php if(str_starts_with(parse_url($_SERVER['REQUEST_URI'],PHP_URL_PATH),'/sci-api/')) { $_SERVER['SCRIPT_NAME']='/sci-api/index.php'; $_SERVER['PHP_SELF']='/sci-api/index.php'; $_SERVER['SCRIPT_FILENAME']="+repr(entry)+"; require "+repr(entry)+"; return; } return false;",encoding='utf8')
    with socket.socket() as listener:listener.bind(('127.0.0.1',0));port=listener.getsockname()[1]
    with (temp/'server.log').open('w') as logs:
        server=subprocess.Popen([php,'-S','127.0.0.1:'+str(port),'-t',str(home/'public_html'),str(router)],env=env,stdout=logs,stderr=logs)
        try:
            url='http://127.0.0.1:'+str(port)
            for _ in range(80):
                try:
                    with urllib.request.urlopen(url+'/sci-api/api/v1/health',timeout=2) as r:
                        if r.status==200:break
                except (OSError,urllib.error.HTTPError):time.sleep(.2)
            else:raise RuntimeError('Extracted PHP package did not start')
            for path in ['/','/admin/','/news/','/research/','/programs/chemistry/','/images/faculty-logo.png','/robots.txt','/sitemap.xml','/sci-api/api/v1/site','/sci-api/api/v1/sitemap.xml']:
                with urllib.request.urlopen(url+path,timeout=10) as response:
                    if response.status!=200:raise RuntimeError('Package route failed: '+path)
            with urllib.request.urlopen(url+'/sci-api/api/v1/site') as response:
                state=json.load(response)
                if len(state['programs']['items'])!=12 or state['news']['items']:raise RuntimeError('Package seed contract failed')
            print('Extracted PHP package: no-dev vendor, cPanel public/private paths, DB, API, static pages/assets/SEO passed')
        finally:server.terminate();server.wait(timeout=10)
