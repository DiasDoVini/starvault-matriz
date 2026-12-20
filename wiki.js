// The encyclopedia's two pages (heroes.html, cards.html): words, symbols and what a card does in plain numbers.
// They always show the game's own values: the base values and masteries changed in the matrix stay there.
"use strict";

const W = window.SV_WIKI;
const HERO = Object.fromEntries(D.heroes.map((h) => [h.key, h]));
S.edits = {};
S.mast = {};
S.abilOff = {};
applyEdits();

const WTEXT = {
  pt: {
    heroesBrand: "Heróis",
    tabBuild: "Cartas",
    tabNums: "Números",
    tabSkills: "Habilidades",
    tabMast: "Maestrias",
    tabBuy: "O que comprar",
    tabHeal: "Cura",
    tabGrowth: "Crescimento",
    tabComp: "Comparar",
    heroesTitle: "StarVault — Heróis",
    heroesLead: "Vida, escudo, velocidade, ataque e habilidades de cada personagem, por nível. Equipe cartas e maestrias para ver o que muda.",
    cardsBrand: "Cartas",
    cardsTitle: "StarVault — Cartas",
    cardsLead: "O que cada carta faz, quanto custa e quanto cada cópia soma.",
    footer: "Página de fã, não oficial. Os valores são aproximados e são sempre os originais: o que você muda na matriz não altera esta página.",
    level: "Nível do herói",
    skill: "Nível das habilidades",
    ratings: ["Velocidade", "Armadura", "Dano", "Dificuldade"],
    build: "Cartas equipadas",
    passive: "Passivas",
    active: "Ativas",
    artifacts: "Artefatos",
    addHere: "+ carta",
    remove: "Tirar {n}",
    copiesOf: "{n}: {q} de {m}",
    clear: "Limpar",
    cost: "Custo",
    credits: "créditos",
    kitGame: "Lista do jogo",
    kitSim: "Melhor na simulação",
    kitHint: "Preenche as cartas com uma lista pronta",
    when: "Situação",
    sitLow: "Vida baixa",
    sitLowTip: "Vida + escudo em 10% do total. Liga {c}.",
    sitAct: "Cartas ativas ligadas",
    sitActTip: "Como fica enquanto o efeito dura: {c}.",
    sitTower: "Perto de torre aliada",
    sitTowerTip: "Liga {c}.",
    sitDog: "Rival 2 níveis acima",
    sitDogTip: "Liga {c}.",
    sitFar: "Alvo a mais de 10 m",
    sitFarTip: "Uma das cartas de distância vale até 10 m; a outra, acima disso.",
    numbers: "Números do herói",
    without: "sem cartas",
    hp: "Vida",
    shield: "Escudo",
    total: "Vida + escudo",
    speed: "Velocidade",
    dmg: "Dano do primário",
    rate: "Ataques por segundo",
    dps: "Dano por segundo",
    dpsTip: "Ataque primário sem parar: não conta recarregar nem superaquecer.",
    heal: "Poder de cura",
    vamp: "Roubo de vida",
    vampTip: "Parte do dano do ataque primário que volta como escudo.",
    regen: "Recarga do escudo",
    xp: "Ganho de XP",
    credit: "Ganho de créditos",
    defense: "Defesa por tipo de dano",
    type: "Tipo",
    resist: "Resistência",
    ehp: "Vida efetiva",
    ehpTip: "Quanto dano daquele tipo é preciso para derrubar o herói inteiro. Cartas de vida baixa contam no fim.",
    ehpTipHp: "Quanto dano daquele tipo é preciso para derrubar o herói com a vida cheia. O escudo fica de fora: ele só protege quando bloqueia.",
    shieldOnly: "Só tem escudo, sem vida separada.",
    shieldFirst: "O dano tira primeiro do escudo.",
    healthFirst: "O dano vai direto na vida; o escudo só protege quando bloqueia.",
    immune: "{c}: imune a dano enquanto dura ({s} s).",
    haste: "As duas cartas de velocidade não somam: vale a maior.",
    noNumber: "Sem efeito nestes números: {c}.",
    skills: "Ataque e habilidades",
    primary: "Ataque primário",
    passiveT: "Passiva",
    drawn: "Arco todo puxado",
    fastSwing: "Golpes seguidos (o dano cresce até 1 s entre golpes)",
    spareAll: "Não causa dano em torres nem no core.",
    spareTitan: "Não causa dano em torres, no core nem no Titã.",
    slotNames: ["Primário", "Habilidade 1", "Habilidade 2", "Ultimate"],
    how: "Como usar",
    lv: "Nv {n}",
    withBuild: "com cartas e maestrias",
    perSec: "{n} por segundo",
    atLeast: "até {n} por segundo",
    masteries: "Maestrias",
    mastLv: "Nível {n}",
    mastShut: "só a partir do nível {n}",
    mastAfter: "por {s} s depois de usar {a}",
    mastFlat: "não muda os números desta página",
    growth: "Crescimento por nível",
    growthHint: "Toque num gráfico para escolher o nível.",
    withCards: "com cartas e maestrias",
    table: "Ver em tabela",
    levelShort: "nível {n}",
    pick: "Escolher cartas",
    search: "buscar carta",
    close: "Fechar",
    done: "Pronto",
    full: "Sem lugar: tire uma carta antes.",
    places: "Passivas {a}/{b} · Ativas {c}/{d}",
    equipped: "equipada",
    all: "Todas",
    sort: "Ordenar por",
    sortKind: "Tipo",
    sortName: "Nome",
    sortPrice: "Preço",
    none: "Nenhuma carta com esse nome.",
    allCopies: "{q} cópias",
    maxCopies: "Cópias",
    artifact: "Vem de capturar um artefato; não se compra.",
    effect: "Efeito por número de cópias",
    effectOne: "Efeito",
    equipIn: "Equipar em {h}",
    isIn: "Já equipada em {h}",
    noRoomIn: "Sem lugar em {h}: ver as cartas",
    usedBy: "Na lista do jogo de",
    everyHero: "Todos os heróis.",
    oneCount: "{c}: ainda não confirmamos no jogo se cópias extras somam; aqui contam como uma.",
    plainCard: "O efeito desta carta não muda vida, dano nem velocidade: vale o que diz o texto.",
    fx: {
      attack: "Dano causado",
      attackType: "Dano {t} causado",
      taken: "Dano recebido",
      takenType: "Dano {t} recebido",
      heal: "Poder de cura",
      healTaken: "Cura recebida",
      hp: "Vida",
      shield: "Escudo",
      speed: "Velocidade",
      regen: "Recarga do escudo",
      xp: "Ganho de XP",
      credits: "Ganho de créditos",
      vamp: "Dano do primário que volta como escudo",
      near: "Dano a até 10 m",
      far: "Dano a mais de 10 m",
      berserk: "Dano causado",
      invincible: "Dano recebido",
    },
    cond: { lowHp: "vida abaixo de {n}%", underdog: "contra rival 2+ níveis acima", tower: "perto de torre aliada", actives: "por {s} s", one: "não soma com a outra de velocidade" },
    dmgOf: { arcane: "arcano", energy: "de energia", explosive: "explosivo" },
    levels: "do nível 1 ao 33",
  },
  en: {
    heroesBrand: "Heroes",
    tabBuild: "Cards",
    tabNums: "Numbers",
    tabSkills: "Abilities",
    tabMast: "Masteries",
    tabBuy: "What to buy",
    tabHeal: "Healing",
    tabGrowth: "Growth",
    tabComp: "Compare",
    heroesTitle: "StarVault — Heroes",
    heroesLead: "Health, shield, speed, attack and abilities of every character, by level. Equip cards and masteries to see what changes.",
    cardsBrand: "Cards",
    cardsTitle: "StarVault — Cards",
    cardsLead: "What each card does, what it costs and how much each copy adds.",
    footer: "Unofficial fan page. Values are approximate and always the original ones: what you change in the matrix does not affect this page.",
    level: "Hero level",
    skill: "Ability level",
    ratings: ["Speed", "Armor", "Damage", "Difficulty"],
    build: "Equipped cards",
    passive: "Passive",
    active: "Active",
    artifacts: "Artifacts",
    addHere: "+ card",
    remove: "Remove {n}",
    copiesOf: "{n}: {q} of {m}",
    clear: "Clear",
    cost: "Cost",
    credits: "credits",
    kitGame: "Game's list",
    kitSim: "Best in simulation",
    kitHint: "Fills the cards with a ready list",
    when: "Situation",
    sitLow: "Low health",
    sitLowTip: "Health + shield at 10% of the total. Turns on {c}.",
    sitAct: "Active cards on",
    sitActTip: "How it looks while the effect lasts: {c}.",
    sitTower: "Near an allied tower",
    sitTowerTip: "Turns on {c}.",
    sitDog: "Rival 2 levels above",
    sitDogTip: "Turns on {c}.",
    sitFar: "Target beyond 10 m",
    sitFarTip: "One of the range cards works up to 10 m; the other, beyond that.",
    numbers: "The hero's numbers",
    without: "without cards",
    hp: "Health",
    shield: "Shield",
    total: "Health + shield",
    speed: "Speed",
    dmg: "Primary damage",
    rate: "Attacks per second",
    dps: "Damage per second",
    dpsTip: "Primary attack without stopping: reloading and overheating are left out.",
    heal: "Healing power",
    vamp: "Life steal",
    vampTip: "Share of the primary attack's damage that returns as shield.",
    regen: "Shield recharge",
    xp: "XP gain",
    credit: "Credit gain",
    defense: "Defense by damage type",
    type: "Type",
    resist: "Resistance",
    ehp: "Effective health",
    ehpTip: "How much damage of that type it takes to bring the hero down from full. Low-health cards count at the end.",
    ehpTipHp: "How much damage of that type it takes to bring the hero down from full health. The shield is left out: it only protects while blocking.",
    shieldOnly: "Shield only, no separate health.",
    shieldFirst: "Damage goes to the shield first.",
    healthFirst: "Damage goes straight to health; the shield only protects while blocking.",
    immune: "{c}: immune to damage while it lasts ({s} s).",
    haste: "The two speed cards don't add up: the bigger one counts.",
    noNumber: "No effect on these numbers: {c}.",
    skills: "Attack and abilities",
    primary: "Primary attack",
    passiveT: "Passive",
    drawn: "Bow fully drawn",
    fastSwing: "Swings in a row (the damage grows up to 1 s apart)",
    spareAll: "Deals no damage to towers or the core.",
    spareTitan: "Deals no damage to towers, the core or the Titan.",
    slotNames: ["Primary", "Ability 1", "Ability 2", "Ultimate"],
    how: "How to use",
    lv: "Lv {n}",
    withBuild: "with cards and masteries",
    perSec: "{n} per second",
    atLeast: "up to {n} per second",
    masteries: "Masteries",
    mastLv: "Level {n}",
    mastShut: "only from level {n}",
    mastAfter: "for {s} s after using {a}",
    mastFlat: "doesn't change this page's numbers",
    growth: "Growth by level",
    growthHint: "Tap a chart to pick the level.",
    withCards: "with cards and masteries",
    table: "See as a table",
    levelShort: "level {n}",
    pick: "Pick cards",
    search: "search card",
    close: "Close",
    done: "Done",
    full: "No room: remove a card first.",
    places: "Passive {a}/{b} · Active {c}/{d}",
    equipped: "equipped",
    all: "All",
    sort: "Sort by",
    sortKind: "Type",
    sortName: "Name",
    sortPrice: "Price",
    none: "No card with that name.",
    allCopies: "{q} copies",
    maxCopies: "Copies",
    artifact: "Comes from capturing an artifact; not for sale.",
    effect: "Effect by number of copies",
    effectOne: "Effect",
    equipIn: "Equip on {h}",
    isIn: "Already equipped on {h}",
    noRoomIn: "No room on {h}: see the cards",
    usedBy: "In the game's list of",
    everyHero: "Every hero.",
    oneCount: "{c}: not yet confirmed in the game whether extra copies add up; here they count as one.",
    plainCard: "This card's effect doesn't change health, damage or speed: see its text.",
    fx: {
      attack: "Damage dealt",
      attackType: "{t} damage dealt",
      taken: "Damage taken",
      takenType: "{t} damage taken",
      heal: "Healing power",
      healTaken: "Healing received",
      hp: "Health",
      shield: "Shield",
      speed: "Speed",
      regen: "Shield recharge",
      xp: "XP gain",
      credits: "Credit gain",
      vamp: "Primary damage that returns as shield",
      near: "Damage up to 10 m",
      far: "Damage beyond 10 m",
      berserk: "Damage dealt",
      invincible: "Damage taken",
    },
    cond: { lowHp: "health below {n}%", underdog: "against a rival 2+ levels above", tower: "near an allied tower", actives: "for {s} s", one: "doesn't add to the other speed card" },
    dmgOf: { arcane: "Arcane", energy: "Energy", explosive: "Explosive" },
    levels: "from level 1 to 33",
  },
};
const X = () => WTEXT[S.lang];
const put = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => (o[k] == null ? m : o[k]));
const signed = (v, d = 1) => (v > 0 ? "+" : v < 0 ? "−" : "") + fmtNum(Math.abs(v), d);

