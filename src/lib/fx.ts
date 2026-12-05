// Pixel helpers shared by the filter and noise tools. Work on ImageData in place.

/** Three passes of a separable box blur ≈ Gaussian. Radius in px. */
export function blur(img: ImageData, r: number) {
  if (r < 0.5) return;
  const { width: w, height: h, data: d } = img, tmp = new Float32Array(d.length), rad = Math.max(1, Math.round(r / 1.7));
  for (let pass = 0; pass < 3; pass++) {
    box(d, tmp, w, h, rad, true);
    box(tmp, d, w, h, rad, false);
  }
}
function box(src: ArrayLike<number>, dst: { [i: number]: number }, w: number, h: number, r: number, horiz: boolean) {
  const n = r * 2 + 1, lenA = horiz ? h : w, lenB = horiz ? w : h, step = horiz ? 4 : w * 4;
  for (let a = 0; a < lenA; a++) {
    const base = horiz ? a * w * 4 : a * 4;
    for (let c = 0; c < 4; c++) {
      let acc = 0;
      for (let k = -r; k <= r; k++) acc += src[base + Math.min(lenB - 1, Math.max(0, k)) * step + c];
      for (let b = 0; b < lenB; b++) {
        dst[base + b * step + c] = acc / n;
        acc += src[base + Math.min(lenB - 1, b + r + 1) * step + c] - src[base + Math.max(0, b - r) * step + c];
      }
    }
  }
}

/** Deterministic PRNG so previews and exports match. */
export function rng(seed: number) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; }; }
/** Approximately normal noise in [-1, 1]. */
export const gauss = (r: () => number) => (r() + r() + r() - 1.5) / 1.5;

export const clamp255 = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : v);
