// Healing and shield recharge: every source in the game's numbers, how much it gives by second, by use and in a fight of
// some seconds. Used by the heroes page, the team builder and the fights of the strategy board.
"use strict";

const HEAL = {
  kali: { drain: [0.12, 0.115, 0.11, 0.105, 0.1], back: [0.03571428571, 0.03571428571, 0.03571428571, 0.03571428571, 0.03571428571] }, // energy a second, healing and resting
  nitro: [0.06666666667, 0.05714285714, 0.05, 0.04444444444, 0.04], // share of the pool a second, with the mastery
  storm: 5, // fireballs of the storm
  fountain: { share: 0.2, time: 5, reach: 6 }, // share of the health + shield a second; s its full energy lasts (estimate); m
  patch: { total: 4000, time: 15 },
};

const LTEXT = {
  pt: {
    hlTitle: "Cura e sustentação",
    hlLead: "Quanto cada fonte devolve a quem recebe, no nível de habilidade {n}.",
    hlFight: "Duração da luta",
    hlSec: "{n} s",
    hlPer: "Por segundo",
    hlUse: "Por uso",
    hlWho: "Alcança",
    hlIn: "Em {n} s",
    hlSelf: "o próprio herói",
    hlOne: "1 aliado",
    hlArea: "todos a até {n} m",
    hlWall: "quem fica atrás",
    hlNear: "quem fica a até {n} m",
    hlFountain: "Fonte de cura",
    hlUnsure: "a confirmar",
    hlNo: "{h} não cura aliados. Abaixo, quem cura e o que qualquer herói pode usar.",
    hlYes: "{h} devolve até {v} em {n} s de luta a quem recebe.",
    hlFor: { heal: "cura", shield: "escudo", wall: "barreira" },
    hlWhen: {
      bar: "{a} s de uso com a energia cheia, {b} s para encher de novo",
      cd: "{a} s de efeito, recarga de {b} s",
      now: "na hora, recarga de {b} s",
      patch: "{c} créditos cada, até {n}; para se levar dano de jogador ou torre",
      vamp: "carta: 10% do dano do ataque primário de {h}, se acertar tudo",
      nitro: "maestria de nível 15, com a Invencibilidade",
      storm: "conta as {n} bolas de fogo",
      fountain: "fica no mapa; energia para uns {a} s de cura, que volta aos poucos",
    },
    hlNote: "Conta que tudo acerta e que a habilidade é usada assim que recarrega. Poder de cura das cartas entra na cura de {h}, não na recarga de escudo.",
  },
  en: {
    hlTitle: "Healing and sustain",
    hlLead: "How much each source gives back to whoever gets it, at ability level {n}.",
    hlFight: "Length of the fight",
    hlSec: "{n} s",
    hlPer: "Per second",
    hlUse: "Per use",
    hlWho: "Reaches",
    hlIn: "In {n} s",
    hlSelf: "the hero itself",
    hlOne: "1 ally",
    hlArea: "everyone within {n} m",
    hlWall: "whoever stays behind it",
    hlNear: "whoever stays within {n} m",
    hlFountain: "Healing fountain",
    hlUnsure: "to be confirmed",
    hlNo: "{h} doesn't heal allies. Below, who does and what any hero can use.",
    hlYes: "{h} gives back up to {v} in a {n} s fight to whoever gets it.",
    hlFor: { heal: "healing", shield: "shield", wall: "barrier" },
    hlWhen: {
      bar: "{a} s of use with full energy, {b} s to fill it again",
      cd: "lasts {a} s, recharges in {b} s",
      now: "at once, recharges in {b} s",
      patch: "{c} credits each, up to {n}; stops on damage from a player or tower",
      vamp: "card: 10% of {h}'s primary attack damage, if everything hits",
      nitro: "level 15 mastery",
      storm: "counts all {n} fireballs",
      fountain: "on the map; energy for about {a} s of healing, which comes back little by little",
    },
    hlNote: "Assumes everything hits and the ability is used as soon as it recharges. The cards' healing power counts for {h}'s healing, not for shield recharge.",
  },
};

const atSl = (v, sl) => (Array.isArray(v) ? v[sl - 1] : v);
/** A number of an ability as the pages show it, by the start of its name. */
const healParam = (key, i, name, sl) => {
  const p = W.heroes[key].skills[i].params.find((x) => x.n.pt.startsWith(name));
  return p ? atSl(p.v, sl) : null;
};

