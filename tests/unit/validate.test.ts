import { describe, expect, it } from 'vitest';
import {
  buildPayload,
  emptyValues,
  isSpam,
  phoneDigits,
  validateQuote,
} from '../../src/components/form/validate';
import { resolveZip, ZIP_TO_TOWN } from '../../src/components/form/zip';
import { business } from '../../src/config/business';

const valid = () => ({
  ...emptyValues(),
  projectType: 'Patio & outdoor living',
  name: 'Sam Rivera',
  phone: '(617) 555-0123',
  town: 'Reading',
});

describe('validateQuote', () => {
  it('accepts only name, phone, town and project type', () => {
    expect(validateQuote(valid())).toEqual({});
  });

  it('requires every required field', () => {
    const errors = validateQuote(emptyValues());
    expect(Object.keys(errors).sort()).toEqual(['name', 'phone', 'projectType', 'town']);
  });

  it('checks phone digits, tolerating formatting and a leading 1', () => {
    expect(phoneDigits('+1 (617) 555-0123')).toBe('6175550123');
    expect(validateQuote({ ...valid(), phone: '555-0123' }).phone).toBeTruthy();
    expect(validateQuote({ ...valid(), phone: '1-617-555-0123' }).phone).toBeUndefined();
  });

  it('treats email as optional but validates it when present', () => {
    expect(validateQuote({ ...valid(), email: '' }).email).toBeUndefined();
    expect(validateQuote({ ...valid(), email: 'nope' }).email).toBeTruthy();
    expect(validateQuote({ ...valid(), email: 'sam@example.com' }).email).toBeUndefined();
  });
});

describe('honeypot and payload', () => {
  it('flags the honeypot', () => {
    expect(isSpam(valid())).toBe(false);
    expect(isSpam({ ...valid(), website: 'http://spam' })).toBe(true);
  });

  it('trims values and omits empty optionals; never includes the honeypot', () => {
    const p = buildPayload(
      { ...valid(), name: '  Sam  ', notes: ' ' },
      new Date('2026-01-02T03:04:05Z'),
    );
    expect(p.name).toBe('Sam');
    expect(p.notes).toBeUndefined();
    expect(p).not.toHaveProperty('website');
    expect(p.submittedAt).toBe('2026-01-02T03:04:05.000Z');
  });
});

describe('town or ZIP', () => {
  it('resolves known MA ZIPs, including ZIP+4 and padding', () => {
    expect(resolveZip('02151')).toBe('Revere');
    expect(resolveZip(' 02180 ')).toBe('Stoneham');
    expect(resolveZip('01810-1234')).toBe('Andover');
  });

  it('returns nothing for free text, unknown or malformed ZIPs', () => {
    expect(resolveZip('Reading')).toBeUndefined();
    expect(resolveZip('99999')).toBeUndefined();
    expect(resolveZip('0215')).toBeUndefined();
    expect(resolveZip('021511')).toBeUndefined();
  });

  it('covers every service-area town', () => {
    const covered = new Set(Object.values(ZIP_TO_TOWN));
    for (const town of business.towns) expect(covered.has(town)).toBe(true);
  });

  it('never blocks unrecognised ZIPs or typed names', () => {
    expect(validateQuote({ ...valid(), town: '99999' })).toEqual({});
    expect(validateQuote({ ...valid(), town: 'Somewhere Else' })).toEqual({});
  });

  it('sends the raw input and the resolved town', () => {
    const zip = buildPayload({ ...valid(), town: ' 02151 ' });
    expect(zip.town).toBe('02151');
    expect(zip.resolvedTown).toBe('Revere');
    const named = buildPayload({ ...valid(), town: 'Reading' });
    expect(named.town).toBe('Reading');
    expect(named.resolvedTown).toBeUndefined();
  });
});
