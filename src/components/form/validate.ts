/** Quote form validation. Plain TypeScript so it is easy to test. */
import { budgets, projectTypes, timelines } from './options';
import { formatZip } from './zip';

export interface QuoteValues {
  projectType: string;
  name: string;
  phone: string;
  town: string;
  budget: string;
  size: string;
  email: string;
  timeline: string;
  notes: string;
  /** Honeypot: real people leave it empty. */
  website: string;
}

export type QuoteField = 'projectType' | 'name' | 'phone' | 'town' | 'size' | 'email' | 'notes';
export type QuoteErrors = Partial<Record<QuoteField, string>>;

export const emptyValues = (): QuoteValues => ({
  projectType: '',
  name: '',
  phone: '',
  town: '',
  budget: '',
  size: '',
  email: '',
  timeline: '',
  notes: '',
  website: '',
});

/** Hard length caps, enforced by `maxlength` in the form and again here. */
export const LIMITS = {
  name: 100,
  phone: 16,
  town: 80,
  size: 100,
  email: 254,
  notes: 1000,
} as const;

/* eslint-disable no-control-regex -- stripping control characters is the point */
const CONTROL_MULTI = /[\u0000-\u0009\u000B-\u001F\u007F-\u009F]/g;
const CONTROL_SINGLE = /[\u0000-\u001F\u007F-\u009F]/g;
/* eslint-enable no-control-regex */

/**
 * Clean free text before it is stored or sent: drops control characters and null
 * bytes, removes <script> blocks, HTML-like tags, stray angle brackets and
 * `javascript:` prefixes, then trims. Single-line fields also collapse whitespace.
 */
export function sanitizeText(input: string, opts: { multiline?: boolean } = {}): string {
  let s = String(input ?? '')
    .normalize('NFC')
    .replace(/\r\n?/g, '\n')
    .replace(opts.multiline ? CONTROL_MULTI : CONTROL_SINGLE, opts.multiline ? '' : ' ');
  s = s
    .replace(/<\s*script\b[\s\S]*?<\s*\/\s*script\s*>/gi, '')
    .replace(/<\/?[a-z!][^>]*>/gi, '')
    .replace(/[<>]/g, '')
    .replace(/javascript\s*:/gi, '');
  s = opts.multiline
    ? s
        .split('\n')
        .map((line) => line.replace(/[ \t]+/g, ' ').trim())
        .join('\n')
        .replace(/\n{3,}/g, '\n\n')
    : s.replace(/\s+/g, ' ');
  return s.trim();
}

/** Every digit typed, minus a leading US country code `1` when 11 digits. */
export function phoneDigits(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  return digits.length === 11 && digits.startsWith('1') ? digits.slice(1) : digits;
}

/**
 * Format as the visitor types: "7", "781", "(781) 4", "(781) 456-5599".
 * US area codes never start with 0 or 1, so a leading 1 is always a country code
 * (e.g. "+1 781 456 5599" from autofill or paste). Extra digits are dropped.
 */
export function formatPhone(input: string): string {
  let d = input.replace(/\D/g, '');
  if (d.startsWith('1')) d = d.slice(1);
  d = d.slice(0, 10);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}

/** Caret position in `formatted` just after its n-th digit (keeps edits mid-number stable). */
export function caretAfterDigits(formatted: string, n: number): number {
  if (n <= 0) return 0;
  let seen = 0;
  for (let i = 0; i < formatted.length; i++) {
    if (/\d/.test(formatted[i])) seen++;
    if (seen === n) return i + 1;
  }
  return formatted.length;
}

/** "+17814565599" when the number has exactly 10 US digits, otherwise undefined. */
export function toE164(phone: string): string | undefined {
  const d = phoneDigits(phone);
  return d.length === 10 ? `+1${d}` : undefined;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const tooLong = (v: string, max: number) => v.length > max;

export function validateQuote(v: QuoteValues): QuoteErrors {
  const errors: QuoteErrors = {};
  const name = sanitizeText(v.name);
  const town = sanitizeText(v.town);
  const email = sanitizeText(v.email);
  if (!(projectTypes as readonly string[]).includes(v.projectType.trim()))
    errors.projectType = 'Choose the type of project.';
  if (name.length < 2) errors.name = 'Enter your name.';
  else if (tooLong(v.name, LIMITS.name))
    errors.name = `Keep your name under ${LIMITS.name} characters.`;
  if (phoneDigits(v.phone).length !== 10) errors.phone = 'Enter a 10-digit phone number.';
  if (!town) errors.town = 'Enter your town or ZIP code.';
  else if (tooLong(v.town, LIMITS.town)) errors.town = `Keep this under ${LIMITS.town} characters.`;
  if (tooLong(v.size, LIMITS.size)) errors.size = `Keep this under ${LIMITS.size} characters.`;
  if (email && (tooLong(v.email, LIMITS.email) || !EMAIL.test(email)))
    errors.email = 'Enter a valid email address.';
  if (tooLong(v.notes, LIMITS.notes)) errors.notes = `Keep notes under ${LIMITS.notes} characters.`;
  return errors;
}

export const FIELD_ORDER: QuoteField[] = [
  'projectType',
  'name',
  'phone',
  'town',
  'size',
  'email',
  'notes',
];

export const isSpam = (v: QuoteValues) => v.website.trim() !== '';

export interface QuotePayload {
  projectType: string;
  name: string;
  /** Formatted, e.g. (781) 456-5599. */
  phone: string;
  /** E.164, e.g. +17814565599. */
  phoneE164: string;
  /** Exactly what the visitor typed (town name or ZIP). */
  town: string;
  /** Place resolved from a recognised MA/NH ZIP, e.g. "Revere, MA", if any. */
  resolvedTown?: string;
  budget?: string;
  size?: string;
  email?: string;
  timeline?: string;
  notes?: string;
  submittedAt: string;
}

export function buildPayload(v: QuoteValues, now: Date = new Date()): QuotePayload {
  const text = (x: string, max: number) => sanitizeText(x).slice(0, max);
  const opt = (x: string, max: number) => text(x, max) || undefined;
  const pick = <T extends string>(x: string, allowed: readonly T[]) =>
    allowed.find((a) => a === x.trim());
  const town = text(v.town, LIMITS.town);
  return {
    projectType: pick(v.projectType, projectTypes) ?? '',
    name: text(v.name, LIMITS.name),
    phone: formatPhone(v.phone),
    phoneE164: toE164(v.phone) ?? '',
    town,
    resolvedTown: formatZip(town),
    budget: pick(v.budget, budgets),
    size: opt(v.size, LIMITS.size),
    email: opt(v.email, LIMITS.email),
    timeline: pick(v.timeline, timelines),
    notes: sanitizeText(v.notes, { multiline: true }).slice(0, LIMITS.notes) || undefined,
    submittedAt: now.toISOString(),
  };
}
