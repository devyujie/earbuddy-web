/**
 * Parses EarBuddy's CHANGELOG.md into structured releases.
 *
 * The file follows Keep a Changelog. Each version is introduced by `## [1.2.1] - 2026-12-09` and holds one
 * `<!-- zh -->` block followed by one `<!-- en -->` block. Inside a block, `### Group` headings separate the
 * `- ` entries; text before the first heading is the version's introduction. Version 1.0.0, for one, lists its
 * entries without any group heading.
 */

/** Lower-case group titles as the changelog writes them, mapped to a stable key for icons and ordering. */
const GROUP_KINDS = new Map([
  ["新增功能", "features"],
  ["体验优化", "improvements"],
  ["问题修复", "fixes"],
  ["其他变更", "chores"],
  ["new features", "features"],
  ["added", "features"],
  ["improvements", "improvements"],
  ["changed", "improvements"],
  ["bug fixes", "fixes"],
  ["fixed", "fixes"],
  ["security", "fixes"],
  ["chores", "chores"],
  ["removed", "chores"],
  ["deprecated", "chores"],
]);

const VERSION_HEADING = /^#{2,3}\s*\[([^\]]+)\]\s*(?:-\s*(\d{4}-\d{2}-\d{2}))?\s*$/;
const GROUP_HEADING = /^#{3,6}\s+(.+?)\s*#*\s*$/;
const ITEM = /^\s*[-*+]\s+(.*)$/;
const LANGUAGE_MARKER = /^\s*<!--\s*(zh|en)\s*-->\s*$/i;
const FENCE = /^\s*(`{3,}|~{3,})/;
const SKIPPABLE = [/^\s*<!--.*-->\s*$/, /^\s*\[[^\]]+\]:\s+\S+/];

/**
 * One `### Heading` and the entries under it. `kind` is a stable key for icons and ordering; `title` stays as
 * the changelog wrote it, so the site can print it.
 *
 * @typedef {{ kind: string, title: string | null, items: string[] }} Group
 */

/**
 * One language's part of a version.
 *
 * @typedef {{ intro: string | null, groups: Group[] }} Notes
 */

const CJK_EDGE =
  /(?:[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}，。、；：！？“”‘’（）《》]$)|(?:^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}，。、；：！？”’）》])/u;

/**
 * Joins the lines an entry was wrapped over, and its words, so JSX can wrap it the way the source was
 * written. Two Chinese sentences broken over two lines meet without a space, as they were printed. A part
 * that starts with a newline is a code block and is kept exactly as it was indented.
 *
 * @param {string[]} parts
 */
const collapse = (parts) => {
  /** @type {string} */
  let text = "";
  for (const raw of parts) {
    const verbatim = raw.startsWith("\n");
    const part = verbatim ? raw : raw.trim();
    if (!part.trim()) continue;
    if (!text) text = part;
    else if (!verbatim && !CJK_EDGE.test(`${text.slice(-1)}${part[0]}`)) text += ` ${part}`;
    else text += part;
  }
  return text;
};

/**
 * Reads one language block: `{ intro, groups }`, where each group is `{ kind, title, items }`. A group whose
 * entries sit under no heading gets the title `null`.
 *
 * @param {string[]} lines
 * @returns {Notes}
 */
function parseNotes(lines) {
  /** @type {string[]} */
  const intro = [];
  /** @type {Group[]} */
  const groups = [];
  /** @type {Group | null} */
  let group = null;
  /** @type {string[] | null} */
  let item = null;
  /** @type {string[] | null} */
  let code = null;

  const closeItem = () => {
    if (item && group) group.items.push(collapse(item));
    item = null;
  };

  for (const line of lines) {
    if (code) {
      // The next fence marker closes the block: an opening marker is the only one that carries extra text.
      if (FENCE.test(line)) {
        item?.push(`\n${code.slice(1).join("\n")}`);
        code = null;
      } else {
        code.push(line);
      }
      continue;
    }
    if (FENCE.test(line)) {
      // A block belongs to the entry it sits under, opened or not.
      if (!item) {
        if (!group) group = openGroup(groups, null);
        item = [];
      }
      code = [line];
      continue;
    }
    const heading = GROUP_HEADING.exec(line);
    if (heading) {
      closeItem();
      group = openGroup(groups, heading[1]);
      continue;
    }
    const entry = ITEM.exec(line);
    if (entry) {
      closeItem();
      if (!group) group = openGroup(groups, null);
      item = [entry[1]];
      continue;
    }
    if (!line.trim() || SKIPPABLE.some((pattern) => pattern.test(line))) {
      closeItem();
      continue;
    }
    if (item) item.push(line);
    else intro.push(line);
  }
  // A block left open at the end of the changelog still belongs to its entry.
  if (code) item?.push(`\n${code.slice(1).join("\n")}`);
  closeItem();

  return { intro: collapse(intro) || null, groups };
}

/**
 * @param {Group[]} groups
 * @param {string | null} title
 */
function openGroup(groups, title) {
  const kind = title === null ? "other" : (GROUP_KINDS.get(title.toLowerCase()) ?? "other");
  const group = { kind, title, items: [] };
  groups.push(group);
  return group;
}

/**
 * @param {string} markdown The changelog's full text.
 * @returns {{ version: string, date: string | null, notes: Record<string, Notes> }[]}
 */
export function parseChangelog(markdown) {
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");

  /** @type {{ version: string, line: number, date: string | null }[]} */
  const headings = [];
  let fenced = false;
  lines.forEach((line, index) => {
    if (FENCE.test(line)) fenced = !fenced;
    if (fenced) return;
    const match = VERSION_HEADING.exec(line);
    if (match) headings.push({ version: match[1].trim(), date: match[2] ?? null, line: index });
  });

  return headings.map((heading, index) => {
    const body = lines.slice(heading.line + 1, headings[index + 1]?.line ?? lines.length);
    /** @type {Record<string, Notes>} */
    const notes = {};

    /** @type {string | null} */
    let language = null;
    /** @type {string[]} */
    let buffer = [];
    const flush = () => {
      if (language && buffer.length) notes[language] = parseNotes(buffer);
    };
    for (const line of body) {
      const marker = LANGUAGE_MARKER.exec(line);
      if (marker) {
        flush();
        language = marker[1].toLowerCase();
        buffer = [];
      } else if (language) {
        buffer.push(line);
      }
    }
    flush();
    // A version written in one language only, or without the markers, is kept under "und" (undetermined).
    if (!language) notes.und = parseNotes(body);

    for (const key of Object.keys(notes)) if (isEmptyNotes(notes[key])) delete notes[key];

    return { version: heading.version, date: heading.date, notes };
  });
}

/** @param {Notes} note */
function isEmptyNotes(note) {
  return !note.intro && note.groups.every((group) => group.items.length === 0);
}
