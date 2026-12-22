"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { useContent } from "@/components/layout/LangProvider";
import { CueOnHover } from "@/components/projects/CueOnHover";
import { Editable, SampleTag } from "@/components/ui/Content";
import { ArrowUpRight, FileText, ShieldCheck, ZoomIn } from "@/components/ui/Icons";
import type { Certification } from "@/lib/types/content";
import { cn, formatDate, placeholderText } from "@/lib/utils";
import { CertificateViewer } from "./CertificateViewer";

export function CertificateGallery({ items, filterThreshold }: { items: Certification[]; filterThreshold: number }) {
  const { lang, ui } = useContent();
  const t = ui.certifications;
  const categories = useMemo(() => ["All", ...Array.from(new Set(items.map((c) => c.category)))], [items]);
  const [filter, setFilter] = useState("All");
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const shown = filter === "All" ? items : items.filter((c) => c.category === filter);
  const showFilters = items.length >= filterThreshold && categories.length > 2;

  return (
    <>
      {showFilters && (
        <div role="radiogroup" aria-label={t.filter} className="mb-10 flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={filter === c}
              onClick={() => setFilter(c)}
              className={cn(
                "rounded-full border px-4 py-1.5 text-[13px] transition",
                filter === c ? "border-white bg-white text-black" : "border-white/15 text-white/70 hover:border-white/40 hover:text-white",
              )}
            >
              {c === "All" ? t.all : c}
            </button>
          ))}
        </div>
      )}

      {/* 3 per row leaves one card alone when the count is 3n+1 (7 now); 4 per row fills better */}
      <ul className={cn("grid gap-5 light:gap-x-6 light:gap-y-12 sm:grid-cols-2 lg:grid-cols-3", shown.length > 3 && shown.length % 3 === 1 && "xl:grid-cols-4")}>
        {shown.map((c, i) => (
          <li key={c.id} data-reveal="" className="h-full">
            <CueOnHover message={`${placeholderText(c.name)} — from ${placeholderText(c.issuer)}.`} pose="cheer" className="h-full">
              <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-coal transition duration-500 hover:-translate-y-1 hover:border-white/20 light:overflow-visible light:rounded-none light:border-0 light:hover:translate-y-0">
                <button
                  type="button"
                  onClick={() => setOpenIndex(i)}
                  className="relative block aspect-[1.414] w-full overflow-hidden bg-black/40 text-start light:rounded-xl light:bg-black"
                  aria-label={t.viewOne(placeholderText(c.name))}
                >
                  {c.file?.type === "image" ? (
                    <Image
                      src={c.file.src}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className={
                        c.file.shape === "badge"
                          ? "object-contain p-6 transition duration-700 group-hover:scale-[1.06] light:group-hover:scale-100"
                          : "object-cover transition duration-700 group-hover:scale-[1.04] light:group-hover:scale-100"
                      }
                    />
                  ) : (
                    <span className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_30%_20%,rgba(255,195,138,0.15),transparent_60%)]">
                      <span className="flex flex-col items-center gap-2 text-white/60">
                        <FileText width={40} height={40} strokeWidth={1} />
                        <span className="font-mono text-[11px] tracking-widest uppercase">{c.file ? t.pdf : placeholderText(c.issuer)}</span>
                      </span>
                    </span>
                  )}
                  <span className="on-dark absolute end-3 bottom-3 flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-xs text-white/85 opacity-0 backdrop-blur transition group-hover:opacity-100 group-focus-visible:opacity-100">
                    <ZoomIn width={14} height={14} /> {t.view}
                  </span>
                </button>

                <div className="flex flex-1 flex-col p-5 light:px-0 light:pt-4 light:pb-0">
                  <div className="mb-3 flex flex-wrap items-center gap-2 light:mb-1">
                    <span className="font-mono text-[10.5px] tracking-wider text-accent uppercase light:font-sans light:text-[14px] light:tracking-normal light:normal-case">{c.category}</span>
                    {c.sample && <SampleTag />}
                  </div>
                  <h3 className="text-[17px] leading-snug font-normal light:font-medium">
                    <Editable value={c.name} />
                  </h3>
                  <p className="mt-1.5 text-[14px] text-white/55">
                    <Editable value={c.issuer} /> · <Editable value={formatDate(c.issueDate, lang)} />
                  </p>
                  <div className="mt-auto flex flex-wrap items-center gap-2 pt-5 light:gap-4 light:pt-2">
                    <button
                      type="button"
                      onClick={() => setOpenIndex(i)}
                      className="rounded-full border border-white/15 px-3.5 py-1.5 text-[13px] text-white/80 transition hover:border-white/40 hover:text-white light:border-0 light:px-0 light:underline light:underline-offset-4"
                    >
                      {t.details}
                    </button>
                    {c.verificationUrl && (
                      <a
                        href={c.verificationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-[13px] text-black transition hover:bg-accent light:bg-transparent light:px-0 light:text-white light:underline light:underline-offset-4 light:hover:text-accent"
                      >
                        <ShieldCheck width={14} height={14} /> {t.verify}
                        <ArrowUpRight width={12} height={12} />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            </CueOnHover>
          </li>
        ))}
      </ul>

      <CertificateViewer items={shown} index={openIndex} onIndexChange={setOpenIndex} />
    </>
  );
}
