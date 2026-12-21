import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { business } from '../../src/config/business';
import { services } from '../../src/config/services';
import { photos } from '../../src/config/photos';

describe('business config', () => {
  it('uses the correct phone number everywhere', () => {
    expect(business.phone.display).toBe('(781) 475-9595');
    expect(business.phone.tel).toBe('tel:+17814759595');
    expect(business.phone.sms).toBe('sms:+17814759595');
    expect(business.phone.schema).toBe('+1-781-475-9595');
    expect(JSON.stringify(business)).not.toContain('465-9595');
  });

  it('lists the nine served towns', () => {
    expect(business.towns).toEqual([
      'Stoneham',
      'Wakefield',
      'Winchester',
      'Burlington',
      'Tewksbury',
      'Lynnfield',
      'Wilmington',
      'Reading',
      'Andover',
    ]);
  });

  it('says only "Insured"', () => {
    expect(business.credential).toBe('Insured');
  });
});

describe('services config', () => {
  it('has the four services in locked order', () => {
    expect(services.map((s) => s.id)).toEqual(['patios', 'walls', 'walkways', 'turf']);
  });
});

describe('photo manifest', () => {
  it('has unique names and no banned words in alt text', () => {
    const names = photos.map((p) => p.name);
    expect(new Set(names).size).toBe(names.length);
    for (const p of photos) {
      expect(p.alt.length).toBeGreaterThan(10);
      expect(p.alt).not.toMatch(/affordable|cheap|budget-friendly/i);
    }
  });
});

describe('photo sources', () => {
  it('every manifest entry points at a real file in _source/photos', () => {
    // _source/ is git-ignored, so skip on CI where the originals are absent.
    if (!existsSync('_source/photos')) return;
    for (const p of photos) {
      expect(existsSync(`_source/photos/${p.sourceFolder}/${p.sourceFile}`), p.name).toBe(true);
    }
  });
});

describe('SOURCES.md', () => {
  it('lists every photo in the manifest', () => {
    const md = readFileSync('src/assets/photos/SOURCES.md', 'utf8');
    for (const p of photos) expect(md, p.name).toContain(p.name);
  });
});
