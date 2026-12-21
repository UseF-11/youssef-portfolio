import type { Viewport } from "next";
import { SiteShell } from "@/components/layout/SiteShell";
import { siteMetadata } from "@/lib/metadata";
import "../globals.css";

export const metadata = siteMetadata("en");

export const viewport: Viewport = { themeColor: "#050404", colorScheme: "dark" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <SiteShell lang="en">{children}</SiteShell>;
}
