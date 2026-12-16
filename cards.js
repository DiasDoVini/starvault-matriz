// The cards page: every card by type, with its price and what each number of copies does.
"use strict";

const V = { kind: "", q: "", sort: "kind", card: CARD[decodeURIComponent(location.hash.slice(1))] ? decodeURIComponent(location.hash.slice(1)) : D.cards[0].key, n: {} };
const KINDS = KIND_ORDER.filter((k) => D.cards.some((c) => c.kind === k));
const kindName = (k) => nm(D.cards.find((c) => c.kind === k).kindName);
/** The cards each hero ends up with when it buys the game's list. */
const KITS_BY_HERO = Object.fromEntries(D.heroes.map((h) => [h.key, buyCards((((window.SV_BUILDS || {}).heroes || {})[h.key] || {}).game || [], Infinity).map(([k]) => k)]));
const copies = (c) => clamp(V.n[c.key] || 1, 1, c.maxQ);
const plain = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function drawBar() {
  const t = X();
  $("q").placeholder = t.search;
  $("q").setAttribute("aria-label", t.search);
  $("kinds").innerHTML = [["", t.all, "var(--accent2)"], ...KINDS.map((k) => [k, kindName(k), KIND_COLOR[k]])].map(([k, n, c]) => `<button data-act="kind" data-key="${k}" class="kbtn${V.kind === k ? " on" : ""}" aria-pressed="${V.kind === k}" style="--c:${c}">${esc(n)}</button>`).join("");
  $("sort").innerHTML = [["kind", t.sortKind], ["name", t.sortName], ["price", t.sortPrice]].map(([k, n]) => `<option value="${k}"${V.sort === k ? " selected" : ""}>${n}</option>`).join("");
}

function cardHtml(c) {
  const t = X();
  const lines = cardLines(c, 1);
  return `<button class="cc${V.card === c.key ? " on" : ""}" data-act="card" data-key="${c.key}" style="--c:${cardColor(c)}">${cardSym(c, "big")}<span class="ht"><b>${esc(nm(c.name))}</b><span class="m">${c.shop ? fmtInt(c.price) + " " + t.credits : esc(nm(c.kindName))}${c.maxQ > 1 ? ` · ×${c.maxQ}` : ""}</span></span><p>${lines.length ? `<em>${esc(lines[0].text)}</em> ${esc(lines[0].label)}${lines[0].cond ? `<i>, ${esc(lines[0].cond)}</i>` : ""}${lines.slice(1).map((l) => ` · <em>${esc(l.text)}</em> ${esc(l.label)}`).join("")}` : esc(c.text[S.lang][0])}</p></button>`;
}

function drawGrid() {
  const q = plain(V.q.trim());
  const list = D.cards.filter((c) => (!V.kind || c.kind === V.kind) && (!q || plain(nm(c.name) + " " + c.text[S.lang][0]).includes(q)));
  const byName = (a, b) => nm(a.name).localeCompare(nm(b.name), S.lang);
  let html = "";
  if (V.sort === "kind")
    for (const k of KINDS) {
      const of = list.filter((c) => c.kind === k);
      if (of.length) html += `<h3 style="color:${KIND_COLOR[k]}">${esc(kindName(k))} <span class="m">${of.length}</span></h3><div class="cgrid2">${of.map(cardHtml).join("")}</div>`;
    }
  else if (list.length) html = `<div class="cgrid2">${list.sort(V.sort === "name" ? byName : (a, b) => a.price - b.price || byName(a, b)).map(cardHtml).join("")}</div>`;
  $("grid").innerHTML = html || `<p class="hint">${X().none}</p>`;
}

