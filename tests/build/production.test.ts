import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';

/** Build the site into a temp folder with the given env, return a file reader. */
function build(env: Record<string, string>) {
  const outDir = mkdtempSync(join(tmpdir(), 'ov-build-'));
  execFileSync('npx', ['astro', 'build', '--outDir', outDir], {
    env: { ...process.env, PUBLIC_QUOTE_ENDPOINT: '', ...env },
    stdio: 'pipe',
  });
  dirs.push(outDir);
  return (file: string) => readFileSync(join(outDir, file), 'utf8');
}
const dirs: string[] = [];
afterAll(() => dirs.forEach((d) => rmSync(d, { recursive: true, force: true })));

const base = { PUBLIC_SITE_ENV: 'production', PUBLIC_SITE_URL: 'https://oceanview.example' };

describe('production build', () => {
  const read = build({ ...base, PUBLIC_GA4_ID: '', PUBLIC_CLARITY_ID: '' });
  const html = read('index.html');

  it('is indexable with a canonical URL, share tags and an absolute OG image', () => {
    expect(html).toContain('<meta name="robots" content="index, follow"');
    expect(html).toContain('<link rel="canonical" href="https://oceanview.example/"');
    expect(html).toMatch(
      /property="og:image" content="https:\/\/oceanview\.example\/_astro\/[^"]+\.jpg"/,
    );
    expect(html).not.toContain('noindex');
  });

  it('serves robots.txt with the search bots and the sitemap index', () => {
    const robots = read('robots.txt');
    for (const bot of ['Googlebot', 'OAI-SearchBot', 'PerplexityBot', 'Claude-SearchBot'])
      expect(robots).toContain(`User-agent: ${bot}`);
    expect(robots).toContain('Sitemap: https://oceanview.example/sitemap-index.xml');
    expect(read('sitemap-0.xml')).toContain('https://oceanview.example/');
  });

  it('keeps analytics off without ids', () => {
    expect(html).not.toContain('googletagmanager.com');
    expect(html).not.toContain('clarity.ms');
  });
});

describe('production build with analytics ids', () => {
  const html = build({
    ...base,
    PUBLIC_GA4_ID: 'G-TEST123456',
    PUBLIC_CLARITY_ID: 'abcd1234ef',
  })('index.html');

  it('loads GA4 and Clarity, and the quote form stays masked', () => {
    expect(html).toContain('googletagmanager.com/gtag/js?id=G-TEST123456');
    expect(html).toContain('clarity.ms/tag/');
    expect(html).toContain('abcd1234ef');
    expect(html).toContain('data-clarity-mask="true"');
  });
});

describe('preview build with analytics ids', () => {
  const html = build({
    PUBLIC_SITE_ENV: 'preview',
    PUBLIC_GA4_ID: 'G-TEST123456',
    PUBLIC_CLARITY_ID: 'abcd1234ef',
  })('index.html');

  it('stays noindex and loads no analytics', () => {
    expect(html).toContain('content="noindex, nofollow"');
    expect(html).not.toContain('googletagmanager.com');
    expect(html).not.toContain('clarity.ms');
  });
});
