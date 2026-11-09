"""Product stories, guide, coach pilot, and subscription page."""
from html import escape
from urllib.parse import quote
from site_components import EMAIL, STORE, cta, download, eyebrow, headline, icon, phone, section_head


def hero(page):
    d = page.copy
    rail = ''.join(
        f'<a href="#{target}"><span>{page.number(f"0{index}")}</span>{escape(label)}{icon("arrow")}</a>'
        for index, (label, target) in enumerate(zip(d['stageIndex'], ('workouts', 'nutrition', 'progress')), 1)
    )
    return f'''<section id="product" class="product-hero" aria-labelledby="home-title">
      <div class="container hero-grid">
        <div class="hero-copy" data-hero-intro>
          {eyebrow(d['productLabel'])}
          <h1 id="home-title">{headline(d['heroTitle'])}</h1>
          <p class="hero-deck">{escape(d['heroCopy'])}</p>
          <div class="actions">{download(page)}{cta(d['explore'], '#explore', glyph='down')}</div>
          <p class="platform-note"><span></span>{escape(d['platform'])}</p>
        </div>
        <figure class="product-studio" data-hero-intro>
          <div class="studio-grid" aria-hidden="true"></div>
          <div class="studio-datum" aria-hidden="true"><span>ATHAR</span><span>01 / APP</span></div>
          {phone(page, 'workouts', classes='studio-secondary', decorative=True)}
          {phone(page, 'nutrition', classes='studio-primary', eager=True)}
          <div class="studio-annotation" aria-hidden="true">{icon('pulse')}<span>{escape(d['stageIndex'][2])}</span></div>
          <figcaption>{escape(d['previewLabel'])}</figcaption>
        </figure>
      </div>
      <nav class="container product-rail" aria-label="{escape(d['features'])}">{rail}</nav>
    </section>'''


def philosophy(page):
    d = page.copy['philosophy']
    steps = ''.join(f'''<li><span class="step-index">{page.number(f'0{i}')}</span><strong>{escape(title)}</strong><span>{escape(body)}</span></li>'''
                    for i, (title, body) in enumerate(d['steps'], 1))
    return f'''<section class="philosophy section-space" id="explore">
      <div class="container">
        {section_head(page, d, '01', title_id='value-title')}
        <ol class="process-track" data-reveal>{steps}</ol>
      </div>
    </section>'''


def line_chart(page, values, chart_id):
    def x(index):
        return 50 + index * 426 / (len(values) - 1)

    def y(value):
        return 149 - (value - 50) * 5.8

    points = ' '.join(f'{x(i):.1f},{y(value):.1f}' for i, value in enumerate(values))
    lines = ''.join(f'<path d="M50 {y(v):.1f}H476" class="chart-grid"/><text x="40" y="{y(v)+4:.1f}" text-anchor="end">{page.number(v)}</text>' for v in (50, 60, 70))
    ticks = ''.join(f'<text x="{x(i):.1f}" y="174" text-anchor="middle">{page.number(i+1)}</text>' for i in range(len(values)))
    dots = ''.join(f'<circle cx="{x(i):.1f}" cy="{y(v):.1f}" r="4" class="chart-dot"/>' for i, v in enumerate(values))
    chart_alt = ', '.join(page.number(v) for v in values)
    return f'''<svg class="weight-chart" viewBox="0 0 500 184" role="img" dir="ltr" aria-labelledby="{chart_id}-label">
      <title id="{chart_id}-label">{escape(page.copy['training']['chartTitle'])} · {chart_alt}</title>
      <defs><linearGradient id="{chart_id}-shade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#d6ad52" stop-opacity=".18"/><stop offset="1" stop-color="#d6ad52" stop-opacity="0"/></linearGradient></defs>
      {lines}<polygon points="50,149 {points} 476,149" fill="url(#{chart_id}-shade)"/>
      <polyline points="{points}" pathLength="1" class="chart-line"/>{dots}{ticks}
    </svg>'''


def workout_chart(page):
    d = page.copy['training']
    values = [55, 58, 57, 61, 63, 64, 66, 68]
    return f'''<figure class="workout-chart" id="progress" data-chart aria-labelledby="workout-chart-title">
      <div class="chart-heading"><div><p class="chart-meta">{escape(d['chartMeta'])}</p><h3 id="workout-chart-title">{escape(d['chartTitle'])}</h3></div>
        <div class="chart-range" role="group" aria-label="{escape(d['rangeLabel'])}" data-chart-controls hidden>
          <button type="button" data-range="four" aria-pressed="true" aria-controls="chart-four">{escape(d['ranges'][0])}</button>
          <button type="button" data-range="eight" aria-pressed="false" aria-controls="chart-eight">{escape(d['ranges'][1])}</button>
        </div>
      </div>
      <div id="chart-four" data-chart-plot="four">{line_chart(page, values[-4:], 'athar-four')}</div>
      <div id="chart-eight" data-chart-plot="eight" hidden>{line_chart(page, values, 'athar-eight')}</div>
    </figure>'''


