// The heights of the map page, drawn by hand in the marks' editor: high ground, walls, ways up and jump pads.
// paths.js turns them into the way each hero takes.
"use strict";

const TTEXT = {
  pt: {
    trTitle: "Alturas",
    trTools: { sel: "Escolher", area: "Área alta", wall: "Parede", climb: "Subida", jump: "Salto" },
    trHints: {
      sel: "Clique numa área, parede, subida ou salto para mudar a altura, mover os pontos ou apagar.",
      area: "Contorne um lugar mais alto (ou mais baixo, com altura negativa) arrastando, ou clique ponto a ponto e feche no primeiro. O resto do mapa tem altura 0; a borda vira penhasco sozinha.",
      wall: "Desenhe o que barra a passagem, como um muro ou uma fila de pedras. Só passa por cima quem sobe mais que a altura dela.",
      climb: "Arraste por cima do penhasco ou da parede onde há escada, rampa ou ponte: ali todo mundo passa. Comece e termine um pouco para fora da borda.",
      jump: "Arraste da plataforma de salto até onde ela joga o herói.",
    },
    trH: "Altura (m)",
    trNever: "Ninguém passa",
    trMirror: "Espelhar no outro lado",
    trMirrorTip: "O mapa é quase igual dos dois lados: o que você desenha aparece também no lado oposto.",
    trFinish: "Concluir",
    trCancel: "Cancelar",
    trUndo: "Desfazer",
    trDel: "Apagar",
    trDelPt: "Apagar ponto",
    trCopy: "Copiar alturas",
    trCopied: "Alturas copiadas: cole numa mensagem para mandar.",
    trClear: "Apagar todas",
    trClearAsk: "Apagar todas as alturas?",
    trItem: { area: "Área de {h} m", wall: "Parede de {h} m", wallNo: "Parede que ninguém passa", climb: "Subida", jump: "Salto" },
    upTitle: "Sobe sem escada até (m)",
    upBy: "com {a}",
    upTip: "Quantos metros este herói sobe sozinho, com o pulo ou uma habilidade. É estimativa: mude se souber o valor certo. Para descer, qualquer um pula.",
    hNoWay: "não há caminho andando até aqui",
    hClimbs: ["1 subida sozinho", "{n} subidas sozinho"],
  },
  en: {
    trTitle: "Heights",
    trTools: { sel: "Pick", area: "High ground", wall: "Wall", climb: "Way up", jump: "Jump" },
    trHints: {
      sel: "Click an area, a wall, a way up or a jump to change its height, move its points or delete it.",
      area: "Trace a higher place (or a lower one, with a negative height) by dragging, or click point by point and close it on the first one. The rest of the map is at height 0; the edge becomes a cliff by itself.",
      wall: "Draw what blocks the way, such as a wall or a row of rocks. Only those who climb more than its height get over it.",
      climb: "Drag across the cliff or the wall where there are stairs, a ramp or a bridge: everyone gets through there. Start and end a little outside the edge.",
      jump: "Drag from the jump pad to where it throws the hero.",
    },
    trH: "Height (m)",
    trNever: "Nobody gets over",
    trMirror: "Mirror on the other side",
    trMirrorTip: "The map is nearly the same on both sides: what you draw also shows up on the opposite one.",
    trFinish: "Finish",
    trCancel: "Cancel",
    trUndo: "Undo",
    trDel: "Delete",
    trDelPt: "Delete point",
    trCopy: "Copy heights",
    trCopied: "Heights copied: paste them in a message to send.",
    trClear: "Delete all",
    trClearAsk: "Delete all the heights?",
    trItem: { area: "Area at {h} m", wall: "{h} m wall", wallNo: "Wall nobody gets over", climb: "Way up", jump: "Jump" },
    upTitle: "Climbs without stairs up to (m)",
    upBy: "with {a}",
    upTip: "How many metres this hero climbs alone, with a jump or an ability. It is an estimate: change it if you know the right value. Anyone can jump down.",
    hNoWay: "there is no way to walk here",
    hClimbs: ["1 climb alone", "{n} climbs alone"],
  },
};
Object.assign(WTEXT.pt, TTEXT.pt);
Object.assign(WTEXT.en, TTEXT.en);

