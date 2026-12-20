// The strategy board as a video: the simulation (or the steps, when there is nothing to simulate) is played once in
// the background, then drawn on a canvas and recorded by the browser as it plays.
"use strict";

const FTEXT = {
  pt: {
    fmBtn: "● Gravar vídeo",
    fmTitle: "Vídeo da jogada",
    fmLead: "Grava a simulação do começo ao fim, com as rotas, as lutas e as ondas de creeps como estão agora.",
    fmLen: "Duração máxima",
    fmSec: "{n} s",
    fmView: "Mostrar",
    fmNear: "perto da ação",
    fmAll: "o mapa inteiro",
    fmName: "Título (opcional)",
    fmGo: "Gravar",
    fmAgain: "Gravar de novo",
    fmCount: "Calculando a jogada…",
    fmRec: "Gravando: {a} de {b} s. Deixe esta aba aberta na tela.",
    fmDone: "Pronto: {s} s, {m} MB.",
    fmFail: "Este navegador não conseguiu gravar o vídeo.",
    fmEmpty: "Ainda não há o que gravar: trace uma rota, ligue as ondas de creeps ou crie mais de uma etapa.",
    fmWhat: "JOGADA",
  },
  en: {
    fmBtn: "● Record video",
    fmTitle: "Video of the play",
    fmLead: "Records the simulation from start to end, with the routes, the fights and the creep waves as they are now.",
    fmLen: "Longest length",
    fmSec: "{n} s",
    fmView: "Show",
    fmNear: "close to the action",
    fmAll: "the whole map",
    fmName: "Title (optional)",
    fmGo: "Record",
    fmAgain: "Record again",
    fmCount: "Working out the play…",
    fmRec: "Recording: {a} of {b} s. Keep this tab on screen.",
    fmDone: "Done: {s} s, {m} MB.",
    fmFail: "This browser could not record the video.",
    fmEmpty: "There is nothing to record yet: draw a route, turn the creep waves on or make more than one step.",
    fmWhat: "PLAY",
  },
};
Object.assign(WTEXT.pt, FTEXT.pt);
Object.assign(WTEXT.en, FTEXT.en);

const FILM = {
  w: 1280,
  h: 720,
  fps: 30,
  step: 0.1, // s of the simulation between two pictures kept
  longest: 900, // s of simulation recorded at most, with routes
  waves: 240, // and with waves alone
  tail: 2, // s shown after everything ends
  types: ["video/mp4;codecs=avc1.4d0028", "video/mp4", "video/webm;codecs=vp9", "video/webm"],
};
const FM = { len: 30, near: true, name: "", turn: 0 };
const canFilm = () => !!window.MediaRecorder && !!HTMLCanvasElement.prototype.captureStream;

// ------------------------------------------------------------------ the play, worked out beforehand

/** One picture of a running simulation: only what is drawn. */
function filmShot(w) {
  const { w: WM, h: HM } = rScale();
  const at = (p) => [p[0] / WM, p[1] / HM];
  const heroes = w.heroes.map((h) => {
    const f = h.busy;
    const s = h.acts && !f && h.mode === "walk" ? h.stops[h.i] : null;
    const st = s && s.k === "tower" && h.fires ? w.structures.find((x) => x.mark === s.m) : null;
    let to = st ? [st.p] : [];
    if (f && f.kind === "group") to = [aimInGroup(f, h)].filter(Boolean);
    else if (f) to = f.kind === "foe" ? [(f.a === h ? f.b : f.a).p] : f.kind === "creeps" ? f.x.filter((c) => c.hp > 0).map((c) => c.p) : [f.x.p];
    return { id: h.id, p: at(h.p), hp: Math.max(h.hp, 0), down: h.mode === "dead", to: to.map(at) };
  });
  const gone = {},
    caught = {};
  for (const [id, m] of Object.entries(w.marks)) {
    if ((m.type === "artefato" || m.type === "tita") && m.taken != null) gone[id] = true;
    else if (m.taken != null) caught[id] = m.taken;
  }
  return {
    t: w.t,
    heroes,
    creeps: w.creeps.filter((c) => c.p).map((c) => ({ id: c.id, p: at(c.p), team: c.team, kind: c.kind, hp: c.hp / c.max })),
    shots: w.shots.filter((x) => x.to.p).map((x) => ({ a: at(x.a), b: at(x.to.p), team: x.team, big: x.tower, area: x.area ? x.area / WM : 0, k: x.tower ? clamp((w.t - x.from) / (x.until - x.from), 0, 1) : 1 })),
    towers: Object.fromEntries(w.structures.map((s) => [s.mark, s.hp / s.max])),
    mad: w.structures.filter((s) => s.hp > 0 && furious(w, s)).map((s) => s.mark),
    gone,
    caught,
  };
}