// ------------------------------------------------------------------ symbols (drawn for this page)

const SHIELD = "M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z";
const RING = "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z";
const GLYPH = {
  sword: "M5 19l3-3M4 15l5 5M8 14L19 3h2v2L10 16",
  shield: SHIELD,
  shieldUp: SHIELD + "M9 13l3-3 3 3",
  shieldPlus: SHIELD + "M12 8v7M8.5 11.5h7",
  shieldLow: SHIELD + "M12 8v4M12 15v.01",
  bolt: "M13 2L5 14h6l-1 8 8-12h-6z",
  burst: "M12 2v5M12 17v5M2 12h5M17 12h5M5 5l3.5 3.5M15.5 15.5L19 19M19 5l-3.5 3.5M8.5 15.5L5 19",
  star: "M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z",
  target: "M12 2v4M12 18v4M2 12h4M18 12h4M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z",
  near: "M3 12h6M6 9l3 3-3 3M21 12h-6M18 9l-3 3 3 3M12 5v14",
  far: "M10 12H3M6 9l-3 3 3 3M14 12h7M18 9l3 3-3 3M12 5v14",
  flame: "M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 1-3-1-5 1-9z",
  drop: "M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z",
  heart: "M12 20C5 15 3 11 3 8a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1c0 3-2 7-9 12z",
  skull: "M6 15a7 7 0 1 1 12 0v2h-3v3H9v-3H6zM9.5 11v.01M14.5 11v.01",
  wind: "M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7",
  up: "M6 12l6-6 6 6M6 19l6-6 6 6",
  magnet: "M5 4h4v8a3 3 0 0 0 6 0V4h4v8a7 7 0 0 1-14 0zM5 8h4M15 8h4",
  coin: RING + "M12 6.5v11M15 9.3c-.6-1-1.700-1.300-3-1.300-1.700 0-3 .8-3 2s1.300 1.700 3 2 3 .8 3 2-1.300 2-3 2c-1.300 0-2.400-.3-3-1.300",
  book: "M4 5c3-1 6-1 8 1 2-2 5-2 8-1v13c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v13",
  eye: "M2 12c3-5 6-7 10-7s7 2 10 7c-3 5-6 7-10 7s-7-2-10-7zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
  home: "M4 11l8-7 8 7v9h-5v-6H9v6H4z",
  bubble: RING + "M7.5 10a5 5 0 0 1 4-3.5",
  cycle: "M4 12a8 8 0 0 1 14-5M18 3v4h-4M20 12a8 8 0 0 1-14 5M6 21v-4h4",
  tower: "M7 21V9H5V4h3v2h2V4h4v2h2V4h3v5h-2v12zM10 21v-5h4v5",
  siege: "M4 20l9-9M10 5l9 9M8 7l4-4M17 16l4-4",
  thorn: "M12 3v18M12 9L7 5M12 9l5-4M12 15l-6-3M12 15l6-3",
  leaf: "M5 19C4 10 10 4 20 4c0 10-6 16-15 15zM5 19l8-8",
  cross: "M9 4h6v5h5v6h-5v5H9v-5H4V9h5z",
  snow: "M12 3v18M4 7.5l16 9M20 7.5l-16 9",
  steps: "M4 20h4v-5h4v-5h4V5h4",
  gem: "M7 4h10l4 6-9 11L3 10zM3 10h18M9 10l3 11 3-11",
};
const CARD_GLYPH = {
  "null-field": "bubble",
  "pinpoint-shock": "target",
  "purge-matrix": "cycle",
  overcharge: "bolt",
  "kinetic-surge": "wind",
  "near-attack-inc": "near",
  "dist-attack-inc": "far",
  berserk: "skull",
  slowburn: "snow",
  "fury-glyph": "sword",
  necromancy: "heart",
  "siege-protocol": "siege",
  underdog: "steps",
  "thorn-aura": "thorn",
  "energy-ward": "bolt",
  "shield-extender": "shieldUp",
  "last-stand": "shieldLow",
  "guardian-matrix": "tower",
  "blast-guard": "burst",
  "omni-ward": "shield",
  vampirism: "drop",
  "arcane-veil": "star",
  "farm-booster": "leaf",
  oblivion: "burst",
  "phoenix-stone": "flame",
  "shield-patch": "shieldPlus",
  "homeward-rune": "home",
  orange: "gem",
  purple: "gem",
  green: "gem",
  "meditech-amplifier": "cross",
  desperado: "wind",
  "wisdom-glyph": "book",
  "jump-boost": "up",
  "pathfinder-s-eye": "eye",
  "fortune-rune": "coin",
  "haste-rune": "wind",
  "crystal-magnet": "magnet",
};
const GEM = { orange: "#ff9a4a", purple: "#c779ff", green: "#4be04b" };
const cardColor = (c) => GEM[c.key] || KIND_COLOR[c.kind];
/** A card's mark: its picture from the game's creator kit, or a drawn symbol where the kit has none. */
const cardSym = (c, cls) => c.icon ? `<span class="csym pic ${cls || ""}" style="--c:${cardColor(c)}"><img src="${c.icon}" alt="" loading="lazy"></span>` : `<span class="csym ${cls || ""}" style="--c:${cardColor(c)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${GLYPH[CARD_GLYPH[c.key]] || GLYPH.star}"/></svg></span>`;
/** Copies of a card as dots; with `act`, buttons that set the number. */
function dotsHtml(c, q, act) {
  if (c.maxQ < 2) return "";
  let html = `<span class="cdots" style="--c:${cardColor(c)}"${act ? ` role="group" aria-label="${esc(put(X().copiesOf, { n: nm(c.name), q, m: c.maxQ }))}"` : ""}>`;
  for (let n = 1; n <= c.maxQ; n++) html += act ? `<button data-act="${act}" data-key="${c.key}" data-n="${n}" class="${n <= q ? "on" : ""}" aria-label="${n}"></button>` : `<i class="${n <= q ? "on" : ""}"></i>`;
  return html + "</span>";
}

