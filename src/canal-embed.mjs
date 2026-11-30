#!/usr/bin/env node
/**
 * Finishes an embed build on top of canal-finish.mjs's output: strips the
 * bench's dev chrome (name/read tags, the intensity/theme/play controls, the
 * means/rules/error text) without touching the DOM nodes the bench script
 * still references, drops the full-viewport dev layout for one that scales
 * inside a host container, and makes the page background transparent so it
 * blends into the host section. Touches CSS and layout only — no change to
 * canal.js, canal-finish.mjs's output, or any script.
 *
 *   node build.mjs canal.js && node canal-finish.mjs && node canal-embed.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";

const file = process.argv[2] ?? "hairline-canal.html";
let page = readFileSync(file, "utf8");

const swaps = [
  // full-viewport dev layout -> fills whatever box the host gives it, no gutter
  [`  body {
    margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px 16px;
    background: var(--ground); color: var(--ink);
    font: 13px/1.5 ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; -webkit-font-smoothing: antialiased;
  }
  main { width: 100%; max-width: 640px; }
  .plate { position: relative; border: 1px solid var(--line); border-radius: 14px; overflow: hidden; }
`, `  body {
    margin: 0; min-height: 0; display: block; padding: 0;
    background: transparent; color: var(--ink);
    font: 13px/1.5 ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; -webkit-font-smoothing: antialiased;
  }
  main { width: 100%; max-width: none; margin: 0; }
  .plate { position: relative; border: 0; border-radius: 0; overflow: visible; }
`],
  // the dev chrome stays in the DOM (the bench script still writes to it) but renders nowhere
  ["</style>", `  .tag, .controls, #means, #rules, #error { display: none !important; }
</style>`],
];
for (const [from, to] of swaps) {
  if (page.includes(to)) continue;
  if (!page.includes(from)) throw new Error(`canal-embed: could not find ${from}`);
  page = page.replace(from, to);
}
writeFileSync(file, page);
console.log(`finished ${file}: embed chrome stripped, transparent + responsive`);
