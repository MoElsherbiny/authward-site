"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { motion } from "motion/react";

type Tab = { label: string; content: ReactNode };
type Props = { tabs: Tab[]; className?: string };

const PM_STORAGE_KEY = "authward:package-manager";
const SYNC_EVENT = "authward:tabs-sync";
const PM_LABELS = new Set(["npm", "pnpm", "yarn", "bun"]);

/** Accessible tabs; package manager tabs persist in localStorage and sync across the page. */
export function Tabs({ tabs, className = "" }: Props) {
  const [active, setActive] = useState(0);
  const id = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const isPmTabs = tabs.length >= 2 && tabs.every((t) => PM_LABELS.has(t.label.toLowerCase()));
  const pmLabelsKey = isPmTabs ? tabs.map((t) => t.label.toLowerCase()).join(",") : "";

  useEffect(() => {
    if (!pmLabelsKey) return;
    const labels = pmLabelsKey.split(",");
    const applyLabel = (label: string | null) => {
      if (!label) return;
      const idx = labels.indexOf(label.toLowerCase());
      if (idx >= 0) setActive(idx);
    };

    try {
      applyLabel(window.localStorage.getItem(PM_STORAGE_KEY));
    } catch {
      // Ignore storage access errors in restricted contexts.
    }

    const onSync = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;
      if (typeof detail === "string") applyLabel(detail);
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === PM_STORAGE_KEY) applyLabel(event.newValue);
    };

    window.addEventListener(SYNC_EVENT, onSync);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(SYNC_EVENT, onSync);
      window.removeEventListener("storage", onStorage);
    };
  }, [pmLabelsKey]);

  function selectTab(index: number, focus = false) {
    setActive(index);
    if (focus) tabRefs.current[index]?.focus();
    const label = tabs[index]?.label.toLowerCase();
    if (isPmTabs && label) {
      try {
        window.localStorage.setItem(PM_STORAGE_KEY, label);
      } catch {
        // Ignore storage quota or private-mode errors.
      }
      window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: label }));
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (tabs.length === 0) return;
    let next: number | null = null;
    if (event.key === "ArrowRight") next = (active + 1) % tabs.length;
    else if (event.key === "ArrowLeft") next = (active - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = tabs.length - 1;
    if (next !== null) {
      event.preventDefault();
      selectTab(next, true);
    }
  }

  return (
    <div dir="ltr" className={`overflow-hidden rounded-lg border border-line bg-panel ${className}`}>
      <div
        role="tablist"
        onKeyDown={onKeyDown}
        className="flex overflow-x-auto overflow-y-hidden border-b border-line [scrollbar-width:none]"
      >
        {tabs.map((tab, i) => (
          <button
            key={tab.label}
            ref={(el) => { tabRefs.current[i] = el; }}
            id={`${id}-tab-${i}`}
            role="tab"
            type="button"
            tabIndex={i === active ? 0 : -1}
            aria-selected={i === active}
            aria-controls={`${id}-panel-${i}`}
            onClick={() => selectTab(i)}
            className="relative min-h-12 shrink-0 px-4 font-mono text-sm text-muted transition-colors hover:text-fg focus-visible:outline-offset-[-2px] aria-selected:text-fg"
          >
            {tab.label}
            {i === active ? <motion.span layoutId={`${id}-underline`} className="absolute inset-x-0 bottom-0 h-0.5 bg-fg" /> : null}
          </button>
        ))}
      </div>
      {tabs.map((tab, i) => (
        <div key={tab.label} id={`${id}-panel-${i}`} role="tabpanel" aria-labelledby={`${id}-tab-${i}`} hidden={i !== active}>
          {tab.content}
        </div>
      ))}
    </div>
  );
}
