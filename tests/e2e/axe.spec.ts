import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// WCAG 2.2 AA automated scan. Runs at 1280x800 (desktop) and 390x844 (mobile) via the
// Playwright projects. Zero serious or critical violations allowed.
const TAGS = ['wcag2a', 'wcag2aa', 'wcag22aa'];

async function scan(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  const blocking = results.violations.filter(
    (v) => v.impact === 'serious' || v.impact === 'critical',
  );
  const summary = blocking.map(
    (v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`,
  );
  expect(summary, summary.join('\n')).toEqual([]);
}

test('home page has no serious or critical WCAG 2.2 AA violations', async ({ page }) => {
  await page.goto('/');
  // Reveal the lazy quote form island before scanning.
  await page.locator('#quote').scrollIntoViewIfNeeded();
  await expect(page.locator('#quote form')).toBeVisible();
  await scan(page);
});

test('quote form with details open and errors showing has no serious violations', async ({
  page,
}) => {
  await page.goto('/');
  await page.locator('#quote').scrollIntoViewIfNeeded();
  await page.getByText('Something else', { exact: true }).click();
  await page.getByRole('button', { name: 'Request a free estimate' }).last().click();
  await expect(page.locator('#quote-status')).toContainText('Please fix');
  await scan(page);
});
