// The shortest way between two places of the map for each hero: the heights drawn in terrain.js as a grid, who may climb
// what, and the search (walk, climb, jump pads, portals; anyone can drop down).
"use strict";

const LAND = {
  cell: 1.5, // m of each square of the grid the ways are looked for on
  step: 1.5, // m anyone gets up with a normal jump
  wide: 5, // m a way up is wide
  pad: 3, // m around a jump pad that count as being on it
  fly: 25, // m/s in the air from a jump pad
  rise: 10, // m/s of a climb
  portal: 18, // m around the core from which a hero takes one of the team's portals
  through: 3, // s to go through it
  shot: 8, // times longer a metre under an enemy tower counts: a way around is taken when there is one
  see: 2, // m something must be higher than both to hide one from the other
};
// What each hero climbs alone: metres (estimates), the ability that does it (none = its own jump, always ready), and
// the seconds it takes before leaving the ground. Anyone else goes by the ways up.
const CLIMBS = {
  caleo: { h: 8 },
  nitro: { h: 25, s: 0, cd: 10 },
  artheya: { h: 20, s: 0 },
  "daniel-slater": { h: 30, s: 1 },
  nemesis: { h: 18, s: 0, wait: 2 },
  hbv: { h: 10, s: 1 },
  "cel-george-smith": { h: 8, s: 0 },
};
/** A hero's climb: {h, key (its ability's recharge), cd, wait, name}. */
function climbOf(hero, sl) {
  const c = CLIMBS[hero] || {};
  const h = TR.up[hero] ?? c.h ?? 0;
  if (c.s == null) return { h, key: null, cd: 0, wait: 0, name: null };
  const skill = W.heroes[hero].skills[c.s];
  const p = (skill.params || []).find((x) => x.n && /recarga|cooldown/i.test(x.n.pt));
  const cd = c.cd ?? (p ? (Array.isArray(p.v) ? p.v[sl - 1] : p.v) : 10);
  return { h, key: "s" + c.s, cd, wait: c.wait || 0, name: skill.name };
}

// ------------------------------------------------------------------ the grid

const inside = (pts, x, y) => {
  let on = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [a, b] = [pts[i], pts[j]];
    if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) on = !on;
  }
  return on;
};
const landSize = (p) => Math.abs(p.reduce((a, q, i) => a + q[0] * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * q[1], 0)) / 2;

let LANDED = null;
/** A list of heights as a grid in metres: {n, m (squares), c (their size), H (height), R (way up), links (jump pads)}. */
function gridOf(items, size, key) {
  const c = LAND.cell;
  const n = Math.ceil(size.w / c),
    m = Math.ceil(size.h / c);
  const H = new Float32Array(n * m),
    R = new Uint8Array(n * m);
  const at = (p) => [p[0] * size.w, p[1] * size.h];
  const span = (a, b, top) => [a, b].map((v) => clamp(Math.floor(v / c), 0, top - 1));
  // areas, from the biggest to the smallest: the one inside counts
  for (const x of items.filter((x) => x.k === "area").sort((a, b) => landSize(b.p) - landSize(a.p))) {
    const p = x.p.map(at);
    const [x0, x1] = span(Math.min(...p.map((q) => q[0])), Math.max(...p.map((q) => q[0])), n);
    const [y0, y1] = span(Math.min(...p.map((q) => q[1])), Math.max(...p.map((q) => q[1])), m);
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) if (inside(p, (i + 0.5) * c, (j + 0.5) * c)) H[j * n + i] = x.h;
  }
  const ground = H.slice();
  /** Every square within r metres of the line a–b. */
  const near = (a, b, r, fn) => {
    const [x0, x1] = span(Math.min(a[0], b[0]) - r, Math.max(a[0], b[0]) + r, n);
    const [y0, y1] = span(Math.min(a[1], b[1]) - r, Math.max(a[1], b[1]) + r, m);
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
    const L2 = dx * dx + dy * dy || 1e-9;
    for (let j = y0; j <= y1; j++)
      for (let i = x0; i <= x1; i++) {
        const [px, py] = [(i + 0.5) * c, (j + 0.5) * c];
        const k = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / L2, 0, 1);
        if (Math.hypot(px - a[0] - dx * k, py - a[1] - dy * k) <= r) fn(j * n + i);
      }
  };
  // walls stand on the ground under them, wide enough to have no gaps
  for (const x of items)
    if (x.k === "wall") {
      const p = x.p.map(at);
      for (let i = 1; i < p.length; i++) near(p[i - 1], p[i], c * 0.8, (q) => (H[q] = Math.max(H[q], x.h == null ? Infinity : ground[q] + x.h)));
    }
  for (const x of items)
    if (x.k === "climb")
      near(at(x.p[0]), at(x.p[1]), LAND.wide / 2, (q) => {
        R[q] = 1;
        H[q] = ground[q];
      });
  const links = items.filter((x) => x.k === "jump").map((x) => ({ a: at(x.p[0]), b: at(x.p[1]), r: LAND.pad, t: 0.5 + apart(at(x.p[0]), at(x.p[1])) / LAND.fly }));
  return { key, n, m, c, H, R, links };
}
/** The map's heights of now, or null when there are none. */
function landNow(size) {
  const items = terrainNow();
  if (!items.length) return null;
  const key = TR.v + "|" + size.w + "|" + size.h;
  if (!LANDED || LANDED.key !== key) LANDED = gridOf(items, size, key);
  return LANDED;
}
const cellAt = (g, p) => clamp(Math.floor(p[1] / g.c), 0, g.m - 1) * g.n + clamp(Math.floor(p[0] / g.c), 0, g.n - 1);
const cellMid = (g, q) => [((q % g.n) + 0.5) * g.c, (Math.floor(q / g.n) + 0.5) * g.c];

