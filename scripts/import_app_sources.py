#!/usr/bin/env python3
"""Copy the app's legal documents onto the website, word for word.

The app keeps its privacy policy, terms of use, and "Health safety &
methodology" (sources and references) in
`apps/mobile/lib/features/legal/models/legal_content.dart`. The app opens the
matching website pages, so run this whenever that text changes:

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
APPLE_EULA = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/'

# Website page -> (Dart constant per language, short site summary per language).
DOCUMENTS = {
    'privacy-policy': ({'ar': '_privacyAr', 'en': '_privacyEn'}, {
        'ar': 'كيف يتعامل أثر مع معلومات الحساب واللياقة والاشتراكات، وخياراتك لإدارة بياناتك.',
        'en': 'How Athar handles your account, fitness, and subscription information, and the choices you have.'}),
    'terms-of-service': ({'ar': '_termsAr', 'en': '_termsEn'}, {
        'ar': 'شروط استخدام أثر والاشتراك، مع رابط اتفاقية ترخيص Apple القياسية.',
        'en': 'Using Athar, subscriptions, and the standard Apple license agreement.'}),
    'health-methodology': ({'ar': '_sourcesAr', 'en': '_sourcesEn'}, {
        'ar': 'مصادر بيانات التغذية والمعادلات والمراجع التي يعتمد عليها أثر، وحدود التقديرات.',
        'en': 'The nutrition data sources, equations, and references behind Athar, and the limits of its estimates.'}),
}
COPY = {
    'ar': {'about': 'عن هذه الوثيقة', 'toc': 'في هذه الصفحة', 'help': 'تحتاج مساعدة؟',
           'help_text': 'يمكنك التواصل مع فريق الدعم أو مراجعة الأسئلة الشائعة.', 'support': 'انتقل إلى الدعم',
           'updated': 'آخر تحديث للنص: {}', 'contents': 'محتويات {}'},
    'en': {'about': 'About this document', 'toc': 'On this page', 'help': 'Need a hand?',
           'help_text': 'Contact the team or browse our frequently asked questions.', 'support': 'Visit support',
           'updated': 'Text last updated: {}', 'contents': '{} contents'},
}


def dart_constants(source):
    values = dict(re.findall(r"static const String (_\w+) = '([^']*)';", source))
    values.update(re.findall(r"static const String (_\w+) =\s*'''(.*?)''';", source, re.S))
    return values


def expand(text, values):
    text = text.replace('${LegalLinks.appleStandardEulaUrl}', APPLE_EULA)
    return re.sub(r'\$(_\w+)', lambda m: values[m.group(1)], text)


def arabic_date(english):
    month, day, year = re.match(r'(\w+) (\d+), (\d+)', english).groups()
    return f'{day.translate(ARABIC_DIGITS)} {ARABIC_MONTHS[ENGLISH_MONTHS.index(month)]} {year.translate(ARABIC_DIGITS)}'


def inline(text):
    text = escape(text, quote=False)
    text = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', text)
    text = re.sub(r'\[([^\]]+)\]\(((?:https?://|mailto:)[^)\s]+)\)', r'<a href="\2">\1</a>', text)
    # Bare web addresses become links too.
    return re.sub(r'(?<!href=")(?<!">)(https?://[^\s<]+[^\s<.,;)])', r'<a href="\1">\1</a>', text)


def blocks(markdown):
    """Yield (kind, text) for h1, h2, p, li and ol blocks, joining wrapped lines."""
    current = None
    for raw in markdown.strip().splitlines() + ['']:
        line = raw.rstrip()
        if raw.startswith('  ') and current and current[0] in ('li', 'ol'):
            current[1] += ' ' + line.strip()
            continue
        if not line.strip():
            if current:
                yield tuple(current)
            current = None
            continue
        numbered = re.match(r'\d+\.\s+(.*)', line)
        if line.startswith('## '):
            kind, text = 'h2', line[3:]
        elif line.startswith('# '):
            kind, text = 'h1', line[2:]
        elif line.startswith('- '):
            kind, text = 'li', line[2:]
        elif numbered:
            kind, text = 'ol', numbered.group(1)
        else:
            kind, text = 'p', line
        if current and kind == 'p' and current[0] == 'p':
            current[1] += ' ' + text.strip()
            continue
        if current:
            yield tuple(current)
        current = [kind, text.strip()]


def page(markdown, date, lang, lead):
    c = COPY[lang]
    items = list(blocks(markdown))
    title = next(text for kind, text in items if kind == 'h1')
    body = [(k, t) for k, t in items if k != 'h1' and not re.match(r'\*\*[^*]+:\*\*', t)]
    sections, current = [], [c['about'], []]
    for kind, text in body:
        if kind == 'h2':
            if current[1]:
                sections.append(current)
            current = [text, []]
        else:
            current[1].append((kind, text))
    sections.append(current)

    article = []
    for index, (heading, content) in enumerate(sections):
        html, open_list = [f'<section id="section-{index}"><h2>{inline(heading)}</h2>'], None
        for kind, text in content:
            tag = {'li': 'ul', 'ol': 'ol'}.get(kind)
            if open_list and tag != open_list:
                html.append(f'</{open_list}>')
                open_list = None
            if tag and not open_list:
                html.append(f'<{tag}>')
                open_list = tag
            html.append(f'<li>{inline(text)}</li>' if tag else f'<p>{inline(text)}</p>')
        if open_list:
            html.append(f'</{open_list}>')
        article.append(''.join(html) + '</section>')
    toc = ''.join(f'<a href="#section-{i}">{inline(h)}</a>' for i, (h, _) in enumerate(sections))
    updated = c['updated'].format(arabic_date(date) if lang == 'ar' else date)
    return (
        '<main class="page-main" id="main-content">\n'
        f'<header class="container page-hero"><div class="page-hero-inner"><h1 class="page-title">{inline(title)}</h1>'
        f'<p class="updated">{updated}</p><p class="page-lead">{escape(lead)}</p></div></header>\n'
        f'<div class="container legal-layout"><article class="legal-article">\n' + '\n'.join(article) + '\n</article>'
        f'<div class="toc"><p class="toc-title">{c["toc"]}</p>'
        f'<nav aria-label="{escape(c["contents"].format(title), quote=True)}">{toc}</nav>'
        f'<div class="toc-support"><strong>{c["help"]}</strong><p>{c["help_text"]}</p>'
        f'<a class="inline-link" href="../support/">{c["support"]}</a></div></div></div>\n</main>\n'
    )


def main():
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    values = dart_constants(Path(sys.argv[1]).read_text())
    date = values['_effectiveDate']
    for slug, (names, leads) in DOCUMENTS.items():
        for lang in ('ar', 'en'):
            out = ROOT / 'content' / lang / f'{slug}.html'
            out.write_text(page(expand(values[names[lang]], values), date, lang, leads[lang]))
            print(f'Wrote {out.relative_to(ROOT)}')


if __name__ == '__main__':
    main()
