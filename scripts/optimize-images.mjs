#!/usr/bin/env node
/**
 * Brings the app's screenshots into the site, in the shape the web wants them.
 *
 * The sources are the promo shots the app repository keeps in `assets/promo/`: each page in several languages
 * and in a light and a dark appearance, put there again by the app's own work whenever the app changes. This
 * takes the pages the site shows — home, devices and settings, in Chinese and English, in both appearances — and
 * writes each as AVIF and as WebP at three widths, for a `<picture srcset>`. The PNGs themselves are never
 * shipped: the same picture is about a fifth of the weight in AVIF.
 *
 * They are read where the app has released them, never from its development branch (see below, where `ref` is).
 *
 *   node scripts/optimize-images.mjs                      bring over the shots whose source has changed
 *   node scripts/optimize-images.mjs --check              exit 1 if any source has changed; write nothing
 *   node scripts/optimize-images.mjs --tag v1.2.1         read from another release, by its tag
 *   node scripts/optimize-images.mjs --branch main        read from the branch as it stands
 *   node scripts/optimize-images.mjs --from ../earbuddy   read a checkout on disk instead of the network
 *   node scripts/optimize-images.mjs --force              encode again even where nothing has changed
 *
 * A shot is known to have changed by its source's digest, the way git keeps it (which is also how GitHub lists
 * it), which `src/data/shots.json` remembers. `--check` asks GitHub for those digests and nothing more, so it
 * needs no package installed; a run by hand or by the schedule uses it to keep away from work there is none of.
 *
 * Writes `public/shots/*` and the list of them, `src/data/shots.json`, and only once every picture has been
 * made. GITHUB_TOKEN or GH_TOKEN, when set, raises the API rate limit.
 */

import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const OUT = path.join(ROOT, "public", "shots");
const MANIFEST = path.join(ROOT, "src", "data", "shots.json");
const RAW = "https://raw.githubusercontent.com";
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;

/** The three pages the site shows, as the app repository names their files. */
const PAGES = ["home", "devices", "settings"];
const LANGUAGES = ["zh", "en"];
/** The suffix of each appearance's file: the light one has none. */
const SUFFIX = { light: "", dark: "-dark" };
/** Widths in CSS pixels. The sources are 1300 wide, so no picture is ever upscaled. */
const WIDTHS = [480, 640, 968, 1300];
/** Tiny inline preview width: ~260 bytes of crisp WebP as a data URI, painted at byte 0 so no gray box ever flashes. */
const LQIP_WIDTH = 48;

/** Every shot the site shows: `home-zh.png`, which it shows as `home-zh-light`, and so on. */
const SHOTS = PAGES.flatMap((page) =>
  LANGUAGES.flatMap((language) =>
    Object.entries(SUFFIX).map(([appearance, suffix]) => ({
      name: `${page}-${language}${suffix}.png`,
      id: `${page}-${language}-${appearance}`,
    })),
  ),
);

/**
 * @typedef {{ avif: number, webp: number }} Encoded
 * @typedef {{ width: number, height: number, tint: string, lqip: string, hash: string, files: Record<string, Encoded> }} Shot
 * @typedef {{ source?: string, widths?: number[], sources?: Record<string, string>, shots?: Record<string, Shot> }} Kept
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

/** What an exception says, where it is not known to be an error. @param {unknown} error */
const said = (error) => (error instanceof Error ? error.message : String(error));

/** Git's digest of a file's bytes: what GitHub lists a file by. @param {Buffer} bytes */
const digestOf = (bytes) =>
  createHash("sha1").update(`blob ${bytes.length}\0`).update(bytes).digest("hex");

/** What is written now: the file's content, or what it already says. @type {Map<string, Buffer>} */
const written = new Map();

/**
 * Builds a ~150-byte WebP data URI for instant byte-0 painting before the full image decodes.
 * @param {import("sharp").Sharp} image
 */
async function makeLqip(image) {
  const buf = await image
    .clone()
    .resize({ width: LQIP_WIDTH })
    .webp({ quality: 32, effort: 6 })
    .toBuffer();
  return `data:image/webp;base64,${buf.toString("base64")}`;
}

