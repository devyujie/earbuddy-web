#!/usr/bin/env node
/**
 * Measures the contrast of each text the site puts on each surface it puts it on, in both appearances, from
 * the colours as they are written in src/styles/index.css.
 *
 * The floor is 4.5:1 for every pair, the standard the site holds itself to (the Apple design skill's web
 * track), which is stricter than Apple's own floor of 3:1 for text that is large or bold.
 *
 *   node scripts/check-contrast.mjs
 *
 * Prints every pair with its ratio, and exits with 1 if any is under the floor.
 */

import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const CSS = fileURLToPath(new URL("../src/styles/index.css", import.meta.url));
const FLOOR = 4.5;

const css = (await readFile(CSS, "utf8")).replaceAll("\r\n", "\n");

/**
 * The custom properties a rule sets, by a beginning of its selector.
 *
 * @param {string} opens
 * @returns {Record<string, string>}
 */
function declarations(opens) {
  const start = css.indexOf(opens);
  if (start === -1) throw new Error(`No rule in the stylesheet starts with "${opens}".`);
  const body = css.slice(css.indexOf("{", start) + 1, css.indexOf("\n}\n", start));
  /** @type {Record<string, string>} */
  const values = {};
  for (const [, name, value] of body.matchAll(/^\s*--([\w-]+):\s*([^;]+);/gm))
    values[name] = value.trim();
  return values;
}

const light = declarations(":root {");
const dark = declarations(":root.dark,");
/** Every stop of the download band's gradient: the text on it has to read on the lightest. */
const band = [
  ...(css.match(/\.download-band\s*\{[^}]*\}/)?.[0].matchAll(/#[0-9a-f]{6}/gi) ?? []),
].map(([hex]) => hex);

/**
 * A colour as [red, green, blue, alpha]: `#rgb`, `#rrggbb`, `rgb(r g b)` or `rgba(r, g, b, a)`, following any
 * number of `var(--name)` back to where it is written.
 *
 * @param {string} value
 * @param {Record<string, string>} tokens
 * @returns {[number, number, number, number]}
 */
function colourOf(value, tokens) {
  let current = value;
  for (let depth = 0; depth < 8 && current.startsWith("var(--"); depth++) {
    const next = tokens[current.slice(7, -1)];
    if (next === undefined) throw new Error(`"${value}" names ${current}, which no rule sets.`);
    current = next;
  }
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(current);
  if (hex) {
    const digits =
      hex[1].length === 3 ? [...hex[1]].map((digit) => digit + digit).join("") : hex[1];
    const [red, green, blue] = [0, 2, 4].map((at) => Number.parseInt(digits.slice(at, at + 2), 16));
    return [red, green, blue, 1];
  }
  const functional =
    /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)$/i.exec(current);
  if (functional) {
    return [
      Number(functional[1]),
      Number(functional[2]),
      Number(functional[3]),
      Number(functional[4] ?? 1),
    ];
  }
  throw new Error(`Cannot read the colour "${value}".`);
}

/** @param {[number, number, number, number]} over @param {[number, number, number, number]} under */
/** A colour laid over an opaque one, as the browser lays it. @param {[number, number, number, number]} over @param {[number, number, number, number]} under @returns {[number, number, number, number]} */
const blended = ([r, g, b, alpha], [ur, ug, ub]) => {
  const rest = 1 - alpha;
  return [r * alpha + ur * rest, g * alpha + ug * rest, b * alpha + ub * rest, 1];
};

/** @param {[number, number, number, number]} colour */
const luminance = ([r, g, b]) =>
  [r, g, b]
    .map((channel) => {
      const value = channel / 255;
      return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    })
    .reduce((total, value, at) => total + value * [0.2126, 0.7152, 0.0722][at], 0);

/** @param {[number, number, number, number]} first @param {[number, number, number, number]} second */
const contrast = (first, second) => {
  const [high, low] = [luminance(first), luminance(second)].toSorted((a, b) => b - a);
  return (high + 0.05) / (low + 0.05);
};

const SURFACES = ["bg", "bg-grouped", "bg-cell", "bg-elevated"];

