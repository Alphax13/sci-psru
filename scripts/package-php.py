"""ETMS-style file-only deployment: static UI + Laravel/vendor + public entry + SQL."""
from pathlib import Path
import shutil, json, hashlib, subprocess, os, tempfile, zipfile
root=Path(__file__).resolve().parent.parent
php=os.environ.get('PHP_BINARY') or (str(root/'.tools/php/php.exe') if os.name=='nt' else 'php')
composer=os.environ.get('COMPOSER_PHAR') or str(root/'.tools/composer.phar')
out=root/'deploy/science-psru'
if out.exists():
    if not out.resolve().is_relative_to(root.resolve()):raise RuntimeError('Unsafe output')
    shutil.rmtree(out)
out.mkdir(parents=True)
backend=out/'sci-api'
def ignore(path,names):
    return [n for n in names if n in ('vendor','node_modules','.git','.next','tests','dev.sqlite','database.sqlite','test-results','phpunit.xml','auth.json','package.json','vite.config.js') or n.startswith('.phpunit') or (n.startswith('.env') and n!='.env.example') or n.endswith(('.sqlite','.sqlite-shm','.sqlite-wal'))]
shutil.copytree(root/'backend',backend,ignore=ignore)
for directory in ['storage','bootstrap/cache']:
    target=backend/directory
    if target.exists():shutil.rmtree(target)
for directory in ['storage/app/private/media','storage/framework/cache/data','storage/framework/sessions','storage/framework/views','storage/logs','bootstrap/cache']:(backend/directory).mkdir(parents=True,exist_ok=True)
command=([php,composer] if Path(composer).is_file() else ['composer'])+['install','--no-dev','--prefer-dist','--optimize-autoloader','--no-scripts','--no-interaction']
subprocess.run(command,cwd=backend,check=True)
subprocess.run([php,'artisan','package:discover','--ansi'],cwd=backend,check=True)
# Drop machine-specific generated caches. Composer autoload/vendor are portable PHP.
for file in (backend/'bootstrap/cache').glob('*.php'):file.unlink()
frontend=out/'website'
shutil.copytree(root/'frontend/out',frontend)
public=out/'public-sci-api';public.mkdir()
(public/'index.php').write_text("<?php\ndefine('LARAVEL_START', microtime(true));\nrequire dirname(__DIR__,2).'/sci-api/vendor/autoload.php';\n(require_once dirname(__DIR__,2).'/sci-api/bootstrap/app.php')->handleRequest(Illuminate\\Http\\Request::capture());\n",encoding='utf8')
(public/'.htaccess').write_text('Options -Indexes -MultiViews\n<IfModule mod_rewrite.c>\nRewriteEngine On\nRewriteBase /sci-api/\nRewriteCond %{REQUEST_FILENAME} !-d\nRewriteCond %{REQUEST_FILENAME} !-f\nRewriteRule ^ index.php [L]\n</IfModule>\n',encoding='utf8')
shutil.copyfile(backend/'.env.example',out/'.env.example')
seed=json.loads((backend/'database/seed-data.json').read_text(encoding='utf8'))
def lit(value):
    if value is None:return 'NULL'
    if isinstance(value,(int,float)):return str(value)
    return 'CONVERT(0x'+str(value).encode('utf8').hex()+' USING utf8mb4)'
sql=(root/'backend/database/schema/mysql-schema.sql').read_text(encoding='utf8')+'\nSTART TRANSACTION;\n'
sql+='INSERT INTO faculty_settings(name,payload) VALUES (\'baseline\','+lit(json.dumps(seed['state'],ensure_ascii=False))+');\n'
for c in seed['categories']:sql+='INSERT INTO faculty_categories(id,name) VALUES ('+lit(c['id'])+','+lit(c['name'])+');\n'
for row in seed['content']:sql+='INSERT INTO faculty_content(section,code,payload,revision,created_at,updated_at) VALUES ('+lit(row['section'])+','+lit(row['code'])+','+lit(json.dumps(row['payload'],ensure_ascii=False))+',1,NOW(),NOW());\n'
sql+='COMMIT;\n'
(out/'database-initial.sql').write_text(sql,encoding='utf8')
guide='''SCI PSRU / ETMS-style upload map (NO SSH, NO NODE ON SERVER)
website/       -> /web/science/public_html/ (only after WordPress routing approval)
sci-api/       -> /web/science/sci-api/ (outside public_html)
public-sci-api/ -> /web/science/public_html/sci-api/
.env.example   -> copy as /web/science/sci-api/.env and set APP_KEY, admin hash, DB credentials
database-initial.sql -> phpMyAdmin import into a NEW EMPTY database, once only

Do not upload this entire outer directory into public_html.
Do not overwrite WordPress / ETMS or an existing database automatically.
Only website/ and public-sci-api/ are public. Never expose sci-api/.env/vendor/storage.
For existing Node CMS data, export/import the PRIVATE migration separately instead of baseline SQL.
No npm/composer/artisan commands are required on the server for initial file+SQL deployment.
Run cron only if automatic Facebook sync is enabled. See DEPLOYMENT.md.
'''
(out/'README-UPLOAD.txt').write_text(guide,encoding='utf8')
shutil.copyfile(root/'DEPLOYMENT.md',out/'DEPLOYMENT.md')
destination=root/'dist/sci-website-v2.zip';destination.parent.mkdir(exist_ok=True)
with zipfile.ZipFile(destination,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as archive:
    for path in sorted(out.rglob('*')):
        if path.is_dir():
            archive.write(path,path.relative_to(out).as_posix()+'/')
            continue
        if path.is_file():
            if path.is_symlink():raise RuntimeError('Symlink in package')
            if any(p.startswith('.env') and p!='.env.example' for p in path.relative_to(out).parts):raise RuntimeError('Secret env found')
            if any(p.startswith('.phpunit') for p in path.relative_to(out).parts):raise RuntimeError('Development cache found')
            archive.write(path,path.relative_to(out).as_posix())
with zipfile.ZipFile(destination) as archive:
    if archive.testzip():raise RuntimeError('ZIP integrity error')
    names=set(archive.namelist())
    for name in ['sci-api/storage/framework/sessions/','sci-api/storage/framework/views/','sci-api/storage/logs/','sci-api/bootstrap/cache/','website/index.html','public-sci-api/index.php']:
        if name not in names:raise RuntimeError('Missing runtime directory/file: '+name)
checksum=hashlib.sha256(destination.read_bytes()).hexdigest()
destination.with_suffix('.zip.sha256').write_text(checksum+'  '+destination.name+'\n',encoding='utf8')
print('Ready:',destination,'SHA256',checksum)
