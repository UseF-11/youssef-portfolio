/** The look follows the device's own setting until the visitor picks one with the button; the pick is kept in localStorage. */
export type Theme = "dark" | "light";

export const THEME_KEY = "youssef:theme";
/** The browser's bar on phones; the same as --color-ink in app/globals.css. */
export const THEME_COLOR: Record<Theme, string> = { dark: "#050404", light: "#ffffff" };

export const SYSTEM_LIGHT = "(prefers-color-scheme: light)";

/** The browser's bar before React loads; <ThemeToggle /> keeps it right afterwards. */
export const themeViewport = {
  themeColor: [
    { media: SYSTEM_LIGHT, color: THEME_COLOR.light },
    { media: "(prefers-color-scheme: dark)", color: THEME_COLOR.dark },
  ],
  colorScheme: "light dark" as const,
};

/** Runs before paint, so nobody sees a flash of the other look. */
export const themeScript = `(function(){var t;try{t=localStorage.getItem('${THEME_KEY}')}catch(e){}if(t?t==='light':matchMedia('${SYSTEM_LIGHT}').matches)document.documentElement.classList.add('light')})();`;
