"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * The About photo: black and white until the visitor shows interest.
 * - Mouse: colour while hovering (Tailwind's hover only fires on devices that can hover).
 * - Touch: a tap toggles colour on and off.
 * - Keyboard: colour while focused; Enter/Space toggles it too.
 */
export function AboutPhoto({ src, alt, label, title, hint }: { src: string; alt: string; label: string; title: string; hint: string }) {
  const [colour, setColour] = useState(false);
  const pointer = useRef<string>("");

  return (
    <button
      type="button"
      aria-pressed={colour}
      aria-label={label}
      title={title}
      onPointerDown={(e) => (pointer.current = e.pointerType)}
      onClick={() => {
        // A mouse already gets colour from hover; don't lock it on with a click.
        if (pointer.current !== "mouse") setColour((c) => !c);
        pointer.current = "";
      }}
      className="group/photo absolute inset-0 block cursor-pointer outline-none"
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(max-width: 1024px) 90vw, 420px"
        className={cn(
          "object-cover object-top light:mix-blend-multiply transition-[filter,scale] duration-700 ease-out motion-reduce:transition-none",
          colour
            ? "scale-[1.02] grayscale-0"
            : "grayscale group-hover/photo:scale-[1.02] group-hover/photo:grayscale-0 group-focus-visible/photo:grayscale-0",
        )}
      />
      {/* hint for touch screens, where there is no hover */}
      <span
        aria-hidden
        className={cn(
          "on-dark absolute end-4 top-4 rounded-full bg-black/55 px-3 py-1 font-mono text-[10.5px] tracking-wider text-white/80 uppercase backdrop-blur transition-opacity duration-500 [@media(hover:hover)]:hidden",
          colour && "opacity-0",
        )}
      >
        {hint}
      </span>
    </button>
  );
}
