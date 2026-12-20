// The lanes of the map page: the path of each one, drawn by hand in the marks' editor; and, on the strategy board,
// the creep waves that walk along them by themselves, fight the other team's and attack the towers and the core.
// Health and damage by minute come from the matrix's data.
"use strict";

const VTEXT = {
  pt: {
    lanes: "Rotas das lanes",
    laneNames: { top: "Rota de cima", bottom: "Rota de baixo" },
    routeHint: "Arraste no mapa para desenhar a rota, do core azul ao core vermelho; pode ser em vários traços, e cada um continua de onde o último parou. Um clique põe um ponto só. Arraste um ponto para mover, clique nele para apagar. A roda do mouse aproxima.",
    routeUndo: "Desfazer",
    routeClear: "Apagar meu desenho",
    routeCopy: "Copiar rotas",
    routeCopied: "Rotas copiadas: cole numa mensagem para mandar.",
    routeDraft: "esta é a rota da página; desenhe para usar a sua no lugar",
    wavesH: "Ondas de creeps",
    wGo: "▶ Soltar ondas",
    wPause: "⏸ Pausar",
    wOn: "▶ Continuar",
    wReset: "Recomeçar ondas",
    wSpeed: "Velocidade",
    wWho: "Quem manda ondas",
    wMinute: "Minuto da partida no começo",
    wEvery: "Segundos entre as ondas",
    wSize: "Creeps por onda",
    wSpecial: "Creep alfa e creep bomba em algumas ondas",
    wBomb: "Dano da bomba em torre e core",
    wNow: "minuto {m}",
    wAlive: "{n} creeps",
    wStructures: "Torres e cores",
    wLeft: "{p}%",
    wDown: "caiu aos {t}",
    wNone: "Nenhuma torre ou core atacado até agora.",
    wOver: "O core {team} caiu aos {t}.",
    wNoCore: "Faltam os dois cores no mapa: ponha um azul e um vermelho em Marcações.",
    wHow: "Como é calculado",
    wNote: "Os heróis só entram na conta quando têm uma rota (botão “Rota”). Com os dois times mandando ondas, elas se encontram no meio e quase se anulam; desligue um lado para ver a rota sem defesa. A vida e o dano dos creeps são os do minuto em que nascem. Uma torre só perde vida com um inimigo na zona dela e depois que as de fora caem; o core, depois que cai a última torre de uma rota. A bomba também fere heróis e creeps em volta (5.000, cheio até 10 m), e não explode se o creep cair antes. São estimativas: a distância em que a bomba explode, a explosão dos projéteis da fúria e o quanto um herói desvia deles.",
    wLegend: { alpha: "alfa: +75% de ataque para os creeps em volta", bomb: "bomba: explode na torre ou no core" },
  },
  en: {
    lanes: "Lane paths",
    laneNames: { top: "Top lane", bottom: "Bottom lane" },
    routeHint: "Drag on the map to draw the path, from the blue core to the red core; several strokes are fine, each one goes on from where the last ended. A click adds a single point. Drag a point to move it, click it to delete it. The mouse wheel zooms.",
    routeUndo: "Undo",
    routeClear: "Delete my drawing",
    routeCopy: "Copy paths",
    routeCopied: "Paths copied: paste them in a message to send them.",
    routeDraft: "this is the path the page comes with; draw to use yours instead",
    wavesH: "Creep waves",
    wGo: "▶ Send waves",
    wPause: "⏸ Pause",
    wOn: "▶ Resume",
    wReset: "Restart waves",
    wSpeed: "Speed",
    wWho: "Who sends waves",
    wMinute: "Match minute at the start",
    wEvery: "Seconds between waves",
    wSize: "Creeps per wave",
    wSpecial: "Alpha and bomb creeps in some waves",
    wBomb: "Bomb damage to towers and the core",
    wNow: "minute {m}",
    wAlive: "{n} creeps",
    wStructures: "Towers and cores",
    wLeft: "{p}%",
    wDown: "down at {t}",
    wNone: "No tower or core attacked so far.",
    wOver: "The {team} core fell at {t}.",
    wNoCore: "The map needs both cores: place a blue and a red one under Marks.",
    wHow: "How it is worked out",
    wNote: "Heroes only count when they have a route (the “Route” button). With both teams sending waves, they meet in the middle and nearly cancel out; turn one side off to see an undefended lane. Creeps have the health and damage of the minute they spawn in. A tower only loses health with an enemy in its zone and after the ones further out have fallen; the core, after the last tower of a lane falls. The bomb also hurts heroes and creeps around it (5,000, full within 10 m), and doesn't go off if the creep falls first. These are estimates: how close the bomb goes off, the blast of the fury's projectiles and how much of it a hero dodges.",
    wLegend: { alpha: "alpha: +75% attack for the creeps around it", bomb: "bomb: explodes on a tower or the core" },
  },
};
Object.assign(WTEXT.pt, VTEXT.pt);
Object.assign(WTEXT.en, VTEXT.en);

// ------------------------------------------------------------------ the two paths

