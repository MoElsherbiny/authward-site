import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { site } from "@/lib/site";

let cachedMap: Map<string, string> | null = null;

/** Maps each doc slug to its source file in `lib/docs/pages/`. */
function getSlugFileMap(): Map<string, string> {
  if (cachedMap) return cachedMap;
  const map = new Map<string, string>();
  try {
    const dir = join(process.cwd(), "lib", "docs", "pages");
    for (const file of readdirSync(dir)) {
      if (!file.endsWith(".ts")) continue;
      const content = readFileSync(join(dir, file), "utf8");
      for (const match of content.matchAll(/\bslug:\s*["']([^"']*)["']/g)) {
        if (!map.has(match[1])) map.set(match[1], file);
      }
    }
  } catch {
    // Fall back to the directory URL if scanning is unavailable.
  }
  cachedMap = map;
  return map;
}

/** GitHub URL where a contributor can edit this page's source. */
export function editUrlFor(slug: string): string {
  if (slug.startsWith("reference/api/")) {
    const pkg = slug.slice("reference/api/".length);
    return `${site.github}/tree/main/packages/${pkg}`;
  }
  const file = getSlugFileMap().get(slug);
  return file ? `${site.siteRepo}/edit/main/lib/docs/pages/${file}` : `${site.siteRepo}/tree/main/lib/docs/pages`;
}

/** GitHub Issue Form URL pre-filled with the canonical page URL. */
export function issueUrlFor(href: string): string {
  const pageUrl = `${site.url}${href}`;
  return `${site.siteRepo}/issues/new?template=page_problem.yml&page=${encodeURIComponent(pageUrl)}`;
}
