#!/usr/bin/env node
/**
 * Brings the app's screenshots into the site, in the shape the web wants them.
 *
 * The sources are the promo shots the app repository keeps in `assets/promo/`: each page in several languages
 * and in a light and a dark appearance. This takes the pages the site shows, in Chinese and English and both
 * appearances, and writes each as AVIF and as WebP at three widths, for a `<picture srcset>`. The PNGs
 * themselves are never shipped: the same picture is about a fifth of the weight in AVIF.
 *
 *   node scripts/optimize-images.mjs                      fetch from the release the site offers for download
 *   node scripts/optimize-images.mjs --tag v1.2.1         fetch from another tag
 *   node scripts/optimize-images.mjs --from ../earbuddy   read a checkout on disk instead of the network
 *   node scripts/optimize-images.mjs --force              encode again even where nothing has changed
 *
 * Writes `public/shots/*` and the list of them, `src/data/shots.json`. What has already been done is kept in
 * `.cache/`, which is not committed, so a later run only touches the pictures whose source has changed.
 */

import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import sharp from "sharp";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const OUT = path.join(ROOT, "public", "shots");
const MANIFEST = path.join(ROOT, "src", "data", "shots.json");
const CACHE = path.join(ROOT, ".cache", "shots");
const INDEX = path.join(ROOT, ".cache", "shots.json");
const RAW = "https://raw.githubusercontent.com";

/** The three pages the site shows, as the app repository names their files. */
const PAGES = ["home", "devices", "settings"];
const LANGUAGES = ["zh", "en"];
/** The suffix of each appearance's file: the light one has none. */
const SUFFIX = { light: "", dark: "-dark" };
/** Widths in CSS pixels. The sources are 1300 wide, so no picture is ever upscaled. */
const WIDTHS = [640, 968, 1300];

/**
 * @typedef {{ avif: number, webp: number }} Encoded
 * @typedef {{ width: number, height: number, tint: string, files: Record<string, Encoded> }} Shot
 * @typedef {{ fingerprint: string, shot: Shot }} Done
 * @typedef {{ from?: string, owner: string, repo: string, ref: string }} Origin
 */

const args = process.argv.slice(2);

/** The value of `--name` on the command line: `true` when it stands alone, undefined when it is not there. @param {string} name */
const option = (name) => {
  const at = args.indexOf(`--${name}`);
  return at === -1 ? undefined : args[at + 1]?.startsWith("--") ? true : args[at + 1];
};

/** @param {string} text @param  {...unknown} values */
const log = (text, ...values) => console.log(`[images] ${text}`, ...values);

/**
 * The PNG of one screenshot: from the checkout `--from` names, otherwise from the app repository, and then
 * only the first time, for it is kept in `.cache/` after that.
 *
 * @param {string} name
 * @param {Origin} origin
 */
async function readSource(name, origin) {
  if (origin.from) return readFile(path.join(origin.from, "assets", "promo", name));
  const cached = path.join(CACHE, name);
  try {
    return await readFile(cached);
  } catch {
    // Not fetched yet.
  }
  const url = `${RAW}/${origin.owner}/${origin.repo}/${origin.ref}/assets/promo/${name}`;
  const response = await fetch(url, { signal: AbortSignal.timeout(45_000) });
  if (!response.ok) throw new Error(`${url}: ${response.status} ${response.statusText}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  await mkdir(CACHE, { recursive: true });
  await writeFile(cached, bytes);
  return bytes;
}

async function main() {
  const feed = JSON.parse(await readFile(path.join(ROOT, "src", "data", "releases.json"), "utf8"));
  const from = option("from");
  /** By default the release the download button offers, so the pictures show what a visitor will get. @type {Origin} */
  const origin = {
    from: typeof from === "string" ? from : undefined,
    owner: feed.source.owner,
    repo: feed.source.repo,
    ref: option("tag") ?? feed.latest.tag,
  };
  const force = args.includes("--force");
  await mkdir(OUT, { recursive: true });

  /** @type {Record<string, Done>} */
  let done = {};
  try {
    done = JSON.parse(await readFile(INDEX, "utf8"));
  } catch {
    // The first run.
  }

  /** @type {Record<string, Shot>} */
  const shots = {};

  for (const page of PAGES) {
    for (const language of LANGUAGES) {
      for (const [appearance, suffix] of Object.entries(SUFFIX)) {
        const name = `${page}-${language}${suffix}.png`;
        const id = `${page}-${language}-${appearance}`;
        const png = await readSource(name, origin);
        const fingerprint = createHash("sha1").update(png).digest("hex");

        const kept = done[id];
        if (!force && kept?.fingerprint === fingerprint) {
          shots[id] = kept.shot;
          log(`kept      ${id}`);
          continue;
        }

        const image = sharp(png);
        const { width, height } = await image.metadata();
        const { channels } = await image.stats();
        /** @type {Record<string, Encoded>} */
        const files = {};
        for (const w of WIDTHS) {
          const resized = image.clone().resize({ width: w });
          const avif = await resized.clone().avif({ quality: 55, effort: 5 }).toBuffer();
          const webp = await resized
            .clone()
            .webp({ quality: 80, effort: 5, smartSubsample: true })
            .toBuffer();
          await writeFile(path.join(OUT, `${id}-${w}.avif`), avif);
          await writeFile(path.join(OUT, `${id}-${w}.webp`), webp);
          files[w] = { avif: avif.length, webp: webp.length };
        }

        // The one colour the picture averages, for where it goes until it has arrived.
        const tint = `rgb(${channels
          .slice(0, 3)
          .map((channel) => channel.mean.toFixed(0))
          .join(" ")})`;
        shots[id] = { width: width ?? 1300, height: height ?? 900, tint, files };
        done[id] = { fingerprint, shot: shots[id] };
        log(
          `${origin.from ? "read" : "fetched"}   ${name}, ${Math.round(png.length / 1024)} KB → AVIF at`,
          WIDTHS.map((w) => `${w}: ${Math.round((files[w]?.avif ?? 0) / 1024)} KB`).join(", "),
        );
      }
    }
  }

  const onDisk = Object.values(shots)
    .flatMap((shot) => Object.values(shot.files))
    .reduce((total, { avif, webp }) => total + avif + webp, 0);
  await mkdir(CACHE, { recursive: true });
  await writeFile(INDEX, `${JSON.stringify(done)}\n`);
  await writeFile(
    MANIFEST,
    `${JSON.stringify({ source: `${origin.owner}/${origin.repo}@${origin.ref}`, widths: WIDTHS, shots }, null, 2)}\n`,
  );
  log(
    `${Object.keys(shots).length} pictures, ${(onDisk / 1024 / 1024).toFixed(2)} MB on disk in all. A visitor loads one width, in one format, of each they scroll to.`,
  );
}

main().catch((error) => {
  console.error(`[images] ${error.message}`);
  process.exitCode = 1;
});
