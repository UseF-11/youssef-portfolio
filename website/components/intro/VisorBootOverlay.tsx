"use client";

import { motion, useAnimate } from "motion/react";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { INTRO_KEY, makeTimeline, TIMINGS } from "./timings";

/**
 * The overlay of the visor boot intro (see VisorBootIntro.tsx), ~3s.
 *
 *  1 ignition  grain and a dot grid breathe out; the Y node draws itself (a hot tip
 *              runs along each branch), snaps, and sends out a radar ring that
 *              lights faint stars as it passes
 *  2 visor     four faint links carry one wave of data packets; a laser sweeps the
 *              screen, snaps back and becomes the outline of HIS visor (traced from
 *              the portrait), drawn large; a scanline crosses the glass
 *  3 lock-on   arc rings and reticle ticks lock onto the Y node (small zoom and
 *              shake), "AGENT ONLINE //" decodes; then the whole visor flies down
 *              onto the spot where the real visor sits in the hero
 *  4 portal    flash; the screen parts along the visor line; the drawn outline is
 *              left on the real visor and dissolves into it; the Y node glides to
 *              the logo in the top bar
 *  5 land-in   the hero settles (CSS, driven by classes on <html>)
 * In the white look the ground is white and the drawing is ink: the hero's orange disc grows
 * behind the visor instead of the glow, flies down with it, and parts with the two halves.
 * Click, scroll, Space/Esc/any key or SKIP goes straight to the settled hero.
 * All timing comes from TIMINGS (./timings.ts).
 */

const EASE_SPLIT = [0.76, 0, 0.24, 1] as const;
const EASE_OUT = [0.16, 1, 0.3, 1] as const;
const EASE_FLY = [0.65, 0, 0.35, 1] as const;
const HOT = "#ffd2ad";
const ACCENT = "#ff8a3d";
const INK = "#14110f";
const STATUS = "Agent online //";
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>#*+";

// the Y node, as three branches drawn out from its centre vertex (24×24 box, as in <Monogram />)
const BRANCHES = ["M12 12.5 L5.5 5", "M12 12.5 L18.5 5", "M12 12.5 L12 20"];
const ENDS = [
  [5.5, 5],
  [18.5, 5],
  [12, 20],
];

// The real visor in the hero portrait (/avatars/youssef-portrait-visor-hd.webp, 1344 × 1800 px).
const IMG_W = 1344;
const VISOR_C = { x: 667, y: 668 }; // centre of the frame, image px
const SEAM_Y = 680; // the split runs through the middle of the lenses, image px
// outer outline of the frame, image px around VISOR_C, traced on the image
const VISOR =
  "M-307 -96 Q0 -144 307 -96 Q360 -88 355 -28 L348 52 Q345 132 283 147 L103 152 Q81 154 71 132 " +
  "C52 93 36 68 5 68 C-26 68 -42 93 -61 132 Q-71 154 -95 152 L-277 147 Q-327 138 -345 62 " +
  "L-355 -28 Q-359 -88 -307 -96 Z";
// the visor "rig" is drawn in those units (1 unit = 1 image px), in this box
const VB = { x: -380, y: -170, w: 760, h: 340 };
const NODE = { x: 5, y: -30, size: 64 }; // the Y node and its lock rings, between the eyes
// what the visor "runs" while it boots: the agent's loop types out in the left lens,
// its step log in the right one (image-px positions inside the lenses)
const CODE = {
  left: {
    x: -318,
    lines: [
      "state = graph.invoke(query)",
      "docs = retriever.search(k=8)",
      "ctx = rerank(docs, query)",
      "plan = agent.plan(ctx)",
      "for step in plan:",
      "    out = tools.run(step)",
      "    memory.add(out)",
      "return respond(state)",
    ],
  },
  right: {
    x: 94,
    lines: ["> load index", "> embed chunks", "> retrieve top_k=8", "> rerank", "> plan: 3 steps", "> tool: search", "> tool: summarize", "> respond"],
  },
  top: -76,
  lh: 24,
  size: 13,
  char: 7.9, // advance of one mono glyph at that size
};
// four faint links, as fractions of the half-screen
const LINKS = [
  [-0.78, -0.7],
  [0.74, -0.66],
  [0.82, 0.62],
  [-0.7, 0.72],
];

type Geo = ReturnType<typeof makeGeo>;

/**
 * Screen geometry. The visor is drawn large at the centre (D px per unit), then
 * flies to `tgt`: where the real visor will sit once the portrait has settled.
 */
