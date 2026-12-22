import { ParticleField } from "@/components/effects/ParticleField";
import { ScrambleText } from "@/components/effects/ScrambleText";
import { ArrowRight } from "@/components/ui/Icons";
import { getContent } from "@/content";
import type { Lang } from "@/lib/i18n";
import { ViewCV } from "@/components/cv/ViewCV";
import { HeroPortrait } from "./HeroPortrait";

export function Hero({ lang }: { lang: Lang }) {
  const { profile, ui } = getContent(lang);
  const t = ui.hero;
  return (
    <section
      id="top"
      data-section="hero"
      aria-labelledby="hero-title"
      className="screen-full relative overflow-hidden bg-ink sm:h-[100svh] sm:min-h-[640px]"
    >
      <ParticleField className="absolute inset-0 h-full w-full light:invisible" />
      <div aria-hidden className="dot-grid light:hidden pointer-events-none absolute inset-0" />

      <HeroPortrait />

      {/* Retro-cyberpunk touch, kept quiet: CRT scanlines and a neon grid floor
          that fades into the dark, both in the one accent colour. The white look is a clean studio: neither. */}
      <div aria-hidden className="hero-scanlines pointer-events-none absolute inset-0 z-[1] light:hidden" />
      <div aria-hidden className="hero-floor pointer-events-none absolute inset-x-0 bottom-0 z-[1] hidden h-[22%] sm:block light:hidden">
        <div className="hero-floor-plane" />
      </div>

      {/* 12-column grid, same side margins as the nav bar.
          Phones: one column, starting below his chin so nothing covers the face.
          Larger screens: name & intro on columns 1–5, title on 9–12, framing the
          portrait that stands over the middle columns. */}
      <div data-hero-ui className="relative z-10 grid grid-cols-12 content-end gap-x-4 gap-y-5 px-4 pt-[calc(57svh+4rem)] pb-4 ltr:light:max-sm:gap-y-3.5 ltr:light:max-sm:pt-[calc(57svh+3.25rem)] sm:h-full sm:gap-x-6 sm:px-8 sm:pt-24 sm:pb-24 ltr:lg:pr-[max(2rem,var(--rail))]">
        <div className="col-span-12 md:col-span-5">
          <h1 id="hero-title" data-intro="mask" className="tech-type hero-lit-left text-[clamp(2.15rem,9.4vw,3.4rem)] font-medium md:text-[clamp(2.6rem,4.6vw,4.6rem)]">
            <ScrambleText text={profile.name} trigger="mount" delay={900} />
            <span aria-hidden data-intro="slash" className="ms-[0.3em] inline-block text-accent [-webkit-text-fill-color:currentColor]">{"//"}</span>
          </h1>
          <p data-intro="mask" className="tech-type hero-lit-left mt-2 text-[clamp(1.25rem,5.6vw,2rem)] md:hidden">{profile.title}</p>
        </div>

        <p className="hero-fade col-span-12 max-w-md text-[15px] leading-relaxed text-mist ltr:max-sm:pe-12 sm:col-span-8 sm:text-base md:col-span-4 md:col-start-1 md:max-w-none">
          <span className="text-white">{profile.headline}</span> {profile.intro}
        </p>

        <div className="hero-fade col-span-12 flex flex-wrap gap-2.5 ltr:max-sm:gap-2 ltr:max-sm:*:px-4.5 [animation-delay:0.35s] md:col-span-6 md:col-start-1">
          <a
            href="#work"
            className="group inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-[15px] text-black transition-[background-color,transform] duration-150 hover:bg-accent active:scale-[0.97]"
          >
            {t.explore}
            <ArrowRight width={16} height={16} className="transition group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
          </a>
          <ViewCV lang={lang} />
        </div>

        <p
          data-intro="mask"
          className="tech-type hero-lit-right hidden self-end text-end text-[clamp(2rem,4.2vw,4.2rem)] md:col-span-4 md:col-start-9 md:row-span-3 md:row-start-1 md:block"
          aria-label={profile.title}
        >
          <ScrambleText text={t.titleLines[0]} trigger="mount" delay={1300} className="block" />
          <ScrambleText text={t.titleLines[1]} trigger="mount" delay={1500} className="block" />
        </p>
      </div>

      <a
        href="#focus"
        data-hero-ui
        className="absolute bottom-5 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 font-mono text-[10px] tracking-[0.3em] text-white/45 uppercase transition hover:text-white sm:flex"
      >
        {t.scroll}
        <span className="relative h-10 w-px overflow-hidden bg-white/15">
          <span className="anim-scroll-cue absolute inset-x-0 top-0 h-1/2 bg-accent" />
        </span>
        <span className="sr-only">{t.scrollHint}</span>
      </a>
    </section>
  );
}
