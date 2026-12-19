// Runs the duel's own fights for the siege on the map page, away from the page (its names would clash with the
// map's): each hero against the core, for the damage it has dealt by each second, and against a tower, for how
// many of the tower's shots bring it down. Also the fights of a hero that walks a route on the strategy board.
"use strict";
self.window = self;
const MEM = {};
// (the page's own saved settings are not needed here: the heroes' numbers are the game's)
self.localStorage = { getItem: (k) => (k in MEM ? MEM[k] : null), setItem: (k, v) => (MEM[k] = String(v)), removeItem: (k) => delete MEM[k] };
importScripts(...["data.js", "duel-data.js", "builds.js", "core.js", "range-data.js", "approach.js", "sim.js"].map((f) => f + self.location.search));

const DONE = new Map();

/** One hero, with its level, ability level and cards: its damage against a structure second by second, and the shots
 *  of a tower it takes. */
function siegeOf(job) {
  const side = (hero, o) => syncPlan(Object.assign({ hero, level: job.level, sl: job.sl, hp: 1, cards: [], mast: [null, null, null], plan: [], move: { k: "stay" } }, o || {}));
  // from where everything it aims at a building gets there, up to 8 m
  const p = prepare(side(job.hero), { dist: 8, abilities: true, web: true, live: { rules: RULES } }, []);
  const near = Math.min(8, ...p.forms.filter((f) => p.forms.length < 2).concat(p.items.filter((it) => it.aims)).map((x) => x.reach).filter((x) => x != null));
  const cfg = { dist: Math.max(near, WALK.GUESS.touch), maxTime: 900, abilities: true, web: true, live: { rules: RULES, seed: 1 } };
  const core = simulate([side(job.hero, { cards: job.cards }), side("core", { level: 1 })], cfg);
  const full = core.maxPool[1];
  // the core's health over the fight, turned into damage dealt; a point per change is plenty
  const curve = [];
  for (const [t, p] of core.series[1]) {
    const d = Math.round(full - p);
    if (curve.length && Math.abs(curve[curve.length - 1][0] - t) < 1e-9) curve[curve.length - 1][1] = d;
    else curve.push([+t.toFixed(3), d]);
  }
  const tower = simulate([side(job.hero, { cards: job.cards }), side("torre", { level: 1 })], Object.assign({}, cfg, { maxTime: 300 }));
  const every = (K.heroes.torre && K.heroes.torre.interval && K.heroes.torre.interval[0]) || 1;
  const shot = HERO.torre.values[HERO.torre.rows[0].value].base[0];
  // the tower shoots at 0 s and every `every` s from there: the shot that brings the hero down is the one at the end of the fight
  const shots = tower.winner === 1 ? Math.round(tower.time / every) + 1 : Math.ceil(tower.maxPool[0] / shot);
  const last = curve.length ? curve[curve.length - 1] : [0, 0];
  return { curve, last: last[0], dealt: last[1], shots, shot, pool: Math.round(tower.maxPool[0]), every };
}

/** A fight of the strategy board: job.a and job.b = {hero, level, sl, hp (0–1), cards, pack, reach, ready}, at job.dist metres.
 *  The same fight runs job.count times; what comes back is the most common outcome, at its middle length: how both
 *  sides' health goes (shares of the full pool by second), how often each one wins,
 *  and the seconds each ability still has to recharge. */
function fightOf(job) {
  const cfg = { dist: job.dist, maxTime: job.maxTime || 180, abilities: true, web: true, live: { rules: RULES, seed: 1 } };
  const sides = sidesOf(job, cfg);
  const all = manyFights(sides, cfg, RULES, job.count || 1);
  const one = all.show(all.typical);
  const thin = (series, max) => {
    const out = [];
    const gap = one.time / 160;
    for (const [t, p] of series) {
      const at = [+t.toFixed(2), +(p / max).toFixed(4)];
      // (a point that closes a gap stays; those within it keep the last one's value)
      if (out.length > 1 && t - out[out.length - 2][0] < gap) out[out.length - 1] = at;
      else out.push(at);
    }
    return out;
  };
  return { winner: one.winner, both: !!one.both, time: one.time, win: all.wins.map((n) => n / all.count), count: all.count, a: thin(one.series[0], one.maxPool[0]), b: thin(one.series[1], one.maxPool[1]), ready: one.ready };
}
/** The two sides of a job, ready for the simulator. */
function sidesOf(job, cfg) {
  return [job.a, job.b].map((s) => {
    const side = syncPlan({ hero: s.hero, level: s.level, sl: s.sl || 1, hp: s.hp, cards: (s.cards || []).slice(), mast: [null, null, null], plan: [], move: { k: "stay" }, pack: s.pack || 1, ready: s.ready });
    if (!s.reach) return side;
    // what is aimed at the enemy and doesn't get that far stays out of the fight
    if (s.reach.primary != null) side.reach = { 0: s.reach.primary };
    const aims = new Set(prepare(side, cfg, []).items.filter((it) => it.aims).map((it) => it.key));
    s.reach.skills.forEach((m, i) => {
      const use = side.plan.find((p) => p.key === "s" + i);
      if (use && m != null && m < job.dist && aims.has(use.key)) use.on = false;
    });
    return side;
  });
}

/** Two heroes going at each other for job.time seconds without anyone falling, job.count times: what each side has
 *  taken and got back by each second, on average (shares of its full health), and when it used its abilities in the
 *  first of them ({key: [[second, second it is ready again]…]}). */
function pairFight(job) {
  const cfg = { dist: job.dist, maxTime: job.time, abilities: true, web: true, endless: true };
  const sides = sidesOf(job, Object.assign({ live: { rules: RULES, seed: 1 } }, cfg));
  const shared = {};
  const sum = () => [0, 1].map(() => Array(job.time + 1).fill(0));
  const hits = sum(),
    back = sum();
  let first = null;
  for (let seed = 1; seed <= job.count; seed++) {
    const r = simulate(sides, Object.assign({ live: { rules: RULES, seed, quiet: true, shared } }, cfg));
    first = first || r;
    for (const i of [0, 1]) {
      // (what happens within a second counts at its end)
      let was = 0;
      for (const [t, v] of r.flow[i]) {
        hits[i][Math.min(Math.ceil(t), job.time)] += v - was;
        was = v;
      }
      for (const [t, v] of r.back[i]) back[i][Math.min(Math.ceil(t), job.time)] += v;
    }
  }
  const run = (list, max) => {
    let a = 0;
    return list.map((v) => +(a += v / job.count / max).toFixed(5));
  };
  const uses = first.uses.map((list) => {
    const out = {};
    for (const [k, t, ready] of list) (out[k] = out[k] || []).push([+t.toFixed(2), +ready.toFixed(2)]);
    return out;
  });
  return { hits: hits.map((l, i) => run(l, first.maxPool[i])), back: back.map((l, i) => run(l, first.maxPool[i])), uses, pool: first.maxPool };
}

self.onmessage = (e) => {
  const { id, jobs } = e.data;
  const res = {};
  for (const job of jobs) {
    if (!DONE.has(job.key)) {
      try {
        DONE.set(job.key, job.kind === "fight" ? fightOf(job) : job.kind === "pair" ? pairFight(job) : siegeOf(job));
      } catch (err) {
        DONE.set(job.key, { error: String(err && err.message) });
      }
    }
    res[job.key] = DONE.get(job.key);
  }
  self.postMessage({ id, res });
};
