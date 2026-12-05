// Lossless metadata removal for JPEG, PNG and WebP. Pixels are never touched.

export interface StripOpts { keepIcc: boolean; keepOrientation: boolean }
export interface StripResult { data: Uint8Array; removed: string[] }

const be16 = (b: Uint8Array, o: number) => (b[o] << 8) | b[o + 1];
const be32 = (b: Uint8Array, o: number) => ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0;
const le32 = (b: Uint8Array, o: number) => (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0;
const ascii = (b: Uint8Array, o: number, n: number) => String.fromCharCode(...b.subarray(o, o + n));
const concat = (parts: Uint8Array[]) => { const out = new Uint8Array(parts.reduce((a, p) => a + p.length, 0)); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out; };

/** Read the EXIF orientation (1–8) out of a JPEG APP1 segment body, or 1. */
function exifOrientation(seg: Uint8Array): number {
  if (ascii(seg, 0, 4) !== 'Exif') return 1;
  const t = 6, le = seg[t] === 0x49, r16 = (o: number) => (le ? seg[t + o] | (seg[t + o + 1] << 8) : be16(seg, t + o)), r32 = (o: number) => (le ? le32(seg, t + o) : be32(seg, t + o));
  const ifd = r32(4), n = r16(ifd);
  for (let i = 0; i < n; i++) { const e = ifd + 2 + i * 12; if (r16(e) === 0x0112) return r16(e + 8) || 1; }
  return 1;
}
/** A minimal APP1 segment holding only the Orientation tag. */
function orientationApp1(o: number): Uint8Array {
  const body = [0x45, 0x78, 0x69, 0x66, 0, 0, 0x4d, 0x4d, 0, 0x2a, 0, 0, 0, 8, 0, 1, 0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, o, 0, 0, 0, 0, 0, 0];
  const len = body.length + 2; return new Uint8Array([0xff, 0xe1, len >> 8, len & 255, ...body]);
}

function jpeg(b: Uint8Array, o: StripOpts): StripResult {
  const parts: Uint8Array[] = [b.subarray(0, 2)], removed = new Set<string>(); let p = 2, orient = 1;
  while (p < b.length) {
    if (b[p] !== 0xff) throw new Error('bad marker');
    const m = b[p + 1];
    if (m === 0xd9) { parts.push(b.subarray(p)); break; }
    if (m === 0xda) { parts.push(b.subarray(p)); break; } // start of scan: copy the rest verbatim
    if (m >= 0xd0 && m <= 0xd7 || m === 0x01) { parts.push(b.subarray(p, p + 2)); p += 2; continue; }
    const len = be16(b, p + 2), seg = b.subarray(p, p + 2 + len), body = b.subarray(p + 4, p + 2 + len);
    let drop = false;
    if (m === 0xe1) { const id = ascii(body, 0, 4); if (id === 'Exif') { orient = exifOrientation(body); removed.add('EXIF'); } else removed.add('XMP'); drop = true; }
    else if (m === 0xe2 && ascii(body, 0, 11) === 'ICC_PROFILE') { if (!o.keepIcc) { drop = true; removed.add('ICC'); } }
    else if (m === 0xed) { drop = true; removed.add('IPTC'); }
    else if (m === 0xfe) { drop = true; removed.add('COM'); }
    else if (m >= 0xe3 && m <= 0xef && m !== 0xee) { drop = true; removed.add('APP' + (m - 0xe0)); }
    if (!drop) parts.push(seg);
    p += 2 + len;
  }
  if (o.keepOrientation && orient > 1) parts.splice(1, 0, orientationApp1(orient));
  return { data: concat(parts), removed: [...removed] };
}

function png(b: Uint8Array, o: StripOpts): StripResult {
  const parts: Uint8Array[] = [b.subarray(0, 8)], removed = new Set<string>(); let p = 8;
  const meta = ['tEXt', 'iTXt', 'zTXt', 'eXIf', 'tIME', 'dSIG'];
  while (p < b.length) {
    const len = be32(b, p), type = ascii(b, p + 4, 4), end = p + 12 + len;
    if (meta.includes(type) || (type === 'iCCP' && !o.keepIcc)) removed.add(type === 'eXIf' ? 'EXIF' : type === 'iCCP' ? 'ICC' : type);
    else parts.push(b.subarray(p, end));
    p = end; if (type === 'IEND') break;
  }
  return { data: concat(parts), removed: [...removed] };
}

function webp(b: Uint8Array, o: StripOpts): StripResult {
  const chunks: Uint8Array[] = [], removed = new Set<string>(); let p = 12, vp8x: Uint8Array | null = null;
  while (p + 8 <= b.length) {
    const id = ascii(b, p, 4), len = le32(b, p + 4), end = p + 8 + len + (len & 1), c = b.slice(p, end);
    if (id === 'EXIF' || id === 'XMP ' || (id === 'ICCP' && !o.keepIcc)) removed.add(id.trim() === 'ICCP' ? 'ICC' : id.trim());
    else { if (id === 'VP8X') vp8x = c; chunks.push(c); }
    p = end;
  }
  if (vp8x) { let f = vp8x[8]; f &= ~0x08; f &= ~0x04; if (!o.keepIcc) f &= ~0x20; vp8x[8] = f; }
  const body = concat(chunks), head = new Uint8Array(12); head.set(b.subarray(0, 12)); const size = body.length + 4;
  head[4] = size & 255; head[5] = (size >> 8) & 255; head[6] = (size >> 16) & 255; head[7] = (size >> 24) & 255;
  return { data: concat([head, body]), removed: [...removed] };
}

export function strip(b: Uint8Array, o: StripOpts): StripResult | null {
  if (b[0] === 0xff && b[1] === 0xd8) return jpeg(b, o);
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e) return png(b, o);
  if (ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 4) === 'WEBP') return webp(b, o);
  return null;
}
