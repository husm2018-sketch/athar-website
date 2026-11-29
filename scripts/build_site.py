#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Regenerate the checked-in static pages; Python standard library only."""
from pathlib import Path
from html import escape as e
import json

ROOT = Path(__file__).resolve().parents[1]
CANONICAL = 'https://husm2018-sketch.github.io/athar-website'
STORE = 'https://apps.apple.com/app/id6775532020'
PAGES = ['privacy-policy', 'terms-of-service', 'health-data', 'delete-account', 'support']
ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"/></svg>'
APPLE = '<svg viewBox="0 0 24 24" aria-hidden="true" class="apple"><path d="M16.4 2c.1 1.2-.4 2.4-1.1 3.2-.8.9-1.9 1.4-3 1.3-.2-1.1.4-2.3 1.1-3.1.8-.8 1.9-1.4 3-1.4ZM20 17.1c-.5 1.1-.7 1.6-1.4 2.6-.9 1.3-2.1 2.8-3.6 2.8-1.3 0-1.6-.8-3.4-.8s-2.2.8-3.5.8c-1.4 0-2.5-1.3-3.4-2.6C2.2 16.3 1.8 12 3.3 9.7c1.1-1.7 2.8-2.6 4.4-2.6 1.6 0 2.6.8 3.9.8 1.2 0 2-.8 3.9-.8 1.4 0 2.8.8 3.8 2.1-3.3 1.8-2.8 6.4.7 7.9Z"/></svg>'

def br(s): return '<br>'.join(e(s).split('\n'))
def headline(lines): return e(lines[0])+'<br><span>'+e(lines[1])+'</span>'
def button(d, compact=False):
 return f'<a class="button download{ " compact" if compact else ""}" href="{STORE}">{APPLE}<span>{e(d["download"] if compact else d["appstore"])}</span></a>'

def shell(locale, slug, content, home=False):
 d=json.loads((ROOT/'content'/locale/'site.json').read_text())
 depth=(0 if locale=='ar' else 1)+(1 if slug else 0)
 assets='../'*depth if depth else './'
 local='../' if slug else './'
 url=CANONICAL+('/en' if locale=='en' else '')+('/'+slug if slug else '')+'/'
 counterpart=(assets+('en/' if locale=='ar' else '')+(slug+'/' if slug else ''))
 title=d['title'] if home else d[slug]+' — '+d['brand']
 description=d['description'] if home else ({'ar':'معلومات أثر الرسمية عن الخصوصية والأذونات والدعم وإدارة الحساب.','en':'Official Athar information about privacy, permissions, support, and your account.'}[locale])
 nav=f'''<header class="site-header"><div class="container nav-shell">
 <a class="brand" href="{local}" aria-label="{e(d['home'])}"><img src="{assets}assets/athar-icon.webp" alt="" width="40" height="40"><span>{e(d['brand'])}</span></a>
 <nav class="site-nav" id="site-navigation" aria-label="{e(d['nav'])}" data-site-nav>
 <a href="{local}#explore">{e(d['explore'])}</a><a href="{local}#guide">{e(d['guide'])}</a><a href="{local}support/">{e(d['support'])}</a><a class="menu-download" href="{STORE}">{e(d['download'])}</a></nav>
 <div class="nav-actions">
  <button type="button" class="motion-toggle" data-motion-toggle data-pause-label="{e(d['pauseMotion'])}" data-resume-label="{e(d['resumeMotion'])}" aria-label="{e(d['pauseMotion'])}" hidden>
   <svg viewBox="0 0 24 24" aria-hidden="true"><path class="motion-pause-icon" d="M9 5v14M15 5v14"/><path class="motion-play-icon" d="m9 5 10 7-10 7Z"/></svg>
  </button><a class="language-link" href="{counterpart}" lang="{'en' if locale=='ar' else 'ar'}" hreflang="{'en' if locale=='ar' else 'ar'}" data-language-link aria-label="{e(d['languageLabel'])}">{e(d['language'])}</a>{button(d,True)}
 <button class="menu-button" type="button" data-menu-button aria-controls="site-navigation" aria-expanded="false" aria-label="{e(d['openMenu'])}" hidden><span></span><span></span></button></div></div></header>'''
 footer=f'''<footer class="site-footer" id="official-pages"><div class="container"><div class="footer-top">
 <a class="brand footer-brand" href="{local}"><img src="{assets}assets/athar-icon.webp" width="48" height="48" alt=""><span>{e(d['brand'])}</span></a><p>{e(d['footerTag'])}</p></div>
 <nav class="footer-links" aria-label="{e(d['footerNav'])}">{''.join(f'<a href="{local}{p}/">{e(d[p])}</a>' for p in PAGES)}</nav>
 <div class="footer-bottom"><span>© <span data-current-year>2026</span> {e(d['brand'])}. {e(d['rights'])}</span><a href="mailto:athar.dev.app@gmail.com" dir="ltr">athar.dev.app@gmail.com {ARROW}</a></div></div></footer>'''
 scripts=f'<script src="{assets}script.js" defer></script>'
 if home:
  scripts+=f'<script src="{assets}assets/vendor/gsap.min.js" defer></script><script src="{assets}assets/vendor/ScrollTrigger.min.js" defer></script><script src="{assets}story.js" defer></script>'
  content+=f'<dialog class="feature-dialog" aria-modal="true" aria-labelledby="feature-dialog-title"><div class="dialog-top"><span>{e(d["guideLabel"])}</span><button type="button" class="dialog-close" data-dialog-close aria-label="{e(d["close"])}">×</button></div><h2 id="feature-dialog-title"></h2><div data-dialog-content></div></dialog>'
 return f'''<!doctype html>
<html lang="{locale}" dir="{'rtl' if locale=='ar' else 'ltr'}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#090a0b"><meta name="color-scheme" content="dark">
<title>{e(title)}</title><meta name="description" content="{e(description)}"><link rel="canonical" href="{url}">
<link rel="alternate" hreflang="ar" href="{CANONICAL}/{slug+'/' if slug else ''}"><link rel="alternate" hreflang="en" href="{CANONICAL}/en/{slug+'/' if slug else ''}"><link rel="alternate" hreflang="x-default" href="{CANONICAL}/{slug+'/' if slug else ''}">
<meta property="og:type" content="website"><meta property="og:locale" content="{'ar_SA' if locale=='ar' else 'en_US'}"><meta property="og:site_name" content="Athar — أثر"><meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(description)}"><meta property="og:url" content="{url}"><meta property="og:image" content="{CANONICAL}/assets/athar-icon.png"><meta name="twitter:card" content="summary">
<link rel="icon" type="image/webp" href="{assets}assets/athar-icon.webp"><link rel="apple-touch-icon" href="{assets}assets/athar-icon.png">
<link rel="stylesheet" href="{assets}assets/fonts/fonts.css"><link rel="stylesheet" href="{assets}styles.css">{f'<link rel="stylesheet" href="{assets}home.css">' if home else ''}
</head><body class="{'home' if home else 'document-page'}"><a class="skip-link" href="#main-content">{e(d['skip'])}</a>{nav}{content}{footer}{scripts}</body></html>\n'''

