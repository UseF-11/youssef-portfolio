import Link from "next/link";
import { Reveal } from "@/components/effects/Reveal";
import { SampleTag, SectionHeading } from "@/components/ui/Content";
import { ArrowUpRight } from "@/components/ui/Icons";
import { getContent } from "@/content";
import { localePath, type Lang } from "@/lib/i18n";
import type { Project } from "@/lib/types/content";
import { cn } from "@/lib/utils";
import { CueOnHover } from "./CueOnHover";
import { ProjectCover } from "./ProjectCover";

export function Projects({ lang }: { lang: Lang }) {
  const { projects, ui } = getContent(lang);
  const t = ui.work;
  if (!projects.length) return null;
  const featured = projects.filter((p) => p.featured);
  const rest = projects.filter((p) => !p.featured);

  return (
    <section id="work" data-section="work" aria-labelledby="work-title" className="stone relative border-t border-white/[0.06] bg-ink py-28 sm:py-36 light:border-0 light:py-20 light:sm:py-28">
      <div className="shell">
        <SectionHeading
          id="work-title"
          index="02"
          kicker={t.kicker}
          title={t.title}
          intro={t.intro}
          aside={projects.some((p) => p.sample) ? <SampleTag label="Sample projects — replace in content/projects.ts" className="mt-4" /> : null}
        />

        {featured.length > 0 && (
          <ul className={featured.length > 1 ? "grid gap-5 md:grid-cols-2 light:gap-x-8 light:gap-y-12" : undefined}>
            {featured.map((p, i) => (
              <Reveal as="li" key={p.slug} delay={i * 0.1}>
                {/* a single showcase spans the full width, so the row is not left half empty */}
                <FeaturedCard lang={lang} project={p} index={projects.indexOf(p)} wide={featured.length === 1} />
              </Reveal>
            ))}
          </ul>
        )}

        {rest.length > 0 && (
          <ul className="mt-16 border-t border-white/[0.08] light:border-white/20">
            {rest.map((p, i) => (
              <Reveal as="li" key={p.slug} delay={i * 0.06}>
                <CueOnHover message={`${p.title} — ${p.tagline}`}>
                  <Link
                    href={localePath(lang, `/projects/${p.slug}`)}
                    className="group grid grid-cols-[auto_1fr_auto] items-center gap-x-5 gap-y-1 border-b border-white/[0.08] light:border-white/20 light:grid-cols-[1fr_auto] py-6 transition hover:bg-white/[0.02] sm:gap-x-8 sm:px-3"
                  >
                    <span className="font-mono text-xs text-white/35 light:hidden">{String(projects.indexOf(p) + 1).padStart(2, "0")}</span>
                    <span className="min-w-0">
                      <span className="flex flex-wrap items-center gap-3 text-xl font-light tracking-tight sm:text-2xl light:font-medium">
                        {p.title}
                        {p.sample && <SampleTag />}
                      </span>
                      <span className="mt-1 block text-[14px] text-dim">{p.tagline}</span>
                    </span>
                    <span className="grid size-11 place-items-center rounded-full border border-white/10 text-white/60 transition group-hover:border-accent/50 group-hover:bg-accent group-hover:text-black">
                      <ArrowUpRight width={18} height={18} />
                    </span>
                    <span className="col-start-2 light:col-start-1 mt-2 hidden flex-wrap gap-1.5 sm:flex">
                      {p.technologies.slice(0, 5).map((t) => (
                        <span key={t} className="font-mono text-[11px] text-white/40 light:font-sans light:text-[14px]">
                          {t}
                        </span>
                      ))}
                    </span>
                  </Link>
                </CueOnHover>
              </Reveal>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function FeaturedCard({ lang, project: p, index, wide = false }: { lang: Lang; project: Project; index: number; wide?: boolean }) {
  const t = getContent(lang).ui.work;
  return (
    <CueOnHover message={`${p.title}: ${p.tagline}`} className="h-full">
      <Link
        href={localePath(lang, `/projects/${p.slug}`)}
        className={cn(
          "group relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/[0.08] bg-coal transition-[border-color,transform] duration-500 hover:-translate-y-1 hover:border-white/20 light:overflow-visible light:rounded-none light:border-0 light:hover:translate-y-0",
          wide && "md:grid md:grid-cols-[1.2fr_1fr]",
        )}
      >
        <ProjectCover project={p} alt={t.cover(p.title)} className={cn("aspect-[16/10] light:rounded-2xl", wide && "md:aspect-auto md:h-full md:min-h-[22rem]")} />
        <div className="on-dark absolute start-4 top-4 flex light:hidden items-center gap-2">
          <span className="glass rounded-full px-2.5 py-1 font-mono text-[11px] text-white/80">{String(index + 1).padStart(2, "0")}</span>
          {p.sample && <SampleTag className="bg-black/40 backdrop-blur" />}
        </div>
        <div className={cn("flex flex-1 flex-col p-6 sm:p-7 light:px-0 light:pt-5 light:pb-0", wide && "md:justify-center md:p-10 lg:p-12")}>
          <h3 className="flex items-start justify-between gap-4 text-2xl font-light tracking-tight sm:text-[28px] light:font-medium light:sm:text-[32px]">
            {p.title}
            <ArrowUpRight width={22} height={22} className="mt-1 shrink-0 text-white/40 light:text-white transition group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" />
          </h3>
          <p className="mt-3 text-[15px] leading-relaxed text-dim light:mt-2 light:text-[17px] light:text-white/80">{p.tagline}</p>
          <ul className={cn("tags mt-auto flex flex-wrap gap-1.5 pt-6 light:mt-0 light:pt-3", wide && "md:mt-8 md:pt-0")} aria-label={t.technologies}>
            {p.technologies.slice(0, 5).map((t) => (
              <li key={t} className="rounded-md border border-white/[0.08] px-2 py-1 font-mono text-[11px] text-white/60">
                {t}
              </li>
            ))}
          </ul>
        </div>
      </Link>
    </CueOnHover>
  );
}
