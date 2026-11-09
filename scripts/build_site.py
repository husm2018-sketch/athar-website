#!/usr/bin/env python3
"""Render the bilingual site in place using Python's standard library."""
from pathlib import Path
import json
from html.parser import HTMLParser
from xml.etree import ElementTree as ET

from marketing_pages import coach_page, feature_page, home, pricing_page
from site_components import MARKETING, ORIGIN, STORE, UTILITIES, Page, site_shell

ROOT = Path(__file__).resolve().parents[1]


class Description(HTMLParser):
    def __init__(self, html):
        super().__init__(convert_charrefs=True)
        self.reading = False
        self.parts = []
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        if tag == 'p' and 'page-lead' in dict(attrs).get('class', '').split():
            self.reading = True

    def handle_endtag(self, tag):
        if tag == 'p':
            self.reading = False

    def handle_data(self, data):
        if self.reading:
            self.parts.append(data)

    @property
    def text(self):
        return ' '.join(''.join(self.parts).split())


def render(page, content_dir, subscription):
    d = page.copy
    amount = subscription['monthlyAmount']
    if page.slug == '':
        schema = {'@type': 'SoftwareApplication', 'name': 'Athar', 'applicationCategory': 'HealthApplication',
                  'operatingSystem': 'iOS', 'downloadUrl': STORE, 'description': d['homeDescription']}
        return site_shell(page, d['homeTitle'], d['homeDescription'], home(page, amount), schema=schema)
    if page.slug == 'features':
        groups = json.loads((content_dir / 'feature-guide.json').read_text())
        return site_shell(page, d['guide']['title'], d['guide']['description'], feature_page(page, groups))
    if page.slug == 'coaches':
        return site_shell(page, d['coach']['pageTitle'], d['coach']['pageDescription'], coach_page(page))
    if page.slug == 'pricing':
        schema = {'@type': 'Service', 'name': d['price']['plan'], 'provider': {'@type': 'Organization', 'name': 'Athar'},
                  'offers': {'@type': 'Offer', 'price': amount, 'priceCurrency': subscription['currencyCode'],
                             'eligibleRegion': subscription['storefront'], 'url': STORE,
                             'priceSpecification': {'@type': 'UnitPriceSpecification', 'price': amount,
                                                    'priceCurrency': subscription['currencyCode'], 'billingDuration': 'P1M'}}}
        return site_shell(page, d['price']['pageTitle'], d['price']['pageDescription'], pricing_page(page, amount), schema=schema)
    content = (content_dir / f'{page.slug}.html').read_text()
    return site_shell(page, f'{d[page.slug]} — {d["brand"]}', Description(content).text, content)


def sitemap(pages):
    namespace = 'http://www.sitemaps.org/schemas/sitemap/0.9'
    alternate = 'http://www.w3.org/1999/xhtml'
    ET.register_namespace('', namespace)
    ET.register_namespace('xhtml', alternate)
    root = ET.Element(f'{{{namespace}}}urlset')
    for page in pages:
        node = ET.SubElement(root, f'{{{namespace}}}url')
        ET.SubElement(node, f'{{{namespace}}}loc').text = page.canonical()
        for locale in ('ar', 'en'):
            ET.SubElement(node, f'{{{alternate}}}link', rel='alternate', hreflang=locale, href=page.canonical(locale))
    ET.indent(root, space='  ')
    (ROOT / 'sitemap.xml').write_bytes(ET.tostring(root, encoding='utf-8', xml_declaration=True) + b'\n')


def build():
    subscription = json.loads((ROOT / 'content/subscription.json').read_text())
    pages = []
    for language in ('ar', 'en'):
        content_dir = ROOT / 'content' / language
        data = json.loads((content_dir / 'marketing.json').read_text())
        for slug in (*MARKETING, *UTILITIES):
            page = Page(language, slug, data)
            output = ROOT if language == 'ar' else ROOT / 'en'
            output /= slug
            output.mkdir(parents=True, exist_ok=True)
            (output / 'index.html').write_text(render(page, content_dir, subscription))
            pages.append(page)
    sitemap(pages)
    print(f'Generated {len(pages)} pages with Arabic and English URLs.')


if __name__ == '__main__':
    build()
