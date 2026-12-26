"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { galleryModes, gallerySrcDoc, type GalleryMode } from "@/lib/gallery/frame";

/** The bottom border drawn on the frame, which border-box sizing counts in its height. */
const FRAME_BORDER = 1;

type Props = { id: string; title: string; html: Record<GalleryMode, string>; code: ReactNode };

/** One screen: a live-looking preview in light, dark or Arabic, with its code below. */
export function GalleryItem({ id, title, html, code }: Props) {
  const [mode, setMode] = useState<GalleryMode>("light");
  const [height, setHeight] = useState(360);

  // The frame is same-origin but runs no script, so the page can read its height.
  const frameRef = useRef<HTMLIFrameElement>(null);
  const measure = useCallback(() => {
    const doc = frameRef.current?.contentDocument;
    // Skip the blank page a lazy frame shows before its own content loads.
    if (!doc?.querySelector(".ag-root")) return;
    // Measure the body, not the root: the root is never shorter than the frame itself, so
    // it would stop the frame from shrinking when a shorter style is picked.
    const body = doc.body;
    const fit = Math.max(Math.ceil(body.getBoundingClientRect().height), body.scrollHeight);
    // The frame's 1px bottom border sits inside its height, so add it back.
    setHeight(Math.min(Math.max(fit, 160), 1600) + FRAME_BORDER);
  }, []);

  // The static page can finish loading before React attaches its handlers, so measure on
  // mount too, then on every load. Fonts and the stylesheet can still change the layout
  // after that, so watch the frame's own document as well as the frame's width.
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const observer = new ResizeObserver(measure);
    const watch = () => {
      const body = frame.contentDocument?.body;
      if (body) observer.observe(body);
      measure();
    };
    watch();
    frame.addEventListener("load", watch);
    observer.observe(frame);
    return () => {
      frame.removeEventListener("load", watch);
      observer.disconnect();
    };
  }, [measure, mode]);

  return (
    <section id={`screen-${id}`} className="my-8 scroll-mt-24 overflow-hidden rounded-xl border border-line bg-panel">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
        <h3 className="m-0! text-base font-semibold text-fg">{title}</h3>
        <div role="group" aria-label={`${title} preview style`} className="flex overflow-hidden rounded-md border border-line">
          {galleryModes.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={mode === item.id}
              onClick={() => setMode(item.id)}
              className="min-h-10 px-3 text-sm text-muted transition-colors hover:text-fg aria-pressed:bg-fg aria-pressed:text-ink"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <iframe
        key={mode}
        title={`${title} preview, ${galleryModes.find((item) => item.id === mode)?.label}`}
        srcDoc={gallerySrcDoc(html[mode], mode)}
        sandbox="allow-same-origin"
        referrerPolicy="no-referrer"
        loading="lazy"
        ref={frameRef}
        style={{ height }}
        className="block w-full border-0 border-b border-line"
      />
      {code}
    </section>
  );
}
