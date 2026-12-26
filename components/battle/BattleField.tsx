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
 * Reading pages get a wider clear column and a fainter field.
 */
export function BattleField() {
  const docs = usePathname().startsWith("/docs");
  const { resolvedTheme } = useTheme();
  useBattle({ content: docs ? 1216 : 1080, strength: docs ? 0.6 : 1.45 });

  useEffect(() => {
    const [[zero, one], dust] = colors[resolvedTheme === "light" ? "light" : "dark"];
    void loadBattle().then((battle) => battle?.setColors([zero, one], dust));
  }, [resolvedTheme]);

  useEffect(() => {
    if (docs) showVerdict("challenge");
  }, [docs]);

  return null;
}
