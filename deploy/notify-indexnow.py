"""Notify IndexNow of changes between two successful website releases."""

import argparse
import json
from pathlib import Path
from urllib.parse import urlsplit
from urllib.request import Request, urlopen
from xml.etree import ElementTree

HOST = "innoprog.ru"
ENDPOINT = "https://api.indexnow.org/indexnow"
KEY = "1e67a256420154f0032636e35548f85c"
KEY_URL = f"https://{HOST}/{KEY}.txt"
SITEMAP_NS = "{http://www.sitemaps.org/schemas/sitemap/0.9}"


def read_sitemap(path):
    root = ElementTree.parse(path).getroot()
    if root.tag != f"{SITEMAP_NS}urlset":
        raise ValueError(f"{path}: expected a sitemap URL set")
    urls = {}
    for entry in root.findall(f"{SITEMAP_NS}url"):
        url = entry.findtext(f"{SITEMAP_NS}loc", "").strip()
        parsed = urlsplit(url)
        if parsed.scheme != "https" or parsed.netloc != HOST or parsed.query or parsed.fragment:
            raise ValueError(f"{path}: unexpected sitemap URL {url!r}")
        if url in urls:
            raise ValueError(f"{path}: duplicate sitemap URL {url}")
        urls[url] = entry.findtext(f"{SITEMAP_NS}lastmod", "").strip()
    if not urls:
        raise ValueError(f"{path}: sitemap has no URLs")
    return urls


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("previous", type=Path)
    parser.add_argument("current", type=Path)
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    previous = read_sitemap(args.previous)
    current = read_sitemap(args.current)
    changes = sorted(url for url in previous.keys() | current.keys()
                     if previous.get(url) != current.get(url))
    if args.dry_run:
        for url in changes:
            print(url)
        return
    if not changes:
        print("IndexNow: no changed sitemap URLs")
        return

    with urlopen(KEY_URL, timeout=5) as response:
        if response.geturl() != KEY_URL or response.read(128).decode("utf-8").strip() != KEY:
            raise ValueError("the public IndexNow ownership file does not match")

    for start in range(0, len(changes), 10_000):
        batch = changes[start:start + 10_000]
        payload = {"host": HOST, "key": KEY, "keyLocation": KEY_URL, "urlList": batch}
        request = Request(ENDPOINT, data=json.dumps(payload).encode("utf-8"),
                          headers={"Content-Type": "application/json; charset=utf-8"})
        with urlopen(request, timeout=8) as response:
            if response.status not in (200, 202):
                raise ValueError(f"unexpected IndexNow status: {response.status}")
            print(f"IndexNow: {len(batch)} changed URLs accepted (HTTP {response.status})")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, ElementTree.ParseError) as error:
        raise SystemExit(f"IndexNow: {error}") from None