// ------------------------------------------------------------------ what a card does, in numbers

const pctOf = (m, v) => (m.op === "div" ? (1 / v - 1) * 100 : m.op === "mul" ? (v - 1) * 100 : v * 100);
/** Lines of a card's effect with q copies: { label, text, cond }. */
function cardLines(c, q) {
  const t = X();
  const out = [];
  const add = (label, text, cond) => out.push({ label, text, cond: cond || "" });
  const pct = (v) => signed(v, 1) + "%";
  const when = (w) => (w.startsWith("timed") ? put(t.cond.actives, { s: R.timed[+w.slice(5)].on }) : w === "always" ? "" : put(t.cond[w] || "", { n: fmtNum(R.lowHp * 100) }));
  for (const e of c.effects[q - 1]) {
    const cond = when(e.when);
    for (const group of ["attack", "taken"]) {
      const mods = e.mods.filter((m) => m.a.startsWith(group + "."));
      if (!mods.length) continue;
      if (mods.length === 3 && mods.every((m) => m.op === mods[0].op && m.v === mods[0].v)) add(t.fx[group], pct(pctOf(mods[0], mods[0].v)), cond);
      else mods.forEach((m) => add(put(t.fx[group + "Type"], { t: t.dmgOf[m.a.split(".")[1]] }), pct(pctOf(m, m.v)), cond));
    }
    for (const m of e.mods) {
      const label = { heal: t.fx.heal, "heal.taken": t.fx.healTaken, hp: t.fx.hp, shield: t.fx.shield, vamp: t.fx.vamp }[m.a];
      if (!label) continue;
      if (m.a === "vamp") add(label, fmtNum(m.v * 100) + "%", cond);
      else if (m.op === "add") add(label, Array.isArray(m.v) ? `+${fmtInt(m.v[0])} – ${fmtInt(m.v[m.v.length - 1])}` : signed(m.v, 0), cond || (Array.isArray(m.v) ? t.levels : ""));
      else add(label, pct(pctOf(m, m.v)), cond);
    }
    if (e.tags.includes("near")) add(t.fx.near, pct((R.range - 1) * 100), cond);
    if (e.tags.includes("far")) add(t.fx.far, pct((R.range - 1) * 100), cond);
    if (e.tags.includes("berserk")) add(t.fx.berserk, pct((R.berserk - 1) * 100), put(t.cond.lowHp, { n: fmtNum(R.berserkBelow * 100) }));
    if (e.tags.includes("invincible")) add(t.fx.invincible, "−100%", cond);
  }
  for (const m of (W.cards[c.key] || [])[q - 1] || [])
    add(t.fx[m.a], pct(pctOf(m, m.v)), m.when === "lowHp" ? put(t.cond.lowHp, { n: 20 }) : m.when === "actives" ? put(t.cond.actives, { s: R.timed[0].on }) : m.one ? t.cond.one : "");
  return out;
}

