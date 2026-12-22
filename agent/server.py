"""Mini Youssef's HTTP server: the website's /api/agent forwards every chat message here.

    GET  /health  200 {"ok": true} when a model key is set (the chat header then says Online)
    POST /chat    {"messages": [...], "context": {...}} -> {"reply", "sources", "suggestions"}

On your machine:  .\\.venv\\Scripts\\uvicorn server:app --port 8000
On Vercel:        deployed as a Python function (README: Deploy to Vercel)

When AGENT_TOKEN is set, both routes want "Authorization: Bearer <AGENT_TOKEN>", which the
website's route sends: nobody else can spend your free quotas through the agent's URL.
"""

import hmac
import logging
from typing import Literal

from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel, Field

from mini_youssef import config, history
from mini_youssef.agent import respond

logging.basicConfig(level=logging.WARNING, format="%(levelname)s %(name)s: %(message)s")
logging.getLogger("mini_youssef").setLevel(logging.INFO)  # which model answered, what a guardrail did

app = FastAPI(title="Mini Youssef", docs_url=None, redoc_url=None, openapi_url=None)


class Message(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(max_length=4000)


class Context(BaseModel):
    section: str | None = Field(default=None, max_length=64)
    path: str | None = Field(default=None, max_length=200)


class ChatRequest(BaseModel):
    messages: list[Message] = Field(min_length=1, max_length=24)
    context: Context | None = None
    # A random id the browser makes for one chat, so its saved messages can be read together.
    conversation: str | None = Field(default=None, pattern=r"^[A-Za-z0-9-]{8,64}$")
    # What the visitor chats from, e.g. "iPhone · Safari". Saved with the message.
    device: str | None = Field(default=None, max_length=80)


class Source(BaseModel):
    label: str
    href: str


class ChatResponse(BaseModel):
    reply: str
    sources: list[Source]
    suggestions: list[str]


def require_token(authorization: str | None) -> None:
    if not config.AGENT_TOKEN:
        return
    expected = f"Bearer {config.AGENT_TOKEN}".encode()
    if authorization is None or not hmac.compare_digest(authorization.encode(), expected):
        raise HTTPException(status_code=401, detail="unauthorized")


@app.get("/health")
def health(authorization: str | None = Header(default=None)) -> dict:
    require_token(authorization)
    if config.gemini is None and config.groq_client is None:
        raise HTTPException(status_code=503, detail="no model key set")
    return {"ok": True}


# A plain `def`: FastAPI runs it in a worker thread, since answer() waits on the model APIs.
@app.post("/chat", response_model=ChatResponse)
def chat(body: ChatRequest, authorization: str | None = Header(default=None)) -> dict:
    require_token(authorization)
    try:
        result, details = respond(
            [m.model_dump() for m in body.messages],
            body.context.model_dump() if body.context else None,
        )
    except ValueError as error:  # e.g. the last message isn't the visitor's
        raise HTTPException(status_code=400, detail=str(error)) from None
    # Before returning: Vercel may freeze the function as soon as the response is sent.
    history.save(reply=result["reply"], conversation=body.conversation, device=body.device,
                 page=body.context.path if body.context else None, **details)
    return result
