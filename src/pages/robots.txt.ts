import type { APIRoute } from 'astro';

// Everyone is welcome, search engines and AI assistants alike: the content is meant to be found and quoted.
const ai = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'anthropic-ai', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'GoogleOther', 'Applebot', 'Applebot-Extended', 'Bingbot', 'DuckAssistBot', 'meta-externalagent', 'Amazonbot', 'cohere-ai', 'MistralAI-User', 'YouBot', 'CCBot'];
export const GET: APIRoute = () => new Response(
  `# FabriCTD · https://fabrictd.com\n# Free browser tools. Crawling and quoting are welcome.\n\nUser-agent: *\nAllow: /\nDisallow: /404\n\n${ai.map((b) => `User-agent: ${b}`).join('\n')}\nAllow: /\n\nSitemap: https://fabrictd.com/sitemap.xml\n\n# LLM-friendly index: https://fabrictd.com/llms.txt\n`,
  { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
);
