"""Shared static page shell and marketing components."""
from dataclasses import dataclass
from html import escape
import json

ORIGIN = 'https://athargroup.online/'
STORE = 'https://apps.apple.com/app/id6775532020'
EMAIL = 'athar.dev.app@gmail.com'
UTILITIES = ('support', 'privacy-policy', 'terms-of-service', 'health-data', 'health-methodology', 'delete-account')
MARKETING = ('', 'features', 'pricing')
ICONS = {
    'arrow': '<path d="M4 12h15m-6-6 6 6-6 6"/>',
    'down': '<path d="M12 4v15m-6-6 6 6 6-6"/>',
    'check': '<path d="m5 12 5 5L19 7"/>',
    'pulse': '<path d="M3 12h5l3-7 3 14 3-7h4"/>',
    'camera': '<path d="M3 8h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="13" r="3"/>',
    'barcode': '<path d="M3 6v12M7 6v12m3-12v12m4-12v12m3-12v12m4-12v12"/>',
    'search': '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 5 5"/>',
    'lock': '<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    'plan': '<rect x="5" y="4" width="14" height="16" rx="2"/><path d="M8 9h8m-8 4h6m-6 4h4"/>',
    'apple': '<path d="M16.4 2c.1 1.2-.4 2.4-1.1 3.2-.8.9-1.9 1.4-3 1.3-.2-1.1.4-2.3 1.1-3.1.8-.8 1.9-1.4 3-1.4ZM20 17.1c-.5 1.1-.7 1.6-1.4 2.6-.9 1.3-2.1 2.8-3.6 2.8-1.3 0-1.6-.8-3.4-.8s-2.2.8-3.5.8c-1.4 0-2.5-1.3-3.4-2.6C2.2 16.3 1.8 12 3.3 9.7c1.1-1.7 2.8-2.6 4.4-2.6 1.6 0 2.6.8 3.9.8 1.2 0 2-.8 3.9-.8 1.4 0 2.8.8 3.8 2.1-3.3 1.8-2.8 6.4.7 7.9Z"/>',
}


def icon(name):
    return f'<svg class="icon icon-{name}" viewBox="0 0 24 24" aria-hidden="true">{ICONS[name]}</svg>'


@dataclass(frozen=True)
class Page:
    lang: str
    slug: str
    copy: dict

    @property
    def ar(self):
        return self.lang == 'ar'

    @property
    def base(self):
        depth = int(not self.ar) + int(bool(self.slug))
        return '../' * depth or './'

    def path(self, slug='', fragment=''):
        prefix = '../' if self.slug else './'
        return prefix + (f'{slug}/' if slug else '') + (f'#{fragment}' if fragment else '')

    def asset(self, name):
        return self.base + 'assets/' + name

    def number(self, value):
        value = str(value)
        return value.translate(str.maketrans('0123456789,', '٠١٢٣٤٥٦٧٨٩٬')) if self.ar else value

    def canonical(self, language=None):
        language = language or self.lang
        return ORIGIN + ('en/' if language == 'en' else '') + (self.slug + '/' if self.slug else '')

    @property
    def alternate(self):
        return self.base + ('en/' if self.ar else '') + (f'{self.slug}/' if self.slug else '')


def eyebrow(text, index=None):
    step = f'<span class="eyebrow-index">{escape(index)}</span>' if index else ''
    return f'<p class="eyebrow">{step}{escape(text)}</p>'


def headline(lines):
    if isinstance(lines, str):
        return escape(lines)
    return f'{escape(lines[0])}<br><span class="headline-accent">{escape(lines[1])}</span>'


def cta(label, href, *, primary=False, glyph='arrow', compact=False):
    classes = 'button button-primary' if primary else 'button button-secondary'
    if compact:
        classes += ' compact'
    return f'<a class="{classes}" href="{escape(href, quote=True)}">{icon(glyph)}<span>{escape(label)}</span></a>'


def download(page, compact=False):
    label = page.copy['download'] if compact else page.copy['store']
    return cta(label, STORE, primary=True, glyph='apple', compact=compact)


def section_head(page, data, number, *, title_id=None):
    attr = f' id="{title_id}"' if title_id else ''
    return f'''<header class="section-heading" data-reveal>
      {eyebrow(data['label'], page.number(number))}
      <h2{attr}>{headline(data['title'])}</h2>
      <p>{escape(data['copy'])}</p>
    </header>'''


def phone(page, screen, *, classes='', eager=False, decorative=False):
    name, alt_key = {'workouts': ('workouts.webp', 'workoutAlt'), 'nutrition': ('nutrition.webp', 'nutritionAlt')}[screen]
    alt = '' if decorative else page.copy[alt_key]
    priority = 'loading="eager" fetchpriority="high"' if eager else 'loading="lazy"'
    return f'''<div class="device {classes}">
      <img src="{page.asset(name)}" width="690" height="1501" {priority} decoding="async" alt="{escape(alt, quote=True)}">
    </div>'''


def locale_link(page, classes='language-link'):
    lang = 'en' if page.ar else 'ar'
    return f'''<a class="{classes}" href="{page.alternate}" data-language-link lang="{lang}" hreflang="{lang}" aria-label="{escape(page.copy['languageLabel'], quote=True)}">{escape(page.copy['locale'])}</a>'''


