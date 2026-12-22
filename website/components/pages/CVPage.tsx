import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "@/components/ui/Icons";
import { getContent } from "@/content";
import { localePath, type Lang } from "@/lib/i18n";

/** View-only CV: the pages are shown as images; the site serves no PDF to download. */
export function CVPage({ lang }: { lang: Lang }) {
  const { profile, ui } = getContent(lang);
  const t = ui.cv;
  const pages = profile.cvPages ?? [];
  if (!profile.cvUrl || pages.length === 0) notFound();

  return (
    <article data-section="cv" className="stone bg-ink">
      <div className="shell pt-28 pb-24 sm:pt-36">
        <Link href={localePath(lang, "/")} className="mb-8 inline-flex items-center gap-2 font-mono text-xs tracking-widest text-white/60 uppercase transition hover:text-white">
          <ArrowLeft width={14} height={14} /> {t.back}
        </Link>
        <h1 className="tech-type text-[clamp(2rem,6vw,3.6rem)]">
          {t.title}
        </h1>
        <p className="mt-4 max-w-xl text-mist">
          {profile.name} — {profile.title}. {t.intro}
        </p>

        <div className="mt-12 flex flex-col items-center gap-8">
          {pages.map((pg, i) => (
            <div
              key={pg.src}
              className="w-full max-w-[860px] overflow-hidden rounded-2xl border border-white/10 bg-[#fff] shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)] light:shadow-[0_30px_80px_-40px_rgba(20,17,15,0.35)] select-none"
            >
              <Image
                src={pg.src}
                alt={t.pageAlt(profile.name, i + 1, pages.length)}
                width={pg.width}
                height={pg.height}
                sizes="(max-width: 900px) 100vw, 860px"
                priority={i === 0}
                unoptimized // serve the full-resolution page so small text stays sharp when zoomed
                draggable={false}
                className="pointer-events-none h-auto w-full"
              />
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}
