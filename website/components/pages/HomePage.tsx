import { About } from "@/components/about/About";
import { FocusAreas } from "@/components/about/FocusAreas";
import { Certifications } from "@/components/certifications/Certifications";
import { Contact } from "@/components/contact/Contact";
import { Hero } from "@/components/hero/Hero";
import { PortraitPreload } from "@/components/hero/PortraitPreload";
import { VisorBootIntro } from "@/components/intro/VisorBootIntro";
import { Projects } from "@/components/projects/Projects";
import { Skills } from "@/components/skills/Skills";
import { Timeline } from "@/components/timeline/Timeline";
import type { Lang } from "@/lib/i18n";

export function HomePage({ lang }: { lang: Lang }) {
  return (
    <>
      {/* opening intro: once per browser session, never with reduced motion */}
      <PortraitPreload />
      <VisorBootIntro />
      <Hero lang={lang} />
      <FocusAreas lang={lang} />
      <About lang={lang} />
      <Projects lang={lang} />
      <Skills lang={lang} />
      <Timeline lang={lang} />
      <Certifications lang={lang} />
      <Contact lang={lang} />
    </>
  );
}
