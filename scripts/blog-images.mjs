#!/usr/bin/env node
// Prepares an article's photos for the site.
// Usage: node scripts/blog-images.mjs "<path to EASYAUTO BLOGS>/articles/<id>"
// Writes public/blog/<id>/<name>.webp for every PNG/JPG in the folder, plus
// og.jpg: a 1200 × 630 crop of the cover for link previews (Facebook, LinkedIn,
// iMessage, X), which don't all accept WebP.

import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const dir = process.argv[2];
if (!dir || !fs.existsSync(dir)) {
  console.error('Usage: node scripts/blog-images.mjs "<blogs folder>/articles/<id>"');
  process.exit(2);
}
const id = path.basename(path.resolve(dir));
const out = path.join("public", "blog", id);
fs.mkdirSync(out, { recursive: true });

const photos = fs.readdirSync(dir).filter((f) => /\.(png|jpe?g)$/i.test(f));
if (!photos.some((f) => f.startsWith("cover."))) {
  console.error(`No cover image in ${dir}.`);
  process.exit(1);
}

for (const file of photos) {
  const name = path.parse(file).name;
  const src = path.join(dir, file);
  await sharp(src).resize({ width: 1536, withoutEnlargement: true }).webp({ quality: 80, effort: 6 }).toFile(path.join(out, `${name}.webp`));
  if (name === "cover") {
    await sharp(src).resize(1200, 630, { fit: "cover", position: "centre" }).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(out, "og.jpg"));
  }
}

for (const f of fs.readdirSync(out)) console.log(`${path.join(out, f)}  ${Math.round(fs.statSync(path.join(out, f)).size / 1024)} KB`);
