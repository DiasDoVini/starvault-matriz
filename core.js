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
const KIND_COLOR = { attack: "#ff4358", defense: "#4be04b", active: "#f2c35b", utility: "#50aaff", special: "#a064ff", survival: "#78c8ff" };
const KIND_ORDER = ["attack", "defense", "active", "utility", "special", "survival"];

const TEXT = {
  pt: {
    brand: "Matriz",
    navMatrix: "Matriz",
    navDuel: "Duelo",
    navHeroes: "Heróis",
    navCards: "Cartas",
    navTeams: "Times",
    navMap: "Mapa",
    navRanking: "Ranking",
    navPatch: "Atualizações",
    navInstall: "Instalar no celular",
    installHow: "No iPhone: toque em Compartilhar e depois em Adicionar à Tela de Início.",
    title: "StarVault — Matriz",
    lead: "Quantos golpes ou quanto tempo cada ataque leva para derrubar cada personagem (linha ataca coluna), com as cartas de cada lado.",
    attackers: "Quem ataca (linhas)",
    targets: "Quem defende (colunas)",
    hit: "Golpe",
    level: "Nível",
    skill: "Nível das habilidades",
    units: "Creeps e Titã",
    minute: "Minuto da partida",
    tier: "Creep da floresta",
    tierV: "nv {n}",
    unitsHint: "O Titã e os creeps de rota ficam mais fortes a cada minuto, até o 30. Os creeps da floresta têm três níveis.",
    unitMinute: "Minuto",
    unitTier: "Nível",
    unitPool: "Vida + escudo",
    sumMinute: "minuto",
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
    ways: ["Um herói", "Tabela inteira"],
    focSides: ["Atacando", "Defendendo"],
    focVs: ["Alvo", "Quem ataca"],
    focSlots: ["Primário", "Hab. 1", "Hab. 2", "Ultimate"],
    focHint: "Toque num número para ver a conta.",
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
    swingFirst: "1º golpe cheio; os seguintes valem o tempo desde o golpe anterior (cheio com 1 s, 30% com 0,3 s)",
    spared: "Não causa dano {what}",
    sparedAll: "em torres, no core nem no Titã",
    sparedCore: "no core (só nas torres)",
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
    brand: "Matrix",
    navMatrix: "Matrix",
    navDuel: "Duel",
    navHeroes: "Heroes",
    navCards: "Cards",
    navTeams: "Teams",
    navMap: "Map",
    navRanking: "Ranking",
    navPatch: "Updates",
    navInstall: "Install on the phone",
    installHow: "On the iPhone: tap Share, then Add to Home Screen.",
    title: "StarVault — Matrix",
    lead: "How many hits or how long each attack needs to bring down each hero (row attacks column), with each side's cards.",
    attackers: "Attackers (rows)",
    targets: "Targets (columns)",
    hit: "Hit",
    level: "Level",
    skill: "Ability level",
    units: "Creeps and Titan",
    minute: "Match minute",
    tier: "Forest creep",
    tierV: "lv {n}",
    unitsHint: "The Titan and the lane creeps get stronger every minute, until minute 30. Forest creeps have three levels.",
    unitMinute: "Minute",
    unitTier: "Level",
    unitPool: "Health + shield",
    sumMinute: "minute",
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
    ways: ["One hero", "Whole table"],
    focSides: ["Attacking", "Defending"],
    focVs: ["Target", "Attacker"],
    focSlots: ["Primary", "Ability 1", "Ability 2", "Ultimate"],
    focHint: "Tap a number to see how it is worked out.",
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
    swingFirst: "1st swing full; the next ones are worth the time since the previous swing (full at 1 s, 30% at 0.3 s)",
    spared: "Deals no damage {what}",
    sparedAll: "to towers, the core or the Titan",
    sparedCore: "to the core (only to towers)",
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
  barShots: "Tiros com a barra cheia",
  barEvery: "Tempo entre os tiros (s)",
  barFull: "Barra vazia enche em (s)",
  barLine: "Junto com o primário, no nível {l} da habilidade: {n} tiros a mais com a barra cheia, um a cada {g} s; cada um leva {b} s para voltar. Pode ser usado sem esperar a barra encher.",
  barTip: "com a barra: {n} tiros a mais, um a cada {g} s; cada um volta em {b} s",
  barUse: "uma barra cheia",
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
  dMin: "minuto",
  dTier: "creep da floresta nv",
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
  barShots: "Shots with a full bar",
  barEvery: "Time between shots (s)",
  barFull: "Empty bar fills up in (s)",
  barLine: "Along with the primary, at ability level {l}: {n} extra shots with a full bar, one every {g} s; each takes {b} s to come back. It can be used without waiting for a full bar.",
  barTip: "with the bar: {n} extra shots, one every {g} s; each comes back in {b} s",
  barUse: "one full bar",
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
  dMin: "minute",
  dTier: "forest creep lv",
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
  min: 10, // minute of the match: what the Titan and the lane creeps grow by
  tier: 1, // level of the forest creeps (1–3)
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
// settings kept before the creeps and the Titan existed
for (const x of (S.cmp && Array.isArray(S.cmp.list) && S.cmp.list) || []) for (const k of ["min", "tier"]) if (x && x[k] == null) x[k] = DEFAULTS[k];
S.ac = S.ac.filter(([k]) => CARD[k]);
S.tc = S.tc.filter(([k]) => CARD[k]);

// ------------------------------------------------------------------ the shop

/** The shop has five places for cards that always work and three for the ones that are activated. */
const PLACES = { passive: 5, active: 3 };
const isActive = (k) => CARD[k].kind === "active";
const priceOf = (cards) => cards.reduce((a, [k, q]) => a + CARD[k].price * q, 0);

/** Buys a list of cards in its order, skipping what no longer fits the credits, the places or the copies. */
function buyCards(order, credits) {
  const cards = [];
  for (const k of order) {
    const c = CARD[k];
    if (!c || c.price > credits) continue;
    const have = cards.find((x) => x[0] === k);
    if (have ? have[1] >= c.maxQ : cards.filter((x) => isActive(x[0]) === isActive(k)).length >= PLACES[isActive(k) ? "active" : "passive"]) continue;
    if (have) have[1]++;
    else cards.push([k, 1]);
    credits -= c.price;
  }
  return cards;
}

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

/** Niederhorn's sword: a swing deals the share of its damage that the seconds since the previous one say, full from 1 s on
 *  (the first one is full). */
const SWING_FULL = 1;
const swingMult = (since) => clamp(since / SWING_FULL, 0, 1);
/** The share of its damage a value deals when used every `every` seconds without stopping. */
const steadyMult = (value, every) => (value.swing ? swingMult(every) : 1);
/** A primary hit's multiplier from the seconds since the previous one: Artheya's bow, Niederhorn's sword. */
const paceMult = (value, since) => (value.bow ? tension(since) : value.swing ? swingMult(since) : 1);
/** Does this attack (a row or a value) leave that building or the Titan unhurt? (some ultimates, ApeX-9's punch) */
const spares = (x, tgt) => !!(tgt && x && x.spares && x.spares.includes(tgt.structure || tgt.npc));

/** Does this modifier change the damage taken of a type? A tower's shots and the creatures' attacks are none of the
 *  heroes' types: only what reduces every type (such as the Omni Ward) counts against them. */
const isTaken = (m, type) => m.a === "taken." + type || (m.a === "wild" && D.types[type].structure);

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

/** What the matrix and the duel have besides the heroes: the buildings (tower, core), the creeps and the Titan. */
const unitOf = (h) => h.structure || h.npc || null;
const HEROES = D.heroes.filter((h) => !unitOf(h));
/** The level something's numbers are read at: the minute of the match for the Titan and the lane creeps, 1–3 for the
 *  forest creeps, the hero's own level for everything else. `x` is a fighter or one of its damage values. */
const levelOf = (x, level, P) => (x.by === "minute" ? clamp(P.min, 1, D.maxLevel) : x.by === "tier" ? clamp(P.tier, 1, 3) : level);
/** The heroes' damage types (a tower's shot, a creep's and the Titan's are others, that only what reduces every type changes). */
const HERO_TYPES = Object.keys(D.types).filter((k) => !D.types[k].structure);

/** A fighter's numbers: hero at a level, cards, share of health + shield, and the situation. Buildings, creeps and
 *  the Titan have no cards, masteries or passives, and nothing of the other side's masteries acts on them. */
function stats(hero, level, cards, share, ctx) {
  if (unitOf(hero)) {
    cards = [];
    ctx = Object.assign({}, ctx, { foe: null });
  }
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
  return { mods, tags, get, on, maxh: get("hp"), maxs: get("shield"), shieldFirst: hero.shieldFirst, structure: hero.structure || null, npc: hero.npc || null };
}

/** What the target itself adds to a hit: Siege Protocol (towers, core, Titan) and Farm Booster (creeps). */
const versus = (ast, tst) => (tst.structure || tst.npc === "titan" ? ast.get("siege") : tst.npc === "creep" ? ast.get("creeps") : 1);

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

/** Weapons loaded round by round: rounds, s each one takes, how many at the start of a duel, and the mastery that puts
 *  all of them in at once ([tier, option]). kick = the mastery that makes the first shot of a full load push (metres, an
 *  estimate); pierce = the one whose shots go on through what they hit, with half the damage. When it is empty, the
 *  weapon starts loading once its usual time between shots has gone by. */
const LOADED = {
  "daniel-slater": { n: 4, each: 0.45, start: 0, all: [1, 0], kick: [0, 0, 5], pierce: [0, 1, 0.5] },
  "dr-j-stern": { n: 6, each: 0.35, start: 6 },
};
/** Seconds a hero's weapon takes to load again when it is empty (pick = its masteries, [option of each tier];
 *  level = the hero's level, which opens them). 0 = it doesn't load. */
function reloadOf(key, pick, level) {
  const l = LOADED[key];
  if (!l) return 0;
  const all = !!l.all && !!pick && pick[l.all[0]] === l.all[1] && tierOpen(l.all[0], level);
  return (all ? 1 : l.n) * l.each;
}
/** Average seconds between shots of a primary attack, counting the loading: a full load of `n` shots every `every`
 *  seconds, then the loading. */
function loadedEvery(key, every, pick, level) {
  const l = LOADED[key];
  return l && every ? every + reloadOf(key, pick, level) / l.n : every;
}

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
    min: S.min,
    tier: S.tier,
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

const attStats = (att, P, t) => stats(att, levelOf(att, P.la, P), P.ac, P.ahp, { oppLevel: P.lt, t, actives: P.aAct, tower: false, sl: P.sl });
const tgtStats = (tgt, P, share, t, att) => stats(tgt, levelOf(tgt, P.lt, P), P.tc, share, { oppLevel: P.la, t, actives: P.tAct, tower: P.tower, sl: P.sl, foe: att && att.fmods });

/** Damage of one hit of a value (no Power Draw). */
function hitDamage(value, P, ast, tst) {
  const base = value.skill ? value.base[P.sl - 1] : value.base[levelOf(value, P.la, P) - 1];
  let v = aggregate(
    base,
    tst.mods.filter((m) => isTaken(m, value.type))
  );
  v *= ast.get("attack." + value.type);
  if (ast.tags.has("berserk") && P.ahp < R.berserkBelow) v *= R.berserk;
  if (ast.tags.has("near") && P.dist <= R.rangeM) v *= R.range;
  if (ast.tags.has("far") && P.dist > R.rangeM) v *= R.range;
  v *= versus(ast, tst);
  if (tst.tags.has("invincible") || spares(value, tst)) v = 0;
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
  // the bow's first arrow is fully drawn; the sword's first swing is full, the next ones come too fast
  const every = row.every ? row.every[P.sl - 1] : null;
  const bonus = paceMult(value, Infinity),
    steady = value.bow ? 1 : paceMult(value, every ?? Infinity);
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
    const dv = pv * (n === 0 ? bonus : steady);
    if (last !== null && Math.abs(last - dv) > 1e-9 && n > 0 && !(n === 1 && bonus !== steady)) out.phases.push([n + 1, dv]);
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

/** A weapon mode that runs on an energy bar, used whenever there is energy, seen as a burst on top of the primary
 *  attack: shots it adds with a full bar, seconds between them, seconds for each one to come back (the bar only
 *  fills while it is not firing). Null when it is no faster than the primary attack. */
function gaugeOf(hero, v, sl) {
  const row = hero.rows.find((r) => r.slot === 0 && r.value === v.like);
  const every = row && row.every[sl - 1];
  const shots = lv(v.hits, sl),
    gap = Math.max(lv(v.hitEvery, sl) || 0, 0.02),
    full = v.cooldown && v.cooldown[sl - 1];
  if (!(every > gap) || !(shots > 0) || full == null) return null;
  const more = shots * (1 - gap / every);
  return { more, gap: (shots * gap) / more, back: Math.max(full, 0.01) / more };
}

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
  // a weapon loaded round by round: a full load to begin with, and the loading each time it is empty
  if (row.main && LOADED[att.key]) Object.assign(first, { load: { n: LOADED[att.key].n, back: reloadOf(att.key, S.mast[att.key], P.la) }, shot: 0 });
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
      if (v.gauge) {
        // used along with the primary attack as its bar allows: the shots it adds, on their own clock
        const g = gaugeOf(att, v, P.sl);
        if (g) out.push({ value: i, every: g.gap, energy: [1 / (g.more * g.gap), 1 / (g.more * g.back)], primary: false, gauge: g });
        return;
      }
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
  // an ability that leaves this building unhurt is not used against it
  const src = sources(att, row, P).filter((so) => so.primary || !spares(att.values[so.value], tgt));
  const rep = { time: null, uses: src.map(() => 0), damage: src.map(() => 0), sources: src };
  if (!src.length) return Object.assign(rep, { none: true });
  const st0 = tgtStats(tgt, P, P.hp, null, att);
  const maxpool = Math.max(st0.maxh + st0.maxs, 1);
  let [h, s] = pools(st0, P.hp);
  const next = src.map((so) => (so.gauge ? so.every : 0));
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
        // a bar doesn't fill while it is being used
        if (so.gauge) lastT[i] = t + so.every;
      }
      next[i] = t + so.every;
      if (so.load && ++so.shot % so.load.n === 0) next[i] += so.load.back;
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
    if (!isTick && so.primary && (att.values[so.value].bow || att.values[so.value].swing)) {
      const since = bowLast[i] < 0 ? Infinity : t - bowLast[i];
      bowLast[i] = t;
      v *= paceMult(att.values[so.value], since);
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
const CFG_KEYS = ["la", "lt", "min", "tier", "sl", "hp", "ahp", "dist", "ac", "tc", "aAct", "tAct", "tower", "abil", "mast", "abilOff", "edits"];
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

// ------------------------------------------------------------------ how numbers are shown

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
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.183 ? "#0b0718" : "#fff";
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

const heroEdits = (key) => ((S.edits.heroes || {})[key] || {});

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
  if (ref && diff("min")) out.push(`${t.dMin} ${x.min}`);
  if (ref && diff("tier")) out.push(`${t.dTier} ${x.tier}`);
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

function cellView(c, row) {
  if (c.skip) return [c.immune ? "✕" : "", "var(--panel2)"];
  switch (curView()) {
    case "hits":
      return c.hits == null ? ["—", "var(--panel2)"] : [String(c.hits), heat((c.hits / (c.scale || 1) - 3) / 30), c.counted && c.hits > c.cap ? `×${Math.ceil(c.hits / c.cap)}` : ""];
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
      return [mark + v + plus, heat((r.time / (c.scale || 1) - 1) / 25)];
    }
  }
  return ["", ""];
}

/** The whole matrix ready to be shown: what each line and column is, and each cell's text, colour and averages.
 *  The page makes a table of it, and the picture is drawn from it. */
function matrixModel() {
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
    // a building is coloured against a hero's health: so many times tougher, so many times more hits are as good
    const heroPool = HEROES.reduce((a, h) => a + h.health[P.lt - 1] + h.shield[P.lt - 1], 0) / HEROES.length;
    return rows.map(({ hero, row }) =>
      cols.map((tgt) => {
        // a building against a building: nothing to show
        if (hero.structure && tgt.structure) return { skip: true, hits: null, first: 0, pool: 0, phases: [], cap: Infinity, time: { time: null, none: true, uses: [], damage: [], sources: [] }, base: { hits: null } };
        // the Titan's hands against a building or another Titan: how much they take is not known
        if (row.lethal && (tgt.structure || tgt.npc === "titan")) return { skip: true, hits: null, first: 0, pool: 0, phases: [], cap: Infinity, time: { time: null, none: true, uses: [], damage: [], sources: [] }, base: { hits: null } };
        // an attack that leaves this building (or the Titan) unhurt
        if (spares(row, tgt) || spares(hero.values[row.value], tgt)) return { skip: true, immune: (row.spares || hero.values[row.value].spares).length > 1 ? "sparedAll" : "sparedCore", hits: null, first: 0, pool: 0, phases: [], cap: Infinity, time: { time: null, none: true, uses: [], damage: [], sources: [] }, base: { hits: null } };
        const c = hitsCell(hero, row, tgt, P);
        const at = levelOf(tgt, P.lt, P) - 1;
        if (unitOf(tgt)) c.scale = Math.max((tgt.health[at] + tgt.shield[at]) / heroPool, 1);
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
  const meta = lines.map((line) => colsX.map((col) => cellOf(line, col)));
  let hint = { hits: fill(t.hitsHint), time: t.timeHint, damage: t.damageHint, share: t.shareHint, delta: t.deltaHint }[view];
  if (info) hint = { matrix: t.cmpMatrix, rows: t.cmpRows, cols: t.cmpCols }[mode].replace("{x}", name(info.ref)).replace("{y}", name(liveK)) + " · " + hint;

  // the number of a cell, for the averages
  const num = (m, row) => {
    if (m.c.skip) return null;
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
      return { txt, bg, mark: mark || "" };
    }
    const d = deltaOf(m.c, m.base, row);
    const bg = d.good == null ? "var(--panel2)" : heat(d.good ? 0.1 : 0.85);
    if (m.kind === "delta") return { txt: d.txt || "=", bg };
    const [txt] = cellView(m.c, row);
    return { txt, bg, sub: d.txt };
  };

  const tagOf = (k, kind) => (kind === "delta" ? { text: `${name(info.ref)} → ${name(liveK)}`, cls: "d" } : { text: name(k), cls: k === info.ref ? "ref" : "" });
  lines.forEach((line, i) => {
    line.first = i === 0 || lines[i - 1].hero !== line.hero;
    line.tag = mode === "rows" ? tagOf(line.k, line.kind) : null;
    line.what = !line.sub ? null : line.kind === "delta" ? t.cmpDiff : line.k < n ? describe(info.list[line.k], line.k === info.ref ? null : info.list[info.ref]) : describe(snapshot(), info.list[info.ref]);
    line.cells = meta[i].map((m) => paint(m, line.row));
    // the averages are of heroes against heroes: buildings and the Titan are far tougher, creeps far weaker
    const a = mode === "cols" ? null : avg(meta[i].map((m, j) => (unitOf(colsX[j].tgt) && !unitOf(line.hero) ? null : num(m, line.row))));
    line.avg = mode === "cols" ? "" : a == null ? "—" : signed(a, line.kind === "delta") + unit;
  });
  colsX.forEach((c, j) => {
    c.tag = c.kind ? tagOf(c.k, c.kind) : null;
    const a = mode === "rows" ? null : avg(meta.map((r, i) => (unitOf(lines[i].hero) && !unitOf(c.tgt) ? null : num(r[j], lines[i].row))));
    c.avg = mode === "rows" ? "" : a == null ? "—" : signed(a, c.kind === "delta");
  });
  return { lines, cols: colsX, meta, info, mode, hint };
}

// ------------------------------------------------------------------ "Make a video": the video editor reads what is
// saved in this browser (sv_plan, sv_teams, sv_range: the same site), so the button saves first and opens it.
const VIDEO_EDITOR = "https://diasdovini.github.io/starvault-video-creator/#/calculator?kind=";
const VIDEO_TEXT = {
  pt: { b: "🎬 Fazer vídeo", tip: "Abre o editor de vídeo numa aba nova, com o que está montado aqui" },
  en: { b: "🎬 Make a video", tip: "Opens the video editor in a new tab, with what is set up here" },
};
/** The button, for the tools that keep a board: kind is plan, teams or range. */
const videoBtn = (kind) => {
  const t = VIDEO_TEXT[S.lang] || VIDEO_TEXT.en;
  return `<button class="small" data-video="${kind}" title="${t.tip}">${t.b}</button>`;
};
if (typeof document !== "undefined" && typeof document.addEventListener === "function")
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-video]");
    if (!b) return;
    const kind = b.dataset.video;
    const save = { plan: typeof savePlan === "function" && savePlan, teams: typeof saveTeams === "function" && saveTeams, range: typeof saveRange === "function" && saveRange }[kind];
    if (save) save();
    window.open(VIDEO_EDITOR + kind, "_blank", "noopener");
  });

if (typeof module !== "undefined") module.exports = { S, hitsCell, timeCell, setup, CARD, hitDamage, attStats, tgtStats, stats, applyEdits, perUse, useOf, sources, gaugeOf, withConfig, snapshot, D, R };
