#!/usr/bin/env python3
"""Verify generated URLs, localized metadata, and protected legacy routes."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import unquote, urlsplit
from xml.etree import ElementTree as ET
import json
import subprocess

from build_site import ROOT, render
from site_components import MARKETING, ORIGIN, UTILITIES, Page


class Document(HTMLParser):
    def __init__(self, source):
        super().__init__(convert_charrefs=True)
        self.tags = []
        self.feed(source)

    def handle_starttag(self, tag, attrs):
        self.tags.append((tag, dict(attrs)))

    def select(self, name):
        return [attrs for tag, attrs in self.tags if tag == name]

    def ids(self):
        return [attrs['id'] for _, attrs in self.tags if 'id' in attrs]


def local_path(current, href):
    if href.startswith(ORIGIN):
        return ROOT / unquote(urlsplit(href.removeprefix(ORIGIN)).path)
    path = urlsplit(href)
    if path.scheme or path.netloc:
        return None
    return current.parent / unquote(path.path) if path.path else current


def verify():
    expected = set()
    cache = {}
    descriptions = set()
    price = json.loads((ROOT / 'content/subscription.json').read_text())
    checked = 0
    for locale in ('ar', 'en'):
        directory = ROOT / 'content' / locale
        copy = json.loads((directory / 'marketing.json').read_text())
        for slug in (*MARKETING, *UTILITIES):
            page = Page(locale, slug, copy)
            path = ROOT / ('en' if locale == 'en' else '') / slug / 'index.html'
            output = path.read_text()
            assert output == render(page, directory, price), f'Stale generated page: {path}'
            doc = Document(output)
            cache[path.resolve()] = doc
            assert len(doc.select('h1')) == 1 and len(doc.select('main')) == 1, path
            ids = doc.ids()
            assert len(ids) == len(set(ids)), f'Duplicate anchors in {path}'
            assert doc.select('html')[0] == {'lang': locale, 'dir': 'rtl' if locale == 'ar' else 'ltr'}, path
            meta = {a.get('name', a.get('property')): a.get('content') for a in doc.select('meta')}
            desc = meta['description']
            assert desc and desc not in descriptions, f'Missing or repeated description on {path}'
            descriptions.add(desc)
            assert meta['og:url'] == page.canonical(), path
            image = local_path(path, meta['og:image'])
            assert image and image.is_file(), f'Missing sharing preview: {image}'
            assert meta['og:image:width'] == '1200' and meta['og:image:height'] == '630'
            links = doc.select('link')
            assert [a['href'] for a in links if a.get('rel') == 'canonical'] == [page.canonical()]
            alternates = {a['hreflang']: a['href'] for a in links if a.get('rel') == 'alternate'}
            assert alternates == {'ar': page.canonical('ar'), 'en': page.canonical('en'), 'x-default': page.canonical('ar')}
            expected.add(page.canonical())
    for path, doc in list(cache.items()):
        for tag, attrs in doc.tags:
            for name in ('href', 'src'):
                href = attrs.get(name)
                if not href or (target := local_path(path, href)) is None:
                    continue
                target = target.resolve()
                if target.is_dir():
                    target /= 'index.html'
                assert target.is_relative_to(ROOT) and target.is_file(), f'Broken {tag} link {href} on {path}'
                fragment = unquote(urlsplit(href).fragment)
                if fragment and target.suffix == '.html':
                    if target not in cache:
                        cache[target] = Document(target.read_text())
                    assert fragment in cache[target].ids(), f'Broken anchor {href} on {path}'
                checked += 1
    sitemap = ET.parse(ROOT / 'sitemap.xml')
    namespace = {'s': 'http://www.sitemaps.org/schemas/sitemap/0.9'}
    assert {node.text for node in sitemap.findall('.//s:loc', namespace)} == expected
    assert ORIGIN + 'sitemap.xml' in (ROOT / 'robots.txt').read_text()
    languages = []
    for locale in ('ar', 'en'):
        groups = json.loads((ROOT / 'content' / locale / 'feature-guide.json').read_text())
        languages.append([topic['id'] for group in groups for topic in group['topics']])
    assert languages[0] == languages[1] and len(languages[0]) == 49
    for script in ('script.js', 'product.js'):
        assert 'fetch(' not in (ROOT / script).read_text(), f'Unexpected marketing API in {script}'
    subprocess.run(['git', 'diff', '--quiet', '9453c6a', '--', 'coach-sharing'], cwd=ROOT, check=True)
    # Old entry points keep sending visitors to the same pages on the current domain.
    for name, target in {'privacy.html': 'privacy-policy/', 'terms.html': 'terms-of-service/',
                         'support.html': 'support/', 'guidelines.html': 'health-methodology/'}.items():
        html = (ROOT / name).read_text()
        assert f'url=./{target}' in html and f'{ORIGIN}{target}' in html, f'{name} must redirect to {target}'
    print(f'PASS: {len(expected)} pages, {checked} local references, 49 guide entries per language, original consent/redirect files and SEO metadata.')


if __name__ == '__main__':
    verify()
