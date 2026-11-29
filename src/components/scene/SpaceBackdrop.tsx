import { useEffect, useRef, type CSSProperties } from "react";

const stars = Array.from({ length: 185 }, (_, i) => {
  const spread = (seed: number) => {
    let value = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b);
    value = Math.imul(value ^ (value >>> 16), 0xc2b2ae35);
    return ((value ^ (value >>> 13)) >>> 0) / 4294967296;
  };
  return {
    left: `${(spread(i + 1) * 100).toFixed(2)}%`,
    top: `${(spread(i + 184) * 90).toFixed(2)}%`,
    opacity: Number((0.12 + spread(i + 320) * 0.43).toFixed(3)),
    "--star-size": `${i % 23 === 0 ? 2 : i % 3 === 0 ? 1.3 : .8}px`,
    "--glow-delay": `${-(i % 13)}s`,
  } as CSSProperties;
});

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
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", update); };
  }, []);
  return (
    <div ref={backdrop} className="space-backdrop" aria-hidden="true">
      <div className="sky-window">
        <div className="night-glow" />
        <div className="starfield">
          {stars.map((style, i) => (
            <i key={i} style={style} />
          ))}
        </div>
        <div className="meteor-field">
          <i />
          <i />
          <i />
        </div>
      </div>
    </div>
  );
}
