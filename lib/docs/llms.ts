import { site } from "@/lib/site";
import { toMarkdown } from "./markdown";
import { docSections } from "./registry";

/** The public address of the docs, used for absolute links in llms.txt. */
export const SITE_URL = site.url;

const pageUrl = (slug: string) => `${SITE_URL}/docs${slug ? `/${slug}` : ""}`;

/** An index of every docs page, in the llms.txt format (llmstxt.org). */
export function llmsIndex(): string {
  const intro = [
    "# Authward",
    "> A TypeScript authentication library that runs on Node, Bun, Deno and Cloudflare Workers. Users live in your own database, with plugins for two-factor, passkeys, organizations, enterprise SSO, API keys and more.",
    `Current version: ${site.version}. Release notes: ${site.releaseNotes}`,
    `The whole documentation as one Markdown file: ${SITE_URL}/llms-full.txt`,
  ];
  const sections = docSections.map(
    (section) => `## ${section.title}\n\n${section.pages.map((p) => `- [${p.title}](${pageUrl(p.slug)}): ${p.description}`).join("\n")}`,
  );
  return `${[...intro, ...sections].join("\n\n")}\n`;
}

/** Every docs page as Markdown, in sidebar order. */
export function llmsFull(): string {
  return `${docSections
    .flatMap((section) => section.pages.map((page) => `${toMarkdown(page)}\n\nSource: ${pageUrl(page.slug)}`))
    .join("\n\n---\n\n")}\n`;
}
