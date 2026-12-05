// Shared PDF helpers: pdf.js for reading/rendering, pdf-lib for writing. Everything stays in the browser.
import type { PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist';
import { tr } from './ui';

let lib: typeof import('pdfjs-dist') | null = null;
export async function pdfjs() {
  if (lib) return lib;
  lib = await import('pdfjs-dist');
  const worker = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
  lib.GlobalWorkerOptions.workerSrc = worker;
  return lib;
}

/** Open a PDF for reading. Bytes are copied because pdf.js transfers (detaches) the buffer it gets. */
export type PdfDoc = PDFDocumentProxy & { destroy(): Promise<void> };
export async function openPdf(bytes: Uint8Array, password?: string): Promise<PdfDoc> {
  const p = await pdfjs();
  // pdf.js v6 keeps destroy() on the loading task; expose it on the document for cleanup.
  const task = p.getDocument({ data: bytes.slice(), password, cMapUrl: '/pdfjs/cmaps/', cMapPacked: true, standardFontDataUrl: '/pdfjs/standard_fonts/', wasmUrl: '/pdfjs/wasm/', iccUrl: '/pdfjs/iccs/', isEvalSupported: false } as any);
  const doc = (await task.promise) as PdfDoc;
  doc.destroy = () => task.destroy();
  return doc;
}

/** Render one page into a new canvas at a given CSS width (or scale), honouring an extra rotation. */
export async function renderPage(page: PDFPageProxy, opt: { width?: number; scale?: number; rotate?: number; background?: string } = {}) {
  const base = page.getViewport({ scale: 1, rotation: (page.rotate + (opt.rotate || 0)) % 360 });
  const scale = opt.scale ?? (opt.width ? opt.width / base.width : 1);
  const vp = page.getViewport({ scale, rotation: (page.rotate + (opt.rotate || 0)) % 360 });
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.floor(vp.width)); canvas.height = Math.max(1, Math.floor(vp.height));
  await page.render({ canvas, viewport: vp, background: opt.background ?? 'white' } as any).promise;
  return canvas;
}

export const readFile = async (f: Blob) => new Uint8Array(await f.arrayBuffer());
export const isPdf = (f: File) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
export const pdfBlob = (bytes: Uint8Array) => new Blob([bytes as BlobPart], { type: 'application/pdf' });
export const stem = (name: string) => name.replace(/\.pdf$/i, '') || 'documento';

/** Load with pdf-lib, explaining encrypted files instead of throwing a stack trace. */
export async function loadLib(bytes: Uint8Array) {
  const { PDFDocument } = await import('pdf-lib');
  try { return await PDFDocument.load(bytes, { ignoreEncryption: false, updateMetadata: false }); }
  catch (e: any) {
    if (/encrypt/i.test(String(e?.message))) {
      // Owner-password-only files (printing/copy restrictions) can still be edited; user-password files can't.
      return await PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false });
    }
    throw new Error(tr('No se pudo leer el PDF: puede estar dañado.', "Couldn't read the PDF: it may be damaged."));
  }
}

/** Standard paper sizes in PDF points (1/72 in). */
export const PAPER: Record<string, [number, number]> = {
  A3: [841.89, 1190.55], A4: [595.28, 841.89], A5: [419.53, 595.28], A6: [297.64, 419.53],
  Letter: [612, 792], Legal: [612, 1008], Tabloid: [792, 1224],
};
export const ptToMm = (pt: number) => (pt * 25.4) / 72;
export const mmToPt = (mm: number) => (mm * 72) / 25.4;
export function paperName(w: number, h: number) {
  const [a, b] = [Math.min(w, h), Math.max(w, h)];
  for (const [n, [pw, ph]] of Object.entries(PAPER)) if (Math.abs(a - pw) < 3 && Math.abs(b - ph) < 3) return n + (w > h ? ' ↔' : '');
  return `${Math.round(ptToMm(w))} × ${Math.round(ptToMm(h))} mm`;
}

/** Parse "1-3, 5, 8-" into zero-based page indices (in order, deduplicated). */
export function parseRange(s: string, n: number): number[] {
  const out: number[] = [];
  for (const part of s.split(/[,;\s]+/).filter(Boolean)) {
    const m = part.match(/^(\d*)\s*[-–]\s*(\d*)$/);
    if (m) { const a = m[1] ? +m[1] : 1, b = m[2] ? +m[2] : n; for (let i = Math.min(a, b); i <= Math.max(a, b); i++) if (i >= 1 && i <= n) out.push(i - 1); }
    else if (/^\d+$/.test(part) && +part >= 1 && +part <= n) out.push(+part - 1);
  }
  return [...new Set(out)];
}