const LANES = ["top", "bottom"];
const LANE_HEX = { top: "#8df08a", bottom: "#ffc35a" };
/** The paths the page comes with, drawn over the map by hand. */
const DEFAULT_ROUTES = {
  top: [[0.07, 0.8822], [0.0575, 0.8342], [0.0968, 0.7776], [0.0966, 0.5346], [0.1022, 0.5179], [0.1069, 0.5048], [0.1214, 0.4812], [0.1435, 0.4596], [0.1707, 0.4418], [0.1916, 0.4396], [0.2103, 0.4435], [0.2465, 0.4439], [0.2639, 0.4413], [0.2699, 0.4379], [0.275, 0.4371], [0.2976, 0.4307], [0.312, 0.4217], [0.3576, 0.3971], [0.3908, 0.3664], [0.4253, 0.3143], [0.4266, 0.3056], [0.4299, 0.2776], [0.4333, 0.2535], [0.4346, 0.2448], [0.4406, 0.2208], [0.4614, 0.1565], [0.4653, 0.1527], [0.4734, 0.1374], [0.4806, 0.1319], [0.5129, 0.117], [0.533, 0.1076], [0.5696, 0.0974], [0.5853, 0.0944], [0.6194, 0.0969], [0.6385, 0.0952], [0.6454, 0.0949], [0.7966, 0.0898], [0.8276, 0.0557], [0.8664, 0.0688], [0.9098, 0.082]],
  bottom: [[0.1173, 0.9274], [0.1869, 0.9237], [0.2057, 0.9124], [0.2255, 0.9069], [0.3338, 0.9049], [0.3724, 0.9049], [0.3902, 0.9046], [0.4551, 0.9028], [0.5416, 0.8541], [0.5641, 0.8235], [0.5695, 0.8018], [0.5912, 0.7649], [0.5954, 0.7378], [0.597, 0.6943], [0.6045, 0.6685], [0.6197, 0.6451], [0.6488, 0.618], [0.6777, 0.6016], [0.6868, 0.5956], [0.702, 0.5874], [0.729, 0.5853], [0.7656, 0.5696], [0.7893, 0.5632], [0.8399, 0.5621], [0.8482, 0.5583], [0.8601, 0.5479], [0.8838, 0.5157], [0.9023, 0.4633], [0.9078, 0.4386], [0.9114, 0.3911], [0.9122, 0.3792], [0.9156, 0.3404], [0.9152, 0.3088], [0.9156, 0.2451], [0.9158, 0.2201], [0.9173, 0.1876], [0.9271, 0.1721], [0.9363, 0.1649], [0.935, 0.1589], [0.9325, 0.1516], [0.929, 0.1437], [0.9234, 0.1317], [0.9252, 0.1157], [0.9271, 0.1099]],
};

// own = the paths this person drew; lane = the one being drawn now (null = the editor places marks); past = for undo
const RT = { own: {}, lane: null, past: [] };
const routeOf = (lane) => (RT.own[lane] && RT.own[lane].length > 1 ? RT.own[lane] : DEFAULT_ROUTES[lane]);
const drawingRoute = () => !!(M.edit && RT.lane && !PL.on && !RG.on);

/** Paths as this page keeps them: only the lanes that exist, and points inside the map. */
function cleanRoutes(raw) {
  const out = {};
  for (const k of LANES) {
    const list = raw && Array.isArray(raw[k]) ? raw[k] : [];
    const pts = list
      .slice(0, 600)
      .filter((p) => Array.isArray(p) && isFinite(+p[0]) && isFinite(+p[1]))
      .map((p) => [+clamp(+p[0], 0, 1).toFixed(4), +clamp(+p[1], 0, 1).toFixed(4)]);
    if (pts.length) out[k] = pts;
  }
  return out;
}

/** A hand-drawn line with only the points it needs (Ramer–Douglas–Peucker). */
function simplify(pts, tol) {
  if (pts.length < 3) return pts.slice();
  const [a, b] = [pts[0], pts[pts.length - 1]];
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  let far = 0,
    at = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i];
    const d = L < 1e-9 ? Math.hypot(p[0] - a[0], p[1] - a[1]) : Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / L;
    if (d > far) [far, at] = [d, i];
  }
  if (far <= tol) return [a, b];
  return simplify(pts.slice(0, at + 1), tol).slice(0, -1).concat(simplify(pts.slice(at), tol));
}

function routeLayer() {
  let el = $("lanelayer");
  if (!el) {
    el = document.createElement("div");
    el.id = "lanelayer";
    el.className = "lanelayer";
    $("min").insertBefore(el, $("mlayer"));
  }
  return el;
}

/** The paths on the map: while one is being drawn (with its points) and under the creep waves. */
function drawRoutes(draft) {
  const el = routeLayer();
  const edit = drawingRoute();
  $("mbox").classList.toggle("drawing", edit || (PL.on && PL.tool === "arrow"));
  $("min").classList.toggle("routing", edit);
  if (!edit && !PL.on) return void (el.innerHTML = "");
  const line = (pts, cls, color) => `<polyline class="${cls}" points="${pts.map((p) => `${(p[0] * 1000).toFixed(1)},${(p[1] * 1000).toFixed(1)}`).join(" ")}" stroke="${color}"/>`;
  let svg = "";
  for (const k of LANES) svg += line(routeOf(k), `${edit ? (k === RT.lane ? "now" : "other") : "faint"}`, LANE_HEX[k]);
  if (draft && draft.length > 1) svg += line(draft, "now", "#fff");
  let html = `<svg class="parrows" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">${svg}</svg>`;
  if (edit && RT.own[RT.lane]) html += RT.own[RT.lane].map((p, i, all) => `<i class="rpt${i === 0 || i === all.length - 1 ? " end" : ""}" data-rp="${i}" style="left:${p[0] * 100}%;top:${p[1] * 100}%;--c:${LANE_HEX[RT.lane]}"></i>`).join("");
  el.innerHTML = html;
}

