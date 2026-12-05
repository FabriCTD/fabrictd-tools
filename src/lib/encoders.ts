// Small hand-written encoders/decoders for formats the WASM codecs don't cover.

export function sniff(b: Uint8Array): string {
  const s = (o: number, t: string) => [...t].every((c, i) => b[o + i] === c.charCodeAt(0));
  if (b[0] === 0xff && b[1] === 0xd8) return 'jpeg';
  if (s(0, '\x89PNG')) return 'png';
  if (s(0, 'GIF8')) return 'gif';
  if (s(0, 'RIFF') && s(8, 'WEBP')) return 'webp';
  if (s(4, 'ftyp') && (s(8, 'avif') || s(8, 'avis') || s(8, 'mif1'))) return 'avif';
  if (s(4, 'ftyp') && (s(8, 'heic') || s(8, 'heix') || s(8, 'hevc'))) return 'heic';
  if ((b[0] === 0xff && b[1] === 0x0a) || s(4, 'JXL ')) return 'jxl';
  if (s(0, 'BM')) return 'bmp';
  if (s(0, 'II*\0') || s(0, 'MM\0*')) return 'tiff';
  if (s(0, 'qoif')) return 'qoi';
  if (b[0] === 0 && b[1] === 0 && b[2] === 1 && b[3] === 0) return 'ico';
  if (s(0, '<svg') || s(0, '<?xml')) return 'svg';
  return '';
}

export function encodeBmp(img: ImageData): ArrayBuffer {
  const { width: w, height: h, data } = img, hdr = 14 + 108, size = hdr + w * h * 4;
  const buf = new ArrayBuffer(size), v = new DataView(buf);
  v.setUint16(0, 0x4d42, true); v.setUint32(2, size, true); v.setUint32(10, hdr, true);
  v.setUint32(14, 108, true); v.setInt32(18, w, true); v.setInt32(22, -h, true); // top-down
  v.setUint16(26, 1, true); v.setUint16(28, 32, true); v.setUint32(30, 3, true); v.setUint32(34, w * h * 4, true);
  v.setUint32(38, 2835, true); v.setUint32(42, 2835, true);
  v.setUint32(54, 0x00ff0000, true); v.setUint32(58, 0x0000ff00, true); v.setUint32(62, 0x000000ff, true); v.setUint32(66, 0xff000000, true);
  v.setUint32(70, 0x57696e20, true); // 'Win ' colour space
  const out = new Uint8Array(buf, hdr);
  for (let i = 0; i < w * h * 4; i += 4) { out[i] = data[i + 2]; out[i + 1] = data[i + 1]; out[i + 2] = data[i]; out[i + 3] = data[i + 3]; }
  return buf;
}

async function scaledPng(img: ImageData, s: number) {
  const src = new OffscreenCanvas(img.width, img.height); src.getContext('2d')!.putImageData(img, 0, 0);
  const c = new OffscreenCanvas(s, s), x = c.getContext('2d')!;
  x.imageSmoothingQuality = 'high';
  const k = Math.min(s / img.width, s / img.height), w = img.width * k, h = img.height * k;
  x.drawImage(src, (s - w) / 2, (s - h) / 2, w, h);
  return new Uint8Array(await (await c.convertToBlob({ type: 'image/png' })).arrayBuffer());
}

export async function encodeIco(img: ImageData, sizes: number[]): Promise<ArrayBuffer> {
  const pngs = await Promise.all(sizes.map((s) => scaledPng(img, s)));
  const head = 6 + 16 * sizes.length, total = head + pngs.reduce((a, p) => a + p.length, 0);
  const buf = new ArrayBuffer(total), v = new DataView(buf), u = new Uint8Array(buf);
  v.setUint16(2, 1, true); v.setUint16(4, sizes.length, true);
  let off = head;
  sizes.forEach((s, i) => {
    const e = 6 + i * 16;
    u[e] = s >= 256 ? 0 : s; u[e + 1] = s >= 256 ? 0 : s;
    v.setUint16(e + 4, 1, true); v.setUint16(e + 6, 32, true);
    v.setUint32(e + 8, pngs[i].length, true); v.setUint32(e + 12, off, true);
    u.set(pngs[i], off); off += pngs[i].length;
  });
  return buf;
}

export function encodeTiff(img: ImageData): ArrayBuffer {
  const { width: w, height: h, data } = img, n = 11, ifd = 8, extra = ifd + 2 + n * 12 + 4;
  const bpsOff = extra, dataOff = extra + 8, size = dataOff + data.length;
  const buf = new ArrayBuffer(size), v = new DataView(buf);
  v.setUint16(0, 0x4949, true); v.setUint16(2, 42, true); v.setUint32(4, ifd, true);
  v.setUint16(ifd, n, true);
  const tags: [number, number, number, number][] = [
    [256, 4, 1, w], [257, 4, 1, h], [258, 3, 4, bpsOff], [259, 3, 1, 1], [262, 3, 1, 2],
    [273, 4, 1, dataOff], [277, 3, 1, 4], [278, 4, 1, h], [279, 4, 1, data.length], [284, 3, 1, 1], [338, 3, 1, 2],
  ];
  tags.forEach(([tag, type, count, val], i) => {
    const e = ifd + 2 + i * 12;
    v.setUint16(e, tag, true); v.setUint16(e + 2, type, true); v.setUint32(e + 4, count, true);
    if (type === 3 && count === 1) v.setUint16(e + 8, val, true); else v.setUint32(e + 8, val, true);
  });
  for (let i = 0; i < 4; i++) v.setUint16(bpsOff + i * 2, 8, true);
  new Uint8Array(buf, dataOff).set(data);
  return buf;
}

