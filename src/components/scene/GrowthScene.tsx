"use client";

import {
  useCallback,
  useLayoutEffect,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react";
import Image from "next/image";
import crown from "../../../assets/space/botanical-tree.webp";
import meadow from "../../../assets/space/botanical-ground.webp";
import { treeNodes, type NodeId } from "../../data/treeNodes";
import { featureStories } from "../../data/featureStories";
import { copy, href, type Language } from "../../i18n/site";
import { BranchCanopy } from "./BranchCanopy";
import { SpaceBackdrop } from "./SpaceBackdrop";
import { ports, groundLine } from "./botanicalGeometry";
import { RootResources } from "./RootResources";
import { IntroBough } from "./IntroBough";
import { StoryViewer } from "./StoryViewer";

function readSelection(initial: NodeId | null) {
  const [raw, topic] = location.hash.slice(1).split("/");
  const aliases: Record<string, { group: NodeId; topic: string }> = {
    workouts: { group: "training", topic: "" },
    "athar-chat": { group: "ai", topic: "chat" },
    "calorie-cycling": { group: "nutrition", topic: "cycling" },
    "day-start": { group: "rhythm", topic: "day" },
  };
  if (Object.hasOwn(aliases, raw)) return aliases[raw];
  if (raw === "overview" || raw === "roots") return { group: null, topic: "" };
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
    branch: NodeId | null;
  }>({ group: initial, topic: "", branch: initial });
  const [viewerSource, setViewerSource] = useState<HTMLElement | null>(null);
  const treeNav = useRef<HTMLElement>(null);
  const camera = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const lastGroup = useRef<NodeId | null>(null);
  const focusNext = useRef<"branch" | "tree" | null>(null);
  const active = selection.group;
  const branch = selection.branch;
  const returning = branch !== null && branch !== active;
  const node = treeNodes.find((item) => item.id === active);
  const stories = active ? featureStories[active] : [];
  const selected = stories.find((item) => item.id === selection.topic);
  const ar = lang === "ar";
  const port = active ? ports[active] : null;

  const changeSelection = useCallback((next: { group: NodeId | null; topic: string }) => {
    // Keep the bough mounted until it folds back into its attachment point.
    setSelection(previous => ({ ...next, branch: previous.branch ?? next.group }));
  }, []);

  const finishReturn = useCallback(() => {
    setSelection(previous => ({ ...previous, branch: previous.group }));
  }, []);

  const closeViewer = useCallback(() => {
    setSelection(previous => ({ ...previous, topic: "" }));
    if (history.state?.atharViewer) history.back();
    else history.replaceState(null, "", `#${active ?? "overview"}`);
  }, [active]);

  useLayoutEffect(() => {
    const viewport = stage.current;
    const world = camera.current;
    if (!viewport || !world) return;
    function frame() {
      if (!viewport || !world) return;
      const { width, height } = viewport.getBoundingClientRect();
      const mobile = width < 761;
      const scale = port
        ? Math.min((width - (mobile ? 30 : 100)) / (mobile ? 820 : 1340), height / 850)
        : Math.min((width - 24) / 720, height / 900);
      const cx = port ? port.x + port.side * (mobile ? 310 : 245) : 700;
      const cy = port ? port.y - (mobile ? 155 : 105) : 450;
      viewport.closest<HTMLElement>(".orbital-scene")?.style.setProperty("--root-top", `${height / 2 + (groundLine - cy) * scale}px`);
      world.style.setProperty("--world-scale", String(scale));
      world.style.setProperty("--world-x", `${-cx * scale}px`);
      world.style.setProperty("--world-y", `${-cy * scale}px`);
      world.style.setProperty("--label-size", `${Math.max(18, 12 / scale)}px`);
    }
    frame();
    if (!world.dataset.ready) {
      world.getBoundingClientRect();
      world.dataset.ready = "true";
    }
    const observer = new ResizeObserver(frame);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [port]);

  useEffect(() => {
    function restore() {
      setViewerSource(null);
      changeSelection(readSelection(initial));
    }
    if (location.hash) restore();
    window.addEventListener("popstate", restore);
    window.addEventListener("hashchange", restore);
    return () => {
      window.removeEventListener("popstate", restore);
      window.removeEventListener("hashchange", restore);
    };
  }, [initial, changeSelection]);

  useEffect(() => {
    document.title = node
      ? `${node.text[lang].title} — ${t.brand}`
      : `${t.brand} — ${t.tagline}`;
    const link = document.querySelector<HTMLAnchorElement>(
      "[data-scene-language]",
    );
    if (link) {
      const target = !active && location.hash.startsWith("#roots/")
        ? location.hash
        : `#${active ?? "overview"}${selection.topic ? "/" + selection.topic : ""}`;
      link.href = href(`${lang === "ar" ? "en" : "ar"}/${target}`);
    }
    if (focusNext.current === "branch" && branch !== active) return;
    if (focusNext.current === "branch")
      camera.current
        ?.querySelector<HTMLElement>("[data-story]")
        ?.focus({ preventScroll: true });
    if (focusNext.current === "tree")
      treeNav.current
        ?.querySelector<HTMLElement>(`[data-node="${lastGroup.current}"]`)
        ?.focus({ preventScroll: true });
    focusNext.current = null;
  }, [active, branch, node, lang, selection.topic, t.brand, t.tagline]);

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
    if (group === active && !topic) group = null;
    setViewerSource(topic ? event.currentTarget.querySelector<HTMLElement>(".crystal-image") : null);
    const target = `#${group ?? "overview"}${topic ? "/" + topic : ""}`;
    if (location.hash !== target) history.pushState({ atharViewer: Boolean(topic) }, "", target);
    if (group) lastGroup.current = group;
    else if (active) lastGroup.current = active;
    if (!group) focusNext.current = "tree";
    else if (group !== active)
      focusNext.current = event.detail === 0 ? "branch" : null;
    changeSelection({ group, topic });
  }

  return (
    <section
      className="orbital-scene"
      data-active={active ?? ""}
      data-tone={active ?? "overview"}
      data-side={port?.side ?? 0}
      data-returning={returning}
      style={
        {
          "--ground-line": `${groundLine}px`,
          "--ground-art": `url("${meadow.src}")`,
        } as CSSProperties
      }
    >
      {active && node && <h1 className="scene-reader-title">{node.text[lang].title}</h1>}
      <SpaceBackdrop />
      <div className="orbit-stage" ref={stage} data-phase={active ? "detail" : "overview"}>
        <div className="orbit-camera" ref={camera}>
          <div className="space-ground" aria-hidden="true" />
          <div className="tree-silhouette">
            <Image
              className="growth-fallback"
              src={crown}
              width={2800}
              height={1800}
              alt=""
              priority
            />
          </div>
          <nav
            className="tree-links tree-roots"
            ref={treeNav}
            aria-label={t.branches}
          >
            {treeNodes.map((item) => (
              <a
                key={item.id}
                className="tree-link"
                hidden={branch !== null && branch !== item.id}
                data-side={ports[item.id].side}
                aria-current={active === item.id ? "true" : undefined}
                data-node={item.id}
                href={`#${active === item.id ? "overview" : item.id}`}
                aria-expanded={active === item.id}
                style={
                  {
                    left: ports[item.id].x + ports[item.id].side * 76,
                    top: ports[item.id].y - 16,
                  } as CSSProperties
                }
                onClick={(event) => select(event, item.id)}
              >
                <span>{item.text[lang].title}</span>
              </a>
            ))}
          </nav>
          {branch && (
            <BranchCanopy
              key={branch}
              group={branch}
              expanded={!returning}
              onCollapsed={finishReturn}
              lang={lang}
              stories={featureStories[branch]}
              selected={returning ? undefined : selected}
              onSelect={select}
            />
          )}
        </div>
        {active && (
          <a
            className="back-link"
            href="#overview"
            onClick={(event) => select(event, null)}
          >
            ↶ {t.back}
          </a>
        )}
      </div>
      {!active && (
        <div dir={ar ? "rtl" : "ltr"} className="orbit-intro">
          {landing}
        </div>
      )}
      {!active && !returning && <IntroBough />}
      {selected && !returning && <StoryViewer key={selected.id} story={selected} lang={lang} source={viewerSource} onClose={closeViewer} />}
      <RootResources lang={lang} group={active} />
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
