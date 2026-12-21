import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync('src/styles/global.css', 'utf8');

describe('design tokens', () => {
  const palette = {
    bluestone: '#4f5d66',
    slate: '#2f3a40',
    granite: '#8c7b6b',
    fieldstone: '#b8a48c',
    'granite-deep': '#6f5f50',
    mortar: '#d9d3c8',
    limestone: '#f4f1eb',
    white: '#ffffff',
    ink: '#1f2426',
  };
  for (const [name, hex] of Object.entries(palette)) {
    it(`defines ${name} as ${hex}`, () => {
      expect(css).toContain(`--color-${name}: ${hex};`);
    });
  }
  it('does not request Google Fonts', () => {
    expect(css).not.toContain('fonts.googleapis.com');
  });
});
