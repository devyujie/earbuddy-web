#!/usr/bin/env node
/**
 * Refreshes src/data/releases.json from the EarBuddy app repository.
 *
 * It reads the app's CHANGELOG.md (the notes, in Chinese and English) from `main`, and its GitHub Releases
 * (tags, dates, download assets), then merges the two by version. `main`, and not the default branch: the app
 * is developed on `dev`, and what has not been released is not for the site. The site imports the JSON at build
 * time, so visitors never wait on GitHub. Run it by hand, on a schedule (.github/workflows/sync-releases.yml),
 * or while building.
 *
 *   node scripts/sync-releases.mjs             write the file if anything changed
 *   node scripts/sync-releases.mjs --check     exit 1 if the file is out of date, write nothing
 *   node scripts/sync-releases.mjs --soft      a network failure is a warning, not an error
 *
 * Uses Node's built-ins only, so a workflow needs no `npm install`. GITHUB_TOKEN or GH_TOKEN, when set,
 * raises the API rate limit.
 */

import { readFile, writeFile } from "node:fs/promises";

import { parseChangelog } from "./lib/parse-changelog.mjs";
import { undrawn } from "./lib/undrawn.mjs";

const SOURCE = {
  owner: "devyujie",
  repo: "earbuddy",
  /**
   * The branch the site reads: `main`, by name and not by whichever branch the repository calls its default.
   * The app is developed on `dev`, and reaches `main` only as a release does, so `main` holds what was
   * released and nothing that was not — which is all the site is to show.
   */
  branch: "main",
  file: "CHANGELOG.md",
};
/** Hot-update packages are published as their own releases; the site offers the installers only. */
const INSTALLER = /^EarBuddy-Setup-[\w.+-]+\.exe$/i;
const PORTABLE = /^EarBuddy-[\w.+-]+-win-portable\.zip$/i;
/** Releases made before the portable package was named this way shipped the same archive as "-windows-x86_64". */
const ARCHIVE = /^EarBuddy-[\w.+-]+-windows-x86_64\.zip$/i;

const args = new Set(process.argv.slice(2));
const CHECK = args.has("--check");
const SOFT = args.has("--soft");
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
const OUT_FILE = new URL("../src/data/releases.json", import.meta.url);
const SUMMARY_FILE = new URL("../src/data/latest.json", import.meta.url);
const PAGE = `https://github.com/${SOURCE.owner}/${SOURCE.repo}`;

/** @param {string} text @param  {...unknown} values */
const log = (text, ...values) => console.log(`[sync-releases] ${text}`, ...values);

/**
 * @param {string} url
 * @param {{ headers?: Record<string, string>, raw?: boolean }} [options]
 */
async function fetchWithRetry(url, options = {}) {
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(url, {
        headers: {
          "User-Agent": "earbuddy-web sync-releases",
          Accept: options.raw ? "application/vnd.github.raw+json" : "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
          ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
          ...options.headers,
        },
        signal: AbortSignal.timeout(20_000),
      });
      if (response.status === 404) return options.raw ? "" : null;
      if (!response.ok) throw new Error(`${response.status} ${response.statusText} for ${url}`);
      return options.raw ? await response.text() : await response.json();
    } catch (error) {
      lastError = error;
      if (attempt < 3) await new Promise((resolve) => setTimeout(resolve, attempt * 1500));
    }
  }
  throw lastError;
}

/**
 * @typedef {{ tag_name: string, name: string | null, draft: boolean, prerelease: boolean, published_at: string | null,
 *             html_url: string, assets: { name: string, size: number, browser_download_url: string }[] }} GitHubRelease
 * @typedef {{ version: string, date: string | null, notes: Record<string, { intro: string | null, groups: { kind: string, title: string | null, items: string[] }[] }> }} ParsedRelease
 * @typedef {{ name: string, url: string, size: number }} Asset
 */

/**
 * Joins the releases GitHub lists with the notes the changelog keeps for each version.
 *
 * @param {GitHubRelease[]} github
 * @param {ParsedRelease[]} parsed
 */
