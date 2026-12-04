#!/usr/bin/env python3
"""Fetch the unchanged upstream Simple Weather v1.20.2 sound assets during GitHub Actions builds."""
import io
import pathlib
import urllib.request
import zipfile

ROOT = pathlib.Path(__file__).resolve().parents[1]
SOUNDS = ROOT / 'sounds'
URL = 'https://github.com/dovrosenberg/foundry-simple-weather/archive/refs/tags/v1.20.2.zip'
SOUNDS.mkdir(exist_ok=True)
if len(list(SOUNDS.glob('*.ogg'))) >= 10:
    print('Sound assets already present; no download necessary')
else:
    with urllib.request.urlopen(URL, timeout=120) as response:
        payload = response.read()
    with zipfile.ZipFile(io.BytesIO(payload)) as archive:
        names = [n for n in archive.namelist() if '/sounds/' in n and n.endswith('.ogg')]
        if len(names) < 10:
            raise RuntimeError('Upstream archive is missing expected sound assets')
        for name in names:
            destination = SOUNDS / pathlib.PurePosixPath(name).name
            destination.write_bytes(archive.read(name))
    print(f'Restored {len(names)} upstream sound assets')
