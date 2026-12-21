/** Quote form validation. Plain TypeScript so it is easy to test. */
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

export type QuoteField = 'projectType' | 'name' | 'phone' | 'town' | 'email';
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

export function phoneDigits(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  return digits.length === 11 && digits.startsWith('1') ? digits.slice(1) : digits;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateQuote(v: QuoteValues): QuoteErrors {
  const errors: QuoteErrors = {};
  if (!v.projectType.trim()) errors.projectType = 'Choose the type of project.';
  if (v.name.trim().length < 2) errors.name = 'Enter your name.';
  if (phoneDigits(v.phone).length !== 10) errors.phone = 'Enter a 10-digit phone number.';
  if (!v.town.trim()) errors.town = 'Enter your town or ZIP code.';
  if (v.email.trim() && !EMAIL.test(v.email.trim())) errors.email = 'Enter a valid email address.';
  return errors;
}

export const FIELD_ORDER: QuoteField[] = ['projectType', 'name', 'phone', 'town', 'email'];

export const isSpam = (v: QuoteValues) => v.website.trim() !== '';

export interface QuotePayload {
  projectType: string;
  name: string;
  phone: string;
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
  const opt = (s: string) => s.trim() || undefined;
  return {
    projectType: v.projectType,
    name: v.name.trim(),
    phone: v.phone.trim(),
    town: v.town.trim(),
    resolvedTown: formatZip(v.town),
    budget: opt(v.budget),
    size: opt(v.size),
    email: opt(v.email),
    timeline: opt(v.timeline),
    notes: opt(v.notes),
    submittedAt: now.toISOString(),
  };
}
