# Vass Gergő — Portfolio Site

Astro 7 static site, vanilla JS, no UI framework. Deploys to GitHub Pages via
`.github/workflows/deploy.yml` on every push to `main`.

```
npm install
npm run dev      # http://localhost:4321 (or next free port)
npm run build    # -> dist/
```

This file is a running log of the non-obvious decisions and gotchas from
building out the site, for whoever (including future-you) touches it next.

## Content model — everything lives in `public/images/series/`

Each subfolder = one series = one homepage card + one dedicated page at
`/series/<slug>/` (and `/hu/series/<slug>/`). No code changes needed to add
a series or a painting — see `public/images/series/README.txt` for the full
authoring guide (filename convention, cover images, `_series.json`,
`_titles.json`, `_materials.json`).

`src/lib/series.js` is the single place that reads that folder structure —
everything else (Gallery, Series, SeriesPage) calls into it rather than
touching the filesystem directly.

## Features, in the order they were built

1. **Series section + dedicated pages** — folder-driven, click-to-zoom via a
   shared `Lightbox` component, metadata (title/technique/size/date) parsed
   from filenames (`title;paint,media;size;date.ext`).
2. **Random "Selected Work"** — picks a fresh random subset of every painting
   across every series *client-side, on every page load* (not just per
   build). See "Script execution order" below — this is why it's fragile.
3. **Scroll animations** — staggered fade-in per grid card (`--reveal-delay`
   CSS var + `IntersectionObserver`), a subtle hero background parallax, and
   the reveal toggles both ways (hides again scrolling back up, replays
   scrolling back down) rather than firing once.
4. **Thumbnails** — `scripts/build-thumbnails.mjs` generates a resized/
   compressed WebP copy of every painting for grid views before each
   dev/build run (`sharp`, gitignored output in
   `public/images/series-thumbs/`). Grids use the thumbnail; the lightbox
   always uses the original file.
5. **Lightbox crop fix** — it used to force every image into a fixed 3:4/16:9
   box via `background-size: cover`, cropping anything that wasn't that
   ratio. Real canvases aren't 3:4, so it's now a real `<img>` with
   `object-fit: contain` — always shows the whole piece, letterboxed if
   needed.
6. **Bilingual EN/HU** — English at `/`, Hungarian at `/hu/`. See below.
7. **Real contact info** — `Contact.astro` had placeholder scaffolding from
   the original template (`hello@vassgergo.com`, `href="#"` for both
   Instagram and Artsy). Now: `hello@gergoarts.net` (matches the real
   domain), real Instagram (`instagram.com/gergo_arts`), Artsy link removed
   entirely since there's no Artsy profile.
8. **Painting title unescaping** — Windows filenames can't contain a literal
   `?` (or `\ / : * " < > |`), so titles that need one use a text stand-in
   like `Ki vagy(kérdőjel)` — `series.js`'s `TITLE_ESCAPES` swaps it back to
   `?` for display. Extend that list if another forbidden character shows
   up in a title.
9. **Mobile nav + smaller mobile grid** — the header (wordmark + 4 nav links
   + language pill) overflowed and wrapped on phone widths once "Series" and
   the language switch were added. Below 700px it's now a hamburger menu
   (`.nav-toggle` in `Header.astro`, toggles `.menu-open` on `.site-header`,
   which also drops `mix-blend-mode` for that state so the dropdown gets a
   real opaque background instead of blending unpredictably against page
   content). Same breakpoint also switches every `.gallery-grid` to 2
   columns, and `Gallery.astro`'s random picker shows 6 pieces instead of 9
   on narrow screens — together these cut "Selected Work"'s scroll height
   by about 75% on phone-sized viewports.
   **Gotcha if you touch `.nav-toggle` again**: `<button>` elements don't
   inherit `color` from ancestors by default (a real CSS quirk, not
   Astro-specific) — the icon needs `color: inherit` explicitly or
   `currentColor` silently resolves to black and the icon becomes invisible
   against the dark header. Lost some time to this exact bug once already.

## Windows/Astro gotchas — read before touching routing

This repo is developed on Windows, and hit two real Astro bugs there that
shaped the architecture:

