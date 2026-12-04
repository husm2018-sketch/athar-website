import type { MetadataRoute } from "next";
import { treeNodes } from "../data/treeNodes";
import { languages, origin } from "../i18n/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    "features/",
    "download/",
    ...treeNodes.map(({ route }) => route + "/"),
  ];
  const result: MetadataRoute.Sitemap = languages.flatMap((lang) =>
    paths.map((path) => ({
      url: `${origin}${lang}/${path}`,
      alternates: {
        languages: { ar: `${origin}ar/${path}`, en: `${origin}en/${path}` },
      },
    })),
  );
  for (const slug of [
    "support",
    "pricing",
    "privacy-policy",
    "terms-of-service",
    "health-data",
    "health-methodology",
    "delete-account",
  ]) {
    const ar = origin + slug + "/";
    const en = origin + "en/" + slug + "/";
    for (const url of [ar, en])
      result.push({ url, alternates: { languages: { ar, en } } });
  }
  return result;
}
