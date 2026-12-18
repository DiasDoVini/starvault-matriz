// Fights of more than two on the strategy board: two to ten heroes close to each other, or a team on the Titan. Each
// hero keeps the damage it does to each rival in the duel simulator (siege-worker.js), second by second; here a team
// goes for one rival at a time and its healers look after whoever is worst.
"use strict";

const GTEXT = {
  pt: {
    gJoin: "Quem estiver perto entra na luta",
    gJoinTip: "Numa batalha entre heróis, ou na disputa do Titã, todos os heróis dos dois times a até {n} m entram, mesmo os que estão sem rota. Desligado, as batalhas são sempre um contra um.",
    gEv: {
      gstart: "entrou na luta em grupo",
      gwin: "venceu a luta em grupo {n} em {s} s; caíram: {l}",
      glost: "caiu na luta em grupo {n}, aos {s} s",
      gdraw: "a luta em grupo {n} acabou sem vencedor em {s} s",
      gheal: "curou {v} nos aliados",
    },
    gNote: "Luta em grupo: cada um causa em cada rival o dano que causa nele no duelo simulado, o time inteiro mira no mesmo inimigo (o que cai mais rápido) e quem cura cuida do aliado mais ferido. Habilidade em área ainda acerta um inimigo por vez.",
  },
  en: {
    gJoin: "Whoever is close joins the fight",
    gJoinTip: "In a battle between heroes, or a contest for the Titan, every hero of both teams within {n} m joins, even those without a route. Off, battles are always one on one.",
    gEv: {
      gstart: "joined the group fight",
      gwin: "won the group fight {n} in {s} s; fallen: {l}",
      glost: "fell in the group fight {n}, at {s} s",
      gdraw: "the group fight {n} ended with no winner in {s} s",
      gheal: "healed allies for {v}",
    },
    gNote: "Group fight: each hero does to each rival the damage it does in the simulated duel against it, the whole team aims at the same enemy (the one that falls fastest) and healers look after the most hurt ally. Area abilities still hit one enemy at a time.",
  },
};
for (const l of ["pt", "en"]) {
  Object.assign(WTEXT[l], GTEXT[l]);
  Object.assign(WTEXT[l].hEv, GTEXT[l].gEv);
}

const GROUP = {
  near: 25, // m from someone in the fight at which a hero joins it
  time: 60, // s of duel behind each pair's damage; from there on it goes at its average pace
  runs: 16, // duels behind it
  cap: 180, // s after which a fight that nobody wins is over
};

const livingHero = (h) => h.hp > 1e-4 && h.mode !== "dead";
const inGroup = (h) => !!h.busy && h.busy.kind === "group";

/** The heroes a fight would take in: those in it and, when the board says so, everyone close to one of them. */
function crowdOf(w, list) {
  if (!w.cfg.join) return list.slice();
  const near = (h) => list.some((x) => apart(x.p, h.p) <= GROUP.near && sees(w.land, x.p, h.p));
  return list.concat(w.heroes.filter((h) => !list.includes(h) && livingHero(h) && !h.air && !inGroup(h) && near(h)));
}

/** The duel numbers of a pair: what each one takes from the other (shares of its full health by second). Null while they
 *  are being worked out. a = unit, b = unit or the Titan's mark. */
function pairOf(w, f, a, b) {
  if (b.h && a.h.team > b.h.team) {
    const r = pairOf(w, f, b, a);
    return r && { hits: [r.hits[1], r.hits[0]], back: [r.back[1], r.back[0]], uses: [r.uses[1], r.uses[0]], pool: [r.pool[1], r.pool[0]] };
  }
  const id = a.h.id + (b.h ? b.h.id : "titan");
  if (f.pairs[id]) return f.pairs[id];
  const dist = b.h ? liked(...(heroSpeed(w, b.h) > heroSpeed(w, a.h) ? [b.h.key, b.h.sl] : [a.h.key, a.h.sl])) : Math.min(liked(a.h.key, a.h.sl), ROUTE.siege);
  const job = { kind: "pair", a: a.side, b: b.h ? b.side : { hero: "titan", level: minuteOf(w), hp: 1 }, dist: +dist.toFixed(1), time: GROUP.time, count: GROUP.runs };
  job.key = JSON.stringify(job);
  const r = askFight(w, job);
  if (!r) return null;
  const none = { hits: [[0, 0], [0, 0]], back: [[0, 0], [0, 0]], uses: [{}, {}], pool: [1, 1] };
  return (f.pairs[id] = r.error ? none : r);
}
/** A line of running totals (one a second) at second t; past its end, at its average pace. */
function totalAt(c, t) {
  const end = c.length - 1;
  if (t >= end) return (c[end] / end) * t;
  const i = Math.floor(t);
  return c[i] + (c[i + 1] - c[i]) * (t - i);
}

