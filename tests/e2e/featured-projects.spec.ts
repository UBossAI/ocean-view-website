import { expect, test } from '@playwright/test';

test('three featured project cards, each with a cover and two supporting photos', async ({
  page,
}) => {
  await page.goto('/');
  const cards = page.locator('#projects article');
  await expect(cards).toHaveCount(3);
  await expect(cards.locator('h3')).toHaveText([
    'Outdoor Living Patio',
    'Front Entry in Stone',
    'Modern Patio & Water Feature',
  ]);
  for (const card of await cards.all()) await expect(card.locator('img')).toHaveCount(3);
  await expect(page.locator('#projects svg[data-icon="chisel"]')).toBeVisible();
});
