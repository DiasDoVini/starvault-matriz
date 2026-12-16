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
  weak: "#c98a8a",
  blind: "#e8e0a0",
};

const DTEXT = {
  pt: {
    brand: "DUELO",
    title: "StarVault — Duelo",
    lead: "Dois personagens lutando no relógio. Diga o quanto cada um acerta, como usa o ataque primário e quando usa cada habilidade; a página simula centenas de lutas e mostra quem costuma vencer.",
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
    plan: "Estratégia",
    planHint: "Cada card é uma habilidade: ela sai quando a recarga deixa e as condições valem. Se duas puderem sair juntas, vai a que está mais acima.",
    resetPlan: "estratégia padrão",
    aim: "Chance de acertar",
    aimHint: "O estado do alvo muda essa chance: lento, parado, veloz… (veja “Regras de acerto” em Luta).",
    aimP: "Ataque primário",
    aimA: "Habilidades",
    mixHint: "Quanto do tempo atacando vai para cada forma",
    reach: "usar até",
    reachAny: "∞",
    outOfReach: "não alcança a {d} m",
    noForm: "Nenhuma forma do ataque primário alcança a {d} m: este lutador não ataca.",
    pellets: "a {d} m, ~{p}% dos projéteis acertam (estimativa)",
    proc: "Disparar sempre que o atordoamento estiver pronto (a cada {s} s), mesmo com 0% do tempo",
    procNeeds: "Com a maestria “{m}” (nível 15), atordoa a cada {s} s",
    when: "quando",
    then: "usar",
    and: "e",
    or: "ou",
    ready: "assim que estiver pronta",
    addCond: "+ condição",
    addAnd: "+ e",
    addOr: "+ ou",
    removeCond: "tirar condição",
    condTitle: "Usar {l} quando…",
    condHint: "Escolha uma; os valores podem ser mudados depois, no próprio card.",
    cats: { foe: "Sobre o rival", me: "Sobre este lutador", fight: "Sobre a luta" },
    never: "o rival não usa nada assim nesta luta",
    neverMe: "este lutador não usa isso nesta luta",
    stay: "O rival fica na área por",
    stayOf: "s, de {n} s",
    stayHint: "Atordoado ou imobilizado, ele não sai: esse tempo não é descontado.",
    throwAt: "Jogar",
    throwMe: "aos próprios pés (proteger)",
    throwFoe: "no rival (deixar lento)",
    guardHint: "Espera a hora certa: protege por {s} s quando a habilidade do rival chega.",
    cond: {
      foeUses: "rival usou {a} há até {s} s",
      foeCd: "{a} do rival em recarga",
      foeHas: "rival {not} {st}",
      foeHp: "vida do rival {op} {v} %",
      meHp: "minha vida {op} {v} %",
      meHas: "eu {not} {st}",
      meUsed: "usei {a} há até {s} s",
      time: "luta {op} {v} s",
      dist: "distância {op} {v} m",
    },
    ops: { hp: ["abaixo de", "acima de"], time: ["antes de", "depois de"], dist: ["até", "a partir de"] },
    isFoe: ["está", "não está"],
    isMe: ["estou", "não estou"],
    any: "qualquer habilidade",
    control: "algo que atordoa, silencia ou prende",
    sts: { cantAct: "atordoado ou congelado", still: "sem poder sair do lugar", slow: "lento", mute: "silenciado", root: "imobilizado", haste: "veloz", poison: "envenenado", weak: "com ataque reduzido", blind: "cego", invincible: "invencível", controlImmune: "imune a controle", invisible: "invisível" },
    rulesT: "Regras de acerto e reação",
    rulesHint: "Números escolhidos para esta simulação, não do jogo. Mude como achar mais real.",
    rSlow: "Alvo lento: acerto +",
    rStill: "Alvo atordoado, congelado ou imobilizado: acerto mínimo",
    rHaste: "Alvo veloz: acerto −",
    rBlind: "Atacante cego: acerto −",
    rReact: "Tempo de reação a uma habilidade do rival",
    ptsU: "pontos",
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
    winsOf: "{name} vence {p}% das lutas",
    even: "Luta equilibrada: {a}% × {b}%",
    mostDraw: "Em {p}% das lutas ninguém cai",
    fights: "{n} lutas simuladas",
    winTime: "{name}: vitória típica em {t} s (de {a} a {b} s)",
    winFew: "{name}: vitória típica em {t} s",
    sure: "Nada foi deixado ao acaso nesta configuração: toda luta é igual.",
    shown: "Uma luta típica",
    shownOther: "Outra luta (nº {n})",
    another: "ver outra luta",
    backTypical: "voltar à típica",
    landed: "{p}% acertaram",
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
    footer: "Ferramenta de fã, não oficial. A luta real depende de mira, movimento e alcance; aqui tudo isso vira uma chance de acertar. Itens não entram.",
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
      weak: "Ataque reduzido",
      blind: "Cego",
    },
    // what a kit does, in short
    cDmg: "dano {v}",
    cDmgN: "dano {v}×{n}",
    cDps: "{v}/s",
    cHeal: "cura {v}",
    cHot: "cura {v}/s",
    cShield: "escudo +{v}",
    cMode: "modo de tiro",
    cLocked: "não atira",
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
    eMissed: "{l}: errou",
    eLeaves: "sai da área: {l}",
    eTooLate: "{l}: sem tempo de reagir a {x}",
    eBusy: "{l}: não dá para reagir a {x}, ainda usando outra habilidade",
    bDot: "{l} (dano/s)",
    bHot: "{l} (cura/s)",
    nOnce: "{l}: sem recarga nos dados; usada uma vez",
    hitCol: "Acertos",
    nMissing: "{l}: um efeito sem número nos dados; ignorado",
    nAlways: "Mira, esquiva e cobertura entram só pela chance de acertar; a distância é a mesma durante toda a luta.",
    nGuess: "São estimativas desta página, não números do jogo: as chances de acerto, o tempo de reação, os 3 m do corpo a corpo e a parte dos projéteis da espingarda que acerta a cada distância.",
    cShare: "cura {v}% da vida + escudo/s",
    cWeak: "ataque do rival {v}",
    cRadius: "raio {v} m",
  },
  en: {
    brand: "DUEL",
    title: "StarVault — Duel",
    lead: "Two characters fighting on a clock. Say how often each one hits, how it uses its primary attack and when it uses each ability; the page simulates hundreds of fights and shows who usually wins.",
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
    plan: "Strategy",
    planHint: "Each card is an ability: it goes out when its cooldown allows and its conditions hold. If two could go out together, the higher one does.",
    resetPlan: "default strategy",
    aim: "Chance to hit",
    aimHint: "The target's state changes this chance: slowed, still, hasted… (see “Hit rules” under Fight).",
    aimP: "Primary attack",
    aimA: "Abilities",
    mixHint: "How much of the attacking time goes to each form",
    reach: "use up to",
    reachAny: "∞",
    outOfReach: "does not reach {d} m",
    noForm: "No form of the primary attack reaches {d} m: this fighter does not attack.",
    pellets: "at {d} m, ~{p}% of the pellets hit (estimate)",
    proc: "Fire it whenever its stun is ready (every {s} s), even at 0% of the time",
    procNeeds: "With the “{m}” mastery (level 15), it stuns every {s} s",
    when: "when",
    then: "use",
    and: "and",
    or: "or",
    ready: "as soon as it is ready",
    addCond: "+ condition",
    addAnd: "+ and",
    addOr: "+ or",
    removeCond: "remove condition",
    condTitle: "Use {l} when…",
    condHint: "Pick one; its values can be changed later, on the card itself.",
    cats: { foe: "About the rival", me: "About this fighter", fight: "About the fight" },
    never: "the rival uses nothing like that in this fight",
    neverMe: "this fighter does not use that in this fight",
    stay: "The rival stays in the area for",
    stayOf: "s, of {n} s",
    stayHint: "Stunned or rooted, it cannot leave: that time is not counted.",
    throwAt: "Throw it",
    throwMe: "at one's own feet (protect)",
    throwFoe: "at the rival (slow down)",
    guardHint: "It waits for the right moment: protects for {s} s when the rival's ability arrives.",
    cond: {
      foeUses: "rival used {a} within {s} s",
      foeCd: "rival's {a} on cooldown",
      foeHas: "rival {not} {st}",
      foeHp: "rival's health {op} {v} %",
      meHp: "my health {op} {v} %",
      meHas: "I {not} {st}",
      meUsed: "I used {a} within {s} s",
      time: "fight {op} {v} s",
      dist: "distance {op} {v} m",
    },
    ops: { hp: ["below", "above"], time: ["before", "after"], dist: ["up to", "from"] },
    isFoe: ["is", "is not"],
    isMe: ["am", "am not"],
    any: "any ability",
    control: "something that stuns, mutes or holds",
    sts: { cantAct: "stunned or frozen", still: "unable to move", slow: "slowed", mute: "muted", root: "rooted", haste: "hasted", poison: "poisoned", weak: "with a reduced attack", blind: "blinded", invincible: "invincible", controlImmune: "immune to control", invisible: "invisible" },
    rulesT: "Hit and reaction rules",
    rulesHint: "Numbers chosen for this simulation, not the game's. Change them to what feels right.",
    rSlow: "Slowed target: chance +",
    rStill: "Stunned, frozen or rooted target: least chance",
    rHaste: "Hasted target: chance −",
    rBlind: "Blinded attacker: chance −",
    rReact: "Time to react to a rival's ability",
    ptsU: "points",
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
    winsOf: "{name} wins {p}% of the fights",
    even: "Even fight: {a}% × {b}%",
    mostDraw: "In {p}% of the fights nobody falls",
    fights: "{n} fights simulated",
    winTime: "{name}: typical win in {t} s (from {a} to {b} s)",
    winFew: "{name}: typical win in {t} s",
    sure: "Nothing was left to chance with these settings: every fight is the same.",
    shown: "A typical fight",
    shownOther: "Another fight (no. {n})",
    another: "see another fight",
    backTypical: "back to the typical one",
    landed: "{p}% landed",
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
    footer: "Fan-made, unofficial tool. A real fight depends on aim, movement and range; here all of that becomes a chance to hit. Items are not included.",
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
      weak: "Attack reduced",
      blind: "Blinded",
    },
    cDmg: "damage {v}",
    cDmgN: "damage {v}×{n}",
    cDps: "{v}/s",
    cHeal: "heal {v}",
    cHot: "heal {v}/s",
    cShield: "shield +{v}",
    cMode: "fire mode",
    cLocked: "can't shoot",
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
    eMissed: "{l}: missed",
    eLeaves: "leaves the area: {l}",
    eTooLate: "{l}: no time to react to {x}",
    eBusy: "{l}: cannot react to {x}, still using another ability",
    bDot: "{l} (dmg/s)",
    bHot: "{l} (heal/s)",
    nOnce: "{l}: no cooldown in the data; used once",
    hitCol: "Landed",
    nMissing: "{l}: an effect with no number in the data; skipped",
    nAlways: "Aim, dodging and cover only count through the chance to hit; the distance is the same for the whole fight.",
    nGuess: "These are estimates of this page, not the game's numbers: the chances to hit, the reaction time, the 3 m of melee attacks and the share of the shotgun's pellets that hits at each distance.",
    cShare: "heal {v}% of health + shield/s",
    cWeak: "rival's attack {v}",
    cRadius: "radius {v} m",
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
  const wanted = hk.skills.map((k, i) => ["s" + i, k]).filter(([, k]) => !(k.more && k.more.variant));
  for (const [k] of side.cards) if (K.cards[k]) wanted.push(["c:" + k, K.cards[k]]);
  side.plan = (side.plan || []).filter((p) => wanted.some(([key]) => key === p.key));
  for (const [key, kit] of wanted) {
    if (!side.plan.some((p) => p.key === key)) side.plan.push(defaultUse(key, kit));
  }
  for (const p of side.plan) {
    // a plan saved by the page's first version: "with health below" was its only condition
    if (!Array.isArray(p.when)) p.when = p.low != null ? [[{ k: "meHp", op: "<", v: Math.round(p.low * 100) }]] : [];
    delete p.low;
    p.when = p.when.map((g) => (Array.isArray(g) ? g.filter((c) => c && CONDS[c.k]) : [])).filter((g) => g.length);
  }
  if (!side.acc) side.acc = { p: ACC.p, a: ACC.a };
  side.acc.p = clamp(+side.acc.p || 0, 0, 100);
  side.acc.a = clamp(+side.acc.a || 0, 0, 100);
  if (side.mix == null) side.mix = side.hero === "marte" ? 50 : 0;
  if (!side.reach || typeof side.reach !== "object") side.reach = {};
  if (side.proc == null) side.proc = true;
  return side;
}