/** Plays it all once: {shots, events: [{t, team, hero, text, good}]}, or null when there is nothing to show. `alive` says whether to go on. */
async function filmPlay(alive) {
  const waves = LANES.some((k) => WV.cfg.who[k][0] || WV.cfg.who[k][1]);
  if (!anyRoute() && !(waves && PL.steps.length < 2)) {
    if (PL.steps.length < 2) return null;
    // the steps, one into the other
    const shots = [];
    const each = 1.1,
      rest = 0.5;
    const now = (pos, arrows, name) => ({ t: shots.length * FILM.step, heroes: tokIds().map((id) => ({ id, p: pos(id), hp: 1, down: false, to: [] })), creeps: [], shots: [], towers: {}, mad: [], gone: {}, caught: {}, arrows, name });
    PL.steps.forEach((s, n) => {
      const last = PL.steps[n - 1];
      if (last)
        for (let t = FILM.step; t < each; t += FILM.step) {
          const k = t / each;
          const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
          shots.push(now((id) => [0, 1].map((i) => last.pos[id][i] + (s.pos[id][i] - last.pos[id][i]) * e), s.arrows, stepLabel(s, n)));
        }
      for (let t = 0; t < rest + (n ? 0 : 0.6) + (n === PL.steps.length - 1 ? 1 : 0); t += FILM.step) shots.push(now((id) => s.pos[id], s.arrows, stepLabel(s, n)));
    });
    return { shots, events: [] };
  }
  const w = makeWaves(M.marks, Object.fromEntries(LANES.map((k) => [k, routeOf(k)])), rScale(), WV.cfg, squadNow());
  if (!w) return null;
  w.result = fightResult;
  const shots = [filmShot(w)];
  const routes = w.heroes.some((h) => h.acts);
  // (who has fallen is out of the play: nobody waits for them to come back)
  const over = () => w.over != null || quietNow(w) || (routes && w.heroes.every((h) => !h.busy && (!h.acts || h.mode !== "walk")));
  let tail = FILM.tail,
    n = 0;
  while (w.t < (routes ? FILM.longest : FILM.waves) && tail > 0) {
    while (w.stall && !DONE_SIEGE.has(w.stall)) {
      await new Promise((ok) => setTimeout(ok, 20));
      if (!alive()) return null;
    }
    w.stall = null;
    stepWaves(w, FILM.step);
    if (w.stall) continue;
    shots.push(filmShot(w));
    if (over()) tail -= FILM.step;
    if (++n % 300 === 0) await new Promise((ok) => setTimeout(ok));
    if (!alive()) return null;
  }
  const good = ["foe", "art", "tower", "cap", "titan", "gwin"],
    bad = ["dead", "lost", "noway", "glost"];
  const events = w.heroes.flatMap((h) => h.log.filter((e, i) => !["back", "end", "gstart"].includes(e.k) && !(e.k === "dead" && i && ["lost", "glost"].includes(h.log[i - 1].k))).map((e) => ({ t: e.t, hero: h.id, text: evText(e), color: good.includes(e.k) ? INK.gold : bad.includes(e.k) ? "#ff8f9f" : INK.muted })));
  for (const s of w.structures) if (s.downAt != null && !s.tower) events.push({ t: s.downAt, hero: null, text: markName(s.mark), color: INK.gold });
  return { shots, events: events.sort((a, b) => a.t - b.t) };
}

/** The square of the map to show (0–1): all of it, or around everywhere the heroes have been. */
function filmView(play) {
  const out = new Set(); // (those who fell come back far away)
  const pts = [];
  for (const s of play.shots)
    for (const h of s.heroes) {
      if (h.down) out.add(h.id);
      if (!out.has(h.id) && (PL.routes[h.id] || !anyRoute() || h.to.length)) pts.push(h.p, ...h.to);
    }
  if (!FM.near || !pts.length) return { x: 0, y: 0, s: 1 };
  const xs = pts.map((p) => p[0]),
    ys = pts.map((p) => p[1]);
  const [x0, x1, y0, y1] = [xs, ys].flatMap((l) => [l.reduce((a, b) => Math.min(a, b)), l.reduce((a, b) => Math.max(a, b))]);
  const s = clamp(Math.max(x1 - x0, y1 - y0) + 0.12, 0.3, 1);
  return { s, x: clamp((x0 + x1 - s) / 2, 0, 1 - s), y: clamp((y0 + y1 - s) / 2, 0, 1 - s) };
}