// ------------------------------------------------------------------ what is drawn

// An item: {k:"area", h, p} (a closed shape h metres high), {k:"wall", h, p} (a line; h null = nobody gets over),
// {k:"climb", p:[a,b]} (everyone gets through along it) and {k:"jump", p:[a,b]} (a pad and where it throws to).
const TKINDS = ["area", "wall", "climb", "jump"];
/** The heights the page comes with. */
const DEFAULT_TERRAIN = [];

// own = this person's heights (null = the page's); tool = what is being drawn (null = the editor places marks);
// sel / pt = the item and the point picked; draft = the points of the shape being clicked; up = climbs changed by hand;
// v = a number that changes with the heights
const TR = { own: null, tool: null, h: 6, never: false, mirror: true, sel: null, pt: null, draft: null, past: [], show: true, up: {}, v: 0 };
const terrainNow = () => TR.own || DEFAULT_TERRAIN;
const drawingLand = () => !!(M.edit && TR.tool && !PL.on && !RG.on);
const fewest = (k) => (k === "area" ? 3 : 2);
const twoPoints = (k) => k === "climb" || k === "jump";

/** Heights as this page keeps them, or null when it isn't a list of them. */
function cleanTerrain(raw) {
  if (!Array.isArray(raw)) return null;
  const out = [];
  for (const x of raw.slice(0, 600)) {
    if (!x || !TKINDS.includes(x.k) || !Array.isArray(x.p)) continue;
    const p = x.p
      .slice(0, 400)
      .filter((q) => Array.isArray(q) && isFinite(+q[0]) && isFinite(+q[1]))
      .map((q) => [+clamp(+q[0], 0, 1).toFixed(4), +clamp(+q[1], 0, 1).toFixed(4)]);
    if (p.length < fewest(x.k)) continue;
    const one = { k: x.k, p: twoPoints(x.k) ? [p[0], p[p.length - 1]] : p };
    if (x.k === "area") one.h = clamp(+x.h || 0, -50, 100);
    if (x.k === "wall") one.h = x.h == null || !isFinite(+x.h) ? null : clamp(+x.h, 0.5, 100);
    out.push(one);
  }
  return out;
}
const cleanUp = (raw) => Object.fromEntries(Object.entries(raw || {}).filter(([k, v]) => W.heroes[k] && v !== "" && v != null && isFinite(+v)).map(([k, v]) => [k, clamp(+v, 0, 100)]));

/** The opposite side of the map: it is nearly the same turned halfway around its middle (as the marks of both sides say). */
const opposite = (p) => [+clamp(1.008 - p[0], 0, 1).toFixed(4), +clamp(1 - p[1], 0, 1).toFixed(4)];

/** Changes the heights, keeping the way back. */
function changeLand(fn) {
  TR.past.push(JSON.stringify(TR.own));
  if (TR.past.length > 80) TR.past.shift();
  if (!TR.own) TR.own = JSON.parse(JSON.stringify(DEFAULT_TERRAIN));
  fn(TR.own);
  landChanged();
}
function landChanged() {
  TR.v++;
  saveMap();
  stopWaves();
  drawBar();
  drawLand();
}
function addLand(k, pts) {
  const item = { k, p: pts };
  if (k === "area") item.h = TR.h;
  if (k === "wall") item.h = TR.never ? null : Math.max(Math.abs(TR.h), 0.5);
  const list = cleanTerrain([item].concat(TR.mirror ? { ...item, p: pts.map(opposite) } : []));
  if (list.length) changeLand((own) => own.push(...list));
  else drawLand();
}

// ------------------------------------------------------------------ the drawing on the map

/** A height's colour: blue below the ground, then green, yellow and red; pink for what nobody gets over. */
const heightHex = (h) => (h == null ? "#ff4fa3" : h < 0 ? "#4aa8ff" : h < 4 ? "#7be08a" : h < 8 ? "#e2e05a" : h < 14 ? "#ffb347" : "#ff7045");

