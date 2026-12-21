import { expect, test, type Page } from '@playwright/test';

async function openForm(page: Page) {
  await page.goto('/');
  await page.locator('#quote').scrollIntoViewIfNeeded();
  await page.waitForSelector('#quote astro-island:not([ssr])');
}

const chip = (page: Page, name: string) => page.locator('#quote label', { hasText: name }).first();

test('details are hidden until one tap picks a project type', async ({ page }) => {
  await openForm(page);
  await expect(page.locator('#q-name')).toBeHidden();
  await chip(page, 'Patio & outdoor living').click();
  await expect(page.locator('#q-name')).toBeVisible();
});

test('submitting only name, phone and town works in stub mode', async ({ page }) => {
  const logs: string[] = [];
  page.on('console', (m) => logs.push(m.text()));
  await openForm(page);
  await chip(page, 'Artificial turf').click();
  await page.locator('#q-name').fill('Sam Rivera');
  await page.locator('#q-phone').fill('(617) 555-0123');
  await page.locator('#q-town').fill('Reading');
  await page.getByRole('button', { name: 'Request a free estimate' }).last().click();
  const success = page.getByTestId('quote-success');
  await expect(success).toBeVisible();
  await expect(success).toContainText('ballpark within 24 hours');
  await expect(success.getByRole('link', { name: /Text 2–3 pics/ })).toHaveAttribute(
    'href',
    'sms:+17814759595',
  );
  await expect(success).toContainText('Preview: form not connected');
  expect(logs.join('\n')).toContain('stub mode');
});

test('missing required fields show inline errors tied to their inputs', async ({ page }) => {
  await openForm(page);
  await chip(page, 'Something else').click();
  await page.getByRole('button', { name: 'Request a free estimate' }).last().click();
  for (const [, id] of [
    ['Name', 'q-name'],
    ['Phone', 'q-phone'],
    ['Town', 'q-town'],
  ] as const) {
    const field = page.locator(`#${id}`);
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    await expect(field).toHaveAttribute('aria-describedby', `err-${id.slice(2)}`);
  }
  await expect(page.locator('#quote-status')).toContainText('Please fix');
  await expect(page.locator('#q-name')).toBeFocused();
});

test('project type is required first', async ({ page }) => {
  await openForm(page);
  await page.locator('#quote form').evaluate((f) => (f as HTMLFormElement).requestSubmit());
  await expect(page.locator('#err-projectType')).toBeVisible();
});

test('budget pills and chips work with the keyboard', async ({ page }) => {
  await openForm(page);
  await chip(page, 'Walkway or paver driveway').click();
  const first = page.getByRole('radio', { name: 'Under $10k' });
  await first.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('radio', { name: '$10k–$25k' })).toBeChecked();
});

test('honeypot is hidden from people and assistive tech', async ({ page }) => {
  await openForm(page);
  await chip(page, 'Something else').click();
  const box = page.locator('#q-website');
  await expect(box).toHaveAttribute('tabindex', '-1');
  await expect(page.locator('#q-website').locator('xpath=..')).toHaveAttribute(
    'aria-hidden',
    'true',
  );
});

test('interactive controls are at least 44px tall', async ({ page }) => {
  await openForm(page);
  await chip(page, 'Patio & outdoor living').click();
  for (const loc of [
    chip(page, 'Artificial turf'),
    page.locator('#q-name'),
    page.locator('#q-phone'),
    page.getByRole('button', { name: 'Request a free estimate' }).last(),
  ]) {
    expect((await loc.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
});
