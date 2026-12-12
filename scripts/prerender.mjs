#!/usr/bin/env node
/**
 * Writes each page's HTML.
 *
 * `vite build` makes the bundle and leaves an empty page per entry. This runs the site once per page, with the
 * server build from `vite build --ssr`, and puts what it drew into that page: the part the browser hydrates
 * inside `#root`, then the changelog and the footer after it as plain HTML. A visitor therefore gets the whole
 * page in one file, which is also what a search engine reads and what a browser shows with scripts off.
 *
 * It dresses each <head> as well: the stylesheet goes inside the page so that nothing blocks the first paint,
 * and where the site's address is known, the page says where it is and the two languages point at each other.
 *
 * Usage, after the two builds (see "build:site" in package.json):   node scripts/prerender.mjs
 */

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

/** @typedef {import("../src/i18n/index.tsx").Locale} Locale */
/**
 * A page: the file it is written to, the empty page it is written into, the address it stands for and its
 * language. The not-found page is drawn at an address that matches nothing.
 * @typedef {{ file: string, template: string, path: string, locale: Locale, notFound?: boolean }} Page
 */
/** @typedef {ReturnType<typeof import("../src/entry.server.tsx").describePage>} Described */

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const DIST = path.join(ROOT, "dist");

/** @type {Page[]} */
const PAGES = [
  { file: "index.html", template: "index.html", path: "/", locale: "zh-CN" },
  { file: "en.html", template: "en.html", path: "/en", locale: "en" },
  {
    file: "404.html",
    template: "index.html",
    path: "/a-page-that-does-not-exist",
    locale: "zh-CN",
    notFound: true,
  },
];

/** Each language by its code: how it names itself to a search engine, and where its page is on any address. */
const LANGUAGES = {
  "zh-CN": { hreflang: "zh-Hans", path: "/" },
  en: { hreflang: "en", path: "/en" },
};
const LOCALES = /** @type {Locale[]} */ (Object.keys(LANGUAGES));
/** The page a search engine sends a visitor whose languages are none of these: the English one. */
const DEFAULT_PATH = "/en";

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

const { renderPage, renderTail, renderEarlierReleases, describePage } = await import(
  pathToFileURL(path.join(ROOT, ".ssr", "entry.server.js")).href
);

/**
 * The extras of a page's <head>, from what the page says about itself: what a link preview shows, and what
 * the page is to a search engine.
 *
 * A search engine follows no link that is not whole. So only where the site's address is known does the page
 * say where it is, and the two languages name each other.
 *
 * @param {Page} page
 * @param {Described} described
 */
function head(page, described) {
  // The page that matches nothing asks not to be listed, and asks for nothing else.
  if (page.notFound) return tag("meta", { name: "robots", content: "noindex" });

  const here = address(LANGUAGES[page.locale].path);
  return [
    ...(ORIGIN
      ? [
          tag("link", { rel: "canonical", href: here }),
          // The two languages name each other and themselves, and name the one that stands for all the others.
          ...Object.values(LANGUAGES).map((language) =>
            tag("link", {
              rel: "alternate",
              hreflang: language.hreflang,
              href: address(language.path),
            }),
          ),
          tag("link", { rel: "alternate", hreflang: "x-default", href: address(DEFAULT_PATH) }),
          tag("meta", { property: "og:url", content: here }),
          tag("meta", { property: "og:image", content: `${ORIGIN}/og.png` }),
          tag("meta", { property: "og:image:width", content: 1200 }),
          tag("meta", { property: "og:image:height", content: 630 }),
          tag("meta", { property: "og:image:alt", content: described.title }),
          tag("meta", { name: "twitter:card", content: "summary_large_image" }),
        ]
      : []),
    tag("meta", { property: "og:type", content: "website" }),
    tag("meta", { property: "og:site_name", content: described.siteName }),
    tag("meta", { property: "og:locale", content: described.ogLocale }),
    tag("meta", { property: "og:title", content: described.title }),
    tag("meta", { property: "og:description", content: described.description }),
    // What the app is, in the form the listings that show rich results read.
    `<script type="application/ld+json">${jsonForScript({
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      applicationCategory: "UtilitiesApplication",
      inLanguage: LANGUAGES[page.locale].hreflang,
      ...described.application,
      ...(ORIGIN ? { url: here } : {}),
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    })}</script>`,
  ].join("\n    ");
}

