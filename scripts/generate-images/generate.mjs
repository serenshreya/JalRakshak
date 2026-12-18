import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, 'assets-src', 'images');
const OUT_DIR = path.join(ROOT, 'public', 'images');
const MANIFEST_PATH = path.join(ROOT, 'src', 'data', 'image_credits.json');

const items = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf-8'));
fs.mkdirSync(OUT_DIR, { recursive: true });

for (const item of items) {
  const inputPath = path.join(SRC_DIR, item.sourceFile);
  if (!fs.existsSync(inputPath)) {
    throw new Error(`Missing original image in /assets-src/images: ${item.sourceFile}`);
  }

  for (const w of item.widths) {
    const pipeline = sharp(inputPath).rotate().resize({ width: w, withoutEnlargement: true });

    await pipeline
      .clone()
      .avif({ quality: 58, effort: 4 })
      .toFile(path.join(OUT_DIR, `${item.id}-${w}w.avif`));

    await pipeline
      .clone()
      .webp({ quality: 80 })
      .toFile(path.join(OUT_DIR, `${item.id}-${w}w.webp`));
  }

  const fallbackWidth = item.widths.includes(800) ? 800 : item.widths[item.widths.length - 1];
  await sharp(inputPath)
    .rotate()
    .resize({ width: fallbackWidth, withoutEnlargement: true })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(path.join(OUT_DIR, `${item.id}-${fallbackWidth}w.jpg`));
}

console.log(
  `Generated AVIF/WebP/JPEG responsive derivatives for ${items.length} images in /public/images.`,
);
