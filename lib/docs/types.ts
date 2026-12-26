export type Lang = "ts" | "tsx" | "bash" | "json" | "sql" | "css" | "txt";

export type CodeSpec = { lang: Lang; code: string; filename?: string };

/** Inline text supports `code` and [links](/path). */
export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string; id?: string }
  | { type: "list"; items: string[]; ordered?: boolean }
  | ({ type: "code" } & CodeSpec)
  | { type: "tabs"; tabs: (CodeSpec & { label: string })[] }
  | { type: "callout"; tone: "note" | "warn"; text: string }
  | { type: "table"; head: string[]; rows: string[][] }
  | { type: "cards"; items: { title: string; href: string; text: string }[] }
  | { type: "steps"; items: { title: string; text?: string; code?: CodeSpec }[] }
  | { type: "gallery"; group: "Sign in" | "Account" | "Organizations" };

export type DocPage = {
  slug: string;
  title: string;
  description: string;
  blocks: Block[];
};

export type DocSection = { title: string; icon: string; pages: DocPage[] };

export type TocItem = { id: string; text: string; depth: 2 | 3 };

export type SearchItem = { title: string; href: string; section: string; text: string };
