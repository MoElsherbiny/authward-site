"use client";

import { useEffect, useState } from "react";
import type { TocItem } from "@/lib/docs/types";

export function Toc({ items, label = "On this page" }: { items: TocItem[]; label?: string }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-100px 0px -65% 0px" },
    );
    for (const item of items) {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [items]);

  if (items.length === 0) return null;

  return (
    <nav aria-label={label} className="text-sm">
      <p className="mb-3 text-[11px] uppercase tracking-wider text-subtle">{label}</p>
      <ul className="space-y-2 border-s border-line">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              aria-current={item.id === active ? "location" : undefined}
              className={`-ms-px block border-s border-transparent text-muted transition-colors hover:text-fg aria-[current=location]:border-fg aria-[current=location]:text-fg ${item.depth === 3 ? "ps-6" : "ps-3"}`}
            >
              {item.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
