// A hero's route on the strategy board: where it walks and what it does on the way (artifacts, captures, towers, the
// Titan, an enemy hero), played on the same clock as the creep waves. Every fight is the duel's own (siege-worker.js),
// with the team's level, abilities and cards and the health each side still has. The person can change the capture
// times, the guards' level and the fountain's pace.
"use strict";

const HTEXT = {
  pt: {
    toolRoute: "Rota",
    hWho: "De quem é a rota",
    hPick: "Escolha um herói para traçar a rota dele.",
    hHint: "Escolha o herói na lista ao lado ou no mapa e clique (ou arraste) para traçar por onde ele anda. Clique num artefato, portal, torre ou num herói inimigo para escolher o objetivo. Arraste um ponto para mover, clique nele para apagar.",
    hRouteOf: "Rota de {h}",
    hEmpty: "Sem rota ainda: clique no mapa ou num objetivo.",
    hWalk: "{m} m de caminho · {s} andando · {v} m/s",
    hPoints: "Andar ({n})",
    hGone: "Marca apagada do mapa",
    hUndo: "Desfazer",
    hClear: "Apagar rota",
    hSim: "▶ Simular",
    hHunt: "Lutar com os creeps inimigos no caminho",
    hDist: "Distância da luta (m)",
    hDistAuto: "auto",
    hWait: "Esperar os creeps do time entrarem na zona, e recuar sem eles",
    hDistTip: "Vazio = automática: quem é mais rápido luta de onde todas as habilidades dele alcançam (até {n} m). Habilidade que não alcança a distância não é usada.",
    hActs: { go: "Andar até aqui", art: "Coletar artefato", visao: "Capturar torre de visão", portal: "Capturar portal", torre: "Derrubar a torre", core: "Atacar o core", titan: "Enfrentar o Titã", heal: "Recuperar a vida na fonte", foe: "Batalhar contra {h}" },
    hSub: { art: "derrota antes os 3 guardas", torre: "ela atira em quem está na zona", foe: "luta do simulador, com as cartas dos dois" },
    hRouteIt: "Traçar a rota de {h}",
    hOwn: "É do próprio time dele.",
    hNoTeam: "Esta marcação não tem time.",
    hNeedWho: "Quem vai fazer?",
    hLog: "O que aconteceu",
    hLogEmpty: "Aperte “Simular” para ver como a rota termina.",
    hCalc: "Calculando a luta…",
    hEv: {
      creeps: ["matou 1 creep", "matou {n} creeps"],
      guards: "derrotou os 3 guardas: o artefato apareceu",
      art: "coletou o artefato {a} (nível {n} do time)",
      taken: "o artefato já tinha sido coletado",
      cap: "capturou: {x}",
      tower: "derrubou: {x}",
      fell: "já tinha caído: {x}",
      titan: "derrotou o Titã",
      heal: "vida cheia na fonte",
      foe: "venceu {h} em {s} s, a {d} m (vence {p}% das lutas assim)",
      lost: "perdeu para {h} em {s} s, a {d} m (vence {p}% das lutas assim)",
      draw: "ninguém caiu em {s} s contra {h}",
      away: "{h} já tinha caído",
      dead: "caiu; volta à base em {s} s",
      back: "voltou à base",
      end: "terminou a rota",
      fail: "esta luta não pôde ser calculada",
      noway: "não há caminho até: {x}",
      shut: "ainda não pode ser atacado (as torres de fora estão de pé): {x}",
    },
    hLeft: "vida {p}%",
    hArts: "Artefatos do time",
    hCfg: "Tempos e guardas",
    hCapV: "Segundos para capturar a torre de visão",
    hCapP: "Segundos para capturar o portal",
    hHeal: "Segundos para encher a vida na fonte",
    hGuard: "Nível dos guardas do artefato (1 a 3)",
    hNote: "Cada luta é a do simulador de duelo: nível, habilidades e cartas do time, artefatos já coletados e a vida que sobrou. O herói anda na velocidade dele, com cartas e artefato de velocidade. Ele para e luta com os creeps inimigos que chegam perto, e as torres inimigas atiram nele quando não há creeps na zona. Grupos de creeps lutam juntos; dano em área ainda conta em um de cada vez. Depois de 5 s sem levar dano, a vida volta sozinha, 1,4% por segundo. Uma torre só pode ser atacada depois que as de fora da mesma rota caem; o core, depois que cai a última torre de uma rota. Uma habilidade usada numa luta ainda pode estar recarregando na seguinte. Quem cai volta à base e a rota dele acaba. Saltos, subidas e o atalho entre os portais do time contam no caminho. Ele dá a volta na zona das torres inimigas de pé quando há por onde; para passar por dentro, coloque um ponto da rota ali.",
  },
  en: {
    toolRoute: "Route",
    hWho: "Whose route",
    hPick: "Pick a hero to draw its route.",
    hHint: "Pick the hero in the list or on the map and click (or drag) to draw where it walks. Click an artifact, a portal, a tower or an enemy hero to choose the objective. Drag a point to move it, click it to delete it.",
    hRouteOf: "{h}'s route",
    hEmpty: "No route yet: click the map or an objective.",
    hWalk: "{m} m of path · {s} walking · {v} m/s",
    hPoints: "Walk ({n})",
    hGone: "Mark deleted from the map",
    hUndo: "Undo",
    hClear: "Delete route",
    hSim: "▶ Simulate",
    hHunt: "Fight the enemy creeps on the way",
    hDist: "Fight distance (m)",
    hDistAuto: "auto",
    hWait: "Wait for the team's creeps to enter the zone, and step back without them",
    hDistTip: "Empty = automatic: the faster one fights from where all of its abilities reach (up to {n} m). An ability that doesn't reach the distance isn't used.",
    hActs: { go: "Walk here", art: "Collect the artifact", visao: "Capture the vision tower", portal: "Capture the portal", torre: "Take the tower down", core: "Attack the core", titan: "Fight the Titan", heal: "Restore health at the fountain", foe: "Battle {h}" },
    hSub: { art: "defeats the 3 guards first", torre: "it shoots whoever is in its zone", foe: "the simulator's fight, with both heroes' cards" },
    hRouteIt: "Draw {h}'s route",
    hOwn: "It belongs to this hero's own team.",
    hNoTeam: "This mark has no team.",
    hNeedWho: "Who does it?",
    hLog: "What happened",
    hLogEmpty: "Press “Simulate” to see how the route ends.",
    hCalc: "Working out the fight…",
    hEv: {
      creeps: ["killed 1 creep", "killed {n} creeps"],
      guards: "defeated the 3 guards: the artifact appeared",
      art: "collected the {a} artifact (team level {n})",
      taken: "the artifact had already been collected",
      cap: "captured: {x}",
      tower: "took down: {x}",
      fell: "was already down: {x}",
      titan: "defeated the Titan",
      heal: "full health at the fountain",
      foe: "beat {h} in {s} s, at {d} m (wins {p}% of such fights)",
      lost: "lost to {h} in {s} s, at {d} m (wins {p}% of such fights)",
      draw: "nobody fell in {s} s against {h}",
      away: "{h} was already down",
      dead: "fell; back at the base in {s} s",
      back: "is back at the base",
      end: "finished the route",
      fail: "this fight could not be worked out",
      noway: "there is no way to: {x}",
      shut: "can't be attacked yet (the towers further out still stand): {x}",
    },
    hLeft: "health {p}%",
    hArts: "Team's artifacts",
    hCfg: "Times and guards",
    hCapV: "Seconds to capture the vision tower",
    hCapP: "Seconds to capture the portal",
    hHeal: "Seconds to fill the health at the fountain",
    hGuard: "Level of the artifact's guards (1 to 3)",
    hNote: "Every fight is the duel simulator's: the team's level, abilities and cards, the artifacts collected so far and the health that is left. The hero walks at its own speed, with the speed cards and artifact. It stops to fight enemy creeps that come close, and enemy towers shoot it when there are no creeps in their zone. Groups of creeps fight together; area damage still counts on one at a time. After 5 s without taking damage, health comes back by itself, 1.4% a second. A tower can only be attacked after the ones further out on its lane have fallen; the core, after the last tower of a lane falls. An ability used in one fight may still be recharging in the next. Whoever falls goes back to the base and its route ends. Jumps, climbs and the shortcut between the team's portals count on the way. It goes around the zone of the enemy towers still standing when there is a way; to walk through one, put a point of the route inside it.",
  },
};
Object.assign(WTEXT.pt, HTEXT.pt);
Object.assign(WTEXT.en, HTEXT.en);

