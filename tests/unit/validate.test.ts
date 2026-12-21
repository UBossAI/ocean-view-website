import { describe, expect, it } from 'vitest';
import {
  LIMITS,
  buildPayload,
  caretAfterDigits,
  formatPhone,
  sanitizeText,
  toE164,
  emptyValues,
  isSpam,
  phoneDigits,
  validateQuote,
} from '../../src/components/form/validate';
import { formatZip, resolveZip, ZIP_TO_TOWN } from '../../src/components/form/zip';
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
    expect(formatZip('02151')).toBe('Revere, MA');
    expect(formatZip(' 02180 ')).toBe('Stoneham, MA');
    expect(formatZip('01810-1234')).toBe('Andover, MA');
  });

  it('returns nothing for free text, unknown or malformed ZIPs', () => {
    expect(resolveZip('Reading')).toBeUndefined();
    expect(resolveZip('99999')).toBeUndefined();
    expect(resolveZip('0215')).toBeUndefined();
    expect(resolveZip('021511')).toBeUndefined();
  });

  it('resolves South Coast MA and southern NH ZIPs', () => {
    expect(formatZip('02743')).toBe('Acushnet, MA');
    expect(resolveZip('02743')).toEqual({ town: 'Acushnet', state: 'MA' });
    expect(formatZip('03079')).toBe('Salem, NH');
    expect(resolveZip('03079')).toEqual({ town: 'Salem', state: 'NH' });
  });

  it('covers a full MA and NH ZIP set and nothing outside them', () => {
    const all = [...ZIP_TO_TOWN.values()];
    expect(all.filter((m) => m.state === 'MA').length).toBeGreaterThan(600);
    expect(all.filter((m) => m.state === 'NH').length).toBeGreaterThan(250);
    expect(formatZip('10001')).toBeUndefined();
  });

  it('covers every service-area town', () => {
    const covered = new Set([...ZIP_TO_TOWN.values()].map((m) => m.town));
    for (const town of business.towns) expect(covered.has(town)).toBe(true);
  });

  it('never blocks unrecognised ZIPs or typed names', () => {
    expect(validateQuote({ ...valid(), town: '99999' })).toEqual({});
    expect(validateQuote({ ...valid(), town: 'Somewhere Else' })).toEqual({});
  });

  it('sends the raw input and the resolved town', () => {
    const zip = buildPayload({ ...valid(), town: ' 02151 ' });
    expect(zip.town).toBe('02151');
    expect(zip.resolvedTown).toBe('Revere, MA');
    const named = buildPayload({ ...valid(), town: 'Reading' });
    expect(named.town).toBe('Reading');
    expect(named.resolvedTown).toBeUndefined();
  });
});

describe('phone formatting', () => {
  it('formats progressively as the visitor types', () => {
    expect(formatPhone('7')).toBe('7');
    expect(formatPhone('781')).toBe('781');
    expect(formatPhone('7814')).toBe('(781) 4');
    expect(formatPhone('781456')).toBe('(781) 456');
    expect(formatPhone('7814565')).toBe('(781) 456-5');
    expect(formatPhone('7814565599')).toBe('(781) 456-5599');
  });

  it('is stable on already formatted text, so backspacing never fights the formatter', () => {
    expect(formatPhone('(781) 456-5599')).toBe('(781) 456-5599');
    expect(formatPhone('(781) 456-559')).toBe('(781) 456-559');
    expect(formatPhone('(781) 456-')).toBe('(781) 456');
    expect(formatPhone('(781) ')).toBe('781');
    expect(formatPhone('')).toBe('');
  });

  it('strips a pasted or autofilled country code and punctuation', () => {
    expect(formatPhone('+1 781 456 5599')).toBe('(781) 456-5599');
    expect(formatPhone('+1 (781) 456-5599')).toBe('(781) 456-5599');
    expect(formatPhone('1-781-456-5599')).toBe('(781) 456-5599');
    expect(formatPhone('781.456.5599')).toBe('(781) 456-5599');
    expect(formatPhone('abc')).toBe('');
  });

  it('never exceeds 10 digits', () => {
    expect(formatPhone('78145655991234')).toBe('(781) 456-5599');
  });

  it('keeps the caret after the same digit', () => {
    expect(caretAfterDigits('(781) 456-5599', 0)).toBe(0);
    expect(caretAfterDigits('(781) 456-5599', 3)).toBe(4);
    expect(caretAfterDigits('(781) 456-5599', 4)).toBe(7);
    expect(caretAfterDigits('(781) 456-5599', 10)).toBe(14);
    expect(caretAfterDigits('781', 3)).toBe(3);
  });

  it('requires exactly 10 US digits and builds E.164', () => {
    expect(toE164('+1 781 456 5599')).toBe('+17814565599');
    expect(toE164('(781) 456-5599')).toBe('+17814565599');
    expect(toE164('781456559')).toBeUndefined();
    expect(toE164('78145655990')).toBeUndefined();
    expect(validateQuote({ ...valid(), phone: '(781) 456-559' }).phone).toBeTruthy();
    expect(validateQuote({ ...valid(), phone: '78145655991' }).phone).toBeTruthy();
    expect(validateQuote({ ...valid(), phone: '+1 781 456 5599' }).phone).toBeUndefined();
  });

  it('puts the formatted number and E.164 in the payload', () => {
    const p = buildPayload({ ...valid(), phone: '+1 781 456 5599' });
    expect(p.phone).toBe('(781) 456-5599');
    expect(p.phoneE164).toBe('+17814565599');
  });
});

