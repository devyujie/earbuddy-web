/**
 * The shape of what scripts/sync-releases.mjs writes, with nothing more in it.
 *
 * The releases file changes hands twice: the sync writes the app's changelog and releases into it as they are,
 * and scripts/render-notes.mjs then draws the notes' HTML into it, beside the Markdown. Whether the app has
 * changed is for the first to say from what the first writes: if it compared the file as it found it, the HTML
 * would read as a change each time, and every run would write the file — and commit it — again.
 */

/**
 * The feed without the HTML of its notes, in the order the sync writes its keys.
 *
 * @param {unknown} feed
 * @returns {unknown} The feed as it was written by the sync; the same value if it holds no releases.
 */
export function undrawn(feed) {
  if (!feed || typeof feed !== "object" || !Array.isArray(/** @type {any} */ (feed).releases))
    return feed;
  return {
    .../** @type {Record<string, unknown>} */ (feed),
    releases: /** @type {any[]} */ (/** @type {any} */ (feed).releases).map((release) => {
      if (!release?.notes) return release;
      const notes = Object.fromEntries(
        Object.entries(
          /** @type {Record<string, { intro: string | null, groups: { kind: string, title: string | null, items: string[] }[] }>} */ (
            release.notes
          ),
        ).map(([language, written]) => [
          language,
          {
            intro: written.intro,
            groups: written.groups.map((group) => ({
              kind: group.kind,
              title: group.title,
              items: group.items,
            })),
          },
        ]),
      );
      return { ...release, notes };
    }),
  };
}
