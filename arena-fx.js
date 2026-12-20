// How each attack and ability of a duel looks from above: lines, dots and circles, at the size they have in the game.
// FX.stage() reads the film of one fight (sim.js) and the paths of the two (arena-path.js) and gives, for any second,
// what there is to draw. Nothing here changes the fight.
"use strict";

const FX = (() => {
  /** Shots: v = how fast the drawing goes (m/s; none = at once). A blow needs no flight. */
  const SHOT = {
    bullet: { v: 95 },
    shell: { v: 80, wide: 3, long: 2.2 },
    arrow: { v: 62 },
    dagger: { v: 48 },
    axe: { v: 40 },
    orb: { v: 44 },
    bigorb: { v: 36, big: true },
    rocket: { v: 46 },
    grenade: { v: 36, up: true },
    rail: {},
    pellets: {},
    spray: {},
    slash: { blow: true },
    punch: { blow: true },
    sting: { blow: true },
  };
  /** What each hero throws (p = by form of its primary attack) and how its abilities look. bolt = flies to the rival
   *  before it goes off; field = stays on the ground (at = "foe", "me", or "here", where its user was); last = for as
   *  long as its effect; tie = a line between the two; up = its user leaves the ground; hold = it stays in the air. */
  const LOOK = {
    "apex-9": { p: ["bullet", "punch"], s1: { shot: "rocket" }, s2: { up: true } },
    artheya: { p: ["arrow"], s0: { bolt: "arrow", tie: 0.6, rope: true }, s1: { each: "arrow" }, s2: { bolt: "arrow", hue: "#9fd8ff" } },
    caleo: { p: ["dagger", "slash"], s0: { bolt: "orb", hue: "#7ff0b4" }, s1: { bolt: "dagger", hue: "#9be05a" }, s2: { bolt: "dagger", tie: "last", hold: true } },
    "cel-george-smith": { p: ["bullet"], s0: { bolt: "rocket" }, s2: { shot: "shell", turret: true } },
    "daniel-slater": { p: ["rail"], s0: { bolt: "orb", hue: "#ffffff" }, s1: { rope: true }, s2: { sky: true } },
    "dr-j-stern": { p: ["grenade", "pellets"], s1: { field: "time", at: "foe", last: true }, s2: { ball: true } },
    hbv: { p: ["bullet"], s1: { up: true }, s2: { field: "rain", at: "foe" } },
    kali: { p: ["orb", "orb"], s1: { field: "guard", at: "me", last: true }, s2: { shot: "bigorb", hold: true } },
    marte: { p: ["slash", "axe"], s0: { disc: true }, s2: { up: true } },
    niederhorn: { p: ["slash"], s2: { field: "storm", at: "me" } },
    nitro: { p: ["rocket"], s2: { bolt: "orb", field: "star", at: "foe" } },
    nemesis: { p: ["sting"], s0: { up: true }, s1: { wall: true }, s2: { field: "fear", at: "here", last: true } },
    "r3-prometheus": { p: ["spray"], s2: { bolt: "orb", hue: "#ffd27a" } },
    rsd: { p: ["bullet"], s0: { bolt: "grenade" }, s1: { bolt: "grenade" }, s2: { field: "fire", at: "foe" } },
    "ten-c-jones": { p: ["bullet"], s1: { wall: true }, s2: { bolt: "grenade" } },
    "vael-um": { p: ["orb"], s2: { shot: "punch", grow: 1.55 } },
    "zara-lex": { p: ["bullet"], s0: { field: "heal", at: "here", last: true } },
    titan: { p: ["bigorb"], splash: 4 },
    "titan-team": { p: ["bigorb"], splash: 4 },
    torre: { p: ["bigorb"] },
  };
  const TONE = { time: "#8cdcff", rain: "#ff9a3c", guard: "#ffe08a", storm: "#b88cff", star: "#ffb347", fear: "#a14dff", fire: "#ff6a2a", heal: "#50dc8c", mine: "#ff5a4a", trap: "#8cdcff", core: "#ffb347" };
  const CARD_HUE = "#f3c55f";
  const TAU = Math.PI * 2;
  const noise = (n) => dice(n * 13 + 7)();
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  const rgba = (hex, a) => {
    const v = parseInt(hex.slice(1), 16);
    return `rgba(${v >> 16},${(v >> 8) & 255},${v & 255},${clamp(a, 0, 1).toFixed(3)})`;
  };
  const towards = (a, b) => {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  };
  const longest = (acts) => Math.max(0, ...acts.map((x) => (isFinite(x.dur ?? Infinity) ? x.dur : 0)));

  /** Lines grow with the picture. */
  const thick = (c) => clamp(c.s / 17, 1, 2);

  // ---- pieces of drawing. c = the picture: {g (canvas), s (pixels a metre), x(m), y(m), r (a marker's radius), t}

  function line(c, a, b, color, width, dash) {
    const g = c.g;
    g.strokeStyle = color;
    g.lineWidth = width;
    g.lineCap = "round";
    if (dash) g.setLineDash(dash);
    g.beginPath();
    g.moveTo(c.x(a[0]), c.y(a[1]));
    g.lineTo(c.x(b[0]), c.y(b[1]));
    g.stroke();
    if (dash) g.setLineDash([]);
  }
  function ring(c, at, m, color, width, fill, dash) {
    const g = c.g;
    g.beginPath();
    g.arc(c.x(at[0]), c.y(at[1]), Math.max(m * c.s, 0.1), 0, TAU);
    if (fill) {
      g.fillStyle = fill;
      g.fill();
    }
    if (!color) return;
    g.strokeStyle = color;
    g.lineWidth = width;
    if (dash) {
      g.setLineDash(dash);
      g.lineDashOffset = -c.t * 14;
    }
    g.stroke();
    if (dash) g.setLineDash([]);
  }
  function dot(c, at, px, color) {
    const g = c.g;
    g.fillStyle = color;
    g.beginPath();
    g.arc(c.x(at[0]), c.y(at[1]), px, 0, TAU);
    g.fill();
  }
  function glow(c, at, px, color, a) {
    const g = c.g;
    const x = c.x(at[0]),
      y = c.y(at[1]);
    const f = g.createRadialGradient(x, y, 0, x, y, Math.max(px, 0.1));
    f.addColorStop(0, rgba("#ffffff", a));
    f.addColorStop(0.35, rgba(color, a));
    f.addColorStop(1, rgba(color, 0));
    g.fillStyle = f;
    g.beginPath();
    g.arc(x, y, Math.max(px, 0.1), 0, TAU);
    g.fill();
  }
  function arc(c, at, px, from, to, color, width) {
    const g = c.g;
    g.strokeStyle = color;
    g.lineWidth = width;
    g.lineCap = "round";
    g.beginPath();
    g.arc(c.x(at[0]), c.y(at[1]), Math.max(px, 0.1), Math.min(from, to), Math.max(from, to));
    g.stroke();
  }

  /** Something in flight at `at`, going towards `u` (a unit vector); k = how far along it is (0–1). */
  function flying(c, look, at, u, color, k, n) {
    const S = SHOT[look];
    const back = (m) => [at[0] - u[0] * m, at[1] - u[1] * m];
    const px = clamp(c.s * 0.2, 2.6, 7);
    const w = thick(c);
    if (look === "bullet" || look === "shell") {
      const l = S.long || 1.6;
      line(c, back(l * 2), at, rgba(color, 0.22), (S.wide || 1.8) * w * 2.6);
      line(c, back(l * 1.4), at, rgba(color, 0.75), (S.wide || 1.8) * w * 1.5);
      line(c, back(l * 0.8), at, "#fff", (S.wide || 1.8) * w);
    } else if (look === "arrow") {
      line(c, back(3.4), at, rgba(color, 0.22), 7 * w);
      line(c, back(2), at, rgba(color, 0.7), 4 * w);
      line(c, back(1.5), at, "#fff", 2 * w);
      const side = (s) => [at[0] - u[0] * 0.5 - u[1] * 0.28 * s, at[1] - u[1] * 0.5 + u[0] * 0.28 * s];
      line(c, side(1), at, "#fff", 2 * w);
      line(c, side(-1), at, "#fff", 2 * w);
    } else if (look === "dagger" || look === "axe") {
      const axe = look === "axe";
      const a = c.t * (axe ? 22 : 30) + n;
      const m = axe ? 0.7 : 0.45;
      const e = [Math.cos(a) * m, Math.sin(a) * m];
      line(c, back(2.4), at, rgba(color, 0.25), 6 * w);
      line(c, back(1.2), at, rgba(color, 0.5), 3 * w);
      line(c, [at[0] - e[0], at[1] - e[1]], [at[0] + e[0], at[1] + e[1]], "#fff", (axe ? 3.6 : 2.6) * w);
      if (axe) dot(c, [at[0] + e[0], at[1] + e[1]], px * 1.1, color);
    } else {
      const big = S.big ? 2.1 : 1;
      const lift = S.up ? 1 + Math.sin(Math.PI * clamp(k, 0, 1)) * 0.7 : 1;
      if (!S.up) {
        line(c, back(2.6 * big), at, rgba(color, 0.2), px * 1.9 * big);
        line(c, back(1.4 * big), at, rgba(color, 0.45), px * 1.2 * big);
      }
      // (what flies high leaves its shadow on the ground)
      else dot(c, at, px * 1.1, "rgba(0,0,0,.4)"), (at = [at[0], at[1] - Math.sin(Math.PI * clamp(k, 0, 1)) * 1.6]);
      glow(c, at, px * 3.2 * big * lift, color, 0.95);
      if (look === "rocket" || S.up) dot(c, at, px * 0.9 * lift, "#fff");
    }
  }

  // ---- what stays on the ground, by kind: (c, p = its centre, m = its radius, a = how visible, tone)

  const INSIDE = {
    time(c, p, m, a, tone) {
      const on = (w, k) => [p[0] + Math.cos(w) * m * k, p[1] + Math.sin(w) * m * k];
      for (let n = 0; n < 12; n++) line(c, on((n / 12) * TAU, 0.88), on((n / 12) * TAU, 0.96), rgba(tone, 0.8 * a), 2);
      line(c, p, on(c.t * 0.9, 0.8), rgba(tone, 0.6 * a), 2);
      line(c, p, on(c.t * 0.15, 0.5), rgba(tone, 0.6 * a), 2);
    },
    storm(c, p, m, a, tone) {
      const g = c.g;
      const beat = Math.floor(c.t * 14);
      for (let n = 0; n < 5; n++) {
        const w = noise(beat * 9 + n) * TAU;
        g.strokeStyle = rgba(n % 2 ? "#ffffff" : tone, 0.85 * a);
        g.lineWidth = (n % 2 ? 1.6 : 2.6) * thick(c);
        g.beginPath();
        g.moveTo(c.x(p[0]), c.y(p[1]));
        for (let q = 1; q <= 5; q++) {
          const z = w + (noise(beat * 77 + n * 11 + q) - 0.5) * 0.7;
          g.lineTo(c.x(p[0] + (Math.cos(z) * m * q) / 5), c.y(p[1] + (Math.sin(z) * m * q) / 5));
        }
        g.stroke();
      }
    },
    rain(c, p, m, a, tone) {
      for (let n = 0; n < 9; n++) {
        const beat = c.t * 2.4 + noise(n) * 5;
        const f = beat % 1,
          id = Math.floor(beat) * 20 + n;
        const w = noise(id) * TAU,
          d = Math.sqrt(noise(id + 5)) * m * 0.92;
        const q = [p[0] + Math.cos(w) * d, p[1] + Math.sin(w) * d];
        if (f < 0.45) line(c, [q[0] + (0.45 - f) * 3, q[1] - (0.45 - f) * 9], [q[0] + (0.45 - f) * 2.4, q[1] - (0.45 - f) * 7], rgba("#ffffff", 0.8 * a), 2);
        else glow(c, q, c.s * 1.3 * (f - 0.2), tone, (1 - f) * 1.4 * a);
      }
    },
    star(c, p, m, a, tone) {
      glow(c, p, c.s * m * (0.8 + 0.08 * Math.sin(c.t * 9)), tone, 0.75 * a);
      for (let n = 0; n < 3; n++) arc(c, p, c.s * m * (0.4 + 0.2 * n), c.t * (5 - n) + n, c.t * (5 - n) + n + 1.7, rgba("#fff3d0", 0.7 * a), 1.5);
    },
    fear(c, p, m, a, tone) {
      for (let n = 0; n < 3; n++) {
        const f = (c.t * 0.35 + n / 3) % 1;
        ring(c, p, m * f, rgba(tone, 0.5 * a * (1 - f)), 2);
      }
    },
    guard(c, p, m, a, tone) {
      const f = (c.t * 0.6) % 1;
      ring(c, p, m * f, rgba(tone, 0.4 * a * (1 - f)), 2);
    },
    heal(c, p, m, a, tone) {
      INSIDE.guard(c, p, m, a, tone);
      const g = c.g;
      for (let n = 0; n < 7; n++) {
        const h = (c.t * 0.5 + noise(n)) % 1,
          w = noise(n + 20) * TAU,
          d = Math.sqrt(noise(n + 40)) * m * 0.8;
        const x = c.x(p[0] + Math.cos(w) * d),
          y = c.y(p[1] + Math.sin(w) * d) - h * 16;
        g.strokeStyle = rgba(tone, (1 - h) * 0.9 * a);
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(x - 4, y);
        g.lineTo(x + 4, y);
        g.moveTo(x, y - 4);
        g.lineTo(x, y + 4);
        g.stroke();
      }
    },
  };

  /** Everything there is to draw in one fight. who = [{hero, unit, side (as simulate() takes it), prep}], ways =
   *  GROUND.paths(). */
  function stage(rep, who, ways) {
    const acts = rep.film.acts.map((a, n) => Object.assign({ n }, a)).sort((a, b) => a.t - b.t || a.n - b.n);
    const end = rep.time;
    const all = [];
    /** layer 0 = on the ground, 1 = over the fighters. draw(c, k): k = how far along it is, 0–1. */
    const add = (from, to, layer, draw) => to > from && all.push({ from, to, layer, draw });
    const at = ways.at;
    const hex = SIDE_HEX;
    const look = who.map((w) => LOOK[w.hero] || { p: ["bullet"] });
    const item = (i, key) => who[i].prep.items.find((x) => x.key === key);
    const own = (i, key) => (key && key[0] === "s" && look[i][key]) || {};
    const shapes = (i, key) => (who[i].unit ? [] : WALK.shapes(who[i].side, key));
    const shape = (i, key) => (key[0] === "s" && shapes(i, key)[0]) || null;
    // what the primary attack blows up around the rival
    const blast = who.map((w, i) => look[i].splash ?? (shapes(i, "p").find((x) => x.splash) || {}).splash ?? null);
    /** Where an attack of side i at second t goes when it does not hit: m metres beside the rival. */
    const wide = (i, t, n, m) => {
      const b = at(1 - i, t);
      const u = towards(at(i, t), b);
      const s = past(n) * m;
      return [b[0] - u[1] * s, b[1] + u[0] * s];
    };
    const both = () => [[], []];
    const turrets = both(),
      lifts = both(),
      grows = both(),
      calls = both(),
      casts = both(),
      flashes = both(),
      auras = both(),
      pushes = both();
    const numbers = [],
      shakes = [];
    /** A push of somebody's marker out of its place and back: u = which way, m = metres, d = seconds,
     *  snap = how it starts: 0.5 at a blow, 1 gently. */
    const push = (i, t, u, m, d, snap = 0.5) => pushes[i].push([t, u, m, d, snap]);
    /** Can side i move on its own at second t? */
    const free = (i, t) => {
      let pace = 0;
      for (const p of rep.film.path) if (p.t <= t) pace = p.pace[i];
      return !who[i].unit && pace > 0.01;
    };
    /** The side an attack that fails goes past its target by, -1 or 1. */
    const past = (n) => (noise(n) < 0.5 ? -1 : 1);
    const dodged = [-9, -9];
    const hands = [1, 1];
    // metres above the ground: what the fight says, or, when only the distance is known, hops now and then
    const tall = rep.film.ground && rep.film.ground.tall;
    function high(i, t) {
      if (t <= 0 || t >= end) return 0;
      if (tall) {
        const h = tall[i];
        if (!h || !h.length) return 0;
        const x = clamp(t / rep.film.ground.step, 0, h.length - 1),
          k = Math.min(Math.floor(x), Math.max(h.length - 2, 0));
        return h[k] + ((h[k + 1] ?? h[k]) - h[k]) * (x - k);
      }
      const p = who[i].prep;
      if (p.runs) return flights[i].reduce((m, f) => Math.max(m, t < f.from || t > f.to + 0.5 ? 0 : p.runs.up * Math.min((t - f.from) / 0.4, (f.to + 0.5 - t) / 0.5, 1)), 0);
      if (!p.air) return 0;
      const whole = p.air.s + p.air.rest + (p.air.jet ? 1 : 0),
        up = p.air.s + (p.air.jet ? 1 : 0);
      const n = Math.floor(t / whole),
        k = (t - n * whole) / up;
      return k < 1 && free(i, n * whole) ? p.air.up * 4 * k * (1 - k) : 0;
    }
    const flights = both();
    /** The rival steps aside of what misses it. */
    function dodge(i, t, n) {
      const j = 1 - i;
      // (with real positions, the step aside is already there)
      if (ways.real || t - dodged[j] < 0.55 || !free(j, t)) return;
      dodged[j] = t;
      const u = towards(at(i, t), at(j, t));
      push(j, t - 0.2, [u[1] * past(n), -u[0] * past(n)], 1.05, 0.5, 1);
    }

    /** Sparks where something hits, and the circle of what blows up. */
    function impact(t, p, color, m) {
      if (m) {
        add(t, t + 0.4, 0, (c, k) => ring(c, p, m * (0.35 + 0.65 * Math.sqrt(k)), rgba(color, 0.85 * (1 - k)), 2, rgba(color, 0.22 * (1 - k))));
        add(t, t + 0.22, 1, (c, k) => glow(c, p, c.s * Math.min(m, 3) * (0.3 + 0.4 * k), color, 0.8 * (1 - k)));
        return;
      }
      add(t, t + 0.2, 1, (c, k) => {
        const f = Math.sqrt(k);
        for (let q = 0; q < 6; q++) {
          const a = q * 1.047 + t * 40;
          const on = (d) => [p[0] + Math.cos(a) * d, p[1] + Math.sin(a) * d];
          line(c, on(0.5 + f * 0.7), on(0.6 + f * 1.15), rgba(q % 2 ? color : "#ffffff", 1 - k), 2.2 * thick(c) * (1 - k) + 0.3);
        }
      });
    }

    /** Something that leaves side i (or the point o.src) and gets to `aim` at second t; a miss goes on past it. */
    function fly(i, kind, t, aim, n, o = {}) {
      const color = o.color || hex[i];
      const here = o.src || at(i, t);
      const time = clamp(Math.hypot(aim[0] - here[0], aim[1] - here[1]) / (SHOT[kind].v || 60), 0.05, o.most || 0.45);
      let a = o.src || at(i, t - time);
      let u = towards(a, aim);
      if (o.hand) (a = [a[0] - u[1] * o.hand, a[1] + u[0] * o.hand]), (u = towards(a, aim));
      const d = Math.hypot(aim[0] - a[0], aim[1] - a[1]);
      const past = o.missed ? 1 + Math.min(9 / Math.max(d, 1), 3) : 1;
      // the flash and the kick of who fires
      if (!o.src) {
        add(t - time, t - time + 0.09, 1, (c, k) => glow(c, along(Math.min((c.r * 1.15) / c.s, d * 0.4)), c.s * (SHOT[kind].big ? 0.9 : 0.5) * (1 - k * 0.5), color, 0.9 * (1 - k)));
        push(i, t - time, [-u[0], -u[1]], /rocket|grenade|shell|bigorb|axe/.test(kind) ? 0.34 : 0.16, 0.2);
      }
      const along = (m) => [a[0] + u[0] * m, a[1] + u[1] * m];
      add(t - time, t - time + time * past, 1, (c, k) => {
        const q = k * past;
        // (from the edge of its user's marker to the edge of the rival's)
        const skin = Math.min((c.r * 0.9) / c.s, d * 0.3);
        c.g.globalAlpha = q > 1 ? clamp((past - q) / (past - 1), 0, 1) : 1;
        flying(c, kind, along(skin + (d - skin * (o.missed ? 1 : 1.8)) * q), u, color, q, n);
        c.g.globalAlpha = 1;
      });
      if (!o.missed) impact(t, aim, color, o.splash);
      else if (o.splash) impact(t - time + time * past * 0.8, along(d * past * 0.8), color, o.splash);
    }

    /** A blow: the weapon goes through the air between the two. */
    function blow(a, kind, aim) {
      const { i, t } = a;
      const color = hex[i];
      const reach = Math.max(a.gap, 1.2);
      const turn = a.n % 2 ? 1 : -1;
      const dim = a.missed ? 0.45 : 1;
      push(i, t - 0.1, towards(at(i, t), at(1 - i, t)), clamp(a.gap * 0.3, 0.3, 0.9), 0.32, 0.8);
      add(t - 0.07, t + 0.17, 1, (c, k) => {
        const me = at(i, c.t);
        const u = towards(me, at(1 - i, c.t));
        const fade = (k < 0.4 ? 1 : 1 - (k - 0.4) / 0.6) * dim;
        if (kind === "slash") {
          const w = Math.atan2(u[1], u[0]) + turn * (1 - 2 * Math.min(k * 1.7, 1)) * 1.15;
          const px = Math.max(reach * c.s * 0.8, c.r * 1.25);
          const z = thick(c);
          arc(c, me, px * 0.9, w - turn * 0.5, w + turn * 0.95, rgba(color, 0.22 * fade), 20 * z);
          arc(c, me, px, w - turn * 0.2, w + turn * 0.95, rgba(color, 0.6 * fade), 8 * z);
          arc(c, me, px * 1.03, w, w + turn * 0.95, rgba("#ffffff", 0.95 * fade), 3 * z);
          return;
        }
        const m = reach * (0.55 + 0.45 * Math.min(k * 2.2, 1));
        const tip = [me[0] + u[0] * m, me[1] + u[1] * m];
        const z = thick(c);
        line(c, mix(me, tip, 0.35), tip, rgba(color, 0.55 * fade), (kind === "punch" ? 10 : 6) * z);
        line(c, mix(me, tip, 0.5), tip, rgba("#ffffff", 0.95 * fade), (kind === "punch" ? 4.5 : 2.4) * z);
      });
      if (!a.missed) impact(t, aim, color);
    }

    /** Where a barrier on the ground stands at second t, and what it has held. */
    const walls = [[], []];
    const wallAt = (w, i, s) => {
      if (w.spot) return w.spot;
      const me = at(i, s),
        u = towards(me, at(1 - i, s));
      return { at: [me[0] + u[0] * w.ahead, me[1] + u[1] * w.ahead], u, half: w.half };
    };
    /** The point of the rival's barrier where attack `a` stops. */
    function onWall(a) {
      const w = walls[1 - a.i][walls[1 - a.i].length - 1];
      if (w) w.hits.push(a.t);
      return a.at || (w ? wallAt(w, 1 - a.i, a.t).at : at(1 - a.i, a.t));
    }
    function wall(a) {
      const { i, t } = a;
      const w = Object.assign({ hits: [] }, a);
      walls[i].push(w);
      const to = Math.min(a.band.to, end + 2);
      add(t - 0.1, to + 0.4, 0, (c) => {
        const z = wallAt(w, i, c.t);
        const open = clamp((c.t - t + 0.1) / 0.25, 0, 1);
        const gone = clamp((c.t - to) / 0.4, 0, 1);
        const life = clamp(1 - (c.t - t) / Math.max(to - t, 0.1), 0, 1);
        const hit = w.hits.reduce((m, s) => (c.t >= s && c.t - s < 0.25 ? Math.max(m, 1 - (c.t - s) / 0.25) : m), 0);
        const on = (x, d) => [z.at[0] - z.u[1] * x + z.u[0] * d, z.at[1] + z.u[0] * x + z.u[1] * d];
        const g = c.g;
        // (one that nobody goes through is a straight one)
        const bow = a.solid ? 0 : 0.09;
        const path = (d) => {
          g.beginPath();
          for (let n = 0; n <= 12; n++) {
            const x = (n / 6 - 1) * z.half * open;
            const p = on(x, d + gone * 0.8 - bow * x * x);
            g.lineTo(c.x(p[0]), c.y(p[1]));
          }
        };
        const fade = 1 - gone;
        g.lineCap = "round";
        path(0.1);
        g.strokeStyle = rgba(hex[i], (0.22 + 0.2 * life + 0.35 * hit) * fade);
        g.lineWidth = c.s * 0.75;
        g.stroke();
        path(0.35);
        g.strokeStyle = rgba(hit > 0 ? "#ffffff" : hex[i], (0.7 + 0.3 * hit) * fade);
        g.lineWidth = 2.6 + 2.4 * hit;
        g.stroke();
        // its cells
        for (let n = -2; n <= 2; n++) {
          const x = (n / 2.6) * z.half * open;
          line(c, on(x, -0.2 - bow * x * x), on(x, 0.35 - bow * x * x), rgba("#ffffff", (0.2 + 0.35 * life) * fade), 1.2);
        }
      });
    }

    /** One primary attack, or a shot of an ability that turns it into something else. */
    function shot(a) {
      const { i, t } = a;
      const mode = own(i, a.mode);
      const kind = mode.shot || look[i].p[a.form || 0] || look[i].p[0];
      const color = hex[i];
      const aim = a.held ? onWall(a) : a.missed ? a.at || wide(i, t, a.n, 1.1 + noise(a.n + 1) * 1.1) : at(1 - i, t);
      if (a.held) a = Object.assign({}, a, { missed: false, gap: Math.hypot(aim[0] - at(i, t)[0], aim[1] - at(i, t)[1]) });
      if (SHOT[kind].blow) return blow(a, kind, aim);
      const tower = mode.turret ? turrets[i].find((x) => x.from <= t + 1e-6 && x.to >= t - 0.5) : null;
      const twin = !a.mode && who[i].prep.pair === (a.form || 0);
      if (twin) hands[i] = -hands[i];
      const from = tower ? tower.p : at(i, t);
      if (kind === "rail") {
        const u = towards(from, aim);
        const far = a.missed ? a.gap + 12 : a.gap;
        const b = [from[0] + u[0] * far, from[1] + u[1] * far];
        add(t - 0.03, t + 0.35, 1, (c, k) => {
          const z = thick(c);
          line(c, from, b, rgba(color, 0.2 * (1 - k)), 16 * z * (1 - k) + 1);
          line(c, from, b, rgba(color, 0.65 * (1 - k)), 7 * z * (1 - k) + 1);
          line(c, from, b, rgba("#ffffff", 1 - k), 2.6 * z * (1 - k) + 0.4);
        });
        push(i, t - 0.03, [-u[0], -u[1]], 0.45, 0.26);
        if (!a.missed) impact(t, aim, color);
      } else if (kind === "pellets") {
        const base = Math.atan2(aim[1] - from[1], aim[0] - from[0]);
        const ray = [...Array(13).keys()].map((q) => [base + ((q - 6) / 6) * 0.34 + (noise(a.n * 31 + q) - 0.5) * 0.06, 5 + noise(a.n * 17 + q) * 4]);
        add(t - 0.04, t + 0.24, 1, (c, k) =>
          ray.forEach(([w, far], q) => {
            const p = (m) => [from[0] + Math.cos(w) * m, from[1] + Math.sin(w) * m];
            line(c, p(far * Math.max(k * 1.2 - 0.35, 0.08)), p(far * Math.min(k * 1.6 + 0.15, 1)), rgba(q % 3 ? "#ffffff" : color, (1 - k) * 0.9), 2 * thick(c));
          })
        );
        push(i, t - 0.03, [-Math.cos(base), -Math.sin(base)], 0.4, 0.24);
        if (!a.missed) impact(t, aim, color);
      } else if (kind === "spray") {
        const s = (noise(a.n) - 0.5) * 0.18;
        add(t - 0.05, t + 0.14, 1, (c, k) => {
          const me = at(i, c.t);
          const u = towards(me, at(1 - i, c.t));
          const m = Math.max(a.gap, 1.5) * (0.3 + 0.75 * k);
          glow(c, [me[0] + (u[0] - u[1] * s) * m, me[1] + (u[1] + u[0] * s) * m], c.s * (0.25 + 0.5 * k), a.missed ? "#8a90a8" : "#ff9a3c", 0.75 * (1 - k * 0.8) * (a.missed ? 0.5 : 1));
        });
        if (!a.missed && a.n % 3 === 0) impact(t, aim, color);
      } else fly(i, kind, t, aim, a.n, { missed: a.missed, src: tower ? tower.p : null, hand: twin ? hands[i] * 0.5 : 0, splash: mode.turret ? null : mode.shot ? (shape(i, a.mode) || {}).radius || 3 : blast[i] });
    }

    /** An area on the ground between two moments. where = a point, or a function of the second; box = a wall. */
    function field(i, kind, where, m, from, to, box) {
      const color = hex[i];
      const tone = TONE[kind] || color;
      add(from, to, 0, (c) => {
        const p = typeof where === "function" ? where(c.t) : where;
        const a = Math.min((c.t - from) / 0.18, (to - c.t) / 0.35, 1);
        if (!box) {
          ring(c, p, m, rgba(color, 0.75 * a), 1.8, rgba(tone, 0.13 * a), [9, 7]);
          if (INSIDE[kind]) INSIDE[kind](c, p, m, a, tone);
          return;
        }
        const g = c.g,
          u = box.u;
        const on = (x, y) => [p[0] + u[0] * x * box.w - u[1] * y * box.l, p[1] + u[1] * x * box.w + u[0] * y * box.l];
        g.beginPath();
        for (const q of [on(-0.5, -0.5), on(0.5, -0.5), on(0.5, 0.5), on(-0.5, 0.5)]) g.lineTo(c.x(q[0]), c.y(q[1]));
        g.closePath();
        g.fillStyle = rgba(tone, 0.3 * a);
        g.fill();
        g.strokeStyle = rgba(color, 0.8 * a);
        g.lineWidth = 1.6;
        g.stroke();
        for (let n = 0; n < 26; n++) {
          const f = (c.t * (1.3 + noise(n) * 0.9) + noise(n + 50)) % 1;
          glow(c, on(noise(n + 99) - 0.5, noise(n + 7) - 0.5), c.s * (0.35 + 0.75 * f), tone, 0.6 * (1 - f) * a);
        }
      });
    }

    /** Mars's shield: straight on past the rival to the end of its range, and straight back to the hand. */
    function disc(a, spot) {
      const { i, t, leg } = a;
      const a0 = at(i, t - leg.out),
        u = towards(a0, spot),
        far = [a0[0] + u[0] * leg.far, a0[1] + u[1] * leg.far];
      const v = leg.far / Math.max(leg.turn - t + leg.out, 0.05);
      const home = leg.back ?? leg.turn + leg.past / v;
      const foe = leg.hit ? at(1 - i, home) : null;
      /** Where it is at second s: out and back in straight lines, always at the same speed; null = in the hand. */
      const where = (s) => {
        if (s <= t) return mix(a0, spot, clamp((s - t + leg.out) / Math.max(leg.out, 0.01), 0, 1));
        if (s <= leg.turn) return mix(spot, far, (s - t) / Math.max(leg.turn - t, 0.01));
        if (foe && s <= home) return mix(far, foe, (s - leg.turn) / Math.max(home - leg.turn, 0.01));
        const from = foe || far,
          hand = at(i, s);
        const k = ((s - (foe ? home : leg.turn)) * v) / Math.max(Math.hypot(hand[0] - from[0], hand[1] - from[1]), 0.01);
        return k >= 1 ? null : mix(from, hand, k);
      };
      add(t - leg.out, leg.turn + (leg.far + 25) / v, 1, (c) => {
        const p = where(c.t);
        if (!p) return;
        const q = where(Math.max(c.t - 0.09, t - leg.out)) || p;
        line(c, q, p, rgba(hex[i], 0.45), 9 * thick(c));
        line(c, q, p, rgba("#ffffff", 0.35), 3 * thick(c));
        const w = [Math.cos(c.t * 25) * 0.5, Math.sin(c.t * 25) * 0.5];
        ring(c, p, 0.55, "#fff", 2.4, rgba(hex[i], 0.8));
        line(c, [p[0] - w[0], p[1] - w[1]], [p[0] + w[0], p[1] + w[1]], rgba("#ffffff", 0.7), 1.5);
      });
    }

    /** From the sky: the sights close in while it is being called. */
    function sky(a, spot, r, color) {
      const t = a.t;
      add(t - Math.max(a.cast || 0, 0.5), t, 0, (c, k) => {
        ring(c, spot, r, rgba(color, 0.35 + 0.4 * k), 1.6, rgba(color, 0.05 + 0.1 * k), [10, 8]);
        ring(c, spot, r * (1 - k) + 0.4, rgba("#ffffff", 0.7), 1.6);
        for (let n = 0; n < 4; n++) {
          const w = (n / 4) * TAU + c.t * 0.8;
          line(c, [spot[0] + Math.cos(w) * r * 0.75, spot[1] + Math.sin(w) * r * 0.75], [spot[0] + Math.cos(w) * r, spot[1] + Math.sin(w) * r], rgba(color, 0.9), 2);
        }
      });
      add(t - 0.05, t + 1.1, 1, (c, k) => {
        glow(c, spot, c.s * r * (0.5 + 0.5 * Math.sqrt(k)), color, 0.95 * (1 - k));
        ring(c, spot, r * Math.sqrt(k), rgba("#ffffff", 1 - k), 4 * (1 - k) + 0.5);
      });
    }

    /** A ball of lightning that goes to the rival and a little further. */
    function ball(a, spot, r) {
      const { i, t } = a;
      const a0 = at(i, t - 0.5),
        u = towards(a0, spot);
      const d = Math.hypot(spot[0] - a0[0], spot[1] - a0[1]);
      const where = (s) => {
        const m = s < t ? (d * (s - t + 0.5)) / 0.5 : d + 7 * (s - t);
        return [a0[0] + u[0] * m, a0[1] + u[1] * m];
      };
      const tone = TONE.storm;
      add(t - 0.5, t + 1.3, 0, (c, k) => ring(c, where(c.t), r, rgba(hex[i], 0.5 * (1 - k)), 1.4, rgba(tone, 0.1 * (1 - k)), [8, 8]));
      add(t - 0.5, t + 1.3, 1, (c, k) => {
        const p = where(c.t);
        glow(c, p, c.s * 1.5, tone, 1 - k * 0.8);
        dot(c, p, c.s * 0.35, "#fff");
        if (a.missed || c.t < t - 0.1 || c.t > t + 0.5) return;
        const foe = at(1 - i, c.t);
        for (let q = 0; q < 2; q++) {
          const m = mix(p, foe, 0.5);
          const s = (noise(Math.floor(c.t * 20) * 3 + q) - 0.5) * 2.4;
          line(c, p, [m[0] + s, m[1] - s], rgba("#ffffff", 0.9), 1.8);
          line(c, [m[0] + s, m[1] - s], foe, rgba(tone, 0.9), 1.8);
        }
      });
    }

    /** A card used by hand goes off. */
    function card(a, it) {
      const { i, t } = a;
      if (!it.aims && it.acts.every((x) => x.me)) return add(t, t + 0.6, 0, (c, k) => ring(c, at(i, c.t), 0.6 + k * 1.6, rgba(CARD_HUE, 1 - k), 2.4));
      const aim = a.missed ? a.at || wide(i, t, a.n, 1.6) : at(1 - i, t);
      const from = at(i, t);
      add(t, t + 0.4, 1, (c, k) => {
        line(c, from, aim, rgba(CARD_HUE, 0.6 * (1 - k)), 5 * (1 - k) + 1, [3, 7]);
        ring(c, aim, 0.6 + k * 1.1, rgba(CARD_HUE, 1 - k), 2);
      });
    }

    /** The moment an ability goes off. */
    function land(a) {
      const { i, t } = a;
      const it = item(i, a.key);
      if (!it) return;
      if (a.key[0] === "c") return card(a, it);
      const L = own(i, a.key),
        S = shape(i, a.key);
      const color = L.hue || hex[i];
      const r = (S && S.radius) || null;
      const spot = a.at && (a.missed || r) ? a.at : a.missed ? wide(i, t, a.n, Math.max(1.8, Math.min((r || 0) + 1.2, 7))) : at(1 - i, t);
      if (a.held) {
        missed(i, t, true);
        return fly(i, L.bolt || L.each || "orb", t, onWall(a), a.n, { most: clamp(a.cast || 0, 0.25, 0.8), color });
      }
      if (L.each) return;
      if (L.disc && a.leg) return disc(a, spot);
      if (L.sky) return sky(a, spot, r || 18, color);
      if (L.ball) return ball(a, spot, r || 12);
      if (L.wall) return; // (drawn for as long as it stands)
      const leap = ways.leaps.some((x) => x.i === i && Math.abs(x.at - t) < 1e-6);
      const lasts = longest(it.acts);
      if (a.missed && it.aims) dodge(i, t, a.n);
      if (L.tie) {
        const till = t + (a.missed ? 0.35 : L.tie === "last" ? lasts : L.tie);
        add(t, Math.min(till, Math.max(end, t + 0.2)), 1, (c) => {
          const foe = a.missed ? spot : at(1 - i, c.t);
          line(c, at(i, c.t), foe, rgba(color, 0.4), 5);
          line(c, at(i, c.t), foe, rgba("#ffffff", 0.9), 1.5, [5, 4]);
        });
      }
      const round = S && S.shape === "circle" && r;
      if (L.bolt) fly(i, L.bolt, t, spot, a.n, { missed: a.missed && !r, most: clamp(a.cast || 0, 0.25, 0.8), color, splash: round && !L.field ? r : null });
      // what stays on the ground for as long as its effect lasts (damage over time brings its own area)
      if (L.field && L.last) {
        const me = at(i, t);
        field(i, L.field, L.at === "me" ? (s) => at(i, s) : L.at === "here" ? me : spot, r || 6, t, a.missed ? t + 0.6 : Math.min(a.till ?? t + lasts, end + 2));
        if (S && S.anchor === "aim" && a.cast > 0.8) add(t - a.cast, t, 0, (c, k) => ring(c, spot, r, rgba(color, 0.25 + 0.4 * k), 1.5, null, [6, 8]));
        return;
      }
      if (L.bolt || L.field) return;
      if (round) {
        // around its user, or where the leap ends
        const p = S.anchor === "self" || leap ? at(i, t) : spot;
        impact(t, p, color, r);
        add(t, t + 0.7, 0, (c, k) => ring(c, p, r * Math.sqrt(k), rgba("#ffffff", 0.8 * (1 - k)), 3 * (1 - k) + 0.5));
      } else if (S && S.shape === "rect") {
        const me = at(i, t - 0.2);
        const u = towards(me, at(1 - i, t));
        add(t - 0.2, t + 0.35, 0, (c, k) => {
          const m = S.length * Math.min(k * 2.6, 1);
          line(c, me, [me[0] + u[0] * m, me[1] + u[1] * m], rgba(color, 0.35 * (1 - k)), S.width * c.s * 0.7);
        });
      } else if (it.acts.length && it.acts.every((x) => x.me)) add(t, t + 0.6, 0, (c, k) => ring(c, at(i, c.t), 0.6 + k * 1.8, rgba(color, 1 - k), 2.4));
    }

    /** A wave on the ground that opens as it goes. */
    function wave(a) {
      const { i, t } = a;
      const S = shape(i, a.key) || {};
      const p = at(i, t),
        foe = at(1 - i, a.to);
      const u = towards(p, foe);
      const d = Math.hypot(foe[0] - p[0], foe[1] - p[1]);
      const v = d / Math.max(a.to - t, 0.05);
      const whole = Math.max(S.length || 25, d);
      const base = Math.atan2(u[1], u[0]);
      const open = S.open || [7.2, 14.4];
      add(t, t + Math.min(whole / v, 2), 0, (c) => {
        const m = v * (c.t - t);
        const k = clamp(m / whole, 0, 1);
        const half = Math.min((open[0] + (open[1] - open[0]) * k) / 2 / Math.max(m, 2), 1.2);
        for (let n = 3; n >= 0; n--) if (m - n * 0.8 > 0) arc(c, p, (m - n * 0.8) * c.s, base - half, base + half, rgba(n ? hex[i] : "#ffffff", (1 - k * 0.7) * (n ? 0.5 - n * 0.1 : 0.9)), n ? 4 : 2.5);
      });
      add(t, t + 0.35, 0, (c, k) => ring(c, p, 1 + k * 2.5, rgba("#ffffff", 1 - k), 3 * (1 - k) + 0.5));
    }

    /** Damage over time: an area on the ground, or poison on the rival wherever it goes. */
    function area(a) {
      const { i, t } = a;
      const L = own(i, a.key),
        S = shape(i, a.key) || {};
      const to = Math.min(a.band.to, end);
      const foe = (a.ground && a.ground.at) || at(1 - i, t);
      if (a.zone) {
        const it = item(i, a.key),
          to_ = towards(at(i, t), foe);
        // (a strip along the way its user flies, or across it)
        const box = S.shape === "rect" ? { u: a.ground && a.ground.box ? a.ground.box.u : it && it.more && it.more.pass ? [-to_[1], to_[0]] : to_, l: Math.max(S.length, S.width), w: Math.min(S.length, S.width) } : null;
        return field(i, L.field || "rain", L.at === "me" ? (s) => at(i, s) : foe, S.radius || 4, t, to, box);
      }
      add(t, to, 1, (c) => {
        const p = at(1 - i, c.t);
        if (L.field) {
          // missiles that fall on the rival, wherever it goes
          const f = (c.t * 4) % 1,
            q = Math.floor(c.t * 4);
          return glow(c, [p[0] + noise(q) - 0.5, p[1] + noise(q + 3) - 0.5], c.s * (0.5 + 1.1 * f), TONE[L.field], 0.9 * (1 - f));
        }
        for (let n = 0; n < 5; n++) {
          const f = (c.t * 0.9 + noise(n)) % 1;
          const w = noise(n + 9) * TAU;
          dot(c, [p[0] + (Math.cos(w) * c.r) / c.s, p[1] + (Math.sin(w) * c.r) / c.s - f * 0.8], 3 * (1 - f) + 0.6, rgba(L.hue || "#9be05a", 0.9 * (1 - f)));
        }
      });
    }

    /** A gun that stays where it was set up, with its user on it: it only turns half way round. */
    function turret(a, to) {
      const { i, t } = a;
      const me = at(i, t);
      const u = a.spot ? a.spot.u : towards(me, at(1 - i, t));
      const tower = { from: t, to, p: [me[0] + u[0] * 0.7, me[1] + u[1] * 0.7] };
      turrets[i].push(tower);
      const base = Math.atan2(u[1], u[0]);
      add(t, to, 0, (c) => {
        // the half it can fire at
        const a = Math.min((c.t - t) / 0.3, (to - c.t) / 0.3, 1);
        const g = c.g;
        g.beginPath();
        g.moveTo(c.x(tower.p[0]), c.y(tower.p[1]));
        g.arc(c.x(tower.p[0]), c.y(tower.p[1]), c.s * 5, base - Math.PI / 2, base + Math.PI / 2);
        g.closePath();
        g.fillStyle = rgba(hex[i], 0.1 * a);
        g.fill();
      });
      add(t, to + 0.3, 1, (c) => {
        let b = towards(tower.p, at(1 - i, c.t));
        if (b[0] * u[0] + b[1] * u[1] < 0) b = (-u[1] * b[0] + u[0] * b[1]) < 0 ? [u[1], -u[0]] : [-u[1], u[0]];
        const px = clamp(c.s * 0.5, 7, 14);
        const g = c.g;
        g.save();
        g.translate(c.x(tower.p[0]), c.y(tower.p[1]));
        g.rotate(Math.atan2(b[1], b[0]));
        g.globalAlpha = Math.min((c.t - t) / 0.2, 1);
        g.fillStyle = "#1c2131";
        g.strokeStyle = hex[i];
        g.lineWidth = 2;
        g.fillRect(-px, -px, px * 2, px * 2);
        g.strokeRect(-px, -px, px * 2, px * 2);
        g.fillStyle = "#fff";
        g.fillRect(0, -2, px * 1.7, 4);
        g.restore();
      });
    }

    /** Something left on the ground, that waits for the rival: a mine, a time trap, a core about to blow up. */
    function device(a) {
      const { i, t, z } = a;
      const L = own(i, a.key);
      const color = hex[i],
        tone = TONE[z.kind];
      z.p = z.at || at(z.kind === "trap" ? i : 1 - i, Math.min(z.end ?? t, end));
      if (L.bolt) fly(i, L.bolt, t, z.p, a.n, { most: 0.5, color, missed: false });
      const to = Math.min(z.end ?? z.until, end + 2);
      add(t, to, 0, (c) => {
        const on = c.t >= z.arm;
        const k = clamp((c.t - t) / Math.max(z.arm - t, 0.05), 0, 1);
        const blink = 0.5 + 0.5 * Math.sin(c.t * (z.kind === "core" ? 10 + 14 * clamp((c.t - z.arm) / 3, 0, 1) : on ? 7 : 3));
        // its area: thin while it gets ready
        ring(c, z.p, z.near * (0.3 + 0.7 * k), rgba(tone, on ? 0.45 : 0.25), on ? 1.6 : 1, on ? rgba(tone, 0.05 + 0.04 * blink) : null, [5, 8]);
        if (z.kind === "core") {
          glow(c, z.p, c.s * (1 + 0.5 * blink + k), tone, 0.9);
          dot(c, z.p, c.s * 0.3, "#fff");
          return;
        }
        const px = clamp(c.s * 0.34, 5, 10);
        dot(c, z.p, px + 2, rgba(color, 0.9));
        dot(c, z.p, px, "#141826");
        dot(c, z.p, px * 0.5, rgba(tone, on ? 0.35 + 0.65 * blink : 0.4));
        if (z.kind === "trap") arc(c, z.p, px * 1.7, c.t * 2, c.t * 2 + TAU * k * 0.9, rgba(tone, 0.8), 2);
      });
    }

    /** Homing missiles: they come out of both shoulders, open up and turn towards the rival wherever it goes. */
    function swarm(a) {
      const { i, t } = a;
      const way = a.to - t,
        last = Math.min(a.till, end) - t - way;
      const n = clamp(Math.round(last * 5), 4, 40);
      for (let q = 0; q < n; q++) {
        const from = t + (last * q) / n;
        const side = q % 2 ? 1 : -1,
          out = 2 + noise(a.n * 50 + q) * 4;
        const p0 = at(i, from);
        const where = (s) => {
          const k = clamp((s - from) / way, 0, 1);
          const foe = at(1 - i, s);
          const u = towards(p0, foe);
          const p = mix(p0, foe, k * (0.6 + 0.4 * k));
          const m = Math.sin(Math.PI * Math.min(k * 1.05, 1)) * out * side;
          return [p[0] - u[1] * m, p[1] + u[0] * m];
        };
        add(from, from + way, 1, (c) => {
          const p = where(c.t),
            b1 = where(Math.max(c.t - 0.08, from)),
            b2 = where(Math.max(c.t - 0.2, from));
          line(c, b2, b1, rgba("#ffffff", 0.22), 3 * thick(c));
          line(c, b1, p, rgba(TONE.rain, 0.85), 3 * thick(c));
          glow(c, p, c.s * 0.45, TONE.rain, 0.9);
          dot(c, p, 2.2 * thick(c), "#fff");
        });
      }
    }

    /** Damage and healing as numbers; what comes in a row adds up. */
    const groups = {};
    const lanes = [0, 1].map(() => [-9, -9, -9]);
    /** The column for a new number over somebody: the source's own, or the one left alone for longest. */
    function lane(side, want, t) {
      const l = lanes[side];
      const n = t - l[want] > 0.45 ? want : l.indexOf(Math.min(...l));
      l[n] = t;
      return n;
    }
    function count(a, heal) {
      const { i, t } = a;
      if (a.none || a.v < 0.5) return;
      const name = `${a.k}${i}/${a.src}`;
      const g = groups[name];
      if (g && t - g.from < 0.45) {
        g.list.push([t, g.list[g.list.length - 1][1] + a.v]);
        g.to = t;
      } else numbers.push((groups[name] = { side: heal ? i : 1 - i, by: i, heal, from: t, to: t, list: [[t, a.v]], lane: lane(heal ? i : 1 - i, ((a.src || 0) + 1) % 3, t) }));
    }
    const lastMiss = [-9, -9];
    function missed(i, t, held) {
      if (t - lastMiss[i] < 0.7) return;
      lastMiss[i] = t;
      numbers.push({ side: 1 - i, by: i, from: t, to: t, miss: true, held: !!held, list: [], lane: 1 });
    }

    // ---- the film, act by act

    const PLAY = {
      shot(a) {
        shot(a);
        if (a.missed) missed(a.i, a.t, a.held), !a.held && dodge(a.i, a.t, a.n);
      },
      use(a) {
        const { i, t } = a;
        const it = item(i, a.key),
          L = own(i, a.key);
        const till = a.use.off ? Math.min(a.use.to, t + a.cast) : t + a.cast;
        calls[i].push({ from: t, to: Math.max(till, t + 1.1), label: it ? it.label : "", why: a.use.why && a.use.why !== "press" ? a.use.why : null });
        if (a.cast > 0.05) casts[i].push({ from: t, to: till, whole: a.cast });
        if (a.use.off) return;
        if (L.up && !ways.leaps.some((x) => x.i === i && x.at >= t && x.at <= t + a.cast + 1e-6)) lifts[i].push({ from: t, to: t + a.cast });
        if (L.hold && it) lifts[i].push({ from: t + a.cast, to: t + a.cast + longest(it.acts), stay: true });
      },
      land,
      wall(a) {
        wall(a);
        if (a.gun) turret(a, Math.min(a.band.to, end));
      },
      held() {},
      left: device,
      spring(a) {
        const { i, t, z } = a;
        const p = z.p || at(1 - i, t);
        const tone = TONE[z.kind];
        impact(t, p, tone, z.radius);
        add(t, t + 0.7, 0, (c, k) => ring(c, p, z.radius * Math.sqrt(k), rgba("#ffffff", 0.9 * (1 - k)), 4 * (1 - k) + 0.5));
        if (z.kind === "trap" && !a.missed) field(i, "time", p, z.radius, t, Math.min(t + longest(z.item.acts), end + 2));
      },
      hook(a) {
        const { i, t } = a;
        const to = Math.max(a.to || 0, t + 0.3);
        const p = at(i, Math.min(a.to || t + 0.3, end)),
          p0 = at(i, t),
          foe = at(1 - i, t);
        const u = a.u || towards(foe, p0);
        const tip = a.to ? [p[0] + u[0] * 1.5, p[1] + u[1] * 1.5] : [p0[0] + u[0] * 4, p0[1] + u[1] * 4];
        add(t - 0.12, to + 0.12, 1, (c) => {
          const me = at(i, c.t);
          const k = clamp((c.t - t + 0.12) / 0.12, 0, 1);
          const far = mix(me, tip, k);
          line(c, me, far, rgba(hex[i], 0.45), 5 * thick(c));
          line(c, me, far, rgba("#ffffff", 0.95), 1.6 * thick(c));
          dot(c, far, 4, "#fff");
        });
      },
      swarm,
      run(a) {
        const { i, t } = a;
        flights[i].push({ from: t, to: a.to });
        add(t, a.to + 0.3, 0, (c) => {
          const fade = clamp((a.to + 0.3 - c.t) / 0.3, 0, 1);
          const me = at(i, c.t),
            was = at(i, Math.max(c.t - 0.35, t));
          const u = towards(was, me);
          for (const s of [-0.7, 0, 0.7]) line(c, [was[0] - u[1] * s, was[1] + u[0] * s], [me[0] - u[1] * s, me[1] + u[0] * s], rgba(s ? hex[i] : "#ffffff", 0.5 * fade), 2.4 * thick(c));
        });
      },
      kick(a) {
        impact(a.t, at(a.i, a.t), "#ffb05c", a.splash);
      },
      // rounds going into the weapon: the ring fills up, until it fires
      load(a) {
        const { i, t } = a;
        const next = acts.find((x) => x.i === i && x.k === "shot" && x.t > t + 1e-6);
        const to = Math.min(a.to, next ? next.t : end, end);
        add(t, to, 1, (c) => arc(c, at(i, c.t), c.r * 1.32, -Math.PI / 2, -Math.PI / 2 + (TAU * (c.t - t)) / (a.to - t), "rgba(255,255,255,.85)", 2.6));
      },
      self(a) {
        flashes[a.i].push(a.t);
        count({ k: "self", i: 1 - a.i, t: a.t, v: a.v, src: 7 }, false);
      },
      leap(a) {
        const { i, t } = a;
        const w = ways.leaps.find((x) => x.i === i && x.at === t);
        const lead = w ? w.lead : 0.2;
        if (own(i, a.key).up) lifts[i].push({ from: t - lead, to: t });
        else impact(t, at(1 - i, t), hex[i]);
        const p = at(i, t - lead);
        add(t - lead, t + 0.35, 0, (c) => {
          const fade = 1 - Math.max(c.t - t, 0) / 0.35;
          const now = at(i, Math.min(c.t, t));
          line(c, p, now, rgba(hex[i], 0.45 * fade), c.r * 1.1);
          line(c, p, now, rgba("#ffffff", 0.6 * fade), 1.5);
        });
      },
      wave,
      area,
      // a healing fireball thrown at the ground under its user
      mend(a) {
        const { i, t } = a;
        const r = (shape(i, a.key) || {}).radius || 5;
        const p = at(i, t);
        add(t - 0.18, t, 1, (c, k) => {
          const q = [p[0] + 1.1 * (1 - k), p[1] - 1.1 * (1 - k)];
          glow(c, q, c.s * 0.8, TONE.heal, 0.9);
          dot(c, q, c.s * 0.22, "#fff");
        });
        impact(t, p, TONE.heal, r * 0.6);
        add(t, t + 0.6, 0, (c, k) => ring(c, p, r * Math.sqrt(k), rgba(TONE.heal, 0.9 * (1 - k)), 3 * (1 - k) + 0.5, rgba(TONE.heal, 0.16 * (1 - k))));
      },
      // a healing field shot by its user: all at once
      burst(a) {
        const p = a.spot.at,
          me = at(a.i, a.t);
        add(a.t - 0.05, a.t + 0.12, 1, (c, k) => line(c, me, p, rgba("#ffffff", 1 - k), 2 * thick(c)));
        impact(a.t, p, TONE.heal, 2.4);
        add(a.t, a.t + 0.7, 0, (c, k) => ring(c, p, a.spot.r * Math.sqrt(k), rgba(TONE.heal, 0.9 * (1 - k)), 4 * (1 - k) + 0.5, rgba(TONE.heal, 0.18 * (1 - k))));
      },
      mode(a) {
        const L = own(a.i, a.key);
        const to = Math.min(a.band.to, end);
        if (L.grow) grows[a.i].push({ from: a.t, to, by: L.grow });
        if (!L.turret) auras[a.i].push({ from: a.t, to, color: hex[a.i] });
      },
      aura(a) {
        if (!own(a.i, a.key).field) auras[a.i].push({ from: a.t, to: Math.min(a.band.to, end), color: TONE.guard });
      },
      clean(a) {
        add(a.t, a.t + 0.6, 1, (c, k) => ring(c, at(a.i, c.t), 0.5 + k * 1.8, rgba("#3cd2be", 1 - k), 3 * (1 - k) + 0.5));
      },
      miss(a) {
        const src = rep.sources[a.i][a.src];
        const L = own(a.i, src && src.key);
        if (L.each) fly(a.i, L.each, a.t, a.at || wide(a.i, a.t, a.n, 1.5), a.n, { missed: true });
        missed(a.i, a.t);
        dodge(a.i, a.t, a.n);
      },
      hurt(a) {
        const { i, t } = a;
        const src = rep.sources[i][a.src];
        const L = own(i, src && src.key);
        if (L.each) fly(i, L.each, t, at(1 - i, t), a.n);
        if (!a.none) flashes[1 - i].push(t);
        const part = a.none ? 0 : (a.v || 0) / Math.max(rep.maxPool[1 - i], 1);
        if (part > 0.008) push(1 - i, t, towards(at(i, t), at(1 - i, t)), clamp(part * 5, 0.08, 0.7), 0.24);
        if (part > 0.045) {
          // a heavy blow
          add(t, t + 0.32, 1, (c, k) => {
            const p = at(1 - i, c.t);
            arc(c, p, c.r * (1.1 + Math.sqrt(k) * (0.7 + Math.min(part, 0.3) * 5)), 0, TAU, rgba(k < 0.3 ? "#ffffff" : hex[i], 0.9 * (1 - k)), (2 + Math.min(part, 0.3) * 22) * (1 - k) + 0.4);
          });
          shakes.push([t, Math.min(2 + part * 30, 9)]);
        }
        // a card that blows up with its owner
        if (src && !src.key && a.src > who[i].prep.items.length && !a.none) impact(t, at(i, t), "#ff8c3c", 8);
        count(a, false);
      },
      heal: (a) => count(a, true),
    };
    for (const a of acts) if (PLAY[a.k]) PLAY[a.k](a);

    // by the quarter of a second, so that each picture only looks at what may be on
    for (const l of pushes) l.sort((a, b) => a[0] - b[0]);
    const SLOT = 0.25,
      LEAD = 5;
    const slots = [];
    for (const f of all) for (let k = Math.max(Math.floor((f.from + LEAD) / SLOT), 0); k <= Math.floor((f.to + LEAD) / SLOT); k++) (slots[k] = slots[k] || []).push(f);
    return {
      numbers,
      high,
      calls,
      casts,
      lifts,
      grows,
      flashes,
      auras,
      shakes,
      /** How far from its place the marker of side i is at second t, in metres. */
      push(i, t) {
        const l = pushes[i],
          o = [0, 0];
        let a = 0,
          b = l.length;
        while (a < b) {
          const m = (a + b) >> 1;
          if (l[m][0] <= t) a = m + 1;
          else b = m;
        }
        for (let n = a - 1; n >= 0 && t - l[n][0] < 0.5; n--) {
          const [at, u, m, d, snap] = l[n];
          const k = (t - at) / d;
          if (k >= 1) continue;
          const f = Math.sin(Math.PI * Math.pow(k, snap)) * m;
          o[0] += u[0] * f;
          o[1] += u[1] * f;
        }
        const far = Math.hypot(o[0], o[1]);
        return far > 1.2 ? o.map((v) => (v * 1.2) / far) : o;
      },
      size: all.length,
      draw(c, layer) {
        for (const f of slots[Math.floor((c.t + LEAD) / SLOT)] || []) if (f.layer === layer && c.t >= f.from && c.t < f.to) f.draw(c, (c.t - f.from) / (f.to - f.from));
      },
    };
  }
  return { stage, rgba, line, ring, dot, glow, arc };
})();
