// StarVault — Matriz: a página (os números vêm de core.js).
"use strict";

// ------------------------------------------------------------------ page

const $ = (id) => document.getElementById(id);

function tile(hero, mark) {
  const n = esc(nm(hero.name));
  return `<span class="tile${mark && touched(hero.key) ? " ed" : ""}" style="background:${heroColor(hero.key)}" ><img src="${hero.portrait}" alt="${n}" loading="lazy" onerror="this.remove()"><b>${initials(nm(hero.name))}</b></span>`;
}
function cardTile(c) {
  const col = KIND_COLOR[c.kind] || "#888";
  // the card's picture from the game's creator kit; its initials where the kit has none
  if (c.icon) return `<span class="ctile pic" style="border-color:${col}"><img src="${c.icon}" alt="" loading="lazy"></span>`;
  return `<span class="ctile" style="border-color:${col};color:${col};background:${col}22">${initials(nm(c.name))}</span>`;
}
/** The picture of a hero's ability (0–2) from the game's creator kit, or "" where the kit has none. */
function skillIcon(hero, n, cls) {
  const src = hero && hero.icons && hero.icons[n];
  return src ? `<img class="${cls || "kimg"}" src="${src}" alt="" loading="lazy">` : "";
}
function cardTip(c, q) {
  const t = T();
  const vals = c.values[S.lang][q - 1] || [];
  let html = `<b style="color:${KIND_COLOR[c.kind]}">${esc(nm(c.name))}</b> <span class="m">· ${esc(nm(c.kindName))}${c.maxQ > 1 ? ` · ${q}/${c.maxQ} ${t.copies}` : ""}${c.shop && c.price ? ` · ${fmtInt(c.price)} ${t.credits}` : ""}</span>`;
  const text = c.text[S.lang][q - 1];
  if (text) html += `<br>${esc(text)}`;
  if (vals.length) html += `<br><span class="m">${vals.map(esc).join("<br>")}</span>`;
  if (!c.shop) html += `<br><span class="g">${t.artifact}</span>`;
  return html;
}

function texts() {
  document.documentElement.lang = S.lang === "pt" ? "pt-BR" : "en";
  document.title = T().title;
  document.querySelectorAll("[data-t]").forEach((el) => (el.textContent = T()[el.dataset.t]));
  document.querySelectorAll(".lang button").forEach((b) => b.classList.toggle("on", b.dataset.lang === S.lang));
}

function rerender() {
  save();
  controls();
  draw();
}

function cardList(side) {
  const box = $(side + "_cards");
  const list = S[side];
  const t = T();
  box.innerHTML = "";
  if (!list.length) {
    const p = document.createElement("span");
    p.className = "hint";
    p.textContent = t.noCards;
    box.appendChild(p);
  }
  list.forEach(([k, q], idx) => {
    const c = CARD[k];
    const chip = document.createElement("span");
    chip.className = "chip";
    chip.dataset.tip = "card";
    chip.dataset.key = k;
    chip.dataset.q = q;
    let dots = "";
    if (c.maxQ > 1) {
      dots = '<span class="dots">';
      for (let n = 1; n <= c.maxQ; n++) dots += `<i data-n="${n}" class="${n <= q ? "on" : ""}" style="--c:${KIND_COLOR[c.kind]}"></i>`;
      dots += "</span>";
    }
    chip.innerHTML = `${cardTile(c)}<span class="cname">${esc(nm(c.name))}</span>${dots}<button class="x" title="×">×</button>`;
    chip.querySelectorAll(".dots i").forEach(
      (d) =>
        (d.onclick = () => {
          list[idx][1] = +d.dataset.n;
          rerender();
        })
    );
    chip.querySelector(".x").onclick = () => {
      list.splice(idx, 1);
      rerender();
    };
    box.appendChild(chip);
  });
  const add = document.createElement("button");
  add.className = "small";
  add.textContent = t.addCard;
  add.onclick = () => openPicker(side);
  box.appendChild(add);
}

function openPicker(side) {
  const t = T();
  const dlg = $("picker");
  const taken = new Set(S[side].map(([k]) => k));
  // the tooltip goes inside the dialog while it is open (a modal dialog covers the rest of the page)
  const box = $("tip");
  let q = "";
  const paint = () => {
    let html = `<div class="phead"><input id="pq" placeholder="${t.search}" value="${esc(q)}"><button class="small xbtn" id="pclose" aria-label="${t.close}">✕</button></div><div class="plist">`;
    for (const kind of KIND_ORDER) {
      const list = D.cards.filter((c) => c.kind === kind && !taken.has(c.key) && (!q || nm(c.name).toLowerCase().includes(q)));
      if (!list.length) continue;
      html += `<h3 style="color:${KIND_COLOR[kind]}">${esc(nm(list[0].kindName))}</h3><div class="pgrid">`;
      for (const c of list) html += `<button class="pcard" data-key="${c.key}" data-tip="card" data-q="${c.maxQ}">${cardTile(c)}<span>${esc(nm(c.name))}</span></button>`;
      html += "</div>";
    }
    dlg.innerHTML = html + "</div>";
    dlg.appendChild(box);
    const input = $("pq");
    input.oninput = () => {
      q = input.value.toLowerCase();
      paint();
      const i2 = $("pq");
      i2.focus();
      i2.setSelectionRange(i2.value.length, i2.value.length);
    };
    $("pclose").onclick = () => dlg.close();
    dlg.querySelectorAll(".pcard").forEach(
      (b) =>
        (b.onclick = () => {
          S[side].push([b.dataset.key, 1]);
          dlg.close();
          rerender();
        })
    );
  };
  paint();
  dlg.onmousemove = (e) => tip(e);
  dlg.onmouseleave = () => (box.style.display = "none");
  dlg.onclose = () => {
    box.style.display = "none";
    document.body.appendChild(box);
  };
  dlg.showModal();
  $("pq").focus();
}

