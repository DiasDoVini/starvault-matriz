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
    navMatrix: "Matriz",
    navDuel: "Duelo",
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
    useAbil: "no tempo, a linha do primário também usa as habilidades de dano (escolha quais no retrato do personagem)",
    heroes: "Personagens",
    all: "todos",
    none: "nenhum",
    rowsHint:
      "Linha de habilidade = só aquela habilidade: em Golpes, quantos golpes (e usos) para derrubar; em Tempo, quanto um uso dela leva para derrubar, sem contar a recarga (×3 = um uso não basta, precisa de 3). Habilidades com mais de um dano ganham uma linha para cada.",
    views: { hits: "Golpes", time: "Tempo até matar", damage: "Dano por golpe", share: "% por golpe", delta: "Diferença das cartas" },
    slots: ["Ataque primário", "Habilidade 1", "Habilidade 2", "Ultimate"],
    allRows: "todas",
    primaryOnly: "só primário",
    hitsHint: "golpes (ou usos) para derrubar · ×2 no canto = a habilidade precisa de 2 usos · o 1º tiro da Artheya sai com +{bow}% · cartas de vida baixa (Último Recurso) ligam no meio da sequência",
    timeHint: "segundos para derrubar; o 1º golpe sai em 0 s · linha de habilidade = um uso só, sem contar a recarga · ×3 = um uso não derruba, precisa de 3 · + = pelo menos (o ritmo real segue o gesto) · ~ = cadência estimada · cartas ativas: usadas em 0 s e de novo a cada recarga",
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
    footer: "Ferramenta de fã, não oficial. Valores aproximados; itens não entram.",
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
    navMatrix: "Matrix",
    navDuel: "Duel",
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
    useAbil: "in time, the primary row also uses the damage abilities (pick which ones from the hero's portrait)",
    heroes: "Heroes",
    all: "all",
    none: "none",
    rowsHint:
      "Ability row = that ability alone: in Hits, how many hits (and uses) to kill; in Time, how long one use of it takes to kill, cooldown not counted (×3 = one use is not enough, it takes 3). Abilities with more than one damage value get one row each.",
    views: { hits: "Hits", time: "Time to kill", damage: "Damage per hit", share: "% per hit", delta: "Card difference" },
    slots: ["Primary attack", "Ability 1", "Ability 2", "Ultimate"],
    allRows: "all",
    primaryOnly: "primary only",
    hitsHint: "hits (or uses) to kill · ×2 in the corner = the ability needs 2 uses · Artheya's 1st arrow gets +{bow}% · low-health cards (Last Stand) switch on mid-sequence",
    timeHint: "seconds to kill; the 1st hit lands at 0 s · ability row = one use alone, cooldown not counted · ×3 = one use doesn't kill, it takes 3 · + = at least (the real pace follows the gesture) · ~ = estimated rate · active cards: used at 0 s and again after each cooldown",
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
    attacks: "attacks »",
    footer: "Fan-made, unofficial tool. Approximate values; items are not included.",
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
  hitsPerUse: "Máximo de golpes por uso",
  hitEveryS: "Tempo entre os golpes (s)",
  durationUlt: "Duração da ult (s)",
  clickEdit: "clique para ver e mudar os valores",
  allValues: "todos os valores",
  usesNote: "= {n} usos da habilidade (até {cap} {what} por uso)",
  secs: "segundos",
  help: "Como ler a tabela",
  fast: "mata rápido",
  slow: "mata devagar",
  pickRows: "Linhas (quem ataca)",
  pickCols: "Colunas (quem defende)",
  pickHint: "clique liga ou desliga · duplo clique deixa só aquele",
  oneUse: "um uso, sem contar a recarga",
  upTo: "até {cap} {what} por uso",
  oneEvery: "um a cada {s} s",
  keepsOn: "fica ligada: um golpe a cada {s} s",
  needUses: "um uso não derruba: precisa de {n} usos",
  burst: "rajada: {n} prontos, um a cada {g} s; depois cada um leva {e} s para voltar",
  stock: "Rajada: quantos ficam prontos",
  stockEvery: "Rajada: tempo entre eles (s)",
  stockBack: "Tempo para cada um voltar (s)",
  withPrimary: "usar junto com o primário (no Tempo)",
  masteries: "Maestrias",
  masteryHint: "Escolha uma de cada nível para ver o efeito na matriz. Valem para este personagem atacando e defendendo.",
  mLevel: "Nível {n}",
  mNeeds: "só vale a partir do nível {n} — ajuste agora: ataca no {a}, defende no {d}",
  mOn: "muda a matriz",
  mOff: "não muda a matriz",
  mAfter: "dura {s} s depois de usar {x}; a matriz conta como ligada",
  mFoe: "vale no alvo atingido por {x} ({s} s); a matriz conta como ligada",
  mastery: "maestria",
  likePrimary: "Cada golpe tem o dano do ataque primário; enquanto dura, toma o lugar dele.",
  heldPrimary: "O alvo fica atordoado e o ataque primário continua: contam os golpes que cabem nesse tempo, com as maestrias escolhidas.",
  heldFor: "Segundos com o alvo atordoado",
  heldHits: "{n} golpes do primário em {s} s com o alvo atordoado",
  cmpStart: "Comparar: fixar os ajustes de agora como base",
  cmpWhat: "depois mude nível, cartas ou maestrias e veja a diferença",
  cmpKeep: "+ guardar os de agora",
  cmpSwap: "trocar agora ↔ base",
  cmpExit: "sair da comparação",
  cmpLoad: "voltar a estes ajustes",
  cmpDrop: "tirar",
  cmpUse: "clique para usar como base",
  base: "base",
  now: "agora",
  cmpSameAs: "igual a {x}",
  cmpEqual: "sem diferença",
  cmpDiff: "diferença",
  cmpMatrix: "Comparando: cada célula mostra o valor de agora e, embaixo, a diferença para a base ({x}). Deixe um só personagem nas linhas (duplo clique no seletor) para ver uma linha por configuração; um só nas colunas, uma coluna por configuração.",
  cmpRows: "Comparando: uma linha por configuração; a última mostra a diferença da base ({x}) para {y}.",
  cmpCols: "Comparando: uma coluna por configuração; a última mostra a diferença da base ({x}) para {y}.",
  dAtt: "ataca nv",
  dTgt: "defende nv",
  dSkill: "habilidades nv",
  dHp: "escudo do alvo",
  dAhp: "escudo de quem ataca",
  dAc: "cartas de quem ataca",
  dTc: "cartas de quem defende",
  dAAct: "ativas de quem ataca",
  dTAct: "ativas de quem defende",
  dTower: "torre aliada",
  dMast: "maestrias",
  dEdits: "valores base",
  dAbil: "habilidades do primário",
  on: "ligado",
  off: "desligado",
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
  hitsPerUse: "Most hits per use",
  hitEveryS: "Time between the hits (s)",
  durationUlt: "Ultimate duration (s)",
  clickEdit: "click to see and change the values",
  allValues: "all values",
  usesNote: "= {n} uses of the ability (up to {cap} {what} per use)",
  secs: "seconds",
  help: "How to read the table",
  fast: "kills fast",
  slow: "kills slowly",
  pickRows: "Rows (attackers)",
  pickCols: "Columns (targets)",
  pickHint: "click switches on or off · double click leaves only that one",
  oneUse: "one use, cooldown not counted",
  upTo: "up to {cap} {what} per use",
  oneEvery: "one every {s} s",
  keepsOn: "stays on: one hit every {s} s",
  needUses: "one use doesn't kill: it takes {n} uses",
  burst: "burst: {n} ready, one every {g} s; then each takes {e} s to come back",
  stock: "Burst: how many are ready",
  stockEvery: "Burst: time between them (s)",
  stockBack: "Time for each to come back (s)",
  withPrimary: "use along with the primary (in Time)",
  masteries: "Masteries",
  masteryHint: "Pick one of each level to see what it does to the matrix. They count for this hero attacking and defending.",
  mLevel: "Level {n}",
  mNeeds: "only counts from level {n} — settings now: attacks at {a}, defends at {d}",
  mOn: "changes the matrix",
  mOff: "doesn't change the matrix",
  mAfter: "lasts {s} s after using {x}; the matrix counts it as on",
  mFoe: "applies to the target hit by {x} ({s} s); the matrix counts it as on",
  mastery: "mastery",
  likePrimary: "Each hit deals the primary attack's damage; while it lasts, it takes its place.",
  heldPrimary: "The target is stunned while the primary attack goes on: the hits that fit in that time count, with the masteries picked.",
  heldFor: "Seconds with the target stunned",
  heldHits: "{n} primary hits in {s} s with the target stunned",
  cmpStart: "Compare: pin the current settings as the base",
  cmpWhat: "then change level, cards or masteries and see the difference",
  cmpKeep: "+ keep the current ones",
  cmpSwap: "swap now ↔ base",
  cmpExit: "leave the comparison",
  cmpLoad: "go back to these settings",
  cmpDrop: "remove",
  cmpUse: "click to use as the base",
  base: "base",
  now: "now",
  cmpSameAs: "same as {x}",
  cmpEqual: "no difference",
  cmpDiff: "difference",
  cmpMatrix: "Comparing: each cell shows the current value and, below it, the difference from the base ({x}). Leave a single hero in the rows (double click in the picker) to see one row per configuration; a single one in the columns, one column per configuration.",
  cmpRows: "Comparing: one row per configuration; the last one shows the difference from the base ({x}) to {y}.",
  cmpCols: "Comparing: one column per configuration; the last one shows the difference from the base ({x}) to {y}.",
  dAtt: "attacks at lv",
  dTgt: "defends at lv",
  dSkill: "abilities lv",
  dHp: "target's shield",
  dAhp: "attacker's shield",
  dAc: "attacker's cards",
  dTc: "target's cards",
  dAAct: "attacker's actives",
  dTAct: "target's actives",
  dTower: "allied tower",
  dMast: "masteries",
  dEdits: "base values",
  dAbil: "abilities of the primary",
  on: "on",
  off: "off",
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
  abil: false,
  slots: [true, true, true, true],
  hideRows: [], // heroes left out of the rows (attackers)
  hideCols: [], // heroes left out of the columns (targets)
  mast: {}, // chosen masteries: { heroKey: [option of the level-5 pair, level 10, level 15] } (null = none)
  abilOff: {}, // damage abilities the primary row leaves out in Time: { heroKey: [value index] }
  cmp: null, // comparison: { list: [kept settings A, B, …], ref: which one is the base }
  ac: [], // attacker cards: [key, copies]
  tc: [],
  aAct: false,
  tAct: false,
  tower: false,
  setOpen: null, // settings panel open (null = open on wide screens, closed on phones)
  colors: null, // [strong, middle, weak] as #rrggbb; null = the first preset
  edits: {}, // changed base values: { rules: {key: v}, heroes: {heroKey: {path: array or number}} }
  v: 3, // version of the saved settings
};
let saved = {};
try {
  saved = JSON.parse(localStorage.getItem("sv_matrix") || "{}");
} catch (e) {}
// v2: the primary row no longer uses the abilities unless asked
if ((saved.v || 1) < 2) delete saved.abil;
// v3: rows and columns are picked apart
if (Array.isArray(saved.hidden)) {
  saved.hideRows = saved.hideRows || saved.hidden.slice();
  saved.hideCols = saved.hideCols || saved.hidden.slice();
  delete saved.hidden;
}
saved.v = DEFAULTS.v;
const S = Object.assign({}, DEFAULTS, saved);
const save = () => localStorage.setItem("sv_matrix", JSON.stringify(S));
const T = () => TEXT[S.lang];
const nm = (o) => (o ? o[S.lang] || o.en || o.pt : "");
const CARD = Object.fromEntries(D.cards.map((c) => [c.key, c]));
if (!S.edits || typeof S.edits !== "object") S.edits = {};
if (!S.mast || typeof S.mast !== "object") S.mast = {};
if (!S.abilOff || typeof S.abilOff !== "object") S.abilOff = {};
for (const k of ["hideRows", "hideCols"]) if (!Array.isArray(S[k])) S[k] = [];
S.ac = S.ac.filter(([k]) => CARD[k]);
S.tc = S.tc.filter(([k]) => CARD[k]);

