/**
 * Canal: the month as a channel, 28 days notched along the near bank, mitre gates
 * closing week one. Its three pieces wait at the shut gates; the work that follows
 * waits as dashed ghosts along weeks two to four (rest). Point at the gates: they
 * open, the far ghosts turn solid, and the three pieces run on into week two by
 * themselves, each leaving a flat marker behind in week one. When the pointer
 * leaves, it all goes back. Callouts ride the pieces. The slider is the stagger, in ms.
 */
const {
  Cam, clamp, facing, fit, poly, prism, proj, rad, rings, rrect, seg, unproj,
  tset, tval, tdone, tween, mk, pointer, put, reflect, register, disposer, solid,
} = HL;

const DAY = 7, DAYS = 28, X0 = -8, X1 = 200, BH = 7;
const FAR = [-10, 0], NEAR = [26, 36], LANE = [7, 19];
const GX = 49, MITRE = 18, OPEN = -90, CLEAR = -70, LH = 9;
// The three pieces settle in the first three slots; the slots past them hold the work that follows.
const N = 3, BL = 7, REST = [37, 21, 4.5], SLOTS = [62, 86, 110, 134, 158, 182], SETTLE = [110, 86, 62];
const NAMES = ["Design direction", "Analyze", "Research"], RISE = [24, 34, 44], MK = 1.3;
const WEEKS = [["Phase 1", 0, 49], ["Phase 2–3", 49, 147], ["Phase 4", 147, 196]];

