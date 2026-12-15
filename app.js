// StarVault — Matriz (todos contra todos), sem dependências.
// A conta de um golpe: dano base do ataque, passando pelas defesas do alvo (cartas e passivas somadas como o jogo
// soma: (base + Σsoma) × (1 + Σ(mult − 1)) ÷ (1 + Σ(div − 1))), × multiplicador de ataque de quem bate, × cartas
// de situação (Berserk, distância). O golpe tira primeiro do escudo (ou da vida, para quem recebe na vida).
"use strict";

const D = window.SV_DATA;
const R = D.rules;
const SLOT_COLORS = ["var(--s0)", "var(--s1)", "var(--s2)", "var(--s3)"];
const SLOT_HEX = ["#afb9cd", "#46a5ff", "#ff872d", "#c369ff"];
const SLOT_TAG = ["P", "1", "2", "U"];
const KIND_COLOR = { attack: "#f05078", defense: "#50dc8c", active: "#f2c35b", utility: "#50aaff", special: "#a064ff", survival: "#78c8ff" };
const KIND_ORDER = ["attack", "defense", "active", "utility", "special", "survival"];

const TEXT = {
  pt: {
    brand: "MATRIZ",
    title: "StarVault — Matriz",
    lead: "Quantos golpes ou quanto tempo cada ataque leva para derrubar cada personagem (linha ataca coluna), com as cartas de cada lado.",
    attackers: "Quem ataca (linhas)",
    targets: "Quem defende (colunas)",
    hit: "Golpe",
    level: "Nível",
    skill: "Nível das habilidades",
    hp: "Escudo",
    distance: "Distância",
    cards: "Cartas",
    addCard: "+ carta",
    clearCards: "limpar cartas",
    activesOn: "cartas ativas ligadas",
    tower: "perto de torre aliada",
    noCards: "nenhuma carta",
    show: "Mostrar",
    useAbil: "no tempo, a linha do primário também usa as habilidades de dano",
    heroes: "Personagens",
    all: "todos",
    none: "nenhum",
    rowsHint:
      "Linha de habilidade = só aquela habilidade: em Golpes, quantos usos para derrubar; em Tempo, usada sempre que a recarga deixa. Habilidades com mais de um dano ganham uma linha para cada.",
    views: { hits: "Golpes", time: "Tempo até matar", damage: "Dano por golpe", share: "% por golpe", delta: "Diferença das cartas" },
    slots: ["Ataque primário", "Habilidade 1", "Habilidade 2", "Ultimate"],
    allRows: "todas",
    primaryOnly: "só primário",
    hitsHint: "golpes (ou usos) para derrubar · o 1º tiro da Artheya sai com +{bow}% · cartas de vida baixa (Último Recurso) ligam no meio da sequência",
    timeHint: "segundos para derrubar; o 1º golpe sai em 0 s · + = pelo menos (o ritmo real segue o gesto) · ~ = cadência estimada · ? = recarga desconhecida · cartas ativas: usadas em 0 s e de novo a cada recarga",
    damageHint: "dano do 1º golpe (em milhares)",
    shareHint: "quanto do total de vida + escudo do alvo o 1º golpe tira",
    deltaHint: "golpes a mais (+) ou a menos (−) que sem nenhuma carta nos dois lados",
    avgHits: "média à direita: de cada linha · média embaixo: quanto cada alvo aguenta (nas linhas visíveis)",
    avg: "média",
    hits: "golpes",
    uses: "usos",
    seconds: "segundos de dano",
    toKill: "para derrubar",
    noKill: "não derruba",
    firstHit: "1º golpe",
    firstUse: "1º uso",
    of: "de",
    sToKill: "s para derrubar",
    noKillIn: "não derruba em",
    primaryEvery: "primário a cada",
    usedEvery: "usada a cada",
    cooldown: "recarga",
    unknownCd: "a recarga desta habilidade não está disponível",
    dmg: "de dano",
    attacks: "ataca »",
    footer: "Ferramenta de fã, não oficial. Valores aproximados; maestrias e itens não entram.",
    bowFirst: "1º tiro com Tensão cheia (+{bow}%)",
    withoutCards: "sem cartas",
    copies: "cópias",
    credits: "créditos",
    artifact: "não é vendida: vem do artefato capturado",
    search: "buscar carta…",
    close: "fechar",
    lowHpOn: "liga abaixo de {low}% de vida + escudo",
    phases: "muda no golpe",
  },
  en: {
    brand: "MATRIX",
    title: "StarVault — Matrix",
    lead: "How many hits or how long each attack needs to bring down each hero (row attacks column), with each side's cards.",
    attackers: "Attackers (rows)",
    targets: "Targets (columns)",
    hit: "Hit",
    level: "Level",
    skill: "Ability level",
    hp: "Shield",
    distance: "Distance",
    cards: "Cards",
    addCard: "+ card",
    clearCards: "clear cards",
    activesOn: "active cards on",
    tower: "near an allied tower",
    noCards: "no cards",
    show: "Show",
    useAbil: "in time, the primary row also uses the damage abilities",
    heroes: "Heroes",
    all: "all",
    none: "none",
    rowsHint:
      "Ability row = that ability alone: in Hits, how many uses to kill; in Time, used whenever its cooldown allows. Abilities with more than one damage value get one row each.",
    views: { hits: "Hits", time: "Time to kill", damage: "Damage per hit", share: "% per hit", delta: "Card difference" },
    slots: ["Primary attack", "Ability 1", "Ability 2", "Ultimate"],
    allRows: "all",
    primaryOnly: "primary only",
    hitsHint: "hits (or uses) to kill · Artheya's 1st arrow gets +{bow}% · low-health cards (Last Stand) switch on mid-sequence",
    timeHint: "seconds to kill; the 1st hit lands at 0 s · + = at least (the real pace follows the gesture) · ~ = estimated rate · ? = unknown cooldown · active cards: used at 0 s and again after each cooldown",
    damageHint: "damage of the 1st hit (thousands)",
    shareHint: "how much of the target's health + shield the 1st hit takes",
    deltaHint: "hits more (+) or fewer (−) than with no cards on either side",
    avgHits: "right average: each row · bottom average: how much each target takes (over the rows shown)",
    avg: "avg",
    hits: "hits",
    uses: "uses",
    seconds: "seconds of damage",
    toKill: "to kill",
    noKill: "doesn't kill",
    firstHit: "1st hit",
    firstUse: "1st use",
    of: "of",
    sToKill: "s to kill",
    noKillIn: "doesn't kill within",
    primaryEvery: "primary every",
    usedEvery: "used every",
    cooldown: "cooldown",
    unknownCd: "this ability's cooldown is not available",
    dmg: "damage",
    attacks: "hits »",
    footer: "Fan-made, unofficial tool. Approximate values; masteries and items are not included.",
    bowFirst: "1st arrow at full Power Draw (+{bow}%)",
    withoutCards: "no cards",
    copies: "copies",
    credits: "credits",
    artifact: "not sold: comes from the captured artifact",
    search: "search card…",
    close: "close",
    lowHpOn: "switches on below {low}% health + shield",
    phases: "changes at hit",
  },
};

