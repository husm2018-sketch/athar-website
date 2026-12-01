import { useEffect, useRef, type CSSProperties } from "react";

// Deterministic hash so server and client render the same sky.
const spread = (seed: number) => {
  let value = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b);
  value = Math.imul(value ^ (value >>> 16), 0xc2b2ae35);
  return ((value ^ (value >>> 13)) >>> 0) / 4294967296;
};

// Three depth layers: distant dust, mid stars, and a few bright near stars.
const layers = [
  { count: 150, seed: 1, size: [0.6, 1.1], opacity: [0.18, 0.5], depth: 0.25 },
  { count: 70, seed: 700, size: [1, 1.7], opacity: [0.35, 0.75], depth: 0.55 },
  { count: 16, seed: 1500, size: [1.8, 2.6], opacity: [0.7, 1], depth: 1 },
].map((layer, l) => ({
  depth: layer.depth,
  stars: Array.from({ length: layer.count }, (_, i) => {
    const s = layer.seed + i * 3;
    const warm = spread(s + 9) > 0.78;
    let x = spread(s) * 100;
    let y = spread(s + 1) * 92;
    // Gather half of the distant dust into a diagonal Milky Way band.
    if (l === 0 && i % 2 === 0) {
      const t = spread(s + 5);
      x = t * 100;
      y = 8 + t * 46 + (spread(s + 6) - 0.5) * 22;
    }
    return {
      left: `${x.toFixed(2)}%`,
      top: `${y.toFixed(2)}%`,
      opacity: Number((layer.opacity[0] + spread(s + 2) * (layer.opacity[1] - layer.opacity[0])).toFixed(3)),
      "--star-size": `${(layer.size[0] + spread(s + 3) * (layer.size[1] - layer.size[0])).toFixed(2)}px`,
      "--star-color": warm ? "#f4d99a" : "#ece6d8",
      "--twinkle": `${(3.5 + spread(s + 4) * 6).toFixed(2)}s`,
      "--glow-delay": `${-(spread(s + 7) * 9).toFixed(2)}s`,
    } as CSSProperties;
  }),
}));

const fireflies = Array.from({ length: 22 }, (_, i) => ({
  left: `${(4 + spread(i + 4000) * 92).toFixed(2)}%`,
  top: `${(62 + spread(i + 4100) * 30).toFixed(2)}%`,
  "--fly-x": `${((spread(i + 4200) - 0.5) * 120).toFixed(0)}px`,
  "--fly-y": `${(-30 - spread(i + 4300) * 90).toFixed(0)}px`,
  "--fly-time": `${(9 + spread(i + 4400) * 10).toFixed(2)}s`,
  "--fly-delay": `${-(spread(i + 4500) * 14).toFixed(2)}s`,
  "--fly-size": `${(2 + spread(i + 4600) * 2.4).toFixed(2)}px`,
} as CSSProperties));

export function SpaceBackdrop() {
  const backdrop = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = backdrop.current;
    if (!element) return;
    let visible = true;
    const update = () => { element.dataset.idle = String(!visible || document.hidden); };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); });
    observer.observe(element);
    document.addEventListener("visibilitychange", update);
    update();

    // Gentle pointer parallax; skipped for touch and reduced motion.
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(pointer: fine)").matches;
    let frame = 0, tx = 0, ty = 0, cx = 0, cy = 0;
    const step = () => {
      cx += (tx - cx) * 0.06;
      cy += (ty - cy) * 0.06;
      element.style.setProperty("--px", cx.toFixed(4));
      element.style.setProperty("--py", cy.toFixed(4));
      frame = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.0005 ? requestAnimationFrame(step) : 0;
    };
    const move = (event: PointerEvent) => {
      tx = event.clientX / innerWidth - 0.5;
      ty = event.clientY / innerHeight - 0.5;
      if (!frame && visible) frame = requestAnimationFrame(step);
    };
    if (!still) window.addEventListener("pointermove", move, { passive: true });
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <div ref={backdrop} className="space-backdrop" aria-hidden="true">
      <div className="sky-window">
        <div className="night-glow" />
        <div className="milky-way" />
        <div className="aurora">
          <i />
          <i />
          <i />
        </div>
        {layers.map((layer, l) => (
          <div key={l} className="starfield" data-layer={l} style={{ "--depth": layer.depth } as CSSProperties}>
            {layer.stars.map((style, i) => (
              <i key={i} style={style} />
            ))}
          </div>
        ))}
        <div className="meteor-field">
          <i />
          <i />
          <i />
        </div>
        <div className="horizon-mist" />
        <div className="firefly-field">
          {fireflies.map((style, i) => (
            <i key={i} style={style} />
          ))}
        </div>
        <div className="sky-vignette" />
      </div>
    </div>
  );
}
