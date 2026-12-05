// Build-time helpers shared by sitemap, llms.txt, markdown and OG endpoints.
import { tools, cats, type Tool } from '../data/tools';
import { toolSeo } from '../data/seo';
import type { Lang } from '../i18n';

export const SITE = 'https://fabrictd.com';
export const url = (lang: Lang, path = '') => SITE + (lang === 'es' ? '/' + path : '/en' + (path ? '/' + path : ''));

/** One Markdown document per tool: what LLM crawlers and answer engines read. */
export function toolMarkdown(t: Tool, lang: Lang) {
  const s = toolSeo(t, lang), es = lang === 'es', cat = cats.find((c) => c.id === t.cat)!;
  return `# ${t.name[lang]}

> ${t.desc[lang]}

- URL: ${url(lang, t.slug)}
- ${es ? 'Categoría' : 'Category'}: ${cat.name[lang]}
- ${es ? 'Precio' : 'Price'}: ${es ? 'gratis, sin registro ni anuncios' : 'free, no sign-up, no ads'}
- ${es ? 'Privacidad' : 'Privacy'}: ${es ? 'se procesa en el navegador; nada se sube' : 'runs in the browser; nothing is uploaded'}
- ${es ? 'Otro idioma' : 'Other language'}: ${url(es ? 'en' : 'es', t.slug)}

## ${es ? 'Qué hace' : 'What it does'}

${s.about}

## ${es ? 'Cómo se usa' : 'How to use it'}

${s.steps.map((x, i) => `${i + 1}. ${x}`).join('\n')}

## ${es ? 'Preguntas frecuentes' : 'FAQ'}

${s.faqs.map((f) => `### ${f.q}\n\n${f.a}`).join('\n\n')}
`;
}

export const allPaths = () => ['', 'legal', ...tools.map((t) => t.slug)];
export { tools, cats };