/** A gate leaf hinged at h, swung a degrees: a thin rounded plate as two rings. */
function leaf(h, sy, a) {
  const L = (LANE[0] + 6) / Math.cos(rad(MITRE)), d = [-Math.sin(rad(a)), sy * Math.cos(rad(a))], p = [-d[1], d[0]];
  const at = (q) => ({ u: h[0] + q.u * d[0] + q.v * p[0], v: h[1] + q.u * d[1] + q.v * p[1], nu: q.nu * d[0] + q.nv * p[0], nv: q.nu * d[1] + q.nv * p[1] });
  return [rrect(0, -1, L, 1, 0.9, 4).map(at), rrect(0.5, -0.5, L - 0.5, 0.5, 0.4, 4).map(at)];
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let stag = value;

  const C = Cam(45, 0.5, 1.7);
  fit(C, [[X0 - 3, -13, -5], [X1 + 3, 39, -14], [X1 + 3, -13, 0], [X0 - 3, 39, 0], [REST[0] - 1, 13, 62]], 200, 166);
  const P = proj(C), front = facing(C);
  const prismAt = (s, x0, y0, x1, y1, z0, z1, r, b) => { const [ring, inner] = rings(x0, y0, x1, y1, r, b); put(s, prism(P, front, ring, inner, z0, z1)); return s; };
  const block = (parent, ...a) => prismAt(solid(parent), ...a);
  /** A piece at c: a hull and the crate it carries. */
  const piece = (p, c) => { prismAt(p.hull, c - BL, LANE[0], c + BL, LANE[1], 1, 4.5, 4, 1.2); prismAt(p.crate, c - 4, 9, c + 2, 17, 4.5, 8, 1.1, 0.7); };

  const g = mk("g", {}, svg);
  reflect(svg, g, P, front, rings(X0 - 3, -13, X1 + 3, 39, 4, 1.6)[0], -5, 12);

  // Back to front: plinth, far bank and its waterline, head wall.
  block(g, X0 - 3, -13, X1 + 3, 39, -5, 0, 4, 1.6);
  block(g, X0, FAR[0], X1, FAR[1], 0, BH, 3, 1.4);
  mk("path", { d: seg(P(X0 + 4, 0, 2.5), P(X1, 0, 2.5)), class: "nf lo" }, g);
  block(g, X0, 0, X0 + 4, 26, 0, BH - 1.5, 1.5, 0.8);
  // What each piece leaves in week one: a flat marker under its resting place, seen once it has moved on.
  for (const c of REST) block(g, c - 5, 10, c + 4, 16, 0, 1.4, 1.2, 0.7);

  // Pieces, far leaf, ghosts and near leaf share one layer; their order is set each frame.
  const boats = [];
  for (let k = N - 1; k >= 0; k--) { const bg = mk("g", {}, g); boats[k] = { g: bg, hull: solid(bg), crate: solid(bg), at: tween(REST[k]), drawn: NaN }; }
  const farG = mk("g", {}, g), ghostG = mk("g", {}, g), nearLG = mk("g", {}, g), farL = solid(farG), nearL = solid(nearLG);
  const ghosts = SLOTS.map((c, i) => { const q = { hull: solid(ghostG), crate: solid(ghostG), t: tween(0), on: null, keeps: i < N }; piece(q, c); return q; });
  /** A ghost is a dashed outline; solid, it is a piece like the others. */
  const solidify = (q, on) => {
    for (const s of [q.hull, q.crate]) { s.sil.setAttribute("class", on ? "sil" : "nf dash"); s.cr.setAttribute("class", on ? "nf lo" : "nf lo dash"); }
    q.on = on;
  };
  ghosts.forEach((q) => solidify(q, false));

  // Near bank and its 28 notches, a long one closing each week.
  const nearG = mk("g", {}, g);
  block(nearG, X0, NEAR[0], X1, NEAR[1], 0, BH, 3, 1.4);
  const notch = [], base = [];
  for (let d = 1; d <= DAYS; d++) {
    const x = d * DAY - DAY / 2, wk = d % 7 === 0;
    base.push(wk ? "nf" : "nf lo");
    notch.push(mk("path", { d: seg(P(x, NEAR[0] + 1.4, BH), P(x, NEAR[0] + (wk ? 7 : 4), BH)), class: base[d - 1] }, nearG));
  }

  // callouts:start: the weeks under the bank, and a label riding over each piece on a straight leader.
  // The weeks sit in the plane of the plinth's front face, so they run along the canal like the notches.
  const o = P(0, 39, -5), u = P(1, 39, -5), len = Math.hypot(u[0] - o[0], u[1] - o[1]), m = [(u[0] - o[0]) / len, (u[1] - o[1]) / len];
  for (const [w, x0, x1] of WEEKS) {
    const p = P((x0 + x1) / 2, 39, -5), t = `matrix(${m[0]} ${m[1]} 0 1 ${p[0]} ${p[1] + 9})`;
    mk("text", { x: 0, y: 0, transform: t, "text-anchor": "middle", class: "week" }, g).textContent = w;
  }
  const top = (c) => P(c - 1, 13, 8);
  // Every leader first, then every label, so a leader passing behind a label breaks at its halo.
  const calls = NAMES.map(() => ({ line: mk("path", { class: "nf callout" }, g), mark: mk("path", { class: "callout-mark" }, g) }));
  NAMES.forEach((name, k) => {
    const el = (calls[k].el = mk("text", { "text-anchor": "middle", class: "callout" }, g));
    mk("tspan", { class: "callout-num" }, el).textContent = `0${N - k}`;
    mk("tspan", { dx: 4 }, el).textContent = name;
  });
  const lead = (k, c) => {
    const t = top(c), a = [t[0], t[1] - RISE[k]], q = calls[k];
    q.line.setAttribute("d", seg(a, t));
    q.mark.setAttribute("d", poly([[a[0] - MK, a[1] - MK], [a[0] + MK, a[1] - MK], [a[0] + MK, a[1] + MK], [a[0] - MK, a[1] + MK]]));
    q.el.setAttribute("x", a[0]);
    q.el.setAttribute("y", a[1] - 4.5);
  };
  // callouts:end

  let gDrawn = NaN;
  function drawGate(a) {
    const [fr, fi] = leaf([GX, 1], 1, a), [nr, ni] = leaf([GX, 25], -1, a);
    put(farL, prism(P, front, fr, fi, 0, LH)); put(nearL, prism(P, front, nr, ni, 0, LH));
  }

  // Pieces upstream of the gate paint before both leaves; past it, after the ghosts they settle on.
  let key = "";
  function order() {
    const k = boats.map((b) => (b.drawn < GX ? 0 : 1)).join(""), up = boats.slice().reverse();
    if (k === key) return;
    key = k;
    nearG.before(...up.filter((b) => b.drawn < GX).map((b) => b.g), farG, ghostG, ...up.filter((b) => b.drawn >= GX).map((b) => b.g), nearLG);
  }

  // shut → opening → run, then, once the pointer has gone, home → shut.
  let phase = "shut";
  const gate = tween(MITRE), isOpen = () => phase === "opening" || phase === "run";

  const B = register(stage, (dt, now) => {
    const a = tval(gate, now);
    // Once the leaves clear the lane, the pieces go on by themselves, the one at the gate first.
    if (phase === "opening" && a <= CLEAR) { phase = "run"; boats.forEach((b, k) => tset(b.at, SETTLE[k], now, k * stag)); }
    let moving = !tdone(gate, now);
    boats.forEach((b, k) => {
      const x = tval(b.at, now);
      if (!tdone(b.at, now)) moving = true;
      if (x !== b.drawn) { b.drawn = x; piece(b, x); if (typeof lead === "function") lead(k, x); }
    });
    ghosts.forEach((q) => {
      const on = tval(q.t, now) > 0.5;
      if (!tdone(q.t, now)) moving = true;
      if (on !== q.on) solidify(q, on);
    });
    // The gates close only once the last piece is back upstream of them.
    if (phase === "home" && boats.every((b) => b.drawn + BL < GX - 4)) { phase = "shut"; tset(gate, MITRE, now, 0); moving = true; }
    if (a !== gDrawn) { gDrawn = a; drawGate(a); }
    order();
    return moving;
  });
  bag.add(B.unregister);

  /** The work that follows turns solid, or back to ghosts, spreading out from the gate. */
  const follow = (to, now) => ghosts.forEach((q, i) => { if (!q.keeps) tset(q.t, to, now, (i - N) * stag); });
  function openGate(now) { phase = "opening"; tset(gate, OPEN, now, 0); follow(1, now); read.textContent = "open"; }

  // One bright mark: the gates at rest and whenever they are the answer, else the day pointed at.
  let lit = -1;
  function light(d) {
    if (d === lit) return;
    if (lit > 0) notch[lit - 1].setAttribute("class", base[lit - 1]);
    if (d > 0) notch[d - 1].setAttribute("class", "nf hi");
    for (const s of [farL, nearL]) s.sil.classList.toggle("hi", d === 0);
    lit = d;
  }
  light(0);

  /** Rule 01: everything is picked on the ground plane, which never moves. */
  function hit([sx, sy]) {
    const [x, y] = unproj(C, sx, sy, 4);
    if (y < -14 || y > 40 || x < X0 - 4 || x > X1 + 4) return null;
    return Math.abs(x - (GX - 2)) <= 4.5 && y > -2 && y < 28 ? "gate" : x;
  }

  /** No pointer any more: the pieces float back to the start, the one nearest the gate first. */
  function goHome() {
    const now = performance.now();
    if (isOpen()) { phase = "home"; boats.forEach((b, k) => tset(b.at, REST[k], now, (N - 1 - k) * stag)); follow(0, now); }
    light(0); read.textContent = "rest";
  }

  function point(p) {
    const h = hit(p);
    if (h === null) {
      light(0); read.textContent = isOpen() ? "open" : "rest";
    } else if (h === "gate") {
      if (!isOpen()) openGate(performance.now());
      light(0); read.textContent = "open";
    } else {
      const d = clamp(Math.floor(h / DAY) + 1, 1, DAYS);
      if (!isOpen() && h > GX + 3) { light(0); read.textContent = "gate"; }
      else { light(d); read.textContent = `day ${d}`; }
    }
    B.wake();
  }

  bag.add(pointer(stage, { move: point, leave: () => { goHome(); B.wake(); } }));
  bag.add(() => svg.replaceChildren());

  return { set: (v) => { stag = v; }, destroy: bag.dispose };
}

hairline({
  name: "canal",
  means: "The month as a canal: week one's work waits at the lock; point at the gates and it runs on into the month by itself.",
  rules: [1, 2, 5, 8],
  range: [20, 60, 120],
  tour: [[231, 189], [141, 144], [282, 214], null],
  mount,
});
