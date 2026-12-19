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
  nAi: "A IA é uma estimativa de como alguém joga, não o comportamento de jogadores reais: o tempo de reação, a pontaria, o desvio e a velocidade dos projéteis de cada nível foram escolhidos por esta página. A arena é plana, sem pilares no meio, saltos nem cobertura. Os 3 m do corpo a corpo e a lentidão das habilidades sem valor conhecido (30%) também são estimativas.",
  aiWhy: { kill: "para finalizar", stop: "para interromper", combo: "aproveitou que o rival estava preso", setup: "para prender o rival", block: "para se proteger do golpe", heal: "para se recuperar", flee: "para escapar", engage: "para encurtar a distância", press: "para pressionar" },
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
  nAi: "The AI is an estimate of how somebody plays, not the behaviour of real players: each level's reaction time, aim, dodging and the speed of what flies were chosen by this page. The arena is flat, with no pillars in the middle, jumps or cover. The 3 m of melee attacks and the slowdown of abilities without a known value (30%) are estimates too.",
  aiWhy: { kill: "to finish", stop: "to interrupt", combo: "while the rival was held", setup: "to hold the rival", block: "to block the attack", heal: "to recover", flee: "to escape", engage: "to close in", press: "to press on" },
});

const BRAIN = (() => {
  const STEP = 0.05; // s between two looks at the ground
  const WALL = 20.5; // m from the middle to the pillars
  const DOOR = [0.928, -0.372]; // the line between the two gates, where a fight starts
  const BODY = 0.5; // m from the middle of a fighter to its side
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
    "dr-j-stern": { p: [{ v: 35, blast: 2 }, { v: 0 }], s2: { v: 18 } },
    hbv: { s1: { v: 0 } },
    kali: { p: [{ v: 35, blast: 1.2 }, { v: 0, homing: true }], s2: { v: 35, blast: 3 } },
    marte: { p: [{ v: 0 }, { v: 30 }], s0: { v: 30 } },
    nitro: { p: [{ v: 35, blast: 2 }], s2: { v: 30 } },
    "r3-prometheus": { p: [{ v: 12, blast: 1.2 }], s2: { v: 20 } },
    rsd: { s0: { v: 20 }, s1: { v: 20 }, s2: { v: 20 } },
    "ten-c-jones": { s2: { v: 22 } },
    "vael-um": { p: [{ v: 35, homing: true }], s0: { v: 20 }, s2: { v: 30, blast: 3 } },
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
   *  statsAt, castable, back (share of the pace kept when backing away), blind, seed}. */
  function make(w) {
    const { prep, sides, fs } = w;
    const lv4 = sides.map((s, i) => (prep[i].unit ? null : LEVELS[clamp(Math.round(s.ai) || 3, 1, 4)]));
    const dieM = [0, 1].map((i) => dice(w.seed * 8 + 41 + i)); // moves
    const dieC = [0, 1].map((i) => dice(w.seed * 8 + 43 + i)); // choices
    const dieA = [0, 1].map((i) => [dice(w.seed * 8 + 45 + i), dice(w.seed * 8 + 47 + i)]); // aim: primary, abilities
    const bell = (d) => Math.sqrt(-2 * Math.log(1 - d() * 0.9999)) * Math.cos(6.2831853 * d());
    const between = (d, [a, b]) => a + (b - a) * d();
    const hurts = [[], []]; // the last blows each one took: [t, damage]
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
      return len(v) > 25 ? [0, 0] : v;
    };
    const gap = () => {
      const x = P[0][0] - P[1][0],
        y = P[0][1] - P[1][1];
      return Math.max(Math.sqrt(x * x + y * y), 0.01);
    };
    let begun = -1; // the last step whose pace is decided
    function advance(t) {
      for (const i of [0, 1]) {
        P[i][0] += V[i][0] * (t - now);
        P[i][1] += V[i][1] * (t - now);
      }
      now = t;
    }

    // ---- what each one has in mind
    const mind = [0, 1].map((i) => ({ thinkAt: lv4[i] ? lv4[i].react * (0.5 + dieC[i]()) : 0, planAt: 0, side: 0, round: dieM[i]() < 0.5 ? 1 : -1, flipAt: 0.2 + dieM[i]() * 1.2, aside: lv4[i] ? lv4[i].strafe : 0, range: prep[i].want ? prep[i].want.at : null, evade: null, since: [], leapFrom: null, zone: null, off: 0, spread: 0 }));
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
    /** Seconds between the place being chosen and the ability getting there. */
    function flight(i, it, d) {
      if (it.more && it.more.wave) return d / lv(it.more.wave, it.sl);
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
    /** Metres around the place where it still counts. */
    function width(i, it) {
      const s = shape(i, it);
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
      } else {
        const f = fly(i, x.mode || "p", x.form ? x.form.k : 0) || { v: FAST };
        F = f.v ? Math.min(d / f.v, 1.5) : 0;
        homing = !!f.homing;
        close = !!x.form && x.form.reach != null && x.form.reach <= 5;
        r = BODY + (f.blast || 0);
        if (x.form && x.form.cone) r = BODY + 0.4 + d * 0.3;
        // (a swing takes in more than a shot, but the other one is never still)
        else if (close) r = Math.max(r, 0.85);
      }
      const blind = w.has(i, "blind", t) ? w.blind : 0;
      const tr = t - F,
        seen = tr - L.lag;
      const a = posAt(j, seen),
        v = paceAt(j, Math.max(seen, 0));
      const lead = L.lead * (1 - blind) * (0.85 + 0.3 * n2);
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
      if (homing) off *= 0.35;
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
      const land = t + it.cast + (it.more && it.more.wave ? F : 0);
      const notice = t + L.react * (0.8 + 0.4 * dieC[i]());
      if (notice >= land) return;
      // a good one waits until the rival has chosen the place; the others run as soon as they see it
      const locked = land - F;
      const from = prep[i].want && L.wait >= 5 ? Math.max(notice, locked - 0.05) : notice;
      mind[i].evade = { from, to: Math.max(land, notice + 0.25) + 0.1, side: 0, wide: width(j, it) > 4, me: around(j, it) };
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
      const z = { i, from: t, at: mine ? null : s.anchor === "self" ? posAt(i, t) : at || posAt(1 - i, t), r: s.radius || 4, to, box: null };
      if (s.shape === "rect") z.box = { u: towards(i), l: Math.max(s.length, s.width) / 2, w: Math.min(s.length, s.width) / 2 };
      zones.push(z);
      return z;
    }
    function inside(z, i, p = P[i]) {
      const c = z.at || P[z.i];
      const x = p[0] - c[0],
        y = p[1] - c[1];
      // (a wall of fire lies across the way)
      if (z.box) return Math.abs(x * z.box.u[0] + y * z.box.u[1]) <= z.box.w + BODY && Math.abs(x * -z.box.u[1] + y * z.box.u[0]) <= z.box.l + BODY;
      return Math.hypot(x, y) <= z.r + BODY * 0.5;
    }

    /** What fighter i wants to do about the distance. */
    function plan(t, i) {
      const L = lv4[i],
        m = mind[i],
        j = 1 - i,
        want = prep[i].want;
      const share = fs[i].share(),
        theirs = fs[j].share();
      // (who fights close stays well inside its reach)
      let range = want.k === "in" ? Math.max(want.at * 0.72, 1.1) : want.at;
      if (want.k === "keep") {
        const foe = prep[j].want;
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
      // nobody is falling: both dare to get closer
      if (range > 8 && t > 15) range = Math.max(range * clamp(1 - (t - 15) / 70, 0.4, 1), 7);
      m.range = Math.max(range + m.off, 1);
      if (t >= m.flipAt) {
        m.side = -m.side;
        // it goes round the rival one way, with short steps back to be hard to read; now and then it turns for good
        if (dieM[i]() < 0.12) m.round = -m.round;
        m.flipAt = t + between(dieM[i], L.flip) * (m.side === m.round ? 1.9 : 0.6);
        // the weak ones stop now and then, and never find quite the right distance
        m.aside = L.strafe * (L.wait >= 5 ? 0.8 + 0.2 * dieM[i]() : dieM[i]() < L.strafe ? 1 : 0.15);
        m.off = want.k === "keep" ? (dieM[i]() - 0.5) * (5 - L.strafe * 4) : 0;
      }
    }

    /** Where fighter i heads now, as a speed (m/s). */
    function head(t, i) {
      const pace = w.speedAt(i, t);
      if (!lv4[i] || roots[i] || !pace) return [0, 0];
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
        const radial = clamp(off / (prep[i].want.k === "in" ? 0.8 : 2), -1, 1);
        const close = prep[i].want.k === "in";
        // who closes in goes in zigzag while it is being shot at, and circles once there
        const aside = m.aside * (Math.abs(radial) > 0.6 ? (close && d > 6 ? 0.55 : close ? 0.2 : 0.7) : close ? 0.6 : 1);
        const r = close && radial < 0 ? radial * 0.4 : radial;
        v = [u[0] * r + rot(u, m.side)[0] * aside, u[1] * r + rot(u, m.side)[1] * aside];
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
      const k2 = pace * (back > 0 ? 1 - (1 - w.back) * Math.min(back, 1) : 1);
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
      const d = gap();
      if (d < 1) {
        const u = towards(0);
        const free = [0, 1].map((i) => (roots[i] ? 0 : 1));
        const sum = free[0] + free[1] || 1;
        for (const i of [0, 1]) for (const a of [0, 1]) P[i][a] += (i ? 1 : -1) * u[a] * ((1 - d) * free[i]) / sum;
      }
      for (const i of [0, 1]) {
        past[i][k * 2] = P[i][0];
        past[i][k * 2 + 1] = P[i][1];
        const m = mind[i];
        if (lv4[i] && !roots[i] && t >= m.planAt) {
          plan(t, i);
          m.planAt = t + lv4[i].think * 0.5;
        }
        const h = head(t, i);
        const f = w.still(i, t) || fs[i].holdT > t ? 1 : 1 - Math.exp(-STEP / TURN);
        V[i] = [V[i][0] + (h[0] - V[i][0]) * f, V[i][1] + (h[1] - V[i][1]) * f];
      }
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
      const landIn = it.cast + (it.aims ? flight(i, it, gap()) * (it.more && it.more.wave ? 1 : 0) : 0);
      // a protection against what the rival is doing: its condition already says when
      if (it.feet && it.feet.me) return [fair ? 1.6 : 0.5, "block"];
      let v = 0,
        why = "press";
      let dmg = 0,
        burst = 0,
        hold = 0,
        good = 0;
      for (const a of it.acts) {
        if (a.do === "damage") (dmg += a.amount * a.hits), (burst += a.amount * a.hits);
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
      // closing in
      if (it.carry != null) {
        const close = prep[i].want.k === "in" || prep[i].want.at <= 10;
        if (close && gap() > Math.max(prep[i].want.at + 2, 4)) {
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
        const miss = fs[i].maxH + fs[i].maxS - left(i);
        const use = Math.min(miss / back, 1);
        v += fair && (use < 0.5 || w.has(i, "noHeal", t)) ? (smart && back > (fs[i].maxH + fs[i].maxS) / 2 ? -1.2 : -0.4) : use * (1.35 - share);
        if (last && use > 0.2) v += 0.8;
        if (use > 0.4) why = "heal";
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
        v += share < 0.45 ? 0.9 : gap() > prep[i].want.at + 8 ? 0.4 : fair ? -0.4 : 0.2;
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
        let [v, why] = worth(t, i, n);
        v += bell(dieC[i]) * L.noise * 0.5;
        // it does not keep an ability for ever
        const need = L.wait ? 0.5 * (1 - (t - m.since[n]) / L.wait) : 0.1;
        if (v > Math.max(need, 0.05) && (!best || v > best.v)) best = { idx: n, v, why };
      }
      if (best) m.since[best.idx] = null;
      return best;
    }
    /** Is it pointless to shoot now? */
    const idle = (t, i) => !!lv4[i] && lv4[i].wait >= 2 && until(1 - i, t, ["invincible"]) > 0;

    return { STEP, gap, startsAt: (i) => mind[i].thinkAt, advance, tick, leap, strike, seen, zone, inside, choose, idle, hurt, posAt, level: lv4, past, next: () => (begun + 1) * STEP, due: (t) => (!!lv4[0] && t >= mind[0].thinkAt) || (!!lv4[1] && t >= mind[1].thinkAt) };
  }
  return { make, LEVELS, STEP };
})();
