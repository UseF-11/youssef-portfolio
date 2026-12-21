"use client";

import { useRef, type ReactNode } from "react";
import { useAssistant } from "@/components/assistant/AssistantProvider";
import type { AvatarPose } from "@/lib/types/content";

/**
 * Makes Mini Youssef react when a visitor dwells on (or focuses) an item.
 * Fires after a short dwell so quick mouse passes don't spam reactions.
 */
export function CueOnHover({
  message,
  pose = "point",
  children,
  className,
}: {
  message: string;
  pose?: AvatarPose;
  children: ReactNode;
  className?: string;
}) {
  const { sendCue } = useAssistant();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const start = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => sendCue({ message, pose, duration: 3600 }), 650);
  };
  const cancel = () => clearTimeout(timer.current);
  return (
    <div className={className} onPointerEnter={start} onPointerLeave={cancel} onFocusCapture={start} onBlurCapture={cancel}>
      {children}
    </div>
  );
}
