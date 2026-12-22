import { Reveal } from "@/components/effects/Reveal";
import { getContent } from "@/content";
import type { Lang } from "@/lib/i18n";

/** "What I build" pillars, a short band between the hero and About. */
export function FocusAreas({ lang }: { lang: Lang }) {
  const { profile, ui } = getContent(lang);
  return (
    <section id="focus" data-section="focus" aria-label={ui.focus.kicker} className="ember screen-full relative flex flex-col justify-center overflow-hidden bg-ink">

      <div className="shell relative z-10 py-28 sm:py-36 light:py-16 light:max-sm:pt-24 light:max-sm:pb-52 light:sm:py-24">
        <Reveal as="p" className="kicker mb-16 text-center light:mb-8 light:text-start">
          {ui.focus.kicker}
        </Reveal>
        <ul className="grid gap-14 text-center md:grid-cols-3 md:gap-8 light:gap-9 light:text-start light:md:grid-cols-1 light:md:gap-6">
          {profile.focusAreas.map((f, i) => (
            <Reveal as="li" key={f.title} delay={i * 0.15} className="light:lg:grid light:lg:grid-cols-[1fr_16rem] light:lg:items-end light:lg:gap-10">
              <p className="text-[clamp(2.2rem,5vw,3.6rem)] leading-none font-light tracking-[-0.04em] light:text-[clamp(2.6rem,5.8vw,5.5rem)] light:leading-[1.05]! light:font-medium">
                {f.title}
              </p>
              <p className="mx-auto mt-4 max-w-[18rem] text-[14px] leading-relaxed text-dim sm:text-[15px] light:mx-0 light:mt-3 light:max-w-md light:text-base light:lg:mb-2">{f.description}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