function controls() {
  const t = T();
  const fmt = { hp: (v) => v + "%", ahp: (v) => v + "%", dist: (v) => v + " m", min: (v) => v + " min", tier: (v) => t.tierV.replace("{n}", v) };
  for (const k of ["la", "lt", "min", "tier", "sl", "hp", "ahp", "dist"]) {
    const el = $(k);
    el.value = S[k];
    const bar = () => el.style.setProperty("--p", ((el.value - el.min) / (el.max - el.min)) * 100 + "%");
    bar();
    $(k + "_v").textContent = fmt[k] ? fmt[k](S[k]) : S[k];
    el.oninput = () => {
      S[k] = +el.value;
      bar();
      $(k + "_v").textContent = fmt[k] ? fmt[k](S[k]) : S[k];
      save();
      draw();
    };
  }
  for (const [id, k] of [
    ["abil", "abil"],
    ["aAct", "aAct"],
    ["tAct", "tAct"],
    ["tower", "tower"],
  ]) {
    $(id).checked = S[k];
    $(id).onchange = () => {
      S[k] = $(id).checked;
      save();
      draw();
    };
  }
  cardList("ac");
  cardList("tc");
  $("clear").onclick = () => {
    S.ac = [];
    S.tc = [];
    rerender();
  };
  const view = $("view");
  view.innerHTML = "";
  for (const [k, label] of Object.entries(t.views)) {
    const b = document.createElement("button");
    b.textContent = label;
    if (k === "delta" && S.cmp) continue; // the comparison takes the place of the card difference
    b.className = curView() === k ? "on" : "";
    b.onclick = () => {
      S.view = k;
      rerender();
    };
    view.appendChild(b);
  }
  $("abil_wrap").hidden = curView() !== "time";
  // which heroes are rows (attackers) and which are columns (targets)
  for (const [id, key] of [
    ["rosterRows", "hideRows"],
    ["rosterCols", "hideCols"],
  ]) {
    const roster = $(id);
    roster.innerHTML = "";
    for (const h of D.heroes) {
      const b = document.createElement("button");
      const on = !S[key].includes(h.key);
      b.innerHTML = tile(h);
      b.className = on ? "" : "off";
      b.dataset.tip = "name";
      b.dataset.key = h.key;
      b.setAttribute("aria-pressed", on);
      b.setAttribute("aria-label", nm(h.name));
      b.onclick = () => {
        S[key] = S[key].includes(h.key) ? S[key].filter((x) => x !== h.key) : S[key].concat(h.key);
        rerender();
      };
      b.ondblclick = () => {
        S[key] = D.heroes.map((x) => x.key).filter((x) => x !== h.key);
        rerender();
      };
      roster.appendChild(b);
    }
    for (const [label, fn] of [
      [t.all, () => (S[key] = [])],
      [t.none, () => (S[key] = D.heroes.map((h) => h.key))],
    ]) {
      const b = document.createElement("button");
      b.textContent = label;
      b.className = "plain";
      b.onclick = () => {
        fn();
        rerender();
      };
      roster.appendChild(b);
    }
  }
  // row kinds
  const slots = $("slots");
  slots.innerHTML = "";
  t.slots.forEach((label, k) => {
    const l = document.createElement("label");
    l.className = "pill" + (S.slots[k] ? " on" : "");
    l.style.setProperty("--c", SLOT_HEX[k]);
    l.innerHTML = `<input type="checkbox" ${S.slots[k] ? "checked" : ""}><span>${label}</span>`;
    l.querySelector("input").onchange = (e) => {
      S.slots[k] = e.target.checked;
      rerender();
    };
    slots.appendChild(l);
  });
  for (const [label, val] of [
    [t.allRows, [true, true, true, true]],
    [t.primaryOnly, [true, false, false, false]],
  ]) {
    const b = document.createElement("button");
    b.className = "small";
    b.textContent = label;
    b.onclick = () => {
      S.slots = val.slice();
      rerender();
    };
    slots.appendChild(b);
  }
}

let cells = []; // [row][col] details for the tooltip
let cmeta = []; // [row][col] which configuration the cell is of, and what it is compared with
let shown = { rows: [], cols: [], cmp: null };

/** The bar of the comparison: the kept settings (one is the base), the current ones, and what to do with them. */
function cmpBar() {
  const t = T();
  const box = $("cmpbar");
  const info = cmpInfo();
  const load = (x) => {
    Object.assign(S, JSON.parse(JSON.stringify(x)));
    applyEdits();
    badge();
  };
  if (!info) {
    box.innerHTML = `<button class="small" id="cmpStart">⇄ ${t.cmpStart}</button><span class="hint">${t.cmpWhat}</span>`;
    $("cmpStart").onclick = () => {
      S.cmp = { list: [snapshot()], ref: 0 };
      rerender();
    };
    return;
  }
  const { list, n, ref, same } = info;
  let html = "";
  list.forEach((x, k) => {
    const isRef = k === ref;
    html += `<span class="cchip${isRef ? " ref" : ""}" data-k="${k}"${isRef ? "" : ` title="${t.cmpUse}"`}><b>${letter(k)}</b>${isRef ? `<i>${t.base}</i>` : ""}<span>${esc(describe(x, isRef ? null : list[ref]))}</span>`;
    html += `<button data-load="${k}" title="${t.cmpLoad}" aria-label="${t.cmpLoad}">↺</button><button data-drop="${k}" title="${t.cmpDrop}" aria-label="${t.cmpDrop}">×</button></span>`;
  });
  html += `<span class="cchip live"><b>${t.now}</b><span>${same >= 0 ? t.cmpSameAs.replace("{x}", letter(same)) : esc(describe(snapshot(), list[ref]))}</span></span>`;
  if (same < 0 && n < MAX_CFG) html += `<button class="small" id="cmpKeep">${t.cmpKeep}</button>`;
  if (same !== ref) html += `<button class="small" id="cmpSwap">⇄ ${t.cmpSwap}</button>`;
  html += `<button class="small" id="cmpExit">${t.cmpExit}</button>`;
  box.innerHTML = html;
  box.querySelectorAll(".cchip[data-k]").forEach((chip) => {
    const k = +chip.dataset.k;
    chip.onclick = (e) => {
      if (e.target.closest("button")) return;
      S.cmp.ref = k;
      rerender();
    };
    chip.querySelector("[data-load]").onclick = () => {
      load(list[k]);
      rerender();
    };
    chip.querySelector("[data-drop]").onclick = () => {
      list.splice(k, 1);
      if (!list.length) S.cmp = null;
      else S.cmp.ref = ref > k ? ref - 1 : Math.min(ref, list.length - 1);
      rerender();
    };
  });
  if ($("cmpKeep"))
    $("cmpKeep").onclick = () => {
      list.push(snapshot());
      rerender();
    };
  if ($("cmpSwap"))
    $("cmpSwap").onclick = () => {
      // the current settings become the base, and the base's become the current ones
      const base = list[ref];
      if (same >= 0) S.cmp.ref = same;
      else list[ref] = snapshot();
      load(base);
      rerender();
    };
  $("cmpExit").onclick = () => {
    S.cmp = null;
    rerender();
  };
}

/** A cell's value with its unit, for the tooltip. */
function valTxt(c, row) {
  const t = T();
  const [txt] = cellView(c, row);
  if (curView() === "hits") return c.hits == null ? t.noKill : `${txt} ${t.hits}`;
  if (curView() === "time") return c.time && c.time.time != null ? `${txt} s` : txt;
  return txt;
}

/** Phones: one hero against everyone, instead of the whole table. */
const PHONE = matchMedia("(max-width: 860px)");
const FOCUS_HERO = () => (HERO_OK(S.focHero) ? S.focHero : D.heroes[0].key);
const HERO_OK = (k) => D.heroes.some((h) => h.key === k && h.rows.length);
const oneHero = () => PHONE.matches && !S.wholeTable;

