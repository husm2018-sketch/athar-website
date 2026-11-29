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
    // Work in CSS pixels. The actual trunk and actual links remain connected
    // through camera moves, RTL layout, zoom, and font/viewport changes.
    function draw() {
      if (!menu || !camera) return;
      const box = menu.getBoundingClientRect();
      const world = camera.getBoundingClientRect();
      const scale = world.width / 1400;
      const ends = labels.map(link => link.getBoundingClientRect());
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
        let stem = `M${x} ${y} C${handleX} ${handleY} ${x + dx * .32} ${my - twist} ${mx} ${my}
          S${ex - twist} ${ey - dy * .28} ${ex} ${ey}`;
        let hair = `M${mx} ${my} q${dx * .13} ${dy * .07} ${dx * .18 + twist} ${dy * .22}
          t${dx * .07} ${dy * .13}`;
        if (window.matchMedia("(max-width: 760px)").matches && i >= 2) {
          // The deeper roots follow the centre aisle past the preceding row.
          const side = Math.sign(ex - box.width / 2);
          const aisle = box.width / 2 + side * (i >= 4 ? 5 : 16);
          const turn = ey - 26;
          stem = `M${x} ${y} C${handleX} ${handleY} ${aisle} ${turn - 38} ${aisle} ${turn}
            C${aisle} ${turn + 21} ${ex} ${ey - 20} ${ex} ${ey}`;
          hair = `M${aisle} ${turn} q${-side * 7} 15 ${-side * 4} 23`;
        }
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
    let frame = 0;
    const track = () => {
      draw();
      if (camera.getAnimations().some(animation => animation.playState === "running")) frame = requestAnimationFrame(track);
    };
    const update = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(track); };
    draw();
    const observer = new ResizeObserver(update);
    observer.observe(menu);
    if (scene) observer.observe(scene);
    if (back) observer.observe(back);
    if (camera.parentElement) observer.observe(camera.parentElement);
    labels.forEach(link => observer.observe(link));
    camera.addEventListener("transitionrun", update);
    camera.addEventListener("transitionend", update);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      camera.removeEventListener("transitionrun", update);
      camera.removeEventListener("transitionend", update);
    };
  }, [group, hasDocument]);

  return <svg ref={drawing} className="roots-drawing" aria-hidden="true">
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
