/** The site's languages. English is the main one, at "/"; Arabic lives under "/ar". */
export type Lang = "en" | "ar";

export const isRtl = (lang: Lang) => lang === "ar";

/** An English path in the given language: "/" -> "/ar", "/cv" -> "/ar/cv", "/#work" -> "/ar#work". */
export function localePath(lang: Lang, path: string): string {
  if (lang === "en" || !path.startsWith("/")) return path;
  const rest = path.slice(1);
  return rest === "" || rest.startsWith("#") ? `/ar${rest}` : `/ar/${rest}`;
}

/** Right to left as soon as there is Arabic in it: dir="auto" gets "Youssef عمل ايه" wrong, as it only looks at the first letter. */
export const textDir = (text: string) => (/[\u0600-\u06FF]/.test(text) ? "rtl" : "ltr");

/** The same page's English path: "/ar/cv" -> "/cv". */
export function englishPath(pathname: string): string {
  if (pathname === "/ar") return "/";
  return pathname.startsWith("/ar/") ? pathname.slice(3) : pathname;
}
