// StarVault — Duelo: dois personagens lutando no relógio, sem dependências.
// Usa os números da matriz (data.js + app.js: vida, escudo, ataques, cartas, valores alterados pelo usuário) e o que
// cada habilidade, maestria e carta ativa faz no tempo (duel-data.js). Cada golpe passa pela mesma conta da matriz.
"use strict";

const K = window.SV_KITS;
const EPS = 1e-6;
const HERO = Object.fromEntries(D.heroes.map((h) => [h.key, h]));
const SIDE_HEX = ["#62d6f8", "#f05078"];
const STATE_HEX = {
  stun: "#f3c55f",
  freeze: "#8cdcff",
  disarm: "#ff8c3c",
  mute: "#be6eff",
  root: "#c08a5a",
  slow: "#7f93bd",
  haste: "#50dc8c",
  invincible: "#ffffff",
  controlImmune: "#3cd2be",
  invisible: "#98a1bf",
  noHeal: "#d0506a",
  deathProof: "#96ffaa",
};

const DTEXT = {
  pt: {
    brand: "DUELO",
    title: "StarVault — Duelo",
    lead: "Dois personagens lutando no relógio: ataque primário, habilidades, cartas ativas e maestrias. Estados (atordoar, silenciar, invencível…) mudam o rumo da luta.",
    navMatrix: "Matriz",
    navDuel: "Duelo",
    fighter: ["Lutador A", "Lutador B"],
    change: "trocar",
    pickHero: "Escolha o personagem",
    close: "fechar",
    search: "buscar carta…",
    level: "Nível",
    skill: "Nível das habilidades",
    hp0: "Vida + escudo no início",
    cards: "Cartas",
    addCard: "+ carta",
    noCards: "sem cartas",
    primary: "Ataque primário",
    every: "um golpe a cada {x} s",
    least: "no mínimo {x} s entre golpes (o ritmo real segue o gesto)",
    burst: "{n} prontos, um a cada {g} s; depois, um a cada {x} s",
    energy: "energia para ~{s} s de tiro seguido; depois atira no ritmo em que ela volta",
    plan: "Habilidades e cartas ativas (ordem de uso)",
    planHint: "Em 0 s tudo está pronto e sai nesta ordem, uma de cada vez; depois, cada uma volta quando a recarga deixa.",
    earlier: "usar antes",
    later: "usar depois",
    useIt: "usar no duelo",
    card: "carta",
    cooldown: "recarga {x} s",
    cast: "leva {x} s para sair",
    once: "sem recarga: usada uma vez",
    weak: "valores estimados",
    nothing: "sem efeito num duelo",
    whenReady: "assim que pronta",
    below: "com vida abaixo de",
    masteries: "Maestrias (uma de cada par)",
    mastLevel: "Nível {n}",
    opensAt: "abre quando o personagem chega ao nível {n}",
    pickOne: "escolha uma das duas (clique de novo para tirar)",
    fight: "Luta",
    distance: "Distância",
    limit: "Tempo máximo",
    useAbil: "usar habilidades e cartas ativas",
    swap: "⇄ trocar lados",
    result: "Resultado",
    wins: "{name} vence em {t} s",
    draw: "Ninguém caiu em {t} s",
    both: "Os dois caíram em {t} s",
    dealt: "dano causado",
    primHits: "{n} golpes do primário",
    healed: "curou / escudo",
    left: "sobrou",
    of: "de {n}",
    chartNote: "Linhas verticais = uso de habilidade ou carta (cor do lutador). Linha tracejada = {low}% (Last Stand / Berserk).",
    seconds: "segundos",
    pool: "vida + escudo",
    lanes: "{name} — estados e efeitos",
    none: "nada",
    bySource: "{name} — por fonte",
    source: "Fonte",
    uses: "Usos",
    damage: "Dano",
    healCol: "Cura/escudo",
    primEvery: "primário a cada {x} s",
    log: "Registro da luta",
    filters: ["habilidades", "estados", "curas", "golpes"],
    limits: "Limites desta simulação ({n})",
    edited: "{n} valores alterados na Matriz valem aqui",
    footer: "Ferramenta de fã, não oficial. A luta real depende de mira, movimento e alcance; aqui os dois se acertam sempre. Itens não entram.",
    states: {
      stun: "Atordoado",
      freeze: "Congelado",
      disarm: "Desarmado",
      mute: "Silenciado",
      root: "Imobilizado",
      slow: "Lento",
      haste: "Veloz",
      invincible: "Invencível",
      controlImmune: "Imune a controle",
      invisible: "Invisível",
      noHeal: "Sem cura",
      deathProof: "À prova de morte",
    },
    // what a kit does, in short
    cDmg: "dano {v}",
    cDmgN: "dano {v}×{n}",
    cDps: "{v}/s",
    cHeal: "cura {v}",
    cHot: "cura {v}/s",
    cShield: "escudo +{v}",
    cMode: "modo de tiro",
    cModeFast: "primário a cada {x} s",
    cCleanse: "limpa controle",
    cFor: " por {x} s",
    onRival: " (no rival)",
    onNext: "no próximo golpe",
    aTaken: "dano recebido",
    aTakenT: "dano {t} recebido",
    aAttack: "ataque",
    aAttackT: "ataque {t}",
    aHp: "vida",
    aShield: "escudo",
    aHeal: "cura feita",
    aHealTaken: "cura recebida",
    aVamp: "roubo de vida",
    // what a mastery changes
    mFaster: "ataque primário {p}% mais rápido",
    mSlower: "ataque primário {p}% mais lento",
    mPrimary: "dano do primário ×{v}",
    mCooldown: "recarga {v} s",
    mCooldownX: "recarga ×{v}",
    mCast: "tempo de uso {v} s",
    mDamage: "dano ×{v}",
    mSwap: "troca o dano",
    mDuration: "duração {v} s",
    mDurationX: "duração ×{v}",
    mRange: "alcance {v} m",
    mNoRange: "sem limite de alcance",
    mGains: "ganha",
    mPassive: "sempre",
    // the fight log
    eInvincible: "recebe {l}: invencível, 0",
    eHit: "recebe {l}: −{d} (resta {r})",
    eDeathProof: "à prova de morte: o golpe não mata",
    eHeal: "{l}: +{d}",
    eImmune: "{l}: imune a controle, {s} ignorado",
    eInterrupted: "{l} interrompida",
    eState: "{s} por {d} s ({l})",
    eWaits: "{l}: espera o próximo golpe",
    eShield: "{l}: +{d} de escudo",
    eCleanse: "{l}: estados de controle removidos",
    eUses: "usa {l}",
    eFell: "{l} caiu",
    bDot: "{l} (dano/s)",
    bHot: "{l} (cura/s)",
    nOnce: "{l}: sem recarga nos dados; usada uma vez",
    nMissing: "{l}: um efeito sem número nos dados; ignorado",
    nAlways: "Os dois sempre se acertam: mira, esquiva, cobertura e alcance do ataque primário não entram.",
  },
  en: {
    brand: "DUEL",
    title: "StarVault — Duel",
    lead: "Two characters fighting on a clock: primary attack, abilities, active cards and masteries. States (stun, mute, invincible…) change the course of the fight.",
    navMatrix: "Matrix",
    navDuel: "Duel",
    fighter: ["Duelist A", "Duelist B"],
    change: "change",
    pickHero: "Pick the character",
    close: "close",
    search: "search a card…",
    level: "Level",
    skill: "Ability level",
    hp0: "Health + shield at the start",
    cards: "Cards",
    addCard: "+ card",
    noCards: "no cards",
    primary: "Primary attack",
    every: "one hit every {x} s",
    least: "at least {x} s between hits (the real pace follows the gesture)",
    burst: "{n} ready, one every {g} s; then one every {x} s",
    energy: "energy for ~{s} s of non-stop fire; then it fires as fast as the energy comes back",
    plan: "Abilities and active cards (order of use)",
    planHint: "At 0 s everything is ready and goes out in this order, one at a time; then each comes back when its cooldown allows.",
    earlier: "use earlier",
    later: "use later",
    useIt: "use in the duel",
    card: "card",
    cooldown: "cooldown {x} s",
    cast: "takes {x} s to go out",
    once: "no cooldown: used once",
    weak: "estimated values",
    nothing: "no effect in a duel",
    whenReady: "when ready",
    below: "with health below",
    masteries: "Masteries (one of each pair)",
    mastLevel: "Level {n}",
    opensAt: "opens when the character reaches level {n}",
    pickOne: "pick one of the two (click again to clear)",
    fight: "Fight",
    distance: "Distance",
    limit: "Time limit",
    useAbil: "use abilities and active cards",
    swap: "⇄ swap sides",
    result: "Result",
    wins: "{name} wins in {t} s",
    draw: "Nobody fell in {t} s",
    both: "Both fell in {t} s",
    dealt: "damage dealt",
    primHits: "{n} primary hits",
    healed: "healed / shield",
    left: "left",
    of: "of {n}",
    chartNote: "Vertical lines = an ability or card used (fighter's colour). Dashed line = {low}% (Last Stand / Berserk).",
    seconds: "seconds",
    pool: "health + shield",
    lanes: "{name} — states and effects",
    none: "nothing",
    bySource: "{name} — by source",
    source: "Source",
    uses: "Uses",
    damage: "Damage",
    healCol: "Heal/shield",
    primEvery: "primary every {x} s",
    log: "Fight log",
    filters: ["abilities", "states", "heals", "hits"],
    limits: "Limits of this simulation ({n})",
    edited: "{n} values changed in the Matrix count here",
    footer: "Fan-made, unofficial tool. A real fight depends on aim, movement and range; here both always hit. Items are not included.",
    states: {
      stun: "Stunned",
      freeze: "Frozen",
      disarm: "Disarmed",
      mute: "Muted",
      root: "Rooted",
      slow: "Slowed",
      haste: "Hasted",
      invincible: "Invincible",
      controlImmune: "Control immune",
      invisible: "Invisible",
      noHeal: "No healing",
      deathProof: "Death-proof",
    },
    cDmg: "damage {v}",
    cDmgN: "damage {v}×{n}",
    cDps: "{v}/s",
    cHeal: "heal {v}",
    cHot: "heal {v}/s",
    cShield: "shield +{v}",
    cMode: "fire mode",
    cModeFast: "primary every {x} s",
    cCleanse: "cleanse",
    cFor: " for {x} s",
    onRival: " (on rival)",
    onNext: "on the next hit",
    aTaken: "damage taken",
    aTakenT: "{t} damage taken",
    aAttack: "attack",
    aAttackT: "{t} attack",
    aHp: "health",
    aShield: "shield",
    aHeal: "healing done",
    aHealTaken: "healing received",
    aVamp: "life steal",
    mFaster: "primary attack {p}% faster",
    mSlower: "primary attack {p}% slower",
    mPrimary: "primary damage ×{v}",
    mCooldown: "cooldown {v} s",
    mCooldownX: "cooldown ×{v}",
    mCast: "use time {v} s",
    mDamage: "damage ×{v}",
    mSwap: "swaps the damage",
    mDuration: "duration {v} s",
    mDurationX: "duration ×{v}",
    mRange: "range {v} m",
    mNoRange: "no range limit",
    mGains: "gains",
    mPassive: "always",
    eInvincible: "takes {l}: invincible, 0",
    eHit: "takes {l}: −{d} ({r} left)",
    eDeathProof: "death-proof: the hit does not kill",
    eHeal: "{l}: +{d}",
    eImmune: "{l}: control immune, {s} ignored",
    eInterrupted: "{l} interrupted",
    eState: "{s} for {d} s ({l})",
    eWaits: "{l}: waits for the next hit",
    eShield: "{l}: +{d} shield",
    eCleanse: "{l}: control states removed",
    eUses: "uses {l}",
    eFell: "{l} fell",
    bDot: "{l} (dmg/s)",
    bHot: "{l} (heal/s)",
    nOnce: "{l}: no cooldown in the data; used once",
    nMissing: "{l}: an effect with no number in the data; skipped",
    nAlways: "Both always hit: aim, dodging, cover and the primary attack's range are not counted.",
  },
};
const X = () => DTEXT[S.lang];
const put = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => (o[k] ?? ""));

