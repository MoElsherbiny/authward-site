import { docHref, docSections } from "@/lib/docs/registry";
import { slugify } from "@/lib/docs/slugify";
import type { Block, DocPage } from "@/lib/docs/types";
import type { SearchEntry } from "@/lib/search";

function cleanInline(raw: string): string {
  return raw
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function collectKeywords(raw: string, bucket: Set<string>) {
  for (const match of raw.matchAll(/`([^`]+)`/g)) {
    const token = match[1].trim();
    if (token && token.length <= 80) bucket.add(token);
  }
  for (const match of raw.matchAll(/\b[A-Z][A-Z0-9_]{3,}\b/g)) {
    bucket.add(match[0]);
  }
  for (const match of raw.matchAll(/(?:^|[\s(`])(\/[a-z0-9._:/-]{2,})/gi)) {
    bucket.add(match[1]);
  }
}

function extractBlockContent(block: Block, parts: string[], keywords: Set<string>) {
  switch (block.type) {
    case "p":
    case "callout":
      collectKeywords(block.text, keywords);
      parts.push(cleanInline(block.text));
      break;
    case "list":
      for (const item of block.items) {
        collectKeywords(item, keywords);
        parts.push(cleanInline(item));
      }
      break;
    case "table":
      parts.push(block.head.map(cleanInline).join(" "));
      for (const row of block.rows) {
        for (const cell of row) {
          collectKeywords(cell, keywords);
          const cleaned = cleanInline(cell);
          if (cleaned) parts.push(cleaned);
        }
      }
      break;
    case "cards":
      for (const card of block.items) {
        parts.push(cleanInline(card.title));
        parts.push(cleanInline(card.text));
      }
      break;
    case "code":
      if (block.filename) keywords.add(block.filename);
      if (block.lang === "bash") {
        const firstLine = block.code.split("\n")[0]?.trim();
        if (firstLine && firstLine.length <= 120) parts.push(firstLine);
      }
      break;
    case "tabs":
      for (const tab of block.tabs) {
        if (tab.filename) keywords.add(tab.filename);
      }
      break;
    case "steps":
      for (const step of block.items) {
        parts.push(cleanInline(step.title));
        if (step.text) {
          collectKeywords(step.text, keywords);
          parts.push(cleanInline(step.text));
        }
        if (step.code?.filename) keywords.add(step.code.filename);
      }
      break;
    case "gallery":
      parts.push(block.group);
      break;
    case "h2":
    case "h3":
      break;
  }
}

function indexPage(page: DocPage, href: string, section: string): SearchEntry[] {
  const entries: SearchEntry[] = [];
  let currentTitle = page.title;
  let currentHref = href;
  let currentParent: string | undefined = undefined;
  let parts: string[] = [cleanInline(page.description)];
  let keywords = new Set<string>();
  collectKeywords(page.description, keywords);

  const flush = () => {
    const text = parts.join(" ").replace(/\s+/g, " ").trim();
    const kw = [...keywords].join(" ");
    entries.push({
      title: currentTitle,
      href: currentHref,
      section,
      ...(currentParent ? { parent: currentParent } : {}),
      ...(kw ? { keywords: kw } : {}),
      text,
    });
  };

  for (const block of page.blocks) {
    if (block.type === "h2" || block.type === "h3") {
      flush();
      const anchor = block.type === "h3" && block.id ? block.id : slugify(block.text);
      currentTitle = cleanInline(block.text);
      currentHref = anchor ? `${href}#${anchor}` : href;
      currentParent = page.title;
      parts = [];
      keywords = new Set<string>();
      collectKeywords(block.text, keywords);
      continue;
    }

    if (block.type === "steps") {
      extractBlockContent(block, parts, keywords);
      block.items.forEach((step, idx) => {
        const stepAnchor = slugify(`${idx + 1} ${step.title}`);
        const stepParts: string[] = [];
        const stepKw = new Set<string>();
        if (step.text) {
          collectKeywords(step.text, stepKw);
          stepParts.push(cleanInline(step.text));
        }
        if (step.code?.filename) stepKw.add(step.code.filename);
        entries.push({
          title: cleanInline(step.title),
          href: `${href}#${stepAnchor}`,
          section,
          parent: page.title,
          ...(stepKw.size > 0 ? { keywords: [...stepKw].join(" ") } : {}),
          text: stepParts.join(" "),
        });
      });
      continue;
    }

    extractBlockContent(block, parts, keywords);
  }

  flush();
  return entries;
}

/** Builds the complete static search index across all docs pages & headings. */
export function buildSearchIndex(): SearchEntry[] {
  return docSections.flatMap((section) =>
    section.pages.flatMap((page) => indexPage(page, docHref(page), section.title)),
  );
}

const FEATURED_SLUGS = [
  "",
  "installation",
  "basic-usage",
  "adapters",
  "plugins",
  "reference/options",
  "reference/endpoints",
  "reference/error-codes",
];

/** Small starter list serialized in the header before `/search-index.json` is fetched. */
export function featuredSearchItems(): SearchEntry[] {
  const items: SearchEntry[] = [];
  for (const slug of FEATURED_SLUGS) {
    for (const section of docSections) {
      const page = section.pages.find((p) => p.slug === slug);
      if (page) {
        items.push({ title: page.title, href: docHref(page), section: section.title, text: page.description });
        break;
      }
    }
  }
  return items;
}
