"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * The experience line: a thin, slightly wavering line that draws itself down
 * the timeline as you scroll. Every entry has a dot on the line; when the line
 * reaches it the dot lights up and the entry (`[data-tl-item]`) gets
 * `data-on`, which rolls its title in (styles in globals.css).
 *
 * Centred between alternating entries from `md` up, along the starting edge below. The white look
 * sets `--tl-x`: the line runs after the dates and every entry sits on one side of it.
 * Without JS, or with reduced motion, the line is drawn in full and every entry
 * is visible.
 */

const SAMPLE = 8; // px of height between path samples
const LEAD = 0.66; // the line's tip follows this fraction of the viewport height

interface Layout {
  d: string;
  total: number;
  ys: number[]; // y of every sample
  lens: number[]; // path length at every sample
  dots: { x: number; y: number }[];
  w: number;
  h: number;
}

function wobble(y: number, amp: number) {
  // two slow sines: reads as a hand-drawn line, not a pattern
  return amp * (0.62 * Math.sin((y / 470) * Math.PI * 2 + 0.8) + 0.38 * Math.sin((y / 1130) * Math.PI * 2 + 2.1));
}

function measure(list: HTMLElement): Layout | null {
  const w = list.clientWidth;
  const h = list.clientHeight;
  if (!w || !h) return null;
  const wide = window.matchMedia("(min-width: 768px)").matches;
  const style = getComputedStyle(list);
  const rtl = style.direction === "rtl";
  const share = parseFloat(style.getPropertyValue("--tl-x")) || 0.5; // where the line runs, from the starting edge
  const x0 = wide ? w * share : 12;
  const cx = rtl ? w - x0 : x0;
  const amp = wide ? 14 : 5;
  const items = Array.from(list.querySelectorAll<HTMLElement>("[data-tl-item]"));
  const listTop = list.getBoundingClientRect().top;
  const dotYs = items.map((item) => {
    const title = item.querySelector<HTMLElement>("h3") ?? item;
    const r = title.getBoundingClientRect();
    return r.top - listTop + Math.min(r.height / 2, 17);
  });
  const end = Math.min(h, (dotYs[dotYs.length - 1] ?? h) + 96);

  const ys: number[] = [];
  const lens: number[] = [];
  let d = "";
  let total = 0;
  let px = 0;
  let py = 0;
  for (let y = 0; ; y += SAMPLE) {
    const yy = Math.min(y, end);
    const x = cx + wobble(yy, amp);
    if (ys.length) total += Math.hypot(x - px, yy - py);
    d += `${ys.length ? "L" : "M"}${x.toFixed(1)} ${yy.toFixed(1)}`;
    ys.push(yy);
    lens.push(total);
    px = x;
    py = yy;
    if (yy >= end) break;
  }
  const dots = dotYs.map((y) => ({ x: cx + wobble(y, amp), y }));
  return { d, total, ys, lens, dots, w, h };
}

function lenAt(l: Layout, y: number) {
  if (y <= 0) return 0;
  const k = y / SAMPLE;
  const i = Math.floor(k);
  if (i >= l.ys.length - 1) return l.total;
  return l.lens[i] + (l.lens[i + 1] - l.lens[i]) * (k - i);
}

export function TimelineTrack({ children }: { children: ReactNode }) {
  const listRef = useRef<HTMLOListElement>(null);
  const lineRef = useRef<SVGPathElement>(null);
  const dotsRef = useRef<SVGGElement>(null);
  const [layout, setLayout] = useState<Layout | null>(null);

  // measure, and again whenever the list changes size (fonts, breakpoints)
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const update = () => setLayout(measure(list));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(list);
    return () => ro.disconnect();
  }, []);

  // draw on scroll, gliding toward the target so the line never jumps
  useEffect(() => {
    const list = listRef.current;
    const line = lineRef.current;
    if (!list || !line || !layout) return;
    const items = Array.from(list.querySelectorAll<HTMLElement>("[data-tl-item]"));
    const dots = Array.from(dotsRef.current?.children ?? []);
    const reduce =
      document.documentElement.classList.contains("reduce") ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    list.setAttribute("data-tl-ready", "");
    line.style.strokeDasharray = `${layout.total} ${layout.total + 1}`;

    let shown = -1; // y the line is drawn to
    let raf = 0;

    const target = () => {
      if (reduce) return layout.h;
      return window.innerHeight * LEAD - list.getBoundingClientRect().top;
    };
    const paint = (y: number) => {
      line.style.strokeDashoffset = String(layout.total - lenAt(layout, y));
      layout.dots.forEach((dot, i) => {
        const on = y >= dot.y - 2;
        items[i]?.toggleAttribute("data-on", on);
        dots[i]?.toggleAttribute("data-on", on);
      });
    };
    const step = () => {
      raf = 0;
      const t = Math.max(0, Math.min(layout.h, target()));
      if (shown < 0) shown = t;
      else shown += (t - shown) * 0.14;
      if (Math.abs(t - shown) < 0.5) shown = t;
      paint(shown);
      if (shown !== t) raf = requestAnimationFrame(step);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(step);
    };

    step();
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
    };
  }, [layout]);

  return (
    <ol ref={listRef} className="tl relative">
      {layout && (
        <svg
          aria-hidden
          className="pointer-events-none absolute inset-0 overflow-visible"
          width={layout.w}
          height={layout.h}
          viewBox={`0 0 ${layout.w} ${layout.h}`}
        >
          <path ref={lineRef} d={layout.d} className="tl-line" />
          <g ref={dotsRef}>
            {layout.dots.map((dot, i) => (
              <g key={i} className="tl-dot" transform={`translate(${dot.x.toFixed(1)} ${dot.y.toFixed(1)})`}>
                <circle className="tl-dot-ring" r="9" />
                <circle className="tl-dot-core" r="4" />
              </g>
            ))}
          </g>
        </svg>
      )}
      {children}
    </ol>
  );
}