/** Cards whose extra copies change nothing in the numbers. */
const flatCopies = (c) => {
  if (c.maxQ < 2) return false;
  const [a, b] = [1, c.maxQ].map((q) => JSON.stringify(cardLines(c, q)));
  return a === b && a !== "[]";
};

function wikiCardTip(c, q) {
  const t = X();
  let html = `<b style="color:${cardColor(c)}">${esc(nm(c.name))}</b> <span class="m">· ${esc(nm(c.kindName))}${c.maxQ > 1 ? ` · ${q}/${c.maxQ}` : ""}${c.shop && c.price ? ` · ${fmtInt(c.price)} ${t.credits}` : ""}</span><br>${esc(c.text[S.lang][q - 1])}`;
  for (const l of cardLines(c, q)) html += `<br><span class="m">${esc(l.label)}</span> <span class="g">${esc(l.text)}</span>${l.cond ? ` <span class="m">(${esc(l.cond)})</span>` : ""}`;
  return html;
}

// ------------------------------------------------------------------ the page around them

function readJson(k) {
  try {
    const o = JSON.parse(localStorage.getItem(k) || "{}");
    return o && typeof o === "object" ? o : {};
  } catch (e) {
    return {};
  }
}
/** The language is shared with the other pages; nothing else of theirs is touched. */
function setLang(lang) {
  S.lang = lang;
  localStorage.setItem("sv_matrix", JSON.stringify(Object.assign(readJson("sv_matrix"), { lang })));
}

