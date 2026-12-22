/**
 * Site-level settings read from PUBLIC_* env vars. Pure functions so they are easy to test.
 * `env` is injectable; the default reads Astro's build-time env.
 */
export interface SiteEnv {
  PUBLIC_SITE_URL?: string;
  PUBLIC_SITE_ENV?: string;
  PUBLIC_GA4_ID?: string;
  PUBLIC_CLARITY_ID?: string;
}

// TODO: replace with the real domain once one exists (set PUBLIC_SITE_URL).
export const FALLBACK_SITE_URL = 'http://localhost:4321';

export const isProduction = (env: SiteEnv = import.meta.env) =>
  env.PUBLIC_SITE_ENV === 'production';

/** Base URL without a trailing slash. */
export function siteUrl(env: SiteEnv = import.meta.env): string {
  return (env.PUBLIC_SITE_URL || FALLBACK_SITE_URL).replace(/\/+$/, '');
}

/** Absolute URL for a path on this site. */
export const absoluteUrl = (path = '/', env: SiteEnv = import.meta.env) =>
  `${siteUrl(env)}${path.startsWith('/') ? path : `/${path}`}`;

/** Robots meta value. Only production is indexable. */
export const robotsMeta = (env: SiteEnv = import.meta.env) =>
  isProduction(env) ? 'index, follow' : 'noindex, nofollow';

const GA4 = /^G-[A-Z0-9]{4,20}$/;
const CLARITY = /^[a-z0-9]{6,20}$/;

/**
 * Analytics ids are used only in production and only when well-formed, so they stay
 * completely off in dev, CI and preview builds (and a typo can't inject markup).
 */
export function analyticsIds(env: SiteEnv = import.meta.env): { ga4?: string; clarity?: string } {
  if (!isProduction(env)) return {};
  const ga4 = env.PUBLIC_GA4_ID?.trim();
  const clarity = env.PUBLIC_CLARITY_ID?.trim();
  return {
    ga4: ga4 && GA4.test(ga4) ? ga4 : undefined,
    clarity: clarity && CLARITY.test(clarity) ? clarity : undefined,
  };
}

const PRODUCTION_BOTS = ['Googlebot', 'OAI-SearchBot', 'PerplexityBot', 'Claude-SearchBot'];

/** robots.txt body. Preview disallows everything; production allows the named search bots. */
export function robotsTxt(env: SiteEnv = import.meta.env): string {
  if (!isProduction(env)) return 'User-agent: *\nDisallow: /\n';
  const bots = PRODUCTION_BOTS.map((b) => `User-agent: ${b}\nAllow: /\n`).join('\n');
  return `${bots}\nUser-agent: *\nAllow: /\n\nSitemap: ${absoluteUrl('/sitemap-index.xml', env)}\n`;
}