// texts of the colors and base-values windows
Object.assign(TEXT.pt, {
  settings: "Ajustes",
  sumLevel: "nível",
  sumSkill: "habilidades",
  sumCards: "cartas",
  colorsBtn: "Cores",
  valuesBtn: "Valores base",
  edited: "valores alterados",
  colorsTitle: "Cores da matriz",
  presets: "Prontas",
  strong: "Ataque forte (mata rápido)",
  mid: "Meio",
  weak: "Ataque fraco (mata devagar)",
  invert: "inverter",
  reset: "restaurar",
  resetAll: "restaurar tudo",
  valuesTitle: "Valores base",
  valuesHint: "Começam iguais aos do jogo. O que você mudar vale só neste navegador e fica destacado; a matriz refaz as contas na hora.",
  rules: "Regras gerais",
  r_lowHp: "Cartas de vida baixa ligam abaixo de (% de vida + escudo)",
  r_berserkBelow: "Berserk liga abaixo de (% de vida de quem ataca)",
  r_berserk: "Bônus do Berserk (%)",
  r_rangeM: "Limite entre perto e longe (m)",
  r_range: "Bônus das cartas de distância (%)",
  r_bowMax: "Tensão cheia da Artheya (bônus %)",
  r_maxTime: "Tempo máximo da conta de tempo (s)",
  lasts: "dura (s)",
  every: "a cada (s)",
  activeCards: "Cartas ativas com tempo",
  health1: "Vida no nível 1",
  shield1: "Escudo no nível 1",
  growth: "cresce por nível (%)",
  dmgHit: "Dano por golpe",
  dmgSec: "Dano por segundo",
  atLevel1: "no nível 1",
  interval: "Intervalo entre golpes (s)",
  cooldownS: "Recarga (s)",
  durationS: "Duração (s)",
  perLevel: "níveis da habilidade 1 a 5",
  extras: "Usadas junto com o primário (no Tempo)",
  base: "Base",
});
Object.assign(TEXT.en, {
  settings: "Settings",
  sumLevel: "level",
  sumSkill: "abilities",
  sumCards: "cards",
  colorsBtn: "Colors",
  valuesBtn: "Base values",
  edited: "values changed",
  colorsTitle: "Matrix colors",
  presets: "Presets",
  strong: "Strong attack (kills fast)",
  mid: "Middle",
  weak: "Weak attack (kills slowly)",
  invert: "invert",
  reset: "reset",
  resetAll: "reset all",
  valuesTitle: "Base values",
  valuesHint: "They start equal to the game's. What you change only applies in this browser and is highlighted; the matrix recomputes right away.",
  rules: "General rules",
  r_lowHp: "Low-health cards switch on below (% of health + shield)",
  r_berserkBelow: "Berserk switches on below (% of the attacker's health)",
  r_berserk: "Berserk bonus (%)",
  r_rangeM: "Near / far cutoff (m)",
  r_range: "Distance cards bonus (%)",
  r_bowMax: "Artheya's full Power Draw (bonus %)",
  r_maxTime: "Longest time computed (s)",
  lasts: "lasts (s)",
  every: "every (s)",
  activeCards: "Timed active cards",
  health1: "Health at level 1",
  shield1: "Shield at level 1",
  growth: "grows per level (%)",
  dmgHit: "Damage per hit",
  dmgSec: "Damage per second",
  atLevel1: "at level 1",
  interval: "Time between hits (s)",
  cooldownS: "Cooldown (s)",
  durationS: "Duration (s)",
  perLevel: "ability levels 1 to 5",
  extras: "Used along with the primary (in Time)",
  base: "Base",
});

// ------------------------------------------------------------------ state

const DEFAULTS = {
  lang: navigator.language && navigator.language.startsWith("pt") ? "pt" : "en",
  la: 10,
  lt: 10,
  sl: 3,
  hp: 100,
  ahp: 100,
  dist: 5,
  view: "hits",
  abil: true,
  slots: [true, true, true, true],
  hidden: [],
  ac: [], // attacker cards: [key, copies]
  tc: [],
  aAct: false,
  tAct: false,
  tower: false,
  setOpen: null, // settings panel open (null = open on wide screens, closed on phones)
  colors: null, // [strong, middle, weak] as #rrggbb; null = the first preset
  edits: {}, // changed base values: { rules: {key: v}, heroes: {heroKey: {path: array}} }
};
let saved = {};
try {
  saved = JSON.parse(localStorage.getItem("sv_matrix") || "{}");
} catch (e) {}
const S = Object.assign({}, DEFAULTS, saved);
const save = () => localStorage.setItem("sv_matrix", JSON.stringify(S));
const T = () => TEXT[S.lang];
const nm = (o) => (o ? o[S.lang] || o.en || o.pt : "");
const CARD = Object.fromEntries(D.cards.map((c) => [c.key, c]));
if (!S.edits || typeof S.edits !== "object") S.edits = {};
S.ac = S.ac.filter(([k]) => CARD[k]);
S.tc = S.tc.filter(([k]) => CARD[k]);

// ------------------------------------------------------------------ the numbers

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// The game's values as exported; the page's numbers are these plus the user's edits (S.edits).
const ORIG = JSON.parse(JSON.stringify({ heroes: D.heroes, rules: D.rules, maxTime: D.maxTime }));
const BOW_MAX = 1.5;
const sameArr = (a, b) => (a == null || b == null ? a === b : a.length === b.length && a.every((x, i) => (x == null || b[i] == null ? x === b[i] : Math.abs(x - b[i]) < 1e-9)));
/** An ability row whose rhythm is its ability's cooldown: changing the cooldown moves both. */
const linked = (o, j) => o.rows[j].slot > 0 && sameArr(o.rows[j].every, o.values[o.rows[j].value].cooldown);

function applyEdits() {
  const e = S.edits || {};
  Object.assign(R, JSON.parse(JSON.stringify(ORIG.rules)), { bowMax: BOW_MAX });
  D.maxTime = ORIG.maxTime;
  for (const [k, v] of Object.entries(e.rules || {})) {
    if (k === "maxTime") D.maxTime = v;
    else if (k.startsWith("timed.")) {
      const [, i, f] = k.split(".");
      R.timed[+i][f] = v;
    } else R[k] = v;
  }
  D.heroes.forEach((h, n) => {
    const o = ORIG.heroes[n];
    const eh = (e.heroes || {})[h.key] || {};
    h.health = eh.health || o.health;
    h.shield = eh.shield || o.shield;
    h.values.forEach((v, i) => {
      for (const f of ["base", "cooldown", "duration"]) v[f] = eh[`values.${i}.${f}`] || o.values[i][f];
    });
    h.rows.forEach((row, j) => {
      row.every = eh[`rows.${j}.every`] || (linked(o, j) ? h.values[row.value].cooldown : o.rows[j].every);
    });
  });
}
applyEdits();

/** Artheya's Power Draw: ×(1 + 4(bowMax − 1)(h − h²)) (×1.5 at full draw), h = clamp(seconds since the previous arrow − 0.5, 0, 0.5). */
function tension(since) {
  const h = clamp(since - 0.5, 0, 0.5);
  return 1 + 4 * (R.bowMax - 1) * (h - h * h);
}

/** The game's sum of modifiers on one value. */
function aggregate(base, mods) {
  let add = 0,
    mult = 1,
    div = 1,
    over = null;
  for (const m of mods) {
    if (m.op === "add") add += m.v;
    else if (m.op === "mul") mult += m.v - 1;
    else if (m.op === "div") div += m.v - 1;
    else if (m.op === "set" && over === null) over = m.v;
  }
  if (over !== null) return over;
  if (Math.abs(div) < 1e-9) div = 1;
  return ((base + add) * mult) / div;
}

/** Remainder that stays non-negative without losing precision (like Rust's rem_euclid). */
function mod(t, m) {
  const r = t % m;
  return r < 0 ? r + m : r;
}