/** The encyclopedia's own settings: the hero on screen, levels, and the cards and masteries of each hero. */
const HS = (() => {
  const o = readJson("sv_heroes");
  const obj = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
  const hs = { hero: HERO[o.hero] ? o.hero : D.heroes[0].key, level: clamp(Math.round(+o.level) || 10, 1, D.maxLevel), sl: clamp(Math.round(+o.sl) || 3, 1, 5), fight: +o.fight || 30, vs: (Array.isArray(o.vs) ? o.vs : []).filter((k) => HERO[k]).slice(0, 3), cards: {}, mast: {}, sit: Object.assign({}, obj(o.sit)) };
  for (const h of HEROES) {
    const cards = obj(o.cards)[h.key];
    hs.cards[h.key] = (Array.isArray(cards) ? cards : []).filter((x) => Array.isArray(x) && CARD[x[0]]).map(([k, q]) => [k, clamp(Math.round(+q) || 1, 1, CARD[k].maxQ)]);
    const m = obj(o.mast)[h.key];
    hs.mast[h.key] = [0, 1, 2].map((i) => (Array.isArray(m) && (m[i] === 0 || m[i] === 1) ? m[i] : null));
  }
  return hs;
})();
const saveHS = () => localStorage.setItem("sv_heroes", JSON.stringify(HS));
const isArtifact = (k) => CARD[k].kind === "survival";
/** Places taken: passive, active (artifacts have no place in the shop). */
const taken = (cards) => [cards.filter(([k]) => !isActive(k) && !isArtifact(k)).length, cards.filter(([k]) => isActive(k)).length];
const roomFor = (cards, k) => isArtifact(k) || taken(cards)[isActive(k) ? 1 : 0] < PLACES[isActive(k) ? "active" : "passive"];

