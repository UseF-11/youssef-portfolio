import type { Viewport } from "next";
import { SiteShell } from "@/components/layout/SiteShell";
import { arabicFonts } from "@/lib/fonts-ar";
import { siteMetadata } from "@/lib/metadata";
import { themeViewport } from "@/lib/theme";
import "../../globals.css";

export const metadata = siteMetadata("ar");

export const viewport: Viewport = themeViewport;

export default function Layout({ children }: { children: React.ReactNode }) {
  return <SiteShell lang="ar" fontClass={arabicFonts}>{children}</SiteShell>;
}
