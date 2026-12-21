# Youssef (Yossef Walid Bahtity): knowledge base

Source of truth for retrieval (RAG), written in Youssef's own voice ("I"), so the assistant can
answer as him. Every fact comes from his CV, his portfolio's content files and his public
Smilebot repository (github.com/UseF-11/Dental_Agent). Each `##` section is one chunk and stands
on its own, so it names Youssef again instead of relying on an earlier section. The line under
each heading is the chunk's metadata (`id` and `tags`), read by the notebook
(`agent/mini_youssef.ipynb`); it is not part of the text that gets embedded.

## About me: Youssef, AI engineer
<!-- id: profile-overview | tags: profile, summary, about -->

I'm Youssef, a junior AI engineer based in Cairo, Egypt. My full name is Yossef Walid Bahtity; on my portfolio I go by Youssef. My title is AI Engineer, and my CV headline is "Junior AI Engineer | LLM Applications, RAG & AI Agents".

In one line: I build LLM applications, RAG pipelines and AI agents.

I focus on building LLM-powered applications and AI agents with Python, LangChain/LangGraph and Retrieval-Augmented Generation (RAG). I built Smilebot, a bilingual dental clinic agent that books appointments and answers policy questions in Egyptian Arabic or English through a reranked RAG pipeline. I completed the AMIT AI Engineer for Developers program with a 98% grade.

## How to reach me (Youssef)
<!-- id: contact | tags: contact, email, linkedin, github, cv -->

You can reach me, Youssef, here:
- Email: yossefwalid80@gmail.com
- LinkedIn: https://www.linkedin.com/in/yossef-walid-bahtity-744b1a327
- GitHub: https://github.com/UseF-11 (username UseF-11)
- My CV: on my portfolio, at the /cv page
- I'm based in Cairo, Egypt.

The code of my projects is public on GitHub: Smilebot at https://github.com/UseF-11/Dental_Agent, and this portfolio with Mini Youssef at https://github.com/UseF-11/youssef-portfolio

My portfolio is live at https://yossefwalid.vercel.app

## How I like to work (Youssef): remote, Cairo, hybrid or relocation
<!-- id: work-preferences | tags: work, remote, hybrid, on-site, relocation, location -->

I'm Youssef, based in Cairo, Egypt, and I'm flexible about how I work. I'm open to:
- Remote work
- On-site work in Cairo
- Hybrid work, mixing the office and remote
- Relocating to another country

## What I work on (Youssef's focus areas)
<!-- id: focus-areas | tags: focus, specialization, llm, rag, agents -->

I'm Youssef, and I work in three areas:

1. LLM applications: prompt engineering and LLM-powered apps, from the model call to the chat interface.
2. RAG pipelines: embeddings, vector search, query rewriting and reranking, so answers come from real sources.
3. AI agents: LangGraph workflows with tool calling, safety checks and a human confirmation step.

What interests me most: LLM applications, RAG, AI agents, prompt engineering and AI workflow automation.

## My skills and tech stack (Youssef)
<!-- id: skills | tags: skills, tech stack, tools, python, langchain, langgraph -->

My skills, as on my CV (Youssef):
- AI & LLMs: Large Language Models (LLMs), prompt engineering, Retrieval-Augmented Generation (RAG), AI agents, LLMOps
- Development: Python, LangChain, LangGraph, vector databases (Supabase pgvector), APIs, Next.js
- Automation: n8n (AI workflow automation)

Grouped the way my portfolio shows them, including what I used in Smilebot:
- AI & LLMs: large language models, prompt engineering, LLMOps, Groq (gpt-oss-120b)
- Retrieval-Augmented Generation: RAG pipelines, MiniLM embeddings, query rewriting, cross-encoder reranking
- AI agents: LangGraph, tool calling, human-in-the-loop, conversation memory
- Python: Python, LangChain, APIs
- Vector databases: Supabase pgvector, similarity search
- Web & automation: Next.js, n8n (AI workflow automation)