/** The card on the side (or in a window, on small screens). */
function detHtml(c) {
  const t = X();
  const q = copies(c);
  const all = Array.from({ length: c.maxQ }, (_, i) => cardLines(c, i + 1));
  let html = `<div class="dhead" style="--c:${cardColor(c)}">${cardSym(c, "huge")}<div><h2 class="dname">${esc(nm(c.name))}</h2><span class="kchip" style="--c:${cardColor(c)}">${esc(nm(c.kindName))}</span></div></div>`;
  html += `<p class="dprice">${c.shop ? `<b>${fmtInt(c.price * q)}</b> ${t.credits}${q > 1 ? ` <span class="m">(${q} × ${fmtInt(c.price)})</span>` : ""}` : `<span class="m">${t.artifact}</span>`}</p>`;
  if (c.maxQ > 1) html += `<div class="dq"><span>${t.maxCopies}</span><div class="seg">${all.map((_, i) => `<button data-act="n" data-n="${i + 1}" class="${q === i + 1 ? "on" : ""}" aria-pressed="${q === i + 1}">${i + 1}</button>`).join("")}</div></div>`;
  html += `<p class="dtext">${esc(c.text[S.lang][q - 1])}</p>`;
  const rows = all[0];
  if (!rows.length) html += `<p class="note">${t.plainCard}</p>`;
  else {
    const table = c.maxQ > 1 && !flatCopies(c);
    html += `<h3>${table ? t.effect : t.effectOne}</h3>`;
    if (table)
      html += `<div class="ptw"><table class="ptab"><thead><tr><th></th>${all.map((_, i) => `<th class="${q === i + 1 ? "now" : ""}">${i + 1}</th>`).join("")}</tr></thead><tbody>${rows.map((r, j) => `<tr><th>${esc(r.label)}${r.cond ? `<small>${esc(r.cond)}</small>` : ""}</th>${all.map((l, i) => `<td class="${q === i + 1 ? "now" : ""}">${esc(l[j] ? l[j].text : "")}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    else html += `<ul class="dfx">${rows.map((r) => `<li><span>${esc(r.label)}${r.cond ? `<small>${esc(r.cond)}</small>` : ""}</span><b>${esc(r.text)}</b></li>`).join("")}</ul>`;
  }
  if (flatCopies(c)) html += `<p class="note">${esc(put(t.oneCount, { c: nm(c.name) }))}</p>`;
  const users = D.heroes.filter((h) => KITS_BY_HERO[h.key].includes(c.key));
  if (users.length === D.heroes.length) html += `<h3>${t.usedBy}</h3><p class="note flush">${t.everyHero}</p>`;
  else if (users.length) html += `<h3>${t.usedBy}</h3><div class="dusers">${users.map((h) => `<a href="heroes.html#${h.key}" title="${esc(nm(h.name))}" aria-label="${esc(nm(h.name))}">${tile(h)}</a>`).join("")}</div>`;
  const h = HERO[HS.hero];
  const has = HS.cards[HS.hero].some(([k]) => k === c.key);
  const room = has || roomFor(HS.cards[HS.hero], c.key);
  html += `<div class="dgo">${has || !room ? `<a class="btn" href="heroes.html#${h.key}">${tile(h)}${esc(put(has ? t.isIn : t.noRoomIn, { h: nm(h.name) }))}</a>` : `<button class="btn go" data-act="equip">${tile(h)}${esc(put(t.equipIn, { h: nm(h.name) }))}</button>`}</div>`;
  return html;
}

const small = matchMedia("(max-width: 980px)");
function drawDet() {
  const html = detHtml(CARD[V.card]);
  $("det").innerHTML = small.matches ? "" : html;
  if ($("picker").open) $("picker").innerHTML = `<div class="phead"><span class="sp"></span><button class="small" data-act="close">${X().close}</button></div><div class="cdet pad">${html}</div>`;
}

function drawAll() {
  drawBar();
  drawGrid();
  drawDet();
}

const ACTS = {
  kind: (d) => {
    V.kind = d.key;
    drawBar();
    drawGrid();
  },
  card: (d) => {
    V.card = d.key;
    history.replaceState(null, "", "#" + d.key);
    document.querySelectorAll(".cc").forEach((b) => b.classList.toggle("on", b.dataset.key === d.key));
    if (small.matches) $("picker").showModal();
    drawDet();
  },
  n: (d) => {
    V.n[V.card] = +d.n;
    drawDet();
    const b = document.querySelector(`${$("picker").open ? "#picker" : "#det"} [data-act="n"][data-n="${d.n}"]`);
    if (b) b.focus({ preventScroll: true });
  },
  equip: () => {
    const c = CARD[V.card];
    HS.cards[HS.hero].push([c.key, copies(c)]);
    saveHS();
    location.href = "heroes.html#" + HS.hero;
  },
  close: () => $("picker").close(),
};

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-act]");
  if (b) ACTS[b.dataset.act](b.dataset);
});
$("q").oninput = () => {
  V.q = $("q").value;
  drawGrid();
};
$("sort").onchange = () => {
  V.sort = $("sort").value;
  drawGrid();
};
small.addEventListener("change", () => {
  if ($("picker").open) $("picker").close();
  drawDet();
});
startWiki("cards", drawAll);
