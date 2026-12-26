import type { SearchItem } from "@/lib/docs/types";

export type SearchEntry = SearchItem & {
  /** Parent page title when this entry deep-links to a heading or step. */
  parent?: string;
  /** High-signal tokens: option names, error codes, endpoint paths, exports. */
  keywords?: string;
};

/** Normalizes query case and surrounding whitespace for search. */
export function normalizeQuery(input: string): string {
  return input.toLowerCase().trim();
}

function scoreEntry(item: SearchEntry, fullQuery: string, words: string[]): number {
  const title = normalizeQuery(item.title);
  const keywords = item.keywords ? normalizeQuery(item.keywords) : "";
  const parent = item.parent ? normalizeQuery(item.parent) : "";
  const section = normalizeQuery(item.section);
  const text = normalizeQuery(item.text);

  let score = 0;
  for (const word of words) {
    let matched = false;
    if (title.includes(word)) {
      score += title.startsWith(word) ? 32 : 22;
      matched = true;
    }
    if (keywords.includes(word)) {
      score += 18;
      matched = true;
    }
    if (parent.includes(word)) {
      score += 10;
      matched = true;
    }
    if (section.includes(word)) {
      score += 6;
      matched = true;
    }
    if (text.includes(word)) {
      score += 3;
      matched = true;
    }
    if (!matched) return 0;
  }

  if (title === fullQuery) score += 120;
  else if (title.includes(fullQuery)) score += 45;
  if (keywords && keywords.includes(fullQuery)) score += 35;
  if (!item.parent) score += 4;
  return score;
}

/** Ranks pages and deep-linked sections across docs. */
export function searchDocs<T extends SearchEntry>(items: T[], query: string, limit = 12): T[] {
  const normalized = normalizeQuery(query);
  if (!normalized) return items.slice(0, limit);
  const words = normalized.split(/\s+/).filter(Boolean);
  if (words.length === 0) return items.slice(0, limit);

  const scored = items
    .map((item) => ({ item, score: scoreEntry(item, normalized, words) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);

  const picked: T[] = [];
  const perPage = new Map<string, number>();
  for (const { item } of scored) {
    const base = item.href.split("#")[0];
    const count = perPage.get(base) ?? 0;
    if (count >= 3) continue;
    perPage.set(base, count + 1);
    picked.push(item);
    if (picked.length >= limit) break;
  }
  return picked;
}

/** Returns a short context snippet centered around the first matching query word. */
export function extractSnippet(text: string, query: string, maxLen = 130): string {
  const clean = text.trim();
  if (!clean) return "";
  const words = normalizeQuery(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return clean.length > maxLen ? `${clean.slice(0, maxLen).trimEnd()}…` : clean;

  const lower = clean.toLowerCase();
  let matchIndex = -1;
  for (const word of words) {
    const idx = lower.indexOf(word);
    if (idx >= 0 && (matchIndex < 0 || idx < matchIndex)) matchIndex = idx;
  }
  if (matchIndex < 0) return clean.length > maxLen ? `${clean.slice(0, maxLen).trimEnd()}…` : clean;

  const start = Math.max(0, matchIndex - 36);
  const end = Math.min(clean.length, start + maxLen);
  const prefix = start > 0 ? "…" : "";
  const suffix = end < clean.length ? "…" : "";
  return `${prefix}${clean.slice(start, end).trim()}${suffix}`;
}

let cachedIndex: SearchEntry[] | null = null;
let inflightIndex: Promise<SearchEntry[]> | null = null;

/** Lazily fetches and caches the build-time `/search-index.json` payload. */
export function loadSearchIndex(): Promise<SearchEntry[]> {
  if (cachedIndex) return Promise.resolve(cachedIndex);
  if (!inflightIndex) {
    inflightIndex = fetch("/search-index.json")
      .then((res) => (res.ok ? (res.json() as Promise<SearchEntry[]>) : []))
      .then((data) => {
        cachedIndex = data;
        return data;
      })
      .catch(() => {
        inflightIndex = null;
        return [];
      });
  }
  return inflightIndex;
}

export function getCachedSearchIndex(): SearchEntry[] | null {
  return cachedIndex;
}
