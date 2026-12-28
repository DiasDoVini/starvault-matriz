// The range view of the map page: heroes on the map with how far their attacks reach and the ground their abilities
// cover, in metres (range-data.js). A shot is a line, an area a circle, a rectangle or a cone; an ability that is
// thrown lands where the hero aims, as far as its range allows.
"use strict";

const RTEXT = {
  pt: {
    modeRange: "Alcance",
    rangeHint: "Arraste o balão do herói para movê-lo e a mira (⊕) para apontar. O que é lançado cai na mira, até o alcance máximo; o círculo tracejado é até onde dá para lançar. Passe o mouse num ataque da lista para destacá-lo; clique para ver só ele.",
    addHero: "＋ Colocar herói…",
    skillLv: "Nível das habilidades",
    clearRange: "Limpar",
    removeHero: "Tirar do mapa",
    changeHero: "Herói",
    noHeroes: "Escolha um herói na barra para colocá-lo no mapa.",
    heroesOnMap: "No mapa",
    aimTip: "Mira: arraste para apontar",
    attacksShow: "Ataques",
    soloOn: "Ver só este no mapa",
    soloOff: "Ver todos de novo",
    shapeNames: { line: "linha", circle: "círculo", ring: "anel", rect: "retângulo", cone: "cone", swell: "onda" },
    reachN: "alcance {n} m",
    farN: "distância depende do jogador",
    noneN: "sem área própria",
    meleeN: "corpo a corpo: vai até onde o braço alcança",
    lenFrom: "{n} m a partir de onde é colocada",
    radiusN: "raio {n} m",
    sizeN: "{l} × {w} m",
    widthN: "{n} m de largura",
    angleN: "abertura de {n}°",
    splashN: "explosão de {n} m",
    throwN: "cai a até {n} m do herói",
    jumpN: "pulo de até {n} m",
    placeN: "colocada a até {n} m",
    throwAny: "cai na mira",
    aroundMe: "em volta do herói",
    fromMe: "à frente do herói",
    unknownN: "tamanho variável",
    openN: "vai para a frente e abre de {a} para {b} m",
    mastR: "Maestrias",
    mastHint: "Uma por par. “↔” muda o alcance ou a área no mapa.",
    mastDraws: "Muda o desenho no mapa.",
    mastPlain: "Não muda alcance nem área.",
    noData: "Sem medidas para este herói ainda.",
    scaleNote: "Escala: a imagem tem cerca de {w} × {h} m. “≈” é uma distância aproximada. Paredes e altura não entram na conta.",
  },
  en: {
    modeRange: "Range",
    rangeHint: "Drag the hero's balloon to move it and the sight (⊕) to aim. What is thrown lands on the sight, as far as its range allows; the dashed circle is how far it can be thrown. Hover over an attack in the list to make it stand out; click to see only that one.",
    addHero: "＋ Place a hero…",
    skillLv: "Ability level",
    clearRange: "Clear",
    removeHero: "Take off the map",
    changeHero: "Hero",
    noHeroes: "Pick a hero in the bar to place it on the map.",
    heroesOnMap: "On the map",
    aimTip: "Sight: drag to aim",
    attacksShow: "Attacks",
    soloOn: "Show only this one on the map",
    soloOff: "Show all again",
    shapeNames: { line: "line", circle: "circle", ring: "ring", rect: "rectangle", cone: "cone", swell: "wave" },
    reachN: "range {n} m",
    farN: "distance depends on the player",
    noneN: "no area of its own",
    meleeN: "melee: as far as the arm reaches",
    lenFrom: "{n} m from where it is placed",
    radiusN: "radius {n} m",
    sizeN: "{l} × {w} m",
    widthN: "{n} m wide",
    angleN: "{n}° wide",
    splashN: "{n} m blast",
    throwN: "lands up to {n} m from the hero",
    jumpN: "a jump of up to {n} m",
    placeN: "placed up to {n} m away",
    throwAny: "lands on the sight",
    aroundMe: "around the hero",
    fromMe: "ahead of the hero",
    unknownN: "size varies",
    openN: "goes forward and opens from {a} to {b} m",
    mastR: "Masteries",
    mastHint: "One per pair. “↔” changes the range or the area on the map.",
    mastDraws: "Changes the drawing on the map.",
    mastPlain: "Doesn't change range or area.",
    noData: "No sizes for this hero yet.",
    scaleNote: "Scale: the picture is about {w} × {h} m. “≈” is an approximate distance. Walls and height are not counted.",
  },
};
Object.assign(WTEXT.pt, RTEXT.pt);
Object.assign(WTEXT.en, RTEXT.en);