/** Changes the paths, keeping the way back. */
function changeRoutes(fn) {
  RT.past.push(JSON.stringify(RT.own));
  if (RT.past.length > 60) RT.past.shift();
  fn();
  saveMap();
  stopWaves();
  drawBar();
  drawRoutes();
}

/** The pointer while a path is being drawn: strokes, single points, and points moved or deleted. */
function wireRoutes() {
  const box = $("mbox");
  let drag = null;
  box.addEventListener(
    "pointerdown",
    (e) => {
      if (!drawingRoute() || e.button !== 0) return;
      e.stopPropagation();
      e.preventDefault();
      const pt = e.target.closest("[data-rp]");
      drag = { x: e.clientX, y: e.clientY, i: pt ? +pt.dataset.rp : null, pts: [spot(e)], moved: false, was: JSON.stringify(RT.own) };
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
      e.stopPropagation();
      if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 5) return;
      drag.moved = true;
      const p = spot(e);
      if (drag.i != null) {
        RT.own[RT.lane][drag.i] = p.map((v) => +v.toFixed(4));
        return drawRoutes();
      }
      const last = drag.pts[drag.pts.length - 1];
      if (Math.hypot(p[0] - last[0], p[1] - last[1]) > 0.0015) drag.pts.push(p);
      drawRoutes((RT.own[RT.lane] || []).slice(-1).concat(drag.pts));
    },
    true
  );
  const end = (e) => {
    const d = drag;
    drag = null;
    if (!d) return;
    e.stopPropagation();
    if (!drawingRoute()) return;
    if (e.type === "pointercancel") {
      RT.own = JSON.parse(d.was);
      return drawRoutes();
    }
    if (d.i != null && d.moved) {
      // (already in place: only the way back is missing)
      const now = RT.own;
      RT.own = JSON.parse(d.was);
      return changeRoutes(() => (RT.own = now));
    }
    changeRoutes(() => {
      const pts = RT.own[RT.lane] || [];
      if (d.i != null) pts.splice(d.i, 1);
      else pts.push(...simplify(d.pts, 0.0018).map((p) => p.map((v) => +v.toFixed(4))));
      if (pts.length) RT.own[RT.lane] = pts;
      else delete RT.own[RT.lane];
    });
  };
  box.addEventListener("pointerup", end, true);
  box.addEventListener("pointercancel", end, true);
}

/** The editor's row for the paths. */
function routeBar() {
  const t = X();
  let html = `<div class="mrow mkinds"><span class="m">${t.lanes}:</span>${LANES.map((k) => `<button class="kbtn${RT.lane === k ? " on" : ""}" data-w2="lane" data-k="${k}" style="--c:${LANE_HEX[k]}" aria-pressed="${RT.lane === k}">✎ ${t.laneNames[k]}</button>`).join("")}`;
  const any = LANES.some((k) => RT.own[k]);
  if (RT.lane) html += `<button class="small" data-w2="undo"${RT.past.length ? "" : " disabled"}>${t.routeUndo}</button><button class="small" data-w2="clear"${RT.own[RT.lane] ? "" : " disabled"}>${t.routeClear}</button>`;
  html += `<button class="small" data-w2="copy"${any ? "" : " disabled"}>${t.routeCopy}</button>`;
  if (RT.lane && !RT.own[RT.lane]) html += `<span class="m">${t.routeDraft}</span>`;
  return html + "</div>";
}

// ------------------------------------------------------------------ the waves: how they walk and fight

/** What the waves go by besides the health and damage of the data: metres, seconds. */
const WAVE = {
  speed: 4.5, // m/s a creep walks
  gap: 1.5, // s between one creep and the next of the same wave
  shot: 1.6, // s between attacks of a creep
  sight: 80, // m at which a creep starts to attack
  pair: 8, // m along a lane within which two towers count as side by side
  beside: 40, // m from a lane within which a tower stands in its way
  stop: 20, // m at which it stops walking towards what it attacks
  flight: 1, // s a tower's shot takes to land
  slow: 1.8, // and those of its fury
  alpha: 1.75, // attack of the creeps around an alpha
  aura: 16, // m of its reach
  blast: 8, // m from the structure at which the bomb creep blows up (estimate)
  boom: { r: 20, full: 10, edge: 0.3, damage: 5000 }, // its blast on heroes and creeps: radius, m with all of the damage, share of it at the edge
  tough: 15, // times less damage the bomb creep takes from a tower
};
/** Which waves bring a special creep, over and over: the 2nd and the 4th an alpha, the 6th a bomb, always as
 *  the fourth creep. */
const SPECIAL = [null, "alpha", null, "alpha", null, "bomb"];

/** The waves' settings, made safe (anything missing takes its usual value). `v` tells which usual values they were
 *  saved with: what was left at an older one takes the new. */
