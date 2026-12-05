import qrcode from 'qrcode-generator';

export type Ecc = 'L' | 'M' | 'Q' | 'H';
export type DotShape = 'square' | 'rounded' | 'fluid' | 'dots' | 'classy' | 'diamond' | 'mini' | 'vbars' | 'hbars' | 'plus' | 'star' | 'blob';
export type EyeShape = 'square' | 'rounded' | 'squircle' | 'circle' | 'leaf' | 'shield' | 'dotted';
export type PupilShape = 'square' | 'rounded' | 'circle' | 'leaf' | 'diamond' | 'star';
export type FrameStyle = 'none' | 'box' | 'pill' | 'banner' | 'bubble' | 'polaroid';

export interface Fill { type: 'solid' | 'linear' | 'radial'; c1: string; c2: string; angle: number }
export interface QrStyle {
  ecc: Ecc; margin: number;
  dots: DotShape; eye: EyeShape; pupil: PupilShape;
  fg: Fill; eyeColor: string; pupilColor: string; customEyes: boolean;
  bg: string; transparent: boolean;
  logo?: string; logoSize: number; logoPad: boolean;
  frame: FrameStyle; frameText: string; frameColor: string; frameTextColor: string;
}

export const defaultStyle: QrStyle = {
  ecc: 'M', margin: 3, dots: 'square', eye: 'square', pupil: 'square',
  fg: { type: 'solid', c1: '#111111', c2: '#e2531b', angle: 45 }, eyeColor: '#111111', pupilColor: '#111111', customEyes: false,
  bg: '#ffffff', transparent: false, logoSize: 0.22, logoPad: true,
  frame: 'none', frameText: 'SCAN ME', frameColor: '#111111', frameTextColor: '#ffffff',
};

export interface Matrix { n: number; dark: (r: number, c: number) => boolean; version: number }

const utf8 = (s: string) => unescape(encodeURIComponent(s));

export function makeMatrix(data: string, ecc: Ecc): Matrix {
  const q = qrcode(0, ecc);
  q.addData(utf8(data || ' '), 'Byte');
  q.make();
  const n = q.getModuleCount();
  return { n, dark: (r, c) => r >= 0 && c >= 0 && r < n && c < n && q.isDark(r, c), version: (n - 17) / 4 };
}

const f = (x: number) => +x.toFixed(3);

/** Rounded rect path with per-corner radii [tl, tr, br, bl]. */
function rrect(x: number, y: number, w: number, h: number, r: [number, number, number, number]) {
  const [tl, tr, br, bl] = r;
  return `M${f(x + tl)} ${f(y)}H${f(x + w - tr)}${tr ? `A${tr} ${tr} 0 0 1 ${f(x + w)} ${f(y + tr)}` : ''}V${f(y + h - br)}${br ? `A${br} ${br} 0 0 1 ${f(x + w - br)} ${f(y + h)}` : ''}H${f(x + bl)}${bl ? `A${bl} ${bl} 0 0 1 ${f(x)} ${f(y + h - bl)}` : ''}V${f(y + tl)}${tl ? `A${tl} ${tl} 0 0 1 ${f(x + tl)} ${f(y)}` : ''}Z`;
}
const circle = (cx: number, cy: number, r: number) => `M${f(cx - r)} ${f(cy)}a${r} ${r} 0 1 0 ${f(2 * r)} 0a${r} ${r} 0 1 0 ${f(-2 * r)} 0Z`;
const star = (cx: number, cy: number, R: number, r: number, pts = 4) => {
  let d = '';
  for (let i = 0; i < pts * 2; i++) {
    const a = (Math.PI / pts) * i - Math.PI / 2, rad = i % 2 ? r : R;
    d += `${i ? 'L' : 'M'}${f(cx + rad * Math.cos(a))} ${f(cy + rad * Math.sin(a))}`;
  }
  return d + 'Z';
};

// deterministic pseudo-random for 'blob'
const hash = (a: number, b: number) => { let h = (a * 374761393 + b * 668265263) ^ 0x5bd1e995; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };

