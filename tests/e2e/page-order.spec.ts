import { expect, test } from '@playwright/test';

test('sections appear in the locked order, with the quote anchor last', async ({ page }) => {
  await page.goto('/');
  const ids = await page
    .locator('main > *')
    .evaluateAll((els) =>
      els.map((e) => e.id || e.getAttribute('aria-labelledby') || e.getAttribute('aria-label')),
    );
  expect(ids).toEqual([
    'hero-title',
    'Why Ocean View',
    'services',
    'projects',
    'before-after',
    'gallery',
    'process',
    'about',
    'service-area',
    'quote',
  ]);
});

test('no page-wide horizontal overflow', async ({ page }) => {
  await page.goto('/');
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test('only the hero image is eager; all others are lazy', async ({ page }) => {
  await page.goto('/');
  const eager = await page.locator('main img:not([loading="lazy"])').count();
  expect(eager).toBe(1);
});

test('no excluded photos are used', async ({ page }) => {
  await page.goto('/');
  const html = await page.content();
  for (const banned of ['A_Unknown-73', 'A_Unknown-74', 'A_Unknown-66', 'putting', 'brick-front']) {
    expect(html).not.toContain(banned);
  }
});