// ------------------------------------------------------------------ the stops of a route

// A route is a list of stops: {k:"go", p:[x,y]} (a point to walk by), {k:"art"|"cap"|"tower"|"titan"|"heal", m: mark}
// and {k:"foe", id: token, d: metres or null}; a tower takes w:false not to wait for the creeps. PL.routes = {token: [stops]}, PL.calm = the heroes that let creeps be.
const STOP_OF = { artefato: "art", visao: "cap", portal: "cap", torre: "tower", core: "tower", tita: "titan", cura: "heal" };

/** Routes as this page keeps them: only real heroes and kinds of stop, points inside the map. */
function cleanHeroRoutes(raw) {
  const out = {};
  for (const id of tokIds()) {
    const list = raw && Array.isArray(raw[id]) ? raw[id] : [];
    const stops = [];
    for (const s of list.slice(0, 200)) {
      if (!s) continue;
      if (s.k === "go" && Array.isArray(s.p) && isFinite(+s.p[0]) && isFinite(+s.p[1])) stops.push({ k: "go", p: [+clamp(+s.p[0], 0, 1).toFixed(4), +clamp(+s.p[1], 0, 1).toFixed(4)] });
      else if (s.k === "foe" && tokIds().includes(s.id) && s.id[0] !== id[0]) stops.push({ k: "foe", id: s.id, d: s.d != null && isFinite(+s.d) ? clamp(+s.d, 1, 100) : null });
      else if (Object.values(STOP_OF).includes(s.k) && s.m) stops.push({ k: s.k, m: String(s.m).slice(0, 14), ...(s.k === "tower" && s.w === false ? { w: false } : {}) });
    }
    if (stops.length) out[id] = stops;
  }
  return out;
}

// ------------------------------------------------------------------ how far each hero fights from

const ROUTE = {
  far: 40, // m, the longest distance a hero chooses to fight from by itself
  meet: 20, // m at which creeps on the way are fought
  group: 25, // m around the hero whose creeps join that fight
  siege: 15, // m from which the Titan is attacked, at most
  edge: 3, // m outside a tower's zone where a hero waits for the creeps
  touch: 2, // m that count as being there (a portal's platform too)
  seen: 9.5, // and beside a vision tower
  spring: 5, // and beside a fountain
  calm: 5, // s without taking damage after which health comes back by itself
  regen: 0.014, // share of it a second
  titan: 0.1, // and of the Titan's, left alone
  foes: 60, // fights behind the odds of a battle between heroes
  packs: 9, // and behind a fight against creeps
};

/** How far a hero's primary attack and each ability get at an ability level (null = no limit known, or not thrown). */
function reachOf(key, sl) {
  const at = (v) => (v == null ? null : Array.isArray(v) ? v[sl - 1] : v);
  const far = (a) => (a.shape === "none" ? null : at(a.reach) ?? (a.anchor === "self" || a.slot === 0 ? at(a.radius2) ?? at(a.radius) ?? at(a.length) : null));
  const list = (window.SV_RANGES && SV_RANGES.heroes[key]) || [];
  const prim = list.filter((a) => a.slot === 0);
  return {
    // (a hero with two ways to attack, near and far, always has one that reaches)
    primary: prim.length === 1 ? far(prim[0]) : null,
    skills: [1, 2, 3].map((slot) => list.filter((a) => a.slot === slot).map(far).reduce((m, v) => (v == null ? m : Math.max(m ?? 0, v)), null)),
  };
}
/** The distance from which everything a hero has gets to its target. */
function liked(key, sl) {
  const r = reachOf(key, sl);
  return clamp(Math.min(...[r.primary, ...r.skills].filter((v) => v != null), ROUTE.far), 1.5, ROUTE.far);
}

// ------------------------------------------------------------------ the heroes on the waves' clock

/** A hero ready to go: who = {id, team, key, level, sl, cards, p, home, stops, hunt}, places in metres. */
const heroOnMap = (who) => Object.assign({ hp: 1, i: 0, mode: "walk", busy: null, backAt: 0, cap: 0, hit: 0, fires: false, cds: {}, log: [], acts: who.stops.length > 0 }, who);

/** What the heroes find on the map besides the waves: guarded artifacts, places to capture, the Titan. */
function routeWorld(w, marks, size, heroes) {
  w.heroes = heroes.map(heroOnMap);
  w.fights = [];
  w.stall = null; // a fight being worked out: the clock waits for it
  w.marks = {};
  w.land = landNow(size);
  for (const m of marks) w.marks[m.id] = { type: m.type, art: m.art || null, team: TEAM_KEYS.indexOf(m.team), p: [m.x * size.w, m.y * size.h], hp: 1, held: null, taken: null };
  w.arts = [{}, {}]; // each team's artifacts: {colour: level}
}

/** Cards of a hero now: its own and its team's artifacts. */
const cardsNow = (w, h) => h.cards.concat(Object.entries(w.arts[h.team]).map(([k, n]) => [k, n]));

/** Metres a second a hero walks now. */
function heroSpeed(w, h) {
  let best = null;
  const mods = [];
  for (const [k, q] of cardsNow(w, h))
    for (const m of (W.cards[k] || [])[q - 1] || []) {
      if (m.a !== "speed" || m.when === "actives" || (m.when === "lowHp" && h.hp >= D.rules.lowHp)) continue;
      if (m.one) best = !best || m.v > best.v ? m : best;
      else mods.push(m);
    }
  return aggregate(W.heroes[h.key].speed, best ? mods.concat(best) : mods);
}

/** Seconds until a fallen hero is back, with its team's purple artifact. */
function backIn(w, h) {
  const cut = w.arts[h.team].purple;
  return D.rules.respawn[clamp(h.level, 1, D.rules.respawn.length) - 1] * (cut ? D.rules.respawnArt[cut - 1] : 1);
}

function logOf(w, h, k, d) {
  const last = h.log[h.log.length - 1];
  const hp = Math.max(h.hp, 0);
  // one group of creeps after another is a single line
  if (k === "creeps" && last && last.k === k) return void Object.assign(last, { n: last.n + d.n, hp });
  h.log.push({ t: w.t, k, hp, ...(d || {}) });
}

function askFight(w, job) {
  const r = w.result(job);
  if (!r) w.stall = job.key;
  return r;
}
/** The siege numbers of a hero with its cards of now (null while they are being worked out). */
function siegeNow(w, h) {
  const cards = cardsNow(w, h);
  return askFight(w, { key: JSON.stringify([h.key, h.level, h.sl, cards]), hero: h.key, level: h.level, sl: h.sl, cards });
}

/** A curve [[second, share]…] at second t. */
function shareAt(c, t) {
  let lo = 0,
    hi = c.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (c[mid][0] <= t) lo = mid;
    else hi = mid - 1;
  }
  return c[lo][1];
}

const roundHp = (v) => clamp(Math.ceil(v * 100 - 1e-6) / 100, 0.01, 1);
/** A hero as a side of a fight, with what is still recharging (whole seconds). */
function fighter(w, h) {
  const ready = {};
  for (const [k, at] of Object.entries(h.cds)) if (at > w.t) ready[k] = Math.ceil(at - w.t);
  return { hero: h.key, level: h.level, sl: h.sl, hp: roundHp(h.hp), cards: cardsNow(w, h), reach: reachOf(h.key, h.sl), ready };
}

