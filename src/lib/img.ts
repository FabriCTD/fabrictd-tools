// Shared helpers for single-image tools: load anything, export anywhere.
import { CodecLane, FMT, type Fmt } from './codec';
import { tr, toast, download } from './ui';
import { sniff } from './encoders';

let lane: CodecLane | null = null;

/** Decode any supported file (incl. HEIC, JXL, TIFF, QOI, SVG) to a canvas. */
export async function loadCanvas(file: Blob, maxSide = 0): Promise<HTMLCanvasElement> {
  const kind = sniff(new Uint8Array(await file.slice(0, 64).arrayBuffer())) || ((file as File).name?.endsWith('.svg') ? 'svg' : '');
  const c = document.createElement('canvas');
  let src: CanvasImageSource | null = null, w = 0, h = 0;
  if (kind === 'svg' || file.type === 'image/svg+xml') {
    const url = URL.createObjectURL(file), im = new Image(); im.src = url; await im.decode(); URL.revokeObjectURL(url);
    src = im; w = im.naturalWidth || 1024; h = im.naturalHeight || 1024;
  } else if (!['heic', 'jxl', 'tiff', 'qoi'].includes(kind)) {
    try { const b = await createImageBitmap(file); src = b; w = b.width; h = b.height; } catch { /* fall through to WASM */ }
  }
  if (!src) {
    const r = await (lane ??= new CodecLane()).run({ op: 'decode', buf: await file.arrayBuffer(), type: file.type });
    const img = r.image!; c.width = img.width; c.height = img.height; c.getContext('2d')!.putImageData(img, 0, 0);
    return maxSide ? fitCanvas(c, maxSide) : c;
  }
  const k = maxSide ? Math.min(1, maxSide / Math.max(w, h)) : 1;
  c.width = Math.round(w * k); c.height = Math.round(h * k);
  const x = c.getContext('2d')!; x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, c.width, c.height);
  if ('close' in src) (src as ImageBitmap).close();
  return c;
}

export function fitCanvas(c: HTMLCanvasElement, maxSide: number) {
  const k = Math.min(1, maxSide / Math.max(c.width, c.height)); if (k === 1) return c;
  const o = document.createElement('canvas'); o.width = Math.round(c.width * k); o.height = Math.round(c.height * k);
  const x = o.getContext('2d')!; x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, o.width, o.height); return o;
}

export const newCanvas = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

/** Encode a canvas: native for PNG/JPG/WebP, WASM worker for the rest. */
export async function canvasBlob(c: HTMLCanvasElement, fmt: Fmt = 'png', quality = 90): Promise<Blob> {
  if (fmt === 'png' || fmt === 'jpeg' || fmt === 'webp') {
    let src = c;
    if (fmt === 'jpeg') { src = newCanvas(c.width, c.height); const x = src.getContext('2d')!; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(c, 0, 0); }
    const b = await new Promise<Blob | null>((r) => src.toBlob(r, FMT[fmt].mime, quality / 100));
    if (b && (fmt !== 'webp' || b.type === 'image/webp')) return b;
  }
  const image = c.getContext('2d')!.getImageData(0, 0, c.width, c.height);
  const r = await (lane ??= new CodecLane()).run({ op: 'encode', image, fmt, opts: { quality, level: 2 } }, [image.data.buffer]);
  return new Blob([r.buf!], { type: FMT[fmt].mime });
}

/** Single image picker: drop zone + click + paste. */
export function imageInput(zone: HTMLElement, input: HTMLInputElement, onFiles: (f: File[]) => void) {
  const accept = (fs: File[]) => { const ok = fs.filter((f) => f.type.startsWith('image/') || /\.(heic|heif|jxl|qoi|tiff?|svg)$/i.test(f.name)); if (ok.length) onFiles(ok); else toast(tr('Eso no parece una imagen', "That doesn't look like an image")); };
  zone.addEventListener('click', () => input.click());
  zone.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
  input.addEventListener('change', () => { if (input.files?.length) accept([...input.files]); input.value = ''; });
  for (const el of [zone, document.querySelector<HTMLElement>('.tool')!]) {
    el.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('over'); });
    el.addEventListener('dragleave', () => zone.classList.remove('over'));
    el.addEventListener('drop', (e) => { e.preventDefault(); zone.classList.remove('over'); if (e.dataTransfer?.files.length) accept([...e.dataTransfer.files]); });
  }
  addEventListener('paste', (e) => { if ((e.target as HTMLElement).closest('input, textarea')) return; const f = [...(e.clipboardData?.files || [])]; if (f.length) accept(f); });
}

/** Wire an <ExportBar>: format select, quality, download and copy. */
export function wireExport(root: HTMLElement, get: () => HTMLCanvasElement | null | Promise<HTMLCanvasElement | null>, name: () => string) {
  const sel = root.querySelector<HTMLSelectElement>('[data-x-fmt]')!, q = root.querySelector<HTMLInputElement>('[data-x-q]')!, qw = root.querySelector<HTMLElement>('[data-x-qw]')!;
  const upd = () => { qw.hidden = !['jpeg', 'webp', 'avif', 'jxl'].includes(sel.value); root.querySelector('[data-x-qv]')!.textContent = q.value; };
  sel.addEventListener('change', upd); q.addEventListener('input', upd); upd();
  const k = 'ftd:xfmt:' + location.pathname; const saved = localStorage.getItem(k); if (saved) { sel.value = saved; upd(); }
  sel.addEventListener('change', () => localStorage.setItem(k, sel.value));
  root.querySelector('[data-x-dl]')!.addEventListener('click', async () => {
    const c = await get(); if (!c) return toast(tr('Primero cargá una imagen', 'Load an image first'));
    const f = sel.value as Fmt; download(await canvasBlob(c, f, +q.value), `${name()}.${FMT[f].ext}`);
  });
  root.querySelector('[data-x-copy]')?.addEventListener('click', async () => {
    const c = await get(); if (!c) return;
    try { const b = await canvasBlob(c, 'png'); await navigator.clipboard.write([new ClipboardItem({ 'image/png': b })]); toast(tr('Imagen copiada', 'Image copied')); }
    catch { toast(tr('Tu navegador no deja copiar imágenes', "Your browser can't copy images")); }
  });
}

export const baseName = (f?: File | null) => (f?.name || 'imagen').replace(/\.[^.]+$/, '');
