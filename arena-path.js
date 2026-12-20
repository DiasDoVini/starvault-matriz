// Where the two fighters of a duel are on the ground of the Titan's arena, at every moment of one fight. The simulation
// (sim.js) only knows the distance between them and how fast each one walks; here that becomes two paths inside the
// walls. The distance is always the fight's (never under a body's width); the turns and the steps to the sides are only for show.
// When the fighters are played by somebody (brain.js) the fight has real positions, and these are the ones shown.
"use strict";

const GROUND = (() => {
  const STEP = 1 / 30; // s between two positions kept
  const WALL = 21; // m from the centre where the pillars begin
  const DOOR = [0.928, -0.372]; // the way between the two gates, where a fight starts
  const BODY = 1; // m at least between the two, however close they fight: nobody stands inside the other
  const LEAP = [0.12, 0.35]; // s a dash or a leap is seen going
  const ease = (k) => (k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k));
  const near = (v, to, tau) => v + (to - v) * (1 - Math.exp(-STEP / tau));

  /** The paths of a fight: rep = what simulate() returned, with its film; fixed = who never moves (creeps, towers, the
   *  Titan or a hero told to stand still). Returns {step, n, time, p: [Float32Array (x, y, x, y…), …], view, gap(t)}. */
  function paths(rep, fixed, seed) {
    const film = rep.film;
    const n = Math.max(2, Math.ceil(rep.time / STEP) + 2);
    const p = [new Float32Array(n * 2), new Float32Array(n * 2)];
    // what the camera has to show: centre and half sizes
    const view = new Float32Array(n * 4);
    const leaps = film.acts.filter((a) => a.k === "leap").map((a) => ({ i: a.i, at: a.t, lead: clamp(a.cast || 0, LEAP[0], LEAP[1]), to: Math.max(a.to, BODY) }));
    const rand = [dice(seed * 7 + 3), dice(seed * 7 + 5)];
    const way = [rand[0]() < 0.5 ? 1 : -1, rand[1]() < 0.5 ? 1 : -1];
    const drift = [0, 0];
    const turnAt = [0.8 + rand[0]() * 1.6, 0.8 + rand[1]() * 1.6];
    const d0 = Math.max(rep.gap[0][1], BODY);

    // the start: gate to gate, or whoever does not move nearer to the middle
    let P;
    const lone = fixed[0] !== fixed[1] ? (fixed[0] ? 0 : 1) : null;
    if (lone == null) P = [-d0 / 2, d0 / 2].map((x) => [DOOR[0] * x, DOOR[1] * x]);
    else {
      const s = lone ? 1 : -1;
      const x = s * clamp(d0 - 24, 0, 30);
      P = [0, 1].map((i) => [DOOR[0] * (i === lone ? x : x - s * d0), DOOR[1] * (i === lone ? x : x - s * d0)]);
    }

    /** The distance to show at second t: the fight's, with each leap spread over the moments before it lands. */
    const gaps = rep.gap;
    let gi = 0;
    function gapOf(t) {
      while (gi + 1 < gaps.length && gaps[gi + 1][0] <= t) gi++;
      const a = gaps[gi],
        b = gaps[gi + 1];
      const g = Math.max(b && b[0] > a[0] ? a[1] + ((b[1] - a[1]) * (t - a[0])) / (b[0] - a[0]) : a[1], BODY);
      const l = leaps.find((x) => t < x.at && t >= x.at - x.lead);
      return l ? [g + (l.to - g) * ease((t - l.at + l.lead) / l.lead), l.i] : [g, null];
    }
    let si = 0;
    const legs = film.path.length ? film.path : [{ t: 0, v: [0, 0], pace: [0, 0] }];

    /** Where fighter i of a fight with real positions is at second t; a leap takes the moments before it lands. */
    const real = film.ground;
    function stood(i, t) {
      const h = real.paths[i],
        last = h.length / 2 - 1;
      const x = clamp(t / real.step, 0, last);
      const k = Math.min(Math.floor(x), Math.max(last - 1, 0)),
        f = last ? x - k : 0;
      const b = last ? k + 1 : k;
      return [h[k * 2] + (h[b * 2] - h[k * 2]) * f, h[k * 2 + 1] + (h[b * 2 + 1] - h[k * 2 + 1]) * f];
    }
    function place(i, t) {
      for (const l of leaps) {
        const down = (Math.floor(l.at / real.step + 1e-6) + 1) * real.step;
        if (l.i !== i || t < l.at - l.lead || t >= down) continue;
        const a = stood(i, l.at - l.lead),
          b = stood(i, down);
        const q = ease(clamp((t - l.at + l.lead) / l.lead, 0, 1));
        return [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q];
      }
      return stood(i, t);
    }

    let cam = null;
    for (let k = 0; k < n; k++) {
      const t = k * STEP;
      if (real) P = [0, 1].map((i) => place(i, Math.min(t, rep.time)));
      else if (k) {
        while (si + 1 < legs.length && legs[si + 1].t <= t) si++;
        const leg = legs[si];
        const [g, leaper] = gapOf(Math.min(t, rep.time));
        const dx = P[1][0] - P[0][0],
          dy = P[1][1] - P[0][1];
        const d = Math.hypot(dx, dy) || 1;
        const u = [dx / d, dy / d];
        const moves = [0, 1].map((i) => !fixed[i] && leg.pace[i] > 0.01 && t <= rep.time);
        for (const i of [0, 1]) {
          if (!moves[i]) continue;
          if (t > turnAt[i]) {
            way[i] = -way[i];
            turnAt[i] = t + 0.9 + rand[i]() * 2.2;
          }
          const to = i ? -1 : 1; // towards the rival
          const pace = leg.pace[i];
          const walking = Math.abs(leg.v[i]) > 0.1;
          // (nobody turns round at once)
          drift[i] = near(drift[i], Math.min(pace * (walking ? 0.2 : 0.5), 3.2, 0.5 * g + 0.2) * way[i], 0.16);
          const aside = drift[i];
          let vx = -leg.v[i] * to * u[0] - u[1] * aside,
            vy = -leg.v[i] * to * u[1] + u[0] * aside;
          // along the wall instead of into it
          const far = Math.hypot(P[i][0], P[i][1]);
          const k2 = clamp((far - (WALL - 6)) / 6, 0, 1);
          if (k2 > 0) {
            const r = [P[i][0] / far, P[i][1] / far];
            const out = vx * r[0] + vy * r[1];
            if (out > 0) {
              const speed = Math.hypot(vx, vy);
              const side = vx * -r[1] + vy * r[0];
              const s = Math.abs(side) > speed * 0.15 ? Math.sign(side) : way[i];
              const keep = out * (1 - k2);
              const along = Math.sqrt(Math.max(speed * speed - keep * keep, 0)) * s;
              vx = r[0] * keep - r[1] * along;
              vy = r[1] * keep + r[0] * along;
            }
          }
          P[i] = [P[i][0] + vx * STEP, P[i][1] + vy * STEP];
        }
        // the distance is the fight's: whoever can move makes up for it, and the one who leaps goes all the way
        let w = leaper != null ? [leaper === 0 ? 1 : 0, leaper === 1 ? 1 : 0] : moves.map((m) => (m ? 1 : 0));
        if (!w[0] && !w[1]) w = fixed[0] === fixed[1] ? [1, 1] : fixed.map((f) => (f ? 0 : 1));
        const sum = w[0] + w[1];
        const apart = () => {
          const ex = P[1][0] - P[0][0],
            ey = P[1][1] - P[0][1];
          const e = Math.hypot(ex, ey);
          const [ux, uy] = e > 1e-6 ? [ex / e, ey / e] : u;
          const miss = (g - e) / sum;
          P[0] = [P[0][0] - ux * miss * w[0], P[0][1] - uy * miss * w[0]];
          P[1] = [P[1][0] + ux * miss * w[1], P[1][1] + uy * miss * w[1]];
        };
        const was = [0, 1].map((i) => Math.hypot(p[i][k * 2 - 2], p[i][k * 2 - 1]));
        for (let round = 0; round < 6; round++) {
          apart();
          for (const i of [0, 1]) {
            if (!w[i]) continue;
            const far = Math.hypot(P[i][0], P[i][1]);
            const top = Math.max(WALL, was[i], g / 2 + 0.5);
            if (far > top) P[i] = [(P[i][0] * top) / far, (P[i][1] * top) / far];
          }
        }
        apart();
      }
      for (const i of [0, 1]) {
        p[i][k * 2] = P[i][0];
        p[i][k * 2 + 1] = P[i][1];
      }
      const want = [(P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2, Math.abs(P[0][0] - P[1][0]) / 2, Math.abs(P[0][1] - P[1][1]) / 2];
      if (!cam) cam = want.slice();
      else {
        cam[0] = near(cam[0], want[0], 0.45);
        cam[1] = near(cam[1], want[1], 0.45);
        for (const a of [2, 3]) {
          // (nobody goes out of the picture, however fast a hook takes them)
          const need = want[a] + Math.max(Math.abs(want[a - 2] - cam[a - 2]) - 1.5, 0);
          cam[a] = near(cam[a], need, need > cam[a] ? 0.06 : 0.9);
        }
      }
      view.set(cam, k * 4);
    }
    const read = (arr, size, t, out) => {
      const x = clamp(t / STEP, 0, n - 1);
      const k = Math.min(Math.floor(x), n - 2);
      for (let c = 0; c < out; c++) {
        const a = arr[k * size + c];
        out === 2 ? (pair[c] = a + (arr[(k + 1) * size + c] - a) * (x - k)) : (quad[c] = a + (arr[(k + 1) * size + c] - a) * (x - k));
      }
    };
    const pair = [0, 0],
      quad = [0, 0, 0, 0];
    return {
      step: STEP,
      n,
      time: rep.time,
      leaps,
      real: !!real,
      /** Where fighter i is at second t: [x, y] in metres from the centre (y grows downwards, as on the map). */
      at(i, t) {
        read(p[i], 2, Math.min(t, rep.time), 2);
        return [pair[0], pair[1]];
      },
      camera(t) {
        read(view, 4, Math.min(t, rep.time), 4);
        return quad.slice();
      },
    };
  }
  return { paths, WALL };
})();
