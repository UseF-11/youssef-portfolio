"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useContent } from "@/components/layout/LangProvider";
import { Editable, SampleTag } from "@/components/ui/Content";
import { ArrowUpRight, ChevronLeft, ChevronRight, Close, FileText, ShieldCheck, ZoomIn, ZoomOut } from "@/components/ui/Icons";
import { useDialog } from "@/lib/hooks/useDialog";
import type { Certification } from "@/lib/types/content";
import { cn, formatDate, isPlaceholder, placeholderText } from "@/lib/utils";

/** Accessible lightbox for certificate images and PDFs. */
export function CertificateViewer({
  items,
  index,
  onIndexChange,
}: {
  items: Certification[];
  index: number | null;
  onIndexChange: (i: number | null) => void;
}) {
  const { lang, ui } = useContent();
  const t = ui.certifications;
  const ref = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(false);
  const open = index !== null && !!items[index];
  const close = () => onIndexChange(null);
  useDialog(ref, open, close);

  const c = open ? items[index] : null;
  const go = (d: number) => {
    if (index === null) return;
    setZoom(false);
    onIndexChange((index + d + items.length) % items.length);
  };

  // Keep focus inside the dialog when the focused control is swapped out (image ↔ PDF).
  useEffect(() => {
    const node = ref.current;
    if (open && node && !node.contains(document.activeElement)) node.focus({ preventScroll: true });
  }, [open, index]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (items.length < 2) return;
      // the "next" arrow is on the left in Arabic
      const forward = document.documentElement.dir === "rtl" ? "ArrowLeft" : "ArrowRight";
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") go(e.key === forward ? 1 : -1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <AnimatePresence>
      {c && (
        <motion.div
          ref={ref}
          role="dialog"
          aria-modal="true"
          aria-labelledby="cert-title"
          tabIndex={-1}
          className="on-dark fixed inset-0 z-[60] flex outline-none flex-col bg-black/90 backdrop-blur-md lg:flex-row"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* document */}
          <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-auto p-4 pt-16 sm:p-10 sm:pt-16">
            {c.file?.type === "image" ? (
              <button
                type="button"
                onClick={() => setZoom((z) => !z)}
                className={cn("relative block cursor-zoom-in transition-[width] duration-500", zoom ? "w-[160%] max-w-none cursor-zoom-out" : c.file.shape === "badge" ? "w-full max-w-sm" : "w-full max-w-4xl")}
                aria-label={zoom ? t.zoomOut : t.zoomIn}
              >
                <Image
                  src={c.file.src}
                  alt={t.alt(placeholderText(c.name))}
                  width={c.file.width ?? 1600}
                  height={c.file.height ?? 1131}
                  sizes="(max-width: 1024px) 100vw, 70vw"
                  className="h-auto w-full rounded-lg shadow-2xl"
                />
              </button>
            ) : c.file?.type === "pdf" ? (
              <iframe src={`${c.file.src}#view=FitH`} title={t.alt(placeholderText(c.name))} className="h-full min-h-[60vh] w-full max-w-5xl rounded-lg bg-white" />
            ) : (
              <p className="text-white/60">{t.noFile}</p>
            )}

            {items.length > 1 && (
              <>
                <button type="button" onClick={() => go(-1)} className="glass absolute start-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full" aria-label={t.previous}>
                  <ChevronLeft />
                </button>
                <button type="button" onClick={() => go(1)} className="glass absolute end-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full" aria-label={t.next}>
                  <ChevronRight />
                </button>
              </>
            )}
          </div>

          {/* details */}
          <aside className="max-h-[45vh] shrink-0 overflow-y-auto border-t border-white/10 bg-coal p-6 lg:max-h-none lg:w-[380px] lg:border-t-0 lg:border-s lg:p-8">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] tracking-wider text-accent uppercase">{c.category}</span>
              {c.sample && <SampleTag label="Sample — not a real credential" />}
            </div>
            <h2 id="cert-title" className="text-2xl leading-tight font-light">
              <Editable value={c.name} />
            </h2>
            <dl className="mt-6 space-y-4 text-[14px]">
              <Row label={t.issuedBy}><Editable value={c.issuer} /></Row>
              <Row label={t.issueDate}><Editable value={formatDate(c.issueDate, lang)} /></Row>
              {c.expirationDate && <Row label={t.expires}><Editable value={formatDate(c.expirationDate, lang)} /></Row>}
              {c.credentialId && !isPlaceholder(c.credentialId) && <Row label={t.credentialId}><span className="font-mono text-[13px]">{c.credentialId}</span></Row>}
              {c.skills.length > 0 && (
                <Row label={t.skills}>
                  <ul className="flex flex-wrap gap-1.5">
                    {c.skills.map((s) => (
                      <li key={s} className="rounded-md border border-white/10 px-2 py-0.5 text-[12px] text-white/75">{s}</li>
                    ))}
                  </ul>
                </Row>
              )}
            </dl>
            <div className="mt-8 flex flex-wrap gap-2">
              {c.verificationUrl && (
                <a href={c.verificationUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[14px] text-black transition hover:bg-accent">
                  <ShieldCheck width={16} height={16} /> {t.verifyCredential} <ArrowUpRight width={14} height={14} />
                </a>
              )}
              {c.file && (
                <a href={c.file.src} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-[14px] text-white/85 transition hover:border-white/40">
                  <FileText width={16} height={16} /> {c.file.type === "pdf" ? t.openPdf : t.openImage}
                </a>
              )}
              {c.file?.type === "image" && (
                <button type="button" onClick={() => setZoom((z) => !z)} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-[14px] text-white/85 transition hover:border-white/40">
                  {zoom ? <ZoomOut width={16} height={16} /> : <ZoomIn width={16} height={16} />} {zoom ? t.fit : t.zoom}
                </button>
              )}
            </div>
            {!c.verificationUrl && !c.sample && <p className="mt-4 text-xs text-white/40">{t.noLink}</p>}
          </aside>

          <button type="button" onClick={close} className="glass absolute end-4 top-4 grid size-11 place-items-center rounded-full lg:end-[396px]" aria-label={t.close}>
            <Close />
          </button>
          {items.length > 1 && (
            <p className="absolute start-6 top-6 font-mono text-xs text-white/50" aria-live="polite">
              <bdi>{index! + 1} / {items.length}</bdi>
            </p>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="kicker mb-1 !text-[10.5px]">{label}</dt>
      <dd className="text-white/85">{children}</dd>
    </div>
  );
}
