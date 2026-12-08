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
import { ports, groundLine, storyPoint } from "./botanicalGeometry";
import { RootResources } from "./RootResources";
import { StoryViewer } from "./StoryViewer";
import { UpcomingBranch } from "./UpcomingBranch";

// World-space box the camera keeps in view for the whole tree: the crown,
// the six branch labels and the painted root tips.
const treeBox = { left: 328, right: 1072, top: 95, bottom: 880 };

// The open bough in its own coordinates (x grows away from the trunk): the
// stem, the section label under its base, and every picture with its title
// (pictures are 116 world px on phones, titles sit above them).
function boughBox(count: number) {
  const box = { near: 56, far: 660, top: -250, bottom: 150 };
  for (let index = 0; index < count; index++) {
    const { tip } = storyPoint(index, count, 1);
    box.near = Math.min(box.near, tip.x - 90);
    box.far = Math.max(box.far, tip.x + 90);
    box.top = Math.min(box.top, tip.y - 166);
    box.bottom = Math.max(box.bottom, tip.y + 18);
  }
  return box;
}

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
  const count = stories.length;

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
    const scene = viewport.closest<HTMLElement>(".orbital-scene");
    function frame() {
      if (!viewport || !world || !scene) return;
      const { width, height } = viewport.getBoundingClientRect();
      const mobile = width < 761;
      // Below 1001px the copy sits in the sky above the tree instead of beside it.
      const stacked = width < 1001;
      const top = viewport.getBoundingClientRect().top;
      const reserved = (selector: string, edge: "top" | "bottom") => {
        const element = scene.querySelector<HTMLElement>(selector);
        if (!element || element.offsetParent === null) return 0;
        const box = element.getBoundingClientRect();
        return edge === "bottom" ? box.bottom - top : height - (box.top - top);
      };
      let scale: number, cx: number, cy: number;
      if (port && mobile) {
        // Frame the open bough between the section heading and the back control.
        const above = Math.max(reserved(".scene-branch-heading", "bottom") + 14, 24);
        const below = 76;
        const box = boughBox(count);
        const w = box.far - box.near, h = box.bottom - box.top;
        scale = Math.min((width - 16) / w, (height - above - below) / h, 0.7);
        cx = port.x + port.side * (box.near + w / 2);
        cy = port.y + (box.top + h / 2) - ((above - below) / 2) / scale;
      } else if (port) {
        scale = Math.min((width - 100) / 1340, height / 850);
        cx = port.x + port.side * 245;
        cy = port.y - 105;
      } else if (stacked) {
        // Fit the whole tree into the sky below the introduction, standing on
        // the bottom of the stage so any spare room opens up as sky.
        const above = reserved(".orbit-intro", "bottom") + 14;
        const below = mobile ? 10 : 24;
        const w = treeBox.right - treeBox.left, h = treeBox.bottom - treeBox.top;
        scale = Math.min((width - 12) / w, (height - above - below) / h);
        cx = (treeBox.left + treeBox.right) / 2;
        cy = treeBox.bottom - (height / 2 - below) / scale;
      } else {
        scale = Math.min((width - 24) / 720, height / 900);
        cx = 700;
        cy = 450;
      }
      // The roots only follow the overview tree. They fold away while a
      // branch is open, so the section below keeps its place.
      if (!port) scene.style.setProperty("--root-top", `${height / 2 + (groundLine - cy) * scale}px`);
      world.style.setProperty("--world-scale", String(scale));
      world.style.setProperty("--world-x", `${-cx * scale}px`);
      world.style.setProperty("--world-y", `${-cy * scale}px`);
      world.style.setProperty("--label-size", `${Math.max(18, (mobile ? 12.5 : 12) / scale)}px`);
    }
    frame();
    if (!world.dataset.ready) {
      world.getBoundingClientRect();
      world.dataset.ready = "true";
    }
    const observer = new ResizeObserver(frame);
    observer.observe(viewport);
    for (const selector of [".orbit-intro", ".scene-branch-heading"]) {
      const element = scene?.querySelector(selector);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [port, count]);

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
      {active && node && (
        <div key={active} dir={ar ? "rtl" : "ltr"} className="scene-branch-heading">
          <h1>{node.text[lang].title}</h1>
          <p>{node.text[lang].description}</p>
        </div>
      )}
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
          <UpcomingBranch lang={lang} hidden={branch !== null} />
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
      {/* The introduction stays mounted and only fades, so opening a branch
          never shifts the page under the reader's finger. */}
      <div dir={ar ? "rtl" : "ltr"} className="orbit-intro"
        data-hidden={Boolean(active) || returning} inert={Boolean(active) || returning}>
        {landing}
      </div>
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