function makeGeo(vw: number, vh: number, portrait: DOMRect | null, zoom: number, discRect: DOMRect | null) {
  const D = Math.min(vw * 0.92, 780) / VB.w;
  let tgt = { x: 0, y: 0, s: 1, seam: vh / 2 };
  if (portrait && portrait.width > 0) {
    // the portrait is held zoomed by `zoom` around its centre while veiled
    const W = portrait.width / zoom;
    const H = portrait.height / zoom;
    const left = portrait.left + (portrait.width - W) / 2;
    const top = portrait.top + (portrait.height - H) / 2;
    const k = W / IMG_W; // screen px per image px
    tgt = { x: left + VISOR_C.x * k - vw / 2, y: top + VISOR_C.y * k - vh / 2, s: k / D, seam: top + SEAM_Y * k };
  }

  const f = (n: number) => n.toFixed(1);
  const links = LINKS.map(([fx, fy], i) => {
    const x = fx * vw * 0.46;
    const y = fy * vh * 0.42;
    const len = Math.hypot(x, y);
    const k = 0.22 * (i % 2 ? 1 : -1);
    return { d: `M0 0 Q${f(x / 2 - (y / len) * len * k)} ${f(y / 2 + (x / len) * len * k)} ${f(x)} ${f(y)}` };
  });

  // faint stars, fixed per screen size, kept off the visor
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const R = Math.hypot(vw, vh) / 2;
  const stars: { x: number; y: number; r: number; d: number }[] = [];
  while (stars.length < 36) {
    const x = (rnd() - 0.5) * vw * 0.96;
    const y = (rnd() - 0.5) * vh * 0.96;
    if (Math.abs(x) < (VB.w / 2) * D && Math.abs(y) < (VB.h / 2) * D) continue;
    stars.push({ x, y, r: 0.8 + rnd() * 0.9, d: Math.hypot(x, y) / R });
  }
  // the hero's disc, only shown in the white look: centre and diameter, screen px
  const disc = discRect && discRect.width > 0 ? { x: discRect.left + discRect.width / 2, y: discRect.top + discRect.height / 2, d: discRect.width } : null;
  return { vw, vh, D, tgt, links, stars, R, disc };
}

