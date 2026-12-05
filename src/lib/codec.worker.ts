/// <reference lib="webworker" />
// Image codec worker: decode anything the browser or jSquash understands,
// optionally resize, then encode with Squoosh-grade WASM codecs.
import type { CodecRequest, CodecResponse, Fmt } from './codec-types';
import { encodeBmp, encodeIco, encodeTiff, encodeQoi, encodePpm, decodeQoi, decodeTiff, sniff } from './encoders';

const ctx = self as unknown as DedicatedWorkerGlobalScope;

async function decode(buf: ArrayBuffer, type: string): Promise<ImageData> {
  const kind = sniff(new Uint8Array(buf)) || type;
  // Formats the browser can't open everywhere go to WASM decoders first.
  if (kind === 'jxl') return (await import('@jsquash/jxl')).decode(buf);
  if (kind === 'qoi') return decodeQoi(new Uint8Array(buf));
  if (kind === 'tiff') return decodeTiff(buf);
  if (kind === 'heic') {
    const { heicTo } = await import('heic-to/next');
    return bitmapToData(await heicTo({ blob: new Blob([buf], { type: 'image/heic' }), type: 'bitmap' }));
  }
  try {
    const bmp = await createImageBitmap(new Blob([buf], { type }));
    const c = new OffscreenCanvas(bmp.width, bmp.height), x = c.getContext('2d', { willReadFrequently: true })!;
    x.drawImage(bmp, 0, 0); bmp.close();
    return x.getImageData(0, 0, c.width, c.height);
  } catch {
    if (kind === 'avif') return (await import('@jsquash/avif')).decode(buf) as Promise<ImageData>;
    if (kind === 'webp') return (await import('@jsquash/webp')).decode(buf);
    if (kind === 'png') return (await import('@jsquash/png')).decode(buf);
    if (kind === 'jpeg') return (await import('@jsquash/jpeg')).decode(buf);
    throw new Error('unsupported');
  }
}

function bitmapToData(bmp: ImageBitmap) {
  const c = new OffscreenCanvas(bmp.width, bmp.height), x = c.getContext('2d', { willReadFrequently: true })!;
  x.drawImage(bmp, 0, 0); bmp.close();
  return x.getImageData(0, 0, c.width, c.height);
}

/** Rotate (multiples of 90°) and flip. */
function transform(img: ImageData, rotate = 0, flipH = false, flipV = false): ImageData {
  rotate = ((rotate % 360) + 360) % 360;
  if (!rotate && !flipH && !flipV) return img;
  const src = new OffscreenCanvas(img.width, img.height); src.getContext('2d')!.putImageData(img, 0, 0);
  const swap = rotate === 90 || rotate === 270, w = swap ? img.height : img.width, h = swap ? img.width : img.height;
  const c = new OffscreenCanvas(w, h), x = c.getContext('2d', { willReadFrequently: true })!;
  x.translate(w / 2, h / 2); x.rotate((rotate * Math.PI) / 180); x.scale(flipH ? -1 : 1, flipV ? -1 : 1);
  x.drawImage(src, -img.width / 2, -img.height / 2);
  return x.getImageData(0, 0, w, h);
}

/** Place a resized image on a canvas of the target size (contain = letterbox, cover = crop). */
function compose(img: ImageData, w: number, h: number, bg?: string): ImageData {
  if (img.width === w && img.height === h) return img;
  const src = new OffscreenCanvas(img.width, img.height); src.getContext('2d')!.putImageData(img, 0, 0);
  const c = new OffscreenCanvas(w, h), x = c.getContext('2d', { willReadFrequently: true })!;
  if (bg) { x.fillStyle = bg; x.fillRect(0, 0, w, h); }
  x.drawImage(src, Math.round((w - img.width) / 2), Math.round((h - img.height) / 2));
  return x.getImageData(0, 0, w, h);
}

