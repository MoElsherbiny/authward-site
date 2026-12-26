const zero = ["01110", "10001", "10001", "10001", "10001", "10001", "01110"];
const one = ["00100", "01100", "00100", "00100", "00100", "00100", "01110"];

function cells(rows: string[]): [x: number, y: number][] {
  return rows.flatMap((row, y) => [...row].flatMap((bit, x): [number, number][] => (bit === "1" ? [[x - 2, y - 3]] : [])));
}

/** The lit pixels of each digit, measured from its middle. Digits shatter along them. */
export const pixels = { zero: cells(zero), one: cells(one) };

const SCALE = 6;
const PAD = 5;

export type Glyph = { image: HTMLCanvasElement; w: number; h: number };

/** Draws one digit once, with its light, so that a frame only copies it. */
export function makeGlyph(digit: "zero" | "one", color: string, glow: boolean): Glyph {
  const image = document.createElement("canvas");
  const w = 5 + PAD * 2;
  const h = 7 + PAD * 2;
  image.width = w * SCALE;
  image.height = h * SCALE;
  const ctx = image.getContext("2d");
  if (ctx) {
    ctx.fillStyle = color;
    if (glow) {
      ctx.shadowColor = color;
      ctx.shadowBlur = SCALE * 3.4;
    }
    for (const [x, y] of pixels[digit]) ctx.fillRect((x + 2 + PAD) * SCALE, (y + 3 + PAD) * SCALE, SCALE, SCALE);
  }
  return { image, w, h };
}
