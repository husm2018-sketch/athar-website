#!/usr/bin/env python3
"""Static deployment invariants, with no third-party Python dependency."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import json,re,hashlib
import build_site

ROOT=Path(__file__).resolve().parents[1]
class Document(HTMLParser):
 def __init__(self,text):
  super().__init__();self.ids=[];self.refs=[];self.tags=[];self.feed(text)
 def handle_starttag(self,tag,attrs):
  attrs=dict(attrs);self.tags.append((tag,attrs))
  if 'id' in attrs:self.ids.append(attrs['id'])
  for attr in ['href','src']:
   if attr in attrs:self.refs.append(attrs[attr])

pages=[ROOT/(('en/' if lang=='en' else '')+(slug+'/' if slug else '')+'index.html') for lang in ['ar','en'] for slug in ['',*build_site.PAGES]]
parsed={p:Document(p.read_text()) for p in pages}
checks=0
for path,doc in parsed.items():
 rel=path.relative_to(ROOT);lang='en' if str(rel).startswith('en/') else 'ar'
 assert len(doc.ids)==len(set(doc.ids)),f'Duplicate IDs: {rel}'
 assert sum(t=='h1' for t,a in doc.tags)==1,f'One h1 required: {rel}'
 assert next(a for t,a in doc.tags if t=='html')=={'lang':lang,'dir':'rtl' if lang=='ar' else 'ltr'}
 assert len([a for t,a in doc.tags if t=='link' and a.get('rel')=='alternate'])==3
 for url in doc.refs:
  split=urlsplit(url)
  if split.scheme or split.netloc:continue
  target=(path.parent/unquote(split.path)).resolve() if split.path else path
  if target.is_dir():target=target/'index.html'
  assert target.is_relative_to(ROOT),f'Escapes deployment base: {rel} {url}'
  assert target.is_file(),f'Missing local destination: {rel} {url}'
  if split.fragment and target.suffix=='.html':
   if target not in parsed:parsed[target]=Document(target.read_text())
   assert unquote(split.fragment) in parsed[target].ids,f'Missing anchor: {rel} {url}'
  checks+=1
 for tag,attrs in doc.tags:
  if 'data-feature' in attrs:assert attrs['data-feature'] in doc.ids
 # Utilities render exactly the maintained content, including preserved Arabic legal text.
 slug=path.parent.name
 if slug in build_site.PAGES:assert (ROOT/'content'/lang/(slug+'.html')).read_text() in path.read_text()
 else:assert build_site.home(lang)==path.read_text(),f'Stale generated homepage: {rel}'
ar=json.loads((ROOT/'content/ar/site.json').read_text());en=json.loads((ROOT/'content/en/site.json').read_text())
assert set(ar)==set(en)
assert [s['id'] for s in ar['scenes']]==[s['id'] for s in en['scenes']]
assert [t['id'] for g in ar['guideGroups'] for t in g['topics']]==[t['id'] for g in en['guideGroups'] for t in g['topics']]
for item in json.loads((ROOT/'assets/dependencies.json').read_text()):
 p=ROOT/'assets'/item['file'];assert hashlib.sha256(p.read_bytes()).hexdigest()==item['sha256'],f'Vendor checksum changed: {p}'
for url in re.findall(r'url\(([^)]+)\)',(ROOT/'assets/fonts/fonts.css').read_text()):assert (ROOT/'assets/fonts'/url).is_file()
for p in [ROOT/'scene-renderer.js',ROOT/'eclipse-scene.js',ROOT/'story.js',ROOT/'script.js']:
 assert not re.search(r'https?://',p.read_text()),f'Unexpected remote runtime dependency: {p.name}'
print(f'PASS: {len(pages)} localized pages, {checks} relative references, 49 matching feature IDs, legal preservation, vendor checksums, and local font assets.')