/** Does a card effect count in this situation? */
function effectOn(when, level, share, ctx) {
  switch (when) {
    case "always":
      return true;
    case "lowHp":
      return share < R.lowHp;
    case "underdog":
      return ctx.oppLevel >= level + 2;
    case "tower":
      return ctx.tower;
    case "actives":
      return ctx.actives;
  }
  if (when.startsWith("timed")) {
    if (!ctx.actives) return false;
    if (ctx.t == null) return true;
    const w = R.timed[+when.slice(5)];
    return mod(ctx.t, w.every) < w.on;
  }
  return true;
}

/** A fighter's numbers: hero at a level, cards, share of health + shield, and the situation. */
function stats(hero, level, cards, share, ctx) {
  const mods = [];
  const tags = new Set();
  const on = [];
  for (const [k, q] of cards) {
    const c = CARD[k];
    if (!c) continue;
    for (const e of c.effects[clamp(q, 1, c.maxQ) - 1]) {
      if (!effectOn(e.when, level, share, ctx)) continue;
      if (e.when !== "always" && !on.includes(c)) on.push(c);
      e.tags.forEach((t) => tags.add(t));
      for (const m of e.mods) mods.push({ a: m.a, op: m.op, v: Array.isArray(m.v) ? m.v[level - 1] : m.v });
    }
  }
  for (const m of hero.passives) mods.push(m);
  const base = (a) => {
    if (a === "hp") return hero.health[level - 1];
    if (a === "shield") return hero.shield[level - 1];
    const t = a.slice(7);
    return hero.attack[t] ? hero.attack[t][level - 1] : 1;
  };
  const get = (a) => aggregate(base(a), mods.filter((m) => m.a === a));
  return { mods, tags, get, on, maxh: get("hp"), maxs: get("shield"), shieldFirst: hero.shieldFirst };
}

function pools(st, share) {
  const total = (st.maxh + st.maxs) * clamp(share, 0, 1);
  if (st.shieldFirst) return [Math.min(st.maxh, total), Math.max(total - st.maxh, 0)];
  return [Math.min(Math.max(total - st.maxs, 0), st.maxh), Math.min(st.maxs, total)];
}

function hitOnce(v, h, s, shieldTakes) {
  let rest = v,
    sl = 0,
    hl = 0;
  if (shieldTakes && s > 0) {
    sl = Math.min(rest, s);
    rest = Math.max(rest - s, 0);
  }
  if (rest > 0) hl = Math.min(rest, h);
  return [sl, hl];
}

const alive = (shieldFirst, h, s) => (shieldFirst ? h + s > 0.5 : h > 0.5);

/** One setting of both sides (the page's controls, or the same with no cards). */
function setup(withCards) {
  return {
    la: S.la,
    lt: S.lt,
    sl: S.sl,
    hp: S.hp / 100,
    ahp: S.ahp / 100,
    dist: S.dist,
    ac: withCards ? S.ac : [],
    tc: withCards ? S.tc : [],
    aAct: S.aAct,
    tAct: S.tAct,
    tower: S.tower,
    abil: S.abil,
  };
}

const attStats = (att, P, t) => stats(att, P.la, P.ac, P.ahp, { oppLevel: P.lt, t, actives: P.aAct, tower: false });
const tgtStats = (tgt, P, share, t) => stats(tgt, P.lt, P.tc, share, { oppLevel: P.la, t, actives: P.tAct, tower: P.tower });

/** Damage of one hit of a value (no Power Draw). */
function hitDamage(value, P, ast, tst) {
  const base = value.skill ? value.base[P.sl - 1] : value.base[P.la - 1];
  let v = aggregate(
    base,
    tst.mods.filter((m) => m.a === "taken." + value.type)
  );
  v *= ast.get("attack." + value.type);
  if (ast.tags.has("berserk") && P.ahp < R.berserkBelow) v *= R.berserk;
  if (ast.tags.has("near") && P.dist <= R.rangeM) v *= R.range;
  if (ast.tags.has("far") && P.dist > R.rangeM) v *= R.range;
  if (tst.tags.has("invincible")) v = 0;
  return v;
}

/** Hits to kill, first hit and pool for one row against one target; the target's low-health cards are re-read hit by hit. */
function hitsCell(att, row, tgt, P) {
  const value = att.values[row.value];
  const ast = attStats(att, P, null);
  const tst = tgtStats(tgt, P, P.hp, null);
  const v = hitDamage(value, P, ast, tst);
  let [h, s] = pools(tst, P.hp);
  const pool = h + s;
  const bonus = value.bow ? tension(Infinity) : 1;
  const out = { hits: null, first: v * bonus, pool, phases: [] };
  if (v <= 0) return out;
  const maxpool = Math.max(tst.maxh + tst.maxs, 1);
  const cache = new Map();
  let n = 0,
    last = null;
  while (alive(tst.shieldFirst, h, s) && n < 100000) {
    const share = (h + s) / maxpool;
    const key = (share < R.lowHp ? 1 : 0) + (share < 0.2 ? 2 : 0);
    let pv = cache.get(key);
    if (pv === undefined) {
      pv = hitDamage(value, P, ast, tgtStats(tgt, P, share, null));
      cache.set(key, pv);
    }
    const dv = n === 0 ? pv * bonus : pv;
    if (last !== null && Math.abs(last - dv) > 1e-9 && n > 0 && !(n === 1 && bonus > 1)) out.phases.push([n + 1, dv]);
    last = dv;
    const [sl, hl] = hitOnce(dv, h, s, tst.shieldFirst);
    if (sl + hl <= 1e-9) break;
    h -= hl;
    s -= sl;
    n++;
  }
  if (!alive(tst.shieldFirst, h, s)) out.hits = n;
  return out;
}

/** What a row uses in the time-to-kill view. */
function sources(att, row, P) {
  const every = row.every[P.sl - 1];
  if (every == null) return [];
  if (row.slot > 0) {
    const v = att.values[row.value];
    return [{ value: row.value, every, duration: v.perSecond && v.duration ? v.duration[P.sl - 1] : null, primary: false }];
  }
  const out = [{ value: row.value, every, energy: row.energy, primary: true }];
  if (P.abil) {
    att.values.forEach((v, i) => {
      if (!v.cooldown || v.cooldown[P.sl - 1] == null) return;
      const dur = v.perSecond ? (v.duration ? v.duration[P.sl - 1] : null) : null;
      if (v.perSecond && dur == null) return;
      out.push({ value: i, every: v.cooldown[P.sl - 1], duration: dur, primary: false });
    });
  }
  return out;
}

/** Which timed active cards are on at second t (bit per card). */
const windows = (t) => R.timed.reduce((acc, w, k) => (mod(t, w.every) < w.on ? acc | (1 << k) : acc), 0);