const RD = window.SV_RANGES || { scale: null, heroes: {}, mast: {} };
/** solo: the one attack shown of the selected hero (its place in the list), or null for all of them. */
const RG = { on: false, list: [], sel: 0, sl: 3, hide: [], solo: null };

const rAt = (v) => (v == null ? null : Array.isArray(v) ? v[RG.sl - 1] : v);
/** An attack's name: a form of the primary has its own here, an ability the one it has in the rest of the site. */
const rName = (hero, a) => nm(a.name || W.heroes[hero].skills[a.slot - 1].name);
const noMast = () => [null, null, null];
const okMast = (m) => noMast().map((_, i) => (Array.isArray(m) && (m[i] === 0 || m[i] === 1) ? m[i] : null));
const rMast = (hero, tier, side) => (RD.mast[hero] || {})[`${tier}-${side}`] || [];
const reshapes = (c) => !!(c.add || c.mul || c.set);

/** The hero's attacks with the picked masteries on them; `by` = the masteries that touch each one. */
function rAttacks(p) {
  const list = (RD.heroes[p.hero] || []).map((a) => ({ ...a, by: [] }));
  const picked = p.mast.flatMap((side, tier) => (side == null ? [] : rMast(p.hero, tier, side).map((c) => ({ c, m: HERO[p.hero].masteries[tier][side] }))));
  const each = (v, f) => (Array.isArray(v) ? v.map(f) : f(v));
  // what replaces a size goes first, then what adds to it, then what multiplies it
  for (const { c } of picked)
    for (const [k, v] of Object.entries(c.set || {})) {
      if (v === null) delete list[c.i][k];
      else list[c.i][k] = v;
    }
  for (const { c } of picked) for (const [k, v] of Object.entries(c.add || {})) if (list[c.i][k] != null) list[c.i][k] = each(list[c.i][k], (x) => x + v);
  for (const { c } of picked) for (const [k, v] of Object.entries(c.mul || {})) if (list[c.i][k] != null) list[c.i][k] = each(list[c.i][k], (x) => x * v);
  // (a mastery that only resizes something this attack doesn't have now isn't at work on it)
  for (const { c, m } of picked) if (c.set || !reshapes(c) || Object.keys({ ...c.add, ...c.mul }).some((k) => list[c.i][k] != null)) list[c.i].by.push(m);
  return list;
}

const rHeroes = () => HEROES.filter((h) => (RD.heroes[h.key] || []).length);
/** Metres across and down the whole picture. */
const rScale = () => RD.scale || { w: 400, h: 400 };

function loadRange() {
  try {
    const s = JSON.parse(localStorage.getItem("sv_range") || "null");
    if (!s) return;
    const ok = (p) => Array.isArray(p) && p.length === 2 && p.every((v) => isFinite(+v));
    RG.list = (Array.isArray(s.list) ? s.list : []).filter((p) => p && HERO[p.hero] && !unitOf(HERO[p.hero]) && ok(p.at) && ok(p.aim)).slice(0, 10).map((p) => ({ hero: p.hero, at: p.at.map((v) => clamp(+v, 0, 1)), aim: p.aim.map((v) => clamp(+v, 0, 1)), mast: okMast(p.mast) }));
    RG.sel = clamp(+s.sel || 0, 0, Math.max(RG.list.length - 1, 0));
    RG.sl = clamp(+s.sl || 3, 1, 5);
    RG.hide = (Array.isArray(s.hide) ? s.hide : []).filter((k) => [0, 1, 2, 3].includes(k));
    RG.on = !!s.on && !PL.on;
  } catch (e) {}
}
const saveRange = () => localStorage.setItem("sv_range", JSON.stringify({ v: 1, on: RG.on, list: RG.list, sel: RG.sel, sl: RG.sl, hide: RG.hide }));

