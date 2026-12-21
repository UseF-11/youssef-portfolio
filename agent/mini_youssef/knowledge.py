"""The knowledge base: knowledge/youssef-knowledge.md, one chunk per `##` section. The line
under each heading holds the chunk's id and tags. After editing the Markdown, re-upload it
(notebook section 3) and restart the server or the notebook's kernel."""

import re
from pathlib import Path

from .config import KNOWLEDGE_FILE

META = re.compile(r"<!--\s*id:\s*([\w-]+)\s*\|\s*tags:\s*([^>]*?)\s*-->")


def load_chunks(path: Path = KNOWLEDGE_FILE) -> list[dict]:
    """One chunk per `##` section: {id, title, content, metadata}."""
    md = path.read_text(encoding="utf-8").replace("\r\n", "\n")
    chunks = []
    for block in re.split(r"^## ", md, flags=re.M)[1:]:  # text before the first ## is the file's header
        heading, _, rest = block.partition("\n")
        title = heading.strip()
        meta = META.search(rest)
        if not meta:
            raise ValueError(f'"{title}" has no <!-- id: ... | tags: ... --> line')
        body = rest.replace(meta.group(0), "", 1).strip()
        chunks.append({
            "id": meta.group(1),
            "title": title,
            # what gets embedded; the heading gives each chunk its own context
            "content": f"{title}\n\n{body}",
            "metadata": {
                "tags": [t.strip() for t in meta.group(2).split(",") if t.strip()],
                "person": "Youssef (Yossef Walid Bahtity)",
                "source": path.name,
            },
        })
    if not chunks:
        raise ValueError(f"No ## sections in {path}")
    ids = [c["id"] for c in chunks]
    duplicates = sorted({i for i in ids if ids.count(i) > 1})
    if duplicates:
        raise ValueError(f"Duplicate ids: {duplicates}")
    return chunks


CHUNKS = load_chunks()
