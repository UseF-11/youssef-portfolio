import type { Metadata } from "next";
import Link from "next/link";
import { getContent } from "@/content";
import { fonts } from "@/lib/fonts";
import { arabicFonts } from "@/lib/fonts-ar";
import { themeScript } from "@/lib/theme";
import "./globals.css";

export const metadata: Metadata = { title: "404", robots: { index: false } };

/** Any address that matches no page. It can't know the visitor's language, so it speaks both. */
export default function GlobalNotFound() {
  const en = getContent("en").ui.notFound;
  const ar = getContent("ar").ui.notFound;
  return (
    <html lang="en" className={`${fonts} ${arabicFonts}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="ember">
        <main className="flex min-h-svh flex-col items-center justify-center gap-6 px-6 text-center">
          <p className="kicker">404</p>
          <h1 className="tech-type text-[clamp(2rem,6vw,3.6rem)]">{en.title}</h1>
          <p className="max-w-md text-white/60 light:text-mist">{en.text}</p>
          <p lang="ar" dir="rtl" className="max-w-md font-[family-name:var(--font-ar)] text-white/60 light:text-mist">
            {ar.text}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/" className="rounded-full bg-white px-6 py-3 text-black transition-colors hover:bg-accent">
              {en.back}
            </Link>
            <Link href="/ar" lang="ar" className="glass rounded-full px-6 py-3 font-[family-name:var(--font-ar)] transition-colors hover:bg-white/15">
              {ar.back}
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
