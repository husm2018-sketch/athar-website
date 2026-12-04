#!/usr/bin/env python3
"""Copy the app's "Health safety & methodology" document onto the website.

The app keeps its sources and references in
`apps/mobile/lib/features/legal/models/legal_content.dart`. Run this after that
text changes so the website page opened from the app says exactly the same:

    python3 scripts/import_app_sources.py /path/to/athar-main/apps/mobile/lib/features/legal/models/legal_content.dart
    npm run build:legacy
"""
from html import escape
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
ARABIC_DIGITS = str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩')
ARABIC_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس',
                 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر']
ENGLISH_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August',
                  'September', 'October', 'November', 'December']


def dart_string(source, name):
    match = re.search(rf"static const String {name} =\s*'''(.*?)''';", source, re.S)
    if not match:
        raise SystemExit(f'{name} was not found in the app file')
    return match.group(1)


def arabic_date(english):
    month, day, year = re.match(r'(\w+) (\d+), (\d+)', english).groups()
    return f'{day.translate(ARABIC_DIGITS)} {ARABIC_MONTHS[ENGLISH_MONTHS.index(month)]} {year.translate(ARABIC_DIGITS)}'


def inline(text):
    text = escape(text, quote=False)
    text = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', text)
    return re.sub(r'\[([^\]]+)\]\((https?://[^)\s]+)\)', r'<a href="\2" rel="noopener">\1</a>', text)


def blocks(markdown):
    """Yield ('h1'|'h2'|'p'|'li', text) with wrapped lines joined."""
    current = None
    for raw in markdown.strip().splitlines() + ['']:
        line = raw.rstrip()
        continuation = raw.startswith('  ') and current and current[0] == 'li'
        if continuation:
            current[1] += ' ' + line.strip()
            continue
        if not line.strip():
            if current:
                yield tuple(current)
            current = None
            continue
        kind, text = ('h2', line[3:]) if line.startswith('## ') else ('h1', line[2:]) if line.startswith('# ') \
            else ('li', line[2:]) if line.startswith('- ') else ('p', line)
        if current and kind == 'p' and current[0] == 'p':
            current[1] += ' ' + text.strip()
            continue
        if current:
            yield tuple(current)
        current = [kind, text.strip()]


def page(markdown, date, arabic):
    items = list(blocks(markdown))
    title = next(text for kind, text in items if kind == 'h1')
    body = [(k, t) for k, t in items if k != 'h1' and not t.startswith('**')]
    lead = body.pop(0)[1]
    updated = f'آخر تحديث للنص: {arabic_date(date)}' if arabic else f'Text last updated: {date}'
    html = [f'<main class="page-main" id="main-content"><header class="container page-hero"><div class="page-hero-inner">'
            f'<h1 class="page-title">{inline(title)}</h1><p class="updated">{updated}</p>'
            f'<p class="page-lead">{inline(lead)}</p></div></header>',
            '<div class="container content-stack">']
    section, items_open = 0, False
    for kind, text in body:
        if kind != 'li' and items_open:
            html.append('</ul>')
            items_open = False
        if kind == 'h2':
            if section:
                html.append('</section>')
            section += 1
            html.append(f'<section class="content-section" id="section-{section}"><h2>{inline(text)}</h2>')
        elif kind == 'li':
            if not items_open:
                html.append('<ul>')
                items_open = True
            html.append(f'<li>{inline(text)}</li>')
        else:
            html.append(f'<p>{inline(text)}</p>')
    if items_open:
        html.append('</ul>')
    html.append('</section>' if section else '')
    html.append('</div></main>')
    return '\n'.join(part for part in html if part) + '\n'


def main():
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    source = Path(sys.argv[1]).read_text()
    date = re.search(r"_effectiveDate = '([^']+)'", source).group(1)
    for lang, name in (('ar', '_sourcesAr'), ('en', '_sourcesEn')):
        text = dart_string(source, name).replace('$_effectiveDate', date)
        out = ROOT / 'content' / lang / 'health-methodology.html'
        out.write_text(page(text, date, lang == 'ar'))
        print(f'Wrote {out.relative_to(ROOT)}')


if __name__ == '__main__':
    main()
