import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Skill card: a quiet surface whose hairline and fill step up on hover. */
export function SpotlightCard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-ink/60 transition-[border-color,background-color] duration-200 hover:border-white/[0.16] hover:bg-white/[0.02]",
        className,
      )}
    >
      <div className="relative">{children}</div>
    </div>
  );
}
