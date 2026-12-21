import type { Project } from "@/lib/types/content";
import { site } from "./profile";

/**
 * ─── PROJECTS ───────────────────────────────────────────────────────────────
 * From Youssef's CV and GitHub (github.com/UseF-11).
 *
 * - `slug` becomes the URL: /projects/<slug>
 * - `coverImage`: put an image in /public/projects and reference it,
 *   e.g. "/projects/smilebot.webp". Leave null for generated cover art.
 * - `results`: only real, measurable outcomes. Leave [] if you have none
 *   (the Results block is hidden then).
 * - Leave `problem` / `solution` as "" and `architecture.stages` as [] to hide
 *   those blocks until you have the details.
 * - `featured: true` projects get the large showcase cards.
 * ────────────────────────────────────────────────────────────────────────────
 */

export const projects: Project[] = [
  {
    slug: "smilebot-dental-agent",
    title: "Smilebot",
    tagline: "Dental clinic AI agent that books appointments and answers policy questions in Egyptian Arabic or English.",
    description:
      "A virtual receptionist for a dental clinic in Egypt. Patients chat in Egyptian Arabic or English; the agent answers from the clinic's policy and books, reschedules and cancels appointments.",
    problem:
      "Patients ask a clinic the same policy questions and need to book, move or cancel appointments, in Egyptian Arabic as well as English.",
    solution:
      "A LangGraph agent with tool calling answers from the clinic policy through a reranked RAG pipeline, and asks the patient to confirm before any booking changes.",
    technologies: [
      "Python",
      "LangGraph",
      "LangChain",
      "Groq (gpt-oss-120b)",
      "Supabase pgvector",
      "MiniLM embeddings",
      "Cross-encoder reranking",
      "Next.js",
    ],
    architecture: {
      summary:
        "A Next.js chat page talks to a Python API that runs a LangGraph workflow: a safety check, a Groq model with tool calling, and policy search over Supabase pgvector. Each session keeps its own conversation memory.",
      stages: [
        { label: "Safety check", detail: "Every message is checked first" },
        { label: "Model + tools", detail: "Groq tool calling with a retry loop" },
        { label: "Policy search", detail: "Query rewrite, MiniLM in pgvector, rerank top 8 to 3" },
        { label: "Confirm", detail: "Human-in-the-loop before any booking" },
      ],
    },
    contributions: [
      "Built a virtual receptionist that answers patient questions in Egyptian Arabic or English and books, reschedules and cancels appointments.",
      "Designed a LangGraph workflow with a safety check, Groq (gpt-oss-120b) tool calling, a retry loop and a human-in-the-loop confirmation before any booking.",
      "Implemented a LangChain RAG pipeline over the clinic policy: MiniLM embeddings in Supabase pgvector, query rewriting, and cross-encoder reranking of the top 8 matches down to 3.",
      "Developed a Next.js chat interface connected to a Python API, with per-session conversation memory.",
    ],
    results: [],
    githubUrl: "https://github.com/UseF-11/Dental_Agent",
    liveUrl: null,
    // the real chat screen, framed on the site's background (public/projects/smilebot.webp)
    coverImage: "/projects/smilebot.webp",
    year: "2026",
    role: "Designed & built",
    featured: true,
    hue: 24,
  },
  {
    slug: "portfolio-mini-youssef",
    title: "Portfolio & Mini Youssef",
    tagline: "The site you're on, with an AI agent who walks around the page and answers questions about me in English or Arabic.",
    description:
      "A bilingual portfolio with an AI agent living in it. Ask Mini Youssef about my projects, skills or certificates, and he answers from my own knowledge base, with links to the sections he used.",
    problem:
      "A CV only answers the questions it expected. Visitors want a quick answer to their own question, in their own language.",
    solution:
      "A Python RAG agent that answers only from my real data, with guardrails before and after the model, and backup models so he keeps answering when one runs out of its free quota.",
    technologies: ["Next.js", "Python", "FastAPI", "Gemini API", "Neon pgvector", "Groq", "TypeScript", "Tailwind CSS", "Motion", "Vercel"],
    architecture: {
      summary:
        "The website sends the chat to its own server route, which forwards it to a FastAPI service on Vercel with a secret token. The agent finds the closest passages in Neon pgvector, a Gemini model writes the answer, and Groq models take over when Gemini isn't available.",
      stages: [
        { label: "Check the question", detail: "Messages that try to change the rules never reach a model" },
        { label: "Search", detail: "Gemini embeddings in Neon pgvector, Arabic questions included" },
        { label: "Answer", detail: "Gemini first, Groq as the backup" },
        { label: "Check the reply", detail: "Unknown emails, links and numbers are removed" },
      ],
    },
    contributions: [
      "Built the RAG pipeline: a knowledge base split into chunks, Gemini embeddings stored in Neon pgvector, and rewriting of follow-up questions.",
      "Added input and output guardrails, so the agent doesn't invent contact details or reveal its instructions.",
      "Chained Gemini and Groq models with a time limit for each, so the agent still answers when one is down.",
      "Developed the website with Next.js and TypeScript in English and Arabic, with static pages and an animated guide.",
    ],
    results: [],
    githubUrl: "https://github.com/UseF-11/youssef-portfolio",
    liveUrl: site.url,
    coverImage: "/projects/portfolio.webp",
    year: "2026",
    role: "Designed & built",
    featured: true,
    hue: 24,
  },
  {
    slug: "gym-coach-ai-agent",
    title: "Gym Coach AI Agent",
    tagline: "Conversational AI agent that answers questions about the gym and training.",
    description: "A conversational AI agent that answers user questions about the gym and training.",
    problem: "",
    solution: "",
    technologies: ["AI agent"],
    architecture: { summary: "", stages: [] },
    contributions: ["Built a conversational AI agent that answers user questions about the gym and training."],
    results: [],
    githubUrl: null,
    liveUrl: null,
    coverImage: null,
    year: "[Year]",
    role: "[Your role]",
    featured: false,
    hue: 24,
  },
];