/** Starts a fight of hero h: kind "creeps" (list), "guards" or "titan" (mark) or "foe" (hero). False while it waits. */
function startFight(w, h, kind, x) {
  let b,
    dist = Math.min(liked(h.key, h.sl), ROUTE.meet),
    scale = 1;
  if (kind === "creeps") {
    const born = HERO["creep-lane"];
    const m = minuteOf(w);
    scale = x.length * (born.health[m - 1] + born.shield[m - 1]);
    b = { hero: "creep-lane", level: m, hp: roundHp(x.reduce((a, c) => a + c.hp, 0) / scale), pack: x.length };
  } else if (kind === "guards") b = { hero: "creep-forest", level: w.cfg.guard, hp: roundHp(x.hp), pack: 3 };
  else if (kind === "titan") [b, dist] = [{ hero: "titan", level: minuteOf(w), hp: roundHp(x.hp) }, Math.min(dist, ROUTE.siege)];
  else [b, dist] = [fighter(w, x), h.gap];
  const job = { kind: "fight", a: fighter(w, h), b, dist: +dist.toFixed(1), count: kind === "foe" ? ROUTE.foes : ROUTE.packs };
  job.key = JSON.stringify(job);
  const r = askFight(w, job);
  if (!r) return false;
  if (r.error) {
    logOf(w, h, "fail");
    if (kind === "creeps") h.hunt = false;
    else h.i++;
    return true;
  }
  const f = { a: h, b: kind === "foe" ? x : null, kind, x, r, from: w.t, t: 0, was: [shareAt(r.a, 0), shareAt(r.b, 0)], scale, n: kind === "creeps" ? x.length : 3, dist: job.dist, over: false };
  h.busy = f;
  if (kind === "creeps") x.forEach((c) => (c.held = true));
  else x[kind === "foe" ? "busy" : "held"] = f;
  w.fights.push(f);
  return true;
}

/** Ends a fight: whoever was held goes on. */
function endFight(f) {
  if (f.kind === "group") return; // (group.js ends its own)
  f.over = true;
  // (a fight cut short: its abilities were used about that much earlier)
  for (const [i, h] of [f.a, f.b].entries()) if (h) for (const [k, s] of Object.entries(f.r.ready[i])) h.cds[k] = f.from + Math.min(f.t, f.r.time) + s;
  if (f.a.busy === f) f.a.busy = null;
  if (f.kind === "creeps") f.x.forEach((c) => (c.held = false));
  else if (f.kind === "foe") {
    if (f.b.busy === f) f.b.busy = null;
  } else f.x.held = null;
}

/** `dt` more seconds of a fight, from its curves: what each side lost in them comes off what it has now. */
function stepFight(w, f, dt) {
  const { a: h, b: foe, r } = f;
  f.t += dt;
  const now = [shareAt(r.a, f.t), shareAt(r.b, f.t)];
  const lost = [f.was[0] - now[0], f.was[1] - now[1]];
  f.was = now;
  const done = f.t >= r.time;
  h.hp = Math.min(h.hp - lost[0], 1);
  if (done && (r.winner === 1 || r.both)) h.hp = 0;
  let left;
  if (f.kind === "creeps") {
    let d = Math.max(lost[1], 0) * f.scale;
    for (const c of f.x) {
      if (done && r.winner === 0) c.hp = 0;
      const hit = Math.min(d, Math.max(c.hp, 0));
      c.hp -= hit;
      d -= hit;
    }
    left = f.x.reduce((s, c) => s + Math.max(c.hp, 0), 0);
  } else {
    const x = f.kind === "foe" ? foe : f.x;
    x.hp = Math.min(x.hp - lost[1], 1);
    if (done && (r.winner === 0 || r.both)) x.hp = 0;
    left = x.hp;
  }
  const down = h.hp <= 1e-4;
  const won = left <= 1e-4;
  if (!down && !won && !done) return;
  if (down) h.hp = 0;
  endFight(f);
  if (f.kind === "foe") {
    const s = Math.min(f.t, r.time);
    if (won) foe.hp = 0;
    if (won || down) {
      logOf(w, h, won ? "foe" : "lost", { h: foe.id, s, d: f.dist, p: r.win[0] });
      logOf(w, foe, down ? "foe" : "lost", { h: h.id, s, d: f.dist, p: r.win[1] });
    } else for (const [me, you] of [[h, foe], [foe, h]]) logOf(w, me, "draw", { h: you.id, s });
    // (a battle happens once, even when nobody falls)
    h.i++;
  } else if (won && !down) {
    logOf(w, h, f.kind, f.kind === "creeps" ? { n: f.n } : null);
    if (f.kind === "titan") {
      f.x.taken = h.team;
      h.i++;
    }
  } else if (!down && f.kind !== "creeps") {
    logOf(w, h, "fail");
    h.i++;
  }
}

/** Is a hero at a place: within `stop` metres of it, on its level (to touch it) or with it in sight (from afar, unless
 *  `blind`)? */
function isAt(w, h, p, stop, blind) {
  if (apart(h.p, p) > stop + 0.01) return false;
  const g = w.land;
  if (!g || blind) return true;
  if (stop > ROUTE.touch) return sees(g, h.p, p);
  const top = g.H[cellAt(g, p)];
  return top === Infinity || top - g.H[cellAt(g, h.p)] <= LAND.step;
}
/** The way a hero is on to a place, looked for again when the place moves or a portal opens. */
function onWay(w, h, p) {
  const links = portalsOf(h.team, Object.values(w.marks).map((m) => ({ type: m.type, team: m.taken ?? m.team, p: m.p })), (w.structures.find((s) => !s.tower && s.team === h.team) || {}).p);
  // (the zones of the towers still standing: it goes around them when it can)
  const shun = w.structures.filter((s) => s.tower && s.team !== h.team && s.hp > 0).map((s) => ({ p: s.p, r: zonesNow().calm }));
  const n = links.length * 100 + shun.length;
  const x = h.way;
  const off = x ? apart(x.to, p) : 0;
  if (x && x.n === n && (off < 0.01 || (off < 5 && w.t - x.at < 1 && x.leg < x.pts.length))) return x;
  const up = climbOf(h.key, h.sl);
  const r = wayOf(rScale(), h.p, p, { v: heroSpeed(w, h), up, ready: up.key ? Math.max((h.cds[up.key] || 0) - w.t, 0) : 0, links, shun });
  return (h.way = { to: p.slice(), at: w.t, n, pts: r.pts, whole: r.whole, leg: 1, up });
}
/** Moves a hero along the shortest way to a place, up to `stop` metres from it. True once it is there; `h.stuck` when
 *  nothing it can do takes it any closer. `blind`: seeing the place doesn't matter. */
function walkTo(w, h, p, stop, dt, blind) {
  if (isAt(w, h, p, stop, blind)) return true;
  h.cap = 0;
  const x = onWay(w, h, p);
  let left = heroSpeed(w, h) * dt;
  while (left > 1e-6) {
    const s = x.pts[x.leg];
    if (!s) {
      if (x.whole) h.way = null;
      else h.stuck = true;
      return false;
    }
    if (s.t || s.up) {
      // (the ability that climbs may still be recharging: it waits on the ground)
      if (s.up && x.up.key && h.cds[x.up.key] > w.t) return false;
      x.leg++;
      h.air = { from: h.p, to: s.p, t: 0, time: s.t || x.up.wait + s.up / LAND.rise, still: !!(s.portal || s.up), key: s.up ? x.up.key : null, cd: x.up.cd };
      return false;
    }
    const d = apart(h.p, s.p);
    const last = x.whole && x.leg === x.pts.length - 1 && d > stop;
    const go = Math.min(left, last ? d - stop : d);
    if (d > 1e-9) h.p = h.p.map((v, k) => v + ((s.p[k] - v) / d) * go);
    left -= go;
    if (last && go >= d - stop - 1e-9) {
      if (isAt(w, h, p, stop, blind)) return false;
      // (close, but out of sight: it goes on)
      stop = Math.max(stop - 1, 0);
      continue;
    }
    if (go >= d - 1e-9) x.leg++;
  }
  return false;
}
/** A climb, a jump or a portal under way. */
function flies(w, h, dt) {
  const a = h.air;
  a.t += dt;
  const k = Math.min(a.t / a.time, 1);
  if (k === 1 || !a.still) h.p = [0, 1].map((i) => a.from[i] + (a.to[i] - a.from[i]) * k);
  if (k < 1) return;
  if (a.key) h.cds[a.key] = w.t + a.cd;
  h.air = null;
}

