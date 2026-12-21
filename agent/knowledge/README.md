# Knowledge base for Youssef's assistant

Everything the assistant should know about Youssef, split into chunks for embedding, written
in his own voice ("I'm Youssef…") so the assistant can answer as him.

`youssef-knowledge.md` is the source: one `##` section = one chunk, and the line under each
heading holds the chunk's `id` and `tags`. The notebook (`../mini_youssef.ipynb`, section 2)
reads it, embeds each chunk and upserts it into Neon.

Every fact comes from the CV, the portfolio's `website/content` files and the public Smilebot
repository (github.com/UseF-11/Dental_Agent: its README and `docs/`). Nothing is invented. When something changes (a new project, certificate or job), update the Markdown
and re-run the notebook from section 2.

Not in the file on purpose: the phone number, the start date (Youssef asked to leave it out),
the kind of role he's looking for and his career goals (not given yet), and the Gym Coach
project's year, role and tools (not given yet).

## Neon table

The notebook creates it. `vector(768)` matches `gemini-embedding-001` at 768 dimensions
(`EMBED_DIM` in the notebook). Another model or size needs `drop table knowledge` first.

```sql
create extension if not exists vector;

create table if not exists knowledge (
  id         text primary key,          -- the chunk id, e.g. project-smilebot-overview
  title      text not null,
  content    text not null,
  metadata   jsonb not null default '{}',
  embedding  vector(768) not null
);

-- similarity search: the closest chunks to a question's embedding
-- select id, title, content, 1 - (embedding <=> $1) as score
-- from knowledge order by embedding <=> $1 limit 4;
```

Using `id` as the primary key lets a re-run upsert (`insert … on conflict (id) do update`)
instead of adding duplicates.
