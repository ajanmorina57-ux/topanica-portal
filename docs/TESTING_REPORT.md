# Topanica 2.0 testing report

## Baseline (2026-12-03)

| Check | Result | Evidence |
|---|---|---|
| Git worktree | pass | Clean at start on `revamp-v2`. |
| `npm run lint` | pass | ESLint exited successfully. |
| `npm run build` | pass | Next.js production build compiled, type validation and static generation completed. Existing public, admin, API, sitemap and robots routes built. |
| `npx tsc --noEmit` | pass | TypeScript exited successfully. |

## Final verification

| Check | Result | Evidence / limits |
|---|---|---|
| `npx tsc --noEmit` | pass | Completed after implementation. |
| `npm run lint` | pass | ESLint exited successfully after implementation. |
| `npm run build` | pass | Production build compiled, validated types, generated 45 static pages and traced routes. Final build used an empty `DATABASE_URL`; public content used safe empty states. |
| Public route coverage | pass | All 30 homepage, existing section and new section routes (10 per locale across `sq`, `en`, `de`) returned HTTP 200 from the isolated production build. |
| Route regression | pass | Internal English route `/en/lajme` redirected to `/en/news`; `/en/not-a-route` remained 404 even with a spoofed locale header. |
| Metadata and indexing | pass | Sample home, map and search routes had `www.topanica.net` canonicals and all four expected language alternates (`sq`, `en`, `de`, `x-default`). Search pages returned `noindex, follow`. `sitemap.xml` and `robots.txt` returned HTTP 200. |
| Localization keys | pass | All three locale JSON files parse and have identical keys (311 nested keys each). This checks keys, not human editorial review of every legacy translation. |
| `git diff --check` | pass | No whitespace errors. |
| Responsive visual review | partial | Firefox headless screenshots captured at 100% zoom for 320, 375, 390, 768, 1024, 1440, and 1920px. The homepage and statistics page were reviewed in light and dark states; the screenshot harness set the theme state and settled entrance motion for still captures. These are static screenshots, not interaction QA. |
| Theme preference interaction | not verified | Light/dark design states render, but browser automation capable of toggling and checking persistence across navigation was unavailable. |
| Interactive map / gallery / mobile menu | not verified | Playwright could not launch because its configured Chrome binary is absent. Firefox headless screenshots do not verify hydrated interactions. OSM tile rendering, menu keyboard behavior, and gallery navigation were not confirmed in-browser. |
| Database search and submissions | not verified | The local server/build used no database URL for final checks. No database rows were changed, and no submission was sent. Search SQL compiles but needs a safe configured database for result testing. |
| Accessibility | partial | Source review and screenshots only. No full keyboard, screen-reader, contrast-tool, or WCAG audit was completed. Gallery lightbox includes focus containment; full route coverage still needs interactive QA. |
| Production deployment | not performed | No production deployment or migration was performed. |

## Browser evidence

Screenshots are in `docs/revamp/screenshots/master/`: Albanian homepage at all seven requested widths, light and dark homepage captures at 375px and 1440px, and light and dark statistics captures at 375px and 1440px. Viewport captures use Firefox's default 100% zoom. The screenshot-only local proxy selects the requested theme state and suppresses the entrance animation so the still image shows settled content; it is not part of the application. Screenshots do not establish JavaScript interactions, tile availability, or preference persistence.

The repository already had a `next dev` process serving port 3000 and sharing its `.next` directory. Building production output in that same directory caused the running dev URL to return 500 with mismatched Next/next-intl manifests. The local dev server was restarted on port 3000 with `DATABASE_URL` empty and verified to return HTTP 200 again. A clean copy of the current source in `/tmp/topanica-master-qa-20261203` was used for all production preview, route and screenshot checks. Source files were not affected by the restart.

## Safe local checks

The final production build was run with `DATABASE_URL` explicitly empty to prevent database access. The earlier baseline checks predate this final build. Database schema changes and seed scripts were not run. Build output reported a 103 kB shared JavaScript load and a 122 kB first load for the map route; Lighthouse/Core Web Vitals were not available, so no runtime performance score is claimed.
