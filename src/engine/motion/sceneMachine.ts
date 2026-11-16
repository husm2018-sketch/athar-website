import type { NodeId } from "../../data/treeNodes";

export type Phase = "intro" | "overview" | "focusing" | "detail" | "returning";
export type Scene = {
  phase: Phase;
  from: NodeId | null;
  target: NodeId | null;
  started: number;
  duration: number;
};

export const ease = (t: number) => 1 - (1 - t) ** 4;

export function move(
  scene: Scene,
  target: NodeId | null,
  now: number,
  reduced: boolean,
): Scene {
  return {
    phase: reduced
      ? target
        ? "detail"
        : "overview"
      : target
        ? "focusing"
        : "returning",
    from: scene.target,
    target,
    started: now,
    duration: reduced ? 0 : 790,
  };
}

export function measure(scene: Scene, now: number) {
  return scene.duration
    ? Math.max(0, Math.min(1, (now - scene.started) / scene.duration))
    : 1;
}

export function settle(scene: Scene): Scene {
  return { ...scene, phase: scene.target ? "detail" : "overview", duration: 0 };
}