/** A hero as it enters a group fight. */
function unitOfHero(w, h) {
  const side = Object.assign(fighter(w, h), { hp: 1 });
  const st = stats(HERO[h.key], h.level, side.cards, 1, { oppLevel: h.level, t: null, actives: false, tower: false, sl: h.sl });
  const pool = st.maxh + st.maxs;
  const heals = healsOf(h.key, { sl: h.sl, level: h.level, pool, mult: st.get("heal") }).filter((s) => s.who === "one" || s.who === "area");
  return { h, side, pool, heals, t: 0, from: w.t, aim: null, last: null, gave: 0 };
}

/** Puts heroes in a group fight (a new one, or the one some of them are in). titan = its mark, when that is the
 *  enemy. False while their duels are being worked out. */
function rally(w, list, titan) {
  const old = list.map((h) => h.busy).find((f) => f && f.kind === "group");
  const f = old || { kind: "group", units: [], pairs: {}, titan: null, titanAim: null, from: w.t, t: 0, focus: [null, null], size: [0, 0], fell: [], over: false };
  const fresh = list.filter((h) => !inGroup(h)).map((h) => unitOfHero(w, h));
  const all = f.units.filter((u) => livingHero(u.h)).concat(fresh);
  const foe = titan || f.titan;
  let ready = true;
  for (const a of fresh) {
    for (const b of all) if (b.h.team !== a.h.team && !pairOf(w, f, a, b)) ready = false;
    if (foe && !pairOf(w, f, a, foe)) ready = false;
  }
  if (!ready) return false;
  for (const u of fresh) {
    if (u.h.busy) endFight(u.h.busy);
    Object.assign(u.h, { busy: f, way: null });
    f.units.push(u);
    f.size[u.h.team]++;
    logOf(w, u.h, "gstart");
  }
  if (titan && !f.titan) f.titan = titan;
  if (f.titan) f.titan.held = f;
  f.focus = [null, null];
  if (!old) w.fights.push(f);
  return true;
}

/** Ends a group fight for those still in it. */
function endGroup(w, f) {
  f.over = true;
  for (const u of f.units) if (u.h.busy === f) leaveGroup(w, f, u);
  if (f.titan && f.titan.held === f) f.titan.held = null;
}
function leaveGroup(w, f, u) {
  u.h.busy = null;
  // the abilities it used against its last rival go on recharging
  const r = u.last && pairOf(w, f, u, u.last);
  for (const [k, list] of Object.entries(r ? r.uses[0] : {})) {
    const use = list.filter((x) => x[0] <= u.t).pop();
    if (use && use[1] > u.t) u.h.cds[k] = u.from + use[1];
  }
  if (u.gave > 1) logOf(w, u.h, "gheal", { v: u.gave });
}