// ------------------------------------------------------------------ the fighters

/** The matrix keeps its own picks of masteries; here each fighter has its own, so the values are read plain
 *  (the user's changed base values still count). */
function plainValues() {
  const keep = S.mast;
  S.mast = {};
  applyEdits();
  S.mast = keep;
}
plainValues();

const mainRow = (hero) => hero.rows.find((r) => r.slot === 0 && r.main) || hero.rows.find((r) => r.slot === 0) || hero.rows[0];
const kitOfKey = (side, key) => (key[0] === "s" ? (K.heroes[side.hero] || { skills: [] }).skills[+key.slice(1)] : K.cards[key.slice(2)]);

/** The abilities of the hero and the equipped active cards, in the order they are used. Keeps the order and the
 *  choices already made, adds what is missing (with its usual trigger) and drops cards no longer equipped. */
function syncPlan(side) {
  const hk = K.heroes[side.hero] || { skills: [] };
  const wanted = hk.skills.map((k, i) => ["s" + i, k]);
  for (const [k] of side.cards) if (K.cards[k]) wanted.push(["c:" + k, K.cards[k]]);
  side.plan = (side.plan || []).filter((p) => wanted.some(([key]) => key === p.key));
  for (const [key, kit] of wanted) {
    if (!side.plan.some((p) => p.key === key)) side.plan.push({ key, on: kit.use !== "never", low: kit.use === "low" ? (kit.low ?? 0.5) : null });
  }
  return side;
}

function newSide(hero) {
  return syncPlan({ hero, level: 10, sl: 3, hp: 100, cards: [], mast: [null, null, null], plan: [] });
}

// ------------------------------------------------------------------ the fight on a clock

/** A kit number at an ability level (card copies for a card) and a hero level. */
function kn(x, sl, hl) {
  if (x == null) return null;
  if (typeof x === "number") return x;
  if (x.s) return x.s[clamp(sl, 1, 5) - 1] ?? null;
  if (x.h) return x.h[clamp(hl, 1, D.maxLevel) - 1] ?? null;
  return null;
}
const valBase = (v, sl, hl) => (v.skill ? v.base[clamp(sl, 1, 5) - 1] : v.base[clamp(hl, 1, D.maxLevel) - 1]);
const actAims = (a) => (a.do === "damage" || a.do === "dot" ? true : a.do === "mode" ? false : !a.me);
const purgeable = (s) => s === "stun" || s === "mute" || s === "slow" || s === "root";

/** One thing a kit does, with its numbers at these levels (null = no number in the data). An amount that is
 *  one of the matrix's damage values is read from there, so changed base values count; `own` = also follow
 *  the hits, gaps and durations changed there. */
function resolve(a, sl, hl, hero, own) {
  const n = (x) => kn(x, sl, hl);
  const v = hero && a.val != null ? hero.values[a.val] : null;
  const ed = (f) => !!v && own && heroEdits(hero.key)[`values.${a.val}.${f}`] !== undefined;
  const amount = () => (v ? valBase(v, sl, hl) * (a.mult ?? 1) : n(a.amount));
  switch (a.do) {
    case "damage": {
      const amt = amount();
      if (amt == null) return null;
      let hits = Math.max(1, Math.round(n(a.hits) ?? 1));
      let every = Math.max(n(a.every) ?? 0, 0);
      if (ed("hits") && lv(v.hits, sl) != null) hits = Math.max(1, Math.round(lv(v.hits, sl)));
      if (ed("hitEvery")) every = Math.max(lv(v.hitEvery, sl) || 0, 0);
      return { do: "damage", amount: amt, type: a.type, hits, every, delay: Math.max(n(a.delay) ?? 0, 0) };
    }
    case "dot": {
      const dps = amount();
      let dur = n(a.dur);
      if (ed("duration") && v.duration && v.duration[sl - 1] != null) dur = v.duration[sl - 1];
      if (dps == null || dur == null) return null;
      return { do: "dot", dps, dur, type: a.type, tick: Math.max(a.tick ?? 1, 0.05), delay: Math.max(n(a.delay) ?? 0, 0) };
    }
    case "heal":
    case "shield": {
      const amt = n(a.amount);
      return amt == null ? null : { do: a.do, amount: amt, me: a.me };
    }
    case "hot": {
      const hps = n(a.amount),
        dur = n(a.dur);
      return hps == null || dur == null ? null : { do: "hot", hps, dur, me: a.me };
    }
    case "effect":
      return { do: "effect", fx: a.fx, dur: n(a.dur), me: a.me, level: a.level === "hero" ? hl : typeof a.level === "number" ? a.level : sl };
    case "status": {
      const dur = n(a.dur);
      return dur == null ? null : { do: "status", st: a.st, dur, me: a.me };
    }
    case "mode":
      return { do: "mode", dur: n(a.dur) ?? Infinity, interval: n(a.interval), damage: v ? valBase(v, sl, hl) * (a.mult ?? 1) : n(a.amount), mult: n(a.by) ?? 1, type: a.type };
    case "cleanse":
      return { do: "cleanse", me: a.me };
  }
  return null;
}

/** An ability or an active card ready to be used: its numbers at these levels. */
function prepareKit(kit, sl, hl, hero, label, own, notes) {
  const acts = [];
  for (const a of kit.acts) {
    const x = resolve(a, sl, hl, hero, own);
    if (x) acts.push(x);
    else if (notes) notes.push(put(X().nMissing, { l: label }));
  }
  let cd = kn(kit.cd, sl, hl);
  if (own && hero) {
    const e = heroEdits(hero.key);
    // the ability's cooldown as changed in the matrix's base values
    if (kit.cdv != null && e[`values.${kit.cdv}.cooldown`] !== undefined && hero.values[kit.cdv].cooldown[sl - 1] != null) cd = hero.values[kit.cdv].cooldown[sl - 1];
    // a weapon mode's shots and pace as changed there
    if (kit.mv != null && (e[`values.${kit.mv}.hits`] !== undefined || e[`values.${kit.mv}.hitEvery`] !== undefined)) {
      const mv = hero.values[kit.mv];
      for (const a of acts) {
        if (a.do !== "mode") continue;
        const gap = lv(mv.hitEvery, sl);
        if (gap > 0) a.interval = gap;
        if (lv(mv.hits, sl) != null && a.interval > 0) a.dur = lv(mv.hits, sl) * a.interval;
      }
    }
  }
  return {
    label,
    cooldown: cd != null && cd > 0 ? cd : null,
    cast: Math.max(kn(kit.cast, sl, hl) ?? 0.5, 0),
    range: kn(kit.range, sl, hl),
    mobility: !!kit.mobility,
    low: null,
    acts,
    aims: acts.some(actAims) && !kit.nextHit,
    nextHit: !!kit.nextHit,
  };
}

function scaleDamage(a, m) {
  if (a.do === "damage") a.amount *= m;
  else if (a.do === "dot") a.dps *= m;
  else if (a.do === "mode") {
    if (a.damage != null) a.damage *= m;
    else a.mult *= m;
  }
}
function changeDuration(a, add, mult) {
  if (a.do === "dot" || a.do === "hot" || a.do === "status" || a.do === "mode" || (a.do === "effect" && a.dur != null)) a.dur = Math.max(a.dur * mult + add, 0);
}

