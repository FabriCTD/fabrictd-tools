import type { APIRoute } from 'astro';
import { tools, toolMarkdown } from '../lib/seo-pages';

export const GET: APIRoute = () => {
  const en = tools.map((t) => toolMarkdown(t, 'en')).join('\n---\n\n');
  const es = tools.map((t) => toolMarkdown(t, 'es')).join('\n---\n\n');
  return new Response(`# FabriCTD — full content\n\nFree browser tools. Everything runs locally; nothing is uploaded. English first, then Spanish.\n\n---\n\n${en}\n---\n\n# FabriCTD — contenido completo (español)\n\n${es}`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
