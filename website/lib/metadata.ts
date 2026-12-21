import type { Metadata } from "next";
import { getContent, site } from "@/content";
import { localePath, type Lang } from "./i18n";

/** The address of a page, and of the same page in the other language, for search engines. */
export function alternates(lang: Lang, path: string): Metadata["alternates"] {
  return {
    canonical: localePath(lang, path),
    languages: { en: path, ar: localePath("ar", path), "x-default": path },
  };
}

/** Default metadata for every page in one language. */
export function siteMetadata(lang: Lang): Metadata {
  const { profile } = getContent(lang);
  const title = `${profile.name} — ${profile.title}`;
  const description = `${title}. ${profile.headline} ${profile.intro}`.replace(/\[[^\]]*\]/g, "").trim();
  const { src, width, height, alt } = profile.portrait;
  return {
    metadataBase: new URL(site.url),
    title: { default: title, template: `%s · ${profile.name}` },
    description,
    openGraph: {
      type: "website",
      locale: lang === "ar" ? "ar_EG" : "en_US",
      title,
      description,
      images: [{ url: src, width, height, alt }],
    },
    twitter: { card: "summary_large_image", title, description },
  };
}
