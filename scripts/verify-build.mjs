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

import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const DIST = fileURLToPath(new URL("../dist/", import.meta.url));
const ROOT = fileURLToPath(new URL("../", import.meta.url));

const summary = JSON.parse(await readFile(path.join(ROOT, "src", "data", "latest.json"), "utf8"));
const installer = summary.latest.installer;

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
  check(body.includes('loading="lazy"'), "loads its pictures lazily");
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
    body.includes("data-changelog-more") && !body.includes("EarBuddy 1.1.0"),
    "keeps the earlier releases out of the page, behind their button",
  );
  check(html.includes("application/ld+json"), "says what the app is, for search engines");
  check(html.includes('name="description"'), "has a description");
}

const notFound = await readFile(path.join(DIST, "404.html"), "utf8");

console.log("\nthe rest of the build");

// A search engine follows no link that is not whole. Where the build knew the site's address, every page
// says where it is and names both languages at that address; where it did not, no page claims an address,
// because a guessed one would be a wrong one. The English page's canonical is that address with `/en` after it.
const origin = /rel="canonical" href="(.*)\/en"/.exec(built["en.html"] ?? "")?.[1] ?? "";
const languages = origin
  ? [
      ["zh-Hans", `${origin}/`],
      ["en", `${origin}/en`],
      ["x-default", `${origin}/en`],
    ]
  : [];
for (const [file, html] of Object.entries(built)) {
  const pointedTo = [...html.matchAll(/rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map(
    ([, lang, href]) => [lang, href],
  );
  check(
    JSON.stringify(pointedTo) === JSON.stringify(languages) &&
      (origin
        ? html.includes(`rel="canonical" href="${origin}${file === "en.html" ? "/en" : "/"}`)
        : !html.includes('rel="canonical"')),
    origin
      ? `${file} says where it is, and names both languages at the site's address`
      : `${file} claims no address, since the build was not told one`,
  );
}

const robots = await readFile(path.join(DIST, "robots.txt"), "utf8");
if (origin) {
  const sitemap = await readFile(path.join(DIST, "sitemap.xml"), "utf8");
  check(
    sitemap.includes(`<loc>${origin}/</loc>`) && sitemap.includes(`<loc>${origin}/en</loc>`),
    "lists both pages for search engines",
  );
}
check(
  robots.startsWith("User-agent: *\nAllow: /\n") &&
    (origin ? robots.includes(`Sitemap: ${origin}/sitemap.xml`) : !/sitemap/i.test(robots)),
  origin ? "lets search engines in, and says where the list of pages is" : "lets search engines in",
);

// How a page ends: the credit, and under it the line that says who holds the copyright and in which year.
// The year here is the build's; the page's script makes it the visitor's once the page is open.
for (const [file, html] of Object.entries(built)) {
  const last = html
    .slice(html.lastIndexOf("<footer"))
    .slice(html.slice(html.lastIndexOf("<footer")).lastIndexOf("<p"));
  check(
    /^<p[^>]*>\s*©\s*<span data-year[^>]*>\d{4}<\/span>\s*0x5E/.test(last),
    `${file} ends with who holds the copyright, and the year`,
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
    ["features", "screens", "download", "changelog"].every((id) =>
      notFound.includes(`href="/#${id}"`),
    ),
  "and its bar leads home first, to where the sections are",
);

for (const name of ["zh-CN", "en"]) {
  const file = path.join(DIST, "changelog", `${name}.json`);
  try {
    const history = JSON.parse(await readFile(file, "utf8"));
    check(
      typeof history.html === "string" && history.html.includes("<li"),
      `changelog/${name}.json holds the earlier releases`,
    );
  } catch {
    check(false, `changelog/${name}.json is missing`);
  }
}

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
    try {
      if (!(await stat(path.join(DIST, address))).isFile()) missing++;
    } catch {
      missing++;
    }
  }
  check(
    missing === 0,
    `${file} names only files that were built${missing ? ` (${missing} were not)` : ""}`,
  );
}

const failed = results.filter((result) => !result.ok).length;
console.log(`\n${results.length - failed} of ${results.length} checks hold.`);
if (failed > 0) process.exitCode = 1;
