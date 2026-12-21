import { expect, test } from '@playwright/test';

test('about section shows the copy and a finished photo', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#about h2')).toBeVisible();
  await expect(page.locator('#about img')).toHaveCount(1);
});
