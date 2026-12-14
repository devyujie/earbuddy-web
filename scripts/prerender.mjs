#!/usr/bin/env node
/**
 * Writes each page's HTML.
 *
 * `vite build` makes the bundle and leaves an empty page per entry. This runs the site once per page, with the
 * server build from `vite build --ssr`, and puts what it drew into that page: the part the browser takes over
 * inside `#root`, then what follows it as plain HTML that no script ever takes over. A visitor therefore gets
 * the whole page in one file, which is also what a search engine reads and what a browser shows with scripts
 * off.
 *
 * There are three pages: the opening page in each language, and the page that matches no address. The last is
 * written into an opening page's template, with a title and a description of its own.
 *
 * It dresses each <head> as well: the stylesheet goes inside the page so that nothing blocks the first paint,
 * and where the site's address is known, the page says where it is and the two languages point at each other.
 *
 * Usage, after the two builds (see "build:site" in package.json):   node scripts/prerender.mjs
 */

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { drawPage, heroPreloadFor, namePage } from "./lib/draw-page.mjs";

/** @typedef {import("../src/i18n/index.tsx").Locale} Locale */
/** @typedef {import("../src/entry.server.tsx").PageKind} PageKind */
/**
 * A page: the file it is written to, the empty page it is written into, the address it stands for — whole, as
 * the browser shows it — and its language. The page that matches nothing is drawn at an address that is nothing.
 * @typedef {{ file: string, template: string, kind: PageKind, path: string, locale: Locale }} Page
 */
/** @typedef {ReturnType<typeof import("../src/entry.server.tsx").describePage>} Described */

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const DIST = path.join(ROOT, "dist");

/** @type {Page[]} */
const PAGES = [
  { file: "index.html", template: "index.html", kind: "home", path: "/", locale: "zh-CN" },
  { file: "en.html", template: "en.html", kind: "home", path: "/en", locale: "en" },
  {
    file: "404.html",
    template: "index.html",
    kind: "not-found",
    path: "/a-page-that-does-not-exist",
    locale: "zh-CN",
  },
];

/** How each language names itself to a search engine. */
const HREFLANG = { "zh-CN": "zh-Hans", en: "en" };

/** Where the opening page is in each language. @type {Record<Locale, string>} */
const HOME = { "zh-CN": "/", en: "/en" };
/** The page a search engine sends a visitor whose languages are neither of these: the English one. */
const DEFAULT_LANGUAGE = "en";

/**
 * The address the site is served at, without a trailing slash, or "" where it is not known.
 *
 * VITE_SITE_URL is the one to set by hand (a domain of one's own). Otherwise Vercel tells the build the address
 * of the production domain; and in a build with neither, no page claims an address and links start from the
 * root: a guessed address would be worse than none.
 */
const given = process.env.VITE_SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || "";
const ORIGIN = given
  ? /^https?:\/\//.test(given)
    ? given.replace(/\/+$/, "")
    : `https://${given.replace(/\/+$/, "")}`
  : "";

const ESCAPES = [
  ["&", "&amp;"],
  ["<", "&lt;"],
  [">", "&gt;"],
  ['"', "&quot;"],
];

/** Escapes for inside an attribute. @param {unknown} value */
const escapeHtml = (value) =>
  ESCAPES.reduce((text, [from, to]) => text.replaceAll(from, to), String(value));

/** A start tag with attributes only, as the <head> is full of. @param {string} name @param {Record<string, unknown>} attributes */
const tag = (name, attributes) =>
  `<${name} ${Object.entries(attributes)
    .map(([key, value]) => `${key}="${escapeHtml(value)}"`)
    .join(" ")}>`;

/** JSON for inside a <script>: no markup in it can end the element early. @param {unknown} value */
const jsonForScript = (value) => JSON.stringify(value).replaceAll("<", "\\u003c");

/** A page's address on the site: by the site's address where it is known, and from the root where it is not. @param {string} pathname */
const address = (pathname) => `${ORIGIN}${pathname}`;

/** The opening page's places, as language and address, with the language named for what follows. */
const copiesOfHome = () => /** @type {[Locale, string][]} */ (Object.entries(HOME));

const { renderPage, renderAfter, describePage } = await import(
  pathToFileURL(path.join(ROOT, ".ssr", "entry.server.js")).href
);
const shotsManifest = JSON.parse(
  await readFile(path.join(ROOT, "src", "data", "shots.json"), "utf8"),
);

/**
 * The links that say where the opening page is and which languages it comes in: the page in each language, and
 * the one that stands for every other language. Whole addresses only, for a search engine follows none other,
 * and only where the site's address is known at all.
 * @param {Locale} locale
 */
function places(locale) {
  if (!ORIGIN) return [];
  return [
    tag("link", { rel: "canonical", href: address(HOME[locale]) }),
    ...copiesOfHome().map(([language, pathname]) =>
      tag("link", { rel: "alternate", hreflang: HREFLANG[language], href: address(pathname) }),
    ),
    tag("link", {
      rel: "alternate",
      hreflang: "x-default",
      href: address(HOME[DEFAULT_LANGUAGE]),
    }),
  ];
}

