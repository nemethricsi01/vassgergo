import fs from 'node:fs';
import path from 'node:path';

// public/images/series/, resolved from the project root. Astro's build
// step bundles this module into dist/, which would break an
// import.meta.url-relative path (it'd point into the bundle output
// instead of the source tree) — process.cwd() stays correct because
// dev/build/the codegen script are always run from the project root.
const SERIES_ROOT = path.join(process.cwd(), 'public', 'images', 'series') + path.sep;

const IMAGE_EXT = /\.(jpe?g|png|webp|avif)$/i;

// URL-safe id derived from a folder name, e.g. "Kék ember" -> "kek-ember".
// Folder names can contain spaces/accents (people don't name folders like
// URLs) but routes and hrefs need plain ASCII, so the two are kept separate.
function slugify(name) {
  return name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Only touches hyphens/underscores (for slug-like folder names such as
// "old-masks") and the leading letter. Anything else is left as typed —
// regex word-boundary matching (\b\w) doesn't see accented letters as
// word characters, so it mangles names like "Kék ember".
function titleCase(name) {
  const s = name.replace(/[-_]+/g, ' ').trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// Filenames encode painting info as: title;typeofpaint,typeofmedia;canvassize;date.ext
function parseFilename(filename) {
  const base = filename.replace(IMAGE_EXT, '');
  const [rawTitle, rawTechnique, rawSize, rawDate] = base.split(';').map((s) => s?.trim());
  const [paint, media] = (rawTechnique || '').split(',').map((s) => s?.trim());
  const technique = [paint, media].filter(Boolean).join(' on ');
  return {
    title: rawTitle || base,
    technique,
    size: rawSize || '',
    date: rawDate || '',
  };
}

function readSeriesMeta(dir) {
  const metaPath = `${dir}/_series.json`;
  if (!fs.existsSync(metaPath)) return {};
  try {
    return JSON.parse(fs.readFileSync(metaPath, 'utf-8'));
  } catch {
    return {};
  }
}

// Percent-encode a path segment, but leave ';' and ',' literal. Both are
// valid unescaped in a URL path segment (RFC 3986 sub-delims), and the
// filename convention here (title;paint,media;size;date) guarantees
// they show up — the dev server's static file matching doesn't decode
// %3B/%2C back before looking the file up on disk, so encoding them
// causes a 404 even though the file exists.
function encodePathSegment(segment) {
  return encodeURIComponent(segment).replace(/%3B/g, ';').replace(/%2C/g, ',');
}

// path segments (dir name and file name) are encoded separately since
// either can contain spaces/accents that aren't valid raw in a URL.
function imageUrl(dirName, file) {
  return `/images/series/${encodePathSegment(dirName)}/${encodePathSegment(file)}`;
}

// Grid/thumbnail views don't need the full-resolution original — only the
// lightbox zoom does. thumbUrl() points at a resized/compressed copy that
// scripts/build-thumbnails.mjs generates alongside it (see that file);
// it's a pure string transform here, no file I/O, so this module can stay
// synchronous and safe to call straight from Astro frontmatter.
function thumbUrl(originalUrl) {
  return `${originalUrl.replace('/images/series/', '/images/series-thumbs/')}.webp`;
}

function readSeriesDir(dirName) {
  const dir = `${SERIES_ROOT}${dirName}`;
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) return null;

  const meta = readSeriesMeta(dir);
  const files = fs.readdirSync(dir).filter((f) => IMAGE_EXT.test(f));
  const coverFile = files.find((f) => /^cover\./i.test(f));
  const paintingFiles = files.filter((f) => f !== coverFile);

  const images = paintingFiles
    .map((file) => {
      const src = imageUrl(dirName, file);
      return {
        file,
        src,
        thumbSrc: thumbUrl(src),
        ...parseFilename(file),
      };
    })
    .sort((a, b) => {
      const da = parseInt(a.date, 10);
      const db = parseInt(b.date, 10);
      const va = Number.isNaN(da) ? Infinity : da;
      const vb = Number.isNaN(db) ? Infinity : db;
      if (va !== vb) return va - vb;
      return a.title.localeCompare(b.title);
    });

  const cover = coverFile
    ? { src: imageUrl(dirName, coverFile), thumbSrc: thumbUrl(imageUrl(dirName, coverFile)) }
    : images[0] || null;

  return {
    slug: slugify(dirName),
    dirName,
    title: meta.title || titleCase(dirName),
    description: meta.description || '',
    images,
    cover,
  };
}

export function getAllSeries() {
  if (!fs.existsSync(SERIES_ROOT)) return [];
  return fs
    .readdirSync(SERIES_ROOT, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort()
    .map((dirName) => readSeriesDir(dirName))
    .filter(Boolean);
}

// Flat pool of every painting across every series, for features like the
// homepage's randomly-picked "Selected Work" section.
export function getAllSeriesImages() {
  return getAllSeries().flatMap((s) =>
    s.images.map((img) => ({
      title: img.title,
      meta: [img.technique, img.date].filter(Boolean).join(', '),
      src: img.src,
      thumbSrc: img.thumbSrc,
    }))
  );
}

export function getSeries(slug) {
  if (!fs.existsSync(SERIES_ROOT)) return null;
  const dirName = fs
    .readdirSync(SERIES_ROOT, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .find((name) => slugify(name) === slug);
  return dirName ? readSeriesDir(dirName) : null;
}
