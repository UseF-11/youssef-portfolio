import { Editable, SampleTag, SectionHeading } from "@/components/ui/Content";
import { getContent } from "@/content";
import type { Lang } from "@/lib/i18n";
import { cn, formatDate } from "@/lib/utils";
import { TimelineTrack } from "./TimelineTrack";

/** Title that rolls up into place when the line reaches its entry */
function RollTitle({ text }: { text: string }) {
  return (
    <span className="tl-roll">
      <span className="tl-roll-in">
        <Editable value={text} />
        <span aria-hidden className="tl-ghost">{text}</span>
        <span aria-hidden className="tl-ghost">{text}</span>
      </span>
    </span>
  );
}

export function Timeline({ lang }: { lang: Lang }) {
  const { experience, ui } = getContent(lang);
  const t = ui.experience;
  if (!experience.length) return null;
  // a label that is the same on every entry tells nothing, so show it only when kinds differ
  const showKind = new Set(experience.map((e) => e.kind)).size > 1;
  return (
    <section id="experience" data-section="experience" aria-labelledby="experience-title" className="relative border-t border-white/[0.06] bg-ink py-28 sm:py-36 light:border-0 light:py-20 light:sm:py-28 light:pt-0 light:sm:pt-0">
      <div className="shell">
        <SectionHeading
          id="experience-title"
          index="04"
          kicker={t.kicker}
          title={t.title}
          intro={t.intro}
          aside={experience.some((e) => e.sample) ? <SampleTag label="Sample entries — edit content/experience.ts" className="mt-4" /> : null}
        />

        <TimelineTrack>
          {experience.map((e, i) => {
            const left = i % 2 === 0; // from md up, entries alternate around the line
            return (
              <li
                key={e.id}
                data-tl-item=""
                className={cn(
                  "relative ps-10 pb-14 last:pb-0 md:w-1/2 md:ps-0",
                  left ? "md:pe-14 md:text-end" : "md:ms-auto md:ps-14",
                  i > 0 && "md:-mt-20",
                  "light:md:ms-0 light:md:mt-0 light:md:w-full light:md:ps-[calc(28%+3.5rem)] light:md:pe-0 light:md:text-start",
                )}
              >
                <div data-reveal="light" className={cn("md:max-w-[30rem]", left && "md:ms-auto", "light:md:ms-0 light:md:max-w-[42rem]")}>
                  <p className="tl-fade mb-2 font-mono text-xs text-white/45 light:font-sans light:text-[15px] light:md:absolute light:md:start-0 light:md:w-[calc(28%-3rem)] light:md:text-[22px] light:md:text-white">
                    <Editable value={formatDate(e.start, lang)} />
                    {e.end !== e.start && (
                      <>
                        {" — "}
                        {e.end ? <Editable value={formatDate(e.end, lang)} /> : ui.present}
                      </>
                    )}
                  </p>
                  <h3 className="text-2xl leading-tight font-light tracking-tight light:font-medium light:sm:text-[28px]">
                    <RollTitle text={e.role} />
                  </h3>
                  <div className="tl-fade">
                    <p className="mt-1.5 text-[15px] text-white/60">
                      <Editable value={e.organization} />
                      {e.location && (
                        <>
                          {" · "}
                          <Editable value={e.location} />
                        </>
                      )}
                    </p>
                    {(showKind || e.sample) && (
                      <div className={cn("mt-3 flex flex-wrap items-center gap-2.5", left && "md:justify-end light:md:justify-start")}>
                        {showKind && <span className="font-mono text-xs text-white/45">{t.kinds[e.kind]}</span>}
                        {e.sample && <SampleTag />}
                      </div>
                    )}
                    <p className="mt-4 text-[15px] leading-relaxed text-white/70 light:text-[17px] light:text-white/80">
                      <Editable value={e.summary} />
                    </p>
                    {e.highlights.length > 0 && (
                      <ul className="mt-4 space-y-2">
                        {e.highlights.map((h, k) => (
                          <li key={k} className={cn("flex gap-3 text-[14.5px] text-white/65", left && "md:flex-row-reverse light:md:flex-row")}>
                            <span aria-hidden className="mt-2.5 h-px w-3 shrink-0 bg-accent/70" />
                            <Editable value={h} />
                          </li>
                        ))}
                      </ul>
                    )}
                    {e.link && (
                      <a
                        href={e.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs text-accent transition-colors hover:text-white"
                      >
                        <bdi>{e.link.replace(/^https?:\/\/(www\.)?/, "")}</bdi> <span aria-hidden className="inline-block rtl:-scale-x-100">↗</span>
                      </a>
                    )}
                    {e.technologies && e.technologies.length > 0 && (
                      <ul className={cn("tags mt-5 flex flex-wrap gap-1.5", left && "md:justify-end light:md:justify-start")}>
                        {e.technologies.map((tech, k) => (
                          <li key={k} className="rounded-md border border-white/[0.08] px-2 py-1 font-mono text-[11px] text-white/55">
                            <Editable value={tech} />
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </TimelineTrack>
      </div>
    </section>
  );
}
