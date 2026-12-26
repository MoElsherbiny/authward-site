/** Safe to import from client components: no gallery data here. */
export type GalleryMode = "light" | "dark" | "rtl";

export const galleryModes: { id: GalleryMode; label: string }[] = [
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
  { id: "rtl", label: "Arabic" },
];

/** Served by app/gallery/authward.css, so the stylesheet is downloaded once. */
export const galleryStylesheet = "/gallery/authward.css";

/**
 * The page shown in a preview frame. The markup is static: it comes from the library's
 * snapshot tests, holds no script, and the frame's sandbox blocks scripts, forms and
 * navigation. Fields and buttons can be hovered, focused and typed in, so a reader can see
 * every state, but nothing can be sent anywhere.
 */
export function gallerySrcDoc(html: string, mode: GalleryMode): string {
  const dark = mode === "dark";
  // The frame is sized to fit its page, so the page itself never needs a scrollbar.
  const page = `html,body{margin:0;background:${dark ? "#0a0a0a" : "#fff"}}html{overflow:hidden}body{padding:32px 16px}`;
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="color-scheme" content="${dark ? "dark" : "light"}"><base target="_blank"><link rel="stylesheet" href="${galleryStylesheet}"><style>${page}</style></head><body>${html}</body></html>`;
}
