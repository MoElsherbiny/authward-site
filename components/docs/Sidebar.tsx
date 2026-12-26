"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Collapse } from "@/components/ui/Collapse";
import { Icon } from "@/components/ui/Icon";
import type { IconName } from "@/components/ui/icons";

/** Longer than the opening transition, so the link is measured where it ends up. */
const SETTLED = 340;

export type SidebarSection = { title: string; icon: IconName; links: { title: string; href: string }[] };

function activeSectionTitle(sections: SidebarSection[], pathname: string): string | undefined {
  return sections.find((s) => s.links.some((l) => l.href === pathname))?.title;
}

export function Sidebar({ sections }: { sections: SidebarSection[] }) {
  const pathname = usePathname();
  const baseId = useId();
  const activeLinkRef = useRef<HTMLAnchorElement>(null);

  const [open, setOpen] = useState<Record<string, boolean>>(() => {
    const active = activeSectionTitle(sections, pathname);
    const initial: Record<string, boolean> = {};
    for (const s of sections) {
      initial[s.title] = active ? s.title === active : s.title === sections[0]?.title;
    }
    return initial;
  });

  const activeSection = activeSectionTitle(sections, pathname);

  useEffect(() => {
    if (activeSection) {
      setOpen((prev) => (prev[activeSection] ? prev : { ...prev, [activeSection]: true }));
    }
  }, [activeSection]);

  // Bring the current page into view after a page change only, never when a section is
  // opened or closed by hand. Only the sidebar scrolls, not the page.
  const arrived = useRef(false);
  useEffect(() => {
    const first = !arrived.current;
    const timer = setTimeout(() => {
      arrived.current = true;
      const link = activeLinkRef.current;
      const pane = link?.closest("aside");
      if (!link || !pane) return;
      const row = link.getBoundingClientRect();
      const view = pane.getBoundingClientRect();
      if (row.top >= view.top + 24 && row.bottom <= view.bottom - 24) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      pane.scrollBy({ top: row.top - view.top - view.height / 3, behavior: first || reduced ? "instant" : "smooth" });
    }, first ? 0 : SETTLED);
    return () => clearTimeout(timer);
  }, [pathname]);

  function toggle(title: string) {
    setOpen((prev) => ({ ...prev, [title]: !prev[title] }));
  }

  return (
    <nav aria-label="Docs" className="text-[15px]">
      {sections.map((section, idx) => {
        const isOpen = Boolean(open[section.title]);
        const listId = `${baseId}-section-${idx}`;
        const hasCurrent = section.title === activeSection;
        return (
          <div key={section.title}>
            <button
              type="button"
              onClick={() => toggle(section.title)}
              aria-expanded={isOpen}
              aria-controls={listId}
              className={`flex w-full items-center min-h-10 gap-3 rounded-md px-3 py-2 text-start font-medium transition-colors hover:bg-raised ${hasCurrent ? "text-fg" : "text-muted hover:text-fg"}`}
            >
              <Icon name={section.icon} className={`h-4 w-4 shrink-0 ${hasCurrent ? "text-fg" : "text-subtle"}`} />
              <span className="flex-1 leading-snug">{section.title}</span>
              <svg
                viewBox="0 0 24 24"
                aria-hidden
                className={`h-3.5 w-3.5 shrink-0 fill-none stroke-current text-subtle transition-transform duration-300 ease-fold ${isOpen ? "rotate-90" : ""}`}
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m9 6 6 6-6 6" />
              </svg>
            </button>
            <Collapse id={listId} open={isOpen}>
              <ul className="pb-3 pt-1">
                {section.links.map((link) => {
                  const current = pathname === link.href;
                  return (
                    <li key={link.href}>
                      <Link
                        ref={current ? activeLinkRef : undefined}
                        href={link.href}
                        aria-current={current ? "page" : undefined}
                        className="block rounded-md py-1.5 pe-3 ps-10 leading-snug text-muted transition-colors hover:text-fg aria-[current=page]:bg-raised aria-[current=page]:font-medium aria-[current=page]:text-fg"
                      >
                        {link.title}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </Collapse>
          </div>
        );
      })}
    </nav>
  );
}
