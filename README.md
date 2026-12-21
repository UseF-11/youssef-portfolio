# Youssef, AI Engineer: portfolio & Mini Youssef

**Live: [yossefwalid.vercel.app](https://yossefwalid.vercel.app)** · [العربية](https://yossefwalid.vercel.app/ar)

![The portfolio's home page, with Mini Youssef standing next to the portrait](website/public/projects/portfolio.webp)

A bilingual portfolio (English and Arabic) with an AI agent living in it. **Mini Youssef** walks
around the page, and answers questions about my projects, skills and certificates from my own
knowledge base, in English or Egyptian Arabic, with links to the sections he used.

## How it works

```
browser ──> website (Next.js on Vercel) ──> /api/agent ──secret token──> agent (FastAPI on Vercel)
                                                                           ├─ checks the question
                                                                           ├─ Neon pgvector: closest passages (Gemini embeddings)
                                                                           ├─ Gemini writes the answer, Groq models are the backup
                                                                           ├─ checks the reply
                                                                           └─ saves the exchange in Neon
```

- **RAG:** a Markdown knowledge base split into chunks, Gemini embeddings in Neon pgvector, and
  rewriting of follow-up questions. Arabic questions search the English knowledge directly.
- **Guardrails** before the model (attempts to change the rules or read the prompt) and after it
  (emails, links and numbers that aren't in the knowledge are removed).
- **Backup models:** Gemini first, then Groq, each with a time limit, all on free plans.
- **Website:** Next.js 16, React 19, TypeScript, Tailwind CSS 4 and Motion. Static pages, an
  Arabic version with a right-to-left layout, and reduced-motion support.

## Folders

| Folder | What |
| --- | --- |
| [`website/`](website/README.md) | The site: pages, Mini Youssef the avatar, the chat, and all content in `website/content` |
| [`agent/`](agent/README.md) | Mini Youssef's agent (Python): the code, its FastAPI server, a notebook, the knowledge base and the tests |

## Run it

The website, from this folder (Node.js 20.12 or newer):

```bash
npm install
npm run dev          # http://localhost:3000
```

It works without any keys; the chat then shows as offline. To run the agent too, follow
[agent/README.md](agent/README.md), then set `AGENT_URL=http://localhost:8000` in
`website/.env.local`.

## Deploy

Two Vercel projects from this one repository: the website with **Root Directory** `website`, and
the agent with `agent`. Steps: [website](website/README.md#deploying-to-vercel),
[agent](agent/README.md#deploy-to-vercel).
