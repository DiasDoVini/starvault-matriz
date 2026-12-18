// The strategy board of the map page: the ten heroes of a 5-against-5 match on the map, moved step by step, with
// arrows for the plays; and the siege of a tower or a core: how long a team takes to bring it down, worked out from
// the duel's own fights (each hero against the structure), with the tower shooting back one hero at a time.
"use strict";

const PTEXT = {
  pt: {
    modeMarks: "Marcações",
    modePlan: "Estratégia",
    betaTip: "Ainda em construção: muita coisa vai entrar aqui.",
    toolMove: "Mover",
    toolArrow: "Seta",
    undoArrow: "Desfazer seta",
    clearArrows: "Limpar setas",
    shareLink: "Copiar link",
    linkCopied: "Link copiado: quem abrir vê esta estratégia.",
    restart: "Recomeçar",
    restartAsk: "Apagar as etapas e voltar os heróis para as bases?",
    steps: "Etapas",
    addStep: "+ Etapa",
    rename: "Renomear",
    renameAsk: "Nome da etapa:",
    delStep: "Apagar etapa",
    play: "▶ Animar",
    stop: "■ Parar",
    stepName: "Etapa {n}",
    firstStep: "Início",
    planHint: "Arraste os heróis pelo mapa; com “Seta”, arraste para desenhar uma jogada. Cada etapa guarda as posições e as setas; “+ Etapa” copia a atual. Clique numa torre ou num core para calcular o cerco. “Soltar ondas” faz os creeps andarem pelas rotas e atacarem as torres. “Rota” traça o caminho e os objetivos de um herói.",
    teamsH: "Times",
    levelL: "Nível",
    slL: "Habilidades",
    creditsL: "Créditos",
    siegeL: "Cerco ×",
    siegeTip: "Cópias do Protocolo de Cerco que cada herói do time compra primeiro.",
    kits: { sim: "Melhor no duelo", game: "Lista do jogo", none: "Sem cartas" },
    siegeH: "Cerco",
    attackers: "Quem ataca",
    attackersHint: "A torre mira de cima para baixo. Desmarque quem não está no cerco.",
    up: "Subir",
    down: "Descer",
    creeps: "Creeps segurando a torre (s)",
    hpNow: "Vida da estrutura (%)",
    working: "Calculando as lutas…",
    falls: "Cai em {s} s",
    holds: "Não cai: sobra {p}% da vida",
    nobody: "Marque pelo menos um herói.",
    noTeam: "Esta marcação não tem time: escolha Azul ou Vermelho em Marcações.",
    dealt: "{d} de dano",
    downAt: "cai aos {s} s",
    evCreeps: "0–{s} s: a torre atira nos creeps",
    evAim: "{s} s: a torre começa a atirar em {h}",
    evDown: "{s} s: {h} cai",
    evFall: "{s} s: a estrutura cai",
    siegeNote: "Cada herói luta como no duelo, parado e sem errar, com o nível e as cartas do time. Não conta defensores, cura de aliados nem creeps batendo na estrutura.",
    backTeams: "Voltar aos times",
    noSiegeHere: "O cerco é só para torres e cores.",
  },
  en: {
    modeMarks: "Marks",
    modePlan: "Strategy",
    betaTip: "Still being built: a lot more is coming here.",
    toolMove: "Move",
    toolArrow: "Arrow",
    undoArrow: "Undo arrow",
    clearArrows: "Clear arrows",
    shareLink: "Copy link",
    linkCopied: "Link copied: whoever opens it sees this strategy.",
    restart: "Start over",
    restartAsk: "Delete the steps and send the heroes back to their bases?",
    steps: "Steps",
    addStep: "+ Step",
    rename: "Rename",
    renameAsk: "Name of the step:",
    delStep: "Delete step",
    play: "▶ Play",
    stop: "■ Stop",
    stepName: "Step {n}",
    firstStep: "Start",
    planHint: "Drag the heroes over the map; with “Arrow”, drag to draw a play. Each step keeps the places and the arrows; “+ Step” copies the current one. Click a tower or a core to work out the siege. “Send waves” makes the creeps walk the lanes and attack the towers. “Route” draws a hero's path and objectives.",
    teamsH: "Teams",
    levelL: "Level",
    slL: "Abilities",
    creditsL: "Credits",
    siegeL: "Siege ×",
    siegeTip: "Copies of Siege Protocol each hero of the team buys first.",
    kits: { sim: "Best in duels", game: "Game's list", none: "No cards" },
    siegeH: "Siege",
    attackers: "Who attacks",
    attackersHint: "The tower aims from the top down. Untick whoever is not in the siege.",
    up: "Up",
    down: "Down",
    creeps: "Creeps holding the tower (s)",
    hpNow: "Structure's health (%)",
    working: "Working out the fights…",
    falls: "Falls in {s} s",
    holds: "Doesn't fall: {p}% of its health is left",
    nobody: "Tick at least one hero.",
    noTeam: "This mark has no team: pick Blue or Red under Marks.",
    dealt: "{d} damage",
    downAt: "down at {s} s",
    evCreeps: "0–{s} s: the tower shoots the creeps",
    evAim: "{s} s: the tower starts shooting {h}",
    evDown: "{s} s: {h} is down",
    evFall: "{s} s: the structure falls",
    siegeNote: "Each hero fights as in a duel, standing and never missing, with the team's level and cards. Defenders, allies' healing and creeps hitting the structure are not counted.",
    backTeams: "Back to the teams",
    noSiegeHere: "The siege is for towers and cores only.",
  },
};
Object.assign(WTEXT.pt, PTEXT.pt);
Object.assign(WTEXT.en, PTEXT.en);