/** Runs fn as if only the hero on screen were picked; what the person picked for the whole table stays. */
function asFocus(fn) {
  const was = { hideRows: S.hideRows, hideCols: S.hideCols, slots: S.slots, cmp: S.cmp };
  const others = D.heroes.map((h) => h.key).filter((k) => k !== FOCUS_HERO());
  Object.assign(S, { hideRows: S.focDef ? [] : others, hideCols: S.focDef ? others : [], slots: [true, true, true, true], cmp: null });
  try {
    return fn();
  } finally {
    Object.assign(S, was);
  }
}

function drawFocus() {
  const t = T();
  const hero = D.heroes.find((h) => h.key === FOCUS_HERO());
  const def = !!S.focDef;
  const { lines, cols, meta, hint } = asFocus(matrixModel);
  cmeta = meta;
  cells = meta.map((r) => r.map((m) => m.c));
  shown = { rows: lines, cols: cols.map((c) => c.tgt), cmp: null };
  $("viewHint").textContent = `${t.focHint} ${hint[0].toUpperCase() + hint.slice(1)}.`;
  const cell = (i, j) => {
    const c = i < 0 ? null : lines[i].cells[j];
    return c ? `<td class="c${c.txt.length > 4 ? " small" : ""}" style="background:${c.bg};color:${ink(c.bg)}" data-r="${i}" data-c="${j}">${c.txt}${c.mark ? `<i class="ux">${c.mark}</i>` : ""}</td>` : "<td></td>";
  };
  const badge = (slot) => `<span class="badge" style="border-color:${SLOT_HEX[slot]};color:${SLOT_HEX[slot]};background:${SLOT_HEX[slot]}22">${SLOT_TAG[slot]}</span>`;
  const who = (h) => `<th data-tip="name" data-key="${h.key}"><span>${tile(h, true)}${esc(nm(h.name))}</span></th>`;
  let head, body;
  if (def) {
    const rivals = D.heroes.filter((h) => h.rows.length && !(h.structure && hero.structure));
    const at = (h, slot) => {
      const own = lines.map((l, i) => [l, i]).filter(([l]) => l.hero === h && Math.min(l.row.slot, 3) === slot);
      return (own.find(([l]) => l.row.main) || own[0] || [0, -1])[1];
    };
    head = [0, 1, 2, 3].map((s) => `<th>${badge(s)}<span>${t.focSlots[s]}</span></th>`).join("");
    body = rivals.map((h) => `<tr>${who(h)}${[0, 1, 2, 3].map((s) => cell(at(h, s), 0)).join("")}</tr>`).join("");
  } else {
    head = lines.map((l) => `<th>${badge(Math.min(l.row.slot, 3))}<span>${esc(nm(l.row.name))}</span></th>`).join("");
    body = cols.map((c, j) => `<tr>${who(c.tgt)}${lines.map((l, i) => cell(i, j)).join("")}</tr>`).join("");
  }
  const had = $("fochead").querySelector(".focbar");
  const left = had ? had.scrollLeft : -1;
  $("fochead").innerHTML = `<div class="focbar">${D.heroes.filter((h) => h.rows.length).map((h) => `<button data-foc="${h.key}" class="${h === hero ? "on" : ""}" aria-pressed="${h === hero}" aria-label="${esc(nm(h.name))}">${tile(h, true)}</button>`).join("")}</div>
    <div class="fochd">${tile(hero, true)}<div><b class="dt">${esc(nm(hero.name))}</b><span class="m">${esc(nm(hero.role))}</span></div><div class="seg">${t.focSides.map((x, k) => `<button data-focdef="${k}" class="${!!k === def ? "on" : ""}" aria-pressed="${!!k === def}">${x}</button>`).join("")}</div></div>`;
  $("foc").innerHTML = `<table id="fx"><thead><tr><th style="width:${lines.length > 4 && !def ? 33 : 37}%">${t.focVs[+def]}</th>${head}</tr></thead><tbody>${body}</tbody></table>`;
  const strip = $("fochead").querySelector(".focbar");
  const on = strip.querySelector(".on");
  strip.scrollLeft = left >= 0 ? left : on.offsetLeft - strip.clientWidth / 2;
}

function draw() {
  const t = T();
  document.body.classList.toggle("onehero", oneHero());
  $("mxway").innerHTML = t.ways.map((w, k) => `<button data-mxway="${k}" class="${!!k === !!S.wholeTable ? "on" : ""}" aria-pressed="${!!k === !!S.wholeTable}">${w}</button>`).join("");
  const nc = S.ac.length + S.tc.length;
  $("setsum").textContent = `${t.sumLevel} ${S.la} » ${S.lt} · ${t.sumSkill} ${S.sl} · ${t.sumMinute} ${S.min} · ${nc} ${t.sumCards}`;
  if (oneHero()) {
    $("mx").innerHTML = "";
    return drawFocus();
  }
  $("foc").innerHTML = $("fochead").innerHTML = "";
  const { lines, cols, meta, info, mode, hint } = matrixModel();
  cmeta = meta;
  cells = cmeta.map((r) => r.map((m) => m.c));
  shown = { rows: lines, cols: cols.map((c) => c.tgt), cmp: info };
  $("viewHint").textContent = hint;
  $("avgHint").textContent = t.avgHits;
  cmpBar(); // it names what differs from the base, so it follows every change
  const tagHtml = (g) => `<span class="cfg${g.cls ? " " + g.cls : ""}">${g.text}</span>`;
  let html = `<thead><tr><th class="rowhead corner">${t.attacks}</th>`;
  cols.forEach((c, j) => (html += `<th class="col${c.kind ? " cfgcol" : ""}" data-c="${j}">${c.kind === "delta" ? `<span class="cfg d" title="${t.cmpDiff}: ${c.tag.text}">Δ</span>` : tile(c.tgt, true) + (c.tag ? tagHtml(c.tag) : "")}</th>`));
  html += `<th class="col avgh">${mode === "cols" ? "" : t.avg}</th></tr></thead><tbody>`;
  lines.forEach((line, i) => {
    const { hero, row } = line;
    const col = SLOT_HEX[row.slot];
    html += `<tr class="${line.first ? "first-of-hero" : ""}${mode === "rows" && !line.sub ? " first-of-attack" : ""}${line.kind === "delta" ? " dline" : ""}"><th class="rowhead" data-r="${i}"><div class="rh" style="border-color:${col}">`;
    html += line.first ? tile(hero, true) : `<span class="ghost"></span>`;
    if (line.sub) html += `<span class="badge none"></span><span class="rname sub" title="${esc(line.what)}">${esc(line.what)}</span>`;
    else html += `<span class="badge" style="border-color:${col};color:${col};background:${col}22">${SLOT_TAG[row.slot]}</span><span class="rname" style="color:${col}">${esc(nm(row.name))}</span>`;
    if (line.tag) html += tagHtml(line.tag);
    html += `</div></th>`;
    line.cells.forEach((c, j) => {
      const cls = (c.sub ? " cmp" : "") + (c.txt.length > 4 ? " small" : "");
      html += `<td class="c${cls}" style="background:${c.bg};color:${ink(c.bg)}" data-r="${i}" data-c="${j}">${c.txt}${c.mark ? `<i class="ux">${c.mark}</i>` : ""}${c.sub ? `<small>${c.sub}</small>` : ""}</td>`;
    });
    html += `<td class="avg">${line.avg}</td></tr>`;
  });
  html += `</tbody><tfoot><tr><th class="rowhead">${mode === "rows" ? "" : t.avg}</th>`;
  cols.forEach((c) => (html += `<td class="avg">${c.avg}</td>`));
  html += `<td></td></tr></tfoot>`;
  $("mx").innerHTML = html;
}

