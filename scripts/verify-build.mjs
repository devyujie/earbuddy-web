#!/usr/bin/env node
/**
 * Looks over the built pages before they go out.
 *
 * Each thing checked here is something the site promises: that the download leads to the newest release, that
 * the bar has the way to the repository, that the two languages are there, that nothing was left to be drawn
 * in the browser, that the copyright line ends the page. A build that breaks one of these is stopped here
 * rather than found by a visitor.
 *
 *   node scripts/verify-build.mjs        (after `npm run build:site`)
 *
 * Exits with 1 and says what is wrong if any check fails.
 */

import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const DIST = fileURLToPath(new URL("../dist/", import.meta.url));
const ROOT = fileURLToPath(new URL("../", import.meta.url));

const summary = JSON.parse(await readFile(path.join(ROOT, "src", "data", "latest.json"), "utf8"));
const installer = summary.latest.installer;
/** Where every version's notes are read, on GitHub: the app's own changelog, the way to every version but the newest. */
const CHANGELOG = "https://github.com/devyujie/earbuddy/blob/main/CHANGELOG.md";
/** An address a file is downloaded from — the one kind of link to another site that stays in the page. */
const DOWNLOAD = /\/releases\/download\//;

/** @type {{ ok: boolean }[]} */
const results = [];

/**
 * @param {boolean} condition
 * @param {string} what
 */
const check = (condition, what) => {
  results.push({ ok: condition });
  console.log(`${condition ? "  ok  " : " FAIL "} ${what}`);
};

/** The part of a page that was drawn before it was sent: from the root on, to the end of the document. @param {string} html */
const content = (html) => html.slice(html.indexOf('<div id="root"'));