// ------------------------------------------------------------------ the numbers

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// The game's values as exported; the page's numbers are these plus the user's edits (S.edits).
const ORIG = JSON.parse(JSON.stringify({ heroes: D.heroes, rules: D.rules, maxTime: D.maxTime }));
const BOW_MAX = 1.5;
const sameArr = (a, b) => (a == null || b == null ? a === b : a.length === b.length && a.every((x, i) => (x == null || b[i] == null ? x === b[i] : Math.abs(x - b[i]) < 1e-9)));
/** An ability row whose rhythm is its ability's cooldown: changing the cooldown moves both. */
const linked = (o, j) => o.rows[j].slot > 0 && o.values[o.rows[j].value].cooldown != null && sameArr(o.rows[j].every, o.values[o.rows[j].value].cooldown);

/** A number, or one per ability level. */
const lv = (x, sl) => (Array.isArray(x) ? x[sl - 1] : x);
const mapv = (x, f) => (Array.isArray(x) ? x.map((y) => (y == null ? y : f(y))) : x == null ? x : f(x));
/** A mastery pair opens at hero level 5, 10 and 15. */
const tierOpen = (tier, level) => level >= 5 * (tier + 1);
/** The masteries a hero has picked: [mastery, pair]. */
function chosen(h) {
  const pick = S.mast[h.key] || [];
  return (h.masteries || []).map((pair, t) => (pick[t] == null || !pair[pick[t]] ? null : [pair[pick[t]], t])).filter(Boolean);
}
/** One change a mastery makes to a value or a row. */
function applyFx(h, f) {
  const [kind, idx, field] = f.path.split(".");
  const obj = h[kind][+idx];
  if (!obj) return;
  if (f.k === "follow") obj.follow = { base: f.dps, duration: f.duration, type: f.type, skill: true };
  else if (f.k === "set") obj[field] = f.v;
  else if (f.k === "mul") obj[field] = mapv(obj[field], (y) => y * f.v);
  else if (f.k === "add") obj[field] = field === "hits" ? mapv(obj[field] ?? 1, (y) => y + f.v) : mapv(obj[field], (y) => Math.max(y + f.v, 0));
}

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
      for (const f of ["hits", "hitEvery", "during"]) v[f] = eh[`values.${i}.${f}`] ?? o.values[i][f];
      v.follow = null;
      v.off = (S.abilOff[h.key] || []).includes(i);
    });
    // masteries: what they do to the hero's own numbers (mmods) and to whoever it hits (fmods) is read with the
    // level of each side; what they do to the attacks needs the attackers' level
    h.mmods = [];
    h.fmods = [];
    const fx = [];
    for (const [m, tier] of chosen(h))
      for (const f of m.fx) {
        if (f.k === "mods" || f.k === "foe") (f.k === "mods" ? h.mmods : h.fmods).push(...f.mods.map((x) => Object.assign({ tier }, x)));
        else if (tierOpen(tier, S.la)) fx.push(f);
      }
    fx.filter((f) => f.path.startsWith("values.")).forEach((f) => applyFx(h, f));
    // a weapon mode fires the primary attack's own damage (whatever was edited or picked for it)
    h.values.forEach((v) => {
      if (v.like != null) v.base = h.values[v.like].base.map((x) => x * (v.mult ?? 1));
    });
    h.rows.forEach((row, j) => {
      const tied = row.slot > 0 && linked(o, j);
      row.every = eh[`rows.${j}.every`] || (tied ? h.values[row.value].cooldown : o.rows[j].every);
      for (const f of ["stock", "stockEvery"]) row[f] = eh[`rows.${j}.${f}`] ?? o.rows[j][f];
      if (!tied) fx.filter((f) => f.path === `rows.${j}.every`).forEach((f) => applyFx(h, f));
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
  // masteries: the hero's own, and what the other side's masteries do to it
  const mastery = (list, lvl) => {
    for (const m of list || []) if (tierOpen(m.tier, lvl)) mods.push({ a: m.a, op: m.op, v: Array.isArray(m.v) ? m.v[(m.by === "skill" ? ctx.sl || 1 : lvl) - 1] : m.v });
  };
  mastery(hero.mmods, level);
  mastery(ctx.foe, ctx.oppLevel);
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

/** The seconds at which the primary attack hits in its first `during` seconds (a stock of shots refills meanwhile). */
function primaryTimes(row, sl, during) {
  const every = Math.max(row.every[sl - 1] || 1, 0.02);
  const out = [];
  if (!(row.stock > 1)) {
    for (let t = 0; t <= during + 1e-9 && out.length < 1000; t += every) out.push(t);
    return out;
  }
  const gap = Math.max(row.stockEvery || 0, 0.01);
  let ready = row.stock;
  for (let t = 0, last = 0; t <= during + 1e-9 && out.length < 1000; ) {
    ready = Math.min(row.stock, ready + (t - last) / every);
    last = t;
    if (ready + 1e-9 >= 1) {
      ready -= 1;
      out.push(t);
      t += gap;
    } else t += (1 - ready) * every;
  }
  return out;
}

/** One use of an ability: [hits (or seconds of damage), seconds between them, seconds of a follow-up damage];
 *  null = a mode that keeps hitting for as long as it is on. */
function useOf(v, sl, hero) {
  if (v.sustained) return null;
  if (v.during > 0) {
    // the target is held for some seconds and the primary attack goes on: the hits that fit, at their own times
    const row = hero && hero.rows.find((r) => r.slot === 0 && r.value === v.like);
    const times = row ? primaryTimes(row, sl, v.during) : [0];
    return [times.length, 0, 0, times];
  }
  let n = 1,
    dt = 0;
  const hits = lv(v.hits, sl);
  if (hits != null) {
    n = Math.max(1, Math.round(hits));
    dt = Math.max(lv(v.hitEvery, sl) || 0, 0);
  } else if (v.perSecond && v.duration && v.duration[sl - 1] != null) {
    n = Math.max(Math.ceil(v.duration[sl - 1]), 1);
    dt = 1;
  }
  return [n, dt, v.follow ? Math.max(Math.ceil(lv(v.follow.duration, sl)), 1) : 0];
}
/** How many hits (or seconds of damage) one use lands. */
function perUse(value, sl, hero) {
  const u = useOf(value, sl, hero);
  return u ? u[0] + u[2] : Infinity;
}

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

const attStats = (att, P, t) => stats(att, P.la, P.ac, P.ahp, { oppLevel: P.lt, t, actives: P.aAct, tower: false, sl: P.sl });
const tgtStats = (tgt, P, share, t, att) => stats(tgt, P.lt, P.tc, share, { oppLevel: P.la, t, actives: P.tAct, tower: P.tower, sl: P.sl, foe: att && att.fmods });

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
  const tst = tgtStats(tgt, P, P.hp, null, att);
  const v = hitDamage(value, P, ast, tst);
  let [h, s] = pools(tst, P.hp);
  const use = row.slot > 0 ? useOf(value, P.sl, att) : [1, 0, 0];
  const cap = use ? use[0] + use[2] : Infinity;
  const pool = h + s;
  const bonus = value.bow ? tension(Infinity) : 1;
  const out = { hits: null, first: v * bonus, pool, phases: [], cap, counted: row.slot > 0 && isFinite(cap) && (cap > 1 || !!value.perSecond) };
  if (v <= 0) return out;
  const maxpool = Math.max(tst.maxh + tst.maxs, 1);
  const cache = new Map();
  let n = 0,
    last = null;
  while (alive(tst.shieldFirst, h, s) && n < 100000) {
    const share = (h + s) / maxpool;
    // a follow-up damage (a zone left behind) comes after the use's own hits
    const after = use && use[2] > 0 && n % cap >= use[0];
    const key = (share < R.lowHp ? 1 : 0) + (share < 0.2 ? 2 : 0) + (after ? 4 : 0);
    let pv = cache.get(key);
    if (pv === undefined) {
      pv = hitDamage(after ? value.follow : value, P, ast, tgtStats(tgt, P, share, null, att));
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

/** Can the primary row use this damage value between its own hits? (a weapon mode takes the primary's place) */
const withPrimary = (v) => !v.sustained && !v.during && !!v.cooldown && (!v.perSecond || !!v.duration);

/** What a row uses in the time-to-kill view. An ability row is one use of that ability, whatever its cooldown
 *  (a mode that keeps firing goes on); the primary row is that attack on its clock, plus (when asked) the
 *  damage abilities, each used again when its cooldown ends. */
function sources(att, row, P) {
  const ability = (i, every) => {
    const v = att.values[i];
    const use = useOf(v, P.sl, att);
    return use ? { value: i, every, use, primary: false, mode: !!v.mode } : { value: i, every: Math.max(lv(v.hitEvery, P.sl) || 0, 0.05), primary: false, keeps: true };
  };
  if (row.slot > 0) return [ability(row.value, Infinity)];
  const every = row.every[P.sl - 1];
  if (every == null) return [];
  const first = { value: row.value, every, energy: row.energy, primary: true };
  if (row.stock > 1) {
    // a stock of shots thrown one after the other; each one then takes `every` to come back
    const gap = Math.max(row.stockEvery || 0, 0.01);
    first.every = gap;
    first.energy = [1 / (row.stock * gap), 1 / (row.stock * Math.max(every, 0.01))];
  }
  const out = [first];
  if (P.abil) {
    att.values.forEach((v, i) => {
      if (v.off || !withPrimary(v) || v.cooldown[P.sl - 1] == null) return;
      if (v.perSecond && v.duration[P.sl - 1] == null) return;
      out.push(ability(i, v.cooldown[P.sl - 1]));
    });
  }
  return out;
}

/** Which timed active cards are on at second t (bit per card). */
const windows = (t) => R.timed.reduce((acc, w, k) => (mod(t, w.every) < w.on ? acc | (1 << k) : acc), 0);

/** Seconds to kill: every source fires at 0 s and then on its clock; a use of an ability lands its hits one
 *  after the other (damage per second: once a second), then its follow-up damage. */
function timeCell(att, row, tgt, P) {
  const src = sources(att, row, P);
  const rep = { time: null, uses: src.map(() => 0), damage: src.map(() => 0), sources: src };
  if (!src.length) return Object.assign(rep, { none: true });
  const st0 = tgtStats(tgt, P, P.hp, null, att);
  const maxpool = Math.max(st0.maxh + st0.maxs, 1);
  let [h, s] = pools(st0, P.hp);
  const next = src.map(() => 0);
  const energy = src.map(() => 1);
  const lastT = src.map(() => 0);
  const bowLast = src.map(() => -1);
  const fired = src.map(() => -1);
  const cache = new Map();
  const ticks = [];
  for (let guard = 0; guard < 200000; guard++) {
    let tk = -1;
    for (let k = 0; k < ticks.length; k++) if (tk < 0 || ticks[k][0] < ticks[tk][0]) tk = k;
    let si = 0;
    for (let k = 1; k < next.length; k++) if (next[k] < next[si]) si = k;
    let t, i, isTick;
    let after = 0;
    if (tk >= 0 && ticks[tk][0] <= next[si]) {
      [t, i, after] = ticks[tk];
      ticks[tk] = ticks[ticks.length - 1];
      ticks.pop();
      isTick = true;
    } else {
      t = next[si];
      i = si;
      isTick = false;
    }
    if (!(t <= D.maxTime)) break;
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
      if (so.use) {
        const [n, dt, f, times] = so.use;
        let at = t;
        if (so.mode) {
          // a weapon mode: its shots take the place of the primary attack's while it lasts
          const p = src.findIndex((x) => x.primary);
          if (p >= 0) {
            if (fired[p] === t) at = t + dt;
            next[p] = Math.max(next[p], at + n * dt);
          }
        }
        for (let k = 0; k < n; k++) ticks.push([at + (times ? times[k] : k * dt), i, 0]);
        for (let k = 1; k <= f; k++) ticks.push([at + (n - 1) * dt + k, i, 1]);
        rep.uses[i]++;
        continue;
      }
    }
    const share = (h + s) / maxpool;
    const key = `${i}|${after}|${share < R.lowHp ? 1 : 0}|${share < 0.2 ? 1 : 0}|${windows(t)}`;
    let v = cache.get(key);
    if (v === undefined) {
      v = hitDamage(after ? att.values[so.value].follow : att.values[so.value], P, attStats(att, P, t), tgtStats(tgt, P, share, t, att));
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
    if (!isTick) {
      rep.uses[i]++;
      fired[i] = t;
    }
    rep.damage[i] += sl + hl;
    if (!alive(st0.shieldFirst, h, s)) {
      rep.time = t;
      return rep;
    }
  }
  return rep;
}

// ------------------------------------------------------------------ comparison

/** What makes a configuration: every setting that changes the numbers (not what is shown). */
const CFG_KEYS = ["la", "lt", "sl", "hp", "ahp", "dist", "ac", "tc", "aAct", "tAct", "tower", "abil", "mast", "abilOff", "edits"];
const snapshot = () => JSON.parse(JSON.stringify(Object.fromEntries(CFG_KEYS.map((k) => [k, S[k]]))));
const MAX_CFG = 5;
const letter = (k) => String.fromCharCode(65 + k);

/** Runs `fn` with kept settings in place of the current ones, then puts the current ones back. */
function withConfig(snap, fn) {
  if (!snap) return fn();
  const keep = {};
  for (const k of CFG_KEYS) keep[k] = S[k];
  Object.assign(S, snap);
  applyEdits();
  try {
    return fn();
  } finally {
    Object.assign(S, keep);
    applyEdits();
  }
}

/** The comparison under way: the kept settings, which one is the base, and which one (if any) equals now. */
function cmpInfo() {
  const list = S.cmp && Array.isArray(S.cmp.list) ? S.cmp.list : [];
  if (!list.length) return null;
  const now = JSON.stringify(snapshot());
  const same = list.findIndex((x) => JSON.stringify(x) === now);
  const n = list.length;
  return { list, n, ref: Math.min(Math.max(S.cmp.ref || 0, 0), n - 1), same, liveK: same >= 0 ? same : n };
}

// ------------------------------------------------------------------ page

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
// color scale: [strong attack (kills fast), middle, weak attack (kills slowly)]
const PRESETS = [
  { pt: "Verde → vermelho", en: "Green → red", c: ["#17805a", "#566080", "#cc3350"] },
  { pt: "Vermelho → verde", en: "Red → green", c: ["#cc3350", "#566080", "#17805a"] },
  { pt: "Azul → laranja (daltonismo)", en: "Blue → orange (color-blind)", c: ["#2a72c8", "#5e6078", "#b3590e"] },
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
/** Text color of a cell: white while it keeps a 4.5:1 contrast with the cell's color, dark otherwise. */
const ink = (bg) => {
  const m = /rgb\((\d+),(\d+),(\d+)\)/.exec(bg);
  if (!m) return "var(--text)";
  const [r, g, b] = m.slice(1).map((x) => (x / 255 <= 0.03928 ? x / 255 / 12.92 : ((x / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.183 ? "#0a0c13" : "#fff";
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
function tile(hero, mark) {
  const n = esc(nm(hero.name));
  return `<span class="tile${mark && touched(hero.key) ? " ed" : ""}" style="background:${heroColor(hero.key)}" ><img src="${hero.portrait}" alt="${n}" loading="lazy" onerror="this.remove()"><b>${initials(nm(hero.name))}</b></span>`;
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
    let html = `<div class="phead"><input id="pq" placeholder="${t.search}" value="${esc(q)}"><button class="small xbtn" id="pclose" aria-label="${t.close}">✕</button></div><div class="plist">`;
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
    const bar = () => el.style.setProperty("--p", ((el.value - el.min) / (el.max - el.min)) * 100 + "%");
    bar();
    $(k + "_v").textContent = fmt[k] ? fmt[k](S[k]) : S[k];
    el.oninput = () => {
      S[k] = +el.value;
      bar();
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
    if (k === "delta" && S.cmp) continue; // the comparison takes the place of the card difference
    b.className = curView() === k ? "on" : "";
    b.onclick = () => {
      S.view = k;
      rerender();
    };
    view.appendChild(b);
  }
  $("abil_wrap").hidden = curView() !== "time";
  // which heroes are rows (attackers) and which are columns (targets)
  for (const [id, key] of [
    ["rosterRows", "hideRows"],
    ["rosterCols", "hideCols"],
  ]) {
    const roster = $(id);
    roster.innerHTML = "";
    for (const h of D.heroes) {
      const b = document.createElement("button");
      const on = !S[key].includes(h.key);
      b.innerHTML = tile(h);
      b.className = on ? "" : "off";
      b.dataset.tip = "name";
      b.dataset.key = h.key;
      b.setAttribute("aria-pressed", on);
      b.setAttribute("aria-label", nm(h.name));
      b.onclick = () => {
        S[key] = S[key].includes(h.key) ? S[key].filter((x) => x !== h.key) : S[key].concat(h.key);
        rerender();
      };
      b.ondblclick = () => {
        S[key] = D.heroes.map((x) => x.key).filter((x) => x !== h.key);
        rerender();
      };
      roster.appendChild(b);
    }
    for (const [label, fn] of [
      [t.all, () => (S[key] = [])],
      [t.none, () => (S[key] = D.heroes.map((h) => h.key))],
    ]) {
      const b = document.createElement("button");
      b.textContent = label;
      b.className = "plain";
      b.onclick = () => {
        fn();
        rerender();
      };
      roster.appendChild(b);
    }
  }
  // row kinds
  const slots = $("slots");
  slots.innerHTML = "";
  t.slots.forEach((label, k) => {
    const l = document.createElement("label");
    l.className = "pill" + (S.slots[k] ? " on" : "");
    l.style.setProperty("--c", SLOT_HEX[k]);
    l.innerHTML = `<input type="checkbox" ${S.slots[k] ? "checked" : ""}><span>${label}</span>`;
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
let cmeta = []; // [row][col] which configuration the cell is of, and what it is compared with
let shown = { rows: [], cols: [], cmp: null };
/** The view in use: while comparing, the card difference gives way to the hits. */
const curView = () => (S.cmp && S.view === "delta" ? "hits" : S.view);

/** A short text of kept settings: all the main ones, or (with `ref`) only what differs from those. */
function describe(x, ref) {
  const t = T();
  const out = [];
  const diff = (k) => JSON.stringify(x[k]) !== JSON.stringify(ref[k]);
  const flag = (k, label) => {
    if (ref ? diff(k) : x[k]) out.push(`${label}: ${x[k] ? t.on : t.off}`);
  };
  if (!ref || diff("la")) out.push(`${t.dAtt} ${x.la}`);
  if (!ref || diff("lt")) out.push(`${t.dTgt} ${x.lt}`);
  if (!ref || diff("sl")) out.push(`${t.dSkill} ${x.sl}`);
  if (ref ? diff("hp") : x.hp !== 100) out.push(`${t.dHp} ${x.hp}%`);
  if (ref ? diff("ahp") : x.ahp !== 100) out.push(`${t.dAhp} ${x.ahp}%`);
  if (ref && diff("dist")) out.push(`${x.dist} m`);
  const cards = (list) => list.map(([k, q]) => nm(CARD[k].name) + (q > 1 ? ` ×${q}` : "")).join(", ") || T().none;
  if (ref ? diff("ac") : x.ac.length) out.push(`${t.dAc}: ${cards(x.ac)}`);
  if (ref ? diff("tc") : x.tc.length) out.push(`${t.dTc}: ${cards(x.tc)}`);
  flag("aAct", t.dAAct);
  flag("tAct", t.dTAct);
  flag("tower", t.dTower);
  if (ref ? diff("mast") : Object.keys(x.mast).length) out.push(t.dMast);
  if (ref ? diff("edits") : Object.keys(x.edits).length) out.push(t.dEdits);
  if (ref && (diff("abil") || diff("abilOff"))) out.push(t.dAbil);
  return out.join(" · ") || t.cmpEqual;
}

/** The bar of the comparison: the kept settings (one is the base), the current ones, and what to do with them. */
function cmpBar() {
  const t = T();
  const box = $("cmpbar");
  const info = cmpInfo();
  const load = (x) => {
    Object.assign(S, JSON.parse(JSON.stringify(x)));
    applyEdits();
    badge();
  };
  if (!info) {
    box.innerHTML = `<button class="small" id="cmpStart">⇄ ${t.cmpStart}</button><span class="hint">${t.cmpWhat}</span>`;
    $("cmpStart").onclick = () => {
      S.cmp = { list: [snapshot()], ref: 0 };
      rerender();
    };
    return;
  }
  const { list, n, ref, same } = info;
  let html = "";
  list.forEach((x, k) => {
    const isRef = k === ref;
    html += `<span class="cchip${isRef ? " ref" : ""}" data-k="${k}"${isRef ? "" : ` title="${t.cmpUse}"`}><b>${letter(k)}</b>${isRef ? `<i>${t.base}</i>` : ""}<span>${esc(describe(x, isRef ? null : list[ref]))}</span>`;
    html += `<button data-load="${k}" title="${t.cmpLoad}" aria-label="${t.cmpLoad}">↺</button><button data-drop="${k}" title="${t.cmpDrop}" aria-label="${t.cmpDrop}">×</button></span>`;
  });
  html += `<span class="cchip live"><b>${t.now}</b><span>${same >= 0 ? t.cmpSameAs.replace("{x}", letter(same)) : esc(describe(snapshot(), list[ref]))}</span></span>`;
  if (same < 0 && n < MAX_CFG) html += `<button class="small" id="cmpKeep">${t.cmpKeep}</button>`;
  if (same !== ref) html += `<button class="small" id="cmpSwap">⇄ ${t.cmpSwap}</button>`;
  html += `<button class="small" id="cmpExit">${t.cmpExit}</button>`;
  box.innerHTML = html;
  box.querySelectorAll(".cchip[data-k]").forEach((chip) => {
    const k = +chip.dataset.k;
    chip.onclick = (e) => {
      if (e.target.closest("button")) return;
      S.cmp.ref = k;
      rerender();
    };
    chip.querySelector("[data-load]").onclick = () => {
      load(list[k]);
      rerender();
    };
    chip.querySelector("[data-drop]").onclick = () => {
      list.splice(k, 1);
      if (!list.length) S.cmp = null;
      else S.cmp.ref = ref > k ? ref - 1 : Math.min(ref, list.length - 1);
      rerender();
    };
  });
  if ($("cmpKeep"))
    $("cmpKeep").onclick = () => {
      list.push(snapshot());
      rerender();
    };
  if ($("cmpSwap"))
    $("cmpSwap").onclick = () => {
      // the current settings become the base, and the base's become the current ones
      const base = list[ref];
      if (same >= 0) S.cmp.ref = same;
      else list[ref] = snapshot();
      load(base);
      rerender();
    };
  $("cmpExit").onclick = () => {
    S.cmp = null;
    rerender();
  };
}

/** The number a view compares: [value, kind] — hits, seconds, uses of an ability, damage, share. */
function metric(c, row) {
  switch (curView()) {
    case "time":
      if (c.time && c.time.time != null) return [c.time.time, "s"];
      return row.slot > 0 && c.hits != null && isFinite(c.cap) ? [Math.ceil(c.hits / c.cap), "x"] : [null, ""];
    case "damage":
      return [c.first, "d"];
    case "share":
      return [c.pool > 0 ? (c.first / c.pool) * 100 : 0, "p"];
    default:
      return [c.hits, "h"];
  }
}

/** A cell against the base's: the text of the difference, whether the attack got stronger, and the number. */
function deltaOf(c, base, row) {
  const [a, ka] = metric(base, row);
  const [b, kb] = metric(c, row);
  const sign = (x, d = 0) => (x > 0 ? "+" : "−") + fmtNum(Math.abs(x), d);
  if (a != null && b != null && ka === kb) {
    const d = b - a;
    const fine = ka === "s" || ka === "p";
    if (Math.abs(d) < (fine ? 0.05 : 1e-9)) return { txt: "", good: null, v: 0 };
    if (ka === "d") return { txt: a > 0 ? sign(Math.round((d / a) * 100)) + "%" : "", good: d > 0, v: d };
    if (ka === "p") return { txt: sign(d, 1), good: d > 0, v: d };
    if (ka === "s") return { txt: sign(d, 1), good: d < 0, v: d };
    return { txt: sign(d) + (ka === "x" ? "×" : ""), good: d < 0, v: ka === "x" ? null : d };
  }
  // one of them kills (or kills within one use) and the other doesn't
  const ta = cellView(base, row)[0];
  if (ta === cellView(c, row)[0]) return { txt: "", good: null, v: null };
  const rank = (v, k) => (v == null ? 2 : k === "x" ? 1 : 0);
  return { txt: `(${ta})`, good: rank(b, kb) < rank(a, ka), v: null };
}

/** A cell's value with its unit, for the tooltip. */
function valTxt(c, row) {
  const t = T();
  const [txt] = cellView(c, row);
  if (curView() === "hits") return c.hits == null ? t.noKill : `${txt} ${t.hits}`;
  if (curView() === "time") return c.time && c.time.time != null ? `${txt} s` : txt;
  return txt;
}

function cellView(c, row) {
  switch (curView()) {
    case "hits":
      return c.hits == null ? ["—", "var(--panel2)"] : [String(c.hits), heat((c.hits - 3) / 30), c.counted && c.hits > c.cap ? `<i class="ux">×${Math.ceil(c.hits / c.cap)}</i>` : ""];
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
      // an ability whose one use doesn't kill: how many uses it takes
      if (r.time == null && row.slot > 0) return [c.hits == null || !isFinite(c.cap) ? "—" : "×" + Math.ceil(c.hits / c.cap), "var(--panel2)"];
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
  const view = curView();
  const cols = D.heroes.filter((h) => !S.hideCols.includes(h.key));
  const rows = [];
  for (const h of D.heroes) {
    if (S.hideRows.includes(h.key)) continue;
    for (const r of h.rows) if (S.slots[Math.min(r.slot, 3)]) rows.push({ hero: h, row: r });
  }
  // comparing: the whole matrix shows the difference from the base in each cell; with a single hero in the rows
  // (or in the columns) every configuration gets a row (a column) of its own
  const info = cmpInfo();
  const n = info ? info.n : 0;
  const liveK = info ? info.liveK : 0;
  const mode = !info ? "plain" : new Set(rows.map((r) => r.hero)).size === 1 ? "rows" : cols.length === 1 ? "cols" : "matrix";
  const ks = !info ? [0] : [...info.list.keys(), ...(info.same >= 0 ? [] : [n])];
  const need = mode === "plain" ? [0] : mode === "matrix" ? [...new Set([info.ref, liveK])] : ks;
  const compute = () => {
    const P = setup(true);
    const P0 = view === "delta" ? setup(false) : null;
    return rows.map(({ hero, row }) =>
      cols.map((tgt) => {
        const c = hitsCell(hero, row, tgt, P);
        if (view === "time") c.time = timeCell(hero, row, tgt, P);
        if (view === "delta") c.base = hitsCell(hero, row, tgt, P0);
        return c;
      })
    );
  };
  const data = {};
  for (const k of need) data[k] = info && k < n && k !== info.same ? withConfig(info.list[k], compute) : compute();
  const maxd = Math.max(1, ...Object.values(data).flat(2).map((c) => c.first));
  Object.values(data).flat(2).forEach((c) => (c.maxd = maxd));
  const name = (k) => (k < n ? letter(k) : t.now);
  const tagOf = (k, kind) =>
    kind === "delta" ? `<span class="cfg d">${name(info.ref)} → ${name(liveK)}</span>` : `<span class="cfg${k === info.ref ? " ref" : ""}">${name(k)}</span>`;
  const delta = info && liveK !== info.ref;
  // what each line and each column of the table is
  const lines = [];
  rows.forEach(({ hero, row }, ri) => {
    if (mode !== "rows") return void lines.push({ hero, row, ri, k: mode === "matrix" ? liveK : null, kind: mode === "matrix" ? "both" : "value" });
    ks.forEach((k, x) => lines.push({ hero, row, ri, k, kind: "value", sub: x > 0 }));
    if (delta) lines.push({ hero, row, ri, k: liveK, kind: "delta", sub: true });
  });
  const colsX = [];
  cols.forEach((tgt, ci) => {
    if (mode !== "cols") return void colsX.push({ tgt, ci, k: null, kind: null });
    ks.forEach((k) => colsX.push({ tgt, ci, k, kind: "value" }));
    if (delta) colsX.push({ tgt, ci, k: liveK, kind: "delta" });
  });
  const cellOf = (line, col) => {
    const kind = col.kind === "delta" ? "delta" : col.kind || line.kind;
    const k = (col.kind ? col.k : line.k) ?? 0;
    const per = need.map((q) => [q, data[q][line.ri][col.ci]]);
    return { k, kind, c: data[k][line.ri][col.ci], base: kind === "value" ? null : data[info.ref][line.ri][col.ci], per };
  };
  cmeta = lines.map((line) => colsX.map((col) => cellOf(line, col)));
  cells = cmeta.map((r) => r.map((m) => m.c));
  shown = { rows: lines, cols: colsX.map((c) => c.tgt), cmp: info };

  let hint = { hits: fill(t.hitsHint), time: t.timeHint, damage: t.damageHint, share: t.shareHint, delta: t.deltaHint }[view];
  if (info) hint = { matrix: t.cmpMatrix, rows: t.cmpRows, cols: t.cmpCols }[mode].replace("{x}", name(info.ref)).replace("{y}", name(liveK)) + " · " + hint;
  $("viewHint").textContent = hint;
  $("avgHint").textContent = t.avgHits;
  cmpBar(); // it names what differs from the base, so it follows every change
  const nc = S.ac.length + S.tc.length;
  $("setsum").textContent = `${t.sumLevel} ${S.la} » ${S.lt} · ${t.sumSkill} ${S.sl} · ${nc} ${t.sumCards}`;

  // the number of a cell, for the averages
  const num = (m, row) => {
    if (m.kind === "delta") return deltaOf(m.c, m.base, row).v;
    const c = m.c;
    if (view === "time") return c.time && c.time.time != null ? c.time.time : null;
    if (view === "delta") return c.hits != null && c.base.hits != null ? c.hits - c.base.hits : null;
    return c.hits;
  };
  const avg = (list) => {
    const v = list.filter((x) => x != null);
    return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
  };
  const signed = (a, on) => (on && a > 0 ? "+" : "") + fmtNum(a, 1);
  const unit = view === "time" ? " s" : "";
  const paint = (m, row) => {
    if (m.kind === "value") {
      const [txt, bg, mark] = cellView(m.c, row);
      return [txt + (mark || ""), bg, txt.length > 4 ? " small" : ""];
    }
    const d = deltaOf(m.c, m.base, row);
    const bg = d.good == null ? "var(--panel2)" : heat(d.good ? 0.1 : 0.85);
    if (m.kind === "delta") return [d.txt || "=", bg, d.txt.length > 4 ? " small" : ""];
    const [txt] = cellView(m.c, row);
    return [d.txt ? `${txt}<small>${d.txt}</small>` : txt, bg, (d.txt ? " cmp" : "") + (txt.length > 4 ? " small" : "")];
  };

  let html = `<thead><tr><th class="rowhead corner">${t.attacks}</th>`;
  colsX.forEach((c, j) => (html += `<th class="col${c.kind ? " cfgcol" : ""}" data-c="${j}">${c.kind === "delta" ? `<span class="cfg d" title="${t.cmpDiff}: ${name(info.ref)} → ${name(liveK)}">Δ</span>` : tile(c.tgt, true) + (c.kind ? tagOf(c.k, c.kind) : "")}</th>`));
  html += `<th class="col avgh">${mode === "cols" ? "" : t.avg}</th></tr></thead><tbody>`;
  lines.forEach((line, i) => {
    const { hero, row } = line;
    const firstOfHero = i === 0 || lines[i - 1].hero !== hero;
    const col = SLOT_HEX[row.slot];
    html += `<tr class="${firstOfHero ? "first-of-hero" : ""}${mode === "rows" && !line.sub ? " first-of-attack" : ""}${line.kind === "delta" ? " dline" : ""}"><th class="rowhead" data-r="${i}"><div class="rh" style="border-color:${col}">`;
    html += firstOfHero ? tile(hero, true) : `<span class="ghost"></span>`;
    if (line.sub) {
      const what = line.kind === "delta" ? t.cmpDiff : line.k < n ? describe(info.list[line.k], line.k === info.ref ? null : info.list[info.ref]) : describe(snapshot(), info.list[info.ref]);
      html += `<span class="badge none"></span><span class="rname sub" title="${esc(what)}">${esc(what)}</span>`;
    } else html += `<span class="badge" style="border-color:${col};color:${col};background:${col}22">${SLOT_TAG[row.slot]}</span><span class="rname" style="color:${col}">${esc(nm(row.name))}</span>`;
    if (mode === "rows") html += tagOf(line.k, line.kind);
    html += `</div></th>`;
    cmeta[i].forEach((m, j) => {
      const [txt, bg, cls] = paint(m, row);
      html += `<td class="c${cls}" style="background:${bg};color:${ink(bg)}" data-r="${i}" data-c="${j}">${txt}</td>`;
    });
    const a = mode === "cols" ? null : avg(cmeta[i].map((m) => num(m, row)));
    html += `<td class="avg">${mode === "cols" ? "" : a == null ? "—" : signed(a, line.kind === "delta") + unit}</td></tr>`;
  });
  html += `</tbody><tfoot><tr><th class="rowhead">${mode === "rows" ? "" : t.avg}</th>`;
  colsX.forEach((c, j) => {
    const a = mode === "rows" ? null : avg(cmeta.map((r, i) => num(r[j], lines[i].row)));
    html += `<td class="avg">${mode === "rows" ? "" : a == null ? "—" : signed(a, c.kind === "delta")}</td>`;
  });
  html += `<td></td></tr></tfoot>`;
  $("mx").innerHTML = html;
}

function cellTip(i, j) {
  const t = T();
  const { hero, row } = shown.rows[i];
  const tgt = shown.cols[j];
  const m = cmeta[i][j];
  const info = shown.cmp;
  if (!info) return tipBody(hero, row, tgt, m.c);
  const name = (k) => (k < info.n ? letter(k) : t.now);
  // the detail is of the cell's own configuration; then every configuration side by side
  const body = () => tipBody(hero, row, tgt, m.c);
  let html = m.k < info.n && m.k !== info.same ? withConfig(info.list[m.k], body) : body();
  for (const [k, c] of m.per) {
    const d = k === info.ref ? null : deltaOf(c, m.per.find((x) => x[0] === info.ref)[1], row);
    html += `<br><span class="${k === m.k ? "k" : "m"}">${name(k)}${k === info.ref ? ` (${t.base})` : ""}: ${valTxt(c, row)}${d && d.txt ? ` · ${d.txt}` : ""}</span>`;
  }
  return html;
}

function tipBody(hero, row, tgt, c) {
  const t = T();
  const value = hero.values[row.value];
  const typeName = nm(D.types[value.type].name);
  let html = `<b>${esc(nm(hero.name))} » ${esc(nm(tgt.name))}</b><br><span style="color:${SLOT_HEX[row.slot]}">${t.slots[row.slot]} · ${esc(nm(row.name))}</span> <span class="m">(${typeName})</span><br>`;
  if (curView() === "time") {
    const r = c.time;
    if (r.none) html += `<span class="m">${t.unknownCd}</span><br>`;
    else {
      const every = row.every[S.sl - 1];
      const what = value.perSecond ? t.secs : t.hits;
      if (row.slot > 0) {
        const so = r.sources[0];
        const uses = c.hits == null || !isFinite(c.cap) ? null : Math.ceil(c.hits / c.cap);
        html += r.time != null ? `<span class="g">${fmtNum(r.time, 1)} ${t.sToKill}</span><br>` : `<span class="g">${uses == null ? t.noKill : t.needUses.replace("{n}", uses)}</span><br>`;
        if (so.keeps) html += `<span class="m">${t.keepsOn.replace("{s}", fmtNum(so.every, 2))}</span><br>`;
        else {
          const [n, dt, f] = so.use;
          if (value.during) html += `<span class="m">${t.heldHits.replace("{n}", n).replace("{s}", fmtNum(value.during, 1))}</span><br>`;
          html += `<span class="m">${t.oneUse}`;
          if (n + f > 1) html += ` · ${t.upTo.replace("{cap}", n + f).replace("{what}", what)}${!value.perSecond && dt > 0 ? ` (${t.oneEvery.replace("{s}", fmtNum(dt, 2))})` : ""}`;
          html += `</span><br>`;
        }
      } else {
        html += r.time != null ? `<span class="g">${fmtNum(r.time, 1)} ${t.sToKill}</span><br>` : `<span class="m">${t.noKillIn} ${D.maxTime} s</span><br>`;
        html +=
          row.stock > 1
            ? `<span class="m">${t.burst.replace("{n}", row.stock).replace("{g}", fmtNum(row.stockEvery || 0, 2)).replace("{e}", fmtNum(every, 2))}</span><br>`
            : `<span class="m">${t.primaryEvery} ${fmtNum(every, 2)} s — ${esc(nm(row.everySource))}</span><br>`;
      }
      r.sources.forEach((so, k) => {
        if (r.uses[k] > 0) html += `<span class="m">${esc(k === 0 ? nm(row.name) : nm(hero.values[so.value].name))}: ${r.uses[k]}× · ${fmtInt(r.damage[k])} ${t.dmg}</span><br>`;
      });
    }
  }
  const multi = c.counted || !isFinite(c.cap); // the ability lands more than one hit
  const first = row.slot > 0 && !multi ? t.firstUse : t.firstHit;
  html += `${first}: ${fmtInt(c.first)} ${t.of} ${fmtInt(c.pool)} (${c.pool > 0 ? fmtNum((c.first / c.pool) * 100, 1) : 0}%)<br>`;
  if (c.hits == null) html += `<span class="m">${t.noKill}</span>`;
  else {
    const what = row.slot > 0 ? (value.perSecond ? t.seconds : multi ? t.hits : t.uses) : t.hits;
    html += `<span class="g">${c.hits} ${what} ${t.toKill}</span>`;
    if (c.counted)
      html += `<br><span class="m">${t.usesNote.replace("{n}", Math.ceil(c.hits / c.cap)).replace("{cap}", c.cap).replace("{what}", value.perSecond ? t.secs : t.hits)}</span>`;
    else if (row.slot > 0 && !isFinite(c.cap)) html += `<br><span class="m">${t.keepsOn.replace("{s}", fmtNum(lv(value.hitEvery, S.sl) || 0, 2))}</span>`;
  }
  if (curView() === "delta" && c.base) html += `<br><span class="m">${t.withoutCards}: ${c.base.hits == null ? t.noKill : c.base.hits + " " + t.hits}</span>`;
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
    else if (el.dataset.tip === "name") {
      const h = D.heroes.find((x) => x.key === el.dataset.key);
      html = `<b>${esc(nm(h.name))}</b><br><span class="m">${esc(nm(h.role))}</span>`;
    }
    else if (el.matches("td.c")) html = cellTip(+el.dataset.r, +el.dataset.c);
    else if (el.matches("th.col") && el.dataset.c != null) {
      const h = shown.cols[+el.dataset.c];
      html = `<b>${esc(nm(h.name))}</b><br><span class="m">${esc(nm(h.role))}</span><br><span class="k">${T().clickEdit}</span>`;
    } else if (el.matches("th.rowhead") && el.dataset.r != null) {
      const { hero, row } = shown.rows[+el.dataset.r];
      const v = hero.values[row.value];
      html = `<b>${esc(nm(hero.name))}</b> <span class="m">· ${esc(nm(hero.role))}</span><br><span style="color:${SLOT_HEX[row.slot]}">${T().slots[row.slot]} · ${esc(nm(row.name))}</span><br><span class="m">${esc(nm(D.types[v.type].name))}</span>`;
      if (e.target.closest(".tile")) html += `<br><span class="k">${T().clickEdit}</span>`;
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
  $("legend").innerHTML = `<span>${t.fast}</span><i style="background:linear-gradient(90deg,${c[0]},${c[1]},${c[2]})"></i><span>${t.slow}</span>`;
}

function openColors() {
  const t = T();
  const dlg = $("colors");
  const paint = () => {
    const c = scaleColors();
    let html = `<div class="phead"><b class="dt">${t.colorsTitle}</b><span class="sp"></span><button class="small xbtn" id="cclose" aria-label="${t.close}">✕</button></div><div class="cbody">`;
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
  dlg.focus();
}

// ------------------------------------------------------------------ base values window

const pathGet = (o, path) => path.split(".").reduce((x, k) => (x == null ? x : x[k]), o);
const heroEdits = (key) => ((S.edits.heroes || {})[key] || {});
/** Has this hero anything of its own set: changed values, masteries, abilities left out? */
const touched = (key) => Object.keys(heroEdits(key)).length > 0 || (S.mast[key] || []).some((x) => x != null) || (S.abilOff[key] || []).length > 0;
const editedCount = () =>
  Object.keys(S.edits.rules || {}).length +
  Object.values(S.edits.heroes || {}).reduce((a, h) => a + Object.keys(h).length, 0) +
  Object.values(S.mast).reduce((a, p) => a + p.filter((x) => x != null).length, 0) +
  Object.values(S.abilOff).reduce((a, p) => a + p.length, 0);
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
  const orig = pathGet(ORIG.heroes[n], path);
  if (Array.isArray(arr) ? sameArr(arr, orig) : arr == null || !isFinite(arr) || Math.abs(arr - orig) < 1e-9) delete h[path];
  else h[path] = arr;
  if (!Object.keys(h).length) delete hs[key];
  if (!Object.keys(hs).length) delete S.edits.heroes;
  changed();
}

/** Growth per level of a 33-level line, in % of level 1 (the game's lines are straight). */
function growthOf(arr, fallback) {
  return arr[0] ? ((arr[1] - arr[0]) / arr[0]) * 100 : fallback;
}

/** The base-values window; `solo` = the small one of a single hero (opened from its portrait in the matrix). */
function openValues(start, solo) {
  const t = T();
  const dlg = $(solo ? "hero" : "values");
  const q = (x) => dlg.querySelector(x);
  let sel = start == null ? -1 : start; // -1 = general rules
  const num = (attrs, v, orig) => `<input type="number" step="any" inputmode="decimal" ${attrs} value="${nfmt(v)}" placeholder="?" class="${sameArr([v], [orig]) ? "" : "ed"}" title="${t.base}: ${orig == null ? "?" : nfmt(orig)}">`;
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
  // one number
  const oneField = (label, path, cur, orig) => `<div class="fld" data-path="${path}" data-type="one"><span class="fl">${label}</span>${num("", cur, orig)}</div>`;
  // the values as edited, before the masteries change them (those are not edits)
  const ev = (n, path) => {
    const e = heroEdits(D.heroes[n].key)[path];
    return e != null ? e : pathGet(ORIG.heroes[n], path);
  };
  const five = (x) => (Array.isArray(x) ? x : [x, x, x, x, x]);
  const dmgField = (n, vi) => {
    const ov = ORIG.heroes[n].values[vi];
    const path = `values.${vi}.base`;
    const label = ov.perSecond ? t.dmgSec : t.dmgHit;
    if (ov.like != null) return `<p class="hint">${ov.during ? t.heldPrimary : t.likePrimary}</p>`;
    return ov.base.length === 5 ? fiveField(label, path, ev(n, path), ov.base) : lineField(label, path, ev(n, path), ov.base, 7.5);
  };
  // several hits per use: how many and how far apart
  const hitsFields = (n, vi) => {
    const ov = ORIG.heroes[n].values[vi];
    let h = "";
    if (ov.during != null) h += oneField(t.heldFor, `values.${vi}.during`, ev(n, `values.${vi}.during`), ov.during);
    if (ov.hits != null) {
      const path = `values.${vi}.hits`;
      h += Array.isArray(ov.hits) ? fiveField(t.hitsPerUse, path, five(ev(n, path)), ov.hits) : oneField(t.hitsPerUse, path, ev(n, path), ov.hits);
    }
    if (ov.hitEvery != null) {
      const path = `values.${vi}.hitEvery`;
      const label = ov.sustained ? t.interval : t.hitEveryS;
      h += Array.isArray(ov.hitEvery) ? fiveField(label, path, five(ev(n, path)), ov.hitEvery) : oneField(label, path, ev(n, path), ov.hitEvery);
    }
    return h;
  };
  const durField = (n, vi, ult) => {
    const ov = ORIG.heroes[n].values[vi];
    const path = `values.${vi}.duration`;
    return ov.perSecond && ov.duration ? fiveField(ult ? t.durationUlt : t.durationS, path, ev(n, path), ov.duration) : "";
  };
  // may the primary row use this ability in Time?
  const useField = (n, vi) => {
    const h = D.heroes[n];
    if (!withPrimary(ORIG.heroes[n].values[vi])) return "";
    return `<label class="check mini"><input type="checkbox" data-use="${vi}" ${(S.abilOff[h.key] || []).includes(vi) ? "" : "checked"}><span>${t.withPrimary}</span></label>`;
  };
  const masteryForm = (n) => {
    const h = D.heroes[n];
    if (!h.masteries || !h.masteries.length) return "";
    const pick = S.mast[h.key] || [];
    let html = `<h3>${t.masteries}</h3><p class="hint">${t.masteryHint}</p>`;
    h.masteries.forEach((pair, tier) => {
      const need = 5 * (tier + 1);
      const late = pick[tier] != null && (S.la < need || S.lt < need);
      html += `<div class="mtier"><div class="mlv"><b>${t.mLevel.replace("{n}", need)}</b>${late ? `<span class="warn">${t.mNeeds.replace("{n}", need).replace("{a}", S.la).replace("{d}", S.lt)}</span>` : ""}</div><div class="mpair">`;
      pair.forEach((m, k) => {
        const on = pick[tier] === k;
        let note = m.fx.length ? t.mOn : t.mOff;
        if (m.after) note += " · " + (m.fx.some((f) => f.k === "foe") ? t.mFoe : t.mAfter).replace("{s}", fmtNum(m.after.seconds, 1)).replace("{x}", esc(nm(m.after.ability)));
        html += `<button class="mopt${on ? " on" : ""}${m.fx.length ? "" : " flat"}" data-tier="${tier}" data-k="${k}" aria-pressed="${on}"><b>${esc(nm(m.name))}</b><span>${esc(nm(m.text))}</span><i>${note}</i></button>`;
      });
      html += "</div></div>";
    });
    return html;
  };
  const ruleField = (k, label, cur, orig, toShow) => `<div class="fld" data-rule="${k}"><span class="fl">${label}</span>${num("", toShow(cur), toShow(orig))}</div>`;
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
      if (!solo) html += `<h3>${tile(h)} ${esc(nm(h.name))} <span class="m">· ${esc(nm(h.role))}</span>${touched(h.key) ? `<button class="small vhreset">${t.reset}</button>` : ""}</h3>`;
      html += lineField(t.health1, "health", ev(sel, "health"), o.health, shieldG);
      html += lineField(t.shield1, "shield", ev(sel, "shield"), o.shield, shieldG);
      html += masteryForm(sel);
      const used = new Set();
      const none = [null, null, null, null, null];
      h.rows.forEach((row, j) => {
        const v = o.values[row.value];
        const col = SLOT_HEX[row.slot];
        html += `<div class="vrow" style="border-color:${col}"><div class="vrh"><span class="badge" style="border-color:${col};color:${col};background:${col}22">${SLOT_TAG[row.slot]}</span><b style="color:${col}">${esc(nm(row.name))}</b><span class="m">${t.slots[row.slot]} · ${esc(nm(D.types[v.type].name))}</span></div>`;
        html += dmgField(sel, row.value) + hitsFields(sel, row.value);
        const path = `rows.${j}.every`;
        if (row.slot === 0) {
          const single = o.rows[j].every.every((x) => x === o.rows[j].every[0]);
          if (o.rows[j].stock != null) {
            html += oneField(t.stock, `rows.${j}.stock`, ev(sel, `rows.${j}.stock`), o.rows[j].stock);
            html += oneField(t.stockEvery, `rows.${j}.stockEvery`, ev(sel, `rows.${j}.stockEvery`), o.rows[j].stockEvery);
          }
          html += fiveField(o.rows[j].stock != null ? t.stockBack : t.interval, path, ev(sel, path), o.rows[j].every, single);
        } else if (linked(o, j)) {
          html += fiveField(t.cooldownS, `values.${row.value}.cooldown`, ev(sel, `values.${row.value}.cooldown`) || none, v.cooldown || none);
        } else if (o.rows[j].every.some((x) => x != null)) html += fiveField(t.cooldownS, path, ev(sel, path), o.rows[j].every);
        html += durField(sel, row.value, row.slot === 3);
        if (row.slot > 0 && !used.has(row.value)) html += useField(sel, row.value);
        html += "</div>";
        if (row.slot > 0) used.add(row.value);
      });
      const extras = o.values.map((v, i) => i).filter((i) => !used.has(i) && o.values[i].cooldown && !h.rows.some((r) => r.slot === 0 && r.value === i));
      if (extras.length) {
        html += `<h3>${t.extras}</h3>`;
        for (const i of extras) {
          html += `<div class="vrow"><div class="vrh"><b>${esc(nm(o.values[i].name))}</b></div>`;
          html += dmgField(sel, i) + hitsFields(sel, i);
          html += fiveField(t.cooldownS, `values.${i}.cooldown`, ev(sel, `values.${i}.cooldown`), o.values[i].cooldown);
          html += durField(sel, i, false);
          html += useField(sel, i);
          html += "</div>";
        }
      }
    }
    q(".vform").innerHTML = html;
  };

  const read = (inp) => (inp.value.trim() === "" ? null : +inp.value.replace(",", "."));
  const onChange = (e) => {
    const inp = e.target;
    if (inp.dataset.use != null) {
      // an ability the primary row may use or not
      const key = D.heroes[sel].key;
      const vi = +inp.dataset.use;
      const off = (S.abilOff[key] || []).filter((x) => x !== vi);
      if (!inp.checked) off.push(vi);
      if (off.length) S.abilOff[key] = off;
      else delete S.abilOff[key];
      changed();
      return;
    }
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
      if (fld.dataset.type === "one") {
        arr = read(ins[0]);
        if (arr != null && arr < 0) arr = 0;
        if (arr != null && (path.endsWith(".hits") || path.endsWith(".stock"))) arr = Math.max(1, Math.round(arr));
      } else if (fld.dataset.type === "line") {
        const b = read(ins[0]) || 0;
        const p = read(ins[1]) || 0;
        arr = Array.from({ length: 33 }, (_, i) => b * (1 + (p / 100) * i));
      } else if (fld.dataset.type === "all") {
        const v = read(ins[0]);
        arr = [v, v, v, v, v];
      } else arr = ins.map(read).map((x) => (x != null && path.endsWith(".hits") ? Math.max(1, Math.round(x)) : x));
      if (Array.isArray(arr) && arr.every((x) => x == null)) arr = pathGet(ORIG.heroes[sel], path);
      setHero(sel, path, arr);
    }
    // repaint once the focus has moved on (Tab), and put it back on the same field
    setTimeout(() => {
      const at = [...dlg.querySelectorAll(".vform input")].indexOf(document.activeElement);
      paint();
      const next = at < 0 ? null : dlg.querySelectorAll(".vform input")[at];
      if (next) {
        next.focus();
        next.select();
      }
    });
  };
  const resetHero = () => {
    delete S.mast[D.heroes[sel].key];
    delete S.abilOff[D.heroes[sel].key];
    if (S.edits.heroes) {
      delete S.edits.heroes[D.heroes[sel].key];
      if (!Object.keys(S.edits.heroes).length) delete S.edits.heroes;
    }
    changed();
    paint();
  };

  const paint = () => {
    const keep = q(".vform") ? q(".vform").scrollTop : 0;
    const x = `<button class="small xbtn vclose" aria-label="${t.close}">✕</button>`;
    let html;
    if (solo) {
      const h = D.heroes[sel];
      html = `<div class="phead">${tile(h)}<div class="ht"><b class="dt">${esc(nm(h.name))}</b><span class="m">${esc(nm(h.role))}</span></div><span class="sp"></span>`;
      if (touched(h.key)) html += `<button class="small vhreset">${t.reset}</button>`;
      html += `<button class="small vall">${t.allValues}</button>${x}</div><div class="vform solo"></div><p class="hint vfoot">${t.valuesHint}</p>`;
    } else {
      html = `<div class="phead"><b class="dt">${t.valuesTitle}</b><span class="hint">${t.valuesHint}</span><span class="sp"></span><button class="small vreset">${t.resetAll}</button>${x}</div>`;
      html += `<div class="vbody"><nav class="vnav"><button data-n="-1" class="${sel < 0 ? "on" : ""}">${t.rules}${S.edits.rules ? " <i>●</i>" : ""}</button>`;
      D.heroes.forEach((h, n) => (html += `<button data-n="${n}" class="${sel === n ? "on" : ""}">${tile(h)}<span>${esc(nm(h.name))}</span>${touched(h.key) ? " <i>●</i>" : ""}</button>`));
      html += `</nav><div class="vform"></div></div>`;
    }
    dlg.innerHTML = html;
    form();
    q(".vform").scrollTop = keep;
    q(".vform").addEventListener("change", onChange);
    dlg.querySelectorAll(".vnav button").forEach(
      (b) =>
        (b.onclick = () => {
          sel = +b.dataset.n;
          paint();
          q(".vform").scrollTop = 0;
        })
    );
    if (q(".vhreset")) q(".vhreset").onclick = resetHero;
    dlg.querySelectorAll(".mopt").forEach(
      (b) =>
        (b.onclick = () => {
          const key = D.heroes[sel].key;
          const pick = (S.mast[key] || [null, null, null]).slice();
          pick[+b.dataset.tier] = pick[+b.dataset.tier] === +b.dataset.k ? null : +b.dataset.k;
          if (pick.some((x) => x != null)) S.mast[key] = pick;
          else delete S.mast[key];
          changed();
          paint();
        })
    );
    if (q(".vreset"))
      q(".vreset").onclick = () => {
        S.edits = {};
        S.mast = {};
        S.abilOff = {};
        changed();
        paint();
      };
    if (q(".vall"))
      q(".vall").onclick = () => {
        dlg.close();
        openValues(sel);
      };
    q(".vclose").onclick = () => dlg.close();
  };
  paint();
  dlg.onclose = () => (dlg.innerHTML = "");
  if (!dlg.open) dlg.showModal();
  dlg.focus();
}

// for the check script (node): the numbers without the page
if (typeof module !== "undefined") module.exports = { S, hitsCell, timeCell, setup, CARD, hitDamage, attStats, tgtStats, stats, applyEdits, perUse, useOf, sources, withConfig, snapshot, D, R };
// the matrix page; the duel page (duel.html) loads this file for the numbers and draws itself (duel.js)
else if (typeof document !== "undefined" && $("mx")) {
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
  // a click outside a window closes it
  document.querySelectorAll("dialog").forEach((d) => {
    let down = null;
    d.addEventListener("pointerdown", (e) => (down = e.target));
    d.addEventListener("click", (e) => {
      if (e.target === d && down === d) d.close();
    });
  });
  // the column of the cell under the pointer lights up
  let hot = null;
  const light = (e) => {
    const td = e.type === "mouseover" ? e.target.closest("td.c") : null;
    const th = td ? $("mx").querySelector(`thead th[data-c="${td.dataset.c}"]`) : null;
    if (th === hot) return;
    if (hot) hot.classList.remove("hot");
    if (th) th.classList.add("hot");
    hot = th;
  };
  $("mx").addEventListener("mouseover", light);
  $("mx").addEventListener("mouseleave", light);
  document.addEventListener("click", (e) => {
    // a hero's portrait in the matrix opens its base values
    const face = e.target.closest("#mx .tile");
    if (face) {
      const th = face.closest("th");
      const hero = th.dataset.c != null ? shown.cols[+th.dataset.c] : shown.rows[+th.dataset.r].hero;
      $("tip").style.display = "none";
      return void openValues(D.heroes.indexOf(hero), true);
    }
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