function cellTip(i, j) {
  const t = T();
  const { hero, row } = shown.rows[i];
  const tgt = shown.cols[j];
  const m = cmeta[i][j];
  if (m.c.skip) return m.c.immune ? `<b>${esc(nm(hero.name))} · ${esc(nm(row.name))}</b><br><span class="m">${t.spared.replace("{what}", t[m.c.immune])}</span>` : "";
  const info = shown.cmp;
  if (!info) return tipBody(hero, row, tgt, m.c);
  const name = (k) => (k < info.n ? letter(k) : t.now);
  // the detail is of the cell's own configuration; then every configuration side by side
  const body = () => tipBody(hero, row, tgt, m.c);
  let html = m.k < info.n && m.k !== info.same ? withConfig(info.list[m.k], body) : body();
  for (const [k, c] of m.per) {
    const d = k === info.ref ? null : deltaOf(c, m.per.find((x) => x[0] === info.ref)[1], row);
    html += `<br><span class="${k === m.k ? "k" : "m"}">${name(k)}${k === info.ref ? ` (${t.base})` : ""}: ${valTxt(c, row)}${d && d.txt ? ` · ${d.txt}` : ""}</span>`;
  }
  return html;
}

function tipBody(hero, row, tgt, c) {
  const t = T();
  const value = hero.values[row.value];
  const typeName = nm(D.types[value.type].name);
  let html = `<b>${esc(nm(hero.name))} » ${esc(nm(tgt.name))}</b><br><span style="color:${SLOT_HEX[row.slot]}">${t.slots[row.slot]} · ${esc(nm(row.name))}</span> <span class="m">(${typeName})</span><br>`;
  if (curView() === "time") {
    const r = c.time;
    if (r.none) html += `<span class="m">${t.unknownCd}</span><br>`;
    else {
      const every = row.every[S.sl - 1];
      const what = value.perSecond ? t.secs : t.hits;
      if (row.slot > 0) {
        const so = r.sources[0];
        const uses = c.hits == null || !isFinite(c.cap) ? null : Math.ceil(c.hits / c.cap);
        html += r.time != null ? `<span class="g">${fmtNum(r.time, 1)} ${t.sToKill}</span><br>` : `<span class="g">${uses == null ? t.noKill : t.needUses.replace("{n}", uses)}</span><br>`;
        if (so.keeps) html += `<span class="m">${t.keepsOn.replace("{s}", fmtNum(so.every, 2))}</span><br>`;
        else {
          const [n, dt, f] = so.use;
          if (value.during) html += `<span class="m">${t.heldHits.replace("{n}", n).replace("{s}", fmtNum(value.during, 1))}</span><br>`;
          html += `<span class="m">${value.gauge ? t.barUse : t.oneUse}`;
          if (n + f > 1) html += ` · ${t.upTo.replace("{cap}", n + f).replace("{what}", what)}${!value.perSecond && dt > 0 ? ` (${t.oneEvery.replace("{s}", fmtNum(dt, 2))})` : ""}`;
          html += `</span><br>`;
        }
      } else {
        html += r.time != null ? `<span class="g">${fmtNum(r.time, 1)} ${t.sToKill}</span><br>` : `<span class="m">${t.noKillIn} ${D.maxTime} s</span><br>`;
        html +=
          row.stock > 1
            ? `<span class="m">${t.burst.replace("{n}", row.stock).replace("{g}", fmtNum(row.stockEvery || 0, 2)).replace("{e}", fmtNum(every, 2))}</span><br>`
            : `<span class="m">${t.primaryEvery} ${fmtNum(every, 2)} s — ${esc(nm(row.everySource))}</span><br>`;
      }
      for (const { gauge: g } of r.sources) if (g) html += `<span class="m">${t.barTip.replace("{n}", fmtNum(g.more, 1)).replace("{g}", fmtNum(g.gap, 3)).replace("{b}", fmtNum(g.back, 3))}</span><br>`;
      r.sources.forEach((so, k) => {
        if (r.uses[k] > 0) html += `<span class="m">${esc(k === 0 ? nm(row.name) : nm(hero.values[so.value].name))}: ${r.uses[k]}× · ${fmtInt(r.damage[k])} ${t.dmg}</span><br>`;
      });
    }
  }
  const multi = c.counted || !isFinite(c.cap); // the ability lands more than one hit
  const first = row.slot > 0 && !multi ? t.firstUse : t.firstHit;
  html += `${first}: ${fmtInt(c.first)} ${t.of} ${fmtInt(c.pool)} (${c.pool > 0 ? fmtNum((c.first / c.pool) * 100, 1) : 0}%)<br>`;
  if (c.hits == null) html += `<span class="m">${t.noKill}</span>`;
  else {
    const what = row.slot > 0 ? (value.perSecond ? t.seconds : multi ? t.hits : t.uses) : t.hits;
    html += `<span class="g">${c.hits} ${what} ${t.toKill}</span>`;
    if (c.counted)
      html += `<br><span class="m">${t.usesNote.replace("{n}", Math.ceil(c.hits / c.cap)).replace("{cap}", c.cap).replace("{what}", value.perSecond ? t.secs : t.hits)}</span>`;
    else if (row.slot > 0 && !isFinite(c.cap)) html += `<br><span class="m">${t.keepsOn.replace("{s}", fmtNum(lv(value.hitEvery, S.sl) || 0, 2))}</span>`;
  }
  if (curView() === "delta" && c.base) html += `<br><span class="m">${t.withoutCards}: ${c.base.hits == null ? t.noKill : c.base.hits + " " + t.hits}</span>`;
  for (const [n, v] of c.phases) html += `<br><span class="m">${t.phases} ${n}: ${fmtInt(v)}</span>`;
  if (value.bow) html += `<br><span class="m">${fill(t.bowFirst)}</span>`;
  if (value.swing) html += `<br><span class="m">${t.swingFirst}</span>`;
  return html;
}