// ------------------------------------------------------------------ the drawing

function rangeLayer() {
  let el = $("rlayer");
  if (!el) {
    el = document.createElement("div");
    el.id = "rlayer";
    el.className = "rlayer";
    $("min").appendChild(el);
  }
  return el;
}

/** The picture's units (1000 across) in one pixel of the screen: what must not grow with the zoom is sized by it. */
const perPx = () => 1000 / ($("min").clientWidth || 700);
/** Pixels between the lines of the attacks, which run side by side. */
const LANE = 7;
const TAGS = ["P", "1", "2", "U"];

/**
 * The ground one hero's attacks cover, as SVG in the picture's units (1000 across). Shots that go the same way run side
 * by side, each in its lane, over the areas. `tags` (a list) gets where each attack's label goes.
 */
function areasSvg(p, on, tags) {
  const S_ = rScale();
  const kx = 1000 / S_.w,
    ky = 1000 / S_.h;
  const hx = p.at[0] * 1000,
    hy = p.at[1] * 1000;
  // the aim: direction and distance in metres
  const dx = (p.aim[0] - p.at[0]) * S_.w,
    dy = (p.aim[1] - p.at[1]) * S_.h;
  const aimD = Math.hypot(dx, dy);
  const u = aimD > 1e-6 ? [dx / aimD, dy / aimD] : [1, 0];
  const v = [-u[1], u[0]];
  // a point d metres ahead and s metres to the side, in the picture's units
  const pt = (d, s) => [hx + (u[0] * d + v[0] * s) * kx, hy + (u[1] * d + v[1] * s) * ky];
  const xy = (q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`;
  const ell = (c, r, cls, col) => `<ellipse class="${cls}" cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="${(r * kx).toFixed(1)}" ry="${(r * ky).toFixed(1)}" style="--c:${col}"/>`;
  const poly = (pts, cls, col) => `<polygon class="${cls}" points="${pts.map(xy).join(" ")}" style="--c:${col}"/>`;
  const seg = (a, b, cls, col) => `<line class="${cls}" x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" style="--c:${col}"/>`;
  // the same, moved px pixels to the side: an attack's lane
  const U = perPx();
  const off = (q, px) => [q[0] + v[0] * px * U, q[1] + v[1] * px * U];
  const rect = (d0, d1, half, cls, col, px = 0) => poly([pt(d0, -half), pt(d1, -half), pt(d1, half), pt(d0, half)].map((q) => off(q, px)), cls, col);
  const k = on ? " on" : "";
  let back = "",
    front = "";
  // the bigger areas first, so that a small one is never covered; the lines on top of them
  const size = (a) => (a.shape === "rect" ? Math.min(rAt(a.length), rAt(a.width)) : a.open ? a.open[1] / 2 : (rAt(a.radius) || 0) * (a.far || 1));
  const all = rAttacks(p);
  const solo = on && !!all[RG.solo];
  all.forEach((a, i) => (a.i = i));
  const list = (solo ? [all[RG.solo]] : all.filter((a) => !RG.hide.includes(a.slot))).slice().sort((a, b) => size(b) - size(a));
  // where a thrown one lands
  const landing = (a) => (rAt(a.reach) == null ? aimD : Math.min(aimD, rAt(a.reach)));
  // the longest line goes in the middle and the shorter ones outwards, so that a label beside its end crosses no other
  const lineLen = (a) => (a.from === "land" ? landing(a) + rAt(a.length) : (rAt(a.reach) ?? aimD));
  const lanes = [];
  list
    .filter((a) => a.shape === "line")
    .sort((a, b) => lineLen(b) - lineLen(a) || a.i - b.i)
    .forEach((a, n) => (n % 2 ? lanes.push(a) : lanes.unshift(a)));
  const isThrown = (a) => a.anchor === "aim" || a.anchor === "impact";
  // another hero's thrown ones get one path, to the farthest
  const farthest = Math.max(0, ...list.filter((a) => isThrown(a) && a.shape !== "none").map(landing));
  if (!on && farthest > 0.5) back += seg([hx, hy], pt(farthest, 0), "rpath", "#fff");
  // ranges of the same length are the same circle: they share it, a dash of each colour in turn
  const reaches = list.filter((a) => isThrown(a) && rAt(a.reach) != null);
  const DASH = 17;
  const reachCircle = (a) => {
    const same = reaches.filter((b) => Math.abs(rAt(b.reach) - rAt(a.reach)) < 0.5).sort((x, y) => x.i - y.i);
    return ell([hx, hy], rAt(a.reach), "rreach" + k, (a.color || SLOT_HEX[a.slot]) + (same.length > 1 ? `;stroke-dasharray:6 ${DASH * same.length - 6};stroke-dashoffset:${-DASH * same.indexOf(a)}` : ""));
  };
  // dir: the way the label stands off its point
  const tag = (a, q, text, dir) => tags && tags.push({ i: a.i, at: q, dir, text: TAGS[a.slot] + (text ? " · " + text : ""), col: a.color || SLOT_HEX[a.slot] });
  for (const a of list) {
    const col = a.color || SLOT_HEX[a.slot];
    const reach = rAt(a.reach);
    const r = rAt(a.radius);
    let out = "";
    // where a thrown area lands: on the sight, as far as the range goes
    const thrown = isThrown(a);
    const land = thrown ? landing(a) : 0;
    if (thrown && reach != null && on) out += reachCircle(a);
    if (thrown && solo && land > 0.5) out += seg([hx, hy], pt(land, 0), "rpath" + k, col);
    switch (a.shape) {
      case "line": {
        // from the hero, or from where it was placed; with no known distance, up to the sight
        const d0 = a.from === "land" ? land : 0;
        const d1 = a.from === "land" ? land + rAt(a.length) : reach == null ? aimD : reach;
        const w = rAt(a.width),
          far = reach == null ? " far" : "";
        const px = (lanes.indexOf(a) - (lanes.length - 1) / 2) * (on ? LANE : 5);
        // (a width too thin to see at this zoom is a line like the others)
        const wide = w && (w * kx) / U > 5;
        out += wide ? rect(d0, d1, w / 2, "rarea" + k + far, col, px) : seg(off(pt(d0, 0), px), off(pt(d1, 0), px), "rline" + k + far, col);
        tag(a, off(pt(d1, 0), px), `${fmtNum(d1 - d0, d1 - d0 < 10 ? 1 : 0)} m`, lanes.every((b) => lineLen(b) <= d1) ? u : px < 0 ? [-v[0], -v[1]] : v);
        // the blast, where the shot meets the sight
        if (rAt(a.splash)) out += ell(pt(Math.min(aimD, d1), 0), rAt(a.splash), "rarea" + k, col);
        break;
      }
      case "circle":
      case "ring":
        if (r) out += ell(pt(land, 0), r, (a.shape === "ring" ? "rring" : "rarea") + k, col);
        // the part with full damage; the longer sword after a Dash
        if (a.inner) out += ell(pt(land, 0), a.inner, "rarea" + k, col);
        if (a.radius2) out += ell(pt(land, 0), a.radius2, "rreach" + k, col);
        if (r) tag(a, pt(land, r));
        break;
      case "rect": {
        const L = rAt(a.length),
          W = rAt(a.width);
        if (!L || !W) break;
        // from the hero (or the landing spot) forward, or centred on the landing spot
        const c = thrown ? land : 0;
        const [d0, d1] = a.from === "center" ? [c - L / 2, c + L / 2] : [c, c + L];
        out += rect(d0, d1, W / 2, "rarea" + k, col);
        tag(a, pt((d0 + d1) / 2, W / 2));
        break;
      }
      case "cone": {
        const R = r || reach,
          ang = ((rAt(a.angle) || 60) * Math.PI) / 180;
        if (!R) break;
        const fan = (d) => {
          const pts = [[hx, hy]];
          for (let i = 0; i <= 16; i++) {
            const th = -ang / 2 + (ang * i) / 16;
            pts.push(pt(d * Math.cos(th), d * Math.sin(th)));
          }
          return pts;
        };
        // beyond the damage: how far its effect still goes
        if (a.far) out += poly(fan(R * a.far), "rfar" + k, col);
        out += poly(fan(R), "rarea" + k, col);
        tag(a, pt(R * Math.cos(ang / 2), R * Math.sin(ang / 2)));
        break;
      }
      case "swell": {
        // goes forward and opens on the way
        const L = rAt(a.length),
          [w0, w1] = a.open;
        out += poly([pt(0, -w0 / 2), pt(L, -w1 / 2), pt(L, w1 / 2), pt(0, w0 / 2)], "rarea" + k, col);
        tag(a, pt(L, w1 / 2));
        break;
      }
    }
    if (out) out = `<g class="ra"${on ? ` data-i="${a.i}"` : ""}>${out}</g>`;
    if (a.shape === "line") front += out;
    else back += out;
  }
  // the sight: a thin line from the hero
  if (on) back += `<line class="raimline" x1="${hx.toFixed(1)}" y1="${hy.toFixed(1)}" x2="${(p.aim[0] * 1000).toFixed(1)}" y2="${(p.aim[1] * 1000).toFixed(1)}"/>`;
  return back + front;
}

/** The labels of the selected hero's attacks, each beside its own drawing and off the others, the hero and the sight. */
function tagsHtml(p, tags) {
  const U = perPx(),
    H = 18;
  const at = (q) => [q[0] / U, q[1] / U];
  const [ax, ay] = at([p.at[0] * 1000, p.at[1] * 1000]),
    [sx, sy] = at([p.aim[0] * 1000, p.aim[1] * 1000]);
  // boxes already taken, in pixels: [left, top, right, bottom]
  const taken = [
    [ax - 20, ay - 48, ax + 20, ay + 5],
    [sx - 15, sy - 15, sx + 15, sy + 15],
  ];
  const free = (b) => taken.every((c) => b[2] <= c[0] || b[0] >= c[2] || b[3] <= c[1] || b[1] >= c[3]);
  const side = 1000 / U;
  return tags
    .sort((a, b) => a.i - b.i)
    .map((g) => {
      const w = 16 + g.text.length * 7;
      const out = g.dir ? (Math.abs(g.dir[0]) * w + Math.abs(g.dir[1]) * H) / 2 + 5 : 0;
      // (kept inside the picture)
      const q = at(g.at).map((x, k) => clamp(x + (g.dir ? g.dir[k] * out : 0), (k ? H : w) / 2 + 2, side - (k ? H : w) / 2 - 2));
      let best = null;
      for (let d = 0; !best && d <= 140; d += 10)
        for (let s = 0; !best && s < (d ? 12 : 1); s++) {
          const x = q[0] + d * Math.cos((s * Math.PI) / 6),
            y = q[1] + d * Math.sin((s * Math.PI) / 6);
          const b = [x - w / 2, y - H / 2, x + w / 2, y + H / 2];
          if (free(b) && b[0] >= 0 && b[1] >= 0 && b[2] <= side && b[3] <= side) best = { x, y, b };
        }
      if (!best) return "";
      taken.push(best.b);
      return `<span class="rtag" data-i="${g.i}" style="left:${((best.x / side) * 100).toFixed(3)}%;top:${((best.y / side) * 100).toFixed(3)}%;--c:${g.col}">${esc(g.text)}</span>`;
    })
    .join("");
}

function pinHtml(p, i) {
  const h = HERO[p.hero];
  const on = i === RG.sel;
  let html = `<div class="rpin${on ? " on" : ""}" data-rp="${i}" style="left:${p.at[0] * 100}%;top:${p.at[1] * 100}%" title="${esc(nm(h.name))}"><img src="${h.portrait}" alt="" draggable="false"></div>`;
  if (on) html += `<div class="raim" data-ra="${i}" style="left:${p.aim[0] * 100}%;top:${p.aim[1] * 100}%" title="${X().aimTip}"></div>`;
  return html;
}

function drawRange() {
  const el = rangeLayer();
  el.hidden = !RG.on;
  el.closest(".mwrap").classList.toggle("planning", RG.on || PL.on);
  if (!RG.on) return void (el.innerHTML = "");
  const sel = RG.list[RG.sel],
    tags = [];
  const svg = RG.list.map((p, i) => (i === RG.sel ? "" : areasSvg(p, false))).join("") + (sel ? areasSvg(sel, true, tags) : "");
  el.innerHTML = `<svg class="rareas" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">${svg}</svg>` + (sel ? tagsHtml(sel, tags) : "") + RG.list.map(pinHtml).join("");
}

// ------------------------------------------------------------------ the bar and the side box

function drawRangeBar() {
  const t = X();
  let html = `<div class="mrow"><select class="rsel" data-r="add" aria-label="${t.addHero}"><option value="">${t.addHero}</option>${rHeroes()
    .map((h) => `<option value="${h.key}">${esc(nm(h.name))}</option>`)
    .join("")}</select><span class="m">${t.skillLv}:</span><span class="seg">${[1, 2, 3, 4, 5].map((n) => `<button class="${RG.sl === n ? "on" : ""}" data-r="sl" data-k="${n}">${n}</button>`).join("")}</span><span class="sp"></span><button class="small" data-r="clear"${RG.list.length ? "" : " disabled"}>${t.clearRange}</button>${RG.list.length ? videoBtn("range") : ""}</div>`;
  html += `<div class="mrow mkinds"><span class="m">${t.attacksShow}:</span>${[0, 1, 2, 3]
    .map((s) => `<button class="kbtn${RG.hide.includes(s) ? "" : " on"}" data-r="hide" data-k="${s}" style="--c:${SLOT_HEX[s]}" aria-pressed="${!RG.hide.includes(s)}">${t.slotNames[s]}</button>`)
    .join("")}</div>`;
  return html;
}

/** What one attack covers, in words. */
function atkDesc(a) {
  const t = X();
  const f = (x) => fmtNum(x, x < 10 ? 1 : 0);
  const reach = rAt(a.reach),
    thrown = a.anchor === "aim" || a.anchor === "impact";
  const about = (text) => (a.est ? "≈ " : "") + text;
  const note = a.note ? [nm(a.note)] : [];
  if (a.shape === "none" || a.shape === "melee") return [a.shape === "none" ? t.noneN : t.meleeN, ...note].join(" · ");
  const parts = [t.shapeNames[a.shape]];
  if (a.mark) return [...parts, ...note].join(" · ");
  if (a.shape === "swell") return [...parts, about(put(t.reachN, { n: f(rAt(a.length)) })), put(t.openN, { a: f(a.open[0]), b: f(a.open[1]) }), ...note].join(" · ");
  if (a.from === "land") parts.push(put(t.lenFrom, { n: f(rAt(a.length)) }), put(t.placeN, { n: f(reach) }));
  else if (a.shape === "line") parts.push(reach == null ? t.farN : about(put(t.reachN, { n: f(reach) })));
  if (a.shape === "circle" || a.shape === "ring" || a.shape === "cone") parts.push(rAt(a.radius) ? put(t.radiusN, { n: f(rAt(a.radius)) }) : a.shape === "cone" && reach ? put(t.reachN, { n: f(reach) }) : t.unknownN);
  if (a.shape === "rect") parts.push(rAt(a.length) && rAt(a.width) ? put(t.sizeN, { l: f(rAt(a.length)), w: f(rAt(a.width)) }) : t.unknownN);
  if (a.shape === "cone" && rAt(a.angle)) parts.push(put(t.angleN, { n: f(rAt(a.angle)) }));
  if (a.shape === "line" && rAt(a.width)) parts.push(put(t.widthN, { n: f(rAt(a.width)) }));
  if (rAt(a.splash)) parts.push(put(t.splashN, { n: f(rAt(a.splash)) }));
  if (a.shape !== "line") parts.push(thrown ? (reach == null ? t.throwAny : about(put(a.jump ? t.jumpN : t.throwN, { n: f(reach) }))) : a.shape === "circle" || a.shape === "ring" ? t.aroundMe : t.fromMe);
  return [...parts, ...note].join(" · ");
}

/** The hero's three pairs of masteries: one of each can be on. */
function mastPick(p) {
  const t = X();
  const pairs = HERO[p.hero].masteries.map(
    (pair, tier) =>
      `<div class="rpair"><span class="m">${5 * (tier + 1)}</span>${pair
        .map((m, side) => {
          const on = p.mast[tier] === side,
            draws = rMast(p.hero, tier, side).some(reshapes);
          return `<button class="rmast${on ? " on" : ""}" data-r="mast" data-tier="${tier}" data-k="${side}" aria-pressed="${on}" title="${esc(nm(m.text))} — ${draws ? t.mastDraws : t.mastPlain}">${draws ? `<i>↔</i> ` : ""}${esc(nm(m.name))}</button>`;
        })
        .join("")}</div>`
  );
  return `<h3 class="ph">${t.mastR}</h3><p class="m rnote">${t.mastHint}</p><div class="rmasts">${pairs.join("")}</div>`;
}

function drawRangeSide() {
  const t = X();
  const p = RG.list[RG.sel];
  if (!p) return void ($("mside").innerHTML = `<p class="m">${t.noHeroes}</p>`);
  const h = HERO[p.hero];
  const list = rAttacks(p);
  let html = `<div class="mshead"><img class="rport" src="${h.portrait}" alt=""><div><b>${esc(nm(h.name))}</b><span class="m">${esc(nm(h.role))}</span></div></div>`;
  html += `<label class="mfield"><span>${t.changeHero}</span><select data-r="hero">${rHeroes()
    .map((x) => `<option value="${x.key}"${x.key === p.hero ? " selected" : ""}>${esc(nm(x.name))}</option>`)
    .join("")}</select></label>`;
  html += mastPick(p);
  html += `<h3 class="ph">${t.attacksShow}</h3>`;
  html += list.length
    ? `<ul class="ratks">${list
        .map((a, i) => `<li><button class="${(RG.solo == null ? RG.hide.includes(a.slot) : RG.solo !== i) ? "off" : ""}" data-r="solo" data-k="${i}" aria-pressed="${RG.solo === i}" title="${RG.solo === i ? t.soloOff : t.soloOn}" style="--c:${a.color || SLOT_HEX[a.slot]}"><i></i><span><b>${esc(rName(p.hero, a))}</b><span class="m">${t.slotNames[a.slot]} · ${esc(atkDesc(a))}</span>${a.by.map((m) => `<span class="rby" title="${esc(nm(m.text))}">★ ${esc(nm(m.name))}</span>`).join("")}</span></button></li>`)
        .join("")}</ul>`
    : `<p class="m">${t.noData}</p>`;
  if (RG.list.length > 1)
    html += `<h3 class="ph">${t.heroesOnMap}</h3><div class="rlist">${RG.list
      .map((q, i) => `<button class="rchip${i === RG.sel ? " on" : ""}" data-r="pick" data-k="${i}" title="${esc(nm(HERO[q.hero].name))}"><img src="${HERO[q.hero].portrait}" alt=""></button>`)
      .join("")}</div>`;
  html += `<button class="small danger" data-r="remove">${t.removeHero}</button>`;
  if (RD.scale) html += `<p class="m rnote">${put(t.scaleNote, { w: fmtNum(RD.scale.w, 0), h: fmtNum(RD.scale.h, 0) })}</p>`;
  $("mside").innerHTML = html;
}

// ------------------------------------------------------------------ the pointer and the buttons

/** The pointer on the map: drags a hero (its sight goes along) or its sight; the rest goes on to the map. */
function wireRange() {
  const box = $("mbox");
  let drag = null;
  box.addEventListener(
    "pointerdown",
    (e) => {
      if (!RG.on || e.button !== 0) return;
      const pin = e.target.closest(".rpin"),
        aim = e.target.closest(".raim");
      if (aim) drag = { kind: "aim", i: +aim.dataset.ra };
      else if (pin) drag = { kind: "pin", i: +pin.dataset.rp, x: e.clientX, y: e.clientY, moved: false };
      else return;
      // what is held keeps its distance to the pointer (the balloon is held by the picture, not by its tip)
      const held = RG.list[drag.i][drag.kind === "aim" ? "aim" : "at"],
        q = spot(e);
      drag.off = [held[0] - q[0], held[1] - q[1]];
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
      const p = RG.list[drag.i];
      if (!p) return;
      const q = spot(e).map((v, k) => +clamp(v + drag.off[k], 0, 1).toFixed(4));
      if (drag.kind === "aim") p.aim = q;
      else {
        if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 4) return;
        drag.moved = true;
        const d = [q[0] - p.at[0], q[1] - p.at[1]];
        p.at = q;
        p.aim = p.aim.map((v, k) => +clamp(v + d[k], 0, 1).toFixed(4));
      }
      drawRange();
    },
    true
  );
  const end = (e) => {
    const d = drag;
    drag = null;
    if (!d) return;
    e.stopPropagation();
    if (d.kind === "pin" && !d.moved && RG.sel !== d.i) {
      RG.sel = d.i;
      RG.solo = null;
      drawSide();
    }
    saveRange();
    drawRange();
  };
  box.addEventListener("pointerup", end, true);
  box.addEventListener("pointercancel", end, true);
}

