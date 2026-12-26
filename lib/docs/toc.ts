import type { DocPage, TocItem } from "./types";
import { slugify } from "./slugify";

export function getToc(page: DocPage): TocItem[] {
  return page.blocks.flatMap((block): TocItem[] => {
    if (block.type === "h2") return [{ id: slugify(block.text), text: block.text.replaceAll("`", ""), depth: 2 }];
    if (block.type === "h3") return [{ id: block.id ?? slugify(block.text), text: block.text.replaceAll("`", ""), depth: 3 }];
    if (block.type === "steps") return block.items.map((s, i) => ({ id: slugify(`${i + 1} ${s.title}`), text: s.title, depth: 2 }));
    return [];
  });
}
