// Palette reduction (like Squoosh's "Reduce palette") with optional Floyd–Steinberg dithering.
import { quantize as pnn } from 'gifenc';

export function quantize(img: ImageData, colors: number, dither: boolean): ImageData {
  const pal: number[][] = pnn(img.data, colors, { format: 'rgba4444' });
  const { width: w, height: h } = img, src = new Float32Array(img.data), out = new Uint8ClampedArray(img.data.length);
  const cache = new Map<number, number>();
  const nearest = (r: number, g: number, b: number, a: number) => {
    const key = ((r >> 2) << 18) | ((g >> 2) << 12) | ((b >> 2) << 6) | (a >> 2);
    const hit = cache.get(key); if (hit !== undefined) return hit;
    let best = 0, bd = Infinity;
    for (let i = 0; i < pal.length; i++) {
      const p = pal[i], dr = p[0] - r, dg = p[1] - g, db = p[2] - b, da = (p[3] ?? 255) - a;
      const d = dr * dr * .3 + dg * dg * .59 + db * db * .11 + da * da;
      if (d < bd) { bd = d; best = i; }
    }
    cache.set(key, best); return best;
  };
  const push = (x: number, y: number, e: number[], k: number) => {
    if (x < 0 || x >= w || y >= h) return;
    const j = (y * w + x) * 4; for (let c = 0; c < 4; c++) src[j + c] += e[c] * k;
  };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    const r = Math.max(0, Math.min(255, src[i])), g = Math.max(0, Math.min(255, src[i + 1])), b = Math.max(0, Math.min(255, src[i + 2])), a = Math.max(0, Math.min(255, src[i + 3]));
    const p = pal[nearest(r | 0, g | 0, b | 0, a | 0)];
    out[i] = p[0]; out[i + 1] = p[1]; out[i + 2] = p[2]; out[i + 3] = p[3] ?? 255;
    if (dither) {
      const e = [r - p[0], g - p[1], b - p[2], a - (p[3] ?? 255)];
      push(x + 1, y, e, 7 / 16); push(x - 1, y + 1, e, 3 / 16); push(x, y + 1, e, 5 / 16); push(x + 1, y + 1, e, 1 / 16);
    }
  }
  return new ImageData(out, w, h);
}
