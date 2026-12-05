// Copies the pdf.js runtime assets (CMaps, standard fonts, wasm decoders) to public/ so they're served same-origin.
import { cpSync, mkdirSync } from 'node:fs';
const src = 'node_modules/pdfjs-dist/', dst = 'public/pdfjs/';
mkdirSync(dst, { recursive: true });
for (const d of ['cmaps', 'standard_fonts', 'wasm', 'iccs']) cpSync(src + d, dst + d, { recursive: true });
console.log('pdf.js assets copied');
