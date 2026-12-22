import Link from "next/link";
import { Monogram, SocialIcon } from "@/components/ui/Icons";
import { getContent } from "@/content";
import { localePath, type Lang } from "@/lib/i18n";
import { AvatarSwitch } from "./AvatarSwitch";

export function Footer({ lang }: { lang: Lang }) {
  const { navItems, profile, ui } = getContent(lang);
  const t = ui.footer;
  const socials = profile.socials.filter((s) => s.href);
  return (
    <footer className="on-dark relative border-t border-white/[0.07] bg-ink">
      <div className="shell grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr] md:py-20">
        <div>
          <Link href={localePath(lang, "/")} className="flex items-center gap-2.5 text-[15px] font-medium text-white/80">
            <Monogram /> {profile.name}
          </Link>
          <p className="mt-2 font-mono text-xs text-accent">{profile.title}</p>
          <p className="mt-6 max-w-sm text-[14px] leading-relaxed text-white/45">{profile.headline}</p>
        </div>

        <nav aria-label={t.label}>
          <p className="kicker mb-4 !text-[11px] light:!text-[14px]">{t.navigate}</p>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-[14px]">
            {navItems.map((n) => (
              <li key={n.id}>
                <Link href={localePath(lang, `/#${n.id}`)} className="text-white/60 transition hover:text-white">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="kicker mb-4 !text-[11px] light:!text-[14px]">{t.connect}</p>
          {socials.length ? (
            <ul className="flex gap-2">
              {socials.map((s) => (
                <li key={s.kind}>
                  <a
                    href={s.href!}
                    target={s.kind === "email" ? undefined : "_blank"}
                    rel={s.kind === "email" ? undefined : "noopener noreferrer"}
                    aria-label={s.label}
                    className="glass grid size-11 place-items-center rounded-xl text-white/70 transition hover:text-accent"
                  >
                    <SocialIcon kind={s.kind} />
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[13px] text-white/40">
              <span className="ph">Add social links in content/profile.ts</span>
            </p>
          )}
          <AvatarSwitch />
        </div>
      </div>
      <div className="shell flex flex-col gap-2 border-t border-white/[0.06] py-6 font-mono text-[11px] text-white/30 sm:flex-row sm:justify-between">
        <p>
          © {new Date().getFullYear()} {profile.name}
        </p>
        <p>{t.built}</p>
      </div>
    </footer>
  );
}
