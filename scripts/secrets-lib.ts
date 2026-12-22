/** Repo hygiene rules shared by `scripts/check-secrets.ts` and its unit tests. */

/** Tracked files that must never be committed. */
const FORBIDDEN_PATHS: RegExp[] = [
  /(^|\/)\.env(\.(?!example$)[^/]*)?$/,
  /\.pem$/i,
  /\.key$/i,
  /(^|\/)copy\.private\.js$/,
  /^_source\//,
  /(^|\/)id_(rsa|ed25519|ecdsa)(\.pub)?$/,
];

export const forbiddenTracked = (files: string[]): string[] =>
  files.filter((f) => FORBIDDEN_PATHS.some((re) => re.test(f)));

interface Rule {
  name: string;
  re: RegExp;
}

/** Private identifiers that must not appear in shipped source or build output. */
const CONTENT_RULES: Rule[] = [
  { name: 'private key block', re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { name: 'AWS access key', re: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'GitHub token', re: /\bgh[pousr]_[A-Za-z0-9]{30,}\b/ },
  { name: 'Slack token', re: /\bxox[abprs]-[A-Za-z0-9-]{10,}/ },
  { name: 'Stripe/secret key', re: /\b(sk|rk)_(live|test)_[A-Za-z0-9]{16,}/ },
  {
    name: 'n8n or hook webhook URL',
    re: /https?:\/\/[^\s"'`]*\/webhook(-test)?\/[A-Za-z0-9-]{8,}/,
  },
  { name: 'policy number', re: /\bpolic(y|ies)\s*(no\.?|number|#)\s*[:#]?\s*[A-Z0-9-]{4,}/i },
  {
    name: 'personal email address',
    re: /[A-Za-z0-9._%+-]+@(gmail|yahoo|hotmail|outlook|icloud|aol|proton(mail)?)\.[a-z]{2,}/i,
  },
  { name: 'uboss internal address', re: /[A-Za-z0-9._%+-]+@uboss\.ai/i },
];

export interface Finding {
  file: string;
  line: number;
  rule: string;
}

export function scanText(file: string, text: string): Finding[] {
  const out: Finding[] = [];
  text.split('\n').forEach((line, i) => {
    for (const rule of CONTENT_RULES)
      if (rule.re.test(line)) out.push({ file, line: i + 1, rule: rule.name });
  });
  return out;
}
