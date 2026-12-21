"""Settings and API clients, read once from the environment: agent/.env on your machine, the
project's Environment Variables on Vercel."""

import logging
import os
from pathlib import Path

from dotenv import load_dotenv
from google import genai
from groq import Groq

ROOT = Path(__file__).resolve().parent.parent  # agent/
load_dotenv(ROOT / ".env")  # does nothing when the file isn't there (on Vercel)

log = logging.getLogger("mini_youssef")

KNOWLEDGE_FILE = ROOT / "knowledge" / "youssef-knowledge.md"
EMBED_MODEL = "gemini-embedding-001"  # Google, free tier
EMBED_DIM = 768  # must match vector(N) in the Neon table
# On Groq. Each model has its own daily request limit, so the rewrite runs on the small model
# and leaves the big one's quota for answers.
REWRITE_MODEL = "openai/gpt-oss-20b"


def _env(name: str) -> str:
    return os.getenv(name, "").strip()


NEON_URL = _env("NEON_DATABASE_URL")
GEMINI_KEY = _env("GEMINI_API_KEY")
GROQ_KEY = _env("GROQ_API_KEY")
# The website sends "Authorization: Bearer <AGENT_TOKEN>". When it's set, /chat refuses other
# callers, so nobody else can spend your free quotas through the deployed agent.
AGENT_TOKEN = _env("AGENT_TOKEN")

gemini = genai.Client(api_key=GEMINI_KEY) if GEMINI_KEY else None
groq_client = Groq(api_key=GROQ_KEY) if GROQ_KEY else None


def status() -> dict[str, bool]:
    """Which services are configured."""
    return {"gemini": gemini is not None, "groq": groq_client is not None, "neon": bool(NEON_URL)}
