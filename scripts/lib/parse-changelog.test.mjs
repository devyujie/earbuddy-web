import assert from "node:assert/strict";
import test from "node:test";

import { parseChangelog } from "./parse-changelog.mjs";

const sample = `# 更新日志 · Changelog

每个版本先列中文、再列英文。

## [Unreleased]

<!-- zh -->

### 其他变更

- 功能建议的表单里，“截图或草图”改成必填。

<!-- en -->

### Chores

- In the feature proposal form, the screenshot is required.

## [1.2.1] - 2026-12-09

<!-- zh -->

### 新增功能

- 设置里新增“时间格式”：跟随系统、12 小时制、24 小时制。
- 设备页每一行的“查看详情”打开一个弹窗，
  里面写着设备节点。

### 问题修复

- “上次连接”的时间晚 8 小时。

<!-- en -->

### New Features

- A “Time format” setting: as the system counts the hours, 12-hour or 24-hour.

### Bug Fixes

- “Last connected” was eight hours late.

[1.2.1]: https://github.com/devyujie/earbuddy/compare/v1.2.0...v1.2.1

## [1.0.0] - 2026-12-04

<!-- zh -->

首个可用版本。
- 一个 \`code\` 示例。
    - 缩进的续行 hello

<!-- en -->

The first usable release.
- A tray icon.
`;

test("finds every version with its date", () => {
  const releases = parseChangelog(sample);
  assert.deepEqual(
    releases.map(({ version, date }) => [version, date]),
    [
      ["Unreleased", null],
      ["1.2.1", "2026-12-09"],
      ["1.0.0", "2026-12-04"],
    ],
  );
});

test("keeps the Chinese and English notes apart", () => {
  const [, release] = parseChangelog(sample);
  assert.deepEqual(Object.keys(release.notes).toSorted(), ["en", "zh"]);
  assert.equal(release.notes.zh.groups[0].title, "新增功能");
  assert.equal(release.notes.zh.groups[0].kind, "features");
  assert.equal(release.notes.en.groups[1].title, "Bug Fixes");
  assert.equal(release.notes.en.groups[1].kind, "fixes");
});

test("joins an entry's continuation lines into one note", () => {
  const [, release] = parseChangelog(sample);
  assert.equal(
    release.notes.zh.groups[0].items[1],
    "设备页每一行的“查看详情”打开一个弹窗，里面写着设备节点。",
  );
  assert.equal(
    release.notes.en.groups[0].items[0],
    "A “Time format” setting: as the system counts the hours, 12-hour or 24-hour.",
  );
});

test("keeps the introductions and the entries that sit under no heading", () => {
  const [, , first] = parseChangelog(sample);
  assert.equal(first.notes.zh.intro, "首个可用版本。");
  assert.equal(first.notes.zh.groups[0].title, null);
  assert.equal(first.notes.zh.groups[0].kind, "other");
  assert.equal(first.notes.zh.groups[0].items[0], "一个 `code` 示例。");
  assert.deepEqual(first.notes.en.intro, "The first usable release.");
  assert.deepEqual(first.notes.en.groups[0].items, ["A tray icon."]);
});

test("skips link references and comments", () => {
  const [, release] = parseChangelog(sample);
  const everything = release.notes.en.groups.flatMap((group) => group.items);
  assert.equal(everything.join(" ").includes("compare"), false);
});

test("keeps a code block inside its entry, even one the file never closes", () => {
  const markdown = [
    "## [2.0.0] - 2027-01-01",
    "<!-- zh -->",
    "### 新增功能",
    "- 新的东西：",
    "  ```js",
    "  npm i",
  ].join("\n");
  const [{ notes }] = parseChangelog(markdown);
  assert.deepEqual(notes.zh.groups[0].items, ["新的东西：\n  npm i"]);
});

test("copes with CRLF line endings and an empty changelog", () => {
  assert.equal(parseChangelog("").length, 0);
  const crlf = parseChangelog(
    "## [1.0.0] - 2026-12-04\r\n<!-- zh -->\r\n\r\n### 新增功能\r\n\r\n- A\r\n",
  );
  assert.equal(crlf[0].notes.zh.groups[0].items[0], "A");
});

test("reads a version that has no language markers as one undetermined language", () => {
  const [{ notes }] = parseChangelog("## [0.9.0] - 2026-11-01\n\nFirst beta.\n\n- One entry.\n");
  assert.deepEqual(Object.keys(notes), ["und"]);
  assert.equal(notes.und.intro, "First beta.");
  assert.equal(notes.und.groups[0].items[0], "One entry.");
});
