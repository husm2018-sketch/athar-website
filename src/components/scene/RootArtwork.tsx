import { useLayoutEffect, useRef, type CSSProperties } from "react";
import leaves from "../../../assets/space/botanical-leaves.webp";
import goldLeaves from "../../../assets/space/botanical-gold-leaves.webp";
import tips from "../../data/rootTips.json";
import type { NodeId } from "../../data/treeNodes";

const baseSprigs = [.32, .49, .63, .79];
const extensionSprigs = [.42, .57, .73];

function positionSprigs(container: SVGGElement, curve: SVGPathElement, positions: number[], width: number, seed: number) {
  const length = curve.getTotalLength();
  container.querySelectorAll<SVGGElement>(".root-sprig").forEach((sprig, index) => {
    const fraction = positions[index] + Math.sin((seed + 1)*(index + 2))*.024;
    const at = length * fraction;
    const point = curve.getPointAtLength(at);
    const next = curve.getPointAtLength(at + 1);
    const angle = Math.atan2(next.y - point.y, next.x - point.x) * 180 / Math.PI;
    const scale = Math.min(1.18, Math.max(.61, width / 750)) * (1.14 - index*.1);
    const side = (seed + index)%3 === 0 ? -1 : 1;
    sprig.setAttribute("transform", `translate(${point.x} ${point.y}) rotate(${angle}) scale(${scale} ${side*scale})`);
  });
}

function Sprigs({ positions, seed }: { positions: number[]; seed: number }) {
  return positions.map((position, index) => {
    const reach = 9 + (seed + index*3)%7;
    const height = 8 + (seed*3 + index)%6;
    const width = 16 + (seed + index*5)%9;
    const source = (seed + index)%3 === 1 ? leaves : goldLeaves;
    return <g className="root-sprig" key={position}>
      <g className="root-sprig-bud" style={{ "--sprig-delay": `${Math.round(position * 470)}ms` } as CSSProperties}>
        <path d={`M0 0 Q${reach*.7} 1 ${reach} ${height}`} />
        <image href={source.src} x={reach-width*.26} y={height-width*.25}
          width={width} height={width*.72} transform={`rotate(${index%2 ? 12 : -21} ${reach} ${height})`} />
      </g>
    </g>;
  });
}

