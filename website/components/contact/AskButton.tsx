"use client";

import { useAssistant } from "@/components/assistant/AssistantProvider";
import { AvatarArt } from "@/components/avatar/AvatarArt";
import { useContent } from "@/components/layout/LangProvider";
import { cn } from "@/lib/utils";

export function AskButton({ question, className }: { question?: string; className?: string }) {
  const { openPanel } = useAssistant();
  const { profile, ui } = useContent();
  return (
    <button
      type="button"
      onClick={() => openPanel(question)}
      className={cn(
        "group inline-flex h-12 items-center gap-2 rounded-full bg-white ps-1.5 pe-6 text-[15px] text-black transition-[background-color,transform] duration-150 hover:bg-accent active:scale-[0.97]",
        className,
      )}
    >
      <span className="size-9 overflow-hidden rounded-full bg-black">
        <AvatarArt pose="wave" variant="head" className="size-full" />
      </span>
      {ui.ask(profile.avatarName)}
    </button>
  );
}