describe('sanitizeText and limits', () => {
  it('trims, collapses whitespace and strips control characters and null bytes', () => {
    expect(sanitizeText('  Sam \u0000 Rivera\u0007  ')).toBe('Sam Rivera');
    expect(sanitizeText('a\n\tb')).toBe('a b');
  });

  it('removes script blocks, tags and stray angle brackets', () => {
    expect(sanitizeText('Sam<script>alert(1)</script>Rivera')).toBe('SamRivera');
    expect(sanitizeText('<b>Sam</b> <img src=x onerror=alert(1)>Rivera')).toBe('Sam Rivera');
    expect(sanitizeText('5 < 10 > 2')).toBe('5 10 2');
    expect(sanitizeText('javascript:alert(1)')).toBe('alert(1)');
    expect(sanitizeText('<<script>script>x')).not.toMatch(/[<>]/);
  });

  it('keeps line breaks for notes but limits blank lines', () => {
    expect(sanitizeText('a\r\nb\n\n\n\nc  d', { multiline: true })).toBe('a\nb\n\nc d');
    expect(sanitizeText('x\u0000y', { multiline: true })).toBe('xy');
  });

  it('exposes the hard limits', () => {
    expect(LIMITS).toMatchObject({ name: 100, town: 80, size: 100, email: 254, notes: 1000 });
  });

  it('rejects over-limit values and rebuilds nothing past the caps', () => {
    expect(validateQuote({ ...valid(), name: 'a'.repeat(101) }).name).toBeTruthy();
    expect(validateQuote({ ...valid(), town: 'a'.repeat(81) }).town).toBeTruthy();
    expect(validateQuote({ ...valid(), size: 'a'.repeat(101) }).size).toBeTruthy();
    expect(validateQuote({ ...valid(), notes: 'a'.repeat(1001) }).notes).toBeTruthy();
    const longEmail = `${'a'.repeat(250)}@x.com`;
    expect(validateQuote({ ...valid(), email: longEmail }).email).toBeTruthy();
    expect(validateQuote({ ...valid(), notes: 'a'.repeat(1000) }).notes).toBeUndefined();
    const p = buildPayload({ ...valid(), notes: 'a'.repeat(5000), size: 'b'.repeat(500) });
    expect(p.notes).toHaveLength(1000);
    expect(p.size).toHaveLength(100);
  });

  it('sanitizes every text field in the payload', () => {
    const p = buildPayload({
      ...valid(),
      name: '<b>Sam</b>\u0000',
      town: '<i>Reading</i>',
      size: '<script>x</script>20x15',
      email: 'sam@example.com',
      notes: 'Hi <script>alert(1)</script>there\u0000',
    });
    expect(p.name).toBe('Sam');
    expect(p.town).toBe('Reading');
    expect(p.size).toBe('20x15');
    expect(p.notes).toBe('Hi there');
  });

  it('only accepts known project types, budgets and timelines', () => {
    expect(validateQuote({ ...valid(), projectType: 'Drainage' }).projectType).toBeTruthy();
    const p = buildPayload({ ...valid(), budget: 'free stuff', timeline: '<x>' });
    expect(p.budget).toBeUndefined();
    expect(p.timeline).toBeUndefined();
  });
});