function wikiTexts(page) {
  const t = X();
  document.documentElement.lang = S.lang === "pt" ? "pt-BR" : "en";
  document.title = t[page + "Title"];
  document.querySelectorAll("[data-w]").forEach((el) => (el.textContent = t[el.dataset.w]));
  document.querySelectorAll("[data-t]").forEach((el) => (el.textContent = T()[el.dataset.t]));
  document.querySelectorAll(".lang button").forEach((b) => b.classList.toggle("on", b.dataset.lang === S.lang));
}

function showTip(html, e, sheet) {
  const box = $("tip");
  if (!html) return void (box.style.display = "none");
  box.innerHTML = html;
  box.style.display = "block";
  box.classList.toggle("sheet", !!sheet);
  if (sheet) return void (box.style.left = box.style.top = "");
  box.style.left = Math.max(8, Math.min(e.clientX + 14, window.innerWidth - box.offsetWidth - 8)) + "px";
  box.style.top = Math.max(8, Math.min(e.clientY + 14, window.innerHeight - box.offsetHeight - 8)) + "px";
}

/** Damage a hero has dealt by second t: its fight against the core; past its end, at its average pace. */
function dealtBy(r, t) {
  const c = r.curve;
  if (!c.length || t <= 0) return 0;
  if (t >= r.last) return r.dealt + (r.last > 0 ? ((t - r.last) * r.dealt) / r.last : 0);
  let lo = 0,
    hi = c.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (c[mid][0] <= t) lo = mid;
    else hi = mid - 1;
  }
  return c[lo][0] <= t ? c[lo][1] : 0;
}

