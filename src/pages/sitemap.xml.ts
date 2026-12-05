import type { APIRoute } from 'astro';
import { allPaths, url } from '../lib/seo-pages';

export const GET: APIRoute = () => {
  const today = new Date().toISOString().slice(0, 10);
  const items = allPaths().flatMap((p) => (['es', 'en'] as const).map((lang) => {
    const pr = p === '' ? '1.0' : p === 'legal' ? '0.2' : '0.8';
    return `<url><loc>${url(lang, p)}</loc><lastmod>${today}</lastmod><changefreq>${p === 'legal' ? 'yearly' : 'monthly'}</changefreq><priority>${pr}</priority>`
      + `<xhtml:link rel="alternate" hreflang="es" href="${url('es', p)}"/><xhtml:link rel="alternate" hreflang="en" href="${url('en', p)}"/><xhtml:link rel="alternate" hreflang="x-default" href="${url('es', p)}"/>`
      + `<image:image><image:loc>https://fabrictd.com/og/${lang}/${p || 'index'}.png</image:loc></image:image></url>`;
  }));
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${items.join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