/** Seconds to kill: every source fires at 0 s and then on its clock; damage per second hits once a second. */
function timeCell(att, row, tgt, P) {
  const src = sources(att, row, P);
  const rep = { time: null, uses: src.map(() => 0), damage: src.map(() => 0), sources: src };
  if (!src.length) return Object.assign(rep, { none: true });
  const st0 = tgtStats(tgt, P, P.hp, null);
  const maxpool = Math.max(st0.maxh + st0.maxs, 1);
  let [h, s] = pools(st0, P.hp);
  const next = src.map(() => 0);
  const energy = src.map(() => 1);
  const lastT = src.map(() => 0);
  const bowLast = src.map(() => -1);
  const cache = new Map();
  const ticks = [];
  for (let guard = 0; guard < 200000; guard++) {
    let tk = -1;
    for (let k = 0; k < ticks.length; k++) if (tk < 0 || ticks[k][0] < ticks[tk][0]) tk = k;
    let si = 0;
    for (let k = 1; k < next.length; k++) if (next[k] < next[si]) si = k;
    let t, i, isTick;
    if (tk >= 0 && ticks[tk][0] <= next[si]) {
      [t, i] = ticks[tk];
      ticks[tk] = ticks[ticks.length - 1];
      ticks.pop();
      isTick = true;
    } else {
      t = next[si];
      i = si;
      isTick = false;
    }
    if (t > D.maxTime) break;
    const so = src[i];
    if (!isTick) {
      if (so.energy) {
        const [cost, regen] = so.energy;
        energy[i] = Math.min(1, energy[i] + regen * (t - lastT[i]));
        lastT[i] = t;
        const need = cost * so.every;
        if (energy[i] + 1e-9 < need) {
          next[i] = t + Math.max((need - energy[i]) / Math.max(regen, 1e-6), 0.01);
          continue;
        }
        energy[i] -= need;
      }
      next[i] = t + so.every;
      if (so.duration != null) {
        const n = Math.max(Math.ceil(so.duration), 1);
        for (let k = 0; k < n; k++) ticks.push([t + k, i]);
        rep.uses[i]++;
        continue;
      }
    }
    const share = (h + s) / maxpool;
    const key = `${i}|${share < R.lowHp ? 1 : 0}|${share < 0.2 ? 1 : 0}|${windows(t)}`;
    let v = cache.get(key);
    if (v === undefined) {
      v = hitDamage(att.values[so.value], P, attStats(att, P, t), tgtStats(tgt, P, share, t));
      cache.set(key, v);
    }
    if (!isTick && so.primary && att.values[so.value].bow) {
      const since = bowLast[i] < 0 ? Infinity : t - bowLast[i];
      bowLast[i] = t;
      v *= tension(since);
    }
    const [sl, hl] = hitOnce(v, h, s, st0.shieldFirst);
    h -= hl;
    s -= sl;
    if (!isTick) rep.uses[i]++;
    rep.damage[i] += sl + hl;
    if (!alive(st0.shieldFirst, h, s)) {
      rep.time = t;
      return rep;
    }
  }
  return rep;
}

// ------------------------------------------------------------------ page

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
// color scale: [strong attack (kills fast), middle, weak attack (kills slowly)]
const PRESETS = [
  { pt: "Verde → vermelho", en: "Green → red", c: ["#24a06c", "#817061", "#de4056"] },
  { pt: "Vermelho → verde", en: "Red → green", c: ["#de4056", "#817061", "#24a06c"] },
  { pt: "Azul → laranja (daltonismo)", en: "Blue → orange (color-blind)", c: ["#2f7fd8", "#6c6c84", "#e07b24"] },
  { pt: "Ciano → escuro", en: "Cyan → dark", c: ["#22b8d8", "#28608f", "#262b52"] },
];
const scaleColors = () => (Array.isArray(S.colors) && S.colors.length === 3 ? S.colors : PRESETS[0].c);
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const heat = (k) => {
  k = clamp(k, 0, 1);
  const c = scaleColors().map(hexRgb);
  const [a, b, u] = k < 0.5 ? [c[0], c[1], k * 2] : [c[1], c[2], k * 2 - 1];
  return `rgb(${a.map((x, i) => Math.round(x * (1 - u) + b[i] * u)).join(",")})`;
};
/** Dark text on light cells, white on dark ones. */
const ink = (bg) => {
  const m = /rgb\((\d+),(\d+),(\d+)\)/.exec(bg);
  if (!m) return "#fff";
  const [r, g, b] = m.slice(1).map(Number);
  return 0.299 * r + 0.587 * g + 0.114 * b > 165 ? "#10131f" : "#fff";
};
const fill = (s) => s.replace("{bow}", fmtNum((R.bowMax - 1) * 100, 1)).replace("{low}", fmtNum(R.lowHp * 100, 1));
const fmtInt = (v) => Math.round(v).toLocaleString(S.lang === "pt" ? "pt-BR" : "en-US");
const fmtNum = (v, d = 1) => v.toLocaleString(S.lang === "pt" ? "pt-BR" : "en-US", { maximumFractionDigits: d, minimumFractionDigits: 0 });

function words(name) {
  return name.replace(/[^\p{L}\p{N} ]/gu, " ").split(/\s+/).filter(Boolean);
}
function initials(name) {
  const w = words(name);
  if (w.length >= 2) return (w[0][0] + w[w.length - 1][0]).toUpperCase();
  return (w[0] || "?").slice(0, 2).toUpperCase();
}
function heroColor(key) {
  let x = 0;
  for (const c of key) x = (x * 31 + c.charCodeAt(0)) % 360;
  return `hsl(${x},55%,42%)`;
}
function tile(hero) {
  const n = esc(nm(hero.name));
  return `<span class="tile" style="background:${heroColor(hero.key)}" title="${n}"><img src="${hero.portrait}" alt="${n}" loading="lazy" onerror="this.remove()"><b>${initials(nm(hero.name))}</b></span>`;
}
function cardTile(c) {
  const col = KIND_COLOR[c.kind] || "#888";
  return `<span class="ctile" style="border-color:${col};color:${col};background:${col}22">${initials(nm(c.name))}</span>`;
}
function cardTip(c, q) {
  const t = T();
  const vals = c.values[S.lang][q - 1] || [];
  let html = `<b style="color:${KIND_COLOR[c.kind]}">${esc(nm(c.name))}</b> <span class="m">· ${esc(nm(c.kindName))}${c.maxQ > 1 ? ` · ${q}/${c.maxQ} ${t.copies}` : ""}${c.shop && c.price ? ` · ${fmtInt(c.price)} ${t.credits}` : ""}</span>`;
  const text = c.text[S.lang][q - 1];
  if (text) html += `<br>${esc(text)}`;
  if (vals.length) html += `<br><span class="m">${vals.map(esc).join("<br>")}</span>`;
  if (!c.shop) html += `<br><span class="g">${t.artifact}</span>`;
  return html;
}

function texts() {
  document.documentElement.lang = S.lang === "pt" ? "pt-BR" : "en";
  document.title = T().title;
  document.querySelectorAll("[data-t]").forEach((el) => (el.textContent = T()[el.dataset.t]));
  document.querySelectorAll(".lang button").forEach((b) => b.classList.toggle("on", b.dataset.lang === S.lang));
}

function rerender() {
  save();
  controls();
  draw();
}

function cardList(side) {
  const box = $(side + "_cards");
  const list = S[side];
  const t = T();
  box.innerHTML = "";
  if (!list.length) {
    const p = document.createElement("span");
    p.className = "hint";
    p.textContent = t.noCards;
    box.appendChild(p);
  }
  list.forEach(([k, q], idx) => {
    const c = CARD[k];
    const chip = document.createElement("span");
    chip.className = "chip";
    chip.dataset.tip = "card";
    chip.dataset.key = k;
    chip.dataset.q = q;
    let dots = "";
    if (c.maxQ > 1) {
      dots = '<span class="dots">';
      for (let n = 1; n <= c.maxQ; n++) dots += `<i data-n="${n}" class="${n <= q ? "on" : ""}" style="--c:${KIND_COLOR[c.kind]}"></i>`;
      dots += "</span>";
    }
    chip.innerHTML = `${cardTile(c)}<span class="cname">${esc(nm(c.name))}</span>${dots}<button class="x" title="×">×</button>`;
    chip.querySelectorAll(".dots i").forEach(
      (d) =>
        (d.onclick = () => {
          list[idx][1] = +d.dataset.n;
          rerender();
        })
    );
    chip.querySelector(".x").onclick = () => {
      list.splice(idx, 1);
      rerender();
    };
    box.appendChild(chip);
  });
  const add = document.createElement("button");
  add.className = "small";
  add.textContent = t.addCard;
  add.onclick = () => openPicker(side);
  box.appendChild(add);
}

