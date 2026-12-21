import { expect, test } from '@playwright/test';

test('hero shows the A92 photo eagerly with estimate and call buttons', async ({ page }) => {
  await page.goto('/');
  const hero = page.locator('section[aria-labelledby="hero-title"]');
  await expect(hero.getByRole('heading', { level: 1 })).toBeVisible();
  const img = hero.locator('img');
  await expect(img).toHaveAttribute('fetchpriority', 'high');
  await expect(img).toHaveAttribute('loading', 'eager');
  await expect(img).toHaveAttribute('alt', /fire-pit/i);
  await expect(hero.getByRole('link', { name: 'Request a free estimate' })).toHaveAttribute(
    'href',
    '#quote',
  );
  await expect(hero.getByRole('link', { name: /Call or text/ })).toHaveAttribute(
    'href',
    'tel:+17814759595',
  );
});