/**
 * Encodes a single width to both AVIF and WebP.
 * @param {import("sharp").Sharp} image
 * @param {string} id
 * @param {number} width
 * @returns {Promise<[number, Encoded]>}
 */
async function encodeWidth(image, id, width) {
  const resized = image.clone().resize({ width });
  const [avif, webp] = await Promise.all([
    resized.clone().avif({ quality: 52, effort: 7, chromaSubsampling: "4:2:0" }).toBuffer(),
    resized.clone().webp({ quality: 78, effort: 6, smartSubsample: true }).toBuffer(),
  ]);
  written.set(path.join(OUT, `${id}-${width}.avif`), avif);
  written.set(path.join(OUT, `${id}-${width}.webp`), webp);
  return [width, { avif: avif.length, webp: webp.length }];
}

/** The PNG of one screenshot: from the checkout `--from` names, otherwise from the app repository. @param {string} name @param {Origin} origin */
async function readSource(name, origin) {
  if (origin.from) return readFile(path.join(origin.from, "assets", "promo", name));
  const url = `${RAW}/${origin.owner}/${origin.repo}/${origin.ref}/assets/promo/${name}`;
  // The connection now and then drops; it is asked again, a little later, before it counts as missing.
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(45_000) });
      if (response.status === 404) throw new Error(`${url}: not there`);
      if (!response.ok) throw new Error(`${url}: ${response.status} ${response.statusText}`);
      return Buffer.from(await response.arrayBuffer());
    } catch (error) {
      if (attempt >= 4 || said(error).includes(": not there")) throw error;
      log(`${name}: ${said(error)}; asking again.`);
      await new Promise((resolve) => setTimeout(resolve, attempt * 1500));
    }
  }
}

/**
 * The digests of the shots as they stand on the app's repository, by file name; null when they cannot be told.
 *
 * @param {Origin} origin
 * @returns {Promise<Record<string, string> | null>}
 */
async function digestsOnApp(origin) {
  if (origin.from) {
    /** @type {Record<string, string>} */
    const digests = {};
    for (const { name } of SHOTS) digests[name] = digestOf(await readSource(name, origin));
    return digests;
  }
  const url = `https://api.github.com/repos/${origin.owner}/${origin.repo}/contents/assets/promo?ref=${origin.ref}`;
  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "earbuddy-web images",
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
      },
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) {
      log(`GitHub answered ${response.status} for the list of shots.`);
      return null;
    }
    const list = await response.json();
    /** @type {Record<string, string>} */
    const digests = {};
    for (const file of Array.isArray(list) ? list : []) digests[file.name] = file.sha;
    return SHOTS.every(({ name }) => digests[name]) ? digests : null;
  } catch (error) {
    log(`the list of shots could not be read (${said(error)}).`);
    return null;
  }
}