/**
 * The extras of a page's <head>, from what the page says about itself: what a link preview shows, and what the
 * page is to a search engine.
 *
 * @param {Page} page
 * @param {Described} described
 */
function head(page, described) {
  // The page that matches nothing asks not to be listed, and asks for nothing else.
  if (page.kind === "not-found") return tag("meta", { name: "robots", content: "noindex" });

  return [
    ...places(page.locale),
    tag("meta", { property: "og:type", content: "website" }),
    tag("meta", { property: "og:site_name", content: described.siteName }),
    tag("meta", { property: "og:locale", content: described.ogLocale }),
    tag("meta", { property: "og:title", content: described.title }),
    tag("meta", { property: "og:description", content: described.description }),
    ...(ORIGIN
      ? [
          tag("meta", { property: "og:url", content: address(HOME[page.locale]) }),
          tag("meta", { property: "og:image", content: `${ORIGIN}/og.png` }),
          tag("meta", { property: "og:image:width", content: 1200 }),
          tag("meta", { property: "og:image:height", content: 630 }),
          tag("meta", { property: "og:image:alt", content: described.title }),
          tag("meta", { name: "twitter:card", content: "summary_large_image" }),
        ]
      : []),
    // What the app is, in the form the listings that show rich results read.
    `<script type="application/ld+json">${jsonForScript({
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      applicationCategory: "UtilitiesApplication",
      inLanguage: HREFLANG[page.locale],
      ...described.application,
      ...(ORIGIN ? { url: address(HOME[page.locale]) } : {}),
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    })}</script>`,
  ].join("\n    ");
}

/**
 * @param {string} template The page as the build left it.
 * @param {Page} page
 */
async function writePage(template, page) {
  const described = describePage(page.locale, page.kind);
  // The page, put together as the dev server puts it together too (lib/draw-page.mjs).
  let html = drawPage({
    template,
    page: page.kind,
    root: renderPage({ locale: page.locale, path: page.path }),
    tail: renderAfter(),
    heroPreload: page.kind === "home" ? heroPreloadFor(shotsManifest, page.locale) : null,
  });

  if (page.kind !== "home") {
    // The page is written into an opening page's shell, which says of itself what that page is.
    html = namePage(html, described);
  }

  // One file, and no request that holds up the first paint: the stylesheet goes inside the page.
  for (const [link] of html.matchAll(/<link rel="stylesheet"[^>]*>/g)) {
    const file = /href="\/?([^"]+)"/.exec(link)?.[1];
    if (!file) continue;
    const css = await readFile(path.join(DIST, file), "utf8");
    html = html.replace(link, () => `<style>${css}</style>`);
  }

  // Because the entire page is pre-rendered HTML with inlined CSS, JS is for hydration, not first paint.
  // Removing eager <link rel="modulepreload"> from <head> and moving the entry module script to the end of
  // <body> with fetchpriority="low" ensures 100% of initial bandwidth goes to the hero AVIF image first.
  html = html.replace(/\s*<link rel="modulepreload"[^>]*>/g, "");
  /** @type {string[]} */
  const moduleScripts = [];
  html = html.replace(/\s*<script type="module"[^>]*><\/script>/g, (match) => {
    moduleScripts.push(match.trim().replace("<script ", '<script fetchpriority="low" '));
    return "";
  });
  if (moduleScripts.length > 0) {
    html = html.replace("</body>", () => `    ${moduleScripts.join("\n    ")}\n  </body>`);
  }

  html = html.replace("</head>", () => `    ${head(page, described)}\n  </head>`);

  const file = path.join(DIST, page.file);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, html);
  console.log(
    `[prerender] ${page.file.padEnd(20)} ${(Buffer.byteLength(html) / 1024).toFixed(1)} KB of HTML`,
  );
}

/** @type {Partial<Record<Page["template"], string>>} */
const templates = {};
for (const { template } of PAGES) {
  templates[template] ??= await readFile(path.join(DIST, template), "utf8");
}
for (const page of PAGES) await writePage(templates[page.template] ?? "", page);

// What there is to list for a search engine depends on whether the site's address is known.
await writeFile(
  path.join(DIST, "robots.txt"),
  ORIGIN
    ? `User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`
    : "User-agent: *\nAllow: /\n",
);
if (!ORIGIN) {
  console.log(
    "[prerender] the site's address is not known here (no VITE_SITE_URL, no Vercel domain): pages claim no address, and there is no sitemap.",
  );
} else {
  await writeFile(
    path.join(DIST, "sitemap.xml"),
    [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
      '        xmlns:xhtml="http://www.w3.org/1999/xhtml">',
      // The opening page in each language, each naming all the languages it comes in.
      ...copiesOfHome().map(([, pathname]) =>
        [
          "  <url>",
          `    <loc>${address(pathname)}</loc>`,
          ...copiesOfHome().map(
            ([other, otherPath]) =>
              `    <xhtml:link rel="alternate" hreflang="${HREFLANG[other]}" href="${address(otherPath)}"/>`,
          ),
          `    <xhtml:link rel="alternate" hreflang="x-default" href="${address(HOME[DEFAULT_LANGUAGE])}"/>`,
          "  </url>",
        ].join("\n"),
      ),
      "</urlset>",
      "",
    ].join("\n"),
  );
}