function dotPath(shape: DotShape, m: Matrix, r: number, c: number): string {
  const x = c, y = r;
  const T = m.dark(r - 1, c), B = m.dark(r + 1, c), Lf = m.dark(r, c - 1), R = m.dark(r, c + 1);
  switch (shape) {
    case 'square': return `M${x} ${y}h1v1h-1Z`;
    case 'dots': return circle(x + .5, y + .5, .45);
    case 'mini': return `M${f(x + .15)} ${f(y + .15)}h.7v.7h-.7Z`;
    case 'diamond': return `M${f(x + .5)} ${y}L${x + 1} ${f(y + .5)}L${f(x + .5)} ${y + 1}L${x} ${f(y + .5)}Z`;
    case 'plus': return `M${f(x + .32)} ${y}h.36v.32h.32v.36h-.32v.32h-.36v-.32h-.32v-.36h.32Z`;
    case 'star': return star(x + .5, y + .5, .58, .2);
    case 'blob': return circle(x + .5, y + .5, .3 + hash(r, c) * .22);
    case 'rounded': case 'fluid': {
      const k = shape === 'fluid' ? .5 : .3;
      return rrect(x, y, 1, 1, [!T && !Lf ? k : 0, !T && !R ? k : 0, !B && !R ? k : 0, !B && !Lf ? k : 0]);
    }
    case 'classy': return rrect(x, y, 1, 1, [!T && !Lf ? .5 : 0, 0, !B && !R ? .5 : 0, 0]);
    case 'vbars': return rrect(x + .12, y, .76, 1, [T ? 0 : .38, T ? 0 : .38, B ? 0 : .38, B ? 0 : .38]);
    case 'hbars': return rrect(x, y + .12, 1, .76, [Lf ? 0 : .38, R ? 0 : .38, R ? 0 : .38, Lf ? 0 : .38]);
  }
}

/** corner index: 0 = top-left, 1 = top-right, 2 = bottom-left */
function eyePath(shape: EyeShape, x: number, y: number, corner: number): string {
  const ring = (o: [number, number, number, number], i: [number, number, number, number]) => rrect(x, y, 7, 7, o) + rrect(x + 1, y + 1, 5, 5, i);
  const leaf = (big: number, small: number) => {
    const o: [number, number, number, number] = corner === 0 ? [big, small, big, small] : corner === 1 ? [small, big, small, big] : [small, big, small, big];
    const i = o.map((v) => Math.max(0, v - 1)) as [number, number, number, number];
    return ring(o, i);
  };
  switch (shape) {
    case 'square': return ring([0, 0, 0, 0], [0, 0, 0, 0]);
    case 'rounded': return ring([1.6, 1.6, 1.6, 1.6], [.8, .8, .8, .8]);
    case 'squircle': return ring([2.8, 2.8, 2.8, 2.8], [1.9, 1.9, 1.9, 1.9]);
    case 'circle': return circle(x + 3.5, y + 3.5, 3.5) + circle(x + 3.5, y + 3.5, 2.5);
    case 'leaf': return leaf(3, 0);
    case 'shield': {
      const o: [number, number, number, number] = corner === 0 ? [0, 2.6, 3.5, 2.6] : corner === 1 ? [2.6, 0, 2.6, 3.5] : [2.6, 3.5, 2.6, 0];
      return ring(o, o.map((v) => Math.max(0, v - 1)) as any);
    }
    case 'dotted': {
      let d = '';
      for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) if (i === 0 || j === 0 || i === 6 || j === 6) d += circle(x + j + .5, y + i + .5, .42);
      return d;
    }
  }
}

