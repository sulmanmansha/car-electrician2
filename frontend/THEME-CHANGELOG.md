# VoltEdge Auto — Premium Automotive Theme

The site now uses a dark, high-contrast automotive identity consistently across
all public pages and the admin area.

## Palette

- Background: `#151515`
- Deep background: `#101010`
- Accent orange: `#E86B25` (hover `#F47C35`)
- Primary text: `#F5F5F5`
- Secondary text: `#A5A5A5`
- Borders: `#252525`

## Typography & components

- Rajdhani (400 / 500 / 600 / 700) is the primary font for all text.
- Uppercase headings, navigation and controls with strong hierarchy.
- Angular (`clip-path`) primary/ghost buttons instead of rounded pills.
- Split hero with large automotive image and low-opacity watermark type.
- Four-column statistics grid (two columns on small screens).
- Orange active-nav underline and small orange dropdown indicator.

## Styling architecture

- Global tokens and reusable classes live in `src/index.css`.
- Page/component markup uses those classes; legacy utility colours are
  remapped globally so no page falls back to the old light theme.
- Temporary stock photography lives in `public/images` and is referenced only
  through `siteImages` in `src/data/content.js` for easy replacement.

## Preserved behaviour

- Routes, forms, API calls, admin login/dashboard and the layout-density
  toggle all continue to work exactly as before.
- The navbar theme button switches between the original dark VoltEdge design
  and a navy-and-yellow design; the selection is saved in browser storage and
  applies to the admin screens as well. The original theme remains the default.

## Run

`npm install` then `npm run dev`. Production build: `npm run build`.
