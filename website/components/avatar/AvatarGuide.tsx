"use client";

import { AnimatePresence, motion, useAnimate } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAssistant } from "@/components/assistant/AssistantProvider";
import { Chat, ChevronLeft, Close, EyeOff, Minus } from "@/components/ui/Icons";
import { useContent } from "@/components/layout/LangProvider";
import { useMediaQuery, useReducedMotion, useViewport } from "@/lib/hooks/useMedia";
import type { AvatarPose } from "@/lib/types/content";
import { cn } from "@/lib/utils";
import { MixedText } from "@/components/ui/MixedText";
import { AvatarArt } from "./AvatarArt";
import type { AvatarMood } from "./MiniYoussef";

const AV_W = 120;
const AV_H = 176;
const RAIL = 184;
/** Never wider than the rail, so he can't cover content however big he gets. */
const MAX_SCALE = (RAIL - 4) / AV_W;
const TALK_GROW = 1.12; // grows a little while he's saying something…
const HOVER_GROW = 1.08; // …and when the cursor is on him
const PULSE_GROW = 1.14; // a playful grow-and-shrink while idle
const SEEN_KEY = "mini-youssef:seen";
const ENTRANCE_DELAY = 1700;

const GREET_RADIUS = 230; // px from his centre that counts as "coming to say hi"
const GREET_COOLDOWN = 30_000;
const HOVER_LINE_COOLDOWN = 12_000;
const TICKLE_DISTANCE = 650; // px of wiggling over him before he giggles

interface Bubble {
  key: number;
  message: string;
}

interface Heart {
  id: number;
  dx: number;
  rot: number;
  left: number;
  size: number;
}

const pick = (lines: string[]) => lines[Math.floor(Math.random() * lines.length)] ?? "";
const pickOne = <T,>(items: readonly T[]) => items[Math.floor(Math.random() * items.length)] as T;

type IdleAct = "hop" | "wave" | "spin" | "step" | "pulse" | "stroll";
const DESKTOP_ACTS: readonly IdleAct[] = ["hop", "wave", "spin", "pulse", "stroll", "stroll", "stroll", "stroll"];

// ── Finding open space ─────────────────────────────────────────────────────
// He can stand anywhere on screen, but only where nothing readable or
// clickable is underneath: any visible text (measured tightly around the words),
// links, buttons, inputs, images and cards. Decorative layers (aria-hidden) and
// full-width wrappers don't count.
const BLOCK_SELECTOR = [
  "a", "button", "img", "video", "canvas", "input", "textarea", "select", "figure",
  "[role='img']", "[class*='border']", "[class*='rounded']",
]
  .flatMap((sel) => [`main ${sel}`, `footer ${sel}`])
  .join(",");

type Box = { l: number; t: number; r: number; b: number };
/** Where he stands: the centre point between his feet, in viewport px. */
type Spot = { cx: number; feet: number };

const BUBBLE_ROOM = 58; // headroom kept clear for his speech bubble
const BUBBLE_W = 170;
const TOP_SAFE = 96; // below the fixed header
const BOTTOM_SAFE = 44; // room for his controls under his feet

function contentBoxes(vw: number, vh: number): Box[] {
  const out: Box[] = [];
  const keep = (r: DOMRect) => {
    if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) return;
    if (r.width > vw * 0.85) return; // section wrappers, dividers
    out.push({ l: r.left, t: r.top, r: r.right, b: r.bottom });
  };
  document.querySelectorAll<HTMLElement>(BLOCK_SELECTOR).forEach((el) => {
    if (!el.closest('[aria-hidden="true"]')) keep(el.getBoundingClientRect());
  });
  // decorative areas he must not stand on either (e.g. the face in the hero photo),
  // and typed-in titles, whose visible text is aria-hidden
  document.querySelectorAll<HTMLElement>("[data-avatar-avoid], [data-scramble]").forEach((el) => keep(el.getBoundingClientRect()));
  // every visible run of text, wherever it lives
  const range = document.createRange();
  for (const root of [document.querySelector("main"), document.querySelector("footer")]) {
    if (!root) continue;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) =>
        n.textContent?.trim() && !n.parentElement?.closest('[aria-hidden="true"], script, style')
          ? NodeFilter.FILTER_ACCEPT
          : NodeFilter.FILTER_REJECT,
    });
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      range.selectNodeContents(n);
      keep(range.getBoundingClientRect());
    }
  }
  return out;
}

