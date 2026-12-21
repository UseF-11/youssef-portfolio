import type { ExperienceEntry } from "@/lib/types/content";

/**
 * ─── EXPERIENCE TIMELINE ────────────────────────────────────────────────────
 * Milestones from Youssef's CV, newest first.
 * Kinds: employment | internship | freelance | research | achievement
 * `end: null` means "Present"; set `end` equal to `start` for a single date.
 * Add jobs or internships here as they happen.
 * ────────────────────────────────────────────────────────────────────────────
 */

export const experience: ExperienceEntry[] = [
  {
    id: "portfolio",
    kind: "achievement",
    role: "Built this portfolio and Mini Youssef",
    organization: "Personal project",
    start: "2026-12",
    end: "2026-12",
    summary: "A site in English and Arabic with an AI agent that answers visitors' questions from my own knowledge base.",
    highlights: [
      "RAG with Gemini embeddings stored in Neon pgvector",
      "Guardrails around the model, with Groq as the backup for Gemini",
    ],
    technologies: ["Next.js", "Python", "FastAPI", "Gemini API", "Neon pgvector"],
    link: "https://github.com/UseF-11/youssef-portfolio",
  },
  {
    id: "openai-academy-pathway",
    kind: "achievement",
    role: "Apply AI at Work pathway",
    organization: "OpenAI Academy",
    start: "2026-12",
    end: "2026-12",
    summary:
      "Completed all three pathway courses (AI Foundations, Applied AI Foundations, Agents and Workflows), passing each assessment with a score of 80% or higher.",
    highlights: [],
  },
  {
    id: "smilebot",
    kind: "achievement",
    role: "Built Smilebot, a dental clinic AI agent",
    organization: "Personal project",
    start: "2026",
    end: "2026",
    summary:
      "A bilingual virtual receptionist that books appointments and answers policy questions through a reranked RAG pipeline.",
    highlights: [
      "LangGraph workflow with a safety check, tool calling and a human confirmation step",
      "RAG over the clinic policy with Supabase pgvector and cross-encoder reranking",
    ],
    technologies: ["Python", "LangGraph", "LangChain", "Supabase pgvector", "Next.js"],
    link: "https://github.com/UseF-11/Dental_Agent",
  },
  {
    id: "amit-ai-engineer",
    kind: "achievement",
    role: "AI Engineer for Developers program",
    organization: "AMIT",
    start: "2026",
    end: "2026",
    summary:
      "Completed with a 98% grade, covering LLMs and prompt engineering, LangChain, vector databases, LLMOps, APIs and RAG architecture.",
    highlights: [],
  },
  {
    id: "ibm-ai-fundamentals",
    kind: "achievement",
    role: "Artificial Intelligence Fundamentals",
    organization: "IBM SkillsBuild",
    start: "2026-05",
    end: "2026-05",
    summary: "Completed IBM SkillsBuild's Artificial Intelligence Fundamentals.",
    highlights: [],
  },
  {
    id: "python-essentials-1",
    kind: "achievement",
    role: "Python Essentials 1",
    organization: "Cisco Networking Academy & OpenEDG Python Institute",
    start: "2025-01",
    end: "2025-01",
    summary: "Completed Python Essentials 1.",
    highlights: [],
  },
];
