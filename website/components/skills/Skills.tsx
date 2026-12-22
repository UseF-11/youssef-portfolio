import { Reveal } from "@/components/effects/Reveal";
import { SampleTag, SectionHeading } from "@/components/ui/Content";
import { SkillGlyph } from "@/components/ui/Icons";
import { getContent } from "@/content";
import type { Lang } from "@/lib/i18n";
import { SpotlightCard } from "./SpotlightCard";

export function Skills({ lang }: { lang: Lang }) {
  const { skillCategories, ui } = getContent(lang);
  const t = ui.skills;
  if (!skillCategories.length) return null;
  const anySample = skillCategories.some((c) => c.sample);
  return (
    <section id="skills" data-section="skills" aria-labelledby="skills-title" className="relative overflow-hidden border-t border-white/[0.06] bg-ink py-28 sm:py-36 light:border-0 light:py-20 light:sm:py-28">
      <div aria-hidden className="dot-grid light:hidden pointer-events-none absolute inset-0" />
      <div className="shell relative">
        <SectionHeading
          id="skills-title"
          index="03"
          kicker={t.kicker}
          title={t.title}
          intro={t.intro}
          aside={anySample ? <SampleTag label="Example skills — confirm in content/skills.ts" className="mt-4" /> : null}
        />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 light:gap-0 light:border-b light:border-white/20 light:sm:grid-cols-1 light:lg:grid-cols-1">
          {skillCategories.map((c, i) => (
            <Reveal as="li" key={c.id} delay={(i % 3) * 0.08}>
              <SpotlightCard className="h-full p-6 light:px-0 light:py-7">
                <div className="flex items-start justify-between gap-4 light:lg:row-span-2">
                  <span className="grid size-12 place-items-center rounded-xl border border-white/10 bg-white/[0.03] text-white/60 transition-colors duration-200 group-hover:text-accent light:size-8 light:border-0 light:bg-transparent light:text-accent light:[&>svg]:size-7">
                    <SkillGlyph glyph={c.glyph} />
                  </span>
                  <span className="font-mono text-[11px] text-white/30 light:hidden">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <h3 className="mt-6 text-lg font-normal tracking-tight light:mt-3 light:text-[22px] light:font-medium light:lg:mt-0">{c.name}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-dim light:mt-1 light:text-base light:lg:mt-0">{c.description}</p>
                <ul className="tags mt-5 flex flex-wrap gap-1.5 light:mt-3 light:lg:mt-0" aria-label={t.list(c.name)}>
                  {c.skills.map((s) => (
                    <li key={s} className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-1 font-mono text-[11.5px] text-white/70">
                      {s}
                    </li>
                  ))}
                </ul>
              </SpotlightCard>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