def workouts(page):
    d = page.copy['training']
    steps = ''.join(f'''<li class="workout-step" data-workout-step="{index}">
      <span class="step-index">{page.number(f'0{index+1}')}</span><div><h3>{escape(title)}</h3><p>{escape(copy)}</p></div>
    </li>''' for index, (title, copy) in enumerate(d['steps']))
    notes = ''.join(f'<span data-workout-caption="{i}"{ " hidden" if i else ""}>{escape(title)}</span>' for i, (title, _) in enumerate(d['steps']))
    return f'''<section class="training section-space" id="workouts">
      <div class="container training-grid">
        <div class="training-copy">
          {section_head(page, d, '02')}
          <ol class="workout-steps">{steps}</ol>
          {cta(d['link'], page.path('features', 'guide-workouts'))}
        </div>
        <div class="training-stage" data-workout-visual>
          <figure class="training-phone"><span class="visual-caption">{notes}</span>{phone(page, 'workouts', classes='training-device')}<figcaption>{escape(page.copy['previewLabel'])}</figcaption></figure>
          {workout_chart(page)}
        </div>
      </div>
    </section>'''


def nutrition_panel(page):
    d = page.copy['nutrition']
    metrics = ''.join(f'''<div class="macro-row macro-{index}"><div><span>{escape(label)}</span><bdi>{page.number(value)} {escape(d['gram'])}</bdi></div><span class="macro-track"><span style="--fill:{percent}%"></span></span></div>'''
                      for index, (label, value, percent) in enumerate(zip(d['macros'], (100, 140, 60), (67, 74, 80))))
    return f'''<div class="nutrition-panel">
      <p class="chart-meta">{escape(d['example'])}</p><h3>{escape(d['today'])}</h3>
      <div class="calorie-summary"><bdi>{page.number('1,500')}</bdi><span>{escape(d['energy'])}</span></div>
      <div class="macro-rows">{metrics}</div>
    </div>'''


def nutrition(page):
    d = page.copy['nutrition']
    methods = ''.join(f'''<details class="method"><summary>{icon(glyph)}<span>{escape(title)}</span><span class="disclosure" aria-hidden="true"></span></summary><p>{escape(copy)}</p></details>'''
                      for glyph, (title, copy) in zip(('camera', 'barcode', 'search'), d['methods']))
    return f'''<section class="nutrition section-space" id="nutrition">
      <div class="container nutrition-grid">
        <div class="nutrition-stage" data-reveal>
          <figure>{phone(page, 'nutrition', classes='nutrition-device')}<figcaption>{escape(page.copy['previewLabel'])}</figcaption></figure>
          {nutrition_panel(page)}
        </div>
        <div class="nutrition-copy">{section_head(page, d, '03')}<div class="methods">{methods}</div>{cta(d['link'], page.path('features', 'guide-nutrition'))}</div>
      </div>
    </section>'''


def coach_preview(page):
    d = page.copy['coach']
    rows = ''.join(f'''<li>{icon(glyph)}<div><strong>{escape(title)}</strong><span>{escape(label)}</span></div><span class="coach-marker" aria-hidden="true"></span></li>'''
                   for glyph, (title, label) in zip(('plan', 'search', 'pulse'), d['rows']))
    return f'''<figure class="coach-preview">
      <div class="coach-window">
        <div class="coach-window-top"><span class="coach-window-brand"><img src="{page.asset('athar-icon.webp')}" width="28" height="28" alt="">{escape(d['label'])}</span><span class="status-tag">{escape(d['status'])}</span></div>
        <div class="coach-window-body"><div class="coach-sidebar"><span>{escape(d['roster'])}</span><div><span class="coach-avatar" aria-hidden="true">{page.number('01')}</span>{escape(d['samplePerson'])}</div></div>
        <div class="coach-record"><p class="coach-record-title">{escape(d['latest'])}</p><ul>{rows}</ul></div></div>
      </div>
      <figcaption>{escape(d['visualLabel'])}</figcaption>
    </figure>'''


