// Small colour science toolkit. sRGB channels are 0..1.
export type RGB = [number, number, number];
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const r3 = (x: number, d = 2) => Math.round(x * 10 ** d) / 10 ** d;

export function parse(input: string): RGB | null {
  const s = input.trim().toLowerCase();
  let m = s.match(/^#?([0-9a-f]{3,8})$/);
  if (m) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join('');
    if (h.length !== 6 && h.length !== 8) return null;
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as RGB;
  }
  const nums = (s.match(/-?[\d.]+%?/g) ?? []).map((x) => (x.endsWith('%') ? parseFloat(x) / 100 : parseFloat(x)));
  if (s.startsWith('rgb')) return [nums[0], nums[1], nums[2]].map((v, i) => (s.match(/-?[\d.]+%?/g)![i].endsWith('%') ? v : v / 255)) as RGB;
  if (s.startsWith('hsl')) return hslToRgb(nums[0], nums[1] <= 1 ? nums[1] : nums[1] / 100, nums[2] <= 1 ? nums[2] : nums[2] / 100);
  if (s.startsWith('oklch')) return oklchToRgb(nums[0] > 1 ? nums[0] / 100 : nums[0], nums[1], nums[2]);
  // named colour via canvas
  if (/^[a-z]+$/.test(s) && typeof document !== 'undefined') {
    const c = document.createElement('canvas').getContext('2d')!; c.fillStyle = '#000'; c.fillStyle = s;
    const v = c.fillStyle as string; if (v === '#000000' && s !== 'black') return null; return parse(v);
  }
  return null;
}

export const toHex = (c: RGB) => '#' + c.map((v) => Math.round(clamp(v) * 255).toString(16).padStart(2, '0')).join('');
export const to255 = (c: RGB) => c.map((v) => Math.round(clamp(v) * 255)) as RGB;

export function rgbToHsl([r, g, b]: RGB): RGB {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, s, l];
}
export function hslToRgb(h: number, s: number, l: number): RGB {
  const k = (n: number) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return [f(0), f(8), f(4)];
}
export function rgbToHwb(c: RGB): RGB { const [h] = rgbToHsl(c); return [h, Math.min(...c), 1 - Math.max(...c)]; }
export function rgbToCmyk([r, g, b]: RGB): [number, number, number, number] {
  const k = 1 - Math.max(r, g, b); if (k === 1) return [0, 0, 0, 1];
  return [(1 - r - k) / (1 - k), (1 - g - k) / (1 - k), (1 - b - k) / (1 - k), k];
}

const lin = (v: number) => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
const gam = (v: number) => (v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055);

export function rgbToOklab(c: RGB): RGB {
  const [r, g, b] = c.map(lin);
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b);
  const m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b);
  const s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
}
export function oklabToRgb([L, a, b]: RGB): RGB {
  const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s].map(gam) as RGB;
}
export function rgbToOklch(c: RGB): RGB { const [L, a, b] = rgbToOklab(c); return [L, Math.hypot(a, b), ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360]; }
export function oklchToRgb(L: number, C: number, H: number): RGB { const h = (H * Math.PI) / 180; return oklabToRgb([L, C * Math.cos(h), C * Math.sin(h)]); }

export function rgbToLab(c: RGB): RGB {
  const [r, g, b] = c.map(lin);
  let x = (r * .4124 + g * .3576 + b * .1805) / .95047, y = r * .2126 + g * .7152 + b * .0722, z = (r * .0193 + g * .1192 + b * .9505) / 1.08883;
  const f = (t: number) => (t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  [x, y, z] = [f(x), f(y), f(z)];
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}

export const luminance = (c: RGB) => { const [r, g, b] = c.map(lin); return .2126 * r + .7152 * g + .0722 * b; };
export const contrast = (a: RGB, b: RGB) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };

/** APCA Lc (text on background), simplified from SAPC 0.0.98G. */
export function apca(text: RGB, bg: RGB) {
  const Y = (c: RGB) => { const y = .2126729 * c[0] ** 2.4 + .7151522 * c[1] ** 2.4 + .072175 * c[2] ** 2.4; return y > .022 ? y : y + (.022 - y) ** 1.414; };
  const yt = Y(text), yb = Y(bg);
  let c: number;
  if (yb > yt) { c = (yb ** .56 - yt ** .57) * 1.14; return c < .1 ? 0 : (c - .027) * 100; }
  c = (yb ** .65 - yt ** .62) * 1.14; return c > -.1 ? 0 : (c + .027) * 100;
}

export const inGamut = (c: RGB) => c.every((v) => v >= -.0005 && v <= 1.0005);

export function formats(c: RGB) {
  const [r, g, b] = to255(c);
  const [h, s, l] = rgbToHsl(c), [hh, w, bl] = rgbToHwb(c), [L, C, H] = rgbToOklch(c), [lab, la, lb] = rgbToLab(c), [cy, ma, ye, k] = rgbToCmyk(c);
  return {
    HEX: toHex(c),
    RGB: `rgb(${r} ${g} ${b})`,
    HSL: `hsl(${r3(h, 0)} ${r3(s * 100, 0)}% ${r3(l * 100, 0)}%)`,
    HWB: `hwb(${r3(hh, 0)} ${r3(w * 100, 0)}% ${r3(bl * 100, 0)}%)`,
    OKLCH: `oklch(${r3(L * 100, 1)}% ${r3(C, 3)} ${r3(H, 1)})`,
    LAB: `lab(${r3(lab, 1)}% ${r3(la, 1)} ${r3(lb, 1)})`,
    CMYK: `cmyk(${r3(cy * 100, 0)}% ${r3(ma * 100, 0)}% ${r3(ye * 100, 0)}% ${r3(k * 100, 0)}%)`,
  };
}
