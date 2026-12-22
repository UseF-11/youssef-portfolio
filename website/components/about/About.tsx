import { AboutPhoto } from "@/components/about/AboutPhoto";
import { Reveal } from "@/components/effects/Reveal";
import { Editable, SampleTag, SectionHeading } from "@/components/ui/Content";
import { MapPin } from "@/components/ui/Icons";
import { getContent } from "@/content";
import type { Lang } from "@/lib/i18n";
import { isPlaceholder } from "@/lib/utils";

export function About({ lang }: { lang: Lang }) {
  const { education, profile, ui } = getContent(lang);
  const t = ui.about;
  const { about } = profile;
  const photo = about.photo ?? profile.portrait;
  return (
    <section id="about" data-section="about" aria-labelledby="about-title" className="relative border-t border-white/[0.06] bg-ink py-28 sm:py-36 light:border-0 light:py-20 light:sm:py-28">
      <div className="shell">
        <SectionHeading id="about-title" index="01" kicker={t.kicker} title={t.title} />

        <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          {/* portrait card */}
          <Reveal className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-white/10 bg-coal light:border-0 light:bg-[#d9d7d4]">
              <AboutPhoto src={photo.src} alt={photo.alt} label={t.photoLabel} title={t.photoTitle} hint={t.photoHint} />
              <div className="on-dark pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-transparent to-transparent" />
              <div className="on-dark pointer-events-none absolute inset-x-5 bottom-5 flex items-end justify-between gap-4">
                <div>
                  <p className="text-xl font-light">{profile.name}</p>
                  <p className="font-mono text-xs text-accent">{profile.title}</p>
                </div>
                <p className="flex items-center gap-1.5 text-end text-xs text-white/70">
                  <MapPin width={14} height={14} />
                  <Editable value={profile.location} />
                </p>
              </div>
            </div>
          </Reveal>

          <div className="flex flex-col gap-10">
            <div className="space-y-5 text-[17px] leading-relaxed text-white/75 sm:text-lg">
              {about.summary.map((p, i) => (
                <Reveal as="p" key={i} delay={i * 0.1}>
                  <Editable value={p} />
                </Reveal>
              ))}
            </div>

            <dl className="grid gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.08] sm:grid-cols-2 light:gap-x-10 light:gap-y-0 light:rounded-none light:border-0 light:bg-transparent">
              <Fact label={t.experience} delay={0}>
                <Editable value={about.experienceSummary} />
              </Fact>
              <Fact label={t.education} delay={0.05}>
                {education.length ? (
                  <ul className="space-y-2">
                    {education.map((e, i) => (
                      <li key={i}>
                        <Editable value={e.degree} /> · <Editable value={e.school} />{" "}
                        <span className="font-mono text-xs text-white/45">
                          <Editable value={e.period} />
                        </span>
                        {e.sample && <SampleTag className="ms-2 align-middle" />}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <Editable value={null} />
                )}
              </Fact>
              <Fact label={t.location} delay={0.1}>
                <Editable value={profile.location} />
                {profile.availability && (
                  <span className="mt-2 block text-white/55">
                    <Editable value={profile.availability} />
                  </span>
                )}
              </Fact>
              <Fact label={t.languages} delay={0.15}>
                {about.languages?.length ? (
                  <ul className="space-y-1">
                    {about.languages.map((l) => (
                      <li key={l}>{l}</li>
                    ))}
                  </ul>
                ) : (
                  <Editable value={null} />
                )}
              </Fact>
              {!isPlaceholder(about.careerGoals) && (
                <Fact label={t.careerGoals} delay={0.18} wide>
                  {about.careerGoals}
                </Fact>
              )}
              <Fact label={t.interests} delay={0.2} wide>
                <ul className="tags flex flex-wrap gap-2">
                  {about.interests.map((t) => (
                    <li key={t} className="rounded-full border border-white/10 px-3 py-1 text-[13px] text-white/80">
                      {t}
                    </li>
                  ))}
                </ul>
              </Fact>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}

function Fact({ label, children, delay, wide }: { label: string; children: React.ReactNode; delay: number; wide?: boolean }) {
  return (
    <Reveal delay={delay} className={`bg-coal p-6 light:border-t light:border-white/20 light:bg-transparent light:px-0 light:py-5 ${wide ? "sm:col-span-2" : ""}`}>
      <dt className="kicker mb-3 !text-[11px] light:mb-1 light:!text-[14px]">{label}</dt>
      <dd className="text-[15px] leading-relaxed text-white/85 light:text-[17px]">{children}</dd>
    </Reveal>
  );
}
