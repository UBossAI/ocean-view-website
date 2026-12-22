import { buildLlmsTxt } from '../lib/llms';
import { siteUrl } from '../lib/site';

export const GET = () =>
  new Response(buildLlmsTxt(siteUrl()), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
