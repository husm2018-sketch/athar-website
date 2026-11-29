import { useLayoutEffect, useRef } from "react";

// Both limbs end at the live text/control bounds so translations and font
// changes do not separate the drawing from its captions.
export function IntroBough() {
  const drawing = useRef<SVGSVGElement>(null);
  useLayoutEffect(() => {
    const svg = drawing.current;
    const scene = svg?.closest(".orbital-scene");
    const camera = scene?.querySelector<HTMLElement>(".orbit-camera");
    const intro = scene?.querySelector<HTMLElement>(".orbit-intro");
    const headline = intro?.querySelector("h1");
    const action = intro?.querySelector(".cta");
    if (!svg || !camera || !intro || !headline || !action) return;
    const paths = svg.querySelectorAll<SVGPathElement>(":scope > path");
    const buds = svg.querySelectorAll<SVGUseElement>("use");
    const draw = () => {
      const area = svg.getBoundingClientRect();
      const world = camera.getBoundingClientRect();
      const scale = world.width / 1400;
      const stacked = matchMedia("(max-width: 1000px)").matches;
      const x = world.left - area.left + (stacked ? 672 : 685) * scale;
      const y = world.top - area.top + (stacked ? 133 : 706) * scale;
      const h = headline.getBoundingClientRect(), a = action.getBoundingClientRect();
      const hx = (stacked ? h.left-6 : h.right+7) - area.left, hy = h.top - area.top + h.height*.52;
      const ax = (stacked ? a.left-6 : a.right+7) - area.left, ay = a.top - area.top + a.height*.54;
      const jointX = stacked ? Math.max(8, Math.min(hx,ax)-17) : x+(hx-x)*.59;
      const jointY = stacked ? ay+23 : y+(hy-y)*.44;
      paths[0].setAttribute("d", `M${x} ${y} Q${stacked?jointX:x+(jointX-x)*.35} ${y-7} ${jointX} ${jointY} Q${jointX-6} ${hy+12} ${hx} ${hy}`);
      paths[1].setAttribute("d", `M${jointX} ${jointY} Q${stacked?jointX:jointX+(ax-jointX)*.45} ${ay} ${ax} ${ay}`);
      const samples = [.09, .13, .23, .52, .59, .82];
      buds.forEach((bud, i) => {
        const limb = paths[i < 4 ? 0 : 1];
        const distance = limb.getTotalLength()*samples[i];
        const from = limb.getPointAtLength(distance), to = limb.getPointAtLength(distance+1);
        const angle = Math.atan2(to.y-from.y, to.x-from.x)*180/Math.PI;
        bud.setAttribute("transform", `translate(${from.x} ${from.y}) rotate(${angle+(i%2?8:-13)}) scale(${i%3===0?.98:.65} ${i%2?-1:1})`);
      });
    };
    const observer = new ResizeObserver(draw);
    for (const el of [svg, intro, headline, action]) observer.observe(el);
    camera.addEventListener("transitionend", draw);
    draw();
    return () => { observer.disconnect(); camera.removeEventListener("transitionend", draw); };
  }, []);
  return <svg ref={drawing} className="intro-bough" aria-hidden="true"><defs><path id="intro-leaf" d="M0 0 Q2 -5 8 -4 Q6 0 0 0Z" fill="#c7a866" stroke="none" /></defs>
    <path/><path/>{Array.from({length:6}, (_, i) => <use key={i} href="#intro-leaf" />)}</svg>;
}
