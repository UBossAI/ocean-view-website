import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('header shows the name and a tap-to-call phone link', async ({ page }) => {
  const header = page.getByRole('banner');
  await expect(header.getByText('Ocean View Landscaping & Construction')).toBeVisible();
  const phone = header.getByRole('link', { name: '(781) 475-9595' });
  await expect(phone).toBeVisible();
  await expect(phone).toHaveAttribute('href', 'tel:+17814759595');
});

test('footer shows Insured, call and text links, and the nine towns', async ({ page }) => {
  const footer = page.getByRole('contentinfo');
  await expect(footer.getByText('Insured', { exact: true })).toBeVisible();
  await expect(footer.getByRole('link', { name: /Call/ })).toHaveAttribute(
    'href',
    'tel:+17814759595',
  );
  await expect(footer.getByRole('link', { name: 'Text us' })).toHaveAttribute(
    'href',
    'sms:+17814759595',
  );
  await expect(footer.getByText(/Stoneham.*Andover/)).toBeVisible();
});

test('fonts load from the site itself, not Google', async ({ page }) => {
  const external: string[] = [];
  page.on('request', (r) => {
    if (!r.url().startsWith('http://localhost')) external.push(r.url());
  });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  expect(external.filter((u) => /fonts\.(googleapis|gstatic)/.test(u))).toEqual([]);
});
