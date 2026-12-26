import Link from "next/link";
import { Fragment } from "react";

const pattern = /(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;

/** Renders inline `code`, **bold** and [links](/path) inside docs text. */
export function Inline({ text }: { text: string }) {
  const parts = text.split(pattern);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("`") && part.endsWith("`")) return <code key={i}>{part.slice(1, -1)}</code>;
        if (part.startsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
        const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (link) {
          const [, label, href] = link;
          // Only same-site paths, headings on this page and https links render as links; anything else stays text.
          if (href.startsWith("/") && !href.startsWith("//"))
            return <Link key={i} href={href}><Inline text={label} /></Link>;
          if (href.startsWith("https://"))
            return <a key={i} href={href} target="_blank" rel="noreferrer">{label}</a>;
          if (href.startsWith("#")) return <a key={i} href={href}><Inline text={label} /></a>;
          return <Fragment key={i}>{label}</Fragment>;
        }
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </>
  );
}
