import type { Block } from "./types";

/** Install command for every package manager, shown as tabs. */
export function installTabs(packages: string): Block {
  return {
    type: "tabs",
    tabs: [
      { label: "npm", lang: "bash", code: `npm install ${packages}` },
      { label: "pnpm", lang: "bash", code: `pnpm add ${packages}` },
      { label: "yarn", lang: "bash", code: `yarn add ${packages}` },
      { label: "bun", lang: "bash", code: `bun add ${packages}` },
    ],
  };
}
