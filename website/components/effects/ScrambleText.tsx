"use client";

import { useEffect, useRef, useState, type ElementType } from "react";

interface ScrambleTextProps {
  text: string;
  as?: ElementType;
  className?: string;
  /** "mount": runs after `delay` ms. "view": runs when scrolled into view. */
  trigger?: "mount" | "view";
  delay?: number;
  /** Milliseconds per letter. */
  speed?: number;
}

/**
 * Text that types itself in, letter by letter, with a caret — no random
 * glyphs. The full text is always laid out (the untyped part is just
 * invisible), so lines never jump or re-wrap while it types. Screen readers
 * get the real text; with reduced motion or no JS it is simply static.
 *
 * (Kept the ScrambleText name so existing imports keep working.)
 */
export function ScrambleText({ text, as: Tag = "span", className, trigger = "view", delay = 0, speed = 32 }: ScrambleTextProps) {
  const ref = useRef<HTMLElement>(null);
  const [count, setCount] = useState(text.length);
  const [state, setState] = useState<"pending" | "typing" | "done">("pending");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // during the visor intro the hero's name comes in by its mask reveal, not by typing
    const intro = trigger === "mount" && document.documentElement.classList.contains("intro-cut");
    if (intro || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setState("done");
      return;
    }

    // Arabic letters join and change shape with their neighbours, so it comes in word by word
    const joined = /[\u0600-\u06FF]/.test(text);
    let interval: ReturnType<typeof setInterval> | undefined;
    let timeout: ReturnType<typeof setTimeout> | undefined;

    const run = () => {
      let n = 0;
      setCount(0);
      setState("typing");
      interval = setInterval(() => {
        if (joined) {
          const space = text.indexOf(" ", n + 1);
          n = space === -1 ? text.length : space;
        } else {
          n++;
          // skip over spaces so the caret never pauses on them
          while (n < text.length && text[n - 1] === " ") n++;
        }
        setCount(n);
        if (n >= text.length) {
          clearInterval(interval);
          setState("done");
        }
      }, joined ? speed * 5 : speed);
    };

    if (trigger === "mount") {
      timeout = setTimeout(run, delay);
    } else {
      const io = new IntersectionObserver(
        ([e]) => {
          if (e.isIntersecting) {
            io.disconnect();
            timeout = setTimeout(run, delay);
          }
        },
        { threshold: 0.4 },
      );
      io.observe(el);
      return () => {
        io.disconnect();
        clearTimeout(timeout);
        clearInterval(interval);
      };
    }
    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, [text, trigger, delay, speed]);

  const shown = state === "done" ? text.length : count;

  return (
    <Tag ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden data-scramble={state === "pending" ? "pending" : "done"} className="whitespace-pre-wrap">
        {text.slice(0, shown)}
        {state === "typing" && <span className="type-caret" />}
        <span className="invisible">{text.slice(shown)}</span>
      </span>
    </Tag>
  );
}

/** Nav-link hover: plain label (the old random-glyph scramble was removed as distracting). */
export function useHoverScramble(label: string) {
  return { text: label, handlers: {} };
}
