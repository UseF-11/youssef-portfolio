import { Anton, Geist, Orbitron, Space_Mono } from "next/font/google";

const geist = Geist({ subsets: ["latin"], weight: ["300", "400", "500"], variable: "--font-geist", display: "swap" });
// Space Mono and Orbitron have no Arial-based fallback face: Arial has Arabic letters, and on the
// Arabic pages it would win over the Arabic font.
const spaceMono = Space_Mono({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-space-mono", display: "swap", adjustFontFallback: false });
const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--font-anton", display: "swap" });
// Wide, squared techno face for the hero name & title.
const orbitron = Orbitron({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--font-orbitron", display: "swap", adjustFontFallback: false });

export const fonts = `${geist.variable} ${spaceMono.variable} ${anton.variable} ${orbitron.variable}`;
