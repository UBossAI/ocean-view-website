# Ocean View Landscaping & Construction: website

One-page marketing preview. Astro (static) + TypeScript + Tailwind v4, with a Svelte island for the quote form (PR 3).

## Run, test, build

```sh
npm install
npm run dev          # http://localhost:4321
npm run build        # static site in dist/
npm run lint         # ESLint
npm run format:check # Prettier (npm run format to fix)
npm run check        # astro check (types)
npm test             # Vitest unit tests
npm run test:e2e     # Playwright (builds, serves via astro preview, mobile 390x844 + desktop 1280x800)
```

First time only: `npx playwright install chromium`.

## Environment

Copy `.env.example` to `.env`. Variables: `PUBLIC_SITE_URL`, `PUBLIC_SITE_ENV` (`production` lifts noindex), `PUBLIC_QUOTE_ENDPOINT` (unset = stub mode), `PUBLIC_MONITORING_ENDPOINT` (unset = no-op).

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

- Confirm legal/trade business name (`src/config/business.ts`)
- Choose a logo (drop SVG into `Logo.astro`)
- Confirm the four services
- Owner bio, domain (`PUBLIC_SITE_URL`), form endpoint, privacy and terms pages
- Photos live in `_source/photos/` (git-ignored)
