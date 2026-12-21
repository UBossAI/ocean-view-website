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

test('on a phone the photo, headline and primary CTA fit above the fold', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'mobile', 'mobile only');
  await page.goto('/');
  const cta = page.getByRole('link', { name: 'Request a free estimate' }).last();
  const box = await cta.boundingBox();
  expect(box!.y + box!.height).toBeLessThanOrEqual(844);
  const img = await page.locator('section[aria-labelledby="hero-title"] img').boundingBox();
  expect(img!.height).toBeLessThanOrEqual(844 * 0.4);
});