/** A side ready to fight: its primary attack's pace, the masteries applied, and the plan's abilities and cards.
 *  cfg.web = the matrix's own rules for the primary attack (a stock of shots, a weapon that runs on energy). */
function prepare(side, cfg, notes) {
  const hero = HERO[side.hero];
  const hk = K.heroes[side.hero] || { interval: [], skills: [], masteries: [] };
  const sl = clamp(side.sl, 1, 5),
    hl = side.level;
  const row = mainRow(hero);
  const own = !!cfg.web;
  let interval = Math.max((own ? row.every[sl - 1] : null) ?? hk.interval[sl - 1] ?? 1, 0.05);
  let primaryMult = 1;
  const permanent = [];
  const skills = hk.skills.map((kit) => prepareKit(kit, sl, hl, hero, nm(kit.name), own, notes));
  side.mast.forEach((pick, pair) => {
    if (pick == null || side.level < 5 * (pair + 1)) return;
    const changes = hk.masteries[pair] && hk.masteries[pair][pick];
    for (const c of changes || []) {
      if (c.c === "interval") interval *= Math.max(c.v, 0.05);
      else if (c.c === "primary") primaryMult *= c.v;
      else if (c.c === "effect") permanent.push([c.fx, 1]);
      else if (c.c === "add") {
        const p = skills[c.slot];
        const a = p && resolve(c.act, sl, hl, hero, own);
        if (a) {
          p.aims = p.aims || actAims(a);
          p.acts.push(a);
        }
      } else if (c.c === "skill") {
        const p = skills[c.slot];
        if (!p) continue;
        if (c.v == null) {
          if (c.field === "range_add") p.range = null;
          continue;
        }
        if (c.field === "cooldown_add") p.cooldown = p.cooldown == null ? null : Math.max(p.cooldown + c.v, 0);
        else if (c.field === "cooldown_mult") p.cooldown = p.cooldown == null ? null : p.cooldown * c.v;
        else if (c.field === "cast_time_add") p.cast = Math.max(p.cast + c.v, 0);
        else if (c.field === "damage_mult") p.acts.forEach((a) => scaleDamage(a, c.v));
        else if (c.field === "duration_add") p.acts.forEach((a) => changeDuration(a, c.v, 1));
        else if (c.field === "duration_mult") p.acts.forEach((a) => changeDuration(a, 0, c.v));
        else if (c.field === "range_add") p.range = p.range == null ? null : p.range + c.v;
      }
    }
  });
  // a mastery that multiplies an ability's damage by 0 swaps it for another
  for (const p of skills) p.acts = p.acts.filter((a) => !(a.do === "damage" && a.amount <= 0) && !(a.do === "dot" && a.dps <= 0));
  const items = [];
  if (cfg.abilities) {
    for (const p of side.plan) {
      if (!p.on) continue;
      let pr = null;
      if (p.key[0] === "s") {
        const s = skills[+p.key.slice(1)];
        if (s) pr = Object.assign({}, s, { acts: s.acts.slice() });
      } else {
        const key = p.key.slice(2);
        const kit = K.cards[key];
        const copies = (side.cards.find(([k]) => k === key) || [key, 1])[1];
        if (kit && CARD[key]) pr = prepareKit(kit, copies, hl, null, nm(CARD[key].name), false, notes);
      }
      if (!pr) continue;
      pr.low = p.low;
      if (pr.cooldown == null && pr.acts.length) notes.push(put(X().nOnce, { l: pr.label }));
      if (pr.acts.length) items.push(pr);
    }
  }
  // the primary attack: one hit every `fire` seconds; with a stock of shots or an energy bar, each shot spends
  // `energy[0] × fire` of a bar that fills by `energy[1]` a second
  let fire = interval,
    energy = null;
  if (own && row.stock > 1) {
    fire = Math.max(row.stockEvery || 0, 0.01);
    energy = [1 / (row.stock * fire), 1 / (row.stock * Math.max(interval, 0.01))];
  } else if (own && row.energy) energy = row.energy.slice();
  return { items, skills, interval, fire, energy, primaryMult, permanent, value: hero.values[row.value], hero };
}

/** Oblivion's blast when its holder falls: full up to 7.5 m, down to 0.3× at 15 m, nothing beyond. */
function oblivionMult(d) {
  const o = K.oblivion;
  if (d > o.reach) return 0;
  if (d <= o.full) return 1;
  return clamp(o.least + (1 - o.least) * (1 - (d - o.full) / (o.reach - o.full)), 0, 1);
}

