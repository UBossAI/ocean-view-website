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