/** A line at the bottom of the screen for a few seconds. */
function note(text) {
  document.querySelectorAll(".toast").forEach((x) => x.remove());
  const el = document.createElement("div");
  el.className = "toast";
  el.setAttribute("role", "status");
  el.textContent = text;
  // (an open window covers the rest of the page: the line goes inside it)
  ($("picker").open ? $("picker") : document.body).appendChild(el);
  setTimeout(() => el.remove(), 4000);
}

/** Starts a page: language, tooltips (mouse: follows the pointer; touch: a sheet at the bottom) and the window. */
function startWiki(page, draw, extraTip) {
  const tipOf = (e) => {
    const el = e.target.closest ? e.target.closest("[data-tip]") : null;
    if (extraTip) {
      const html = extraTip(e);
      if (html) return html;
    }
    return el ? (el.dataset.tip === "card" ? wikiCardTip(CARD[el.dataset.key], +el.dataset.q || 1) : esc(el.dataset.text)) : null;
  };
  document.querySelectorAll(".lang button").forEach(
    (b) =>
      (b.onclick = () => {
        setLang(b.dataset.lang);
        wikiTexts(page);
        draw();
      })
  );
  const noHover = matchMedia("(hover: none)");
  let touch = noHover.matches;
  document.addEventListener("pointerdown", (e) => (touch = e.pointerType !== "mouse" || noHover.matches), true);
  document.addEventListener("mousemove", (e) => {
    if (!touch) showTip(tipOf(e), e);
  });
  document.addEventListener("click", (e) => {
    if (!touch) return;
    if (e.target.closest("button, input, select, label, summary, a")) return showTip(null);
    showTip(tipOf(e), e, true);
  });
  const dlg = $("picker");
  let down = null;
  dlg.addEventListener("pointerdown", (e) => (down = e.target));
  dlg.addEventListener("click", (e) => {
    if (e.target === dlg && down === dlg) dlg.close();
  });
  // a modal covers the rest of the page: the detail box moves inside it while it is open
  dlg.addEventListener("close", () => {
    document.body.appendChild($("tip"));
    showTip(null);
    dlg.innerHTML = "";
  });
  wikiTexts(page);
  draw();
}
