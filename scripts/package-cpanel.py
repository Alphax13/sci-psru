"""Create a source-only cPanel ZIP. Build on Linux after extracting it."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import hashlib
import argparse

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--web-apps", action="store_true", help="Put package.json at ZIP root for Meridian framework detection")
options = parser.parse_args()

root = Path(__file__).resolve().parent.parent
destination = root / "artifacts" / ("sci-psru-v2-web-apps.zip" if options.web_apps else "sci-psru-v2-cpanel-source.zip")
files = []
for directory in ("src", "public", "scripts", "tests"):
    for path in (root / directory).rglob("*"):
        if path.is_symlink():
            raise RuntimeError("Symlinks are not permitted in the upload package")
        if not path.is_file():
            continue
        relative = path.relative_to(root)
        if any(part.startswith(".") or part in ("__pycache__", "node_modules") for part in relative.parts):
            continue
        if path.name.endswith((".pyc", ".tsbuildinfo")):
            continue
        files.append(path)
for name in ("app.js", "package.json", "package-lock.json", "next.config.ts", "next-env.d.ts", "tsconfig.json", "postcss.config.mjs", "eslint.config.mjs", "playwright.config.ts", ".env.example", ".gitignore", "README.md"):
    path = root / name
    if not path.is_file() or path.is_symlink():
        raise RuntimeError(f"Missing or unsafe source file: {name}")
    files.append(path)
files.extend(path for path in (root / "docs").glob("*.md") if not path.is_symlink())
destination.parent.mkdir(exist_ok=True)
with ZipFile(destination, "w", compression=ZIP_DEFLATED, compresslevel=6) as archive:
    for path in sorted(set(files)):
        archive.write(path, ("" if options.web_apps else "sci-psru-v2/") + path.relative_to(root).as_posix())
with ZipFile(destination) as archive:
    names = archive.namelist()
    if archive.testzip() is not None:
        raise RuntimeError("ZIP integrity check failed")
    for name in names:
        parts = name.split("/")
        if any(part in ("node_modules", ".next", ".git", "artifacts") or (part.startswith(".env") and part != ".env.example") for part in parts):
            raise RuntimeError("Excluded build or environment file found in package")
checksum = hashlib.sha256(destination.read_bytes()).hexdigest()
destination.with_suffix(".zip.sha256").write_text(checksum + "  " + destination.name + "\n", encoding="utf-8")
print(f"Created {destination.name}: {len(names)} files, {destination.stat().st_size} bytes")
print(f"SHA256 {checksum}")