/** What a hero does in the next `dt` seconds. */
function heroActs(w, h, dt) {
  if (h.mode === "dead") {
    if (w.t < h.backAt) return;
    Object.assign(h, { mode: "done", hp: 1, cds: {}, p: h.home.slice(), acts: false });
    return logOf(w, h, "back");
  }
  h.fires = false;
  if (!h.acts) return;
  if (h.air) return flies(w, h, dt);
  if (backsOff(w, h, dt)) return;
  if (h.busy) return;
  // enemy creeps close by come first
  if (h.hunt) {
    const near = w.creeps.filter((c) => c.team !== h.team && c.hp > 0 && c.p && !c.held && apart(c.p, h.p) <= ROUTE.group);
    if (near.some((c) => apart(c.p, h.p) <= ROUTE.meet && sees(w.land, h.p, c.p))) return void startFight(w, h, "creeps", near);
  }
  if (h.mode === "done") return;
  const s = h.stops[h.i];
  if (!s) {
    h.mode = "done";
    return logOf(w, h, "end");
  }
  const next = (k, d) => {
    if (k) logOf(w, h, k, d);
    h.i++;
    h.cap = h.hit = 0;
  };
  if (s.k === "go") return void (walkTo(w, h, s.at, 0.3, dt) && next());
  if (s.k === "foe") {
    const foe = w.heroes.find((x) => x.id === s.id);
    if (!foe || foe.hp <= 0 || foe.mode === "dead") return next("away", { h: s.id });
    // the faster one keeps the distance it likes; each one's abilities that don't get there stay out
    h.gap = s.d || liked(...(heroSpeed(w, foe) > heroSpeed(w, h) ? [foe.key, foe.sl] : [h.key, h.sl]));
    if (!walkTo(w, h, foe.p, inGroup(foe) && w.cfg.join ? Math.min(h.gap, GROUP.near) : h.gap, dt)) return;
    const crowd = inGroup(foe) ? (w.cfg.join ? [h] : []) : crowdOf(w, [h, foe]);
    if (inGroup(foe)) return void (crowd.length && rally(w, [foe, h]));
    if (crowd.length > 2) return void rally(w, crowd);
    if (foe.busy && foe.busy.kind === "foe") return;
    if (foe.busy) endFight(foe.busy);
    return void startFight(w, h, "foe", foe);
  }
  const m = w.marks[s.m];
  if (!m) return next();
  if (s.k === "art") {
    if (m.taken != null) return next("taken");
    if (m.hp > 1e-4) {
      // the guards stand around it; another hero may be on them already
      if (walkTo(w, h, m.p, Math.min(liked(h.key, h.sl), ROUTE.meet), dt) && !m.held) startFight(w, h, "guards", m);
      return;
    }
    if (!walkTo(w, h, m.p, ROUTE.touch, dt)) return;
    m.taken = h.team;
    const mine = w.arts[h.team];
    if (m.art) mine[m.art] = Math.min((mine[m.art] || 0) + 1, 5);
    return next("art", { a: m.art, n: m.art ? mine[m.art] : 1 });
  }
  if (s.k === "cap") {
    if (m.taken !== h.team) {
      if (!walkTo(w, h, m.p, m.type === "visao" ? ROUTE.seen : ROUTE.touch, dt)) return;
      h.cap += dt;
      if (h.cap < (m.type === "visao" ? w.cfg.capV : w.cfg.capP)) return;
      m.taken = h.team;
    }
    return next("cap", { m: s.m });
  }
  if (s.k === "heal") {
    if (!walkTo(w, h, m.p, ROUTE.spring, dt)) return;
    h.hp = Math.min(h.hp + dt / w.cfg.heal, 1);
    return void (h.hp >= 1 && next("heal"));
  }
  if (s.k === "titan") {
    if (m.taken != null) return next("fell", { m: s.m });
    if (!walkTo(w, h, m.p, Math.min(liked(h.key, h.sl), ROUTE.siege), dt)) return;
    // rivals close by are beaten first, and teammates on the same errand go together
    const crowd = crowdOf(w, [h]);
    if (crowd.some((x) => x.team !== h.team)) return void rally(w, crowd);
    const mates = crowd.filter((x) => x === h || (x.stops[x.i] && x.stops[x.i].k === "titan"));
    if (mates.length > 1) return void rally(w, mates, m);
    if (!m.held) startFight(w, h, "titan", m);
    return;
  }
  // a tower or the core: the hero's own damage by second, while the tower shoots on the waves' side of the clock
  const st = w.structures.find((x) => x.mark === s.m);
  if (!st || st.team === h.team) return next();
  if (st.hp <= 0) return next(h.hit > 0 ? "tower" : "fell", { m: s.m });
  if (!isOpen(w, st)) return next("shut", { m: s.m });
  if (exposed(w, h, s, st)) return void walkTo(w, h, waitSpot(w, h, st), ROUTE.touch, dt, true);
  if (!walkTo(w, h, st.p, liked(h.key, h.sl), dt)) return;
  const r = siegeNow(w, h);
  if (!r) return;
  if (r.error) return next("fail");
  st.hp -= Math.max(dealtBy(r, h.hit + dt) - dealtBy(r, h.hit), 0);
  h.hit += dt;
  h.fires = true;
}
/** Where a hero waits for its team's creeps to walk into a tower's zone: on their path, just before the zone of every
 *  enemy tower still standing, so that it sees them come and fights beside them. */
function waitSpot(w, h, st) {
  const on = st.on.find((x) => w.cfg.who[LANES[x.lane]][h.team]);
  const lane = w.lanes[on.lane];
  const up = w.structures.filter((x) => x.tower && x.team !== h.team && x.hp > 0);
  for (let s = on.s; s > 0 && s < lane.len; s += h.team ? 2 : -2) {
    const p = alongLane(lane, s).slice(0, 2);
    if (up.every((x) => apart(x.p, p) >= zoneNow(w, x) + ROUTE.edge)) return p;
  }
  return alongLane(lane, h.team ? lane.len : 0).slice(0, 2);
}
/** Is it time for a hero to be out of a tower's zone? The team's creeps in it keep the tower busy for some seconds, and
 *  the hero can take a few shots; with less than the way out needs (or the way in and out, from outside), it is. */
function exposed(w, h, s, st) {
  if (!st.tower || s.w === false || !st.on.some((x) => w.cfg.who[LANES[x.lane]][h.team])) return false;
  // (nobody stays close to a tower in a fury)
  if (furious(w, st)) return true;
  // (it doesn't let go of a hero it aims at until they leave)
  const r = siegeNow(w, h);
  if (!r || st.aim === h) return true;
  const busy = w.creeps.filter((c) => c.team === h.team && c.hp > 0 && c.p && apart(c.p, st.p) <= zoneNow(w, st)).reduce((a, c) => a + Math.ceil(c.hp / st.damage), 0);
  if (!busy) return true;
  const spare = Math.max(Math.floor(h.hp * (r.shots || 1)) - 2, 0);
  const out = zoneNow(w, st) + ROUTE.edge,
    near = liked(h.key, h.sl),
    d = apart(h.p, st.p);
  const way = d >= out - 0.1 ? (out - near) * 1.5 : out - d;
  return (busy + spare) * st.every < way / heroSpeed(w, h);
}
/** Steps out of the zone of the tower it is after, leaving the creeps it fights, until the next wave walks in. */
function backsOff(w, h, dt) {
  const s = h.mode === "walk" && h.stops[h.i];
  const st = s && s.k === "tower" && w.structures.find((x) => x.mark === s.m);
  if (!st || st.hp <= 0 || st.team === h.team || (h.busy && h.busy.kind !== "creeps")) return false;
  const d = apart(h.p, st.p),
    out = zoneNow(w, st) + ROUTE.edge;
  if (d >= out - 0.05 || !exposed(w, h, s, st)) return false;
  if (h.busy) endFight(h.busy);
  // straight out, or the way home when something is in the way
  if (w.land && !clearWalk(w.land, h.p, h.p.map((v, k) => v + ((v - st.p[k]) * (out - d)) / (d || 1)))) {
    walkTo(w, h, h.home, 0.3, dt);
    h.stuck = false;
    return true;
  }
  h.way = null;
  const go = Math.min(heroSpeed(w, h) * dt, out - d) / (d || 1);
  h.p = h.p.map((v, k) => v + (v - st.p[k]) * go);
  return true;
}

