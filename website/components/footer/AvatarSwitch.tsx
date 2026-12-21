"use client";

import { useAssistant } from "@/components/assistant/AssistantProvider";
import { useContent } from "@/components/layout/LangProvider";

/** Lets visitors turn the floating avatar back on (or off) at any time. */
export function AvatarSwitch() {
  const { avatarEnabled, setAvatarEnabled } = useAssistant();
  const { profile, ui } = useContent();
  return (
    <label className="mt-8 flex cursor-pointer items-center gap-3 text-[13px] text-white/55">
      <span className="relative inline-flex">
        <input
          type="checkbox"
          role="switch"
          checked={avatarEnabled}
          onChange={(e) => setAvatarEnabled(e.target.checked)}
          className="peer sr-only"
        />
        <span className="h-6 w-11 rounded-full border border-white/15 bg-white/10 transition peer-checked:border-accent/50 peer-checked:bg-accent/30 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent" />
        <span className="absolute start-1 top-1 size-4 rounded-full bg-white transition peer-checked:translate-x-5 rtl:peer-checked:-translate-x-5" />
      </span>
      {ui.footer.showAvatar(profile.avatarName)}
    </label>
  );
}
