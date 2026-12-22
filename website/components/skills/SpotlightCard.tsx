import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Skill card: a quiet surface whose hairline and fill step up on hover. */
export function SpotlightCard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-ink/60 transition-[border-color,background-color] duration-200 hover:border-white/[0.16] hover:bg-white/[0.02] light:rounded-none light:border-0 light:border-t light:border-white/20 light:bg-transparent",
        className,
      )}
    >
      <div className="relative light:lg:grid light:lg:grid-cols-[2rem_1fr_1.3fr_1.2fr] light:lg:items-baseline light:lg:gap-x-8">{children}</div>
    </div>
  );
}
