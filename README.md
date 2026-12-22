# Ocean View Landscaping & Construction: website

One-page marketing preview. Astro (static) + TypeScript + Tailwind v4, with a Svelte island for the quote form (PR 3).

## Run, test, build

```sh
npm install
npm run dev            # http://localhost:4321
npm run build          # static site in dist/
npm run lint           # ESLint
npm run format:check   # Prettier (npm run format to fix)
npm run check          # astro check (types)
npm test               # Vitest unit tests
npm run test:e2e       # Playwright + axe (builds, serves via astro preview, 390x844 and 1280x800)
npm run test:build     # production-mode builds: indexable output, robots, analytics gating (slow)
npm run check:secrets  # no forbidden tracked files, no private identifiers in src/ or dist/
npm run lhci           # Lighthouse CI against dist/ (see "Lighthouse" below)
```

First time only: `npx playwright install chromium`.

## Environment

Copy `.env.example` to `.env`.

| Variable                     | What it does                                                                                              |
| ---------------------------- | --------------------------------------------------------------------------------------------------------- |
| `PUBLIC_SITE_URL`            | Canonical URL, Open Graph URLs, sitemap, `llms.txt`. TODO until a domain exists.                          |
| `PUBLIC_SITE_ENV`            | `production` makes the site indexable. Anything else is a preview: `noindex, nofollow` and `Disallow: /`. |
| `PUBLIC_QUOTE_ENDPOINT`      | n8n webhook for the quote form. Unset = stub mode.                                                        |
| `PUBLIC_MONITORING_ENDPOINT` | Optional monitoring sink. Unset = no-op.                                                                  |
| `PUBLIC_GA4_ID`              | Optional Google Analytics 4 id (`G-XXXXXXXX`). Loaded only when `PUBLIC_SITE_ENV=production`.             |
| `PUBLIC_CLARITY_ID`          | Optional Microsoft Clarity project id. Loaded only in production; the `#quote` form is masked.            |

### Analytics warning

GA4 and Clarity are **off by default** and stay off in dev, CI and previews even if the ids are set. **Do not set `PUBLIC_GA4_ID` or `PUBLIC_CLARITY_ID` on the production site until the Privacy Policy and cookie disclosures are live** (the footer links are still TODOs). Clarity records sessions: the whole `#quote` section and form carry `data-clarity-mask="true"` so name, phone, email, town and notes are never captured, but do not rely on that instead of a privacy policy.

## SEO and sharing

- Title, description, canonical, Open Graph and Twitter tags are in `src/components/Seo.astro`. The share image is the hero photo cropped to 1200x630.
- JSON-LD is `HomeAndConstructionBusiness` (`src/lib/json-ld.ts`): name, phone, Revere/MA, the nine towns, the four services. No street address, ratings, reviews or license fields.
- `sitemap-index.xml` comes from `@astrojs/sitemap`. `robots.txt` and `llms.txt` are generated from config and env (`src/pages/`). The favicon is a monogram from the config initials (`src/pages/favicon.svg.ts`).
- Preview protection: unless `PUBLIC_SITE_ENV=production`, every page has `noindex, nofollow` and `robots.txt` disallows everything. Production allows Googlebot, OAI-SearchBot, PerplexityBot and Claude-SearchBot and lists the sitemap.

## Deploy to Vercel (preview)

I can't create the Vercel project for you. In the Vercel dashboard:

1. **Add New, Project**, import `UBossAI/ocean-view-website` (install the Vercel GitHub app for the repo if asked).
2. Framework preset: **Astro** (auto-detected). Build command `npm run build`, output `dist`. No `vercel.json` is needed. Set Node.js to **26.x** in Project Settings, General.
3. Settings, Environment Variables. For **Preview** (and Development) set `PUBLIC_SITE_ENV=preview`, and `PUBLIC_SITE_URL` to the preview URL once you know it. Leave `PUBLIC_QUOTE_ENDPOINT` empty to keep stub mode.
4. When a domain exists, set the **Production** environment only: `PUBLIC_SITE_ENV=production` and `PUBLIC_SITE_URL=https://<domain>`. That one switch lifts noindex and publishes the real `robots.txt`.
5. Optional analytics ids go on **Production** only, and only after the privacy policy is live (see the warning above).
6. Redeploy after changing env vars: they are read at build time.

## CI and quality gates

`.github/workflows/ci.yml` runs on every PR and push to `main`:

- **test job:** full-history **gitleaks** scan (free CLI, `fetch-depth: 0`), lint, format, type check, unit tests, build, `check:secrets`, Playwright (including the axe test).
- **production job:** `test:build` and Lighthouse CI on a production-mode build.

### Accessibility (WCAG 2.2 AA)

`tests/e2e/axe.spec.ts` runs `@axe-core/playwright` with the `wcag2a`, `wcag2aa` and `wcag22aa` tags at 1280x800 and 390x844, on the page and on the quote form with its details open and errors showing. Zero serious or critical violations are allowed. Automated scans catch only part of WCAG: keyboard, focus and target-size behavior are covered by the Playwright specs, and a manual screen reader pass is still worth doing. No third-party accessibility overlay is used.

