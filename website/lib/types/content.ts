/**
 * Typed content model for the whole portfolio.
 *
 * Every piece of copy, link and credential shown on the site lives in /content
 * and is typed here. UI components only render these structures.
 *
 * Placeholder convention
 * ──────────────────────
 * - Any string wrapped in square brackets, e.g. "[Your university]", is treated
 *   as a placeholder and rendered with a dashed "placeholder" style.
 * - Any list item with `sample: true` is example content. It is shown with a
 *   visible "Sample" tag while `site.showSampleContent` is true, and hidden
 *   entirely when it is false. Never ship sample items as real achievements.
 */

export type Placeholderable = string;

export interface Link {
  label: string;
  /** null = not provided yet. The UI renders a non-clickable placeholder. */
  href: string | null;
}

export interface SocialLink extends Link {
  kind: "email" | "linkedin" | "github" | "x" | "website" | "scholar" | "kaggle" | "huggingface";
  /** Short display value, e.g. "youssef@domain.com" or "@youssef". */
  handle?: string;
}

export interface SiteConfig {
  /** Public URL, used for metadata and sitemap. */
  url: string;
  /** When false, every item flagged `sample: true` is hidden from the site. */
  showSampleContent: boolean;
  /** Show category filters in the certificate gallery from this many items. */
  certificateFilterThreshold: number;
}

export interface Profile {
  name: string;
  /** Short name used by the avatar, e.g. "Mini Youssef". */
  avatarName: string;
  title: string;
  /** One-line professional headline shown under the hero name. */
  headline: Placeholderable;
  /** Hero paragraph. */
  intro: Placeholderable;
  location: Placeholderable;
  availability: Placeholderable | null;
  /** Page that shows the CV (view only), e.g. "/cv". null = no CV yet. */
  cvUrl: string | null;
  /** The CV rendered as images (one per page), shown on the CV page. */
  cvPages?: { src: string; width: number; height: number }[];
  portrait: {
    src: string;
    alt: string;
    width: number;
    height: number;
    /** Same photo with a transparent background, so the hero backlight shows behind the head. */
    cutout?: string;
    /** The same cut-out relit for the white look (its rim light matches the ember disc). */
    cutoutLight?: string;
  };
  about: {
    summary: Placeholderable[];
    /** Photo in the About card (shown in black and white, colour on hover or tap). Falls back to `portrait`. */
    photo?: { src: string; alt: string; width: number; height: number };
    education: { degree: Placeholderable; school: Placeholderable; period: Placeholderable; sample?: boolean }[];
    experienceSummary: Placeholderable;
    interests: string[];
    languages?: string[];
    /** Shown only once it's real (not a [placeholder]). */
    careerGoals: Placeholderable;
  };
  /** "What I build" pillars shown right after the hero. */
  focusAreas: { title: string; description: string }[];
  socials: SocialLink[];
}

export interface Project {
  slug: string;
  title: string;
  /** Short line for cards. */
  tagline: string;
  description: string;
  problem: string;
  solution: string;
  technologies: string[];
  architecture: {
    summary: string;
    /** Ordered pipeline stages rendered as a flow diagram. */
    stages: { label: string; detail: string }[];
  };
  contributions: string[];
  /** Only real, verifiable results. Leave empty rather than inventing numbers. */
  results: { value: string; label: string }[];
  githubUrl: string | null;
  liveUrl: string | null;
  /** Path under /public. null = generated cover art. */
  coverImage: string | null;
  year: string;
  role: string;
  featured: boolean;
  /** Accent hue for the generated cover (0–360). */
  hue: number;
  sample?: boolean;
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  /** ISO date, e.g. "2025-03". */
  issueDate: string;
  expirationDate: string | null;
  credentialId: string | null;
  verificationUrl: string | null;
  /** Image (png/jpg/webp/svg) or PDF under /public/certificates. */
  file: {
    type: "image" | "pdf";
    src: string;
    width?: number;
    height?: number;
    /** "badge": a small round/square badge, shown whole and centred instead of cropped to fill. */
    shape?: "certificate" | "badge";
  } | null;
  category: string;
  skills: string[];
  sample?: boolean;
}

export interface SkillCategory {
  id: string;
  name: string;
  description: string;
  /** Glyph id from components/ui/Icons (skill glyphs). */
  glyph: "ml" | "dl" | "genai" | "llm" | "agents" | "python" | "data" | "backend" | "deploy";
  skills: string[];
  /** true until you confirm these skills are yours. */
  sample?: boolean;
}

export type ExperienceKind = "employment" | "internship" | "freelance" | "research" | "achievement";

export interface ExperienceEntry {
  id: string;
  kind: ExperienceKind;
  role: string;
  organization: string;
  location?: string;
  start: string;
  /** null = present */
  end: string | null;
  summary: string;
  highlights: string[];
  technologies?: string[];
  link?: string | null;
  sample?: boolean;
}

export type AvatarPose = "idle" | "wave" | "point" | "cheer" | "think" | "talk";

export interface AvatarCue {
  /** Matches a `data-section` attribute on the page. */
  section: string;
  message: string;
  pose: AvatarPose;
  /** Vertical anchor of the avatar on desktop, 0 (top) – 1 (bottom). */
  y: number;
  /** How big he stands in this section on desktop (1 = normal, about 0.85–1.45). */
  scale?: number;
}

export interface AssistantContent {
  welcome: string;
  suggestions: string[];
  cues: AvatarCue[];
  /** Friendly lines Mini Youssef picks from when the visitor's cursor plays with him (desktop). */
  reactions: {
    /** The cursor comes near him. */
    greet: string[];
    /** The cursor rests on him. */
    hover: string[];
    /** The cursor wiggles over him. */
    tickle: string[];
  };
}
