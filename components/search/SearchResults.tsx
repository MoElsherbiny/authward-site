import { useEffect, useRef } from "react";
import { extractSnippet, type SearchEntry } from "@/lib/search";

type Props = {
  listboxId: string;
  results: SearchEntry[];
  query: string;
  active: number;
  scrollTick: number;
  loading: boolean;
  onPick: (item: SearchEntry) => void;
  onHover: (index: number) => void;
};

export function SearchResults({ listboxId, results, query, active, scrollTick, loading, onPick, onHover }: Props) {
  const activeRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    if (scrollTick > 0) activeRef.current?.scrollIntoView({ block: "nearest" });
  }, [active, scrollTick]);

  if (loading && query.trim().length > 0 && results.length === 0) {
    return <p className="px-4 py-8 text-center text-sm text-subtle">Loading search index…</p>;
  }

  if (results.length === 0) {
    return <p className="px-4 py-8 text-center text-sm text-subtle">No matching pages or sections. Try a shorter keyword.</p>;
  }

  const hasQuery = query.trim().length > 0;

  return (
    <ul id={listboxId} role="listbox" aria-label="Search results" className="max-h-96 overflow-y-auto p-2">
      {results.map((item, i) => {
        const isSelected = i === active;
        const snippet = hasQuery ? extractSnippet(item.text, query) : "";
        return (
          <li
            key={`${item.href}-${i}`}
            ref={isSelected ? activeRef : undefined}
            id={`${listboxId}-opt-${i}`}
            role="option"
            aria-selected={isSelected}
            onClick={() => onPick(item)}
            onMouseEnter={() => onHover(i)}
            className={`cursor-pointer rounded-md px-3 py-2.5 transition-colors ${isSelected ? "bg-fg/[0.08]" : "hover:bg-fg/[0.04]"}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex min-w-0 items-center gap-1.5 text-sm font-medium text-fg">
                {item.parent ? <span aria-hidden className="text-xs text-subtle">#</span> : null}
                <span className="truncate">{item.title}</span>
              </span>
              <span className="shrink-0 text-[11px] text-subtle">
                {item.parent ? `${item.section} · ${item.parent}` : item.section}
              </span>
            </div>
            {snippet ? <p className="mt-1 line-clamp-1 text-xs text-muted">{snippet}</p> : null}
          </li>
        );
      })}
    </ul>
  );
}
