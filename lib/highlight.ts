import { createHighlighter, type Highlighter } from "shiki";
import type { Lang } from "@/lib/docs/types";

let highlighter: Promise<Highlighter> | undefined;

function getHighlighter() {
  highlighter ??= createHighlighter({
    themes: ["github-light-default", "vesper"],
    langs: ["ts", "tsx", "bash", "json", "sql", "css"],
  });
  return highlighter;
}

/** Highlights code at build time with both themes; CSS picks one. */
export async function highlight(code: string, lang: Lang): Promise<string> {
  const shiki = await getHighlighter();
  return shiki.codeToHtml(code.trim(), {
    lang: lang === "txt" ? "text" : lang,
    themes: { light: "github-light-default", dark: "vesper" },
    defaultColor: false,
    // Both themes draw comments a little too faint for these grounds.
    colorReplacements: { "github-light-default": { "#6e7781": "#59636e" }, vesper: { "#8b8b8b94": "#8f9ab0" } },
  });
}
