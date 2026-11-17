"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react";
import Image from "next/image";
import { treeNodes, type NodeId } from "../../data/treeNodes";
import { featureStories, type Story } from "../../data/featureStories";
import { copy, href, type Language } from "../../i18n/site";
import { FeatureArtwork } from "../features/FeatureArtwork";
import { TypedText } from "../features/TypedText";
import { BranchCanopy } from "./BranchCanopy";
import { SpaceBackdrop } from "./SpaceBackdrop";

const rootPositions: Record<NodeId, { x: number; y: number }> = {
  nutrition: { x: 36, y: 38 },
  training: { x: 65, y: 30 },
  ai: { x: 34, y: 55 },
  progress: { x: 64, y: 49 },
  rhythm: { x: 60, y: 63 },
};

function readSelection(initial: NodeId | null) {
  const [raw, topic] = location.hash.slice(1).split("/");
  const aliases: Record<string, { group: NodeId; topic: string }> = {
    workouts: { group: "training", topic: "" },
    "athar-chat": { group: "ai", topic: "chat" },
    "calorie-cycling": { group: "nutrition", topic: "cycling" },
    "day-start": { group: "rhythm", topic: "day" },
  };
  if (Object.hasOwn(aliases, raw)) return aliases[raw];
  if (raw === "overview") return { group: null, topic: "" };
  const group = treeNodes.find((node) => node.id === raw)?.id ?? initial;
  return {
    group,
    topic:
      group && featureStories[group].some((item) => item.id === topic)
        ? topic
        : "",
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
  const [motionPaused, setMotionPaused] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const treeNav = useRef<HTMLElement>(null);
  const camera = useRef<HTMLDivElement>(null);
  const lastGroup = useRef<NodeId | null>(null);
  const focusNext = useRef<"heading" | "branch" | "tree" | null>(null);
  const active = selection.group;
  const node = treeNodes.find((item) => item.id === active);
  const stories = active ? featureStories[active] : [];
  const selected = stories.find((item) => item.id === selection.topic);
  const current = preview ?? selected ?? stories[0];
  const ar = lang === "ar";

  useEffect(() => {
    function restore() {
      setSelection(readSelection(initial));
      setPreview(null);
    }
    if (location.hash) restore();
    window.addEventListener("popstate", restore);
    window.addEventListener("hashchange", restore);
    return () => {
      window.removeEventListener("popstate", restore);
      window.removeEventListener("hashchange", restore);
    };
  }, [initial]);

  useEffect(() => {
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
    if (focusNext.current === "heading")
      heading.current?.focus({ preventScroll: true });
    if (focusNext.current === "branch")
      camera.current
        ?.querySelector<HTMLElement>("[data-story]")
        ?.focus({ preventScroll: true });
    if (focusNext.current === "tree")
      treeNav.current
        ?.querySelector<HTMLElement>(`[data-node="${lastGroup.current}"]`)
        ?.focus({ preventScroll: true });
    focusNext.current = null;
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
    const target = `#${group ?? "overview"}${topic ? "/" + topic : ""}`;
    if (location.hash !== target) history.pushState(null, "", target);
    if (group) lastGroup.current = group;
    if (!group) focusNext.current = "tree";
    else if (group !== active)
      focusNext.current = event.detail === 0 ? "branch" : "heading";
    setSelection({ group, topic });
    setPreview(null);
  }

  return (
    <section
      className="orbital-scene"
      data-active={active ?? ""}
      data-tone={active ?? "overview"}
      data-paused={motionPaused}
      style={
        {
          "--crystal-sheet": `url("${href("assets/space/crystal-stories.webp")}")`,
        } as CSSProperties
      }
    >
      <SpaceBackdrop />
      <div className="orbit-stage" data-phase={active ? "detail" : "overview"}>
        <div className="orbit-camera" ref={camera}>
          <div className="tree-silhouette">
            <Image
              className="growth-fallback"
              src={href("assets/space/crystal-tree.webp")}
              width={840}
              height={1000}
              alt=""
              priority
            />
          </div>
          <nav
            className="tree-links tree-roots"
            ref={treeNav}
            aria-label={t.branches}
            hidden={active !== null}
          >
            {treeNodes.map((item) => (
              <a
                key={item.id}
                className="tree-link"
                data-node={item.id}
                href={`#${item.id}`}
                style={
                  {
                    "--x": `${rootPositions[item.id].x}%`,
                    "--y": `${rootPositions[item.id].y}%`,
                  } as CSSProperties
                }
                onClick={(event) => select(event, item.id)}
              >
                <span className="root-point" aria-hidden="true" />
                <span>{item.text[lang].title}</span>
              </a>
            ))}
          </nav>
          {active && (
            <BranchCanopy
              key={active}
              group={active}
              lang={lang}
              stories={stories}
              selected={selected}
              preview={preview}
              onPreview={setPreview}
              onSelect={select}
            />
          )}
        </div>
        {active && (
          <nav
            dir={ar ? "rtl" : "ltr"}
            className="section-switcher"
            aria-label={t.branches}
          >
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
        )}
        {active && (
          <a
            className="back-link"
            href="#overview"
            onClick={(event) => select(event, null)}
          >
            ↶ {t.back}
          </a>
        )}
        <button
          type="button"
          className="sky-toggle"
          onClick={() => setMotionPaused(!motionPaused)}
        >
          {motionPaused
            ? ar
              ? "تشغيل حركة السماء"
              : "Resume sky motion"
            : ar
              ? "إيقاف حركة السماء"
              : "Pause sky motion"}
        </button>
      </div>
      {active && node && current ? (
        <div dir={ar ? "rtl" : "ltr"} className="orbit-panel">
          <h1 ref={heading} tabIndex={-1} className="orbit-heading">
            {node.text[lang].title}
          </h1>
          <div className="orbit-story" key={current.id}>
            <h2>
              <TypedText text={current.text[lang].title} />
            </h2>
            <p className="orbit-description">
              <TypedText text={current.text[lang].description} />
            </p>
            <FeatureArtwork kind={current.id} lang={lang} />
          </div>
        </div>
      ) : (
        <div dir={ar ? "rtl" : "ltr"} className="orbit-intro">
          {landing}
        </div>
      )}
      <noscript>
        <div dir={ar ? "rtl" : "ltr"} className="static-explorer">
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
    </section>
  );
}