function openPicker(side) {
  const t = T();
  const dlg = $("picker");
  const taken = new Set(S[side].map(([k]) => k));
  // the tooltip goes inside the dialog while it is open (a modal dialog covers the rest of the page)
  const box = $("tip");
  let q = "";
  const paint = () => {
    let html = `<div class="phead"><input id="pq" placeholder="${t.search}" value="${esc(q)}"><button class="small" id="pclose">${t.close}</button></div><div class="plist">`;
    for (const kind of KIND_ORDER) {
      const list = D.cards.filter((c) => c.kind === kind && !taken.has(c.key) && (!q || nm(c.name).toLowerCase().includes(q)));
      if (!list.length) continue;
      html += `<h3 style="color:${KIND_COLOR[kind]}">${esc(nm(list[0].kindName))}</h3><div class="pgrid">`;
      for (const c of list) html += `<button class="pcard" data-key="${c.key}" data-tip="card" data-q="${c.maxQ}">${cardTile(c)}<span>${esc(nm(c.name))}</span></button>`;
      html += "</div>";
    }
    dlg.innerHTML = html + "</div>";
    dlg.appendChild(box);
    const input = $("pq");
    input.oninput = () => {
      q = input.value.toLowerCase();
      paint();
      const i2 = $("pq");
      i2.focus();
      i2.setSelectionRange(i2.value.length, i2.value.length);
    };
    $("pclose").onclick = () => dlg.close();
    dlg.querySelectorAll(".pcard").forEach(
      (b) =>
        (b.onclick = () => {
          S[side].push([b.dataset.key, 1]);
          dlg.close();
          rerender();
        })
    );
  };
  paint();
  dlg.onmousemove = (e) => tip(e);
  dlg.onmouseleave = () => (box.style.display = "none");
  dlg.onclose = () => {
    box.style.display = "none";
    document.body.appendChild(box);
  };
  dlg.showModal();
  $("pq").focus();
}

function controls() {
  const t = T();
  const fmt = { hp: (v) => v + "%", ahp: (v) => v + "%", dist: (v) => v + " m" };
  for (const k of ["la", "lt", "sl", "hp", "ahp", "dist"]) {
    const el = $(k);
    el.value = S[k];
    $(k + "_v").textContent = fmt[k] ? fmt[k](S[k]) : S[k];
    el.oninput = () => {
      S[k] = +el.value;
      $(k + "_v").textContent = fmt[k] ? fmt[k](S[k]) : S[k];
      save();
      draw();
    };
  }
  for (const [id, k] of [
    ["abil", "abil"],
    ["aAct", "aAct"],
    ["tAct", "tAct"],
    ["tower", "tower"],
  ]) {
    $(id).checked = S[k];
    $(id).onchange = () => {
      S[k] = $(id).checked;
      save();
      draw();
    };
  }
  cardList("ac");
  cardList("tc");
  $("clear").onclick = () => {
    S.ac = [];
    S.tc = [];
    rerender();
  };
  const view = $("view");
  view.innerHTML = "";
  for (const [k, label] of Object.entries(t.views)) {
    const b = document.createElement("button");
    b.textContent = label;
    b.className = S.view === k ? "on" : "";
    b.onclick = () => {
      S.view = k;
      rerender();
    };
    view.appendChild(b);
  }
  $("abil_wrap").style.display = S.view === "time" ? "" : "none";
  // roster
  const roster = $("roster");
  roster.innerHTML = "";
  for (const h of D.heroes) {
    const b = document.createElement("button");
    b.innerHTML = `${tile(h)}<span>${esc(nm(h.name))}</span>`;
    b.className = S.hidden.includes(h.key) ? "off" : "";
    b.onclick = () => {
      S.hidden = S.hidden.includes(h.key) ? S.hidden.filter((x) => x !== h.key) : S.hidden.concat(h.key);
      rerender();
    };
    roster.appendChild(b);
  }
  for (const [label, fn] of [
    [t.all, () => (S.hidden = [])],
    [t.none, () => (S.hidden = D.heroes.map((h) => h.key))],
  ]) {
    const b = document.createElement("button");
    b.textContent = label;
    b.onclick = () => {
      fn();
      rerender();
    };
    roster.appendChild(b);
  }
  // row kinds
  const slots = $("slots");
  slots.innerHTML = "";
  t.slots.forEach((label, k) => {
    const l = document.createElement("label");
    l.innerHTML = `<input type="checkbox" ${S.slots[k] ? "checked" : ""}><span class="swatch" style="background:${SLOT_COLORS[k]};opacity:${S.slots[k] ? 1 : 0.3}"></span><span style="color:${S.slots[k] ? SLOT_COLORS[k] : "var(--dim)"}">${label}</span>`;
    l.querySelector("input").onchange = (e) => {
      S.slots[k] = e.target.checked;
      rerender();
    };
    slots.appendChild(l);
  });
  for (const [label, val] of [
    [t.allRows, [true, true, true, true]],
    [t.primaryOnly, [true, false, false, false]],
  ]) {
    const b = document.createElement("button");
    b.className = "small";
    b.textContent = label;
    b.onclick = () => {
      S.slots = val.slice();
      rerender();
    };
    slots.appendChild(b);
  }
}

let cells = []; // [row][col] details for the tooltip
let shown = { rows: [], cols: [] };

function cellView(c, row) {
  switch (S.view) {
    case "hits":
      return c.hits == null ? ["—", "var(--panel2)"] : [String(c.hits), heat((c.hits - 3) / 30)];
    case "damage":
      return [fmtNum(Math.round(c.first / 100) / 10) + "k", heat(1 - c.first / c.maxd)];
    case "share": {
      const s = c.pool > 0 ? c.first / c.pool : 0;
      return [Math.round(Math.min(s * 100, 999)) + "%", heat(1 - s / 0.25)];
    }
    case "delta": {
      if (c.hits == null || c.base.hits == null) return [c.hits === c.base.hits ? "—" : c.hits == null ? "∞" : "↓", "var(--panel2)"];
      const d = c.hits - c.base.hits;
      if (d === 0) return ["0", "var(--panel2)"];
      return [(d > 0 ? "+" : "−") + Math.abs(d), d > 0 ? heat(0.85) : heat(0.1)];
    }
    case "time": {
      const r = c.time;
      if (r.none) return ["?", "var(--panel2)"];
      if (r.time == null) return [">" + D.maxTime, "var(--panel2)"];
      const mark = row.slot === 0 && row.estimated ? "~" : "";
      const plus = row.slot === 0 && row.minimum ? "+" : "";
      const v = r.time < 10 ? fmtNum(r.time, 1) : fmtNum(r.time, 0);
      return [mark + v + plus, heat((r.time - 1) / 25)];
    }
  }
  return ["", ""];
}

