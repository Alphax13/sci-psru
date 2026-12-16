"""Zip an already built/tested standalone folder; no enclosing directory."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import hashlib
import sys

source, target, extracted = (Path(value).resolve() for value in sys.argv[1:])
target.parent.mkdir(parents=True, exist_ok=True)
required = {"app.js", "server.js", "deployment.json", ".next/BUILD_ID",
            "src/lib/cms/schema.sql", ".env.example", "DEPLOYMENT.md", "package.json"}
files = []
for path in sorted(source.rglob("*")):
    if path.is_symlink():
        raise RuntimeError("Package must contain relocatable files, not symlinks")
    if not path.is_file():
        continue
    name = path.relative_to(source).as_posix()
    parts = name.split("/")
    if any((part.startswith(".env") and part != ".env.example") or
           part in (".git", "cache", "data", "tests", "test-results", "artifacts") or
           part.endswith((".sqlite", ".sqlite-wal", ".sqlite-shm", ".tsbuildinfo"))
           for part in parts):
        raise RuntimeError("Excluded secret/data/cache path in deployment: " + name)
    files.append((path, name))
names = {name for _, name in files}
if not required.issubset(names):
    raise RuntimeError("Incomplete deployment package: " + str(required - names))
if not any(name.startswith("public/") for name in names) or not any(name.startswith(".next/static/") for name in names):
    raise RuntimeError("Missing public or .next/static assets")
if not any(name.endswith(".node") for name in names):
    raise RuntimeError("Native runtime bindings were not traced")
with ZipFile(target, "w", compression=ZIP_DEFLATED, compresslevel=6) as archive:
    for path, name in files:
        archive.write(path, name)
with ZipFile(target) as archive:
    if archive.testzip() is not None:
        raise RuntimeError("ZIP integrity failed")
    for name in archive.namelist():
        if not (extracted / name).resolve().is_relative_to(extracted):
            raise RuntimeError("Unsafe ZIP entry")
    archive.extractall(extracted)
checksum = hashlib.sha256(target.read_bytes()).hexdigest()
target.with_suffix(".zip.sha256").write_text(checksum + "  " + target.name + "\n", encoding="utf-8")
print(f"ZIP verified: {len(files)} files, {target.stat().st_size} bytes; SHA256 {checksum}")