// ------------------------------------------------------------------ the drawing

/** Everything a film draws with: the map, the marks and the faces as pictures. */
async function filmKit() {
  const svg = (m, team) => picture("data:image/svg+xml;utf8," + encodeURIComponent(shapeSvg(m.type, team || m.team, 96, m.art).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" font-family="Segoe UI, system-ui, sans-serif" ')));
  const [map, marks, faces] = await Promise.all([
    picture("img/map.jpg"),
    Promise.all(M.marks.filter((m) => !M.hide.includes(m.type)).map(async (m) => ({ m, img: await svg(m), won: CAUGHT.includes(m.type) ? await Promise.all([svg(m, TEAM_KEYS[0]), svg(m, TEAM_KEYS[1])]) : null }))),
    Promise.all(tokIds().map(async (id) => [id, await picture(HERO[heroOf(id).hero].portrait)])),
  ]);
  return { map, marks, faces: Object.fromEntries(faces) };
}

/** The picture at second t of the play. */
function filmFrame(p, play, kit, view, t, rate) {
  const g = p.g;
  const tx = X();
  const n = Math.min(Math.floor(t / FILM.step), play.shots.length - 1);
  const a = play.shots[n],
    b = play.shots[Math.min(n + 1, play.shots.length - 1)];
  const k = clamp(t / FILM.step - n, 0, 1);
  const SIZE = FILM.h;
  const px = (q) => [((q[0] - view.x) / view.s) * SIZE, ((q[1] - view.y) / view.s) * SIZE];
  const far = (q, r) => Math.hypot(q[0] - r[0], q[1] - r[1]) > 0.05; // (a hero back at the base doesn't slide there)
  const mix = (q, r) => (!r || far(q, r) ? q : [q[0] + (r[0] - q[0]) * k, q[1] + (r[1] - q[1]) * k]);
  g.fillStyle = INK.bg;
  g.fillRect(0, 0, FILM.w, FILM.h);
  g.save();
  g.beginPath();
  g.rect(0, 0, SIZE, SIZE);
  g.clip();
  if (kit.map) g.drawImage(kit.map, view.x * kit.map.width, view.y * kit.map.height, view.s * kit.map.width, view.s * kit.map.height, 0, 0, SIZE, SIZE);
  // things grow a little when the camera is closer
  const big = clamp(1 / Math.sqrt(view.s), 1, 1.5);
  const line = (from, to, color, wide) => {
    const [x1, y1] = px(from),
      [x2, y2] = px(to);
    g.strokeStyle = color;
    g.lineWidth = wide;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.stroke();
  };
  const bar = (x, y, w, v, color) => {
    g.fillStyle = "#000";
    g.fillRect(x - w / 2 - 1, y - 1, w + 2, 7);
    g.fillStyle = "#1c1338";
    g.fillRect(x - w / 2, y, w, 5);
    g.fillStyle = color;
    g.fillRect(x - w / 2, y, w * clamp(v, 0, 1), 5);
  };
  // the routes, faint under everything
  for (const r of kit.ways) {
    g.strokeStyle = r.color;
    g.globalAlpha = 0.45;
    g.lineWidth = 3;
    g.setLineDash([7, 7]);
    g.beginPath();
    r.pts.forEach((q, i) => g[i ? "lineTo" : "moveTo"](...px(q)));
    g.stroke();
    g.setLineDash([]);
    g.globalAlpha = 1;
  }
  // the towers' zones: the calm ones faint, a fury's turning
  for (const { m } of kit.marks) {
    const mad = a.mad.includes(m.id);
    if (m.type !== "torre" || a.towers[m.id] === 0 || !(mad || TZ.show)) continue;
    g.strokeStyle = TEAM_HEX[m.team];
    g.globalAlpha = mad ? 0.95 : 0.4;
    g.lineWidth = mad ? 4 : 1.5;
    g.setLineDash(mad ? [22, 12] : []);
    g.lineDashOffset = -t * 120;
    g.beginPath();
    g.arc(...px([m.x, m.y]), (zonesNow()[mad ? "fury" : "calm"] / rScale().w / view.s) * SIZE, 0, Math.PI * 2);
    g.stroke();
    g.setLineDash([]);
    g.globalAlpha = 1;
  }
  for (const { m, img, won } of kit.marks) {
    const [x, y] = px([m.x, m.y]);
    const s = (m.type === "artefato" ? 34 : 26) * big;
    const hp = a.towers[m.id];
    g.globalAlpha = a.gone[m.id] || hp === 0 ? 0.25 : 1;
    const now = won && a.caught[m.id] != null ? won[a.caught[m.id]] : img;
    if (now) g.drawImage(now, x - s / 2, y - s / 2, s, s);
    g.globalAlpha = 1;
    if (hp > 0 && hp < 1) bar(x, y + s / 2 + 4, 34 * big, hp, SIDE_HEX_MAP(TEAM_KEYS.indexOf(m.team)));
  }
  for (const r of a.arrows || []) {
    line(r.a, r.b, SIDE_HEX_MAP(r.t), 4);
    const [[x1, y1], [x2, y2]] = [px(r.a), px(r.b)];
    const d = Math.atan2(y2 - y1, x2 - x1);
    g.fillStyle = SIDE_HEX_MAP(r.t);
    g.beginPath();
    g.moveTo(x2 + Math.cos(d) * 8, y2 + Math.sin(d) * 8);
    for (const s of [2.5, -2.5]) g.lineTo(x2 + Math.cos(d + s) * 12, y2 + Math.sin(d + s) * 12);
    g.fill();
  }
  for (const s of a.shots) {
    if (!s.area) {
      line(s.a, s.b, SIDE_HEX_MAP(s.team), s.big ? 3 : 1);
      continue;
    }
    // (a fury's projectiles on their way, and where they land)
    const at = (q) => [s.a[0] + (s.b[0] - s.a[0]) * q, s.a[1] + (s.b[1] - s.a[1]) * q];
    line(at(Math.max(s.k - 0.15, 0)), at(s.k), SIDE_HEX_MAP(s.team), 4);
    g.globalAlpha = 0.5;
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(...px(s.b), (s.area / view.s) * SIZE, 0, Math.PI * 2);
    g.stroke();
    g.globalAlpha = 1;
  }
  const later = new Map(b.creeps.map((c) => [c.id, c.p]));
  for (const c of a.creeps) {
    const [x, y] = px(mix(c.p, later.get(c.id)));
    g.fillStyle = SIDE_HEX_MAP(c.team);
    g.strokeStyle = c.kind === "alpha" ? "#ffd23f" : c.kind === "bomb" ? "#ff7a2f" : "#0b0718";
    g.lineWidth = c.kind ? 2 : 1;
    g.beginPath();
    g.arc(x, y, (c.kind ? 6.5 : 4.5) * big, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }
  for (const h of a.heroes) if (!h.down) for (const q of h.to) line(h.p, q, SIDE_HEX_MAP(+h.id[0]), 2);
  // faces on top of each other are pushed apart until all of them can be seen
  const r = 17 * big;
  const spots = a.heroes.map((h, i) => px(mix(h.p, b.heroes[i].p)));
  for (let turn = 0; turn < 12; turn++)
    spots.forEach((q, i) =>
      spots.forEach((o, j) => {
        if (j <= i) return;
        const [dx, dy] = [o[0] - q[0], o[1] - q[1]];
        const d = Math.hypot(dx, dy);
        const push = (2 * r - d) / 4;
        if (push <= 0) return;
        const [ux, uy] = d > 0.5 ? [dx / d, dy / d] : [Math.cos(i * 2.4 + j), Math.sin(i * 2.4 + j)];
        q[0] -= ux * push;
        q[1] -= uy * push;
        o[0] += ux * push;
        o[1] += uy * push;
      })
    );
  a.heroes.forEach((h, i) => {
    const [x, y] = spots[i];
    const face = kit.faces[h.id];
    g.save();
    g.globalAlpha = h.down ? 0.35 : 1;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fillStyle = "#0b0718";
    g.fill();
    g.clip();
    if (face) g.drawImage(face, x - r, y - r, 2 * r, 2 * r);
    g.restore();
    g.globalAlpha = h.down ? 0.35 : 1;
    g.strokeStyle = SIDE_HEX_MAP(+h.id[0]);
    g.lineWidth = 3;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.stroke();
    g.globalAlpha = 1;
    if (h.hp < 1 && !h.down) bar(x, y + r + 4, 38 * big, h.hp, h.hp < D.rules.lowHp ? "#ff6b6b" : "#6ee787");
  });
  g.restore();

  // beside the map: the clock, the teams and what is happening
  const X0 = SIZE + 30,
    IN = FILM.w - X0 - 30;
  p.brand(X0, 52, tx.fmWhat);
  let y = 92;
  if (FM.name) p.lines(FM.name, IN, 24, 700, 2).forEach((l) => (p.text(l, X0, y + 4, { size: 24, weight: 700, max: IN }), (y += 30)));
  const sim = !play.shots[0].name;
  p.text(sim ? clock(a.t) : a.name, X0, y + 22, { size: 38, weight: "head", max: IN });
  if (sim && rate > 1.05) p.text(`${fmtNum(rate, rate < 10 ? 1 : 0)}×`, X0 + 100, y + 22, { size: 18, color: INK.dim });
  y += 48;
  const half = (IN - 16) / 2;
  let low = y;
  for (const team of [0, 1]) {
    const x = X0 + team * (half + 16);
    let yy = y;
    for (const h of a.heroes.filter((q) => +q.id[0] === team)) {
      const who = HERO[heroOf(h.id).hero];
      g.globalAlpha = h.down ? 0.45 : 1;
      p.face(who, kit.faces[h.id], x, yy, 38, 10, SIDE_HEX_MAP(team), 2);
      p.text(nm(who.name), x + 48, yy + 17, { size: 15, weight: 600, max: half - 50 });
      p.box(x + 48, yy + 25, half - 50, 7, 3.5, INK.panel3);
      const full = (half - 50) * h.hp;
      if (full > 7) p.box(x + 48, yy + 25, full, 7, 3.5, h.hp < D.rules.lowHp ? "#ff6b6b" : "#6ee787");
      g.globalAlpha = 1;
      yy += 48;
    }
    low = Math.max(low, yy);
  }
  y = low + 18;
  // the last things that happened, the newest first
  const told = play.events.filter((e) => e.t <= a.t).reverse();
  for (const e of told) {
    const who = e.hero ? nm(HERO[heroOf(e.hero).hero].name) : "";
    const lines = p.lines(`${who ? who + ": " : ""}${e.text}`, IN - 62, 15, 500, 3);
    if (y + lines.length * 20 > FILM.h - 50) break;
    const fresh = a.t - e.t < 1.5 * rate;
    p.text(clock(e.t), X0, y + 14, { size: 14, color: INK.dim });
    if (e.hero) {
      g.fillStyle = SIDE_HEX_MAP(+e.hero[0]);
      g.fillRect(X0 + 46, y + 1, 3, lines.length * 20 - 4);
    }
    lines.forEach((l, i) => p.text(l, X0 + 58, y + 14 + i * 20, { size: 15, weight: fresh ? 700 : 500, color: e.color, max: IN - 60 }));
    y += lines.length * 20 + 8;
  }
  p.text(SITE, X0, FILM.h - 22, { size: 14, weight: 600, color: INK.cyan });
  p.text(ST().footer, FILM.w - 30, FILM.h - 22, { size: 12, color: INK.dim, align: "right" });
}

// ------------------------------------------------------------------ the recording

/** Records the play into a video: {blob, seconds, ext}. */
async function record(canvas, play, kit, tell, alive) {
  const mime = FILM.types.find((x) => MediaRecorder.isTypeSupported(x));
  const view = filmView(play);
  const p = pen(canvas.getContext("2d"));
  const whole = (play.shots.length - 1) * FILM.step;
  const rate = Math.max(whole / FM.len, 1);
  const seconds = whole / rate;
  filmFrame(p, play, kit, view, 0, rate);
  const rec = new MediaRecorder(canvas.captureStream(FILM.fps), { mimeType: mime, videoBitsPerSecond: 6e6 });
  const parts = [];
  rec.ondataavailable = (e) => e.data.size && parts.push(e.data);
  const closed = new Promise((ok, fail) => {
    rec.onstop = ok;
    rec.onerror = (e) => fail(e.error || new Error("recorder"));
  });
  rec.start(1000);
  const start = performance.now();
  await new Promise((ok) => {
    const frame = () => {
      const t = (performance.now() - start) / 1000;
      if (!alive()) return ok();
      filmFrame(p, play, kit, view, Math.min(t, seconds) * rate, rate);
      tell(Math.min(t, seconds), seconds);
      if (t >= seconds + 0.2) return ok();
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
  rec.stop();
  await closed;
  return { blob: new Blob(parts, { type: mime.split(";")[0] }), seconds, ext: mime.startsWith("video/mp4") ? "mp4" : "webm" };
}

/** The window of the video: how long, how close, and then the video itself. */
function openFilm() {
  const t = X(),
    s = ST();
  pauseWaves();
  drawBar();
  const dlg = $("picker");
  dlg.innerHTML = `<div class="phead"><span class="dt">${t.fmTitle}</span><span class="sp"></span><button class="small xbtn" id="pclose" aria-label="×">✕</button></div>
    <div class="plist sbody"><p class="hint">${t.fmLead}</p><div class="fmset"><label>${t.fmLen} <select id="fmlen">${[15, 30, 60, 120].map((n) => `<option value="${n}"${FM.len === n ? " selected" : ""}>${put(t.fmSec, { n })}</option>`).join("")}</select></label><label>${t.fmView} <select id="fmnear"><option value="1"${FM.near ? " selected" : ""}>${t.fmNear}</option><option value="0"${FM.near ? "" : " selected"}>${t.fmAll}</option></select></label><input id="fmname" maxlength="60" autocomplete="off" placeholder="${t.fmName}" aria-label="${t.fmName}" value="${esc(FM.name)}"></div>
    <div class="sprev fmbox" id="fmbox"></div><p class="hint" id="fmsay" aria-live="polite"></p></div><div class="sbtns" id="fmbtns"><button class="btn go" id="fmgo">${t.fmGo}</button></div>`;
  $("pclose").onclick = () => dlg.close();
  dlg.addEventListener("close", () => FM.turn++, { once: true });
  $("fmlen").onchange = (e) => (FM.len = +e.target.value);
  $("fmnear").onchange = (e) => (FM.near = e.target.value === "1");
  $("fmname").oninput = (e) => (FM.name = e.target.value.trim());
  const go = async () => {
    const turn = ++FM.turn;
    const alive = () => turn === FM.turn;
    const off = (v) => dlg.querySelectorAll("#fmgo, .fmset select, .fmset input").forEach((x) => (x.disabled = v));
    const tell = (text) => alive() && $("fmsay") && ($("fmsay").textContent = text);
    off(true);
    tell(t.fmCount);
    try {
      const [play, kit] = await Promise.all([filmPlay(alive), filmKit()]);
      if (!alive()) return;
      if (!play) {
        off(false);
        return tell(t.fmEmpty);
      }
      kit.ways = Object.keys(PL.routes).map((id) => ({ pts: routeWay(id).pts, color: SIDE_HEX_MAP(+id[0]) }));
      const canvas = Object.assign(document.createElement("canvas"), { width: FILM.w, height: FILM.h });
      $("fmbox").replaceChildren(canvas);
      const out = await record(canvas, play, kit, (a, b) => tell(put(t.fmRec, { a: Math.floor(a), b: Math.ceil(b) })), alive);
      if (!alive()) return;
      const url = URL.createObjectURL(out.blob);
      dlg.addEventListener("close", () => URL.revokeObjectURL(url), { once: true });
      const video = Object.assign(document.createElement("video"), { src: url, controls: true, loop: true, muted: true });
      $("fmbox").replaceChildren(video);
      tell(put(t.fmDone, { s: fmtNum(out.seconds, 0), m: fmtNum(out.blob.size / 1e6, 1) }));
      off(false);
      $("fmgo").textContent = t.fmAgain;
      $("fmgo").classList.remove("go");
      dlg.querySelectorAll("[data-way]").forEach((x) => x.remove());
      const film = { blob: out.blob, url, name: `starvault-${t.fmWhat.toLowerCase()}.${out.ext}` };
      for (const way of imageWays(note).filter((x) => x.k !== "copy")) $("fmbtns").appendChild(Object.assign(document.createElement("button"), { className: "btn go", textContent: s[way.k], onclick: () => way.run(film) })).dataset.way = way.k;
    } catch (e) {
      console.error(e);
      off(false);
      tell(t.fmFail);
    }
  };
  $("fmgo").onclick = go;
  dlg.showModal();
}
