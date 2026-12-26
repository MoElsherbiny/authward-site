import Link from "next/link";
import { docHref } from "@/lib/docs/registry";
import type { DocPage } from "@/lib/docs/types";

function PagerLink({ page, dir }: { page: DocPage; dir: "prev" | "next" }) {
  return (
    <Link
      href={docHref(page)}
      className={`group flex h-full flex-col border-t-2 border-fg py-5 transition-colors hover:border-zero hover:text-zero ${dir === "next" ? "items-end text-end" : ""}`}
    >
      <span className="text-sm text-subtle">{dir === "prev" ? "Previous" : "Next"}</span>
      <span className="pixel mt-2 text-2xl leading-tight!">{page.title}</span>
    </Link>
  );
}

export function Pager({ prev, next }: { prev?: DocPage; next?: DocPage }) {
  return (
    <nav aria-label="Previous and next page" className="mt-10 grid gap-8 sm:grid-cols-2">
      <div>{prev ? <PagerLink page={prev} dir="prev" /> : null}</div>
      <div>{next ? <PagerLink page={next} dir="next" /> : null}</div>
    </nav>
  );
}
