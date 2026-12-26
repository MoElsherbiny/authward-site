import data from "./screens.json";
import type { GalleryMode } from "./frame";

export type GalleryGroup = "Sign in" | "Account" | "Organizations";
export type GalleryScreen = {
  id: string;
  title: string;
  group: GalleryGroup;
  code: string;
  html: Record<GalleryMode, string>;
};

/** Built from the library's snapshot tests by `pnpm gallery:export` in the Authward repo. */
const gallery = data as { styles: string; screens: GalleryScreen[] };

export const galleryStyles: string = gallery.styles;

export function galleryScreens(group: GalleryGroup): GalleryScreen[] {
  return gallery.screens.filter((screen) => screen.group === group);
}

/** The import line and the JSX, ready to paste into a React app. */
export function galleryCode(screen: GalleryScreen): string {
  const name = /^<([A-Z][A-Za-z]+)/.exec(screen.code)?.[1] ?? "SignIn";
  return `import { ${name} } from "@authward/react-ui";\n\n${screen.code}`;
}