/** A new hero in the middle of what is on screen, aiming a little to the right. */
function addRangeHero(key) {
  const r = $("min").getBoundingClientRect(),
    b = $("mbox").getBoundingClientRect();
  const c = [clamp((b.left + b.width / 2 - r.left) / r.width, 0.05, 0.95), clamp((b.top + b.height / 2 - r.top) / r.height, 0.05, 0.95)];
  const off = (RG.list.length % 5) * 0.012;
  const at = [+(c[0] + off).toFixed(4), +(c[1] + off).toFixed(4)];
  const aim = [+clamp(at[0] + 25 / rScale().w, 0, 1).toFixed(4), at[1]];
  RG.list.push({ hero: key, at, aim, mast: noMast() });
  if (RG.list.length > 10) RG.list.shift();
  RG.sel = RG.list.length - 1;
}

/** The attack under the pointer in the list stands out on the map; the others fade (null = all as they are). */
function focusAttack(i) {
  const el = rangeLayer();
  el.querySelectorAll(".hot").forEach((x) => x.classList.remove("hot"));
  const own = i == null ? [] : el.querySelectorAll(`[data-i="${i}"]`);
  own.forEach((x) => x.classList.add("hot"));
  el.classList.toggle("focus", own.length > 0);
}
for (const [type, on] of [["mouseover", true], ["focusin", true], ["mouseout", false], ["focusout", false]])
  $("mside").addEventListener(type, (e) => {
    const b = e.target.closest(".ratks button");
    if (b) focusAttack(on ? b.dataset.k : null);
  });
