import Link from "next/link";
import { notFound } from "next/navigation";
import { AskButton } from "@/components/contact/AskButton";
import { Reveal } from "@/components/effects/Reveal";
import { ScrambleText } from "@/components/effects/ScrambleText";
import { ProjectCover } from "@/components/projects/ProjectCover";
import { Editable, SampleTag } from "@/components/ui/Content";
import { ArrowLeft, ArrowRight, ArrowUpRight, Github } from "@/components/ui/Icons";
import { getContent } from "@/content";
import { localePath, type Lang } from "@/lib/i18n";

export function ProjectPage({ lang, slug }: { lang: Lang; slug: string }) {
  const { projects, ui } = getContent(lang);
  const t = ui.project;
  const p = projects.find((x) => x.slug === slug);
  if (!p) notFound();

  const i = projects.indexOf(p);
  const prev = projects[(i - 1 + projects.length) % projects.length];
  const next = projects[(i + 1) % projects.length];

  const intro = (
    <>
      <Link href={localePath(lang, "/#work")} className="mb-8 inline-flex items-center gap-2 font-mono text-xs tracking-widest text-white/60 uppercase transition hover:text-white">
        <ArrowLeft width={14} height={14} /> {t.all}
      </Link>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="font-mono text-xs text-accent">{t.caseStudy} {String(i + 1).padStart(2, "0")}</span>
        {p.sample && <SampleTag label="Sample project — replace in content/projects.ts" />}
      </div>
      <h1 className="tech-type max-w-4xl text-[clamp(2rem,5.5vw,4rem)]">
        <ScrambleText text={p.title} trigger="mount" delay={200} />
      </h1>
      <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/70">{p.tagline}</p>
    </>
  );

  return (
    <article data-section="project-detail" className="bg-ink">
      {/* cover: a real screenshot sits beside the title; generated art runs behind it */}
      {p.coverImage ? (
        <header className="shell grid items-center gap-10 pt-28 pb-4 sm:pt-32 md:grid-cols-2 md:gap-12">
          <div>{intro}</div>
          <ProjectCover project={p} alt={ui.work.cover(p.title)} priority className="aspect-[16/10] w-full rounded-2xl border border-white/[0.08]" />
        </header>
      ) : (
        <header className="relative">
          <ProjectCover project={p} alt={ui.work.cover(p.title)} priority className="h-[62svh] min-h-[420px] w-full" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
          <div className="shell absolute inset-x-0 bottom-0 pb-10 sm:pb-14">{intro}</div>
        </header>
      )}

      <div className="shell py-16 sm:py-24">
        {/* meta & links */}
        <Reveal className="grid gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.08] sm:grid-cols-4 light:gap-x-10 light:gap-y-0 light:rounded-none light:border-0 light:bg-transparent">
          <Meta label={t.year}><Editable value={p.year} /></Meta>
          <Meta label={t.role}><Editable value={p.role} /></Meta>
          <Meta label={t.stack} wide>{p.technologies.join(" · ")}</Meta>
        </Reveal>
        <Reveal delay={0.05} className="mt-6 flex flex-wrap gap-3">
          <LinkButton href={p.githubUrl} icon={<Github width={16} height={16} />} label={t.github} />
          <LinkButton href={p.liveUrl} icon={<ArrowUpRight width={16} height={16} />} label={t.live} primary />
        </Reveal>

        <div className="mt-20 grid gap-16 lg:grid-cols-[1fr_2fr]">
          <Reveal as="h2" className="kicker">{t.overview}</Reveal>
          <Reveal as="p" delay={0.05} className="text-xl leading-relaxed font-light text-white/85 sm:text-2xl">{p.description}</Reveal>
        </div>

        {(p.problem || p.solution) && (
        <div className="mt-20 grid gap-5 md:grid-cols-2">
          <Reveal className="stone rounded-2xl border border-white/[0.08] bg-coal p-7 light:border-0 light:sm:p-9">
            <h2 className="kicker mb-4 !text-white/55">{t.problem}</h2>
            <p className="text-[16px] leading-relaxed text-white/75 light:text-lg light:text-white/85">{p.problem}</p>
          </Reveal>
          <Reveal delay={0.08} className="ember rounded-2xl border border-accent/20 bg-accent/[0.04] p-7 light:border-0 light:bg-ink light:sm:p-9">
            <h2 className="kicker mb-4 !text-accent">{t.solution}</h2>
            <p className="text-[16px] leading-relaxed text-white/80 light:text-lg light:text-white">{p.solution}</p>
          </Reveal>
        </div>
        )}

        {/* architecture flow */}
        {p.architecture.stages.length > 0 && (
        <section className="mt-24" aria-labelledby="arch-title">
          <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
            <Reveal as="h2" id="arch-title" className="kicker">{t.architecture}</Reveal>
            <Reveal as="p" delay={0.05} className="text-[16px] leading-relaxed text-white/70">{p.architecture.summary}</Reveal>
          </div>
          <ol className="relative mt-12 grid gap-4 md:grid-cols-4" data-anim>
            <svg aria-hidden className="absolute start-0 top-8 hidden h-px w-full md:block light:hidden light:md:hidden" preserveAspectRatio="none">
              <line x1="0" y1="0.5" x2="100%" y2="0.5" stroke="rgba(255,138,61,0.5)" className="anim-flow" />
            </svg>
            {p.architecture.stages.map((s, k) => (
              <Reveal as="li" key={s.label} delay={k * 0.1} className="relative rounded-2xl border border-white/10 bg-coal p-5 light:rounded-none light:border-0 light:border-t-2 light:border-accent light:bg-transparent light:px-0">
                <span className="grid size-6 place-items-center rounded-full bg-accent font-mono text-[11px] text-black">{k + 1}</span>
                <p className="mt-4 text-lg">{s.label}</p>
                <p className="mt-1 text-[14px] leading-relaxed text-dim">{s.detail}</p>
              </Reveal>
            ))}
          </ol>
        </section>
        )}

        <div className={`mt-24 grid gap-16 ${p.results.length ? "lg:grid-cols-2" : ""}`}>
          <section aria-labelledby="contrib-title">
            <Reveal as="h2" id="contrib-title" className="kicker mb-6">{t.contributions}</Reveal>
            <ul className="space-y-4">
              {p.contributions.map((c, k) => (
                <Reveal as="li" key={k} delay={k * 0.05} className="flex gap-4 border-b border-white/[0.07] pb-4 text-[16px] text-white/80">
                  <span className="font-mono text-xs text-accent light:hidden">{String(k + 1).padStart(2, "0")}</span>
                  {c}
                </Reveal>
              ))}
            </ul>
          </section>
          {p.results.length > 0 && (
          <section aria-labelledby="results-title">
            <Reveal as="h2" id="results-title" className="kicker mb-6">{t.results}</Reveal>
            {p.results.length ? (
              <dl className="grid grid-cols-2 gap-6">
                {p.results.map((r) => (
                  <Reveal key={r.label}>
                    <dt className="sr-only">{r.label}</dt>
                    <dd className="text-5xl font-light tracking-tight">{r.value}</dd>
                    <p aria-hidden className="mt-2 text-[14px] text-dim">{r.label}</p>
                  </Reveal>
                ))}
              </dl>
            ) : (
              <Reveal as="p" className="text-[15px] text-white/50">
                <span className="ph">Add measurable results in content/projects.ts — only real numbers.</span>
              </Reveal>
            )}
          </section>
          )}
        </div>

        <Reveal className="mt-24 flex flex-col items-start gap-5 stone rounded-3xl border border-white/10 bg-coal p-8 light:border-0 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xl font-light">{t.curious}</p>
          <AskButton question={t.question(p.title)} />
        </Reveal>

        {projects.length > 1 && (
          <nav aria-label={t.more} className="mt-16 grid gap-4 border-t border-white/10 pt-10 sm:grid-cols-2">
            <Link href={localePath(lang, `/projects/${prev.slug}`)} className="group rounded-2xl p-4 transition hover:bg-white/[0.03]">
              <span className="flex items-center gap-2 font-mono text-xs text-white/45"><ArrowLeft width={14} height={14} /> {t.previous}</span>
              <span className="mt-2 block text-xl font-light group-hover:text-accent">{prev.title}</span>
            </Link>
            <Link href={localePath(lang, `/projects/${next.slug}`)} className="group rounded-2xl p-4 text-end transition hover:bg-white/[0.03]">
              <span className="flex items-center justify-end gap-2 font-mono text-xs text-white/45">{t.next} <ArrowRight width={14} height={14} /></span>
              <span className="mt-2 block text-xl font-light group-hover:text-accent">{next.title}</span>
            </Link>
          </nav>
        )}
      </div>
    </article>
  );
}

function Meta({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={`bg-coal p-5 light:border-t light:border-white/20 light:bg-transparent light:px-0 light:py-4 ${wide ? "sm:col-span-2" : ""}`}>
      <p className="kicker mb-2 !text-[10.5px] light:mb-1 light:!text-[14px]">{label}</p>
      <p className="text-[15px] text-white/85">{children}</p>
    </div>
  );
}

function LinkButton({ href, icon, label, primary }: { href: string | null; icon: React.ReactNode; label: string; primary?: boolean }) {
  if (!href) {
    return (
      <span className="inline-flex h-11 cursor-not-allowed items-center gap-2 rounded-full border border-dashed border-accent-soft/40 px-5 text-[14px] text-white/45" title="Link not added yet — set it in content/projects.ts">
        {icon} {label} <span className="font-mono text-[10px] uppercase">· not added</span>
      </span>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex h-11 items-center gap-2 rounded-full px-5 text-[14px] transition ${primary ? "bg-white text-black hover:bg-accent" : "glass hover:bg-white/15"}`}
    >
      {icon} {label}
    </a>
  );
}
