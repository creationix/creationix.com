"""Run with python3 check.py. Set SITE to check a running Revision preview too."""
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, urlopen
from xml.etree import ElementTree
from email.utils import parsedate_to_datetime
import json
import os
import re

root = Path(__file__).resolve().parent
assert json.loads((root / 'revision-config.json').read_text()) == {'root': 'site'}
site = root / 'site'
assert not list(site.rglob('*.csv'))
feed = (site / 'rss/index.xml').read_bytes()
items = ElementTree.fromstring(feed).findall('./channel/item')
archive = {
    'solar-powered-workstation': 'f9d321fe-a6dc-4e53-abad-6b3e5f87bbfe',
    'moving-from-the-city-to-the-country': '073da671-831d-44d9-98a7-031e998866bf',
}
for slug, guid in archive.items():
    item, = [it for it in items if it.findtext('guid') == guid]
    assert item.findtext('link') == f'https://creationix.com/{slug}/'
    published = parsedate_to_datetime(item.findtext('pubDate')).strftime('%Y-%m-%dT%H:%M:%SZ')
    assert 'published: ' + published in (site / slug / 'index.md').read_text()
    assert f'url=/{slug}/' in (site / slug / 'amp/index.html').read_text()

paths = set()
for file in site.rglob('*'):
    if not file.is_file() or file.suffix not in ('.html', '.md'):
        continue
    path = '/' + str(file.parent.relative_to(site)).strip('.')
    path = path.rstrip('/') + '/'
    if file.name == 'index.md':
        paths.add(path)
    for href in re.findall(r'(?:href="|src="|\]\()(/[^")]+)', file.read_text()):
        link = urlsplit(urljoin(path, href)).path
        target = site / link.lstrip('/')
        if link.endswith('/'):
            target /= 'index.md'
        assert target.is_file(), (file, link)
        paths.add(link)
print('Archive IDs, dates and local links OK')

if origin := os.environ.get('SITE'):
    for path in sorted(paths | {'/rss/', '/.well-known/nostr.json'}):
        req = Request(urljoin(origin, path), headers={'Accept': 'text/html'})
        with urlopen(req, timeout=10) as response:
            assert response.status == 200, path
            if path == '/rss/':
                assert 'xml' in response.headers.get_content_type()
                assert response.read() == feed
            elif path.endswith('/'):
                assert b'<h1>' in response.read(), path
    print('Revision routes and feed OK')
