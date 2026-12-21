import { Reveal } from "@/components/effects/Reveal";
import { getContent } from "@/content";
import type { Lang } from "@/lib/i18n";

/** "What I build" pillars, a short band between the hero and About. */
export function FocusAreas({ lang }: { lang: Lang }) {
  const { profile, ui } = getContent(lang);
  return (
    <section id="focus" data-section="focus" aria-label={ui.focus.kicker} className="relative overflow-hidden bg-ink">

      <div className="shell relative z-10 py-28 sm:py-36">
        <Reveal as="p" className="kicker mb-16 text-center">
          {ui.focus.kicker}
        </Reveal>
        <ul className="grid gap-14 text-center md:grid-cols-3 md:gap-8">
          {profile.focusAreas.map((f, i) => (
            <Reveal as="li" key={f.title} delay={i * 0.15}>
              <p className="text-[clamp(2.2rem,5vw,3.6rem)] leading-none font-light tracking-[-0.04em]">
                {f.title}
              </p>
              <p className="mx-auto mt-4 max-w-[18rem] text-[14px] leading-relaxed text-dim sm:text-[15px]">{f.description}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