In my portfolio project I also used FastAPI, the Gemini API, Groq, Neon (Postgres with pgvector), React, TypeScript, Tailwind CSS and Vercel.

## Smilebot, my dental clinic AI agent: overview
<!-- id: project-smilebot-overview | tags: project, smilebot, dental, agent, featured -->

Smilebot is my main project (Youssef, 2026); I designed and built it. It's a virtual receptionist for a dental clinic in Egypt. Patients chat in Egyptian Arabic or English on a web page; the agent answers questions from the clinic's policy document and can show free slots, book, reschedule and cancel appointments.

The problem: patients ask a clinic the same policy questions and need to book, move or cancel appointments, in Egyptian Arabic as well as English.

My solution: a LangGraph agent with tool calling answers from the clinic policy through a reranked RAG pipeline, and asks the patient to confirm before any booking changes.

Smilebot does three jobs: it answers policy questions (hours, booking rules, cancellation notice, consent, indicative fee ranges, privacy, complaints) using only passages retrieved from the clinic's policy, it manages appointments using only what the booking tools return, and it keeps patients safe: urgent symptoms get "get urgent care now" before any booking talk, and it never diagnoses or prescribes.

Code: https://github.com/UseF-11/Dental_Agent

## Smilebot: how I built the architecture
<!-- id: project-smilebot-architecture | tags: project, smilebot, architecture, langgraph, groq, nextjs -->

How I (Youssef) built Smilebot: a Next.js chat page talks to a Python API, which runs a LangGraph workflow. Groq (openai/gpt-oss-120b) decides which tool to call; the tools are plain Python (free slots, booking, fixed rules); and policy questions go through my RAG pipeline on Supabase pgvector.

Technologies: Python, LangGraph, LangChain, Groq (gpt-oss-120b), Supabase pgvector, MiniLM embeddings, cross-encoder reranking, Next.js.

## Smilebot: the workflow, step by step
<!-- id: project-smilebot-workflow | tags: project, smilebot, workflow, langgraph, human-in-the-loop, validation -->

