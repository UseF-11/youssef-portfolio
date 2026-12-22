"""Finding the chunks that answer a question.

- `embed`: Google's gemini-embedding-001 over its API (100+ languages, so an Egyptian Arabic
  question finds the English chunk). Chunks are embedded as RETRIEVAL_DOCUMENT and questions as
  RETRIEVAL_QUERY. Free tier: 100 texts a minute, and every text counts.
- `upload`: stores the chunks and their vectors in Neon's `knowledge` table.
- `retrieve`: the k closest chunks by cosine similarity, from Neon (or from memory without it).
- `retrieve_for_chat`: follow-up questions are rewritten by Groq first.
"""

import hashlib
import json
import re

import numpy as np
import psycopg
from google.genai import types
from pgvector.psycopg import register_vector
from psycopg.types.json import Jsonb

from . import config
from .config import EMBED_DIM, EMBED_MODEL, REWRITE_MODEL, ROOT, log
from .knowledge import CHUNKS

# ── Embeddings ────────────────────────────────────────────────────────────────


def embed(texts: list[str], task: str) -> np.ndarray:
    """One unit-length vector per text (rows). task: "RETRIEVAL_DOCUMENT" or "RETRIEVAL_QUERY"."""
    if config.gemini is None:
        raise RuntimeError("GEMINI_API_KEY isn't set")
    rows = []
    for start in range(0, len(texts), 100):  # at most 100 texts per request
        response = config.gemini.models.embed_content(
            model=EMBED_MODEL,
            contents=texts[start : start + 100],
            config=types.EmbedContentConfig(task_type=task, output_dimensionality=EMBED_DIM),
        )
        rows.extend(e.values for e in response.embeddings)
    vectors = np.asarray(rows, dtype=np.float32)
    # Below 3072 dimensions Gemini's vectors aren't unit length: normalize, so a dot product is
    # the cosine similarity.
    return vectors / np.linalg.norm(vectors, axis=1, keepdims=True)


CACHE_FILE = ROOT / ".cache" / "embeddings.json"  # not committed, not deployed


