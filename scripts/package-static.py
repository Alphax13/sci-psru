"""Package the static export under an isolated public_html directory; never overwrite WordPress files."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import hashlib
import json

root = Path(__file__).resolve().parent.parent
source = root / "out"
info = json.loads((source / "build-info.json").read_text(encoding="utf-8"))
if info.get("mode") != "static" or not (source / "index.html").is_file():
    raise RuntimeError("Run npm run build:static successfully first")
destination = root / "artifacts" / "sci-psru-public-html.zip"
destination.parent.mkdir(exist_ok=True)
with ZipFile(destination, "w", ZIP_DEFLATED, compresslevel=6) as archive:
    for path in sorted(source.rglob("*")):
        if path.is_symlink():
            raise RuntimeError("Symlinks are not permitted")
        if not path.is_file():
            continue
        if any(part.startswith(".env") or part in ("node_modules", ".git") for part in path.relative_to(source).parts):
            raise RuntimeError("Unexpected sensitive file")
        archive.write(path, "sci-v2-site/" + path.relative_to(source).as_posix())
with ZipFile(destination) as archive:
    if archive.testzip() is not None:
        raise RuntimeError("ZIP integrity check failed")
    if any(not name.startswith("sci-v2-site/") for name in archive.namelist()):
        raise RuntimeError("Package must not contain root WordPress files")
checksum = hashlib.sha256(destination.read_bytes()).hexdigest()
destination.with_suffix(".zip.sha256").write_text(checksum + "  " + destination.name + "\n", encoding="utf-8")
print(f"Created {destination.name}: {destination.stat().st_size} bytes; SHA256 {checksum}")
