// Generates a resized/compressed WebP copy of every series painting for
// grid/thumbnail display (Selected Work, series cards, series detail
// grids) — those views only ever show a small cropped tile, so there's no
// reason to ship the full-resolution original there. The lightbox zoom
// still uses the original file untouched. Runs automatically before
// `npm run dev` and `npm run build` (see package.json); skips files whose
// thumbnail is already newer than the source, so repeat runs are fast.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { getAllSeries } from '../src/lib/series.js';

const SERIES_ROOT = path.join(process.cwd(), 'public', 'images', 'series');
const THUMBS_ROOT = path.join(process.cwd(), 'public', 'images', 'series-thumbs');
const THUMB_WIDTH = 1000;
const THUMB_QUALITY = 78;

async function ensureThumbnail(dirName, file) {
  const srcPath = path.join(SERIES_ROOT, dirName, file);
  const outDir = path.join(THUMBS_ROOT, dirName);
  const outPath = path.join(outDir, `${file}.webp`);

  const srcStat = fs.statSync(srcPath);
  if (fs.existsSync(outPath) && fs.statSync(outPath).mtimeMs >= srcStat.mtimeMs) {
    return 'skipped';
  }

  fs.mkdirSync(outDir, { recursive: true });
  try {
    await sharp(srcPath)
      .rotate() // bake in EXIF orientation instead of losing/duplicating it
      .resize({ width: THUMB_WIDTH, withoutEnlargement: true })
      .webp({ quality: THUMB_QUALITY })
      .toFile(outPath);
    return 'generated';
  } catch (err) {
    console.error(`[thumbnails] failed on ${dirName}/${file}:`, err.message);
    return 'failed';
  }
}

const series = getAllSeries();
const jobs = [];
for (const s of series) {
  const files = new Set(s.images.map((img) => img.file));
  if (s.cover?.src) {
    // cover can be a dedicated cover.* file not in s.images — recover its
    // filename from the URL so it gets a thumbnail too.
    const coverFile = decodeURIComponent(s.cover.src.split('/').pop());
    files.add(coverFile);
  }
  for (const file of files) jobs.push(ensureThumbnail(s.dirName, file));
}

const results = await Promise.all(jobs);
const counts = results.reduce((acc, r) => ({ ...acc, [r]: (acc[r] || 0) + 1 }), {});
console.log(
  `[thumbnails] ${counts.generated || 0} generated, ${counts.skipped || 0} up to date${counts.failed ? `, ${counts.failed} failed` : ''}.`
);
