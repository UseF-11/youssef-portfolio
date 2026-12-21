"""Saves what visitors ask Mini Youssef, and what it answered, in Neon's `messages` table.

One row per answered message. No name, IP address or browser details: only the text, the page the
visitor was on, and a random id that groups one chat's rows. The chat tells visitors it's saved.
Read them in Neon's console (Tables -> messages), or with:

    .\\.venv\\Scripts\\python messages.py
"""

import psycopg

from . import config
from .config import log
from .search import db


def setup_table() -> None:
    """Creates the `messages` table if needed. Safe to re-run (upload.py does)."""
    with psycopg.connect(config.NEON_URL, autocommit=True, connect_timeout=10) as setup:
        setup.execute("""
        create table if not exists messages (
          id            bigint generated always as identity primary key,
          created_at    timestamptz not null default now(),
          conversation  text,
          lang          text not null,
          page          text,
          question      text not null,
          reply         text not null,
          answered_by   text not null
        )""")
        setup.execute("create index if not exists messages_created_at on messages (created_at desc)")


def save(question: str, reply: str, lang: str, answered_by: str,
         conversation: str | None = None, page: str | None = None) -> None:
    """Adds one row. Never raises: a visitor gets their answer even when saving fails."""
    if not config.NEON_URL:
        return
    # NUL is the one character Postgres text can't hold.
    question, reply = question.replace("\0", ""), reply.replace("\0", "")
    try:
        db(connect_timeout=3).execute(
            "insert into messages (conversation, lang, page, question, reply, answered_by) values (%s, %s, %s, %s, %s, %s)",
            (conversation, lang, page, question, reply, answered_by),
        )
    except Exception as error:
        log.warning("could not save the message (%s)", type(error).__name__)


def latest(limit: int = 30) -> list[tuple]:
    """(created_at, conversation, page, question, reply, answered_by), newest first."""
    return db().execute(
        "select created_at, conversation, page, question, reply, answered_by from messages order by id desc limit %s",
        (limit,),
    ).fetchall()
