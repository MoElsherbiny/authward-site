"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import type { IconName } from "@/components/ui/icons";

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
  const activeIsOpen = activeSection ? Boolean(open[activeSection]) : false;

  useEffect(() => {
    if (activeSection) {
      setOpen((prev) => (prev[activeSection] ? prev : { ...prev, [activeSection]: true }));
    }
  }, [activeSection]);

  useEffect(() => {
    const el = activeLinkRef.current;
    if (!el || !activeIsOpen) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ block: "nearest", behavior: reduced ? "auto" : "smooth" });
  }, [pathname, activeIsOpen]);

  function toggle(title: string) {
    setOpen((prev) => ({ ...prev, [title]: !prev[title] }));
  }

  return (
    <nav aria-label="Docs" className="space-y-3 text-sm">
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
              className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left font-medium transition-colors hover:bg-fg/[0.04] ${hasCurrent ? "text-fg" : "text-muted hover:text-fg"}`}
            >
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-line bg-gradient-to-b from-fg/[0.08] to-transparent text-fg">
                <Icon name={section.icon} className="h-3.5 w-3.5" />
              </span>
              <span className="flex-1 truncate">{section.title}</span>
              <svg
                viewBox="0 0 24 24"
                aria-hidden
                className={`h-3.5 w-3.5 shrink-0 fill-none stroke-current text-subtle transition-transform duration-150 ${isOpen ? "rotate-90" : ""}`}
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m9 6 6 6-6 6" />
              </svg>
            </button>
            {isOpen ? (
              <ul id={listId} className="ms-5 mt-1.5 border-s border-line">
                {section.links.map((link) => {
                  const current = pathname === link.href;
                  return (
                    <li key={link.href}>
                      <Link
                        ref={current ? activeLinkRef : undefined}
                        href={link.href}
                        aria-current={current ? "page" : undefined}
                        className="-ms-px block border-s border-transparent py-1 ps-4 text-muted transition-colors hover:text-fg aria-[current=page]:border-fg aria-[current=page]:font-medium aria-[current=page]:text-fg"
                      >
                        {link.title}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </div>
        );
      })}
    </nav>
  );
}
