import { expect, test } from '@playwright/test';

// PR 2 WCAG 2.2 AA baseline. PR 4 adds a full axe-core run on top of this.
test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('heading hierarchy never skips a level', async ({ page }) => {
  const levels = await page
    .locator('h1, h2, h3, h4, h5, h6')
    .evaluateAll((els) => els.map((e) => Number(e.tagName[1])));
  expect(levels[0]).toBe(1);
  expect(levels.filter((l) => l === 1)).toHaveLength(1);
  for (let i = 1; i < levels.length; i++) expect(levels[i] - levels[i - 1]).toBeLessThanOrEqual(1);
});

test('every svg is decorative and hidden from assistive tech', async ({ page }) => {
  const visible = await page.locator('svg:not([aria-hidden="true"])').count();
  expect(visible).toBe(0);
});

test('every image has alt text', async ({ page }) => {
  const missing = await page.locator('img:not([alt])').count();
  expect(missing).toBe(0);
});

test('links and buttons show a visible focus outline', async ({ page }) => {
  const links = page.locator('a[href]');
  const count = await links.count();
  for (let i = 0; i < count; i++) {
    const link = links.nth(i);
    if (!(await link.isVisible())) continue; // e.g. desktop-only header link on phones
    // Skip-link is only focusable-visible; everything else must show an outline when focused.
    await link.focus();
    const outline = await link.evaluate((el) => {
      const s = getComputedStyle(el);
      return { style: s.outlineStyle, width: parseFloat(s.outlineWidth) };
    });
    expect(outline.style, await link.innerText()).not.toBe('none');
    expect(outline.width).toBeGreaterThanOrEqual(2);
  }
});

test('text meets 4.5:1 contrast on its background', async ({ page }) => {
  const failures = await page.evaluate(() => {
    const parse = (c: string) => c.match(/[\d.]+/g)!.map(Number);
    const lum = ([r, g, b]: number[]) => {
      const f = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
    };
    const bgOf = (el: Element | null): number[] | null => {
      while (el) {
        const s = getComputedStyle(el);
        const c = parse(s.backgroundColor);
        if (c.length === 3 || (c[3] ?? 1) > 0.9) return c.slice(0, 3);
        if (s.backgroundImage !== 'none') return null; // over a photo/gradient: checked by eye
        el = el.parentElement;
      }
      return [244, 241, 235];
    };
    const bad: string[] = [];
    const walker = document.createTreeWalker(document.querySelector('main')!, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.textContent!.trim()) continue;
      const el = n.parentElement!;
      const s = getComputedStyle(el);
      const bg = bgOf(el);
      if (!bg || el.closest('.sr-only')) continue;
      const fg = parse(s.color);
      const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x);
      const ratio = (a + 0.05) / (b + 0.05);
      const large =
        parseFloat(s.fontSize) >= 24 ||
        (parseFloat(s.fontSize) >= 18.66 && Number(s.fontWeight) >= 700);
      if (ratio < (large ? 3 : 4.5))
        bad.push(`${n.textContent!.trim().slice(0, 30)} ${ratio.toFixed(2)}`);
    }
    return bad;
  });
  expect(failures).toEqual([]);
});
