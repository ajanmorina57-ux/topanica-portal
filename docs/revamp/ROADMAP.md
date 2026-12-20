# Topanica 2.0 roadmap

## Milestones

1. **Audit and baseline** — complete. Confirm routes, database behavior, assets, translations, SEO, working tree, build, lint, and types.
2. **Design foundation and global shell** — complete. Document tokens, update responsive header/menu, typography, and shared layout.
3. **Homepage and editorial pages** — complete. Redesign the photographic home, news archive/article reading view, sourced history archive, gallery, and contribution form layout.
4. **Accessibility and localization** — complete. Add keyboard behavior and focus containment to mobile navigation and lightboxes; preserve complete `sq/en/de` UI strings.
5. **Verification and handoff** — complete. Build, lint, types, route/localization, responsive viewport, metadata, screenshot, and interaction checks are documented in `TESTING.md`.

## Constraints

- Keep current routes and database schema.
- Keep admin/moderation, upload and submission behavior intact.
- No invented historical facts, captions, dates, authors, or related content.
- Do not deploy or call paid services.
- Database-backed routes may show their existing empty states when the local database is unavailable.
