import { AssistantPanel } from "@/components/assistant/AssistantPanel";
import { AssistantProvider } from "@/components/assistant/AssistantProvider";
import { AvatarGuide } from "@/components/avatar/AvatarGuide";
import { PageEnter } from "@/components/effects/PageEnter";
import { RevealObserver } from "@/components/effects/RevealObserver";
import { Footer } from "@/components/footer/Footer";
import { Nav } from "@/components/navigation/Nav";
import { fonts } from "@/lib/fonts";
import { isRtl, type Lang } from "@/lib/i18n";
import { themeScript } from "@/lib/theme";
import { LangProvider } from "./LangProvider";

/**
 * Runs before paint: enables reveal animations only when JS is available,
 * flags reduced motion, and reveals everything if hydration stalls.
 */
const bootScript = `(function(){var d=document.documentElement;d.classList.add('js');try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('reduce');var p=JSON.parse(localStorage.getItem('mini-youssef:prefs')||'{}');if(p.enabled===false)d.classList.add('avatar-off')}catch(e){}setTimeout(function(){if(!window.__revealReady)d.classList.add('reveal-fallback')},3500)})();`;

/** The whole document around a page, shared by both languages' root layouts. */
export function SiteShell({ lang, fontClass = "", children }: { lang: Lang; fontClass?: string; children: React.ReactNode }) {
  return (
    <html lang={lang} dir={isRtl(lang) ? "rtl" : "ltr"} className={`${fonts} ${fontClass}`.trim()} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript + bootScript }} />
      </head>
      <body>
        <LangProvider lang={lang}>
          <AssistantProvider>
            <Nav />
            <main id="main" tabIndex={-1} className="outline-none">
              {children}
            </main>
            <Footer lang={lang} />
            <AvatarGuide />
            <AssistantPanel />
            <RevealObserver />
            <PageEnter />
          </AssistantProvider>
        </LangProvider>
      </body>
    </html>
  );
}