/** The squares a straight line goes through, in order. */
function lineCells(g, a, b) {
  const out = [];
  const steps = Math.max(Math.ceil(apart(a, b) / (g.c * 0.45)), 1);
  for (let i = 0; i <= steps; i++) {
    const q = cellAt(g, [a[0] + ((b[0] - a[0]) * i) / steps, a[1] + ((b[1] - a[1]) * i) / steps]);
    if (out[out.length - 1] !== q) out.push(q);
  }
  return out;
}
/** Can anyone walk from a square to the one beside it? Down always, up a step, and more than that only on a way up. */
const easy = (g, a, b) => g.H[b] !== Infinity && (g.H[b] - g.H[a] <= LAND.step || (!!g.R[a] && !!g.R[b]));
/** The same from square to square through a corner: both beside it must be free too. */
function stepOk(g, a, b) {
  if (!easy(g, a, b)) return false;
  const [ax, bx] = [a % g.n, b % g.n];
  const [ay, by] = [Math.floor(a / g.n), Math.floor(b / g.n)];
  return ax === bx || ay === by || (easy(g, a, ay * g.n + bx) && easy(g, a, by * g.n + ax));
}
/** Is a straight walk possible, without climbing? */
function clearWalk(g, a, b) {
  const l = lineCells(g, a, b);
  for (let i = 1; i < l.length; i++) if (!stepOk(g, l[i - 1], l[i])) return false;
  return true;
}
/** Can one see (and shoot) the other, or is there something higher between them? */
function sees(g, a, b) {
  if (!g) return true;
  const top = Math.max(g.H[cellAt(g, a)], g.H[cellAt(g, b)]) + LAND.see;
  return lineCells(g, a, b)
    .slice(1, -1)
    .every((q) => g.H[q] <= top);
}

// ------------------------------------------------------------------ the search

/** A heap of [cost, square], the cheapest first. */
function heapOf() {
  const h = [];
  const swap = (a, b) => ([h[a], h[b]] = [h[b], h[a]]);
  return {
    get size() {
      return h.length;
    },
    push(f, q) {
      let i = h.length;
      h.push([f, q]);
      while (i && h[(i - 1) >> 1][0] > h[i][0]) swap(i, (i = (i - 1) >> 1));
    },
    pop() {
      const top = h[0];
      const last = h.pop();
      if (h.length) {
        h[0] = last;
        for (let i = 0; ; ) {
          let s = i;
          for (const l of [2 * i + 1, 2 * i + 2]) if (l < h.length && h[l][0] < h[s][0]) s = l;
          if (s === i) break;
          swap(s, i);
          i = s;
        }
      }
      return top[1];
    },
  };
}

