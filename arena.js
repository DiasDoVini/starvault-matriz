// The fight of the duel page seen from above, in the Titan's arena: plays what the simulation did, second by second.
// Any moment is drawn from scratch from the film, so the clock can be stopped, slowed down or dragged.
"use strict";

Object.assign(DTEXT.pt, {
  arWatch: "Ver a luta",
  arTitle: "A luta vista de cima",
  arAbout: "Sobre esta animação",
  arNote: "Arena do Titã, em escala. Golpes, tempos, distância e quem se move são os da simulação; os passos para os lados, as esquivas e o desenho dos ataques são só para visualizar. Embaixo, as habilidades e cartas de cada um: o número é quanto falta para recarregar.",
  arBare: "{name}: o dano vai direto na vida (barra de cima); o escudo, na faixa fina, só protege quando bloqueia.",
  arPlay: "Tocar",
  arPause: "Pausar",
  arAgain: "Ver de novo",
  arTime: "Momento da luta",
  arSpeed: "Velocidade",
  arCam: { near: "Seguir", wide: "Arena inteira" },
  arFull: "Tela cheia",
  arClip: "Baixar em vídeo ou GIF",
  clFight: "Vídeo ou GIF da luta",
  clFightLead: "A luta que está na arena, do começo ao fim, com as barras de vida e o que cada um usa.",
  clShape: "Enquadramento",
  clWide16: "Deitado 16:9",
  clSquare: "Quadrado",
  clTall: "Em pé 9:16",
  clSpeed: "Velocidade",
  clCam: "Câmera",
  arMiss: "errou",
  arHeld: "bloqueado",
  arWon: "{name} venceu",
  arBoth: "Os dois caíram",
  arNone: "Ninguém caiu",
});
Object.assign(DTEXT.en, {
  arWatch: "Watch the fight",
  arTitle: "The fight from above",
  arAbout: "About this animation",
  arNote: "The Titan's arena, to scale. Hits, times, distance and who moves are the simulation's; the steps to the sides, the dodges and the look of the attacks are only there to be seen. At the bottom, each one's abilities and cards: the number is the recharge time left.",
  arBare: "{name}: damage goes straight to health (the bar); the shield, the thin strip, only protects while blocking.",
  arPlay: "Play",
  arPause: "Pause",
  arAgain: "Watch again",
  arTime: "Moment of the fight",
  arSpeed: "Speed",
  arCam: { near: "Follow", wide: "Whole arena" },
  arFull: "Full screen",
  arClip: "Download as video or GIF",
  clFight: "Video or GIF of the fight",
  clFightLead: "The fight in the arena from start to end, with the health bars and what each one uses.",
  clShape: "Frame",
  clWide16: "Landscape 16:9",
  clSquare: "Square",
  clTall: "Portrait 9:16",
  clSpeed: "Speed",
  clCam: "Camera",
  arMiss: "missed",
  arHeld: "blocked",
  arWon: "{name} won",
  arBoth: "Both fell",
  arNone: "Nobody fell",
});

