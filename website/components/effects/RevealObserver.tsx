"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    __revealReady?: boolean;
  }
}

/**
 * One observer for the whole app:
 * - `[data-reveal]` → adds `.is-in` once it enters the viewport.
 * - `[data-anim]`   → toggles `data-playing` so CSS animations pause off-screen.
 * New nodes (route changes, filters) are picked up via MutationObserver.
 */
export function RevealObserver() {
  useEffect(() => {
    window.__revealReady = true;
    if (!("IntersectionObserver" in window)) {
      document.documentElement.classList.add("reveal-fallback");
      return;
    }

    const reveal = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          // also what is already above the screen, after a reload or "back" lands mid-page
          if (e.isIntersecting || e.boundingClientRect.bottom < 0) {
            e.target.classList.add("is-in");
            reveal.unobserve(e.target);
          }
        }
      },
      { threshold: 0.05, rootMargin: "0px 0px -6% 0px" },
    );

    const play = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) e.target.setAttribute("data-playing", "");
        else e.target.removeAttribute("data-playing");
      }
    });

    const seen = new WeakSet<Element>();
    const scan = () => {
      document.querySelectorAll("[data-reveal]:not(.is-in)").forEach((el) => {
        if (!seen.has(el)) {
          seen.add(el);
          reveal.observe(el);
        }
      });
      document.querySelectorAll("[data-anim]").forEach((el) => {
        if (!seen.has(el)) {
          seen.add(el);
          play.observe(el);
        }
      });
    };
    scan();

    let raf = 0;
    const mo = new MutationObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(scan);
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      reveal.disconnect();
      play.disconnect();
      mo.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return null;
}
