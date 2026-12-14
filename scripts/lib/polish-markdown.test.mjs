import assert from "node:assert/strict";
import test from "node:test";

import { polishMarkdown } from "./polish-markdown.mjs";

/** What markstream-react 2.0.35 prints for a two-entry list, as it printed it. */
const RENDERED =
  '<div class="markstream-react markdown-renderer"><div class="node-slot" data-node-index="0" data-node-type="list">' +
  '<div class="node-content"><ul class="list-node my-5 pl-[calc(13/8*1em)] list-disc max-lg:my-[calc(4/3*1em)] max-lg:pl-[calc(14/9*1em)]">' +
  '<li class="list-item pl-1.5 my-2" dir="auto"><p dir="auto" class="paragraph-node">' +
  '<span class="text-node whitespace-pre-wrap break-words">A </span><strong class="strong-node">' +
  '<span class="text-node whitespace-pre-wrap break-words">bold</span></strong>' +
  '<span class="text-node whitespace-pre-wrap break-words"> word, </span>' +
  '<code class="inline-code inline text-[85%] px-1 py-0.5 rounded font-mono bg-[hsl(var(--secondary))] whitespace-normal break-words max-w-full">code</code>' +
  '<span class="text-node whitespace-pre-wrap break-words">, a </span>' +
  '<a class="link-node" href="https://example.com/a?b=1" title="https://example.com/a?b=1" aria-label="Link: https://example.com/a?b=1" target="_blank" rel="noopener noreferrer" style="--link-color:#0366d6;--underline-height:2px">' +
  '<span class="text-node whitespace-pre-wrap break-words">link</span></a><span class="text-node whitespace-pre-wrap break-words">.</span>' +
  "</p></li></ul></div></div></div>";

const POLISHED =
  '<div class="ms"><div class="node-slot" data-node-index="0" data-node-type="list"><div class="node-content">' +
  '<ul class="ms-list"><li><p>A <strong>bold</strong> word, <code class="ms-code">code</code>, a ' +
  '<a class="ms-link" href="https://example.com/a?b=1" target="_blank" rel="noopener noreferrer">link</a>.</p></li></ul></div></div></div>';

test("turns the renderer's chat markup into the site's", () => {
  assert.equal(polishMarkdown(RENDERED), POLISHED);
});

test("keeps an address with every kind of character the changelog could link to, and opens it in a new tab", () => {
  assert.equal(
    polishMarkdown(
      '<ul class="list-node my-5"><li class="list-item pl-1.5" dir="auto" value="1"><p dir="auto" class="paragraph-node">' +
        '<a class="link-node" href="https://github.com/devyujie/earbuddy/compare/v1.2.0...v1.2.1" title="t" target="_blank" rel="noopener noreferrer" style="--x:1">' +
        '<span class="text-node whitespace-pre-wrap break-words">compare</span></a></p></li></ul>',
    ),
    '<ul class="ms-list"><li><p><a class="ms-link" href="https://github.com/devyujie/earbuddy/compare/v1.2.0...v1.2.1" target="_blank" rel="noopener noreferrer">compare</a></p></li></ul>',
  );
});

test("leaves what it does not know about alone", () => {
  const other =
    '<div class="table-node-wrapper" data-index-key="k"><table class="my-8 text-sm table-node"><tbody><tr><td dir="auto">1</td></tr></tbody></table></div>';
  assert.equal(polishMarkdown(other), other.replace(' dir="auto"', ""));
});

test("restyles a number for each ordered list, a class for each heading", () => {
  assert.equal(
    polishMarkdown(
      '<ol class="list-node my-5 pl-[calc(13/8*1em)] list-decimal"><li class="list-item pl-1.5 my-2" dir="auto" value="3">x</li></ol>',
    ),
    '<ol class="ms-list"><li>x</li></ol>',
  );
  assert.equal(
    polishMarkdown('<h2 dir="auto" class="heading-node font-semibold heading-2">Title</h2>'),
    '<h2 class="ms-h2">Title</h2>',
  );
});
