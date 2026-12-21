import type { SkillCategory } from "@/lib/types/content";

/**
 * ─── SKILLS ─────────────────────────────────────────────────────────────────
 * From Youssef's CV and his projects. No proficiency percentages, on purpose.
 * Glyph options: ml | dl | genai | llm | agents | python | data | backend | deploy
 * ────────────────────────────────────────────────────────────────────────────
 */

export const skillCategories: SkillCategory[] = [
  {
    id: "llm",
    name: "AI & LLMs",
    description: "Building on large language models, from the prompt to running them reliably.",
    glyph: "llm",
    skills: ["Large Language Models", "Prompt engineering", "LLMOps", "Groq (gpt-oss-120b)"],
  },
  {
    id: "rag",
    name: "Retrieval-Augmented Generation",
    description: "Answers grounded in real documents, not guesses.",
    glyph: "genai",
    skills: ["RAG pipelines", "MiniLM embeddings", "Query rewriting", "Cross-encoder reranking"],
  },
  {
    id: "agents",
    name: "AI Agents",
    description: "Agents that use tools, check themselves and ask before acting.",
    glyph: "agents",
    skills: ["LangGraph", "Tool calling", "Human-in-the-loop", "Conversation memory"],
  },
  {
    id: "python",
    name: "Python",
    description: "The language behind the agents and the APIs they run on.",
    glyph: "python",
    skills: ["Python", "LangChain", "FastAPI", "APIs"],
  },
  {
    id: "vector",
    name: "Vector Databases",
    description: "Storing and searching embeddings for retrieval.",
    glyph: "data",
    skills: ["Supabase pgvector", "Neon pgvector", "Similarity search"],
  },
  {
    id: "web",
    name: "Web & Automation",
    description: "Chat interfaces and AI workflows people can actually use.",
    glyph: "backend",
    skills: ["Next.js", "n8n (AI workflow automation)"],
  },
];