/** The next `dt` seconds of every hero on a route, after the creeps and the towers have had theirs. */
function stepHeroes(w, dt) {
  for (const f of w.fights) {
    if (f.over || w.stall) continue;
    // (a third hero close to a battle of two makes it a group's)
    const crowd = f.kind === "foe" ? crowdOf(w, [f.a, f.b]) : [];
    if (f.kind === "group") stepGroup(w, f, dt);
    else if (crowd.length < 3 || !rally(w, crowd)) w.stall || stepFight(w, f, dt);
  }
  for (const h of w.heroes) {
    if (h.hp > 1e-4 && h.mode !== "dead") continue;
    h.hp = 0;
    if (h.mode === "dead") continue;
    if (h.busy) endFight(h.busy);
    const s = backIn(w, h);
    Object.assign(h, { mode: "dead", backAt: w.t + s, way: null, air: null });
    logOf(w, h, "dead", { s });
  }
  w.fights = w.fights.filter((f) => !f.over);
  for (const h of w.heroes) {
    if (w.stall) break;
    heroActs(w, h, dt);
    const s = h.stuck && h.stops[h.i];
    if (s) {
      // (a point of the route that can't be stepped on is passed by; anything else is given up)
      if (s.k !== "go") logOf(w, h, "noway", s.k === "foe" ? { h: s.id } : { m: s.m });
      Object.assign(h, { i: h.i + 1, cap: 0, hit: 0, way: null });
    }
    h.stuck = false;
  }
  // health that comes back by itself: the heroes' some seconds after the last hit, the wild Titan's when nobody fights it
  for (const h of w.heroes) {
    if (h.busy || h.hp < (h.was ?? 1) - 1e-9) h.calmAt = w.t + ROUTE.calm;
    else if (h.mode !== "dead" && h.hp > 0 && w.t >= (h.calmAt || 0)) h.hp = Math.min(h.hp + ROUTE.regen * dt, 1);
    h.was = h.hp;
  }
  for (const m of Object.values(w.marks)) if (m.type === "tita" && m.taken == null && !m.held && m.hp > 0) m.hp = Math.min(m.hp + ROUTE.titan * dt, 1);
}

/** Nothing left to see: no waves on the way and every route at its end. */
const quietNow = (w) => w.heroes.length > 0 && !w.creeps.length && !w.queue.length && LANES.every((k) => !w.cfg.who[k][0] && !w.cfg.who[k][1]) && w.heroes.every((h) => !h.busy && h.mode !== "dead" && (!h.acts || h.mode === "done"));

// ------------------------------------------------------------------ from the board to the clock

const HR = { past: [], menu: null };
const routeTool = () => PL.on && PL.tool === "route";
const anyRoute = () => Object.keys(PL.routes || {}).length > 0;

/** The heroes the clock needs: those with a route and those someone goes after. */
function squadNow() {
  if (!anyRoute()) return [];
  const size = rScale();
  const at = (p) => [p[0] * size.w, p[1] * size.h];
  const ids = new Set(Object.keys(PL.routes));
  for (const list of Object.values(PL.routes)) for (const s of list) if (s.k === "foe") ids.add(s.id);
  // (anyone may be drawn into a battle)
  if (WV.cfg.join && Object.values(PL.routes).some((l) => l.some((s) => s.k === "foe" || s.k === "titan"))) tokIds().forEach((id) => ids.add(id));
  const homes = basePositions();
  return [...ids].map((id) => {
    const team = PL.teams[+id[0]];
    const h = heroOf(id);
    const stops = (PL.routes[id] || []).map((s) => (s.k === "go" ? { k: "go", at: at(s.p) } : s));
    return { id, team: +id[0], key: h.hero, level: team.level, sl: team.sl, cards: kitCards(team, h), p: at(stepNow().pos[id]), home: at(homes[id]), hunt: !PL.calm.includes(id), stops };
  });
}

/** Something a running simulation goes by has changed: back to the start. */
function heroesChanged() {
  if (!WV.w || !WV.w.heroes.length) return;
  stopWaves();
  drawBar();
}
function changeHeroRoute(fn) {
  HR.past.push(JSON.stringify(PL.routes));
  if (HR.past.length > 60) HR.past.shift();
  fn();
  keepRoutes();
}
function keepRoutes() {
  PL.routes = cleanHeroRoutes(PL.routes);
  savePlan();
  heroesChanged();
  drawBar();
  drawPlan();
  drawSide();
}
const addStops = (id, ...stops) => changeHeroRoute(() => (PL.routes[id] = (PL.routes[id] || []).concat(stops)));

/** Where a stop is on the map (0–1), or null when its mark is gone. */
function stopAt(s) {
  if (s.k === "go") return s.p;
  if (s.k === "foe") return stepNow().pos[s.id];
  const m = M.marks.find((x) => x.id === s.m);
  return m ? [m.x, m.y] : null;
}
const markName = (id) => {
  const m = M.marks.find((x) => x.id === id);
  return m ? m.label || X().types[m.type] : "?";
};
const heroName = (id) => nm(HERO[heroOf(id).hero].name);
function stopLabel(s) {
  if (s.k === "foe") return put(X().hActs.foe, { h: heroName(s.id) });
  const m = M.marks.find((x) => x.id === s.m);
  return m ? actName(m) : X().hGone;
}
/** What a hero can do at a mark, in words. */
function actName(m) {
  const t = X();
  const k = STOP_OF[m.type];
  if (k === "art") return t.hActs.art + (m.art ? ` (${t.artNames[m.art].toLowerCase()})` : "");
  return t.hActs[k === "cap" || k === "tower" ? m.type : k] || t.hActs.go;
}

/** The way of a hero's whole route from where it stands: {pts (0–1), len, time, climbs, bad: stops it can't walk to}. */
function routeWay(id) {
  const size = rScale();
  const list = PL.routes[id] || [];
  const team = +id[0];
  const h = heroOf(id);
  const at = (p) => [p[0] * size.w, p[1] * size.h];
  const marks = M.marks.map((m) => ({ id: m.id, type: m.type, team: TEAM_KEYS.indexOf(m.team), p: at([m.x, m.y]) }));
  const core = marks.find((m) => m.type === "core" && m.team === team);
  const v = heroSpeed({ arts: [{}, {}] }, { team, key: h.hero, cards: kitCards(PL.teams[team], h), hp: 1 });
  const up = climbOf(h.hero, PL.teams[team].sl);
  const out = { pts: [stepNow().pos[id]], len: 0, time: 0, climbs: 0, bad: [], v, up };
  let a = at(out.pts[0]);
  let shun = marks.filter((m) => m.type === "torre" && m.team === 1 - team).map((m) => ({ id: m.id, p: m.p, r: zonesNow().calm }));
  list.forEach((s, i) => {
    const p = stopAt(s);
    if (!p) return;
    const r = wayOf(size, a, at(p), { v, up, ready: 0, links: portalsOf(team, marks, core && core.p), shun });
    out.pts.push(...r.pts.slice(1).map((x) => [x.p[0] / size.w, x.p[1] / size.h]));
    for (const k of ["len", "time", "climbs"]) out[k] += r[k];
    a = r.pts[r.pts.length - 1].p;
    if (!r.whole && ["art", "cap", "heal"].includes(s.k) && apart(a, at(p)) > ROUTE.touch) out.bad.push(i);
    // (a portal captured on the way is open from then on, and a tower taken down shoots no more)
    shun = shun.filter((z) => s.k !== "tower" || z.id !== s.m);
    const m = s.k === "cap" && marks.find((x) => x.id === s.m);
    if (m) m.team = team;
  });
  return out;
}