/** `dt` more seconds of a group fight. Everyone hits at once; who falls, falls at the end of them. */
function stepGroup(w, f, dt) {
  const live = () => f.units.filter((u) => u.h.busy === f && livingHero(u.h));
  for (const u of f.units) if (u.h.busy === f && !livingHero(u.h)) fellInGroup(w, f, u);
  let now = live();
  // whoever has come close since joins it
  if (now.length) {
    const more = crowdOf(w, now.map((u) => u.h)).filter((h) => !inGroup(h) && !(h.busy && h.busy.kind === "foe"));
    if (more.length) {
      if (!rally(w, now.map((u) => u.h).concat(more))) return;
      now = live();
    }
  }
  const teams = [0, 1].map((t) => now.filter((u) => u.h.team === t));
  const both = teams[0].length && teams[1].length;
  const titan = !both && f.titan && f.titan.hp > 1e-4 ? f.titan : null;
  f.t += dt;
  if (!now.length || (!both && !titan) || f.t > GROUP.cap) {
    const size = (t) => `${f.size[t]}x${f.size[1 - t]}`;
    for (const u of now) {
      const t = u.h.team;
      const beaten = f.fell.filter((h) => h.team !== t);
      if (both) logOf(w, u.h, "gdraw", { n: size(t), s: f.t });
      else if (beaten.length) logOf(w, u.h, "gwin", { n: size(t), s: f.t, l: beaten.map((h) => h.id) });
      // (who it was after has been in the fight: the battle happened)
      const s = u.h.stops[u.h.i];
      if (s && s.k === "foe" && f.units.some((x) => x.h.id === s.id)) u.h.i++;
    }
    return endGroup(w, f);
  }
  // a team's target: the rival that falls fastest to all of them together, kept until it is down
  const pace = (u, x) => {
    const r = pairOf(w, f, u, x);
    return totalAt(r.hits[1], GROUP.time) / GROUP.time;
  };
  const hits = new Map(),
    heals = new Map();
  const add = (map, k, v) => map.set(k, (map.get(k) || 0) + v);
  for (const t of [0, 1]) {
    const foes = teams[1 - t];
    if (both && !foes.includes(f.focus[t])) {
      const left = (x) => x.h.hp / Math.max(teams[t].reduce((a, u) => a + pace(u, x), 0), 1e-9);
      f.focus[t] = foes.reduce((m, x) => (left(x) < left(m) ? x : m));
    }
    for (const u of teams[t]) {
      const x = both ? f.focus[t] : titan;
      u.aim = u.last = x;
      const r = pairOf(w, f, u, x);
      add(hits, x, totalAt(r.hits[1], u.t + dt) - totalAt(r.hits[1], u.t));
      // what it gives itself back, as in its duel against that rival
      add(heals, u, totalAt(r.back[0], u.t + dt) - totalAt(r.back[0], u.t));
    }
    for (const u of teams[t])
      for (const s of u.heals) {
        const on = u.t % (s.on + s.off) < s.on;
        if (!on) continue;
        const hurt = teams[t].filter((x) => x !== u && x.h.hp < 1 - 1e-6).sort((a, b) => a.h.hp - b.h.hp);
        for (const x of s.who === "one" ? hurt.slice(0, 1) : hurt) {
          const v = Math.min(s.rate * dt, (1 - x.h.hp) * x.pool);
          add(heals, x, v / x.pool);
          u.gave += v;
        }
      }
  }
  if (titan) {
    // the Titan goes for one hero until it is down
    if (!now.includes(f.titanAim)) f.titanAim = now.slice().sort((a, b) => apart(a.h.p, titan.p) - apart(b.h.p, titan.p))[0];
    const r = pairOf(w, f, f.titanAim, titan);
    add(hits, f.titanAim, totalAt(r.hits[0], f.titanAim.t + dt) - totalAt(r.hits[0], f.titanAim.t));
  }
  for (const u of now) {
    u.t += dt;
    u.h.hp = Math.min(u.h.hp - (hits.get(u) || 0) + (heals.get(u) || 0), 1);
    if (u.h.hp <= 1e-4) fellInGroup(w, f, u);
  }
  if (titan) {
    titan.hp -= hits.get(titan) || 0;
    if (titan.hp > 1e-4) return;
    titan.hp = 0;
    const up = live();
    titan.taken = (up[0] || now[0]).h.team;
    for (const u of up) {
      logOf(w, u.h, "titan");
      const s = u.h.stops[u.h.i];
      if (s && s.k === "titan") u.h.i++;
    }
    endGroup(w, f);
  }
}
function fellInGroup(w, f, u) {
  const t = u.h.team;
  u.h.hp = 0;
  f.fell.push(u.h);
  leaveGroup(w, f, u);
  logOf(w, u.h, "glost", { n: f.titan && !f.size[1 - t] ? `${f.size[t]}x1` : `${f.size[t]}x${f.size[1 - t]}`, s: f.t });
}

/** Who a hero in a group fight is aiming at: a place, or null. */
const aimInGroup = (f, h) => {
  const u = f.units.find((x) => x.h === h);
  const x = u && u.aim;
  return x ? (x.h || x).p : null;
};