/** The duel: sides = [{hero, level, sl, hp (0–1), cards, mast, plan}, …], cfg = {dist, maxTime, abilities, web}. */
function simulate(sides, cfg) {
  const t_ = X();
  const notes = [];
  const prep = [prepare(sides[0], cfg, notes), prepare(sides[1], cfg, notes)];
  const names = sides.map((s) => nm(HERO[s.hero].name));
  const rep = { winner: null, time: 0, series: [[], []], maxPool: [0, 0], bands: [], events: [], sources: [[], []], dealt: [0, 0], healed: [0, 0], hits: [0, 0], interval: [0, 0], both: false, notes };
  // the cards the fight does not play itself (the active ones only count when the plan uses them)
  const passive = sides.map((s) => s.cards.filter(([k]) => CARD[k] && CARD[k].kind !== "active"));
  const fs = [null, null];
  const cache = [new Map(), new Map()];
  /** A side's numbers at second t: hero, cards, what its share of health switches on, and the effects on it. */
  const statsAt = (i, t) => {
    const f = fs[i],
      side = sides[i];
    const share = f ? f.share() : clamp(side.hp, 0, 1);
    const on = f ? prep[i].permanent.concat(f.effects.filter((e) => e[2] > t + EPS)) : prep[i].permanent;
    const key = (share < R.lowHp ? "1" : "0") + on.map((e) => e[0] + ":" + e[1]).join(",");
    let st = cache[i].get(key);
    if (st) return st;
    st = stats(prep[i].hero, side.level, passive[i], share, { oppLevel: sides[1 - i].level, t, actives: true, tower: false, sl: side.sl });
    for (const [fx, level] of on) {
      const e = K.effects[fx];
      for (const m of e.mods) st.mods.push({ a: m.a, op: m.op, v: Array.isArray(m.v) ? m.v[clamp(m.by === "holder" ? side.level : level, 1, m.v.length) - 1] : m.v });
      e.tags.forEach((x) => st.tags.add(x));
    }
    st.maxh = st.get("hp");
    st.maxs = st.get("shield");
    cache[i].set(key, st);
    return st;
  };
  const attr = (st, a, base) => aggregate(base, st.mods.filter((m) => m.a === a));
  for (let i = 0; i < 2; i++) {
    const st = statsAt(i, 0);
    const maxpool = Math.max(st.maxh + st.maxs, 1);
    const [h, s] = pools(st, clamp(sides[i].hp, 0.01, 1));
    rep.maxPool[i] = maxpool;
    rep.series[i].push([0, h + s]);
    rep.interval[i] = prep[i].interval;
    rep.sources[i].push({ label: t_.primary, uses: 0, damage: 0, heal: 0 });
    const itemSrc = prep[i].items.map((it) => rep.sources[i].push({ label: it.label, uses: 0, damage: 0, heal: 0 }) - 1);
    fs[i] = {
      h,
      s,
      maxH: st.maxh,
      maxS: st.maxs,
      maxpool,
      shieldFirst: st.shieldFirst,
      ready: prep[i].items.map(() => 0),
      casting: null,
      busyUntil: 0,
      statuses: [],
      effects: [],
      dots: [],
      hots: [],
      pending: [],
      mode: null,
      armed: [],
      nextPrimary: 0,
      lastPrimary: null,
      itemSrc,
      energy: 1,
      energyT: 0,
      share() {
        return clamp((this.h + this.s) / this.maxpool, 0, 1);
      },
    };
  }
  const has = (i, st, t) => fs[i].statuses.some((x) => x[0] === st && x[1] > t + EPS);
  const controlled = (i, t) => has(i, "stun", t) || has(i, "freeze", t);
  const event = (t, side, kind, text) => {
    if (rep.events.length < 4000) rep.events.push({ t, side, kind, text });
  };
  const point = (i, t) => rep.series[i].push([t, Math.max(fs[i].h + fs[i].s, 0)]);
  const modeOf = (i, t) => (fs[i].mode && fs[i].mode.until > t + EPS ? fs[i].mode : null);

  function addStatus(t, who, st, dur, label) {
    if (purgeable(st) && has(who, "controlImmune", t)) return void event(t, who, "state", put(t_.eImmune, { l: label, s: t_.states[st] }));
    const until = t + dur;
    fs[who].statuses.push([st, until]);
    if (st === "stun" || st === "freeze") {
      // a stun interrupts a cast in progress (its cooldown is already spent)
      const c = fs[who].casting;
      if (c) {
        fs[who].casting = null;
        fs[who].busyUntil = t;
        event(t, who, "cast", put(t_.eInterrupted, { l: prep[who].items[c[0]].label }));
      }
    }
    rep.bands.push({ side: who, label: t_.states[st], st, from: t, to: until });
    event(t, who, "state", put(t_.eState, { s: t_.states[st], d: fmtNum(dur, 1), l: label }));
  }

  /** One hit from side a on the other: an ability's amount, or the primary attack when null. True when the target falls. */
  function hit(t, a, amount, type, src) {
    const b = 1 - a;
    const label = rep.sources[a][src].label;
    if (has(b, "invincible", t)) {
      event(t, b, "hit", put(t_.eInvincible, { l: label }));
      return false;
    }
    const ast = statsAt(a, t),
      bst = statsAt(b, t);
    const value = prep[a].value;
    const primary = amount == null;
    const mode = modeOf(a, t);
    let base = amount,
      ty = type || value.type,
      bow = false;
    if (primary) {
      base = valBase(value, sides[a].sl, sides[a].level);
      ty = value.type;
      bow = !!value.bow;
      if (mode) {
        if (mode.damage != null) {
          base = mode.damage;
          bow = false;
        }
        if (mode.type) ty = mode.type;
      }
    }
    // Artheya's bow: Power Draw from the time since the previous arrow (the first one gets the full bonus)
    let pull = 1;
    if (primary && bow) {
      pull = tension(fs[a].lastPrimary == null ? Infinity : t - fs[a].lastPrimary);
      fs[a].lastPrimary = t;
    }
    let v = aggregate(
      base,
      bst.mods.filter((m) => m.a === "taken." + ty)
    );
    v *= ast.get("attack." + ty);
    if (ast.tags.has("berserk") && fs[a].share() < R.berserkBelow) v *= R.berserk;
    if (ast.tags.has("near") && cfg.dist <= R.rangeM) v *= R.range;
    if (ast.tags.has("far") && cfg.dist > R.rangeM) v *= R.range;
    if (bst.tags.has("invincible")) v = 0;
    if (primary) v *= prep[a].primaryMult * (mode ? mode.mult : 1) * pull;
    const fb = fs[b];
    const [sl, hl] = hitOnce(v, fb.h, fb.s, bst.shieldFirst);
    fb.h -= hl;
    fb.s -= sl;
    const dealt = sl + hl;
    rep.dealt[a] += dealt;
    rep.sources[a][src].damage += dealt;
    if (primary) {
      rep.hits[a]++;
      // life steal gives shield back to the attacker
      if (ast.tags.has("vampirism")) {
        const back = dealt * (attr(ast, "vamp", 0) + attr(bst, "vamp.taken", 0));
        if (back > 0) {
          fs[a].s = Math.min(fs[a].s + back, fs[a].maxS);
          point(a, t);
        }
      }
    }
    point(b, t);
    event(t, b, "hit", put(t_.eHit, { l: label, d: fmtInt(dealt), r: fmtInt(Math.max(fb.h + fb.s, 0)) }));
    if (has(b, "deathProof", t)) {
      if (!alive(fb.shieldFirst, fb.h, fb.s)) {
        fb.h = Math.max(fb.h, 1);
        fb.s = Math.max(fb.maxS * 0.19, fb.s);
        point(b, t);
        event(t, b, "state", t_.eDeathProof);
      }
      if (fb.share() < 0.05 && !has(b, "invincible", t)) addStatus(t, b, "invincible", 3, t_.states.deathProof);
    }
    if (!alive(fb.shieldFirst, fb.h, fb.s)) return true;
    if (dealt > 0 && fs[a].armed.length) {
      const armed = fs[a].armed;
      fs[a].armed = [];
      for (const [idx, s2] of armed) if (applyActs(t, a, prep[a].items[idx], s2, actAims)) return true;
    }
    return false;
  }

  function heal(t, healer, to, base, src) {
    if (has(to, "noHeal", t) || base <= 0) return;
    const hst = statsAt(healer, t),
      tst = statsAt(to, t);
    const total = Math.max(attr(tst, "heal.taken", base), 0) * attr(hst, "heal", 1);
    const f = fs[to];
    const toH = Math.min(Math.max(f.maxH - f.h, 0), total);
    const toS = Math.min(Math.max(f.maxS - f.s, 0), total - toH);
    f.h += toH;
    f.s += toS;
    if (toH + toS > 0) {
      rep.healed[to] += toH + toS;
      rep.sources[healer][src].heal += toH + toS;
      point(to, t);
      event(t, to, "heal", put(t_.eHeal, { l: rep.sources[healer][src].label, d: fmtInt(toH + toS) }));
    }
  }

  /** Applies the actions of `item` (used by side i) that `pick` selects. True when the enemy falls. */
  function applyActs(t, i, item, src, pick) {
    const j = 1 - i;
    for (const a of item.acts) {
      if (!pick(a)) continue;
      const to = a.me ? i : j;
      if (a.do === "damage") {
        const first = a.delay > EPS ? 0 : 1;
        for (let k = first; k < a.hits; k++) fs[i].pending.push([t + a.delay + a.every * k, a.amount, a.type, src]);
        if (first === 1 && hit(t, i, a.amount, a.type, src)) return true;
      } else if (a.do === "dot") {
        const start = t + a.delay;
        fs[j].dots.push({ dps: a.dps, type: a.type, until: start + a.dur, next: start + a.tick, tick: a.tick, src });
        rep.bands.push({ side: j, label: put(t_.bDot, { l: item.label }), st: null, from: start, to: start + a.dur });
      } else if (a.do === "heal") heal(t, i, to, a.amount, src);
      else if (a.do === "hot") {
        fs[to].hots.push({ hps: a.hps, until: t + a.dur, next: t + 1, src, healer: i });
        rep.bands.push({ side: to, label: put(t_.bHot, { l: item.label }), st: null, from: t, to: t + a.dur });
      } else if (a.do === "shield") {
        const f = fs[to];
        const add = Math.min(Math.max(f.maxS - f.s, 0), a.amount);
        f.s += add;
        rep.sources[i][src].heal += add;
        point(to, t);
        event(t, to, "heal", put(t_.eShield, { l: item.label, d: fmtInt(add) }));
      } else if (a.do === "effect") {
        const until = t + (a.dur ?? Infinity);
        fs[to].effects = fs[to].effects.filter((e) => e[0] !== a.fx);
        fs[to].effects.push([a.fx, a.level, until]);
        // the states the effect brings; a band for the effect only when it is not already drawn as a state
        let asState = a.dur != null && item.acts.some((x) => x.do === "status" && Math.abs(x.dur - a.dur) < 1e-6);
        for (const st of K.effects[a.fx].states) {
          asState = true;
          if (item.acts.some((x) => x.do === "status" && x.st === st)) continue;
          addStatus(t, to, st, a.dur ?? cfg.maxTime, item.label);
        }
        if (a.dur != null && !asState) rep.bands.push({ side: to, label: item.label, st: null, from: t, to: until });
      } else if (a.do === "status") addStatus(t, to, a.st, a.dur, item.label);
      else if (a.do === "mode") {
        fs[i].mode = { until: t + a.dur, interval: a.interval, damage: a.damage, mult: a.mult, type: a.type };
        rep.bands.push({ side: i, label: item.label, st: null, from: t, to: t + a.dur });
        if (a.interval != null) fs[i].nextPrimary = Math.min(fs[i].nextPrimary, t + a.interval);
      } else if (a.do === "cleanse") {
        fs[to].statuses = fs[to].statuses.filter((s) => !purgeable(s[0]));
        event(t, to, "state", put(t_.eCleanse, { l: item.label }));
      }
    }
    return false;
  }

  /** The use of item idx of side i lands. True when the enemy falls. */
  function land(t, i, idx) {
    const item = prep[i].items[idx];
    const src = fs[i].itemSrc[idx];
    if (item.nextHit) {
      const fell = applyActs(t, i, item, src, (a) => !actAims(a));
      fs[i].armed.push([idx, src]);
      event(t, i, "info", put(t_.eWaits, { l: item.label }));
      return fell;
    }
    return applyActs(t, i, item, src, () => true);
  }

  function castable(t, i, idx) {
    const f = fs[i],
      it = prep[i].items[idx];
    if (f.ready[idx] > t + EPS || f.casting || f.busyUntil > t + EPS) return false;
    if (controlled(i, t) || has(i, "mute", t)) return false;
    if (it.low != null && f.share() >= it.low) return false;
    if (it.aims && has(1 - i, "invisible", t)) return false;
    if (has(i, "root", t) && (it.mobility || (it.range != null && it.range < cfg.dist))) return false;
    return true;
  }

  function finish(winner, t) {
    rep.winner = winner;
    rep.time = t;
    for (const b of rep.bands) b.to = Math.min(b.to, t);
    if (winner != null) event(t, 1 - winner, "death", put(t_.eFell, { l: names[1 - winner] }));
    for (let i = 0; i < 2; i++) rep.series[i].push([t, Math.max(fs[i].h + fs[i].s, 0)]);
    rep.notes = [...new Set(rep.notes)].sort();
    return rep;
  }

  /** Side `killer` brought the other down at t: a death card may still take the killer along. */
  function end(killer, t) {
    const dead = 1 - killer;
    const card = K.oblivion.card;
    const mult = oblivionMult(cfg.dist);
    if (sides[dead].cards.some(([k, q]) => k === card && q > 0) && CARD[card] && mult > 0) {
      const src = rep.sources[dead].push({ label: nm(CARD[card].name), uses: 1, damage: 0, heal: 0 }) - 1;
      if (hit(t, dead, K.oblivion.damage * mult, null, src)) {
        rep.both = true;
        event(t, dead, "death", put(t_.eFell, { l: names[dead] }));
        return finish(null, t);
      }
    }
    return finish(killer, t);
  }

  let t = 0;
  for (let guard = 0; guard < 400000 && t <= cfg.maxTime + EPS; guard++) {
    // 1. uses landing, later hits, damage and healing over time, things running out
    for (let i = 0; i < 2; i++) {
      const f = fs[i];
      if (f.casting && f.casting[1] <= t + EPS) {
        const idx = f.casting[0];
        f.casting = null;
        if (land(t, i, idx)) return end(i, t);
      }
      const due = f.pending.filter((p) => p[0] <= t + EPS);
      f.pending = f.pending.filter((p) => p[0] > t + EPS);
      for (const [, amount, type, src] of due) if (hit(t, i, amount, type, src)) return end(i, t);
      // damage over time standing on side i, dealt by the other side
      const ticks = [];
      for (const d of f.dots) {
        while (d.next <= t + EPS && d.next <= d.until + EPS) {
          ticks.push([d.dps * d.tick, d.type, d.src]);
          d.next += d.tick;
        }
      }
      f.dots = f.dots.filter((d) => d.next <= d.until + EPS);
      for (const [amount, type, src] of ticks) if (hit(t, 1 - i, amount, type, src)) return end(1 - i, t);
      const heals = [];
      for (const h of f.hots) {
        while (h.next <= t + EPS && h.next <= h.until + EPS) {
          heals.push([h.hps, h.src, h.healer]);
          h.next += 1;
        }
      }
      f.hots = f.hots.filter((h) => h.next <= h.until + EPS);
      for (const [amount, src, healer] of heals) heal(t, healer, i, amount, src);
      f.statuses = f.statuses.filter((s) => s[1] > t + EPS);
      f.effects = f.effects.filter((e) => e[2] > t + EPS);
      if (f.mode && f.mode.until <= t + EPS) f.mode = null;
    }
    // 2. what each side does now: the first ability of its plan that can go out, then the primary attack
    for (let i = 0; i < 2; i++) {
      const f = fs[i];
      for (let idx = 0; idx < prep[i].items.length; idx++) {
        if (!castable(t, i, idx)) continue;
        const it = prep[i].items[idx];
        f.ready[idx] = it.cooldown != null ? t + it.cooldown : Infinity;
        f.busyUntil = t + it.cast;
        f.casting = [idx, t + it.cast];
        rep.sources[i][f.itemSrc[idx]].uses++;
        event(t, i, "cast", put(t_.eUses, { l: it.label }));
        // aiming at the enemy breaks one's own invisibility
        if (it.aims) f.statuses = f.statuses.filter((s) => s[0] !== "invisible");
        if (it.cast <= EPS) {
          f.casting = null;
          if (land(t, i, idx)) return end(i, t);
        }
        break;
      }
      const mode = modeOf(i, t);
      const channel = !!mode && mode.mult <= 0;
      const canFire = !channel && !controlled(i, t) && !has(i, "disarm", t) && f.busyUntil <= t + EPS && f.nextPrimary <= t + EPS && !has(1 - i, "invisible", t);
      if (!canFire) continue;
      const own = !(mode && mode.interval != null);
      if (prep[i].energy && own) {
        const [cost, regen] = prep[i].energy;
        f.energy = Math.min(1, f.energy + regen * (t - f.energyT));
        f.energyT = t;
        const need = cost * prep[i].fire;
        if (f.energy + 1e-9 < need) {
          f.nextPrimary = t + Math.max((need - f.energy) / Math.max(regen, 1e-6), 0.01);
          continue;
        }
        f.energy -= need;
      }
      f.statuses = f.statuses.filter((s) => s[0] !== "invisible");
      f.nextPrimary = t + (own ? prep[i].fire : Math.max(mode.interval, 0.03));
      rep.sources[i][0].uses++;
      if (hit(t, i, null, null, 0)) return end(i, t);
    }
    // 3. the next moment something can happen
    let next = Infinity;
    for (const f of fs) {
      const c = [f.nextPrimary, f.busyUntil, ...f.ready, ...f.pending.map((p) => p[0]), ...f.dots.map((d) => d.next), ...f.hots.map((h) => h.next), ...f.statuses.map((s) => s[1]), ...f.effects.map((e) => e[2])];
      if (f.casting) c.push(f.casting[1]);
      if (f.mode) c.push(f.mode.until);
      for (const x of c) if (x > t + EPS && x < next) next = x;
    }
    if (!isFinite(next)) break;
    t = next;
  }
  return finish(null, Math.min(t, cfg.maxTime));
}

