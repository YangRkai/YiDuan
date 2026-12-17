"""Assemble numbered OCR text files into browser assets, without the source scans."""
import argparse
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FOOTER = re.compile(r'^\s*[高髙][岛島]易[断斷斬]\s*[0-9]+\s*[占佔][断斷]破[解觧]\s*$')
FOOTER_TITLE = re.compile(r'^[高髙][岛島]易[断斷斬]$')
FOOTER_SERIES = re.compile(r'^[占佔][断斷]破[解觧]$')


def read_page(source):
    lines = [line.strip() for line in source.read_text(encoding='utf-8').splitlines() if line.strip()]
    clean = []
    i = 0
    while i < len(lines):
        line = lines[i]
        if (i + 2 < len(lines) and lines[i + 1].isdigit()
                and ((FOOTER_TITLE.fullmatch(line) and FOOTER_SERIES.fullmatch(lines[i + 2]))
                     or (FOOTER_SERIES.fullmatch(line) and FOOTER_TITLE.fullmatch(lines[i + 2])))):
            i += 3
            continue
        if not FOOTER.fullmatch(line):
            clean.append(line)
        i += 1
    return '\n'.join(clean)


def build(source):
    ranges = json.loads((ROOT / 'docs/book-pages.json').read_text(encoding='utf-8'))
    chapters = {}
    for key, section in ranges.items():
        chapter = []
        for index in range(section['start'], section['end'] + 1):
            text = read_page(source / f'{index}.txt')
            if len(text) < 30:
                raise ValueError(f'Incomplete OCR on PDF page {index}')
            chapter.append([section['printedStart'] + index - section['start'], text])
        chapters[key] = chapter

    # Small standalone JavaScript assets also work when opening index.html from disk.
    for start in range(1, 65, 4):
        group = {str(i): chapters[str(i)] for i in range(start, start + 4)}
        target = ROOT / 'dist' / f'transcript-{start:02d}.js'
        payload = json.dumps(group, ensure_ascii=False, separators=(',', ':'))
        target.write_text(
            f'Object.assign(globalThis.YiDuanTranscript ??= {{}}, {payload});\n',
            encoding='utf-8',
        )


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path, help='Directory of numbered OCR .txt files')
    build(parser.parse_args().source)
