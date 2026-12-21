import { expect, test } from '@playwright/test';

test('intro strip shows the plumb-line icon and no claims about years or awards', async ({
  page,
}) => {
  await page.goto('/');
  const intro = page.locator('section[aria-label="Why Ocean View"]');
  await expect(intro.locator('svg[data-icon="plumb"]')).toBeVisible();
  await expect(intro).not.toContainText(/years|award/i);
});
