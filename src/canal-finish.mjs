#!/usr/bin/env node
/**
 * Finishes hairline-canal.html after Hairline's build.mjs has made it:
 * removes dark mode and the theme switch, and styles the drafting callouts
 * (black names, grey numbers and leaders, a black square marker) and the
 * week labels under the bank. Hairline's own validator rejects these on purpose
 * (rule 10, no words; rule 04, no colour of the figure's own), so this runs
 * after it, as a separate step.
 *
 *   node ~/.claude/skills/hairline-create/build.mjs canal.js && node canal-finish.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";

const file = process.argv[2] ?? "hairline-canal.html";
let page = readFileSync(file, "utf8");

const swaps = [
  ['<html lang="en">', '<html lang="en" data-theme="light">'],
  // no dark mode at all: drop the page's dark rules, ignore ?theme=dark, and pin the figure's palette to light
  [`  @media (prefers-color-scheme: dark) {
    :root:not([data-theme="light"]) { color-scheme: dark; --ground: #08090a; --ink: #d0d6e0; --muted: #8a8c95; --line: #29292d; }
  }
  :root[data-theme="dark"] { color-scheme: dark; --ground: #08090a; --ink: #d0d6e0; --muted: #8a8c95; --line: #29292d; }
`, `  :root, :root[data-theme] { color-scheme: light !important; --hairline-plate: #ffffff; --hairline-hi: #232327; --hairline-edge: #a4a4ac; --hairline-mid: #c3c3c9; --hairline-lo: #e0e0e4; }
`],
  ['if (["light", "dark"].includes(params.get("theme"))) root.dataset.theme = params.get("theme");', 'root.dataset.theme = "light";'],
  ['<span class="label">theme</span>', '<span class="label" hidden>theme</span>'],
  ['<button id="theme" type="button"', '<button id="theme" type="button" hidden'],
  ["</style>", `  [data-hairline] > svg .callout { stroke: #a4a4ac; }
  [data-hairline] > svg .callout-mark { fill: #18181b; stroke: none; }
  [data-hairline] > svg text.callout { fill: #18181b; stroke: #ffffff; stroke-width: 3px; stroke-linejoin: round; paint-order: stroke; vector-effect: none; font: 400 6.9px/1 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; letter-spacing: 0.02em; }
  [data-hairline] > svg text.callout .callout-num { fill: #6f6f78; }
  [data-hairline] > svg text.week { fill: #6f6f78; stroke: none; font: 400 6.2px/1 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; letter-spacing: 0.02em; }
</style>`],
];
for (const [from, to] of swaps) {
  if (page.includes(to)) continue;
  if (!page.includes(from)) throw new Error(`canal-finish: could not find ${from}`);
  page = page.replace(from, to);
}
writeFileSync(file, page);
console.log(`finished ${file}: light only, callouts styled`);
