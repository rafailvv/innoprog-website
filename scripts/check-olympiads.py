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
DISCOVERY = 'https://schoolvector.ru/olimpiady/informatika/'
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


def extract(html, url=''):
    if url == DISCOVERY:
        return sorted(set(re.findall(r'href="(/olimpiada/\d+-[^"]+/)"', html)))
    parser = VisibleText()
    parser.feed(html)
    text = ' '.join(' '.join(parser.text).lower().split())
    if url.startswith('https://edu.mipt.ru/'):
        # The feedback form prints the current time, unrelated to the competition.
        text = re.sub(r'дата/время: [0-9.]+ [0-9:]+ текущая страница:', '', text)
    if url.startswith('https://siriusolymp.ru/school2026/'):
        # A swap between groups leaves the set of calendar dates unchanged.
        if url.endswith('/about'):
            regions = re.search(r'распределение субъектов рф на группы регионов (.*?) график проведения школьного этапа', text)
            rows = re.findall(r'информатика \([^;)]+\);[^;]+(?:;\d+ [а-я]+){4}', text)
            return ([regions[1]] if regions else []) + list(dict.fromkeys(rows))
        limits = re.search(r'максимальное количество баллов ((?:[0-9—–-]+ \d+ \d+ ?)+)', text)
        materials = re.findall(r'классlink=(https://[^; ]+)', text)
        return ([limits[1].strip()] if limits else []) + materials
    if 'что когда' in text:
        text = text.split('что когда', 1)[1].split('расписание 2025', 1)[0].split('документы')[0]
        return [text[:850]]
    return sorted(set(DATES.findall(text)))


# Some interdisciplinary profiles mention IT among many areas of study.
# Review them separately instead of advertising them as programming contests.
RELATED_ONLY = {
    (6, 'инженерные науки'), (12, 'образование и педагогика'),
    (17, 'финансовая безопасность'), (26, 'предпрофессиональная'),
    (32, 'академический рисунок, живопись, композиция, история искусства и культуры'),
    (32, 'технический рисунок и декоративная композиция'),
    (39, 'инженерное дело'), (39, 'компьютерное моделирование и графика'),
}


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
            rows[number, cells[-3]] = int(cells[-1]), cells[-2]
    return rows


def relevant(profile, subjects):
    return bool(re.search('информатик|компьютерные и информационные науки', subjects)
                or re.search('информатик|программи|компьютер|искусственный интеллект|робототе|'
                             'большие данные|информационн|разработка', profile))


def scan(item):
    url, schedule = item
    time.sleep(0.35)
    result = subprocess.run(['curl', '--proto', '=https', '-fsSL',
                             '--retry', '2', '--retry-delay', '1', '--max-time', '25',
                             '--max-filesize', '45000000', url],
                            capture_output=True)
    if result.returncode or not result.stdout:
        return url, None, result.stderr.decode(errors='replace').strip() or 'empty response'
    if (url.endswith('.pdf') or 'sirius.online/smt-portal/content/_image/' in url) and b'%PDF-' not in result.stdout[:512]:
        return url, None, 'expected PDF'
    if 'Вы не робот?'.encode() in result.stdout[:10000]:
        return url, None, 'verification page returned instead of content'
    if schedule and not result.stdout.startswith((b'%PDF', b'\x89PNG', b'PK\x03\x04', b'\xff\xd8')):
        raw = result.stdout
        try:
            html = raw.decode()
        except UnicodeDecodeError:
            html = raw.decode('cp1251', errors='replace')
        return url, registry_rows(html) if url == REGISTRY else extract(html, url), None
    return url, [], None


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--snapshot', type=Path, help='Write a candidate for manual review')
    parser.add_argument('--archives', action='store_true', help='Check historical event links too')
    args = parser.parse_args()
    urls = {REGISTRY: True, DISCOVERY: True}
    entries = json.loads(DATA.read_text())
    for entry in entries:
        for key in ('site', 'calendar', 'extra', 'archive', 'register', 'sample'):
            url = entry.get(key)
            if url:
                urls[url] = urls.get(url, False) or key in ('site', 'calendar', 'extra')
        for key in ('regions', 'resources'):
            for link in entry.get(key, []):
                urls.setdefault(link['url'], False)
    school = json.loads((DATA.parent / 'sirius.json').read_text())
    urls[school['source']] = True
    for profile in school['profiles'].values():
        urls[profile['source']] = True
        for record in profile['records']:
            for url in record['pdf']:
                urls[url] = False
    # Also monitor the order, reviews, and optionally each archive event link.
    for source in ('catalog.ts', 'difficulty.ts'):
        for link in re.findall(r'"(https://[^"]+)"', (DATA.parent / source).read_text()):
            urls.setdefault(link, False)
    if args.archives:
        entries_by_slug = {e['slug']: e for e in entries}
        for year, rows in json.loads((DATA.parent / 'history.json').read_text()).items():
            for slug, _, _, _, event in rows:
                url = entries_by_slug[slug]['calendar'] + f'/events/{event}?year={year}'
                urls.setdefault(url, False)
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
                expected = {}
                for entry in entries:
                    if not entry['level']:
                        continue
                    key = (entry['number'], entry['profile'])
                    if expected.setdefault(key, entry['level']) != entry['level']:
                        print('DUPLICATE LEVEL MISMATCH', key)
                        changes += 1
                for key, level in expected.items():
                    if dates.get(key, (None,))[0] != level:
                        print('LEVEL', key, level, '->', dates.get(key))
                        changes += 1
                for key in dates.keys() - expected.keys():
                    if key not in RELATED_ONLY and relevant(key[1], dates[key][1]):
                        print('NEW PROFILE', key, dates[key])
                        changes += 1
                print('Registry profiles checked:', len(expected), 'of', len(dates), 'distinct rows')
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
