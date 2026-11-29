#!/usr/bin/env python3
"""Code-native still compositions for reduced motion and unavailable WebGL."""
from pathlib import Path
import math
root=Path(__file__).resolve().parents[1]/'assets'/'scenes';root.mkdir(parents=True,exist_ok=True)
def svg(body,view='0 0 800 640'):
 return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="{view}" fill="none"><defs>
 <linearGradient id="gold" x1="0" y1="0" x2=".85" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#fff0ba"/><stop offset=".22" stop-color="#cda554"/><stop offset=".48" stop-color="#6c5022"/><stop offset=".7" stop-color="#e8c875"/><stop offset="1" stop-color="#fff2c8"/></linearGradient>
 <linearGradient id="dark" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#42474a"/><stop offset=".3" stop-color="#1c2023"/><stop offset=".7" stop-color="#0b0d0f"/><stop offset="1" stop-color="#292e31"/></linearGradient>
 <radialGradient id="face"><stop stop-color="#24282a"/><stop offset=".7" stop-color="#131618"/><stop offset="1" stop-color="#080a0c"/></radialGradient>
 <radialGradient id="glow"><stop stop-color="#ac8638" stop-opacity=".17"/><stop offset="1" stop-color="#ac8638" stop-opacity="0"/></radialGradient>
 <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter></defs>{body}</svg>\n'''
hero = """
<defs>
  <radialGradient id="corona">
    <stop offset=".61" stop-color="#d9942d" stop-opacity="0"/>
    <stop offset=".65" stop-color="#f2c06b" stop-opacity=".74"/>
    <stop offset=".69" stop-color="#b36d24" stop-opacity=".35"/>
    <stop offset=".79" stop-color="#93581f" stop-opacity=".14"/>
    <stop offset="1" stop-color="#93581f" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="planet" cx=".28" cy=".25" r=".77">
    <stop stop-color="#16191c"/>
    <stop offset=".64" stop-color="#0b0d10"/>
    <stop offset="1" stop-color="#050609"/>
  </radialGradient>
</defs>
<circle cx="480" cy="402" r="342" fill="url(#corona)"/>
<ellipse cx="480" cy="402" rx="371" ry="142" transform="rotate(-16 480 402)" stroke="#b2864a" stroke-opacity=".38" stroke-width="2.6"/>
<ellipse cx="480" cy="402" rx="329" ry="154" transform="rotate(46 480 402)" stroke="#b2864a" stroke-opacity=".27" stroke-width="2"/>
<circle cx="480" cy="402" r="224" stroke="#d69c52" stroke-opacity=".64" stroke-width="4"/>
<circle cx="480" cy="402" r="222" fill="url(#planet)"/>
<path d="M523 182 A224 224 0 0 1 698 351" stroke="url(#gold)" stroke-width="4" stroke-linecap="round"/>
<path d="M263 456 A224 224 0 0 0 382 603" stroke="#d59c4f" stroke-opacity=".66" stroke-width="3" stroke-linecap="round"/>
<g transform="rotate(46 480 402)">
  <path d="M151 402 A329 154 0 0 0 809 402" stroke="#a68147" stroke-opacity=".65" stroke-width="2.2"/>
  <circle cx="309" cy="534" r="4.1" fill="#ffe9b3"/>
</g>
<g transform="rotate(-16 480 402)">
  <path d="M109 402 A371 142 0 0 0 851 402" stroke="#b68b50" stroke-opacity=".86" stroke-width="2.6"/>
  <path d="M649 529 A371 142 0 0 0 796 476" stroke="url(#gold)" stroke-width="3.5" stroke-linecap="round"/>
  <circle cx="796" cy="476" r="5.7" fill="#fff0c3"/>
</g>
"""
(root/'hero.svg').write_text(svg(hero, '0 0 960 820'))
body='<ellipse cx="400" cy="535" rx="190" ry="23" fill="#000" filter="url(#shadow)"/><circle cx="400" cy="300" r="229" fill="url(#glow)"/><circle cx="406" cy="308" r="187" fill="#07090b" stroke="#292c2d" stroke-width="12"/><circle cx="400" cy="295" r="185" fill="url(#face)" stroke="url(#gold)" stroke-width="8"/><circle cx="400" cy="295" r="171" stroke="#fff1bd" stroke-opacity=".14"/>'
for i in range(60):
 a=i*math.pi/30;r=153 if i%5 else 145
 body+=f'<path d="M{400+math.sin(a)*r:.2f} {295-math.cos(a)*r:.2f} L{400+math.sin(a)*160:.2f} {295-math.cos(a)*160:.2f}" stroke="{ "#d8b76b" if i%5==0 else "#61605a"}" stroke-width="{2 if i%5==0 else 1}"/>'
body+='<path d="M400 295 476 341M400 295 400 187" stroke="url(#gold)" stroke-width="9" stroke-linecap="round"/><circle cx="400" cy="295" r="11" fill="url(#gold)"/><path d="M552 205a176 176 0 0 1 0 176" stroke="#e8c875" stroke-width="3" stroke-linecap="round"/>'
(root/'clock.svg').write_text(svg(body))
body='<ellipse cx="400" cy="510" rx="205" ry="29" fill="#000" filter="url(#shadow)"/><ellipse cx="400" cy="320" rx="250" ry="220" fill="url(#glow)"/><g transform="rotate(-12 400 320)"><ellipse cx="400" cy="340" rx="230" ry="150" fill="#101315" stroke="#404749" stroke-width="10"/><ellipse cx="400" cy="317" rx="230" ry="150" fill="url(#dark)" stroke="url(#gold)" stroke-width="6"/><ellipse cx="400" cy="317" rx="188" ry="119" fill="url(#face)" stroke="#424645"/>'
for x,y,r in [(325,280,38),(375,262,29),(300,330,27),(347,339,34)]:body+=f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{r*.65}" fill="#44634b" stroke="#6c8865"/>'
body+='<rect x="395" y="264" width="95" height="74" rx="23" fill="url(#gold)" transform="rotate(16 445 300)"/><path d="m403 280 63 18m-68-1 63 18m-67-1 61 18" stroke="#624b2c" stroke-width="4" stroke-linecap="round"/><ellipse cx="428" cy="370" rx="66" ry="30" fill="#b5ac8a"/><ellipse cx="433" cy="364" rx="66" ry="30" fill="#d5cba8"/></g>'
(root/'nutrition.svg').write_text(svg(body))
body='<ellipse cx="400" cy="540" rx="260" ry="20" fill="#000" filter="url(#shadow)"/>'
for x,y in [(145,190),(405,190),(145,360),(405,360)]:
 body+=f'<g transform="translate({x} {y}) rotate(-8 100 70)"><rect x="0" y="15" width="225" height="140" rx="26" fill="#131719" stroke="#3a3e3f"/><rect width="225" height="140" rx="26" fill="url(#dark)" stroke="url(#gold)" stroke-width="2"/><rect x="13" y="13" width="199" height="114" rx="19" fill="#0d1112" stroke="#48483d"/><rect x="28" y="29" width="78" height="80" rx="13" fill="#c4ab71"/><circle cx="146" cy="47" r="20" fill="#506f4e"/><circle cx="170" cy="69" r="23" fill="#456845"/><circle cx="138" cy="88" r="22" fill="#6a8558"/><path d="M119 22v95" stroke="#585749"/></g>'
(root/'prep.svg').write_text(svg(body))
body='<ellipse cx="400" cy="520" rx="280" ry="28" fill="#000" filter="url(#shadow)"/><path d="M100 495h610" stroke="#525047" stroke-opacity=".5"/>'
for i,h in enumerate([220,180,210,190,230,170,200]):
 x=115+i*82;y=490-h
 body+=f'<path d="M{x} {y}l14-9h45l-14 9Z" fill="#f0d38f"/><path d="M{x+45} {y}l14-9v{h}l-14 9Z" fill="#5f4d2a"/><rect x="{x}" y="{y}" width="45" height="{h}" rx="3" fill="url(#gold)"/><path d="M{x} {y+1}h45" stroke="#fff1c7"/>'
(root/'cycling.svg').write_text(svg(body))
body='<ellipse cx="400" cy="475" rx="250" ry="23" fill="#000" filter="url(#shadow)"/><ellipse cx="400" cy="310" rx="290" ry="190" fill="url(#glow)"/><g transform="rotate(-24 400 320)"><rect x="180" y="299" width="440" height="43" rx="15" fill="url(#dark)" stroke="#64645a"/>'
for x in [180,220,260,500,540,580]:
 h=185 if x in [220,540] else 150
 body+=f'<rect x="{x}" y="{320-h/2}" width="48" height="{h}" rx="14" fill="url(#dark)" stroke="#4b5051" stroke-width="2"/><path d="M{x+10} {330-h/2}v{h-20}" stroke="url(#gold)" stroke-width="3"/>'
body+='<rect x="330" y="299" width="140" height="43" rx="5" fill="#242829"/>'
for x in range(336,468,7):body+=f'<path d="M{x} 303v35" stroke="#505452" stroke-width="1"/>'
body+='</g>'
(root/'workout.svg').write_text(svg(body))
body='<ellipse cx="400" cy="455" rx="280" ry="35" fill="url(#glow)"/><path d="M100 450h590M100 350h590M100 250h590M100 150h590" stroke="#ffffff" stroke-opacity=".06"/><path d="M120 430C190 435 185 370 260 370S340 315 390 325 470 240 520 252 620 165 680 140" stroke="#795f2d" stroke-width="13"/><path d="M120 426C190 431 185 366 260 366S340 311 390 321 470 236 520 248 620 161 680 136" stroke="url(#gold)" stroke-width="7" stroke-linecap="round"/>'
for x,y in [(120,426),(260,366),(390,321),(520,248),(680,136)]:body+=f'<circle cx="{x}" cy="{y}" r="9" fill="#0d1011" stroke="url(#gold)" stroke-width="4"/>'
(root/'progress.svg').write_text(svg(body))
print('Generated seven complete static scene illustrations.')
