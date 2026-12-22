"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useContent } from "@/components/layout/LangProvider";
import { Moon, Sun } from "@/components/ui/Icons";
import { SYSTEM_LIGHT, THEME_COLOR, THEME_KEY, type Theme } from "@/lib/theme";
import { cn } from "@/lib/utils";

// The class on <html> is the one source of truth: the script in <head> sets it before React loads.
const read = (): Theme => (document.documentElement.classList.contains("light") ? "light" : "dark");

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["class"] });
  return () => observer.disconnect();
}

/** Each look has its own portrait, not downloaded until now: give it a moment, so the hero never blinks empty. */
async function loadPortrait(theme: Theme) {
  const img = document.querySelector<HTMLImageElement>(`[data-look="${theme}"]`);
  if (!img) return;
  img.loading = "eager";
  await Promise.race([img.decode().catch(() => {}), new Promise((done) => setTimeout(done, 1200))]);
}

async function setTheme(theme: Theme, remember = true) {
  await loadPortrait(theme);
  const apply = () => document.documentElement.classList.toggle("light", theme === "light");
  try {
    if (remember) localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* storage unavailable: the choice lasts until the page reloads */
  }
  // a short cross-fade where the browser can do it
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (document.startViewTransition && !calm) document.startViewTransition(apply);
  else apply();
}

/** Switches between the black and the white look. */
export function ThemeToggle({ className }: { className?: string }) {
  const { ui } = useContent();
  const theme = useSyncExternalStore(subscribe, read, () => "dark" as Theme);
  const label = theme === "dark" ? ui.theme.toLight : ui.theme.toDark;

  useEffect(() => {
    document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => meta.setAttribute("content", THEME_COLOR[theme]));
  }, [theme]);

  // the device can change while the page is open (dark at sunset): follow it, unless the visitor picked a look
  useEffect(() => {
    const system = window.matchMedia(SYSTEM_LIGHT);
    const follow = () => {
      try {
        if (localStorage.getItem(THEME_KEY)) return;
      } catch {}
      void setTheme(system.matches ? "light" : "dark", false);
    };
    system.addEventListener("change", follow);
    return () => system.removeEventListener("change", follow);
  }, []);

  return (
    <button type="button" onClick={() => void setTheme(theme === "dark" ? "light" : "dark")} aria-label={label} title={label} className={cn("grid place-items-center", className)}>
      {/* picked by CSS, so the right icon is there before React loads */}
      <Sun className="light:hidden" />
      <Moon className="hidden light:block" />
    </button>
  );
}
