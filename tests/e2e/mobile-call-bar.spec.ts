import { expect, test } from '@playwright/test';

test('call/text bar is visible on phones with correct links', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile', 'mobile only');
  await page.goto('/');
  const bar = page.getByRole('navigation', { name: 'Call or text' });
  await expect(bar).toBeVisible();
  await expect(bar.getByRole('link', { name: 'Call' })).toHaveAttribute('href', 'tel:+17814759595');
  await expect(bar.getByRole('link', { name: 'Text' })).toHaveAttribute('href', 'sms:+17814759595');
  const box = await bar.boundingBox();
  expect(box!.y + box!.height).toBeCloseTo(844, 0);
  for (const link of await bar.getByRole('link').all()) {
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
});

test('call/text bar is hidden on desktop', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'desktop only');
  await page.goto('/');
  await expect(page.getByRole('navigation', { name: 'Call or text' })).toBeHidden();
});

test('the bar never covers the footer or a focused submit button', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile', 'mobile only');
  await page.goto('/');
  await page.locator('#quote').scrollIntoViewIfNeeded();
  await page.waitForSelector('#quote astro-island:not([ssr])');
  await page.locator('#quote label', { hasText: 'Something else' }).click();
  const submit = page.getByRole('button', { name: 'Request a free estimate' }).last();
  await submit.focus();
  const barTop = (await page.getByRole('navigation', { name: 'Call or text' }).boundingBox())!.y;
  // Focus scrolls smoothly, so poll until the button settles above the bar.
  await expect
    .poll(async () => {
      const s = (await submit.boundingBox())!;
      return s.y + s.height;
    })
    .toBeLessThanOrEqual(barTop);

  await page.evaluate(() =>
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }),
  );
  const footerBottom =
    (await page.getByRole('contentinfo').boundingBox())!.y +
    (await page.getByRole('contentinfo').boundingBox())!.height;
  expect(footerBottom).toBeLessThanOrEqual(barTop);
});
