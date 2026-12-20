# Topanica 2.0 regression recovery checkpoint

Status: **in progress; safe checkpoint saved for continuation**  
Date: 2026-12-03  
Branch: `revamp-v2`

## Root causes and fixes

| Reported symptom | Root cause | Recovery | Status |
| --- | --- | --- | --- |
| News, municipal notices, photos and history disappeared | The local Next.js process was started with an empty `DATABASE_URL`. The database client was therefore unavailable. The old `safeQuery` caught every failure and returned `[]`, so page code treated a connection/configuration problem as a genuine empty result. | Database failures now have typed reasons (`not-configured`, `connection`, `query`). `safeQuery` remains as a compatibility alias but no longer swallows failures. Home, news, article, gallery, history, search, admin and sitemap boundaries show or log an explicit failure instead of silently presenting an empty result. Empty successful queries still use the existing empty states. | Implemented; loader counts verified read-only. |
| Homepage photography disappeared with the content | The gallery strip is rendered only when its database query returns photos. The failed query had been converted to `[]`. | Kept the real gallery integration and made the failure visible; did not add fabricated or substitute photos. With the configured database, the homepage gallery loader returns six photos in each locale. | Implemented; data query verified. |
| Verified historical chronology appeared empty | The chronology records remained in the database; its read path was affected by the same swallowed database failure. | Restored the existing history query path by surfacing its database failure and retaining all existing records. No entries were added or changed. | Implemented; 10 entries returned in each locale. |
| Leaflet map did not keep its expected layout after loading | React changed the map host's `className` when the first tile loaded. That removed Leaflet's own `leaflet-container` class from the same DOM node. | The host class is now constant; loading/error state is applied to the overlay. Tile and import failures show a localized fallback. | Implemented; Firefox loaded actual tiles. |
| Logo had a rectangular background in both themes | The original PNG is an opaque raster with a near-paper background, while later CSS also set paper backgrounds and inverted/blended the image. | Preserved `public/logo.png` unchanged and created `public/logo-transparent.png` by removing only the near-paper background. Header, footer, admin and heritage logo placements use the transparent derivative; dark theme inverts the artwork. | Implemented; inspected light and dark screenshots. |
| German header overflow at 1024px | The desktop header's minimum content widths exceeded the available width when German labels and actions were combined. | Compact header gaps and hide the separate contribution button between 801–1100px; contribution remains linked from the footer and homepage. | Implemented; 1024px Firefox check now reports `scrollWidth: 1012` for a 1024px viewport. |
| Mobile header controls overlapped | The three-column header had insufficient room for the brand, menu control and theme/language controls. | Reserved a 44px menu column, compacted the wordmark and hid its redundant text below 361px. | Implemented; inspected exact 320px and 375px screenshots. |
| Contribution headline wrapped awkwardly | The heading inserted a hard line break and constrained its width to 11–13 characters. | Removed the forced break, enabled balanced wrapping and widened the responsive text measure. | Implemented; needs a dedicated below-the-fold mobile screenshot check. |

## Content verification

Read-only queries using the repository's configured environment returned:

| Locale | Published Topanica news | Municipal notices | Gallery | History | Homepage photos |
| --- | ---: | ---: | ---: | ---: | ---: |
| Albanian (`sq`) | 13 | 2 | 36 | 10 | 6 |
| English (`en`) | 13 | 2 | 36 | 10 | 6 |
| German (`de`) | 13 | 2 | 36 | 10 | 6 |

These are existing database rows. No insert, update, delete, migration or seed operation was run. Existing source citations and historical content were not rewritten.

## Verification completed

- `npx tsc --noEmit` — passed.
- `npm run lint` — passed.
- `next build` — passed from an isolated copy with `DATABASE_URL` unset; it did not share the running development `.next` directory or connect to a database.
- Representative route smoke checks — Albanian home/history/search/map, English news and German gallery returned HTTP 200. With the local URL intentionally unset, database-backed pages rendered their localized database notice. Browser homepage checks also covered all three locales.
- Database loaders — read-only queries above succeeded for all three locales.
- Leaflet in Firefox — 12 actual OpenStreetMap tiles loaded at desktop; the Leaflet host retained `.leaflet-container` and computed `overflow: hidden`. Firefox's Marionette window clamps widths below 500px; at its narrowest actual viewport, six tiles loaded.
- Responsive browser sweep — Firefox's Marionette window clamped requested 320, 375 and 390px widths to 500px; 768, 1024, 1440 and 1920px were exercised at their requested widths. Exact 320px and 375px states were captured with Firefox screenshot mode and visually inspected. The German 1024px overflow found during the sweep was corrected and retested.
- Anonymous `/admin` request — correctly redirected to `/admin/login`.
- Screenshots are in [`docs/stabilization/screenshots`](./screenshots). Home screenshots use the intentionally unconfigured local database and therefore show the explicit database notice; they are not screenshots of the connected news/gallery feed. The map screenshot shows live tiles.

## Still pending

- Only one of the six reported development errors has been provided: `DATABASE_URL is not configured` at the query wrapper. The underlying cause and failure handling are fixed. The other five error messages are not present in the repository or the conversation so far, so they cannot be claimed fixed yet.
- Test authenticated admin edits and moderation only with a safe development database and owner-provided login. No admin credentials were available or used.
- Test the gallery lightbox and contribution submission in a browser connected to a safe development environment. The database loaders were verified read-only, but no submission was sent.
- Finish the mobile menu keyboard interaction check and inspect the contribution headline below the fold at 320/375px.
- Recheck browser console errors and map tile errors in the owner's normal local environment. The Playwright Chrome tool is unavailable in this container; Firefox was used for browser checks.

## Safe continuation

1. Provide the remaining five Next.js error overlays or stack traces, with secrets removed.
2. Continue from this commit on `revamp-v2`; keep the local review environment connected only to a safe development database.
3. Complete the pending browser/admin checks, then update this report. Do not deploy or write to production data.