/** The heights on the map: while they are drawn (with the picked item's points), and faintly behind the rest. */
function drawLand(stroke) {
  const el = heroLayer("trlayer", $("lanelayer") || $("mlayer"));
  const edit = drawingLand();
  $("min").classList.toggle("landing", edit);
  if (edit) $("mbox").classList.add("drawing");
  el.classList.toggle("edit", edit);
  if (RG.on || (!edit && !TR.show)) return void (el.innerHTML = "");
  const pts = (p) => p.map((q) => `${(q[0] * 1000).toFixed(1)},${(q[1] * 1000).toFixed(1)}`).join(" ");
  const pad = KINDS_MAP.jumppad.color;
  let svg = "",
    html = "";
  const dot = (p, attrs, end) => `<i class="rpt${end ? " end" : ""}"${attrs} style="left:${p[0] * 100}%;top:${p[1] * 100}%;--c:#fff"></i>`;
  // (bigger areas first: a smaller one inside is drawn, and counts, over it)
  const order = terrainNow()
    .map((x, i) => [x, i, x.k === "area" ? landSize(x.p) : 0])
    .sort((a, b) => TKINDS.indexOf(a[0].k) - TKINDS.indexOf(b[0].k) || b[2] - a[2]);
  for (const [x, i] of order) {
    const c = x.k === "climb" ? "#ffffff" : x.k === "jump" ? pad : heightHex(x.h);
    const on = edit && TR.sel === i ? " on" : "";
    const look = `points="${pts(x.p)}" style="--c:${c}"`;
    if (x.k === "area") {
      const mid = [0, 1].map((k) => x.p.reduce((a, q) => a + q[k], 0) / x.p.length);
      svg += `<polygon class="land-area${on}" data-tr="${i}" ${look}/>`;
      html += `<i class="landh" style="left:${mid[0] * 100}%;top:${mid[1] * 100}%;--c:${c}">${fmtNum(x.h, 1)} m</i>`;
      continue;
    }
    svg += `<polyline class="land-${x.k}${on}" ${look}${x.k === "jump" ? ' marker-end="url(#trarrow)"' : ""}/>`;
    // (an invisible wider line, easier to click)
    if (edit) svg += `<polyline class="land-hit" data-tr="${i}" ${look}/>`;
  }
  if (edit) {
    const x = TR.sel != null && terrainNow()[TR.sel];
    if (x) html += x.p.map((p, i) => dot(p, ` data-tp="${i}"`, TR.pt === i)).join("");
    const d = TR.draft || stroke;
    if (d && d.length > 1) svg += `<polyline class="land-draft" points="${pts(d)}"/>`;
    if (TR.draft) html += TR.draft.map((p, i) => dot(p, i ? "" : " data-first", !i)).join("");
  }
  el.innerHTML = `<svg class="landsvg" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true"><defs><marker id="trarrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 10 5 0 10Z" fill="${pad}"/></marker></defs>${svg}</svg>${html}`;
}

/** Ends the shape being clicked point by point. */
function finishDraft() {
  const d = TR.draft;
  TR.draft = null;
  if (d && d.length >= fewest(TR.tool)) return addLand(TR.tool, d);
  drawBar();
  drawLand();
}

