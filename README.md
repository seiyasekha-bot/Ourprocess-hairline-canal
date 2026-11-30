# Canal — standalone embed

A single self-contained HTML file: an isometric figure of the month as a
canal. Three pieces (Research, Analyze, Design direction) wait at a shut
gate in Phase 1; hovering the gate opens it, they run on through Phase 2–4
by themselves, each leaving a marker behind in Phase 1, and they return
home the moment the pointer leaves. No build step, no server, no JS
framework — point a `<script>`-capable host at the file and it runs.

**Live preview:** https://seiyasekha-bot.github.io/Ourprocess-hairline-canal/hairline-canal-embed.html
(served straight from this repo via GitHub Pages — hover the gate to see it run)

## What's in this folder

```
hairline-canal-embed.html   ← the file to ship. Open it directly to see it work.
src/
  canal.js                  the figure's own source (isometric scene + interaction)
  canal-finish.mjs          post-build pass: pins the page to light mode, styles the
                             callout labels and Phase labels (the figure's engine
                             forbids custom text/colour in its own source, by design)
  canal-embed.mjs           post-build pass: strips the dev-only chrome (the slider,
                             the play button, the description text) and makes the
                             page fill and blend into a host container instead of
                             centering itself on its own page
tools/                      vendored copies of the Hairline engine's own build
  kernel.js                 pipeline (@lucasmarkes/hairline, MIT), only needed if
  bench.html                you want to rebuild hairline-canal-embed.html from
  build.mjs                 src/canal.js later. Not used at runtime — the engine
  LICENSE-hairline.txt       is already inlined into the shipped HTML file.
```

The engine is third-party code: `tools/LICENSE-hairline.txt` carries its
MIT license and copyright notice, which covers both the vendored files
and the copy inlined into `hairline-canal-embed.html`. Keep that notice
with the files if this is redistributed further.

**Only `hairline-canal-embed.html` is required to run this.** It is one
file with no external requests of any kind: the engine, the page shell,
and the figure's code are all inlined into it directly. Open it from
disk (`file://`) and it behaves identically to serving it from a CDN or
your own host — confirmed by loading it headlessly with no DOM/CSS
access and no network calls firing other than the page's own load.

## Integration

### Inline (recommended)

Serve the file as a static asset and drop it into the page with an
`<iframe>`, or copy its `<body>` contents directly into your markup if
your pipeline already inlines fragments. The figure sizes itself purely
from CSS — it has a fixed 5∶4 aspect ratio and otherwise fills whatever
width its container gives it, so you only need to set a width (or let it
fill its parent) and the height follows automatically.

```html
<iframe
  src="/assets/hairline-canal-embed.html"
  title="Project month: research, analysis and design direction, then four weeks of build"
  style="width: 100%; max-width: 960px; aspect-ratio: 5 / 4; border: 0; display: block;"
  loading="lazy"
></iframe>
```

To try it before wiring up your own hosting, point the iframe's `src` at
the Pages URL above — it serves the exact file in this repo.

- **Sizing:** set `width` (percentage, `max-width`, or a fixed px value)
  and `aspect-ratio: 5 / 4` on the iframe itself — that's the figure's
  native proportion, so the iframe never needs a separately-set height.
  A sensible range is **320px–960px wide**; the drawing stays legible
  down to ~280px and doesn't gain detail past ~1000px.
- **Background:** the page behind the figure is transparent
  (`background: transparent` on `<html>`/`<body>`), so it blends into
  whatever color or image sits behind the iframe in your hero section.
  The figure's own geometry is still drawn in white with grey hairline
  strokes (that's the illustration itself, unchanged) — only the empty
  page around it is see-through.
- **Interaction:** the gate responds to `pointermove`/`pointerleave`
  the moment the pointer enters it (no hover delay, no click needed), so
  it works with a mouse out of the box. It has no keyboard or touch
  equivalent beyond the browser's own synthetic hover-on-tap, which is
  the same behavior as the original dev build — nothing about that
  changed for this handoff.

### What was removed for this build

The engine's own dev harness (the page you'd see mid-development) ships
with a name tag, a read-out of the current interaction state, an
intensity slider, a theme switch, a "play" tour button, and a paragraph
of description text. `src/canal-embed.mjs` hides all of that (`display:
none`) rather than deleting it from the DOM, since the page's own script
still writes to those elements — hiding keeps that script intact and
error-free instead of requiring it to be edited. None of it is visible
in `hairline-canal-embed.html`.

The figure itself — its geometry, palette, animation timing, and
hover/leave behavior — is byte-for-byte the same as `src/canal.js`
describes; nothing in this handoff changes the illustration or the
interaction.

### Rebuilding from source

Only needed if `src/canal.js` itself changes later. Requires Node, no
npm packages:

```bash
cd src
node ../tools/build.mjs canal.js hairline-canal-embed.html
node canal-finish.mjs hairline-canal-embed.html
node canal-embed.mjs hairline-canal-embed.html
mv hairline-canal-embed.html ../hairline-canal-embed.html
```

`tools/build.mjs` inlines `tools/kernel.js` and `tools/bench.html` around
`src/canal.js` into one page; `canal-finish.mjs` and `canal-embed.mjs`
then each do one further string-level pass on that same file (light mode
+ label styling, then chrome removal + responsive/transparent layout).
Each step fails loudly if the text it expects to replace isn't there,
rather than silently producing a half-finished file.

## Verified before handoff

- No external network requests, `fetch`/`XHR`/`WebSocket` calls, or
  `<script src="...">` — everything the page needs is inlined in the one
  file.
- Dev-only elements (name tag, read-out, slider, theme switch, play
  button, description text) are hidden and inert; the script that writes
  to them still runs without error.
- The figure's container scales responsively: tested at 320px and 500px
  container widths, holding its native 5∶4 aspect ratio at both.
- The page background is transparent end-to-end (`rgba(0,0,0,0)`).
- Full interaction cycle tested headlessly: hover the gate → it opens →
  the three pieces run on by themselves and settle → pointer leaves →
  everything returns to the resting frame. Matches the pre-handoff
  build pixel-for-pixel in the rest and run poses.

## Not ready yet / for you to review

- This handoff is a **standalone HTML embed**, per the brief — it has
  **not** been converted to a React/TSX component. If a later step needs
  that, the existing `mount({stage, svg, read}, value)` function in
  `src/canal.js` can be wrapped in a `useEffect`, but that's new work,
  not part of this pass.
- Nothing here has been committed or pushed, per your instruction — this
  folder sits locally at `canal-handoff/` alongside the rest of the
  project.