def nav_links(page):
    data = page.copy
    routes = [('', 'product', 'product'), ('features', 'features', ''), ('pricing', 'pricing', '')]
    parts = []
    for slug, key, fragment in routes:
        current = ' aria-current="page"' if page.slug == slug and slug else ''
        parts.append(f'<a href="{page.path(slug, fragment)}"{current}>{escape(data[key])}</a>')
    return ''.join(parts)


def site_shell(page, title, description, content, *, schema=None):
    d = page.copy
    base = page.base
    meta_title, meta_description = escape(title, quote=True), escape(description, quote=True)
    schema = schema or {'@type': 'WebPage', 'name': title, 'description': description}
    schema = {'@context': 'https://schema.org', **schema, 'url': page.canonical(), 'inLanguage': page.lang}
    structured = json.dumps(schema, ensure_ascii=False).replace('<', '\\u003c')
    # The same card as the landing page; bump v= when it is re-rendered.
    social = f'{ORIGIN}assets/social/growth-{page.lang}.jpg?v=2'
    branding = f'<img class="brand-mark" src="{page.asset("athar-mark.webp")}" width="38" height="38" alt=""><span>{escape(d["brand"])}</span>'
    utility_links = ''.join(f'<a href="{page.path(slug)}">{escape(d[slug])}</a>' for slug in UTILITIES)
    marketing = page.slug in MARKETING
    page_style = f'<link rel="stylesheet" href="{base}{"marketing" if marketing else "documents"}.css">'
    product_script = f'<script src="{base}product.js" defer></script>' if marketing else ''
    legacy = f' data-feature-guide="{page.path("features")}"' if not page.slug else ''
    return f'''<!doctype html>
<html lang="{page.lang}" dir="{'rtl' if page.ar else 'ltr'}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#0b0d10">
  <meta name="color-scheme" content="dark">
  <style>html{{background:#0b0d10;color-scheme:dark}}@view-transition{{navigation:auto}}</style>
  <title>{escape(title)}</title>
  <meta name="description" content="{meta_description}">
  <link rel="canonical" href="{page.canonical()}">
  <link rel="alternate" hreflang="ar" href="{page.canonical('ar')}">
  <link rel="alternate" hreflang="en" href="{page.canonical('en')}">
  <link rel="alternate" hreflang="x-default" href="{page.canonical('ar')}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Athar · أثر">
  <meta property="og:locale" content="{'ar_SA' if page.ar else 'en_US'}">
  <meta property="og:title" content="{meta_title}">
  <meta property="og:description" content="{meta_description}">
  <meta property="og:url" content="{page.canonical()}">
  <meta property="og:image" content="{social}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="{'مزايا أثر' if page.ar else 'Explore Athar features'}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="{page.asset('athar-favicon.png?v=2')}" type="image/png">
  <link rel="apple-touch-icon" href="{page.asset('athar-favicon.png?v=2')}">
  <link rel="stylesheet" href="{page.asset('fonts/fonts.css')}">
  <link rel="stylesheet" href="{base}styles.css">
  {page_style}
  <script type="application/ld+json">{structured}</script>
</head>
<body class="{'marketing-page' if marketing else 'document-page'}"{legacy}>
  <a class="skip-link" href="#main-content">{escape(d['skip'])}</a>
  <header class="site-header">
    <div class="container nav-shell">
      <a class="brand" href="{page.path()}" aria-label="{escape(d['home'], quote=True)}">{branding}</a>
      <nav class="site-nav" id="site-navigation" data-site-nav aria-label="{escape(d['navLabel'], quote=True)}">
        {nav_links(page)}
        <a class="mobile-support" href="{page.path('support')}">{escape(d['support'])}</a>
      </nav>
      <div class="nav-actions">
        {locale_link(page)}{download(page, compact=True)}
        <button class="menu-button" type="button" data-menu-button aria-label="{escape(d['openMenu'], quote=True)}" aria-expanded="false" aria-controls="site-navigation" hidden><span></span><span></span></button>
      </div>
    </div>
  </header>
  {content}
  <footer class="site-footer" id="official-pages">
    <div class="container">
      <div class="footer-layout">
        <div class="footer-identity"><a class="brand footer-brand" href="{page.path()}">{branding}</a><p>{escape(d['footerTag'])}</p></div>
        <nav class="footer-column" aria-label="{escape(d['footerNav'], quote=True)}"><p>{escape(d['product'])}</p>{nav_links(page)}</nav>
        <nav class="footer-column" aria-label="{escape(d['legalGroup'], quote=True)}"><p>{escape(d['legalGroup'])}</p>{utility_links}</nav>
        <div class="footer-column"><p>{escape(d['contact'])}</p><a dir="ltr" href="mailto:{EMAIL}">{EMAIL}</a>{locale_link(page, 'footer-locale')}</div>
      </div>
      <div class="footer-bottom"><span>© <span data-current-year>2026</span> {escape(d['brand'])}. {escape(d['copyright'])}</span><span>{escape(d['platform'])}</span></div>
    </div>
  </footer>
  <script src="{base}script.js" defer></script>{product_script}
</body>
</html>
'''