function draw() {
  const t = T();
  const P = setup(true);
  const P0 = setup(false);
  const cols = D.heroes.filter((h) => !S.hidden.includes(h.key));
  const rows = [];
  for (const h of D.heroes) {
    if (S.hidden.includes(h.key)) continue;
    for (const r of h.rows) if (S.slots[Math.min(r.slot, 3)]) rows.push({ hero: h, row: r });
  }
  shown = { rows, cols };
  $("viewHint").textContent = { hits: fill(t.hitsHint), time: t.timeHint, damage: t.damageHint, share: t.shareHint, delta: t.deltaHint }[S.view];
  $("avgHint").textContent = t.avgHits;
  const nc = S.ac.length + S.tc.length;
  $("setsum").textContent = `${t.sumLevel} ${S.la} » ${S.lt} · ${t.sumSkill} ${S.sl} · ${nc} ${t.sumCards}`;
  cells = rows.map(({ hero, row }) =>
    cols.map((tgt) => {
      const c = hitsCell(hero, row, tgt, P);
      if (S.view === "time") c.time = timeCell(hero, row, tgt, P);
      if (S.view === "delta") c.base = hitsCell(hero, row, tgt, P0);
      return c;
    })
  );
  const maxd = Math.max(1, ...cells.flat().map((c) => c.first));
  cells.flat().forEach((c) => (c.maxd = maxd));
  const num = (c) => {
    if (S.view === "time") return c.time && c.time.time != null ? c.time.time : null;
    if (S.view === "delta") return c.hits != null && c.base.hits != null ? c.hits - c.base.hits : null;
    return c.hits;
  };
  const avg = (list) => {
    const v = list.map(num).filter((x) => x != null);
    return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
  };
  const unit = S.view === "time" ? " s" : "";
  let html = `<thead><tr><th class="rowhead corner">${t.attacks}</th>`;
  cols.forEach((c, j) => (html += `<th class="col" data-c="${j}">${tile(c)}</th>`));
  html += `<th class="col" style="color:var(--dim);font-weight:400;font-size:12px">${t.avg}</th></tr></thead><tbody>`;
  rows.forEach(({ hero, row }, i) => {
    const firstOfHero = i === 0 || rows[i - 1].hero !== hero;
    const col = SLOT_HEX[row.slot];
    const name = esc(nm(row.name));
    html += `<tr class="${firstOfHero ? "first-of-hero" : ""}"><th class="rowhead" data-r="${i}"><div class="rh" style="border-color:${col}">`;
    html += firstOfHero ? tile(hero) : `<span class="ghost"></span>`;
    html += `<span class="badge" style="border-color:${col};color:${col};background:${col}22">${SLOT_TAG[row.slot]}</span><span class="rname" style="color:${col}">${name}</span></div></th>`;
    cells[i].forEach((c, j) => {
      const [txt, bg] = cellView(c, row);
      html += `<td class="c${txt.length > 4 ? " small" : ""}" style="background:${bg};color:${ink(bg)}" data-r="${i}" data-c="${j}">${txt}</td>`;
    });
    const a = avg(cells[i]);
    html += `<td class="avg">${a == null ? "—" : fmtNum(a, 1) + unit}</td></tr>`;
  });
  html += `</tbody><tfoot><tr><th class="rowhead">${t.avg}</th>`;
  cols.forEach((_, j) => {
    const a = avg(cells.map((r) => r[j]));
    html += `<td class="avg">${a == null ? "—" : fmtNum(a, 1)}</td>`;
  });
  html += `<td></td></tr></tfoot>`;
  $("mx").innerHTML = html;
}

function cellTip(i, j) {
  const t = T();
  const { hero, row } = shown.rows[i];
  const tgt = shown.cols[j];
  const c = cells[i][j];
  const value = hero.values[row.value];
  const typeName = nm(D.types[value.type].name);
  let html = `<b>${esc(nm(hero.name))} » ${esc(nm(tgt.name))}</b><br><span style="color:${SLOT_HEX[row.slot]}">${t.slots[row.slot]} · ${esc(nm(row.name))}</span> <span class="m">(${typeName})</span><br>`;
  if (S.view === "time") {
    const r = c.time;
    if (r.none) html += `<span class="m">${t.unknownCd}</span><br>`;
    else {
      html += r.time != null ? `<span class="g">${fmtNum(r.time, 1)} ${t.sToKill}</span><br>` : `<span class="m">${t.noKillIn} ${D.maxTime} s</span><br>`;
      const every = row.every[S.sl - 1];
      html +=
        row.slot > 0
          ? `<span class="m">${t.usedEvery} ${fmtNum(every, 1)} s (${t.cooldown})</span><br>`
          : `<span class="m">${t.primaryEvery} ${fmtNum(every, 2)} s — ${esc(nm(row.everySource))}</span><br>`;
      r.sources.forEach((so, k) => {
        if (r.uses[k] > 0) html += `<span class="m">${esc(k === 0 ? nm(row.name) : nm(hero.values[so.value].name))}: ${r.uses[k]}× · ${fmtInt(r.damage[k])} ${t.dmg}</span><br>`;
      });
    }
  }
  const first = row.slot > 0 ? t.firstUse : t.firstHit;
  html += `${first}: ${fmtInt(c.first)} ${t.of} ${fmtInt(c.pool)} (${c.pool > 0 ? fmtNum((c.first / c.pool) * 100, 1) : 0}%)<br>`;
  if (c.hits == null) html += `<span class="m">${t.noKill}</span>`;
  else {
    const what = row.slot > 0 ? (value.perSecond ? t.seconds : t.uses) : t.hits;
    html += `<span class="g">${c.hits} ${what} ${t.toKill}</span>`;
  }
  if (S.view === "delta" && c.base) html += `<br><span class="m">${t.withoutCards}: ${c.base.hits == null ? t.noKill : c.base.hits + " " + t.hits}</span>`;
  for (const [n, v] of c.phases) html += `<br><span class="m">${t.phases} ${n}: ${fmtInt(v)}</span>`;
  if (value.bow) html += `<br><span class="m">${fill(t.bowFirst)}</span>`;
  return html;
}

function tip(e, sheet) {
  const box = $("tip");
  const el = e.target.closest("td.c, th.rowhead, th.col, [data-tip]");
  let html = null;
  if (el) {
    if (el.dataset.tip === "card") html = cardTip(CARD[el.dataset.key], +el.dataset.q || 1);
    else if (el.matches("td.c")) html = cellTip(+el.dataset.r, +el.dataset.c);
    else if (el.matches("th.col") && el.dataset.c != null) {
      const h = shown.cols[+el.dataset.c];
      html = `<b>${esc(nm(h.name))}</b><br><span class="m">${esc(nm(h.role))}</span>`;
    } else if (el.matches("th.rowhead") && el.dataset.r != null) {
      const { hero, row } = shown.rows[+el.dataset.r];
      const v = hero.values[row.value];
      html = `<b>${esc(nm(hero.name))}</b> <span class="m">· ${esc(nm(hero.role))}</span><br><span style="color:${SLOT_HEX[row.slot]}">${T().slots[row.slot]} · ${esc(nm(row.name))}</span><br><span class="m">${esc(nm(D.types[v.type].name))}</span>`;
    }
  }
  if (!html) {
    box.style.display = "none";
    return;
  }
  box.innerHTML = html;
  box.style.display = "block";
  box.classList.toggle("sheet", !!sheet);
  if (sheet) {
    box.style.left = box.style.top = "";
    return;
  }
  const x = Math.min(e.clientX + 14, window.innerWidth - box.offsetWidth - 8);
  const y = Math.min(e.clientY + 14, window.innerHeight - box.offsetHeight - 8);
  box.style.left = x + "px";
  box.style.top = y + "px";
}