def visual(s,d,a):
 if s['type']=='chat':
  return f'''<div class="chat-composition"><div class="chat-heading"><img src="{a}assets/athar-icon.webp" width="44" height="44" alt=""><span>{e(d['brand'])}<small>{e(s['note'])}</small></span><span class="chat-star" aria-hidden="true">✦</span></div><div class="chat-message question">{e(s['question'])}</div><div class="chat-message answer"><span class="chat-spark" aria-hidden="true">✦</span>{e(s['answer'])}</div><div class="chat-topics">{''.join('<span>'+e(t)+'</span>' for t in s['chatTags'])}</div><p class="example-label">{e(s['small'])}</p></div>'''
 image=f'<div class="object-stage" data-scene="{s["type"]}" aria-hidden="true"><img class="scene-poster" src="{a}assets/scenes/{s["type"]}.svg" width="800" height="640" alt="" loading="lazy"></div>'
 if s['type']=='nutrition':
  labels=['بروتين','كارب','دهون'] if d['brand']=='أثر' else ['Protein','Carbs','Fat']
  image+='<div class="macro-labels">'+''.join(f'<span class="macro macro-{i}"><i></i>{e(t)}</span>' for i,t in enumerate(labels))+'</div>'
 return image+f'<div class="scene-caption"><span>{e(s["statLabel"])}</span><strong dir="auto">{e(s["stat"])}</strong></div>'