async function main() {
  const feed = JSON.parse(await readFile(path.join(ROOT, "src", "data", "releases.json"), "utf8"));
  const from = option("from");
  /**
   * Where the shots come from: the release the download button offers, read at its tag. The app's releases are
   * made from `main`, which changes only as a release does, so the tag is `main` as it stood at the release:
   * what was released, and nothing that was not. (Read from the branch itself, the shots would be the next
   * version's for the few minutes between its landing on `main` and its Release publishing the download.)
   * `--tag` names another release, `--branch` the branch as it stands.
   * @type {Origin}
   */
  const origin = {
    from: typeof from === "string" ? from : undefined,
    owner: feed.source.owner,
    repo: feed.source.repo,
    ref: option("tag") ?? option("branch") ?? feed.latest.tag,
  };
  const force = args.includes("--force");
  const check = args.includes("--check");
  const backfill = args.includes("--backfill");

  /** @type {Kept} */
  let kept = {};
  try {
    kept = JSON.parse(await readFile(MANIFEST, "utf8"));
  } catch {
    // The first run.
  }

  if (check) {
    const digests = await digestsOnApp(origin);
    if (!digests) {
      log("could not tell whether the shots have changed, so they are taken to have.");
      process.exitCode = 1;
      return;
    }
    const changed = SHOTS.filter(({ name }) => digests[name] !== kept.sources?.[name]);
    if (changed.length === 0) {
      log(`up to date: ${SHOTS.length} shots, as on ${origin.owner}/${origin.repo}@${origin.ref}.`);
      return;
    }
    log(
      `${changed.length} of ${SHOTS.length} differ: ${changed.map(({ name }) => name).join(", ")}.`,
    );
    process.exitCode = 1;
    return;
  }

  const sharp = (await import("sharp")).default;

  /** @type {Record<string, Shot>} */
  const shots = {};
  /** @type {Record<string, string>} */
  const sources = {};

  for (const { name, id } of SHOTS) {
    if (backfill) {
      const existing = kept.shots?.[id];
      const digest = kept.sources?.[name];
      if (!existing || !digest) {
        throw new Error(`--backfill requires existing manifest entry for ${id}`);
      }
      sources[name] = digest;
      const base = await readFile(path.join(OUT, `${id}-1300.webp`));
      const image = sharp(base);
      const lqip = force || !existing.lqip ? await makeLqip(image) : existing.lqip;
      const hash = digest.slice(0, 8);
      /** @type {Record<string, Encoded>} */
      const files = { ...existing.files };
      const missingWidths = WIDTHS.filter((width) => !files[width]);
      for (const [width, encoded] of await Promise.all(
        missingWidths.map((target) => encodeWidth(image, id, target)),
      )) {
        files[width] = encoded;
      }
      shots[id] = {
        width: existing.width,
        height: existing.height,
        tint: existing.tint,
        lqip,
        hash,
        files,
      };
      log(
        `backfill  ${id}: lqip ${lqip.length} chars${missingWidths.length ? `, added ${missingWidths.join(", ")}w` : ""}`,
      );
      continue;
    }

    const png = await readSource(name, origin);
    const digest = digestOf(png);
    sources[name] = digest;
    const prev = kept.shots?.[id];
    const complete =
      prev &&
      Boolean(prev.lqip) &&
      Boolean(prev.hash) &&
      WIDTHS.every((each) => Boolean(prev.files?.[each]));
    if (!force && kept.sources?.[name] === digest && complete) {
      shots[id] = prev;
      log(`same      ${name}`);
      continue;
    }

    const image = sharp(png);
    const [{ width, height }, { channels }, lqip, encodedWidths] = await Promise.all([
      image.metadata(),
      image.stats(),
      makeLqip(image),
      Promise.all(WIDTHS.map((each) => encodeWidth(image, id, each))),
    ]);
    /** @type {Record<string, Encoded>} */
    const files = Object.fromEntries(encodedWidths);

    // The one colour the picture averages, for where it goes until it has arrived.
    const tint = `rgb(${channels
      .slice(0, 3)
      .map((channel) => channel.mean.toFixed(0))
      .join(" ")})`;
    shots[id] = {
      width: width ?? 1300,
      height: height ?? 900,
      tint,
      lqip,
      hash: digest.slice(0, 8),
      files,
    };
    log(
      `${origin.from ? "read" : "fetched"}   ${name}, ${Math.round(png.length / 1024)} KB → AVIF at`,
      WIDTHS.map((each) => `${each}: ${Math.round((files[each]?.avif ?? 0) / 1024)} KB`).join(", "),
    );
  }

  // Everything is made by now: nothing of the last picture set is touched until all of the next one is.
  if (written.size > 0) await mkdir(OUT, { recursive: true });
  for (const [file, bytes] of written) await writeFile(file, bytes);
  await writeFile(
    MANIFEST,
    `${JSON.stringify(
      { source: `${origin.owner}/${origin.repo}@${origin.ref}`, widths: WIDTHS, sources, shots },
      null,
      2,
    )}\n`,
  );
  const changed = [...written.keys()].filter((file) => file.endsWith(".avif")).length;
  log(
    `${changed ? `${changed} brought over,` : "everything the same,"} ${SHOTS.length} pictures in all. A visitor loads one width, in one format, of each they scroll to.`,
  );
}

main().catch((error) => {
  console.error(`[images] ${error.message}`);
  process.exitCode = 1;
});