function tip(e, sheet) {
  const box = $("tip");
  const el = e.target.closest("td.c, th.rowhead, th.col, [data-tip]");
  let html = null;
  if (el) {
    if (el.dataset.tip === "card") html = cardTip(CARD[el.dataset.key], +el.dataset.q || 1);
    else if (el.dataset.tip === "name") {
      const h = D.heroes.find((x) => x.key === el.dataset.key);
      html = `<b>${esc(nm(h.name))}</b><br><span class="m">${esc(nm(h.role))}</span>`;
    }
    else if (el.matches("td.c")) html = cellTip(+el.dataset.r, +el.dataset.c);
    else if (el.matches("th.col") && el.dataset.c != null) {
      const h = shown.cols[+el.dataset.c];
      html = `<b>${esc(nm(h.name))}</b><br><span class="m">${esc(nm(h.role))}</span><br><span class="k">${T().clickEdit}</span>`;
    } else if (el.matches("th.rowhead") && el.dataset.r != null) {
      const { hero, row } = shown.rows[+el.dataset.r];
      const v = hero.values[row.value];
      html = `<b>${esc(nm(hero.name))}</b> <span class="m">· ${esc(nm(hero.role))}</span><br><span style="color:${SLOT_HEX[row.slot]}">${T().slots[row.slot]} · ${esc(nm(row.name))}</span><br><span class="m">${esc(nm(D.types[v.type].name))}</span>`;
      if (e.target.closest(".tile")) html += `<br><span class="k">${T().clickEdit}</span>`;
    }
  }
  if (!html) {
    box.style.display = "none";
    return;
  }
  box.innerHTML = html;
  box.style.display = "block";
  box.classList.toggle("sheet", !!sheet);
  if (sheet) {
    box.style.left = box.style.top = "";
    return;
  }
  const x = Math.min(e.clientX + 14, window.innerWidth - box.offsetWidth - 8);
  const y = Math.min(e.clientY + 14, window.innerHeight - box.offsetHeight - 8);
  box.style.left = x + "px";
  box.style.top = y + "px";
}

// ------------------------------------------------------------------ colors window

function legend() {
  const t = T();
  const c = scaleColors();
  $("legend").innerHTML = `<span>${t.fast}</span><i style="background:linear-gradient(90deg,${c[0]},${c[1]},${c[2]})"></i><span>${t.slow}</span>`;
}

function openColors() {
  const t = T();
  const dlg = $("colors");
  const paint = () => {
    const c = scaleColors();
    let html = `<div class="phead"><b class="dt">${t.colorsTitle}</b><span class="sp"></span><button class="small xbtn" id="cclose" aria-label="${t.close}">✕</button></div><div class="cbody">`;
    html += `<div class="cbar" style="background:linear-gradient(90deg,${c[0]},${c[1]},${c[2]})"></div>`;
    html += `<div class="crow">`;
    [t.strong, t.mid, t.weak].forEach((label, i) => (html += `<label class="cpick"><input type="color" data-i="${i}" value="${c[i]}"><span>${label}</span></label>`));
    html += `</div><div class="crow"><button class="small" id="cinv">⇄ ${t.invert}</button><button class="small" id="creset">${t.reset}</button></div>`;
    html += `<h3>${t.presets}</h3><div class="crow">`;
    PRESETS.forEach((p, i) => (html += `<button class="preset" data-p="${i}"><i style="background:linear-gradient(90deg,${p.c.join(",")})"></i>${esc(p[S.lang])}</button>`));
    dlg.innerHTML = html + "</div></div>";
    const set = (cols) => {
      S.colors = cols;
      save();
      legend();
      draw();
      paint();
    };
    dlg.querySelectorAll("input[type=color]").forEach(
      (inp) =>
        (inp.onchange = () => {
          const cols = scaleColors().slice();
          cols[+inp.dataset.i] = inp.value;
          set(cols);
        })
    );
    dlg.querySelectorAll(".preset").forEach((b) => (b.onclick = () => set(PRESETS[+b.dataset.p].c.slice())));
    $("cinv").onclick = () => set(scaleColors().slice().reverse());
    $("creset").onclick = () => set(null);
    $("cclose").onclick = () => dlg.close();
  };
  paint();
  dlg.showModal();
  dlg.focus();
}

// ------------------------------------------------------------------ base values window

const pathGet = (o, path) => path.split(".").reduce((x, k) => (x == null ? x : x[k]), o);
/** Has this hero anything of its own set: changed values, masteries, abilities left out? */
const touched = (key) => Object.keys(heroEdits(key)).length > 0 || (S.mast[key] || []).some((x) => x != null) || (S.abilOff[key] || []).length > 0;
const editedCount = () =>
  Object.keys(S.edits.rules || {}).length +
  Object.values(S.edits.heroes || {}).reduce((a, h) => a + Object.keys(h).length, 0) +
  Object.values(S.mast).reduce((a, p) => a + p.filter((x) => x != null).length, 0) +
  Object.values(S.abilOff).reduce((a, p) => a + p.length, 0);
const nfmt = (v, d = 4) => (v == null ? "" : String(+v.toFixed(d)));

function badge() {
  const n = editedCount();
  const el = $("edited");
  el.hidden = !n;
  el.textContent = `● ${T().edited} (${n})`;
}

function changed() {
  applyEdits();
  save();
  badge();
  draw();
}

function setRule(k, v) {
  const r = (S.edits.rules = S.edits.rules || {});
  const orig = k === "maxTime" ? ORIG.maxTime : k.startsWith("timed.") ? pathGet(ORIG.rules, k) : k === "bowMax" ? BOW_MAX : ORIG.rules[k];
  if (v == null || !isFinite(v) || Math.abs(v - orig) < 1e-9) delete r[k];
  else r[k] = v;
  if (!Object.keys(r).length) delete S.edits.rules;
  changed();
}

function setHero(n, path, arr) {
  const key = D.heroes[n].key;
  const hs = (S.edits.heroes = S.edits.heroes || {});
  const h = (hs[key] = hs[key] || {});
  const orig = pathGet(ORIG.heroes[n], path);
  if (Array.isArray(arr) ? sameArr(arr, orig) : arr == null || !isFinite(arr) || Math.abs(arr - orig) < 1e-9) delete h[path];
  else h[path] = arr;
  if (!Object.keys(h).length) delete hs[key];
  if (!Object.keys(hs).length) delete S.edits.heroes;
  changed();
}

/** Growth per level of a 33-level line, in % of level 1 (the game's lines are straight). */
function growthOf(arr, fallback) {
  return arr[0] ? ((arr[1] - arr[0]) / arr[0]) * 100 : fallback;
}