def coaches(page):
    d = page.copy['coach']
    return f'''<section class="coach-section section-space" id="for-coaches">
      <div class="container coach-grid">
        <div class="coach-copy">{section_head(page, d, '04')}<p class="status-tag">{escape(d['status'])}</p>{cta(d['link'], page.path('coaches'))}</div>
        <div data-reveal>{coach_preview(page)}</div>
      </div>
    </section>'''


def ecosystem(page):
    d = page.copy['ecosystem']
    visuals = {
        'training': f'<img class="bento-workout-image" src="{page.asset("workouts.webp")}" width="690" height="1501" loading="lazy" alt="">',
        'fuel': f'<div class="bento-macros" aria-hidden="true"><i></i><i></i><i></i></div>',
        'progress': f'<img class="bento-progress-image" src="{page.asset("progress.webp")}" width="660" height="654" loading="lazy" alt="">',
        'logging': '<div class="bento-icons" aria-hidden="true">' + ''.join(icon(i) for i in ('camera', 'barcode', 'search')) + '</div>',
        'personal': f'<div class="bento-time" aria-hidden="true"><bdi>{page.number("06:30")}</bdi><span></span></div>',
        'coach': f'<span class="status-tag">{escape(page.copy["coach"]["status"])}</span>',
    }
    tiles = []
    for key, title, copy, anchor in d['items']:
        destination = page.path('features', anchor) if anchor else page.path('coaches')
        tiles.append(f'''<a href="{destination}" class="bento-tile bento-{key}" data-reveal><span class="tile-arrow">{icon('arrow')}</span><div><h3>{escape(title)}</h3><p>{escape(copy)}</p></div>{visuals[key]}</a>''')
    return f'''<section class="ecosystem section-space" id="guide"><div class="container">
      <div class="section-split">{section_head(page, d, '05')}{cta(page.copy['guide']['homeLink'], page.path('features'))}</div>
      <div class="bento-grid">{''.join(tiles)}</div>
    </div></section>'''


def roadmap(page):
    d = page.copy['roadmap']
    items = ''.join(f'''<li><span class="roadmap-dot" aria-hidden="true"></span><h3>{escape(title)}</h3><p>{escape(copy)}</p></li>'''
                    for title, copy in d['items'])
    return f'''<section class="roadmap section-space" id="roadmap"><div class="container">
      <div class="section-split">{section_head(page, d, '06')}<span class="status-tag planned">{escape(d['status'])}</span></div>
      <ol class="roadmap-track" data-reveal>{items}</ol>
    </div></section>'''


def price_card(page, amount, *, heading_level=3):
    d = page.copy['price']
    features = ''.join(f'<li>{icon("check")}{escape(feature)}</li>' for feature in d['features'])
    money = f'{page.number(amount)} {escape(d["currency"])}' if page.ar else f'{escape(d["currency"])} {page.number(amount)}'
    return f'''<article class="price-card">
      <div class="price-card-top"><h{heading_level}>{escape(d['plan'])}</h{heading_level}><span class="status-tag">{escape(d['region'])}</span></div>
      <p class="price"><bdi>{money}</bdi><span>{escape(d['period'])}</span></p>
      <ul class="price-features">{features}</ul>
      {download(page)}<p class="store-note">{escape(d['storeNote'])}</p>
    </article>'''


def price_section(page, amount):
    d = page.copy['price']
    return f'''<section class="pricing-section section-space" id="pricing"><div class="container pricing-grid">
      <div>{section_head(page, d, '07')}<p class="billing-copy">{escape(d['renewal'])}</p>{cta(d['link'], page.path('pricing'))}</div>
      <div data-reveal>{price_card(page, amount)}</div>
    </div></section>'''


def faq_list(items):
    return ''.join(f'''<details class="faq-item"><summary><span>{escape(question)}</span><span class="disclosure" aria-hidden="true"></span></summary><div class="faq-answer"><p>{escape(answer)}</p></div></details>'''
                   for question, answer in items)


def faq(page):
    d = page.copy
    return f'''<section class="faq-section section-space" id="faq"><div class="container faq-grid">
      <header data-reveal>{eyebrow(d['faqLabel'], page.number('08'))}<h2>{escape(d['faqHeading'])}</h2>{cta(d['support'], page.path('support'))}</header>
      <div class="faq-list">{faq_list(d['faq'])}</div>
    </div></section>'''


def closing(page):
    d = page.copy['closing']
    return f'''<section class="closing" id="download"><div class="container closing-grid">
      <div data-reveal>{eyebrow(d['label'])}<h2>{escape(d['title'])}</h2><p>{escape(d['copy'])}</p></div>
      <div>{download(page)}</div>
    </div></section>'''


