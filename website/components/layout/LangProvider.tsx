"use client";

import { createContext, useContext, type ReactNode } from "react";
import { getContent } from "@/content";
import type { Lang } from "@/lib/i18n";

const LangContext = createContext<Lang>("en");

/** Tells client components which language the page is in. */
export function LangProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

/** The page's content and interface text. Server components use getContent(lang) instead. */
export function useContent() {
  return getContent(useContext(LangContext));
}
