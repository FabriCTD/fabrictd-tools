import type { APIRoute } from 'astro';
import { tools, toolMarkdown } from '../../lib/seo-pages';
import type { Tool } from '../../data/tools';

export const getStaticPaths = () => tools.map((tool) => ({ params: { tool: tool.slug }, props: { tool } }));
export const GET: APIRoute = ({ props }) => new Response(toolMarkdown(props.tool as Tool, 'en'), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
