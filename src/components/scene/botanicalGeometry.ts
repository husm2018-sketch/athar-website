import geometry from "../../data/botanicalGeometry.json";
import type { NodeId } from "../../data/treeNodes";

export const { ports, groundLine } = geometry;
export type Point = { x: number; y: number };

// The first section grows outward beyond the neighbouring twigs before rising.
const first = { x: 125, y: -92 };
const second = { x: 305, y: -212 };
const end = { x: 630, y: -182 };
const mix = (a: Point, b: Point, t: number): Point => ({ x:a.x+(b.x-a.x)*t, y:a.y+(b.y-a.y)*t });

function splitStem(t: number) {
  const a = { x:first.x*t, y:first.y*t };
  const b = mix(first, second, t);
  const c = mix(second, end, t);
  const control = mix(a,b,t);
  return { first:a, second:control, end:mix(control, mix(b,c,t), t) };
}

export function branchPoint(t: number) { return splitStem(t).end; }
export function stemPath(t: number) {
  const curve = splitStem(t);
  return `M0 0 C${curve.first.x} ${curve.first.y} ${curve.second.x} ${curve.second.y} ${curve.end.x} ${curve.end.y}`;
}
export function storyPoint(index: number, count: number, growth = 1) {
  const t = count === 1 ? .81 : .38 + index / (count-1) * .62;
  const base = branchPoint(Math.min(growth, t));
  const unfold = Math.min(1, Math.max(0, (growth - t + .15) / .15));
  const height = index % 2 ? 220 : -62;
  // On longer branches the hanging pictures lean a little further out so they
  // stay clear of the section title.
  const lean = index % 2 && count > 5 ? 46 : 24;
  return { base, tip: { x: base.x + lean*unfold, y: base.y + height*unfold }, unfold };
}
export function toWorld(group: NodeId, point: Point): Point {
  const port = ports[group];
  return { x: port.x + point.x*port.side, y: port.y + point.y };
}
