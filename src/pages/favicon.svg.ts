import { faviconSvg } from '../lib/favicon';

export const GET = () =>
  new Response(faviconSvg(), { headers: { 'Content-Type': 'image/svg+xml' } });
