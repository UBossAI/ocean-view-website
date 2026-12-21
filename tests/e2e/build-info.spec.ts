import { expect, test } from '@playwright/test';

test('page exposes build info and a skip link to the main landmark', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('meta[name="build"]')).toHaveAttribute(
    'content',
    /sha=.+; time=\d{4}-/,
  );
  await expect(page.locator('a[href="#main-content"]')).toHaveCount(1);
  await expect(page.locator('main#main-content')).toHaveCount(1);
});

test('skip link becomes visible on keyboard focus', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  expect((await skip.boundingBox())!.width).toBeGreaterThan(1);
});
