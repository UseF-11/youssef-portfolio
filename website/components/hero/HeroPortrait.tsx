"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { profile } from "@/content/profile";

/**
 * Backlit portrait. A warm halo glows behind the head (the portrait is a
 * background-free cutout), and the mouse adds a gentle parallax: the halo
 * drifts a little further than the portrait, for depth. The rAF loop stops
 * itself once values settle, so nothing renders while the pointer is idle.
 */
export function HeroPortrait() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // the parallax values live on the hero, so layers drawn over the face (boot HUD) move with it
    const host = el.closest("section") ?? el;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const cur = { px: 0, py: 0 };
    const tgt = { px: 0, py: 0 };
    let raf = 0;
    let running = false;

    const tick = () => {
      cur.px += (tgt.px - cur.px) * 0.06;
      cur.py += (tgt.py - cur.py) * 0.06;
      host.style.setProperty("--px", cur.px.toFixed(3));
      host.style.setProperty("--py", cur.py.toFixed(3));
      if (Math.abs(tgt.px - cur.px) < 0.001 && Math.abs(tgt.py - cur.py) < 0.001) {
        running = false;
        return;
      }
      raf = requestAnimationFrame(tick);
    };

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return; // touch taps would shift the photo off-centre
      if (el.getBoundingClientRect().bottom < 0) return; // hero scrolled away
      // once the page scrolls the photo settles: the visor dive zooms it, and any drift would be magnified
      const still = window.scrollY > 40;
      tgt.px = still ? 0 : (e.clientX / window.innerWidth) * 2 - 1;
      tgt.py = still ? 0 : (e.clientY / window.innerHeight) * 2 - 1;
      if (!running) {
        running = true;
        raf = requestAnimationFrame(tick);
      }
    };
    const onScroll = () => {
      if (window.scrollY <= 40 || (tgt.px === 0 && tgt.py === 0)) return;
      tgt.px = 0;
      tgt.py = 0;
      if (!running) {
        running = true;
        raf = requestAnimationFrame(tick);
      }
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const src = profile.portrait.cutout ?? profile.portrait.src;

  return (
    <div
      ref={ref}
      aria-hidden
      data-portrait
      className="pointer-events-none absolute top-16 left-1/2 aspect-[896/1200] h-[66svh] sm:top-0 sm:bottom-0 sm:h-full light:top-14 light:h-[min(64svh,130vw)] light:sm:top-16 light:sm:bottom-auto light:sm:h-[min(100%-7.5rem,80vw)]"
      style={{ transform: "translate3d(calc(-50% + var(--px, 0) * -14px), calc(var(--py, 0) * -8px), 0)" }}
    >
      {/* black look: a warm backlight behind the head; drifts a little more than the portrait for depth */}
      <div
        data-halo
        className="absolute top-[34%] left-1/2 aspect-square w-[230%] light:hidden"
        style={{ transform: "translate(calc(-50% + var(--px, 0) * 18px), calc(-50% + var(--py, 0) * 10px))" }}
      >
        <div className="hero-halo absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(255,150,60,0.28)_0%,rgba(190,80,25,0.16)_28%,rgba(90,35,12,0.08)_45%,transparent_62%)]" />
        <div className="hero-halo absolute inset-[26%] rounded-full bg-[radial-gradient(circle,rgba(255,226,180,0.95)_0%,rgba(255,170,80,0.85)_14%,rgba(232,110,36,0.6)_32%,rgba(140,55,18,0.28)_52%,transparent_72%)] [animation-delay:-3s]" />
      </div>
      {/* white look: a solid disc */}
      <div className="hero-disc" />

      {/* black: the shoulders fade out at the bottom and sides. white: the disc's edge cuts them (.hero-cutout) */}
      <div className="hero-cutout absolute inset-0">
        <Image
          src={src}
          alt=""
          fill
          data-look="dark"
          sizes="(max-width: 640px) 100vw, 720px"
          // Served as-is (1.5x, pre-sharpened WebP): re-encoding it made the face soft on phones.
          unoptimized
          className="object-cover [filter:saturate(0.85)_brightness(0.86)_contrast(1.08)_drop-shadow(0_0_16px_rgba(255,140,50,0.5))] light:hidden"
        />
        {/* both are lazy and one is hidden, so only the look in use is downloaded (preloaded by <PortraitPreload />) */}
        <Image src={profile.portrait.cutoutLight ?? src} alt="" fill unoptimized data-look="light" className="hidden object-cover light:block" />
      </div>

      {/* his head and face: Mini Youssef never stands here */}
      <div data-avatar-avoid className="absolute top-[2%] left-[20%] h-[64%] w-[60%]" />

      {/* bottom fade; reaches past the photo so the backlight never shows a seam below it (mobile) */}
      <div className="absolute inset-x-[-80%] -bottom-[45%] h-[95%] bg-[linear-gradient(to_top,var(--color-ink)_48%,rgb(3_4_5/0.7)_68%,transparent)] light:hidden" />
    </div>
  );
}
