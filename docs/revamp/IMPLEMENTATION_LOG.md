# Implementation log

## 2026-12-02 — audit and baseline

- Found the actual site at `repos/topanica-portal`; workspace root is a separate Rust project and was left untouched.
- Created `revamp-v2` from clean `main`.
- Audited Next.js/next-intl routes, Neon data reads, API routes, local assets, translations, SEO, and existing CSS/components.
- Visually inspected the bundled gallery contact sheet and baseline homepage screenshot.
- Baseline `npm run build`, `npm run lint`, and `npx tsc --noEmit`: pass.
- Independent read-only UX and architecture audits confirmed the main preservation risks and navigation/lightbox gaps.

## 2026-12-02 — revamp implementation and QA

- Rebuilt the home hero around the bundled village mosque photograph; added a featured lead story and more composed, varied gallery grid.
- Updated the shell, article, history, gallery, and contribution layouts to use locally bundled Instrument Serif and Manrope with editorial spacing and restrained rules.
- Added translated mobile navigation and active states without changing any public URLs.
- Added focus containment and return behavior to gallery/history image dialogs, plus graceful fallback when optional article image sources fail.
- Kept database schemas, admin, moderation, upload/submission APIs, locale routing, canonicals, sitemap, robots, and source-backed historical copy intact.
- Final build, lint, TypeScript, locale route, viewport, metadata, menu, and dialog checks passed. See `TESTING.md` and the screenshots directory.
- No production deployment or database writes were performed.

## 2026-12-03 — visual refinement pass

- Increased body and secondary text contrast, enlarged navigation targets, and added alternating paper, forest, and green-tinted section surfaces.
- Refined homepage news into a lead story with secondary editorial rows, varied gallery widths and crops, removed image framing, and tuned the contribution and footer layouts.
- Updated the Albanian community invitation to “Historia juaj është edhe historia jonë.” and refined Albanian news and contribution descriptions.
- Removed the unsourced diaspora metric. Verified the population source, settlement coordinates, Gradec fortress record, and distinction between protected-settlement record 1197 and Gradec site record 3904 against the existing README and seed source notes.
- Added one-time scroll reveals that remain visible with reduced motion enabled. Captured light/dark screenshots and checked 100% browser zoom at five viewport widths.
- Fixed a missing Footer translation namespace exposed by browser rendering. No database or production changes were made.