/** The base-values window; `solo` = the small one of a single hero (opened from its portrait in the matrix). */
function openValues(start, solo) {
  const t = T();
  const dlg = $(solo ? "hero" : "values");
  const q = (x) => dlg.querySelector(x);
  let sel = start == null ? -1 : start; // -1 = general rules
  const num = (attrs, v, orig) => `<input type="number" step="any" inputmode="decimal" ${attrs} value="${nfmt(v)}" placeholder="?" class="${sameArr([v], [orig]) ? "" : "ed"}" title="${t.base}: ${orig == null ? "?" : nfmt(orig)}">`;
  // a 33-level line: level 1 + growth %
  const lineField = (label, path, cur, orig, fb) =>
    `<div class="fld" data-path="${path}" data-type="line"><span class="fl">${label}</span>${num('data-part="b"', cur[0], orig[0])}<span class="u">${t.atLevel1}</span>${num('data-part="p"', growthOf(cur, fb), growthOf(orig, fb))}<span class="u">${t.growth}</span></div>`;
  // 5 ability levels (or one number when all levels share it)
  const fiveField = (label, path, cur, orig, single) => {
    if (single) return `<div class="fld" data-path="${path}" data-type="all"><span class="fl">${label}</span>${num("", cur[0], orig[0])}</div>`;
    let h = `<div class="fld" data-path="${path}" data-type="five"><span class="fl">${label}<small>${t.perLevel}</small></span><span class="five">`;
    for (let i = 0; i < 5; i++) h += num(`data-i="${i}"`, cur[i], orig[i]);
    return h + "</span></div>";
  };
  // one number
  const oneField = (label, path, cur, orig) => `<div class="fld" data-path="${path}" data-type="one"><span class="fl">${label}</span>${num("", cur, orig)}</div>`;
  // the values as edited, before the masteries change them (those are not edits)
  const ev = (n, path) => {
    const e = heroEdits(D.heroes[n].key)[path];
    return e != null ? e : pathGet(ORIG.heroes[n], path);
  };
  const five = (x) => (Array.isArray(x) ? x : [x, x, x, x, x]);
  const dmgField = (n, vi) => {
    const ov = ORIG.heroes[n].values[vi];
    const path = `values.${vi}.base`;
    const label = ov.perSecond ? t.dmgSec : t.dmgHit;
    if (ov.like != null) return `<p class="hint">${ov.during ? t.heldPrimary : t.likePrimary}</p>`;
    return ov.base.length === 5 ? fiveField(label, path, ev(n, path), ov.base) : lineField(label, path, ev(n, path), ov.base, 7.5);
  };
  // several hits per use: how many and how far apart
  const hitsFields = (n, vi) => {
    const ov = ORIG.heroes[n].values[vi];
    let h = "";
    if (ov.during != null) h += oneField(t.heldFor, `values.${vi}.during`, ev(n, `values.${vi}.during`), ov.during);
    if (ov.hits != null) {
      const path = `values.${vi}.hits`;
      h += Array.isArray(ov.hits) ? fiveField(ov.gauge ? t.barShots : t.hitsPerUse, path, five(ev(n, path)), ov.hits) : oneField(ov.gauge ? t.barShots : t.hitsPerUse, path, ev(n, path), ov.hits);
    }
    if (ov.hitEvery != null) {
      const path = `values.${vi}.hitEvery`;
      const label = ov.sustained ? t.interval : ov.gauge ? t.barEvery : t.hitEveryS;
      h += Array.isArray(ov.hitEvery) ? fiveField(label, path, five(ev(n, path)), ov.hitEvery) : oneField(label, path, ev(n, path), ov.hitEvery);
    }
    return h;
  };
  const durField = (n, vi, ult) => {
    const ov = ORIG.heroes[n].values[vi];
    const path = `values.${vi}.duration`;
    return ov.perSecond && ov.duration ? fiveField(ult ? t.durationUlt : t.durationS, path, ev(n, path), ov.duration) : "";
  };
  // may the primary row use this ability in Time?
  const useField = (n, vi) => {
    const h = D.heroes[n];
    if (!withPrimary(ORIG.heroes[n].values[vi])) return "";
    return `<label class="check mini"><input type="checkbox" data-use="${vi}" ${(S.abilOff[h.key] || []).includes(vi) ? "" : "checked"}><span>${t.withPrimary}</span></label>`;
  };
  const masteryForm = (n) => {
    const h = D.heroes[n];
    if (!h.masteries || !h.masteries.length) return "";
    const pick = S.mast[h.key] || [];
    let html = `<h3>${t.masteries}</h3><p class="hint">${t.masteryHint}</p>`;
    h.masteries.forEach((pair, tier) => {
      const need = 5 * (tier + 1);
      const late = pick[tier] != null && (S.la < need || S.lt < need);
      html += `<div class="mtier"><div class="mlv"><b>${t.mLevel.replace("{n}", need)}</b>${late ? `<span class="warn">${t.mNeeds.replace("{n}", need).replace("{a}", S.la).replace("{d}", S.lt)}</span>` : ""}</div><div class="mpair">`;
      pair.forEach((m, k) => {
        const on = pick[tier] === k;
        let note = m.fx.length ? t.mOn : t.mOff;
        if (m.after) note += " · " + (m.fx.some((f) => f.k === "foe") ? t.mFoe : t.mAfter).replace("{s}", fmtNum(m.after.seconds, 1)).replace("{x}", esc(nm(m.after.ability)));
        html += `<button class="mopt${on ? " on" : ""}${m.fx.length ? "" : " flat"}" data-tier="${tier}" data-k="${k}" aria-pressed="${on}"><b>${esc(nm(m.name))}</b><span>${esc(nm(m.text))}</span><i>${note}</i></button>`;
      });
      html += "</div></div>";
    });
    return html;
  };
  const ruleField = (k, label, cur, orig, toShow) => `<div class="fld" data-rule="${k}"><span class="fl">${label}</span>${num("", toShow(cur), toShow(orig))}</div>`;
  const pct = (v) => v * 100;
  const bonus = (v) => (v - 1) * 100;

  const form = () => {
    let html = "";
    if (sel < 0) {
      html += `<h3>${t.rules}</h3>`;
      html += ruleField("lowHp", t.r_lowHp, R.lowHp, ORIG.rules.lowHp, pct);
      html += ruleField("berserkBelow", t.r_berserkBelow, R.berserkBelow, ORIG.rules.berserkBelow, pct);
      html += ruleField("berserk", t.r_berserk, R.berserk, ORIG.rules.berserk, bonus);
      html += ruleField("rangeM", t.r_rangeM, R.rangeM, ORIG.rules.rangeM, (v) => v);
      html += ruleField("range", t.r_range, R.range, ORIG.rules.range, bonus);
      html += ruleField("bowMax", t.r_bowMax, R.bowMax, BOW_MAX, bonus);
      html += ruleField("maxTime", t.r_maxTime, D.maxTime, ORIG.maxTime, (v) => v);
      html += `<h3>${t.activeCards}</h3>`;
      R.timed.forEach((w, k) => {
        const card = D.cards.find((c) => c.effects.some((lv) => lv.some((e) => e.when === "timed" + k)));
        const name = card ? esc(nm(card.name)) : "#" + (k + 1);
        html += ruleField(`timed.${k}.on`, `${name}: ${t.lasts}`, w.on, ORIG.rules.timed[k].on, (v) => v);
        html += ruleField(`timed.${k}.every`, `${name}: ${t.every}`, w.every, ORIG.rules.timed[k].every, (v) => v);
      });
    } else {
      const h = D.heroes[sel];
      const o = ORIG.heroes[sel];
      // creeps and the Titan: their numbers by minute (or level), to read
      if (h.npc) {
        const at = h.by === "tier" ? [1, 2, 3] : [1, 5, 10, 15, 20, 25, 30, 33];
        const now = levelOf(h, 1, S);
        if (!solo) html += `<h3>${tile(h)} ${esc(nm(h.name))} <span class="m">· ${esc(nm(h.role))}</span></h3>`;
        html += `<table class="utab"><thead><tr><th>${h.by === "tier" ? t.unitTier : t.unitMinute}</th><th>${t.unitPool}</th>${h.values.map((v) => `<th>${esc(nm(v.name))}</th>`).join("")}</tr></thead><tbody>`;
        for (const n of [...new Set(at.concat(now))].sort((a, b) => a - b)) html += `<tr class="${n === now ? "on" : ""}"><td>${n}</td><td>${fmtInt(h.health[n - 1] + h.shield[n - 1])}</td>${h.values.map((v) => `<td>${fmtInt(v.base[n - 1])}</td>`).join("")}</tr>`;
        q(".vform").innerHTML = html + `</tbody></table><p class="hint">${t.unitsHint}</p>`;
        return;
      }
      const shieldG = growthOf(o.shield, 6.5);
      if (!solo) html += `<h3>${tile(h)} ${esc(nm(h.name))} <span class="m">· ${esc(nm(h.role))}</span>${touched(h.key) ? `<button class="small vhreset">${t.reset}</button>` : ""}</h3>`;
      html += lineField(t.health1, "health", ev(sel, "health"), o.health, shieldG);
      html += lineField(t.shield1, "shield", ev(sel, "shield"), o.shield, shieldG);
      html += masteryForm(sel);
      const used = new Set();
      const none = [null, null, null, null, null];
      h.rows.forEach((row, j) => {
        const v = o.values[row.value];
        const col = SLOT_HEX[row.slot];
        html += `<div class="vrow" style="border-color:${col}"><div class="vrh"><span class="badge" style="border-color:${col};color:${col};background:${col}22">${SLOT_TAG[row.slot]}</span><b style="color:${col}">${esc(nm(row.name))}</b><span class="m">${t.slots[row.slot]} · ${esc(nm(D.types[v.type].name))}</span></div>`;
        html += dmgField(sel, row.value) + hitsFields(sel, row.value);
        const path = `rows.${j}.every`;
        if (row.slot === 0) {
          const single = o.rows[j].every.every((x) => x === o.rows[j].every[0]);
          if (o.rows[j].stock != null) {
            html += oneField(t.stock, `rows.${j}.stock`, ev(sel, `rows.${j}.stock`), o.rows[j].stock);
            html += oneField(t.stockEvery, `rows.${j}.stockEvery`, ev(sel, `rows.${j}.stockEvery`), o.rows[j].stockEvery);
          }
          html += fiveField(o.rows[j].stock != null ? t.stockBack : t.interval, path, ev(sel, path), o.rows[j].every, single);
        } else if (linked(o, j)) {
          html += fiveField(v.gauge ? t.barFull : t.cooldownS, `values.${row.value}.cooldown`, ev(sel, `values.${row.value}.cooldown`) || none, v.cooldown || none);
        } else if (o.rows[j].every.some((x) => x != null)) html += fiveField(t.cooldownS, path, ev(sel, path), o.rows[j].every);
        html += durField(sel, row.value, row.slot === 3);
        if (row.slot > 0 && !used.has(row.value)) html += useField(sel, row.value);
        const g = v.gauge && gaugeOf(h, h.values[row.value], S.sl);
        if (g) html += `<p class="hint">${t.barLine.replace("{l}", S.sl).replace("{n}", fmtNum(g.more, 1)).replace("{g}", fmtNum(g.gap, 3)).replace("{b}", fmtNum(g.back, 3))}</p>`;
        html += "</div>";
        if (row.slot > 0) used.add(row.value);
      });
      const extras = o.values.map((v, i) => i).filter((i) => !used.has(i) && o.values[i].cooldown && !h.rows.some((r) => r.slot === 0 && r.value === i));
      if (extras.length) {
        html += `<h3>${t.extras}</h3>`;
        for (const i of extras) {
          html += `<div class="vrow"><div class="vrh"><b>${esc(nm(o.values[i].name))}</b></div>`;
          html += dmgField(sel, i) + hitsFields(sel, i);
          html += fiveField(t.cooldownS, `values.${i}.cooldown`, ev(sel, `values.${i}.cooldown`), o.values[i].cooldown);
          html += durField(sel, i, false);
          html += useField(sel, i);
          html += "</div>";
        }
      }
    }
    q(".vform").innerHTML = html;
  };

  const read = (inp) => (inp.value.trim() === "" ? null : +inp.value.replace(",", "."));
  const onChange = (e) => {
    const inp = e.target;
    if (inp.dataset.use != null) {
      // an ability the primary row may use or not
      const key = D.heroes[sel].key;
      const vi = +inp.dataset.use;
      const off = (S.abilOff[key] || []).filter((x) => x !== vi);
      if (!inp.checked) off.push(vi);
      if (off.length) S.abilOff[key] = off;
      else delete S.abilOff[key];
      changed();
      return;
    }
    const fld = inp.closest(".fld");
    if (!fld) return;
    if (fld.dataset.rule) {
      const k = fld.dataset.rule;
      let v = read(inp);
      if (v == null) v = NaN;
      else if (k === "lowHp" || k === "berserkBelow") v /= 100;
      else if (k === "berserk" || k === "range" || k === "bowMax") v = 1 + v / 100;
      setRule(k, v);
    } else {
      const path = fld.dataset.path;
      const ins = [...fld.querySelectorAll("input")];
      let arr;
      if (fld.dataset.type === "one") {
        arr = read(ins[0]);
        if (arr != null && arr < 0) arr = 0;
        if (arr != null && (path.endsWith(".hits") || path.endsWith(".stock"))) arr = Math.max(1, Math.round(arr));
      } else if (fld.dataset.type === "line") {
        const b = read(ins[0]) || 0;
        const p = read(ins[1]) || 0;
        arr = Array.from({ length: 33 }, (_, i) => b * (1 + (p / 100) * i));
      } else if (fld.dataset.type === "all") {
        const v = read(ins[0]);
        arr = [v, v, v, v, v];
      } else arr = ins.map(read).map((x) => (x != null && path.endsWith(".hits") ? Math.max(1, Math.round(x)) : x));
      if (Array.isArray(arr) && arr.every((x) => x == null)) arr = pathGet(ORIG.heroes[sel], path);
      setHero(sel, path, arr);
    }
    // repaint once the focus has moved on (Tab), and put it back on the same field
    setTimeout(() => {
      const at = [...dlg.querySelectorAll(".vform input")].indexOf(document.activeElement);
      paint();
      const next = at < 0 ? null : dlg.querySelectorAll(".vform input")[at];
      if (next) {
        next.focus();
        next.select();
      }
    });
  };
  const resetHero = () => {
    delete S.mast[D.heroes[sel].key];
    delete S.abilOff[D.heroes[sel].key];
    if (S.edits.heroes) {
      delete S.edits.heroes[D.heroes[sel].key];
      if (!Object.keys(S.edits.heroes).length) delete S.edits.heroes;
    }
    changed();
    paint();
  };

  const paint = () => {
    const keep = q(".vform") ? q(".vform").scrollTop : 0;
    const x = `<button class="small xbtn vclose" aria-label="${t.close}">✕</button>`;
    let html;
    if (solo) {
      const h = D.heroes[sel];
      html = `<div class="phead">${tile(h)}<div class="ht"><b class="dt">${esc(nm(h.name))}</b><span class="m">${esc(nm(h.role))}</span></div><span class="sp"></span>`;
      if (touched(h.key)) html += `<button class="small vhreset">${t.reset}</button>`;
      html += `<button class="small vall">${t.allValues}</button>${x}</div><div class="vform solo"></div>${h.npc ? "" : `<p class="hint vfoot">${t.valuesHint}</p>`}`;
    } else {
      html = `<div class="phead"><b class="dt">${t.valuesTitle}</b><span class="hint">${t.valuesHint}</span><span class="sp"></span><button class="small vreset">${t.resetAll}</button>${x}</div>`;
      html += `<div class="vbody"><nav class="vnav"><button data-n="-1" class="${sel < 0 ? "on" : ""}">${t.rules}${S.edits.rules ? " <i>●</i>" : ""}</button>`;
      D.heroes.forEach((h, n) => (html += `<button data-n="${n}" class="${sel === n ? "on" : ""}">${tile(h)}<span>${esc(nm(h.name))}</span>${touched(h.key) ? " <i>●</i>" : ""}</button>`));
      html += `</nav><div class="vform"></div></div>`;
    }
    dlg.innerHTML = html;
    form();
    q(".vform").scrollTop = keep;
    q(".vform").addEventListener("change", onChange);
    dlg.querySelectorAll(".vnav button").forEach(
      (b) =>
        (b.onclick = () => {
          sel = +b.dataset.n;
          paint();
          q(".vform").scrollTop = 0;
        })
    );
    if (q(".vhreset")) q(".vhreset").onclick = resetHero;
    dlg.querySelectorAll(".mopt").forEach(
      (b) =>
        (b.onclick = () => {
          const key = D.heroes[sel].key;
          const pick = (S.mast[key] || [null, null, null]).slice();
          pick[+b.dataset.tier] = pick[+b.dataset.tier] === +b.dataset.k ? null : +b.dataset.k;
          if (pick.some((x) => x != null)) S.mast[key] = pick;
          else delete S.mast[key];
          changed();
          paint();
        })
    );
    if (q(".vreset"))
      q(".vreset").onclick = () => {
        S.edits = {};
        S.mast = {};
        S.abilOff = {};
        changed();
        paint();
      };
    if (q(".vall"))
      q(".vall").onclick = () => {
        dlg.close();
        openValues(sel);
      };
    q(".vclose").onclick = () => dlg.close();
  };
  paint();
  dlg.onclose = () => (dlg.innerHTML = "");
  if (!dlg.open) dlg.showModal();
  dlg.focus();
}

