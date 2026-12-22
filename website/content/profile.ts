import type { Profile, SiteConfig } from "@/lib/types/content";

/**
 * ─── EDIT ME ────────────────────────────────────────────────────────────────
 * Everything about you lives here. Strings in [square brackets] are
 * placeholders and are rendered with a dashed "placeholder" style until you
 * replace them. Links with `href: null` render as non-clickable placeholders.
 * ────────────────────────────────────────────────────────────────────────────
 */

export const site: SiteConfig = {
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://yossefwalid.vercel.app",
  // Set to false before launch: hides every item flagged `sample: true`.
  showSampleContent: false,
  certificateFilterThreshold: 5,
};

export const profile: Profile = {
  name: "Youssef",
  avatarName: "Mini Youssef",
  title: "AI Engineer",
  headline: "I build LLM applications, RAG pipelines and AI agents.",
  intro:
    "Junior AI engineer working in Python, LangChain/LangGraph and Retrieval-Augmented Generation (RAG).",
  location: "Cairo, Egypt",
  availability: null,
  // View-only CV page; the PDF stays in /private and is not served.
  cvUrl: "/cv",
  cvPages: [{ src: "/resume/cv-page-1.webp", width: 1548, height: 2189 }],
  portrait: {
    src: "/avatars/youssef-portrait.jpg",
    alt: "Studio portrait of Youssef wearing clear-frame glasses and a dark knit quarter-zip",
    // Hero version: background removed (so the backlight sits behind the head) with
    // the photoreal visor built into the image.
    cutout: "/avatars/youssef-portrait-visor-hd.webp",
    cutoutLight: "/avatars/youssef-portrait-visor-light.webp",
    width: 896,
    height: 1200,
  },
  about: {
    summary: [
      "I'm Youssef, a junior AI engineer focused on building LLM-powered applications and AI agents with Python, LangChain/LangGraph and Retrieval-Augmented Generation (RAG).",
      "I built Smilebot, a bilingual dental clinic agent that books appointments and answers policy questions in Egyptian Arabic or English through a reranked RAG pipeline. I completed the AMIT AI Engineer for Developers program with a 98% grade.",
    ],
    // Black-and-white photo in the About card; it turns to colour on hover or tap.
    photo: {
      src: "/avatars/youssef-about.jpg",
      alt: "Portrait of Youssef in a black suit, white shirt and black tie, wearing clear-frame glasses",
      width: 1086,
      height: 1448,
    },
    education: [{ degree: "AI Engineer for Developers program, 98% grade", school: "AMIT", period: "2026" }],
    experienceSummary: "Junior AI engineer building LLM applications, RAG pipelines and AI agents.",
    interests: ["LLM applications", "RAG", "AI agents", "Prompt engineering", "AI workflow automation"],
    languages: ["Arabic (native)", "English (upper-intermediate, B2)"],
    careerGoals: "[Describe the role, team or mission you want to grow into next.]",
  },
  focusAreas: [
    {
      title: "LLM Applications",
      description: "Prompt engineering and LLM-powered apps, from the model call to the chat interface.",
    },
    {
      title: "RAG Pipelines",
      description: "Embeddings, vector search, query rewriting and reranking, so answers come from real sources.",
    },
    {
      title: "AI Agents",
      description: "LangGraph workflows with tool calling, safety checks and a human confirmation step.",
    },
  ],
  socials: [
    { kind: "email", label: "Email", href: "mailto:yossefwalid80@gmail.com", handle: "yossefwalid80@gmail.com" },
    {
      kind: "linkedin",
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/yossef-walid-bahtity-744b1a327",
      handle: "linkedin.com/in/yossef-walid-bahtity-744b1a327",
    },
    { kind: "github", label: "GitHub", href: "https://github.com/UseF-11", handle: "github.com/UseF-11" },
  ],
};

export const navItems = [
  { id: "about", label: "About" },
  { id: "work", label: "Work" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "certifications", label: "Certifications" },
  { id: "contact", label: "Contact" },
] as const;
