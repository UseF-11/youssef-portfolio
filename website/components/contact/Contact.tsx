import { Reveal } from "@/components/effects/Reveal";
import { ScrambleText } from "@/components/effects/ScrambleText";
import { ViewCV } from "@/components/cv/ViewCV";
import { ArrowUpRight, SocialIcon } from "@/components/ui/Icons";
import { getContent } from "@/content";
import type { Lang } from "@/lib/i18n";
import { placeholderText } from "@/lib/utils";
import { AskButton } from "./AskButton";

export function Contact({ lang }: { lang: Lang }) {
  const { profile, ui } = getContent(lang);
  const t = ui.contact;
  return (
    <section id="contact" data-section="contact" aria-labelledby="contact-title" className="ember screen-full relative flex flex-col justify-center overflow-hidden border-t border-white/[0.06] bg-ink py-28 sm:py-36 light:border-0 light:py-20 light:sm:py-28">
      <div className="shell relative">
        <Reveal as="p" className="kicker mb-6 flex items-center gap-3">
          <span className="text-accent light:hidden">06</span>
          <span aria-hidden className="h-px w-10 bg-white/20 light:hidden" />
          {t.kicker}
        </Reveal>
        <h2 id="contact-title" className="tech-type max-w-5xl text-[clamp(2rem,6vw,4.4rem)] light:text-[clamp(2.1rem,6.6vw,5.6rem)] light:font-medium">
          <ScrambleText text={t.titleLines[0]} className="block" />
          <ScrambleText text={t.titleLines[1]} delay={250} className="block text-accent" />
        </h2>
        <Reveal as="p" delay={0.1} className="mt-8 max-w-xl text-[17px] leading-relaxed text-mist light:text-lg">
          {t.intro}
        </Reveal>

        <ul className="mt-16 border-t border-white/10 light:mt-12 light:border-white/35">
          {profile.socials.map((s, i) => (
            <Reveal as="li" key={s.kind} delay={i * 0.06}>
              {s.href ? (
                <a
                  href={s.href}
                  target={s.kind === "email" ? undefined : "_blank"}
                  rel={s.kind === "email" ? undefined : "noopener noreferrer"}
                  className="group flex items-center gap-5 border-b border-white/10 light:border-white/35 py-6 transition hover:bg-white/[0.02] sm:px-3"
                >
                  <SocialIcon kind={s.kind} width={22} height={22} className="text-white/60 light:text-white transition group-hover:text-accent" />
                  <span className="font-mono text-xs tracking-widest text-white/40 uppercase sm:w-28 light:font-sans light:text-[15px] light:tracking-normal light:normal-case light:max-sm:sr-only">{s.label}</span>
                  <span className="min-w-0 flex-1 truncate text-xl font-light tracking-tight sm:text-3xl light:font-medium light:max-sm:text-lg light:max-sm:leading-snug light:max-sm:whitespace-normal light:max-sm:[overflow-wrap:anywhere]"><bdi>{s.handle ?? s.href}</bdi></span>
                  <ArrowUpRight width={22} height={22} className="text-white/40 light:text-white transition group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" />
                </a>
              ) : (
                <div className="flex items-center gap-5 border-b border-white/10 light:border-white/35 py-6 sm:px-3" title={`Add your ${s.label} in content/profile.ts`}>
                  <SocialIcon kind={s.kind} width={22} height={22} className="text-white/30" />
                  <span className="font-mono text-xs tracking-widest text-white/40 uppercase sm:w-28 light:font-sans light:text-[15px] light:tracking-normal light:normal-case">{s.label}</span>
                  <span className="min-w-0 flex-1 truncate text-lg font-light sm:text-2xl">
                    <span className="ph">{s.handle ? placeholderText(s.handle) : ui.notAdded}</span>
                  </span>
                </div>
              )}
            </Reveal>
          ))}
        </ul>

        <Reveal delay={0.15} className="mt-10 flex flex-wrap gap-3">
          <AskButton />
          <ViewCV lang={lang} />
        </Reveal>
      </div>
    </section>
  );
}