// ------------------------------------------------------------------ state of the page

const DUEL_DEFAULTS = { dist: 8, maxTime: 120, abil: true, filter: [true, true, true, false], v: 1 };
let DS = null;

function loadDuel() {
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem("sv_duel") || "{}");
  } catch (e) {}
  DS = Object.assign({}, DUEL_DEFAULTS, saved);
  const pick = (want, fallback) => (HERO[want] ? want : fallback);
  const first = pick("marte", D.heroes[0].key),
    second = pick("kali", D.heroes[1].key);
  if (!Array.isArray(DS.sides) || DS.sides.length !== 2) DS.sides = [newSide(first), newSide(second)];
  DS.sides = DS.sides.map((s, i) => {
    if (!s || !HERO[s.hero]) return newSide(i ? second : first);
    s.level = clamp(+s.level || 10, 1, D.maxLevel);
    s.sl = clamp(+s.sl || 3, 1, 5);
    s.hp = clamp(+s.hp || 100, 1, 100);
    s.cards = (Array.isArray(s.cards) ? s.cards : []).filter(([k]) => CARD[k]);
    s.mast = [0, 1, 2].map((k) => (Array.isArray(s.mast) && (s.mast[k] === 0 || s.mast[k] === 1) ? s.mast[k] : null));
    return syncPlan(s);
  });
  DS.dist = clamp(+DS.dist || 0, 0, 60);
  DS.maxTime = clamp(+DS.maxTime || 120, 20, 300);
  if (!Array.isArray(DS.filter) || DS.filter.length !== 4) DS.filter = DUEL_DEFAULTS.filter.slice();
}
const saveDuel = () => localStorage.setItem("sv_duel", JSON.stringify(DS));
const specOf = (s) => ({ hero: s.hero, level: s.level, sl: s.sl, hp: s.hp / 100, cards: s.cards, mast: s.mast, plan: s.plan });

// ------------------------------------------------------------------ what a kit does, in words

const pct = (f) => {
  const p = (f - 1) * 100;
  return (p >= 0 ? "+" : "−") + fmtNum(Math.abs(p), 1) + "%";
};
const signed = (v, d = 2) => (v >= 0 ? "+" : "−") + fmtNum(Math.abs(v), d);

/** What an effect changes on whoever has it, at a level: ["damage taken −20%", …]. */
function fxLines(fxi, level) {
  const t = X();
  const e = K.effects[fxi];
  const groups = new Map();
  for (const m of e.mods) {
    const v = Array.isArray(m.v) ? m.v[clamp(level, 1, m.v.length) - 1] : m.v;
    if (m.op === "add" ? Math.abs(v) < 1e-9 : m.op !== "set" && (Math.abs(v - 1) < 1e-9 || v === 0)) continue;
    const [kind, type] = m.a.startsWith("taken.") || m.a.startsWith("attack.") ? m.a.split(".") : [m.a, null];
    const how = m.op === "add" ? (kind.startsWith("vamp") ? pct(1 + v) : signed(v, 0)) : m.op === "mul" ? pct(v) : m.op === "div" ? pct(1 / v) : "= " + fmtNum(v, 2);
    const key = kind + "|" + how;
    if (!groups.has(key)) groups.set(key, { kind, how, types: [] });
    if (type) groups.get(key).types.push(type);
  }
  const names = { hp: t.aHp, shield: t.aShield, heal: t.aHeal, "heal.taken": t.aHealTaken, vamp: t.aVamp, "vamp.taken": t.aVamp };
  const out = [];
  for (const g of groups.values()) {
    if (g.kind === "taken" || g.kind === "attack") {
      const all = g.types.length >= Object.keys(D.types).length;
      const [plain, typed] = g.kind === "taken" ? [t.aTaken, t.aTakenT] : [t.aAttack, t.aAttackT];
      if (all) out.push(`${plain} ${g.how}`);
      else for (const ty of g.types) out.push(`${put(typed, { t: nm(D.types[ty].name).toLowerCase() })} ${g.how}`);
    } else out.push(`${names[g.kind] || g.kind} ${g.how}`);
  }
  return out;
}

/** Short chips that say what a prepared kit does: [text, colour]. */
function kitChips(p) {
  const t = X();
  const secs = (d) => (d == null || !isFinite(d) ? "" : ` ${fmtNum(d, 1)} s`);
  const lasts = (d) => (d == null || !isFinite(d) ? "" : put(t.cFor, { x: fmtNum(d, 1) }));
  const out = [];
  for (const a of p.acts) {
    const who = a.me === false && a.do !== "damage" && a.do !== "dot" ? t.onRival : "";
    if (a.do === "damage") out.push([a.hits > 1 ? put(t.cDmgN, { v: fmtInt(a.amount), n: a.hits }) : put(t.cDmg, { v: fmtInt(a.amount) }), "#f05078"]);
    else if (a.do === "dot") out.push([put(t.cDps, { v: fmtInt(a.dps) }) + lasts(a.dur), "#f05078"]);
    else if (a.do === "heal") out.push([put(t.cHeal, { v: fmtInt(a.amount) }) + who, "#50dc8c"]);
    else if (a.do === "hot") out.push([put(t.cHot, { v: fmtInt(a.hps) }) + lasts(a.dur) + who, "#50dc8c"]);
    else if (a.do === "shield") out.push([put(t.cShield, { v: fmtInt(a.amount) }) + who, "#50aaff"]);
    else if (a.do === "status") out.push([t.states[a.st] + secs(a.dur), STATE_HEX[a.st]]);
    else if (a.do === "cleanse") out.push([t.cCleanse, STATE_HEX.controlImmune]);
    else if (a.do === "mode") out.push([(a.interval != null ? put(t.cModeFast, { x: fmtNum(a.interval, 2) }) : t.cMode) + (a.mult !== 1 && a.damage == null ? ` ×${fmtNum(a.mult, 2)}` : "") + lasts(a.dur), "#f3c55f"]);
    else if (a.do === "effect") {
      const e = K.effects[a.fx];
      // a state the kit also gives by itself is shown once
      for (const st of e.states) if (!p.acts.some((x) => x.do === "status" && x.st === st)) out.push([t.states[st] + secs(a.dur) + who, STATE_HEX[st]]);
      for (const line of fxLines(a.fx, a.level)) out.push([line + secs(a.dur) + (a.me ? "" : t.onRival), "#a99cff"]);
    }
  }
  if (p.nextHit && out.length) out.push([t.onNext, "#98a1bf"]);
  return out;
}
const chipsHtml = (chips) => chips.map(([text, col]) => `<span class="kchip" style="--c:${col}">${esc(text)}</span>`).join("");