/** The stops as the list shows them: points one after another are a single walk. */
function stopGroups(list) {
  const out = [];
  list.forEach((s, i) => {
    const last = out[out.length - 1];
    if (s.k === "go" && last && last.go) last.to = i + 1;
    else out.push({ go: s.k === "go", from: i, to: i + 1, s });
  });
  return out;
}

// ------------------------------------------------------------------ the routes on the map

function heroLayer(id, before) {
  let el = $(id);
  if (!el) {
    el = document.createElement("div");
    el.id = el.className = id;
    $("min").insertBefore(el, before || null);
  }
  return el;
}

/** Every hero's route: the selected one's points can be picked up, the others stay behind. */
function drawHeroRoutes(draft) {
  const el = heroLayer("hrlayer", $("player"));
  if (!PL.on) return void (el.innerHTML = "");
  const tool = routeTool();
  let svg = "",
    html = "";
  const line = (pts, cls, color) => `<polyline class="${cls}" points="${pts.map((p) => `${(p[0] * 1000).toFixed(1)},${(p[1] * 1000).toFixed(1)}`).join(" ")}" stroke="${color}"/>`;
  const ids = Object.keys(PL.routes).filter((id) => id !== PL.sel);
  if (PL.sel && (PL.routes[PL.sel] || draft)) ids.push(PL.sel);
  for (const id of ids) {
    const on = id === PL.sel;
    const color = SIDE_HEX_MAP(+id[0]);
    const list = PL.routes[id] || [];
    const pts = routeWay(id).pts;
    if (pts.length > 1) svg += line(pts, on ? "now" : "other", color);
    if (on && draft) svg += line([pts[pts.length - 1]].concat(draft), "now draft", color);
    if (!on) continue;
    stopGroups(list).forEach((g, n) => {
      const p = g.go ? null : stopAt(g.s);
      if (p) html += `<i class="hnum" style="left:${p[0] * 100}%;top:${p[1] * 100}%;--c:${color}">${n + 1}</i>`;
    });
    if (tool) html += list.map((s, i) => (s.k === "go" ? `<i class="rpt" data-hp="${i}" style="left:${s.p[0] * 100}%;top:${s.p[1] * 100}%;--c:${color}"></i>` : "")).join("");
  }
  el.innerHTML = `<svg class="hroutes" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">${svg}</svg>` + html;
}

/** The heroes, the guards and the fights at this moment of the simulation. */
function drawHeroRun() {
  const el = heroLayer("hlayer");
  const w = PL.on && WV.w && WV.w.heroes.length ? WV.w : null;
  for (const mk of $("mlayer").children) {
    const m = w && w.marks[mk.dataset.id];
    mk.classList.toggle("guarded", !!m && m.type === "artefato" && m.hp > 1e-4);
    mk.classList.toggle("gone", !!m && (m.type === "artefato" || m.type === "tita") && m.taken != null);
    // (what a team captures takes its colour)
    const at = M.marks.find((x) => x.id === mk.dataset.id);
    if (!at || !CAUGHT.includes(at.type)) continue;
    const team = m && m.taken != null ? TEAM_KEYS[m.taken] : at.team;
    if ((mk.dataset.now || at.team) !== team) {
      mk.innerHTML = shapeSvg(at.type, team, 26);
      mk.style.setProperty("--tm", TEAM_HEX[team]);
      mk.dataset.now = team;
    }
  }
  if (!w) return void (el.innerHTML = "");
  const { w: WM, h: HM } = rScale();
  const pct = (p) => [(p[0] / WM) * 100, (p[1] / HM) * 100];
  const pc = (p) => `left:${pct(p)[0].toFixed(2)}%;top:${pct(p)[1].toFixed(2)}%`;
  let svg = "",
    html = "";
  for (const m of Object.values(w.marks)) {
    if (m.type !== "artefato" || m.hp <= 1e-4 || M.hide.includes("artefato")) continue;
    // three guards of the artifact's colour around it, as many as are still standing
    for (let i = 0; i < Math.ceil(m.hp * 3 - 1e-6); i++) {
      const a = (i / 3) * Math.PI * 2 - Math.PI / 2;
      html += `<i class="cr grd" style="${pc([m.p[0] + Math.cos(a) * 7, m.p[1] + Math.sin(a) * 7])};--tm:${ART_HEX[m.art] || "#d9c27a"};--h:${((1 - clamp(m.hp * 3 - i, 0, 1)) * 100).toFixed(0)}%"></i>`;
    }
  }
  const beam = (a, b, team) => {
    const [p, q] = [pct(a), pct(b)];
    svg += `<line x1="${p[0] * 10}" y1="${p[1] * 10}" x2="${q[0] * 10}" y2="${q[1] * 10}" stroke="${SIDE_HEX_MAP(team)}"/>`;
  };
  const toks = planLayer();
  for (const h of w.heroes) {
    const tok = toks.querySelector(`[data-tok="${h.id}"]`);
    if (tok) {
      const [x, y] = pct(h.p);
      Object.assign(tok.style, { left: x + "%", top: y + "%" });
      tok.classList.toggle("down", h.mode === "dead");
    }
    const f = h.busy;
    if (f && f.kind === "group") {
      const to = aimInGroup(f, h);
      if (to) beam(h.p, to, h.team);
    } else if (f && f.a === h) {
      const to = f.kind === "foe" ? [f.b] : f.kind === "creeps" ? f.x.filter((c) => c.hp > 0) : [f.x];
      for (const x of to) beam(h.p, x.p, h.team);
    }
    const s = h.acts && !f && h.mode === "walk" ? h.stops[h.i] : null;
    const st = s && s.k === "tower" && h.fires ? w.structures.find((x) => x.mark === s.m) : null;
    if (st) beam(h.p, st.p, h.team);
    const there = s && s.m && w.marks[s.m] && apart(h.p, w.marks[s.m].p) <= ROUTE.touch + 0.1;
    const sign = h.mode === "dead" ? "☠" : f || st ? "⚔" : there && s.k === "cap" ? "⚑" : there && s.k === "heal" ? "+" : "";
    html += `<i class="wbar hbar" style="${pc(h.p)};--tm:${h.hp < D.rules.lowHp ? "#ff6b6b" : "#6ee787"}"><b style="width:${(h.hp * 100).toFixed(1)}%"></b></i>`;
    if (sign) html += `<i class="hsign" style="${pc(h.p)};--c:${SIDE_HEX_MAP(h.team)}">${sign}</i>`;
  }
  el.innerHTML = `<svg class="wshots" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">${svg}</svg>` + html;
}

// ------------------------------------------------------------------ the menu over the map

