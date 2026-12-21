import { NextResponse } from "next/server";
import { profile } from "@/content/profile";
import { AGENT_LIMITS, parseAgentRequest, parseAgentResponse, type AgentErrorCode, type AgentMode } from "@/lib/agent";

/**
 * The chat endpoint: a thin proxy to Mini Youssef's agent (../agent).
 *
 *   AGENT_URL    where the agent runs, e.g. http://localhost:8000. It must serve
 *                POST /chat (AgentRequest → AgentResponse) and GET /health.
 *   AGENT_TOKEN  optional; sent as "Authorization: Bearer <token>".
 *
 * Both stay on the server. Without AGENT_URL, or when the agent can't be
 * reached, the chat shows Mini Youssef as offline.
 */
export const dynamic = "force-dynamic";

const CHAT_TIMEOUT_MS = 30_000;
const HEALTH_TIMEOUT_MS = 3_000;
const NO_STORE = { "cache-control": "no-store" };

function agentConfig() {
  const url = process.env.AGENT_URL?.trim().replace(/\/+$/, "");
  const token = process.env.AGENT_TOKEN?.trim();
  const headers: Record<string, string> = token ? { authorization: `Bearer ${token}` } : {};
  return { url, headers };
}

const offlineMessage = () => `${profile.avatarName} is offline right now. Please try again later.`;

const fail = (code: AgentErrorCode, message: string, status: number) =>
  NextResponse.json({ error: { code, message } }, { status, headers: NO_STORE });

// Best-effort, per-instance limit: 20 messages a minute per visitor.
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 20;
const hits = new Map<string, { count: number; reset: number }>();

function rateLimited(clientId: string) {
  const now = Date.now();
  const entry = hits.get(clientId);
  if (!entry || entry.reset < now) {
    if (hits.size > 5000) hits.clear();
    hits.set(clientId, { count: 1, reset: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_PER_WINDOW;
}

/** True when a browser on another site sent the request ("null" origins included). */
function fromAnotherSite(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false; // not a cross-site browser request (same-origin GETs, curl)
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? new URL(request.url).host;
  try {
    return new URL(origin).host !== host;
  } catch {
    return true;
  }
}

/** GET tells the chat header whether the agent is reachable. */
export async function GET() {
  const { url, headers } = agentConfig();
  let mode: AgentMode = "offline";
  if (url) {
    try {
      const res = await fetch(`${url}/health`, { headers, cache: "no-store", signal: AbortSignal.timeout(HEALTH_TIMEOUT_MS) });
      if (res.ok) mode = "live";
    } catch (error) {
      console.error(`[agent] ${url}/health unreachable:`, (error as Error).message);
    }
  }
  return NextResponse.json({ mode }, { headers: NO_STORE });
}

export async function POST(request: Request) {
  const { url, headers } = agentConfig();
  if (!url) return fail("offline", offlineMessage(), 503);

  // Only this site's own pages may use the chat: a browser on another site sends its own
  // Origin, so nobody can put Mini Youssef on their page and spend the agent's free quotas.
  if (fromAnotherSite(request)) return fail("bad_request", "Requests from other sites aren't allowed.", 403);

  const clientId = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (rateLimited(clientId)) return fail("rate_limited", "Too many messages. Please wait a minute.", 429);

  // Refuse an oversized body from its declared size before reading it, and check again after.
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > AGENT_LIMITS.maxBodyBytes) return fail("bad_request", "Request is too large.", 413);
  const raw = await request.text();
  if (raw.length > AGENT_LIMITS.maxBodyBytes) return fail("bad_request", "Request is too large.", 413);

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return fail("bad_request", "Body must be valid JSON.", 400);
  }
  const parsed = parseAgentRequest(json);
  if (!parsed.ok) return fail("bad_request", parsed.message, 400);

  let res: Response;
  try {
    res = await fetch(`${url}/chat`, {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body: JSON.stringify(parsed.value),
      cache: "no-store",
      signal: AbortSignal.timeout(CHAT_TIMEOUT_MS),
    });
  } catch (error) {
    if ((error as Error).name === "TimeoutError") {
      console.error(`[agent] ${url}/chat took longer than ${CHAT_TIMEOUT_MS / 1000}s`);
      return fail("upstream_error", "The assistant took too long to answer. Please try again.", 504);
    }
    console.error(`[agent] ${url}/chat unreachable:`, (error as Error).message);
    return fail("offline", offlineMessage(), 503);
  }

  if (!res.ok) {
    console.error(`[agent] ${url}/chat answered ${res.status}`);
    return fail(res.status === 429 ? "rate_limited" : "upstream_error", "The assistant couldn't answer. Please try again.", res.status === 429 ? 429 : 502);
  }
  const reply = parseAgentResponse(await res.json().catch(() => null));
  if (!reply) {
    console.error(`[agent] ${url}/chat sent a reply that doesn't match AgentResponse`);
    return fail("upstream_error", "The assistant sent an unexpected response.", 502);
  }
  return NextResponse.json(reply, { headers: NO_STORE });
}
