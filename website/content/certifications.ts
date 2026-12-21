import type { Certification } from "@/lib/types/content";

/**
 * ─── CERTIFICATIONS ─────────────────────────────────────────────────────────
 * Youssef's certificates, newest first. Images live in /public/certificates.
 *
 * To add one:
 *  1. Put the file in /public/certificates (png, jpg, webp, svg or pdf).
 *  2. Add an entry below. Only fill `credentialId` / `verificationUrl` with
 *     real values — the "Verify" button appears only when a URL exists.
 *  3. `category` drives the gallery filters (shown once there are
 *     `site.certificateFilterThreshold` or more certificates).
 * ────────────────────────────────────────────────────────────────────────────
 */

export const certifications: Certification[] = [
  {
    id: "claude-code-101",
    name: "Claude Code 101 — Course Completion Badge",
    issuer: "Claude Academy",
    issueDate: "2026-12",
    expirationDate: null,
    credentialId: null,
    verificationUrl: "https://academy.claude.com/verify/0b3d32b01efc5abf591d1c32b0f9e51f",
    file: { type: "image", src: "/certificates/claude-academy-claude-code-101.webp", width: 1600, height: 1172 },
    category: "AI Engineering",
    skills: ["Claude Code", "AI coding agents"],
  },
  {
    id: "openai-apply-ai-at-work",
    name: "Apply AI at Work — Pathway Completion Certificate",
    issuer: "OpenAI Academy",
    issueDate: "2026-12",
    expirationDate: "2027-06",
    credentialId: "204271212",
    verificationUrl: null,
    file: { type: "image", src: "/certificates/openai-apply-ai-at-work.webp", width: 1600, height: 1236 },
    category: "AI Foundations",
    // All three pathway courses, each assessment passed with 80% or higher.
    skills: ["AI Foundations", "Applied AI Foundations", "Agents and Workflows"],
  },
  {
    id: "openai-ai-foundations-badge",
    name: "AI Foundations — Course Badge",
    issuer: "OpenAI Academy",
    // Part of the Apply AI at Work pathway (completed Dec 2026).
    issueDate: "2026",
    expirationDate: null,
    credentialId: null,
    verificationUrl: null,
    file: { type: "image", src: "/certificates/openai-academy-ai-foundations-badge.webp", width: 400, height: 400, shape: "badge" },
    category: "AI Foundations",
    skills: ["AI Foundations"],
  },
  {
    id: "amit-ai-engineer-for-developers",
    name: "AI Engineer for Developers",
    issuer: "AMIT",
    issueDate: "2026",
    expirationDate: null,
    credentialId: "AMIT-10804-2026-36JX6U",
    verificationUrl: null,
    file: { type: "image", src: "/certificates/amit-ai-engineer-for-developers.webp", width: 1600, height: 1131 },
    category: "AI Engineering",
    // Completed with a 98% grade.
    skills: ["LLMs & prompt engineering", "Software engineering & LangChain", "Vector databases", "LLMOps", "APIs", "RAG architecture"],
  },
  {
    id: "ibm-ai-fundamentals",
    name: "Artificial Intelligence Fundamentals",
    issuer: "IBM SkillsBuild",
    issueDate: "2026-05",
    expirationDate: null,
    credentialId: null,
    verificationUrl: "https://www.credly.com/badges/35594c9a-5ecf-49e2-a061-3e3be08850c8",
    file: { type: "image", src: "/certificates/ibm-ai-fundamentals.webp", width: 1600, height: 1236 },
    category: "AI Foundations",
    skills: ["Artificial intelligence"],
  },
  {
    id: "cisco-python-essentials-1",
    name: "Python Essentials 1",
    issuer: "Cisco Networking Academy & OpenEDG Python Institute",
    issueDate: "2025-01",
    expirationDate: null,
    credentialId: null,
    verificationUrl: null,
    file: { type: "image", src: "/certificates/cisco-python-essentials-1.webp", width: 1600, height: 1236 },
    category: "Programming & Systems",
    skills: ["Python 3", "Python Standard Library", "Algorithmic thinking"],
  },
  {
    id: "cisco-operating-systems-basics",
    name: "Operating Systems Basics",
    issuer: "Cisco Networking Academy",
    issueDate: "2024-10",
    expirationDate: null,
    credentialId: null,
    verificationUrl: null,
    file: { type: "image", src: "/certificates/cisco-operating-systems-basics.webp", width: 1600, height: 1236 },
    category: "Programming & Systems",
    skills: ["Windows administration", "Linux shell", "Linux security", "Mobile operating systems"],
  },
];