const CFG_V = 2;
const CFG_WAS = { capV: 8, capP: 8, heal: 10 };
function cleanCfg(raw) {
  const c = Object.assign({}, raw);
  if (c.v !== CFG_V) for (const k in CFG_WAS) if (c[k] === CFG_WAS[k]) delete c[k];
  const num = (v, a, b, d) => (v != null && v !== "" && isFinite(+v) ? clamp(Math.round(+v), a, b) : d);
  const who = {};
  for (const k of LANES) who[k] = [0, 1].map((i) => !(c.who && Array.isArray(c.who[k]) && c.who[k][i] === false));
  return { v: CFG_V, start: num(c.start, 1, 33, 1), every: num(c.every, 10, 120, 27), size: num(c.size, 1, 12, 5), special: c.special !== false, bomb: num(c.bomb, 0, 200000, 20000), speed: [1, 4, 10, 30].includes(c.speed) ? c.speed : 4, who, guard: num(c.guard, 1, 3, 1), capV: num(c.capV, 1, 120, 10), capP: num(c.capP, 1, 120, 10), heal: num(c.heal, 1, 120, 5), furyS: num(c.furyS, 1, 60, 6), furyE: num(c.furyE, 1, 30, 2), furyN: num(c.furyN, 1, 10, 3), furyA: num(c.furyA, 1, 60, 12), furyD: num(c.furyD, 0, 100, 50), join: c.join !== false };
}