/** Every link to another site in a page, whole with its attributes. @param {string} html */
const linksAway = (html) =>
  [...html.matchAll(/<a [^>]*href="https?:[^"]*"[^>]*>/g)].map(([link]) => link);

/** @type {[string, "zh-CN" | "en"][]} */
const pages = [
  ["index.html", "zh-CN"],
  ["en.html", "en"],
];
/** What is read out of the built pages later on. @type {Record<string, string>} */
const built = {};

for (const [file, language] of pages) {
  const html = await readFile(path.join(DIST, file), "utf8");
  built[file] = html;
  const body = content(html);
  console.log(
    `\n${file}  ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB, ${(gzipSync(html).length / 1024).toFixed(0)} KB gzipped`,
  );

  check(html.startsWith("<!doctype html>"), "is a document");
  check(html.slice(0, 400).includes(`lang="${language}"`), `is written in ${language}`);
  check(
    !html.includes('<div id="root"></div>'),
    "was drawn before it was written: the root is not empty",
  );
  check(
    html.includes('<div id="root" data-page="home">'),
    "says which page it drew, for the script that takes over",
  );
  check(
    body.includes("<h1") && body.includes("<footer"),
    "has both what it shows first and how it ends",
  );
  check(
    !html.includes("<!--$?-->") && !html.includes("<template data-msg"),
    "has no part left waiting for the browser to draw",
  );
  check(
    !html.includes('<link rel="stylesheet"'),
    "carries its stylesheet inside it, so nothing holds up the first paint",
  );
  check(
    !/\.(jpg|jpeg|png)"[^>]*>[\s\S]*<\/picture>/.test(body),
    "ships no PNG or JPEG screenshot (they are AVIF and WebP only)",
  );
  check(
    body.includes('loading="lazy"') && /fetchpriority="high"/i.test(body),
    "loads its pictures lazily, the one on the opening screen first of all",
  );
  check(/<h1[^>]*>[^<]{4,}<\/h1>/.test(body), "has its headline");
  check(
    Boolean(installer) && body.includes(`href="${installer?.url}"`),
    `the download leads to the newest release, ${installer?.name ?? "(none)"}`,
  );
  check(body.includes(summary?.latest?.version ?? "∅"), "says which version it offers");
  check(
    /<header[\s\S]*?<a[^>]*href="https:\/\/github\.com\/devyujie\/earbuddy"[^>]*>/.test(body),
    "has the way to the repository in its bar",
  );
  check(
    /<svg[^>]*viewBox="0 0 16 16"[^>]*>/.test(body),
    "shows the repository's mark, not only a link",
  );
  check(
    (body.match(/<a [^>]*class="rainbow [^>]*>/g) ?? []).length === 2,
    "has its download in the rainbow button, on the opening and at the download",
  );
  check(!/glass/i.test(body), "carries no Liquid Glass");
  check(
    /<ul class="ms-list/.test(body) && !body.includes("EarBuddy 1.1.0"),
    "shows the newest release's notes, styled, and no earlier release",
  );
  check(
    new RegExp(`<a [^>]*href="${CHANGELOG}"[^>]*target="_blank"[^>]*>`).test(body),
    "has the way to every other version's notes — the app's changelog on GitHub — opening beside the page",
  );
  check(
    ["download", "changelog"].every((id) => body.includes(`data-place="${id}"`)) &&
      body.includes('data-place="top"') &&
      !/href="\/(en\/)?changelog"/.test(body),
    "follows in-page jumps without changing the URL",
  );
  check(
    /<h3 class="text-xl font-semibold/.test(body) && /<h4 class="inline-flex h-7/.test(body),
    "has the card, then its groups, a heading level at a time under the changelog's title",
  );
  check(html.includes("application/ld+json"), "says what the app is, for search engines");
  check(html.includes('name="description"'), "has a description");

  // What is of another site never takes the page's place: every link there opens beside it, and says so. A file
  // that downloads is not a page, and is left to download where it is.
  const away = linksAway(body);
  const beside = away.filter((link) => !/target="_blank"/.test(link));
  const stray = beside.filter((link) => !DOWNLOAD.test(link));
  check(
    away.length > 0 && stray.length === 0,
    `opens every link to another site in a new tab, ${away.length - beside.length} of ${away.length}${stray.length ? ` (${stray.length} do not: ${stray.map((link) => /href="([^"]*)"/.exec(link)?.[1]).join(", ")})` : ""}`,
  );
  check(
    beside.length > 0 && !away.some((link) => DOWNLOAD.test(link) && /target="_blank"/.test(link)),
    "and lets the downloads of the installer and the portable build happen in the page",
  );

  // Of each kind of change, what is on the page first is a few entries and a button; the rest wait behind it.
  const buttons = (body.match(/data-slot="collapsible-trigger"/g) ?? []).length;
  const panels = (
    body.match(/<div (?=[^>]*data-slot="collapsible-content")(?=[^>]*hidden="")[^>]*>/g) ?? []
  ).length;
  check(
    buttons > 0 && buttons === panels,
    `has a button for the rest of each kind of change, ${buttons}, and the rest kept in the page behind each`,
  );

  // Zero-refresh bilingual switching & zero-flash image loading:
  // - No full-page reload blanking overlay (#switching / html.held).
  // - Byte-0 theme-aware hero AVIF preload in <head> with versioned URLs.
  // - Theme-matched LQIP + tint variables on every screenshot frame.
  const sheet = html.slice(html.indexOf("<style>"), html.indexOf("</style>"));
  const headHtml = html.slice(0, html.indexOf("</head>"));
  const shotLang = language === "en" ? "en" : "zh";
  check(
    !html.includes('id="switching"') && !html.includes('root.classList.add("held")'),
    "switches language in place without a reload blanking screen",
  );
  check(
    headHtml.includes(`home-${shotLang}-light-`) &&
      headHtml.includes(`home-${shotLang}-dark-`) &&
      headHtml.includes('rel="preload" as="image" fetchpriority="high"') &&
      headHtml.indexOf('rel="preload" as="image"') < headHtml.indexOf("<style>"),
    "declaratively preloads only the active theme's hero AVIF in TCP packet #1 before <style>",
  );
  check(
    headHtml.includes('rel="modulepreload"') &&
      headHtml.includes('<script type="module"') &&
      !html.includes('fetchpriority="low"') &&
      headHtml.indexOf('rel="preload" as="image"') < headHtml.indexOf('rel="modulepreload"'),
    "preloads hero AVIF first, then modulepreloads entry JS in parallel for instant interactivity",
  );
  check(
    body.includes("--shot-lqip-light:url(") &&
      body.includes("--shot-lqip-dark:url(") &&
      body.includes("--shot-tint-dark:") &&
      sheet.includes(".shot-frame"),
    "paints theme-matched LQIP previews at byte 0 so neither theme flashes a gray or white box",
  );
}

const notFound = await readFile(path.join(DIST, "404.html"), "utf8");

console.log("\nthe rest of the build");

// A search engine follows no link that is not whole. Where the build knew the site's address, every page
// says where it is and names both languages of itself at that address; where it did not, no page claims an
// address, because a guessed one would be a wrong one. The English opening page's canonical is that address
// with `/en` after it.
const origin = /rel="canonical" href="(.*)\/en"/.exec(built["en.html"] ?? "")?.[1] ?? "";
/**
 * Each page's copies — where the Chinese one and the English one are — and, third, where the page itself is.
 * @type {Record<string, [string, string, string]>}
 */
const PLACES = {
  "index.html": ["/", "/en", "/"],
  "en.html": ["/", "/en", "/en"],
};
for (const [file, html] of Object.entries(built)) {
  const pointedTo = [...html.matchAll(/rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map(
    ([, lang, href]) => [lang, href],
  );
  const [chinese, english, itself] = PLACES[file] ?? [];
  const languages = origin
    ? [
        ["zh-Hans", `${origin}${chinese}`],
        ["en", `${origin}${english}`],
        ["x-default", `${origin}${english}`],
      ]
    : [];
  check(
    JSON.stringify(pointedTo) === JSON.stringify(languages) &&
      (origin
        ? html.includes(`rel="canonical" href="${origin}${itself}"`)
        : !html.includes('rel="canonical"')),
    origin
      ? `${file} says where it is, and names both languages of itself at the site's address`
      : `${file} claims no address, since the build was not told one`,
  );
}

const robots = await readFile(path.join(DIST, "robots.txt"), "utf8");
if (origin) {
  const sitemap = await readFile(path.join(DIST, "sitemap.xml"), "utf8");
  const listed = [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map(([, at]) =>
    at.slice(origin.length),
  );
  check(
    JSON.stringify(listed) === JSON.stringify(["/", "/en"]),
    "lists the two pages there are, and no other, for search engines",
  );
}
check(
  robots.startsWith("User-agent: *\nAllow: /\n") &&
    (origin ? robots.includes(`Sitemap: ${origin}/sitemap.xml`) : !/sitemap/i.test(robots)),
  origin ? "lets search engines in, and says where the list of pages is" : "lets search engines in",
);

// How a page ends: the credit, and under it the line that says who holds the copyright — by their nickname, a
// link to their page on GitHub — and in which year. The year here is the build's; the page's script makes it
// the visitor's once the page is open.
for (const [file, html] of Object.entries(built)) {
  const last = html
    .slice(html.lastIndexOf("<footer"))
    .slice(html.slice(html.lastIndexOf("<footer")).lastIndexOf("<p"));
  check(
    /^<p[^>]*>\s*©\s*<span data-year[^>]*>\d{4}<\/span>\s*<a [^>]*href="https:\/\/github\.com\/devyujie"[^>]*>0x5E<\/a>/.test(
      last,
    ),
    `${file} ends with who holds the copyright — their nickname, a link to their page on GitHub — and the year`,
  );
}

check(
  notFound.includes('name="robots" content="noindex"') && notFound.includes("404"),
  "answers an unknown address with a not-found page",
);
check(
  !notFound.includes('rel="alternate"') && /<title>[^<]*找不到[^<]*<\/title>/.test(notFound),
  "and the not-found page names itself, not the home page whose shell it is written into",
);
check(
  notFound.includes('<div id="root" data-page="not-found">') &&
    !/href="#(features|screens|download|changelog)"/.test(notFound) &&
    !notFound.includes("data-place=") &&
    /<header[\s\S]*?<a[^>]*href="\/"/.test(notFound),
  "and its bar leads home cleanly",
);

// A page depends on nothing that has to be running: every file it names from its own site was built. (A place
// in a page, `/#features`, is no file of its own.)
for (const file of ["index.html", "en.html", "404.html"]) {
  const html = await readFile(path.join(DIST, file), "utf8");
  const wanted = [...html.matchAll(/(?:src|href)="(\/[^"/#?][^"#?]*)/g)].map(
    ([, address]) => address,
  );
  let missing = 0;
  for (const address of new Set(wanted)) {
    if (address === "/" || address === "/en") continue;
    const clean = path.extname(address) ? address : `${address}.html`;
    try {
      if (!(await stat(path.join(DIST, clean))).isFile()) missing++;
    } catch {
      missing++;
    }
  }
  check(
    missing === 0,
    `${file} names only files that were built${missing ? ` (${missing} were not)` : ""}`,
  );
}

// Guard against accidentally bundling the 113 KB full releases history into the client JS.
const assets = await readdir(path.join(DIST, "assets"));
const jsFiles = assets.filter((name) => name.endsWith(".js"));
let leakedHistory = false;
for (const name of jsFiles) {
  const code = await readFile(path.join(DIST, "assets", name), "utf8");
  if (code.includes("EarBuddy 1.1.0")) leakedHistory = true;
}
check(
  !leakedHistory,
  "ships only the latest release's changelog in client JS (no historical feed)",
);

const failed = results.filter((result) => !result.ok).length;
console.log(`\n${results.length - failed} of ${results.length} checks hold.`);
if (failed > 0) process.exitCode = 1;