export function RootArtwork({ ids, active, group, hasDocument }: {
  ids: string[];
  active: string | null;
  group: NodeId | null;
  hasDocument: boolean;
}) {
  const drawing = useRef<SVGSVGElement>(null);
  useLayoutEffect(() => {
    const svg = drawing.current;
    const menu = svg?.parentElement;
    if (!svg || !menu) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < .12) return;
      svg.dataset.grown = "true";
      observer.disconnect();
    }, { threshold: .12 });
    observer.observe(menu);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const svg = drawing.current;
    const menu = svg?.parentElement;
    const scene = menu?.closest(".orbital-scene");
    const camera = scene?.querySelector<HTMLElement>(".orbit-camera");
    if (!svg || !menu || !camera) return;
    const drawings = [...svg.querySelectorAll<SVGGElement>(".root-shoot")];
    const back = menu.parentElement?.querySelector(".root-close");
    const labels = [...menu.querySelectorAll("a")];
    // Phones: the six links sit in three mirrored pairs either side of the
    // trunk. Each root leaves its painted tip heading down and turns into its
    // link. The outermost tip feeds the nearest pair and the innermost the
    // deepest, so the roots fan out without crossing or passing under a label.
    function drawPaired(box: DOMRect, world: DOMRect, scale: number, ends: DOMRect[]) {
      const centre = world.left - box.left + 700 * scale;
      const sides = ends.map(rect => rect.left + rect.width / 2 - box.left < centre ? -1 : 1);
      let deepest = 0, top = Infinity;
      ends.forEach((label, i) => {
        const side = sides[i];
        const rank = ends.filter((other, j) => sides[j] === side && other.top < label.top - 2).length;
        const ownTips = tips.filter(tip => Math.sign(tip.x - 700) === side)
          .sort((a, b) => side * (b.x - a.x));
        const tip = ownTips[Math.min(rank, ownTips.length - 1)];
        const x = world.left - box.left + tip.x * scale, y = world.top - box.top + tip.y * scale;
        const ex = (side < 0 ? label.right : label.left) - box.left - side * 7;
        const ey = label.top - box.top + label.height / 2;
        const reach = Math.abs(ex - x);
        // Lean outward a touch at first, the way a root splays from the crown.
        const lean = side * Math.min(4, reach * .15);
        const stem = `M${x} ${y} C${x + lean} ${y + (ey - y) * .5} ${ex - side * Math.min(30, reach * .95)} ${ey} ${ex} ${ey}`;
        const root = drawings[i];
        const core = root.querySelector<SVGPathElement>(".root-stem")!;
        core.setAttribute("d", stem);
        // Fine rootlets along the lower half, alternating to either side.
        const length = core.getTotalLength();
        const hair = [.42, .66, .86].map((at, n) => {
          const p = core.getPointAtLength(length * at), q = core.getPointAtLength(length * at + 1);
          const angle = Math.atan2(q.y - p.y, q.x - p.x);
          const turn = (n % 2 ? -1 : 1) * side * .9 + .35;
          const size = 7 - n * 1.4;
          const tx = Math.cos(angle + turn) * size, ty = Math.abs(Math.sin(angle + turn) * size) + 2;
          return `M${p.x} ${p.y} q${tx * .35} ${ty * .55} ${tx} ${ty}`;
        }).join(" ");
        root.querySelector(".root-hair")!.setAttribute("d", hair);
        deepest = Math.max(deepest, ey);
        top = Math.min(top, y);
      });
      // A fine taproot holds the centre line and fades below the last pair.
      const tap = svg?.querySelector<SVGPathElement>(".root-tap");
      const fade = svg?.querySelector<SVGLinearGradientElement>("#root-tap-fade");
      if (tap && fade) {
        const end = deepest + 46;
        tap.setAttribute("d", `M${centre} ${top - 4} C${centre + 2} ${top + (end - top) * .35} ${centre - 2} ${top + (end - top) * .7} ${centre} ${end}`);
        fade.setAttribute("y1", String(top));
        fade.setAttribute("y2", String(end));
      }
    }

    // Work in CSS pixels. The actual trunk and actual links remain connected
    // through RTL layout, zoom, and font/viewport changes.
    function draw() {
      if (!menu || !camera || !svg) return;
      const box = menu.getBoundingClientRect();
      const world = camera.getBoundingClientRect();
      const scale = world.width / 1400;
      const ends = labels.map(link => link.getBoundingClientRect());
      const paired = window.matchMedia("(max-width: 760px)").matches;
      svg.dataset.layout = paired ? "paired" : "spread";
      if (paired) return drawPaired(box, world, scale, ends);
      const ordered = [...ends].sort((a,b) => {
        const ax = a.left+a.width/2, bx = b.left+b.width/2;
        if (Math.abs(ax-bx)>2) return ax-bx;
        return ax < box.left+box.width/2 ? a.top-b.top : b.top-a.top;
      });
      const button = back?.getBoundingClientRect();
      ends.forEach((label, i) => {
        const tip = tips[ordered.indexOf(label)];
        const x = world.left - box.left + tip.x*scale, y = world.top - box.top + tip.y*scale;
        // Continue along the tangent of the matching root in the painted trunk.
        const handleX = x + (tip.x - (700+(tip.x-700)*.23))*.52*scale;
        const handleY = y + (tip.y-845)*.52*scale;
        const ex = label.x + label.width / 2 - box.x, ey = label.y - box.y - 3;
        const dx = ex - x, dy = ey - y;
        const mx = x + dx * .56, my = y + dy * .57;
        const twist = (i % 2 ? 1 : -1) * 8;
        const stem = `M${x} ${y} C${handleX} ${handleY} ${x + dx * .32} ${my - twist} ${mx} ${my}
          S${ex - twist} ${ey - dy * .28} ${ex} ${ey}`;
        const hair = `M${mx} ${my} q${dx * .13} ${dy * .07} ${dx * .18 + twist} ${dy * .22}
          t${dx * .07} ${dy * .13}`;
        const root = drawings[i];
        const core = root.querySelector<SVGPathElement>(".root-stem")!;
        core.setAttribute("d", stem);
        root.querySelector(".root-hair")!.setAttribute("d", hair);
        positionSprigs(root.querySelector(".root-base-sprigs")!, core, baseSprigs, box.width, i);

        if (!button) return;
        // The extension curves past its label and crosses toward the article
        // below the navigation so it cannot obscure other links.
        const side = ex < box.width/2 ? -1 : 1;
        const column = box.width <= 440
          ? ends.filter(rect => (rect.left + rect.width/2 - box.left < box.width/2 ? -1 : 1) === side)
          : [label];
        const edge = side < 0
          ? Math.min(...column.map(rect => rect.left))
          : Math.max(...column.map(rect => rect.right));
        const alley = Math.max(-3, Math.min(box.width+3, edge - box.left + side*20));
        const floor = box.height + 11;
        const endX = button.left + button.width*.48 - box.left;
        const endY = button.top - box.top - 8;
        const joint = core.getPointAtLength(core.getTotalLength()*.95);
        const extension = root.querySelector<SVGGElement>(".root-extension")!;
        const curve = extension.querySelector<SVGPathElement>(".root-continuation")!;
        curve.setAttribute("d", `M${joint.x} ${joint.y} C${joint.x} ${ey+4} ${alley} ${ey-12} ${alley} ${ey+14}
          C${alley} ${floor-10} ${alley} ${floor} ${alley+(endX-alley)*.28} ${floor}
          S${endX} ${floor+2} ${endX} ${endY}`);
        positionSprigs(extension, curve, extensionSprigs, box.width, i+6);
      });
    }
    // The roots fold away whenever the camera leaves the overview, so they
    // only need redrawing once it settles, never on every frame of a flight.
    let frame = 0;
    const update = (event?: Event) => {
      if (event?.type === "transitionend" && event.target !== camera) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    };
    // Draw now, and again once the scene has placed its camera this frame
    // (it runs after this effect; reduced motion moves it with no transition).
    draw();
    update();
    const observer = new ResizeObserver(() => update());
    observer.observe(menu);
    if (scene) observer.observe(scene);
    if (back) observer.observe(back);
    if (camera.parentElement) observer.observe(camera.parentElement);
    labels.forEach(link => observer.observe(link));
    camera.addEventListener("transitionend", update);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      camera.removeEventListener("transitionend", update);
    };
  }, [group, hasDocument]);

  return <svg ref={drawing} className="roots-drawing" aria-hidden="true">
    <defs>
      <linearGradient id="root-tap-fade" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#c6c7ce" stopOpacity=".9" />
        <stop offset=".72" stopColor="#c6c7ce" stopOpacity=".45" />
        <stop offset="1" stopColor="#c6c7ce" stopOpacity="0" />
      </linearGradient>
    </defs>
    <path className="root-tap" pathLength={1} stroke="url(#root-tap-fade)" />
    {ids.map((id, index) => <g className="root-shoot" key={id}
      style={{ "--root-delay": `${index*34}ms` } as CSSProperties}>
      <path className="root-stem" pathLength={1} />
      <path className="root-hair" pathLength={1} />
      <g className="root-base-sprigs"><Sprigs positions={baseSprigs} seed={index} /></g>
      <g className="root-extension" data-extended={id === active}>
        <path className="root-continuation" pathLength={1} />
        <Sprigs positions={extensionSprigs} seed={index+6} />
      </g>
    </g>)}
  </svg>;
}
