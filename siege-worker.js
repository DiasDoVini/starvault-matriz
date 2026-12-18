// Runs the duel's own fights for the siege on the map page, away from the page (its names would clash with the
// map's): each hero against the core, for the damage it has dealt by each second, and against a tower, for how
// many of the tower's shots bring it down.
"use strict";
self.window = self;
const MEM = {};
// (the page's own saved settings are not needed here: the heroes' numbers are the game's)
self.localStorage = { getItem: (k) => (k in MEM ? MEM[k] : null), setItem: (k, v) => (MEM[k] = String(v)), removeItem: (k) => delete MEM[k] };
importScripts("data.js", "duel-data.js", "builds.js", "core.js", "sim.js");

const DONE = new Map();

/** One hero, with its level, ability level and cards: its damage against a structure second by second, and the shots
 *  of a tower it takes. */
function siegeOf(job) {
  const side = (hero, o) => syncPlan(Object.assign({ hero, level: job.level, sl: job.sl, hp: 1, cards: [], mast: [null, null, null], plan: [] }, o || {}));
  const cfg = { dist: 8, maxTime: 900, abilities: true, web: true, live: { rules: RULES, seed: 1 } };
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
  // the tower shoots at 0, 1, 2… s: the shot that brings the hero down is the one at the end of the fight
  const shots = tower.winner === 1 ? Math.round(tower.time / every) + 1 : Math.ceil(tower.maxPool[0] / shot);
  const last = curve.length ? curve[curve.length - 1] : [0, 0];
  return { curve, last: last[0], dealt: last[1], shots, pool: Math.round(tower.maxPool[0]), every };
}

self.onmessage = (e) => {
  const { id, jobs } = e.data;
  const res = {};
  for (const job of jobs) {
    if (!DONE.has(job.key)) {
      try {
        DONE.set(job.key, siegeOf(job));
      } catch (err) {
        DONE.set(job.key, { error: String(err && err.message) });
      }
    }
    res[job.key] = DONE.get(job.key);
  }
  self.postMessage({ id, res });
};
