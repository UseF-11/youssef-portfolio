import { forwardRef, useId } from "react";
import type { AvatarPose } from "@/lib/types/content";
import { cn } from "@/lib/utils";

/**
 * Mini Youssef — a stylised, 3D-cartoon-style SVG character based on Youssef's
 * reference portraits: slim build, short dark wavy hair swept up at the front
 * with tapered sides, a long face with a defined chin, thick brows, big brown
 * eyes behind clear rounded-square glasses, light stubble and a thin moustache,
 * a friendly closed smile, a black hooded puffer jacket over a white tee.
 *
 * Pure SVG + CSS (see `.my-avatar` in globals.css): no runtime cost, renders
 * on the server, and doubles as the static fallback. To swap in a different
 * asset (PNG/WebP/Lottie/GLB), see `AvatarArt` in components/avatar/AvatarArt.tsx.
 *
 * Poses: idle | wave | point | cheer | think | talk
 * Moods: neutral (warm smile) | smile (grin) | happy (smiling eyes + grin) | giggle (happy + bounce)
 * Eye/head tracking: set CSS vars --lx / --ly (-1…1) on the root.
 */
export type AvatarMood = "neutral" | "smile" | "happy" | "giggle";

interface MiniYoussefProps {
  pose?: AvatarPose;
  mood?: AvatarMood;
  /** "full" = whole body, "head" = head-and-shoulders crop for compact UIs. */
  variant?: "full" | "head";
  className?: string;
  title?: string;
}

// Long face, widest at the cheekbones, tapering to a defined chin.
const FACE =
  "M67 88C67 62 81 49 100 49C119 49 133 62 133 88C133 104 131 116 126 127C120 139 110 148 100 148C90 148 80 139 74 127C69 116 67 104 67 88Z";

// Puffer jacket body (slim).
const JACKET =
  "M76 160C76 152 84 148 92 148H108C116 148 124 152 124 160L127 211C127 216 123 219 118 219H82C77 219 73 216 73 211Z";

// Puffy sleeves, drawn hanging down from the shoulder pivots (79,155) / (121,155).
const SLEEVE_L = "M80 152C71 153 66 161 65 172L63 196C63 201 73 202 74 197L77 175C78 168 80 164 84 161Z";
const SLEEVE_R = "M120 152C129 153 134 161 135 172L137 196C137 201 127 202 126 197L123 175C122 168 120 164 116 161Z";