const apart = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** A path in metres, from the blue core to the red one, whichever way it was drawn. */
function laneOf(key, pts, size, cores) {
  let list = pts.map((p) => [p[0] * size.w, p[1] * size.h]);
  const last = list[list.length - 1];
  if (apart(list[0], cores[0]) + apart(last, cores[1]) > apart(list[0], cores[1]) + apart(last, cores[0])) list = list.slice().reverse();
  if (apart(list[0], cores[0]) > 3) list.unshift(cores[0]);
  if (apart(list[list.length - 1], cores[1]) > 3) list.push(cores[1]);
  const cum = [0];
  for (let i = 1; i < list.length; i++) cum.push(cum[i - 1] + apart(list[i - 1], list[i]));
  return { key, pts: list, cum, len: cum[cum.length - 1] };
}
/** The place `s` metres along a path, and the direction across it. */
function alongLane(lane, s) {
  const { pts, cum } = lane;
  let i = 1;
  while (i < pts.length - 1 && cum[i] < s) i++;
  const L = cum[i] - cum[i - 1] || 1;
  const k = clamp((s - cum[i - 1]) / L, 0, 1);
  const [a, b] = [pts[i - 1], pts[i]];
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, -(b[1] - a[1]) / L, (b[0] - a[0]) / L];
}
/** How far along a path the point nearest to p is, and how far from the path p stands. */
function onLane(lane, p) {
  let best = [0, Infinity];
  for (let i = 1; i < lane.pts.length; i++) {
    const [a, b] = [lane.pts[i - 1], lane.pts[i]];
    const L2 = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2;
    const k = L2 ? clamp(((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / L2, 0, 1) : 0;
    const d = Math.hypot(a[0] + (b[0] - a[0]) * k - p[0], a[1] + (b[1] - a[1]) * k - p[1]);
    if (d < best[1]) best = [lane.cum[i - 1] + Math.sqrt(L2) * k, d];
  }
  return best;
}

/** Numbers in [0, 1), always the same ones. */
function chance(seed) {
  let a = seed >>> 0;
  return () => {
    a = (Math.imul(a, 1664525) + 1013904223) >>> 0;
    return a / 4294967296;
  };
}

/** A match of creeps ready to start: the paths, and the towers and cores of the marks. null without both cores.
 *  heroes = those that walk a route of their own in it (hero-route.js). */
function makeWaves(marks, routes, size, cfg, heroes) {
  const at = (m) => [m.x * size.w, m.y * size.h];
  const cores = TEAM_KEYS.map((k) => marks.find((m) => m.type === "core" && m.team === k));
  if (!cores[0] || !cores[1]) return null;
  const lanes = LANES.map((k) => laneOf(k, routes[k], size, cores.map(at)));
  const row = HERO.torre.rows[0];
  const shot = HERO.torre.values[row.value].base[0];
  const w = { cfg, lanes, t: 0, wave: 0, nextWave: 0, queue: [], creeps: [], shots: [], over: null, id: 0, rand: chance(7), structures: [] };
  for (const m of marks) {
    const team = TEAM_KEYS.indexOf(m.team);
    const tower = m.type === "torre";
    if (team < 0 || (!tower && m !== cores[team])) continue;
    const max = HERO[tower ? "torre" : "core"].health[0];
    const st = { mark: m.id, tower, team, p: at(m), hp: max, max, damage: tower ? shot : 0, every: row.every[0], next: 0, aim: null, downAt: null, on: [], fury: 0, left: 0, raged: [false, false] };
    // the lanes whose creeps run into it: the core on both, a tower on the nearest one
    const near = lanes.map((l) => onLane(l, st.p));
    const nearest = near[0][1] <= near[1][1] ? 0 : 1;
    near.forEach(([s, d], i) => {
      if (tower && (i !== nearest || d > WAVE.beside - 2)) return;
      const reach = Math.max(WAVE.stop, d + 2);
      st.on.push({ lane: i, s: tower ? s : team ? lanes[i].len : 0, stop: tower ? Math.sqrt(reach * reach - d * d) : WAVE.stop });
    });
    w.structures.push(st);
  }
  routeWorld(w, marks, size, heroes || []);
  return w;
}

/** Can this building lose health now? A tower only after those before it on its lane have fallen; the core, once a lane
 *  has no tower of its team left. (one away from the lanes is always open; the two beside a core, side by side on their
 *  lane, go in either order) */
function isOpen(w, st) {
  const up = w.structures.filter((x) => x.tower && x.team === st.team && x.hp > 0 && x !== st && x.on.length);
  if (!st.tower) return !w.structures.some((x) => x.tower && x.team === st.team && x.on.length) || w.lanes.some((l, i) => !up.some((x) => x.on[0].lane === i));
  const on = st.on[0];
  return !on || !up.some((x) => x.on[0].lane === on.lane && (st.team ? x.on[0].s < on.s - WAVE.pair : x.on[0].s > on.s + WAVE.pair));
}
/** Is a tower firing: is there an enemy in its zone? (it can't be hurt otherwise) */
function isAwake(w, st) {
  if (!st.tower) return true;
  const zone = zoneNow(w, st);
  return w.creeps.concat(w.heroes).some((c) => c.team !== st.team && c.p && c.hp > 0 && c.mode !== "dead" && apart(c.p, st.p) <= zone);
}
/** What a bomb that goes off at p does to the other team's creeps and heroes around it: [[who, how much comes off]]. Null while
 *  that is being worked out. */
function bombHits(w, team, p) {
  const b = WAVE.boom;
  const out = [];
  for (const c of w.creeps.concat(w.heroes)) {
    if (c.team === team || !c.p || c.hp <= 0 || c.mode === "dead") continue;
    const d = apart(c.p, p);
    if (d > b.r) continue;
    const hurt = b.damage * (d <= b.full ? 1 : 1 - ((1 - b.edge) * (d - b.full)) / (b.r - b.full));
    // (a hero's health is a share of its own, told by how many of a tower's shots it takes)
    if (!c.key) {
      out.push([c, hurt / (c.kind === "bomb" ? WAVE.tough : 1)]);
      continue;
    }
    const r = siegeNow(w, c);
    if (!r) return null;
    if (r.shots) out.push([c, hurt / (r.shots * r.shot)]);
  }
  return out;
}

/** An attack of a tower in a fury: some projectiles at everyone in its zone. They are slow, and land where each one stood
 *  when they were thrown: whoever has walked away by then is safe. */
function furyShot(w, st, inZone) {
  const on = w.creeps.concat(w.heroes).filter((c) => c.team !== st.team && c.p && c.mode !== "dead" && inZone(c));
  // (what a shot takes off each hero has to be known first)
  if (!st.left || !on.length || on.some((c) => c.key && !siegeNow(w, c))) return;
  const hit = new Set();
  for (const c of on) w.shots.push({ a: st.p, to: { p: c.p.slice() }, from: w.t, until: w.t + WAVE.slow, team: st.team, tower: true, area: w.cfg.furyA, damage: FURY.damage, hit });
  st.left--;
  st.next = w.t + w.cfg.furyE;
}
/** Everyone the projectiles thrown at one place catch: [[who, how much comes off]]. Nobody takes more than one target's
 *  share of the same attack, and a hero dodges some of it. */
function blastHits(w, x) {
  const on = w.creeps.concat(w.heroes).filter((c) => c.team !== x.team && c.p && c.hp > 0 && c.mode !== "dead" && !x.hit.has(c) && apart(c.p, x.to.p) <= x.area);
  return on.map((c) => {
    x.hit.add(c);
    if (!c.key) return [c, (x.damage * w.cfg.furyN) / (c.kind === "bomb" ? WAVE.tough : 1)];
    const r = siegeNow(w, c);
    return [c, r && r.shots ? (w.cfg.furyN * x.damage * (1 - w.cfg.furyD / 100)) / (r.shots * r.shot) + 1e-6 : 0];
  });
}

const minuteOf = (w) => clamp(w.cfg.start + Math.floor(w.t / 60), 1, 33);

/** The next `dt` seconds of the waves. What is hit in them falls only at the end, so neither side goes first. */
function stepWaves(w, dt) {
  if (w.over != null) return;
  w.t += dt;
  const t = w.t,
    cfg = w.cfg;
  // a new wave leaves both bases
  if (t >= w.nextWave) {
    const kind = cfg.special ? SPECIAL[w.wave % SPECIAL.length] : null;
    LANES.forEach((k, lane) => {
      for (const team of [0, 1]) if (cfg.who[k][team]) for (let n = 0; n < cfg.size; n++) w.queue.push({ at: t + n * WAVE.gap, lane, team, n, kind: n === Math.min(3, cfg.size - 1) ? kind : null });
    });
    w.wave++;
    w.nextWave += cfg.every;
  }
  const born = HERO["creep-lane"];
  const m = minuteOf(w) - 1;
  w.queue = w.queue.filter((q) => {
    if (q.at > t) return true;
    const hp = born.health[m] + born.shield[m];
    w.creeps.push({ id: ++w.id, lane: q.lane, team: q.team, kind: q.kind, s: q.team ? w.lanes[q.lane].len : 0, off: ((q.n % 3) - 1) * 3, hp, max: hp, damage: born.values[0].base[m], next: t + w.rand() * WAVE.shot });
    return false;
  });
  for (const c of w.creeps) {
    const [x, y, nx, ny] = alongLane(w.lanes[c.lane], c.s);
    c.p = [x + nx * c.off, y + ny * c.off];
  }
  const hits = [];
  const awake = new Map(w.structures.map((st) => [st, st.hp > 0 && isAwake(w, st)]));
  // creeps: walk until something is near, then attack it (the other team's creeps before the buildings)
  for (const c of w.creeps) {
    // (those a hero is fighting stand and fight it)
    if (c.held) continue;
    const dir = c.team ? -1 : 1;
    let foe = null,
      dist = Infinity;
    if (c.kind !== "bomb")
      for (const o of w.creeps) {
        if (o.team === c.team || o.lane !== c.lane) continue;
        const d = apart(c.p, o.p);
        if (d < dist) [foe, dist] = [o, d];
      }
    // the first building still standing on its way
    let wall = null,
      place = null;
    for (const st of w.structures) {
      if (st.team === c.team || st.hp <= 0) continue;
      const on = st.on.find((x) => x.lane === c.lane);
      if (on && (!place || (on.s - place.s) * dir < 0)) [wall, place] = [st, on];
    }
    const left = place ? (place.s - c.s) * dir : Infinity; // metres until it is beside the building
    const halt = !place ? 0 : c.kind === "bomb" ? Math.min(WAVE.blast, place.stop) : place.stop;
    if (!(foe && dist <= WAVE.stop) && left > halt) c.s += dir * Math.min(WAVE.speed * dt, left - halt);
    if (c.kind === "bomb") {
      const boom = wall && left <= halt + 0.5 && bombHits(w, c.team, c.p);
      if (boom) hits.push([wall, cfg.bomb], [c, Infinity], ...boom);
      continue;
    }
    if (t < c.next) continue;
    const target = foe && dist <= WAVE.sight ? foe : wall && awake.get(wall) && (left <= halt + 0.5 || apart(c.p, wall.p) <= WAVE.sight) ? wall : null;
    if (!target) continue;
    const led = w.creeps.some((o) => o !== c && o.kind === "alpha" && o.team === c.team && apart(o.p, c.p) <= WAVE.aura);
    hits.push([target, c.damage * (led ? WAVE.alpha : 1)]);
    w.shots.push({ a: c.p, to: target, from: t, until: t + 0.25, team: c.team });
    c.next = t + WAVE.shot * (0.9 + 0.2 * w.rand());
  }
  // towers: the same target until it falls or leaves the zone, then the nearest creep, or else a hero
  for (const st of w.structures) {
    if (!st.tower || st.hp <= 0) continue;
    const zone = zoneNow(w, st);
    const inZone = (c) => c && c.hp > 0 && apart(c.p, st.p) <= zone;
    if (furious(w, st)) {
      st.aim = null;
      if (t >= st.next) furyShot(w, st, inZone);
      continue;
    }
    if (!inZone(st.aim)) {
      st.aim = null;
      let d = Infinity;
      for (const c of w.creeps) if (c.team !== st.team && inZone(c) && apart(c.p, st.p) < d) [st.aim, d] = [c, apart(c.p, st.p)];
      if (!st.aim) for (const h of w.heroes) if (h.team !== st.team && inZone(h) && apart(h.p, st.p) < d) [st.aim, d] = [h, apart(h.p, st.p)];
    }
    if (st.aim && t >= st.next) {
      // (a hero's health is a share of its own: each shot takes one part of as many as bring it down)
      const r = st.aim.key ? siegeNow(w, st.aim) : null;
      if (st.aim.key && !r) continue;
      w.shots.push({ a: st.p, to: st.aim, from: t, until: t + WAVE.flight, team: st.team, tower: true, damage: r ? 1 / (r.shots || 1) + 1e-6 : st.damage / (st.aim.kind === "bomb" ? WAVE.tough : 1) });
      st.next = t + st.every;
    }
  }
  w.shots = w.shots.filter((x) => {
    if (x.until > t) return true;
    if (x.area) hits.push(...blastHits(w, x));
    else if (x.damage) hits.push([x.to, x.damage]);
    return false;
  });
  for (const [who, d] of hits) if (!awake.has(who) || isOpen(w, who)) who.hp -= d;
  stepHeroes(w, dt);
  for (const st of w.structures) if (st.tower && st.hp > 0) enrage(w, st);
  w.creeps = w.creeps.filter((c) => c.hp > 0);
  for (const st of w.structures)
    if (st.hp <= 0 && st.downAt == null) {
      st.hp = 0;
      st.downAt = t;
      if (!st.tower) w.over = st.team;
    }
}

// ------------------------------------------------------------------ the waves on the board

const WV = { cfg: cleanCfg(null), w: null, run: null, bad: false };

function loadWaves() {
  try {
    WV.cfg = cleanCfg(JSON.parse(localStorage.getItem("sv_waves") || "null"));
  } catch (e) {}
}
const saveWaves = () => localStorage.setItem("sv_waves", JSON.stringify(WV.cfg));

const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

function waveLayer() {
  let el = $("wlayer");
  if (!el) {
    el = document.createElement("div");
    el.id = "wlayer";
    el.className = "wlayer";
    $("min").appendChild(el);
  }
  return el;
}

/** The creeps, the shots and how the buildings stand, at this moment. */
function drawWaves() {
  const el = waveLayer();
  const w = PL.on ? WV.w : null;
  drawHeroRun();
  drawZones();
  if (!w) return void (el.innerHTML = "");
  const { w: W, h: H } = rScale();
  const pc = (p) => `left:${((p[0] / W) * 100).toFixed(2)}%;top:${((p[1] / H) * 100).toFixed(2)}%`;
  const to = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  let svg = "";
  for (const x of w.shots) {
    if (!x.to.p) continue;
    // a tower's shot flies to its target; a creep's is a flash
    const k = x.tower ? clamp((w.t - x.from) / (x.until - x.from), 0, 1) : 1;
    const a = to(x.a, x.to.p, x.tower ? Math.max(0, k - 0.35) : 0),
      b = to(x.a, x.to.p, k);
    svg += `<line class="${x.tower ? "big" : ""}" x1="${((a[0] / W) * 1000).toFixed(1)}" y1="${((a[1] / H) * 1000).toFixed(1)}" x2="${((b[0] / W) * 1000).toFixed(1)}" y2="${((b[1] / H) * 1000).toFixed(1)}" stroke="${SIDE_HEX_MAP(x.team)}"/>`;
  }
  // (where a fury's projectiles are about to land)
  for (const x of w.shots) if (x.area) svg += `<ellipse class="blast" cx="${((x.to.p[0] / W) * 1000).toFixed(1)}" cy="${((x.to.p[1] / H) * 1000).toFixed(1)}" rx="${((x.area / W) * 1000).toFixed(1)}" ry="${((x.area / H) * 1000).toFixed(1)}" stroke="${SIDE_HEX_MAP(x.team)}"/>`;
  let html = `<svg class="wshots" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">${svg}</svg>`;
  for (const st of w.structures) {
    if (st.hp >= st.max) continue;
    html += st.hp > 0 ? `<i class="wbar" style="${pc(st.p)};--tm:${SIDE_HEX_MAP(st.team)}"><b style="width:${((st.hp / st.max) * 100).toFixed(1)}%"></b></i>` : `<i class="wdown" style="${pc(st.p)}">✕</i>`;
  }
  for (const c of w.creeps) if (c.p) html += `<i class="cr${c.kind ? " " + c.kind : ""}" style="${pc(c.p)};--tm:${SIDE_HEX_MAP(c.team)};--h:${((1 - c.hp / c.max) * 100).toFixed(0)}%"></i>`;
  el.innerHTML = html;
}

/** The line and the list that follow the waves as they go. */
function drawWaveInfo() {
  const t = X();
  const w = WV.w;
  const now = $("wvnow");
  if (now) now.innerHTML = w ? `<b>${clock(w.t)}</b> · ${put(t.wNow, { m: minuteOf(w) })} · ${[0, 1].map((k) => `<span style="color:${SIDE_HEX_MAP(k)}">${put(t.wAlive, { n: w.creeps.filter((c) => c.team === k).length })}</span>`).join(" · ")}` : "";
  drawHeroLog();
  const out = $("wvout");
  if (!out) return;
  if (WV.bad) return void (out.innerHTML = `<p class="warn">${t.wNoCore}</p>`);
  if (!w) return void (out.innerHTML = "");
  const hit = w.structures.filter((s) => s.hp < s.max).sort((a, b) => (a.downAt ?? 1e9) - (b.downAt ?? 1e9) || a.hp / a.max - b.hp / b.max);
  const where = (s) => [s.tower ? t.types.torre : t.types.core, t.teams[TEAM_KEYS[s.team]].toLowerCase()].concat(s.tower && s.on[0] ? t.laneNames[LANES[s.on[0].lane]].toLowerCase() : []).join(" · ");
  const state = (s) => (s.downAt != null ? put(t.wDown, { t: clock(s.downAt) }) : put(t.wLeft, { p: fmtNum(Math.max((s.hp / s.max) * 100, 0.1), s.hp / s.max < 0.1 ? 1 : 0) }));
  let html = w.over != null ? `<p class="sgbig ok">${put(t.wOver, { team: t.teams[TEAM_KEYS[w.over]].toLowerCase(), t: clock(w.t) })}</p>` : "";
  html += hit.length ? `<b class="m">${t.wStructures}</b><ul class="sgper">${hit.map((s) => `<li><span class="pn">${esc(where(s))}</span><span class="m">${state(s)}${furious(w, s) ? " · " + t.zNow : ""}</span><i style="width:${((s.hp / s.max) * 100).toFixed(1)}%;background:${SIDE_HEX_MAP(s.team)}"></i></li>`).join("")}</ul>` : `<p class="m">${t.wNone}</p>`;
  out.innerHTML = html;
}

function runWaves() {
  if (!WV.w) {
    WV.w = makeWaves(M.marks, Object.fromEntries(LANES.map((k) => [k, routeOf(k)])), rScale(), WV.cfg, squadNow());
    if (WV.w) WV.w.result = fightResult;
  }
  WV.bad = !WV.w;
  if (WV.bad) return;
  let last = performance.now(),
    told = 0,
    owed = 0;
  const STEP = 0.1;
  const frame = (now) => {
    if (!WV.run) return;
    const w = WV.w;
    // the clock waits for a hero's fight that is being worked out
    if (w.stall && DONE_SIEGE.has(w.stall)) w.stall = null;
    owed = w.stall ? 0 : owed + Math.min(Math.max(now - last, 0) / 1000, 0.1) * WV.cfg.speed;
    last = now;
    for (; owed >= STEP && !w.stall; owed -= STEP) stepWaves(w, STEP);
    const ended = w.over != null || quietNow(w);
    drawWaves();
    if (now - told > 250 || ended) {
      told = now;
      drawWaveInfo();
    }
    if (ended) {
      WV.run = null;
      drawBar();
      return drawWaveInfo();
    }
    WV.run = requestAnimationFrame(frame);
  };
  WV.run = requestAnimationFrame(frame);
}
function pauseWaves() {
  if (WV.run) cancelAnimationFrame(WV.run);
  WV.run = null;
}
/** Back to no creeps on the map (also when the marks or the paths under them change). */
function stopWaves() {
  pauseWaves();
  WV.w = null;
  WV.bad = false;
  drawWaves();
  if (PL.on) drawPlan();
}

/** The strategy bar's row for the waves. */
function waveBar() {
  const t = X();
  const c = WV.cfg;
  const over = WV.w && WV.w.over != null;
  let html = `<div class="mrow wline"><span class="m">${t.wavesH}:</span><button class="small${WV.run ? " on" : ""}" data-w2="go"${over ? " disabled" : ""}>${WV.run ? t.wPause : WV.w ? t.wOn : anyRoute() ? t.hSim : t.wGo}</button>`;
  if (WV.w) html += `<button class="small" data-w2="reset">${t.wReset}</button>`;
  html += `<span class="seg" role="group" aria-label="${t.wSpeed}">${[1, 4, 10, 30].map((s) => `<button class="${c.speed === s ? "on" : ""}" data-w2="speed" data-k="${s}">${s}×</button>`).join("")}</span><span class="m" id="wvnow"></span><span class="sp"></span>${canFilm() ? `<button class="small" data-w2="film">${t.fmBtn}</button>` : ""}</div>`;
  return html;
}

/** The strategy's side box: who sends waves, the settings, and how the towers are doing. */
function waveSide() {
  const t = X();
  const c = WV.cfg;
  const num = (f, label, min, max, step) => `<label class="wnum"><span>${label}</span><input type="number" min="${min}" max="${max}" step="${step || 1}" value="${c[f]}" data-wf="${f}"></label>`;
  let html = `<div class="wbox"><h3 class="ph">${t.wavesH}</h3><div id="wvout" class="sgout"></div><span class="m">${t.wWho}</span><div class="wwho">`;
  for (const k of LANES) html += `<span>${t.laneNames[k]}</span>${[0, 1].map((i) => `<button class="kbtn${c.who[k][i] ? " on" : ""}" data-w2="who" data-k="${k}" data-i="${i}" style="--c:${SIDE_HEX_MAP(i)}" aria-pressed="${c.who[k][i]}">${t.teams[TEAM_KEYS[i]]}</button>`).join("")}`;
  html += `</div>${num("start", t.wMinute, 1, 33)}${num("every", t.wEvery, 10, 120)}${num("size", t.wSize, 1, 12)}${num("bomb", t.wBomb, 0, 200000, 1000)}${num("furyS", t.zSecs, 1, 60)}${num("furyE", t.zEvery, 1, 30)}${num("furyN", t.zShots, 1, 10)}${num("furyA", t.zArea, 1, 60)}${num("furyD", t.zDodge, 0, 100)}`;
  html += `<label class="check mini"><input type="checkbox" data-wf="special"${c.special ? " checked" : ""}><span>${t.wSpecial}</span></label>`;
  html += `<ul class="wleg"><li><i class="cr alpha"></i>${t.wLegend.alpha}</li><li><i class="cr bomb"></i>${t.wLegend.bomb}</li></ul><details><summary class="m">${t.wHow}</summary><p class="hint">${t.wNote}</p></details></div>`;
  return html;
}
function wireWaveSide() {
  $("mside").querySelectorAll("[data-wf]").forEach(
    (el) =>
      (el.onchange = () => {
        const f = el.dataset.wf;
        // (the waves already walking go on; the next ones follow the new settings. Another first minute starts over)
        Object.assign(WV.cfg, cleanCfg(Object.assign({}, WV.cfg, { [f]: el.type === "checkbox" ? el.checked : el.value })));
        saveWaves();
        if (f === "start") {
          stopWaves();
          drawBar();
        } else if (["guard", "capV", "capP", "heal", "join"].includes(f)) heroesChanged();
        drawSide();
      })
  );
  drawWaveInfo();
}

const WACTS = {
  lane: (d) => {
    RT.lane = RT.lane === d.k ? null : d.k;
    TR.tool = TR.sel = TR.draft = null;
    M.sel = null;
    drawAll();
  },
  undo: () => {
    if (!RT.past.length) return;
    RT.own = JSON.parse(RT.past.pop());
    saveMap();
    stopWaves();
    drawBar();
    drawRoutes();
  },
  clear: () => changeRoutes(() => delete RT.own[RT.lane]),
  copy: () => {
    const text = JSON.stringify({ routes: RT.own });
    const done = () => (typeof toast === "function" ? toast(X().routeCopied) : alert(X().routeCopied));
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, () => prompt(X().routeCopy, text));
    else prompt(X().routeCopy, text);
  },
  go: () => {
    if (WV.run) pauseWaves();
    else runWaves();
    drawBar();
    drawWaveInfo();
  },
  reset: () => {
    stopWaves();
    drawBar();
    drawWaveInfo();
  },
  film: () => openFilm(),
  speed: (d) => {
    WV.cfg.speed = +d.k;
    saveWaves();
    drawBar();
  },
  who: (d) => {
    WV.cfg.who[d.k][+d.i] = !WV.cfg.who[d.k][+d.i];
    saveWaves();
    drawSide();
  },
};
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-w2]");
  if (b && !b.disabled && WACTS[b.dataset.w2]) WACTS[b.dataset.w2](b.dataset);
});
loadWaves();
wireRoutes();