/**
 * The texts, and what each sits on. A colour written out rather than named is written out that way in the
 * stylesheet too, as the white on the download band is.
 *
 * @type {{ ink: string, on: string[] | "band" | "card", what: string }[]}
 */
const TEXTS = [
  { ink: "label", on: SURFACES, what: "text" },
  { ink: "label-2", on: SURFACES, what: "text, its second weight" },
  { ink: "accent-text", on: SURFACES, what: "links and eyebrows" },
  { ink: "charge-text", on: SURFACES, what: "a charge, said as a status" },
  { ink: "warn-text", on: SURFACES, what: "a warning, said as a status" },
  { ink: "fix", on: SURFACES, what: "a fix, said as a status" },
  { ink: "#ffffff", on: ["accent-fill"], what: "the label of the link that skips to the content" },
  { ink: "button-ink", on: ["button-body"], what: "the label of the download button" },
  { ink: "#ffffff", on: "band", what: "the text of the download band" },
  { ink: "rgba(255,255,255,0.9)", on: "band", what: "fine print on the download band" },
  {
    ink: "rgba(255,255,255,0.8)",
    on: "band",
    what: "the lead and the small print on the download band",
  },
  {
    ink: "rgba(255,255,255,0.75)",
    on: "band",
    what: "the fine print on the download band",
  },
  // The band's card of details: the band with a tenth of white laid over it.
  { ink: "#ffffff", on: "card", what: "the details on the download band" },
  { ink: "rgba(255,255,255,0.9)", on: "card", what: "the names of the details, and their asides" },
  // A tab of the tray demonstration that is not the chosen one: its name over the track, over the page beneath.
  { ink: "label-2", on: ["fill-2 over bg-grouped"], what: "a choice not taken" },
];

/** The band under its card: one stop with white laid over it. @param {[number, number, number, number]} stop */
const carded = (stop) => blended([255, 255, 255, 0.1], stop);

/**
 * A surface as it ends up. A translucent one is written `fill-2 over bg-grouped`: its colour laid over the
 * surface beneath it.
 *
 * @param {string} surface
 * @param {Record<string, string>} tokens
 * @returns {[number, number, number, number]}
 */
function groundOf(surface, tokens) {
  const over = surface.indexOf(" over ");
  const name = over === -1 ? surface : surface.slice(0, over);
  const colour = colourOf(tokens[name] ?? name, tokens);
  return blended(
    colour,
    over === -1 ? [255, 255, 255, 1] : groundOf(surface.slice(over + 6), tokens),
  );
}

/** @type {string[]} */
const failures = [];
let checked = 0;

for (const [appearance, tokens] of /** @type {[string, Record<string, string>][]} */ ([
  ["light", light],
  ["dark", dark],
])) {
  console.log(`\n${appearance}`);
  for (const { ink, on, what } of TEXTS) {
    const front = colourOf(tokens[ink] ?? ink, tokens);
    /** @type {[string, [number, number, number, number]][]} */
    const grounds =
      on === "band"
        ? band.map((hex) => [hex, colourOf(hex, tokens)])
        : on === "card"
          ? band.map((hex) => [`${hex} under the card`, carded(colourOf(hex, tokens))])
          : on.map((name) => [name, groundOf(name, tokens)]);
    for (const [surface, ground] of grounds) {
      const ratio = contrast(blended(front, ground), ground);
      checked++;
      const holds = ratio >= FLOOR;
      console.log(
        `  ${holds ? "ok  " : "LOW "} ${ratio.toFixed(2).padStart(5)}:1  ${`${ink} on ${surface}`.padEnd(40)} ${what}`,
      );
      if (!holds) {
        failures.push(
          `${appearance}: ${ink} on ${surface} is ${ratio.toFixed(2)}:1, under ${FLOOR}:1 (${what})`,
        );
      }
    }
  }
}

console.log(`\n${checked} pairs, ${failures.length} under ${FLOOR}:1.`);
for (const failure of failures) console.log(`  ${failure}`);
if (failures.length > 0) process.exitCode = 1;
