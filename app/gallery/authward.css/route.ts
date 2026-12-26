import { galleryStyles } from "@/lib/gallery";
import { cairoFontFaces } from "@/lib/fonts";

export const dynamic = "force-static";

/** The library's stylesheet with the site's Cairo font, loaded once by every gallery preview frame. */
export function GET() {
  return new Response(cairoFontFaces + galleryStyles, { headers: { "content-type": "text/css; charset=utf-8" } });
}
