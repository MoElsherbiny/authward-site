import type { CSSProperties, ReactNode } from "react";

type Props = {
  children: ReactNode;
  className?: string;
  as?: "div" | "li";
  /** Play once on page load (for the hero) instead of on scroll. */
  load?: boolean;
  /** Stagger for `load` reveals, in seconds. */
  delay?: number;
};

/**
 * Fades and lifts its children in with CSS only.
 * Scroll reveals use a scroll-driven animation, so content is never left
 * hidden waiting on JavaScript; browsers without support just show it.
 * `as="li"` keeps lists valid.
 */
export function Reveal({ children, className = "", as = "div", load = false, delay = 0 }: Props) {
  const Tag = as;
  const style = load && delay ? ({ "--reveal-delay": `${delay}s` } as CSSProperties) : undefined;
  return (
    <Tag className={`${load ? "reveal-load" : "reveal"} ${className}`} style={style}>
      {children}
    </Tag>
  );
}
