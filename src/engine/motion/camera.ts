import { treeNodes, type NodeId } from "../../data/treeNodes";
import { field } from "../geometry/tree";

export type Camera = { x: number; y: number; zoom: number };
export const overview: Camera = { x: 0, y: 0, zoom: 1 };

export function focus(
  id: NodeId | null,
  compact: boolean,
  reduced: boolean,
): Camera {
  const anchor = treeNodes.find((node) => node.id === id)?.geometry.anchor;
  if (!anchor || compact || reduced) return overview;
  return {
    x: Math.max(-28, Math.min(28, (field.width / 2 - anchor[0]) * 0.08)),
    y: Math.max(-16, Math.min(16, (field.height / 2 - anchor[1]) * 0.08)),
    zoom: 1.035,
  };
}

export function interpolate(a: Camera, b: Camera, progress: number): Camera {
  return {
    x: a.x + (b.x - a.x) * progress,
    y: a.y + (b.y - a.y) * progress,
    zoom: a.zoom + (b.zoom - a.zoom) * progress,
  };
}