const TEAM_SIZE = 5;
const TEAM_KEYS = ["azul", "vermelho"];
const KIT_KINDS = ["sim", "game", "none"];
const SIEGE_CARD = "siege-protocol";
/** Where each team starts: around its core. */
const BASES = [
  [0.081, 0.912],
  [0.91, 0.083],
];
const tokIds = () => [0, 1].flatMap((t) => [...Array(TEAM_SIZE).keys()].map((i) => `${t}-${i}`));

const PL = { on: false, tool: "move", arrowTeam: 0, cur: 0, sel: null, playing: null, teams: [], steps: [], siege: null, routes: {}, calm: [] };

/** The heroes around their base, in a ring. */
function basePositions() {
  const pos = {};
  for (const id of tokIds()) {
    const [t, i] = id.split("-").map(Number);
    const a = (i / TEAM_SIZE) * Math.PI * 2 + (t ? Math.PI * 0.75 : -Math.PI * 0.25);
    pos[id] = [+(BASES[t][0] + Math.cos(a) * 0.05).toFixed(4), +(BASES[t][1] + Math.sin(a) * 0.05).toFixed(4)];
  }
  return pos;
}

function freshPlan() {
  const keys = HEROES.map((h) => h.key);
  return {
    teams: [0, 1].map((t) => ({ level: 10, sl: 3, credits: 14000, siege: 0, heroes: [...Array(TEAM_SIZE).keys()].map((i) => ({ hero: keys[(t * TEAM_SIZE + i) % keys.length], kit: "sim" })) })),
    steps: [{ name: "", pos: basePositions(), arrows: [] }],
    // the routes of the heroes that have one (hero-route.js), and the heroes that let creeps be on the way
    routes: {},
    calm: [],
  };
}

/** A strategy as this page keeps it, or null when it isn't one. */
function cleanPlan(raw) {
  if (!raw || !Array.isArray(raw.teams) || !Array.isArray(raw.steps)) return null;
  const num = (v, a, b, d) => (isFinite(+v) ? clamp(Math.round(+v), a, b) : d);
  const pt = (p) => (Array.isArray(p) && isFinite(+p[0]) && isFinite(+p[1]) ? [+clamp(+p[0], 0, 1).toFixed(4), +clamp(+p[1], 0, 1).toFixed(4)] : null);
  const base = freshPlan();
  const teams = [0, 1].map((t) => {
    const r = raw.teams[t] || {};
    const heroes = [...Array(TEAM_SIZE).keys()].map((i) => {
      const h = (Array.isArray(r.heroes) && r.heroes[i]) || {};
      return { hero: HERO[h.hero] && !unitOf(HERO[h.hero]) ? h.hero : base.teams[t].heroes[i].hero, kit: KIT_KINDS.includes(h.kit) ? h.kit : "sim" };
    });
    return { level: num(r.level, 1, D.maxLevel, 10), sl: num(r.sl, 1, 5, 3), credits: num(r.credits, 0, 99000, 14000), siege: num(r.siege, 0, (CARD[SIEGE_CARD] && CARD[SIEGE_CARD].maxQ) || 5, 0), heroes };
  });
  const homes = basePositions();
  const steps = raw.steps.slice(0, 40).map((s) => {
    const pos = {};
    for (const id of tokIds()) pos[id] = pt(s && s.pos && s.pos[id]) || homes[id];
    const arrows = (s && Array.isArray(s.arrows) ? s.arrows : [])
      .slice(0, 80)
      .map((a) => a && { t: a.t === 1 ? 1 : 0, a: pt(a.a), b: pt(a.b) })
      .filter((a) => a && a.a && a.b);
    return { name: String((s && s.name) || "").slice(0, 30), pos, arrows };
  });
  if (!steps.length) return null;
  return { teams, steps, routes: cleanHeroRoutes(raw.routes), calm: tokIds().filter((id) => Array.isArray(raw.calm) && raw.calm.includes(id)) };
}

