import { galleryCode, galleryScreens } from "@/lib/gallery";
import type { Block, DocPage } from "./types";

function fence(lang: string, code: string, filename?: string) {
  return `\`\`\`${lang}${filename ? ` title="${filename}"` : ""}\n${code}\n\`\`\``;
}

function blockToMarkdown(block: Block): string {
  switch (block.type) {
    case "p": return block.text;
    case "h2": return `## ${block.text}`;
    case "h3": return `### ${block.text}`;
    case "list": return block.items.map((item, i) => `${block.ordered ? `${i + 1}.` : "-"} ${item}`).join("\n");
    case "code": return fence(block.lang, block.code, block.filename);
    case "tabs": return block.tabs.map((t) => fence(t.lang, t.code, t.label)).join("\n\n");
    case "callout": return `> ${block.text}`;
    case "table": return [`| ${block.head.join(" | ")} |`, `| ${block.head.map(() => "---").join(" | ")} |`, ...block.rows.map((r) => `| ${r.join(" | ")} |`)].join("\n");
    case "cards": return block.items.map((c) => `- [${c.title}](${c.href}): ${c.text}`).join("\n");
    case "steps":
      return block.items
        .map((s, i) => [`### ${i + 1}. ${s.title}`, s.text, s.code ? fence(s.code.lang, s.code.code, s.code.filename) : ""].filter(Boolean).join("\n\n"))
        .join("\n\n");
    case "gallery":
      return galleryScreens(block.group).map((s) => [`### ${s.title}`, fence("tsx", galleryCode(s))].join("\n\n")).join("\n\n");
  }
}

/** The page as Markdown, for the "Copy page" button. */
export function toMarkdown(page: DocPage): string {
  return [`# ${page.title}`, page.description, ...page.blocks.map(blockToMarkdown)].join("\n\n");
}
