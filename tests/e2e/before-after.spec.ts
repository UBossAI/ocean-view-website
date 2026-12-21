import { expect, test } from '@playwright/test';

test('exactly one labelled before/after pair', async ({ page }) => {
  await page.goto('/');
  const figs = page.locator('#before-after figure');
  await expect(figs).toHaveCount(2);
  await expect(figs.nth(0)).toContainText('Before');
  await expect(figs.nth(1)).toContainText('After');
});
