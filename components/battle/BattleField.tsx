"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { loadBattle, showVerdict } from "@/lib/battle/client";
import { useBattle } from "./useBattle";

/** Zero, one and dust for each theme. The dark set is the script's own. */
const colors = {
  dark: [["#63aaff", "#ff787a"], "#b4bed2"],
  light: [["#0f5fc2", "#c4262e"], "#66728a"],
} as const;

/**
 * The background of every page: zeros and ones fighting in the page margins.
 * Reading pages get a fainter field.
 */
export function BattleField() {
  const path = usePathname();
  const docs = path.startsWith("/docs");
  const { resolvedTheme } = useTheme();
  const home = path === "/";
  // The home page has its own battle in the hero, so its margins join in only on large screens.
  useBattle({ content: home ? 1440 : docs ? 1296 : 1080, strength: docs ? 0.5 : 1.2 });

  useEffect(() => {
    const [[zero, one], dust] = colors[resolvedTheme === "light" ? "light" : "dark"];
    void loadBattle().then((battle) => battle?.setColors([zero, one], dust));
  }, [resolvedTheme]);

  useEffect(() => {
    // The sign-in panel of the home page sets its own.
    if (!home) showVerdict("challenge");
  }, [home]);

  return null;
}