/** The squares within some zones [{p, r}], remembered: the same towers stand for long. */
function zonesOf(g, zones) {
  const key = JSON.stringify(zones.map((z) => [z.p, z.r]));
  if (g.zones && g.zones.key === key) return g.zones.Z;
  const Z = new Uint8Array(g.n * g.m);
  for (const z of zones) {
    const r = Math.ceil(z.r / g.c);
    const [x, y] = z.p.map((v) => Math.floor(v / g.c));
    for (let j = Math.max(y - r, 0); j <= Math.min(y + r, g.m - 1); j++) for (let i = Math.max(x - r, 0); i <= Math.min(x + r, g.n - 1); i++) if (Math.hypot((i + 0.5) * g.c - z.p[0], (j + 0.5) * g.c - z.p[1]) <= z.r) Z[j * g.n + i] = 1;
  }
  g.zones = { key, Z };
  return Z;
}
/** The metres of a straight walk, those under a tower counted as many more. */
function toll(g, Z, a, b) {
  const d = apart(a, b);
  if (!Z) return d;
  const l = lineCells(g, a, b);
  return d * (1 + ((LAND.shot - 1) * l.filter((q) => Z[q]).length) / l.length);
}

/** The quickest way from a to b: {pts:[{p, up? (metres climbed), t? (seconds of a jump or portal)}], time, climbs, len, whole}.
 *  `who` = {v (m/s), up (climbOf), ready (s until the climb's ability is back), links (portals), shun ([{p, r}]: zones it
 *  goes around when it can and never jumps into, those of the enemy towers still standing)}. When b can't be reached,
 *  `whole` is false and the way goes to the closest place that can. */
