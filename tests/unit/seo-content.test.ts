import { describe, expect, it } from 'vitest';
import { business } from '../../src/config/business';
import { services } from '../../src/config/services';
import { buildJsonLd, jsonLdScript } from '../../src/lib/json-ld';
import { buildLlmsTxt } from '../../src/lib/llms';
import { faviconSvg } from '../../src/lib/favicon';

describe('JSON-LD', () => {
  const data = buildJsonLd({ url: 'https://example.test/', image: 'https://example.test/og.jpg' });

  it('is a HomeAndConstructionBusiness with the config name and phone', () => {
    expect(data['@type']).toBe('HomeAndConstructionBusiness');
    expect(data.name).toBe(business.name);
    expect(data.telephone).toBe('+1-781-475-9595');
    expect(data.address).toMatchObject({ addressLocality: 'Revere', addressRegion: 'MA' });
  });

  it('lists the nine towns and exactly the four services', () => {
    expect(data.areaServed.map((a) => a.name)).toEqual([...business.towns]);
    const offered = data.hasOfferCatalog.itemListElement.map((o) => o.itemOffered.name);
    expect(offered).toEqual(services.map((s) => s.title));
    expect(offered).toHaveLength(4);
  });

  it('has no street address, ratings, reviews, license or price fields', () => {
    const text = JSON.stringify(data).toLowerCase();
    for (const banned of ['streetaddress', 'aggregaterating', 'review', 'license', 'pricerange'])
      expect(text).not.toContain(banned);
  });

  it('serialises to valid JSON that cannot close its own script tag', () => {
    const tricky = jsonLdScript({ x: '</script><script>alert(1)</script>' });
    expect(tricky).not.toContain('<');
    expect(JSON.parse(tricky)).toEqual({ x: '</script><script>alert(1)</script>' });
    expect(JSON.parse(jsonLdScript(data)).name).toBe(business.name);
  });
});

describe('llms.txt and favicon', () => {
  it('is generated from the config', () => {
    const txt = buildLlmsTxt('https://example.test');
    expect(txt).toContain(business.name);
    expect(txt).toContain(business.phone.display);
    for (const t of business.towns) expect(txt).toContain(t);
    for (const s of services) expect(txt).toContain(s.title);
    expect(txt).toContain('Insured');
    expect(txt).not.toMatch(/licensed|registered|affordable|cheap|budget-friendly/i);
  });

  it('uses the config initials in the monogram', () => {
    expect(faviconSvg()).toContain(`>${business.initials}</text>`);
  });
});