/** Text that decodes from random glyphs, left to right. */
function Decode({ text, seconds }: { text: string; seconds: number }) {
  const [out, setOut] = useState("");
  useEffect(() => {
    const frames = Math.max(6, Math.round(seconds / 0.03));
    let frame = 0;
    const id = window.setInterval(() => {
      frame++;
      const done = Math.floor((text.length * frame) / frames);
      let s = "";
      for (let i = 0; i < text.length; i++) {
        const c = text[i];
        s += i < done || c === " " ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      setOut(s);
      if (frame >= frames) window.clearInterval(id);
    }, 30);
    return () => window.clearInterval(id);
  }, [text, seconds]);
  return <>{out}</>;
}

export function VisorBootOverlay() {
  const [on, setOn] = useState(true);
  const [geo, setGeo] = useState<Geo | null>(null);
  const [status, setStatus] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const T = useMemo(() => makeTimeline(TIMINGS), []);

  useEffect(() => {
    const d = document.documentElement;
    if (!d.classList.contains("intro") || d.classList.contains("intro-skip")) {
      setOn(false);
      return;
    }
    try {
      sessionStorage.setItem(INTRO_KEY, "1");
    } catch {}
    // (re)hold the hero: a cleanup that ran before this, as React's dev mode does, released it
    d.classList.add("intro-veil", "intro-hold");
    d.classList.remove("intro-fast");

    const portrait = document.querySelector<HTMLElement>("[data-portrait]");
    const zoom = portrait ? parseFloat(getComputedStyle(portrait).scale) || 1 : 1;
    const disc = portrait?.querySelector(".hero-disc")?.getBoundingClientRect() ?? null;
    setGeo(makeGeo(window.innerWidth, window.innerHeight, portrait?.getBoundingClientRect() ?? null, zoom, disc));
    setStatus(false);
    setLeaving(false);

    const lock = d.style.overflow;
    d.style.overflow = "hidden";
    const timers: number[] = [];
    const at = (s: number, fn: () => void) => timers.push(window.setTimeout(fn, s * 1000));
    let ended = false;
    const unlock = () => (d.style.overflow = lock);
    const release = () => d.classList.remove("intro-veil", "intro-hold");
    const finish = () => {
      if (ended) return;
      ended = true;
      stopListening(); // this component stays mounted: without this, Space stayed blocked on the whole page
      release();
      unlock();
      setOn(false);
    };

    // the Y node glides to the logo in the top bar (it sits inside the scaled rig,
    // so the move is given in the rig's own units)
    const flyLogo = () => {
      const logo = scope.current?.querySelector<HTMLElement>("[data-intro-logo]");
      const rig = scope.current?.querySelector<HTMLElement>("[data-intro-rig]");
      const target = document.querySelector<SVGElement>("[data-primary-nav] [data-home-link] svg");
      if (!logo || !rig) return;
      // phones have no logo in the bar: the Y just fades
      if (!target?.getClientRects().length) return void animate(logo, { opacity: 0 }, { duration: 0.3 });
      const a = logo.getBoundingClientRect();
      const b = target.getBoundingClientRect();
      const s = a.width / logo.offsetWidth || 1; // how much the rig shrinks it now
      animate(
        logo,
        {
          x: (b.left + b.width / 2 - (a.left + a.width / 2)) / s,
          y: (b.top + b.height / 2 - (a.top + a.height / 2)) / s,
          scale: b.width / a.width,
          opacity: [1, 1, 0],
        },
        { duration: T.dur(4, 0.95), ease: EASE_SPLIT, opacity: { duration: T.dur(4, 0.95), times: [0, 0.8, 1] } }, // (starts now: no delay)
      );
    };

    at(T.at(3, 0.02), () => setStatus(true));
    at(T.at(4, 0.04), flyLogo);
    at(T.at(4, 0.08), () => d.classList.remove("intro-veil")); // the portrait starts to focus as the seam opens
    at(T.at(5, 0) - 0.05, release);
    at(T.at(5, 0), unlock);
    at(T.at(4, 0.5) + 0.5, finish); // after the outline has dissolved into the real visor

    const skip = () => {
      if (ended) return;
      timers.forEach(clearTimeout);
      d.classList.add("intro-fast"); // land the hero quickly instead of the full stagger
      release();
      unlock();
      setLeaving(true);
      window.setTimeout(finish, 300);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === " " || e.key === "Escape") e.preventDefault();
      skip();
    };
    const opts = { passive: true } as const;
    window.addEventListener("pointerdown", skip, opts);
    window.addEventListener("wheel", skip, opts);
    window.addEventListener("touchmove", skip, opts);
    window.addEventListener("keydown", onKey);
    function stopListening() {
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("wheel", skip);
      window.removeEventListener("touchmove", skip);
      window.removeEventListener("keydown", onKey);
    }
    return () => {
      timers.forEach(clearTimeout);
      stopListening();
      if (!ended) {
        release();
        unlock();
      }
    };
  }, [T, animate, scope]);

  if (!on) return null;
  const split = T.at(4, 0);
  const fly = T.at(3, 0.55);
  const flyDur = split - fly;
  const panelDelay = T.at(4, 0.08);
  const panelDur = T.dur(4, 0.9);
  const seam = geo?.tgt.seam;

  return (
    <motion.div
      ref={scope}
      aria-hidden
      className="vbi fixed inset-0 z-[200] select-none"
      animate={{ opacity: leaving ? 0 : 1 }}
      transition={{ duration: 0.28 }}
      style={{ pointerEvents: "auto" }}
    >
      {/* the two halves of the screen, parting along the real visor's line */}
      {(["top", "bottom"] as const).map((side) => (
        <motion.div
          key={side}
          className={`absolute inset-x-0 overflow-hidden bg-ink ${side === "top" ? "top-0" : "bottom-0"}`}
          style={{ height: seam == null ? "calc(50% + 1px)" : side === "top" ? seam + 1 : geo!.vh - seam + 1 }}
          animate={geo ? { y: side === "top" ? "-100%" : "100%" } : undefined}
          transition={{ delay: panelDelay, duration: panelDur, ease: EASE_SPLIT }}
        >
          <div
            className={`vbi-dots vbi-dots-${side} absolute inset-0`}
            // the dot grid breathes out from the middle of the screen, where the Y node is
            style={geo ? ({ "--at": `50% ${side === "top" ? geo.vh / 2 : geo.vh / 2 - seam!}px` } as CSSProperties) : undefined}
          />
          <div className="vbi-grain absolute -inset-[50%]" />
          {geo?.disc && <Disc geo={geo} T={T} offset={side === "top" ? 0 : seam!} />}
        </motion.div>
      ))}

      {geo && (
        <>
          {/* backlight: builds, then follows the visor down onto his face */}
          <motion.div
            className="vbi-glow pointer-events-none absolute top-1/2 left-1/2 size-[100vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{
              opacity: [0, 0.35, 0.5, 0.9, 0],
              scale: [0.8, 0.9, 1, 0.75, 0.9],
              x: [0, 0, 0, geo.tgt.x, geo.tgt.x],
              y: [0, 0, 0, geo.tgt.y, geo.tgt.y],
            }}
            transition={{
              duration: T.at(4, 0.4),
              times: [0, T.at(2) / T.at(4, 0.4), fly / T.at(4, 0.4), split / T.at(4, 0.4), 1],
              ease: "easeInOut",
            }}
          />

          <Backdrop geo={geo} T={T} />
          <Laser geo={geo} T={T} />

          {/* status, under the visor */}
          <motion.p
            className="absolute left-1/2 h-4 -translate-x-1/2 font-mono text-[11px] tracking-[0.28em] whitespace-nowrap text-white/75 uppercase"
            style={{ top: geo.vh / 2 + (VB.y + VB.h) * geo.D + 14 }}
            animate={{ opacity: [1, 1, 0] }}
            transition={{ duration: fly + 0.12, times: [0, fly / (fly + 0.12), 1] }}
          >
            {status && <Decode text={STATUS} seconds={T.dur(3, 0.4)} />}
          </motion.p>

          {/* the visor rig: drawn large in the middle, then flown onto his face */}
          <motion.div
            data-intro-rig
            className="absolute top-1/2 left-1/2"
            style={{ width: VB.w * geo.D, height: VB.h * geo.D, marginLeft: (-VB.w * geo.D) / 2, marginTop: (-VB.h * geo.D) / 2 }}
            initial={{ x: 0, y: 0, scale: 1 }}
            animate={{ x: geo.tgt.x, y: geo.tgt.y, scale: geo.tgt.s }}
            transition={{ delay: fly, duration: flyDur, ease: EASE_FLY }}
          >
            <Rig geo={geo} T={T} />
          </motion.div>

          {/* flash & shockwave, on the real visor */}
          <div className="absolute top-1/2 left-1/2" style={{ transform: `translate(${geo.tgt.x}px, ${geo.tgt.y}px)` }}>
            <motion.div
              className="vbi-flash pointer-events-none absolute size-[40vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
              initial={{ opacity: 0, scale: 0.2 }}
              animate={{ opacity: [0, 1, 0], scale: [0.2, 1.3, 1.8] }}
              transition={{ delay: split, duration: 0.34, times: [0, 0.25, 1], ease: "easeOut" }}
            />
            <motion.div
              className="vbi-shock pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
              // drawn at full size and scaled up from nothing, so the ring stays thin
              style={{ width: geo.R * 2.4, height: geo.R * 2.4 }}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: [0, 1, 0], scale: [0, 1] }}
              transition={{ delay: split, duration: T.dur(4, 0.85), ease: [0.2, 0.7, 0.3, 1], opacity: { delay: split, duration: T.dur(4, 0.85), times: [0, 0.1, 1] } }}
            />
          </div>

          {/* glowing hairlines lead the split, ahead of the panels */}
          {[-1, 1].map((dir) => (
            <motion.div
              key={dir}
              className="vbi-hairline pointer-events-none absolute inset-x-0"
              style={{ top: seam }}
              initial={{ opacity: 0, y: 0 }}
              animate={{ opacity: [0, 1, 1, 0], y: [0, 0, dir * geo.vh * 0.6] }}
              transition={{ delay: T.at(4, 0.03), duration: T.dur(4, 0.8), ease: EASE_SPLIT, opacity: { delay: T.at(4, 0.03), duration: T.dur(4, 0.8), times: [0, 0.08, 0.8, 1] } }}
            />
          ))}
        </>
      )}

      <button
        type="button"
        className="absolute right-5 bottom-5 font-mono text-[10px] tracking-[0.24em] text-white/35 transition-colors hover:text-white/80"
      >
        SKIP [ESC]
      </button>
    </motion.div>
  );
}

