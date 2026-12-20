# Topanica 2.0 implementation

## Scope and guardrails

This document tracks the current owner-review implementation on `revamp-v2`. The current Next.js 15 / React 19 / `next-intl` / Neon architecture remains in place. Existing article, history, gallery, contribution, admin, and SEO routes are preserved. No production deployment or database mutation is part of this work.

## Audit findings

- The working tree was clean at start; branch `revamp-v2` contains the existing redesign and visual refinement commits.
- Original assets `public/logo.png` and `public/topanica-logo.png` exist in the initial Git commit. The tree emblem is used by the current shell; the alternate original full lockup contains `TOPANICA`, `HISTORI · LAJME · MËRGATA`, and `1434`.
- `src/app/icon.png` was introduced by the redesign and is not an original favicon. No original favicon or web manifest was found in the initial commit.
- Public routes use `sq`, `en`, and `de`. Public content is loaded via `safeQuery`; a missing database yields empty collections. Admin and submission APIs use the existing server-side validation and moderation workflow.
- The schema is in `schema.sql`; there is no versioned migration framework. `npm run db:seed*` writes to the configured Neon database and was not run.
- The baseline `npm run lint`, `npm run build`, and `npx tsc --noEmit` passed on 2026-12-03.
- The heritage database record identifies the archaeological location at Gradec and gives a 480 m elevation, but the page provides no latitude/longitude. The existing settlement-center coordinate is `42°31′46″N 21°37′35″E`; no additional landmark pins are inferred.
- The 2024 population value currently shown is 1,286 and was verified against the exact Topanicë row in ASK's official ReKos 2024 PDF. The 2011 value of 2,061 appears in the historical KAS municipal settlement table. See `CONTENT_SOURCES.md` for direct links and context.

## Work completed in this pass

- Reinstated the original source logo artwork and its original wordmark wording/year lockup. The year remains a brand mark; it is not presented as a verified founding date. No replacement favicon was invented.
- Added localized village map, statistics, community stories, event notices, and global search routes in Albanian, English, and German. Existing public URLs remain in place.
- The map uses Leaflet 1.9.4 and standard OSM raster tiles with visible attribution and no prefetching. It marks the documented village-center reference coordinate only; Gradec is described in the text directory without an inferred marker.
- Search is limited to published articles and public history/gallery metadata. It parameterizes the term, normalizes common Albanian/German diacritics, labels result types, and marks Albanian fallback content.
- Story contributions use the existing private submission and moderation flow. No fictional stories or events were added. The events page is an honest empty state; event records/admin management are not implemented because no event data model exists.
- Added a skip link and returned keyboard focus to the mobile menu toggle when Escape closes the menu.
- Added settled light/dark screenshots at desktop/mobile sizes plus homepage captures at 320, 375, 390, 768, 1024, 1440, and 1920px. See `TESTING_REPORT.md` for the static-capture method and browser limits.
- Added a source register and implementation/test tracker. See `CONTENT_SOURCES.md` for source links and claims that remain unverified.

## Implementation status

The detailed status is maintained in [`TOPANICA_2_TASK_TRACKER.md`](./TOPANICA_2_TASK_TRACKER.md). New public experiences are limited to content that can be supported by existing sources and current data. Any feature requiring new production records or credentials remains unverified until the owner applies and tests it in a safe environment.

## Local verification

```sh
npm run lint
npx tsc --noEmit
npm run build
npm run dev
```

No database seed or migration command should be run against production. The final test record is in [`TESTING_REPORT.md`](./TESTING_REPORT.md).
