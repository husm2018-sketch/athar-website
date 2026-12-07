import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { GrowthScene } from "../../../components/scene/GrowthScene";
import { FeatureArtwork } from "../../../components/features/FeatureArtwork";
import { GuideAnchors } from "../../../components/features/GuideAnchors";

import { treeNodes } from "../../../data/treeNodes";
import {
  copy,
  href,
  languages,
  legacy,
  origin,
  store,
  type Language,
} from "../../../i18n/site";
import arGuide from "../../../../content/ar/feature-guide.json";
import enGuide from "../../../../content/en/feature-guide.json";

type Props = { params: Promise<{ lang: string; route?: string[] }> };
const isLanguage = (lang: string): lang is Language =>
  languages.some((item) => item === lang);
const segments = [
  "",
  "features",
  "download",
  ...treeNodes.map(({ route }) => route),
];
export const dynamicParams = false;
export function generateStaticParams() {
  return segments.map((path) => ({ route: path ? path.split("/") : [] }));
}

const isScene = (path: string) =>
  path === "" || treeNodes.some(({ route }) => route === path);
const localized = (lang: Language, path = "") =>
  `${lang}/${path ? path + "/" : ""}`;
const aliases: Record<string, string> = {
  "note-day-start": "day-start",
  "note-prep": "meal-prep",
  "note-cycling": "calorie-cycling",
  "note-chat-start": "athar-chat",
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, route } = await params;
  const path = route?.join("/") ?? "";
  if (!isLanguage(lang) || !segments.includes(path)) notFound();
  const t = copy[lang];
  const node = treeNodes.find((item) => item.route === path);
  const title = `${node?.text[lang].title ?? (path === "features" ? t.features : path === "download" ? t.get : t.tagline)} — ${t.brand}`;
  const description =
    node?.text[lang].description ??
    (path === "features"
      ? t.guideIntro
      : path === "download"
        ? t.downloadIntro
        : t.intro);
  const url = origin + localized(lang, path);
  // Bump the version whenever the card is re-rendered: link previews (Discord,
  // WhatsApp, X) cache images by URL.
  const image = {
    url: `${origin}assets/social/growth-${lang}.jpg?v=2`,
    width: 1200,
    height: 630,
    alt: t.branches,
  };
  return {
    title,
    description,
    // The version query makes browsers drop the old purple logo they cached for this domain.
    icons: {
      icon: [
        { url: href("favicon.ico"), sizes: "any" },
        { url: href("assets/athar-favicon.png?v=2"), type: "image/png", sizes: "256x256" },
      ],
      apple: href("assets/athar-favicon.png?v=2"),
    },
    alternates: {
      canonical: url,
      languages: {
        ar: origin + localized("ar", path),
        en: origin + localized("en", path),
        "x-default": origin + localized("ar", path),
      },
    },
    openGraph: {
      title,
      description,
      url,
      siteName: t.brand,
      locale: lang === "ar" ? "ar_SA" : "en_US",
      type: "website",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

function Apple() {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M17.5 12.6c0-2 1.6-3 1.7-3.1-1-1.5-2.6-1.7-3.2-1.7-1.3-.2-2.5.8-3.2.8-.6 0-1.6-.8-2.7-.7-1.4 0-2.7.8-3.4 2-1.4 2.5-.4 6.3 1 8.3.7 1 1.4 2 2.4 1.9 1 0 1.4-.6 2.7-.6 1.2 0 1.6.6 2.7.6 1.1 0 1.7-1 2.3-1.9.8-1.1 1.1-2.2 1.2-2.3-.1 0-1.5-.7-1.5-3.3ZM15.4 6.5c.6-.8 1-1.8.9-2.8-.9 0-1.9.6-2.6 1.3-.5.6-1 1.6-.9 2.6 1 .1 2-.5 2.6-1.1Z" />
    </svg>
  );
}

function Header({ lang, path }: { lang: Language; path: string }) {
  const t = copy[lang];
  const other = lang === "ar" ? "en" : "ar";
  return (
    <header className="site-bar">
      <div className="bar-inner">
        <a className="brand" href={href(localized(lang))}>
          <Image
            className="brand-mark"
            src={href("assets/athar-mark.webp")}
            width={40}
            height={40}
            alt=""
          />
          <span>{t.brand}</span>
        </a>
        <nav
          className="top-nav"
          aria-label={lang === "ar" ? "التنقل الرئيسي" : "Main navigation"}
        >
          <a
            href={href(localized(lang)) + "#nutrition"}
            aria-current={path === "features" ? "page" : undefined}
          >
            {lang === "ar" ? "استكشف أثر" : "Explore Athar"}
          </a>
          <a
            className="language"
            href={href(localized(other, path))}
            hrefLang={other}
            lang={other}
            data-scene-language={isScene(path) ? "" : undefined}
            data-guide-language={path === "features" ? "" : undefined}
          >
            {t.language}
          </a>
          <a
            className="header-action"
            href={store}
            aria-current={path === "download" ? "page" : undefined}
          >
            {t.get}
            <span aria-hidden="true">↗</span>
          </a>
        </nav>
      </div>
    </header>
  );
}

function Footer({ lang }: { lang: Language }) {
  const t = copy[lang];
  return (
    <footer className="site-foot">
      <div className="foot-inner">
        <a className="foot-brand" href={href(localized(lang))}>
          {t.brand}
        </a>
        <nav aria-label={lang === "ar" ? "روابط الموقع" : "Site resources"}>
          {(
            [
              [t.support, "support"],
              [t.price, "pricing"],
              [t.privacy, "privacy-policy"],
              [t.terms, "terms-of-service"],
              [t.health, "health-data"],
              [t.methodology, "health-methodology"],
              [t.deletion, "delete-account"],
            ] as const
          ).map(([label, target]) => (
            <a href={legacy(lang, target)} key={target}>
              {label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}

function Guide({ lang }: { lang: Language }) {
  const t = copy[lang],
    groups = lang === "ar" ? arGuide : enGuide;
  return (
    <div className="content-page guide-page">
      <GuideAnchors />
      <h1>{t.features}</h1>
      <p className="scene-description">{t.guideIntro}</p>
      <div className="guide-layout">
        <nav aria-label={t.branches} className="guide-index">
          {groups.map((group) => (
            <a key={group.id} href={`#${group.id}`}>
              {group.title}
            </a>
          ))}
        </nav>
        <div>
          {groups.map((group) => (
            <section key={group.id} id={group.id} className="guide-section">
              <h2>{group.title}</h2>
              {group.topics.map((topic) => (
                <details key={topic.id} id={topic.id}>
                  <summary>{topic.title}</summary>
                  {aliases[topic.id] && <span id={aliases[topic.id]} />}
                  <div dangerouslySetInnerHTML={{ __html: topic.html }} />
                </details>
              ))}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

function Download({ lang }: { lang: Language }) {
  const t = copy[lang];
  return (
    <div className="content-page download-page">
      <div>
        <h1>{t.get}</h1>
        <p className="scene-description">{t.downloadIntro}</p>
        <a className="cta" href={store}>
          <Apple />
          {t.download}
        </a>
        <p className="download-note">{t.downloadNote}</p>
        <a className="quiet-link" href={legacy(lang, "pricing")}>
          {t.viewPrice} <span aria-hidden="true">↗</span>
        </a>
      </div>
      <FeatureArtwork kind="meal" lang={lang} />
    </div>
  );
}

export default async function Page({ params }: Props) {
  const { lang, route } = await params;
  const path = route?.join("/") ?? "";
  if (!isLanguage(lang) || !segments.includes(path)) notFound();
  const t = copy[lang];
  const active = treeNodes.find((node) => node.route === path)?.id ?? null;
  return (
    <>
      <a className="skip-link" href="#main-content">
        {t.skip}
      </a>
      <Header lang={lang} path={path} />
      <main id="main-content" tabIndex={-1}>
        {isScene(path) ? (
          <GrowthScene
            lang={lang}
            initial={active}
            landing={
              <>
                <p className="scene-kicker">{t.tagline}</p>
                <h1>
                  <span>{t.headline[0]}</span> <em>{t.headline[1]}</em>
                </h1>
                <p className="scene-description">{t.intro}</p>
                <div className="scene-actions">
                  <a className="store-badge" href={store}>
                    <Apple />
                    <span>
                      <small>{t.storeLine}</small>
                      <strong lang="en">App Store</strong>
                    </span>
                  </a>
                </div>
              </>
            }
          />
        ) : path === "features" ? (
          <Guide lang={lang} />
        ) : (
          <Download lang={lang} />
        )}
      </main>
      {!isScene(path) && <Footer lang={lang} />}
    </>
  );
}
