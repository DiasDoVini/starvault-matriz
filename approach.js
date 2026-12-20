// How the two fighters of a duel move: each one's speed, how far its attacks and abilities get, and the distance it
// looks for. Loaded before sim.js, which plays it on the fight's clock. Speeds and reaches are the game's; what this
// page guesses is in GUESS.
"use strict";

const WALK = (() => {
  /** Estimates: where a dash, a leap or a shotgun shot ends up (m), the farthest a hero that keeps its distance stays
   *  (m), how near a hero without close attacks goes when told to approach (m), and the speed left under a slowdown
   *  without a known value. */
  const GUESS = { touch: 1.5, far: 20, near: 5, slow: 0.7 };
  /** Abilities that take their user to the rival (to = metres; null = as far as the ability reaches), that keep it
   *  still while they go out or last (hold), or that change its pace while held. */
  const CARRY = {
    "cel-george-smith": { s2: { hold: "use" } },
    "daniel-slater": { s2: { hold: "cast" } },
    "apex-9": { s0: { to: null }, s2: { to: null } },
    marte: { s1: { to: null }, s2: { to: null } },
    nemesis: { s0: { to: null, hold: "cast" } },
    niederhorn: { s0: { to: null, longer: true }, s2: { pace: 0.5 } },
    kali: { s2: { hold: "use" } },
    caleo: { s2: { hold: "use" } },
  };
  /** Metres from which a hero that could stay further away goes after a rival that does not fight close, when somebody
   *  plays it (Mars: within reach of his dash). */
  const PRESS = { marte: 8 };
  /** Heroes without the bubble of shield around the body, or with a smaller one, and how wide they are next to the
   *  others (an estimate). */
  const BARE = { marte: 0.5, niederhorn: 0.5, nitro: 0.7 };
  /** Heroes slower while their weapon is in their hands, and what is left of the speed then (an estimate); one of them
   *  even more, unless a mastery says otherwise: [share, tier, option]. */
  const ARMED = { share: 0.7, who: ["artheya", "cel-george-smith", "daniel-slater", "dr-j-stern", "ten-c-jones", "nitro", "niederhorn"], more: { "daniel-slater": [1 / 1.5, 1, 1] } };
  /** Who walks with the arms that hold the guns: what is left of the speed firing both, and firing one (half as often). */
  const ARMS = { "apex-9": { both: 0.1, one: 0.5 } };
  /** Who no hook can drag. */
  const PROOF = ["nemesis", "hbv", "apex-9"];
  /** Who fights in the air: metres of a jump, its seconds, the rest between two, and the points it takes from the
   *  rival's chance; flip = a turn in the air to any side (a mastery); jet = it goes on for as long as its bar has
   *  something. Estimates, except the bar. */
  const AIR = {
    caleo: { up: 2.2, s: 1.05, rest: 0.3, hard: 8, flip: { tier: 0, opt: 1, m: 7, s: 0.5, hard: 8 } },
    nitro: { up: 2.2, s: 1.05, rest: 0.35, hard: 8, jet: true },
  };
  /** Weapons loaded round by round: rounds, s each one takes, how many at the start, and the mastery that puts all of
   *  them in at once. kick = the mastery that makes the first shot of a full load push (metres, an estimate); pierce =
   *  the one whose shots go on through what they hit, with half the damage. */
  const LOADS = {
    "daniel-slater": { n: 4, each: 0.45, start: 0, all: [1, 0], kick: [0, 0, 5], pierce: [0, 1, 0.5] },
    "dr-j-stern": { n: 6, each: 0.35, start: 6 },
  };
  /** Thrown by hand, one at a time: the next one only when the last one hit something or is gone ({form, v, far}). */
  const ONE = { marte: { form: 1, v: 30, far: 80 } };
  /** Two hands that fire together (form of the primary attack), and what bends towards a rival it passes near. */
  const PAIR = { kali: 0 };
  const BENDS = { kali: { form: 0, near: 3, hard: 5 } };
  /** Shots that can be set off over a barrier, or that the barrier doesn't stop. */
  const OVER = { "dr-j-stern": 0 };
  /** Fast flight: times the speed, only forwards, firing twice as often; s it lasts and s between two. */
  const RUNS = { rsd: { speed: 2, s: 1.6, every: 6, up: 5 } };
  /** A rocket at one's own feet: metres and m/s of the jump, and s between two. */
  const KICK = { nitro: { m: 9, v: 14, every: 4 } };
  /** The colossus: how far its arms get, and its long step, every so many seconds. */
  const GIANT = { reach: 6, step: 20, every: 8 };
  /** What walks in the arena besides the heroes (m/s), and how near it comes. */
  const BEAST = { titan: { v: 8, at: 9 }, "titan-team": { v: 10, at: 9 } };
  /** m/s of a hook, of what follows the rival, and the distance a dragged rival ends at. */
  const PULL = { v: 40, to: 4 };
  const HOMING = 18;
  const picked = (side, tier, opt) => !!side.mast && side.mast[tier] === opt && side.level >= 5 * (tier + 1);
  /** What a hero has of its own in a fight, with its masteries. */
  function traits(side) {
    const h = side.hero;
    const has = (x) => !!x && picked(side, x[0], x[1]);
    const out = { proof: PROOF.includes(h), arms: ARMS[h] || null, armed: 1, air: null, load: null, one: ONE[h] || null, pair: PAIR[h] ?? null, bends: BENDS[h] || null, over: OVER[h] ?? null, runs: RUNS[h] || null, kick: KICK[h] || null };
    if (ARMED.who.includes(h)) {
      const more = ARMED.more[h];
      out.armed = ARMED.share * (more && !has([more[1], more[2]]) ? more[0] : 1);
    }
    const a = AIR[h];
    if (a) {
      const flip = a.flip && has([a.flip.tier, a.flip.opt]) ? a.flip : null;
      const jet = a.jet && K.heroes[h].skills[0].more ? K.heroes[h].skills[0].more.jet : null;
      out.air = { up: a.up * (a.jet && has([0, 1]) ? 1.3 : 1), s: a.s, rest: a.rest, hard: a.hard + (flip ? flip.hard : 0) + (jet ? 2 : 0), flip, jet: jet ? { lasts: at(has([1, 1]) ? jet.longer : jet.lasts, side.sl), refill: at(jet.refill, side.sl) } : null };
      if (jet) out.kick = Object.assign({ own: has([0, 0]) ? jet.less : jet.own }, out.kick);
    }
    const l = LOADS[h];
    if (l) out.load = { n: l.n, each: l.each, start: l.start, all: has(l.all), kick: has(l.kick) ? l.kick[2] : 0, pierce: has(l.pierce) ? l.pierce[2] : 0 };
    return out;
  }
  /** Does attack `x` ({form} or {item}) take in so much room that a narrower rival changes nothing? */
  function wide(side, x) {
    if (x.form) return !!x.form.cone || (x.form.reach != null && x.form.reach <= 5);
    if (!x.item || x.item.key[0] !== "s") return false;
    return x.item.carry != null || shapes(side, x.item.key).some((s) => (s.radius || 0) >= 2 || s.shape === "melee");
  }
  /** Values that are only in an ability's text. */
  const PACE = { nemesis: { s0: { slow: [0.75, 0.7, 0.65, 0.6, 0.55] }, s2: { slow: 0.6, haste: 1.7 } } };

  /** Masteries whose text gives a speed or a slowdown to an ability: [tier, option, ability, what]. */
  const MASTERY = {
    "apex-9": [[0, 0, "s0", { st: "haste", val: 1.4, dur: 4, me: true }]],
    marte: [[0, 0, "s0", { st: "slow", val: 0.8, dur: 2, me: false }]],
    nemesis: [[2, 1, "s2", { slow: 0.4 }]],
  };
  const wiki = (hero) => window.SV_WIKI && SV_WIKI.heroes[hero];
  const at = (v, sl) => (v == null ? null : Array.isArray(v) ? (v[clamp(sl, 1, 5) - 1] ?? null) : v);

  /** The attacks and abilities of a fighter on the ground (the map's own ranges), with what its masteries change. */
  function attacks(side) {
    const all = window.SV_RANGES;
    const list = ((all && all.heroes[side.hero]) || []).map((a) => Object.assign({}, a));
    (side.mast || []).forEach((pick, tier) => {
      if (pick == null || side.level < 5 * (tier + 1)) return;
      for (const c of ((all && all.mast && all.mast[side.hero]) || {})[`${tier}-${pick}`] || []) {
        const a = list[c.i];
        if (!a) continue;
        const each = (v, f) => (Array.isArray(v) ? v.map(f) : f(v ?? 0));
        for (const [k, v] of Object.entries(c.add || {})) a[k] = each(a[k], (x) => x + v);
        for (const [k, v] of Object.entries(c.mul || {})) a[k] = each(a[k], (x) => x * v);
        Object.assign(a, c.set || {});
      }
    });
    return list;
  }
  /** How far one attack gets, in metres (null = no limit known, or nothing to throw). */
  function far(a, sl) {
    if (a.shape === "none" || a.shape === "melee") return null;
    const reach = at(a.reach, sl);
    // something put on the ground that fires from there
    if (reach != null) return reach + (a.anchor === "aim" && a.shape === "line" ? at(a.length, sl) || 0 : 0);
    return a.anchor === "self" || a.slot === 0 ? (at(a.radius, sl) ?? at(a.length, sl)) : null;
  }
  /** The shapes on the ground of ability `key` (or of the primary attack, "p") with its numbers at this level. */
  const shapes = (side, key) =>
    attacks(side)
      .filter((a) => a.slot === (key === "p" ? 0 : +key.slice(1) + 1))
      .map((a) => Object.assign(a, Object.fromEntries(["reach", "radius", "length", "width", "splash"].map((k) => [k, at(a[k], side.sl)]))));
  /** How far the primary attack of a hero with a single one gets. */
  function primary(side) {
    const list = attacks(side).filter((a) => a.slot === 0);
    return list.length === 1 ? far(list[0], side.sl) : null;
  }
  function skill(side, i) {
    return attacks(side).filter((a) => a.slot === i + 1).map((a) => far(a, side.sl)).reduce((m, v) => (v == null ? m : Math.max(m ?? 0, v)), null);
  }
  /** Gives an ability or card ready to be used (its key is set) what it needs to know about the distance: reach, how
   *  far it carries its user, and what it does to speeds. */
  function ready(side, it) {
    const own = it.key[0] === "s";
    it.reach = own ? skill(side, +it.key.slice(1)) : null;
    it.pace = own ? pace(side.hero, it.key, side.sl) : { slow: GUESS.slow, haste: cardHaste(it.key.slice(2), it.sl) };
    for (const [tier, opt, key, x] of MASTERY[side.hero] || []) {
      if (key !== it.key || side.mast[tier] !== opt || side.level < 5 * (tier + 1)) continue;
      if (x.st) it.acts.push({ do: "status", st: x.st, dur: x.dur, me: x.me, val: x.val });
      else it.pace = Object.assign({}, it.pace, x);
    }
    const c = (own && (CARRY[side.hero] || {})[it.key]) || {};
    // a weapon mode with a pace or damage of its own fires on its own, too
    it.shots = it.acts.some((a) => a.do === "mode" && a.mult > 0 && (a.damage != null || a.interval != null));
    it.carry = "to" in c ? it.reach : null;
    it.hold = c.hold || null;
    it.held = c.pace ?? 1;
    it.longer = c.longer ? at((attacks(side).find((a) => a.slot === 0) || {}).radius2, side.sl) : null;
    return it;
  }
  /** What an ability does to the speed of whoever it slows or hastes: {slow, haste}, as what is left of it. */
  function pace(hero, key, sl) {
    const own = (PACE[hero] || {})[key];
    if (own) return { slow: at(own.slow, sl), haste: at(own.haste, sl) };
    const s = key[0] === "s" && wiki(hero) && (wiki(hero).skills || [])[+key.slice(1)];
    const of = (name) => {
      const p = s && s.params.find((x) => x.n.en === name && x.u === "%");
      return p ? at(p.v, sl) / 100 : null;
    };
    const slow = of("Slowdown"),
      haste = of("Speed");
    return { slow: slow == null ? GUESS.slow : 1 - slow, haste: haste == null ? 1 : 1 + haste };
  }
  /** A card's change of speed when it is used: the mods that only count then. */
  function cardHaste(key, copies) {
    const mods = ((window.SV_WIKI && SV_WIKI.cards[key]) || [])[copies - 1] || [];
    return mods.filter((m) => m.a === "speed" && m.when === "actives").reduce((v, m) => v * m.v, 1);
  }
  /** Metres a second with the cards and masteries: [usually, with low health]. null = it does not move. */
  function speed(side) {
    const h = wiki(side.hero);
    if (!h || !h.speed) return null;
    let all = h.speed,
      low = 1,
      one = 1;
    for (const [k, q] of side.cards)
      for (const m of (SV_WIKI.cards[k] || [])[q - 1] || []) {
        if (m.a !== "speed" || m.when === "actives") continue;
        // (of some cards only the best one counts)
        if (m.one) one = Math.max(one, m.v);
        else if (m.when === "lowHp") low *= m.v;
        else all *= m.v;
      }
    side.mast.forEach((pick, tier) => {
      if (pick == null || side.level < 5 * (tier + 1)) return;
      for (const m of ((h.mast || [])[tier] || [])[pick] || []) if (m.a === "speed") all *= m.v;
    });
    return [all * one, all * one * low];
  }

  /** What a mastery changes here, for its card: {speed} (times), {slot, reach} (metres now), or {key, st, v, dur}. */
  function mastery(side, tier, opt) {
    const out = [];
    const h = wiki(side.hero);
    for (const m of (((h && h.mast) || [])[tier] || [])[opt] || []) if (m.a === "speed") out.push({ speed: m.v });
    const pick = (on) => attacks({ hero: side.hero, level: 99, mast: [0, 1, 2].map((k) => (on && k === tier ? opt : null)) });
    const [was, now] = [pick(false), pick(true)];
    now.forEach((a, i) => {
      const v = far(a, side.sl);
      if (v != null && v < 80 && v !== far(was[i], side.sl)) out.push({ slot: a.slot, reach: v });
    });
    for (const [k, o, key, x] of MASTERY[side.hero] || []) if (k === tier && o === opt) out.push({ key, st: x.st || "slow", v: x.val ?? x.slow, dur: x.dur });
    return out;
  }

  /** What a fighter does about the distance: {k: "in" (closes in), "keep" (goes to a distance and back to it) or
   *  "stay", at: metres}. forms and items are the ones it fights with; "auto" closes in when it lives on an attack of
   *  short reach, and otherwise stays where everything it has gets to the rival. */
  function want(side, forms, items) {
    const move = side.move || { k: "stay" };
    if (move.k === "stay") return { k: "stay", at: null };
    const best = side.pick !== "mix";
    const used = forms.filter((f) => best || f.weight > 0);
    const short = (f) => f.cone || (f.reach != null && f.reach <= 10);
    const close = used.filter(short);
    const own = typeof move.at === "number" ? move.at : null;
    const k = move.k !== "auto" ? move.k : close.length && (!best || close.length === used.length) ? "in" : "keep";
    if (own != null) return { k, at: own, auto: move.k === "auto" };
    const reaches = (list) => Math.min(...list.map((x) => x.reach).filter((x) => x != null));
    const go = k === "in" ? (close.length ? Math.min(...close.map((f) => (f.cone ? Math.min(GUESS.touch, f.reach ?? Infinity) : f.reach))) : Math.min(GUESS.near, reaches(used), reaches(items))) : Math.min(GUESS.far, best ? Math.max(...used.map((f) => f.reach ?? Infinity)) : reaches(used), reaches(items));
    const near = move.k === "auto" && k === "keep" && best ? PRESS[side.hero] : null;
    return { k, at: Math.max(go, GUESS.touch), press: near, auto: move.k === "auto" };
  }

  /** The distance where the two end up, of fighters already prepared (the faster one's choice, in short). */
  function settle(a, b, dist) {
    const closing = [a, b].filter((p) => p.want && p.want.k === "in" && p.speed);
    if (closing.length) return Math.min(dist, ...closing.map((p) => p.want.at));
    const keeping = [a, b].filter((p) => p.want && p.want.k === "keep" && p.speed);
    return keeping.length ? Math.min(...keeping.map((p) => p.want.at)) : dist;
  }

  /** The distance at which something big walks after the rival stops. */
  const beast = (hero) => BEAST[hero] || null;
  return { GUESS, BARE, ARMED, GIANT, PULL, HOMING, picked, traits, beast, wide, primary, shapes, ready, speed, mastery, want, settle };
})();
