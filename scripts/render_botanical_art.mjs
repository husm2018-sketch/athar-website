import { chromium } from 'playwright';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
const { ports, groundLine } = JSON.parse(await readFile('src/data/botanicalGeometry.json', 'utf8'));
const tips = JSON.parse(await readFile('src/data/rootTips.json', 'utf8'));
await mkdir('assets/space', { recursive: true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const result = await page.evaluate(({ports,groundLine,tips}) => {
    let seed = 34817;
    const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    function canvas(w, h) {
      const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2;
      const ctx = c.getContext('2d'); ctx.scale(2, 2); return [c, ctx];
    }
    function line(ctx, d, width = 1.5) {
      ctx.strokeStyle = '#c6c7ce'; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.stroke(new Path2D(d));
    }
    function foliage(ctx, cx, cy, rx, ry, gold = false) {
      // Small irregular lobes form one dense, broken botanical silhouette.
      const lobes = [];
      for (let j = 0; j < 29; j++) {
        const a = random() * Math.PI * 2, r = Math.sqrt(random());
        lobes.push([cx + Math.cos(a) * rx * r * .8, cy + Math.sin(a) * ry * r * .8, rx * (.10 + random() * .26), ry * (.15 + random() * .24)]);
      }
      for (const [x, y, w, h] of lobes) {
        for (let k = 0; k < w * h * 1.4; k++) {
          const a = random() * Math.PI * 2, r = Math.sqrt(random());
          const px = x + Math.cos(a) * w * r, py = y + Math.sin(a) * h * r;
          const tone = Math.floor(178 + random() * 39);
          ctx.fillStyle = gold ? `rgb(${tone+17},${tone-8},${tone-62})` : `rgb(${tone},${tone+1},${tone+3})`;
          const size = .35 + random() * 1.25;
          ctx.beginPath(); ctx.ellipse(px, py, size, size * (.45 + random() * .65), random() * Math.PI, 0, Math.PI*2); ctx.fill();
        }
      }
      // Fine holes leave the background visible, like the reference's printed grain.
      ctx.save(); ctx.globalCompositeOperation = 'destination-out';
      for (let j=0; j < rx * ry * .26; j++) {
        const a=random()*Math.PI*2,r=Math.sqrt(random());
        ctx.fillStyle = `rgba(0,0,0,${.2+random()*.7})`;
        ctx.fillRect(cx+Math.cos(a)*rx*r,cy+Math.sin(a)*ry*r,.4+random()*1.15,.4+random()*1.15);
      }
      ctx.restore();
    }
    const [leaves, lc] = canvas(160, 120);
    foliage(lc,80,60,72,52);
    const [tree, ctx] = canvas(1400,900);
    ctx.fillStyle='#c6c7ce';
    ctx.fill(new Path2D(`M690 ${groundLine} Q696 810 695 747 C696 608 700 472 699 355 Q698 204 687 120 Q709 193 706 351 C709 517 704 658 706 748 Q704 817 718 ${groundLine} Z`));
    const clusters = [
      [681,128,31,37], [715,163,38,44], [681,205,45,42],
      [735,242,57,46], [661,262,59,46], [753,294,52,51],
      [628,322,59,56], [685,338,57,54], [762,353,61,51],
      [616,386,57,48], [675,413,60,51], [768,425,63,45],
      [620,468,54,48], [697,477,49,55], [775,481,54,49],
      [650,530,62,46], [744,549,61,51], [655,582,49,45],
      [722,605,55,44], [755,645,41,40], [663,648,46,35],
      [678,709,44,31], [730,704,40,31]
    ];
    for (const [x,y,rx,ry] of clusters) {
      const startY = y+60+random()*30;
      line(ctx,`M702 ${startY} Q${x} ${y+40} ${x} ${y}`, 2.4);
      for(let n=0;n<5;n++) {
        const px=x+(random()-.5)*rx, py=y+(random()-.5)*ry;
        line(ctx,`M${x} ${y+24} Q${px} ${py+12} ${px} ${py}`, .7);
      }
    }
    for (const p of Object.values(ports)) {
      line(ctx,`M701 ${p.trunkY} Q${p.x-p.side*48} ${p.y+19} ${p.x} ${p.y} L${p.x+p.side*65} ${p.y-13}`, 1.8);
      // Forked shoots alternate between lone blades, pairs and bare tips.
      for (let along = 5 + random()*6; along < 63; along += 6 + random()*13) {
        const flip = random() > .38 ? -1 : 1;
        const x = p.x + p.side*along, y = p.y - along*.2;
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(p.side, flip);
        const reach = 5 + random()*7, height = 2 + random()*5;
        line(ctx,`M0 0 Q${reach*.55} .8 ${reach} ${height}`,.7);
        const count = 1 + Math.floor(random()*3);
        for (let i=0; i<count; i++) {
          const t = count === 1 ? .65 : .3 + .6*i/(count-1);
          ctx.save();
          ctx.translate(reach*t, height*t*t);
          ctx.rotate((i%2 ? -.65 : .8) + random()*.45);
          const length=3 + random()*4.6, breadth=1.2 + random()*1.8;
          ctx.fillStyle = ['#b1965e','#d8b971','#d9c598','#ad905d'][Math.floor(random()*4)];
          ctx.fill(new Path2D(`M0 0 Q${length*.36} ${-breadth} ${length} 0 Q${length*.44} ${breadth*1.3} 0 0Z`));
          ctx.restore();
        }
        ctx.restore();
      }
    }
    for (const cluster of clusters) foliage(ctx,...cluster);
    // The live roots continue from the six tips of the painted trunk.
    tips.forEach(({x,y}, i) => {
      const start=695+i*2.5, control=700+(x-700)*.23;
      ctx.fillStyle='#c6c7ce';
      ctx.fill(new Path2D(`M${start-3.8} 816 Q${control-4} 845 ${x-.9} ${y}
        L${x+.9} ${y} Q${control+5} 845 ${start+3.8} 816 Z`));
    });
    const [goldLeaves, goldContext] = canvas(160, 120);
    foliage(goldContext, 80, 60, 72, 52, true);
    const [ground,gc]=canvas(1400,145);
    for(let i=0;i<4800;i++) {
      const x=random()*1400, y=96+Math.sin(x*.014)*3, h=3+random()*random()*34;
      line(gc,`M${x} ${y+5} q${(random()-.5)*15} ${-h*.4} ${(random()-.5)*18} ${-h}`, .3+random()*.9);
    }
    for(let i=0;i<55;i++) {
      const x=random()*1400, width=5+random()*22;
      foliage(gc,x,90-random()*10,width,4+random()*10);
    }
    for(let i=0;i<48;i++) {
      const x=random()*1400, h=18+random()*65, bend=(random()-.5)*22;
      line(gc,`M${x} 99 Q${x+bend} ${99-h*.5} ${x+bend} ${99-h}`,.6);
      for(let j=0;j<4;j++) {
        const y=99-h+j*9, dx=(j%2?-1:1)*(3+random()*4);
        line(gc,`M${x+bend} ${y+6} l${dx} -6`,.5);
        foliage(gc,x+bend+dx,y,1.7+random()*2,2+random()*3,i%7===2 || i%11===3);
      }
    }
    for(let i=0;i<3200;i++) {
      const x=random()*1400, y=97+random()*random()*36;
      gc.fillStyle=`rgba(198,199,206,${.15+random()*.6})`;
      gc.fillRect(x,y,.4+random()*1.1,.4+random()*1.2);
    }
    return {'botanical-tree.webp':tree.toDataURL('image/webp',.94),'botanical-leaves.webp':leaves.toDataURL('image/webp',.94),'botanical-gold-leaves.webp':goldLeaves.toDataURL('image/webp',.94),'botanical-ground.webp':ground.toDataURL('image/webp',.9)};
  }, {ports,groundLine,tips});
  for (const [name,data] of Object.entries(result)) await writeFile(`assets/space/${name}`,Buffer.from(data.split(',')[1],'base64'));
} finally {await browser.close();}
