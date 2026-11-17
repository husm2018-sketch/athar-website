import type { CSSProperties } from "react";

const stars = Array.from({ length: 135 }, (_, i) => {
  const spread = (seed: number) =>
    (Math.sin(seed * 127.1 + 18.37) * 43758.5453) % 1;
  return {
    left: `${Math.abs(spread(i + 1)) * 100}%`,
    top: `${Math.abs(spread(i + 184)) * 90}%`,
    opacity: 0.18 + Math.abs(spread(i + 320)) * 0.67,
    "--star-size": `${i % 18 === 0 ? 3 : i % 3 === 0 ? 2 : 1}px`,
    "--glow-delay": `${-(i % 13)}s`,
  } as CSSProperties;
});

export function SpaceBackdrop() {
  return (
    <div className="space-backdrop" aria-hidden="true">
      <div className="night-glow" />
      <div className="starfield">
        {stars.map((style, i) => (
          <i key={i} style={style} />
        ))}
      </div>
      <div className="eclipse" />
      <div className="meteor-field">
        <i />
        <i />
        <i />
      </div>
      <div className="space-ground" />
    </div>
  );
}