/** The menu of what can be done at a place: at = {m: mark} or {id: hero}. */
function openMenu(at) {
  HR.menu = at;
  showTip(null);
  drawMenu();
}
function closeMenu() {
  if (!HR.menu) return;
  HR.menu = null;
  drawMenu();
}
function drawMenu() {
  const t = X();
  const el = heroLayer("hmenu");
  const at = PL.on ? HR.menu : null;
  const m = at && at.m ? M.marks.find((x) => x.id === at.m) : null;
  if (!at || (at.m && !m)) {
    HR.menu = null;
    el.hidden = true;
    return void (el.innerHTML = "");
  }
  const who = PL.sel;
  const opt = (k, label, sub) => `<button class="hopt" data-h="do" data-k="${k}"><b>${esc(label)}</b>${sub ? `<span>${esc(sub)}</span>` : ""}</button>`;
  let html = `<div class="hmtop"><b>${esc(m ? m.label || t.types[m.type] : heroName(at.id))}</b><button class="small xbtn" data-h="close" aria-label="×">✕</button></div>`;
  html += `<span class="m">${t.hNeedWho}</span><div class="rwho">${whoHtml(at.id ? (id) => id[0] !== at.id[0] : null)}</div>`;
  if (who && at.id) html += at.id[0] === who[0] ? "" : opt("foe", put(t.hActs.foe, { h: heroName(at.id) }), t.hSub.foe);
  else if (who) {
    const k = STOP_OF[m.type];
    const side = TEAM_KEYS.indexOf(m.team);
    if (k === "tower" && side === +who[0]) html += `<span class="m">${t.hOwn}</span>`;
    else if (k === "tower" && side < 0) html += `<span class="warn">${t.hNoTeam}</span>`;
    else if (k) html += opt(k, actName(m), k === "art" ? t.hSub.art : m.type === "torre" ? t.hSub.torre : "");
    html += opt("go", t.hActs.go);
  }
  if (at.id) html += `<button class="hopt" data-h="pick" data-id="${at.id}"><b>${esc(put(t.hRouteIt, { h: heroName(at.id) }))}</b></button>`;
  el.innerHTML = html;
  el.hidden = false;
  placeMenu();
}
/** Keeps the menu beside its place and inside the part of the map on screen. */
function placeMenu() {
  const at = HR.menu;
  const el = $("hmenu");
  if (!at || !el || el.hidden) return;
  const box = $("mbox"),
    min = $("min");
  const m = at.m ? M.marks.find((x) => x.id === at.m) : null;
  const p = m ? [m.x, m.y] : runAt(at.id) || stepNow().pos[at.id];
  const x = p[0] * min.clientWidth,
    y = p[1] * min.clientHeight;
  const fit = (v, from, size, own) => clamp(v, from + 4, Math.max(from + 4, from + size - own - 4));
  const below = y + 20 + el.offsetHeight < box.scrollTop + box.clientHeight;
  el.style.left = fit(x - el.offsetWidth / 2, box.scrollLeft, box.clientWidth, el.offsetWidth) + "px";
  el.style.top = fit(below ? y + 20 : y - 20 - el.offsetHeight, box.scrollTop, box.clientHeight, el.offsetHeight) + "px";
}

/** The heroes to choose from, five of each team (a dot on those with a route). */
function whoHtml(only) {
  return tokIds()
    .filter((id) => !only || only(id))
    .map((id) => `<button class="rface${PL.sel === id ? " on" : ""}${PL.routes[id] ? " has" : ""}" data-h="who" data-id="${id}" style="--tm:${SIDE_HEX_MAP(+id[0])}" title="${esc(heroName(id))}" aria-label="${esc(heroName(id))}" aria-pressed="${PL.sel === id}"><img src="${HERO[heroOf(id).hero].portrait}" alt=""></button>`)
    .join("");
}

/** Where a hero of the simulation is now (0–1), or null when it isn't in one. */
function runAt(id) {
  const h = WV.w && PL.on ? WV.w.heroes.find((x) => x.id === id) : null;
  return h ? [h.p[0] / rScale().w, h.p[1] / rScale().h] : null;
}

// ------------------------------------------------------------------ the pointer

/** The pointer with the route tool: strokes and single points for the selected hero, points moved or deleted. */
function wireHeroRoutes() {
  const box = $("mbox");
  let drag = null;
  box.addEventListener(
    "pointerdown",
    (e) => {
      // the menu is not the map
      if (e.target.closest("#hmenu")) return e.stopImmediatePropagation();
      if (PL.on) closeMenu();
      if (!routeTool() || e.button !== 0 || PL.playing || !PL.sel || e.target.closest(".tok, .mk")) return;
      e.stopImmediatePropagation();
      e.preventDefault();
      const pt = e.target.closest("[data-hp]");
      drag = { x: e.clientX, y: e.clientY, i: pt ? +pt.dataset.hp : null, pts: [spot(e)], moved: false, was: JSON.stringify(PL.routes) };
      try {
        box.setPointerCapture(e.pointerId);
      } catch (err) {}
    },
    true
  );
  box.addEventListener(
    "pointermove",
    (e) => {
      if (!drag) return;
      e.stopImmediatePropagation();
      if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 5) return;
      drag.moved = true;
      const p = spot(e);
      if (drag.i != null) {
        PL.routes[PL.sel][drag.i].p = p.map((v) => +v.toFixed(4));
        return drawHeroRoutes();
      }
      const last = drag.pts[drag.pts.length - 1];
      if (Math.hypot(p[0] - last[0], p[1] - last[1]) > 0.0015) drag.pts.push(p);
      drawHeroRoutes(drag.pts);
    },
    true
  );
  const end = (e) => {
    const d = drag;
    drag = null;
    if (!d) return;
    e.stopImmediatePropagation();
    if (!routeTool() || !PL.sel) return;
    if (e.type === "pointercancel") {
      PL.routes = JSON.parse(d.was);
      return drawHeroRoutes();
    }
    if (d.i != null && d.moved) {
      // (already in place: only the way back is missing)
      const now = PL.routes;
      PL.routes = JSON.parse(d.was);
      return changeHeroRoute(() => (PL.routes = now));
    }
    if (d.i != null) return changeHeroRoute(() => PL.routes[PL.sel].splice(d.i, 1));
    const pts = d.moved ? simplify(d.pts, 0.004) : d.pts;
    addStops(PL.sel, ...pts.map((p) => ({ k: "go", p })));
  };
  box.addEventListener("pointerup", end, true);
  box.addEventListener("pointercancel", end, true);
}

// ------------------------------------------------------------------ the side box