def embed_chunks(chunks: list[dict] = CHUNKS) -> np.ndarray:
    """The chunks' vectors. Reuses the ones cached in .cache/ for chunks whose text, model and
    size didn't change, so re-running the notebook doesn't spend the free quota again."""
    key = lambda c: hashlib.sha256(f"{EMBED_MODEL}|{EMBED_DIM}|{c['content']}".encode()).hexdigest()
    try:
        cache = json.loads(CACHE_FILE.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        cache = {}
    missing = [c for c in chunks if key(c) not in cache]
    if missing:
        for c, vector in zip(missing, embed([c["content"] for c in missing], "RETRIEVAL_DOCUMENT")):
            cache[key(c)] = vector.tolist()
        try:
            CACHE_FILE.parent.mkdir(exist_ok=True)
            CACHE_FILE.write_text(json.dumps({key(c): cache[key(c)] for c in chunks}), encoding="utf-8")
        except OSError:  # read-only files (a server): keep them in memory only
            pass
    log.info("%d chunks: %d from the cache, %d embedded now", len(chunks), len(chunks) - len(missing), len(missing))
    return np.asarray([cache[key(c)] for c in chunks], dtype=np.float32)


# ── Neon ──────────────────────────────────────────────────────────────────────

_conn: psycopg.Connection | None = None


def db(connect_timeout: int = 10) -> psycopg.Connection:
    """The Neon connection, reopened when it was closed or dropped (Neon closes idle ones)."""
    global _conn
    if _conn is None or _conn.closed or _conn.broken:
        _conn = psycopg.connect(config.NEON_URL, autocommit=True, connect_timeout=connect_timeout)
        register_vector(_conn)
    return _conn


def setup_table() -> None:
    """Creates the `knowledge` table if needed. Safe to re-run."""
    with psycopg.connect(config.NEON_URL, autocommit=True, connect_timeout=10) as setup:
        setup.execute("create extension if not exists vector")
        setup.execute(f"""
        create table if not exists knowledge (
          id         text primary key,
          title      text not null,
          content    text not null,
          metadata   jsonb not null default '{{}}',
          embedding  vector({EMBED_DIM}) not null
        )""")
        # A table made for another embedding size (an older setup) can't take these vectors.
        size = setup.execute("""select format_type(atttypid, atttypmod) from pg_attribute
                                where attrelid = 'knowledge'::regclass and attname = 'embedding'""").fetchone()[0]
        if size != f"vector({EMBED_DIM})":
            if setup.execute("select count(*) from knowledge").fetchone()[0]:
                raise RuntimeError(
                    f"knowledge.embedding is {size}, not vector({EMBED_DIM}): run `drop table knowledge` in Neon, then again"
                )
            setup.execute(f"alter table knowledge alter column embedding type vector({EMBED_DIM})")
            log.info("the empty table had %s: changed to vector(%d)", size, EMBED_DIM)


def upload(chunks: list[dict] = CHUNKS) -> tuple[int, int]:
    """Upserts the chunks with their vectors by id and deletes rows no longer in the Markdown,
    in one transaction. Returns (rows upserted, rows removed)."""
    if not config.NEON_URL:
        raise RuntimeError("NEON_DATABASE_URL isn't set")
    setup_table()
    vectors = embed_chunks(chunks)
    conn = db()
    with conn.transaction(), conn.cursor() as cur:
        cur.executemany(
            """insert into knowledge (id, title, content, metadata, embedding)
               values (%s, %s, %s, %s, %s)
               on conflict (id) do update set
                 title = excluded.title, content = excluded.content,
                 metadata = excluded.metadata, embedding = excluded.embedding""",
            [(c["id"], c["title"], c["content"], Jsonb(c["metadata"]), v) for c, v in zip(chunks, vectors)],
        )
        cur.execute("delete from knowledge where not (id = any(%s))", ([c["id"] for c in chunks],))
        removed = cur.rowcount
    return len(chunks), removed


# ── Search ────────────────────────────────────────────────────────────────────

_memory: np.ndarray | None = None  # the chunks' vectors, when Neon isn't set


def nearest(vector: np.ndarray, k: int = 5) -> list[dict]:
    """The k chunks closest to an embedded question: {id, title, content, score}, best first."""
    global _memory
    if config.NEON_URL:
        sql = """select id, title, content, 1 - (embedding <=> %s) as score
                 from knowledge order by embedding <=> %s limit %s"""
        try:
            rows = db().execute(sql, (vector, vector, k)).fetchall()
        except psycopg.OperationalError:  # the connection dropped: reconnect once
            rows = db().execute(sql, (vector, vector, k)).fetchall()
        return [{"id": r[0], "title": r[1], "content": r[2], "score": float(r[3])} for r in rows]
    if _memory is None:
        log.warning("NEON_DATABASE_URL isn't set: embedding the chunks to search in memory")
        _memory = embed_chunks()
    scores = _memory @ vector
    return [
        {"id": CHUNKS[i]["id"], "title": CHUNKS[i]["title"], "content": CHUNKS[i]["content"], "score": float(scores[i])}
        for i in np.argsort(-scores)[:k]
    ]


def retrieve(question: str, k: int = 5) -> list[dict]:
    """The k chunks closest to the question."""
    return nearest(embed([question], "RETRIEVAL_QUERY")[0], k)


# ── Query rewriting ───────────────────────────────────────────────────────────

REWRITE_PROMPT = """You turn the latest message a visitor sent to Youssef's portfolio assistant into one search query for Youssef's knowledge base.

The knowledge base is in English, written in Youssef's voice. It covers: his profile, contact details, how he likes to work, focus areas, skills and tools, his projects (Smilebot, a bilingual dental clinic AI agent, and a Gym Coach AI Agent), education (AMIT), certifications, timeline, languages, and his portfolio site with Mini Youssef.

Rules:
- Use the conversation, and the page the visitor is on, to resolve references such as "it", "that" or "this project".
- Write the query in English, whatever language the visitor used, Egyptian Arabic included, also when it is typed in English letters ("bysht8al fen").
- Use the words the knowledge base would use: project names, tools and topics.
- 5 to 15 words. Reply with the query only, no quotes or explanation."""


def rewrite_query(messages: list[dict], page: str = "") -> str:
    """The latest user message as a short English search query. Falls back to the message itself."""
    question = messages[-1]["content"]
    if config.groq_client is None:
        return question
    conversation = "\n".join(f"{m['role']}: {m['content'][:600]}" for m in messages[-6:])
    if page:
        conversation = f"(The visitor is on {page}.)\n{conversation}"
    try:
        response = config.groq_client.with_options(max_retries=0).chat.completions.create(
            model=REWRITE_MODEL,
            messages=[{"role": "system", "content": REWRITE_PROMPT}, {"role": "user", "content": conversation}],
            temperature=0,
            reasoning_effort="low",
            include_reasoning=False,
            max_completion_tokens=400,  # gpt-oss reasons first; this covers reasoning + query
            timeout=8,
        )
        query = (response.choices[0].message.content or "").strip().strip('"').strip()
    except Exception as error:  # network, rate limit, bad key: search with the original words
        log.warning("query rewrite failed (%s); searching with the original words", type(error).__name__)
        return question
    return query[:300] or question


# Egyptian Arabic typed in English letters ("youssef bysht8al fen?", "3ando shehadat eh"): digits stand for
# letters inside words. Something like "GPT4" matches too, which only costs one rewrite.
FRANCO = re.compile(r"\b(?:[a-z]*[2375689][a-z]{2,}|[a-z]{2,}[2375689][a-z]*|ezz?ay\w*|e+h|fe+n|msh|mesh|leh|kam|bta3\w*)\b", re.I)


def retrieve_for_chat(messages: list[dict], k: int = 5, page: str = "") -> tuple[str, list[dict]]:
    """Searches for the latest message. A follow-up (there's earlier conversation) or a question
    asked on a project page or in Arabic typed in English letters is rewritten first, then searched with both the rewrite and the
    original words, taking the results in turns, the rewrite first (scores from two different
    queries don't compare). A first question on its own is searched as written: Gemini already
    matches Egyptian Arabic to the English chunks. Returns (query, k hits)."""
    question = messages[-1]["content"]
    query = rewrite_query(messages, page) if len(messages) > 1 or page or FRANCO.search(question) else question
    texts = [query] if query == question else [query, question]
    results = [nearest(vector, k) for vector in embed(texts, "RETRIEVAL_QUERY")]
    merged: dict[str, dict] = {}
    for rank in range(k):
        for hits in results:
            if rank < len(hits):
                merged.setdefault(hits[rank]["id"], hits[rank])
    return query, list(merged.values())[:k]