function loadPlan() {
  let p = null;
  const m = location.hash.match(/^#plan=([\w-]+)/);
  if (m) {
    try {
      p = cleanPlan(JSON.parse(unpack(m[1])));
    } catch (e) {}
    history.replaceState(null, "", location.pathname + location.search);
    if (p) PL.on = true;
  }
  if (!p)
    try {
      const saved = JSON.parse(localStorage.getItem("sv_plan") || "null");
      p = cleanPlan(saved);
      if (saved && saved.on) PL.on = true;
    } catch (e) {}
  Object.assign(PL, p || freshPlan());
  PL.cur = 0;
  if (p) savePlan();
}
const savePlan = () => localStorage.setItem("sv_plan", JSON.stringify({ on: PL.on, teams: PL.teams, steps: PL.steps, routes: PL.routes, calm: PL.calm }));

/** Text into a link-safe piece and back (base64 of its UTF-8 bytes). */
function pack(text) {
  let bin = "";
  for (const b of new TextEncoder().encode(text)) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function unpack(s) {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

const stepNow = () => PL.steps[PL.cur];
const heroOf = (id) => {
  const [t, i] = id.split("-").map(Number);
  return PL.teams[t].heroes[i];
};
const stepLabel = (s, i) => s.name || (i === 0 ? X().firstStep : put(X().stepName, { n: i + 1 }));

// ------------------------------------------------------------------ the board on the map

/** The layer of the heroes and arrows over the map (made once, after the marks). */
function planLayer() {
  let el = $("player");
  if (!el) {
    el = document.createElement("div");
    el.id = "player";
    el.className = "player";
    $("min").appendChild(el);
  }
  return el;
}

function arrowsSvg(list, extra) {
  const line = (a, cls) => `<line class="${cls || ""}" x1="${a.a[0] * 1000}" y1="${a.a[1] * 1000}" x2="${a.b[0] * 1000}" y2="${a.b[1] * 1000}" stroke="${SIDE_HEX_MAP(a.t)}" marker-end="url(#ph${a.t})"/>`;
  const head = (t) => `<marker id="ph${t}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0 10 5 0 10Z" fill="${SIDE_HEX_MAP(t)}"/></marker>`;
  return `<svg class="parrows" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true"><defs>${head(0)}${head(1)}</defs>${list.map((a) => line(a)).join("")}${extra ? line(extra, "draft") : ""}</svg>`;
}

function tokHtml(id, at) {
  const h = HERO[heroOf(id).hero];
  const t = +id[0];
  return `<div class="tok${PL.sel === id ? " on" : ""}" data-tok="${id}" style="left:${at[0] * 100}%;top:${at[1] * 100}%;--tm:${SIDE_HEX_MAP(t)}" title="${esc(nm(h.name))}"><img src="${h.portrait}" alt="" draggable="false"></div>`;
}

function drawPlan(pos, arrows) {
  const el = planLayer();
  el.hidden = !PL.on;
  el.closest(".mwrap").classList.toggle("planning", PL.on);
  $("mbox").classList.toggle("drawing", (PL.on && (PL.tool === "arrow" || (PL.tool === "route" && PL.sel))) || drawingRoute());
  drawHeroRoutes();
  if (!PL.on) {
    closeMenu();
    return void (el.innerHTML = "");
  }
  const s = stepNow();
  pos = pos || s.pos;
  el.innerHTML = arrowsSvg(arrows || s.arrows) + tokIds().map((id) => tokHtml(id, runAt(id) || pos[id])).join("");
  drawHeroRun();
  placeMenu();
}

/** Moves the heroes from one step to the next, then the next… until the last. */
function playSteps() {
  if (PL.playing) return stopPlay();
  if (PL.steps.length < 2) return;
  heroesChanged();
  PL.cur = 0;
  const each = 1100;
  let from = 0,
    start = performance.now();
  const frame = (now) => {
    if (!PL.playing) return;
    const k = Math.min(1, (now - start) / each);
    const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    const a = PL.steps[from].pos,
      b = PL.steps[from + 1].pos;
    const pos = {};
    for (const id of tokIds()) pos[id] = [a[id][0] + (b[id][0] - a[id][0]) * e, a[id][1] + (b[id][1] - a[id][1]) * e];
    drawPlan(pos, PL.steps[from + 1].arrows);
    if (k >= 1) {
      from++;
      PL.cur = from;
      drawBar();
      if (from >= PL.steps.length - 1) return stopPlay();
      start = now + 350;
    }
    PL.playing = requestAnimationFrame(frame);
  };
  PL.playing = requestAnimationFrame(frame);
  drawBar();
}
function stopPlay() {
  if (PL.playing) cancelAnimationFrame(PL.playing);
  PL.playing = null;
  drawBar();
  drawPlan();
}

/** The pointer on the board: drags a hero, or draws an arrow; the rest goes on to the map (panning, picking a mark). */
function wirePlan() {
  const box = $("mbox");
  let drag = null;
  box.addEventListener(
    "pointerdown",
    (e) => {
      if (!PL.on || e.button !== 0 || PL.playing) return;
      const tok = e.target.closest(".tok");
      if (tok) drag = { kind: "tok", id: tok.dataset.tok, x: e.clientX, y: e.clientY, moved: false };
      else if (PL.tool === "arrow" && !e.target.closest(".mk")) drag = { kind: "arrow", a: spot(e), b: null };
      else return;
      e.stopPropagation();
      e.preventDefault();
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
      if (drag.kind === "tok") {
        if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 4) return;
        drag.moved = true;
        const p = spot(e).map((v) => +v.toFixed(4));
        heroesChanged();
        stepNow().pos[drag.id] = p;
        if (PL.routes[drag.id]) drawHeroRoutes();
        const el = planLayer().querySelector(`[data-tok="${drag.id}"]`);
        if (el) Object.assign(el.style, { left: p[0] * 100 + "%", top: p[1] * 100 + "%" });
      } else {
        drag.b = spot(e);
        const svg = planLayer().querySelector(".parrows");
        if (svg) svg.outerHTML = arrowsSvg(stepNow().arrows, { t: PL.arrowTeam, a: drag.a, b: drag.b });
      }
    },
    true
  );
  const end = (e) => {
    const d = drag;
    drag = null;
    if (!d) return;
    e.stopPropagation();
    if (d.kind === "tok") {
      if (!d.moved && PL.sel && PL.sel[0] !== d.id[0] && PL.tool === "route") openMenu({ id: d.id });
      else if (!d.moved) {
        PL.sel = PL.sel === d.id ? null : d.id;
        M.sel = null;
        drawMarks();
        drawSide();
      } else {
        savePlan();
        if (PL.siege || routeTool()) drawSide();
      }
      drawPlan();
    } else {
      if (d.b && Math.hypot(d.b[0] - d.a[0], d.b[1] - d.a[1]) > 0.015) {
        stepNow().arrows.push({ t: PL.arrowTeam, a: d.a.map((v) => +v.toFixed(4)), b: d.b.map((v) => +v.toFixed(4)) });
        savePlan();
      }
      drawPlan();
    }
  };
  box.addEventListener("pointerup", end, true);
  box.addEventListener("pointercancel", end, true);
}

// ------------------------------------------------------------------ the bar and the side box

/** The switch between the marks, the strategy board and the range view (first in the bar). */
const modeSwitch = () => {
  const t = X();
  const k = PL.on ? 1 : RG.on ? 2 : 0;
  const beta = `<span class="beta" title="${t.betaTip}">Beta</span>`;
  return `<span class="seg"><button class="${k === 0 ? "on" : ""}" data-p="mode" data-k="0">${t.modeMarks}</button><button class="pbeta${k === 1 ? " on" : ""}" data-p="mode" data-k="1">${t.modePlan}${beta}</button><button class="pbeta${k === 2 ? " on" : ""}" data-p="mode" data-k="2">${t.modeRange}${beta}</button></span>`;
};

/** The strategy's rows of the bar: tools and steps. */
function drawPlanBar() {
  const t = X();
  let html = `<div class="mrow"><span class="seg"><button class="${PL.tool === "move" ? "on" : ""}" data-p="tool" data-k="move">✥ ${t.toolMove}</button><button class="${PL.tool === "arrow" ? "on" : ""}" data-p="tool" data-k="arrow">➚ ${t.toolArrow}</button><button class="${PL.tool === "route" ? "on" : ""}" data-p="tool" data-k="route">⚑ ${t.toolRoute}</button></span>`;
  if (PL.tool === "arrow") html += `<span class="seg">${[0, 1].map((k) => `<button class="${PL.arrowTeam === k ? "on" : ""}" data-p="ateam" data-k="${k}" style="color:${SIDE_HEX_MAP(k)}">${t.teams[TEAM_KEYS[k]]}</button>`).join("")}</span>`;
  html += `<button class="small" data-p="undo"${stepNow().arrows.length ? "" : " disabled"}>${t.undoArrow}</button><button class="small" data-p="clear"${stepNow().arrows.length ? "" : " disabled"}>${t.clearArrows}</button><span class="sp"></span><button class="small" data-p="link">${t.shareLink}</button><button class="small" data-p="restart">${t.restart}</button></div>`;
  html += `<div class="mrow psteps"><span class="m">${t.steps}:</span>${PL.steps.map((s, i) => `<button class="kbtn${i === PL.cur ? " on" : ""}" data-p="step" data-k="${i}" style="--c:#c9d3ff">${i + 1}. ${esc(stepLabel(s, i))}</button>`).join("")}<button class="small" data-p="add">${t.addStep}</button><button class="small" data-p="rename">${t.rename}</button><button class="small" data-p="delstep"${PL.steps.length > 1 ? "" : " disabled"}>${t.delStep}</button><button class="small" data-p="play"${PL.steps.length > 1 ? "" : " disabled"}>${PL.playing ? t.stop : t.play}</button></div>`;
  return html;
}

/** The side box while planning: a hero's route with that tool, the siege of the selected tower or core, or else the two teams. */
function drawPlanSide() {
  if (routeTool()) return routeSide();
  const m = M.marks.find((x) => x.id === M.sel);
  if (m) return siegeSide(m);
  PL.siege = null;
  return teamsSide();
}

function teamsSide() {
  const t = X();
  let html = waveSide() + `<h3 class="ph">${t.teamsH}</h3>`;
  PL.teams.forEach((tm, ti) => {
    html += `<div class="pteam" style="--tm:${SIDE_HEX_MAP(ti)}"><b class="ptname">${t.teams[TEAM_KEYS[ti]]}</b><div class="pnums">`;
    html += `<label title="${t.levelL}"><span>${t.levelL}</span><input type="number" min="1" max="${D.maxLevel}" value="${tm.level}" data-pt="${ti}" data-f="level"></label>`;
    html += `<label title="${t.slL}"><span>${t.slL}</span><input type="number" min="1" max="5" value="${tm.sl}" data-pt="${ti}" data-f="sl"></label>`;
    html += `<label title="${t.creditsL}"><span>${t.creditsL}</span><input type="number" min="0" max="99000" step="500" value="${tm.credits}" data-pt="${ti}" data-f="credits"></label>`;
    html += `<label title="${t.siegeTip}"><span>${t.siegeL}</span><input type="number" min="0" max="${(CARD[SIEGE_CARD] && CARD[SIEGE_CARD].maxQ) || 5}" value="${tm.siege}" data-pt="${ti}" data-f="siege"></label></div>`;
    tm.heroes.forEach((h, i) => {
      const id = `${ti}-${i}`;
      html += `<div class="prow${PL.sel === id ? " on" : ""}" data-row="${id}"><img src="${HERO[h.hero].portrait}" alt=""><select data-pt="${ti}" data-i="${i}" data-f="hero" aria-label="${t.teams[TEAM_KEYS[ti]]} ${i + 1}">${HEROES.map((x) => `<option value="${x.key}"${x.key === h.hero ? " selected" : ""}>${esc(nm(x.name))}</option>`).join("")}</select><select data-pt="${ti}" data-i="${i}" data-f="kit" aria-label="${t.creditsL}">${KIT_KINDS.map((k) => `<option value="${k}"${k === h.kit ? " selected" : ""}>${t.kits[k]}</option>`).join("")}</select></div>`;
    });
    html += `</div>`;
  });
  $("mside").innerHTML = html;
  $("mside").querySelectorAll("[data-pt]").forEach((el) => (el.onchange = () => setTeam(el)));
  wireWaveSide();
  const on = $("mside").querySelector(".prow.on");
  if (on) on.scrollIntoView({ block: "nearest" });
}

function setTeam(el) {
  const tm = PL.teams[+el.dataset.pt];
  const f = el.dataset.f;
  if (f === "hero" || f === "kit") tm.heroes[+el.dataset.i][f] = el.value;
  else {
    const lim = { level: [1, D.maxLevel], sl: [1, 5], credits: [0, 99000], siege: [0, (CARD[SIEGE_CARD] && CARD[SIEGE_CARD].maxQ) || 5] }[f];
    tm[f] = clamp(Math.round(+el.value || 0), lim[0], lim[1]);
  }
  savePlan();
  heroesChanged();
  drawPlan();
  drawSide();
}

/** The cards a hero of a team buys: its kit's order, after the team's copies of Siege Protocol, within the credits. */
function kitCards(team, h) {
  const own = (window.SV_BUILDS && SV_BUILDS.heroes[h.hero]) || {};
  const order = h.kit === "none" ? [] : own[h.kit] || own.game || [];
  return buyCards(Array(team.siege).fill(SIEGE_CARD).concat(order), team.credits);
}

// ------------------------------------------------------------------ the siege

let WORKER = null;
// the version in this file's own address (?v=…), so the worker comes from the same one
const FILE_V = typeof document !== "undefined" && document.currentScript ? new URL(document.currentScript.src).search : "";
let ASKED = 0;
const DONE_SIEGE = new Map();

function askFights(jobs, then) {
  const need = jobs.filter((j) => !DONE_SIEGE.has(j.key));
  if (!need.length) return then();
  fightWorker().then = then;
  WORKER.postMessage({ id: ++ASKED, jobs: need });
}
function fightWorker() {
  if (WORKER) return WORKER;
  WORKER = new Worker("siege-worker.js" + FILE_V);
  WORKER.onmessage = (e) => {
    for (const [k, v] of Object.entries(e.data.res)) {
      DONE_SIEGE.set(k, v);
      WAITING.delete(k);
    }
    if (e.data.id === ASKED && WORKER.then) WORKER.then();
  };
  // (a worker that doesn't start: the routes go on without that fight)
  WORKER.onerror = () => {
    for (const k of WAITING) DONE_SIEGE.set(k, { error: "?" });
    WAITING.clear();
  };
  return WORKER;
}
/** One fight of a hero's route, or null while it is being worked out (the route asks again until it is there). */
const WAITING = new Set();
function fightResult(job) {
  if (DONE_SIEGE.has(job.key)) return DONE_SIEGE.get(job.key);
  if (!WAITING.has(job.key)) {
    WAITING.add(job.key);
    fightWorker().postMessage({ id: -1, jobs: [job] });
  }
  return null;
}

/** The tower or core of a mark, and the team that attacks it. */
function siegeSide(m) {
  const t = X();
  const k = KINDS_MAP[m.type];
  let html = `<div class="mshead" style="--k:${k.color}">${shapeSvg(m.type, m.team, 38, m.art)}<div><b>${esc(m.label || t.types[m.type])}</b><span class="m">${esc(t.types[m.type])}${m.team !== "neutro" ? " · " + t.teams[m.team] : ""}</span></div></div>`;
  const back = `<button class="small" data-p="back">${t.backTeams}</button>`;
  if (m.type !== "torre" && m.type !== "core") return void ($("mside").innerHTML = html + `<p>${esc(t.about[m.type])}</p><p class="m">${t.noSiegeHere}</p>` + back);
  if (m.team === "neutro") return void ($("mside").innerHTML = html + `<p class="warn">${t.noTeam}</p>` + back);
  const ti = m.team === "azul" ? 1 : 0;
  // who is in: those standing near it in this step (all of the team, if nobody is)
  if (!PL.siege || PL.siege.mark !== m.id) {
    const pos = stepNow().pos;
    const ids = [...Array(TEAM_SIZE).keys()].map((i) => `${ti}-${i}`);
    const near = ids.filter((id) => Math.hypot(pos[id][0] - m.x, pos[id][1] - m.y) < 0.1);
    PL.siege = { mark: m.id, order: ids, in: Object.fromEntries(ids.map((id) => [id, near.length ? near.includes(id) : true])), creeps: PL.siege ? PL.siege.creeps : 0, hp: 100 };
  }
  const sg = PL.siege;
  html += `<h3 class="ph">${t.siegeH}: ${t.teams[TEAM_KEYS[ti]]}</h3><p class="hint">${t.attackersHint}</p><div class="plist2">`;
  sg.order.forEach((id, n) => {
    const h = HERO[heroOf(id).hero];
    html += `<div class="prow${sg.in[id] ? "" : " off"}" style="--tm:${SIDE_HEX_MAP(ti)}"><input type="checkbox" data-sg="in" data-id="${id}"${sg.in[id] ? " checked" : ""} aria-label="${esc(nm(h.name))}"><img src="${h.portrait}" alt=""><span class="pn">${esc(nm(h.name))}</span><button class="small" data-p="sup" data-k="${n}" title="${t.up}" aria-label="${t.up}"${n ? "" : " disabled"}>↑</button><button class="small" data-p="sdown" data-k="${n}" title="${t.down}" aria-label="${t.down}"${n < sg.order.length - 1 ? "" : " disabled"}>↓</button></div>`;
  });
  html += `</div>`;
  if (m.type === "torre") html += `<label class="mfield"><span>${t.creeps}</span><input type="number" min="0" max="300" value="${sg.creeps}" data-sg="creeps"></label>`;
  html += `<label class="mfield"><span>${t.hpNow}</span><input type="number" min="1" max="100" value="${sg.hp}" data-sg="hp"></label>`;
  html += `<div id="sgout" class="sgout"></div><p class="hint">${t.siegeNote}</p>${back}`;
  $("mside").innerHTML = html;
  $("mside").querySelectorAll("[data-sg]").forEach(
    (el) =>
      (el.onchange = () => {
        if (el.dataset.sg === "in") sg.in[el.dataset.id] = el.checked;
        else sg[el.dataset.sg] = clamp(Math.round(+el.value || 0), el.dataset.sg === "hp" ? 1 : 0, el.dataset.sg === "hp" ? 100 : 300);
        siegeSide(m);
      })
  );
  runSiege(m, ti);
}

function runSiege(m, ti) {
  const t = X();
  const sg = PL.siege;
  const team = PL.teams[ti];
  const ids = sg.order.filter((id) => sg.in[id]);
  if (!ids.length) return void ($("sgout").innerHTML = `<p class="warn">${t.nobody}</p>`);
  const jobs = ids.map((id) => {
    const h = heroOf(id);
    const cards = kitCards(team, h);
    return { id, key: JSON.stringify([h.hero, team.level, team.sl, cards]), hero: h.hero, level: team.level, sl: team.sl, cards };
  });
  $("sgout").innerHTML = `<p class="m">${t.working}</p>`;
  const mark = m.id;
  askFights(jobs, () => {
    if (!PL.siege || PL.siege.mark !== mark || !$("sgout")) return;
    const res = siegeTimeline(m, jobs.map((j) => ({ id: j.id, r: DONE_SIEGE.get(j.key) })), sg);
    $("sgout").innerHTML = siegeHtml(res, ti);
  });
}

/** Damage a hero has dealt by second t: its fight against the core; past its end, at its average pace. */
function dealtBy(r, t) {
  const c = r.curve;
  if (!c.length || t <= 0) return 0;
  if (t >= r.last) return r.dealt + (r.last > 0 ? ((t - r.last) * r.dealt) / r.last : 0);
  let lo = 0,
    hi = c.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (c[mid][0] <= t) lo = mid;
    else hi = mid - 1;
  }
  return c[lo][0] <= t ? c[lo][1] : 0;
}

/** The siege second by second: the team's damage adds up, and the tower (after the creeps) shoots one hero at a time,
 *  in the list's order, until one of them is done. */
function siegeTimeline(m, list, sg) {
  const st = HERO[m.type === "torre" ? "torre" : "core"];
  const full = st.health[0] * (sg.hp / 100);
  const tower = m.type === "torre";
  const ev = [];
  const down = {};
  const bad = list.find((x) => !x.r || x.r.error);
  if (bad) return { error: (bad.r && bad.r.error) || "?" };
  const every = list[0].r.every || 1;
  let target = 0,
    hits = 0,
    next = tower ? sg.creeps : Infinity;
  if (tower && sg.creeps > 0) ev.push(["creeps", sg.creeps]);
  const total = (t) => list.reduce((a, x) => a + dealtBy(x.r, Math.min(t, down[x.id] ?? Infinity)), 0);
  const STEP = 0.05,
    END = 900;
  for (let k = 0; k * STEP <= END + 1e-9; k++) {
    const t = k * STEP;
    while (tower && next <= t + 1e-9 && target < list.length) {
      const x = list[target];
      if (!hits) ev.push(["aim", next, x.id]);
      hits++;
      if (hits >= x.r.shots) {
        down[x.id] = next;
        ev.push(["down", next, x.id]);
        target++;
        hits = 0;
      }
      next += every;
    }
    const sum = total(t);
    if (sum >= full) {
      ev.push(["fall", t]);
      return { fell: t, left: 0, ev, per: list.map((x) => ({ id: x.id, d: dealtBy(x.r, Math.min(t, down[x.id] ?? Infinity)), down: down[x.id] })), full };
    }
    if (tower && target >= list.length) {
      return { fell: null, left: 1 - sum / full, ev, per: list.map((x) => ({ id: x.id, d: dealtBy(x.r, down[x.id]), down: down[x.id] })), full };
    }
  }
  const sum = total(END);
  return { fell: null, left: 1 - sum / full, ev, per: list.map((x) => ({ id: x.id, d: dealtBy(x.r, Math.min(END, down[x.id] ?? Infinity)), down: down[x.id] })), full };
}

function siegeHtml(res, ti) {
  const t = X();
  if (res.error) return `<p class="warn">${esc(res.error)}</p>`;
  const s1 = (v) => fmtNum(v, 1);
  const name = (id) => esc(nm(HERO[heroOf(id).hero].name));
  let html = res.fell != null ? `<p class="sgbig ok">${put(t.falls, { s: s1(res.fell) })}</p>` : `<p class="sgbig no">${put(t.holds, { p: fmtNum(res.left * 100, 0) })}</p>`;
  const sum = res.per.reduce((a, x) => a + x.d, 0) || 1;
  html += `<ul class="sgper">${res.per
    .map((x) => {
      const share = Math.min(1, x.d / sum);
      return `<li${x.down != null ? ' class="dead"' : ""}><span class="pn">${name(x.id)}</span><span class="m">${put(t.dealt, { d: fmtInt(Math.min(x.d, res.full)) })}${x.down != null ? " · " + put(t.downAt, { s: s1(x.down) }) : ""}</span><i style="width:${(share * 100).toFixed(1)}%;background:${SIDE_HEX_MAP(ti)}"></i></li>`;
    })
    .join("")}</ul>`;
  html += `<ul class="sgev">${res.ev
    .map(([k, s, id]) => {
      if (k === "creeps") return `<li>${put(t.evCreeps, { s: s1(s) })}</li>`;
      if (k === "aim") return `<li>${put(t.evAim, { s: s1(s), h: name(id) })}</li>`;
      if (k === "down") return `<li class="dead">${put(t.evDown, { s: s1(s), h: name(id) })}</li>`;
      return `<li class="ok">${put(t.evFall, { s: s1(s) })}</li>`;
    })
    .join("")}</ul>`;
  return html;
}

// ------------------------------------------------------------------ the buttons

const PACTS = {
  mode: (d) => {
    stopPlay();
    pauseWaves();
    PL.on = d.k === "1";
    RG.on = d.k === "2";
    if (PL.on || RG.on) M.edit = false;
    PL.sel = null;
    M.sel = null;
    savePlan();
    saveRange();
    drawAll();
  },
  tool: (d) => {
    PL.tool = d.k;
    closeMenu();
    if (d.k === "route") M.sel = PL.siege = null;
    drawBar();
    drawMarks();
    drawSide();
  },
  ateam: (d) => {
    PL.arrowTeam = +d.k;
    drawBar();
  },
  undo: () => {
    stepNow().arrows.pop();
    savePlan();
    drawBar();
    drawPlan();
  },
  clear: () => {
    stepNow().arrows = [];
    savePlan();
    drawBar();
    drawPlan();
  },
  step: (d) => {
    stopPlay();
    PL.cur = +d.k;
    heroesChanged();
    drawBar();
    drawPlan();
    if (PL.siege || routeTool()) drawSide();
  },
  add: () => {
    stopPlay();
    const s = stepNow();
    PL.steps.splice(PL.cur + 1, 0, { name: "", pos: JSON.parse(JSON.stringify(s.pos)), arrows: [] });
    PL.cur++;
    savePlan();
    drawBar();
    drawPlan();
  },
  rename: () => {
    const s = stepNow();
    const v = prompt(X().renameAsk, stepLabel(s, PL.cur));
    if (v == null) return;
    s.name = v.trim().slice(0, 30);
    savePlan();
    drawBar();
  },
  delstep: () => {
    if (PL.steps.length < 2) return;
    stopPlay();
    PL.steps.splice(PL.cur, 1);
    PL.cur = Math.min(PL.cur, PL.steps.length - 1);
    savePlan();
    drawBar();
    drawPlan();
  },
  play: playSteps,
  link: () => {
    const url = location.origin + location.pathname + "#plan=" + pack(JSON.stringify({ teams: PL.teams, steps: PL.steps, routes: PL.routes, calm: PL.calm }));
    const done = () => (typeof toast === "function" ? toast(X().linkCopied) : alert(X().linkCopied));
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, () => prompt(X().shareLink, url));
    else prompt(X().shareLink, url);
  },
  restart: () => {
    if (!confirm(X().restartAsk)) return;
    stopPlay();
    heroesChanged();
    const teams = PL.teams;
    Object.assign(PL, freshPlan(), { teams, cur: 0, sel: null, siege: null });
    savePlan();
    drawAll();
  },
  back: () => {
    M.sel = null;
    PL.siege = null;
    drawMarks();
    drawSide();
  },
  sup: (d) => moveAttacker(+d.k, -1),
  sdown: (d) => moveAttacker(+d.k, 1),
};

function moveAttacker(n, by) {
  const o = PL.siege.order;
  const j = n + by;
  if (j < 0 || j >= o.length) return;
  [o[n], o[j]] = [o[j], o[n]];
  drawSide();
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-p]");
  if (b && !b.disabled && PACTS[b.dataset.p]) PACTS[b.dataset.p](b.dataset);
});
loadPlan();
wirePlan();