type TL = ReturnType<typeof makeTimeline>;

/** White look: the hero's disc. Each half of the screen holds a copy, so it parts with them and uncovers the real one. */
function Disc({ geo, T, offset }: { geo: Geo; T: TL; offset: number }) {
  const { x, y, d } = geo.disc!;
  const dx = geo.vw / 2 - x;
  const dy = geo.vh / 2 - y;
  const end = T.at(4, 0);
  const times = [0, T.at(1, 0.7), T.at(2, 0.3), T.at(2, 0.9), T.at(3, 0.55), end].map((t) => t / end);
  return (
    <motion.div
      className="hero-disc"
      style={{ left: x - d / 2, top: y - d / 2 - offset, width: d }}
      initial={{ x: dx, y: dy, scale: 0 }}
      animate={{ x: [dx, dx, dx, dx, dx, 0], y: [dy, dy, dy, dy, dy, 0], scale: [0, 0.3, 0.3, 0.86, 0.86, 1] }}
      transition={{ duration: end, times, ease: [EASE_OUT, "linear", EASE_OUT, "linear", EASE_FLY] }}
    />
  );
}

/** Stars lit by the radar ring, and four faint links with one wave of data packets. */
function Backdrop({ geo, T }: { geo: Geo; T: TL }) {
  const { vw, vh, stars, links } = geo;
  const ringStart = T.at(1, 0.8);
  const ringDur = T.dur(1, 0.2) + T.dur(2, 0.6);
  const out = T.at(3, 0.5); // gone before the visor flies

  return (
    <motion.svg
      className="absolute inset-0 size-full"
      viewBox={`${-vw / 2} ${-vh / 2} ${vw} ${vh}`}
      animate={{ opacity: [1, 1, 0] }}
      transition={{ duration: out + 0.2, times: [0, out / (out + 0.2), 1] }}
    >
      {stars.map((s, i) => {
        const lit = ringStart + s.d * ringDur;
        return (
          <motion.circle
            key={i}
            className="vbi-star"
            cx={s.x}
            cy={s.y}
            r={s.r}
            fill="rgb(var(--fg))"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.15, 0.9, 0.2] }}
            transition={{ duration: lit + 0.45, times: [0, Math.min(0.3, (lit / (lit + 0.45)) * 0.6), lit / (lit + 0.45), 1] }}
          />
        );
      })}
      <motion.circle
        cx={0}
        cy={0}
        fill="none"
        stroke={ACCENT}
        strokeWidth={1.2}
        initial={{ r: 4, opacity: 0 }}
        animate={{ r: geo.R, opacity: [0, 0.65, 0] }}
        transition={{ delay: ringStart, duration: ringDur, ease: [0.25, 0.6, 0.35, 1] }}
      />
      {links.map((l, i) => (
        <g key={i}>
          <motion.path
            d={l.d}
            fill="none"
            stroke="rgb(var(--fg) / 0.1)"
            strokeWidth={1}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ delay: T.at(2, i * 0.04), duration: T.dur(2, 0.35), ease: EASE_OUT }}
          />
          <motion.path
            d={l.d}
            fill="none"
            stroke="var(--vbi-packet)"
            strokeWidth={1.6}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="0.06 2"
            className="vbi-packet"
            initial={{ strokeDashoffset: 0.06, opacity: 0 }}
            animate={{ strokeDashoffset: -0.95, opacity: [0, 0.9, 0.9, 0] }}
            transition={{ delay: T.at(2, 0.22 + i * 0.04), duration: T.dur(2, 0.45), ease: "easeIn", opacity: { delay: T.at(2, 0.22 + i * 0.04), duration: T.dur(2, 0.45), times: [0, 0.1, 0.85, 1] } }}
          />
        </g>
      ))}
    </motion.svg>
  );
}

