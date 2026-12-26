import Link from "next/link";
import { docHref } from "@/lib/docs/registry";
import type { DocPage } from "@/lib/docs/types";

function PagerLink({ page, dir }: { page: DocPage; dir: "prev" | "next" }) {
  return (
    <Link
      href={docHref(page)}
      className={`group flex h-full flex-col rounded-lg border border-line px-5 py-4 transition-colors hover:border-fg/40 hover:bg-panel ${dir === "next" ? "items-end text-end" : ""}`}
    >
      <span className="text-sm text-subtle">{dir === "prev" ? "Previous" : "Next"}</span>
      <span className="mt-1 text-lg font-semibold">{page.title}</span>
    </Link>
  );
}

export function Pager({ prev, next }: { prev?: DocPage; next?: DocPage }) {
  return (
    <nav aria-label="Previous and next page" className="mt-10 grid gap-3 sm:grid-cols-2">
      <div>{prev ? <PagerLink page={prev} dir="prev" /> : null}</div>
      <div>{next ? <PagerLink page={next} dir="next" /> : null}</div>
    </nav>
  );
}
