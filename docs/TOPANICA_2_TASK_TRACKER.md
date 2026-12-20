# Topanica 2.0 task tracker

Statuses: **pending**, **in progress**, **implemented**, **verified**, **blocked**, **deferred**.

| Workstream | Status | Notes |
|---|---|---|
| Repository, Git, architecture, content and baseline audit | verified | Clean `revamp-v2` worktree; baseline lint, type-check and production build pass. |
| Original logo recovery | verified | Exact original public artwork was present at start and is retained; original descriptor and year lockup restored. |
| Original favicon recovery | blocked | No pre-revamp favicon exists in the initial tree. Current app icon was added in the redesign. |
| Localized navigation, header and footer branding | implemented | Original wordmark is present, language-specific search/map routes are wired, and the light/dark theme preserves the source image pixels. |
| Search across published content | implemented | Parameterized public-only search includes published articles, history entries and gallery title/credit; runtime data results await a safe database. |
| Village map and verified landmark directory | implemented | Leaflet map marks only the documented settlement center; Gradec appears in a source-backed directory note without a guessed pin. Tile rendering and interactions need a real hydrated browser check. |
| Statistics with date and source | implemented | Census values display with separate years and an official ASK table link; exact table output was not exported in this environment. |
| Existing historical timeline and archive | implemented | Existing timeline includes source citations and oral-history qualification. DB records remain dependent on a configured safe database. |
| Historical photo archive and attribution | implemented | Existing gallery records carry date/credit fields; unknown dates remain unknown. |
| Community stories | implemented | Editorial empty state routes stories through the existing private, moderated contribution form; no published interview corpus exists. |
| Events and event administration | blocked | Public empty state is implemented. No event records, schema, localized event fields or event admin workflow exist. An additive migration and admin workflow are required; neither is applied. |
| Localization parity | verified | New route labels and page copy are present across `sq`, `en`, and `de`; JSON key parity check passes (311 nested keys per locale). |
| SEO, sitemap and canonical URLs | implemented | Existing URLs remain; new public pages are localized and included in canonical/hreflang metadata and sitemap. Search page is `noindex`. |
| Accessibility and responsive checks | implemented | Skip link, larger map controls, Escape focus return, keyboard operation and reduced-motion styles are present. Static desktop/mobile screenshots reviewed; interaction and assistive-technology checks are limited by browser tooling. |
| Final production build and visual review | verified | Final build, lint, type-check, route checks and diff checks pass. No deployment performed. See `TESTING_REPORT.md` for scope and limits. |
