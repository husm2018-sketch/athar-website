"use client";
import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { treeNodes, type NodeId } from "../../data/treeNodes";
import { featureStories, type Story } from "../../data/featureStories";
import { field, pathData, strokes } from "../../engine/geometry/tree";
import { createTreeRenderer } from "../../engine/rendering/treeCanvas";
import { copy, href, store, type Language } from "../../i18n/site";
import { FeatureArtwork } from "../features/FeatureArtwork";
import { TypedText } from "../features/TypedText";

function positions(count: number) {
  return Array.from({ length: count }, (_, i) => ({
    x: i % 2 === 0 ? 25 : 76,
    y: count === 1 ? 40 : 19 + i * (58 / Math.max(1, count - 1)),
  }));
}

function readSelection(initial: NodeId | null) {
  const [raw, topic] = location.hash.slice(1).split("/");
  const aliases: Record<string, string> = {
    workouts: "training",
    "athar-chat": "ai",
    "calorie-cycling": "nutrition",
    "day-start": "rhythm",
  };
  const section = Object.hasOwn(aliases, raw) ? aliases[raw] : raw;
  if (section === "overview") return { group: null, topic: "" };
  const group = treeNodes.find((node) => node.id === section)?.id ?? initial;
  return {
    group,
    topic:
      featureStories[group ?? "nutrition"].find((item) => item.id === topic)
        ?.id ?? "",
  };
}

