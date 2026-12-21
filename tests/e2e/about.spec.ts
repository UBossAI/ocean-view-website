import { expect, test } from '@playwright/test';

test('about section renders without optional AI images', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#about h2')).toBeVisible();
  await expect(page.locator('#about img')).toHaveCount(0);
});