// ------------------------------------------------------------------ colors window

function legend() {
  const t = T();
  const c = scaleColors();
  $("legend").innerHTML = `<span>${t.strong}</span><i style="background:linear-gradient(90deg,${c[0]},${c[1]},${c[2]})"></i><span>${t.weak}</span>`;
}

function openColors() {
  const t = T();
  const dlg = $("colors");
  const paint = () => {
    const c = scaleColors();
    let html = `<div class="phead"><b>${t.colorsTitle}</b><span class="sp"></span><button class="small" id="cclose">${t.close}</button></div><div class="cbody">`;
    html += `<div class="cbar" style="background:linear-gradient(90deg,${c[0]},${c[1]},${c[2]})"></div>`;
    html += `<div class="crow">`;
    [t.strong, t.mid, t.weak].forEach((label, i) => (html += `<label class="cpick"><input type="color" data-i="${i}" value="${c[i]}"><span>${label}</span></label>`));
    html += `</div><div class="crow"><button class="small" id="cinv">⇄ ${t.invert}</button><button class="small" id="creset">${t.reset}</button></div>`;
    html += `<h3>${t.presets}</h3><div class="crow">`;
    PRESETS.forEach((p, i) => (html += `<button class="preset" data-p="${i}"><i style="background:linear-gradient(90deg,${p.c.join(",")})"></i>${esc(p[S.lang])}</button>`));
    dlg.innerHTML = html + "</div></div>";
    const set = (cols) => {
      S.colors = cols;
      save();
      legend();
      draw();
      paint();
    };
    dlg.querySelectorAll("input[type=color]").forEach(
      (inp) =>
        (inp.onchange = () => {
          const cols = scaleColors().slice();
          cols[+inp.dataset.i] = inp.value;
          set(cols);
        })
    );
    dlg.querySelectorAll(".preset").forEach((b) => (b.onclick = () => set(PRESETS[+b.dataset.p].c.slice())));
    $("cinv").onclick = () => set(scaleColors().slice().reverse());
    $("creset").onclick = () => set(null);
    $("cclose").onclick = () => dlg.close();
  };
  paint();
  dlg.showModal();
}

// ------------------------------------------------------------------ base values window

const pathGet = (o, path) => path.split(".").reduce((x, k) => (x == null ? x : x[k]), o);
const heroEdits = (key) => ((S.edits.heroes || {})[key] || {});
const editedCount = () => Object.keys(S.edits.rules || {}).length + Object.values(S.edits.heroes || {}).reduce((a, h) => a + Object.keys(h).length, 0);
const nfmt = (v, d = 4) => (v == null ? "" : String(+v.toFixed(d)));

function badge() {
  const n = editedCount();
  const el = $("edited");
  el.hidden = !n;
  el.textContent = `● ${T().edited} (${n})`;
}

function changed() {
  applyEdits();
  save();
  badge();
  draw();
}

function setRule(k, v) {
  const r = (S.edits.rules = S.edits.rules || {});
  const orig = k === "maxTime" ? ORIG.maxTime : k.startsWith("timed.") ? pathGet(ORIG.rules, k) : k === "bowMax" ? BOW_MAX : ORIG.rules[k];
  if (v == null || !isFinite(v) || Math.abs(v - orig) < 1e-9) delete r[k];
  else r[k] = v;
  if (!Object.keys(r).length) delete S.edits.rules;
  changed();
}

function setHero(n, path, arr) {
  const key = D.heroes[n].key;
  const hs = (S.edits.heroes = S.edits.heroes || {});
  const h = (hs[key] = hs[key] || {});
  if (sameArr(arr, pathGet(ORIG.heroes[n], path))) delete h[path];
  else h[path] = arr;
  if (!Object.keys(h).length) delete hs[key];
  if (!Object.keys(hs).length) delete S.edits.heroes;
  changed();
}

/** Growth per level of a 33-level line, in % of level 1 (the game's lines are straight). */
function growthOf(arr, fallback) {
  return arr[0] ? ((arr[1] - arr[0]) / arr[0]) * 100 : fallback;
}

