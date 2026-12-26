"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Icon } from "@/components/ui/Icon";
import type { NavLink } from "@/lib/site";

type Group = { title: string; links: NavLink[] };

function activeGroupTitle(groups: Group[], pathname: string): string | undefined {
  return groups.find((g) => g.links.some((l) => l.href === pathname))?.title;
}

export function MobileMenu({ links, groups }: { links: NavLink[]; groups: Group[] }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const baseId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);

  const [expanded, setExpanded] = useState<Record<string, boolean>>(() => {
    const active = activeGroupTitle(groups, pathname);
    const initial: Record<string, boolean> = {};
    for (const g of groups) {
      initial[g.title] = active ? g.title === active : g.title === groups[0]?.title;
    }
    return initial;
  });

  useEffect(() => {
    setOpen(false);
    const active = activeGroupTitle(groups, pathname);
    if (active) setExpanded((prev) => (prev[active] ? prev : { ...prev, [active]: true }));
  }, [groups, pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function toggleGroup(title: string) {
    setExpanded((prev) => ({ ...prev, [title]: !prev[title] }));
  }

  return (
    <div className="lg:hidden">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line text-muted transition-colors hover:text-fg"
      >
        <Icon name={open ? "close" : "menu"} />
      </button>
      <AnimatePresence>
        {open ? (
          <motion.nav
            id="mobile-menu"
            aria-label="Mobile"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute inset-x-0 top-full z-40 h-[calc(100dvh-3.5rem)] overflow-y-auto border-t border-line bg-ink px-6 py-6"
          >
            <ul className="space-y-1 border-b border-line pb-5 md:hidden">
              {links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="block py-2 text-lg font-medium">{link.title}</Link>
                </li>
              ))}
            </ul>
            <div className="divide-y divide-line md:mt-0 mt-2">
              {groups.map((group, idx) => {
                const isOpen = Boolean(expanded[group.title]);
                const panelId = `${baseId}-group-${idx}`;
                return (
                  <div key={group.title} className="py-3">
                    <button
                      type="button"
                      onClick={() => toggleGroup(group.title)}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      className="flex w-full items-center justify-between gap-2 py-1 text-left text-xs uppercase tracking-wider text-subtle transition-colors hover:text-fg"
                    >
                      <span>{group.title}</span>
                      <span className="flex items-center gap-2">
                        <span className="text-[11px] tabular-nums">{group.links.length}</span>
                        <svg
                          viewBox="0 0 24 24"
                          aria-hidden
                          className={`h-3.5 w-3.5 fill-none stroke-current transition-transform duration-150 ${isOpen ? "rotate-90" : ""}`}
                          strokeWidth={1.8}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="m9 6 6 6-6 6" />
                        </svg>
                      </span>
                    </button>
                    {isOpen ? (
                      <ul id={panelId} className="mt-2 grid grid-cols-1 gap-x-4 sm:grid-cols-2">
                        {group.links.map((link) => (
                          <li key={link.href}>
                            <Link
                              href={link.href}
                              aria-current={pathname === link.href ? "page" : undefined}
                              className="block py-1.5 text-sm text-muted transition-colors hover:text-fg aria-[current=page]:font-medium aria-[current=page]:text-fg"
                            >
                              {link.title}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
