/** Shared shapes of the war behind the hero: an army of zeros holds the line against an army of ones. */

export type Side = "zero" | "one";
export type Rect = { x: number; y: number; w: number; h: number; /** How strongly the war shows here, 0 to 1. */ level: number };
export type Layout = { width: number; height: number; quiet: Rect[] };
export type Palette = { zero: string; one: string; glow: boolean };

export type Unit = {
  side: Side;
  x: number; y: number; vx: number; vy: number;
  cell: number;
  /** Its place in the formation: how far behind the front, and its height on the field. */
  depth: number; lane: number;
  sway: number;
  /** The enemy it is running at. */
  target: Unit | null;
  alive: boolean;
};

export type Shard = { x: number; y: number; vx: number; vy: number; life: number; span: number; size: number; side: Side };
export type Bolt = { x: number; y: number; tx: number; ty: number; life: number; side: Side };

export type World = {
  layout: Layout;
  time: number;
  units: Unit[];
  shards: Shard[];
  bolts: Bolt[];
  /** Where the armies meet, as a share of the width, and where it is moving to. */
  front: number;
  goal: number;
  /** The chance that the zeros win one exchange. */
  odds: number;
  /** The edge of the winning sweep in pixels, or null. */
  sweep: number | null;
  /** Seconds before the ones may send new troops. */
  truce: number;
  timers: { fire: number; charge: number };
};
