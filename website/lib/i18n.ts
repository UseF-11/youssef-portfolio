/** The site's languages. English is the main one, at "/"; Arabic lives under "/ar". */
export type Lang = "en" | "ar";

export const isRtl = (lang: Lang) => lang === "ar";

/** An English path in the given language: "/" -> "/ar", "/cv" -> "/ar/cv", "/#work" -> "/ar#work". */
export function localePath(lang: Lang, path: string): string {
  if (lang === "en" || !path.startsWith("/")) return path;
  const rest = path.slice(1);
  return rest === "" || rest.startsWith("#") ? `/ar${rest}` : `/ar/${rest}`;
}

/**
 * The direction of a text by the language most of it is in. dir="auto" gets "Youssef عمل ايه" wrong, as it only
 * looks at the first letter. Arabic needs a quarter of the words: it is often full of English names, while an
 * English sentence that quotes one Arabic word stays left to right. The first line is enough on its own: an
 * Arabic reply can go on with a list of English certificate names.
 */
export function textDir(text: string): "rtl" | "ltr" {
  return mostlyArabic(text) || mostlyArabic(text.trimStart().split("\n", 1)[0]) ? "rtl" : "ltr";
}

function mostlyArabic(text: string): boolean {
  const arabic = text.match(/[\u0600-\u06FF]+/g)?.length ?? 0;
  const latin = text.match(/[A-Za-z][\w.@:/'’-]*/g)?.length ?? 0;
  return arabic > 0 && arabic * 3 >= latin;
}

/** The same page's English path: "/ar/cv" -> "/cv". */
export function englishPath(pathname: string): string {
  if (pathname === "/ar") return "/";
  return pathname.startsWith("/ar/") ? pathname.slice(3) : pathname;
}
