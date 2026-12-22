"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useAssistant } from "@/components/assistant/AssistantProvider";
import { AvatarArt } from "@/components/avatar/AvatarArt";
import { useHoverScramble } from "@/components/effects/ScrambleText";
import { Monogram } from "@/components/ui/Icons";
import { useContent } from "@/components/layout/LangProvider";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { englishPath, localePath } from "@/lib/i18n";
import { useDialog } from "@/lib/hooks/useDialog";
import { cn } from "@/lib/utils";

/** Floating glass navigation adapted from the reference's pill nav. */
export function Nav() {
  const pathname = usePathname();
  const { lang, navItems, profile, ui } = useContent();
  const home = localePath(lang, "/");
  const onHome = pathname === home;
  const { activeSection, openPanel } = useAssistant();
  const [visible, setVisible] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileRef = useRef<HTMLDivElement>(null);
  useDialog(mobileRef, mobileOpen, () => setMobileOpen(false));

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), onHome ? 700 : 0);
    return () => clearTimeout(t);
  }, [onHome]);

  const href = (id: string) => (onHome ? `#${id}` : localePath(lang, `/#${id}`));
  // the same page in the other language; on the home page, the same section too
  const other = lang === "en" ? "ar" : "en";
  const section = onHome && navItems.some((n) => n.id === activeSection) ? `#${activeSection}` : "";
  const otherHref = localePath(other, `${englishPath(pathname)}${section}`);

  return (
    <>
      <a
        href="#main"
        className="fixed start-3 top-3 z-[70] -translate-y-24 rounded-lg bg-white px-4 py-2 text-sm text-black focus:translate-y-0"
      >
        {ui.skipToContent}
      </a>
      <nav
        aria-label={ui.siteMenu}
        data-primary-nav=""
        className={cn(
          // absolute, not fixed: the buttons stay at the top of the page and scroll away with it
          "absolute inset-x-0 top-0 z-50 flex h-16 items-center justify-between px-4 max-[374px]:px-3 transition-opacity duration-700 sm:h-20 sm:px-8",
          visible ? "opacity-100" : "opacity-0",
        )}
      >
        <div className="flex min-w-0 items-center gap-2">
          {/* phones: the chat takes the name's place; the way home is in the menu */}
          <button
            type="button"
            onClick={() => openPanel()}
            className="glass flex h-10 min-w-0 items-center gap-1.5 rounded-full ps-1 pe-3 max-[339px]:px-2.5 text-[13.5px] max-[339px]:text-[13px] font-medium transition-transform duration-150 active:scale-[0.98] sm:hidden"
          >
            <span className="size-7.5 shrink-0 overflow-hidden rounded-full bg-white/5 max-[339px]:hidden">
              <AvatarArt pose="idle" variant="head" className="size-full" />
            </span>
            <span className="truncate">{ui.ask(profile.avatarName)}</span>
          </button>
          <Link
            href={home}
            data-home-link=""
            className="glass hidden h-10 items-center gap-2.5 rounded-[13px] px-4 text-[15px] font-medium tracking-tight transition-[background-color,transform] duration-150 hover:bg-white/15 active:scale-[0.98] sm:flex sm:h-12 sm:rounded-[14px] sm:px-5 light:rounded-full light:sm:rounded-full"
            aria-label={`${profile.name} — ${ui.home}`}
          >
            <Monogram />
            {profile.name}
          </Link>

          {/* desktop expanding menu pill */}
          <div className={cn("glass hidden h-12 items-center overflow-hidden rounded-[14px] light:rounded-full lg:flex")}>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-controls="primary-links"
              aria-label={menuOpen ? ui.collapseMenu : ui.expandMenu}
              className={cn(
                "grid shrink-0 place-items-center transition-[width,height,margin,border-radius,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                menuOpen ? "ms-1.5 size-9 rounded-[11px] bg-white/10 hover:bg-white/20" : "size-12 rounded-[14px]",
              )}
            >
              <Burger open={menuOpen} />
            </button>
            <div
              id="primary-links"
              className="grid transition-[grid-template-columns] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ gridTemplateColumns: menuOpen ? "1fr" : "0fr" }}
            >
              <ul className={cn("flex min-w-0 items-center gap-6 overflow-hidden ps-4 pe-5 transition-opacity duration-300", menuOpen ? "opacity-100 delay-100" : "pointer-events-none opacity-0")} inert={!menuOpen}>
                {navItems.map((item) => (
                  <li key={item.id}>
                    <NavLink href={href(item.id)} label={item.label} active={onHome && activeSection === item.id} />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="ms-1.5 flex shrink-0 items-center gap-1.5 sm:ms-0 sm:gap-2">
          <ThemeToggle className="glass size-10 rounded-[13px] light:rounded-full transition hover:bg-white/15 sm:size-12 sm:rounded-full" />
          {/* a plain link: each language has its own <html lang dir>, so the page reloads */}
          <a
            href={otherHref}
            hrefLang={other}
            lang={other}
            className="glass grid h-10 place-items-center rounded-[13px] light:rounded-full px-3.5 max-[374px]:px-2.5 text-[14px] transition hover:bg-white/15 sm:h-12 sm:rounded-full sm:px-5 sm:text-[15px]"
          >
            {ui.otherLanguage}
          </a>
          <button
            type="button"
            onClick={() => openPanel()}
            className="glass hidden h-12 items-center gap-2 rounded-full ps-1.5 pe-5 text-[15px] transition hover:bg-white/15 sm:flex"
          >
            <span className="size-9 overflow-hidden rounded-full bg-white/5">
              <AvatarArt pose="idle" variant="head" className="size-full" />
            </span>
            {ui.ask(profile.avatarName)}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="glass grid size-10 place-items-center rounded-[13px] light:rounded-full lg:hidden"
            aria-label={ui.openMenu}
            aria-expanded={mobileOpen}
          >
            <Burger open={false} />
          </button>
        </div>
      </nav>

      {/* mobile / tablet full-screen menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            ref={mobileRef}
            role="dialog"
            aria-modal="true"
            aria-label={ui.siteMenu}
            className="fixed inset-0 z-[60] flex flex-col bg-ink/95 px-6 pt-5 pb-10 backdrop-blur-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="flex items-center justify-between">
              <Link href={home} onClick={() => setMobileOpen(false)} className="flex h-10 items-center gap-2.5 text-[15px] font-medium" aria-label={`${profile.name} — ${ui.home}`}>
                <Monogram /> {profile.name}
              </Link>
              <button type="button" onClick={() => setMobileOpen(false)} className="glass grid size-10 place-items-center rounded-[13px] light:rounded-full" aria-label={ui.closeMenu}>
                <Burger open />
              </button>
            </div>
            <ul className="mt-14 flex flex-col gap-1">
              {navItems.map((item, i) => (
                <motion.li key={item.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i + 0.1 }}>
                  <a
                    href={href(item.id)}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-baseline gap-4 py-2 text-[clamp(2rem,9vw,3.2rem)] font-light tracking-tight text-white/85 hover:text-white"
                  >
                    <span className="font-mono text-xs text-accent light:hidden">0{i + 1}</span>
                    {item.label}
                  </a>
                </motion.li>
              ))}
            </ul>
            <div className="mt-auto flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openPanel();
                }}
                className="glass flex h-12 items-center justify-center gap-2 rounded-full"
              >
                {ui.ask(profile.avatarName)}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function NavLink({ href, label, active }: { href: string; label: string; active: boolean }) {
  const { text, handlers } = useHoverScramble(label);
  return (
    <a
      href={href}
      {...handlers}
      aria-current={active ? "location" : undefined}
      className={cn("relative block font-mono text-[14px] whitespace-nowrap transition-colors", active ? "text-white" : "text-white/70 hover:text-white")}
      style={{ minWidth: `${label.length}ch` }}
    >
      <span className="sr-only">{label}</span>
      <span aria-hidden>{text}</span>
      {active && <span aria-hidden className="absolute start-0 -bottom-1.5 h-px w-full bg-accent shadow-[0_0_8px_#ff8a3d] light:shadow-none" />}
    </a>
  );
}

function Burger({ open }: { open: boolean }) {
  const bar = "absolute left-0 h-[1.5px] w-full bg-white transition-[top,transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]";
  return (
    <span aria-hidden className="relative block h-3 w-[18px]">
      <i className={cn(bar, open ? "top-[5.25px] rotate-45" : "top-0")} />
      <i className={cn(bar, "top-[5.25px]", open && "scale-x-0 opacity-0")} />
      <i className={cn(bar, open ? "top-[5.25px] -rotate-45" : "top-[10.5px]")} />
    </span>
  );
}