function merge(github, parsed) {
  const notesByVersion = new Map(parsed.map((release) => [release.version, release]));
  const published = github.filter((release) => !release.draft && !/^ota-/i.test(release.tag_name));

  // GitHub lists the newest release first, so the entries after one are the ones it was built on.
  return published.map((release, index) => {
    const version = release.tag_name.replace(/^[vV]/, "");
    const notes = notesByVersion.get(version) ?? notesByVersion.get(release.tag_name);

    /** @type {Asset | null} */
    let installer = null;
    /** @type {Asset | null} */
    let portable = null;
    for (const asset of release.assets) {
      const picked = { name: asset.name, url: asset.browser_download_url, size: asset.size };
      if (INSTALLER.test(asset.name)) installer ??= picked;
      else if (PORTABLE.test(asset.name)) portable ??= picked;
      else if (ARCHIVE.test(asset.name) && !portable) portable = picked;
    }

    const previous = published.slice(index + 1).find((entry) => !entry.prerelease);
    return {
      version,
      tag: release.tag_name,
      title: release.name || release.tag_name,
      date: notes?.date ?? release.published_at?.slice(0, 10) ?? null,
      publishedAt: release.published_at,
      prerelease: release.prerelease,
      url: release.html_url,
      notesUrl: `${PAGE}/blob/${release.tag_name}/${SOURCE.file}`,
      compare: previous ? `${PAGE}/compare/${previous.tag_name}...${release.tag_name}` : null,
      installer,
      portable,
      notes: notes ? notes.notes : null,
    };
  });
}

async function main() {
  /** @type {any} */
  let existing = null;
  try {
    existing = JSON.parse(await readFile(OUT_FILE, "utf8"));
  } catch {
    existing = null;
  }

  const [changelogText, releaseList] = await Promise.all([
    fetchWithRetry(
      `https://raw.githubusercontent.com/${SOURCE.owner}/${SOURCE.repo}/${SOURCE.branch}/${SOURCE.file}`,
      { raw: true },
    ),
    fetchWithRetry(
      `https://api.github.com/repos/${SOURCE.owner}/${SOURCE.repo}/releases?per_page=100`,
    ),
  ]);
  const changelog = /** @type {string} */ (changelogText);
  const githubReleases = /** @type {GitHubRelease[] | null} */ (releaseList);

  if (!changelog)
    throw new Error(`${SOURCE.file} is missing on ${SOURCE.owner}/${SOURCE.repo}@${SOURCE.branch}`);
  if (!Array.isArray(githubReleases)) throw new Error("GitHub returned no releases");

  // Only what has a Release shows: a version whose notes are on `main` already, a few minutes before its
  // Release is published, is not on the page until the Release is.
  const parsed = parseChangelog(changelog).filter(
    (release) => release.version.toLowerCase() !== "unreleased",
  );
  const releases = merge(githubReleases, parsed);
  // The download follows the newest release that is not a pre-release, as GitHub's own "latest" link does.
  const latest = releases.find((release) => !release.prerelease) ?? null;

  if (!latest?.installer) throw new Error("No stable release with an installer was found");

  // `summary` is what the page itself needs: the release the download points at, and where the rest are.
  // The whole `releases` list, notes and all, is only ever read while the site is being built.
  const summary = {
    source: { owner: SOURCE.owner, repo: SOURCE.repo, branch: SOURCE.branch, file: SOURCE.file },
    app: { page: PAGE, releases: `${PAGE}/releases`, issues: `${PAGE}/issues` },
    latest: {
      version: latest.version,
      tag: latest.tag,
      title: latest.title,
      date: latest.date,
      publishedAt: latest.publishedAt,
      url: latest.url,
      installer: latest.installer,
      portable: latest.portable,
    },
  };
  const data = { ...summary, releases };

  // The timestamp follows the content: a run that finds nothing new leaves the files, and the history, alone.
  // Neither is what the file holds that this script did not write: the notes' HTML, drawn into it afterwards
  // by scripts/render-notes.mjs, is no sign that the app has changed.
  const content = JSON.stringify(data);
  const { updatedAt: _updatedAt, ...previousContent } = existing ?? {};
  const changed = JSON.stringify(undrawn(previousContent)) !== content;

  if (CHECK) {
    log(
      changed ? "out of date." : "up to date.",
      `v${latest.version}, ${releases.length} releases.`,
    );
    process.exitCode = changed ? 1 : 0;
    return;
  }
  if (!changed) {
    log(`up to date: v${latest.version}, ${releases.length} releases.`);
    return;
  }

  const updatedAt = new Date().toISOString();
  /** The file's content, with the stamp on it. @param {{ source: object, app: object, latest: object, releases?: object[] }} value */
  const json = (value) => `${JSON.stringify({ ...value, updatedAt }, null, 2)}\n`;
  await writeFile(OUT_FILE, json(data));
  await writeFile(SUMMARY_FILE, json(summary));
  log(
    `wrote src/data/releases.json and latest.json: v${latest.version}, ${releases.length} releases, ${parsed.length} changelog entries.`,
  );
}

main().catch((error) => {
  if (SOFT) {
    log(
      `warning: kept the committed snapshot, the app repository could not be read (${error.message}).`,
    );
    return;
  }
  console.error(`[sync-releases] ${error.message}`);
  process.exitCode = 1;
});
