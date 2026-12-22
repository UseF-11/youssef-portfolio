"use client";

import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AGENT_ENDPOINT, AGENT_LIMITS, AgentClientError, sendToAgent, type AgentClientErrorCode, type AgentMode, type AgentRequest, type AgentSource } from "@/lib/agent";
import { deviceName } from "@/lib/device";
import type { AvatarPose } from "@/lib/types/content";

export interface ChatItem {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: AgentSource[];
}

export interface AvatarCueEvent {
  id: number;
  message: string;
  pose: AvatarPose;
  duration: number;
}

type ChatStatus = "idle" | "loading" | "error";

interface AssistantState {
  // Panel
  panelOpen: boolean;
  openPanel: (question?: string) => void;
  closePanel: () => void;
  // Avatar preferences
  ready: boolean;
  avatarEnabled: boolean;
  setAvatarEnabled: (v: boolean) => void;
  avatarMinimized: boolean;
  setAvatarMinimized: (v: boolean) => void;
  // Page awareness
  activeSection: string;
  cue: AvatarCueEvent | null;
  sendCue: (c: { message: string; pose?: AvatarPose; duration?: number }) => void;
  // Chat
  items: ChatItem[];
  status: ChatStatus;
  /** Why the last message failed; the panel shows its text in the page's language. */
  error: AgentClientErrorCode | null;
  suggestions: string[];
  mode: AgentMode | null;
  send: (text: string) => void;
  retry: () => void;
  clear: () => void;
}

const Ctx = createContext<AssistantState | null>(null);

export function useAssistant() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAssistant must be used inside <AssistantProvider>");
  return ctx;
}

const PREFS_KEY = "mini-youssef:prefs";
const CHAT_KEY = "mini-youssef:chat";
const CONVERSATION_KEY = "mini-youssef:conversation";
const uid = () => Math.random().toString(36).slice(2, 10);

/** A random id for this chat, kept until the visitor clears it: it groups the chat's saved messages. */
function conversationId() {
  try {
    let id = sessionStorage.getItem(CONVERSATION_KEY);
    if (!id) {
      id = `${Date.now().toString(36)}-${uid()}`;
      sessionStorage.setItem(CONVERSATION_KEY, id);
    }
    return id;
  } catch {
    return undefined; // storage unavailable: the messages are just not grouped
  }
}

