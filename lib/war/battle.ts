import { pixels } from "./glyphs";
import type { Layout, Side, Unit, World } from "./types";

const MAX_SHARDS = 700;

/** Troops per side for the size of the field. */
const strength = ({ width, height }: Layout): number => Math.round(Math.min(80, Math.max(20, (width * height) / 15000)));

function recruit(world: World, side: Side, onField = false): Unit {
  const { width, height } = world.layout;
  const lane = 0.04 + Math.random() * 0.92;
  // Most troops stand close to the front, and the rest wait behind it.
  const depth = 26 + Math.random() ** 1.7 * width * 0.5;
  const edge = side === "zero" ? -30 - Math.random() * 120 : width + 30 + Math.random() * 120;
  const post = world.front * width + (side === "zero" ? -depth : depth);
  return {
    side, x: onField ? post : edge, y: lane * height, vx: 0, vy: 0,
    cell: 1.25 + Math.random() * 0.95, depth, lane, sway: Math.random() * Math.PI * 2, target: null, alive: true,
  };
}

export function createWorld(layout: Layout): World {
  const world: World = {
    layout, time: 0, units: [], shards: [], bolts: [], front: 0.56, goal: 0.56, odds: 0.5,
    sweep: null, truce: 0, timers: { fire: 0, charge: 0 },
  };
  for (const side of ["zero", "one"] as const) for (let i = strength(layout); i > 0; i--) world.units.push(recruit(world, side, true));
  return world;
}

/** The digit breaks along its own pixels. */
function fall(world: World, unit: Unit, pushX: number, pushY: number): void {
  if (!unit.alive) return;
  unit.alive = false;
  for (const [px, py] of pixels[unit.side]) {
    if (world.shards.length >= MAX_SHARDS) return;
    const span = 0.5 + Math.random() * 0.8;
    world.shards.push({
      x: unit.x + px * unit.cell, y: unit.y + py * unit.cell,
      vx: px * 26 + (Math.random() - 0.5) * 70 + pushX, vy: py * 20 + (Math.random() - 0.5) * 70 + pushY,
      life: span, span, size: unit.cell, side: unit.side,
    });
  }
}

function move(world: World, dt: number): void {
  const { width, height } = world.layout;
  const line = world.front * width;
  for (const u of world.units) {
    const ahead = u.side === "zero" ? 1 : -1;
    let toX = line - ahead * u.depth;
    let toY = u.lane * height + Math.sin(world.time * 1.3 + u.sway) * 9;
    let pace = 120;
    if (u.target) {
      if (u.target.alive) {
        toX = u.target.x;
        toY = u.target.y;
        pace = 300;
      } else u.target = null;
    }
    const dx = toX - u.x;
    const dy = toY - u.y;
    const far = Math.hypot(dx, dy) || 1;
    const speed = Math.min(pace, far * 2.2);
    const turn = 1 - Math.exp(-dt * 4);
    u.vx += ((dx / far) * speed - u.vx) * turn;
    u.vy += ((dy / far) * speed - u.vy) * turn;
    u.x += u.vx * dt;
    u.y += u.vy * dt;
    if (u.target && far < 14) {
      const loser = Math.random() < world.odds === (u.side === "zero") ? u.target : u;
      fall(world, loser, u.vx * 0.3, u.vy * 0.3);
      u.target = null;
    }
    if (world.sweep !== null && u.side === "one" && u.x < world.sweep) fall(world, u, 190, (Math.random() - 0.5) * 80);
  }
}

/** The nearest enemy of one soldier, if there is one in range. */
function foe(world: World, unit: Unit, range: number): Unit | null {
  let best: Unit | null = null;
  let near = range;
  for (const other of world.units) {
    if (!other.alive || other.side === unit.side) continue;
    const d = Math.hypot(other.x - unit.x, other.y - unit.y);
    if (d < near) {
      near = d;
      best = other;
    }
  }
  return best;
}

function fight(world: World, dt: number): void {
  world.timers.fire -= dt;
  world.timers.charge -= dt;
  const ready = (side: Side) => {
    const line = world.units.filter((u) => u.alive && u.side === side && !u.target && u.depth < 150);
    return line[Math.floor(Math.random() * line.length)];
  };
  if (world.timers.fire <= 0) {
    world.timers.fire = 0.16 + Math.random() * 0.14;
    const side: Side = Math.random() < world.odds ? "zero" : "one";
    const shooter = ready(side);
    const mark = shooter && foe(world, shooter, 260);
    if (shooter && mark) {
      world.bolts.push({ x: shooter.x, y: shooter.y, tx: mark.x, ty: mark.y, life: 1, side });
      const push = side === "zero" ? 80 : -80;
      if (Math.random() < 0.6) fall(world, mark, push, 0);
      shooter.vx -= push * 0.5;
    }
  }
  if (world.timers.charge <= 0) {
    world.timers.charge = 0.3 + Math.random() * 0.3;
    const runner = ready(Math.random() < 0.5 ? "zero" : "one");
    if (runner) runner.target = foe(world, runner, 300);
  }
}

/** Fallen troops leave the field, and new ones march in from their own edge. */
function reinforce(world: World): void {
  world.units = world.units.filter((u) => u.alive);
  const full = strength(world.layout);
  for (const side of ["zero", "one"] as const) {
    if (side === "one" && world.truce > 0) continue;
    const count = world.units.filter((u) => u.side === side).length;
    if (count < full && Math.random() < 0.22) world.units.push(recruit(world, side));
  }
}

export function step(world: World, dt: number): void {
  world.time += dt;
  world.truce = Math.max(0, world.truce - dt);
  world.front += (world.goal - world.front) * (1 - Math.exp(-dt * 0.9));
  if (world.sweep !== null) {
    world.sweep += dt * world.layout.width * 0.46;
    if (world.sweep > world.layout.width + 460) world.sweep = null;
  }
  move(world, dt);
  fight(world, dt);
  reinforce(world);
  const drag = Math.exp(-dt * 2.2);
  for (const s of world.shards) {
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.vx *= drag;
    s.vy *= drag;
    s.life -= dt;
  }
  for (const b of world.bolts) b.life -= dt * 4.5;
  world.shards = world.shards.filter((s) => s.life > 0);
  world.bolts = world.bolts.filter((b) => b.life > 0);
}
