import { makeGlyph } from "./glyphs";
import type { Layout, Palette, World } from "./types";

/** How strongly to draw at a point: quiet behind text, and full again a little way off. */
function loudness({ quiet }: Layout, x: number, y: number): number {
  let level = 1;
  for (const r of quiet) {
    const away = Math.hypot(Math.max(r.x - x, 0, x - r.x - r.w), Math.max(r.y - y, 0, y - r.y - r.h));
    level = Math.min(level, r.level + (1 - r.level) * Math.min(1, away / 80));
  }
  return level;
}

export function createPainter(ctx: CanvasRenderingContext2D, palette: Palette, scale: number): (world: World) => void {
  const glyphs = { zero: makeGlyph("zero", palette.zero, palette.glow), one: makeGlyph("one", palette.one, palette.glow) };

  return (world) => {
    const { layout } = world;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, layout.width, layout.height);
    ctx.globalCompositeOperation = palette.glow ? "lighter" : "source-over";
    if (world.sweep !== null) {
      // The light of the winning sweep, soft on both sides.
      const tail = 420;
      const lead = 90;
      const light = ctx.createLinearGradient(world.sweep - tail, 0, world.sweep + lead, 0);
      light.addColorStop(0, `${palette.zero}00`);
      light.addColorStop(tail / (tail + lead), palette.zero);
      light.addColorStop(1, `${palette.zero}00`);
      ctx.globalAlpha = 0.2;
      ctx.fillStyle = light;
      ctx.fillRect(world.sweep - tail, 0, tail + lead, layout.height);
    }
    for (const b of world.bolts) {
      ctx.globalAlpha = b.life * loudness(layout, (b.x + b.tx) / 2, b.ty);
      ctx.strokeStyle = palette[b.side];
      ctx.lineWidth = 1 + b.life;
      ctx.beginPath();
      ctx.moveTo(b.x + (b.tx - b.x) * (1 - b.life) * 0.8, b.y + (b.ty - b.y) * (1 - b.life) * 0.8);
      ctx.lineTo(b.tx, b.ty);
      ctx.stroke();
    }
    for (const s of world.shards) {
      ctx.globalAlpha = (s.life / s.span) * loudness(layout, s.x, s.y);
      ctx.fillStyle = palette[s.side];
      ctx.fillRect(s.x, s.y, s.size, s.size);
    }
    for (const u of world.units) {
      const glyph = glyphs[u.side];
      // Troops at the back are fainter, so the front reads as the front.
      ctx.globalAlpha = Math.max(0.3, 1 - u.depth / (layout.width * 0.45)) * loudness(layout, u.x, u.y);
      ctx.drawImage(glyph.image, u.x - (glyph.w * u.cell) / 2, u.y - (glyph.h * u.cell) / 2, glyph.w * u.cell, glyph.h * u.cell);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  };
}
