"use client";

import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { treeNodes, type NodeId } from "../../data/treeNodes";
import { field, pathData, strokes } from "../../engine/geometry/tree";
import { createTreeRenderer } from "../../engine/rendering/treeCanvas";
import { copy, href, type Language } from "../../i18n/site";

const pathFor = (lang: Language, id: NodeId | null) => {
  const node = treeNodes.find((item) => item.id === id);
  return href(node ? `${lang}/${node.route}/` : `${lang}/`);
};

function legacyBookmark(lang: Language) {
  const key = location.hash.slice(1);
  const features: Record<string, string> = {
    workouts: "training",
    nutrition: "nutrition",
    progress: "progress",
    "athar-chat": "ai",
  };
  const guide = (
    {
      "day-start": "note-day-start",
      "meal-prep": "note-prep",
      "calorie-cycling": "note-cycling",
    } as Record<string, string>
  )[key];
  if (Object.hasOwn(features, key))
    return href(`${lang}/features/${features[key]}/`);
  if (key === "download") return href(`${lang}/download/`);
  if (key === "pricing") return href(`${lang === "en" ? "en/" : ""}pricing/`);
  if (key === "guide") return href(`${lang}/features/`);
  if (typeof guide === "string" || /^(note|guide)-[a-z0-9-]+$/.test(key))
    return href(`${lang}/features/#${guide || key}`);
}

function idFromPath(lang: Language) {
  return (
    treeNodes.find(({ id }) => pathFor(lang, id) === location.pathname)?.id ??
    null
  );
}

export function GrowthScene({
  lang,
  initial,
  landing,
  panels,
}: {
  lang: Language;
  initial: NodeId | null;
  landing: ReactNode;
  panels: Record<NodeId, ReactNode>;
}) {
  const text = copy[lang];
  const [active, setActive] = useState(initial);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<HTMLElement>(null);
  const details = useRef<HTMLDivElement>(null);
  const motion = useRef<ReturnType<typeof createTreeRenderer>>(null);
  const activeRef = useRef(initial);
  const lastLink = useRef<NodeId | null>(null);

  useEffect(() => {
    if (!initial) {
      const destination = legacyBookmark(lang);
      if (destination) {
        location.replace(destination);
        return;
      }
    }
    if (!canvas.current || !stage.current || !labels.current) return;
    const renderer = createTreeRenderer(
      canvas.current,
      stage.current,
      labels.current,
      initial,
    );
    motion.current = renderer;
    function restore() {
      const target = idFromPath(lang);
      activeRef.current = target;
      setActive(target);
      renderer?.select(target);
    }
    window.addEventListener("popstate", restore);
    return () => {
      motion.current = null;
      renderer?.destroy();
      window.removeEventListener("popstate", restore);
    };
  }, [initial, lang]);

  useEffect(() => {
    const node = treeNodes.find((item) => item.id === active);
    document.title = node
      ? `${node.text[lang].title} — ${text.brand}`
      : `${text.brand} — ${text.tagline}`;
    const languageLink = document.querySelector<HTMLAnchorElement>(
      "[data-scene-language]",
    );
    if (languageLink)
      languageLink.href = pathFor(lang === "ar" ? "en" : "ar", active);
    if (lastLink.current) {
      const target = active
        ? details.current?.querySelector<HTMLElement>(".selected-panel h1")
        : labels.current?.querySelector<HTMLElement>(
            `[data-node="${lastLink.current}"]`,
          );
      target?.focus({ preventScroll: true });
      if (target && matchMedia("(max-width: 760px)").matches)
        target.scrollIntoView({ block: active ? "start" : "nearest" });
    }
  }, [active, lang, text.brand, text.tagline]);

  function select(event: MouseEvent<HTMLAnchorElement>, target: NodeId | null) {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    )
      return;
    event.preventDefault();
    if (target === activeRef.current) return;
    lastLink.current = target ?? activeRef.current;
    history.pushState(null, "", pathFor(lang, target));
    activeRef.current = target;
    motion.current?.highlight(null);
    motion.current?.select(target);
    setActive(target);
  }

  return (
    <section className="growth-scene" data-active={active ?? ""}>
      <div className="scene-copy" ref={details}>
        <div hidden={active !== null}>{landing}</div>
        {treeNodes.map(({ id }) => (
          <div
            key={id}
            className={active === id ? "selected-panel" : undefined}
            hidden={active !== id}
          >
            <a
              className="back-link"
              href={pathFor(lang, null)}
              onClick={(event) => select(event, null)}
            >
              <span aria-hidden="true">{lang === "ar" ? "→" : "←"}</span>{" "}
              {text.back}
            </a>
            {panels[id]}
          </div>
        ))}
      </div>
      <div className="growth-field" ref={stage}>
        <div className="growth-orbit" aria-hidden="true" />
        <svg
          className="growth-fallback"
          viewBox={`0 0 ${field.width} ${field.height}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {strokes
            .filter(
              ({ layer }) =>
                layer !== "detail" && layer !== "twig" && layer !== "leaf",
            )
            .map((stroke, index) => (
              <path
                key={index}
                d={pathData(stroke.curve)}
                strokeWidth={stroke.weight}
                className={`ink-${stroke.layer}`}
                data-owner={stroke.owner}
              />
            ))}
          {treeNodes.map(
            ({
              id,
              geometry: {
                anchor: [x, y],
              },
            }) => (
              <circle key={id} cx={x} cy={y} r={5} />
            ),
          )}
        </svg>
        <canvas ref={canvas} aria-hidden="true" />
        <nav className="tree-links" ref={labels} aria-label={text.branches}>
          {treeNodes.map((node) => (
            <a
              key={node.id}
              className="tree-link"
              href={pathFor(lang, node.id)}
              data-node={node.id}
              style={{
                left: `${(node.geometry.anchor[0] / field.width) * 100}%`,
                top: `${(node.geometry.anchor[1] / field.height) * 100}%`,
              }}
              aria-current={active === node.id ? "page" : undefined}
              onClick={(event) => select(event, node.id)}
              onPointerEnter={() => motion.current?.highlight(node.id)}
              onPointerLeave={() => motion.current?.highlight(null)}
              onFocus={() => motion.current?.highlight(node.id)}
              onBlur={() => motion.current?.highlight(null)}
            >
              <span>{node.text[lang].title}</span>
              {node.id === "business" && <small>{text.future}</small>}
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
}
