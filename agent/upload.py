"""Uploads the knowledge base to Neon: run it after every edit to knowledge/youssef-knowledge.md.

    .\\.venv\\Scripts\\python upload.py

It embeds the chunks (only the ones that changed since last time; the rest come from .cache/)
and upserts them into Neon's `knowledge` table, deleting rows for sections you removed. Then
redeploy the server, which also reads the Markdown to check replies against it.
"""

import sys

from mini_youssef import config, history, search
from mini_youssef.knowledge import CHUNKS


def main() -> int:
    missing = [name for name, ready in {"NEON_DATABASE_URL": config.NEON_URL, "GEMINI_API_KEY": config.gemini}.items() if not ready]
    if missing:
        print(f"Set {' and '.join(missing)} in agent/.env first.")
        return 1
    print(f"{len(CHUNKS)} chunks in {config.KNOWLEDGE_FILE.name}")
    upserted, removed = search.upload()
    history.setup_table()  # where the visitors' messages are saved
    rows = search.db().execute("select count(*) from knowledge").fetchone()[0]
    print(f"Upserted {upserted}, removed {removed}. Neon now has {rows} rows.")
    return 0


if __name__ == "__main__":
    import logging

    logging.basicConfig(level=logging.WARNING, format="%(message)s")
    logging.getLogger("mini_youssef").setLevel(logging.INFO)
    sys.exit(main())
