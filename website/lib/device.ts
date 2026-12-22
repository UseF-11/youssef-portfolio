/**
 * What the visitor chats from, e.g. "iPhone · Safari" or "Android SM-S918B · Chrome". Saved with
 * the chat so Youssef can tell chats apart. It runs in the browser: only the browser knows an
 * Android phone's model, and iPads say they are Macs everywhere else.
 */

// In-app browsers first, then the ones that also say "Chrome" or "Safari".
const BROWSERS: [RegExp, string][] = [
  [/Instagram/, "Instagram"],
  [/FBAN|FBAV|FB_IAB/, "Facebook"],
  [/LinkedInApp/, "LinkedIn"],
  [/Edg(e|A|iOS)?\//, "Edge"],
  [/SamsungBrowser/, "Samsung Internet"],
  [/OPR\/|OPT\//, "Opera"],
  [/Firefox|FxiOS/, "Firefox"],
  [/Chrome|CriOS/, "Chrome"],
  [/Safari/, "Safari"],
];

type HintedNavigator = Navigator & {
  userAgentData?: { getHighEntropyValues?: (hints: string[]) => Promise<{ model?: string }> };
};

async function androidModel(ua: string) {
  const hints = await (navigator as HintedNavigator).userAgentData?.getHighEntropyValues?.(["model"]).catch(() => null);
  const model = hints?.model || /Android [\d.]+; ([^;)]+?)(?: Build\/[^;)]*)?[;)]/.exec(ua)?.[1];
  // "K", "Mobile" and "Tablet" are what browsers write when they hide the model.
  return model && !/^(K|Mobile|Tablet)$/.test(model) ? model : "";
}

async function hardware(ua: string) {
  if (/iPhone|iPod/.test(ua)) return "iPhone";
  if (/iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "iPad";
  if (/Android/.test(ua)) return `Android ${await androidModel(ua)}`.trim();
  if (/Windows/.test(ua)) return "Windows";
  if (/Macintosh/.test(ua)) return "Mac";
  if (/CrOS/.test(ua)) return "Chromebook";
  if (/Linux/.test(ua)) return "Linux";
  return "";
}

/** Never throws: a chat without a device name still works. */
export async function deviceName(): Promise<string | undefined> {
  try {
    const ua = navigator.userAgent;
    const browser = BROWSERS.find(([pattern]) => pattern.test(ua))?.[1];
    return [await hardware(ua), browser].filter(Boolean).join(" · ") || undefined;
  } catch {
    return undefined;
  }
}
