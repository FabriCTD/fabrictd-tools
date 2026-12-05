// 1200×630 Open Graph cards, rendered to PNG at build time (no runtime cost).
import type { APIRoute } from 'astro';
import { Resvg } from '@resvg/resvg-js';
import { readFileSync } from 'node:fs';
import { tools, cats } from '../../../data/tools';

const F = 'node_modules/geist/dist/fonts/';
const fontFiles = [F + 'geist-sans/Geist-Regular.ttf', F + 'geist-sans/Geist-SemiBold.ttf', F + 'geist-mono/GeistMono-Regular.ttf'];
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Greedy word wrap by an approximate glyph width. */
function wrap(s: string, max: number, lines: number) {
  const out: string[] = []; let cur = '';
  for (const w of s.split(/\s+/)) {
    if ((cur + ' ' + w).trim().length > max) { out.push(cur); cur = w; if (out.length === lines) break; } else cur = (cur + ' ' + w).trim();
  }
  if (out.length < lines && cur) out.push(cur);
  if (out.length === lines && s.length > out.join(' ').length + 1) out[lines - 1] = out[lines - 1].replace(/[\s,.;:]*\S*$/, '') + '…';
  return out;
}

type Card = { title: string; kicker: string; desc: string; lang: 'es' | 'en' };
const cards: Record<string, Card> = {};
for (const lang of ['es', 'en'] as const) {
  const es = lang === 'es';
  cards[`${lang}/index`] = { lang, title: es ? 'Herramientas que funcionan en tu navegador' : 'Tools that run in your browser', kicker: es ? `${tools.length} herramientas gratis` : `${tools.length} free tools`, desc: es ? 'Imágenes, PDF, QR, color, texto y desarrollo. Sin anuncios, sin registro, sin subir archivos.' : 'Images, PDF, QR, colour, text and dev. No ads, no sign-up, no uploads.' };
  cards[`${lang}/legal`] = { lang, title: es ? 'Privacidad y aviso legal' : 'Privacy & legal', kicker: 'FabriCTD', desc: es ? 'Qué datos se usan (casi ninguno) y cómo.' : 'What data is used (almost none) and how.' };
  for (const t of tools) cards[`${lang}/${t.slug}`] = { lang, title: t.name[lang], kicker: cats.find((c) => c.id === t.cat)!.name[lang], desc: t.desc[lang] };
}

export const getStaticPaths = () => Object.keys(cards).map((k) => { const [lang, slug] = k.split('/'); return { params: { lang, slug } }; });

function svg(c: Card) {
  const big = c.title.length > 26, size = big ? 74 : 92, tl = wrap(c.title, big ? 24 : 20, 2), dl = wrap(c.desc, 52, 2);
  const ty = 300 - (tl.length - 1) * size * 0.55;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs><radialGradient id="g" cx="1" cy="0" r="1"><stop offset="0" stop-color="#ff6a33" stop-opacity=".18"/><stop offset="1" stop-color="#0c0c0d" stop-opacity="0"/></radialGradient>
  <pattern id="d" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#fff" fill-opacity=".05"/></pattern></defs>
  <rect width="1200" height="630" fill="#0c0c0d"/><rect width="1200" height="630" fill="url(#d)"/><rect width="1200" height="630" fill="url(#g)"/>
  <g transform="translate(80 76) scale(1.375)"><rect width="32" height="32" rx="8" fill="#1c1c1b" stroke="#fff" stroke-opacity=".12"/><path d="M10 9h12v3.2h-8.4v3.2H21v3.2h-7.4V23H10z" fill="#ff6a33"/></g>
  <text x="140" y="107" font-family="Geist" font-weight="600" font-size="28" fill="#f4f4f5">FabriCTD</text>
  <text x="80" y="${ty - size * 0.95}" font-family="Geist Mono" font-size="24" fill="#8b8b93" letter-spacing="1">${esc(c.kicker.toUpperCase())}</text>
  ${tl.map((l, i) => `<text x="80" y="${ty + i * size * 1.08}" font-family="Geist" font-weight="600" font-size="${size}" fill="#f4f4f5" letter-spacing="-2">${esc(l)}</text>`).join('')}
  ${dl.map((l, i) => `<text x="80" y="${ty + (tl.length - 1) * size * 1.08 + 78 + i * 42}" font-family="Geist" font-size="32" fill="#a1a1aa">${esc(l)}</text>`).join('')}
  <line x1="80" y1="534" x2="1120" y2="534" stroke="#fff" stroke-opacity=".1"/>
  <text x="80" y="574" font-family="Geist Mono" font-size="22" fill="#8b8b93">fabrictd.com</text>
  <text x="1120" y="574" font-family="Geist Mono" font-size="22" fill="#8b8b93" text-anchor="end">${c.lang === 'es' ? 'Gratis · sin registro · sin subir archivos' : 'Free · no sign-up · no uploads'}</text>
</svg>`;
}

export const GET: APIRoute = ({ params }) => {
  const c = cards[`${params.lang}/${params.slug}`];
  const png = new Resvg(svg(c), { font: { fontFiles, loadSystemFonts: false, defaultFontFamily: 'Geist' } }).render().asPng();
  return new Response(png, { headers: { 'Content-Type': 'image/png' } });
};
