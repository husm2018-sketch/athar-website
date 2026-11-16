import { treeNodes, type NodeId } from "../../data/treeNodes";
import { field, pathData, strokes } from "../geometry/tree";
import { focus, interpolate } from "../motion/camera";
import {
  ease,
  measure,
  move,
  settle,
  type Scene,
} from "../motion/sceneMachine";

export function createTreeRenderer(
  canvas: HTMLCanvasElement,
  art: HTMLElement,
  labels: HTMLElement,
  initial: NodeId | null,
) {
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx || typeof Path2D === "undefined") return null;

  const palette: Record<NodeId, string> = {
    nutrition: "#a6dfb7",
    training: "#f4b898",
    ai: "#c2b6f6",
    progress: "#95d6df",
    rhythm: "#f0cb85",
  };
  const paths = strokes.map((stroke) => ({
    ...stroke,
    path: new Path2D(pathData(stroke.curve)),
  }));
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const compact = matchMedia("(max-width: 760px)");
  const lowPower = compact.matches || (navigator.hardwareConcurrency || 8) <= 4;
  let scene: Scene = {
    phase: initial ? "detail" : motion.matches ? "overview" : "intro",
    from: null,
    target: initial,
    started: performance.now(),
    duration: initial || motion.matches ? 0 : 1850,
  };
  let camera = focus(initial, compact.matches, motion.matches);
  let fromCamera = camera;
  let hovered: NodeId | null = null;
  let previousHover: NodeId | null = null;
  let hoverStarted = -250;
  let frame = 0;
  let onscreen = true;
  let scaleX = 1;
  let scaleY = 1;

  function schedule() {
    if (!frame && onscreen && !document.hidden)
      frame = requestAnimationFrame(draw);
  }

  function draw(now: number) {
    frame = 0;
    if (!ctx || !onscreen || document.hidden) return;
    const t = measure(scene, now);
    const intro = scene.phase === "intro";
    camera = interpolate(
      fromCamera,
      focus(scene.target, compact.matches, motion.matches),
      ease(t),
    );
    art.dataset.phase = scene.phase;
    const zoom = camera.zoom;
    const x = camera.x + (field.width * (1 - zoom)) / 2;
    const y = camera.y + (field.height * (1 - zoom)) / 2;
    labels.style.transform = `translate(${(x / field.width) * 100}%, ${(y / field.height) * 100}%) scale(${zoom})`;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(
      scaleX * zoom,
      0,
      0,
      scaleY * zoom,
      x * scaleX,
      y * scaleY,
    );
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const active = hovered ?? scene.target;
    const hoverTime = motion.matches
      ? 1
      : Math.min(1, (now - hoverStarted) / 205);
    for (const stroke of paths) {
      const trunk = stroke.layer === "trunk";
      const limb = stroke.layer === "limb";
      const detail = stroke.layer === "detail";
      const bright = stroke.owner !== undefined && stroke.owner === active;
      const prominence = bright
        ? stroke.owner === hovered
          ? ease(hoverTime)
          : 1
        : stroke.owner !== undefined && stroke.owner === previousHover
          ? 1 - ease(hoverTime)
          : 0;
      if (
        stroke.layer === "leaf" &&
        lowPower &&
        !bright &&
        stroke.weight < 1.15
      )
        continue;
      const opening =
        stroke.owner === scene.target
          ? ease(t)
          : stroke.owner === scene.from
            ? 1 - ease(t)
            : 0;
      if (detail && opening <= 0) continue;
      const introStart = trunk ? 0 : limb ? 0.13 : 0.31;
      const growth = intro
        ? ease(
            Math.max(0, Math.min(1, (t - introStart) / (trunk ? 0.48 : 0.62))),
          )
        : detail
          ? opening
          : 1;
      if (growth <= 0) continue;
      ctx.lineWidth = stroke.weight * (1 + prominence * 0.32);
      ctx.globalAlpha =
        growth * (detail ? 0.72 : trunk || limb ? 0.88 : bright ? 0.7 : 0.55);
      ctx.strokeStyle =
        prominence > 0.14 || limb
          ? prominence > 0.14
            ? "#f1cc80"
            : "#a8905c"
          : trunk
            ? "#bd9d5f"
            : stroke.layer === "leaf"
              ? "#a5a87b"
              : "#969c71";
      if (stroke.owner && !trunk) ctx.strokeStyle = palette[stroke.owner];
      if (growth < 0.997 && (trunk || limb || detail)) {
        const length = trunk ? 710 : limb ? 470 : 112;
        ctx.setLineDash([length, length]);
        ctx.lineDashOffset = length * (1 - growth);
      } else ctx.setLineDash([]);
      ctx.stroke(stroke.path);
    }
    ctx.setLineDash([]);
    for (const node of treeNodes) {
      const [px, py] = node.geometry.anchor;
      const selected = node.id === active;
      ctx.globalAlpha = intro ? Math.min(1, Math.max(0, (t - 0.44) * 3)) : 1;
      ctx.strokeStyle = palette[node.id];
      ctx.fillStyle = palette[node.id];
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(px, py, selected ? 10 : 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(px, py, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    if (t < 1 || hoverTime < 1) schedule();
    if (t >= 1) {
      scene = settle(scene);
      art.dataset.phase = scene.phase;
    }
  }

  function resize() {
    const { width, height } = art.getBoundingClientRect();
    const ratio = Math.min(
      window.devicePixelRatio || 1,
      lowPower ? 1.35 : 1.75,
    );
    canvas.width = Math.max(1, Math.round(width * ratio));
    canvas.height = Math.max(1, Math.round(height * ratio));
    scaleX = canvas.width / field.width;
    scaleY = canvas.height / field.height;
    schedule();
  }
  function preference() {
    fromCamera = focus(scene.target, compact.matches, motion.matches);
    scene = settle(scene);
    schedule();
  }
  function visibility() {
    if (document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else schedule();
  }
  function parallax(event: PointerEvent) {
    if (motion.matches || compact.matches || event.pointerType !== "mouse")
      return;
    const rect = art.getBoundingClientRect();
    art.style.setProperty(
      "--parallax-x",
      `${((event.clientX - rect.left) / rect.width - 0.5) * 8}px`,
    );
    art.style.setProperty(
      "--parallax-y",
      `${((event.clientY - rect.top) / rect.height - 0.5) * 8}px`,
    );
  }
  function resetParallax() {
    art.style.removeProperty("--parallax-x");
    art.style.removeProperty("--parallax-y");
  }
  art.addEventListener("pointermove", parallax, { passive: true });
  art.addEventListener("pointerleave", resetParallax);
  const sizes = new ResizeObserver(resize);
  sizes.observe(art);
  const presence = new IntersectionObserver(([entry]) => {
    onscreen = entry.isIntersecting;
    if (onscreen) schedule();
  });
  presence.observe(art);
  motion.addEventListener("change", preference);
  compact.addEventListener("change", preference);
  document.addEventListener("visibilitychange", visibility);
  art.dataset.canvas = "true";
  resize();

  return {
    select(id: NodeId | null) {
      fromCamera = camera;
      scene = move(scene, id, performance.now(), motion.matches || !onscreen);
      schedule();
    },
    highlight(id: NodeId | null) {
      if (id === hovered) return;
      previousHover = hovered;
      hovered = id;
      hoverStarted = performance.now();
      schedule();
    },
    destroy() {
      art.removeEventListener("pointermove", parallax);
      art.removeEventListener("pointerleave", resetParallax);
      sizes.disconnect();
      presence.disconnect();
      motion.removeEventListener("change", preference);
      compact.removeEventListener("change", preference);
      document.removeEventListener("visibilitychange", visibility);
      cancelAnimationFrame(frame);
      delete art.dataset.canvas;
    },
  };
}