/** Chance to hit a fighter starts with, in % (a choice of this page, not a number of the game). */
const ACC = { p: 70, a: 80 };
/** What being slow, still, fast or blinded does to the chance, in points, and how long a fighter takes to react. */
const RULES = { slow: 20, still: 95, haste: 10, blind: 50, react: 0.2 };
/** Metres a melee form of the primary attack reaches (an estimate: the data has no number). */
const MELEE = { "apex-9": [null, 3], caleo: [null, 3], marte: [3, null] };
/** Conditions of use: what each one starts with. */
const CONDS = {
  foeUses: { cat: "foe", a: "any", s: 3 },
  foeCd: { cat: "foe", a: "s2" },
  foeHas: { cat: "foe", st: "cantAct", not: false },
  foeHp: { cat: "foe", op: "<", v: 40 },
  meHp: { cat: "me", op: "<", v: 50 },
  meHas: { cat: "me", st: "slow", not: false },
  meUsed: { cat: "me", a: "s2", s: 4 },
  time: { cat: "fight", op: ">", v: 5 },
  dist: { cat: "fight", op: "<", v: 10 },
};

/** How an ability or card is used until told otherwise. */
function defaultUse(key, kit) {
  const p = { key, on: kit.use !== "never", when: [] };
  if (kit.use === "low") p.when = [[{ k: "meHp", op: "<", v: Math.round((kit.low ?? 0.5) * 100) }]];
  // thrown at one's own feet against an ability that would stop the fighter
  if (kit.more && kit.more.feet) Object.assign(p, { aim: "me", when: [[{ k: "foeUses", a: "control", s: 3 }]] });
  return p;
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
      return { do: "dot", dps, dur, type: a.type, tick: Math.max(a.tick ?? 1, 0.05), delay: Math.max(n(a.delay) ?? 0, 0), zone: !!a.zone, homing: !!a.homing, poison: !!a.poison };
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
function prepareKit(kit, sl, hl, hero, label, own, notes, live) {
  const acts = [];
  const more = (live && kit.more) || null;
  for (const a of kit.acts) {
    let x = resolve(a, sl, hl, hero, own);
    // a heal that is a share of one's own health + shield
    if (!x && more && more.healShare && a.do === "hot") x = { do: "hot", share: lv(more.healShare, sl), hps: 0, dur: kn(a.dur, sl, hl), me: a.me };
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
  if (more) {
    if (more.weaken) acts.push({ do: "status", st: "weak", dur: more.weakenFor, val: lv(more.weaken, sl), me: false });
    if (more.blind) acts.push({ do: "status", st: "blind", dur: Math.max(...acts.map((a) => a.dur || 0)), me: false });
    for (const a of acts) {
      if (a.do === "dot" && "zone" in more) a.zone = true;
      if (more.poison && (a.do === "dot" || a.do === "effect")) a.poison = true;
    }
  }
  return {
    more,
    sl,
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
  const live = !!cfg.live;
  const skills = hk.skills.map((kit) => prepareKit(kit, sl, hl, hero, nm(kit.name), own, live && kit.more && kit.more.variant ? null : notes, live));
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
        if (kit && CARD[key]) pr = prepareKit(kit, copies, hl, null, nm(CARD[key].name), false, notes, live);
      }
      if (!pr) continue;
      // (the reference fight knows one condition: "with health below")
      const below = (p.when || []).length === 1 && p.when[0].length === 1 && p.when[0][0].k === "meHp" ? p.when[0][0].v / 100 : null;
      pr.low = live ? null : (p.low ?? below);
      pr.key = p.key;
      if (live) readyForUse(pr, p);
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
  const out = { items, skills, interval, fire, energy, primaryMult, permanent, value: hero.values[row.value], hero };
  if (live) out.forms = primaryForms(side, out, cfg.dist);
  return out;
}

/** States that stop a fighter or its abilities: what "an ability of control" means in a condition. */
const HARD = ["stun", "freeze", "mute", "root", "disarm"];

/** What the plan says about one ability: when, where it is thrown, how long the rival stays in its area. */
function readyForUse(pr, p) {
  const m = pr.more || {};
  pr.when = p.when || [];
  pr.feet = m.feet ? { immune: lv(m.feet.immune, pr.sl), radius: lv(m.feet.radius, pr.sl), me: p.aim !== "foe" } : null;
  pr.zoned = pr.acts.some((a) => a.do === "dot" && a.zone && !a.homing) || !!m.zoneStates;
  // an area that only holds and mutes is taken in full unless told otherwise
  pr.stay = pr.zoned ? (p.stay !== undefined ? p.stay : m.zoneStates ? null : 2) : null;
  pr.sure = "zone" in m;
  pr.hard = pr.acts.some((a) => !a.me && ((a.do === "status" && HARD.includes(a.st)) || (a.do === "effect" && K.effects[a.fx].states.some((x) => HARD.includes(x)))));
  // seconds of protection it gives its user: used against something, it waits for the right moment
  pr.guard = pr.feet && pr.feet.me ? pr.feet.immune : Math.max(0, ...pr.acts.filter((a) => a.me && a.do === "status" && ["invincible", "controlImmune", "freeze"].includes(a.st)).map((a) => a.dur));
  if (pr.feet && pr.feet.me) pr.aims = false;
  return pr;
}

/** Share of the shotgun's rays that meet a fighter (about 1 m² seen from the front) at d metres: the rays open in a
 *  cone of 20° to each side; at least one of its 20 rays. */
const pelletShare = (d) => clamp(1 / (Math.PI * Math.pow(Math.max(d, 0.1) * Math.tan(Math.PI / 9), 2)), 0.05, 1);

/** The ways a hero has of making its primary attack, with pace, damage, reach and share of the time. */
function primaryForms(side, p, dist) {
  const hero = p.hero,
    sl = clamp(side.sl, 1, 5),
    hl = side.level;
  const main = mainRow(hero);
  const changes = [];
  side.mast.forEach((pick, pair) => {
    const m = pick != null && side.level >= 5 * (pair + 1) && hero.masteries[pair] && hero.masteries[pair][pick];
    if (m) changes.push(...m.fx.filter((f) => f.k === "mul"));
  });
  const forms = [];
  const rows = hero.rows.filter((r) => r.slot === 0).sort((a, b) => (b === main) - (a === main));
  for (const row of rows) {
    const v = hero.values[row.value];
    if (row === main) {
      forms.push({ name: row.name, base: valBase(v, sl, hl) * p.primaryMult, type: v.type, bow: !!v.bow, every: p.interval, fire: p.fire, energy: p.energy, procs: [] });
      continue;
    }
    const at = `rows.${hero.rows.indexOf(row)}.every`;
    const every = Math.max(changes.filter((f) => f.path === at).reduce((x, f) => x * f.v, row.every[sl - 1] ?? 1), 0.05);
    forms.push({ name: row.name, base: valBase(v, sl, hl), type: v.type, bow: false, every, fire: every, energy: row.energy ? row.energy.slice() : null, procs: [] });
  }
  (K.heroes[side.hero] || { skills: [] }).skills.forEach((kit, i) => {
    if (!kit.more || !kit.more.variant) return;
    const sk = p.skills[i];
    const mode = sk.acts.find((a) => a.do === "mode");
    if (!mode || mode.damage == null) return;
    const share = kit.more.range ? pelletShare(dist) : 1;
    const every = mode.interval ?? p.interval;
    forms.push({ name: kit.name, base: mode.damage * share, share, type: mode.type || p.value.type, bow: false, every, fire: every, energy: null, procs: sk.acts.filter((a) => a.do === "status"), procEvery: kit.more.procEvery || 0, range: kit.more.range ? lv(kit.more.range, sl) : null });
  });
  const mix = clamp(side.mix ?? 0, 0, 100);
  forms.forEach((f, k) => {
    f.k = k;
    f.weight = forms.length < 2 ? 100 : k === 0 ? 100 - mix : k === 1 ? mix : 0;
    f.usual = (MELEE[side.hero] || [])[k] ?? f.range ?? null;
    const own = (side.reach || {})[k];
    f.reach = own === undefined ? f.usual : own;
    f.inReach = f.reach == null || dist <= f.reach;
    f.first = side.proc !== false && f.procs.length > 0;
  });
  return forms;
}

/** Oblivion's blast when its holder falls: full up to 7.5 m, down to 0.3× at 15 m, nothing beyond. */
function oblivionMult(d) {
  const o = K.oblivion;
  if (d > o.reach) return 0;
  if (d <= o.full) return 1;
  return clamp(o.least + (1 - o.least) * (1 - (d - o.full) / (o.reach - o.full)), 0, 1);
}

const SPOKEN = { put, fmtInt: (v) => fmtInt(v), fmtNum: (v, d) => fmtNum(v, d) };
const SILENT = { put: () => "", fmtInt: () => "", fmtNum: () => "" };

/** Numbers in [0, 1) that are always the same for a seed. */
function dice(seed) {
  let a = Math.imul(seed, 0x9e3779b1) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

/** The duel: sides = [{hero, level, sl, hp (0–1), cards, mast, plan}, …], cfg = {dist, maxTime, abilities, web}.
 *  cfg.live = the rules of the page's fight: {rules, seed, quiet, shared}. Attacks may miss, states change the chance
 *  to hit, abilities follow conditions, areas can be left. Without it every attack lands (the reference). */
function simulate(sides, cfg) {
  const live = cfg.live || null;
  const quiet = !!live && !!live.quiet;
  const rules = live ? live.rules : null;
  const { put, fmtInt, fmtNum } = quiet ? SILENT : SPOKEN;
  const t_ = X();
  const shared = live && live.shared;
  const notes = shared && shared.notes ? shared.notes.slice() : [];
  const prep = shared && shared.prep ? shared.prep : [prepare(sides[0], cfg, notes), prepare(sides[1], cfg, notes)];
  if (shared && !shared.prep) {
    shared.prep = prep;
    shared.notes = notes.slice();
    shared.cache = [new Map(), new Map()];
  }
  const rand = live ? dice(live.seed || 1) : null;
  const names = sides.map((s) => nm(HERO[s.hero].name));
  const rep = { winner: null, time: 0, series: [[], []], maxPool: [0, 0], bands: [], events: [], sources: [[], []], dealt: [0, 0], healed: [0, 0], hits: [0, 0], missed: [0, 0], rolled: false, interval: [0, 0], both: false, notes };
  // the cards the fight does not play itself (the active ones only count when the plan uses them)
  const passive = sides.map((s) => s.cards.filter(([k]) => CARD[k] && CARD[k].kind !== "active"));
  const fs = [null, null];
  const cache = shared ? shared.cache : [new Map(), new Map()];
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
    const forms = prep[i].forms || [];
    const used = (f) => f.weight > 0 || f.first;
    rep.sources[i].push({ label: forms.filter(used).length > 1 ? nm(forms[0].name) : t_.primary, uses: 0, damage: 0, heal: 0 });
    const formSrc = forms.map((f, k) => (k > 0 && used(f) ? rep.sources[i].push({ label: nm(f.name), uses: 0, damage: 0, heal: 0 }) - 1 : 0));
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
      formSrc,
      spent: forms.map(() => 0),
      bar: forms.map(() => [1, 0]),
      procAt: 0,
      log: [],
      wake: [],
      flying: [],
      chan: null,
      share() {
        return clamp((this.h + this.s) / this.maxpool, 0, 1);
      },
    };
  }
  const has = (i, st, t) => fs[i].statuses.some((x) => x[0] === st && x[1] > t + EPS);
  const controlled = (i, t) => has(i, "stun", t) || has(i, "freeze", t);
  const event = (t, side, kind, text, use) => {
    if (!quiet && rep.events.length < 4000) rep.events.push({ t, side, kind, text, use });
  };
  const point = (i, t) => quiet || rep.series[i].push([t, Math.max(fs[i].h + fs[i].s, 0)]);
  const still = (i, t) => controlled(i, t) || has(i, "root", t);

  /** Does an attack of side i land now? what = "p" (primary) or "a" (abilities). The rival's states and a blinded
   *  attacker change the chance set for the fighter. */
  function lands(i, what, t) {
    const j = 1 - i;
    let p = sides[i].acc[what];
    if (p > 0) {
      if (still(j, t)) p = Math.max(p, rules.still);
      else {
        if (has(j, "slow", t)) p += rules.slow;
        if (has(j, "haste", t)) p -= rules.haste;
        p = Math.min(p, 100);
      }
      if (has(i, "blind", t)) p -= rules.blind;
    }
    if (p >= 100) return true;
    rep.rolled = true;
    return rand() * 100 < p;
  }

  /** A stun stops what its target was doing: an ability about to go out, or one that only goes on while its user holds
   *  it (a channel). A mute stops some of them too. */
  function breakOff(t, who, st) {
    const f = fs[who];
    const c = f.casting;
    if (c && (st !== "mute" || (prep[who].items[c[0]].more || {}).muteStops)) {
      f.casting = null;
      f.busyUntil = t;
      const u = f.log[f.log.length - 1];
      if (u) u.off = true;
      event(t, who, "cast", put(t_.eInterrupted, { l: prep[who].items[c[0]].label }));
    }
    const h = f.chan;
    if (h && h.until > t + EPS && (st !== "mute" || h.muteStops)) {
      f.chan = null;
      fs[1 - who].dots = fs[1 - who].dots.filter((d) => !d.held);
      f.statuses = f.statuses.filter((x) => !x[3]);
      if (f.mode && f.mode.held) f.mode = null;
      h.bands.forEach((b) => (b.to = Math.min(b.to, t)));
      event(t, who, "cast", put(t_.eInterrupted, { l: h.label }));
    }
  }
  const modeOf = (i, t) => (fs[i].mode && fs[i].mode.until > t + EPS ? fs[i].mode : null);

  function addStatus(t, who, st, dur, label, val, held) {
    if (purgeable(st) && has(who, "controlImmune", t)) return void event(t, who, "state", put(t_.eImmune, { l: label, s: t_.states[st] }));
    const until = t + dur;
    fs[who].statuses.push([st, until, val, held]);
    if (live) {
      if (st === "stun" || st === "freeze" || st === "mute") breakOff(t, who, st);
    } else if (st === "stun" || st === "freeze") {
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
  function hit(t, a, amount, type, src, form) {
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
    if (form) {
      base = form.base;
      ty = form.type;
      bow = form.bow;
    } else if (primary) {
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
    if (primary) v *= (form ? 1 : prep[a].primaryMult) * (mode ? mode.mult : 1) * pull;
    if (live) for (const x of fs[a].statuses) if (x[0] === "weak" && x[1] > t + EPS) v *= x[2];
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
  function applyActs(t, i, item, src, pick, missed) {
    const j = 1 - i;
    const held = !!(live && item.more && item.more.channel);
    const bandsFrom = rep.bands.length;
    if (held) fs[i].chan = { until: t + Math.max(...item.acts.filter((a) => a.do === "dot").map((a) => a.dur)), label: item.label, muteStops: !!item.more.muteStops, bands: [] };
    for (const a of item.acts) {
      if (!pick(a)) continue;
      const to = a.me ? i : j;
      // a use that missed still does what it does to its user, and leaves its area on the ground
      if (missed && onUse(a)) continue;
      if (a.do === "damage") {
        // several hits in a row: each one may land or not
        const each = !!live && a.hits > 1 && !item.nextHit;
        const first = a.delay > EPS ? 0 : 1;
        for (let k = first; k < a.hits; k++) fs[i].pending.push([t + a.delay + a.every * k, a.amount, a.type, src, each]);
        if (first === 1 && (!each || lands(i, "a", t)) && hit(t, i, a.amount, a.type, src)) return true;
      } else if (a.do === "dot") {
        const start = t + a.delay;
        const band = { side: j, label: put(t_.bDot, { l: item.label }), st: null, from: start, to: start + a.dur };
        const stay = live && a.zone && !a.homing ? (item.stay ?? null) : null;
        if (stay != null && stay <= EPS) continue;
        fs[j].dots.push({ dps: a.dps, type: a.type, until: start + a.dur, next: start + a.tick, tick: a.tick, src, stay, held, poison: a.poison, band, label: item.label });
        rep.bands.push(band);
      } else if (a.do === "heal") heal(t, i, to, a.amount, src);
      else if (a.do === "hot") {
        fs[to].hots.push({ hps: a.share ? a.share * (fs[to].maxH + fs[to].maxS) : a.hps, until: t + a.dur, next: t + 1, src, healer: i });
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
        fs[to].effects.push([a.fx, a.level, until, !!a.poison]);
        // the states the effect brings; a band for the effect only when it is not already drawn as a state
        let asState = a.dur != null && item.acts.some((x) => x.do === "status" && Math.abs(x.dur - a.dur) < 1e-6);
        for (const st of K.effects[a.fx].states) {
          asState = true;
          if (item.acts.some((x) => x.do === "status" && x.st === st)) continue;
          addStatus(t, to, st, a.dur ?? cfg.maxTime, item.label);
        }
        if (a.dur != null && !asState) rep.bands.push({ side: to, label: item.label, st: null, from: t, to: until });
      } else if (a.do === "status") {
        const dur = live && !a.me && item.more && item.more.zoneStates && item.stay != null ? Math.min(a.dur, item.stay) : a.dur;
        if (dur > EPS) addStatus(t, to, a.st, dur, item.label, a.val, held && a.me);
      } else if (a.do === "mode") {
        fs[i].mode = { until: t + a.dur, interval: a.interval, damage: a.damage, mult: a.mult, type: a.type, held };
        rep.bands.push({ side: i, label: item.label, st: null, from: t, to: t + a.dur });
        if (a.interval != null) fs[i].nextPrimary = Math.min(fs[i].nextPrimary, t + a.interval);
      } else if (a.do === "cleanse") cleanse(t, to, item.label);
    }
    if (held && fs[i].chan) fs[i].chan.bands = rep.bands.slice(bandsFrom).filter((b) => b.side === i || !b.st);
    return false;
  }

  /** The part of an ability that its one roll decides (areas and volleys have their own ways). */
  const onUse = (a) => actAims(a) && !(a.do === "dot" && a.zone) && !(a.do === "damage" && a.hits > 1);

  function cleanse(t, to, label) {
    const f = fs[to];
    f.statuses = f.statuses.filter((s) => !purgeable(s[0]));
    if (live) {
      f.dots.forEach((d) => d.poison && (d.band.to = Math.min(d.band.to, t)));
      f.dots = f.dots.filter((d) => !d.poison);
      f.effects = f.effects.filter((e) => !e[3]);
    }
    event(t, to, "state", put(t_.eCleanse, { l: label }));
  }

  /** The use of item idx of side i lands. True when the enemy falls. */
  function land(t, i, idx, arrived) {
    const item = prep[i].items[idx];
    const src = fs[i].itemSrc[idx];
    if (live) {
      // a wave on the ground takes its time to get to the rival
      if (!arrived && item.more && item.more.wave) {
        fs[i].flying.push([t + cfg.dist / lv(item.more.wave, item.sl), idx]);
        return false;
      }
      if (item.feet) {
        // everyone in the blast: its user gets rid of the control states and is immune for a moment, the rival slows down
        const near = cfg.dist <= item.feet.radius;
        if (item.feet.me || near) {
          cleanse(t, i, item.label);
          addStatus(t, i, "controlImmune", item.feet.immune, item.label);
        }
        if (item.feet.me && !near) return false;
      }
      if (!item.nextHit) {
        const missed = !item.sure && !(item.feet && item.feet.me) && item.acts.some(onUse) && !lands(i, "a", t);
        if (missed) {
          event(t, i, "cast", put(t_.eMissed, { l: item.label }));
          rep.sources[i][src].miss = (rep.sources[i][src].miss || 0) + 1;
        }
        return applyActs(t, i, item, src, () => true, missed);
      }
    }
    if (item.nextHit) {
      const fell = applyActs(t, i, item, src, (a) => !actAims(a));
      fs[i].armed.push([idx, src]);
      event(t, i, "info", put(t_.eWaits, { l: item.label }));
      return fell;
    }
    return applyActs(t, i, item, src, () => true);
  }

  /** Is fighter i in a state (or a group of them) now? */
  function inState(i, st, t) {
    if (st === "cantAct") return controlled(i, t);
    if (st === "still") return still(i, t);
    if (st === "poison") return fs[i].dots.some((d) => d.poison && d.until > t + EPS);
    return has(i, st, t);
  }

  /** Is the use u (an ability of side j) one of those a condition talks about? */
  const isUse = (j, u, a) => a === "any" || (a === "control" ? prep[j].items[u.idx].hard : prep[j].items[u.idx].key === a);
  /** When a protection goes out so that it is on when the use u lands. */
  const guardAt = (it, u) => Math.max(u.at + rules.react, u.land - it.cast - Math.min(it.guard / 2, 0.2));

  function holds(t, i, it, c) {
    const j = 1 - i;
    switch (c.k) {
      case "foeUses":
        for (const u of fs[j].log) {
          if (!isUse(j, u, c.a)) continue;
          if (it.guard > 0 && !u.off) {
            if (t < guardAt(it, u) - EPS) continue;
            if (t + it.cast <= u.land + EPS) return true;
          }
          // the moment is gone: a protection of an instant is kept for the next time
          if (it.feet && it.feet.me) continue;
          if (t >= u.at + rules.react - EPS && t <= u.at + c.s + EPS) return true;
        }
        return false;
      case "foeCd": {
        const n = prep[j].items.findIndex((x) => x.key === c.a);
        return n >= 0 && fs[j].ready[n] > t + EPS;
      }
      case "foeHas":
        return inState(j, c.st, t) !== !!c.not;
      case "meHas":
        return inState(i, c.st, t) !== !!c.not;
      case "meUsed":
        return fs[i].log.some((u) => isUse(i, u, c.a) && prep[i].items[u.idx] !== it && t <= u.at + c.s + EPS);
      case "meHp":
      case "foeHp": {
        const p = fs[c.k === "meHp" ? i : j].share() * 100;
        return c.op === "<" ? p < c.v : p > c.v;
      }
      case "time":
        return c.op === "<" ? t < c.v - EPS : t >= c.v - EPS;
      case "dist":
        return c.op === "<" ? cfg.dist <= c.v : cfg.dist >= c.v;
    }
    return true;
  }

  /** Side j starts to use its ability idx: the rival may have something waiting for it. */
  function noteUse(t, j, idx) {
    const i = 1 - j;
    const it = prep[j].items[idx];
    const u = { idx, at: t, land: t + it.cast + (it.more && it.more.wave ? cfg.dist / lv(it.more.wave, it.sl) : 0), off: false };
    fs[j].log.push(u);
    prep[i].items.forEach((x, n) => {
      if (!x.when.some((g) => g.some((c) => c.k === "foeUses" && isUse(j, u, c.a)))) return;
      fs[i].wake.push(t + rules.react);
      if (x.guard > 0) fs[i].wake.push(guardAt(x, u));
      if (x.feet && x.feet.me && fs[i].ready[n] <= t + EPS) {
        if (guardAt(x, u) + x.cast > u.land + EPS) event(t, i, "info", put(t_.eTooLate, { l: x.label, x: it.label }));
        else if (fs[i].busyUntil + x.cast > u.land + EPS) event(t, i, "info", put(t_.eBusy, { l: x.label, x: it.label }));
      }
    });
  }

  /** The form of the primary attack fighter i uses now: the one furthest behind its share of the time, among those
   *  that reach the rival and have shots ready. Returns the form, or the second to look again. */
  function pickForm(t, i) {
    const f = fs[i];
    const forms = prep[i].forms;
    const special = forms.find((x) => x.first && x.inReach);
    if (special && f.procAt <= t + EPS && !controlled(1 - i, t) && !has(1 - i, "controlImmune", t) && !has(1 - i, "invincible", t)) return special;
    let again = special ? Math.max(f.procAt, t + 0.25) : Infinity;
    const order = forms.filter((x) => x.weight > 0 && x.inReach).sort((a, b) => f.spent[a.k] / a.weight - f.spent[b.k] / b.weight);
    for (const x of order) {
      if (!x.energy) return x;
      const [cost, regen] = x.energy;
      const bar = f.bar[x.k];
      bar[0] = Math.min(1, bar[0] + regen * (t - bar[1]));
      bar[1] = t;
      const need = cost * x.fire;
      if (bar[0] + 1e-9 >= need) return x;
      again = Math.min(again, t + Math.max((need - bar[0]) / Math.max(regen, 1e-6), 0.01));
    }
    return again;
  }

  /** One primary attack of side i, in one of its forms or with a weapon mode on. True when the enemy falls. */
  function shoot(t, i, form, src) {
    if (!lands(i, "p", t)) {
      rep.missed[i]++;
      const s = rep.sources[i][src];
      s.miss = (s.miss || 0) + 1;
      event(t, i, "hit", put(t_.eMissed, { l: s.label }));
      return false;
    }
    if (hit(t, i, null, null, src, form)) return true;
    if (form && form.procs.length && fs[i].procAt <= t + EPS) {
      fs[i].procAt = t + form.procEvery;
      for (const a of form.procs) addStatus(t, 1 - i, a.st, a.dur, rep.sources[i][src].label, a.val);
    }
    return false;
  }

  function castable(t, i, idx) {
    const f = fs[i],
      it = prep[i].items[idx];
    if (f.ready[idx] > t + EPS || f.casting || f.busyUntil > t + EPS) return false;
    if (controlled(i, t) || has(i, "mute", t)) return false;
    if (it.low != null && f.share() >= it.low) return false;
    if (live && it.when.length && !it.when.some((g) => g.every((c) => holds(t, i, it, c)))) return false;
    if (it.aims && has(1 - i, "invisible", t)) return false;
    // an ability in course that locks the weapon (artillery, Static Storm): no other weapon mode until it ends
    if (f.mode && f.mode.until > t + EPS && f.mode.mult <= 0 && it.acts.some((a) => a.do === "mode")) return false;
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

  // conditions on the fight's clock
  if (live) prep.forEach((p, i) => p.items.forEach((it) => it.when.forEach((g) => g.forEach((c) => c.k === "time" && c.op === ">" && fs[i].wake.push(c.v)))));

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
      if (live && f.flying.length) {
        const here = f.flying.filter((x) => x[0] <= t + EPS);
        f.flying = f.flying.filter((x) => x[0] > t + EPS);
        for (const [, idx] of here) if (land(t, i, idx, true)) return end(i, t);
      }
      const due = f.pending.filter((p) => p[0] <= t + EPS);
      f.pending = f.pending.filter((p) => p[0] > t + EPS);
      for (const [, amount, type, src, each] of due) if ((!each || lands(i, "a", t)) && hit(t, i, amount, type, src)) return end(i, t);
      // damage over time standing on side i, dealt by the other side
      const ticks = [];
      for (const d of f.dots) {
        while (d.next <= t + EPS && d.next <= d.until + EPS) {
          let secs = d.tick;
          // an area on the ground: the rival walks out after some seconds, unless something holds it there
          if (d.stay != null && !still(i, d.next - d.tick)) {
            secs = Math.min(d.tick, d.stay);
            d.stay -= secs;
            if (d.stay <= EPS) {
              const out = d.next - d.tick + secs;
              if (d.until > out + EPS) event(t, i, "state", put(t_.eLeaves, { l: d.label }));
              d.until = Math.min(d.until, d.next);
              d.band.to = Math.min(d.band.to, out);
            }
          }
          ticks.push([d.dps * secs, d.type, d.src]);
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
        event(t, i, "cast", put(t_.eUses, { l: it.label }), true);
        if (live) noteUse(t, i, idx);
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
      if (live && own && !(mode && mode.damage != null)) {
        const x = pickForm(t, i);
        if (typeof x === "number") {
          f.nextPrimary = x;
          continue;
        }
        if (x.energy) f.bar[x.k][0] -= x.energy[0] * x.fire;
        f.spent[x.k] += x.fire;
        f.statuses = f.statuses.filter((s) => s[0] !== "invisible");
        f.nextPrimary = t + x.fire;
        rep.sources[i][f.formSrc[x.k]].uses++;
        if (shoot(t, i, x, f.formSrc[x.k])) return end(i, t);
        continue;
      }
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
      if (live ? shoot(t, i, null, 0) : hit(t, i, null, null, 0)) return end(i, t);
    }
    // 3. the next moment something can happen
    let next = Infinity;
    for (const f of fs) {
      const c = [f.nextPrimary, f.busyUntil, ...f.ready, ...f.pending.map((p) => p[0]), ...f.dots.map((d) => d.next), ...f.hots.map((h) => h.next), ...f.statuses.map((s) => s[1]), ...f.effects.map((e) => e[2])];
      if (f.casting) c.push(f.casting[1]);
      if (f.mode) c.push(f.mode.until);
      if (live) {
        for (const x of f.flying) c.push(x[0]);
        if (f.wake.length) {
          f.wake = f.wake.filter((x) => x > t + EPS);
          c.push(...f.wake);
        }
      }
      for (const x of c) if (x > t + EPS && x < next) next = x;
    }
    if (!isFinite(next)) break;
    t = next;
  }
  return finish(null, Math.min(t, cfg.maxTime));
}

/** Many fights with the same settings: how often each side wins, how long it takes, and a typical one in full.
 *  With nothing left to chance a single fight says it all. */
function manyFights(sides, cfg, rules, count) {
  const shared = {};
  const run = (seed, quiet) => simulate(sides, Object.assign({}, cfg, { web: true, live: { rules, seed, quiet, shared } }));
  const first = run(1, true);
  const all = [{ seed: 1, winner: first.winner, time: first.time }];
  if (first.rolled)
    for (let seed = 2; seed <= count; seed++) {
      const r = run(seed, true);
      all.push({ seed, winner: r.winner, time: r.time });
    }
  const wins = [0, 1].map((i) => all.filter((r) => r.winner === i).length);
  const none = all.length - wins[0] - wins[1];
  // the typical fight: the most common outcome, at its middle length
  const top = wins[0] >= wins[1] && wins[0] >= none ? 0 : wins[1] >= none ? 1 : null;
  const lengths = (w) => all.filter((r) => r.winner === w).sort((a, b) => a.time - b.time);
  const part = (list, q) => list[Math.floor((list.length - 1) * q)];
  const times = [0, 1].map((i) => (wins[i] ? [0.1, 0.5, 0.9].map((q) => part(lengths(i), q).time) : null));
  return { count: all.length, wins, none, times, typical: part(lengths(top), 0.5).seed, show: (seed) => run(seed, false) };
}

// ------------------------------------------------------------------ state of the page

const DUEL_DEFAULTS = { dist: 8, maxTime: 120, abil: true, filter: [true, true, true, false], rules: RULES, v: 2 };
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
  if (saved.v !== 2) for (const s of DS.sides) if (s && Array.isArray(s.plan)) s.plan = s.plan.filter((p) => !(p.key === "s0" && s.hero === "caleo"));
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
  DS.rules = Object.assign({}, RULES, DS.rules);
  for (const k of Object.keys(RULES)) DS.rules[k] = clamp(isFinite(+DS.rules[k]) ? +DS.rules[k] : RULES[k], 0, k === "react" ? 3 : 100);
  DS.v = 2;
  if (!Array.isArray(DS.filter) || DS.filter.length !== 4) DS.filter = DUEL_DEFAULTS.filter.slice();
}
const saveDuel = () => localStorage.setItem("sv_duel", JSON.stringify(DS));
const specOf = (s) => ({ hero: s.hero, level: s.level, sl: s.sl, hp: s.hp / 100, cards: s.cards, mast: s.mast, plan: s.plan, acc: s.acc, mix: s.mix, reach: s.reach, proc: s.proc });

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
    else if (a.do === "hot" && a.share) out.push([put(t.cShare, { v: fmtNum(a.share * 100, 1) }) + lasts(a.dur), "#50dc8c"]);
    else if (a.do === "status" && a.st === "weak") out.push([put(t.cWeak, { v: pct(a.val) }) + secs(a.dur), STATE_HEX.weak]);
    else if (a.do === "hot") out.push([put(t.cHot, { v: fmtInt(a.hps) }) + lasts(a.dur) + who, "#50dc8c"]);
    else if (a.do === "shield") out.push([put(t.cShield, { v: fmtInt(a.amount) }) + who, "#50aaff"]);
    else if (a.do === "status") out.push([t.states[a.st] + secs(a.dur), STATE_HEX[a.st]]);
    else if (a.do === "cleanse") out.push([t.cCleanse, STATE_HEX.controlImmune]);
    else if (a.do === "mode" && a.mult <= 0) out.push([t.cLocked + lasts(a.dur), "#98a1bf"]);
    else if (a.do === "mode") out.push([(a.interval != null ? put(t.cModeFast, { x: fmtNum(a.interval, 2) }) : t.cMode) + (a.mult !== 1 && a.damage == null ? ` ×${fmtNum(a.mult, 2)}` : "") + lasts(a.dur), "#f3c55f"]);
    else if (a.do === "effect") {
      const e = K.effects[a.fx];
      // a state the kit also gives by itself is shown once
      for (const st of e.states) if (!p.acts.some((x) => x.do === "status" && x.st === st)) out.push([t.states[st] + secs(a.dur) + who, STATE_HEX[st]]);
      for (const line of fxLines(a.fx, a.level)) out.push([line + secs(a.dur) + (a.me ? "" : t.onRival), "#a99cff"]);
    }
  }
  if (p.more && p.more.feet) out.push([t.cCleanse, STATE_HEX.controlImmune], [t.states.controlImmune + secs(lv(p.more.feet.immune, p.sl)), STATE_HEX.controlImmune], [put(t.cRadius, { v: fmtNum(lv(p.more.feet.radius, p.sl), 1) }), "#98a1bf"]);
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

const LIVE = () => ({ dist: DS.dist, abilities: true, web: true, live: { rules: DS.rules } });

/** One form of the primary attack in words: damage, type and pace. */
function formLine(side, f, row) {
  const t = X();
  let pace;
  if (f.k === 0 && row.stock > 1) pace = put(t.burst, { n: row.stock, g: fmtNum(f.fire, 2), x: fmtNum(f.every, 2) });
  else pace = put(f.k === 0 && row.minimum ? t.least : t.every, { x: fmtNum(f.every, 2) });
  if (f.k === 0 && f.energy && !(row.stock > 1) && f.energy[0] > f.energy[1]) pace += " · " + put(t.energy, { s: fmtNum(1 / (f.energy[0] - f.energy[1]), 1) });
  return `${esc(nm(D.types[f.type].name))} · ${put(t.cDmg, { v: fmtInt(f.base) })} · ${esc(pace)}`;
}

/** The primary attack: its forms, how much each is used and how far it reaches. */
function primaryHtml(side, p) {
  const t = X();
  const row = mainRow(p.hero);
  const d = fmtNum(DS.dist, 0);
  if (p.forms.length < 2) return `<p class="pline"><b>${esc(nm(row.name))}</b> <span class="m">· ${formLine(side, p.forms[0], row)}</span></p>`;
  const [a, b] = p.forms;
  let html = `<div class="mix"><span><b>${esc(nm(a.name))}</b> <output data-mix="0">${100 - side.mix}%</output></span><input type="range" data-k="mix" min="0" max="100" step="5" value="${side.mix}" style="--p:${side.mix}%" aria-label="${esc(t.mixHint)}"><span><output data-mix="1">${side.mix}%</output> <b>${esc(nm(b.name))}</b></span></div><p class="hint">${t.mixHint}</p>`;
  for (const f of p.forms) {
    html += `<div class="form${f.inReach ? "" : " far"}"><div><b>${esc(nm(f.name))}</b> <span class="m">· ${formLine(side, f, row)}</span>`;
    if (f.share) html += `<br><span class="m">${put(t.pellets, { d, p: fmtNum(f.share * 100, 0) })}</span>`;
    if (!f.inReach) html += ` <span class="warn">${put(t.outOfReach, { d })}</span>`;
    html += `</div><label class="reach">${t.reach} <input type="number" data-act="reach" data-f="${f.k}" min="0" max="60" step="1" value="${f.reach == null ? "" : fmtPlain(f.reach)}" placeholder="${t.reachAny}"> m</label></div>`;
    if (f.procEvery) {
      const kit = K.heroes[side.hero];
      const tier = kit.masteries.findIndex((pair) => pair.some((o) => o.some((c) => c.c === "add" && c.act.st === "stun" && kit.skills[c.slot].more && kit.skills[c.slot].more.variant)));
      const opt = tier < 0 ? -1 : kit.masteries[tier].findIndex((o) => o.some((c) => c.c === "add" && c.act.st === "stun"));
      if (f.procs.length) html += `<label class="check mini"><input type="checkbox" data-act="proc" ${side.proc ? "checked" : ""}><span>${put(t.proc, { s: fmtNum(f.procEvery, 0) })}</span></label>`;
      else if (tier >= 0) html += `<p class="hint">${esc(put(t.procNeeds, { m: nm(p.hero.masteries[tier][opt].name), s: fmtNum(f.procEvery, 0) }))}</p>`;
    }
  }
  if (!p.forms.some((f) => f.inReach && (f.weight > 0 || f.first))) html += `<p class="warn">${put(t.noForm, { d })}</p>`;
  return html;
}
const fmtPlain = (v) => String(Math.round(v * 100) / 100);

/** The abilities of a side a condition can name: [key, name]. */
function namedUses(i, except) {
  const side = DS.sides[i];
  return side.plan
    .filter((p) => p.key !== except)
    .map((p) => [p, kitOfKey(side, p.key)])
    .filter(([, kit]) => kit && kit.acts.length)
    .map(([p, kit]) => [p.key, p.key[0] === "c" ? nm(CARD[p.key.slice(2)].name) : nm(kit.name)]);
}

/** The choices a word of a condition has: [value, text]. */
function condChoices(i, key, c, word) {
  const t = X();
  if (word === "a") {
    if (c.k === "meUsed") return namedUses(i, key);
    const list = namedUses(1 - i);
    return c.k === "foeUses" ? [["any", t.any], ["control", t.control], ...list] : list;
  }
  if (word === "st") return Object.entries(t.sts);
  if (word === "not") return (c.k === "foeHas" ? t.isFoe : t.isMe).map((x, k) => [k ? "1" : "", x]);
  const [below, above] = t.ops[c.k === "meHp" || c.k === "foeHp" ? "hp" : c.k];
  return [["<", below], [">", above]];
}

/** A condition as a sentence; with `edit`, its words are the controls that change it. */
function condHtml(i, key, c, edit) {
  const t = X();
  return esc(t.cond[c.k]).replace(/\{(\w+)\}( %| s| m)?/g, (_, word, unit) => {
    if (word === "s" || word === "v") {
      const v = c[word];
      return edit ? `<span class="cnum"><input type="number" data-c="${word}" value="${v}" min="0" max="${word === "v" && (c.k === "meHp" || c.k === "foeHp") ? 100 : 300}">${unit || ""}</span>` : `<b>${fmtPlain(v)}${unit || ""}</b>`;
    }
    const list = condChoices(i, key, c, word);
    const now = word === "not" ? (c.not ? "1" : "") : c[word];
    if (!edit) return `<b>${esc((list.find((x) => x[0] === now) || ["", "…"])[1])}</b>`;
    const known = list.some((x) => x[0] === now);
    return `<select data-c="${word}">${known ? "" : `<option value="${esc(now)}" selected>—</option>`}${list.map(([v, text]) => `<option value="${esc(v)}" ${v === now ? "selected" : ""}>${esc(text)}</option>`).join("")}</select>${unit || ""}`;
  });
}

/** Will this condition never hold, because nobody uses what it waits for? */
function condIdle(i, c, ready) {
  if (c.k !== "foeUses" && c.k !== "foeCd" && c.k !== "meUsed") return false;
  const items = ready[c.k === "meUsed" ? i : 1 - i].items;
  return !items.some((x) => c.a === "any" || (c.a === "control" ? x.hard : x.key === c.a));
}

/** One ability or active card of the plan: what it does, and the chain of conditions that leads to its use. */
function useHtml(i, p, idx, ready) {
  const t = X();
  const side = DS.sides[i];
  const kit = kitOfKey(side, p.key);
  if (!kit) return "";
  const isCard = p.key[0] === "c";
  const name = isCard ? nm(CARD[p.key.slice(2)].name) : nm(kit.name);
  const copies = isCard ? (side.cards.find(([k]) => k === p.key.slice(2)) || [0, 1])[1] : side.sl;
  // an ability with the masteries picked; a card by its copies
  const pr = isCard ? prepareKit(kit, copies, side.level, null, name, true, null, true) : Object.assign({}, ready[i].skills[+p.key.slice(1)]);
  readyForUse(pr, p);
  const chips = kitChips(pr);
  const col = isCard ? KIND_COLOR.active : SLOT_HEX[+p.key.slice(1) + 1] || SLOT_HEX[3];
  const meta = [isCard ? t.card : null, pr.cooldown != null ? put(t.cooldown, { x: fmtNum(pr.cooldown, 1) }) : chips.length ? t.once : null, pr.cast > 0 && chips.length ? put(t.cast, { x: fmtNum(pr.cast, 2) }) : null].filter(Boolean).join(" · ");
  let html = `<div class="scard${p.on && chips.length ? "" : " off"}" style="--c:${col}" data-i="${idx}"><div class="shead">
      <span class="ord"><button data-act="up" ${idx ? "" : "disabled"} title="${t.earlier}" aria-label="${t.earlier}">▲</button><button data-act="down" ${idx + 1 < side.plan.length ? "" : "disabled"} title="${t.later}" aria-label="${t.later}">▼</button></span>
      <div class="pbody"><div class="pname"><b>${esc(name)}</b>${meta ? ` <span class="m">· ${esc(meta)}</span>` : ""}${kit.weak ? ` <span class="weak" title="${t.weak}">~</span>` : ""}</div>
      <div class="kchips">${chips.length ? chipsHtml(chips) : `<span class="m">${t.nothing}</span>`}</div></div>
      ${chips.length ? `<label class="switch" title="${t.useIt}"><input type="checkbox" data-act="on" ${p.on ? "checked" : ""} aria-label="${t.useIt}: ${esc(name)}"><i></i></label>` : ""}</div>`;
  if (!p.on || !chips.length) return html + "</div>";
  // the chain: WHEN (a and b) or (c) → USE
  html += `<div class="flow"><span class="node">${t.when}</span><div class="ways">`;
  if (!p.when.length) html += `<div class="way"><span class="cblk ready">${t.ready}</span><button class="cadd" data-act="cond" data-g="-1">${t.addCond}</button></div>`;
  else {
    p.when.forEach((g, gi) => {
      if (gi) html += `<div class="orline"><span>${t.or}</span></div>`;
      html += `<div class="way">`;
      g.forEach((c, ci) => {
        if (ci) html += `<span class="link">${t.and}</span>`;
        const idle = condIdle(i, c, ready);
        html += `<span class="cblk ${CONDS[c.k].cat}${idle ? " idle" : ""}" data-g="${gi}" data-n="${ci}"><span class="ctext">${condHtml(i, p.key, c, true)}</span><button class="x" data-act="uncond" title="${t.removeCond}" aria-label="${t.removeCond}">×</button>${idle ? `<em>${c.k === "meUsed" ? t.neverMe : t.never}</em>` : ""}</span>`;
      });
      html += `<button class="cadd" data-act="cond" data-g="${gi}">${t.addAnd}</button></div>`;
    });
    html += `<div class="way"><button class="cadd" data-act="cond" data-g="-1">${t.addOr}</button></div>`;
  }
  html += `</div><span class="node go">${t.then}</span></div>`;
  if (pr.feet) {
    html += `<div class="sopt"><label>${t.throwAt} <select data-act="aim"><option value="me" ${pr.feet.me ? "selected" : ""}>${t.throwMe}</option><option value="foe" ${pr.feet.me ? "" : "selected"}>${t.throwFoe}</option></select></label>`;
    if (pr.feet.me && p.when.some((g) => g.some((c) => c.k === "foeUses"))) html += `<span class="m">${put(t.guardHint, { s: fmtNum(pr.feet.immune, 2) })}</span>`;
    html += "</div>";
  }
  if (pr.zoned) {
    const all = Math.max(...pr.acts.filter((a) => (a.do === "dot" && a.zone && !a.homing) || (a.do === "status" && !a.me)).map((a) => a.dur));
    html += `<div class="sopt"><label>${t.stay} <input type="number" data-act="stay" min="0" max="${fmtPlain(all)}" step="0.5" value="${fmtPlain(Math.min(pr.stay ?? all, all))}"> ${put(t.stayOf, { n: fmtNum(all, 1) })}</label><span class="m">${t.stayHint}</span></div>`;
  }
  return html + "</div>";
}

function fighterHtml(i) {
  const t = X();
  const side = DS.sides[i];
  const hero = HERO[side.hero];
  const hk = K.heroes[side.hero];
  const ready = DS.sides.map((s) => prepare(specOf(s), LIVE(), []));
  let html = `<div class="fhead" style="--c:${SIDE_HEX[i]}"><button class="face" data-act="hero" aria-label="${esc(t.pickHero)}">${tile(hero)}</button><div class="ht"><span class="ftag">${t.fighter[i]}</span><b class="dt">${esc(nm(hero.name))}</b><span class="m">${esc(nm(hero.role))}</span></div><span class="sp"></span><button class="small" data-act="hero">${t.change}</button></div>`;
  html += slider("level", t.level, 1, D.maxLevel, side.level) + slider("sl", t.skill, 1, 5, side.sl) + slider("hp", t.hp0, 1, 100, side.hp, "%");
  html += `<h3>${t.aim}</h3>${slider("acc.p", t.aimP, 0, 100, side.acc.p, "%")}${slider("acc.a", t.aimA, 0, 100, side.acc.a, "%")}<p class="hint">${t.aimHint}</p>`;
  html += `<div class="cardsh">${t.cards}</div><div class="cards"></div>`;
  html += `<h3>${t.primary}</h3>${primaryHtml(side, ready[i])}`;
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
  // the strategy: abilities and active cards, with their conditions
  html += `<div class="stitle"><h3>${t.plan}</h3><button class="small" data-act="resetPlan">${t.resetPlan}</button></div><p class="hint">${t.planHint}</p><div class="plan">`;
  side.plan.forEach((p, idx) => (html += useHtml(i, p, idx, ready)));
  return html + "</div>";
}

/** The window that adds a condition to an ability: to the group g, or a new one (-1). */
function pickCond(i, idx, g) {
  const t = X();
  const p = DS.sides[i].plan[idx];
  const kit = kitOfKey(DS.sides[i], p.key);
  const name = p.key[0] === "c" ? nm(CARD[p.key.slice(2)].name) : nm(kit.name);
  const make = (k, o) => Object.assign({ k }, CONDS[k], { cat: undefined }, o);
  const mine = namedUses(i, p.key);
  const theirs = namedUses(1 - i);
  const list = [
    ...[["foeUses", { a: "control" }], ["foeUses", { a: "any" }], ...theirs.map(([a]) => ["foeUses", { a }]), ["foeHas", { st: "cantAct" }], ["foeHas", { st: "still" }], ["foeHas", { st: "slow" }], ["foeHas", { st: "invincible", not: true }], ["foeHp", {}], ...theirs.slice(-1).map(([a]) => ["foeCd", { a }])],
    ...[["meHp", {}], ...mine.map(([a]) => ["meUsed", { a }]), ["meHas", { st: "slow" }], ["meHas", { st: "poison" }], ["meHas", { st: "haste" }]],
    ...[["time", {}], ["dist", {}]],
  ].map(([k, o]) => make(k, o));
  openDialog((dlg, done) => {
    let html = `<div class="phead"><span class="dt">${esc(put(t.condTitle, { l: name }))}</span><span class="sp"></span><button class="small xbtn" id="pclose" aria-label="${t.close}">✕</button></div><div class="plist"><p class="hint">${t.condHint}</p>`;
    for (const cat of ["foe", "me", "fight"]) {
      html += `<h3>${t.cats[cat]}</h3><div class="cgrid">`;
      list.forEach((c, n) => (html += CONDS[c.k].cat === cat ? `<button class="cwhen ${cat}" data-n="${n}"><span>${condHtml(i, p.key, c, false)}</span></button>` : ""));
      html += "</div>";
    }
    dlg.innerHTML = html + "</div>";
    done();
    $("pclose").onclick = () => dlg.close();
    dlg.querySelectorAll(".cwhen").forEach(
      (b) =>
        (b.onclick = () => {
          const c = JSON.parse(JSON.stringify(list[+b.dataset.n]));
          if (g < 0) p.when.push([c]);
          else p.when[g].push(c);
          dlg.close();
          refresh();
        })
    );
  });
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
            // another character: its own abilities and masteries; level, cards, their plan and the aim stay
            DS.sides[i] = syncPlan({ hero: b.dataset.key, level: old.level, sl: old.sl, hp: old.hp, cards: old.cards, mast: [null, null, null], plan: old.plan.filter((p) => p.key[0] === "c"), acc: old.acc });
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
      const [k, sub] = r.dataset.k.split(".");
      if (sub) side[k][sub] = +r.value;
      else side[k] = +r.value;
      r.style.setProperty("--p", ((r.value - r.min) / (r.max - r.min)) * 100 + "%");
      if (k === "mix") el.querySelectorAll("[data-mix]").forEach((o) => (o.textContent = (o.dataset.mix === "1" ? +r.value : 100 - r.value) + "%"));
      else r.nextElementSibling.textContent = r.value + (k === "hp" || k === "acc" ? "%" : "");
      saveDuel();
      run();
    };
    // the numbers on the cards of this panel follow the levels: redraw it when the slider is let go
    r.onchange = () => drawFighter(i);
  });
  el.querySelectorAll(".scard").forEach((rowEl) => {
    const idx = +rowEl.dataset.i;
    const p = side.plan[idx];
    const at = (act, what, fn) => rowEl.querySelectorAll(`[data-act="${act}"]`).forEach((x) => (x[what] = (e) => fn(x, e)));
    const move = (d) => {
      const j = idx + d;
      if (j < 0 || j >= side.plan.length) return;
      [side.plan[idx], side.plan[j]] = [side.plan[j], side.plan[idx]];
      refresh();
    };
    at("up", "onclick", () => move(-1));
    at("down", "onclick", () => move(1));
    at("on", "onchange", (x) => {
      p.on = x.checked;
      refresh();
    });
    at("cond", "onclick", (x) => pickCond(i, idx, +x.dataset.g));
    at("uncond", "onclick", (x) => {
      const b = x.closest(".cblk");
      p.when[+b.dataset.g].splice(+b.dataset.n, 1);
      p.when = p.when.filter((g) => g.length);
      refresh();
    });
    at("aim", "onchange", (x) => {
      p.aim = x.value;
      refresh();
    });
    at("stay", "onchange", (x) => {
      p.stay = x.value === "" ? undefined : clamp(+x.value || 0, 0, +x.max);
      refresh();
    });
    rowEl.querySelectorAll("[data-c]").forEach(
      (x) =>
        (x.onchange = () => {
          const b = x.closest(".cblk");
          const c = p.when[+b.dataset.g][+b.dataset.n];
          const k = x.dataset.c;
          c[k] = k === "not" ? x.value === "1" : k === "s" || k === "v" ? clamp(+x.value || 0, +x.min, +x.max) : x.value;
          refresh();
        })
    );
  });
  el.querySelectorAll('[data-act="reach"]').forEach(
    (x) =>
      (x.onchange = () => {
        side.reach[x.dataset.f] = x.value.trim() === "" ? null : clamp(+x.value || 0, 0, 60);
        refresh();
      })
  );
  el.querySelectorAll('[data-act="proc"]').forEach(
    (x) =>
      (x.onchange = () => {
        side.proc = x.checked;
        refresh();
      })
  );
  el.querySelector('[data-act="resetPlan"]').onclick = () => {
    side.plan = [];
    syncPlan(side);
    refresh();
  };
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

/** What states do to the chance to hit, and the time to react: this page's own numbers, all open to change. */
function rulesHtml() {
  const t = X();
  const f = (k, label, unit, max, step) => `<label class="rule"><span>${label}</span><span class="cnum"><input type="number" data-rule="${k}" min="0" max="${max}" step="${step}" value="${DS.rules[k]}"> ${unit}</span></label>`;
  return `<details class="help rules"><summary>${t.rulesT}</summary><p class="hint">${t.rulesHint}</p><div class="rgrid">${f("slow", t.rSlow, t.ptsU, 100, 5)}${f("still", t.rStill, "%", 100, 5)}${f("haste", t.rHaste, t.ptsU, 100, 5)}${f("blind", t.rBlind, t.ptsU, 100, 5)}${f("react", t.rReact, "s", 3, 0.05)}</div></details>`;
}

function drawSettings() {
  const t = X();
  const el = $("fight");
  el.innerHTML = `<h2>${t.fight}</h2><div class="fset">${slider("dist", t.distance, 0, 60, DS.dist, " m")}${slider("maxTime", t.limit, 20, 300, DS.maxTime, " s")}<label class="check"><input type="checkbox" id="abil" ${DS.abil ? "checked" : ""}><span>${t.useAbil}</span></label><button class="small" id="swap">${t.swap}</button></div>` + rulesHtml();
  el.querySelectorAll("[data-rule]").forEach(
    (x) =>
      (x.onchange = () => {
        DS.rules[x.dataset.rule] = clamp(isFinite(+x.value) && x.value !== "" ? +x.value : RULES[x.dataset.rule], +x.min, +x.max);
        x.value = DS.rules[x.dataset.rule];
        saveDuel();
        run();
      })
  );
  el.querySelectorAll('input[type="range"]').forEach((r) => {
    r.oninput = () => {
      DS[r.dataset.k] = +r.value;
      r.style.setProperty("--p", ((r.value - r.min) / (r.max - r.min)) * 100 + "%");
      r.nextElementSibling.textContent = r.value + (r.dataset.k === "dist" ? " m" : " s");
      saveDuel();
      run();
    };
    // what reaches the rival depends on the distance
    r.onchange = () => r.dataset.k === "dist" && refresh();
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

let FIGHTS = null;
let SEED = 1;
const COUNT = 300;
let waiting = 0;

/** Runs the fights again: at once, or when the browser next draws while a slider is being dragged. */
function run() {
  if (waiting) return;
  waiting = requestAnimationFrame(() => {
    waiting = 0;
    FIGHTS = manyFights(DS.sides.map(specOf), { dist: DS.dist, maxTime: DS.maxTime, abilities: DS.abil }, DS.rules, COUNT);
    drawScore();
    showFight(FIGHTS.typical);
  });
}
/** The odds, always in sight while the fighters are being set up. */
function drawScore() {
  const f = FIGHTS;
  const names = sideNames();
  const pc = (k) => fmtNum((f.wins[k] / f.count) * 100, 0) + "%";
  const bar = [[f.wins[0], SIDE_HEX[0]], [f.none, "#4a5376"], [f.wins[1], SIDE_HEX[1]]].map(([n, c]) => (n ? `<i style="flex:${n};--c:${c}"></i>` : "")).join("");
  $("score").innerHTML = `${tile(HERO[DS.sides[0].hero])}<b style="color:${SIDE_HEX[0]}">${pc(0)}</b><span class="sbar">${bar}</span><b style="color:${SIDE_HEX[1]}">${pc(1)}</b>${tile(HERO[DS.sides[1].hero])}`;
  $("score").setAttribute("aria-label", `${names[0]} ${pc(0)}, ${names[1]} ${pc(1)}`);
}
function showFight(seed) {
  SEED = seed;
  REP = FIGHTS.show(seed);
  drawResult();
}

/** Who usually wins, over all the fights: shares of [A, B, nobody], the sentence, its colour and the usual times. */
function oddsOf(names) {
  const t = X();
  const f = FIGHTS;
  const pc = [f.wins[0], f.wins[1], f.none].map((x) => (x / f.count) * 100);
  const show = (v) => (v > 0 && v < 1 ? "<1" : v > 99 && v < 100 ? ">99" : fmtNum(v, 0));
  const top = pc[2] > pc[0] && pc[2] > pc[1] ? 2 : pc[0] >= pc[1] ? 0 : 1;
  const open = top === 2 || Math.abs(pc[0] - pc[1]) < 6;
  const text = top === 2 ? put(t.mostDraw, { p: show(pc[2]) }) : open ? put(t.even, { a: show(pc[0]), b: show(pc[1]) }) : put(t.winsOf, { name: names[top], p: show(pc[top]) });
  const times = [0, 1].filter((i) => f.times[i]).map((i) => put(f.wins[i] < 10 ? t.winFew : t.winTime, { name: names[i], t: fmtNum(f.times[i][1], 1), a: fmtNum(f.times[i][0], 1), b: fmtNum(f.times[i][2], 1) }));
  return { pc, show, top, open, text, times, color: open ? "#f3c55f" : SIDE_HEX[top] };
}
function oddsHtml(names) {
  if (FIGHTS.count < 2) return "";
  const { pc, show, top, open, text, times, color } = oddsOf(names);
  let html = `<p class="banner" style="--c:${color}">${open ? "" : tile(HERO[DS.sides[top].hero])}<b>${esc(text)}</b></p><div class="odds" role="img" aria-label="${esc(names[0])} ${show(pc[0])}%, ${esc(names[1])} ${show(pc[1])}%">`;
  [0, 2, 1].forEach((k) => (html += pc[k] > 0 ? `<span style="flex:${pc[k]};--c:${k === 2 ? "#4a5376" : SIDE_HEX[k]}">${pc[k] >= 8 ? show(pc[k]) + "%" : ""}</span>` : ""));
  return html + `</div><p class="hint">${[put(X().fights, { n: FIGHTS.count }), ...times].map(esc).join(" · ")}</p>`;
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
  const odds = oddsHtml(names);
  let html = `<h2>${t.result}</h2>${odds}`;
  if (odds) html += `<div class="shown"><h3>${SEED === FIGHTS.typical ? t.shown : put(t.shownOther, { n: SEED })}</h3><span>${esc(banner)}</span><span class="sp"></span>${SEED === FIGHTS.typical ? "" : `<button class="small" id="typical">${t.backTypical}</button>`}<button class="small" id="another">${t.another}</button></div><div class="kpis">`;
  else html += `<p class="banner" style="--c:${r.winner != null ? SIDE_HEX[r.winner] : "var(--gold)"}">${r.winner != null ? tile(HERO[DS.sides[r.winner].hero]) : ""}<b>${esc(banner)}</b></p><p class="hint">${t.sure}</p><div class="kpis">`;
  for (let i = 0; i < 2; i++) {
    const left = r.series[i].length ? r.series[i][r.series[i].length - 1][1] : 0;
    const healed = r.sources[i].reduce((a, s) => a + s.heal, 0);
    html += `<div class="kside" style="--c:${SIDE_HEX[i]}"><div class="kname">${tile(HERO[DS.sides[i].hero])}<b>${esc(names[i])}</b></div>
      <div class="kpi"><span>${t.dealt}</span><b style="color:var(--c)">${fmtInt(r.dealt[i])}</b><small>${put(t.primHits, { n: r.hits[i] })}${r.missed[i] ? " · " + put(t.landed, { p: fmtNum((r.hits[i] / (r.hits[i] + r.missed[i])) * 100, 0) }) : ""}</small></div>
      <div class="kpi"><span>${t.healed}</span><b style="color:#50dc8c">${fmtInt(healed)}</b></div>
      <div class="kpi"><span>${t.left}</span><b style="color:${left > 0.5 ? "#50dc8c" : "#f05078"}">${fmtInt(left)}</b><small>${put(t.of, { n: fmtInt(r.maxPool[i]) })}</small></div></div>`;
  }
  html += `</div><div class="chart" id="chart"></div><p class="hint">${put(t.chartNote, { low: fmtNum(R.lowHp * 100, 0) })}</p><div class="lanes">${lanesHtml(r, 0, names)}${lanesHtml(r, 1, names)}</div>`;
  $("result").innerHTML = html;
  if ($("another")) $("another").onclick = () => showFight((SEED % FIGHTS.count) + 1);
  if ($("typical")) $("typical").onclick = () => showFight(FIGHTS.typical);
  const box = $("chart");
  CHART = chartSvg(r, box.clientWidth);
  box.innerHTML = CHART.svg;
  // the bars of states sit under the chart's clock
  $("result").querySelector(".lanes").style.setProperty("--ml", CHART.x0 + "px");
  // damage and healing by source
  let src = "";
  for (let i = 0; i < 2; i++) {
    src += `<section class="panel"><h2 style="color:${SIDE_HEX[i]}">${esc(put(t.bySource, { name: names[i] }))}</h2><table class="srct"><thead><tr><th>${t.source}</th><th>${t.uses}</th>${r.rolled ? `<th>${t.hitCol}</th>` : ""}<th>${t.damage}</th><th>${t.healCol}</th></tr></thead><tbody>`;
    for (const s of r.sources[i]) src += `<tr><td>${esc(s.label)}</td><td>${s.uses}</td>${r.rolled ? `<td>${s.uses ? fmtNum((1 - (s.miss || 0) / s.uses) * 100, 0) + "%" : "—"}</td>` : ""}<td class="${s.damage > 0 ? "dmg" : "zero"}">${fmtInt(s.damage)}</td><td class="${s.heal > 0 ? "heal" : "zero"}">${fmtInt(s.heal)}</td></tr>`;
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
  const notes = [t.nAlways, t.nGuess].concat(r.notes);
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