export function AssistantProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [avatarEnabled, setEnabledState] = useState(true);
  const [avatarMinimized, setMinimizedState] = useState(false);
  const [activeSection, setActiveSection] = useState("hero");
  const [cue, setCue] = useState<AvatarCueEvent | null>(null);

  const [items, setItems] = useState<ChatItem[]>([]);
  const [status, setStatus] = useState<ChatStatus>("idle");
  const [error, setError] = useState<AgentClientErrorCode | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [mode, setMode] = useState<AgentMode | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const pendingQuestion = useRef<string | null>(null);

  // ── Restore preferences & conversation ─────────────────────────────────
  useEffect(() => {
    try {
      const prefs = JSON.parse(localStorage.getItem(PREFS_KEY) ?? "{}") as { enabled?: boolean; minimized?: boolean };
      if (prefs.enabled === false) setEnabledState(false);
      if (prefs.minimized === true) setMinimizedState(true);
      const chat = JSON.parse(sessionStorage.getItem(CHAT_KEY) ?? "[]") as ChatItem[];
      if (Array.isArray(chat)) setItems(chat.slice(-40));
    } catch {
      /* storage unavailable — defaults are fine */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({ enabled: avatarEnabled, minimized: avatarMinimized }));
    } catch {}
    document.documentElement.classList.toggle("avatar-off", !avatarEnabled);
  }, [ready, avatarEnabled, avatarMinimized]);

  useEffect(() => {
    if (!ready) return;
    try {
      sessionStorage.setItem(CHAT_KEY, JSON.stringify(items.slice(-40)));
    } catch {}
  }, [ready, items]);

  // ── Track which section is in the middle of the viewport ──────────────
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-section]"));
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActiveSection(e.target.getAttribute("data-section") ?? "");
        }
      },
      { rootMargin: "-48% 0px -48% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  // ── Ask the endpoint which mode is active (for the header badge) ───────
  useEffect(() => {
    if (!panelOpen || mode) return;
    fetch(AGENT_ENDPOINT, { method: "GET" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { mode?: AgentMode } | null) => setMode(d?.mode === "live" ? "live" : "offline"))
      .catch(() => setMode("offline"));
  }, [panelOpen, mode]);

  const sendCue = useCallback((c: { message: string; pose?: AvatarPose; duration?: number }) => {
    setCue({ id: Date.now(), message: c.message, pose: c.pose ?? "talk", duration: c.duration ?? 3800 });
  }, []);

  // ── Chat ────────────────────────────────────────────────────────────────
  const request = useCallback(
    async (history: ChatItem[]) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setStatus("loading");
      setError(null);

      const req: AgentRequest = {
        messages: history.slice(-AGENT_LIMITS.maxMessages).map(({ role, content }) => ({ role, content })),
        context: { section: activeSection, path: window.location.pathname },
        conversation: conversationId(),
        device: await deviceName(),
      };
      const started = performance.now();
      try {
        const res = await sendToAgent(req, controller.signal);
        // A short beat so the typing indicator reads naturally, even for instant answers.
        const wait = Math.max(0, 550 - (performance.now() - started));
        await new Promise((r) => setTimeout(r, wait));
        if (controller.signal.aborted) return;
        setItems((prev) => [...prev, { id: uid(), role: "assistant", content: res.reply, sources: res.sources }]);
        setSuggestions(res.suggestions ?? []);
        setMode("live");
        setStatus("idle");
      } catch (e) {
        if ((e as Error).name === "AbortError" || controller.signal.aborted) return;
        setStatus("error");
        setError(e instanceof AgentClientError ? e.code : "network");
        if (e instanceof AgentClientError && e.code === "offline") setMode("offline");
      }
    },
    [activeSection],
  );

  const send = useCallback(
    (text: string) => {
      const content = text.trim();
      if (!content || status === "loading") return;
      const next = [...items, { id: uid(), role: "user" as const, content }];
      setItems(next);
      void request(next);
    },
    [items, status, request],
  );

  const retry = useCallback(() => {
    if (items.length && items[items.length - 1].role === "user") void request(items);
  }, [items, request]);

  const clear = useCallback(() => {
    abortRef.current?.abort();
    try {
      sessionStorage.removeItem(CONVERSATION_KEY);
    } catch {}
    setItems([]);
    setSuggestions([]);
    setStatus("idle");
    setError(null);
  }, []);

  const openPanel = useCallback((question?: string) => {
    if (question) pendingQuestion.current = question;
    setPanelOpen(true);
  }, []);

  // Send a question passed to openPanel once the panel is open.
  useEffect(() => {
    if (panelOpen && pendingQuestion.current) {
      const q = pendingQuestion.current;
      pendingQuestion.current = null;
      send(q);
    }
  }, [panelOpen, send]);

  const value = useMemo<AssistantState>(
    () => ({
      panelOpen,
      openPanel,
      closePanel: () => setPanelOpen(false),
      ready,
      avatarEnabled,
      setAvatarEnabled: (v) => {
        setEnabledState(v);
        if (v) setMinimizedState(false);
      },
      avatarMinimized,
      setAvatarMinimized: setMinimizedState,
      activeSection,
      cue,
      sendCue,
      items,
      status,
      error,
      suggestions,
      mode,
      send,
      retry,
      clear,
    }),
    [panelOpen, openPanel, ready, avatarEnabled, avatarMinimized, activeSection, cue, sendCue, items, status, error, suggestions, mode, send, retry, clear],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
