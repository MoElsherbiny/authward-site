import Link from "next/link";
import { docHref } from "@/lib/docs/registry";
import type { DocPage } from "@/lib/docs/types";

function PagerLink({ page, dir }: { page: DocPage; dir: "prev" | "next" }) {
  return (
    <Link
      href={docHref(page)}
      className={`group flex flex-col rounded-lg border border-line p-4 transition-colors hover:border-fg/25 ${dir === "next" ? "items-end text-end" : ""}`}
    >
      <span className="text-[11px] uppercase tracking-wider text-subtle">{dir === "prev" ? "Previous" : "Next"}</span>
      <span className="mt-1 font-medium">{page.title}</span>
    </Link>
  );
}

export function Pager({ prev, next }: { prev?: DocPage; next?: DocPage }) {
  return (
    <nav aria-label="Previous and next page" className="mt-6 grid gap-3 sm:grid-cols-2">
      <div>{prev ? <PagerLink page={prev} dir="prev" /> : null}</div>
      <div>{next ? <PagerLink page={next} dir="next" /> : null}</div>
    </nav>
  );
}
