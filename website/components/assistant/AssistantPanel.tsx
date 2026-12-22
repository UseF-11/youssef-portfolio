"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { AvatarArt } from "@/components/avatar/AvatarArt";
import { MixedText } from "@/components/ui/MixedText";
import { Close, Eye, EyeOff, Refresh, Send, Sparkle, Trash } from "@/components/ui/Icons";
import { useContent } from "@/components/layout/LangProvider";
import { localePath, textDir } from "@/lib/i18n";
import { useDialog } from "@/lib/hooks/useDialog";
import { AGENT_LIMITS } from "@/lib/agent";
import { useMediaQuery, useReducedMotion } from "@/lib/hooks/useMedia";
import { cn } from "@/lib/utils";
import { useAssistant } from "./AssistantProvider";

export function AssistantPanel() {
  const a = useAssistant();
  const { assistant, profile, ui } = useContent();
  const t = ui.chat;
  const { panelOpen, closePanel, items, status, error, suggestions, mode, send, retry, clear } = a;
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState("");
  // The on-screen keyboard is open (phones): everything but the conversation and the input shrinks or goes.
  const [keyboard, setKeyboard] = useState(false);
  const hasItems = useRef(false);
  hasItems.current = items.length > 0;
  const isMobile = useMediaQuery("(max-width: 639px)");
  const reduce = useReducedMotion();

  // On phones the panel takes the focus, not the input: visitors see the chat before the keyboard.
  useDialog(panelRef, panelOpen, closePanel, { lockScroll: isMobile, initialFocus: isMobile ? panelRef : inputRef });

  // On phones, keep the whole chat above the on-screen keyboard. iOS doesn't shrink the page for it,
  // it slides the page up instead, which pushed the header off the screen.
  useEffect(() => {
    const vv = window.visualViewport;
    const panel = panelRef.current;
    if (!panelOpen || !isMobile || !vv || !panel) return;
    let full = vv.height; // the tallest the screen has been: without the keyboard
    const fit = () => {
      if (vv.scale > 1.01) return; // the visitor is pinch-zooming
      full = Math.max(full, vv.height);
      setKeyboard(full - vv.height > 150 && document.activeElement === inputRef.current);
      panel.style.top = `${vv.offsetTop}px`;
      panel.style.bottom = "auto";
      panel.style.height = `${vv.height}px`;
      const log = logRef.current;
      if (log) log.scrollTop = hasItems.current ? log.scrollHeight : 0;
    };
    fit();
    vv.addEventListener("resize", fit);
    vv.addEventListener("scroll", fit);
    return () => {
      vv.removeEventListener("resize", fit);
      vv.removeEventListener("scroll", fit);
      panel.style.top = panel.style.bottom = panel.style.height = "";
      setKeyboard(false);
    };
  }, [panelOpen, isMobile]);

  // iOS lets the page show in the strip between the chat and the keyboard, under its own bar.
  // On phones the page is hidden while the chat covers it (globals.css), so that strip is plain.
  useEffect(() => {
    if (!panelOpen || !isMobile) return;
    document.documentElement.classList.add("chat-open");
    return () => document.documentElement.classList.remove("chat-open");
  }, [panelOpen, isMobile]);

  // Keep the latest message in view.
  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reduce ? "auto" : "smooth" });
  }, [items, status, reduce]);

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (!draft.trim() || status === "loading") return;
    send(draft);
    setDraft("");
  };
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  };

  const chips = items.length === 0 ? assistant.suggestions : suggestions;
  const isLive = mode === "live";
  // While typing, suggestions only stay for an empty first message.
  const showChips = chips.length > 0 && status !== "loading" && !(keyboard && (items.length > 0 || draft));
  const nearLimit = draft.length > AGENT_LIMITS.maxCharsPerMessage * 0.85;

  return (
    <AnimatePresence>
      {panelOpen && (
        <>
          <motion.div
            className="fixed inset-0 z-50 bg-sheet sm:bg-scrim/30 sm:backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closePanel}
            aria-hidden
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="assistant-title"
            tabIndex={-1}
            className="fixed inset-0 z-50 flex flex-col overflow-hidden border-white/10 bg-sheet outline-none! backdrop-blur-xl sm:inset-auto sm:bg-sheet/95 sm:top-4 sm:right-4 sm:bottom-4 sm:w-[420px] sm:rounded-3xl sm:border"
            initial={reduce ? { opacity: 0 } : isMobile ? { y: "100%" } : { x: 40, opacity: 0, scale: 0.98 }}
            animate={reduce ? { opacity: 1 } : isMobile ? { y: 0 } : { x: 0, opacity: 1, scale: 1 }}
            exit={reduce ? { opacity: 0 } : isMobile ? { y: "100%" } : { x: 40, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 32 }}
          >
            {/* header */}
            <header
              className={cn("flex shrink-0 items-center gap-3 border-b border-white/[0.07] px-4", keyboard ? "py-1.5" : "py-3")}
              style={{ paddingTop: `max(${keyboard ? "0.375rem" : "0.75rem"}, env(safe-area-inset-top))` }}
            >
              <div className={cn("relative shrink-0 overflow-hidden border border-cyan/25 bg-gradient-to-b from-cyan/10 to-transparent", keyboard ? "size-9 rounded-xl" : "size-12 rounded-2xl")}>
                <AvatarArt pose={status === "loading" ? "talk" : "idle"} variant="head" className="size-full" />
                <span aria-hidden className={cn("absolute end-1 bottom-1 size-2 rounded-full ring-2 ring-sheet", mode === "offline" ? "bg-white/40" : "bg-emerald-400")} />
              </div>
              <div className="min-w-0 flex-1">
                <h2 id="assistant-title" className="text-[15px] font-medium">
                  {profile.avatarName}
                </h2>
                <p className="flex items-center gap-1.5 font-mono text-[11px] text-white/50">
                  <span
                    aria-hidden
                    className={cn("size-1.5 rounded-full", isLive ? "anim-pulse-dot bg-cyan" : "bg-white/30")}
                  />
                  {mode === null ? t.connecting : isLive ? t.online : t.offline}
                </p>
              </div>
              <button
                type="button"
                onClick={clear}
                disabled={!items.length}
                className="grid size-9 place-items-center rounded-xl text-white/60 transition hover:bg-white/10 hover:text-white disabled:opacity-30"
                aria-label={t.clear}
                title={t.clear}
              >
                <Trash width={16} height={16} />
              </button>
              <button
                type="button"
                onClick={closePanel}
                className="grid size-9 place-items-center rounded-xl text-white/60 transition hover:bg-white/10 hover:text-white"
                aria-label={t.close}
              >
                <Close width={18} height={18} />
              </button>
            </header>

            {/* messages */}
            <div ref={logRef} role="log" aria-live="polite" aria-relevant="additions" className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4 sm:py-5">
              <Message role="assistant" content={assistant.welcome} />
              {mode === "offline" && items.length === 0 && (
                <p className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-[12px] leading-relaxed text-white/60">
                  <strong className="font-medium text-white/80">{t.offlineTitle(profile.avatarName)}</strong>{" "}
                  {t.offlineText}
                </p>
              )}
              {items.map((m) => (
                <Message key={m.id} role={m.role} content={m.content} sources={m.sources} onNavigate={closePanel} />
              ))}

              {status === "loading" && (
                <div className="flex items-center gap-2" aria-label={t.typing(profile.avatarName)} role="status">
                  <div className="flex gap-1 rounded-2xl rounded-es-md bg-white/[0.06] px-4 py-3.5">
                    {[0, 1, 2].map((i) => (
                      <span key={i} className="size-1.5 rounded-full bg-white/70" style={{ animation: `typing 1.1s ${i * 0.15}s infinite ease-in-out` }} />
                    ))}
                  </div>
                </div>
              )}

              {status === "error" && (
                <div role="alert" className="rounded-2xl border border-rose-400/30 bg-rose-500/[0.08] px-4 py-3 text-[13px] text-rose-100/90 light:text-rose-900">
                  <p>{t.errors[error ?? "upstream_error"]}</p>
                  <button
                    type="button"
                    onClick={retry}
                    className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1 text-xs text-white transition hover:bg-white/20"
                  >
                    <Refresh width={13} height={13} /> {t.tryAgain}
                  </button>
                </div>
              )}
            </div>

            {/* suggestions */}
            {showChips && (
              <div className={cn("flex shrink-0 gap-2 overflow-x-auto px-4 [scrollbar-width:none]", keyboard ? "pb-2" : "pb-3")} aria-label={t.suggested}>
                {chips.map((q) => (
                  <button
                    key={q}
                    type="button"
                    dir={textDir(q)}
                    onClick={() => send(q)}
                    className="shrink-0 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[12.5px] whitespace-nowrap text-white/75 transition hover:border-cyan/40 hover:bg-cyan/10 hover:text-white"
                  >
                    <MixedText text={q} />
                  </button>
                ))}
              </div>
            )}

            {/* composer */}
            <form
              onSubmit={submit}
              className={cn("shrink-0 border-t border-white/[0.07]", keyboard ? "p-2" : "p-3")}
              style={keyboard ? undefined : { paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
            >
              <div className="flex items-end gap-2 rounded-2xl border border-white/10 bg-white/[0.04] p-1.5 ps-3.5 transition focus-within:border-cyan/70">
                <label htmlFor="assistant-input" className="sr-only">
                  {t.inputLabel(profile.avatarName)}
                </label>
                <textarea
                  ref={inputRef}
                  id="assistant-input"
                  dir={draft ? textDir(draft) : undefined}
                  rows={1}
                  enterKeyHint="send"
                  value={draft}
                  maxLength={AGENT_LIMITS.maxCharsPerMessage}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={onKeyDown}
                  placeholder={t.placeholder}
                  className="max-h-32 min-h-[40px] min-w-0 flex-1 resize-none bg-transparent py-2 text-[16px] leading-6 text-white outline-none! placeholder:text-white/35 [field-sizing:content] sm:text-[14px]"
                />
                <button
                  type="submit"
                  disabled={!draft.trim() || status === "loading"}
                  className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-black transition hover:bg-cyan disabled:bg-white/15 disabled:text-white/40"
                  aria-label={t.send}
                >
                  <Send width={17} height={17} />
                </button>
              </div>
              {!keyboard && (
                <>
                  <div className="mt-2 flex items-center justify-between px-1 font-mono text-[10.5px] text-white/35">
                    <AvatarToggle />
                    <span className={cn(nearLimit ? "text-amber-300/80 light:text-amber-800" : "hidden sm:inline")}>
                      {nearLimit ? `${draft.length}/${AGENT_LIMITS.maxCharsPerMessage}` : t.enter}
                    </span>
                  </div>
                  <p className="mt-1.5 px-1 text-[10.5px] leading-snug text-white/35">{t.saved}</p>
                </>
              )}
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function AvatarToggle() {
  const { avatarEnabled, setAvatarEnabled } = useAssistant();
  const { ui } = useContent();
  return (
    <button
      type="button"
      onClick={() => setAvatarEnabled(!avatarEnabled)}
      className="inline-flex items-center gap-1 rounded transition hover:text-white/70"
    >
      {avatarEnabled ? <EyeOff width={12} height={12} /> : <Eye width={12} height={12} />}
      {avatarEnabled ? ui.chat.hideAvatar : ui.chat.showAvatar}
    </button>
  );
}

function Message({
  role,
  content,
  sources,
  onNavigate,
}: {
  role: "user" | "assistant";
  content: string;
  sources?: { label: string; href: string }[];
  onNavigate?: () => void;
}) {
  const { lang, profile } = useContent();
  const mine = role === "user";
  return (
    <div className={cn("flex flex-col gap-2", mine ? "items-end" : "items-start")}>
      <div
        dir={textDir(content)}
        className={cn(
          "max-w-[88%] rounded-2xl px-4 py-2.5 text-[14px] leading-relaxed whitespace-pre-line [overflow-wrap:anywhere]",
          mine ? "rounded-ee-md bg-white text-black" : "rounded-es-md bg-white/[0.06] text-white/90",
        )}
      >
        {!mine && <span className="sr-only">{profile.avatarName}: </span>}
        <MixedText text={content} links={!mine} />
      </div>
      {sources && sources.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {sources.map((s) => (
            <Link
              key={s.href + s.label}
              href={localePath(lang, s.href)}
              onClick={onNavigate}
              className="inline-flex items-center gap-1 rounded-full border border-cyan/25 bg-cyan/[0.06] px-2.5 py-1 text-[11.5px] text-cyan transition hover:bg-cyan/15"
            >
              <Sparkle width={11} height={11} />
              {s.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
