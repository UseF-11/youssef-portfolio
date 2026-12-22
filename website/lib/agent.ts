/**
 * The chat contract between the website and Mini Youssef's agent (../agent, Python).
 *
 *   browser ──POST /api/agent──▶ Next.js route ──POST ${AGENT_URL}/chat──▶ agent
 *
 * The agent receives an AgentRequest and answers with an AgentResponse. This file
 * has no secrets and no server-only imports: the browser and the route share it.
 */

export type AgentRole = "user" | "assistant";

export interface AgentMessage {
  role: AgentRole;
  content: string;
}

export interface AgentRequest {
  /** The conversation so far, oldest first. The last message is from the user. */
  messages: AgentMessage[];
  /** Where the visitor is: the `data-section` in view and the pathname. */
  context?: { section?: string; path?: string };
  /** A random id for one chat, so its saved messages can be read together. */
  conversation?: string;
  /** What the visitor chats from (lib/device.ts), e.g. "iPhone · Safari". Saved with the message. */
  device?: string;
}

export interface AgentSource {
  label: string;
  /** In-page link, e.g. "#work" or "/projects/smilebot". */
  href: string;
}

export interface AgentResponse {
  reply: string;
  /** Rendered as link chips under the reply. */
  sources?: AgentSource[];
  /** Follow-up questions the chat offers as chips. */
  suggestions?: string[];
}

/** "live": the agent answers. "offline": no agent is connected or it can't be reached. */
export type AgentMode = "live" | "offline";

export type AgentErrorCode = "bad_request" | "rate_limited" | "offline" | "upstream_error";

/** What the browser can see go wrong: the route's codes, or no connection at all. */
export type AgentClientErrorCode = AgentErrorCode | "network";

export interface AgentErrorResponse {
  error: { code: AgentErrorCode; message: string };
}

export const AGENT_LIMITS = {
  maxMessages: 24,
  maxCharsPerMessage: 2000,
  maxBodyBytes: 64 * 1024,
  maxReplyChars: 4000,
  maxSuggestionChars: 120,
  maxSourceLabelChars: 40,
  maxDeviceChars: 80,
} as const;

type Parsed = { ok: true; value: AgentRequest } | { ok: false; message: string };

/** Turns untrusted JSON into an AgentRequest, keeping only the most recent turns. */
export function parseAgentRequest(input: unknown): Parsed {
  if (!input || typeof input !== "object") return { ok: false, message: "Body must be a JSON object." };
  const body = input as Record<string, unknown>;
  if (!Array.isArray(body.messages) || body.messages.length === 0) {
    return { ok: false, message: "`messages` must be a non-empty array." };
  }

  const messages: AgentMessage[] = [];
  for (const m of body.messages.slice(-AGENT_LIMITS.maxMessages)) {
    if (!m || typeof m !== "object") return { ok: false, message: "Invalid message." };
    const { role, content } = m as Record<string, unknown>;
    if (role !== "user" && role !== "assistant") return { ok: false, message: "Invalid message role." };
    if (typeof content !== "string" || !content.trim()) return { ok: false, message: "Message content must be text." };
    // The visitor's own messages are capped; the agent's earlier replies come back in the
    // history and may be longer, so they are shortened instead of rejected.
    if (role === "user" && content.length > AGENT_LIMITS.maxCharsPerMessage) {
      return { ok: false, message: `Messages are limited to ${AGENT_LIMITS.maxCharsPerMessage} characters.` };
    }
    messages.push({ role, content: content.trim().slice(0, AGENT_LIMITS.maxCharsPerMessage) });
  }
  // Most model APIs want the conversation to start with the user.
  while (messages.length && messages[0].role !== "user") messages.shift();
  if (!messages.length || messages[messages.length - 1].role !== "user") {
    return { ok: false, message: "The last message must come from the user." };
  }

  let context: AgentRequest["context"];
  if (body.context && typeof body.context === "object") {
    const c = body.context as Record<string, unknown>;
    context = {
      section: typeof c.section === "string" ? c.section.slice(0, 64) : undefined,
      path: typeof c.path === "string" ? c.path.slice(0, 200) : undefined,
    };
  }
  const conversation =
    typeof body.conversation === "string" && /^[A-Za-z0-9-]{8,64}$/.test(body.conversation) ? body.conversation : undefined;
  const device =
    typeof body.device === "string"
      ? body.device.replace(/[^\p{L}\p{N} .,()+/·_-]/gu, "").trim().slice(0, AGENT_LIMITS.maxDeviceChars) || undefined
      : undefined;
  return { ok: true, value: { messages, context, conversation, device } };
}

/** Only links inside the site: "#section" or "/path" (never "//host", "/\host" or another origin). */
const isInPageHref = (href: string) => href.startsWith("#") || (href.startsWith("/") && !href.startsWith("//") && !href.startsWith("/\\"));

/** Keeps only well-formed, reasonably sized fields of an agent's reply, so the UI never renders junk. */
export function parseAgentResponse(input: unknown): AgentResponse | null {
  if (!input || typeof input !== "object") return null;
  const r = input as Record<string, unknown>;
  if (typeof r.reply !== "string" || !r.reply.trim()) return null;
  const sources = Array.isArray(r.sources)
    ? r.sources
        .filter(
          (s): s is AgentSource =>
            !!s && typeof s.label === "string" && !!s.label.trim() && typeof s.href === "string" && isInPageHref(s.href),
        )
        .slice(0, 6)
        .map(({ label, href }) => ({ label: label.trim().slice(0, AGENT_LIMITS.maxSourceLabelChars), href }))
    : undefined;
  const suggestions = Array.isArray(r.suggestions)
    ? r.suggestions
        .filter((s): s is string => typeof s === "string" && !!s.trim() && s.length <= AGENT_LIMITS.maxSuggestionChars)
        .map((s) => s.trim())
        .slice(0, 4)
    : undefined;
  return { reply: r.reply.trim().slice(0, AGENT_LIMITS.maxReplyChars), sources, suggestions };
}

// ── Browser side ─────────────────────────────────────────────────────────────

export const AGENT_ENDPOINT = "/api/agent";

export class AgentClientError extends Error {
  constructor(
    message: string,
    public readonly code: AgentClientErrorCode,
  ) {
    super(message);
    this.name = "AgentClientError";
  }
}

/** Sends the conversation to /api/agent. Errors come back as AgentClientError. */
export async function sendToAgent(req: AgentRequest, signal?: AbortSignal): Promise<AgentResponse> {
  let res: Response;
  try {
    res = await fetch(AGENT_ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(req),
      signal,
    });
  } catch (error) {
    if ((error as Error).name === "AbortError") throw error;
    throw new AgentClientError("Couldn't reach the assistant. Check your connection.", "network");
  }

  const data: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const err = (data as AgentErrorResponse | null)?.error;
    throw new AgentClientError(err?.message ?? "Something went wrong.", err?.code ?? "upstream_error");
  }
  const ok = parseAgentResponse(data);
  if (!ok) throw new AgentClientError("The assistant sent an unexpected response.", "upstream_error");
  return ok;
}
