#!/usr/bin/env python3
"""Package the Foundry module from repository root, never including source/dev files."""
import json
import pathlib
import sys
import zipfile

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUTPUT = ROOT / 'dist'
MANIFEST = ROOT / 'module.json'
EXPECTED_ID = 'simple-weather-night-city'
DIRECTORIES = ('scripts', 'styles', 'templates', 'lang', 'sounds', 'assets', 'images', 'icons', 'packs')
OPTIONAL_FILES = ('README.md', 'LICENSE', 'LICENSE.md', 'CHANGELOG.md')


def main():
    if not MANIFEST.is_file():
        sys.exit('ERROR: module.json is missing from the repository root')
    module = json.loads(MANIFEST.read_text(encoding='utf-8'))
    if module.get('id') != EXPECTED_ID:
        sys.exit(f'ERROR: module id must be {EXPECTED_ID}')
    version = str(module.get('version', ''))
    if not version or any(c not in '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ.-' for c in version):
        sys.exit('ERROR: invalid module version')
    release = f'https://github.com/balmiervegasloungeact/foundry-simple-weather-night-city/releases/download/{version}/simple-weather-night-city.zip'
    stable = 'https://raw.githubusercontent.com/balmiervegasloungeact/foundry-simple-weather-night-city/main/module.json'
    if module.get('download') != release:
        sys.exit(f'ERROR: module.json download must be {release}')
    if module.get('manifest') != stable:
        sys.exit(f'ERROR: module.json manifest must be {stable}')
    if not module.get('esmodules') and not module.get('scripts'):
        sys.exit('ERROR: no script entry point')
    for entry in [*module.get('esmodules', []), *module.get('scripts', []), *module.get('styles', [])]:
        if not (ROOT / entry).is_file():
            sys.exit(f'ERROR: manifest references missing file: {entry}')
    files = [MANIFEST]
    files += [ROOT / x for x in OPTIONAL_FILES if (ROOT / x).is_file()]
    for directory in DIRECTORIES:
        folder = ROOT / directory
        if folder.is_dir():
            files.extend(f for f in folder.rglob('*') if f.is_file() and not f.is_symlink() and not any(part.startswith('.') for part in f.relative_to(ROOT).parts))
    OUTPUT.mkdir(exist_ok=True)
    path = OUTPUT / 'simple-weather-night-city.zip'
    with zipfile.ZipFile(path, 'w', zipfile.ZIP_DEFLATED) as archive:
        for file in sorted(files):
            archive.write(file, file.relative_to(ROOT).as_posix())
    with zipfile.ZipFile(path) as archive:
        bad = archive.testzip()
        if bad:
            sys.exit(f'ERROR: ZIP integrity check failed: {bad}')
        if 'module.json' not in archive.namelist():
            sys.exit('ERROR: module.json missing from ZIP root')
    print(f'Built {path.name} with {len(files)} files for version {version}')


if __name__ == '__main__':
    main()
