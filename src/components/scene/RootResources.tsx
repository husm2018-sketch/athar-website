"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { copy, href, legacy, type Language } from "../../i18n/site";
import type { NodeId } from "../../data/treeNodes";

import { RootArtwork } from "./RootArtwork";

const resources = [
  ["support", "support"], ["pricing", "price"], ["privacy-policy", "privacy"],
  ["terms-of-service", "terms"], ["health-data", "health"], ["delete-account", "deletion"],
] as const;
type ResourceId = (typeof resources)[number][0];

function resourceFromHash() {
  return resources.find(([id]) => location.hash === `#roots/${id}`)?.[0] ?? null;
}

// Keep native scrolling available. This flight only runs for root navigation.
function moveCamera(target: () => number, onFinish?: () => void) {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const start = scrollY;
  const distance = Math.abs(target() - start);
  const duration = Math.min(1050, 520 + distance * .45);
  const started = performance.now();
  const interruptions = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
  let frame = 0;

  function stop() {
    cancelAnimationFrame(frame);
    for (const type of interruptions) window.removeEventListener(type, finish, true);
  }

  function finish() {
    stop();
    onFinish?.();
  }

  function advance(now: number) {
    const progress = motion.matches || distance < 2 ? 1 : Math.min((now - started) / duration, 1);
    const eased = progress ** 3 * (10 + progress * (6 * progress - 15));
    window.scrollTo({ top: start + (target() - start) * eased, behavior: "instant" });
    if (progress < 1) frame = requestAnimationFrame(advance);
    else finish();
  }

  for (const type of interruptions) window.addEventListener(type, finish, { capture: true, passive: true });
  frame = requestAnimationFrame(advance);
  return stop;
}

function RootDocument({ lang, id, title }: { lang: Language; id: ResourceId; title: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    let observer: ResizeObserver | undefined;
    const fit = () => {
      observer?.disconnect();
      const doc = element.contentDocument;
      if (!doc?.querySelector("main")) return;
      // Keep in-document anchors and forms working. Full-page destinations
      // leave the embedded view, while sibling resources reuse the root panel.
      doc.addEventListener("click", event => {
        const link = (event.target as Element).closest<HTMLAnchorElement>("a[href]");
        if (!link || link.target || link.origin !== location.origin || link.pathname === doc.location.pathname) return;
        const resource = resources.find(([slug]) => link.pathname === legacy(lang, slug));
        if (resource && !link.hash && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
          event.preventDefault();
          window.location.hash = `roots/${resource[0]}`;
        } else {
          link.target = "_top";
        }
      });
      for (const link of doc.querySelectorAll<HTMLAnchorElement>("a[href^='https:']")) {
        if (link.origin !== location.origin && !link.target) link.target = "_top";
      }
      const resize = () => { element.style.height = `${Math.ceil(doc.body.getBoundingClientRect().height)}px`; };
      observer = new ResizeObserver(resize);
      observer.observe(doc.body);
      resize();
    };
    element.addEventListener("load", fit);
    if (element.contentDocument?.readyState === "complete") fit();
    return () => { observer?.disconnect(); element.removeEventListener("load", fit); };
  }, [lang]);
  return <iframe ref={frame} title={title} src={legacy(lang, id) + "tree.html"} />;
}

export function RootResources({ lang, group }: { lang: Language; group: NodeId | null }) {
  const t = copy[lang];
  const nav = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [selection, setSelection] = useState<{
    selected: ResourceId | null;
    departing: ResourceId | null;
  }>({ selected: null, departing: null });
  const { selected, departing } = selection;
  const active = group ? null : selected;
  const doc = !group && resources.find(([id]) => id === (active ?? departing));

  useEffect(() => {
    const restore = () => {
      const next = resourceFromHash();
      setSelection(current => {
        if (group && current.departing) return { selected: next, departing: null };
        if (current.selected === next) return current;
        return { selected: next, departing: next ? null : current.selected };
      });
    };
    restore();
    window.addEventListener("hashchange", restore);
    window.addEventListener("popstate", restore);
    return () => {
      window.removeEventListener("hashchange", restore);
      window.removeEventListener("popstate", restore);
    };
  }, [group]);

  useEffect(() => {
    const article = panel.current;
    const menu = nav.current;
    if (!article || !menu) return;

    if (active) {
      const languageLink = document.querySelector<HTMLAnchorElement>("[data-scene-language]");
      if (languageLink) languageLink.href = href(`${lang === "ar" ? "en" : "ar"}/#roots/${active}`);
      article.focus({ preventScroll: true });
      const stop = moveCamera(() => {
        const leadIn = innerWidth <= 760 ? 208 : 330;
        return Math.max(0, scrollY + article.getBoundingClientRect().top - Math.min(leadIn, innerHeight * .38));
      });
      return () => {
        stop();
        if (languageLink?.hash === `#roots/${active}`) languageLink.hash = "overview";
      };
    }

    if (departing) {
      menu.querySelector<HTMLAnchorElement>(`[data-resource="${departing}"]`)?.focus({ preventScroll: true });
      return moveCamera(() => {
        const menuTop = scrollY + menu.getBoundingClientRect().top;
        // Settle within the space the scene will have once the article closes.
        const articleSpace = article.offsetHeight + parseFloat(getComputedStyle(article).marginTop);
        const collapsedEnd = document.documentElement.scrollHeight - innerHeight - articleSpace;
        return Math.max(0, Math.min(menuTop - 36, collapsedEnd));
      }, () => setSelection(current => current.departing === departing
        ? { selected: current.selected, departing: null }
        : current));
    }
  }, [active, departing, group, lang]);

  function navigate(id: ResourceId | null) {
    const hash = id ? `#roots/${id}` : "#overview";
    history.pushState(null, "", hash);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }

  function choose(event: MouseEvent<HTMLAnchorElement>, id: ResourceId) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    navigate(active === id ? null : id);
  }

  return <div className="root-resources" dir={lang === "ar" ? "rtl" : "ltr"}>
    <nav ref={nav} className="underground" aria-label={lang === "ar" ? "روابط الموقع" : "Site resources"}>
      <RootArtwork ids={resources.map(([id]) => id)} active={active} group={group} hasDocument={Boolean(doc)} />
      {resources.map(([id, key]) => <a key={id} data-resource={id} href={legacy(lang, id)}
        aria-expanded={Boolean(active === id)} onClick={event => choose(event, id)}>{t[key]}</a>)}
    </nav>
    {doc && <div className="root-document" ref={panel} tabIndex={-1} inert={!active}>
      <button type="button" className="root-close" onClick={() => navigate(null)}>
        ↑ {lang === "ar" ? "العودة للجذور" : "Back to roots"}
      </button>
      <RootDocument key={doc[0]} id={doc[0]} title={t[doc[1]]} lang={lang} />
    </div>}
  </div>;
}