function pupilPath(shape: PupilShape, x: number, y: number, corner: number): string {
  const cx = x + 1.5, cy = y + 1.5;
  switch (shape) {
    case 'square': return `M${x} ${y}h3v3h-3Z`;
    case 'rounded': return rrect(x, y, 3, 3, [.8, .8, .8, .8]);
    case 'circle': return circle(cx, cy, 1.5);
    case 'leaf': return rrect(x, y, 3, 3, corner === 0 ? [1.5, 0, 1.5, 0] : [0, 1.5, 0, 1.5]);
    case 'diamond': return `M${cx} ${f(y - .3)}L${f(x + 3.3)} ${cy}L${cx} ${f(y + 3.3)}L${f(x - .3)} ${cy}Z`;
    case 'star': return star(cx, cy, 2, .9, 5);
  }
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

function fillDef(id: string, fl: Fill) {
  if (fl.type === 'solid') return { def: '', ref: fl.c1 };
  if (fl.type === 'linear') {
    const a = (fl.angle * Math.PI) / 180;
    const x1 = .5 - Math.cos(a) / 2, y1 = .5 - Math.sin(a) / 2, x2 = .5 + Math.cos(a) / 2, y2 = .5 + Math.sin(a) / 2;
    return { def: `<linearGradient id="${id}" x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}"><stop offset="0" stop-color="${fl.c1}"/><stop offset="1" stop-color="${fl.c2}"/></linearGradient>`, ref: `url(#${id})` };
  }
  return { def: `<radialGradient id="${id}" cx=".5" cy=".5" r=".7"><stop offset="0" stop-color="${fl.c1}"/><stop offset="1" stop-color="${fl.c2}"/></radialGradient>`, ref: `url(#${id})` };
}

export interface RenderOut { svg: string; width: number; height: number; matrix: Matrix }

/** Renders a complete QR (with frame) to an SVG string. Units: modules. */
export function renderQr(data: string, s: QrStyle, uid = 'q'): RenderOut {
  const m = makeMatrix(data, s.ecc);
  const n = m.n, M = s.margin;
  const size = n + M * 2;

  // logo excavation box (in modules)
  let logoBox: null | { x: number; y: number; w: number } = null;
  if (s.logo) {
    let w = Math.round(n * s.logoSize);
    if ((n - w) % 2) w++;
    const x = (n - w) / 2;
    logoBox = { x, y: x, w };
  }
  const inEye = (r: number, c: number) => (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
  const inLogo = (r: number, c: number) => !!logoBox && s.logoPad && r >= logoBox.y - .5 && r < logoBox.y + logoBox.w + .5 && c >= logoBox.x - .5 && c < logoBox.x + logoBox.w + .5;

  let dots = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    if (!m.dark(r, c) || inEye(r, c) || inLogo(r, c)) continue;
    dots += dotPath(s.dots, m, r, c);
  }
  const corners: [number, number][] = [[0, 0], [n - 7, 0], [0, n - 7]];
  let eyes = '', pupils = '';
  corners.forEach(([x, y], i) => { eyes += eyePath(s.eye, x, y, i); pupils += pupilPath(s.pupil, x + 2, y + 2, i); });

  const fg = fillDef(uid + 'g', s.fg);
  const eyeFill = s.customEyes ? s.eyeColor : fg.ref;
  const pupilFill = s.customEyes ? s.pupilColor : fg.ref;
  const bg = s.transparent ? 'none' : s.bg;

  // gradient must span the whole code, so use userSpaceOnUse-like bbox via a group
  let qr = `<g transform="translate(${M} ${M})">`;
  qr += `<path d="${dots}" fill="${fg.ref}"/>`;
  qr += `<path d="${eyes}" fill="${eyeFill}" fill-rule="evenodd"/>`;
  qr += `<path d="${pupils}" fill="${pupilFill}"/>`;
  if (s.logo && logoBox) {
    const pad = s.logoPad ? .3 : 0;
    qr += `<image href="${s.logo}" x="${f(logoBox.x + pad)}" y="${f(logoBox.y + pad)}" width="${f(logoBox.w - pad * 2)}" height="${f(logoBox.w - pad * 2)}" preserveAspectRatio="xMidYMid meet"/>`;
  }
  qr += '</g>';

  // ---- frame
  const fc = s.frameColor, tc = s.frameTextColor, text = esc(s.frameText || '');
  const font = `font-family="Helvetica, Arial, sans-serif" font-weight="700" text-anchor="middle" dominant-baseline="central"`;
  let W = size, H = size, ox = 0, oy = 0, frameSvg = '', fs = size * .085;
  const rr = size * .06;
  switch (s.frame) {
    case 'box': {
      const b = size * .045, lab = size * .2;
      W = size + b * 2; H = size + b + lab; ox = b; oy = b;
      frameSvg = `<path d="${rrect(0, 0, W, H, [rr, rr, rr, rr])}" fill="${fc}"/>`
        + `<rect x="${f(b)}" y="${f(b)}" width="${size}" height="${size}" rx="${f(rr * .5)}" fill="${bg === 'none' ? '#fff' : bg}"/>`
        + `<text x="${f(W / 2)}" y="${f(size + b + lab / 2)}" font-size="${f(fs)}" fill="${tc}" ${font}>${text}</text>`;
      break;
    }
    case 'pill': {
      const gap = size * .05, ph = size * .16;
      W = size; H = size + gap + ph;
      frameSvg = `<rect x="${f(size * .12)}" y="${f(size + gap)}" width="${f(size * .76)}" height="${f(ph)}" rx="${f(ph / 2)}" fill="${fc}"/>`
        + `<text x="${f(W / 2)}" y="${f(size + gap + ph / 2)}" font-size="${f(fs)}" fill="${tc}" ${font}>${text}</text>`;
      break;
    }
    case 'banner': {
      const bh = size * .18;
      W = size; H = size + bh; oy = bh;
      frameSvg = `<path d="${rrect(0, 0, W, bh + rr, [rr, rr, 0, 0])}" fill="${fc}"/>`
        + `<text x="${f(W / 2)}" y="${f(bh / 2)}" font-size="${f(fs)}" fill="${tc}" ${font}>${text}</text>`;
      break;
    }
    case 'bubble': {
      const bh = size * .17, tail = size * .06, gap = size * .02;
      W = size; H = size + bh + tail + gap; oy = bh + tail + gap;
      frameSvg = `<path d="${rrect(0, 0, W, bh, [bh / 2, bh / 2, bh / 2, bh / 2])}M${f(W / 2 - tail)} ${f(bh - .01)}L${f(W / 2)} ${f(bh + tail)}L${f(W / 2 + tail)} ${f(bh - .01)}Z" fill="${fc}"/>`
        + `<text x="${f(W / 2)}" y="${f(bh / 2)}" font-size="${f(fs)}" fill="${tc}" ${font}>${text}</text>`;
      break;
    }
    case 'polaroid': {
      const b = size * .06, lab = size * .26;
      W = size + b * 2; H = size + b + lab; ox = b; oy = b;
      frameSvg = `<rect width="${f(W)}" height="${f(H)}" rx="${f(size * .015)}" fill="${fc}"/>`
        + `<text x="${f(W / 2)}" y="${f(size + b + lab / 2)}" font-size="${f(fs)}" fill="${tc}" font-family="'Segoe Script', 'Brush Script MT', cursive" text-anchor="middle" dominant-baseline="central">${text}</text>`;
      break;
    }
  }
  const bgRect = s.frame === 'box' ? '' : bg !== 'none' ? `<rect x="${f(ox)}" y="${f(oy)}" width="${size}" height="${size}" ${s.frame === 'none' ? '' : `rx="${f(rr * .5)}"`} fill="${bg}"/>` : '';
  const logoBg = s.logo && logoBox && s.logoPad && bg !== 'none' ? '' : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f(W)} ${f(H)}" shape-rendering="geometricPrecision"><defs>${fg.def.replace('<linearGradient', '<linearGradient gradientUnits="objectBoundingBox"')}</defs>${frameSvg}${bgRect}${logoBg}<g transform="translate(${f(ox)} ${f(oy)})">${qr}</g></svg>`;
  return { svg, width: W, height: H, matrix: m };
}

/** Rasterise an SVG string to a canvas at the given pixel width. */
export async function rasterize(svg: string, w: number, h: number, px: number, bgFill?: string): Promise<HTMLCanvasElement> {
  const scale = px / w;
  const c = document.createElement('canvas');
  c.width = Math.round(w * scale); c.height = Math.round(h * scale);
  const ctx = c.getContext('2d')!;
  if (bgFill) { ctx.fillStyle = bgFill; ctx.fillRect(0, 0, c.width, c.height); }
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    await img.decode();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, 0, 0, c.width, c.height);
  } finally { URL.revokeObjectURL(url); }
  return c;
}

/** WCAG contrast between two hex colours. */
export function contrast(a: string, b: string) {
  const lum = (hex: string) => {
    const h = hex.replace('#', '');
    const v = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4));
    return .2126 * v[0] + .7152 * v[1] + .0722 * v[2];
  };
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + .05) / (l2 + .05);
}