/** The pointer while heights are being drawn: strokes, shapes clicked point by point, and points picked or moved. */
function wireLand() {
  const box = $("mbox");
  let drag = null;
  box.addEventListener(
    "pointerdown",
    (e) => {
      if (!drawingLand() || e.button !== 0) return;
      e.stopImmediatePropagation();
      e.preventDefault();
      const tp = e.target.closest("[data-tp]"),
        it = e.target.closest("[data-tr]");
      drag = { x: e.clientX, y: e.clientY, tp: tp ? +tp.dataset.tp : null, it: it ? +it.dataset.tr : null, first: !!e.target.closest("[data-first]"), pts: [spot(e)], moved: false, was: JSON.stringify(TR.own), sl: box.scrollLeft, st: box.scrollTop };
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
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < 5) return;
      drag.moved = true;
      const p = spot(e);
      if (drag.tp != null) {
        if (!TR.own) TR.own = JSON.parse(JSON.stringify(DEFAULT_TERRAIN));
        TR.own[TR.sel].p[drag.tp] = p.map((v) => +v.toFixed(4));
      } else if (TR.tool === "sel") {
        // (the map itself can still be moved around)
        box.scrollLeft = drag.sl - dx;
        box.scrollTop = drag.st - dy;
        return;
      } else if (twoPoints(TR.tool)) drag.pts = [drag.pts[0], p];
      else {
        const last = drag.pts[drag.pts.length - 1];
        if (Math.hypot(p[0] - last[0], p[1] - last[1]) > 0.0015) drag.pts.push(p);
      }
      drawLand(drag.pts);
    },
    true
  );
  const end = (e) => {
    const d = drag;
    drag = null;
    if (!d) return;
    e.stopImmediatePropagation();
    if (!drawingLand()) return;
    const k = TR.tool;
    if (e.type === "pointercancel") {
      TR.own = JSON.parse(d.was);
      return drawLand();
    }
    if (d.tp != null && d.moved) {
      // (already in place: only the way back is missing)
      const now = TR.own;
      TR.own = JSON.parse(d.was);
      return changeLand(() => (TR.own = now));
    }
    if (d.tp != null) TR.pt = TR.pt === d.tp ? null : d.tp;
    else if (k === "sel") {
      if (d.moved) return;
      TR.sel = d.it === TR.sel ? null : d.it;
      TR.pt = null;
    } else if (d.moved) {
      TR.draft = null;
      if (twoPoints(k)) return addLand(k, d.pts);
      // (a closed stroke is made simple in two halves, or its ends, at the same place, would leave nothing)
      const half = Math.floor(d.pts.length / 2);
      return addLand(k, k === "wall" ? simplify(d.pts, 0.002) : simplify(d.pts.slice(0, half + 1), 0.002).slice(0, -1).concat(simplify(d.pts.slice(half), 0.002)));
    } else {
      // clicks: one point after another; an area is closed by a click on its first point
      if (d.first && TR.draft && TR.draft.length >= fewest(k)) return finishDraft();
      TR.draft = (TR.draft || []).concat([d.pts[0]]);
      if (twoPoints(k) && TR.draft.length === 2) return finishDraft();
    }
    drawBar();
    drawLand();
  };
  box.addEventListener("pointerup", end, true);
  box.addEventListener("pointercancel", end, true);
  document.addEventListener("keydown", (e) => {
    if (!drawingLand() || e.target.closest("input, select, textarea")) return;
    if (e.key === "Enter" && TR.draft) finishDraft();
    else if (e.key === "Escape" && TR.draft) TACTS.drop();
    else if ((e.key === "Delete" || e.key === "Backspace") && TR.sel != null) TACTS[TR.pt != null ? "cut" : "del"]();
    else if (e.key.toLowerCase() === "z" && (e.ctrlKey || e.metaKey)) TACTS.undo();
    else return;
    e.preventDefault();
  });
}

// ------------------------------------------------------------------ the editor's rows

const landName = (x) => put(X().trItem[x.k === "wall" && x.h == null ? "wallNo" : x.k], { h: x.h != null ? fmtNum(x.h, 1) : "" });

