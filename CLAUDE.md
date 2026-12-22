# Ocean View website: working rules

One-page, mobile-first marketing preview for Ocean View Landscaping & Construction (Revere, MA).
Stack: Astro (static) + TypeScript strict + Tailwind v4 + Svelte (quote form only).

## How we work

1. One PR per milestone (4 total). Everything in a PR is finished and tested. Only marked `TODO`s for facts Robert or the owner must confirm.
2. Stop after every PR. Do not start the next until Robert says it is merged or says continue.
3. Modular: each section is an Astro component in `src/components/sections/`; shared UI in `src/components/ui/`; Svelte only for the quote form; facts, copy and photos in `src/config/`; `src/pages/index.astro` only composes sections.
4. Every PR passes `npm run lint`, `format:check`, `check`, `test`, `build`, `test:e2e`.
5. Branch `feature/<linear-id>` from latest `main` (GitHub issues sync to Linear). PR body references `Closes #<n>`. Never push to `main`, never merge.
6. Conventional commits, e.g. `feat(hero): add hero section`.
7. PR description parts: What this PR does, What to look at, How to test it, Done when, TODOs / open questions.
8. Never invent facts. Unknowns get a `TODO` and go on the README TODO list.
9. Monitoring hooks only. No Grafana, Sentry or analytics vendors.

## Locked content rules

- Name default "Ocean View Landscaping & Construction", stored only in `src/config/business.ts` (pending owner confirmation).
- Phone +1 (781) 475-9595 everywhere (`tel:+17814759595`, `sms:+17814759595`). Never 465-9595.
- Say only "Insured". Never "fully insured", "licensed", "registered" or a HIC number.
- Services: only patios & outdoor living; stone walls, steps & retaining walls; walkways & paver driveways; artificial turf & lawns. No drainage, excavation, snow removal.
- Never use "affordable", "cheap", "budget-friendly".
- Real job photos only. Max 3 AI images, never passed off as client work.
- Towns: Stoneham, Wakefield, Winchester, Burlington, Tewksbury, Lynnfield, Wilmington, Reading, Andover.

## Accessibility: ADA / WCAG 2.2 Level AA (every PR)

- Text contrast >= 4.5:1 (3:1 for large text and UI boundaries). Use `text-granite-deep` (not `granite`) for small text on light backgrounds; `granite` is for non-text accents only.
- Decorative SVGs are `aria-hidden="true"`. Strict heading order (`h1` -> `h2` -> `h3`), meaningful `alt` text.
- Visible high-contrast `:focus-visible` outline on every link, button and control (white on dark backgrounds).
- Do not add any third-party ADA overlay widget.
- PR 3: skip link and landmarks; Target Size (Minimum) SC 2.5.8 (controls >= 24x24px, aim >= 44x44px on mobile); Focus Not Obscured SC 2.4.11 (the sticky `MobileCallBar` must never cover a focused input, pill or submit button, so use `scroll-margin-bottom` and bottom padding); keyboard operation of the chips and pills with `aria-pressed` or radio semantics; form semantics (`<label>` on every field, `<fieldset>`/`<legend>` for groups, `aria-invalid`, `aria-describedby` for errors, an `aria-live="polite"` status region, correct `autocomplete`); `prefers-reduced-motion`.
- PR 4: automated `@axe-core/playwright` test in CI for `wcag2a`, `wcag2aa` and `wcag22aa` at 1280x800 and 390x844, with zero serious or critical violations.

## PR status

- [x] PR 1: Foundation and config (ENG-131, merged)
- [x] PR 2: All visual sections with real photos (ENG-132, merged)
- [x] PR 3: Quote form and sticky mobile call/text bar (ENG-133, merged)
- [ ] PR 4: SEO, Open Graph and preview deploy (ENG-134, issue #8, in review)

The full prompt is kept locally (untracked) as `ocean-view-website-claude-prompt-4pr.md`.
