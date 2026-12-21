import { expect, test } from '@playwright/test';

test('service area lists all nine towns as text', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#service-area li')).toHaveText([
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
});
