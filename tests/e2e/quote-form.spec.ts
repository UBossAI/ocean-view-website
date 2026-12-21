import { expect, test, type Page } from '@playwright/test';

async function openForm(page: Page) {
  await page.goto('/');
  await page.locator('#quote').scrollIntoViewIfNeeded();
  await page.waitForSelector('#quote astro-island:not([ssr])');
}

const chip = (page: Page, name: string) => page.locator('#quote label', { hasText: name }).first();

/** Collect the payload objects the stub logs (console text truncates long objects). */
function capturePayloads(page: import('@playwright/test').Page) {
  const payloads: Record<string, unknown>[] = [];
  page.on('console', async (m) => {
    if (!m.text().includes('stub mode')) return;
    payloads.push((await m.args()[1].jsonValue()) as Record<string, unknown>);
  });
  return payloads;
}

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
    await expect(field).toHaveAttribute('aria-describedby', new RegExp(`(^| )err-${id.slice(2)}$`));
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

test('town or ZIP: no native datalist, resolves a MA ZIP in a live region', async ({ page }) => {
  await openForm(page);
  await chip(page, 'Something else').click();
  const town = page.locator('#q-town');
  await expect(town).not.toHaveAttribute('list', /.*/);
  await expect(page.locator('datalist')).toHaveCount(0);
  await expect(page.getByText('Town or ZIP code')).toBeVisible();
  await expect(town).toHaveAttribute('placeholder', 'e.g. Stoneham or 02180');
  const hint = page.locator('#q-town-hint');
  await expect(hint).toHaveAttribute('aria-live', 'polite');
  await town.fill('02151');
  await expect(hint).toHaveText('Revere, MA');
  await town.fill('99999');
  await expect(hint).toHaveText('');
  await town.fill('03079');
  await expect(hint).toHaveText('Salem, NH');
  await town.fill('02743');
  await expect(hint).toHaveText('Acushnet, MA');
});

test('a ZIP submits and sends both the raw input and the resolved town', async ({ page }) => {
  const payloads = capturePayloads(page);
  await openForm(page);
  await chip(page, 'Something else').click();
  await page.locator('#q-name').fill('Sam Rivera');
  await page.locator('#q-phone').fill('617-555-0123');
  await page.locator('#q-town').fill('02151');
  await page.getByRole('button', { name: 'Request a free estimate' }).last().click();
  await expect(page.getByTestId('quote-success')).toBeVisible();
  await expect.poll(() => payloads.length).toBe(1);
  expect(payloads[0]).toMatchObject({ town: '02151', resolvedTown: 'Revere, MA' });
});

test('an unrecognised ZIP does not block submission', async ({ page }) => {
  await openForm(page);
  await chip(page, 'Something else').click();
  await page.locator('#q-name').fill('Sam Rivera');
  await page.locator('#q-phone').fill('617-555-0123');
  await page.locator('#q-town').fill('99999');
  await page.getByRole('button', { name: 'Request a free estimate' }).last().click();
  await expect(page.getByTestId('quote-success')).toBeVisible();
});

test('phone field formats as you type and on paste, and caps lengths', async ({ page }) => {
  const payloads = capturePayloads(page);
  await openForm(page);
  await chip(page, 'Something else').click();
  const phone = page.locator('#q-phone');
  await expect(phone).toHaveAttribute('inputmode', 'tel');
  await expect(phone).toHaveAttribute('autocomplete', 'tel');
  await expect(phone).toHaveAttribute('maxlength', '16');
  await phone.pressSequentially('7814565599');
  await expect(phone).toHaveValue('(781) 456-5599');
  await phone.press('Backspace');
  await expect(phone).toHaveValue('(781) 456-559');
  await phone.fill('');
  await phone.evaluate((el) => {
    const dt = new DataTransfer();
    dt.setData('text', '+1 (781) 456-5599');
    el.dispatchEvent(
      new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }),
    );
  });
  await expect(phone).toHaveValue('(781) 456-5599');
  for (const [id, max] of [
    ['q-name', '100'],
    ['q-town', '80'],
    ['q-size', '100'],
    ['q-email', '254'],
    ['q-notes', '1000'],
  ]) {
    await expect(page.locator(`#${id}`)).toHaveAttribute('maxlength', max);
  }
  await page.locator('#q-name').fill('Sam Rivera');
  await page.locator('#q-town').fill('Reading');
  await page.getByRole('button', { name: 'Request a free estimate' }).last().click();
  await expect(page.getByTestId('quote-success')).toBeVisible();
  await expect.poll(() => payloads.length).toBe(1);
  expect(payloads[0]).toMatchObject({ phone: '(781) 456-5599', phoneE164: '+17814565599' });
});
