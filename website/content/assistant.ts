import type { AssistantContent } from "@/lib/types/content";

/**
 * ─── MINI YOUSSEF ───────────────────────────────────────────────────────────
 * `cues` drive the avatar: when a section with a matching `data-section`
 * scrolls into the middle of the screen, Mini Youssef glides to `y`, strikes
 * `pose` and says `message` once per visit.
 * Poses: idle | wave | point | cheer | think | talk
 * `reactions` are the lines he picks from when a visitor's cursor comes near
 * him, rests on him or wiggles over him (desktop).
 * ────────────────────────────────────────────────────────────────────────────
 */

export const assistant: AssistantContent = {
  welcome:
    "Hi, I'm Mini Youssef! I'm really glad you're here. Ask me about Youssef's projects, skills, certifications or how to reach him, or just stay for a chat.",
  suggestions: [
    "What projects has Youssef built?",
    "What are his AI engineering skills?",
    "Show me his certifications.",
    "What technologies does he use?",
    "How can I contact him?",
  ],
  cues: [
    { section: "hero", message: "Hi, I'm Mini Youssef! So glad you stopped by.", pose: "wave", y: 0.42, scale: 1.3 },
    { section: "focus", message: "This is the stuff I love building.", pose: "cheer", y: 0.5, scale: 1.15 },
    { section: "about", message: "Nice to meet you! Here's a bit about me.", pose: "point", y: 0.62, scale: 1.2 },
    { section: "skills", message: "These are the tools I enjoy working with.", pose: "think", y: 0.55, scale: 0.9 },
    { section: "work", message: "Come take a look at my AI projects!", pose: "point", y: 0.5, scale: 1.05 },
    { section: "experience", message: "Here's my journey so far.", pose: "point", y: 0.6, scale: 0.88 },
    { section: "certifications", message: "I'm proud of these. Click one for a closer look.", pose: "cheer", y: 0.5, scale: 1 },
    { section: "contact", message: "I'd love to hear from you! Or just ask me.", pose: "wave", y: 0.45, scale: 1.3 },
    { section: "project-detail", message: "Let me show you how this one works.", pose: "point", y: 0.55, scale: 1.1 },
  ],
  reactions: {
    greet: ["Oh, hi there!", "Hello, friend!", "Hey! Nice to see you."],
    hover: ["Hi! Click me if you'd like to chat.", "Need a hand? I'm happy to help.", "Ask me anything, I don't bite!"],
    tickle: ["Hehe, that tickles!", "Haha! You're fun.", "Hehe, stop it!"],
  },
};
