// The players of a duel: instead of a fixed chance to hit, each fighter is moved and aimed by somebody with one of four
// levels of skill. It keeps where both are in the Titan's arena, walks, circles and dodges, chooses when each ability is
// worth using, and says whether an attack gets to where the rival really is. sim.js asks it and plays the rest: damage,
// effects and recharges are the same with or without it. The levels and the speeds of what flies are estimates.
"use strict";

Object.assign(DTEXT.pt, {
  whoPlays: "Quem joga",
  whoWays: ["Chance fixa", "IA joga"],
  whoHint: "Na IA, cada lutador é jogado por alguém com um nível de habilidade: anda pela arena, mira, desvia e escolhe a hora de cada habilidade. Um golpe só acerta se chega aonde o rival está.",
  whoOff: "Cada ataque acerta ou erra por sorteio, e as habilidades seguem a estratégia que você montar.",
  aiLevel: "Nível de quem joga",
  aiNames: ["Iniciante", "Casual", "Experiente", "Profissional"],
  aiSays: [
    "Demora a reagir, mira atrasado, anda pouco e solta as habilidades assim que recarregam.",
    "Anda de lado, às vezes desvia, e guarda a cura e a proteção para quando precisa.",
    "Circula o tempo todo, desvia de quase tudo o que dá tempo, interrompe o rival e aproveita quando ele está preso.",
    "Reage na hora, sai do golpe no último instante, guarda cada habilidade para o melhor momento e quase não erra quem anda reto.",
  ],
  aiAim: "Com a IA, a mira e o desvio vêm do nível de quem joga, não de uma chance.",
  aiPlan: "Com a IA, quem joga decide a hora e a ordem. O que você desligar não é usado, e as condições que você mudar continuam valendo.",
  aiRules: "Com a IA só estes dois números contam; o resto vem do nível de cada um.",
  arPlayed: "Arena do Titã, em escala. Posições, desvios, golpes e tempos são os da luta; só o desenho dos ataques é ilustração. Embaixo, as habilidades e cartas de cada um: o número é quanto falta para recarregar.",
  nAi: "A IA é uma estimativa de como alguém joga, não o comportamento de jogadores reais: o tempo de reação, a pontaria, o desvio e a velocidade dos projéteis de cada nível foram escolhidos por esta página. A arena é plana, sem pilares no meio nem cobertura, e só Caleo, Nitro e RSD saem do chão. Os 3 m do corpo a corpo e a lentidão das habilidades sem valor conhecido (30%) também são estimativas.",
  aiWhy: { kill: "para finalizar", stop: "para interromper", combo: "aproveitou que o rival estava preso", setup: "para prender o rival", block: "para se proteger do golpe", heal: "para se recuperar", flee: "para escapar", apart: "para manter distância", shut: "para fechar a saída", proof: "para não ser preso", engage: "para encurtar a distância", press: "para pressionar" },
});
Object.assign(DTEXT.en, {
  whoPlays: "Who plays",
  whoWays: ["Fixed chance", "AI plays"],
  whoHint: "With the AI, each fighter is played by somebody with a level of skill: they move around the arena, aim, dodge and choose when to use each ability. An attack only lands if it gets to where the rival is.",
  whoOff: "Each attack hits or misses by a roll, and abilities follow the strategy you set up.",
  aiLevel: "Level of the player",
  aiNames: ["Beginner", "Casual", "Skilled", "Pro"],
  aiSays: [
    "Slow to react, aims behind, moves little and uses abilities as soon as they are ready.",
    "Strafes, dodges now and then, and keeps heals and protection for when they are needed.",
    "Always circling, dodges most of what can be dodged, interrupts the rival and makes use of it when they are held.",
    "Reacts at once, steps out at the last moment, keeps each ability for the best time and rarely misses who walks straight.",
  ],
  aiAim: "With the AI, aim and dodging come from the player's level, not from a chance.",
  aiPlan: "With the AI, the player decides when and in what order. What you turn off is not used, and the conditions you change still apply.",
  aiRules: "With the AI only these two numbers count; the rest comes from each one's level.",
  arPlayed: "The Titan's arena, to scale. Positions, dodges, hits and times are the fight's; only the look of the attacks is an illustration. At the bottom, each one's abilities and cards: the number is the recharge time left.",
  nAi: "The AI is an estimate of how somebody plays, not the behaviour of real players: each level's reaction time, aim, dodging and the speed of what flies were chosen by this page. The arena is flat, with no pillars in the middle or cover, and only Caleo, Nitro and RSD leave the ground. The 3 m of melee attacks and the slowdown of abilities without a known value (30%) are estimates too.",
  aiWhy: { kill: "to finish", stop: "to interrupt", combo: "while the rival was held", setup: "to hold the rival", block: "to block the attack", heal: "to recover", flee: "to escape", apart: "to keep its distance", shut: "to shut the way out", proof: "to resist the control", engage: "to close in", press: "to press on" },
});

