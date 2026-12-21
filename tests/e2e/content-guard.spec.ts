import { expect, test } from '@playwright/test';

// Locked content rules. Runs against every page, on every PR.
test('rendered page respects the locked content rules', async ({ page }) => {
  await page.goto('/');
  const html = await page.content();
  const text = await page.locator('body').innerText();

  expect(text).not.toMatch(/affordable|cheap|budget-friendly/i);
  expect(html).not.toContain('465-9595');
  expect(text).not.toMatch(/licensed|registered|fully insured/i);
  expect(text).not.toMatch(/\bHIC\b/);

  const hrefs = await page
    .locator('a[href^="tel:"], a[href^="sms:"]')
    .evaluateAll((els) => els.map((e) => e.getAttribute('href')));
  expect(hrefs.length).toBeGreaterThan(0);
  for (const href of hrefs) {
    expect(['tel:+17814759595', 'sms:+17814759595']).toContain(href);
  }
});
