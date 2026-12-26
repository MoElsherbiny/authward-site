import { slugify } from "@/lib/docs/slugify";
import { Inline } from "./Inline";

export function Heading({ level, text, id }: { level: 2 | 3; text: string; id?: string }) {
  const anchor = id ?? slugify(text);
  const Tag = level === 2 ? "h2" : "h3";
  return (
    <Tag id={anchor} className="group">
      <Inline text={text} />
      <a href={`#${anchor}`} className="heading-anchor no-prose" aria-label={`Link to ${text.replaceAll("`", "")}`}>#</a>
    </Tag>
  );
}
