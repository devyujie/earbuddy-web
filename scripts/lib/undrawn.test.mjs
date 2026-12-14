import assert from "node:assert/strict";
import test from "node:test";

import { drawNotes } from "../render-notes.mjs";
import { undrawn } from "./undrawn.mjs";

const written = {
  source: { owner: "a", repo: "b", branch: "dev", file: "CHANGELOG.md" },
  latest: { version: "1.0.0" },
  releases: [
    {
      version: "1.0.0",
      notes: {
        zh: { intro: "说明", groups: [{ kind: "fixes", title: null, items: ["一项"] }] },
        en: { intro: null, groups: [{ kind: "fixes", title: "Fixes", items: ["One"] }] },
      },
    },
    { version: "0.9.0", notes: null },
  ],
};

test("a feed that was drawn looks again as it was written", () => {
  // What the file holds once the notes' HTML was drawn into it, with its stamp on it.
  const file = { ...drawNotes(written), updatedAt: "2026-12-12T00:00:00.000Z" };
  const { updatedAt: _updatedAt, ...withoutStamp } = file;

  assert.equal(JSON.stringify(undrawn(withoutStamp)), JSON.stringify(written));
});

test("a feed that was never drawn is left as it is", () => {
  assert.equal(JSON.stringify(undrawn(written)), JSON.stringify(written));
  assert.equal(undrawn(null), null);
  assert.deepEqual(undrawn({ source: {} }), { source: {} });
});