export function GrowthScene({
  lang,
  initial,
  landing,
}: {
  lang: Language;
  initial: NodeId | null;
  landing: ReactNode;
}) {
  const t = copy[lang];
  const [selection, setSelection] = useState<{
    group: NodeId | null;
    topic: string;
  }>({ group: initial, topic: "" });
  const [preview, setPreview] = useState<Story | null>(null);
  const [rootHover, setRootHover] = useState<NodeId | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const labels = useRef<HTMLElement>(null);
  const renderer = useRef<ReturnType<typeof createTreeRenderer>>(null);
  const interacted = useRef(false);
  const content = useRef<HTMLDivElement>(null);
  const active = selection.group;
  const node = treeNodes.find((item) => item.id === active);
  const stories = active ? featureStories[active] : [];
  const current =
    preview && stories.includes(preview)
      ? preview
      : (stories.find((item) => item.id === selection.topic) ?? stories[0]);
  const coordinates = positions(stories.length);

  useEffect(() => {
    if (!canvas.current || !stage.current || !labels.current) return;
    const engine = createTreeRenderer(
      canvas.current,
      stage.current,
      labels.current,
      initial,
    );
    renderer.current = engine;
    function restore() {
      const next = readSelection(initial);
      setSelection(next);
      setPreview(null);
      engine?.select(next.group);
    }
    if (location.hash) restore();
    window.addEventListener("popstate", restore);
    window.addEventListener("hashchange", restore);
    return () => {
      engine?.destroy();
      window.removeEventListener("popstate", restore);
      window.removeEventListener("hashchange", restore);
    };
  }, [initial]);

  useEffect(() => {
    if (interacted.current) {
      const target = content.current?.querySelector<HTMLElement>("h1");
      target?.focus({ preventScroll: true });
      if (selection.topic && matchMedia("(max-width: 760px)").matches) {
        target?.scrollIntoView({
          block: "start",
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "instant"
            : "smooth",
        });
      }
    }
    document.title = node
      ? `${node.text[lang].title} — ${t.brand}`
      : `${t.brand} — ${t.tagline}`;
    const link = document.querySelector<HTMLAnchorElement>(
      "[data-scene-language]",
    );
    if (link)
      link.href = href(
        `${lang === "ar" ? "en" : "ar"}/#${active ?? "overview"}${selection.topic ? "/" + selection.topic : ""}`,
      );
  }, [active, node, lang, selection.topic, t.brand, t.tagline]);

  function select(
    event: MouseEvent<HTMLAnchorElement>,
    group: NodeId | null,
    topic = "",
  ) {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    )
      return;
    event.preventDefault();
    interacted.current = true;
    history.pushState(
      null,
      "",
      `#${group ?? "overview"}${topic ? "/" + topic : ""}`,
    );
    setSelection({ group, topic });
    setPreview(null);
    setRootHover(null);
    renderer.current?.highlight(null);
    renderer.current?.select(group);
  }

  return (
    <section
      className="growth-scene living-scene"
      data-active={active ?? ""}
      data-tone={active ?? rootHover ?? "overview"}
    >
      <div className="scene-copy" ref={content}>
        {active && node && current ? (
          <div className="selected-panel">
            <a
              href="#overview"
              className="back-link"
              onClick={(event) => select(event, null)}
            >
              ↶ {t.back}
            </a>
            <p className="scene-kicker">{node.text[lang].title}</p>
            <h1 tabIndex={-1}>{node.text[lang].headline}</h1>
            <div className="story-content" key={current.id}>
              <h2>
                <TypedText text={current.text[lang].title} />
              </h2>
              <p className="story-description">
                <TypedText text={current.text[lang].description} />
              </p>
              <FeatureArtwork key={current.id} kind={current.id} lang={lang} />
              <p className="art-hint">{current.text[lang].hint}</p>
            </div>
            <a className="quiet-link" href={store}>
              {t.download} ↗
            </a>
          </div>
        ) : (
          <div className="overview-copy">
            {landing}
            <div className="hover-story" aria-hidden="true">
              {rootHover && (
                <TypedText
                  key={rootHover}
                  text={
                    treeNodes.find((item) => item.id === rootHover)!.text[lang]
                      .description
                  }
                />
              )}
            </div>
          </div>
        )}
      </div>
      <noscript>
        <div className="static-explorer">
          {treeNodes.map((group) => (
            <section key={group.id} id={group.id}>
              <h2>{group.text[lang].title}</h2>
              {featureStories[group.id].map((story) => (
                <article key={story.id} id={group.id + "/" + story.id}>
                  <h3>{story.text[lang].title}</h3>
                  <p>{story.text[lang].description}</p>
                </article>
              ))}
            </section>
          ))}
        </div>
      </noscript>
      <div className="explorer-world">
        <div
          className="growth-field"
          ref={stage}
          aria-hidden={active !== null ? true : undefined}
        >
          <div className="growth-orbit" />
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
              .map((stroke, i) => (
                <path
                  key={i}
                  d={pathData(stroke.curve)}
                  strokeWidth={stroke.weight}
                  className={`ink-${stroke.layer}`}
                />
              ))}
          </svg>
          <canvas ref={canvas} aria-hidden="true" />
          <nav className="tree-links" ref={labels} aria-label={t.branches}>
            {treeNodes.map((item) => (
              <a
                key={item.id}
                className="tree-link"
                data-node={item.id}
                href={`#${item.id}`}
                tabIndex={active ? -1 : undefined}
                style={{
                  left: `${item.geometry.anchor[0] / 10}%`,
                  top: `${item.geometry.anchor[1] / 7.8}%`,
                }}
                onClick={(event) => select(event, item.id)}
                onPointerEnter={() => {
                  if (matchMedia("(min-width: 761px)").matches)
                    setRootHover(item.id);
                  renderer.current?.highlight(item.id);
                }}
                onPointerLeave={() => renderer.current?.highlight(null)}
                onFocus={() => {
                  if (matchMedia("(min-width: 761px)").matches)
                    setRootHover(item.id);
                  renderer.current?.highlight(item.id);
                }}
              >
                <span>{item.text[lang].title}</span>
                <span aria-hidden="true" className="branch-plus">
                  +
                </span>
              </a>
            ))}
          </nav>
        </div>
        {active && (
          <div className="expanded-branch" key={active}>
            <nav className="section-switcher" aria-label={t.branches}>
              {treeNodes.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={active === item.id ? "true" : undefined}
                  onClick={(event) => select(event, item.id)}
                >
                  {item.text[lang].title}
                </a>
              ))}
            </nav>
            <div className="branch-canopy">
              <svg
                viewBox="0 0 1000 760"
                preserveAspectRatio="none"
                className="continuing-trunk"
                aria-hidden="true"
              >
                <path
                  className="branch-spine"
                  pathLength="1"
                  d="M500 760 C430 640 540 470 500 130"
                />
                {stories.map((story, i) => {
                  const point = coordinates[i],
                    x = point.x * 10,
                    y = point.y * 7.6;
                  const start = 650 - i * 63;
                  return (
                    <g key={story.id} data-selected={current?.id === story.id}>
                      <path
                        className="growing-limb"
                        pathLength="1"
                        style={{ animationDelay: `${i * 90}ms` }}
                        d={`M500 ${start} C500 ${y + 120} ${x + (x < 500 ? 110 : -110)} ${y + 65} ${x} ${y}`}
                      />
                      {Array.from({ length: 6 }, (_, k) => (
                        <path
                          key={k}
                          className="branch-leaf"
                          style={{
                            animationDelay: `${200 + i * 90 + k * 40}ms`,
                          }}
                          d={`M${x + (500 - x) * (0.3 + k * 0.065)} ${y + (start - y) * (0.16 + k * 0.07)} q${x < 500 ? -30 : 30} -55 ${x < 500 ? -55 : 55} -48 q0 30 ${x < 500 ? 55 : -55} 48`}
                        />
                      ))}
                      <circle cx={x} cy={y} r="7" />
                    </g>
                  );
                })}
              </svg>
              {stories.map((story, i) => (
                <a
                  className="subbranch-node"
                  key={story.id}
                  data-story={story.id}
                  href={`#${active}/${story.id}`}
                  aria-current={current?.id === story.id ? "true" : undefined}
                  style={{
                    left: `${coordinates[i].x}%`,
                    top: `${coordinates[i].y}%`,
                    animationDelay: `${230 + i * 95}ms`,
                  }}
                  onPointerEnter={() => setPreview(story)}
                  onFocus={() => setPreview(story)}
                  onClick={(event) => select(event, active, story.id)}
                >
                  <span className="node-bloom" aria-hidden="true">
                    ✦
                  </span>
                  <span>{story.text[lang].title}</span>
                </a>
              ))}
            </div>
            <p className="branch-instruction">
              {lang === "ar"
                ? "مرّر على غصن، أو اضغط لاستكشافه."
                : "Hover over a branch, or tap to explore."}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
