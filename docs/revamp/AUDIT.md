# Topanica 2.0 repository audit

## Scope and baseline

- Repository: `repos/topanica-portal`, Next.js 15 App Router.
- Revamp branch: `revamp-v2` (created from the clean `main` branch).
- Existing uncommitted changes: none at audit start.
- Baseline: `npm run build`, `npm run lint`, and `npx tsc --noEmit` passed on 2026-12-02.
- No `AGENTS.md` or `docs/HANDOFF.md` was present in the repository.

## Architecture and routes

- `next-intl` handles `sq`, `en`, and `de`; Albanian is the default.
- Public routes preserve localized paths: `/lajme` / `/news` / `/nachrichten`, `/historia` / `/history` / `/geschichte`, `/galeria` / `/gallery` / `/galerie`, and `/kontribuo` / `/contribute` / `/mitmachen`.
- Article slugs are shared across locales. The language switcher preserves known routes and article slugs.
- Public content is loaded through `safeQuery` from Neon. A missing database or failed query returns empty collections, so pages must keep useful empty states.
- Contribution submissions post to `/api/submissions`; uploads use `/api/upload`. Admin, import, scrape, cron, and moderation APIs must remain unchanged.

## Assets and content provenance

- `public/gallery` contains 36 local WebP files; `public/history` contains three historical images. A contact sheet was visually inspected. The gallery includes village landscapes, community events, a mosque, and archive/document images.
- Local photo captions and dates must come from existing records. Do not assign new dates, people, or documentary claims based on appearance alone.
- `README.md` documents the provenance and limitations of population, heritage, school, and oral-history statements. Existing citations and qualification language must remain.
- The homepage database query can return no photos; the revamp may use the curated local valley photograph as its authentic hero while retaining database-backed gallery content and empty states.

## Existing SEO and localization

- `src/lib/seo.ts` builds canonical URLs, language alternates (`sq`, `en`, `de`, `x-default`), Open Graph and article metadata.
- `src/app/sitemap.ts` emits localized static routes and published article URLs. It intentionally keeps HTML hreflang outside sitemap XML to preserve strict XSD ordering.
- `src/app/robots.ts` allows public routes and disallows admin/API routes. Google Search Console verification is not configured in source.
- Message keys are aligned across all three locale JSON files. Database content can intentionally fall back to Albanian with a translated notice.

## Main weaknesses addressed

- Home hero currently uses a framed image card and generic decorative band; it does not establish a strong photographic identity.
- Mobile navigation is a second-row desktop list rather than a menu control.
- Rounded borders and shadows appear repeatedly across image cards and filters.
- News list needs a clearer editorial lead story.
- Gallery and history lightboxes support keyboard close/arrow behavior and restore focus; the gallery dialog also contains focus while open. These behaviors still need interactive browser QA after the latest changes.

## Preserve

- All route paths, locale mappings, admin controls, data access, source metadata, filters, upload/submission workflow, moderation, theme toggle, and existing image records.
- Existing empty states and language fallback notices.
- No database migrations, destructive database actions, production deployment, or Search Console credential changes.