/**
 * The space he takes standing at `spot`. When he's about to talk (`talk`), it
 * also keeps room above his head for the speech bubble.
 */
function footprint(spot: Spot, w: number, h: number, talk: boolean): Box {
  const half = (talk ? Math.max(w, BUBBLE_W) : w) / 2;
  return { l: spot.cx - half, r: spot.cx + half, t: spot.feet - h - (talk ? BUBBLE_ROOM : 14), b: spot.feet + 6 };
}

const overlaps = (a: Box, boxes: Box[], pad = 12) =>
  boxes.some((c) => a.l < c.r + pad && a.r > c.l - pad && a.t < c.b + pad && a.b > c.t - pad);

/** Left, middle or right third of the screen. */
const zoneOf = (cx: number, vw: number) => Math.min(2, Math.max(0, Math.floor(cx / (vw / 3))));

function findSpot(
  vw: number,
  vh: number,
  w: number,
  h: number,
  from: Spot | null,
  mode: "far" | "near",
  talk: boolean,
): Spot | null {
  const boxes = contentBoxes(vw, vh);
  const half = (talk ? Math.max(w, BUBBLE_W) : w) / 2;
  const pad = talk ? 12 : 8;
  const free: Spot[] = [];
  for (let feet = TOP_SAFE + h + (talk ? BUBBLE_ROOM : 14); feet <= vh - BOTTOM_SAFE; feet += 30) {
    for (let cx = 20 + half; cx <= vw - 20 - half; cx += 30) {
      const spot = { cx, feet };
      if (!overlaps(footprint(spot, w, h, talk), boxes, pad)) free.push(spot);
    }
  }
  if (!free.length) return null;
  if (!from) return pickOne(free);
  const dist = (p: Spot) => Math.hypot(p.cx - from.cx, p.feet - from.feet);
  if (mode === "near") return free.reduce((a, b) => (dist(a) <= dist(b) ? a : b));
  // "far": head for a different third of the screen whenever one has room,
  // so he really uses the whole width instead of drifting back to the right.
  const here = zoneOf(from.cx, vw);
  const byZone: Spot[][] = [[], [], []];
  free.forEach((p) => byZone[zoneOf(p.cx, vw)]!.push(p));
  const elsewhere = [0, 1, 2].filter((z) => z !== here && byZone[z]!.length);
  const pool = elsewhere.length ? byZone[pickOne(elsewhere)]! : free;
  const moved = pool.filter((p) => dist(p) > 80);
  return pickOne(moved.length ? moved : pool);
}

