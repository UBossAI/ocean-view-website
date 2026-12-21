import { expect, test } from '@playwright/test';

test('process shows three steps in order with the level icon', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#process li h3')).toHaveText([
    'Send your project details',
    'On-site estimate',
    'We build it',
  ]);
  await expect(page.locator('#process svg[data-icon="level"]')).toBeVisible();
});
