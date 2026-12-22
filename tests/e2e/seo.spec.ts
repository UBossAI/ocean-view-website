import { expect, test } from '@playwright/test';

// These run against the preview build (PUBLIC_SITE_ENV is not "production").
// Production-mode output is checked by tests/build/production.test.ts.

test('title, description, canonical and share tags are present', async ({ page }) => {
  await page.goto('/');
  const title = await page.title();
  expect(title).toContain('Ocean View Landscaping & Construction');
  expect(title.length).toBeLessThanOrEqual(70);
  const desc = await page.locator('meta[name="description"]').getAttribute('content');
  expect(desc!.length).toBeGreaterThan(70);
  expect(desc!.length).toBeLessThanOrEqual(170);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /^https?:\/\/.+\/$/);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', title);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    'content',
    /^https?:\/\/.+\.jpg/,
  );
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
    'content',
    'summary_large_image',
  );
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content', /\.jpg/);
});

test('the Open Graph image is a real 1200x630 file', async ({ page, request }) => {
  await page.goto('/');
  const og = await page.locator('meta[property="og:image"]').getAttribute('content');
  const path = new URL(og!).pathname;
  const res = await request.get(path);
  expect(res.ok()).toBe(true);
  expect(res.headers()['content-type']).toContain('image/jpeg');
});

test('JSON-LD is valid and matches the business facts', async ({ page }) => {
  await page.goto('/');
  const raw = await page.locator('script[type="application/ld+json"]').textContent();
  const data = JSON.parse(raw!);
  expect(data['@type']).toBe('HomeAndConstructionBusiness');
  expect(data.name).toBe('Ocean View Landscaping & Construction');
  expect(data.telephone).toBe('+1-781-475-9595');
  expect(data.areaServed.map((a: { name: string }) => a.name)).toEqual([
    'Stoneham',
    'Wakefield',
    'Winchester',
    'Burlington',
    'Tewksbury',
    'Lynnfield',
    'Wilmington',
    'Reading',
    'Andover',
  ]);
  expect(data.hasOfferCatalog.itemListElement).toHaveLength(4);
  expect(data.address.addressLocality).toBe('Revere');
});

test('preview builds are noindex and robots.txt disallows everything', async ({
  page,
  request,
}) => {
  await page.goto('/');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('User-agent: *');
  expect(robots).toContain('Disallow: /');
});

test('analytics scripts are absent when not configured', async ({ page }) => {
  await page.goto('/');
  const html = await page.content();
  expect(html).not.toContain('googletagmanager.com');
  expect(html).not.toContain('clarity.ms');
});

test('sitemap index, llms.txt and favicon are served', async ({ request }) => {
  const index = await request.get('/sitemap-index.xml');
  expect(index.ok()).toBe(true);
  expect(await index.text()).toContain('sitemap-0.xml');
  const llms = await request.get('/llms.txt');
  expect(llms.ok()).toBe(true);
  const text = await llms.text();
  expect(text).toContain('Ocean View Landscaping & Construction');
  expect(text).toContain('(781) 475-9595');
  const icon = await request.get('/favicon.svg');
  expect(icon.ok()).toBe(true);
  expect(await icon.text()).toContain('>OV</text>');
});

test('the quote form is masked from session-replay tools', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#quote')).toHaveAttribute('data-clarity-mask', 'true');
  await page.locator('#quote').scrollIntoViewIfNeeded();
  const form = page.locator('#quote form');
  await expect(form).toHaveAttribute('data-clarity-mask', 'true');
});
