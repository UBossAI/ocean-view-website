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
- Put photos in `_source/photos/` (needed for PR 2); confirm `unverified` entries in `src/config/photos.ts`