export const MiniYoussef = forwardRef<SVGSVGElement, MiniYoussefProps>(function MiniYoussef(
  { pose = "idle", mood = "neutral", variant = "full", className, title },
  ref,
) {
  const uidRaw = useId();
  const id = (s: string) => `${s}-${uidRaw.replace(/[^a-zA-Z0-9]/g, "")}`;
  const url = (s: string) => `url(#${id(s)})`;
  const viewBox = variant === "head" ? "46 18 108 136" : "0 0 200 260";

  return (
    <svg
      ref={ref}
      viewBox={viewBox}
      className={cn("my-avatar", className)}
      data-pose={pose}
      data-mood={mood}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      style={{ transformBox: "view-box" }}
    >
      <defs>
        <radialGradient id={id("skin")} cx="0.46" cy="0.4" r="0.72">
          <stop offset="0" stopColor="#ebb892" />
          <stop offset="0.6" stopColor="#d39a72" />
          <stop offset="1" stopColor="#a96f4c" />
        </radialGradient>
        <radialGradient id={id("ear")} cx="0.5" cy="0.45" r="0.6">
          <stop offset="0" stopColor="#d9a07a" />
          <stop offset="1" stopColor="#a96f4c" />
        </radialGradient>
        <linearGradient id={id("hair")} x1="0.3" y1="0" x2="0.6" y2="1">
          <stop offset="0" stopColor="#1d1612" />
          <stop offset="1" stopColor="#070504" />
        </linearGradient>
        <radialGradient id={id("iris")} cx="0.5" cy="0.6" r="0.55">
          <stop offset="0" stopColor="#9a6236" />
          <stop offset="0.65" stopColor="#5e3518" />
          <stop offset="1" stopColor="#2a160a" />
        </radialGradient>
        <linearGradient id={id("puffer")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#141418" />
          <stop offset="0.3" stopColor="#2c2c33" />
          <stop offset="0.55" stopColor="#1a1a1f" />
          <stop offset="1" stopColor="#0c0c0f" />
        </linearGradient>
        <linearGradient id={id("sleeve")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0f0f12" />
          <stop offset="0.45" stopColor="#2e2e35" />
          <stop offset="1" stopColor="#121216" />
        </linearGradient>
        <radialGradient id={id("rim")} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#3be8ff" stopOpacity="0.32" />
          <stop offset="1" stopColor="#3be8ff" stopOpacity="0" />
        </radialGradient>
        <filter id={id("soft")} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
        <filter id={id("blur1")} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1" />
        </filter>
        <clipPath id={id("faceClip")}>
          <path d={FACE} />
        </clipPath>
      </defs>

      {/* ground glow + shadow */}
      {variant === "full" && (
        <>
          <ellipse cx="100" cy="250" rx="52" ry="9" fill={url("rim")} />
          <ellipse cx="100" cy="250" rx="30" ry="4" fill="#000" opacity="0.6" />
        </>
      )}

      <g className="my-lean">
        <g className="my-bob">
          {/* slim dark jeans & white sneakers */}
          <rect x="84" y="215" width="14" height="29" rx="5" fill="#1b1f2a" />
          <rect x="102" y="215" width="14" height="29" rx="5" fill="#1b1f2a" />
          <path d="M91 218v22M109 218v22" stroke="#2a3040" strokeWidth="1" />
          <rect x="79" y="238" width="21" height="10" rx="5" fill="#f1f1f4" />
          <rect x="100" y="238" width="21" height="10" rx="5" fill="#f1f1f4" />
          <path d="M80 245.5h19M101 245.5h19" stroke="#b9bcc6" strokeWidth="1.2" />

          {/* neck */}
          <rect x="92" y="132" width="16" height="24" rx="6" fill="#b47a55" />

          {/* hood bunched behind the neck */}
          <path d="M72 162C70 148 82 138 100 138C118 138 130 148 128 162C122 152 112 148 100 148C88 148 78 152 72 162Z" fill="#17171b" />
          <path d="M76 154C82 145 92 141 100 141C108 141 118 145 124 154" stroke="#34343c" strokeWidth="1.4" fill="none" strokeLinecap="round" />

          {/* puffer jacket */}
          <path d={JACKET} fill={url("puffer")} />
          {/* quilted baffles: dark seams with a soft gloss above each */}
          <g fill="none" strokeLinecap="round">
            <g stroke="#060608" strokeWidth="1.6">
              <path d="M76 166Q83 168.5 91 166.5M109 166.5Q117 168.5 124 166" />
              <path d="M75.4 180Q83 182.5 91.5 180.5M108.5 180.5Q117 182.5 124.6 180" />
              <path d="M74.8 194Q83 196.5 91.8 194.5M108.2 194.5Q117 196.5 125.2 194" />
              <path d="M74.2 208Q83 210.5 92 208.5M108 208.5Q117 210.5 125.8 208" />
            </g>
            <g stroke="#55555f" strokeWidth="1.3" opacity="0.55">
              <path d="M79 161Q84 159.5 89 160.5M111 160.5Q116 159.5 121 161" />
              <path d="M78.5 174Q84 172.5 89.5 173.5M110.5 173.5Q116 172.5 121.5 174" />
              <path d="M78 188Q84 186.5 90 187.5M110 187.5Q116 186.5 122 188" />
              <path d="M77.5 202Q84 200.5 90.5 201.5M109.5 201.5Q116 200.5 122.5 202" />
            </g>
          </g>
          {/* white tee showing through the open jacket */}
          <path d="M88.5 149H111.5L114 219H86Z" fill="#f2f2f5" />
          <path d="M91 149C94 155.5 106 155.5 109 149" stroke="#cfcfd6" strokeWidth="1.8" fill="none" />
          <path d="M96 170q4 2 8 0M95 196q5 2.4 10 0" stroke="#d9d9df" strokeWidth="0.9" fill="none" opacity="0.8" />
          {/* zip edges */}
          <path d="M88.5 150L86 219M111.5 150L114 219" stroke="#0a0a0c" strokeWidth="2.2" />
          <path d="M89.2 152L86.9 217M110.8 152L113.1 217" stroke="#7b808a" strokeWidth="0.9" strokeDasharray="1.4 1.3" />
          {/* chest accent */}
          <circle cx="117" cy="176" r="1.5" fill="#3be8ff" />
          <circle cx="117" cy="176" r="3.6" fill="#3be8ff" opacity="0.25" filter={url("soft")} />

          {/* puffy sleeves (viewer-left points, viewer-right waves) */}
          <g className="my-arm-l" style={{ transformBox: "view-box" }}>
            <path d={SLEEVE_L} fill={url("sleeve")} />
            <path d="M68 168Q72 170 78.5 168.5M66.4 182Q70.5 184 76.8 182.6" stroke="#060608" strokeWidth="1.4" fill="none" strokeLinecap="round" />
            <path d="M68.5 164Q72 162.5 77 163.5M67 177.5Q71 176 76 177" stroke="#55555f" strokeWidth="1.1" fill="none" opacity="0.5" strokeLinecap="round" />
            <path d="M63.4 195h10.6" stroke="#0a0a0c" strokeWidth="4" strokeLinecap="round" />
            <circle cx="68.6" cy="203" r="5.2" fill="#d39a72" />
          </g>
          <g className="my-arm-r" style={{ transformBox: "view-box" }}>
            <path d={SLEEVE_R} fill={url("sleeve")} />
            <path d="M132 168Q128 170 121.5 168.5M133.6 182Q129.5 184 123.2 182.6" stroke="#060608" strokeWidth="1.4" fill="none" strokeLinecap="round" />
            <path d="M131.5 164Q128 162.5 123 163.5M133 177.5Q129 176 124 177" stroke="#55555f" strokeWidth="1.1" fill="none" opacity="0.5" strokeLinecap="round" />
            <path d="M126 195h10.6" stroke="#0a0a0c" strokeWidth="4" strokeLinecap="round" />
            <circle cx="131.4" cy="203" r="5.2" fill="#d39a72" />
          </g>
        </g>

        <g className="my-bob">
          <g className="my-head" style={{ transformBox: "view-box" }}>
            {/* ears */}
            <ellipse cx="64" cy="97" rx="7" ry="11" fill={url("ear")} />
            <ellipse cx="136" cy="97" rx="7" ry="11" fill={url("ear")} />
            <path d="M63 91c2.6 2 2.8 9 .4 12M137 91c-2.6 2-2.8 9-.4 12" stroke="#8d5a3c" strokeWidth="1.5" fill="none" strokeLinecap="round" />

            {/* face */}
            <path d={FACE} fill={url("skin")} />
            <g clipPath={url("faceClip")}>
              {/* soft form shading: temples, jaw, under the hairline */}
              <ellipse cx="100" cy="62" rx="36" ry="9" fill="#7a4a30" opacity="0.22" filter={url("soft")} />
              <path d="M64 96C66 120 76 138 92 148L60 150Z" fill="#7a4a30" opacity="0.25" filter={url("soft")} />
              <path d="M136 96C134 120 124 138 108 148L140 150Z" fill="#7a4a30" opacity="0.25" filter={url("soft")} />
              {/* stubble along the jaw and chin */}
              <path
                d="M66 96C67 112 72 124 78 132C86 143 94 149 100 149C106 149 114 143 122 132C128 124 133 112 134 96C131 110 126 119 118 125C114 135 107 140 100 140C93 140 86 135 82 125C74 119 69 110 66 96Z"
                fill="#2b1c14"
                opacity="0.42"
                filter={url("blur1")}
              />
              <path d="M90 134C93 141 97 144 100 144C103 144 107 141 110 134C106 137 94 137 90 134Z" fill="#24170f" opacity="0.4" filter={url("blur1")} />
            </g>
            {/* sideburns */}
            <path d="M67.5 82C68 89 68.6 96 69.4 103L67.2 105C66.6 97 66.8 89 67.5 82ZM132.5 82C132 89 131.4 96 130.6 103L132.8 105C133.4 97 133.2 89 132.5 82Z" fill="#1c130e" opacity="0.8" />

            {/* nose: soft rounded tip, nostril shadow */}
            <ellipse cx="100" cy="111" rx="6.4" ry="4.6" fill="#b97c55" opacity="0.45" filter={url("blur1")} />
            <path d="M96.4 99c-1 5-2.4 8.6-3 11.4" stroke="#a46a46" strokeWidth="1.4" fill="none" strokeLinecap="round" opacity="0.5" />
            <path d="M94.5 113.2Q97 115.6 100 115.4Q103 115.6 105.5 113.2" stroke="#87553a" strokeWidth="1.6" fill="none" strokeLinecap="round" />
            <ellipse cx="100.6" cy="109.2" rx="2.4" ry="1.6" fill="#fff" opacity="0.35" />

            {/* moustache — thin */}
            <path d="M88.5 122.2C93 119.6 98 119.8 100 121C102 119.8 107 119.6 111.5 121.6C107 121 103 121.6 100 122.6C97 121.6 93 121.4 88.5 122.2Z" fill="#1c120c" opacity="0.8" />

            {/* mouth — friendly closed smile with a soft lower lip */}
            <g className="my-mouth-closed">
              <path d="M91.5 128Q100 134.6 108.5 128Q100 131.2 91.5 128Z" fill="#b56d58" opacity="0.7" />
              <path d="M88.5 125.6Q99 132.4 111.5 124.2" stroke="#7a3f31" strokeWidth="2.2" strokeLinecap="round" fill="none" />
              <path d="M111 124.6q1.6-.6 2.4-2" stroke="#7a3f31" strokeWidth="1.4" strokeLinecap="round" fill="none" opacity="0.7" />
            </g>
            <g className="my-mouth-grin">
              <path d="M89 125.6Q100 139.4 111 125.6Z" fill="#3a1712" />
              <path d="M90.8 126.4h18.4l-1.6 2.6H92.4Z" fill="#f7f3ef" />
              <path d="M94.5 133.6q5.5 2.6 11 0" stroke="#c0605a" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.8" />
            </g>
            <ellipse className="my-mouth-open" cx="100" cy="129" rx="4.6" ry="3.4" fill="#3a1712" style={{ transformOrigin: "100px 129px", transformBox: "view-box" }} />

            {/* rosy cheeks */}
            <g className="my-blush">
              <ellipse cx="76" cy="115" rx="7" ry="4" fill="#ff8a8a" filter={url("soft")} />
              <ellipse cx="124" cy="115" rx="7" ry="4" fill="#ff8a8a" filter={url("soft")} />
            </g>

            {/* eyes — big and glossy; the irises follow the cursor */}
            <g className="my-blink" style={{ transformBox: "view-box" }}>
              <ellipse cx="84" cy="95.5" rx="8.6" ry="7.6" fill="#fbf8f5" />
              <ellipse cx="116" cy="95.5" rx="8.6" ry="7.6" fill="#fbf8f5" />
              <g className="my-eyes">
                <circle cx="84.6" cy="96" r="5.4" fill={url("iris")} />
                <circle cx="115.4" cy="96" r="5.4" fill={url("iris")} />
                <circle cx="84.6" cy="96" r="2.5" fill="#0d0705" />
                <circle cx="115.4" cy="96" r="2.5" fill="#0d0705" />
                <circle cx="86.6" cy="93.6" r="1.7" fill="#fff" />
                <circle cx="117.4" cy="93.6" r="1.7" fill="#fff" />
                <circle cx="82.8" cy="98.4" r="0.8" fill="#fff" opacity="0.8" />
                <circle cx="113.6" cy="98.4" r="0.8" fill="#fff" opacity="0.8" />
              </g>
              {/* upper lids & lashes */}
              <path d="M75.2 94.4Q84 85.4 92.8 94.4M107.2 94.4Q116 85.4 124.8 94.4" stroke="#24150d" strokeWidth="2.2" strokeLinecap="round" fill="none" />
              <path d="M75.6 93.6l-2 -1.4M124.4 93.6l2 -1.4" stroke="#24150d" strokeWidth="1.6" strokeLinecap="round" />
              <path d="M77.6 101.4Q84 104.4 90.4 101.4M109.6 101.4Q116 104.4 122.4 101.4" stroke="#b07552" strokeWidth="1" strokeLinecap="round" fill="none" opacity="0.6" />
            </g>
            <path className="my-eyes-happy" d="M77 97Q84 89 91 97M109 97Q116 89 123 97" stroke="#24150d" strokeWidth="2.6" strokeLinecap="round" fill="none" />

            {/* brows — thick, softly arched */}
            <g className="my-brows">
              <path d="M73.5 82.5C77 78.2 84 76.6 93.4 78.4L93 81.6C85 80.6 79 81.4 74.6 84.2Z" fill="#1a110c" />
              <path d="M126.5 82.5C123 78.2 116 76.6 106.6 78.4L107 81.6C115 80.6 121 81.4 125.4 84.2Z" fill="#1a110c" />
            </g>

            {/* clear rounded-square glasses */}
            <g>
              <rect x="69.5" y="82.5" width="29" height="25.5" rx="9" fill="rgb(225 238 255 / 0.08)" stroke="rgb(236 241 246 / 0.5)" strokeWidth="2.4" />
              <rect x="101.5" y="82.5" width="29" height="25.5" rx="9" fill="rgb(225 238 255 / 0.08)" stroke="rgb(236 241 246 / 0.5)" strokeWidth="2.4" />
              <rect x="69.5" y="82.5" width="29" height="25.5" rx="9" fill="none" stroke="#ffffff" strokeWidth="0.7" opacity="0.45" />
              <rect x="101.5" y="82.5" width="29" height="25.5" rx="9" fill="none" stroke="#ffffff" strokeWidth="0.7" opacity="0.45" />
              <path d="M98.5 90.5q2-2.4 3 0" stroke="rgb(236 241 246 / 0.6)" strokeWidth="2.2" fill="none" />
              <path d="M69.6 89 63 91.4M130.4 89 137 91.4" stroke="rgb(236 241 246 / 0.5)" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M74 89.5q3-4 8-4.6M106 89.5q3-4 8-4.6" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" fill="none" opacity="0.55" />
              <path d="M90 104.6l4.6-3.4M122 104.6l4.6-3.4" stroke="#3be8ff" strokeWidth="1.1" strokeLinecap="round" opacity="0.35" />
            </g>

            {/* hair: short, wavy on top and swept up at the front, tapered sides */}
            <path
              d="M65 90C61 77 60 64 64 54C62 47 66 41 71 39C72 33 78 29 84 30C87 25 94 23 100 25C105 21 113 22 117 26C123 25 129 29 131 34C136 36 139 42 138 48C142 55 141 66 138 76C137 80 136 86 135 90C134 82 132 76 130 72C126 66 118 62 108 61C100 60 90 60 82 63C75 65 70 70 68 76C66 81 65 86 65 90Z"
              fill={url("hair")}
            />
            {/* wave clumps */}
            <g fill="#1f1713">
              <path d="M70 54C74 41 86 33 99 33C90 37 82 45 78 56Z" />
              <path d="M91 31C99 25 114 26 123 33C114 32 104 33 96 38Z" />
              <path d="M111 39C122 39 132 47 135 59C128 51 120 46 109 45Z" />
              <path d="M84 47C92 40 105 39 114 43C104 44 95 47 88 52Z" />
              <path d="M78 65C82 53 94 47 107 49C117 51 125 57 131 67C122 59 112 56 103 57C93 58 85 61 78 65Z" />
            </g>
            {/* tousled front curls over the hairline */}
            <g fill="#0d0907">
              <path d="M80 64C82 58 88 56 92 59C89 59 86 61 84 65Z" />
              <path d="M101 60C105 55 112 55 115 59C111 58 107 59 104 62Z" />
              <path d="M118 62C122 59 127 61 129 66C125 63 122 63 119 64Z" />
            </g>
            {/* wave highlights */}
            <g stroke="#6e5443" strokeWidth="1.4" strokeLinecap="round" fill="none" opacity="0.45">
              <path d="M74 50C78 43 86 38 94 37" />
              <path d="M98 30C106 28 114 29 120 33" />
              <path d="M116 42C123 44 128 49 131 55" />
              <path d="M86 55C93 50 102 48 110 50" />
              <path d="M108 53C115 54 121 58 125 63" />
            </g>
            <g stroke="#0b0806" strokeWidth="1.3" strokeLinecap="round" fill="none" opacity="0.6">
              <path d="M76 58C80 52 85 49 90 47" />
              <path d="M100 40C106 38 112 39 117 41" />
              <path d="M95 59C100 56 106 55 112 56" />
            </g>
          </g>

          {/* thinking orb */}
          <g className="my-orb">
            <circle cx="152" cy="38" r="9" fill="#3be8ff" opacity="0.25" filter={url("soft")} />
            <circle cx="152" cy="38" r="4.5" fill="#3be8ff" />
            <circle cx="146" cy="55" r="2.2" fill="#3be8ff" opacity="0.7" />
            <circle cx="143" cy="63" r="1.4" fill="#3be8ff" opacity="0.5" />
          </g>
        </g>
      </g>
    </svg>
  );
});
