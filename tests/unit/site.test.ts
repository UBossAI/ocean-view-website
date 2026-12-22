import { describe, expect, it } from 'vitest';
import {
  FALLBACK_SITE_URL,
  absoluteUrl,
  analyticsIds,
  isProduction,
  robotsMeta,
  robotsTxt,
  siteUrl,
} from '../../src/lib/site';

const prod = { PUBLIC_SITE_ENV: 'production', PUBLIC_SITE_URL: 'https://example.test/' };

describe('site env', () => {
  it('is production only when PUBLIC_SITE_ENV is exactly "production"', () => {
    expect(isProduction(prod)).toBe(true);
    expect(isProduction({})).toBe(false);
    expect(isProduction({ PUBLIC_SITE_ENV: 'preview' })).toBe(false);
    expect(isProduction({ PUBLIC_SITE_ENV: 'Production ' })).toBe(false);
  });

  it('builds canonical URLs without double slashes and falls back to localhost', () => {
    expect(siteUrl(prod)).toBe('https://example.test');
    expect(absoluteUrl('/', prod)).toBe('https://example.test/');
    expect(absoluteUrl('sitemap-index.xml', prod)).toBe('https://example.test/sitemap-index.xml');
    expect(siteUrl({})).toBe(FALLBACK_SITE_URL);
  });

  it('noindexes everything that is not production', () => {
    expect(robotsMeta({})).toBe('noindex, nofollow');
    expect(robotsMeta({ PUBLIC_SITE_ENV: 'preview' })).toBe('noindex, nofollow');
    expect(robotsMeta(prod)).toBe('index, follow');
  });
});

describe('robots.txt', () => {
  it('disallows everything on previews', () => {
    expect(robotsTxt({})).toBe('User-agent: *\nDisallow: /\n');
  });

  it('allows the search bots and lists the sitemap index in production', () => {
    const txt = robotsTxt(prod);
    for (const bot of ['Googlebot', 'OAI-SearchBot', 'PerplexityBot', 'Claude-SearchBot'])
      expect(txt).toContain(`User-agent: ${bot}\nAllow: /`);
    expect(txt).toContain('Sitemap: https://example.test/sitemap-index.xml');
    expect(txt).not.toContain('Disallow: /');
  });
});

describe('analytics gating', () => {
  const ids = { PUBLIC_GA4_ID: 'G-ABC1234567', PUBLIC_CLARITY_ID: 'abcd1234ef' };

  it('is off by default and off outside production even when ids are set', () => {
    expect(analyticsIds({})).toEqual({});
    expect(analyticsIds({ ...ids })).toEqual({});
    expect(analyticsIds({ ...ids, PUBLIC_SITE_ENV: 'preview' })).toEqual({});
  });

  it('turns on per id in production', () => {
    expect(analyticsIds({ ...prod, ...ids })).toEqual({
      ga4: 'G-ABC1234567',
      clarity: 'abcd1234ef',
    });
    expect(analyticsIds({ ...prod, PUBLIC_GA4_ID: 'G-ABC1234567' })).toEqual({
      ga4: 'G-ABC1234567',
      clarity: undefined,
    });
  });

  it('ignores malformed ids so nothing can be injected', () => {
    const bad = { ...prod, PUBLIC_GA4_ID: "G-1'};alert(1)//", PUBLIC_CLARITY_ID: '"><script>' };
    expect(analyticsIds(bad)).toEqual({ ga4: undefined, clarity: undefined });
  });
});
