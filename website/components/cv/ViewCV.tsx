import Link from "next/link";
import { Eye } from "@/components/ui/Icons";
import { getContent } from "@/content";
import { localePath, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * "View CV" button. The CV is shown on its own page as an image (view only);
 * the PDF itself is not served by the site, so there is nothing to download.
 */
export function ViewCV({ lang, className, primary = false }: { lang: Lang; className?: string; primary?: boolean }) {
  const { profile, ui } = getContent(lang);
  if (!profile.cvUrl) return null;
  return (
    <Link
      href={localePath(lang, profile.cvUrl)}
      className={cn(
        "inline-flex h-12 items-center gap-2 rounded-full px-5 text-[15px] transition-[background-color,transform] duration-150 active:scale-[0.97]",
        primary ? "bg-white px-6 text-black hover:bg-accent" : "glass hover:bg-white/15",
        className,
      )}
    >
      <Eye width={16} height={16} /> {ui.viewCV}
    </Link>
  );
}