/** What a mastery changes in the duel, in words. */
function masteryLines(side, tier, opt) {
  const t = X();
  const hk = K.heroes[side.hero];
  const hero = HERO[side.hero];
  const out = [];
  const skill = (i) => (hk.skills[i] ? nm(hk.skills[i].name) : "#" + (i + 1));
  for (const c of (hk.masteries[tier] || [])[opt] || []) {
    if (c.c === "interval") out.push(put(c.v <= 1 ? t.mFaster : t.mSlower, { p: fmtNum(Math.abs(1 / c.v - 1) * 100, 0) }));
    else if (c.c === "primary") out.push(put(t.mPrimary, { v: fmtNum(c.v, 2) }));
    else if (c.c === "effect") {
      const lines = fxLines(c.fx, 1);
      if (lines.length) out.push(`${t.mPassive}: ${lines.join(", ")}`);
    } else if (c.c === "add") {
      const a = resolve(c.act, side.sl, side.level, hero, true);
      const chips = a ? kitChips({ acts: [a] }) : [];
      if (chips.length) out.push(`${skill(c.slot)}: ${t.mGains} ${chips.map((x) => x[0]).join(", ")}`);
    } else if (c.c === "skill") {
      const f = c.field;
      let text = null;
      if (f === "range_add") text = c.v == null ? t.mNoRange : put(t.mRange, { v: signed(c.v, 1) });
      else if (c.v == null) text = null;
      else if (f === "cooldown_add") text = put(t.mCooldown, { v: signed(c.v, 2) });
      else if (f === "cooldown_mult") text = put(t.mCooldownX, { v: fmtNum(c.v, 2) });
      else if (f === "cast_time_add") text = put(t.mCast, { v: signed(c.v, 2) });
      else if (f === "damage_mult") text = c.v === 0 ? t.mSwap : put(t.mDamage, { v: fmtNum(c.v, 2) });
      else if (f === "duration_add") text = put(t.mDuration, { v: signed(c.v, 2) });
      else if (f === "duration_mult") text = put(t.mDurationX, { v: fmtNum(c.v, 2) });
      if (text) out.push(`${skill(c.slot)}: ${text}`);
    }
  }
  return out;
}

// ------------------------------------------------------------------ the page

let REP = null;

function duelTexts() {
  const t = X();
  document.documentElement.lang = S.lang === "pt" ? "pt-BR" : "en";
  document.title = t.title;
  document.querySelectorAll("[data-d]").forEach((el) => (el.textContent = t[el.dataset.d]));
  document.querySelectorAll(".lang button").forEach((b) => b.classList.toggle("on", b.dataset.lang === S.lang));
  // only the changed base values count here (the matrix's masteries and ability picks are its own)
  const n = Object.keys(S.edits.rules || {}).filter((k) => k === "bowMax" || k === "lowHp" || k === "berserk" || k === "berserkBelow" || k === "range" || k === "rangeM").length + Object.values(S.edits.heroes || {}).reduce((a, h) => a + Object.keys(h).length, 0);
  $("edited").hidden = !n;
  $("edited").textContent = "● " + put(t.edited, { n });
}

function slider(id, label, min, max, value, unit) {
  return `<label class="sl"><span>${esc(label)}</span><input type="range" data-k="${id}" min="${min}" max="${max}" value="${value}" style="--p:${((value - min) / (max - min)) * 100}%"><output>${value}${unit || ""}</output></label>`;
}

/** The primary attack's pace in words. */
function primaryLine(side) {
  const t = X();
  const hero = HERO[side.hero];
  const row = mainRow(hero);
  const p = prepare(specOf(side), { abilities: false, web: true }, []);
  const v = hero.values[row.value];
  let pace;
  if (row.stock > 1) pace = put(t.burst, { n: row.stock, g: fmtNum(p.fire, 2), x: fmtNum(p.interval, 2) });
  else pace = put(row.minimum ? t.least : t.every, { x: fmtNum(p.interval, 2) });
  if (p.energy && !(row.stock > 1) && p.energy[0] > p.energy[1]) pace += " · " + put(t.energy, { s: fmtNum(1 / (p.energy[0] - p.energy[1]), 1) });
  const dmg = valBase(v, side.sl, side.level) * p.primaryMult;
  return `<b>${esc(nm(row.name))}</b> <span class="m">· ${esc(nm(D.types[v.type].name))} · ${put(t.cDmg, { v: fmtInt(dmg) })} · ${esc(pace)}</span>`;
}

function fighterHtml(i) {
  const t = X();
  const side = DS.sides[i];
  const hero = HERO[side.hero];
  const hk = K.heroes[side.hero];
  let html = `<div class="fhead" style="--c:${SIDE_HEX[i]}"><button class="face" data-act="hero" aria-label="${esc(t.pickHero)}">${tile(hero)}</button><div class="ht"><span class="ftag">${t.fighter[i]}</span><b class="dt">${esc(nm(hero.name))}</b><span class="m">${esc(nm(hero.role))}</span></div><span class="sp"></span><button class="small" data-act="hero">${t.change}</button></div>`;
  html += slider("level", t.level, 1, D.maxLevel, side.level) + slider("sl", t.skill, 1, 5, side.sl) + slider("hp", t.hp0, 1, 100, side.hp, "%");
  html += `<div class="cardsh">${t.cards}</div><div class="cards"></div>`;
  html += `<h3>${t.primary}</h3><p class="pline">${primaryLine(side)}</p>`;
  // abilities and active cards, in the order of use
  html += `<h3>${t.plan}</h3><p class="hint">${t.planHint}</p><div class="plan">`;
  side.plan.forEach((p, idx) => {
    const kit = kitOfKey(side, p.key);
    if (!kit) return;
    const isCard = p.key[0] === "c";
    const name = isCard ? nm(CARD[p.key.slice(2)].name) : nm(kit.name);
    const copies = isCard ? (side.cards.find(([k]) => k === p.key.slice(2)) || [0, 1])[1] : side.sl;
    const pr = prepareKit(kit, copies, side.level, isCard ? null : hero, name, true, null);
    const chips = kitChips(pr);
    const col = isCard ? KIND_COLOR.active : SLOT_HEX[+p.key.slice(1) + 1] || SLOT_HEX[3];
    const meta = [isCard ? t.card : null, pr.cooldown != null ? put(t.cooldown, { x: fmtNum(pr.cooldown, 1) }) : chips.length ? t.once : null, pr.cast > 0 && chips.length ? put(t.cast, { x: fmtNum(pr.cast, 2) }) : null].filter(Boolean).join(" · ");
    html += `<div class="prow${p.on ? "" : " off"}" style="--c:${col}" data-i="${idx}">
      <span class="ord"><button data-act="up" ${idx ? "" : "disabled"} title="${t.earlier}" aria-label="${t.earlier}">▲</button><button data-act="down" ${idx + 1 < side.plan.length ? "" : "disabled"} title="${t.later}" aria-label="${t.later}">▼</button></span>
      <input type="checkbox" data-act="on" ${p.on ? "checked" : ""} title="${t.useIt}" aria-label="${t.useIt}: ${esc(name)}">
      <div class="pbody"><div class="pname"><b>${esc(name)}</b>${meta ? ` <span class="m">· ${esc(meta)}</span>` : ""}${kit.weak ? ` <span class="weak" title="${t.weak}">~</span>` : ""}</div>
      <div class="kchips">${chips.length ? chipsHtml(chips) : `<span class="m">${t.nothing}</span>`}</div></div>
      <div class="ptrig"><select data-act="trig" aria-label="${esc(name)}"><option value="0" ${p.low == null ? "selected" : ""}>${t.whenReady}</option><option value="1" ${p.low != null ? "selected" : ""}>${t.below}…</option></select>${p.low != null ? `<span class="pct"><input type="number" data-act="low" min="1" max="99" value="${Math.round(p.low * 100)}">%</span>` : ""}</div>
    </div>`;
  });
  html += "</div>";
  // masteries
  html += `<h3>${t.masteries}</h3>`;
  (hero.masteries || []).forEach((pair, tier) => {
    const open = side.level >= 5 * (tier + 1);
    html += `<div class="mtier${open ? "" : " shut"}"><div class="mlv"><b>${put(t.mastLevel, { n: 5 * (tier + 1) })}</b><span class="${open ? "m" : "warn"}">${open ? t.pickOne : put(t.opensAt, { n: 5 * (tier + 1) })}</span></div><div class="mpair">`;
    pair.forEach((m, opt) => {
      const lines = hk ? masteryLines(side, tier, opt) : [];
      html += `<button class="mopt${side.mast[tier] === opt ? " on" : ""}${lines.length ? "" : " flat"}" data-act="mast" data-t="${tier}" data-o="${opt}" aria-pressed="${side.mast[tier] === opt}"><b>${esc(nm(m.name))}</b><span>${esc(nm(m.text))}</span><i>${esc(lines.length ? lines.join(" · ") : t.nothing)}</i></button>`;
    });
    html += "</div></div>";
  });
  return html;
}

