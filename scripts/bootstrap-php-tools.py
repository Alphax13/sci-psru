"""Developer-only Windows PHP tools in ignored .tools; no system installation."""
from pathlib import Path
import urllib.request
import hashlib
import json
import zipfile

root = Path(__file__).resolve().parent.parent / ".tools"
root.mkdir(exist_ok=True)
release = json.load(urllib.request.urlopen("https://windows.php.net/downloads/releases/releases.json"))["8.3"]["nts-vs16-x64"]["zip"]
payload = urllib.request.urlopen("https://windows.php.net/downloads/releases/" + release["path"]).read()
if hashlib.sha256(payload).hexdigest() != release["sha256"]:
    raise RuntimeError("PHP checksum mismatch")
archive = root / "php.zip"
archive.write_bytes(payload)
with zipfile.ZipFile(archive) as package:
    package.extractall(root / "php")
(root / "php/php.ini").write_text('extension_dir="ext"\nextension=curl\nextension=fileinfo\nextension=gd\nextension=mbstring\nextension=openssl\nextension=pdo_mysql\nextension=pdo_sqlite\nextension=sqlite3\nextension=zip\n', encoding="utf8")
composer = urllib.request.urlopen("https://getcomposer.org/composer-stable.phar").read()
expected = urllib.request.urlopen("https://getcomposer.org/composer-stable.phar.sha256sum").read().decode().split()[0]
if hashlib.sha256(composer).hexdigest() != expected:
    raise RuntimeError("Composer checksum mismatch")
(root / "composer.phar").write_bytes(composer)
print("Developer PHP and Composer verified in .tools")