// the lanes and the labels are sized in pixels of the screen: the zoom and the window's size redraw them
new ResizeObserver(() => RG.on && drawRange()).observe($("min"));

const RACTS = {
  sl: (d) => (RG.sl = +d.k),
  hide: (d) => {
    const k = +d.k;
    RG.solo = null;
    RG.hide = RG.hide.includes(k) ? RG.hide.filter((x) => x !== k) : [...RG.hide, k];
  },
  clear: () => {
    RG.list = [];
    RG.sel = 0;
    RG.solo = null;
  },
  solo: (d) => (RG.solo = RG.solo === +d.k ? null : +d.k),
  pick: (d) => {
    RG.sel = +d.k;
    RG.solo = null;
  },
  mast: (d) => {
    const m = RG.list[RG.sel].mast;
    m[+d.tier] = m[+d.tier] === +d.k ? null : +d.k;
  },
  remove: () => {
    RG.list.splice(RG.sel, 1);
    RG.sel = clamp(RG.sel, 0, Math.max(RG.list.length - 1, 0));
    RG.solo = null;
  },
};

document.addEventListener("click", (e) => {
  const b = e.target.closest("button[data-r]");
  if (!b || b.disabled || !RACTS[b.dataset.r]) return;
  RACTS[b.dataset.r](b.dataset);
  saveRange();
  drawBar();
  drawSide();
  drawRange();
});
document.addEventListener("change", (e) => {
  const s = e.target.closest("select[data-r]");
  if (!s || !s.value) return;
  RG.solo = null;
  if (s.dataset.r === "add") addRangeHero(s.value);
  else if (s.dataset.r === "hero" && RG.list[RG.sel]) Object.assign(RG.list[RG.sel], { hero: s.value, mast: noMast() });
  saveRange();
  drawBar();
  drawSide();
  drawRange();
});
loadRange();
wireRange();