def home(page, amount):
    return '<main id="main-content" tabindex="-1"><span id="top"></span>' + '\n'.join((
        hero(page), philosophy(page), workouts(page), nutrition(page), coaches(page), ecosystem(page),
        roadmap(page), price_section(page, amount), faq(page), closing(page),
    )) + '</main>'


ALIASES = {
    'note-day-start': 'day-start', 'note-prep': 'meal-prep',
    'note-cycling': 'calorie-cycling', 'note-chat-start': 'athar-chat',
}


def feature_page(page, groups):
    d = page.copy['guide']
    nav = ''.join(f'<a href="#{escape(group["id"])}">{escape(group["title"])} {icon("down")}</a>' for group in groups)
    sections = []
    for index, group in enumerate(groups, 1):
        entries = []
        for topic in group['topics']:
            target = escape(topic['id'])
            alias = f'<span class="anchor-alias" id="{ALIASES[topic["id"]]}"></span>' if topic['id'] in ALIASES else ''
            entries.append(f'''{alias}<details class="guide-topic" id="{target}"><summary><span>{escape(topic['title'])}</span><span class="disclosure" aria-hidden="true"></span></summary><div class="guide-answer">{topic['html']}</div></details>''')
        sections.append(f'''<section class="guide-category" id="{escape(group['id'])}"><header><span class="step-index">{page.number(f'0{index}')}</span><h2>{escape(group['title'])}</h2><span>{page.number(len(entries))} {escape(d['topics'])}</span></header><div class="guide-entries">{''.join(entries)}</div></section>''')
    return f'''<main id="main-content" tabindex="-1"><div class="container subpage-header">{eyebrow(page.copy['features'])}<h1>{headline(d['heading'])}</h1><p>{escape(d['copy'])}</p></div>
      <div class="container guide-layout" id="guide"><nav class="guide-nav" aria-label="{escape(d['browse'])}"><p>{escape(d['browse'])}</p>{nav}</nav><div>{''.join(sections)}</div></div>
      {closing(page)}</main>'''


def coach_page(page):
    d = page.copy['coach']
    steps = ''.join(f'<li><span class="step-index">{page.number(f"0{i}")}</span><h3>{escape(title)}</h3><p>{escape(copy)}</p></li>' for i, (title, copy) in enumerate(d['flow'], 1))
    subject = 'استفسار عن تجربة المدربين' if page.ar else 'Athar coaching pilot inquiry'
    inquiry = f'mailto:{EMAIL}?subject=' + quote(subject, safe='')
    return f'''<main id="main-content" tabindex="-1">
      <section class="coach-hero"><div class="container coach-grid"><div class="subpage-header">
        {eyebrow(d['label'])}<h1>{headline(d['pageHeading'])}</h1><p>{escape(d['pageCopy'])}</p><div class="actions">{cta(d['inquiry'], inquiry, primary=True)}</div>
      </div>{coach_preview(page)}</div></section>
      <section class="section-space coach-flow"><div class="container"><h2>{escape(d['flowTitle'])}</h2><ol class="roadmap-track">{steps}</ol></div></section>
      <section class="section-space coach-tools"><div class="container coach-grid"><div>{eyebrow(d['status'])}<h2>{escape(d['toolsTitle'])}</h2><p>{escape(d['toolsCopy'])}</p></div>
        <div class="sharing-note">{icon('lock')}<p>{escape(d['inviteHelp'])}</p>{cta(d['invite'], page.base + 'coach-sharing/?sharing=1')}</div></div></section>
      {closing(page)}</main>'''


def pricing_page(page, amount):
    d = page.copy['price']
    return f'''<main id="main-content" tabindex="-1">
      <section class="pricing-hero"><div class="container pricing-grid"><div class="subpage-header">{eyebrow(d['label'])}<h1>{escape(d['title'])}</h1><p>{escape(d['copy'])}</p><p class="billing-copy">{escape(d['renewal'])}</p><a class="inline-link" href="{page.path('terms-of-service', 'section-4')}">{escape(page.copy['terms-of-service'])}</a></div>{price_card(page, amount, heading_level=2)}</div></section>
      <section class="section-space billing-details"><div class="container faq-grid"><header>{eyebrow(page.copy['faqLabel'])}<h2>{escape(d['link'])}</h2><p>{escape(d['coachNote'])}</p>{cta(page.copy['coaches'], page.path('coaches'))}</header><div class="faq-list">{faq_list(page.copy['faq'][-3:])}</div></div></section>
      {closing(page)}</main>'''
