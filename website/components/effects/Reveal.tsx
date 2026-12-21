import type { CSSProperties, ElementType, ReactNode } from "react";

interface RevealProps {
  as?: ElementType;
  delay?: number;
  className?: string;
  children: ReactNode;
  style?: CSSProperties;
  id?: string;
}

/**
 * Scroll-triggered reveal. Server-rendered and fully visible without JS —
 * the `.js` class (set by an inline script) hides it until RevealObserver
 * marks it `.is-in`. A timed failsafe reveals everything if JS stalls.
 */
export function Reveal({ as: Tag = "div", delay = 0, className, children, style, id }: RevealProps) {
  return (
    <Tag id={id} data-reveal="" className={className} style={{ ...style, ["--d" as string]: `${delay}s` }}>
      {children}
    </Tag>
  );
}
