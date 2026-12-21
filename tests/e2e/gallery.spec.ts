import { expect, test } from '@playwright/test';

test('gallery is grouped by job type in service order and lazy-loaded', async ({ page }) => {
  await page.goto('/');
  const groups = page.locator('#gallery [data-gallery-group]');
  await expect(groups).toHaveCount(4);
  await expect(groups.locator('h3')).toHaveText([
    'Patios & outdoor living',
    'Stone walls, steps & retaining walls',
    'Walkways & paver driveways',
    'Artificial turf & lawns',
  ]);
  for (const img of await page.locator('#gallery img').all()) {
    await expect(img).toHaveAttribute('loading', 'lazy');
  }
});

test('no gallery group leaves a half-empty row on desktop', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'desktop only');
  await page.goto('/');
  for (const group of await page.locator('#gallery [data-gallery-group]').all()) {
    const n = await group.locator('li').count();
    const cols = await group
      .locator('ul')
      .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
    expect(n % cols, `${n} items in ${cols} columns`).toBe(0);
  }
});