### Lighthouse

`lighthouserc.json` runs mobile Lighthouse 3 times on `dist/`. Budgets (CI fails below them): Performance 90, Accessibility 95, Best Practices 95, SEO 90. Previews are noindex, so SEO is judged on a production-mode build:

```sh
PUBLIC_SITE_ENV=production PUBLIC_SITE_URL=https://oceanview.example npm run build
npx lhci autorun   # needs Chrome; set CHROME_PATH if it isn't found
```

Last local result: Performance 96, Accessibility 100, Best Practices 100, SEO 100.

### Secrets and repo hygiene

- `npm run check:secrets` fails if git tracks `.env*` (except `.env.example`), `*.pem`, `*.key`, `copy.private.js` or anything under `_source/`, or if `src/` or `dist/` contain private identifiers (keys, tokens, webhook URLs, policy numbers, personal email addresses).
- `.gitleaksignore` holds one entry: a fake AWS-style key used as a test fixture in an earlier commit (now built at runtime). Do not add real findings there.
- Before making the repo public: run `gitleaks detect --source . --redact` locally and review `git log --all --stat`. The history audit done for PR 4 found no leaks and no forbidden files (only `.env.example`), and commit authors use GitHub no-reply addresses.

## Quote form and call bar

- The form is a Svelte island (`src/components/form/QuoteForm.svelte`, `client:visible`). Validation lives in `validate.ts`, submission in `submit.ts`.
- **Stub mode:** with `PUBLIC_QUOTE_ENDPOINT` unset, submitting logs the payload to the browser console and shows the success state, and a small "Preview: form not connected" note appears. Set the variable to an n8n webhook URL and the form POSTs JSON to it (nothing else changes).
- A hidden honeypot field catches simple spam bots. No file upload in v1: people text yard photos to the business number.
- "Town or ZIP code" is one free-text field (no native datalist). A static map of every MA and NH ZIP (`src/components/form/zip-data.ts`, generated from the GeoNames postal code dataset, CC BY 4.0, USPS place names) shows the resolved place ("Revere, MA" or "Salem, NH") in a polite live region. The payload carries `town` (what was typed) and `resolvedTown` ("Town, ST", when the ZIP is known). Unknown ZIPs and typed names never block submission. Phone auto-formats as `(781) 456-5599` (a leading country code 1 is stripped, also on paste) and the payload adds `phoneE164`. Every text field has a hard length cap (name 100, town/ZIP 80, size 100, email 254, notes 1000) and goes through `sanitizeText()` (control characters, tags and angle brackets removed) before it is sent. The form uses no `{@html}` or `innerHTML`.
- `MobileCallBar` is a fixed Call/Text bar on phones only; the body has matching bottom padding.
- **Monitoring** (`src/lib/monitoring.ts`): `trackEvent` and `reportError` do nothing unless `PUBLIC_MONITORING_ENDPOINT` is set (they `console.debug` in dev). Events: `call_tap`, `text_tap`, `estimate_tap`, `form_start`, `form_submit_success`, `form_submit_error`. The build SHA and time are in `<meta name="build">`.

## Layout

- `src/config/`: business facts, services, photo manifest
- `src/components/ui/`: Button, SectionHeading, MortarRule, Icon, Photo, Logo
- `src/components/sections/`: one component per page section (PR 2)
- `_source/` (git-ignored): original photos and logo files

## TODO list

**Needs the owner**

- Confirm the legal/trade business name (`src/config/business.ts`).
- Choose a logo (drop SVG into `Logo.astro`); the favicon is a monogram until then.
- Confirm the four services and the service-area towns.
- Owner bio for the About section (`src/components/sections/About.astro`).
- Decide whether to supply up to 3 AI images (G1, G2, G3) in `src/assets/ai/`; the page is complete without them.
- Text for the quote form timeline options and the success message (currently placeholders).
- SMS consent wording, when the owner supplies it (deliberately not added).

**Needs Robert**

- Domain: set `PUBLIC_SITE_URL` and `PUBLIC_SITE_ENV=production` for the Production environment, then re-check canonical, sitemap and `robots.txt`.
- Create the n8n webhook and set `PUBLIC_QUOTE_ENDPOINT`; add Cloudflare Turnstile when the live webhook goes on.
- Privacy policy and terms pages, then link them in the footer (`Footer.astro`, A2P compliance).
- Privacy policy and cookie disclosures **before** enabling `PUBLIC_GA4_ID` or `PUBLIC_CLARITY_ID` in production.
- Connect the repo to Vercel (steps above).
- Optional monitoring sink for `PUBLIC_MONITORING_ENDPOINT`.
- Photo notes: two source photos are only 928px wide; gallery stone-wall photos A40 and B32 look mid-construction; featured project 3 is cropped (see `src/assets/photos/SOURCES.md`).
- The ZIP lookup shows USPS place names (e.g. "Dorchester"), not municipalities.

Photos live in `_source/photos/` (git-ignored); the copies used by the site are in `src/assets/photos/`.