/**
 * @param {string} template The page as the build left it.
 * @param {Page} page
 */
async function writePage(template, page) {
  const described = describePage(page.locale);
  const root = renderPage({ locale: page.locale, path: page.path });
  let html = template;

  // The glass library's few rules come out of the tree and go to the <head>, where a stylesheet belongs.
  const glass = /<style [^>]*data-href="liquid-glass"[^>]*>[\s\S]*?<\/style>/.exec(root)?.[0];
  // Which page it is, said on the root for the script that takes the page over to check against the address.
  const drawn = page.notFound ? "not-found" : "home";
  html = html.replace(
    '<div id="root"></div>',
    () => `<div id="root" data-page="${drawn}">${root.replace(glass ?? "", "")}</div>`,
  );
  if (glass) html = html.replace("</head>", () => `${glass}\n  </head>`);
  else if (!page.notFound) throw new Error("The download button's styles were not drawn.");

  if (!page.notFound) {
    html = html.replace("</body>", () => `${renderTail({ locale: page.locale })}\n</body>`);
  } else {
    // The page is written into the Chinese home page's shell, which says of itself what the home page is.
    html = html
      .replace(
        /<title>[^<]*<\/title>/,
        () => `<title>${escapeHtml(`${described.notFound.title} · ${described.siteName}`)}</title>`,
      )
      .replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/>/, () =>
        tag("meta", { name: "description", content: described.notFound.text }),
      );
  }

  // One file, and no request that holds up the first paint: the stylesheet goes inside the page.
  for (const [link] of html.matchAll(/<link rel="stylesheet"[^>]*>/g)) {
    const file = /href="\/?([^"]+)"/.exec(link)?.[1];
    if (!file) continue;
    const css = await readFile(path.join(DIST, file), "utf8");
    html = html.replace(link, () => `<style>${css}</style>`);
  }

  html = html.replace("</head>", () => `    ${head(page, described)}\n  </head>`);

  await writeFile(path.join(DIST, page.file), html);
  console.log(
    `[prerender] ${page.file.padEnd(10)} ${(Buffer.byteLength(html) / 1024).toFixed(1)} KB of HTML`,
  );
}

/** @type {Partial<Record<Page["template"], string>>} */
const templates = {};
for (const { template } of PAGES) {
  templates[template] ??= await readFile(path.join(DIST, template), "utf8");
}
for (const page of PAGES) await writePage(templates[page.template] ?? "", page);

// The releases before the newest, one file per language, fetched only if a visitor asks for them.
await mkdir(path.join(DIST, "changelog"), { recursive: true });
for (const locale of LOCALES) {
  const json = renderEarlierReleases(locale);
  await writeFile(path.join(DIST, "changelog", `${locale}.json`), json);
  console.log(
    `[prerender] changelog/${locale}.json ${(Buffer.byteLength(json) / 1024).toFixed(1)} KB, fetched on request`,
  );
}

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
      // One entry per language, each naming all the languages the page comes in.
      ...LOCALES.map((locale) =>
        [
          "  <url>",
          `    <loc>${address(LANGUAGES[locale].path)}</loc>`,
          ...Object.values(LANGUAGES).map(
            (language) =>
              `    <xhtml:link rel="alternate" hreflang="${language.hreflang}" href="${address(language.path)}"/>`,
          ),
          `    <xhtml:link rel="alternate" hreflang="x-default" href="${address(DEFAULT_PATH)}"/>`,
          "  </url>",
        ].join("\n"),
      ),
      "</urlset>",
      "",
    ].join("\n"),
  );
}
