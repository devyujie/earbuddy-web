#!/usr/bin/env node
/**
 * Makes the site's bitmaps from the app's own mark.
 *
 * The mark itself, public/mark.svg (the app's `assets/mark.svg`), is the logo in the bar and the favicon in
 * browsers that draw SVG. The files made here are for everything that wants a bitmap: the tab in older
 * browsers, the icon on a phone's home screen, and the picture shown with a link to the site.
 *
 *   node scripts/make-icons.mjs
 *
 * Writes favicon.ico, icon-*.png, apple-touch-icon.png and og.png into public/, and nothing elsewhere. The
 * results are committed rather than made in CI: the words on og.png are set in the machine's own fonts.
 */

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import sharp from "sharp";

const PUBLIC = fileURLToPath(new URL("../public/", import.meta.url));
const MARK = path.join(PUBLIC, "mark.svg");
/** The colour of the icon's tile, for the places that have no transparency. */
const TILE = "#629cff";
const NAVY = "#0f1b34";

/** The mark at a given width in pixels, as a PNG. @param {number} size */
const raster = async (size) => sharp(MARK).resize(size, size).png().toBuffer();

/** The mark at `size` points wide, written as one of the site's icons. @param {number} size */
const icon = async (size) => {
  const png = await raster(size);
  await writeFile(path.join(PUBLIC, `icon-${size}.png`), png);
  return png;
};
await Promise.all([192, 512].map(icon));

// Apple's home-screen icon is 180 points, and needs no transparency: iOS puts black behind one.
await raster(180)
  .then((png) => sharp(png).flatten({ background: TILE }).png().toBuffer())
  .then((png) => writeFile(path.join(PUBLIC, "apple-touch-icon.png"), png));

/** A .ico: a 6-byte header, a 16-byte entry per picture, then the pictures as PNG, oldest browsers included. */
async function favicon() {
  const pictures = await Promise.all([16, 32, 48].map(raster));
  const header = Buffer.alloc(6 + 16 * pictures.length);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pictures.length, 4);
  let at = header.length;
  for (const [index, png] of pictures.entries()) {
    const entry = 6 + index * 16;
    const { width = 0, height = 0 } = await sharp(png).metadata();
    header.writeUInt8(width, entry);
    header.writeUInt8(height, entry + 1);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(png.length, entry + 8);
    header.writeUInt32LE(at, entry + 12);
    at += png.length;
  }
  await writeFile(path.join(PUBLIC, "favicon.ico"), Buffer.concat([header, ...pictures]));
}
await favicon();

// The picture shown with a link: 1200 by 630, the mark and the name on the tile's own blue.
const mark = (await readFile(path.join(PUBLIC, "icon-512.png"))).toString("base64");
const FONT =
  "-apple-system, 'Segoe UI Variable Display', 'Segoe UI', 'Helvetica Neue', Arial, sans-serif";
const picture = await sharp(
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <defs><linearGradient id="tile" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#93c0ff"/><stop offset="1" stop-color="#4f8cf5"/>
    </linearGradient></defs>
    <rect width="1200" height="630" fill="url(#tile)"/>
    <image href="data:image/png;base64,${mark}" x="96" y="111" width="408" height="408"/>
    <text x="560" y="318" font-family="${FONT}" font-size="112" font-weight="600" letter-spacing="-3.4" fill="${NAVY}">EarBuddy</text>
    <text x="564" y="404" font-family="${FONT}" font-size="38" letter-spacing="-0.4" fill="${NAVY}" fill-opacity="0.8">Your earbuds' battery, at a glance.</text>
  </svg>`),
)
  .png({ compressionLevel: 9, palette: true, quality: 90 })
  .toBuffer();
await writeFile(path.join(PUBLIC, "og.png"), picture);

for (const name of [
  "favicon.ico",
  "icon-192.png",
  "icon-512.png",
  "apple-touch-icon.png",
  "og.png",
]) {
  const { length } = await readFile(path.join(PUBLIC, name));
  console.log(
    `[icons] public/${name.padEnd(22)} ${String(Math.round(length / 1024)).padStart(4)} KB`,
  );
}