function findWay(g, a, b, who) {
  const links = (g ? g.links : []).filter((l) => !(who.shun || []).some((z) => apart(l.b, z.p) <= z.r)).concat(who.links || []);
  // the squares under those towers
  const Z = g && (who.shun || []).length ? zonesOf(g, who.shun) : null;
  const straight = { pts: [{ p: a.slice() }, { p: b.slice() }], time: apart(a, b) / who.v, len: apart(a, b), climbs: 0, whole: true };
  if (!g || (clearWalk(g, a, b) && !(Z && lineCells(g, a, b).some((q) => Z[q])) && links.every((l) => Math.max(apart(a, l.a) - l.r, 0) / who.v + l.t >= straight.time))) return straight;
  const { n, m, H } = g;
  const from = cellAt(g, a),
    to = cellAt(g, b);
  const T = new Float64Array(n * m).fill(Infinity), // seconds to get there
    ready = new Float64Array(n * m), // the second the climb is ready again, by the way that got there
    prev = new Int32Array(n * m).fill(-1),
    how = new Uint8Array(n * m), // 0 walk, 1 climb, 2 + k: link k
    done = new Uint8Array(n * m);
  const starts = new Map();
  links.forEach((l, k) => {
    const r = Math.ceil(l.r / g.c);
    const [x, y] = [Math.floor(l.a[0] / g.c), Math.floor(l.a[1] / g.c)];
    for (let j = Math.max(y - r, 0); j <= Math.min(y + r, m - 1); j++)
      for (let i = Math.max(x - r, 0); i <= Math.min(x + r, n - 1); i++) if (Math.hypot(i - x, j - y) * g.c <= l.r) starts.set(j * n + i, (starts.get(j * n + i) || []).concat(k));
  });
  const goal = cellMid(g, to);
  // the least it can take from a place: straight there, or straight to a jump or portal and on from it
  const rest = links.map((l) => l.t + apart(l.b, goal) / who.v);
  const jumpTo = (p, k) => Math.max(apart(p, links[k].a) - links[k].r - 2 * g.c, 0) / who.v;
  for (let i = 0; i < links.length; i++) links.forEach((l, k) => links.forEach((x, j) => (rest[k] = Math.min(rest[k], l.t + jumpTo(l.b, j) + rest[j]))));
  const least = (p) => links.reduce((a, l, k) => Math.min(a, jumpTo(p, k) + rest[k]), apart(p, goal) / who.v);
  const far = new Float64Array(n * m).fill(-1);
  const guess = (q) => (far[q] < 0 ? (far[q] = least(cellMid(g, q))) : far[q]);
  const heap = heapOf();
  const go = (q, o, t, r, k) => {
    if (t >= T[o] - 1e-9) return;
    T[o] = t;
    ready[o] = r;
    prev[o] = q;
    how[o] = k;
    heap.push(t + guess(o), o);
  };
  go(-1, from, 0, who.ready || 0, 0);
  let close = from,
    best = Infinity;
  while (heap.size) {
    const q = heap.pop();
    if (done[q]) continue;
    done[q] = 1;
    const d = apart(cellMid(g, q), goal);
    if (d < best - 1e-9) [best, close] = [d, q];
    if (q === to) break;
    const x = q % n,
      y = (q - x) / n;
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        if ((!dx && !dy) || x + dx < 0 || x + dx >= n || y + dy < 0 || y + dy >= m) continue;
        const o = (y + dy) * n + x + dx;
        if (done[o] || H[o] === Infinity) continue;
        const walk = ((g.c * Math.hypot(dx, dy)) / who.v) * (Z && Z[o] ? LAND.shot : 1);
        // (it is got to sooner some other way)
        if (T[q] + walk >= T[o] - 1e-9) continue;
        const up = H[o] - H[q];
        if (stepOk(g, q, o)) go(q, o, T[q] + walk, ready[q], 0);
        else if ((!dx || !dy) && up > LAND.step && up <= who.up.h) {
          const t = Math.max(T[q], ready[q]) + who.up.wait + up / LAND.rise + walk;
          go(q, o, t, t + who.up.cd, 1);
        }
      }
    for (const k of starts.get(q) || []) go(q, cellAt(g, links[k].b), T[q] + links[k].t, ready[q], 2 + k);
  }
  const whole = !!done[to];
  const cells = [];
  for (let q = whole ? to : close; q >= 0; q = prev[q]) cells.unshift(q);
  const pos = (i) => (i === 0 ? a : i === cells.length - 1 && whole ? b : cellMid(g, cells[i]));
  // straight stretches instead of square after square; climbs and jumps stay where they are
  const pts = [{ p: a.slice() }];
  let climbs = 0,
    len = 0;
  for (let i = 0; i < cells.length - 1; ) {
    const k = how[cells[i + 1]];
    let j = i + 1;
    if (k === 1) {
      climbs++;
      pts.push({ p: pos(j).slice(), up: H[cells[j]] - H[cells[i]] });
    } else if (k) pts.push({ p: pos(j).slice(), t: links[k - 2].t, portal: !!links[k - 2].portal });
    else {
      // (and no shortcut under a tower the squares went around)
      let cost = toll(g, Z, pos(i), pos(j));
      for (let x = i + 2; x < cells.length && !how[cells[x]]; x++) {
        cost += toll(g, Z, pos(x - 1), pos(x));
        if (clearWalk(g, pos(i), pos(x)) && (!Z || toll(g, Z, pos(i), pos(x)) <= cost + g.c)) j = x;
      }
      pts.push({ p: pos(j).slice() });
    }
    if (k < 2) len += apart(pos(i), pos(j));
    i = j;
  }
  // (the stretches are shorter than the squares they replace: the time is counted again over them)
  let time = 0,
    back = who.ready || 0;
  for (let i = 1; i < pts.length; i++) {
    const s = pts[i];
    if (s.t) time += s.t;
    else {
      if (s.up) time = Math.max(time, back) + who.up.wait + s.up / LAND.rise;
      time += apart(pts[i - 1].p, s.p) / who.v;
      if (s.up) back = time + who.up.cd;
    }
  }
  return { pts, time, len, climbs, whole };
}

/** The portals a team can take from its base: marks = [{type, team (0/1, whose it is now), p}]. */
const portalsOf = (team, marks, core) => (core ? marks.filter((m) => m.type === "portal" && m.team === team).map((m) => ({ a: core, b: m.p, r: LAND.portal, t: LAND.through, portal: true })) : []);

const WAYS = new Map();
/** A grid with nothing on it, for portals on a map without heights. */
const flatLand = (size) => gridOf([], size, "flat");
/** The quickest way on the map of now, remembered: the board asks for the same ones over and over. */
function wayOf(size, a, b, who) {
  const g = landNow(size);
  if (!g && !(who.links || []).length && !(who.shun || []).length) return findWay(null, a, b, who);
  const round = (p) => p.map((v) => +v.toFixed(1));
  const key = JSON.stringify([g ? g.key : 0, round(a), round(b), +who.v.toFixed(2), who.up.h, who.up.cd, Math.round(who.ready || 0), who.links || 0, who.shun ? who.shun.map((z) => [round(z.p), z.r]) : 0]);
  let r = WAYS.get(key);
  if (!r) {
    if (WAYS.size > 400) WAYS.clear();
    WAYS.set(key, (r = findWay(g || flatLand(size), a, b, who)));
  }
  return r;
}
