import type { Viewport } from "next";
import { SiteShell } from "@/components/layout/SiteShell";
import { siteMetadata } from "@/lib/metadata";
import { themeViewport } from "@/lib/theme";
import "../globals.css";

export const metadata = siteMetadata("en");

export const viewport: Viewport = themeViewport;

export default function Layout({ children }: { children: React.ReactNode }) {
  return <SiteShell lang="en">{children}</SiteShell>;
}