/** The laser that sweeps the screen, then snaps back to the visor's width. */
function Laser({ geo, T }: { geo: Geo; T: TL }) {
  const sweep = T.dur(2, 0.25);
  const width = ((VISOR_C.x - 306 + (1030 - VISOR_C.x)) * geo.D) / geo.vw; // the frame's width, as a share of the screen
  return (
    <>
      <motion.div
        className="vbi-trail absolute inset-x-0 top-1/2 h-6 -translate-y-1/2 origin-left"
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{ scaleX: 1, opacity: [0, 0.8, 0] }}
        transition={{ delay: T.at(2, 0), duration: sweep, opacity: { delay: T.at(2, 0), duration: T.dur(2, 0.55), times: [0, 0.3, 1] } }}
      />
      <motion.div
        className="vbi-beam absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 origin-left"
        initial={{ scaleX: 0, opacity: 1 }}
        animate={{ scaleX: 1, opacity: [1, 1, 0] }}
        transition={{ delay: T.at(2, 0), duration: sweep, ease: [0.7, 0, 0.3, 1], opacity: { delay: T.at(2, 0), duration: sweep + 0.02, times: [0, 0.95, 1] } }}
      />
      <motion.div
        className="vbi-beam absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2"
        initial={{ scaleX: 1, opacity: 0 }}
        animate={{ scaleX: [1, width], opacity: [0, 1, 1, 0] }}
        transition={{ delay: T.at(2, 0.25), duration: T.dur(2, 0.28), ease: EASE_OUT, opacity: { delay: T.at(2, 0.25), duration: T.dur(2, 0.28), times: [0, 0.05, 0.6, 1] } }}
      />
    </>
  );
}