- **`[slug].astro` dynamic routes silently produce zero pages in
  `astro build`** (confirmed on Astro 7.0.4 *and* 7.1.6 — not a version
  issue). `astro dev` serves them fine; only the static build drops them,
  with no error. Workaround: `scripts/build-series-pages.mjs` generates a
  plain, non-bracketed `.astro` file per series/locale instead
  (`src/pages/series/<slug>.astro`, `src/pages/hu/series/<slug>.astro`).
  Runs automatically via `predev`/`prebuild` in `package.json`. These
  generated files are gitignored — don't hand-edit them, and don't
  "simplify" this back to `[slug].astro` without testing an actual
  `npm run build` on Windows first.
- **`import.meta.url`-relative paths break specifically in the production
  build**, because Astro/Vite bundles the module into `dist/` at a
  different location than the source file, so the resolved path points
  into the bundle output instead of the real project tree. `src/lib/
  series.js` uses `process.cwd()` instead — reliable as long as
  dev/build/the codegen scripts are run from the project root (true for
  `npm run dev`/`npm run build` and for the GitHub Actions deploy, which
  uses `withastro/action@v3` on `ubuntu-latest`).
- **The dev server's static file serving doesn't decode `%3B`/`%2C`
  back to `;`/`,` before matching files on disk.** The filename convention
  (`title;paint,media;size;date.ext`) guarantees both characters appear, so
  fully percent-encoding image URLs 404s every image. `encodePathSegment()`
  in `series.js` encodes everything except `;` and `,` (both are valid
  unescaped in a URL path segment per RFC 3986 anyway).

## Script execution order (fragile — read before editing Gallery.astro or main.js)

`main.js` sets up the lightbox and scroll-reveal by querying the DOM once at
load (`document.addEventListener("click", ...)` is delegated so this one's
actually robust; the `IntersectionObserver` reveal setup is not — it only
observes elements present in the DOM *when it runs*).

`Gallery.astro`'s "Selected Work" grid is populated by a separate `<script>`
that runs client-side and injects new `.artwork` nodes via `innerHTML`. This
only works because Astro renders that script tag *before* `main.js` in
document order, and `type="module"` scripts execute in that order. If you
ever reorder things in `Layout.astro`/`HomePage.astro` such that `main.js`
runs first, the randomly-injected pieces would silently lose their
scroll-reveal (though not their zoom — that part uses event delegation and
doesn't care about timing).

## i18n architecture

- `src/i18n/ui.js` — static site-chrome strings (nav, headings, statement,
  labels) plus `locales`/`defaultLocale`/`localeHome()`/`otherLocale()`
  helpers used everywhere a page needs to link to "the same page in the
  other language."
- Per-series/per-painting content stays in the artist's own files —
  `_series.json` (bilingual title/description), `_titles.json` (English
  painting titles), `_materials.json` (paint/media word translations,
  site-wide). All three gracefully fall back to the original text if a
  translation is missing — nothing is required.
- `src/layouts/HomePage.astro` and `src/layouts/SeriesPage.astro` are the
  only two page *templates*; `src/pages/index.astro` /
  `src/pages/hu/index.astro` and the generated series pages are thin
  wrappers that just pick a `lang`.

**Still needs a native read-through**: the Hungarian hero tagline, artist
statement, and footer line in `src/i18n/ui.js` are a first-pass machine
translation, not the artist's own voice. Flagged with a comment at the top
of that file too.

## Known follow-ups (not blocking, just not done)

- No series has `_titles.json` (English painting titles) or a bilingual
  `_series.json` yet — everything currently falls back to the original
  Hungarian.
- `public/images/portrait.jpg` was never uploaded (About section shows
  nothing there, by design — it fails silently via `onerror`).
- Right-click image protection was discussed but not implemented (weak
  deterrent, decided not worth the UX tradeoff — revisit if it comes up
  again).
- No dedicated `/contact` page — "Contact" is a section on the homepage
  (`#contact`), same as "Work"/"Series"/"Statement". If a standalone page is
  ever wanted instead, it'd follow the same `HomePage`/`SeriesPage` layout
  pattern.
