import type { SVGProps } from "react";
import type { SkillCategory } from "@/lib/types/content";

type P = SVGProps<SVGSVGElement>;
const base = (p: P): P => ({
  width: 18,
  height: 18,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  focusable: false,
  ...p,
});

// Icons that point sideways: mirrored on right-to-left pages.
const directional = (p: P): P => ({ ...base(p), className: `rtl:-scale-x-100 ${p.className ?? ""}`.trim() });

export const ArrowUpRight = (p: P) => (<svg {...directional(p)}><path d="M7 17 17 7M8 7h9v9" /></svg>);
export const ArrowRight = (p: P) => (<svg {...directional(p)}><path d="M5 12h14M13 6l6 6-6 6" /></svg>);
export const ArrowLeft = (p: P) => (<svg {...directional(p)}><path d="M19 12H5M11 6l-6 6 6 6" /></svg>);
export const ArrowDown = (p: P) => (<svg {...base(p)}><path d="M12 5v14M6 13l6 6 6-6" /></svg>);
export const Download = (p: P) => (<svg {...base(p)}><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></svg>);
export const Close = (p: P) => (<svg {...base(p)}><path d="M6 6l12 12M18 6 6 18" /></svg>);
export const Minus = (p: P) => (<svg {...base(p)}><path d="M6 12h12" /></svg>);
export const Send = (p: P) => (<svg {...directional(p)}><path d="M5 12 20 4l-4 16-4-6.5L5 12Z" /><path d="m12 13.5 8-9.5" /></svg>);
export const Trash = (p: P) => (<svg {...base(p)}><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13" /></svg>);
export const Chat = (p: P) => (<svg {...base(p)}><path d="M4 5.5h16v10H9l-5 4v-14Z" /><path d="M8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01" strokeWidth={2.4} /></svg>);
export const Sparkle = (p: P) => (<svg {...base(p)}><path d="M12 3c.6 4.2 2.8 6.4 7 7-4.2.6-6.4 2.8-7 7-.6-4.2-2.8-6.4-7-7 4.2-.6 6.4-2.8 7-7Z" /></svg>);
export const ChevronLeft = (p: P) => (<svg {...directional(p)}><path d="m15 5-7 7 7 7" /></svg>);
export const ChevronRight = (p: P) => (<svg {...directional(p)}><path d="m9 5 7 7-7 7" /></svg>);
export const ZoomIn = (p: P) => (<svg {...base(p)}><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.4-4.4M11 8v6M8 11h6" /></svg>);
export const ZoomOut = (p: P) => (<svg {...base(p)}><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.4-4.4M8 11h6" /></svg>);
export const FileText = (p: P) => (<svg {...base(p)}><path d="M6 3h8l4 4v14H6V3Z" /><path d="M14 3v4h4M9 12h6M9 16h6" /></svg>);
export const ShieldCheck = (p: P) => (<svg {...base(p)}><path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6l-7-3Z" /><path d="m9 12 2 2 4-4" /></svg>);
export const Eye = (p: P) => (<svg {...base(p)}><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" /><circle cx="12" cy="12" r="3" /></svg>);
export const EyeOff = (p: P) => (<svg {...base(p)}><path d="M4 4l16 16M10.6 6A9.7 9.7 0 0 1 12 5.5C18 5.5 21.5 12 21.5 12a17 17 0 0 1-2.9 3.7M6.4 7.4C3.9 9.1 2.5 12 2.5 12S6 18.5 12 18.5c1.5 0 2.9-.4 4.1-1" /></svg>);
export const Refresh = (p: P) => (<svg {...base(p)}><path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6" /></svg>);
export const Sun = (p: P) => (<svg {...base(p)}><circle cx="12" cy="12" r="4" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" /></svg>);
export const Moon = (p: P) => (<svg {...base(p)}><path d="M20 14.5A8.2 8.2 0 0 1 9.5 4a8.2 8.2 0 1 0 10.5 10.5Z" /></svg>);
export const MapPin = (p: P) => (<svg {...base(p)}><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" /><circle cx="12" cy="10" r="2.3" /></svg>);

export const Mail = (p: P) => (<svg {...base(p)}><rect x="3.5" y="5.5" width="17" height="13" rx="2" /><path d="m4 7 8 6 8-6" /></svg>);
export const Github = (p: P) => (
  <svg {...base({ ...p, fill: "currentColor", stroke: "none" })}>
    <path d="M12 2.5a9.5 9.5 0 0 0-3 18.5c.5.1.6-.2.6-.5v-1.7c-2.6.6-3.2-1.2-3.2-1.2-.4-1.1-1-1.4-1-1.4-.9-.6 0-.6 0-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1 2.9.8.1-.6.3-1 .6-1.3-2.1-.2-4.3-1-4.3-4.7 0-1 .4-1.9 1-2.6-.1-.2-.4-1.2.1-2.5 0 0 .8-.3 2.6 1a9 9 0 0 1 4.8 0c1.8-1.3 2.6-1 2.6-1 .5 1.3.2 2.3.1 2.5.6.7 1 1.6 1 2.6 0 3.7-2.2 4.5-4.3 4.7.3.3.6.9.6 1.8v2.7c0 .3.2.6.7.5A9.5 9.5 0 0 0 12 2.5Z" />
  </svg>
);
export const Linkedin = (p: P) => (
  <svg {...base({ ...p, fill: "currentColor", stroke: "none" })}>
    <path d="M5.3 8.8h3v10h-3v-10Zm1.5-4.8a1.7 1.7 0 1 1 0 3.5 1.7 1.7 0 0 1 0-3.5Zm3.4 4.8H13v1.4c.4-.8 1.5-1.6 3-1.6 3.2 0 3.8 2.1 3.8 4.8v5.4h-3v-4.8c0-1.2 0-2.6-1.6-2.6s-1.9 1.2-1.9 2.5v4.9h-3v-10Z" />
  </svg>
);

export const SocialIcon = ({ kind, ...p }: P & { kind: string }) => {
  if (kind === "email") return <Mail {...p} />;
  if (kind === "github") return <Github {...p} />;
  if (kind === "linkedin") return <Linkedin {...p} />;
  return <ArrowUpRight {...p} />;
};

/** Neural "Y" monogram used as the site mark. */
export const Monogram = (p: P) => (
  <svg viewBox="0 0 24 24" width={18} height={18} aria-hidden focusable={false} {...p}>
    <path d="M5.5 5 12 12.5 18.5 5M12 12.5V20" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" />
    <circle cx="5.5" cy="5" r="2.1" fill="currentColor" />
    <circle cx="18.5" cy="5" r="2.1" fill="currentColor" />
    <circle cx="12" cy="20" r="2.1" fill="currentColor" />
    <circle cx="12" cy="12.5" r="1.6" fill="#ff8a3d" />
  </svg>
);

/** Line glyphs for skill categories. */
export function SkillGlyph({ glyph, ...p }: P & { glyph: SkillCategory["glyph"] }) {
  const g = base({ width: 28, height: 28, strokeWidth: 1.3, ...p });
  switch (glyph) {
    case "ml":
      return (<svg {...g}><path d="M4 19 9 12l4 3 7-10" /><circle cx="9" cy="12" r="1.4" /><circle cx="13" cy="15" r="1.4" /><circle cx="20" cy="5" r="1.4" /><path d="M4 4v16h16" opacity=".5" /></svg>);
    case "dl":
      return (<svg {...g}><circle cx="5" cy="7" r="1.6" /><circle cx="5" cy="17" r="1.6" /><circle cx="12" cy="5" r="1.6" /><circle cx="12" cy="12" r="1.6" /><circle cx="12" cy="19" r="1.6" /><circle cx="19" cy="12" r="1.6" /><path d="M6.5 7 10.5 5M6.5 7l4 5M6.5 17l4-5M6.5 17l4 2M13.5 5l4 7M13.5 12h4M13.5 19l4-7" opacity=".7" /></svg>);
    case "genai":
      return (<svg {...g}><path d="M12 3c.6 4.2 2.8 6.4 7 7-4.2.6-6.4 2.8-7 7-.6-4.2-2.8-6.4-7-7 4.2-.6 6.4-2.8 7-7Z" /><path d="M19 16.5c.2 1.4.9 2.1 2.3 2.3-1.4.2-2.1.9-2.3 2.3-.2-1.4-.9-2.1-2.3-2.3 1.4-.2 2.1-.9 2.3-2.3Z" /></svg>);
    case "llm":
      return (<svg {...g}><path d="M4 5h16v11H10l-4 3.5V16H4V5Z" /><path d="M8 9h8M8 12.5h5" /></svg>);
    case "agents":
      return (<svg {...g}><rect x="7" y="8" width="10" height="9" rx="3" /><path d="M12 8V5M12 4h.01M10 12h.01M14 12h.01M4 12h3M17 12h3" /><path d="M10 15h4" /></svg>);
    case "python":
      return (<svg {...g}><path d="M12 3.5c-3 0-4.5 1-4.5 3V9h5v1H5.5C3.8 10 3 11.5 3 13.5S3.8 17 5.5 17h2v-2.5c0-1.4 1-2.5 2.5-2.5h4.5c1.4 0 2.5-1 2.5-2.5V6.5c0-2-1.5-3-5-3Z" /><path d="M12 20.5c3 0 4.5-1 4.5-3V15h-5v-1h7c1.7 0 2.5-1.5 2.5-3.5S20.2 7 18.5 7h-2" opacity=".6" /><circle cx="10" cy="6" r=".6" /></svg>);
    case "data":
      return (<svg {...g}><ellipse cx="12" cy="6" rx="7" ry="2.5" /><path d="M5 6v6c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6M5 12v6c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-6" /></svg>);
    case "backend":
      return (<svg {...g}><rect x="4" y="4" width="16" height="6" rx="1.5" /><rect x="4" y="14" width="16" height="6" rx="1.5" /><path d="M8 7h.01M8 17h.01M12 10v4" /></svg>);
    case "deploy":
      return (<svg {...g}><path d="M12 3c3 2 4.5 5 4.5 8.5L14 15h-4l-2.5-3.5C7.5 8 9 5 12 3Z" /><circle cx="12" cy="9" r="1.6" /><path d="M10 15l-2 4 3-1.5M14 15l2 4-3-1.5" /></svg>);
  }
}
