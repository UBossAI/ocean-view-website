import { business } from '../config/business';

/** Monogram favicon from the config initials, until a logo is chosen. */
export const faviconSvg = () =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="8" fill="#2F3A40"/><text x="32" y="43" text-anchor="middle" font-family="Georgia,serif" font-size="30" fill="#F4F1EB">${business.initials}</text></svg>\n`;