const ARENA = (() => {
  const BEFORE = -0.9; // s on the clock before the fight
  const AFTER = 1.8; // and after it
  const WHOLE = [0, 0, 29, 29]; // the camera that shows the whole arena
  const CLOSE = 38; // pixels a metre at most
  const SHORT = 8; // s: a fight shorter than this starts at half speed
  const CALM = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)");
  const SIZE = { titan: 1.8, "titan-team": 1.8, torre: 1.6, core: 1.8 };
  const HEALTH = "#4be04b",
    SHIELD = "#7fb8ff",
    INKY = "#0b0718";
  const TAU = Math.PI * 2;
  const ICON = {
    play: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5 13 8l-9 5.5z"/></svg>',
    pause: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 3h3v10H4zM9 3h3v10H9z"/></svg>',
    again: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3a5 5 0 1 0 5 5h-1.6A3.4 3.4 0 1 1 8 4.6V7l4-3-4-3z"/></svg>',
    clip: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M7.2 1.5h1.6v7.3l2.6-2.6 1.1 1.1L8 11.8 3.5 7.3l1.1-1.1 2.6 2.6zM2 12.6h12v1.9H2z"/></svg>',
    full: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2h5v1.6H3.6V7H2zM9 2h5v5h-1.6V3.6H9zM2 9h1.6v3.4H7V14H2zM12.4 9H14v5H9v-1.6h3.4z"/></svg>',
  };
  const { rgba } = FX;
  const A = { el: null, rep: null, ready: false, t: BEFORE, on: false, speed: 1, chosen: false, wide: false, seen: true, last: 0, frame: 0, used: false };
  const photo = typeof Image === "undefined" ? null : new Image();
  const faces = {};
  const loads = []; // (pictures still on their way, for a clip that needs all of them)
  const loaded = (img) =>
    loads.push(
      new Promise((ok) => {
        img.addEventListener("load", ok, { once: true });
        img.addEventListener("error", ok, { once: true });
      })
    );
  let onTime = null;

  /** The last entry of a list [[t, …], …] that has happened at second t. */
  function before(list, t) {
    let a = 0,
      b = list.length - 1;
    if (b < 0 || list[0][0] > t) return null;
    while (a < b) {
      const m = (a + b + 1) >> 1;
      if (list[m][0] <= t) a = m;
      else b = m - 1;
    }
    return list[a];
  }
  const now = (list, t) => list.filter((x) => t >= x.from && t < x.to);

  /** A hero's portrait, cut round once. */
  function face(key) {
    if (faces[key]) return faces[key];
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d");
    g.beginPath();
    g.arc(64, 64, 64, 0, TAU);
    g.fillStyle = heroColor(key);
    g.fill();
    const img = new Image();
    loaded(img);
    img.onload = () => {
      g.clip();
      g.drawImage(img, 0, 0, 128, 128);
      paint();
    };
    img.src = HERO[key].portrait;
    return (faces[key] = c);
  }

  /** The picture of an ability, when there is one. */
  const art = {};
  function pic(src) {
    if (!src) return null;
    if (!art[src]) {
      art[src] = new Image();
      loaded(art[src]);
      art[src].onload = paint;
      art[src].src = src;
    }
    return art[src].complete && art[src].naturalWidth ? art[src] : null;
  }

  /** What somebody has left before falling, 0 to 1 (who takes damage straight on health falls with the shield up). */
  const share = (i, life) => (A.who[i].first ? (life[1] + life[2]) / A.rep.maxPool[i] : life[1] / Math.max(A.rep.film.max[i][0], 1));

  /** Works out the paths and the drawings of the fight on show. */
  function setUp() {
    if (A.ready) return;
    A.ready = true;
    A.who = A.sides.map((s) => {
      const side = specOf(s);
      return { hero: s.hero, unit: !!unitOf(HERO[s.hero]), first: HERO[s.hero].shieldFirst !== false, side, prep: prepare(side, LIVE(), []) };
    });
    const fixed = A.who.map((w, i) => (w.unit ? !WALK.beast(w.hero) : A.sides[i].move.k === "stay"));
    A.ways = GROUND.paths(A.rep, fixed, A.seed);
    A.fx = FX.stage(A.rep, A.who, A.ways);
    A.bands = [0, 1].map((i) => A.rep.bands.filter((b) => b.side === i && b.to > b.from));
    A.hits = A.fx.flashes.map((l) => l.map((x) => [x]));
    // the abilities and the active cards each one took, and when each is ready again
    A.kit = A.who.map((w, i) =>
      w.prep.items.map((it) => {
        const own = it.key[0] === "s";
        return {
          key: it.key,
          own,
          mark: it.label.replace(/[^\p{L}\p{N} ]/gu, "").split(" ").filter(Boolean).slice(0, 2).map((x) => x[0]).join("").toUpperCase(),
          src: own ? (HERO[w.hero].icons || [])[+it.key.slice(1)] : null,
          wait: A.rep.film.wait[i].filter((x) => x[1] === it.key),
          uses: A.rep.film.acts.filter((a) => a.k === "use" && a.i === i && a.key === it.key).map((a) => [a.t, a.use.to]),
          label: it.label,
        };
      }).sort((a, b) => (a.key[0] === b.key[0] ? (a.key < b.key ? -1 : 1) : a.own ? -1 : 1))
    );
    A.end = A.rep.time;
  }

  // ------------------------------------------------------------------ the picture

  function view(W, H, top, g = A.g) {
    const c = { g, t: A.t, W, H };
    const cam = A.t > 0 ? A.ways.camera(A.t) : A.ways.camera(0);
    const k = A.wide ? 1 : A.t < 0 ? Math.pow(A.t / BEFORE, 2) : 0;
    const [cx, cy, hx, hy] = cam.map((v, n) => v + (WHOLE[n] - v) * k);
    const foot = W < 560 ? 34 : 50; // room for the abilities
    const tall = H - top - foot;
    const edge = W < 560 ? 42 : 78;
    c.s = Math.min((W / 2 - edge) / Math.max(hx, 0.1), (tall / 2 - edge) / Math.max(hy, 0.1), CLOSE, Math.min(W, tall * 1.6) / 13);
    if (A.wide) c.s = Math.min(W / 2, (H - top) / 2) / WHOLE[2];
    c.x = (m) => W / 2 + (m - cx) * c.s;
    c.y = (m) => top + tall / 2 + (m - cy) * c.s;
    const [p, q] = [0, 1].map((i) => A.ways.at(i, Math.max(A.t, 0)));
    const far = Math.hypot(p[0] - q[0], p[1] - q[1]) * c.s;
    c.r = Math.min(clamp(c.s * 0.92, W < 560 ? 14 : 18, 32), Math.max(far * 0.52, 14));
    // a heavy blow shakes the picture
    const hit = CALM && CALM.matches ? null : before(A.fx.shakes, A.t);
    if (hit && A.t - hit[0] < 0.28) {
      const a = hit[1] * (1 - (A.t - hit[0]) / 0.28);
      const [x, y] = [c.x, c.y];
      const [ox, oy] = [Math.sin(A.t * 90) * a, Math.cos(A.t * 76) * a];
      c.x = (m) => x(m) + ox;
      c.y = (m) => y(m) + oy;
    }
    return c;
  }

  function text(g, s, x, y, o = {}) {
    g.font = `${o.weight || 600} ${o.size || 12}px Saira, "Segoe UI", system-ui, sans-serif`;
    g.textAlign = o.align || "left";
    g.textBaseline = o.base || "alphabetic";
    if (o.max && g.measureText(s).width > o.max) {
      while (s.length > 1 && g.measureText(s + "…").width > o.max) s = s.slice(0, -1);
      s = s.trim() + "…";
    }
    if (o.edge !== 0) {
      g.lineJoin = "round";
      g.strokeStyle = rgba(INKY, 0.85);
      g.lineWidth = o.edge || 3;
      g.strokeText(s, x, y);
    }
    g.fillStyle = o.color || "#f1edff";
    g.fillText(s, x, y);
    return g.measureText(s).width;
  }
  function pill(g, s, x, y, W, color, a = 1) {
    g.globalAlpha = a;
    g.font = '600 12px Saira, "Segoe UI", system-ui, sans-serif';
    const w = g.measureText(s).width + 16;
    x = clamp(x, w / 2 + 6, W - w / 2 - 6);
    g.fillStyle = rgba(INKY, 0.86);
    g.strokeStyle = color;
    g.lineWidth = 1.2;
    g.beginPath();
    g.roundRect(x - w / 2, y - 10, w, 20, 10);
    g.fill();
    g.stroke();
    text(g, s, x, y + 0.5, { align: "center", base: "middle", edge: 0 });
    g.globalAlpha = 1;
  }

  const fell = (i) => A.t >= A.end && (A.rep.both || A.rep.winner === 1 - i);

  function marker(c, i) {
    const { g, t } = c;
    const p = A.ways.at(i, Math.max(t, 0));
    const foe = A.ways.at(1 - i, Math.max(t, 0));
    const hex = SIDE_HEX[i];
    const kick = fell(i) ? [0, 0] : A.fx.push(i, t);
    const st = {};
    for (const b of A.bands[i]) if (b.st && t >= b.from && t < b.to) st[b.st] = b;
    const grow = now(A.fx.grows[i], t)[0];
    const big = grow ? 1 + (grow.by - 1) * Math.min((t - grow.from) / 0.4, (grow.to - t) / 0.4, 1) : 1;
    const dead = fell(i);
    const lift = now(A.fx.lifts[i], t).reduce((m, l) => Math.max(m, l.stay ? 0.55 * Math.min((t - l.from) / 0.2, (l.to - t) / 0.2, 1) : Math.sin((Math.PI * (t - l.from)) / (l.to - l.from))), dead ? 0 : Math.min(A.fx.high(i, t) / 4.5, 1.5));
    const r = c.r * big * (SIZE[A.who[i].hero] || 1) * (1 + lift * 0.22);
    const x = c.x(p[0] + kick[0]),
      y0 = c.y(p[1] + kick[1]),
      y = y0 - lift * 34;
    const gone = dead ? clamp((t - A.end) / 0.5, 0, 1) : 0;
    const side = Math.atan2(foe[1] - p[1], foe[0] - p[0]);
    // the steps it has just taken
    if (!dead && t > 0)
      for (let n = 1; n < 14; n++) {
        const s = (Math.floor(t / 0.13) - n) * 0.13;
        if (s < 0) break;
        const w = A.ways.at(i, s);
        g.fillStyle = rgba(hex, 0.5 * (1 - (t - s) / 1.9));
        g.beginPath();
        g.arc(c.x(w[0]), c.y(w[1]), clamp(c.s * 0.1, 1.6, 3.6), 0, TAU);
        g.fill();
      }
    // a light in its colour, so that it stands out from the floor
    if (!dead) {
      const f = g.createRadialGradient(x, y0, r * 0.8, x, y0, r * 2.1);
      f.addColorStop(0, rgba(hex, 0.34));
      f.addColorStop(1, rgba(hex, 0));
      g.fillStyle = f;
      g.beginPath();
      g.arc(x, y0, r * 2.1, 0, TAU);
      g.fill();
    }
    // its shadow stays on the ground
    g.fillStyle = "rgba(0,0,0,.45)";
    g.beginPath();
    g.ellipse(x, y0 + r * 0.25 + 2, r * (1.12 - lift * 0.25), r * (0.95 - lift * 0.25), 0, 0, TAU);
    g.fill();
    if (st.root && !dead) circle(g, x, y0, r + 8, STATE_HEX.root, 3, [4, 4]);
    if (st.haste && !dead) {
      const was = A.ways.at(i, Math.max(t - 0.25, 0));
      g.strokeStyle = rgba(STATE_HEX.haste, 0.6);
      g.lineWidth = 2;
      for (const o of [-0.5, 0, 0.5]) {
        g.beginPath();
        g.moveTo(c.x(was[0]) + o * r * Math.sin(side), c.y(was[1]) - o * r * Math.cos(side));
        g.lineTo(x + o * r * Math.sin(side), y - o * r * Math.cos(side));
        g.stroke();
      }
    }
    for (const a of dead ? [] : now(A.fx.auras[i], t).slice(0, 2)) circle(g, x, y, r + 10 + Math.sin(t * 5) * 1.5, rgba(a.color, 0.9 * Math.min((a.to - t) / 0.3, 1)), 1.8, [7, 6], -t * 20);
    g.globalAlpha = st.invisible && !dead ? 0.38 : 1 - gone * 0.55;
    // which way it looks: always at the rival
    if (!dead) {
      g.fillStyle = hex;
      g.beginPath();
      g.moveTo(x + Math.cos(side) * (r + 11), y + Math.sin(side) * (r + 11));
      g.lineTo(x + Math.cos(side + 0.32) * (r + 3), y + Math.sin(side + 0.32) * (r + 3));
      g.lineTo(x + Math.cos(side - 0.32) * (r + 3), y + Math.sin(side - 0.32) * (r + 3));
      g.fill();
    }
    if (dead) g.filter = "grayscale(1) brightness(.6)";
    g.drawImage(face(A.who[i].hero), x - r, y - r, r * 2, r * 2);
    g.filter = "none";
    const hit = before(A.hits[i], t);
    if (hit && t - hit[0] < 0.12 && !dead) {
      g.fillStyle = `rgba(255,255,255,${0.42 * (1 - (t - hit[0]) / 0.12)})`;
      g.beginPath();
      g.arc(x, y, r, 0, TAU);
      g.fill();
    }
    if (st.freeze) {
      g.fillStyle = rgba(STATE_HEX.freeze, 0.45);
      g.strokeStyle = "#e6f7ff";
      g.lineWidth = 2;
      g.beginPath();
      for (let n = 0; n < 6; n++) g.lineTo(x + Math.cos((n / 6) * TAU) * (r + 6), y + Math.sin((n / 6) * TAU) * (r + 6));
      g.closePath();
      g.fill();
      g.stroke();
    }
    // what is left of it, as the rim of the marker
    const life = before(A.rep.film.life[i], t) || A.rep.film.life[i][0];
    const part = dead ? 0 : clamp(share(i, life), 0, 1);
    const rim = clamp(r * 0.17, 3.2, 5.4);
    circle(g, x, y, r + rim * 0.4, "rgba(10,12,19,.92)", rim + 2);
    if (part > 0) {
      g.strokeStyle = hex;
      g.lineWidth = rim;
      g.lineCap = "round";
      g.beginPath();
      g.arc(x, y, r + rim * 0.4, -TAU / 4, -TAU / 4 + TAU * part);
      g.stroke();
    }
    g.globalAlpha = 1;
    if (dead) {
      // it goes off in pieces
      const k = clamp((t - A.end) / 0.9, 0, 1);
      if (k < 1) {
        circle(g, x, y, r * (1 + 4 * Math.sqrt(k)), rgba(hex, 0.9 * (1 - k)), 7 * (1 - k) + 0.5);
        circle(g, x, y, r * (1 + 2.4 * Math.sqrt(k)), rgba("#ffffff", 0.8 * (1 - k)), 3 * (1 - k) + 0.5);
        for (let n = 0; n < 16; n++) {
          const w = (n / 16) * TAU + n * n;
          const d = r * (1 + (1.6 + (n % 4) * 0.9) * Math.sqrt(k));
          g.fillStyle = rgba(n % 3 ? hex : "#ffffff", 1 - k);
          g.beginPath();
          g.arc(x + Math.cos(w) * d, y + Math.sin(w) * d, (2 + (n % 3)) * (1 - k * 0.6), 0, TAU);
          g.fill();
        }
      }
      g.strokeStyle = "#ff4358";
      g.lineWidth = 4;
      g.beginPath();
      for (const s of [1, -1]) {
        g.moveTo(x - r * 0.55, y - r * 0.55 * s);
        g.lineTo(x + r * 0.55, y + r * 0.55 * s);
      }
      g.stroke();
      return { x, y, r };
    }
    if (st.invincible || st.deathProof) circle(g, x, y, r + 7 + Math.sin(t * 8), rgba("#ffffff", 0.85), 2.2);
    if (st.controlImmune) circle(g, x, y, r + 5, rgba(STATE_HEX.controlImmune, 0.9), 1.6);
    if (st.slow) circle(g, x, y0, r + 6, rgba(STATE_HEX.slow, 0.8), 2, [2, 6], t * 6);
    if (st.mute) {
      g.strokeStyle = STATE_HEX.mute;
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x - r * 0.5, y + r * 0.45);
      g.lineTo(x + r * 0.5, y + r * 0.45);
      g.stroke();
    }
    if (st.blind) {
      g.fillStyle = rgba(INKY, 0.8);
      g.fillRect(x - r * 0.85, y - r * 0.35, r * 1.7, r * 0.42);
    }
    if (st.stun)
      for (let n = 0; n < 3; n++) {
        const w = t * 5 + (n / 3) * TAU;
        star(g, x + Math.cos(w) * (r + 4), y - r * 0.75 + Math.sin(w) * 5, 5.5, STATE_HEX.stun);
      }
    const cast = now(A.fx.casts[i], t)[0];
    if (cast) {
      g.strokeStyle = "#ffc53d";
      g.lineWidth = 3;
      g.beginPath();
      g.arc(x, y, r + 9, -TAU / 4, -TAU / 4 + TAU * clamp((t - cast.from) / cast.whole, 0, 1));
      g.stroke();
    }
    return { x, y, r };
  }
  function circle(g, x, y, r, color, width, dash, off) {
    g.strokeStyle = color;
    g.lineWidth = width;
    if (dash) {
      g.setLineDash(dash);
      g.lineDashOffset = off || 0;
    }
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.stroke();
    if (dash) g.setLineDash([]);
  }
  function star(g, x, y, r, color) {
    g.fillStyle = color;
    g.beginPath();
    for (let n = 0; n < 10; n++) {
      const w = (n / 10) * TAU - TAU / 4;
      g.lineTo(x + Math.cos(w) * (n % 2 ? r * 0.45 : r), y + Math.sin(w) * (n % 2 ? r * 0.45 : r));
    }
    g.fill();
  }

  /** Damage and healing over whoever gets them. */
  function numbers(c) {
    const T = X();
    for (const n of A.fx.numbers) {
      if (n.from > c.t) break;
      const age = c.t - n.to;
      if (age > 0.85) continue;
      const p = A.ways.at(n.side, Math.max(c.t, 0));
      const up = c.r * (SIZE[A.who[n.side].hero] || 1) + 16 + (c.t - n.from) * 44;
      // side by side, each one's go to its own side
      const q = A.ways.at(1 - n.side, Math.max(c.t, 0));
      const near = clamp(1 - Math.hypot(p[0] - q[0], p[1] - q[1]) * c.s / 150, 0, 1);
      const x = clamp(c.x(p[0]) + (n.lane - 1) * (c.W < 560 ? 52 : 66) + (p[0] < q[0] ? -1 : 1) * near * (c.W < 560 ? 62 : 90), c.W < 560 ? 34 : 44, c.W - (c.W < 560 ? 34 : 44)),
        y = c.y(p[1]) - up;
      c.g.globalAlpha = clamp((0.85 - age) / 0.35, 0, 1);
      if (n.miss) {
        // beside it, away from the rival, unless the picture ends there
        const off = c.r + 30 + (c.t - n.from) * 10;
        const mx = c.x(p[0]);
        const s = (p[0] < q[0] ? mx - off < 26 : mx + off <= c.W - 26) ? 1 : -1;
        text(c.g, n.held ? T.arHeld : T.arMiss, mx + s * off, c.y(p[1]) + 4, { size: 12.5, align: "center", color: "#c3cbe4", weight: 600 });
      } else {
        const v = before(n.list, c.t)[1];
        text(c.g, (n.heal ? "+" : "") + fmtInt(v), x, y, { size: (14 + clamp((v / A.rep.maxPool[n.side]) * 70, 0, c.W < 560 ? 5 : 12)) * (1 + 0.4 * clamp(1 - (c.t - n.to) / 0.12, 0, 1)), weight: 800, align: "center", color: n.heal ? HEALTH : SIDE_HEX[n.by], edge: 4 });
      }
      c.g.globalAlpha = 1;
    }
  }

  /** The bars on top: who fights, what each one has left and what is on it, the clock and the distance. */
  function board(c, names, small, spots) {
    const { g, W, t } = c;
    const T = X();
    const f = g.createLinearGradient(0, 0, 0, 92);
    f.addColorStop(0, "rgba(8,10,18,.92)");
    f.addColorStop(1, "rgba(8,10,18,0)");
    g.fillStyle = f;
    g.fillRect(0, 0, W, 92);
    const mid = small ? 62 : 96;
    const pic = small ? 30 : 40;
    const wide = (W - mid) / 2 - pic - (small ? 18 : 30);
    for (const i of [0, 1]) {
      const left = i === 0;
      const x0 = left ? 10 : W - 10 - pic;
      g.drawImage(face(A.who[i].hero), x0, 10, pic, pic);
      circle(g, x0 + pic / 2, 10 + pic / 2, pic / 2, SIDE_HEX[i], 2);
      const bx = left ? x0 + pic + 8 : x0 - 8 - wide;
      const life = fell(i) ? [0, 0, 0] : before(A.rep.film.life[i], t) || A.rep.film.life[i][0];
      const ghost = before(A.rep.film.life[i], t - 0.45) || A.rep.film.life[i][0];
      const [maxH, maxS] = A.rep.film.max[i];
      const first = A.who[i].first;
      const all = Math.max(first ? maxH + maxS : maxH, 1);
      const num = fmtInt(first ? life[1] + life[2] : life[1]);
      const nw = text(g, num, left ? bx + wide : bx, 20, { size: small ? 11 : 13, weight: 700, align: left ? "right" : "left" });
      text(g, names[i] + (A.sides[i].ai && !small ? ` · ${X().aiNames[A.sides[i].ai - 1]}` : ""), left ? bx : bx + wide, 20, { size: small ? 11.5 : 14, weight: 700, align: left ? "left" : "right", color: SIDE_HEX[i], max: wide - nw - 8 });
      const tall = small ? 9 : 12;
      const bar = (a, b, color, from = 0, h = tall) => {
        g.fillStyle = color;
        const w = Math.max((b - a) * wide, 0);
        g.fillRect(left ? bx + a * wide : bx + wide - b * wide, 26 + from, w, h);
      };
      bar(0, 1, "rgba(40,47,72,.95)");
      bar(0, clamp((ghost[1] + (first ? ghost[2] : 0)) / all, 0, 1), "rgba(255,255,255,.6)");
      bar(0, clamp(life[1] / all, 0, 1), share(i, life) < R.lowHp ? "#ff9a3c" : HEALTH);
      if (first) bar(clamp(life[1] / all, 0, 1), clamp((life[1] + life[2]) / all, 0, 1), SHIELD);
      else if (maxS > 0) bar(0, 1, "rgba(40,47,72,.95)", tall + 1, 3), bar(0, clamp(life[2] / maxS, 0, 1), SHIELD, tall + 1, 3);
      // what is on it now
      const on = [];
      for (const b of A.bands[i]) if (t >= b.from && t < b.to && !fell(i) && !on.some((o) => o.label === b.label)) on.push(b);
      let cx = left ? bx : bx + wide;
      const cy = small ? 46 : 52;
      on.sort((a, b) => a.from - b.from);
      for (const b of on.slice(-(small ? 2 : 4))) {
        g.font = `600 ${small ? 10 : 11}px Saira, "Segoe UI", system-ui, sans-serif`;
        const room = small ? 62 : 130;
        const w = Math.min(g.measureText(b.label).width, room) + 12;
        const x = left ? cx : cx - w;
        if (left ? x + w > bx + wide + 4 : x < bx - 4) break;
        const color = b.st ? STATE_HEX[b.st] : "#a06bff";
        g.fillStyle = rgba(INKY, 0.8);
        g.fillRect(x, cy - 8, w, 16);
        g.fillStyle = color;
        g.fillRect(x, cy + 6, w * clamp((b.to - t) / (b.to - b.from), 0, 1), 2);
        text(g, b.label, x + w / 2, cy - 1, { size: small ? 10 : 11, align: "center", base: "middle", color, edge: 0, max: room });
        cx = left ? x + w + 4 : x - 4;
      }
    }
    text(g, fmtNum(clamp(t, 0, A.end), 1) + " s", W / 2, small ? 24 : 28, { size: small ? 15 : 20, weight: 800, align: "center" });
    text(g, fmtNum(gapAt(A.rep.gap, clamp(t, 0, A.end)), 1) + " m", W / 2, small ? 40 : 47, { size: small ? 11 : 13, align: "center", color: "#c5b9e6" });
    if (t < A.end) return;
    const k = clamp((t - A.end - 0.25) / 0.35, 0, 1);
    if (!k) return;
    const won = A.rep.winner;
    const hue = won != null ? SIDE_HEX[won] : "#ffc53d";
    // (where it covers neither of them)
    const half = small ? 22 : 32;
    const away = (y) => Math.min(...spots.map((s) => Math.abs(s.y - y) - s.r - half));
    const y = [small ? 94 : 118, c.H * 0.5, c.H - (small ? 74 : 104)].reduce((a, b) => (away(a) > 6 || away(a) >= away(b) ? a : b));
    g.globalAlpha = k;
    const band = g.createLinearGradient(0, 0, W, 0);
    for (const [at, a] of [[0, 0], [0.3, 0.9], [0.7, 0.9], [1, 0]]) band.addColorStop(at, rgba(INKY, a));
    g.fillStyle = band;
    g.fillRect(0, y - half * k, W, half * 2 * k);
    const edge = g.createLinearGradient(0, 0, W, 0);
    for (const [at, a] of [[0.15, 0], [0.5, 1], [0.85, 0]]) edge.addColorStop(at, rgba(hue, a));
    g.fillStyle = edge;
    g.fillRect(0, y - half * k, W, 2);
    g.fillRect(0, y + half * k - 2, W, 2);
    text(g, won != null ? put(T.arWon, { name: names[won] }) : A.rep.both ? T.arBoth : T.arNone, W / 2, y + 1, { size: (small ? 22 : 34) * (1.25 - 0.25 * k), weight: 800, align: "center", base: "middle", color: hue, edge: 5, max: W - 24 });
    g.globalAlpha = 1;
  }

  /** What each one can use, at the foot of the picture: a shade that opens while it recharges, gold while in use. */
  function kits(c, small) {
    const { g, W, H, t } = c;
    const z = small ? 24 : 38,
      gap = small ? 6 : 9;
    for (const i of [0, 1]) {
      if (fell(i)) continue;
      const list = A.kit[i].slice(0, small ? 5 : 7);
      list.forEach((it, n) => {
        const at = (i ? list.length - 1 - n : n) * (z + gap);
        const x = (i ? W - 10 - z - at : 10 + at) + z / 2,
          y = H - 10 - z / 2,
          r = z / 2;
        const w = t < 0 ? null : before(it.wait, t);
        const left = w ? w[2] - t : 0;
        const use = t < 0 ? null : before(it.uses, t);
        const live = use && t < Math.max(use[1], use[0] + 0.35);
        g.save();
        const shape = new Path2D();
        if (it.own) shape.arc(x, y, r, 0, TAU);
        else shape.roundRect(x - r * 0.8, y - r, r * 1.6, r * 2, r * 0.3);
        g.fillStyle = "#1a2032";
        g.fill(shape);
        g.save();
        g.clip(shape);
        const img = pic(it.src);
        if (img) g.drawImage(img, x - r, y - r, z, z);
        else text(g, it.mark, x, y + 1, { size: z * (it.mark.length > 1 ? 0.36 : 0.5), weight: 800, align: "center", base: "middle", edge: 0, color: it.own ? "#dfe5fa" : "#ffc53d" });
        if (left > 0.02 && !live) {
          g.fillStyle = "rgba(6,8,15,.7)";
          g.beginPath();
          g.moveTo(x, y);
          g.arc(x, y, z, -TAU / 4 + TAU * (isFinite(left) ? clamp(1 - left / (w[2] - w[0]), 0, 1) : 0), TAU * 0.75);
          g.fill();
        }
        g.restore();
        if (left > 0.05 && isFinite(left) && !live) text(g, left < 1 ? fmtNum(left, 1) : fmtInt(Math.ceil(left)), x, y + 1, { size: z * 0.42, weight: 800, align: "center", base: "middle" });
        g.strokeStyle = live ? "#ffd25e" : left > 0.02 ? "rgba(120,130,165,.55)" : it.own ? SIDE_HEX[i] : "#c9a14a";
        g.lineWidth = live ? 3.4 : 2;
        if (live) {
          g.shadowColor = "#ffd25e";
          g.shadowBlur = 14;
        }
        g.stroke(shape);
        g.restore();
      });
    }
  }

  function paint() {
    if (!A.rep || !A.el || !A.el.isConnected || !A.seen) return;
    setUp();
    const box = A.canvas.parentElement;
    const W = box.clientWidth;
    if (!W) return;
    const small = W < 560;
    const H = document.fullscreenElement === A.el ? box.clientHeight : Math.round(small ? clamp(W * 1.02, 300, 460) : clamp(W * 0.54, 360, 640));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (A.canvas.width !== Math.round(W * dpr) || A.canvas.height !== Math.round(H * dpr)) {
      A.canvas.width = Math.round(W * dpr);
      A.canvas.height = Math.round(H * dpr);
      A.canvas.style.height = H + "px";
    }
    A.g.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(A.g, W, H);
    clock();
  }

  /** The fight at the moment A.t, on g, W × H. */
  function draw(g, W, H) {
    const small = W < 560;
    const names = sideNames();
    const c = view(W, H, small ? 56 : 62, g);
    PLACE.draw(c, photo);
    A.fx.draw(c, 0);
    // the line between them
    const [p, q] = [0, 1].map((i) => A.ways.at(i, Math.max(c.t, 0)));
    if (Math.hypot(p[0] - q[0], p[1] - q[1]) * c.s > c.r * 3 && c.t < A.end) FX.line(c, p, q, "rgba(255,255,255,.2)", 1.2, [3, 7]);
    // (whoever fell lies under the other)
    const spots = [];
    for (const i of fell(0) ? [0, 1] : [1, 0]) spots[i] = marker(c, i);
    A.fx.draw(c, 1);
    numbers(c);
    // what each one is using, under its marker (under both when they are side by side: the numbers go up)
    const close = Math.abs(spots[0].x - spots[1].x) < 130 && Math.abs(spots[0].y - spots[1].y) < 70;
    const under = Math.max(...spots.map((s) => s.y + s.r)) + 24;
    let row = 0;
    for (const i of [0, 1]) {
      const call = now(A.fx.calls[i], c.t).pop();
      if (!call || fell(i)) continue;
      const y = close ? under + 24 * row++ : spots[i].y + spots[i].r + 24;
      pill(g, call.why && !small ? `${call.label}, ${X().aiWhy[call.why]}` : call.label, spots[i].x, Math.min(y + 4, H - (small ? 46 : 64)), W, SIDE_HEX[i], clamp((call.to - c.t) / 0.25, 0, 1));
    }
    kits(c, small);
    board(c, names, small, spots);
  }

  /** The fight at second t on g (W × H, drawn `scale` times bigger), for a clip; the arena on the page stays as it is. */
  function render(g, W, H, t, o = {}) {
    setUp();
    const was = [A.t, A.wide];
    [A.t, A.wide] = [t, !!o.wide];
    g.setTransform(o.scale || 1, 0, 0, o.scale || 1, 0, 0);
    draw(g, W, H);
    [A.t, A.wide] = was;
  }
  /** The moments of the fight a clip shows, `fps` a second, as the arena plays them at `speed`. */
  function times(fps, speed) {
    const out = [];
    for (let t = BEFORE; t < A.end + AFTER; ) {
      out.push(t);
      const last = speed > 0.3 && A.rep.winner != null && A.end > 1.5 && t > A.end - 0.3 && t < A.end + 0.12;
      t += (last ? Math.min(speed, 0.25) : speed) / fps;
    }
    out.push(A.end + AFTER);
    return out;
  }
  /** Waits for every picture the fight uses. */
  async function warm(W, H) {
    const c = Object.assign(document.createElement("canvas"), { width: 8, height: 8 }).getContext("2d");
    for (const t of [0, A.end / 2, A.end]) render(c, W, H, t);
    if (!photo.complete) loaded(photo);
    await Promise.all(loads.splice(0));
  }

  // ------------------------------------------------------------------ the controls

  function clock() {
    const el = A.el;
    const r = el.querySelector("input");
    const v = clamp(A.t, 0, A.end);
    r.max = A.end;
    r.value = v;
    r.style.setProperty("--p", (v / Math.max(A.end, 0.01)) * 100 + "%");
    const s = `${fmtNum(v, 1)} / ${fmtNum(A.end, 1)} s`;
    r.setAttribute("aria-valuetext", s);
    el.querySelector("output").textContent = s;
    if (onTime) onTime(A.t < 0 && !A.on ? null : v, A.end);
  }
  function buttons() {
    const T = X();
    const over = A.t >= A.end + AFTER - 0.01;
    const b = A.el.querySelector("[data-a=play]");
    const [icon, label] = A.on ? [ICON.pause, T.arPause] : over ? [ICON.again, T.arAgain] : [ICON.play, T.arPlay];
    b.innerHTML = icon;
    b.title = label;
    b.setAttribute("aria-label", label);
    const big = A.el.querySelector(".abig");
    big.hidden = A.on || (A.t > BEFORE && !over);
    big.innerHTML = `${over ? ICON.again : ICON.play}<span>${over ? T.arAgain : T.arWatch}</span>`;
    A.el.querySelectorAll("[data-v]").forEach((x) => x.classList.toggle("on", +x.dataset.v === A.speed));
    A.el.querySelectorAll("[data-c]").forEach((x) => x.classList.toggle("on", (x.dataset.c === "wide") === A.wide));
  }
  function tick(ms) {
    if (!A.on) return;
    // the last blow goes by slowly
    const last = A.speed > 0.3 && A.rep.winner != null && A.end > 1.5 && A.t > A.end - 0.3 && A.t < A.end + 0.12;
    A.t += (Math.min(ms - A.last, 100) / 1000) * (last ? Math.min(A.speed, 0.25) : A.speed);
    A.last = ms;
    if (A.t >= A.end + AFTER) {
      A.t = A.end + AFTER;
      stop();
    }
    paint();
    if (A.on) A.frame = requestAnimationFrame(tick);
  }
  function play() {
    if (!A.rep) return;
    setUp();
    if (A.t >= A.end + AFTER - 0.01) A.t = BEFORE;
    A.on = A.used = true;
    A.last = performance.now();
    cancelAnimationFrame(A.frame);
    A.frame = requestAnimationFrame(tick);
    buttons();
  }
  function stop() {
    A.on = false;
    cancelAnimationFrame(A.frame);
    if (A.el) buttons();
  }
  function seek(t) {
    if (!A.rep) return;
    setUp();
    A.t = clamp(t, 0, A.end);
    A.used = true;
    buttons();
    paint();
  }

  function build() {
    const el = document.createElement("div");
    el.className = "arena";
    A.el = el;
    el.innerHTML = `<div class="astage" tabindex="0"><canvas role="img"></canvas><button class="abig"></button></div><div class="abar"><button class="aplay" data-a="play"></button><div class="aline"><div class="aticks" aria-hidden="true"></div><input type="range" min="0" max="1" step="0.01" value="0"></div><output></output><button class="aplay" data-a="full">${ICON.full}</button><button class="aplay aclip" data-a="clip">${ICON.clip}</button><div class="seg aspeed" role="group">${[0.25, 0.5, 1, 2].map((v) => `<button data-v="${v}">${{ 0.25: "¼", 0.5: "½" }[v] || v}×</button>`).join("")}</div><div class="seg acam"><button data-c="near"></button><button data-c="wide"></button></div></div><details class="help"><summary></summary><p class="hint"></p></details>`;
    A.canvas = el.querySelector("canvas");
    A.g = A.canvas.getContext("2d");
    photo.onload = paint;
    photo.src = "img/arena.jpg";
    const toggle = () => (A.on ? stop() : play());
    el.querySelector("[data-a=play]").onclick = toggle;
    el.querySelector(".abig").onclick = (e) => {
      e.stopPropagation();
      play();
    };
    el.querySelector(".astage").onclick = toggle;
    el.querySelector(".astage").onkeydown = (e) => {
      if (e.target.closest("button")) return;
      const step = { ArrowLeft: -0.5, ArrowRight: 0.5 }[e.key];
      if (e.key === " " || e.key === "Enter") toggle();
      else if (step) {
        stop();
        seek(A.t + step);
      } else return;
      e.preventDefault();
    };
    el.querySelector("input").oninput = (e) => {
      stop();
      seek(+e.target.value);
    };
    el.querySelectorAll("[data-v]").forEach(
      (b) =>
        (b.onclick = () => {
          A.speed = +b.dataset.v;
          A.chosen = true;
          buttons();
        })
    );
    el.querySelectorAll("[data-c]").forEach(
      (b) =>
        (b.onclick = () => {
          A.wide = b.dataset.c === "wide";
          buttons();
          paint();
        })
    );
    const full = el.querySelector("[data-a=full]");
    full.hidden = !document.fullscreenEnabled;
    full.onclick = () => (document.fullscreenElement ? document.exitFullscreen() : el.requestFullscreen());
    el.querySelector("[data-a=clip]").onclick = () => {
      stop();
      if (document.fullscreenElement) document.exitFullscreen();
      openFightClip();
    };
    document.addEventListener("fullscreenchange", () => requestAnimationFrame(paint));
    window.addEventListener("resize", paint);
    new IntersectionObserver((list) => {
      A.seen = list[list.length - 1].isIntersecting;
      if (A.seen) paint();
    }).observe(el);
  }

  function labels() {
    const T = X();
    A.el.querySelector("canvas").setAttribute("aria-label", T.arTitle);
    A.el.querySelector("summary").textContent = T.arAbout;
    A.el.querySelector(".hint").textContent = [A.sides.some((s) => s.ai) ? T.arPlayed : T.arNote, ...A.sides.flatMap((s, i) => (HERO[s.hero].shieldFirst === false && A.sides.findIndex((o) => o.hero === s.hero) === i ? [put(T.arBare, { name: nm(HERO[s.hero].name) })] : []))].join(" ");
    A.el.querySelector("input").setAttribute("aria-label", T.arTime);
    A.el.querySelector(".aspeed").setAttribute("aria-label", T.arSpeed);
    A.el.querySelectorAll("[data-c]").forEach((b) => (b.textContent = T.arCam[b.dataset.c]));
    const full = A.el.querySelector("[data-a=full]");
    full.title = T.arFull;
    full.setAttribute("aria-label", T.arFull);
    const clip = A.el.querySelector("[data-a=clip]");
    clip.title = T.arClip;
    clip.setAttribute("aria-label", T.arClip);
    // when each one used something, over the line of time
    const end = Math.max(A.rep.time, 0.01);
    const name = (a) => (A.rep.sources[a.i].find((s) => s.key === a.key) || {}).label || "";
    A.el.querySelector(".aticks").innerHTML = A.rep.film.acts
      .filter((a) => a.k === "use")
      .slice(0, 80)
      .map((a) => `<i class="t${a.i}" style="left:${((a.t / end) * 100).toFixed(2)}%;--c:${SIDE_HEX[a.i]}" data-tip="text" data-text="${esc(`${fmtNum(a.t, 1)} s · ${name(a)}`)}"></i>`)
      .join("");
  }

  /** Puts the arena in `slot` with a fight in it; again = play it at once when one was already being watched. */
  function mount(slot, rep, sides, seed, again) {
    if (!A.el) build();
    slot.append(A.el);
    if (rep !== A.rep) {
      const going = again && A.used;
      stop();
      Object.assign(A, { rep, seed, sides: JSON.parse(JSON.stringify(sides)), ready: false, t: BEFORE, end: rep.time });
      if (!A.chosen) A.speed = rep.time < SHORT ? 0.5 : 1;
      if (!going) A.used = false;
      if (going) play();
    }
    labels();
    buttons();
    paint();
  }
  return {
    mount,
    play,
    stop,
    seek,
    paint,
    render,
    times,
    warm,
    state: A,
    set onTime(f) {
      onTime = f;
    },
  };
})();

