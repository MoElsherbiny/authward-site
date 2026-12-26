"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Icon } from "@/components/ui/Icon";
import { getCachedSearchIndex, loadSearchIndex, searchDocs, type SearchEntry } from "@/lib/search";
import { SearchResults } from "./SearchResults";

const FOCUSABLE = 'input, button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function SearchDialog({ initialItems }: { initialItems: SearchEntry[] }) {
  const router = useRouter();
  const listboxId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [scrollTick, setScrollTick] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [shortcut, setShortcut] = useState("Ctrl K");
  const [fullItems, setFullItems] = useState<SearchEntry[] | null>(() => getCachedSearchIndex());
  const [loading, setLoading] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  const ensureIndex = useCallback(() => {
    const cached = getCachedSearchIndex();
    if (cached) {
      setFullItems(cached);
      return;
    }
    setLoading(true);
    loadSearchIndex().then((data) => {
      if (data.length > 0) setFullItems(data);
      setLoading(false);
    });
  }, []);

  const items = query.trim().length > 0 && fullItems ? fullItems : initialItems;
  const results = useMemo(() => searchDocs(items, query, 12), [items, query]);

  useEffect(() => {
    setMounted(true);
    if (/(Mac|iPhone|iPod|iPad)/i.test(navigator.platform || navigator.userAgent)) {
      setShortcut("⌘K");
    }
  }, []);

  const closeDialog = useCallback((restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) requestAnimationFrame(() => openerRef.current?.focus());
  }, []);

  const openDialog = useCallback(() => {
    openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    ensureIndex();
    setOpen(true);
  }, [ensureIndex]);

  useEffect(() => {
    function onKey(event: globalThis.KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (open) closeDialog(true);
        else openDialog();
      } else if (open && event.key === "Escape") {
        event.preventDefault();
        closeDialog(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, closeDialog, openDialog]);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setActive(0);
    setScrollTick(0);
    document.body.style.overflow = "hidden";
    const frame = requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = "";
    };
  }, [open]);

  function go(item: SearchEntry | undefined) {
    if (!item) return;
    closeDialog(false);
    router.push(item.href);
  }

  function onDialogKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      closeDialog(true);
      return;
    }
    if (event.key !== "Tab" || !dialogRef.current) return;
    const focusables = [...dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function onInputKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((i) => (results.length === 0 ? 0 : Math.min(i + 1, results.length - 1)));
      setScrollTick((t) => t + 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
      setScrollTick((t) => t + 1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      go(results[active]);
    }
  }

  const activeOptionId = results[active] ? `${listboxId}-opt-${active}` : undefined;

  return (
    <>
      <button
        type="button"
        onClick={openDialog}
        onMouseEnter={ensureIndex}
        onFocus={ensureIndex}
        className="inline-flex h-11 items-center gap-2 px-3.5 max-[359px]:px-2.5 text-sm text-muted transition-colors hover:text-fg md:me-2 md:h-10 md:w-56 md:rounded-md md:border md:border-line md:hover:border-fg/50"
        aria-label="Search the docs"
      >
        <Icon name="search" className="h-4 w-4" />
        <span className="hidden md:inline">Search docs</span>
        <kbd className="ms-auto hidden font-mono text-xs text-subtle md:inline">{shortcut}</kbd>
      </button>
      {mounted ? createPortal(
        <AnimatePresence>
          {open ? (
            <motion.div
              className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-[8vh]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => closeDialog(true)}
            >
              <motion.div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-label="Search the docs"
                className="w-full max-w-2xl overflow-hidden rounded-xl border border-line bg-ink"
                initial={{ y: 12, scale: 0.98 }}
                animate={{ y: 0, scale: 1 }}
                exit={{ y: 12, scale: 0.98 }}
                onClick={(e) => e.stopPropagation()}
                onKeyDown={onDialogKeyDown}
              >
                <div className="flex items-center gap-2 border-b border-line px-4 focus-within:border-fg">
                  <Icon name="search" className="h-4 w-4 shrink-0 text-subtle" />
                  <input
                    ref={inputRef}
                    type="search"
                    role="combobox"
                    aria-expanded={results.length > 0}
                    aria-controls={results.length > 0 ? listboxId : undefined}
                    aria-autocomplete="list"
                    aria-activedescendant={activeOptionId}
                    aria-label="Search documentation"
                    value={query}
                    onChange={(e) => { setQuery(e.target.value); setActive(0); }}
                    onKeyDown={onInputKey}
                    placeholder="Search pages, options, error codes, endpoints…"
                    className="h-16 min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-subtle [&::-webkit-search-cancel-button]:hidden"
                  />
                  {query ? (
                    <button
                      type="button"
                      onClick={() => { setQuery(""); setActive(0); inputRef.current?.focus(); }}
                      aria-label="Clear search"
                      className="min-h-11 px-2 text-sm text-subtle transition-colors hover:text-fg"
                    >
                      Clear
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => closeDialog(true)}
                    aria-label="Close search"
                    className="min-h-11 px-2 text-sm text-subtle transition-colors hover:text-fg"
                  >
                    Esc
                  </button>
                </div>
                <SearchResults
                  listboxId={listboxId}
                  results={results}
                  query={query}
                  active={active}
                  scrollTick={scrollTick}
                  loading={loading}
                  onPick={go}
                  onHover={setActive}
                />
                <div className="flex items-center justify-between border-t border-line px-4 py-3 text-[13px] text-subtle">
                  <span className="flex items-center gap-3">
                    <span>↑↓ navigate</span>
                    <span>↵ open</span>
                    <span>Esc close</span>
                  </span>
                  <span aria-live="polite">{results.length} {results.length === 1 ? "result" : "results"}</span>
                </div>
              </motion.div>
            </motion.div>
          ) : null}
        </AnimatePresence>,
        document.body,
      ) : null}
    </>
  );
}
