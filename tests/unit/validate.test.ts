import { describe, expect, it } from 'vitest';
import {
  buildPayload,
  emptyValues,
  isSpam,
  phoneDigits,
  validateQuote,
} from '../../src/components/form/validate';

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
