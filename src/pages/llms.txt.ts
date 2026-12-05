import type { APIRoute } from 'astro';
import { tools, cats, url } from '../lib/seo-pages';

// https://llmstxt.org — a concise map of the site for language models.
export const GET: APIRoute = () => {
  const body = [`# FabriCTD`, '',
    `> ${tools.length} free, open-source web tools that run entirely in the browser (images, PDF, QR codes, colour, text, developer utilities, calculators). No ads, no accounts, no uploads: files are processed locally with WebAssembly. Available in Spanish (/) and English (/en/).`, '',
    'Key facts:', '- Price: free, no sign-up, no watermarks, no limits.', '- Privacy: files and text never leave the device; works offline as a PWA.', '- Source code: https://github.com/FabriCTD/fabrictd-tools (MIT).', '- Each tool also has a Markdown version: append `.md` to its URL.', '- Full text of every tool page: https://fabrictd.com/llms-full.txt', '',
    ...cats.flatMap((c) => { const ts = tools.filter((t) => t.cat === c.id); return ts.length ? [`## ${c.name.en}`, '', ...ts.map((t) => `- [${t.name.en}](${url('en', t.slug)}.md): ${t.desc.en} (Español: [${t.name.es}](${url('es', t.slug)}.md))`), ''] : []; }),
    '## Optional', '', `- [Privacy & legal](${url('en', 'legal')})`, `- [Sitemap](https://fabrictd.com/sitemap.xml)`, ''].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
