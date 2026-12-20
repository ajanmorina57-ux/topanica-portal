# Revamp testing

## Baseline (2026-12-02)

- `npm run build` — pass; all localized public routes, admin routes, API routes, sitemap, and robots compiled.
- `npm run lint` — pass.
- `npx tsc --noEmit` — pass.
- Screenshot inspection — baseline Albanian homepage at 1440 × 1000. Local database supplied a village photo on this run.

## Final verification

### Build and code checks

- `npm run build` — pass; all localized public routes, admin/API routes, sitemap, and robots compiled.
- `npm run lint` — pass.
- `npx tsc --noEmit` — pass.
- Locale message namespace/key parity across `sq`, `en`, and `de` — pass.

### Routes and SEO

- Homepage, news, history, gallery, and contribution routes returned HTTP 200 in all three locales, with matching `<html lang>` values and page headings.
- A published article detail URL returned HTTP 200 in all three languages while preserving the slug and locale-specific canonical path.
- `/sitemap.xml` and `/robots.txt` returned HTTP 200 and retained the canonical `www.topanica.net` host.
- Existing localized canonical, hreflang, Open Graph, and article metadata generation were retained.

### Responsive and interaction checks

- Screenshot inspections: 375, 768, 1024, 1440, and 1920px widths; also checked the German home hero at 375px.
- Dark theme toggle applied the dark semantic palette and rendered the homepage without runtime exceptions.
- Browser viewport measurements found no horizontal overflow at those widths.
- Mobile menu: opens, exposes four localized destinations, and closes with Escape.
- Gallery and history viewers: open from keyboard focus, keep Tab focus inside the dialog, close with Escape, and return focus to their trigger.
- Browser runtime exceptions during the menu and viewer checks — none.
- Contribution inputs retain native required validation and the existing submission endpoint. No form was submitted, to avoid creating a real database submission.

### Visual evidence

Screenshots are in `docs/revamp/screenshots/`: homepage at five widths, German mobile homepage, dark-theme homepage, news archive, article detail, history, gallery, and contribution form.

### Remaining constraints

- Article covers can reference third-party source URLs; when a URL fails, the optional image now disappears and text remains readable. No alternate source image or caption is invented.
- A package install reported one critical npm advisory, but the registry audit request failed with DNS/network unavailability. Its package/advisory details could not be verified in this environment.
- Google Search Console credentials are not present in the repository; existing site metadata and verification files were not changed.

## Visual refinement pass (2026-12-03)

- Production build, ESLint, and `npx tsc --noEmit` — pass after the refinement changes.
- Checked locale JSON for duplicate keys and Footer namespace parity across `sq`, `en`, and `de` — pass.
- Computed contrast ratios for secondary body text: 10.1:1 on the light paper surface and 11.1:1 on the dark canvas; both exceed WCAG AA for normal text.
- Chromium at 100% zoom: tested 375, 768, 1024, 1440, and 1920px viewports. No horizontal overflow was detected.
- Rechecked the mobile menu at 375px: it opens, shows all four destinations, has no overlap with theme/language controls, and closes cleanly.
- Visually inspected the homepage, featured news composition, gallery, contribution form, community invitation, and footer in light and dark themes. Gallery and contribution pages were also inspected at 375px.
- Screenshot evidence from this pass is named `refine-*.png` in `docs/revamp/screenshots/`.
- Verified the displayed 2024 population against the ASK provenance documented in `README.md`; verified the Gradec/late-antique-fortress claim and registry identifiers against sourced entries in `scripts/seed.ts` and `scripts/seed-translations.ts`. Reference coordinates match the seed record and OpenStreetMap link. The source note distinguishes protected-settlement record 1197 from Gradec site record 3904.
- No contribution form was submitted; the moderation queue and database were not changed.
