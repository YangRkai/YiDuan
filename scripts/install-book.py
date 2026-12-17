#!/usr/bin/env python3
"""Validate the supported scan before installing a user-owned local PDF."""
import argparse
import hashlib
import json
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
EXPECTED = json.loads((ROOT / 'docs/pdf-source.json').read_text(encoding='utf-8'))['sha256']


def fingerprint(path):
    digest = hashlib.sha256()
    with path.open('rb') as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b''):
            digest.update(chunk)
    return digest.hexdigest()


def install(source, destination=ROOT / 'dist/pdf/book.pdf'):
    source, destination = Path(source).expanduser(), Path(destination)
    if fingerprint(source) != EXPECTED:
        raise ValueError('PDF fingerprint differs from the supported edition. See docs/BOOK.md. / 原书版本不匹配，请查看 docs/BOOK.md。')
    if destination.exists():
        if fingerprint(destination) == EXPECTED:
            return destination
        raise FileExistsError('Destination contains another PDF; keep a backup and move it manually first. / 目标已有其他 PDF，请先自行备份移走。')
    destination.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(source, destination)
    return destination


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('pdf', type=Path)
    args = parser.parse_args()
    try:
        result = install(args.pdf)
    except (OSError, ValueError) as error:
        parser.exit(1, f'{error}\n')
    print(f'Installed locally / 已安装到本机: {result}')
