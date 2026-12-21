import type { Lang } from "@/lib/i18n";

export function cn(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}

/** Strings wrapped in [square brackets] are editable placeholders. */
export function isPlaceholder(value: string | null | undefined): boolean {
  if (!value) return true;
  return /^\[.*\]$/.test(value.trim());
}

/** Strip placeholder brackets for display inside placeholder chips. */
export function placeholderText(value: string) {
  return value.trim().replace(/^\[/, "").replace(/\]$/, "");
}

const MONTHS: Record<Lang, string[]> = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  ar: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
};

/** "2025-03" → "Mar 2025" or "مارس 2025"; "2025" → "2025"; placeholders pass through. */
export function formatDate(value: string, lang: Lang): string {
  if (isPlaceholder(value)) return value;
  const m = /^(\d{4})-(\d{2})/.exec(value);
  if (m) return `${MONTHS[lang][Number(m[2]) - 1] ?? ""} ${m[1]}`.trim();
  return value;
}
