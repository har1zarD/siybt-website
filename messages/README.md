# Messages

This folder contains user-facing translations for the BT Organization website.

- `en.json` - English (default locale, served at `/`).
- `bs.json` - Bosnian (served at `/bs`).
- `tr.json` - Turkish (served at `/tr`).

## Structure

Top-level keys group strings by surface area:

- `meta` - page-wide title and description, used in `generateMetadata`.
- `nav` / `footer` - global chrome.
- `common` - buttons and microcopy reused across pages.
- `countdown` - labels for the countdown grid.
- `hero`, `marquee`, `organisation`, `about`, `stats`, `bento`, `categories`, `venuesSection`, `clubsWall`, `sponsorsSection`, `ctaBlock` - homepage sections.
- `tournament`, `teams`, `schedule`, `venuesPage`, `family`, `sponsors`, `gallery`, `register`, `contact` - per-route pages.
- `languageSwitcher` - accessible label for the EN/BS/TR switcher.

## Conventions

- Keep keys descriptive and stable; never reuse a key for a different string.
- Plain text only - markup belongs in components, not translations.
- Lists are JSON arrays (e.g. `sponsors.channels`, `family.list`).
- Multi-line copy uses `\n` to separate visual lines (e.g. headings).
- All three files must always have an identical key tree. When you add a key to one, add it to the others in the same edit.
