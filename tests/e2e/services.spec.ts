import { expect, test } from '@playwright/test';

test('four service cards in locked order, no drainage or excavation', async ({ page }) => {
  await page.goto('/');
  const cards = page.locator('#services article');
  await expect(cards).toHaveCount(4);
  await expect(cards.locator('h3')).toHaveText([
    'Patios & outdoor living',
    'Stone walls, steps & retaining walls',
    'Walkways & paver driveways',
    'Artificial turf & lawns',
  ]);
  await expect(page.locator('#services svg[data-icon="trowel"]')).toBeVisible();
  const text = (await page.locator('body').innerText()).toLowerCase();
  expect(text).not.toMatch(/drainage|excavation|snow removal/);
});