function cardBox(box, i) {
  const t = X();
  const list = DS.sides[i].cards;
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
          refresh();
        })
    );
    chip.querySelector(".x").onclick = () => {
      list.splice(idx, 1);
      syncPlan(DS.sides[i]);
      refresh();
    };
    box.appendChild(chip);
  });
  const add = document.createElement("button");
  add.className = "small";
  add.textContent = t.addCard;
  add.onclick = () => pickCard(i);
  box.appendChild(add);
}

/** A window to pick something; the tooltip goes inside it while it is open (a modal covers the rest of the page). */
function openDialog(paint) {
  const dlg = $("picker");
  const box = $("tip");
  paint(dlg, () => dlg.appendChild(box));
  dlg.onmousemove = (e) => duelTip(e);
  dlg.onmouseleave = () => (box.style.display = "none");
  dlg.onclose = () => {
    box.style.display = "none";
    document.body.appendChild(box);
    dlg.innerHTML = "";
  };
  if (!dlg.open) dlg.showModal();
}

function pickCard(i) {
  const t = X();
  const side = DS.sides[i];
  const taken = new Set(side.cards.map(([k]) => k));
  let q = "";
  openDialog((dlg, done) => {
    const paint = () => {
      let html = `<div class="phead"><input id="pq" placeholder="${t.search}" value="${esc(q)}"><button class="small xbtn" id="pclose" aria-label="${t.close}">✕</button></div><div class="plist">`;
      for (const kind of KIND_ORDER) {
        const list = D.cards.filter((c) => c.kind === kind && !taken.has(c.key) && (!q || nm(c.name).toLowerCase().includes(q)));
        if (!list.length) continue;
        html += `<h3 style="color:${KIND_COLOR[kind]}">${esc(nm(list[0].kindName))}</h3><div class="pgrid">`;
        for (const c of list) html += `<button class="pcard" data-key="${c.key}" data-tip="card" data-q="${c.maxQ}">${cardTile(c)}<span>${esc(nm(c.name))}</span></button>`;
        html += "</div>";
      }
      dlg.innerHTML = html + "</div>";
      done();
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
            side.cards.push([b.dataset.key, 1]);
            syncPlan(side);
            dlg.close();
            refresh();
          })
      );
    };
    paint();
  });
  $("pq").focus();
}

function pickHero(i) {
  const t = X();
  openDialog((dlg, done) => {
    let html = `<div class="phead"><span class="dt">${t.fighter[i]}: ${t.pickHero.toLowerCase()}</span><span class="sp"></span><button class="small xbtn" id="pclose" aria-label="${t.close}">✕</button></div><div class="plist"><div class="pgrid heroes">`;
    for (const h of D.heroes) html += `<button class="pcard${h.key === DS.sides[i].hero ? " on" : ""}" data-key="${h.key}">${tile(h)}<span class="ht"><b>${esc(nm(h.name))}</b><span class="m">${esc(nm(h.role))}</span></span></button>`;
    dlg.innerHTML = html + "</div></div>";
    done();
    $("pclose").onclick = () => dlg.close();
    dlg.querySelectorAll(".pcard").forEach(
      (b) =>
        (b.onclick = () => {
          const old = DS.sides[i];
          if (b.dataset.key !== old.hero) {
            // another character: its own abilities and masteries; level, cards and their plan stay
            DS.sides[i] = syncPlan({ hero: b.dataset.key, level: old.level, sl: old.sl, hp: old.hp, cards: old.cards, mast: [null, null, null], plan: old.plan.filter((p) => p.key[0] === "c") });
          }
          dlg.close();
          refresh();
        })
    );
  });
}

function drawFighter(i) {
  const el = $(i ? "fb" : "fa");
  const side = DS.sides[i];
  el.innerHTML = fighterHtml(i);
  cardBox(el.querySelector(".cards"), i);
  el.querySelectorAll('[data-act="hero"]').forEach((b) => (b.onclick = () => pickHero(i)));
  el.querySelectorAll('input[type="range"]').forEach((r) => {
    r.oninput = () => {
      side[r.dataset.k] = +r.value;
      r.style.setProperty("--p", ((r.value - r.min) / (r.max - r.min)) * 100 + "%");
      r.nextElementSibling.textContent = r.value + (r.dataset.k === "hp" ? "%" : "");
      saveDuel();
      run();
    };
    // the numbers on the cards of this panel follow the levels: redraw it when the slider is let go
    r.onchange = () => drawFighter(i);
  });
  el.querySelectorAll(".prow").forEach((rowEl) => {
    const idx = +rowEl.dataset.i;
    const p = side.plan[idx];
    const move = (d) => {
      const j = idx + d;
      if (j < 0 || j >= side.plan.length) return;
      [side.plan[idx], side.plan[j]] = [side.plan[j], side.plan[idx]];
      refresh();
    };
    rowEl.querySelector('[data-act="up"]').onclick = () => move(-1);
    rowEl.querySelector('[data-act="down"]').onclick = () => move(1);
    rowEl.querySelector('[data-act="on"]').onchange = (e) => {
      p.on = e.target.checked;
      refresh();
    };
    rowEl.querySelector('[data-act="trig"]').onchange = (e) => {
      const kit = kitOfKey(side, p.key);
      p.low = e.target.value === "1" ? (kit && kit.low) || 0.5 : null;
      refresh();
    };
    const low = rowEl.querySelector('[data-act="low"]');
    if (low)
      low.onchange = () => {
        p.low = clamp(+low.value || 50, 1, 99) / 100;
        refresh();
      };
  });
  el.querySelectorAll('[data-act="mast"]').forEach(
    (b) =>
      (b.onclick = () => {
        const tier = +b.dataset.t,
          opt = +b.dataset.o;
        side.mast[tier] = side.mast[tier] === opt ? null : opt;
        refresh();
      })
  );
}

function drawSettings() {
  const t = X();
  const el = $("fight");
  el.innerHTML = `<h2>${t.fight}</h2><div class="fset">${slider("dist", t.distance, 0, 60, DS.dist, " m")}${slider("maxTime", t.limit, 20, 300, DS.maxTime, " s")}<label class="check"><input type="checkbox" id="abil" ${DS.abil ? "checked" : ""}><span>${t.useAbil}</span></label><button class="small" id="swap">${t.swap}</button></div>`;
  el.querySelectorAll('input[type="range"]').forEach((r) => {
    r.oninput = () => {
      DS[r.dataset.k] = +r.value;
      r.style.setProperty("--p", ((r.value - r.min) / (r.max - r.min)) * 100 + "%");
      r.nextElementSibling.textContent = r.value + (r.dataset.k === "dist" ? " m" : " s");
      saveDuel();
      run();
    };
  });
  $("abil").onchange = (e) => {
    DS.abil = e.target.checked;
    refresh();
  };
  $("swap").onclick = () => {
    DS.sides.reverse();
    refresh();
  };
}

/** Everything again after a change. */
function refresh() {
  saveDuel();
  drawFighter(0);
  drawFighter(1);
  run();
}

function run() {
  REP = simulate(DS.sides.map(specOf), { dist: DS.dist, maxTime: DS.maxTime, abilities: DS.abil, web: true });
  drawResult();
}

const niceStep = (span, parts) => {
  const raw = span / parts;
  const pow = Math.pow(10, Math.floor(Math.log10(raw)));
  for (const m of [1, 2, 2.5, 5, 10]) if (raw <= m * pow) return m * pow;
  return 10 * pow;
};

/** The health + shield of both sides over time, as steps. */
function chartSvg(r, width) {
  const t = X();
  const W = Math.max(width, 280),
    H = W < 520 ? 210 : 270;
  const m = { l: W < 520 ? 44 : 56, r: 12, t: 10, b: 30 };
  const end = Math.max(r.time, 1);
  const top = Math.max(r.maxPool[0], r.maxPool[1], 1);
  const x = (v) => m.l + (v / end) * (W - m.l - m.r);
  const y = (v) => m.t + (1 - v / top) * (H - m.t - m.b);
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(t.pool)}">`;
  const ys = niceStep(top, 4);
  for (let v = 0; v <= top + 1e-6; v += ys) s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${m.l - 6}" y="${y(v) + 4}" text-anchor="end">${top >= 10000 && v > 0 ? fmtNum(v / 1000, 1) + "k" : fmtInt(v)}</text>`;
  const xs = niceStep(end, W < 520 ? 4 : 8);
  for (let v = 0; v <= end + 1e-6; v += xs) s += `<line x1="${x(v)}" x2="${x(v)}" y1="${H - m.b}" y2="${H - m.b + 4}" class="axis"/><text x="${x(v)}" y="${H - m.b + 16}" text-anchor="middle">${fmtNum(v, 1)}</text>`;
  s += `<line x1="${m.l}" x2="${W - m.r}" y1="${H - m.b}" y2="${H - m.b}" class="axis"/><text x="${W - m.r}" y="${H - 3}" text-anchor="end">${t.seconds}</text>`;
  for (const e of r.events.filter((e) => e.kind === "cast").slice(0, 200)) s += `<line x1="${x(e.t)}" x2="${x(e.t)}" y1="${m.t}" y2="${H - m.b}" stroke="${SIDE_HEX[e.side]}" class="cast"/>`;
  for (let i = 0; i < 2; i++) {
    const low = r.maxPool[i] * R.lowHp;
    s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(low)}" y2="${y(low)}" stroke="${SIDE_HEX[i]}" class="low"/>`;
    const pts = [];
    const ser = r.series[i];
    for (let k = 0; k + 1 < ser.length; k++) {
      pts.push([ser[k][0], ser[k][1]]);
      pts.push([ser[k + 1][0], ser[k][1]]);
    }
    if (ser.length) pts.push(ser[ser.length - 1]);
    s += `<polyline points="${pts.map((p) => `${x(p[0]).toFixed(1)},${y(p[1]).toFixed(1)}`).join(" ")}" fill="none" stroke="${SIDE_HEX[i]}" class="pool"/>`;
  }
  s += `<line id="cross" x1="0" x2="0" y1="${m.t}" y2="${H - m.b}" class="cross" style="display:none"/></svg>`;
  return { svg: s, x0: m.l, x1: W - m.r, end };
}