/**
 * The visor rig, in image-px units: outline (his visor's shape), glass, scanline,
 * corner brackets, code running in the lenses, lock rings and the Y node. Strokes keep their
 * width in screen px however much the rig is scaled.
 */
function Rig({ geo, T }: { geo: Geo; T: TL }) {
  const split = T.at(4, 0);
  const lock = T.at(3, 0.4);
  // white look: the glass is solid, so it waits for the real visor and dissolves into it
  const glassIn = T.at(2, 0.75);
  const glassOut = geo.disc ? T.at(4, 0.85) : split + 0.15;
  const r1 = 42;
  const r2 = 54;
  const { x: nx, y: ny } = NODE;
  const ns = { vectorEffect: "non-scaling-stroke" } as const;
  // everything but the outline steps aside at the flash, so the real visor shows through
  const gone = { opacity: 0 };
  const goneT = { delay: split, duration: 0.15 };

  return (
    <motion.div
      className="absolute inset-0"
      animate={{ scale: [1, 1, 0.96, 1.03, 1], x: [0, 0, -3, 2, -1, 0] }}
      transition={{
        scale: { duration: T.at(3, 0.55), times: [0, T.at(3) / T.at(3, 0.55), lock / T.at(3, 0.55), (lock + 0.08) / T.at(3, 0.55), 1] },
        x: { duration: lock + 0.2, times: [0, lock / (lock + 0.2), (lock + 0.04) / (lock + 0.2), (lock + 0.08) / (lock + 0.2), (lock + 0.13) / (lock + 0.2), 1] },
      }}
    >
      <svg className="absolute inset-0 size-full overflow-visible" viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`}>
        <defs>
          <clipPath id="vbi-lens">
            <path d={VISOR} />
          </clipPath>
          <linearGradient id="vbi-glass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={ACCENT} stopOpacity="0.16" />
            <stop offset="0.55" stopColor="#3a1608" stopOpacity="0.35" />
            <stop offset="1" stopColor={ACCENT} stopOpacity="0.1" />
          </linearGradient>
          <linearGradient id="vbi-scan" x1="0" x2="1">
            <stop offset="0" stopColor={ACCENT} stopOpacity="0" />
            <stop offset="0.85" stopColor={ACCENT} stopOpacity="0.35" />
            <stop offset="1" stopColor={HOT} stopOpacity="0.95" />
          </linearGradient>
        </defs>

        {/* glass */}
        <motion.path
          d={VISOR}
          className="vbi-glass"
          fill="url(#vbi-glass)"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 1, 0] }}
          transition={{ delay: glassIn, duration: glassOut - glassIn, times: [0, 0.15, geo.disc ? 0.88 : 0.95, 1] }}
        />
        <LensCode T={T} />

        {/* outline: drawn as the laser snaps back; left on the real visor after the split, then dissolves */}
        {[
          { stroke: ACCENT, width: 6, base: 0.2 },
          { stroke: "var(--vbi-outline)", width: 1.5, base: 1 },
        ].map((o) => (
          <motion.path
            key={o.width}
            d={VISOR}
            fill="none"
            stroke={o.stroke}
            strokeWidth={o.width}
            style={ns}
            initial={{ pathLength: 0, opacity: o.base }}
            animate={{ pathLength: 1, opacity: [o.base, o.base, 0] }}
            transition={{
              pathLength: { delay: T.at(2, 0.35), duration: T.dur(2, 0.35), ease: "easeInOut" },
              opacity: { duration: T.at(4, 0.5) + 0.45, times: [0, T.at(4, 0.5) / (T.at(4, 0.5) + 0.45), 1] },
            }}
          />
        ))}
        {/* scanline and glass shimmer */}
        <motion.g clipPath="url(#vbi-lens)" animate={gone} transition={goneT}>
          <motion.rect
            y={-150}
            width={70}
            height={310}
            fill="url(#vbi-scan)"
            initial={{ x: -440 }}
            animate={{ x: 380 }}
            transition={{ delay: T.at(2, 0.62), duration: T.dur(2, 0.38), ease: "easeInOut" }}
          />
          <motion.rect
            y={-170}
            width={130}
            height={340}
            fill="#fff"
            opacity={0.07}
            transform="skewX(-24)"
            initial={{ x: -560 }}
            animate={{ x: 520 }}
            transition={{ delay: T.at(2, 0.7), duration: T.dur(2, 0.5), ease: "easeInOut" }}
          />
        </motion.g>

        {/* corner brackets spin in */}
        {[
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ].map(([sx, sy]) => {
          const cx = sx * 372;
          const cy = sy < 0 ? -158 : 166;
          return (
            <motion.path
              key={`${sx}${sy}`}
              d={`M${cx} ${cy - sy * 22} V${cy} H${cx - sx * 22}`}
              fill="none"
              stroke="rgb(var(--fg) / 0.55)"
              strokeWidth={1.2}
              style={ns}
              initial={{ opacity: 0, rotate: -90 * sx * sy, scale: 1.6 }}
              animate={{ opacity: [0, 1, 1, 0], rotate: 0, scale: 1 }}
              transition={{
                delay: T.at(2, 0.6),
                duration: T.dur(2, 0.3),
                ease: EASE_OUT,
                opacity: { delay: T.at(2, 0.6), duration: split + 0.15 - T.at(2, 0.6), times: [0, 0.12, 0.95, 1] },
              }}
            />
          );
        })}


        {/* lock-on: arc rings rotate into alignment, reticle ticks close in, then a pulse */}
        <motion.g animate={gone} transition={goneT}>
          <motion.circle
            cx={nx}
            cy={ny}
            r={r1}
            fill="none"
            stroke={HOT}
            strokeWidth={1.2}
            style={ns}
            strokeDasharray={`${r1 * 0.9} ${r1 * 0.67}`}
            initial={{ rotate: 150, opacity: 0 }}
            animate={{ rotate: 0, opacity: [0, 0.5, 1] }}
            transition={{ delay: T.at(3, 0), duration: lock - T.at(3, 0), ease: [0.3, 0, 0.1, 1] }}
          />
          <motion.circle
            cx={nx}
            cy={ny}
            r={r2}
            fill="none"
            stroke="rgb(255 255 255 / 0.35)"
            strokeWidth={1}
            style={ns}
            strokeDasharray={`${r2 * 0.3} ${r2 * 0.22}`}
            initial={{ rotate: -170, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            transition={{ delay: T.at(3, 0.03), duration: lock - T.at(3, 0.03), ease: [0.3, 0, 0.1, 1] }}
          />
          {[0, 90, 180, 270].map((deg) => {
            const a = (deg * Math.PI) / 180;
            const ux = Math.cos(a);
            const uy = Math.sin(a);
            return (
              <motion.path
                key={deg}
                d={`M${nx} ${ny} l${ux * 9} ${uy * 9}`}
                stroke={ACCENT}
                strokeWidth={1.6}
                strokeLinecap="round"
                style={ns}
                initial={{ x: ux * (r2 + 22), y: uy * (r2 + 22), opacity: 0 }}
                animate={{ x: ux * (r2 + 6), y: uy * (r2 + 6), opacity: 1 }}
                transition={{ delay: T.at(3, 0.08), duration: lock - T.at(3, 0.08), ease: [0.6, 0, 0.2, 1] }}
              />
            );
          })}
          <motion.circle
            cx={nx}
            cy={ny}
            r={r1}
            fill="none"
            stroke={HOT}
            strokeWidth={2}
            style={ns}
            initial={{ opacity: 0, scale: 1 }}
            animate={{ opacity: [0, 1, 0], scale: [1, 1.3] }}
            transition={{ delay: lock, duration: 0.32, ease: "easeOut" }}
          />
        </motion.g>
      </svg>

      {/* the Y node, between the eyes; it flies to the top bar at the split */}
      <div
        data-intro-logo
        className="absolute"
        style={{
          width: NODE.size * geo.D,
          height: NODE.size * geo.D,
          left: (nx - VB.x - NODE.size / 2) * geo.D,
          top: (ny - VB.y - NODE.size / 2) * geo.D,
        }}
      >
        <YNode T={T} light={!!geo.disc} />
      </div>
    </motion.div>
  );
}

/**
 * Code typing out inside the lenses, line by line, like a terminal, with a caret on
 * the line being written; it shrinks with the visor and steps aside at the flash.
 */
function LensCode({ T }: { T: TL }) {
  const start = T.at(2, 0.72); // once the glass has filled
  const split = T.at(4, 0);
  const per = (split - 0.08 - start) / CODE.left.lines.length; // it keeps running while the visor flies, until the flash
  return (
    <motion.g
      clipPath="url(#vbi-lens)"
      fill={HOT}
      fontSize={CODE.size}
      style={{ fontFamily: "var(--font-mono)" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, 0.75, 0.75, 0] }}
      transition={{ delay: start, duration: split + 0.12 - start, times: [0, 0.08, 0.93, 1] }}
    >
      {(["left", "right"] as const).map((side) => {
        const { x, lines } = CODE[side];
        return lines.map((line, i) => {
          const y = CODE.top + i * CODE.lh;
          const w = line.length * CODE.char;
          const at = start + i * per + (side === "right" ? per * 0.4 : 0);
          const type = per * 0.75;
          const id = `vbi-type-${side}-${i}`;
          return (
            <g key={id}>
              <clipPath id={id}>
                <motion.rect
                  x={x}
                  y={y - CODE.size}
                  height={CODE.lh}
                  initial={{ width: 0 }}
                  animate={{ width: w + 2 }}
                  transition={{ delay: at, duration: type, ease: "linear" }}
                />
              </clipPath>
              <text x={x} y={y} clipPath={`url(#${id})`} opacity={side === "right" ? 0.7 : 1} xmlSpace="preserve">
                {line}
              </text>
              {/* caret: rides the typing, then waits on the line until the next one starts */}
              <motion.rect
                y={y - CODE.size + 2}
                width={CODE.char}
                height={CODE.size}
                fill={ACCENT}
                initial={{ x, opacity: 0 }}
                animate={{ x: x + w + 3, opacity: [0, 1, 1, 0] }}
                transition={{
                  x: { delay: at, duration: type, ease: "linear" },
                  opacity: { delay: at, duration: per, times: [0, 0.02, 0.98, 1] },
                }}
              />
            </g>
          );
        });
      })}
    </motion.g>
  );
}

