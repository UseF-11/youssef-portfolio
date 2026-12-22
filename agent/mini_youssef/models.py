"""The models that write Mini Youssef's answers: Gemini first, Groq as the backup.

`llm()` tries ANSWER_MODELS in order and moves to the next when a model's free quota is used up
(429), it's overloaded (5xx), too slow (TIMEOUT), unreachable or answers empty. Every model has its own
free quota, so each backup adds capacity, and Groq is another company: it still answers when
Google is down. gemini-helium's free limit is 5 requests a minute, so busy minutes go to the
backups without the visitor noticing.
"""

import re
import time

import groq
import httpx
from google.genai import errors as gemini_errors
from google.genai import types

from . import config
from .config import log

# (provider, model), tried in this order.
ANSWER_MODELS = [
    ("gemini", "gemini-helium"),          # Google's newest free model: the best answers
    ("gemini", "gemini-3.5-flash-lite"),  # Google, fast and light, a separate quota
    ("groq", "openai/gpt-oss-120b"),      # Groq: another company, other quotas
    ("groq", "qwen/qwen3.8-27b"),
]
# Seconds one model may take before the next is asked. Google refuses a limit under 10 s.
TIMEOUT = {"gemini": 10, "groq": 8}
# A model isn't asked if it could leave less than this for the other company's models, so when
# Gemini is slow Groq still answers within the answer's 25 s budget (agent.py).
RESERVE = 4
# After a 429 (free quota used up, per minute or per day) or a timeout the model is skipped this long, so
# each message doesn't wait on a request that will be refused again.
COOLDOWN = 60
_resting: dict[str, float] = {}  # model -> time.monotonic() when it may be asked again

# How much each model thinks before answering: a little, to keep replies fast. (flash-lite was on
# MINIMAL: about a second faster, but its Arabic had misspelt and invented words.)
GEMINI_THINKING = {"gemini-helium": "LOW", "gemini-3.5-flash-lite": "LOW"}
GEMINI_THINKING_ROOM = 1024  # tokens on top of the reply's, so thinking doesn't cut the reply short
GROQ_OPTIONS = {
    "openai/gpt-oss-120b": {"reasoning_effort": "low", "include_reasoning": False},
    "openai/gpt-oss-20b": {"reasoning_effort": "low", "include_reasoning": False},
    "qwen/qwen3.8-27b": {"reasoning_format": "hidden"},
}
THINKING = re.compile(r"<think>.*?</think>", re.S)  # in case a model still writes its thinking inline
GEMINI_BLOCKED = {"SAFETY", "PROHIBITED_CONTENT", "BLOCKLIST", "SPII", "JAILBREAK", "MODEL_ARMOR"}


class Refused(Exception):
    """A model's own safety filter blocked the conversation. No other model is asked."""


def _ask_gemini(model: str, system: str, messages: list[dict], timeout: float, max_tokens: int) -> str:
    response = config.gemini.models.generate_content(
        model=model,
        contents=[
            types.Content(role="model" if m["role"] == "assistant" else "user", parts=[types.Part(text=m["content"])])
            for m in messages
        ],
        config=types.GenerateContentConfig(
            system_instruction=system,
            max_output_tokens=max_tokens + GEMINI_THINKING_ROOM,  # thinking counts too
            thinking_config=types.ThinkingConfig(thinking_level=GEMINI_THINKING.get(model, "LOW")),
            http_options=types.HttpOptions(timeout=int(timeout * 1000)),
        ),
    )
    feedback = response.prompt_feedback
    if feedback and feedback.block_reason:
        raise Refused(f"{model}: {feedback.block_reason.name}")
    candidate = response.candidates[0] if response.candidates else None
    if candidate and candidate.finish_reason and candidate.finish_reason.name in GEMINI_BLOCKED:
        raise Refused(f"{model}: {candidate.finish_reason.name}")
    if candidate and candidate.finish_reason and candidate.finish_reason.name == "MAX_TOKENS":
        return ""  # cut in the middle of a sentence: let the next model answer
    return response.text or ""


def _ask_groq(model: str, system: str, messages: list[dict], timeout: float, max_tokens: int) -> str:
    response = config.groq_client.with_options(max_retries=0).chat.completions.create(
        model=model,
        messages=[{"role": "system", "content": system}, *messages],
        timeout=timeout,
        max_completion_tokens=max_tokens,  # reasoning counts too
        **GROQ_OPTIONS.get(model, {}),
    )
    choice = response.choices[0]
    return "" if choice.finish_reason == "length" else THINKING.sub("", choice.message.content or "")


def llm(
    system: str, messages: list[dict], models: list[tuple[str, str]] | None = None,
    deadline: float | None = None, max_tokens: int = 1024,
) -> tuple[str, str]:
    """Asks the models in turn until one answers. Returns (reply, model).

    A wrong key skips that provider's other models. Stops when `deadline` (a time.monotonic()
    value) is near, and raises Refused when a model's safety filter blocks the conversation."""
    deadline = deadline or time.monotonic() + 25
    clients = {"gemini": config.gemini, "groq": config.groq_client}
    chain = [(p, m) for p, m in models or ANSWER_MODELS if clients[p] is not None]
    skip: set[str] = set()
    last_error: Exception | None = None
    for i, (provider, model) in enumerate(chain):
        if provider in skip or _resting.get(model, 0) > time.monotonic():
            continue
        left = deadline - time.monotonic()
        backup_waits = any(p != provider and p not in skip for p, _ in chain[i + 1 :])
        if left - (RESERVE if backup_waits else 0) < TIMEOUT[provider]:
            if provider == "gemini" or left < 2:
                continue  # Gemini can't take a shorter limit; leave the time to the backup
        ask = _ask_gemini if provider == "gemini" else _ask_groq
        try:
            reply = ask(model, system, messages, min(TIMEOUT[provider], left), max_tokens).strip()
            if reply:
                return reply, model
            last_error = RuntimeError("empty reply")
        except Refused:
            raise
        except (gemini_errors.APIError, groq.APIStatusError) as error:
            last_error = error
            status = getattr(error, "code", None) or getattr(error, "status_code", None)
            if status in (401, 403) or "API_KEY_INVALID" in str(error):
                skip.add(provider)  # a wrong key fails every model of that provider
            elif status in (429, 504):  # out of quota, or it just used up its whole time limit
                _resting[model] = time.monotonic() + COOLDOWN
        except (httpx.HTTPError, groq.APIConnectionError) as error:  # timeouts and network errors
            last_error = error
        log.warning("%s: %s %s -> next model", model, type(last_error).__name__, str(last_error)[:100])
    raise last_error or TimeoutError("no model could answer in time (or no key is set)")
