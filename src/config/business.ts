/**
 * Business facts. The single source of truth for names, phone and towns.
 * Locked content rules live in CLAUDE.md.
 */
export const business = {
  // TODO: pending owner confirmation of the legal/trade name.
  name: 'Ocean View Landscaping & Construction',
  initials: 'OV',
  phone: {
    display: '(781) 475-9595',
    e164: '+17814759595',
    tel: 'tel:+17814759595',
    sms: 'sms:+17814759595',
    schema: '+1-781-475-9595',
  },
  basedIn: { locality: 'Revere', region: 'MA' },
  towns: [
    'Stoneham',
    'Wakefield',
    'Winchester',
    'Burlington',
    'Tewksbury',
    'Lynnfield',
    'Wilmington',
    'Reading',
    'Andover',
  ],
  // Say only "Insured". Never "licensed", "registered" or a HIC number.
  credential: 'Insured',
} as const;
