import type { ReactNode } from "react";
import { Reveal } from "@/components/effects/Reveal";
import { ScrambleText } from "@/components/effects/ScrambleText";
import { cn, isPlaceholder, placeholderText } from "@/lib/utils";

/** Renders content strings; [bracketed] placeholders get a dashed marker. */
export function Editable({ value, className }: { value: string | null | undefined; className?: string }) {
  if (!value) return <span className={cn("ph", className)}>Not added yet</span>;
  if (isPlaceholder(value)) {
    return (
      <span className={cn("ph", className)} title="Placeholder — edit in /content">
        {placeholderText(value)}
      </span>
    );
  }
  return <span className={className}>{value}</span>;
}

export function SampleTag({ label = "Sample", className }: { label?: string; className?: string }) {
  return (
    <span className={cn("sample-tag", className)} title="Example content — replace it in /content">
      <span aria-hidden className="size-1.5 rounded-full bg-accent-soft" />
      {label}
    </span>
  );
}

export function SectionHeading({
  index,
  kicker,
  title,
  intro,
  aside,
  id,
}: {
  index: string;
  kicker: string;
  title: string;
  intro?: ReactNode;
  aside?: ReactNode;
  id: string;
}) {
  return (
    <header className="mb-14 flex flex-col gap-8 md:mb-20 md:flex-row md:items-end md:justify-between">
      <div className="max-w-3xl">
        <Reveal as="p" className="kicker mb-6 light:mb-3 flex items-center gap-3">
          <span className="text-accent light:hidden">{index}</span>
          <span aria-hidden className="h-px w-10 bg-white/20 light:hidden" />
          {kicker}
        </Reveal>
        <h2 id={id} className="tech-type text-[clamp(1.7rem,4.8vw,3.4rem)] light:text-[clamp(1.9rem,5.4vw,4.25rem)] light:font-medium">
          <ScrambleText text={title} />
        </h2>
      </div>
      {(intro || aside) && (
        <Reveal delay={0.15} className="max-w-sm text-[15px] leading-relaxed text-mist md:text-end">
          {intro}
          {aside}
        </Reveal>
      )}
    </header>
  );
}