/** What a hero gives back: [{id, hero, skill, kind (heal/shield/wall), rate (a second), on, off (s of use and of wait),
 *  who ("self"/"one"/"area"/"wall"), m, when}]. o = {sl, level, pool (its own health + shield), mult (healing power), mast}. */
function healsOf(key, o) {
  const sl = o.sl;
  const p = (i, name) => healParam(key, i, name, sl);
  const took = (tier, i) => !!(o.mast && o.mast[tier] === i && (o.level || D.maxLevel) >= 5 * (tier + 1));
  const mult = o.mult || 1;
  const pool = o.pool || 0;
  if (key === "kali") {
    const on = 1 / atSl(HEAL.kali.drain, sl);
    const off = 1 / atSl(HEAL.kali.back, sl);
    return [
      { id: "kali0", hero: key, skill: 0, kind: "heal", rate: p(0, "Cura") * mult, on, off, who: "one", when: "bar" },
      { id: "kali2", hero: key, skill: 2, kind: "heal", rate: ((p(2, "Cura") * HEAL.storm) / p(2, "Dura")) * mult, on: p(2, "Dura"), off: p(2, "Recarga") - p(2, "Dura"), who: "area", m: p(2, "Raio"), when: "cd", more: "storm" },
    ];
  }
  if (key === "zara-lex") return [{ id: "zara0", hero: key, skill: 0, kind: "heal", rate: p(0, "Cura") * mult, on: 5, off: p(0, "Recarga") - 5, who: "area", m: p(0, "Raio"), when: "cd" }];
  if (key === "ten-c-jones")
    return [
      { id: "ten0", hero: key, skill: 0, kind: "shield", rate: p(0, "Escudo"), on: p(0, "Tempo") * (took(1, 0) ? 1.2 : 1), off: p(0, "Energia"), who: "one", when: "bar" },
      { id: "ten1", hero: key, skill: 1, kind: "wall", total: p(1, "Energia"), on: p(1, "Dura"), off: Math.max(p(1, "Recarga") - p(1, "Dura"), 0), who: "wall", when: "cd" },
    ];
  if (key === "cel-george-smith") return [{ id: "smith1", hero: key, skill: 1, kind: "heal", rate: ((0.2 * pool) / p(1, "Dura")) * mult, on: p(1, "Dura"), off: p(1, "Recarga") - (took(2, 0) ? 10 : 0) - p(1, "Dura"), who: "self", when: "cd" }];
  if (key === "nitro") {
    const on = p(1, "Dura");
    return [{ id: "nitro1", hero: key, skill: 1, kind: "heal", rate: atSl(HEAL.nitro, sl) * pool * mult, on, off: p(1, "Recarga") - on, who: "self", when: "cd", more: "nitro" }];
  }
  return [];
}
/** What anyone can use: the shield patch, vampirism with a hero's primary attack (dps), and the fountain (a share of
 *  its health + shield). */
const healsOfAll = (key, dps, pool) => [
  { id: "patch", card: "shield-patch", kind: "shield", rate: HEAL.patch.total / HEAL.patch.time, on: HEAL.patch.time, off: 0, uses: CARD["shield-patch"].maxQ, who: "self", when: "patch" },
  { id: "vamp", card: "vampirism", kind: "shield", rate: dps * 0.1, on: Infinity, off: 0, who: "self", when: "vamp", hero: key },
  { id: "fountain", kind: "heal", rate: HEAL.fountain.share * pool, on: HEAL.fountain.time, off: 0, uses: 1, who: "near", m: HEAL.fountain.reach, when: "fountain", unsure: true },
];
const healUse = (s) => (s.total != null ? s.total : s.rate == null || s.on === Infinity ? null : s.rate * s.on);
/** What a source gives back in a fight of T seconds, ready when it starts. */
function healIn(s, T) {
  if (s.rate == null && s.total == null) return null; // (not known yet)
  if (s.on === Infinity) return s.rate * T;
  const turn = s.on + s.off;
  const whole = Math.min(Math.floor(T / turn + 1e-9), s.uses || Infinity);
  const rest = whole >= (s.uses || Infinity) ? 0 : T - whole * turn;
  if (s.total != null) return s.total * (whole + (rest > 1e-9 ? 1 : 0));
  return s.rate * (whole * s.on + Math.min(rest, s.on));
}
