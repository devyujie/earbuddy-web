import assert from "node:assert/strict";
import test from "node:test";

import { drawNotes, renderEntryList } from "./render-notes.mjs";

test("turns the entries into the site's list, with the renderer's box taken off", () => {
  const html = renderEntryList([
    "窗体的效果跟着系统走，**可在设置里关掉**。",
    "支持 `Ctrl+K` 搜索，[回车](https://example.com/a?b=1&c=2)直达。",
  ]);

  assert.match(html, /^<ul class="ms-list"><li>/);
  assert.doesNotMatch(html, /markstream|node-slot" data-node-index="0" data-node-type="list"/);
  assert.match(html, /<strong>可在设置里关掉<\/strong>/);
  assert.match(html, /<code class="ms-code">Ctrl\+K<\/code>/);
  assert.match(
    html,
    /<a class="ms-link" href="https:\/\/example\.com\/a\?b=1&amp;c=2" target="_blank" rel="noopener noreferrer">回车<\/a>/,
  );
});

test("puts the HTML beside the Markdown, of every note of every release, and leaves the rest alone", () => {
  /** @type {any} */
  const feed = {
    updatedAt: "2026-12-09T00:00:00.000Z",
    releases: [
      {
        version: "1.0.0",
        installer: { name: "EarBuddy-Setup-1.0.0.exe" },
        notes: {
          zh: {
            intro: "这一版**更快**。",
            groups: [{ kind: "features", title: null, items: ["一项", "两项"] }],
          },
          en: {
            intro: null,
            groups: [{ kind: "fixes", title: "Bug Fixes", items: ["One thing"] }],
          },
        },
      },
      { version: "0.9.0", installer: null, notes: null },
    ],
  };

  const drawn = drawNotes(feed);
  /** @type {any} */
  const notes = drawn.releases[0]?.notes;

  assert.equal(notes.zh.introHtml, "<p>这一版<strong>更快</strong>。</p>");
  assert.match(
    notes.zh.groups[0].html,
    /^<ul class="ms-list"><li><p>一项<\/p><\/li><li><p>两项<\/p><\/li><\/ul>$/,
  );
  assert.match(notes.en.groups[0].html, /^<ul class="ms-list"><li><p>One thing<\/p><\/li><\/ul>$/);
  assert.equal(notes.en.introHtml, null);
  // The Markdown stays beside it, and everything but the notes is as it was.
  assert.deepEqual(notes.zh.groups[0].items, ["一项", "两项"]);
  assert.equal(notes.zh.groups[0].kind, "features");
  assert.deepEqual(drawn.releases[1], { version: "0.9.0", installer: null, notes: null });
  assert.equal(drawn.updatedAt, feed.updatedAt);
  assert.equal(drawn.releases[0].installer.name, "EarBuddy-Setup-1.0.0.exe");
  // The feed it was given is not changed.
  assert.equal(feed.releases[0].notes.zh.introHtml, undefined);

  // Drawing what has been drawn gives the same thing again.
  assert.equal(JSON.stringify(drawNotes(drawn)), JSON.stringify(drawn));
});
