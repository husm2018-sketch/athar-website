"use client";

import { useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import type { Story } from "../../data/featureStories";
import type { Language } from "../../i18n/site";
import { FeatureArtwork } from "../features/FeatureArtwork";

type View = { zoom: number; x: number; y: number };
const original: View = { zoom: 1, x: 0, y: 0 };

export function StoryViewer({ story, lang, source, onClose }: {
  story: Story;
  lang: Language;
  source: HTMLElement | null;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const closing = useRef(false);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const viewRef = useRef(original);
  const [view, setView] = useState(original);
  const ar = lang === "ar";
  const label = (arabic: string, english: string) => ar ? arabic : english;

  function update(next: View) {
    const zoom = Math.max(1, Math.min(3, next.zoom));
    const bounds = viewport.current?.getBoundingClientRect();
    const maxX = (bounds?.width ?? 0) * (zoom - 1) / 2;
    const maxY = (bounds?.height ?? 0) * (zoom - 1) / 2;
    const value = { zoom, x: Math.max(-maxX, Math.min(maxX, next.x)), y: Math.max(-maxY, Math.min(maxY, next.y)) };
    viewRef.current = value;
    setView(value);
  }

  function thumbnailTransform() {
    const from = source?.isConnected ? source.getBoundingClientRect() : null;
    const to = card.current?.getBoundingClientRect();
    if (!from || !to || from.bottom < 0 || from.top > innerHeight) return "translateY(18px) scale(.94)";
    return `translate(${from.x + from.width / 2 - to.x - to.width / 2}px, ${from.y + from.height / 2 - to.y - to.height / 2}px) scale(${Math.max(.08, from.width / to.width)})`;
  }

  useLayoutEffect(() => {
    const element = dialog.current;
    if (!element) return;
    const trigger = source?.closest<HTMLElement>("a") ?? document.querySelector<HTMLElement>(`[data-story="${story.id}"]`);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    element.showModal();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const animation = card.current?.animate([
      { transform: thumbnailTransform(), opacity: .2 },
      { transform: "none", opacity: 1 },
    ], { duration: reduced ? 0 : 560, easing: "cubic-bezier(.2,.75,.2,1)" });
    const resize = () => update(viewRef.current);
    window.addEventListener("resize", resize);
    return () => {
      animation?.cancel();
      element.close();
      document.body.style.overflow = overflow;
      if (trigger?.isConnected && !trigger.closest("[inert]")) trigger.focus({ preventScroll: true });
      window.removeEventListener("resize", resize);
    };
    // The source rect is captured once per newly opened story.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function close() {
    if (closing.current) return;
    closing.current = true;
    dialog.current?.setAttribute("data-closing", "true");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const animation = card.current?.animate([
      { transform: "none", opacity: 1 },
      { transform: thumbnailTransform(), opacity: 0 },
    ], { duration: reduced ? 0 : 360, easing: "cubic-bezier(.4,0,.6,1)", fill: "forwards" });
    await animation?.finished.catch(() => {});
    onClose();
  }

  function pointerDown(event: PointerEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest("button,input,a,label")) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function pointerMove(event: PointerEvent<HTMLDivElement>) {
    const previous = pointers.current.get(event.pointerId);
    if (!previous) return;
    const other = [...pointers.current.entries()].find(([id]) => id !== event.pointerId)?.[1];
    const current = viewRef.current;
    if (other) {
      const before = Math.hypot(previous.x - other.x, previous.y - other.y);
      const after = Math.hypot(event.clientX - other.x, event.clientY - other.y);
      update({ ...current, zoom: current.zoom * after / Math.max(1, before) });
    } else if (current.zoom > 1) {
      update({ ...current, x: current.x + event.clientX - previous.x, y: current.y + event.clientY - previous.y });
    }
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
  }

  return (
    <dialog ref={dialog} className="story-viewer" dir={ar ? "rtl" : "ltr"}
      aria-labelledby="viewer-title" aria-describedby="viewer-description"
      onCancel={event => { event.preventDefault(); void close(); }}
      onClick={event => { if (event.target === event.currentTarget) void close(); }}>
      <div className="viewer-card" ref={card}>
        <div className="viewer-toolbar">
          <div className="viewer-zoom" role="group" aria-label={label("حجم الصورة", "Image size")}>
            <button type="button" onClick={() => update({ ...viewRef.current, zoom: viewRef.current.zoom - .5 })} disabled={view.zoom <= 1} aria-label={label("تصغير", "Zoom out")}>−</button>
            <button type="button" onClick={() => update(original)} aria-label={label("إعادة الحجم والموضع", "Reset size and position")}>{Math.round(view.zoom * 100)}%</button>
            <button type="button" onClick={() => update({ ...viewRef.current, zoom: viewRef.current.zoom + .5 })} disabled={view.zoom >= 3} aria-label={label("تكبير", "Zoom in")}>+</button>
          </div>
          <button type="button" className="viewer-close" onClick={() => void close()} aria-label={label("إغلاق الصورة", "Close image")}>×</button>
        </div>
        <div className="viewer-content">
          <div className="viewer-viewport" ref={viewport} data-zoomed={view.zoom > 1} tabIndex={0}
            role="group" aria-label={label("الصورة: كبّرها ثم اسحب لتحريكها، أو استخدم الأسهم", "Image: zoom then drag to pan, or use the arrow keys")}
            onPointerDown={pointerDown} onPointerMove={pointerMove}
            onPointerUp={event => pointers.current.delete(event.pointerId)}
            onPointerCancel={event => pointers.current.delete(event.pointerId)}
            onLostPointerCapture={event => pointers.current.delete(event.pointerId)}
            onKeyDown={event => {
              if (event.target !== event.currentTarget) return;
              const current = viewRef.current;
              if (event.key === "+" || event.key === "=") update({ ...current, zoom: current.zoom + .5 });
              else if (event.key === "-") update({ ...current, zoom: current.zoom - .5 });
              else if (event.key === "0") update(original);
              else if (event.key.startsWith("Arrow")) update({ ...current, x: current.x + (event.key === "ArrowLeft" ? -35 : event.key === "ArrowRight" ? 35 : 0), y: current.y + (event.key === "ArrowUp" ? -35 : event.key === "ArrowDown" ? 35 : 0) });
              else return;
              event.preventDefault();
            }}>
            <div className="viewer-art" style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.zoom})` }}>
              <FeatureArtwork kind={story.id} lang={lang} />
            </div>
          </div>
          <div className="viewer-copy">
            <h2 id="viewer-title">{story.text[lang].title}</h2>
            <p id="viewer-description">{story.text[lang].description}</p>
            <p className="viewer-hint">{label("كبّر الصورة واسحبها لاستكشاف التفاصيل.", "Zoom in and drag to explore the details.")}</p>
          </div>
        </div>
      </div>
    </dialog>
  );
}
