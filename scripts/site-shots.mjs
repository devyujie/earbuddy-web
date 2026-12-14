#!/usr/bin/env node
/**
 * The README's pictures of the site, taken from the site as it was built.
 *
 *   node scripts/site-shots.mjs        (after `npm run build:site`)
 *
 * A headless browser opens what is in `dist/`, served from this script, 1440 by 900, and takes three pictures:
 * the opening of the page, the demonstration of the tray, and the changelog in the dark appearance. They are
 * written to `docs/`, for README.md to show. When the page changes, this is run again: the pictures should
 * show the page as it is.
 */

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

import sharp from "sharp";

import { openHeadless } from "./lib/headless.mjs";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const DIST = path.join(ROOT, "dist");
const DOCS = path.join(ROOT, "docs");
const WIDTH = 1440;
const HEIGHT = 900;
const sleep = (/** @type {number} */ ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** By the end of a file's name. */
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".avif": "image/avif",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
};

/**
 * The file a host that cleans names answers an address with: the root is the opening page, a file is itself,
 * and any other page is its name with `.html` put back (`/en` is `en.html`).
 */
const fileAt = (/** @type {string} */ pathname) =>
  pathname === "/"
    ? "index.html"
    : path.extname(pathname)
      ? pathname.replace(/^\/+/, "")
      : `${pathname.replace(/^\/+/, "")}.html`;

/** What is in `dist/`, as a static host serves it. @returns {Promise<{ server: import("node:http").Server; url: string }>} */
const serveDist = () =>
  new Promise((resolve, reject) => {
    const server = createServer(async (request, response) => {
      const pathname = decodeURIComponent((request.url ?? "/").split("?")[0] ?? "/");
      try {
        const file = path.join(DIST, fileAt(pathname));
        const body = await readFile(file);
        response.writeHead(200, {
          "Content-Type":
            path.extname(file) in TYPES
              ? /** @type {Record<string, string>} */ (TYPES)[path.extname(file)]
              : "application/octet-stream",
        });
        response.end(body);
      } catch {
        response.writeHead(404, { "Content-Type": TYPES[".html"] });
        response.end(await readFile(path.join(DIST, "404.html")).catch(() => "Not found"));
      }
    });
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      if (!address || typeof address === "string") throw new Error("The server took no port.");
      resolve({ server, url: `http://127.0.0.1:${address.port}` });
    });
  });

async function main() {
  const { server, url } = await serveDist();
  const browser = await openHeadless({ width: WIDTH, height: HEIGHT });
  try {
    const { page } = browser;

    // A moment for what is still arriving and what moves on the page. (Lazy pictures that are off the page
    // never finish arriving, so they are not waited on.)
    const settled = (/** @type {number} */ ms) => sleep(ms);
    /** Brings the top of the first of `selector` to just under the bar, in one step. @param {string} selector */
    const look = async (selector) => {
      await page.read(
        `(() => { const top = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect().top + scrollY - 56; scrollTo({ top, behavior: "instant" }); })()`,
      );
      await settled(1200);
    };
    /** @param {string} name The picture's name, without its end */
    const take = async (name) => {
      const { data } = await page.send("Page.captureScreenshot", { format: "png" });
      // A few colours fewer, which is all these pictures have: a third of the file.
      const png = await sharp(Buffer.from(data, "base64"))
        .png({ palette: true, quality: 90 })
        .toBuffer();
      await mkdir(DOCS, { recursive: true });
      await writeFile(path.join(DOCS, `${name}.png`), png);
      console.log(`[site-shots] docs/${name}.png  ${Math.round(png.length / 1024)} KB`);
    };

    await page.send("Page.navigate", { url: `${url}/` });
    await settled(2200);
    await take("opening");

    // The demonstration's controls come on the visitor's first touch, as they do on the page.
    await page.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 720, y: 420 });
    for (let attempt = 0; attempt < 60; attempt++) {
      if (await page.read("document.querySelectorAll('[role=tab]').length >= 5")) break;
      await sleep(250);
    }
    await look("#features");
    await take("tray");

    await page.send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-color-scheme", value: "dark" }],
    });
    await look("#changelog");
    await take("changelog");
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((error) => {
  console.error(`[site-shots] ${error.message}`);
  process.exitCode = 1;
});
