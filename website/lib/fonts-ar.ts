import { Alexandria, IBM_Plex_Sans_Arabic } from "next/font/google";

// Imported by the Arabic layout only, so English pages never download these.
const plexArabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic", "latin"], weight: ["300", "400", "500"], variable: "--font-ar", display: "swap", adjustFontFallback: false });
// Wide and geometric, like Orbitron on the English pages.
const alexandria = Alexandria({ subsets: ["arabic", "latin"], variable: "--font-ar-display", display: "swap", adjustFontFallback: false });

export const arabicFonts = `${plexArabic.variable} ${alexandria.variable}`;