export function AvatarGuide() {
  const {
    ready,
    avatarEnabled,
    setAvatarEnabled,
    avatarMinimized,
    setAvatarMinimized,
    panelOpen,
    openPanel,
    activeSection,
    cue,
    status,
  } = useAssistant();
  const { assistant, profile, ui } = useContent();
  const isDesktop = useMediaQuery("(min-width: 1024px)", true);
  const reduce = useReducedMotion();
  const { w: vw, h: vh } = useViewport();
  const [entered, setEntered] = useState(false);
  const [pose, setPose] = useState<AvatarPose>("idle");
  const [bubble, setBubble] = useState<Bubble | null>(null);
  const [mood, setMood] = useState<AvatarMood>("neutral");
  const [hearts, setHearts] = useState<Heart[]>([]);
  const [hovered, setHovered] = useState(false);
  const [moving, setMoving] = useState(false);
  const [wanderDx, setWanderDx] = useState(0);
  const [pulse, setPulse] = useState(false);
  const [wiggle, setWiggle] = useState(0);
  const moveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const prevSection = useRef<string | null>(null);
  const [spot, setSpot] = useState<Spot | null>(null);
  const [travel, setTravel] = useState(1); // seconds for the current walk
  const spotRef = useRef<Spot | null>(null);
  const [passing, setPassing] = useState(false); // crossing over content: clicks pass through him
  const passingRef = useRef(false);
  const patrolTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const lastPatrol = useRef(0);
  const sizeRef = useRef({ base: 1, y: 0.55 });
  const [wiggleScope, animateWiggle] = useAnimate<HTMLDivElement>();
  const svgRef = useRef<HTMLSpanElement | SVGSVGElement>(null);
  const bubbleRef = useRef<Bubble | null>(null);
  const hovering = useRef(false);
  const moodTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const lastGreet = useRef(0);
  const lastHoverLine = useRef(0);
  const lastGiggle = useRef(0);
  const tickle = useRef(0);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const seen = useRef<Set<string>>(new Set());

  // Entrance after the hero intro settles.
  useEffect(() => {
    try {
      seen.current = new Set(JSON.parse(sessionStorage.getItem(SEEN_KEY) ?? "[]") as string[]);
    } catch {}
    const t = setTimeout(() => setEntered(true), reduce ? 200 : ENTRANCE_DELAY);
    return () => clearTimeout(t);
  }, [reduce]);

  // On small screens the bubble floats over content, so it stays brief.
  const say = useCallback(
    (message: string, nextPose: AvatarPose, duration = 4800) => {
      clearTimeout(hideTimer.current);
      setPose(nextPose);
      setBubble({ key: Date.now(), message });
      hideTimer.current = setTimeout(
        () => {
          setBubble(null);
          setPose("idle");
        },
        isDesktop ? duration : Math.min(duration, 3200),
      );
    },
    [isDesktop],
  );

  useEffect(() => {
    bubbleRef.current = bubble;
  }, [bubble]);

  useEffect(
    () => () => {
      clearTimeout(hideTimer.current);
      clearTimeout(moodTimer.current);
      clearTimeout(moveTimer.current);
    },
    [],
  );

  // Phone launcher: a one-off wiggle each time he decides to.
  useEffect(() => {
    if (!wiggle || !wiggleScope.current) return;
    animateWiggle(wiggleScope.current, { rotate: [0, -12, 10, -6, 0] }, { duration: 0.7 });
  }, [wiggle, wiggleScope, animateWiggle]);

  /** Step-bob for a moment (walking to a new spot). */
  const walk = useCallback((ms: number) => {
    clearTimeout(moveTimer.current);
    setMoving(true);
    moveTimer.current = setTimeout(() => setMoving(false), ms);
  }, []);

  /** Beam for a moment, then settle back (to "happy" while the cursor is still on him). */
  const brighten = useCallback((next: AvatarMood, ms: number) => {
    clearTimeout(moodTimer.current);
    setMood(next);
    moodTimer.current = setTimeout(() => setMood(hovering.current ? "happy" : "neutral"), ms);
  }, []);

  const sendHearts = useCallback(
    (count: number) => {
      if (reduce) return;
      const now = Date.now();
      const burst = Array.from({ length: count }, (_, i) => ({
        id: now + i,
        dx: Math.round((Math.random() - 0.5) * 70),
        rot: Math.round((Math.random() - 0.5) * 50),
        left: 38 + Math.round(Math.random() * 44),
        size: 12 + Math.round(Math.random() * 6),
      }));
      setHearts((h) => [...h.slice(-8), ...burst]);
      setTimeout(() => setHearts((h) => h.filter((x) => !burst.includes(x))), 1400);
    },
    [reduce],
  );

  // Cursor play (desktop): saying hi, resting on him, wiggling over him.
  const onCharacterEnter = () => {
    hovering.current = true;
    setHovered(true);
    tickle.current = 0;
    clearTimeout(moodTimer.current);
    setMood("happy");
    const now = Date.now();
    if (!bubbleRef.current && now - lastHoverLine.current > HOVER_LINE_COOLDOWN) {
      lastHoverLine.current = now;
      lastGreet.current = now;
      say(pick(assistant.reactions.hover), "wave", 3600);
    }
  };
  const onCharacterMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    tickle.current += Math.abs(e.movementX) + Math.abs(e.movementY);
    const now = Date.now();
    if (tickle.current > TICKLE_DISTANCE && now - lastGiggle.current > 4000) {
      tickle.current = 0;
      lastGiggle.current = now;
      brighten("giggle", 1500);
      sendHearts(3);
      say(pick(assistant.reactions.tickle), "cheer", 2600);
    }
  };
  const onCharacterLeave = () => {
    hovering.current = false;
    setHovered(false);
    tickle.current = 0;
    if (mood !== "giggle") setMood("neutral");
  };
  const onCharacterClick = () => {
    sendHearts(2);
    openPanel();
  };

  const sectionCue = assistant.cues.find((c) => c.section === activeSection);

  sizeRef.current = { base: sectionCue?.scale ?? 1, y: sectionCue?.y ?? 0.55 };

  /** Home spot on the reserved right rail — always free. */
  const railSpot = useCallback((): Spot => {
    const { base, y } = sizeRef.current;
    return { cx: window.innerWidth - RAIL / 2, feet: y * window.innerHeight + (AV_H * base) / 2 };
  }, []);

  /** Walk (or, with reduced motion, jump) to a spot. */
  const moveTo = useCallback(
    (next: Spot) => {
      const from = spotRef.current;
      const dist = from ? Math.hypot(next.cx - from.cx, next.feet - from.feet) : 0;
      if (from && dist < 10) return 0;
      const secs = reduce || !from ? 0 : Math.min(3.8, Math.max(0.7, dist / 230));
      spotRef.current = next;
      setTravel(secs);
      setSpot(next);
      setWanderDx(0);
      if (secs) walk(secs * 1000);
      return secs;
    },
    [reduce, walk],
  );

  const endPatrol = useCallback(() => {
    patrolTimers.current.forEach(clearTimeout);
    patrolTimers.current = [];
    passingRef.current = false;
    setPassing(false);
  }, []);

  /**
   * Walk to open space. "far" explores another part of the screen, "near"
   * just steps out of the way. `talk`: he's about to say something, so he
   * needs room for the speech bubble too.
   */
  const relocate = useCallback(
    (mode: "far" | "near", talk = false) => {
      endPatrol();
      const s = Math.min(MAX_SCALE, sizeRef.current.base * (talk ? TALK_GROW : 1) * HOVER_GROW);
      const next = findSpot(window.innerWidth, window.innerHeight, AV_W * s, AV_H * s, spotRef.current, mode, talk) ?? railSpot();
      return moveTo(next);
    },
    [endPatrol, railSpot, moveTo],
  );

  /**
   * When the other side of the screen has no open space, he still goes for a
   * walk: across the page to the far side (clicks pass through him on the way),
   * a wave, then back to the nearest open spot.
   */
  const patrol = useCallback(() => {
    const from = spotRef.current;
    if (!from) return;
    endPatrol();
    const vw = window.innerWidth;
    const w = AV_W * Math.min(MAX_SCALE, sizeRef.current.base);
    const goLeft = from.cx > vw / 2;
    passingRef.current = true;
    setPassing(true);
    const secs = moveTo({ cx: goLeft ? 40 + w / 2 : vw - 40 - w / 2, feet: from.feet });
    patrolTimers.current.push(
      setTimeout(() => {
        setPose("wave");
        patrolTimers.current.push(
          setTimeout(() => {
            if (!bubbleRef.current) setPose("idle");
            relocate("near");
          }, 1500),
        );
      }, secs * 1000 + 150),
    );
  }, [endPatrol, moveTo, relocate]);

  /** An idle stroll: somewhere else on screen, or across the page and back. */
  const stroll = useCallback(() => {
    const from = spotRef.current;
    const vw = window.innerWidth;
    const s = Math.min(MAX_SCALE, sizeRef.current.base * HOVER_GROW);
    const next = findSpot(vw, window.innerHeight, AV_W * s, AV_H * s, from, "far", false);
    if (from && (!next || zoneOf(next.cx, vw) === zoneOf(from.cx, vw))) {
      // crossing the whole page is a treat, not a habit
      if (Date.now() - lastPatrol.current > 20_000) {
        lastPatrol.current = Date.now();
        patrol();
      } else if (next) moveTo(next);
    } else if (next) {
      endPatrol();
      moveTo(next);
    }
  }, [patrol, endPatrol, moveTo]);

  useEffect(() => () => patrolTimers.current.forEach(clearTimeout), []);

  // A new section → he walks off to a new open spot somewhere on the page.
  useEffect(() => {
    if (!isDesktop || !entered || !activeSection) return;
    const first = prevSection.current === null;
    if (!first && prevSection.current === activeSection) return;
    prevSection.current = activeSection;
    const t = setTimeout(() => relocate(first ? "near" : "far", true), first ? 0 : 350);
    return () => clearTimeout(t);
  }, [isDesktop, entered, activeSection, relocate]);

  // After scrolling or resizing, if content has slid under him, he steps aside.
  useEffect(() => {
    if (!isDesktop || !entered) return;
    let t: ReturnType<typeof setTimeout>;
    const check = () => {
      clearTimeout(t);
      t = setTimeout(() => {
        const at = spotRef.current;
        if (!at || passingRef.current) return;
        const s = Math.min(MAX_SCALE, sizeRef.current.base);
        const boxes = contentBoxes(window.innerWidth, window.innerHeight);
        if (overlaps(footprint(at, AV_W * s, AV_H * s, false), boxes, 4)) relocate("near");
      }, 320);
    };
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      clearTimeout(t);
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, [isDesktop, entered, relocate]);

  // Little things he does on his own when nothing else is going on:
  // hop, wave, spin around, take a step aside, or grow and shrink back.
  useEffect(() => {
    if (!entered || reduce || panelOpen || avatarMinimized) return;
    let t: ReturnType<typeof setTimeout>;
    const later: ReturnType<typeof setTimeout>[] = [];
    const schedule = () => {
      t = setTimeout(act, 6500 + Math.random() * 4500);
    };
    const act = () => {
      const busy = bubbleRef.current || hovering.current || passingRef.current || status === "loading" || document.hidden;
      if (!busy) {
        if (!isDesktop) {
          // phone launcher: a grow-and-shrink or a little wiggle
          if (Math.random() < 0.5) {
            setPulse(true);
            later.push(setTimeout(() => setPulse(false), 650));
          } else setWiggle((n) => n + 1);
        } else {
          const kind = pickOne(DESKTOP_ACTS);
          if (kind === "hop" || kind === "wave") {
            setPose(kind === "hop" ? "cheer" : "wave");
            later.push(setTimeout(() => !bubbleRef.current && setPose("idle"), 1900));
          } else if (kind === "stroll") {
            stroll();
          } else if (kind === "spin") {
            brighten("giggle", 1000);
          } else if (kind === "step") {
            setWanderDx(Math.random() < 0.5 ? -16 : 12);
            walk(800);
            later.push(
              setTimeout(() => {
                setWanderDx(0);
                walk(800);
              }, 2600),
            );
          } else {
            setPulse(true);
            later.push(setTimeout(() => setPulse(false), 700));
          }
        }
      }
      schedule();
    };
    schedule();
    return () => {
      clearTimeout(t);
      later.forEach(clearTimeout);
    };
  }, [entered, reduce, panelOpen, avatarMinimized, isDesktop, status, brighten, walk, stroll]);

  // Section cues — each says its line once per visit.
  useEffect(() => {
    if (!entered || !sectionCue || panelOpen) return;
    if (seen.current.has(sectionCue.section)) {
      setPose("idle");
      return;
    }
    const t = setTimeout(() => {
      seen.current.add(sectionCue.section);
      try {
        sessionStorage.setItem(SEEN_KEY, JSON.stringify([...seen.current]));
      } catch {}
      say(sectionCue.message, sectionCue.pose);
    }, 450);
    return () => clearTimeout(t);
  }, [entered, sectionCue, panelOpen, say]);

  // External cues (project / certificate hovers).
  useEffect(() => {
    if (!cue || !entered) return;
    say(cue.message, cue.pose, cue.duration);
  }, [cue, entered, say]);

  // Talk while the assistant is "typing".
  useEffect(() => {
    if (status === "loading") setPose("talk");
    else if (status === "idle" && !bubble) setPose("idle");
  }, [status, bubble]);

  // Eyes & head follow the pointer (desktop only, rAF-throttled, no idle loop).
  useEffect(() => {
    if (!isDesktop || reduce) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const svg = svgRef.current;
        if (!svg) return;
        const r = svg.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height * 0.35;
        const lx = Math.max(-1, Math.min(1, (e.clientX - cx) / 500));
        const ly = Math.max(-1, Math.min(1, (e.clientY - cy) / 400));
        svg.style.setProperty("--lx", lx.toFixed(3));
        svg.style.setProperty("--ly", ly.toFixed(3));

        // Waves hello when the cursor comes over to visit.
        const dist = Math.hypot(e.clientX - cx, e.clientY - (r.top + r.height / 2));
        const now = Date.now();
        if (
          dist < GREET_RADIUS &&
          !hovering.current &&
          !bubbleRef.current &&
          now - lastGreet.current > GREET_COOLDOWN
        ) {
          lastGreet.current = now;
          brighten("happy", 2400);
          say(pick(assistant.reactions.greet), "wave", 2600);
        }
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, [isDesktop, reduce, say, brighten]);

  if (!ready || !avatarEnabled || !entered) return null;

  // ── Minimized: small restore tab ────────────────────────────────────────
  if (avatarMinimized) {
    return (
      <button
        type="button"
        onClick={() => setAvatarMinimized(false)}
        className="glass light:bg-sheet! fixed end-0 bottom-6 z-40 flex items-center gap-2 rounded-s-2xl px-2.5 py-2 text-xs text-white/80 transition hover:bg-white/15"
        aria-label={ui.avatar.show(profile.avatarName)}
      >
        <ChevronLeft width={14} height={14} />
        <span className="size-8 overflow-hidden rounded-full bg-white/5">
          <AvatarArt pose="idle" variant="head" className="size-full" />
        </span>
        <span className="hidden font-mono sm:inline">{profile.avatarName}</span>
      </button>
    );
  }

  // ── Mobile / tablet: compact launcher ───────────────────────────────────
  if (!isDesktop) {
    return (
      <AnimatePresence>
        {!panelOpen && (
          <motion.div
            className="fixed end-4 bottom-4 z-40 flex flex-col items-end gap-2"
            style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
            initial={reduce ? false : { opacity: 0, scale: 0.6, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
          >
            <AnimatePresence>
              {bubble && (
                <motion.button
                  type="button"
                  key={bubble.key}
                  onClick={() => openPanel()}
                  className="max-w-[min(250px,calc(100vw-6rem))] rounded-2xl rounded-br-md border border-white/12 bg-coal/95 light:bg-sheet backdrop-blur-md px-3.5 py-2.5 text-start text-[13px] leading-snug text-white/90 shadow-lg"
                  initial={reduce ? false : { opacity: 0, y: 8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6 }}
                >
                  <MixedText text={bubble.message} />
                </motion.button>
              )}
            </AnimatePresence>
            <motion.div
              className="relative"
              style={{ transformOrigin: "50% 100%" }}
              animate={reduce ? undefined : { scale: bubble ? 1.14 : pulse ? 1.12 : 1 }}
              transition={{ type: "spring", stiffness: 320, damping: 14 }}
            >
              <div ref={wiggleScope} className="relative" style={{ transformOrigin: "50% 100%" }}>
              {/* standing, full body, on a soft ember floor glow */}
              <button
                type="button"
                onClick={() => openPanel()}
                className="relative block h-[118px] w-[62px] transition active:scale-95"
                aria-label={ui.avatar.chatWith(profile.avatarName)}
              >
                <span
                  aria-hidden
                  className="pointer-events-none absolute -bottom-1.5 left-1/2 h-3 w-[86px] -translate-x-1/2 rounded-[50%] light:bg-[radial-gradient(closest-side,rgba(20,17,15,0.22),transparent)] bg-[radial-gradient(closest-side,rgba(255,138,61,0.45),rgba(255,138,61,0.12)_60%,transparent)]"
                />
                <AvatarArt
                  ref={svgRef}
                  pose={pose}
                  mood={bubble ? "smile" : "neutral"}
                  className="size-full drop-shadow-[0_8px_16px_rgba(0,0,0,0.65)] light:drop-shadow-[0_6px_10px_rgba(20,17,15,0.25)]"
                />
              </button>
              <button
                type="button"
                onClick={() => setAvatarMinimized(true)}
                className="absolute -start-3 -top-2 grid size-6 place-items-center rounded-full border border-white/15 bg-ink/90 text-white/70 hover:text-white"
                aria-label={ui.avatar.dismiss(profile.avatarName)}
              >
                <Close width={12} height={12} />
              </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  // ── Desktop: walks anywhere on the page, stopping only in open space ────
  // Size: each section sets how big he stands; he grows a little more while he
  // talks, when the cursor is on him, or in an idle pulse, then springs back.
  const base = sectionCue?.scale ?? 1;
  const grow = (bubble ? TALK_GROW : 1) * (hovered ? HOVER_GROW : 1) * (pulse ? PULSE_GROW : 1);
  const s = Math.min(MAX_SCALE, base * (reduce ? 1 : grow));
  const w = AV_W * s;
  const h = AV_H * s;
  // Where he stands (feet). Growing goes upward, so his feet stay planted.
  const home = spot ?? { cx: vw - RAIL / 2, feet: (sectionCue?.y ?? 0.55) * vh + (AV_H * base) / 2 };
  const half = Math.max(w, BUBBLE_W) / 2;
  const cx = Math.max(20 + half, Math.min(vw - 20 - half, home.cx + wanderDx));
  const feet = Math.max(TOP_SAFE + h + 8, Math.min(vh - BOTTOM_SAFE, home.feet));
  const walkEase = [0.45, 0, 0.4, 1] as const;

  return (
    <AnimatePresence>
      {!panelOpen && (
        <motion.div
          className="group fixed top-0 left-0 z-40 size-0"
          initial={{ x: cx, y: feet, opacity: 0 }}
          animate={{ x: cx, y: feet, opacity: 1 }}
          exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.2 } }}
          transition={
            reduce
              ? { duration: 0 }
              : {
                  x: { duration: travel || 0.6, ease: walkEase },
                  y: { duration: travel || 0.6, ease: walkEase },
                  opacity: { duration: 0.4 },
                }
          }
        >
          <motion.div
            className={cn("absolute bottom-0 left-0", (moving || passing) && "pointer-events-none")}
            initial={{ width: w, height: h, x: -w / 2 }}
            animate={{ width: w, height: h, x: -w / 2 }}
            // bouncy, so growing and shrinking reads as a little "pop"
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 170, damping: 13 }}
          >
            {/* speech bubble */}
            <AnimatePresence>
              {bubble && (
                <motion.button
                  type="button"
                  key={bubble.key}
                  onClick={() => openPanel()}
                  className={cn(
                    "glass light:bg-sheet! absolute bottom-[calc(100%+10px)] w-[164px] rounded-2xl px-3.5 py-2.5 text-start text-[13px] leading-snug text-white/90 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.8)] light:shadow-[0_10px_30px_-12px_rgba(20,17,15,0.3)]",
                    "left-1/2 -translate-x-1/2",
                  )}
                  initial={reduce ? false : { opacity: 0, y: 8, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, transition: { duration: 0.2 } }}
                  transition={{ type: "spring", stiffness: 300, damping: 24 }}
                >
                  <MixedText text={bubble.message} />
                  <span className="mt-1.5 block font-mono text-[10px] tracking-wider text-accent/80 uppercase light:font-sans light:text-[12px] light:tracking-normal light:text-accent light:normal-case">{ui.avatar.clickToChat}</span>
                </motion.button>
              )}
            </AnimatePresence>

            {/* the character */}
            <button
              type="button"
              onClick={onCharacterClick}
              onPointerEnter={onCharacterEnter}
              onPointerMove={onCharacterMove}
              onPointerLeave={onCharacterLeave}
              onFocus={() => setMood("happy")}
              onBlur={() => setMood("neutral")}
              className="relative block size-full cursor-pointer rounded-2xl"
              aria-label={ui.avatar.open(profile.avatarName)}
            >
              <span aria-hidden className="my-beam pointer-events-none absolute inset-x-[42%] bottom-2 top-0 rounded-full bg-gradient-to-t from-accent/70 to-transparent blur-[2px]" />
              <AvatarArt
                ref={svgRef}
                pose={pose}
                mood={mood === "neutral" && bubble ? "smile" : mood}
                moving={moving}
                className="my-materialize h-full w-full drop-shadow-[0_12px_24px_rgba(0,0,0,0.6)] light:drop-shadow-[0_8px_14px_rgba(20,17,15,0.25)]"
              />
              {hearts.map((h) => (
                <svg
                  key={h.id}
                  aria-hidden
                  viewBox="0 0 24 24"
                  className="my-heart"
                  width={h.size}
                  height={h.size}
                  style={{ left: h.left, top: 18, "--dx": `${h.dx}px`, "--rot": `${h.rot}deg` } as React.CSSProperties}
                >
                  <path fill="currentColor" d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.8 4.5c2.2 0 3.7 1.2 5.2 3 1.5-1.8 3-3 5.2-3 3.8 0 5.9 3.9 4.4 7.3C19.5 16.4 12 21 12 21Z" />
                </svg>
              ))}
            </button>

            {/* controls (hover / keyboard focus) */}
            <div className="pointer-events-none absolute top-full left-1/2 mt-1 flex -translate-x-1/2 gap-1 opacity-0 transition group-focus-within:pointer-events-auto group-focus-within:opacity-100 group-hover:pointer-events-auto group-hover:opacity-100">
              <ControlButton label={ui.avatar.chat} onClick={() => openPanel()}>
                <Chat width={14} height={14} />
              </ControlButton>
              <ControlButton label={ui.avatar.minimize} onClick={() => setAvatarMinimized(true)}>
                <Minus width={14} height={14} />
              </ControlButton>
              <ControlButton label={ui.avatar.turnOff(profile.avatarName)} onClick={() => setAvatarEnabled(false)}>
                <EyeOff width={14} height={14} />
              </ControlButton>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ControlButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className="glass grid size-8 place-items-center rounded-lg text-white/75 transition hover:bg-white/15 hover:text-white"
    >
      {children}
    </button>
  );
}
