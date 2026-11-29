import type { ReactNode } from "react";
import { languages } from "../../i18n/site";
import "@fontsource-variable/manrope";
import "@fontsource/ibm-plex-sans-arabic/arabic-400.css";
import "@fontsource/ibm-plex-sans-arabic/arabic-500.css";
import "@fontsource/ibm-plex-sans-arabic/arabic-600.css";
import "@fontsource/ibm-plex-sans-arabic/arabic-700.css";
import "../../styles/growth.css";
import "../../styles/orbital-scene.css";

export function generateStaticParams() {
  return languages.map((lang) => ({ lang }));
}

export const dynamicParams = false;

export default async function Layout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
      <head>
        <meta name="color-scheme" content="only dark" />
        <meta name="darkreader-lock" />
      </head>
      <body>{children}</body>
    </html>
  );
}
