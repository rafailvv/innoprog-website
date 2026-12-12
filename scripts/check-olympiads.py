"""Read-only public schedule and link check. Never overwrite editorial facts."""
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from pathlib import Path
import argparse
import difflib
import json
import re
import subprocess
import sys
import time

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'src/app/olympiads/data.json'
BASE = ROOT / 'scripts/olympiad-dates.json'
REGISTRY = 'https://rsr-olymp.ru/'


class VisibleText(HTMLParser):
    def __init__(self):
        super().__init__()
        self.skip = False
        self.text = []

    def handle_starttag(self, tag, attrs):
        if tag in ('script', 'style', 'svg'):
            self.skip = True

    def handle_endtag(self, tag):
        if tag in ('script', 'style', 'svg'):
            self.skip = False

    def handle_data(self, data):
        if not self.skip:
            self.text.append(data)


DATES = re.compile(
    r'\b(?:[0-3]?\d\s*(?:(?:\.\.\.|[–—-])\s*[0-3]?\d\s*)?'
    r'(?:янв|фев|мар|апр|ма[йя]|июн|июл|авг|сен|окт|ноя|дек)[а-я]*'
    r'(?:\s*202[67])?|\d{1,2}[./]\d{1,2}[./](?:20)?2[67]|'
    r'202[67]-\d\d-\d\d|\d{1,2}:\d{2})\b', re.I)


def extract(html):
    parser = VisibleText()
    parser.feed(html)
    text = ' '.join(' '.join(parser.text).lower().split())
    if 'что когда' in text:
        text = text.split('что когда', 1)[1].split('расписание 2025', 1)[0].split('документы')[0]
        return [text[:850]]
    return sorted(set(DATES.findall(text)))


def registry_rows(html):
    # The number and title span all rows of an olympiad. The remaining
    # columns are profile, subjects and level, including on continuation rows.
    rows = {}
    number = None
    for row in re.findall(r'<tr\b[^>]*>(.*?)</tr>', html, re.I | re.S):
        cells = []
        for source in re.findall(r'<td\b[^>]*>(.*?)</td>', row, re.I | re.S):
            parser = VisibleText()
            parser.feed(source)
            cells.append(' '.join(' '.join(parser.text).lower().split()))
        if len(cells) == 5 and cells[0].isdigit():
            number = int(cells[0])
        if len(cells) in (3, 5) and number and cells[-1].isdigit():
            rows[number, cells[-3]] = int(cells[-1])
    return rows


def scan(item):
    url, schedule = item
    time.sleep(0.35)
    result = subprocess.run(['curl', '--proto', '=https', '-fsSL',
                             '--max-time', '20', '--max-filesize', '12000000', url],
                            capture_output=True)
    if result.returncode or not result.stdout:
        return url, None, result.stderr.decode(errors='replace').strip() or 'empty response'
    if url.endswith('.pdf') and b'%PDF-' not in result.stdout[:512]:
        return url, None, 'expected PDF'
    if schedule and not result.stdout.startswith(b'%PDF'):
        raw = result.stdout
        try:
            html = raw.decode()
        except UnicodeDecodeError:
            html = raw.decode('cp1251', errors='replace')
        return url, registry_rows(html) if url == REGISTRY else extract(html), None
    return url, [], None


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--snapshot', type=Path, help='Write a candidate for manual review')
    args = parser.parse_args()
    urls = {REGISTRY: True}
    entries = json.loads(DATA.read_text())
    for entry in entries:
        for key in ('site', 'calendar', 'extra', 'archive', 'register', 'sample'):
            url = entry.get(key)
            if url:
                urls[url] = urls.get(url, False) or key in ('site', 'calendar', 'extra')
    old = json.loads(BASE.read_text()) if BASE.exists() else {}
    new = {}
    errors = changes = 0
    with ThreadPoolExecutor(4) as pool:
        for url, dates, error in pool.map(scan, urls.items()):
            if error:
                print('ERROR', url, error)
                errors += 1
                continue
            if url == REGISTRY:
                expected = {(e['number'], e['profile']): e['level'] for e in entries if e['level']}
                for key, level in expected.items():
                    if dates.get(key) != level:
                        print('LEVEL', key, level, '->', dates.get(key))
                        changes += 1
                for key in dates.keys() - expected.keys():
                    if key[1] in ('информатика', 'информатика и программирование'):
                        print('NEW PROFILE', key, dates[key])
                        changes += 1
                print('Registry profiles checked:', len(expected))
                continue
            if not urls[url]:
                continue
            new[url] = dates
            if not dates:
                print('MANUAL', url)
            if old.get(url) != dates:
                print('REVIEW', url)
                print('\n'.join(difflib.ndiff(old.get(url, []), dates)))
                changes += 1
    for url in old.keys() - urls.keys():
        print('REMOVED', url)
        changes += 1
    if args.snapshot:
        if args.snapshot.resolve() in (BASE, DATA):
            parser.error('Write the candidate outside the catalog and review before replacing')
        args.snapshot.write_text(json.dumps(new, ensure_ascii=False, indent=2) + '\n')
    print(f'{len(urls)} URLs, {errors} errors, {changes} changes')
    return 2 if errors else int(changes > 0)


if __name__ == '__main__':
    sys.exit(main())