/** The Y node draws itself branch by branch, with a hot tip, then snaps at its centre. */
function YNode({ T, light }: { T: TL; light: boolean }) {
  const draw = T.dur(1, 0.4);
  const start = (i: number) => T.at(1, 0.08 + i * 0.1);
  const snap = T.at(1, 0.78);
  // white look: ink on the disc, warm while it sits on the dark glass, ink again on its way to the logo
  const glass = T.at(2, 0.78);
  const split = T.at(4, 0);
  const end = split + 0.12;
  return (
    <motion.svg
      viewBox="0 0 24 24"
      className="vbi-ynode size-full overflow-visible"
      initial={{ color: light ? INK : HOT }}
      animate={light ? { color: [INK, INK, HOT, HOT, INK] } : undefined}
      transition={{ duration: end, times: [0, glass / end, (glass + 0.1) / end, split / end, 1] }}
    >
      {BRANCHES.map((d, i) => (
        <g key={d}>
          <motion.path
            d={d}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.6}
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ delay: start(i), duration: draw, ease: "easeInOut" }}
          />
          <motion.path
            d={d}
            fill="none"
            stroke="#fff"
            strokeWidth={2.2}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="0.16 2"
            initial={{ strokeDashoffset: 0.16, opacity: 0 }}
            animate={{ strokeDashoffset: -0.84, opacity: [0, 1, 1, 0] }}
            transition={{ delay: start(i), duration: draw, ease: "easeInOut", opacity: { delay: start(i), duration: draw, times: [0, 0.1, 0.85, 1] } }}
          />
          <motion.circle
            cx={ENDS[i][0]}
            cy={ENDS[i][1]}
            r={2.1}
            fill="currentColor"
            initial={{ scale: 0 }}
            animate={{ scale: [0, 1.4, 1] }}
            transition={{ delay: start(i) + draw * 0.9, duration: 0.25 }}
          />
        </g>
      ))}
      <motion.circle
        cx={12}
        cy={12.5}
        r={1.7}
        fill="var(--vbi-core)"
        initial={{ scale: 0 }}
        animate={{ scale: [0, 2.2, 1] }}
        transition={{ delay: snap, duration: 0.26, ease: "easeOut" }}
      />
      <motion.circle
        cx={12}
        cy={12.5}
        r={2}
        fill="none"
        stroke="var(--vbi-core)"
        strokeWidth={0.6}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: [0.5, 5], opacity: [1, 0] }}
        transition={{ delay: snap, duration: 0.4, ease: "easeOut" }}
      />
    </motion.svg>
  );
}