function openValues(start) {
  const t = T();
  const dlg = $("values");
  let sel = start == null ? -1 : start; // -1 = general rules
  const num = (attrs, v, orig) => `<input type="number" step="any" ${attrs} value="${nfmt(v)}" placeholder="?" class="${sameArr([v], [orig]) ? "" : "ed"}" title="${t.base}: ${orig == null ? "?" : nfmt(orig)}">`;
  // a 33-level line: level 1 + growth %
  const lineField = (label, path, cur, orig, fb) =>
    `<div class="fld" data-path="${path}" data-type="line"><span class="fl">${label}</span>${num('data-part="b"', cur[0], orig[0])}<span class="u">${t.atLevel1}</span>${num('data-part="p"', growthOf(cur, fb), growthOf(orig, fb))}<span class="u">${t.growth}</span></div>`;
  // 5 ability levels (or one number when all levels share it)
  const fiveField = (label, path, cur, orig, single) => {
    if (single) return `<div class="fld" data-path="${path}" data-type="all"><span class="fl">${label}</span>${num("", cur[0], orig[0])}</div>`;
    let h = `<div class="fld" data-path="${path}" data-type="five"><span class="fl">${label}<small>${t.perLevel}</small></span><span class="five">`;
    for (let i = 0; i < 5; i++) h += num(`data-i="${i}"`, cur[i], orig[i]);
    return h + "</span></div>";
  };
  const dmgField = (h, o, vi) => {
    const v = h.values[vi];
    const ov = o.values[vi];
    const label = v.perSecond ? t.dmgSec : t.dmgHit;
    return v.base.length === 5 ? fiveField(label, `values.${vi}.base`, v.base, ov.base) : lineField(label, `values.${vi}.base`, v.base, ov.base, 7.5);
  };
  const ruleField = (k, label, cur, orig, toShow, fromShow) =>
    `<div class="fld" data-rule="${k}"><span class="fl">${label}</span>${num("", toShow(cur), toShow(orig))}</div>`;
  const pct = (v) => v * 100;
  const bonus = (v) => (v - 1) * 100;

  const form = () => {
    let html = "";
    if (sel < 0) {
      html += `<h3>${t.rules}</h3>`;
      html += ruleField("lowHp", t.r_lowHp, R.lowHp, ORIG.rules.lowHp, pct);
      html += ruleField("berserkBelow", t.r_berserkBelow, R.berserkBelow, ORIG.rules.berserkBelow, pct);
      html += ruleField("berserk", t.r_berserk, R.berserk, ORIG.rules.berserk, bonus);
      html += ruleField("rangeM", t.r_rangeM, R.rangeM, ORIG.rules.rangeM, (v) => v);
      html += ruleField("range", t.r_range, R.range, ORIG.rules.range, bonus);
      html += ruleField("bowMax", t.r_bowMax, R.bowMax, BOW_MAX, bonus);
      html += ruleField("maxTime", t.r_maxTime, D.maxTime, ORIG.maxTime, (v) => v);
      html += `<h3>${t.activeCards}</h3>`;
      R.timed.forEach((w, k) => {
        const card = D.cards.find((c) => c.effects.some((lv) => lv.some((e) => e.when === "timed" + k)));
        const name = card ? esc(nm(card.name)) : "#" + (k + 1);
        html += ruleField(`timed.${k}.on`, `${name}: ${t.lasts}`, w.on, ORIG.rules.timed[k].on, (v) => v);
        html += ruleField(`timed.${k}.every`, `${name}: ${t.every}`, w.every, ORIG.rules.timed[k].every, (v) => v);
      });
    } else {
      const h = D.heroes[sel];
      const o = ORIG.heroes[sel];
      const shieldG = growthOf(o.shield, 6.5);
      html += `<h3>${tile(h)} ${esc(nm(h.name))} <span class="m">· ${esc(nm(h.role))}</span>${Object.keys(heroEdits(h.key)).length ? `<button class="small" id="vhreset">${t.reset}</button>` : ""}</h3>`;
      html += lineField(t.health1, "health", h.health, o.health, shieldG);
      html += lineField(t.shield1, "shield", h.shield, o.shield, shieldG);
      const used = new Set();
      h.rows.forEach((row, j) => {
        const v = h.values[row.value];
        const col = SLOT_HEX[row.slot];
        html += `<div class="vrow" style="border-color:${col}"><div class="vrh"><span class="badge" style="border-color:${col};color:${col};background:${col}22">${SLOT_TAG[row.slot]}</span><b style="color:${col}">${esc(nm(row.name))}</b><span class="m">${t.slots[row.slot]} · ${esc(nm(D.types[v.type].name))}</span></div>`;
        html += dmgField(h, o, row.value);
        if (row.slot === 0) {
          const single = o.rows[j].every.every((x) => x === o.rows[j].every[0]);
          html += fiveField(t.interval, `rows.${j}.every`, row.every, o.rows[j].every, single);
        } else if (linked(o, j)) {
          html += fiveField(t.cooldownS, `values.${row.value}.cooldown`, v.cooldown || [null, null, null, null, null], o.values[row.value].cooldown || [null, null, null, null, null]);
          used.add(row.value);
        } else html += fiveField(t.cooldownS, `rows.${j}.every`, row.every, o.rows[j].every);
        if (v.perSecond && v.duration) html += fiveField(t.durationS, `values.${row.value}.duration`, v.duration, o.values[row.value].duration);
        html += "</div>";
        if (row.slot > 0) used.add(row.value);
      });
      const extras = h.values.map((v, i) => i).filter((i) => !used.has(i) && h.values[i].cooldown && !h.rows.some((r) => r.slot === 0 && r.value === i));
      if (extras.length) {
        html += `<h3>${t.extras}</h3>`;
        for (const i of extras) {
          const v = h.values[i];
          html += `<div class="vrow"><div class="vrh"><b>${esc(nm(v.name))}</b></div>`;
          html += dmgField(h, o, i);
          html += fiveField(t.cooldownS, `values.${i}.cooldown`, v.cooldown, o.values[i].cooldown);
          if (v.perSecond && v.duration) html += fiveField(t.durationS, `values.${i}.duration`, v.duration, o.values[i].duration);
          html += "</div>";
        }
      }
    }
    $("vform").innerHTML = html;
    const r = $("vhreset");
    if (r)
      r.onclick = () => {
        delete S.edits.heroes[D.heroes[sel].key];
        if (!Object.keys(S.edits.heroes).length) delete S.edits.heroes;
        changed();
        paint();
      };
  };

  const read = (inp) => (inp.value.trim() === "" ? null : +inp.value.replace(",", "."));
  const onChange = (e) => {
    const inp = e.target;
    const fld = inp.closest(".fld");
    if (!fld) return;
    if (fld.dataset.rule) {
      const k = fld.dataset.rule;
      let v = read(inp);
      if (v == null) v = NaN;
      else if (k === "lowHp" || k === "berserkBelow") v /= 100;
      else if (k === "berserk" || k === "range" || k === "bowMax") v = 1 + v / 100;
      setRule(k, v);
    } else {
      const path = fld.dataset.path;
      const ins = [...fld.querySelectorAll("input")];
      let arr;
      if (fld.dataset.type === "line") {
        const b = read(ins[0]) || 0;
        const p = read(ins[1]) || 0;
        arr = Array.from({ length: 33 }, (_, i) => b * (1 + (p / 100) * i));
      } else if (fld.dataset.type === "all") {
        const v = read(ins[0]);
        arr = [v, v, v, v, v];
      } else arr = ins.map(read);
      if (arr.every((x) => x == null)) arr = pathGet(ORIG.heroes[sel], path);
      setHero(sel, path, arr);
    }
    paint();
  };

  const paint = () => {
    const keep = dlg.querySelector(".vform") ? dlg.querySelector(".vform").scrollTop : 0;
    let html = `<div class="phead"><b>${t.valuesTitle}</b><span class="hint">${t.valuesHint}</span><span class="sp"></span><button class="small" id="vreset">${t.resetAll}</button><button class="small" id="vclose">${t.close}</button></div>`;
    html += `<div class="vbody"><nav class="vnav"><button data-n="-1" class="${sel < 0 ? "on" : ""}">${t.rules}${S.edits.rules ? " <i>●</i>" : ""}</button>`;
    D.heroes.forEach((h, n) => (html += `<button data-n="${n}" class="${sel === n ? "on" : ""}">${tile(h)}<span>${esc(nm(h.name))}</span>${Object.keys(heroEdits(h.key)).length ? " <i>●</i>" : ""}</button>`));
    html += `</nav><div class="vform" id="vform"></div></div>`;
    dlg.innerHTML = html;
    form();
    dlg.querySelector(".vform").scrollTop = keep;
    dlg.querySelectorAll(".vnav button").forEach(
      (b) =>
        (b.onclick = () => {
          sel = +b.dataset.n;
          paint();
          dlg.querySelector(".vform").scrollTop = 0;
        })
    );
    $("vform").addEventListener("change", onChange);
    $("vreset").onclick = () => {
      S.edits = {};
      changed();
      paint();
    };
    $("vclose").onclick = () => dlg.close();
  };
  paint();
  dlg.showModal();
}

// for the check script (node): the numbers without the page
if (typeof module !== "undefined") module.exports = { S, hitsCell, timeCell, setup, CARD, hitDamage, attStats, tgtStats, stats, applyEdits, D, R };
else {
  document.querySelectorAll(".lang button").forEach(
    (b) =>
      (b.onclick = () => {
        S.lang = b.dataset.lang;
        save();
        texts();
        rerender();
        legend();
        badge();
      })
  );
  $("colorsBtn").onclick = openColors;
  $("valuesBtn").onclick = () => openValues();
  $("edited").onclick = () => openValues();
  // mouse: the tip follows the pointer; touch: a tap shows it as a sheet at the bottom, a tap elsewhere hides it
  const noHover = matchMedia("(hover: none)");
  let touch = noHover.matches;
  document.addEventListener("pointerdown", (e) => (touch = e.pointerType !== "mouse" || noHover.matches), true);
  document.addEventListener("mousemove", (e) => {
    if (!touch && !$("picker").open) tip(e);
  });
  document.addEventListener("click", (e) => {
    if (!touch) return;
    document.querySelectorAll("td.c.hl").forEach((c) => c.classList.remove("hl"));
    if (e.target.closest("button, input, label, .dots, summary, dialog")) return void ($("tip").style.display = "none");
    tip(e, true);
    const td = e.target.closest("td.c");
    if (td && $("tip").style.display !== "none") td.classList.add("hl");
  });
  const sw = $("setwrap");
  sw.open = S.setOpen == null ? !matchMedia("(max-width: 700px)").matches : S.setOpen;
  sw.ontoggle = () => {
    S.setOpen = sw.open;
    save();
  };
  texts();
  controls();
  draw();
  legend();
  badge();
}
