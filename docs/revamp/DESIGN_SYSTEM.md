# Topanica 2.0 design system

## Direction

An editorial cultural archive shaped by Swiss restraint and photographic storytelling. The village is the subject; the interface should recede. Use wide margins, strong type hierarchy, thin rules, precise metadata, and large authentic photographs. Use composition rather than cards to organize content.

## Color

| Token | Value | Use |
| --- | --- | --- |
| Paper | `#F5F3EE` | Main canvas |
| Charcoal | `#171717` | Primary text and dark surfaces |
| Forest | `#34483B` | Links, navigation state, primary actions |
| Heritage red | `#8C3030` | Rare archival emphasis, source/edition details |
| Paper deep | `#EAE7DF` | Alternate sections and controls |
| Muted ink | `#58554E` | Secondary text with readable contrast |

The dark theme uses a lighter secondary text ramp and a lifted heritage red for contrast. Large dark surfaces use forest green in light mode and near-black forest in dark mode.

## Typography

- Display/editorial: Instrument Serif, bundled locally, with Newsreader Variable as a fallback.
- Interface/body: Manrope Variable, bundled locally, with Inter Variable as a fallback.
- Monospaced metadata: JetBrains Mono Variable, already bundled.
- Headlines use tight leading and measured line lengths; body copy is generally 16–19px with a comfortable reading measure, while metadata remains compact but legible.

## Layout and spacing

- Main content max width: 1440px with fluid gutters.
- Spacing follows a 4px base, with 24/40/64/96px section rhythm.
- Editorial grids are asymmetric on desktop and collapse to a single reading order on mobile.
- Avoid excessive rounded surfaces. Photo frames use square corners or a subtle 2px radius; buttons retain clear, generous hit areas.
- Article archives use a featured lead followed by ruled rows. History uses a date-led timeline. Gallery uses varied image proportions in a composed grid.

## Components and states

- Navigation: 15px desktop links with 44px targets, a fine active rule, and a 44px mobile disclosure control exposing the same routes and a contribution link.
- Links: underline or bottom rule on text links; arrow glyphs are decorative only when nearby text already names the action.
- Buttons: forest fill for the main action, outlined paper surface for secondary action; minimum 44px height.
- Forms: visible labels, native controls, inline status and validation feedback, no placeholder-only labels.
- Images: `next/image`, explicit dimensions/aspect ratios, high priority only for the hero/lead, lazy loading below the fold. Captions/alt text use available source metadata.
- Dialogs: Escape, arrows where relevant, focus containment, focus return, scroll lock, and visible close control.
- Empty/error/loading states use localized, plain language and preserve the existing no-content behavior.

## Motion and accessibility

- Motion stays short and secondary: image opacity and small vertical reveals only.
- Respect `prefers-reduced-motion`; no scroll locking/parallax choreography.
- Keyboard focus remains visible. Mobile menu uses `aria-expanded` and a labelled navigation region.
- Text contrast target is at least 4.5:1 for normal text. State is not conveyed by color alone.
- All three locales share the same structure; long German text must wrap without overflow.