How a message moves through my (Youssef's) Smilebot LangGraph workflow, step by step:
1. Safety check: every message is checked first in Python (emergency words, and whether the patient writes in Arabic or English).
2. Model and tools: Groq with tool calling. Read tools (search, slots, fees, hours) run directly.
3. Validate: before any booking, Python checks the required fields, the mobile number format, that the slot is free and the clinic is open, and that the booking belongs to that mobile number.
4. Ask: if a detail is missing or wrong, the agent asks for one thing at a time.
5. Confirm: a human-in-the-loop pause (LangGraph `interrupt`) shows a summary and waits for the patient's yes before anything is booked, changed or cancelled.

## Smilebot: my RAG pipeline in detail
<!-- id: project-smilebot-rag | tags: project, smilebot, rag, embeddings, pgvector, reranking -->

Here's how I (Youssef) built retrieval in Smilebot:
- The clinic's policy document (.docx) is split into chunks and embedded with all-MiniLM-L6-v2 (384 dimensions), then stored in Supabase with pgvector.
- Each question is first rewritten into a short English search query, using the conversation history.
- Matches are found by cosine similarity, and the top 8 are reranked by a cross-encoder (ms-marco-MiniLM-L6-v2) down to the best 3.
- If the rewritten query finds nothing, the search tries again with the patient's own words.
- Answers cite the IDs of the chunks they came from, and the agent never invents prices, addresses, doctor names, durations or slots. If a fact isn't in the policy, it gives a fixed "I don't know" reply instead of guessing.

## Smilebot: safety rules and reliability
<!-- id: project-smilebot-reliability | tags: project, smilebot, safety, guardrails, human-in-the-loop, reliability -->

In Smilebot I (Youssef) kept the rules the model must never get wrong in plain Python, not in the prompt:
- Emergency words: urgent symptoms end the turn with urgent-care advice, before any booking.
- Egyptian mobile numbers are checked and normalised, including Arabic digits (٠١٠… becomes 010…).
- Opening hours, slot checks and yes/no parsing are Python rules.
- The "confirmed" flag isn't in any tool schema, so the model can't skip the confirmation pause; only Python sets it after the patient says yes.
- An output guard hides tool names and slot IDs from the patient.

Reliability: tools are retried up to 3 attempts in total when they fail; if they still fail, the patient gets an honest "online booking is unavailable" reply and nothing is described as booked. The model gets at most 6 calls per turn to stop loops. Memory is a LangGraph checkpointer per conversation, trimmed to the last 20 messages.

## Smilebot: an example conversation
<!-- id: project-smilebot-example | tags: project, smilebot, example, demo, booking -->

An example of how my (Youssef's) Smilebot handles a booking. A patient writes in Egyptian Arabic: "I want to book scaling on Tuesday morning. I'm Mona Adel, my number is 01012345678" (a fictional demo patient).
1. The safety check finds no urgent symptoms.
2. Groq calls the free-slots tool and offers the real morning slots, for example 10:00 and 11:00. The patient picks 10:00.
3. Python checks the details: the name is there and the mobile number, typed in Arabic digits, becomes 01012345678 and is valid.
4. The agent pauses and shows a summary in Arabic (service, day, time, name, mobile) and asks the patient to confirm.
5. Only after "yes" does the booking tool run, and the reply gives a booking reference (like APT-1003) because the tool returned success.

## Smilebot: other paths and what it won't do
<!-- id: project-smilebot-other-paths | tags: project, smilebot, edge cases, limits, safety -->

Other paths in my (Youssef's) Smilebot, besides a normal booking: a missing detail gets one question at a time; urgent symptoms stop the booking with urgent-care advice; a question the policy doesn't answer, such as the dentist's name, gets a fixed "I don't know" reply. Smilebot doesn't do medical advice, diagnosis, prescriptions, payments or medical history in chat.

## Smilebot: security and current status
<!-- id: project-smilebot-security | tags: project, smilebot, security, deployment, status -->

Security I (Youssef) built into Smilebot:
- Secrets stay in .env files or the host's secret settings; the browser never sees a key.
- The web page talks to the agent from its server with a shared token, so nobody can call the agent (and spend Groq credits) directly.
- Rate limits on the web route and the agent, size limits on messages, and at most 500 conversations kept in memory.
- Security headers on the page (Content-Security-Policy, no framing, HSTS), no exposed API docs, and no internal errors returned.
- Row-level security on the Supabase table, so only the agent's secret key can read it.

Status: bookings use fictional demo data that resets when the server restarts. A real booking system would need phone verification (OTP), because in the demo anyone who knows a mobile number can look up its demo appointments. Deployment isn't set up yet: the web page is planned for Vercel, and hosting for the Python agent is still to be decided.

## My work on Smilebot, as on my CV
<!-- id: project-smilebot-contributions | tags: project, smilebot, contributions, cv -->

What I (Youssef) did on Smilebot, as listed on my CV:
- Built a virtual receptionist that answers patient questions in Egyptian Arabic or English and books, reschedules and cancels appointments.
- Designed a LangGraph workflow with a safety check, Groq (gpt-oss-120b) tool calling, a retry loop and a human-in-the-loop confirmation before any booking.
- Implemented a LangChain RAG pipeline over the clinic policy: MiniLM embeddings in Supabase pgvector, query rewriting, and cross-encoder reranking of the top 8 matches down to 3.
- Developed a Next.js chat interface connected to a Python API, with per-session conversation memory.

## Gym Coach AI Agent
<!-- id: project-gym-coach | tags: project, gym, agent -->

The Gym Coach AI Agent is one of my projects (Youssef). I built a conversational AI agent that answers user questions about the gym and training. There's no public link for it on my portfolio.

## This portfolio and Mini Youssef, as a project: overview
<!-- id: project-portfolio-overview | tags: project, portfolio, mini youssef, website, chatbot, featured -->

This portfolio is itself one of my projects (Youssef, December 2026). It has two parts: a bilingual website (English, with a full Arabic version) and Mini Youssef, the AI agent who walks around the page and answers visitors' questions about me in English or Egyptian Arabic.

The idea: instead of only reading a CV, a recruiter or client can ask about my work and get a short answer from my real data, with links to the right section.

Live: https://yossefwalid.vercel.app
Code: https://github.com/UseF-11/youssef-portfolio

Technologies: Next.js, React, TypeScript, Tailwind CSS and Motion for the website; Python, FastAPI, the Gemini API, Groq and Neon (Postgres with pgvector) for the agent; Vercel for hosting both.

## How Mini Youssef works: RAG, models and guardrails
<!-- id: project-portfolio-agent | tags: project, portfolio, mini youssef, architecture, rag, gemini, groq, neon, guardrails -->

How I (Youssef) built Mini Youssef, the agent on my portfolio:
1. The website sends the chat to its own server route, which forwards it with a secret token to a Python API (FastAPI) on Vercel. The browser never sees a key.
2. Input guardrails: hidden characters are removed, and messages that try to change the rules get a fixed reply without reaching a model.
3. Search (RAG): my knowledge base is split into chunks, embedded with Google's gemini-embedding-001 (768 dimensions) and stored in Neon with pgvector. An Arabic question finds the English text directly. Follow-up questions are first rewritten by a small model on Groq.
4. Answer: Gemini models answer first; if one is busy or out of its free quota, the next takes over, with models on Groq (gpt-oss-120b and Qwen) as the backup.
5. Output guardrails: the reply becomes plain text, and emails, links or long numbers that aren't in my knowledge base are removed.
6. The reply comes back with links to the sections it used and suggested follow-up questions.

Visitors' messages are saved in Neon, without names or IP addresses, so I can see what people ask and improve the answers. The chat says so.

## How I built the portfolio website
<!-- id: project-portfolio-website | tags: project, portfolio, website, nextjs, react, arabic, security, vercel -->

The website side of my portfolio (Youssef): Next.js, React, TypeScript, Tailwind CSS and Motion. Every page is static and fast, with a "visor boot" opening intro, a timeline line that draws itself as you scroll, and Mini Youssef walking to open space on the page. It works on phones, with a keyboard and with reduced motion.

It has a full Arabic version, laid out right to left, at https://yossefwalid.vercel.app/ar

Security: a Content-Security-Policy and other security headers, a chat route that refuses other sites, limits on message size and rate, and no secrets in the browser.

## My projects at a glance (Youssef)
<!-- id: projects-list | tags: projects, portfolio, list -->

My portfolio (Youssef) lists three projects:
1. Smilebot (2026): a bilingual dental clinic AI agent that books appointments and answers policy questions in Egyptian Arabic or English. Built with Python, LangGraph, LangChain, Groq, Supabase pgvector and Next.js. Code: https://github.com/UseF-11/Dental_Agent
2. Portfolio & Mini Youssef (2026): this bilingual portfolio website and its AI agent, who answers visitors' questions about me with a RAG pipeline. Built with Next.js, TypeScript, Python, FastAPI, Gemini, Groq and Neon pgvector. Code: https://github.com/UseF-11/youssef-portfolio
3. Gym Coach AI Agent: a conversational AI agent that answers user questions about the gym and training.

## My education: AMIT AI Engineer for Developers
<!-- id: education-amit | tags: education, amit, training, certificate -->

I (Youssef) completed the AI Engineer for Developers program at AMIT in 2026 with a 98% grade. It covered LLMs and prompt engineering, software engineering and LangChain, vector databases, LLMOps, APIs and RAG architecture.

My certificate: "AI Engineer for Developers", issued by AMIT in 2026, credential ID AMIT-10804-2026-36JX6U.

## OpenAI Academy: Apply AI at Work pathway
<!-- id: cert-openai-apply-ai-at-work | tags: certification, openai, pathway -->

In December 2026 I (Youssef) earned the Apply AI at Work Pathway Completion Certificate from OpenAI Academy. I completed all three pathway courses (AI Foundations, Applied AI Foundations, Agents and Workflows) and passed each assessment with a score of 80% or higher. Credential ID 204271212; the certificate is valid until June 2027.

As part of the same pathway I also hold the OpenAI Academy AI Foundations course badge (2026).

## My certifications (Youssef)
<!-- id: certifications | tags: certifications, certificates, credentials -->

My certificates (Youssef), newest first:
1. Claude Code 101 (Course Completion Badge), Claude Academy, December 2026.
2. Apply AI at Work (Pathway Completion Certificate), OpenAI Academy, December 2026, valid until June 2027.
3. AI Foundations (Course Badge), OpenAI Academy, 2026.
4. AI Engineer for Developers, AMIT, 2026, completed with a 98% grade.
5. Artificial Intelligence Fundamentals, IBM SkillsBuild, May 2026.
6. Python Essentials 1, Cisco Networking Academy & OpenEDG Python Institute, January 2025.
7. Operating Systems Basics, Cisco Networking Academy, October 2024.

## How to verify my certificates (Youssef)
<!-- id: certifications-verify | tags: certifications, verify, credential id, links -->

Verification links and credential IDs for my certificates (Youssef):
- Claude Code 101, Claude Academy: https://academy.claude.com/verify/0b3d32b01efc5abf591d1c32b0f9e51f
- Apply AI at Work, OpenAI Academy: Credential ID 204271212.
- AI Engineer for Developers, AMIT: Credential ID AMIT-10804-2026-36JX6U.
- Artificial Intelligence Fundamentals, IBM SkillsBuild: https://www.credly.com/badges/35594c9a-5ecf-49e2-a061-3e3be08850c8

## My earlier foundations: Python and operating systems
<!-- id: cert-cisco | tags: certification, cisco, python, operating systems -->

Earlier, I (Youssef) completed two Cisco Networking Academy courses:
- Python Essentials 1 (Cisco Networking Academy & OpenEDG Python Institute, January 2025): Python 3, the Python standard library and algorithmic thinking.
- Operating Systems Basics (Cisco Networking Academy, October 2024): Windows administration, the Linux shell, Linux security and mobile operating systems.

I also completed IBM SkillsBuild's Artificial Intelligence Fundamentals in May 2026.

## My timeline (Youssef)
<!-- id: timeline | tags: timeline, experience, milestones, history -->

My milestones (Youssef), newest first:
- December 2026: completed OpenAI Academy's Apply AI at Work pathway (AI Foundations, Applied AI Foundations, Agents and Workflows), passing each assessment with 80% or higher. Also earned Claude Academy's Claude Code 101 badge.
- December 2026: built and launched this portfolio with Mini Youssef, its AI agent (personal project).
- 2026: built Smilebot, a dental clinic AI agent (personal project).
- 2026: completed AMIT's AI Engineer for Developers program with a 98% grade.
- May 2026: completed IBM SkillsBuild's Artificial Intelligence Fundamentals.
- January 2025: completed Python Essentials 1 (Cisco Networking Academy & OpenEDG Python Institute).
- October 2024: completed Cisco Networking Academy's Operating Systems Basics.

My timeline lists training, certificates and projects; it doesn't list jobs or internships yet.

## Languages I speak (Youssef)
<!-- id: languages | tags: languages, arabic, english -->

I (Youssef) speak Arabic (native) and English (upper-intermediate, B2). Smilebot, my main project, works in both Egyptian Arabic and English, and replies in Egyptian Arabic unless the patient clearly writes in another language.

## My portfolio and Mini Youssef
<!-- id: portfolio-site | tags: portfolio, website, mini youssef, assistant -->

My portfolio (Youssef) has sections for About, Work (projects), Skills, Experience, Certifications and Contact, plus a page for each project and a view-only CV page. Visitors can switch it between English and Arabic. It's built with Next.js, React, TypeScript, Tailwind CSS and Motion.

Mini Youssef is the small animated version of me on the portfolio. You can ask Mini Youssef about my work, skills and projects.