export async function decodeTiff(buf: ArrayBuffer): Promise<ImageData> {
  const UTIF = (await import('utif')).default;
  const ifds = UTIF.decode(buf); UTIF.decodeImage(buf, ifds[0]);
  const rgba = UTIF.toRGBA8(ifds[0]);
  return new ImageData(new Uint8ClampedArray(rgba.buffer, rgba.byteOffset, rgba.length), ifds[0].width, ifds[0].height);
}

export function encodePpm(img: ImageData): ArrayBuffer {
  const head = new TextEncoder().encode(`P6\n${img.width} ${img.height}\n255\n`);
  const out = new Uint8Array(head.length + img.width * img.height * 3); out.set(head);
  for (let i = 0, j = head.length; i < img.data.length; i += 4) { out[j++] = img.data[i]; out[j++] = img.data[i + 1]; out[j++] = img.data[i + 2]; }
  return out.buffer;
}

// QOI — https://qoiformat.org/qoi-specification.pdf
export function encodeQoi(img: ImageData): ArrayBuffer {
  const { width: w, height: h, data: d } = img, out = new Uint8Array(14 + w * h * 5 + 8), v = new DataView(out.buffer);
  out.set([113, 111, 105, 102]); v.setUint32(4, w); v.setUint32(8, h); out[12] = 4; out[13] = 0;
  const idx = new Uint8Array(256); let p = 14, run = 0, pr = 0, pg = 0, pb = 0, pa = 255;
  const last = d.length - 4;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2], a = d[i + 3];
    if (r === pr && g === pg && b === pb && a === pa) { run++; if (run === 62 || i === last) { out[p++] = 0xc0 | (run - 1); run = 0; } continue; }
    if (run) { out[p++] = 0xc0 | (run - 1); run = 0; }
    const h6 = ((r * 3 + g * 5 + b * 7 + a * 11) % 64) * 4;
    if (idx[h6] === r && idx[h6 + 1] === g && idx[h6 + 2] === b && idx[h6 + 3] === a) out[p++] = h6 / 4;
    else {
      idx[h6] = r; idx[h6 + 1] = g; idx[h6 + 2] = b; idx[h6 + 3] = a;
      if (a === pa) {
        const vr = ((r - pr + 384) % 256) - 128, vg = ((g - pg + 384) % 256) - 128, vb = ((b - pb + 384) % 256) - 128;
        const vgr = vr - vg, vgb = vb - vg;
        if (vr > -3 && vr < 2 && vg > -3 && vg < 2 && vb > -3 && vb < 2) out[p++] = 0x40 | ((vr + 2) << 4) | ((vg + 2) << 2) | (vb + 2);
        else if (vgr > -9 && vgr < 8 && vg > -33 && vg < 32 && vgb > -9 && vgb < 8) { out[p++] = 0x80 | (vg + 32); out[p++] = ((vgr + 8) << 4) | (vgb + 8); }
        else { out[p++] = 0xfe; out[p++] = r; out[p++] = g; out[p++] = b; }
      } else { out[p++] = 0xff; out[p++] = r; out[p++] = g; out[p++] = b; out[p++] = a; }
    }
    pr = r; pg = g; pb = b; pa = a;
  }
  out.set([0, 0, 0, 0, 0, 0, 0, 1], p); p += 8;
  return out.slice(0, p).buffer;
}

export function decodeQoi(b: Uint8Array): ImageData {
  const v = new DataView(b.buffer, b.byteOffset), w = v.getUint32(4), h = v.getUint32(8);
  const px = new Uint8ClampedArray(w * h * 4), idx = new Uint8Array(256);
  let p = 14, r = 0, g = 0, bl = 0, a = 255, run = 0;
  for (let i = 0; i < px.length; i += 4) {
    if (run) run--;
    else {
      const b1 = b[p++];
      if (b1 === 0xfe) { r = b[p++]; g = b[p++]; bl = b[p++]; }
      else if (b1 === 0xff) { r = b[p++]; g = b[p++]; bl = b[p++]; a = b[p++]; }
      else if ((b1 & 0xc0) === 0x00) { const k = b1 * 4; r = idx[k]; g = idx[k + 1]; bl = idx[k + 2]; a = idx[k + 3]; }
      else if ((b1 & 0xc0) === 0x40) { r = (r + ((b1 >> 4) & 3) - 2) & 255; g = (g + ((b1 >> 2) & 3) - 2) & 255; bl = (bl + (b1 & 3) - 2) & 255; }
      else if ((b1 & 0xc0) === 0x80) { const b2 = b[p++], vg = (b1 & 63) - 32; r = (r + vg - 8 + ((b2 >> 4) & 15)) & 255; g = (g + vg) & 255; bl = (bl + vg - 8 + (b2 & 15)) & 255; }
      else run = b1 & 63;
      const k = ((r * 3 + g * 5 + bl * 7 + a * 11) % 64) * 4; idx[k] = r; idx[k + 1] = g; idx[k + 2] = bl; idx[k + 3] = a;
    }
    px[i] = r; px[i + 1] = g; px[i + 2] = bl; px[i + 3] = a;
  }
  return new ImageData(px, w, h);
}
