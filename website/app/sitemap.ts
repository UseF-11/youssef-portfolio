import type { MetadataRoute } from "next";
import { getContent, site } from "@/content";
import { localePath } from "@/lib/i18n";

/** Every page once per language, each naming the other language's version. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    { path: "/", priority: 1 },
    { path: "/cv", priority: 0.5 },
    ...getContent("en").projects.map((p) => ({ path: `/projects/${p.slug}`, priority: 0.7 })),
  ];
  const url = (path: string) => new URL(path, site.url).toString();
  return pages.flatMap(({ path, priority }) => {
    const languages = { en: url(path), ar: url(localePath("ar", path)) };
    return [languages.en, languages.ar].map((u) => ({ url: u, changeFrequency: "monthly" as const, priority, alternates: { languages } }));
  });
}