/** The value of a stepped series at second t. */
function seriesAt(ser, t) {
  let v = ser.length ? ser[0][1] : 0;
  for (const p of ser) {
    if (p[0] > t + 1e-9) break;
    v = p[1];
  }
  return v;
}

/** The states and effects each side went through, as bars on the fight's clock. */
function lanesHtml(r, side, names) {
  const t = X();
  const end = Math.max(r.time, 1);
  const bands = r.bands.filter((b) => b.side === side && b.to > b.from);
  const rows = [];
  let html = "";
  for (const b of bands.slice(0, 300)) {
    let row = rows.findIndex((e) => e <= b.from + 1e-6);
    if (row < 0) row = rows.push(0) - 1;
    rows[row] = b.to;
    const col = b.st ? STATE_HEX[b.st] : "#a99cff";
    const tipText = `${b.label} · ${fmtNum(b.from, 1)}–${fmtNum(b.to, 1)} s`;
    html += `<span class="band" style="left:${(b.from / end) * 100}%;width:max(3px,${((b.to - b.from) / end) * 100}%);top:${row * 19 + 1}px;--c:${col}" data-tip="text" data-text="${esc(tipText)}"><em>${esc(b.label)}</em></span>`;
  }
  if (!bands.length) html = `<span class="m empty">${t.none}</span>`;
  return `<div class="lane"><div class="lname" style="color:${SIDE_HEX[side]}">${esc(put(t.lanes, { name: names[side] }))}</div><div class="ltrack" style="height:${Math.max(rows.length, 1) * 19 + 1}px">${html}</div></div>`;
}

let CHART = null;
const sideNames = () => DS.sides.map((s, i) => nm(HERO[s.hero].name) + (DS.sides[0].hero === DS.sides[1].hero ? ` (${"AB"[i]})` : ""));

function drawResult() {
  const t = X();
  const r = REP;
  const names = sideNames();
  const banner = r.winner != null ? put(t.wins, { name: names[r.winner], t: fmtNum(r.time, 1) }) : put(r.both ? t.both : t.draw, { t: fmtNum(r.time, r.both ? 1 : 0) });
  let html = `<h2>${t.result}</h2><p class="banner" style="--c:${r.winner != null ? SIDE_HEX[r.winner] : "var(--gold)"}">${r.winner != null ? tile(HERO[DS.sides[r.winner].hero]) : ""}<b>${esc(banner)}</b></p><div class="kpis">`;
  for (let i = 0; i < 2; i++) {
    const left = r.series[i].length ? r.series[i][r.series[i].length - 1][1] : 0;
    const healed = r.sources[i].reduce((a, s) => a + s.heal, 0);
    html += `<div class="kside" style="--c:${SIDE_HEX[i]}"><div class="kname">${tile(HERO[DS.sides[i].hero])}<b>${esc(names[i])}</b></div>
      <div class="kpi"><span>${t.dealt}</span><b style="color:var(--c)">${fmtInt(r.dealt[i])}</b><small>${put(t.primHits, { n: r.hits[i] })}</small></div>
      <div class="kpi"><span>${t.healed}</span><b style="color:#50dc8c">${fmtInt(healed)}</b></div>
      <div class="kpi"><span>${t.left}</span><b style="color:${left > 0.5 ? "#50dc8c" : "#f05078"}">${fmtInt(left)}</b><small>${put(t.of, { n: fmtInt(r.maxPool[i]) })}</small></div></div>`;
  }
  html += `</div><div class="chart" id="chart"></div><p class="hint">${put(t.chartNote, { low: fmtNum(R.lowHp * 100, 0) })}</p><div class="lanes">${lanesHtml(r, 0, names)}${lanesHtml(r, 1, names)}</div>`;
  $("result").innerHTML = html;
  const box = $("chart");
  CHART = chartSvg(r, box.clientWidth);
  box.innerHTML = CHART.svg;
  // the bars of states sit under the chart's clock
  $("result").querySelector(".lanes").style.setProperty("--ml", CHART.x0 + "px");
  // damage and healing by source
  let src = "";
  for (let i = 0; i < 2; i++) {
    src += `<section class="panel"><h2 style="color:${SIDE_HEX[i]}">${esc(put(t.bySource, { name: names[i] }))}</h2><table class="srct"><thead><tr><th>${t.source}</th><th>${t.uses}</th><th>${t.damage}</th><th>${t.healCol}</th></tr></thead><tbody>`;
    for (const s of r.sources[i]) src += `<tr><td>${esc(s.label)}</td><td>${s.uses}</td><td class="${s.damage > 0 ? "dmg" : "zero"}">${fmtInt(s.damage)}</td><td class="${s.heal > 0 ? "heal" : "zero"}">${fmtInt(s.heal)}</td></tr>`;
    src += `</tbody></table><p class="hint">${put(t.primEvery, { x: fmtNum(r.interval[i], 2) })}</p></section>`;
  }
  $("bysrc").innerHTML = src;
  drawLog();
}

function drawLog() {
  const t = X();
  const r = REP;
  const names = sideNames();
  const kinds = ["cast", "state", "heal", "hit"];
  let html = `<h2>${t.log}</h2><div class="lfilter">${t.filters.map((f, k) => `<label class="check"><input type="checkbox" data-f="${k}" ${DS.filter[k] ? "checked" : ""}><span>${f}</span></label>`).join("")}</div><div class="log">`;
  for (const e of r.events) {
    const k = kinds.indexOf(e.kind);
    if (k >= 0 && !DS.filter[k]) continue;
    html += `<div class="lrow${e.kind === "death" ? " death" : ""}"><span class="lt">${e.t.toLocaleString(S.lang === "pt" ? "pt-BR" : "en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} s</span><span class="lw" style="color:${e.kind === "death" ? "var(--gold)" : SIDE_HEX[e.side]}">${esc(names[e.side])}</span><span>${esc(e.text)}</span></div>`;
  }
  html += "</div>";
  const notes = [t.nAlways].concat(r.notes);
  html += `<details class="help limits"><summary>${put(t.limits, { n: notes.length })}</summary>${notes.map((n) => `<p>• ${esc(n)}</p>`).join("")}</details>`;
  const el = $("logp");
  el.innerHTML = html;
  el.querySelectorAll("[data-f]").forEach(
    (c) =>
      (c.onchange = () => {
        DS.filter[+c.dataset.f] = c.checked;
        saveDuel();
        drawLog();
      })
  );
}

/** The detail box: a card, a plain text, or the chart at the second under the pointer. */
function duelTip(e, sheet) {
  const box = $("tip");
  const cross = document.getElementById("cross");
  let html = null;
  const el = e.target.closest ? e.target.closest("[data-tip]") : null;
  const chart = e.target.closest ? e.target.closest("#chart") : null;
  if (el) {
    if (el.dataset.tip === "card") html = cardTip(CARD[el.dataset.key], +el.dataset.q || 1);
    else if (el.dataset.tip === "text") html = esc(el.dataset.text);
  } else if (chart && CHART && REP) {
    const rect = chart.getBoundingClientRect();
    const px = e.clientX - rect.left;
    if (px >= CHART.x0 && px <= CHART.x1) {
      const at = ((px - CHART.x0) / (CHART.x1 - CHART.x0)) * CHART.end;
      const names = sideNames();
      html = `<b>${fmtNum(at, 1)} s</b>` + [0, 1].map((i) => `<br><span style="color:${SIDE_HEX[i]}">${esc(names[i])}</span>: ${fmtInt(seriesAt(REP.series[i], at))}`).join("");
      if (cross) {
        cross.setAttribute("x1", px);
        cross.setAttribute("x2", px);
        cross.style.display = "";
      }
    }
  }
  if (cross && !(chart && html)) cross.style.display = "none";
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
  box.style.left = Math.min(e.clientX + 14, window.innerWidth - box.offsetWidth - 8) + "px";
  box.style.top = Math.min(e.clientY + 14, window.innerHeight - box.offsetHeight - 8) + "px";
}

function startDuel() {
  loadDuel();
  document.querySelectorAll(".lang button").forEach(
    (b) =>
      (b.onclick = () => {
        S.lang = b.dataset.lang;
        save();
        duelTexts();
        drawSettings();
        refresh();
      })
  );
  const noHover = matchMedia("(hover: none)");
  let touch = noHover.matches;
  document.addEventListener("pointerdown", (e) => (touch = e.pointerType !== "mouse" || noHover.matches), true);
  document.addEventListener("mousemove", (e) => {
    if (!touch && !$("picker").open) duelTip(e);
  });
  document.addEventListener("click", (e) => {
    if (!touch) return;
    if (e.target.closest("button, input, select, label, .dots, summary")) return void ($("tip").style.display = "none");
    duelTip(e, true);
  });
  const dlg = $("picker");
  let down = null;
  dlg.addEventListener("pointerdown", (e) => (down = e.target));
  dlg.addEventListener("click", (e) => {
    if (e.target === dlg && down === dlg) dlg.close();
  });
  // the chart is drawn at the width it has
  let wide = 0;
  window.addEventListener("resize", () => {
    const w = $("chart") ? $("chart").clientWidth : 0;
    if (w && Math.abs(w - wide) > 4) {
      wide = w;
      if (REP) drawResult();
    }
  });
  duelTexts();
  drawSettings();
  refresh();
}

if (typeof document !== "undefined" && $("fa")) startDuel();
