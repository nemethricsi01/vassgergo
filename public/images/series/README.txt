SERIES FOLDERS
===============
Each subfolder in here becomes one "series" on the site automatically:
it gets a card in the Series section on the homepage and its own page
at /series/<folder-name>/ (and /hu/series/<folder-name>/ for the
Hungarian version of the site). No code changes needed.

TO ADD A NEW SERIES
=====================
1. Create a folder here, e.g. public/images/series/masks/
   The folder name becomes the URL and, by default, the title too —
   "old-masks" is shown as "Old Masks". Use dashes or underscores for spaces.
2. Drop the painting photos for that series into the folder.
That's it — the series shows up next time the site builds (or refresh
the page if the dev server is running).

IMAGE FILENAMES
================
Name each painting file like this (.jpg, .jpeg, .png, .webp and .avif all work):

  Title;paint type,media;canvas size;date.jpg

Example:
  Fracture;oil,canvas;100x80cm;2024.jpg

becomes, on the site:
  Title:     Fracture
  Technique: Oil on canvas
  Size:      100x80cm
  Date:      2024

Any part can be left blank (e.g. "Fracture;;;2024.jpg") and it's simply
skipped when shown. Pieces are sorted by date automatically.

COVER IMAGE
============
By default, the homepage thumbnail for a series is its earliest piece.
To use a different image instead, add a file literally named "cover.jpg"
(or .png / .webp / etc). It's used only as the thumbnail and won't show
up in the series' own painting grid.

CUSTOM TITLE / DESCRIPTION
============================
To override the auto-generated title, or add a short statement shown at
the top of the series page, add a file named _series.json in the folder:

  {
    "title": "Old Masks",
    "description": "A short statement about this body of work."
  }

The site is bilingual (English + Hungarian). The above shows the same
text in both languages. To give each language its own version instead,
use an object for title/description:

  {
    "title": { "hu": "Régi maszkok", "en": "Old Masks" },
    "description": { "hu": "...", "en": "..." }
  }

ENGLISH PAINTING TITLES
==========================
Painting titles come from the filename (see IMAGE FILENAMES above),
in whichever language you typed them — normally Hungarian. To give a
piece an English title too, add a file named _titles.json in the same
series folder, mapping the exact filename title to its English version:

  {
    "Esti rutin": "Evening Routine",
    "A kényszer rítusai": "Rituals of Compulsion"
  }

Any title not listed here just shows the original in both languages —
nothing breaks if this file doesn't exist or is incomplete.

MATERIAL WORDS (for the English "technique" line)
====================================================
The paint type / media words in a filename (e.g. "akril,vászon") show
up as-is in Hungarian. For English, they're looked up in
public/images/series/_materials.json (one shared file for the whole
site, not per-series) and joined as "Acrylic on canvas". Add any word
you use that isn't already listed:

  { "akril": "acrylic", "vászon": "canvas", "olaj": "oil", ... }

A word missing from this file just shows up untranslated in English too.

THUMBNAILS
===========
Every grid view (Selected Work, series cards, a series' own page) shows
a resized/compressed copy of each photo instead of the full original —
the original only loads when a piece is clicked and zoomed. These
copies are generated automatically into public/images/series-thumbs/
before each dev/build run; that folder is disposable and gitignored,
nothing to manage there yourself.
