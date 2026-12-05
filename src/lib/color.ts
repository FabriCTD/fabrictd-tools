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

// ---------- extras: gamut mapping, colour vision, names, scales ----------
export const linRGB = (c: RGB) => c.map(lin) as RGB;
export const gamRGB = (c: RGB) => c.map((v) => gam(clamp(v))) as RGB;
/** OKLCH → sRGB, reducing chroma until it fits (CSS Color 4 style). */
export function oklchFit(L: number, C: number, H: number): RGB {
  let c = oklchToRgb(L, C, H); if (inGamut(c)) return c;
  let lo = 0, hi = C; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (inGamut(oklchToRgb(L, m, H))) lo = m; else hi = m; }
  return oklchToRgb(L, lo, H).map((v) => clamp(v)) as RGB;
}
/** Machado et al. 2009, severity 1.0, applied in linear RGB. */
export const CVD: Record<string, number[]> = {
  protanopia: [.152286, 1.052583, -.204868, .114503, .786281, .099216, -.003882, -.048116, 1.051998],
  deuteranopia: [.367322, .860646, -.227968, .280085, .672501, .047413, -.01182, .04294, .968881],
  tritanopia: [1.255528, -.076749, -.178779, -.078411, .930809, .147602, .004733, .691367, .3039],
};
export function simulate(c: RGB, type: string, severity = 1): RGB {
  const l = linRGB(c);
  if (type === 'achromatopsia') { const y = .2126 * l[0] + .7152 * l[1] + .0722 * l[2]; return gamRGB(l.map((v) => v + (y - v) * severity) as RGB); }
  const m = CVD[type.replace('omaly', 'opia').replace('anomalia', 'anopia')] || CVD[type]; if (!m) return c;
  const s = [m[0] * l[0] + m[1] * l[1] + m[2] * l[2], m[3] * l[0] + m[4] * l[1] + m[5] * l[2], m[6] * l[0] + m[7] * l[1] + m[8] * l[2]];
  return gamRGB(l.map((v, i) => v + (s[i] - v) * severity) as RGB);
}
/** ΔE OK (Euclidean in OKLab ×100). */
export const deltaE = (a: RGB, b: RGB) => { const p = rgbToOklab(a), q = rgbToOklab(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) * 100; };

const NAMES = 'aliceblue f0f8ff antiquewhite faebd7 aqua 00ffff aquamarine 7fffd4 azure f0ffff beige f5f5dc bisque ffe4c4 black 000000 blanchedalmond ffebcd blue 0000ff blueviolet 8a2be2 brown a52a2a burlywood deb887 cadetblue 5f9ea0 chartreuse 7fff00 chocolate d2691e coral ff7f50 cornflowerblue 6495ed cornsilk fff8dc crimson dc143c darkblue 00008b darkcyan 008b8b darkgoldenrod b8860b darkgray a9a9a9 darkgreen 006400 darkkhaki bdb76b darkmagenta 8b008b darkolivegreen 556b2f darkorange ff8c00 darkorchid 9932cc darkred 8b0000 darksalmon e9967a darkseagreen 8fbc8f darkslateblue 483d8b darkslategray 2f4f4f darkturquoise 00ced1 darkviolet 9400d3 deeppink ff1493 deepskyblue 00bfff dimgray 696969 dodgerblue 1e90ff firebrick b22222 floralwhite fffaf0 forestgreen 228b22 gainsboro dcdcdc ghostwhite f8f8ff gold ffd700 goldenrod daa520 gray 808080 green 008000 greenyellow adff2f honeydew f0fff0 hotpink ff69b4 indianred cd5c5c indigo 4b0082 ivory fffff0 khaki f0e68c lavender e6e6fa lavenderblush fff0f5 lawngreen 7cfc00 lemonchiffon fffacd lightblue add8e6 lightcoral f08080 lightcyan e0ffff lightgoldenrodyellow fafad2 lightgray d3d3d3 lightgreen 90ee90 lightpink ffb6c1 lightsalmon ffa07a lightseagreen 20b2aa lightskyblue 87cefa lightslategray 778899 lightsteelblue b0c4de lightyellow ffffe0 lime 00ff00 limegreen 32cd32 linen faf0e6 maroon 800000 mediumaquamarine 66cdaa mediumblue 0000cd mediumorchid ba55d3 mediumpurple 9370db mediumseagreen 3cb371 mediumslateblue 7b68ee mediumspringgreen 00fa9a mediumturquoise 48d1cc mediumvioletred c71585 midnightblue 191970 mintcream f5fffa mistyrose ffe4e1 moccasin ffe4b5 navajowhite ffdead navy 000080 oldlace fdf5e6 olive 808000 olivedrab 6b8e23 orange ffa500 orangered ff4500 orchid da70d6 palegoldenrod eee8aa palegreen 98fb98 paleturquoise afeeee palevioletred db7093 papayawhip ffefd5 peachpuff ffdab9 peru cd853f pink ffc0cb plum dda0dd powderblue b0e0e6 purple 800080 rebeccapurple 663399 red ff0000 rosybrown bc8f8f royalblue 4169e1 saddlebrown 8b4513 salmon fa8072 sandybrown f4a460 seagreen 2e8b57 seashell fff5ee sienna a0522d silver c0c0c0 skyblue 87ceeb slateblue 6a5acd slategray 708090 snow fffafa springgreen 00ff7f steelblue 4682b4 tan d2b48c teal 008080 thistle d8bfd8 tomato ff6347 turquoise 40e0d0 violet ee82ee wheat f5deb3 white ffffff whitesmoke f5f5f5 yellow ffff00 yellowgreen 9acd32'.split(' ');
export const cssNames: [string, RGB][] = []; for (let i = 0; i < NAMES.length; i += 2) cssNames.push([NAMES[i], parse(NAMES[i + 1])!]);
export function nearestName(c: RGB): [string, number] { let best = cssNames[0], bd = 1e9; for (const n of cssNames) { const d = deltaE(c, n[1]); if (d < bd) { bd = d; best = n; } } return [best[0], bd]; }

/** Tailwind-like 50…950 scale anchored on the input colour, in OKLCH. */
export const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const TL = [.975, .94, .885, .81, .715, .62, .53, .45, .38, .3, .225];
export function scale(c: RGB, anchorAuto = true): { step: number; rgb: RGB }[] {
  const [L, C, H] = rgbToOklch(c);
  let ai = 5; if (anchorAuto) { let bd = 9; TL.forEach((t, i) => { if (Math.abs(t - L) < bd) { bd = Math.abs(t - L); ai = i; } }); }
  const shift = L - TL[ai];
  return STEPS.map((step, i) => {
    const l = Math.min(.99, Math.max(.12, TL[i] + shift * (1 - Math.abs(i - ai) / 10)));
    const edge = i < ai ? (TL[i] - TL[ai]) / (1 - TL[ai] + 1e-6) : (TL[ai] - TL[i]) / (TL[ai] + 1e-6);
    const ch = C * (i === ai ? 1 : 1 - Math.max(0, edge) * (i < ai ? .85 : .35));
    const hh = H + (i < ai ? -1 : 1) * Math.abs(i - ai) * (C > .02 ? .6 : 0);
    return { step, rgb: i === ai ? c : oklchFit(l, ch, hh) };
  });
}