/** The window that turns the fight in the arena into a video or a GIF. */
function openFightClip() {
  const T = X();
  const A = ARENA.state;
  if (!A.rep) return;
  const SHAPES = { wide: [960, 540, 640, 360], square: [720, 720, 480, 480], tall: [540, 960, 360, 640] };
  const STRIP = 24; // (the site's name under the fight)
  const who = A.sides.map((s) => nm(HERO[s.hero].name));
  const slug = who.map((n) => n.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")).join("-x-");
  openClip({
    title: T.clFight,
    lead: T.clFightLead,
    fields: [
      { k: "kind", value: "video" },
      { k: "shape", label: T.clShape, value: "wide", options: [["wide", T.clWide16], ["square", T.clSquare], ["tall", T.clTall]] },
      { k: "speed", label: T.clSpeed, value: [0.5, 1, 2].includes(A.speed) ? A.speed : 1, options: [[0.5, "½×"], [1, "1×"], [2, "2×"]] },
      { k: "cam", label: T.clCam, value: A.wide ? "wide" : "near", options: ["near", "wide"].map((k) => [k, T.arCam[k]]) },
    ],
    async make(v, box, tell, alive) {
      const gif = v.kind === "gif";
      const [lw, lh, gw, gh] = SHAPES[v.shape];
      const [W, H] = gif ? [gw, gh] : [lw, lh];
      const scale = gif ? 1 : Math.round((v.shape === "tall" ? 1080 / lw : v.shape === "square" ? 1080 / lw : 1280 / lw) * 1000) / 1000;
      await ARENA.warm(W, H - STRIP);
      if (!alive()) return null;
      const fps = gif ? CLIP.gif.fps : CLIP.fps;
      const list = ARENA.times(fps, +v.speed);
      const frame = (g, t) => {
        ARENA.render(g, W, H - STRIP, t, { wide: v.cam === "wide", scale });
        g.fillStyle = INK.bg;
        g.fillRect(0, H - STRIP, W, STRIP);
        g.textBaseline = "middle";
        g.font = `600 ${W < 560 ? 10 : 11}px Saira, "Segoe UI", sans-serif`;
        g.fillStyle = INK.cyan;
        g.textAlign = "left";
        g.fillText(SITE, 10, H - STRIP / 2);
        g.fillStyle = INK.dim;
        g.textAlign = "right";
        if (W >= 480) g.fillText(ST().footer, W - 10, H - STRIP / 2);
      };
      const name = `starvault-${slug}`;
      if (gif) {
        const blob = await makeGif({ w: W, h: H, count: list.length, ms: 1000 / fps, draw: (i, g) => frame(g, list[i]), tell: (k) => tell(put(CT().clGifNow, { p: Math.round(k * 100) })), alive });
        return blob && { blob, seconds: list.length / fps, name: name + ".gif" };
      }
      const canvas = Object.assign(document.createElement("canvas"), { width: Math.round(W * scale), height: Math.round(H * scale) });
      box.replaceChildren(canvas);
      const g = canvas.getContext("2d");
      const out = await recordVideo(canvas, (list.length - 1) / fps, (sec) => frame(g, list[Math.min(Math.round(sec * fps), list.length - 1)]), (a, b) => tell(put(CT().clRec, { a: Math.floor(a), b: Math.ceil(b) })), alive);
      return alive() && { blob: out.blob, seconds: out.seconds, name: `${name}.${out.ext}` };
    },
  });
}