const BRAIN = (() => {
  const STEP = 0.05; // s between two looks at the ground
  const WALL = 20.5; // m from the middle to the pillars
  const DOOR = [0.928, -0.372]; // the line between the two gates, where a fight starts
  const BODY = 0.5; // m from the middle of a fighter to its side, with its bubble of shield
  const TURN = 0.09; // s to change pace
  /** react = s to answer what it sees; think = s between two decisions; aim = how far off it points (degrees); lag = s
   *  its aim stays behind; lead = how well it aims ahead; strafe = how much it moves aside; flip = s between two
   *  changes of side; evade = how often it gets out of the way of an ability; noise = how often it chooses badly. */
  const LEVELS = [
    null,
    { react: 0.65, think: 0.6, aim: 2.9, lag: 0.34, lead: 0.35, strafe: 0.3, flip: [2, 4.5], evade: 0.12, noise: 0.9, wait: 0 },
    { react: 0.46, think: 0.35, aim: 2, lag: 0.26, lead: 0.65, strafe: 0.6, flip: [1.1, 2.6], evade: 0.45, noise: 0.45, wait: 2 },
    { react: 0.33, think: 0.2, aim: 1.35, lag: 0.2, lead: 0.86, strafe: 0.85, flip: [0.55, 1.6], evade: 0.75, noise: 0.18, wait: 5 },
    { react: 0.23, think: 0.1, aim: 0.85, lag: 0.15, lead: 0.97, strafe: 1, flip: [0.32, 1.05], evade: 0.94, noise: 0.05, wait: 6 },
  ];
  /** How fast each attack flies, in m/s (0 = at once); fast = what is not here. blast = m around it that count. */
  const FAST = 150;
  const FLY = {
    "apex-9": { s1: { v: 50, blast: 2 } },
    artheya: { p: [{ v: 70 }], s0: { v: 60 }, s1: { v: 60 }, s2: { v: 50 } },
    caleo: { p: [{ v: 30 }], s0: { v: 20 }, s1: { v: 30 }, s2: { v: 40 } },
    "cel-george-smith": { s0: { v: 28, homing: true }, s2: { v: FAST } },
    "daniel-slater": { p: [{ v: 0 }], s0: { v: 40 } },
    "dr-j-stern": { p: [{ v: 30, blast: 2 }, { v: 0 }], s2: { v: 18 } },
    hbv: { s1: { v: 0 } },
    kali: { p: [{ v: 33.25, blast: 1.2 }, { v: 0, homing: true }], s2: { v: 35, blast: 3 } },
    marte: { p: [{ v: 0 }, { v: 30 }], s0: { v: 39, blast: 0.38 } },
    nitro: { p: [{ v: 60, blast: 2 }], s2: { v: 30 } },
    "r3-prometheus": { p: [{ v: 12, blast: 1.2 }], s2: { v: 20 } },
    rsd: { s0: { v: 16 }, s1: { v: 20 }, s2: { v: 0 } },
    "ten-c-jones": { s2: { v: 22 } },
    "vael-um": { p: [{ v: 35, homing: true }], s0: { v: 20 }, s2: { v: 0, blast: 0.8 } },
  };
  const LOCK = 1.5; // s of casting from which the place is chosen at the start, not at the end
  const DASH = 25; // m/s of who leaps at the rival

  const rot = (u, s) => [-u[1] * s, u[0] * s];
  const len = (v) => Math.sqrt(v[0] * v[0] + v[1] * v[1]);
  const unit = (v) => {
    const l = len(v);
    return l > 1e-9 ? [v[0] / l, v[1] / l] : [1, 0];
  };

  /** The two minds of one fight. w = what sim.js lets them see: {prep, sides, fs, dist, has, controlled, still, speedAt,
   *  statsAt, castable, bursting, back (share of the pace kept when backing away), blind, seed}. */
  function make(w) {
    const { prep, sides, fs } = w;
    const lv4 = sides.map((s, i) => (prep[i].unit ? null : LEVELS[clamp(Math.round(s.ai) || 3, 1, 4)]));
    const dieM = [0, 1].map((i) => dice(w.seed * 8 + 41 + i)); // moves
    const dieC = [0, 1].map((i) => dice(w.seed * 8 + 43 + i)); // choices
    const dieA = [0, 1].map((i) => [dice(w.seed * 8 + 45 + i), dice(w.seed * 8 + 47 + i)]); // aim: primary, abilities
    const bell = (d) => Math.sqrt(-2 * Math.log(1 - d() * 0.9999)) * Math.cos(6.2831853 * d());
    const between = (d, [a, b]) => a + (b - a) * d();
    const hurts = [[], []]; // the last blows each one took: [t, damage]
    // who has a burst of speed
    const boosts = (it) => it.acts.some((a) => a.do === "boost");
    const fast = prep.map((p) => p.items.some(boosts));
    const roots = prep.map((p) => !p.speed || !p.want || p.want.k === "stay");

    // ---- where they are
    const d0 = Math.max(w.dist, 0.5);
    const lone = roots[0] !== roots[1] ? (roots[0] ? 0 : 1) : null;
    const P = [0, 1].map((i) => {
      const s = i ? 1 : -1;
      let x = (s * d0) / 2;
      // who does not move stands near the middle
      if (lone != null) {
        const o = (lone ? 1 : -1) * clamp(d0 - 24, 0, 30);
        x = i === lone ? o : o - (lone ? 1 : -1) * d0;
      }
      return [DOOR[0] * x, DOOR[1] * x];
    });
    const V = [[0, 0], [0, 0]];
    const past = [[P[0][0], P[0][1]], [P[1][0], P[1][1]]]; // positions by the step: x, y, x, y…
    // who goes up and down: metres above the ground now and by the step, the jump under way and the fuel of its flight
    const Z = [0, 0];
    const tall = prep.map((p) => (p.air || p.runs ? [0] : null));
    const air = prep.map((p) => ({ from: -9, to: -9, up: 0, next: 0.4, jet: false, turned: true, fuel: p.air && p.air.jet ? p.air.jet.lasts : 0, at: 0 }));
    const high = (i, t) => {
      const h = tall[i];
      if (!h) return 0;
      if (!k || t >= k * STEP - 1e-9) return Z[i];
      const x = Math.max(t, 0) / STEP,
        n = Math.min(Math.floor(x), k - 1);
      return h[n] + (h[n + 1] - h[n]) * (x - n);
    };
    let k = 0, // the step begun
      now = 0;
    function posAt(i, t) {
      if (!k || t >= k * STEP - 1e-9) return [P[i][0] + V[i][0] * (t - now), P[i][1] + V[i][1] * (t - now)];
      const x = Math.max(t, 0) / STEP;
      const n = Math.min(Math.floor(x), k - 1),
        f = x - n,
        h = past[i];
      return [h[n * 2] + (h[n * 2 + 2] - h[n * 2]) * f, h[n * 2 + 1] + (h[n * 2 + 3] - h[n * 2 + 1]) * f];
    }
    const paceAt = (i, t) => {
      const n = clamp(Math.floor(t / STEP), 0, k);
      if (n >= k) return V[i];
      const h = past[i];
      const v = [(h[n * 2 + 2] - h[n * 2]) / STEP, (h[n * 2 + 3] - h[n * 2 + 1]) / STEP];
      // (a leap is no pace to aim by)
      return len(v) > (fast[i] ? 60 : 25) ? [0, 0] : v;
    };
    const flat = () => {
      const x = P[0][0] - P[1][0],
        y = P[0][1] - P[1][1];
      return Math.max(Math.sqrt(x * x + y * y), 0.01);
    };
    const gap = () => {
      const z = Z[0] - Z[1];
      const d = flat();
      return z ? Math.sqrt(d * d + z * z) : d;
    };
    let begun = -1; // the last step whose pace is decided
    function advance(t) {
      for (const i of [0, 1]) {
        const was = [P[i][0], P[i][1]];
        P[i][0] += V[i][0] * (t - now);
        P[i][1] += V[i][1] * (t - now);
        for (const f of fs) if (f.wall && f.wall.solid && t < f.wall.from + f.wall.dur) stopAt(i, f.wall.spot, was);
      }
      now = t;
    }
    /** Nobody goes through a solid wall: along it, at most. */
    function stopAt(i, z, was) {
      const on = (p) => [(p[0] - z.at[0]) * z.u[0] + (p[1] - z.at[1]) * z.u[1], (p[0] - z.at[0]) * -z.u[1] + (p[1] - z.at[1]) * z.u[0]];
      const a = on(was),
        b = on(P[i]);
      const side = Math.sign(a[0]) || 1;
      if (Math.abs(b[1]) > z.half || b[0] * side >= 0.5 || Math.abs(a[0]) > 3) return;
      const back = 0.5 * side - b[0];
      P[i][0] += z.u[0] * back;
      P[i][1] += z.u[1] * back;
    }

    // ---- what each one has in mind
    const mind = [0, 1].map((i) => ({ thinkAt: lv4[i] ? lv4[i].react * (0.5 + dieC[i]()) : 0, planAt: 0, side: 0, round: dieM[i]() < 0.5 ? 1 : -1, flipAt: 0.2 + dieM[i]() * 1.2, aside: lv4[i] ? lv4[i].strafe : 0, range: fs[i].want ? fs[i].want.at : null, evade: null, since: [], leapFrom: null, zone: null, off: 0, spread: 0 }));
    for (const m of mind) m.side = m.round;
    const zones = [];
    const left = (i) => fs[i].h + fs[i].s;
    const until = (i, t, states) => fs[i].statuses.reduce((m, s) => (states.includes(s[0]) && s[1] > t ? Math.max(m, s[1] - t) : m), 0);
    const HOLD = ["stun", "freeze", "root"];
    const fly = (i, key, form) => {
      const f = FLY[sides[i].hero] || {};
      return (key === "p" ? (f.p || [])[form || 0] : f[key]) || null;
    };
    const shapeOf = [new Map(), new Map()];
    const shape = (i, it) => {
      if (!shapeOf[i].has(it)) shapeOf[i].set(it, (it.key[0] === "s" && WALK.shapes(sides[i], it.key)[0]) || {});
      return shapeOf[i].get(it);
    };
    /** Does its flight come after its cast (a wave on the ground, a shield that comes back)? */
    const apart = (it) => !!it.more && !!(it.more.wave || it.more.flies);
    /** Seconds between the place being chosen and the ability getting there. */
    function flight(i, it, d) {
      if (it.more && it.more.wave) return d / lv(it.more.wave, it.sl);
      if (apart(it)) return d / it.more.flies;
      const s = shape(i, it);
      if (it.cast >= LOCK && s.anchor === "aim") return it.cast - 0.5;
      if (it.carry != null) return Math.min(d / DASH, 0.5);
      if (s.anchor === "self") return 0;
      const f = fly(i, it.key);
      const v = f ? f.v : 40;
      return v ? Math.min(d / v, 1.6) : 0;
    }
    /** Does it strike all around its user? */
    const around = (i, it) => shape(i, it).anchor === "self" && shape(i, it).shape === "circle" && !!shape(i, it).radius && it.carry == null && !(it.more && it.more.wave);
    /** The same of fighter i: some have no bubble, and are harder to hit. */
    const body = (i) => (sides[i].hero.startsWith("titan") ? 2 : BODY * (WALK.BARE[sides[i].hero] ?? 1));
    /** Metres around the place where it still counts. */
    function width(i, it) {
      const s = shape(i, it),
        BODY = body(1 - i);
      if (it.more && it.more.wave) return 4.2;
      if (it.carry != null) return Math.max(s.radius || 0, 1.2) + BODY;
      if (s.shape === "circle" && s.radius) return s.radius + BODY * 0.5;
      if (s.shape === "rect") return Math.max((s.width || 2) / 2, 1) + BODY;
      return ((fly(i, it.key) || {}).blast || 0.25) + BODY;
    }
    /** How likely ability `it` is to get to the rival, as its user sees it. */
    function chance(t, i, it) {
      const j = 1 - i,
        d = gap();
      if (prep[j].solid || it.sure) return 1;
      // it would only hit the rival's barrier
      if (lv4[i].wait >= 2 && w.walled(t, i, { item: it })) return 0.02;
      const r = width(i, it);
      if (around(i, it)) return d <= r ? 1 : 0.1;
      const F = flight(i, it, d);
      const held = until(j, t, HOLD);
      const free = Math.max(F + (F > 1 ? 0 : 0.1) - Math.max(held - (F > 1 ? 0 : it.cast), 0), 0);
      const runs = w.speedAt(j, t) * free * (lv4[j] ? 0.75 : 0);
      return clamp((r + 0.5) / (runs + d * Math.tan((lv4[i].aim * Math.PI) / 180) + 0.5), 0.05, 1);
    }

    /** Does an attack of side i reach the rival at second t? x = {form} for the primary attack (mode = the weapon mode
     *  that fires it) or {item}. Returns {hit, at: the point it went to}. */
    function strike(t, i, x) {
      const j = 1 - i;
      const L = lv4[i];
      const die = dieA[i][x.item ? 1 : 0];
      const [n1, n2, n3] = [bell(die), die(), bell(die)];
      const there = posAt(j, t);
      const d = gap();
      let F, r, homing = false, close = false;
      if (x.item) {
        const from = mind[i].leapFrom && mind[i].leapFrom.t === t ? mind[i].leapFrom.d : d;
        F = flight(i, x.item, from);
        r = width(i, x.item);
        homing = !!(fly(i, x.item.key) || {}).homing;
        if (around(i, x.item)) return { hit: d <= r, at: posAt(i, t) };
        // (a wave on the ground goes under who is in the air)
        if (x.item.more && x.item.more.wave && high(j, t) > 1.2) return { hit: false, at: there };
      } else {
        const f = fly(i, x.mode || "p", x.form ? x.form.k : 0) || { v: FAST };
        F = f.v ? Math.min(d / f.v, 1.5) : 0;
        homing = !!f.homing;
        close = !!x.form && x.form.reach != null && x.form.reach <= 5;
        const BODY = body(j);
        r = BODY + (f.blast || 0);
        if (x.form && x.form.cone) r = BODY + 0.4 + d * 0.3;
        // (a swing takes in more than a shot, but the other one is never still)
        else if (close) r = Math.max(r, 0.35 + BODY);
      }
      const blind = w.has(i, "blind", t) ? w.blind : 0;
      const tr = t - F,
        seen = tr - L.lag;
      const a = posAt(j, seen),
        v = paceAt(j, Math.max(seen, 0));
      // (nobody runs straight on for as long as what falls from the sky takes)
      const lead = L.lead * (1 - blind) * (0.85 + 0.3 * n2) * (F > 2 ? 0.25 : 1);
      const p = [a[0] + v[0] * (t - seen) * lead, a[1] + v[1] * (t - seen) * lead];
      const me = posAt(i, Math.max(tr, 0));
      const u = unit([p[0] - me[0], p[1] - me[1]]);
      // (pointing from the hip while on the move is a little worse)
      const sway = Math.tan((L.aim * (1 + len(V[i]) * 0.03) * (1 + blind * 5) * Math.PI) / 180) * Math.max(d, close ? 4.5 : 1.5);
      const e = [p[0] + rot(u, 1)[0] * n1 * sway - there[0], p[1] + rot(u, 1)[1] * n1 * sway - there[1]];
      let off = Math.abs(e[0] * -u[1] + e[1] * u[0]);
      // what falls on the ground has to be right in depth, too
      const s = x.item ? shape(i, x.item) : null;
      if (s && s.shape === "circle" && x.item.carry == null) off = Math.hypot(off, e[0] * u[0] + e[1] * u[1] + n3 * sway * 0.6);
      // up or down, too, of who does not keep its feet on the ground
      if (tall[j]) {
        const z = high(j, seen);
        const up = (z - high(j, seen - STEP)) / STEP;
        const dz = z + up * (t - seen) * lead - high(j, t);
        off = Math.sqrt(off * off + dz * dz);
      }
      if (homing) off *= 0.35;
      // what bends a little towards who it passes near
      const bend = prep[i].bends;
      if (bend && x.form && x.form.k === bend.form && off <= bend.near) off *= 0.65;
      return { hit: off <= r, at: [there[0] + e[0], there[1] + e[1]] };
    }

    // ---- moving

    /** The rival starts an ability: whoever is quick enough gets ready to step aside. */
    function seen(t, j, idx) {
      const i = 1 - j;
      const L = lv4[i];
      if (!L || roots[i]) return;
      const it = prep[j].items[idx];
      if (!it.aims || dieC[i]() > L.evade) return;
      const d = gap();
      const F = flight(j, it, d);
      const land = t + it.cast + (apart(it) ? F : 0);
      const notice = t + L.react * (0.8 + 0.4 * dieC[i]());
      if (notice >= land) return;
      // a good one waits until the rival has chosen the place; the others run as soon as they see it
      const locked = land - F;
      const from = fs[i].want && L.wait >= 5 ? Math.max(notice, locked - 0.05) : notice;
      mind[i].evade = { from, to: Math.max(land, notice + 0.25) + 0.1, side: 0, wide: width(j, it) > 4, me: around(j, it), big: it.hard || it.acts.reduce((v, a) => v + (a.do === "damage" ? a.amount * a.hits : 0), 0) > left(i) * 0.1 };
    }
    // ---- what comes back to the hand
    /** Where something side i threw at second `t0` towards `at` gets after `far` metres. */
    function ahead(i, t0, at, far) {
      const a = posAt(i, Math.max(t0, 0)),
        u = unit([at[0] - a[0], at[1] - a[1]]);
      return [a[0] + u[0] * far, a[1] + u[1] * far];
    }
    const off = (i, p) => Math.hypot(P[i][0] - p[0], P[i][1] - p[1]);
    /** Is the rival in the straight way from `from` to the hand of side i? */
    function crosses(i, from, it) {
      const j = 1 - i;
      const u = unit([P[i][0] - from[0], P[i][1] - from[1]]),
        d = [P[j][0] - from[0], P[j][1] - from[1]];
      const along = d[0] * u[0] + d[1] * u[1];
      return along > 0 && along < off(i, from) + body(j) && Math.abs(d[0] * u[1] - d[1] * u[0]) <= width(i, it);
    }
    /** It turned: its target, if quick enough, steps out of the way before second `at`. */
    function returns(t, i, at) {
      const j = 1 - i;
      const L = lv4[j];
      if (!L || roots[j] || mind[j].evade || dieC[j]() > L.evade) return;
      const from = Math.max(t + L.react * (0.8 + 0.4 * dieC[j]()), at - 0.45);
      if (from < at) mind[j].evade = { from, to: at + 0.1, side: 0, wide: false, me: false };
    }
    const towards = (i) => unit([P[1 - i][0] - P[i][0], P[1 - i][1] - P[i][1]]);
    /** The side (1 or -1) with more room to step to. */
    function room(i, u) {
      const n = rot(u, 1);
      const inward = -(P[i][0] * n[0] + P[i][1] * n[1]);
      return Math.abs(inward) > 4 ? Math.sign(inward) : -mind[i].side;
    }
    /** An area of side i on the ground. at = its centre (null = it goes with its user). */
    function zone(t, i, it, at, to) {
      const s = shape(i, it);
      const mine = s.anchor === "self" && it.more && it.more.channel;
      if (it.more && it.more.pass) {
        // it burns on from where its user is, the way it flies
        const run = fs[i].run,
          u = (run && run.u) || towards(i);
        const l = Math.max(s.length, s.width);
        const z = { i, from: t, at: [P[i][0] + (u[0] * l) / 2, P[i][1] + (u[1] * l) / 2], r: l / 2, to, low: true, box: { u: rot(u, 1), l: l / 2, w: Math.min(s.length, s.width) / 2 } };
        zones.push(z);
        return z;
      }
      const z = { i, from: t, at: mine ? null : s.anchor === "self" ? posAt(i, t) : at || posAt(1 - i, t), r: s.radius || 4, to, box: null };
      if (s.shape === "rect") z.box = { u: towards(i), l: Math.max(s.length, s.width) / 2, w: Math.min(s.length, s.width) / 2 };
      zones.push(z);
      return z;
    }
    /** A barrier that side i puts up `ahead` metres in front of it, towards the rival. */
    function wall(i, ahead, half) {
      const u = towards(i);
      return { at: [P[i][0] + u[0] * ahead, P[i][1] + u[1] * ahead], u, half };
    }
    /** Where the line between fighter i and the rival goes through barrier z, or null when it doesn't. */
    function behind(i, z) {
      const side = (p) => (p[0] - z.at[0]) * z.u[0] + (p[1] - z.at[1]) * z.u[1];
      const me = P[i],
        foe = P[1 - i];
      const a = side(me),
        b = side(foe);
      if (a * b >= 0) return null;
      const f = a / (a - b);
      const x = [me[0] + (foe[0] - me[0]) * f - z.at[0], me[1] + (foe[1] - me[1]) * f - z.at[1]];
      return Math.abs(x[0] * -z.u[1] + x[1] * z.u[0]) <= z.half ? [x[0] + z.at[0], x[1] + z.at[1]] : null;
    }
    function inside(z, i, p = P[i]) {
      if (z.low && Z[i] > 2) return false;
      const c = z.at || P[z.i];
      const x = p[0] - c[0],
        y = p[1] - c[1],
        BODY = body(i);
      // (a wall of fire lies across the way)
      if (z.box) return Math.abs(x * z.box.u[0] + y * z.box.u[1]) <= z.box.w + BODY && Math.abs(x * -z.box.u[1] + y * z.box.u[0]) <= z.box.l + BODY;
      return Math.hypot(x, y) <= z.r + BODY * 0.5;
    }

    /** What fighter i wants to do about the distance. */
    function plan(t, i) {
      const L = lv4[i],
        m = mind[i],
        j = 1 - i,
        want = fs[i].want;
      const share = fs[i].share(),
        theirs = fs[j].share();
      // (who fights close stays well inside its reach)
      let range = want.k === "in" ? Math.max(want.at * 0.72, 1.1) : want.at;
      // some go after whoever does not fight close, unless they are losing
      const bold = want.press && !(fs[j].want && fs[j].want.k === "in") && !(L.wait >= 2 && share < 0.35 && theirs > share + 0.1);
      if (bold) range = Math.min(range, want.press);
      if (want.k === "keep") {
        const foe = fs[j].want;
        // out of the hands of who fights close
        if (L.wait >= 2 && foe && foe.k === "in" && range > 8) range = Math.max(range, Math.min(foe.at + 9, 22));
        if (L.wait >= 2 && share < 0.35 && theirs > share + 0.1 && range > 8) range = Math.min(range + 5, 25);
        else if (L.wait >= 5 && theirs < 0.25 && share > theirs) range = Math.max(range - 5, Math.min(range, 6));
        // something ready that only works nearer
        if (L.wait >= 5 && share > 0.35)
          prep[i].items.forEach((it, n) => {
            if (it.aims && it.reach != null && it.reach < range && fs[i].ready[n] <= t + 1 && (it.when || []).length === 0) range = Math.max(it.reach * 0.85, 2);
          });
      }
      // the rival is shut in a trap of time, or a colossus for a while: far from there
      if (want.k === "keep" && L.wait >= 2 && ((until(j, t, ["freeze"]) > 0.6 && until(j, t, ["invincible"]) > 0.6) || (fs[j].mode && fs[j].mode.giant))) range = Math.max(range, 21);
      // room for a run over the rival
      if (prep[i].runs && L.wait >= 2 && prep[i].items.some((it, n) => it.more && it.more.pass && fs[i].ready[n] <= t + 1)) range = Math.max(range, 18);
      // who lives on its healing keeps out of the fight while it recharges
      const shy = L.wait >= 5 && healing(i, t);
      if (shy && want.k === "keep") range = Math.min(range + 6, 26);
      // nobody is falling: both dare to get closer
      if (range > 8 && t > 15 && !shy) range = Math.max(range * clamp(1 - (t - 15) / 70, 0.4, 1), 7);
      m.range = Math.max(range + m.off, 1);
      m.shy = shy;
      if (t >= m.flipAt) {
        m.side = -m.side;
        // it goes round the rival one way, with short steps back to be hard to read; now and then it turns for good
        if (dieM[i]() < 0.12) m.round = -m.round;
        m.flipAt = t + between(dieM[i], L.flip) * (m.side === m.round ? 1.9 : 0.6) * (shy ? 0.6 : 1);
        // the weak ones stop now and then, and never find quite the right distance
        m.aside = L.strafe * (L.wait >= 5 ? 0.8 + 0.2 * dieM[i]() : dieM[i]() < L.strafe ? 1 : 0.15);
        m.off = want.k === "keep" ? (dieM[i]() - 0.5) * (5 - L.strafe * 4) : 0;
      }
    }

    /** Where fighter i heads now, as a speed (m/s). */
    function head(t, i) {
      const pace = w.speedAt(i, t);
      if (roots[i] || !pace) return [0, 0];
      // something big that walks after its rival
      if (!lv4[i]) {
        const k = clamp((flat() - fs[i].want.at) / 1.5, 0, 1) * pace;
        return towards(i).map((x) => x * k);
      }
      const m = mind[i],
        L = lv4[i],
        j = 1 - i;
      const u = towards(i);
      const d = gap();
      let v;
      const e = m.evade;
      const trap = L.wait >= 2 ? zones.find((z) => z.i === j && z.to > t && t > z.from + L.react && inside(z, i)) : zones.find((z) => z.i === j && z.to > t && t > z.from + 1.3 && inside(z, i));
      if (e && t >= e.to) m.evade = null;
      // (getting out of the fire comes first)
      if (e && t >= e.from && t < e.to && !trap) {
        // aside, and away when what comes is wide: a good one turns against the way it was going
        if (!e.side) {
          const n = rot(towards(j), 1);
          const way = V[i][0] * n[0] + V[i][1] * n[1];
          e.side = L.wait >= 2 && Math.abs(way) > 0.5 ? -Math.sign(way) : room(i, towards(j));
          m.side = -e.side;
          m.flipAt = Math.max(m.flipAt, e.to + 0.2);
        }
        const n = rot(towards(j), e.side);
        v = e.me ? [-u[0], -u[1]] : e.wide ? unit([n[0] - u[0] * 0.6, n[1] - u[1] * 0.6]) : n;
      } else if (trap) {
        const c = trap.at || P[j];
        const out = [P[i][0] - c[0], P[i][1] - c[1]];
        if (trap.box) {
          const s = Math.sign(out[0] * trap.box.u[0] + out[1] * trap.box.u[1]) || -1;
          v = [trap.box.u[0] * s, trap.box.u[1] * s];
        } else v = len(out) > 0.4 ? unit(out) : rot(u, m.side);
      } else if (w.has(j, "invisible", t)) {
        // it cannot see the rival: it keeps moving
        v = rot(u, m.side);
      } else {
        const off = d - m.range;
        const radial = clamp(off / (fs[i].want.k === "in" ? 0.8 : 2), -1, 1);
        const close = fs[i].want.k === "in";
        // a solid wall in the way: round its nearer end
        const shut = fs.map((f) => f.wall).find((z) => z && z.solid && t < z.from + z.dur && behind(i, z.spot));
        // who closes in goes in zigzag while it is being shot at, and circles once there
        const aside = m.aside * (Math.abs(radial) > 0.6 ? (close && d > 6 ? 0.55 : close ? 0.2 : 0.7) : close ? 0.6 : 1);
        const r = close && radial < 0 ? radial * 0.4 : radial;
        v = [u[0] * r + rot(u, m.side)[0] * aside, u[1] * r + rot(u, m.side)[1] * aside];
        const mine = L.wait >= 2 && !close ? w.wallOf(i, t) : null;
        const theirs = L.wait >= 2 ? w.wallOf(j, t) : null;
        if (shut && (close || off > 0)) {
          const z = shut.spot;
          const along = (P[i][0] - z.at[0]) * -z.u[1] + (P[i][1] - z.at[1]) * z.u[0];
          const s = Math.sign(along) || m.side;
          const end = [z.at[0] - z.u[1] * s * (z.half + 1.5), z.at[1] + z.u[0] * s * (z.half + 1.5)];
          v = unit([end[0] - P[i][0], end[1] - P[i][1]]);
        } else if (mine && d > 5) {
          // behind its own barrier, keeping it between the two
          const b = unit([mine.at[0] - P[j][0], mine.at[1] - P[j][1]]);
          const to = [mine.at[0] + b[0] * 2 - P[i][0], mine.at[1] + b[1] * 2 - P[i][1]];
          const n = Math.min(len(to), 1);
          const go = unit(to);
          const sway = rot(u, m.side);
          v = [go[0] * n + sway[0] * 0.3 * aside, go[1] * n + sway[1] * 0.3 * aside];
        } else if (theirs && behind(j, theirs)) {
          // round the rival's barrier, always the same way
          m.side = m.round;
          m.flipAt = Math.max(m.flipAt, t + 0.3);
          v = [u[0] * Math.max(r, 0.3) + rot(u, m.side)[0], u[1] * Math.max(r, 0.3) + rot(u, m.side)[1]];
        }
        // it stays in the field that heals it, unless somebody is on top of it
        const own = L.wait >= 2 && !(fs[j].want && fs[j].want.k === "in" && d < 9) ? fs[i].hots.find((h) => h.spot && h.end > t) : null;
        if (own) {
          const c = [own.spot.at[0] - P[i][0], own.spot.at[1] - P[i][1]];
          const out = clamp((len(c) - own.spot.r + 4) / 3, 0, 1);
          if (out > 0) v = [v[0] * (1 - out) + unit(c)[0] * out, v[1] * (1 - out) + unit(c)[1] * out];
        }
        // what it threw is coming back to its hand: it keeps the rival in the way
        const leg = L.wait >= 5 ? fs[i].legs.find((x) => x[1].end) : null;
        if (leg) {
          const from = leg[1].end;
          const foe = [P[j][0] + V[j][0] * 0.15, P[j][1] + V[j][1] * 0.15];
          const line = unit([foe[0] - from[0], foe[1] - from[1]]);
          const n = rot(line, 1);
          const miss = (foe[0] - P[i][0]) * n[0] + (foe[1] - P[i][1]) * n[1];
          const k = clamp(miss / 0.6, -1, 1);
          v = [v[0] * (1 - Math.abs(k)) + n[0] * k, v[1] * (1 - Math.abs(k)) + n[1] * k];
        }
        if (close && d < m.range + 6) v = [v[0] + (V[j][0] / pace) * L.lead, v[1] + (V[j][1] / pace) * L.lead];
        const l = len(v);
        if (l > 1) v = [v[0] / l, v[1] / l];
      }
      // nobody who sees an area on the ground walks into it
      if (!trap && L.wait >= 2) {
        const soon = [P[i][0] + v[0] * pace * 0.35, P[i][1] + v[1] * pace * 0.35];
        if (zones.some((z) => z.i === j && z.at && z.to > t + 0.3 && t > z.from + L.react && inside(z, i, soon))) {
          const n = rot(u, 1);
          const way = Math.sign(v[0] * n[0] + v[1] * n[1]) || 1;
          v = [-n[0] * way, -n[1] * way];
          m.side = -way;
          m.round = -way;
        }
      }
      // the wall: along it, towards the open side
      const far = len(P[i]);
      if (far > WALL - 5) {
        const r = [P[i][0] / far, P[i][1] / far];
        const out = v[0] * r[0] + v[1] * r[1];
        const near = clamp((far - (WALL - 5)) / 5, 0, 1);
        if (out > 0) {
          const s = Math.sign(v[0] * -r[1] + v[1] * r[0]) || m.side;
          // (whoever is against it goes on round that way)
          if (near > 0.6) m.round = m.side;
          const l = len(v);
          const keep = out * (1 - near);
          const along = Math.sqrt(Math.max(l * l - keep * keep, 0)) * s;
          v = [r[0] * keep - r[1] * along - r[0] * near * near * 0.5, r[1] * keep + r[0] * along - r[1] * near * near * 0.5];
        }
      }
      // slower when it goes backwards
      const back = -(v[0] * u[0] + v[1] * u[1]);
      const k2 = pace * (back > 0 && !w.bursting(i, t) ? 1 - (1 - w.back) * Math.min(back, 1) : 1);
      return [v[0] * k2, v[1] * k2];
    }

    /** One step of the clock: decisions, then the pace of both until the next one. */
    function tick(t) {
      const at = Math.floor(t / STEP + 1e-6);
      if (at <= begun) return;
      k = begun = at;
      for (const i of [0, 1]) {
        // nobody goes through the pillars or through the other
        const far = len(P[i]);
        if (far > WALL) P[i] = [(P[i][0] * WALL) / far, (P[i][1] * WALL) / far];
      }
      const d = flat();
      if (d < 1 && Math.abs(Z[0] - Z[1]) < 1.5) {
        const u = towards(0);
        const free = [0, 1].map((i) => (roots[i] ? 0 : 1));
        const sum = free[0] + free[1] || 1;
        for (const i of [0, 1]) for (const a of [0, 1]) P[i][a] += (i ? 1 : -1) * u[a] * ((1 - d) * free[i]) / sum;
      }
      for (const i of [0, 1]) {
        past[i][k * 2] = P[i][0];
        past[i][k * 2 + 1] = P[i][1];
        if (tall[i]) tall[i][k] = Z[i] = rise(t, i);
        const m = mind[i];
        if (lv4[i] && !roots[i] && t >= m.planAt) {
          plan(t, i);
          m.planAt = t + lv4[i].think * 0.5;
        }
        // in the air, pushed away
        const th = fs[i].thrown;
        if (th && th.to > t + 1e-9) {
          V[i] = [th.u[0] * th.v, th.u[1] * th.v];
          continue;
        }
        // fast flight: straight on, with a slow turn towards the rival until it is past it
        const run = fs[i].run;
        if (run && run.to > t + 1e-9 && !w.still(i, t)) {
          const u = towards(i);
          const c = run.u[0] * u[0] + run.u[1] * u[1],
            s = run.u[0] * u[1] - run.u[1] * u[0];
          if (c > 0.3 && flat() > 6) {
            const a = clamp(Math.atan2(s, c), -0.045, 0.045);
            run.u = unit([run.u[0] * Math.cos(a) - run.u[1] * Math.sin(a), run.u[0] * Math.sin(a) + run.u[1] * Math.cos(a)]);
          }
          const pace = w.speedAt(i, t);
          V[i] = [run.u[0] * pace, run.u[1] * pace];
          // (at the wall it turns)
          if (len([P[i][0] + V[i][0] * 0.2, P[i][1] + V[i][1] * 0.2]) > WALL && P[i][0] * run.u[0] + P[i][1] * run.u[1] > 0) run.to = t;
          continue;
        }
        const h = head(t, i);
        const f = w.still(i, t) || fs[i].holdT > t ? 1 : 1 - Math.exp(-STEP / TURN);
        V[i] = [V[i][0] + (h[0] - V[i][0]) * f, V[i][1] + (h[1] - V[i][1]) * f];
      }
    }

    /** Metres above the ground of fighter i now: a jump, a flight on its energy bar, a fast flight. */
    function rise(t, i) {
      const p = prep[i],
        a = air[i],
        run = fs[i].run;
      if (p.runs) return clamp(Z[i] + (run && run.to > t ? 0.7 : -0.5), 0, p.runs.s ? 5 : 0);
      const A = p.air;
      const L = lv4[i];
      if (!A || !L) return 0;
      if (A.jet && a.to <= t) a.fuel = Math.min(a.fuel + (t - a.at) * (A.jet.lasts / A.jet.refill), A.jet.lasts);
      a.at = Math.max(a.at, t);
      const down = w.still(i, t) || fs[i].holdT > t;
      if (down && a.to > t + 0.2) a.to = t + 0.2;
      const th = fs[i].thrown;
      if (th && th.to > t && a.to <= t && fs[i].kickAt > t) Object.assign(a, { from: t, to: th.to + 0.35, up: 3.5, jet: false, turned: true });
      else if (a.to <= t && t >= a.next && !down) {
        const fly = A.jet && a.fuel > 0.8;
        const burn = fly ? Math.min(a.fuel, 1.1 + dieM[i]() * 0.6) : 0;
        a.fuel -= burn;
        Object.assign(a, { from: t, to: t + A.s + burn, up: A.up + (fly ? 1.8 : 0), jet: fly, turned: !A.flip });
        // (the weak ones spend more time on the ground)
        a.next = a.to + A.rest * (1 + (1 - L.strafe) * 4) * (0.7 + dieM[i]() * 0.6);
      }
      if (t >= a.to) return 0;
      const x = (t - a.from) / (a.to - a.from);
      // a turn in the air, to the side it was not going
      if (!a.turned && x > 0.35 && A.flip && !(th && th.to > t)) {
        a.turned = true;
        const e = mind[i].evade;
        if (dieM[i]() < 0.35 + L.strafe * 0.6) {
          const u = towards(i);
          const way = V[i][0] * -u[1] + V[i][1] * u[0];
          const s = e && e.side ? e.side : -(Math.sign(way) || mind[i].side);
          const off = flat() - mind[i].range;
          const go = unit([-u[1] * s + u[0] * clamp(off / 4, -1, 1), u[0] * s + u[1] * clamp(off / 4, -1, 1)]);
          const to = [P[i][0] + go[0] * A.flip.m, P[i][1] + go[1] * A.flip.m];
          if (len(to) < WALL - 0.5) {
            fs[i].thrown = { to: t + A.flip.s, v: A.flip.m / A.flip.s, u: go, flip: true };
            mind[i].side = s;
          }
        }
      }
      return a.up * (a.jet ? Math.min(x * 5, (1 - x) * 4, 1) : 4 * x * (1 - x));
    }

    /** Side i leaps at the rival and ends d metres from it. */
    function leap(t, i, d) {
      const u = towards(i);
      mind[i].leapFrom = { t, d: gap() };
      P[i] = [P[1 - i][0] - u[0] * d, P[1 - i][1] - u[1] * d];
    }

    // ---- choosing

    const hurt = (t, i, v) => {
      if (v <= 0) return;
      const l = hurts[i];
      l.push([t, v]);
      while (l.length > 60 || l[0][0] < t - 3) l.shift();
    };
    /** The damage side i can expect in the next second, from what it took lately. */
    function threat(t, i) {
      let most = 0,
        sum = 0;
      for (const [at, v] of hurts[i]) {
        if (at < t - 2.5) continue;
        most = Math.max(most, v);
        if (at > t - 1.5) sum += v;
      }
      return Math.max(most, sum / 1.5);
    }

    /** Is the rival about to stun or hold side i, in time for the immunity that ability `it` gives from its start? */
    function braces(t, i, it) {
      const L = lv4[i],
        j = 1 - i;
      const c = fs[j].casting;
      if (L.wait < 5 || !c || w.has(i, "controlImmune", t)) return false;
      const x = prep[j].items[c[0]];
      const proof = it.acts.find((a) => a.me && a.st === "controlImmune");
      if (!proof || !x.hard || !x.aims || (x.more && x.more.zoneStates)) return false;
      const in_ = c[1] + (apart(x) ? flight(j, x, gap()) : 0) - t;
      return in_ > 0 && in_ < proof.dur - 0.03 && t > c[1] - x.cast + L.react;
    }
    const m_ = (i) => mind[i];
    /** Is fighter i waiting for the ability it heals itself with? */
    const healing = (i, t) => prep[i].items.some((it, n) => it.more && it.more.field && fs[i].ready[n] > t + 1 && !fs[i].hots.some((h) => h.spot && h.end > t));
    const KEEP = 2.5; // m beyond the rival's reach from which a burst of speed gets away from it (any further wastes it)
    /** What using ability n of side i would be worth now: [value, why]. */
    function worth(t, i, n) {
      const j = 1 - i,
        it = prep[i].items[n],
        L = lv4[i];
      const smart = L.wait >= 5,
        fair = L.wait >= 2;
      const share = fs[i].share(),
        theirs = fs[j].share();
      // one more second like the last one and it falls
      const last = fair && threat(t, i) >= left(i);
      const pool = Math.max(left(j), 1);
      const main = prep[i].forms[0];
      const landIn = it.cast + (it.aims ? flight(i, it, gap()) * (apart(it) ? 1 : 0) : 0);
      // a burst of speed: out of the hands of who fights close, out of an area, out of the way
      if (boosts(it)) {
        if (zones.some((z) => z.i === j && z.to > t + 0.5 && t > z.from + L.react && inside(z, i))) return [1.8, "flee"];
        const m = mind[i],
          foe = fs[j].want;
        const mine = fs[i].want;
        if (mine && mine.k === "keep" && foe && foe.k === "in" && !w.still(j, t) && !w.has(j, "invisible", t) && gap() < Math.min(m.range - 3, foe.at + KEEP)) return [fair ? 1.7 : 0.5, "apart"];
        const c = fs[j].casting;
        // (with no healing at hand, out of the way of everything)
        if (m.shy && ((m.evade && t >= m.evade.from - 0.05 && t < m.evade.to) || threat(t, i) > left(i) * 0.12)) return [1.5, "flee"];
        if (smart && m.evade && t >= m.evade.from - 0.05 && t < m.evade.to && c && (prep[j].items[c[0]].hard || prep[j].items[c[0]].carry != null || m.evade.wide)) return [1.5, "flee"];
        return [-1, "flee"];
      }
      const foe = fs[j].want;
      const chased = !!fs[i].want && fs[i].want.k === "keep" && !!foe && foe.k === "in" && !w.still(j, t);
      // a hook: away from who fights close, or a pull
      if (it.more && it.more.hook) {
        const out = chased && !w.has(j, "invisible", t) && gap() < Math.min(m_(i).range - 3, foe.at + 5);
        if (out) return [fair ? 1.8 : 0.6, "apart", true];
        if (!it.more.hook.pulls) {
          const e = m_(i).evade;
          return [smart && e && e.wide && t >= e.from - 0.1 && t < e.to ? 1.4 : -1, "flee", true];
        }
        // (kept for who is coming)
        if (fair && foe && foe.k === "in") return [-1, "press"];
      }
      // a trap under its own feet when the rival comes
      if (it.more && it.more.trap) return [w.traps().some((z) => z.i === i && z.kind === "trap") || until(j, t, ["freeze"]) > 0 ? -2 : chased && gap() < 15 ? (fair ? 1.6 : 0.5) : !fair ? 0.1 : share < 0.5 && gap() < 12 ? 0.7 : -0.6, "apart"];
      // a mine: one at a time, and better with the rival slow or held
      if (it.more && it.more.mine && fair && w.traps().some((z) => z.i === i && off(j, z.at) < 14)) return [-0.5, "press"];
      // a wall nobody goes through: behind who is in the zone of fear, or to breathe out of reach of who shoots
      if (it.more && it.more.block) {
        if (w.held(j)) return [fair ? 2 : 0.6, "shut"];
        const jump = prep[i].items.findIndex((x) => x.carry != null);
        return [fair && !(foe && foe.k === "in") && gap() > 9 && share < 0.6 && threat(t, i) * 4 > left(i) && (jump < 0 || fs[i].ready[jump] > t + 2) ? 1 : -1, "block"];
      }
      // a protection against what the rival is doing: its condition already says when
      if (it.feet && it.feet.me) return [fair ? 1.6 : 0.5, "block"];
      if (it.more && it.more.first && braces(t, i, it)) return [2.2, "proof"];
      let v = 0,
        why = "press";
      let dmg = 0,
        burst = 0,
        hold = 0,
        good = 0;
      for (const a of it.acts) {
        if (a.do === "damage") {
          // (what comes back to the hand hits again now and then)
          const n = it.more && it.more.flies && a.hits > 1 ? 1.6 : a.hits;
          (dmg += a.amount * n), (burst += a.amount * n);
        }
        else if (a.do === "dot") dmg += a.dps * Math.min(a.dur, a.zone && !a.homing && !w.still(j, t) ? 2 : a.dur);
        else if (a.do === "mode" && a.mult > 0) {
          const base = main ? main.base / main.every : 0;
          const own = (a.damage ?? (main ? main.base : 0)) * a.mult / (a.interval ?? (main ? main.every : 1));
          dmg += Math.max(own - base * 0.6, 0) * Math.min(a.dur, 6) * 0.6;
          good += 0.2;
        } else if (a.do === "status" && !a.me) {
          if (HARD.includes(a.st)) hold = Math.max(hold, a.dur);
          else good += 0.15;
        } else if (a.do === "effect") good += a.me ? 0.35 : 0.25;
        else if (a.do === "status" && a.me && a.st === "haste") good += 0.15;
      }
      const hits = it.aims ? chance(t, i, it) : 1;
      const safe = Math.max(until(j, t, ["invincible"]) - landIn, 0);
      const part = Math.min(dmg / pool, 1);
      if (dmg || hold || (good && it.aims)) {
        v += (0.3 + part * 1.1 + good) * hits;
        if (burst / pool > 0.9 && hits > 0.5) (v += 1), (why = "kill");
        if (fair && safe > 0) v -= 3;
        if (hold) {
          const already = until(j, t, ["stun", "freeze"]) - landIn;
          const proof = until(j, t, ["controlImmune"]) - landIn;
          if (fair && (already > 0.2 || proof > 0)) v -= 0.9;
          else {
            v += (0.25 + Math.min(hold, 4) * 0.07) * hits;
            if (why !== "kill") why = "setup";
            const c = fs[j].casting;
            const ch = fs[j].chan;
            if (smart && ((c && c[1] > t + landIn + 0.05 && t > c[1] - prep[j].items[c[0]].cast + L.react) || (ch && ch.until > t + landIn + 0.5))) (v += 1.1 * hits), (why = "stop");
          }
        }
        // the rival cannot get away: the moment for what is easy to dodge
        const held = until(j, t, HOLD);
        if (fair && dmg && held > landIn * 0.6 + 0.1 && it.aims) {
          v += smart ? 0.7 : 0.35;
          if (why === "press") why = "combo";
        }
        if (smart && dmg && it.aims && hits < 0.7 && !held && prep[i].items.some((x, q) => x !== it && x.hard && x.aims && fs[i].ready[q] <= t + 2)) v -= 0.45;
      } else v += good;
      // a strike that hurts its user, too
      if (it.more && it.more.own && smart) {
        if (gap() < 9 && share < 0.4 && why !== "kill") v -= 0.8;
        // (seconds without moving or firing: only at who cannot walk out of it, nor make the most of them)
        const stuck = Math.min(until(j, t, HOLD), it.cast),
          slow = Math.min(Math.max(until(j, t, ["slow"]) - stuck, 0), it.cast - stuck);
        if (slow * 2.5 + (it.cast - stuck - slow) * 6 > 14) v -= 3;
        else if (stuck < 1.2 && (t < 3 || threat(t, i) * it.cast > left(i) * 0.3)) v -= 3;
      }
      // closing in
      if (it.carry != null) {
        const close = fs[i].want.k === "in" || fs[i].want.at <= 10;
        if (close && gap() > Math.max(fs[i].want.at + 2, 4)) {
          v += 0.6;
          if (why === "press") why = "engage";
        }
        if (fair && share < 0.3 && theirs > share + 0.15 && why !== "kill") v -= 0.6;
      }
      // getting back health
      let back = 0;
      for (const a of it.acts) {
        if (a.do === "heal" || a.do === "shield") back += a.amount;
        else if (a.do === "hot") back += (a.share ? a.share * (fs[i].maxH + fs[i].maxS) : a.hps) * a.dur;
      }
      if (back && (it.key[0] === "s" || !it.aims)) {
        let miss = fs[i].maxH + fs[i].maxS - left(i);
        // what heals little by little starts before all of it is missing
        for (const a of it.acts) if (fair && a.do === "hot" && miss > a.hps * (a.share ? 0 : 1) + left(i) * 0.05) miss += Math.min(threat(t, i) * a.dur * 0.6, left(i));
        const use = Math.min(miss / back, 1);
        v += fair && (use < 0.5 || w.has(i, "noHeal", t)) ? (smart && back > (fs[i].maxH + fs[i].maxS) / 2 ? -1.2 : -0.4) : use * (1.35 - share);
        if (last && use > 0.2) v += 0.8;
        if (use > 0.4) why = "heal";
      }
      // fireballs that can heal, too: good ones keep them for when they are hurt
      const mend = smart && it.more && it.more.mend ? lv(it.more.mend, it.sl) * MEND : 0;
      if (mend) {
        const use = Math.min((fs[i].maxH + fs[i].maxS - left(i)) / (mend * 5), 1);
        v += use * (1.35 - share) * 0.9 - (why !== "kill" && share > 0.8 ? 2 : 0);
        if (use > 0.5 && share < 0.6 && why !== "kill") why = "heal";
      }
      // a barrier on the ground: early and from afar, when there are shots to hold
      if (it.acts.some((a) => a.do === "barrier")) {
        const hand = !!fs[j].want && fs[j].want.k === "in";
        const under = Math.min((threat(t, i) / Math.max(left(i), 1)) * 2.5, 0.8);
        v += !fair ? 0.3 : fs[i].wall ? -2 : gap() < 5 || (hand && gap() < 9) ? -0.5 : (hand ? 0.2 : 0.55) + under;
        why = "block";
      }
      // protection: against something, or at the last moment
      if (it.guard > 0 && !it.aims) {
        const c = fs[j].casting;
        let danger = 0;
        if (smart && c) {
          const x = prep[j].items[c[0]];
          const in_ = c[1] - t;
          if (x.aims && in_ > it.cast && in_ < it.cast + it.guard * 0.8 + 0.3 && t > c[1] - x.cast + L.react) danger = x.hard ? 1.2 : 1.6 * Math.min(x.acts.reduce((s, a) => s + (a.do === "damage" ? a.amount * a.hits : 0), 0) / Math.max(left(i), 1), 1);
        }
        if (danger > 0.5) (v += danger), (why = "block");
        else if (!dmg) (v += last ? 1.5 : share < 0.35 ? 0.8 : fair ? -0.5 : 0.2), (why = "block");
      }
      if (it.acts.some((a) => a.me && a.st === "invisible")) {
        v += share < 0.45 ? 0.9 : gap() > fs[i].want.at + 8 ? 0.4 : fair ? -0.4 : 0.2;
        why = share < 0.45 ? "flee" : "engage";
      }
      return [v, why];
    }

    /** The ability side i uses now, if any: {idx, why}. */
    function choose(t, i) {
      const L = lv4[i],
        m = mind[i];
      if (t < m.thinkAt - 1e-9) return null;
      m.thinkAt = t + L.think * (0.8 + 0.4 * dieC[i]());
      let best = null;
      for (let n = 0; n < prep[i].items.length; n++) {
        if (!w.castable(t, i, n)) continue;
        if (m.since[n] == null) m.since[n] = t;
        let [v, why, flee] = worth(t, i, n);
        v += bell(dieC[i]) * L.noise * 0.5;
        // it does not keep an ability for ever
        const need = L.wait ? 0.5 * (1 - (t - m.since[n]) / L.wait) : 0.1;
        if (v > Math.max(need, 0.05) && (!best || v > best.v)) best = { idx: n, v, why, flee: !!flee };
      }
      if (best) m.since[best.idx] = null;
      return best;
    }
    /** Is fighter i still within a place, {at, r}? */
    const near = (i, z) => Math.hypot(P[i][0] - z.at[0], P[i][1] - z.at[1]) <= z.r;
    const away = (i) => towards(i).map((x) => -x);
    /** Does side i shoot its own healing field now, to have at once 2/3 of what is left of it? */
    function bursts(t, i, h) {
      const L = lv4[i];
      if (L.wait < 5 || t < h.from + L.react) return false;
      const rest = h.end - t;
      const now = h.hps * h.now * rest;
      if (w.has(i, "noHeal", t) || fs[i].maxH + fs[i].maxS - left(i) < now * 0.8) return false;
      const per = threat(t, i);
      // it would fall before the field gives it all; the best ones see it sooner
      return per * Math.min(rest, L.wait >= 6 ? rest : 1.5) > left(i) + (L.wait >= 6 ? h.hps * rest * 0.5 : 0);
    }
    /** Does side i throw its next fireball at itself, to heal? mode = the weapon mode it is in. */
    function mends(t, i, mode) {
      const L = lv4[i],
        j = 1 - i;
      const heal = mode.mend * MEND;
      if (L.wait < 5 || (mode.both && gap() <= 5) || w.has(i, "noHeal", t) || fs[i].maxH + fs[i].maxS - left(i) < heal * 0.8) return false;
      if (until(j, t, ["invincible"]) > 0) return true;
      const hits = 0.75 * (mode.damage || 0);
      // what is left of them would finish the rival
      if (hits * (Math.floor((mode.until - t) / mode.interval + 1e-6) + 1) >= left(j)) return false;
      // whichever changes more who falls first
      return heal / Math.max(left(i), 1) > hits / Math.max(left(j), 1);
    }
    /** Is it time to push away a rival that got too close? */
    const pushes = (t, i) => lv4[i].wait >= 5 && !!fs[i].want && gap() < 3 && !STEADY.includes(sides[1 - i].hero) && !w.still(1 - i, t) && !w.has(1 - i, "controlImmune", t) && fs[i].want.k === "keep";
    /** Is it pointless to shoot now? */
    const idle = (t, i) => !!lv4[i] && lv4[i].wait >= 2 && until(1 - i, t, ["invincible"]) > 0;

    // ---- what each one does with its body between attacks (sim.js asks)

    /** Where fighter i can get itself to, up to m metres away from the rival: the way with most room. */
    function escape(i, m) {
      const u = towards(i).map((x) => -x);
      let best = { u, m: 0, v: -1 };
      for (const a of [0, 0.5, -0.5, 1, -1, 1.5, -1.5]) {
        const d = [u[0] * Math.cos(a) - u[1] * Math.sin(a), u[0] * Math.sin(a) + u[1] * Math.cos(a)];
        const l = Math.min(m, reach(i, d));
        const to = [P[i][0] + d[0] * l - P[1 - i][0], P[i][1] + d[1] * l - P[1 - i][1]];
        const v = len(to);
        if (v > best.v) best = { u: d, m: l, v };
      }
      return best;
    }
    /** Metres from fighter i to the pillars, going the way d. */
    function reach(i, d) {
      const b = P[i][0] * d[0] + P[i][1] * d[1],
        c = P[i][0] * P[i][0] + P[i][1] * P[i][1] - (WALL - 0.5) * (WALL - 0.5);
      return Math.max(-b + Math.sqrt(Math.max(b * b - c, 0)), 0);
    }
    /** How far something thrown by side i towards `at` goes before the pillars stop it. */
    const run = (i, at, far) => Math.min(reach(i, unit([at[0] - P[i][0], at[1] - P[i][1]])), far);
    /** Does fighter i have somewhere to go now, so that it would rather move than fire all it has? */
    function hurries(t, i) {
      const m = mind[i],
        L = lv4[i];
      if (L.wait < 2) return false;
      if (m.evade && m.evade.big && t >= m.evade.from && t < m.evade.to) return true;
      if (zones.some((z) => z.i !== i && z.to > t && t > z.from + L.react && inside(z, i))) return true;
      return Math.abs(flat() - m.range) > 7;
    }
    /** Is this the moment to fire with fewer rounds than the weapon takes? */
    const hastens = (t, i) => lv4[i].wait >= 2 && (!prep[i].load.kick || (until(1 - i, t, HOLD) > 0 && until(1 - i, t, HOLD) < 0.6));
    /** Seconds of fast flight fighter i starts now (0 = none): over the rival and beyond. */
    function flight2(t, i) {
      const L = lv4[i];
      const d = flat();
      if (d < 9 || dieC[i]() > 0.02 + L.strafe * 0.25) return 0;
      return Math.min((Math.min(d + 8, reach(i, towards(i)) - 1)) / Math.max(w.speedAt(i, t) * prep[i].runs.speed, 1), 2.4);
    }
    /** Would a bomb let go at the end of a run that starts now fall with the rival in its way? */
    function lined(t, i, it) {
      const d = flat(),
        pace = w.speedAt(i, t) * (fs[i].run ? 1 : prep[i].runs.speed);
      const from = pace * it.cast;
      const s = shape(i, it);
      return (!fs[i].run || facing(i)) && pace > 0 && d > from + 0.5 && d < from + Math.max(s.length || 20, s.width || 0) - 3 && reach(i, towards(i)) > from;
    }
    /** Is the rival in front of fighter i, that flies straight on? */
    function facing(i) {
      const u = fs[i].run && fs[i].run.u,
        v = towards(i);
      return !u || u[0] * v[0] + u[1] * v[1] > 0.6;
    }
    /** Is the rival in the half of the ground a turret at z looks at? */
    const faces = (i, z) => (P[1 - i][0] - z.at[0]) * z.u[0] + (P[1 - i][1] - z.at[1]) * z.u[1] > -0.3;
    /** Does fighter i jump with a rocket at its own feet, for `cost` of its health? */
    function kicks(t, i, cost) {
      const L = lv4[i],
        m = mind[i],
        foe = fs[1 - i].want;
      if (L.wait < 2 || cost > left(i) * 0.25 || w.has(1 - i, "invisible", t)) return false;
      if (foe && foe.k === "in" && fs[i].want && fs[i].want.k === "keep" && !w.still(1 - i, t) && gap() < 6) return true;
      return L.wait >= 5 && !!m.evade && m.evade.wide && t >= m.evade.from && t < m.evade.to;
    }
    /** Something was left on the ground: the rival keeps off it for as long as it remembers where it is. */
    function waits(t, z) {
      const L = lv4[1 - z.i];
      if (!L || z.kind === "core") return;
      const keep = L.wait >= 6 ? 12 : L.wait >= 5 ? 7 : L.wait >= 2 ? 3 : 0;
      z.zone = { i: z.i, from: t, at: z.at, r: z.near + 0.4, to: Math.min(z.arm + (z.kind === "trap" ? keep * 2 : keep), z.until), box: null };
      zones.push(z.zone);
    }

    return { STEP, gap, escape, run, hurries, hastens, flight: flight2, lined, facing, faces, kicks, waits, towards, high, tall, startsAt: (i) => mind[i].thinkAt, advance, tick, leap, strike, seen, ahead, off, crosses, returns, zone, inside, wall, behind, choose, idle, braces, near, away, bursts, mends, pushes, hurt, posAt, level: lv4, past, next: () => (begun + 1) * STEP, due: (t) => (!!lv4[0] && t >= mind[0].thinkAt) || (!!lv4[1] && t >= mind[1].thinkAt) };
  }
  return { make, LEVELS, STEP };
})();