def home(locale):
 d=json.loads((ROOT/'content'/locale/'site.json').read_text());a='./' if locale=='ar' else '../'
 hero=f'''<main id="main-content" tabindex="-1">
 <section class="hero" id="top" data-story-section>
  <div class="hero-sticky">
   <div class="hero-inner container">
    <div class="hero-copy">
     <p class="eyebrow hero-eyebrow"><span class="live-dot" aria-hidden="true"></span>{e(d['iphone'])}</p>
     <h1>{headline(d['heroHeading'])}</h1>
     <p class="hero-description">{br(d['heroCopy'])}</p>
     <div class="hero-actions">{button(d)}<a class="text-link" href="#explore">{e(d['learn'])}<span aria-hidden="true">↓</span></a></div>
    </div>
    <div class="hero-visual">
     <div class="hero-art object-stage" data-scene="hero" aria-hidden="true"><img class="scene-poster" src="{a}assets/scenes/hero.svg" width="960" height="820" alt="" fetchpriority="high"></div>
     <div class="eclipse-sequence" data-eclipse-sequence aria-hidden="true" hidden>
      <span>{e(d['eclipseCue'])}</span><span class="eclipse-meter"><span></span></span>
      <span class="eclipse-phase" data-eclipse-phase data-first="{e(d['eclipsePhases'][0])}" data-total="{e(d['eclipsePhases'][1])}" data-final="{e(d['eclipsePhases'][2])}">{e(d['eclipsePhases'][0])}</span>
     </div>
    </div>
   </div>
   <div class="hero-baseline container">
    <a href="#explore" class="scroll-cue"><span aria-hidden="true">↓</span>{e(d['scroll'])}</a>
    <div>{''.join('<span>'+e(x)+'</span>' for x in d['heroFooter'])}</div>
    <span class="edition" lang="en">ATHAR / EVERYDAY</span>
   </div>
  </div>
 </section>
 <section class="intro container" id="explore" data-ambient-region><p class="eyebrow">{e(d['eyebrow'])}</p><h2>{br(d['intro'])}</h2><p>{e(d['introCopy'])}</p><span class="intro-line" aria-hidden="true"></span></section>'''
 sections=[]
 for s in d['scenes']:
  sections.append(f'''<section class="story-section scene-{s['type']}" id="{s['id']}" data-story-section data-ambient-region><div class="story-sticky"><div class="container story-grid">
 <div class="story-copy"><div class="chapter-label"><span class="chapter-number">{s['number']}</span><span>{e(s['label'])}</span><span class="chapter-rule" aria-hidden="true"></span></div><h2>{headline(s['heading'])}</h2><p>{e(s['copy'])}</p><a class="feature-link" href="#{s['detail']}" data-feature="{s['detail']}">{e(d['discover'])}<span class="plus" aria-hidden="true">+</span></a></div>
 <div class="scene-visual">{visual(s,d,a)}</div><div class="scene-footnote"><span>{e(s['note'])}</span><span>{e(s['small']) if s['type']!='chat' else e(d['example'])}</span></div></div></div></section>''')
 guide=f'<section class="feature-guide container" id="guide" data-ambient-region><header><p class="eyebrow">{e(d["guideLabel"])}</p><h2>{e(d["allFeatures"])}</h2><p>{e(d["guideCopy"])}</p></header><div class="guide-groups">'
 for i,g in enumerate(d['guideGroups']):
  guide+=f'<details class="guide-group" id="{g["id"]}" open><summary><span class="group-index">0{i+1}</span><span>{e(g["title"])}</span><span class="group-count">{len(g["topics"]):02}</span><span class="plus" aria-hidden="true">+</span></summary><div class="guide-topics">'
  for t in g['topics']:
   guide+=f'<details class="guide-topic" id="{t["id"]}"><summary><span>{e(t["title"])}</span><span aria-hidden="true">+</span></summary><div class="guide-answer">{t["html"]}</div></details>'
  guide+='</div></details>'
 guide+='</div></section>'
 closing=f'''<section class="closing" data-ambient-region><div class="container"><img src="{a}assets/athar-icon.webp" alt="" width="76" height="76" loading="lazy"><h2>{headline(d['closing'])}</h2><p>{e(d['closingCopy'])}</p>{button(d)}<span class="closing-platform">{e(d['iphone'])}</span></div></section></main>'''
 return shell(locale,'',hero+''.join(sections)+guide+closing,True)

def build():
 for locale in ['ar','en']:
  folder=ROOT if locale=='ar' else ROOT/'en';folder.mkdir(exist_ok=True)
  (folder/'index.html').write_text(home(locale))
  for slug in PAGES:
   source=ROOT/'content'/locale/(slug+'.html')
   if not source.exists(): raise FileNotFoundError(source)
   target=folder/slug;target.mkdir(exist_ok=True)
   (target/'index.html').write_text(shell(locale,slug,source.read_text()))
 urls=[CANONICAL+prefix+('/'+s if s else '')+'/' for prefix in ['', '/en'] for s in ['',*PAGES]]
 (ROOT/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join('<url><loc>'+u+'</loc></url>\n' for u in urls)+'</urlset>\n')
 print('Generated 12 static pages and sitemap.')

if __name__=='__main__':build()