// for the check script (node): the numbers without the page
// the matrix page; the duel page (duel.html) loads this file for the numbers and draws itself (duel.js)
if (typeof document !== "undefined" && $("mx")) {
  document.querySelectorAll(".lang button").forEach(
    (b) =>
      (b.onclick = () => {
        S.lang = b.dataset.lang;
        save();
        texts();
        rerender();
        legend();
        badge();
      })
  );
  $("colorsBtn").onclick = openColors;
  $("valuesBtn").onclick = () => openValues();
  $("edited").onclick = () => openValues();
  // mouse: the tip follows the pointer; touch: a tap shows it as a sheet at the bottom, a tap elsewhere hides it
  const noHover = matchMedia("(hover: none)");
  let touch = noHover.matches;
  document.addEventListener("pointerdown", (e) => (touch = e.pointerType !== "mouse" || noHover.matches), true);
  document.addEventListener("mousemove", (e) => {
    if (!touch && !$("picker").open) tip(e);
  });
  // a click outside a window closes it
  document.querySelectorAll("dialog").forEach((d) => {
    let down = null;
    d.addEventListener("pointerdown", (e) => (down = e.target));
    d.addEventListener("click", (e) => {
      if (e.target === d && down === d) d.close();
    });
  });
  // the column of the cell under the pointer lights up
  let hot = null;
  const light = (e) => {
    const td = e.type === "mouseover" ? e.target.closest("td.c") : null;
    const th = td ? $("mx").querySelector(`thead th[data-c="${td.dataset.c}"]`) : null;
    if (th === hot) return;
    if (hot) hot.classList.remove("hot");
    if (th) th.classList.add("hot");
    hot = th;
  };
  $("mx").addEventListener("mouseover", light);
  $("mx").addEventListener("mouseleave", light);
  // phones: the hero on screen, its side, and the way to the whole table
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-foc], [data-focdef], [data-mxway]");
    if (!b) return;
    if (b.dataset.foc) S.focHero = b.dataset.foc;
    else if (b.dataset.focdef) S.focDef = b.dataset.focdef === "1";
    else S.wholeTable = b.dataset.mxway === "1";
    save();
    draw();
  });
  PHONE.addEventListener("change", draw);
  document.addEventListener("click", (e) => {
    // a hero's portrait in the matrix opens its base values
    const face = e.target.closest("#mx .tile");
    if (face) {
      const th = face.closest("th");
      const hero = th.dataset.c != null ? shown.cols[+th.dataset.c] : shown.rows[+th.dataset.r].hero;
      $("tip").style.display = "none";
      return void openValues(D.heroes.indexOf(hero), true);
    }
    if (!touch) return;
    document.querySelectorAll("td.c.hl").forEach((c) => c.classList.remove("hl"));
    if (e.target.closest("button, input, label, .dots, summary, dialog")) return void ($("tip").style.display = "none");
    tip(e, true);
    const td = e.target.closest("td.c");
    if (td && $("tip").style.display !== "none") td.classList.add("hl");
  });
  const sw = $("setwrap");
  sw.open = S.setOpen == null ? !PHONE.matches : S.setOpen;
  sw.ontoggle = () => {
    S.setOpen = sw.open;
    save();
  };
  texts();
  controls();
  draw();
  legend();
  badge();
}