function landBar() {
  const t = X();
  const hex = { sel: "#fff", area: "#e2e05a", wall: "#ff7045", climb: "#ffffff", jump: KINDS_MAP.jumppad.color };
  const any = terrainNow().length > 0;
  const btn = (act, label, on, cls) => `<button class="small${cls || ""}" data-t2="${act}"${on ? "" : " disabled"}>${label}</button>`;
  let html = `<div class="mrow mkinds"><span class="m">${t.trTitle}:</span>${Object.keys(t.trTools)
    .map((k) => `<button class="kbtn${TR.tool === k ? " on" : ""}" data-t2="tool" data-k="${k}" style="--c:${hex[k]}" aria-pressed="${TR.tool === k}">${k === "sel" ? "" : "✎ "}${t.trTools[k]}</button>`)
    .join("")}${btn("copy", t.trCopy, any)}</div>`;
  if (!TR.tool) return html;
  const x = TR.sel != null ? terrainNow()[TR.sel] : null;
  const k = x ? x.k : TR.tool;
  html += `<div class="mrow landrow">`;
  if (x) html += `<b>${esc(landName(x))}</b>`;
  if (k === "area" || k === "wall") {
    const h = x ? x.h : k === "wall" && TR.never ? null : TR.h;
    html += `<label class="wnum"><span>${t.trH}</span><input type="number" step="0.5" min="${k === "area" ? -50 : 0.5}" max="100" value="${h ?? ""}" data-tf="h"${h == null ? " disabled" : ""}></label>`;
    if (k === "wall") html += `<label class="check mini"><input type="checkbox" data-tf="never"${h == null ? " checked" : ""}><span>${t.trNever}</span></label>`;
  }
  if (TR.tool !== "sel") html += `<label class="check mini" title="${esc(t.trMirrorTip)}"><input type="checkbox" data-tf="mirror"${TR.mirror ? " checked" : ""}><span>${t.trMirror}</span></label>`;
  if (TR.draft) html += btn("finish", "✓ " + t.trFinish, TR.draft.length >= fewest(TR.tool)) + btn("drop", t.trCancel, true);
  if (x && TR.pt != null) html += btn("cut", t.trDelPt, x.p.length > fewest(x.k) && !twoPoints(x.k));
  if (x) html += btn("del", t.trDel, true, " danger");
  return html + `<span class="sp"></span>${btn("undo", t.trUndo, TR.past.length || TR.draft)}${btn("clear", t.trClear, any)}</div>`;
}
/** The fields of those rows. */
function wireLandBar() {
  $("mbar")
    .querySelectorAll("[data-tf]")
    .forEach((el) => {
      el.onchange = () => {
        const f = el.dataset.tf;
        const i = TR.sel;
        if (f === "mirror") return void (TR.mirror = el.checked);
        const wall = Math.max(Math.abs(f === "h" ? +el.value || 0 : TR.h), 0.5);
        if (i != null) return changeLand((own) => (own[i].h = f === "never" ? (el.checked ? null : wall) : own[i].k === "wall" ? wall : clamp(+el.value || 0, -50, 100)));
        if (f === "never") TR.never = el.checked;
        else TR.h = clamp(+el.value || 0, -50, 100);
        drawBar();
      };
    });
}

const TACTS = {
  tool: (d) => {
    TR.tool = TR.tool === d.k ? null : d.k;
    TR.sel = TR.pt = TR.draft = null;
    RT.lane = null;
    M.sel = null;
    drawAll();
  },
  finish: finishDraft,
  drop: () => {
    TR.draft = null;
    drawBar();
    drawLand();
  },
  undo: () => {
    if (TR.draft) {
      TR.draft = TR.draft.length > 1 ? TR.draft.slice(0, -1) : null;
      drawBar();
      return drawLand();
    }
    if (!TR.past.length) return;
    TR.own = JSON.parse(TR.past.pop());
    TR.sel = TR.pt = null;
    landChanged();
  },
  del: () => {
    const i = TR.sel;
    TR.sel = TR.pt = null;
    if (i != null) changeLand((own) => own.splice(i, 1));
  },
  cut: () => {
    const [i, p] = [TR.sel, TR.pt];
    const x = i != null && terrainNow()[i];
    if (!x || p == null || twoPoints(x.k) || x.p.length <= fewest(x.k)) return;
    TR.pt = null;
    changeLand((own) => own[i].p.splice(p, 1));
  },
  clear: () => {
    if (!confirm(X().trClearAsk)) return;
    TR.sel = TR.pt = null;
    changeLand(() => (TR.own = []));
  },
  copy: () => {
    const text = JSON.stringify({ terrain: terrainNow(), ...(Object.keys(TR.up).length ? { up: TR.up } : {}) });
    const done = () => (typeof toast === "function" ? toast(X().trCopied) : alert(X().trCopied));
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, () => prompt(X().trCopy, text));
    else prompt(X().trCopy, text);
  },
  show: () => {
    TR.show = !TR.show;
    saveMap();
    drawBar();
    drawLand();
  },
};
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-t2]");
  if (b && !b.disabled && TACTS[b.dataset.t2]) TACTS[b.dataset.t2](b.dataset);
});
wireLand();