/** The side box of the route tool: whose route, its stops in order, and what came of it. */
function routeSide() {
  const t = X();
  const id = PL.sel;
  const btn = (act, n, sign, label, off) => `<button class="small" data-h="${act}" data-n="${n}" title="${label}" aria-label="${label}"${off ? " disabled" : ""}>${sign}</button>`;
  let html = `<h3 class="ph">${t.hWho}</h3><div class="rwho">${whoHtml()}</div>`;
  if (!id) html += `<p class="m">${t.hPick}</p>`;
  else {
    const h = heroOf(id);
    const list = PL.routes[id] || [];
    const groups = stopGroups(list);
    html += `<div class="pteam" style="--tm:${SIDE_HEX_MAP(+id[0])}"><b class="ptname">${esc(put(t.hRouteOf, { h: heroName(id) }))}</b>`;
    if (!list.length) html += `<p class="m">${t.hEmpty}</p>`;
    else {
      const way = routeWay(id);
      html += `<span class="m">${put(t.hWalk, { m: fmtInt(way.len), s: clock(way.time), v: fmtNum(way.v, 1) })}${way.climbs ? " · " + put(t.hClimbs[way.climbs > 1 ? 1 : 0], { n: way.climbs }) : ""}</span><ol class="hstops">`;
      groups.forEach((g, n) => {
        html += `<li><span class="hn">${n + 1}</span><span class="pn">${esc(g.go ? put(t.hPoints, { n: g.to - g.from }) : stopLabel(g.s))}</span>${btn("up", n, "↑", t.up, !n)}${btn("down", n, "↓", t.down, n === groups.length - 1)}${btn("cut", n, "✕", t.remove)}`;
        if (way.bad.includes(g.from)) html += `<span class="warn hbad">${t.hNoWay}</span>`;
        if (g.s.k === "foe") html += `<label class="wnum" data-tip="text" data-text="${esc(put(t.hDistTip, { n: ROUTE.far }))}"><span>${t.hDist}</span><input type="number" min="1" max="100" placeholder="${t.hDistAuto}" value="${g.s.d ?? ""}" data-hd="${g.from}"></label>`;
        const m = g.s.k === "tower" && M.marks.find((x) => x.id === g.s.m);
        if (m && m.type === "torre") html += `<label class="check mini"><input type="checkbox" data-hw="${g.from}"${g.s.w === false ? "" : " checked"}><span>${t.hWait}</span></label>`;
        html += `</li>`;
      });
      html += `</ol>`;
    }
    if (terrainNow().length) {
      const up = climbOf(h.hero, PL.teams[+id[0]].sl);
      html += `<label class="wnum" data-tip="text" data-text="${esc(t.upTip)}"><span>${t.upTitle}${up.name && up.h ? ` <span class="m">(${esc(put(t.upBy, { a: nm(up.name) }))})</span>` : ""}</span><input type="number" min="0" max="100" step="0.5" value="${up.h}" data-up="${h.hero}"></label>`;
    }
    html += `<label class="check mini"><input type="checkbox" data-hunt${PL.calm.includes(id) ? "" : " checked"}><span>${t.hHunt}</span></label>`;
    html += `<div class="mrow"><button class="small" data-h="undo"${HR.past.length ? "" : " disabled"}>${t.hUndo}</button><button class="small" data-h="clear"${list.length ? "" : " disabled"}>${t.hClear}</button></div></div>`;
  }
  html += `<div id="hrout" class="sgout"></div>`;
  const num = (f, label, min, max) => `<label class="wnum"><span>${label}</span><input type="number" min="${min}" max="${max}" value="${WV.cfg[f]}" data-wf="${f}"></label>`;
  html += `<div class="wbox"><h3 class="ph">${t.hCfg}</h3>${num("guard", t.hGuard, 1, 3)}${num("capV", t.hCapV, 1, 120)}${num("capP", t.hCapP, 1, 120)}${num("heal", t.hHeal, 1, 120)}`;
  html += `<label class="check mini" data-tip="text" data-text="${esc(put(t.gJoinTip, { n: GROUP.near }))}"><input type="checkbox" data-wf="join"${WV.cfg.join ? " checked" : ""}><span>${t.gJoin}</span></label><details><summary class="m">${t.wHow}</summary><p class="hint">${t.hNote}</p><p class="hint">${t.gNote}</p></details></div>`;
  $("mside").innerHTML = html;
  const hunt = $("mside").querySelector("[data-hunt]");
  if (hunt)
    hunt.onchange = () => {
      PL.calm = PL.calm.filter((x) => x !== id).concat(hunt.checked ? [] : id);
      savePlan();
      heroesChanged();
      drawHeroLog();
    };
  $("mside")
    .querySelectorAll("[data-up]")
    .forEach(
      (el) =>
        (el.onchange = () => {
          if (el.value === "") delete TR.up[el.dataset.up];
          else TR.up[el.dataset.up] = clamp(+el.value || 0, 0, 100);
          saveMap();
          keepRoutes();
        })
    );
  $("mside").querySelectorAll("[data-hd]").forEach((el) => (el.onchange = () => changeHeroRoute(() => (PL.routes[id][+el.dataset.hd].d = el.value === "" ? null : +el.value))));
  $("mside").querySelectorAll("[data-hw]").forEach((el) => (el.onchange = () => changeHeroRoute(() => (PL.routes[id][+el.dataset.hw].w = el.checked))));
  wireWaveSide();
}

/** One line of what happened to a hero. */
function evText(e) {
  const t = X();
  const of = { n: e.n, a: e.a ? t.artNames[e.a].toLowerCase() : "", x: e.m ? markName(e.m).toLowerCase() : "", h: e.h ? heroName(e.h) : "", s: e.s != null ? fmtNum(e.s, 1) : "", l: e.l ? e.l.map(heroName).join(", ") : "", v: e.v ? fmtInt(e.v) : "", d: e.d != null ? fmtNum(e.d, e.d < 10 ? 1 : 0) : "", p: e.p != null ? fmtNum(e.p * 100, 0) : "" };
  const text = t.hEv[e.k];
  return put(Array.isArray(text) ? text[e.n > 1 ? 1 : 0] : text, of).replace("  ", " ");
}
/** What has happened so far, hero by hero (the selected one first). */
function drawHeroLog() {
  const out = $("hrout");
  if (!out) return;
  const t = X();
  const w = WV.w;
  let html = "";
  if (WV.bad) html = `<p class="warn">${t.wNoCore}</p>`;
  else if (!w || !w.heroes.length) html = anyRoute() ? `<p class="m">${t.hLogEmpty}</p>` : "";
  else {
    const good = ["foe", "art", "tower", "cap", "titan", "gwin"],
      bad = ["dead", "lost", "noway", "shut", "glost"],
      plain = bad.concat("back", "heal", "fell", "away", "taken", "gheal");
    html = `<h3 class="ph">${t.hLog}</h3>`;
    if (w.stall) html += `<p class="m">${t.hCalc}</p>`;
    for (const h of w.heroes.filter((x) => x.acts || x.log.length).sort((a, b) => (b.id === PL.sel) - (a.id === PL.sel))) {
      html += `<div class="hlog" style="--tm:${SIDE_HEX_MAP(h.team)}"><b>${esc(heroName(h.id))}</b> <span class="m">${put(t.hLeft, { p: fmtNum(h.hp * 100, 0) })}</span><ul class="sgev">`;
      html += h.log.map((e) => `<li class="${bad.includes(e.k) ? "dead" : good.includes(e.k) ? "ok" : ""}">${clock(e.t)} · ${esc(evText(e))}${plain.includes(e.k) ? "" : ` · ${put(t.hLeft, { p: fmtNum(e.hp * 100, 0) })}`}</li>`).join("");
      html += `</ul></div>`;
    }
    const arts = [0, 1].filter((i) => Object.keys(w.arts[i]).length);
    if (arts.length) html += `<p class="m">${t.hArts}: ${arts.map((i) => `<span style="color:${SIDE_HEX_MAP(i)}">${Object.entries(w.arts[i]).map(([k, n]) => `${t.artNames[k].toLowerCase()} ${n}`).join(", ")}</span>`).join(" · ")}</p>`;
  }
  if (out.lastHtml !== html) out.innerHTML = out.lastHtml = html;
}

// ------------------------------------------------------------------ the buttons

/** Moves a whole group of the list one place up or down. */
function swapGroups(n, by) {
  const list = PL.routes[PL.sel] || [];
  const g = stopGroups(list);
  if (!g[n] || !g[n + by]) return;
  changeHeroRoute(() => {
    [g[n], g[n + by]] = [g[n + by], g[n]];
    PL.routes[PL.sel] = g.flatMap((x) => list.slice(x.from, x.to));
  });
}
function pickHero(id) {
  PL.sel = id;
  // (a click on a tower already showed its siege: the choice of who goes there doesn't close it)
  if (routeTool()) M.sel = null;
  drawMarks();
  drawSide();
}

const HACTS = {
  who: (d) => {
    pickHero(d.id);
    // (in the menu the choice stays open for the objective)
    drawMenu();
  },
  pick: (d) => {
    closeMenu();
    PL.tool = "route";
    pickHero(d.id);
    drawBar();
  },
  close: closeMenu,
  do: (d) => {
    const at = HR.menu;
    const id = PL.sel;
    if (!at || !id) return;
    const m = at.m && M.marks.find((x) => x.id === at.m);
    closeMenu();
    PL.tool = "route";
    M.sel = PL.siege = null;
    addStops(id, d.k === "foe" ? { k: "foe", id: at.id, d: null } : d.k === "go" ? { k: "go", p: [m.x, m.y] } : { k: d.k, m: at.m });
    drawMarks();
  },
  up: (d) => swapGroups(+d.n, -1),
  down: (d) => swapGroups(+d.n, 1),
  cut: (d) => {
    const g = stopGroups(PL.routes[PL.sel] || [])[+d.n];
    if (g) changeHeroRoute(() => PL.routes[PL.sel].splice(g.from, g.to - g.from));
  },
  undo: () => {
    if (!HR.past.length) return;
    PL.routes = JSON.parse(HR.past.pop());
    keepRoutes();
  },
  clear: () => changeHeroRoute(() => delete PL.routes[PL.sel]),
};
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-h]");
  if (b && !b.disabled && HACTS[b.dataset.h]) HACTS[b.dataset.h](b.dataset);
});
wireHeroRoutes();
