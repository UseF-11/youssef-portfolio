import { forwardRef, type Ref } from "react";
import type { AvatarPose } from "@/lib/types/content";
import { cn } from "@/lib/utils";
import { MiniYoussef, type AvatarMood } from "./MiniYoussef";

/**
 * ─── AVATAR ASSET SWITCH ────────────────────────────────────────────────────
 * Default: the rendered 3D character (transparent WebP sprites in
 * /public/avatars/mini-youssef-*.webp, cut from Youssef's character sheet):
 *
 *   idle  — hands in pockets          wave  — waving hello
 *   back  — seen from behind (used for the spin when he's tickled)
 *   head  — head-and-shoulders crop for the small round icons
 *
 * Every full-body sprite shares one canvas (370×702) aligned on the head, so
 * switching pose never makes him jump. To replace the character, export new
 * sprites on the same canvas and keep the file names.
 *
 * Set AVATAR_ASSET to { kind: "svg" } to use the hand-drawn SVG character in
 * MiniYoussef.tsx instead (it has its own facial expressions).
 * ────────────────────────────────────────────────────────────────────────────
 */
type AvatarAsset =
  | { kind: "svg" }
  | { kind: "sprites"; idle: string; wave: string; back: string; head: string };

export const AVATAR_ASSET = {
  kind: "sprites",
  idle: "/avatars/mini-youssef-idle.webp",
  wave: "/avatars/mini-youssef-wave.webp",
  back: "/avatars/mini-youssef-back.webp",
  head: "/avatars/mini-youssef-head.webp",
} as AvatarAsset;

/** Which sprite each pose shows (the rest of the pose is CSS motion: hop, tilt, talk bounce). */
const SPRITE_FOR_POSE: Record<AvatarPose, "idle" | "wave"> = {
  idle: "idle",
  talk: "idle",
  think: "idle",
  wave: "wave",
  point: "wave",
  cheer: "wave",
};

interface AvatarArtProps {
  pose: AvatarPose;
  mood?: AvatarMood;
  variant?: "full" | "head";
  /** Walking between spots: a quicker, stepping bob. */
  moving?: boolean;
  className?: string;
}

export const AvatarArt = forwardRef<HTMLSpanElement | SVGSVGElement, AvatarArtProps>(function AvatarArt(
  { pose, mood = "neutral", variant = "full", moving = false, className },
  ref,
) {
  if (AVATAR_ASSET.kind === "svg") {
    return <MiniYoussef ref={ref as Ref<SVGSVGElement>} pose={pose} mood={mood} variant={variant} className={className} />;
  }

  const asset = AVATAR_ASSET;
  const spanRef = ref as Ref<HTMLSpanElement>;

  if (variant === "head") {
    return (
      <span ref={spanRef} aria-hidden data-pose={pose} data-mood={mood} className={cn("mys mys-head-icon block overflow-hidden", className)}>
        {/* eslint-disable-next-line @next/next/no-img-element -- tiny decorative sprite */}
        <img src={asset.head} alt="" draggable={false} className="mys-bob block size-full object-cover object-top" />
      </span>
    );
  }

  const active = SPRITE_FOR_POSE[pose];
  return (
    <span ref={spanRef} aria-hidden data-pose={pose} data-mood={mood} data-moving={moving} className={cn("mys relative block", className)}>
      <span className="mys-lean absolute inset-0 block">
        <span className="mys-bob absolute inset-0 block">
          <span className="mys-turn absolute inset-0 block">
            {(["idle", "wave"] as const).map((k) => (
              // eslint-disable-next-line @next/next/no-img-element -- decorative sprites, preloaded together for instant pose swaps
              <img
                key={k}
                src={asset[k]}
                alt=""
                draggable={false}
                data-active={k === active}
                className="mys-sprite mys-front absolute inset-0 size-full object-contain object-bottom"
              />
            ))}
            {/* eslint-disable-next-line @next/next/no-img-element -- decorative sprite */}
            <img src={asset.back} alt="" draggable={false} className="mys-sprite mys-back absolute inset-0 size-full object-contain object-bottom" />
          </span>
        </span>
      </span>
      {/* thinking dots */}
      <span className="mys-orb pointer-events-none absolute top-[4%] right-[4%] block">
        <span className="block size-2.5 rounded-full bg-accent shadow-[0_0_12px_rgba(255,138,61,0.8)]" />
        <span className="mt-1 -ml-1.5 block size-1.5 rounded-full bg-accent/70" />
      </span>
    </span>
  );
});
