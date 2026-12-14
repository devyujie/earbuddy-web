#!/usr/bin/env node
/**
 * Turns the release notes in src/data/releases.json from Markdown into HTML, and puts it beside them.
 *
 * scripts/sync-releases.mjs brings the notes over as the app wrote them, in Markdown. This renders them, once,
 * here, and the file then holds both: the Markdown and the HTML. The site only ever reads the HTML, so the page
 * as it is previewed and the page as it is built show the same notes, and the renderer is never sent to a
 * browser.
 *
 * markstream-react does the rendering (its JavaScript and its stylesheet are used here and nowhere else).
 * `scripts/lib/polish-markdown.mjs` turns what it prints into the site's own markup, which the page styles
 * (the `.ms-*` rules in src/styles).
 *
 *   node scripts/render-notes.mjs              write the file if any of its HTML is missing or out of date
 *   node scripts/render-notes.mjs --soft       a failure is a warning: the page then shows the notes as written
 *
 * Exits with 1 if the renderer fails, where `--soft` is not given; the file is left as it was either way.
 */

import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

import MarkdownRender from "markstream-react/server";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { polishMarkdown } from "./lib/polish-markdown.mjs";

const FILE = new URL("../src/data/releases.json", import.meta.url);

/**
 * @typedef {{ intro: string | null, groups: { items: string[] }[] }} Written
 * @typedef {Record<string, Written>} NotesOf
 */

/**
 * Markdown as HTML in the site's markup.
 *
 * The renderer prints a box around everything (`<div class="ms">` round a slot round the content). The page
 * puts the result inside its own `.ms` box, so the renderer's is taken off here; if a later version of it
 * prints something else, what it prints is kept whole, which still reads right.
 *
 * @param {string} markdown
 * @returns {string}
 */
export function renderMarkdown(markdown) {
  const html = polishMarkdown(
    renderToStaticMarkup(
      createElement(MarkdownRender, { content: markdown, final: true, fade: false }),
    ),
  );
  return html.replace(
    /^<div class="ms"><div class="node-slot"[^>]*><div class="node-content">([\s\S]*)<\/div><\/div><\/div>$/,
    "$1",
  );
}

/** Changelog entries, which are Markdown, as the HTML of one list. @param {readonly string[]} items */
export const renderEntryList = (items) =>
  renderMarkdown(items.map((item) => `- ${item}`).join("\n"));

/** One language's notes with the HTML of each part beside its Markdown. @param {NotesOf} notes */
const drawNotesIn = (notes) =>
  Object.fromEntries(
    Object.entries(notes).map(([language, written]) => [
      language,
      {
        ...written,
        introHtml: written.intro ? renderMarkdown(written.intro) : null,
        groups: written.groups.map((group) => ({ ...group, html: renderEntryList(group.items) })),
      },
    ]),
  );

/**
 * The feed with the HTML of every note beside its Markdown.
 *
 * @param {{ releases: { notes?: NotesOf | null }[] }} feed
 * @returns {any} The same feed, each note with its HTML beside it.
 */
export function drawNotes(feed) {
  return {
    ...feed,
    releases: feed.releases.map((release) =>
      release.notes ? { ...release, notes: drawNotesIn(release.notes) } : release,
    ),
  };
}

async function main() {
  /** @type {{ releases: { notes?: NotesOf | null }[] }} */
  const feed = JSON.parse(await readFile(FILE, "utf8"));
  const withHtml = drawNotes(feed);
  if (JSON.stringify(withHtml) === JSON.stringify(feed)) {
    console.log(`[render-notes] up to date: ${feed.releases.length} releases, every note in HTML.`);
    return;
  }
  await writeFile(FILE, `${JSON.stringify(withHtml, null, 2)}\n`);
  console.log(
    `[render-notes] drew the notes of ${feed.releases.length} releases into src/data/releases.json.`,
  );
}

// Run when started from the command line, and not when a test brings it in to call its functions.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    if (process.argv.includes("--soft")) {
      console.warn(`[render-notes] warning: ${error.message}. The notes are left as they were.`);
      return;
    }
    console.error(`[render-notes] ${error.message}`);
    process.exitCode = 1;
  });
}