function flatten(img: ImageData, bg: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(bg.slice(i, i + 2), 16));
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const a = d[i + 3] / 255;
    d[i] = d[i] * a + r * (1 - a); d[i + 1] = d[i + 1] * a + g * (1 - a); d[i + 2] = d[i + 2] * a + b * (1 - a); d[i + 3] = 255;
  }
  return img;
}

async function encode(img: ImageData, fmt: Fmt, o: Record<string, any>): Promise<ArrayBuffer> {
  switch (fmt) {
    case 'jpeg': return (await import('@jsquash/jpeg')).encode(flatten(img, o.bg || '#ffffff'), o);
    case 'webp': return (await import('@jsquash/webp')).encode(img, o);
    case 'avif': return (await import('@jsquash/avif')).encode(img, o);
    case 'jxl': return (await import('@jsquash/jxl')).encode(img, o);
    case 'png': {
      if (o.colors && o.colors < 256) img = (await import('./quantize')).quantize(img, o.colors, o.dither ?? true);
      if (!o.level) return (await import('@jsquash/png')).encode(img);
      return (await import('@jsquash/oxipng')).optimise(img, { level: o.level, interlace: !!o.interlace, optimiseAlpha: o.optimiseAlpha ?? true });
    }
    case 'gif': {
      const { GIFEncoder, quantize, applyPalette } = await import('gifenc');
      const pal = quantize(img.data, o.colors || 256, { format: 'rgba4444', oneBitAlpha: true });
      const idx = applyPalette(img.data, pal, 'rgba4444');
      const g = GIFEncoder(); const ti = pal.findIndex((p: number[]) => p[3] === 0);
      g.writeFrame(idx, img.width, img.height, { palette: pal, transparent: ti >= 0, transparentIndex: Math.max(0, ti) });
      g.finish(); return g.bytes().slice().buffer;
    }
    case 'bmp': return encodeBmp(img);
    case 'ico': return encodeIco(img, o.sizes || [16, 32, 48, 256]);
    case 'tiff': return encodeTiff(img);
    case 'qoi': return encodeQoi(img);
    case 'ppm': return encodePpm(flatten(img, o.bg || '#ffffff'));
  }
}

ctx.onmessage = async (e: MessageEvent<CodecRequest>) => {
  const q = e.data;
  try {
    let img = q.image ?? (await decode(q.buf!, q.type || ''));
    if (q.op === 'decode') { ctx.postMessage({ id: q.id, image: img } satisfies CodecResponse, [img.data.buffer]); return; }
    if (q.transform) img = transform(img, q.transform.rotate, q.transform.flipH, q.transform.flipV);
    if (q.resize) {
      const { width: W, height: H, fit = 'stretch' } = q.resize;
      let w = W, h = H;
      if (fit !== 'stretch') { const k = (fit === 'contain' ? Math.min : Math.max)(W / img.width, H / img.height); w = Math.max(1, Math.round(img.width * k)); h = Math.max(1, Math.round(img.height * k)); }
      if (w !== img.width || h !== img.height) {
        const resize = (await import('@jsquash/resize')).default;
        img = await resize(img, { width: w, height: h, method: q.resize.method as any, fitMethod: 'stretch' });
      }
      if (fit !== 'stretch') img = compose(img, W, H, fit === 'contain' ? q.resize.bg : undefined);
    }
    const out = await encode(img, q.fmt!, q.opts || {});
    // JPEG XL can't be shown by most browsers: send back pixels for the preview.
    const view = q.fmt === 'jxl' || q.fmt === 'tiff' || q.fmt === 'qoi' || q.fmt === 'ppm' ? img : undefined;
    ctx.postMessage({ id: q.id, buf: out, width: img.width, height: img.height, view } satisfies CodecResponse, [out]);
  } catch (err) {
    ctx.postMessage({ id: q.id, error: String((err as Error)?.message || err) } satisfies CodecResponse);
  }
};
