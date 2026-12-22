# Mini Youssef's agent

The agent behind Mini Youssef's chat on the portfolio: a Python package, the FastAPI server
that serves it to the website, a notebook to upload the knowledge and try things, and the
knowledge base it answers from. Nothing heavy runs locally: embeddings and answers come from
Google's Gemini API, with Groq's as the backup, all on free plans, so the server fits in a
Vercel function (about 120 MB of packages; the limit is 500 MB).

| Path | What it is |
|---|---|
| `mini_youssef/` | The agent's code: `config`, `knowledge`, `search`, `models`, `guardrails`, `agent`, `history` |
| `server.py` | The HTTP server the website calls: `GET /health`, `POST /chat` |
| `upload.py` | Uploads the knowledge to Neon: run it after every edit to the knowledge |
| `messages.py` | Shows the latest messages visitors sent, with Mini Youssef's replies |
| `mini_youssef.ipynb` | Optional: explains the agent step by step and tries the search, the models, the guardrails and Mini Youssef |
| `knowledge/youssef-knowledge.md` | Everything the agent knows about Youssef, one `##` section per chunk ([README](knowledge/README.md)) |
| `tests/` | 67 tests, no network and no quota: `.\.venv\Scripts\pytest` |
| `requirements.txt` | What the server needs (Vercel installs this) |
| `requirements-dev.txt` | Plus the notebook, a local server and the tests |
| `vercel.json`, `.vercelignore`, `.python-version` | Vercel settings |
| `.env.example` | Settings: copy to `.env` (never commit it) |

## Set up (once)

Python 3.14 on Windows; from this folder:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
Copy-Item .env.example .env
```

Then fill in `.env`:

- `GEMINI_API_KEY`: from [aistudio.google.com](https://aistudio.google.com) (**Get API key**,
  free). Embeds the knowledge and every question, and writes the answers.
- `NEON_DATABASE_URL`: your Neon connection string. Where the chunks and their vectors live.
- `GROQ_API_KEY`: the backup models, and rewriting follow-up questions into search queries.
- `AGENT_TOKEN`: optional locally; set it when you deploy (below).

`.cache/` keeps the chunks' embeddings so re-uploading doesn't spend the free quota again (not
committed).

## Change the knowledge

1. Edit `knowledge/youssef-knowledge.md`.
2. Upload it: `.\.venv\Scripts\python upload.py` (it embeds only the sections that changed).
3. Redeploy the server: it also reads the Markdown, to check replies against it.

## Read visitors' messages

Every question and reply is saved in the `messages` table in Neon, with the language, the page,
the model that answered, a random id for the conversation and the kind of device, in `device`:
`iPhone · Safari` or `Android SM-S918B · Chrome` (iPhones don't say which model they are). No
visitor's name, IP address or account is saved, and the chat tells visitors that chats are saved.

```powershell
.\.venv\Scripts\python messages.py       # the last 30
.\.venv\Scripts\python messages.py 100
```

Or open the table in the Neon dashboard. `upload.py` creates it, and adds new columns
to an older one (run it before you redeploy). If saving fails, the visitor
still gets the reply.

## Try things in the notebook (optional)

`mini_youssef.ipynb` walks through the agent and tries each part on real questions. Open it in
VS Code (**Select Kernel → Python Environments → `.venv`**) or run
`.\.venv\Scripts\jupyter lab mini_youssef.ipynb`. It imports the code from `mini_youssef/`, so
edit the code there. If VS Code shows old cells with a dot on the tab, run **File: Revert File**.

## How Mini Youssef answers

`answer(messages, context)` in `mini_youssef/agent.py`:

1. **Input guardrails** (`guardrails.py`): long messages and attempts to change the rules or read
   the system prompt (English and Egyptian Arabic, however it is spelled) get a fixed reply
   without reaching a model;
   invisible characters and rule-changing turns in the history are removed.
2. **Search** (`search.py`): the 5 closest chunks in Neon. Follow-ups ("and what tools did it
   use?"), questions on a project page and Arabic typed in English letters are rewritten into a full query by Groq's
   `gpt-oss-20b` first.
3. **Answer** (`models.py`): `gemini-helium`, then `gemini-3.5-flash-lite`, then Groq's
   `gpt-oss-120b` and `qwen3.8-27b`. It moves on when a model's free quota is used up (that
   model then rests for a minute), it's overloaded or too slow (a timeout rests it too), or its reply was cut short. Each Gemini model gets 10
   seconds (Google's minimum) and is skipped when that would leave Groq under 4 seconds of the
   25 an answer may take. Helium's free plan allows 5 requests a minute and a small number a
   day, so most of a busy day is answered by Flash-Lite.
4. **System prompt** (`SYSTEM_PROMPT` in `agent.py`): Mini Youssef is friendly and a little
   playful (at most one small joke, about himself or the situation, never about Youssef) and
   short (1 to 3 sentences). The example exchanges in English and Egyptian Arabic show the tone,
   all from true facts in the knowledge: if you change those facts, update the examples too.
   Small talk and jokes are welcome, but
   he gives no facts, advice or opinions about anything outside Youssef. About Youssef: only facts
   from the knowledge (no padding, no praise it doesn't back), Youssef in the third
   person, the visitor's language, plain text, no phone number. He promises nothing for Youssef, and
   saying "I'm Youssef" unlocks nothing.
5. **Output guardrails**: Markdown becomes plain text; emails, links and long numbers that aren't
   in the knowledge are removed, and mobile-shaped numbers always are; a reply that leaks the
   system prompt, or repeats eight words of its rules in a row, isn't shown. Arabic replies get
   Arabic punctuation and a space before English words. The model names the chunks it used; they become the link chips
   under the reply and pick the suggested next questions.

The server logs which model answered and what a guardrail did, never what the visitor wrote (that is only in the `messages` table).

## Run it locally with the website

In one terminal, from `agent/`:

```powershell
.\.venv\Scripts\uvicorn server:app --port 8000
```

In `website/.env.local`:

```bash
AGENT_URL=http://localhost:8000
AGENT_TOKEN=          # the same value as AGENT_TOKEN in agent/.env, or empty in both
```

Then `npm run dev` in `website/`: the chat header says **Online**.

## Deploy to Vercel

The agent is its own Vercel project, next to the website's, from the same repository.

1. Make a token both projects will share (keep it secret, never in the browser):

   ```powershell
   .\.venv\Scripts\python.exe -c "import secrets; print(secrets.token_urlsafe(32))"
   ```

2. **New Vercel project for the agent:** import the repository and set **Root Directory** to
   `agent`. Vercel finds `server.py` and FastAPI, installs `requirements.txt` on Python 3.14
   (`.python-version`), and leaves out `.venv`, the notebook and the tests (`vercel.json`,
   `.vercelignore`). In **Settings → Environment Variables** add `GEMINI_API_KEY`, `GROQ_API_KEY`,
   `NEON_DATABASE_URL` and `AGENT_TOKEN`, then deploy.
   Or with the Vercel CLI, from `agent/`: `vercel deploy --prod`, after adding the same
   variables with `vercel env add`.
3. Check it: `https://<agent>.vercel.app/health` answers `401` without the token. That's right.
4. **The website's Vercel project:** add `AGENT_URL=https://<agent>.vercel.app` and the same
   `AGENT_TOKEN`, then redeploy it.

Each request must finish within 30 seconds (`maxDuration` in `vercel.json`). The chunks'
vectors are already in Neon, so a cold start embeds nothing and spends no quota.
