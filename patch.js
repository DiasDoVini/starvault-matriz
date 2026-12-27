// The page of what changed: the numbers of the last version of the game against the one before (patch-data.js, made by
// tools/patch_notes.mjs), and how each hero's simulated duels moved with them.
"use strict";

Object.assign(WTEXT.pt, {
  patchBrand: "O que mudou",
  patchTitle: "StarVault — O que mudou",
  patchLead: "Cada número que mudou na última atualização do jogo, e como isso mexeu nos duelos simulados de cada herói.",
  ptNow: "Números desta página: {l}, de {d}.",
  ptFrom: "Comparados com: {l}, de {d}.",
  ptFirst: "Esta é a primeira versão guardada, então ainda não há com o que comparar. Quando o jogo for atualizado e os números novos chegarem, cada número que mudou aparece aqui, com o efeito nos duelos de cada herói.",
  ptMoves: "Quem subiu e quem caiu no duelo",
  ptMovesHint: "Média de vitórias em duelos 1v1 simulados contra todos os outros heróis, antes e depois. Diferenças de até uns 6 pontos estão dentro do acaso das lutas.",
  ptMoment: "Momento da partida",
  ptLevel: "nível {l}",
  ptHeroes: "Heróis",
  ptCards: "Cartas",
  ptNothing: "Nenhum número mudou.",
  ptNewHero: "Herói novo",
  ptNewCard: "Carta nova",
  ptGoneCard: "Carta que saiu do jogo",
  ptPts: "{v} pontos",
  ptField: { health: "Vida", shield: "Escudo", every: "Tempo entre ataques", base: "Dano", cooldown: "Recarga", duration: "Duração", hits: "Golpes", hitEvery: "Tempo entre golpes", price: "Preço", effect: "Efeito", new: "Novo", gone: "Saiu" },
  ptAt: { lv: "nível {n}", sl: "habilidade no nível {n}", q: "{n} cópia(s)", lvs: "do nível {a} ao {b}", sls: "habilidade do nível {a} ao {b}" },
  ptPrimary: "Ataque primário",
});
Object.assign(WTEXT.en, {
  patchBrand: "What changed",
  patchTitle: "StarVault — What changed",
  patchLead: "Every number that changed in the game's last update, and how it moved each hero's simulated duels.",
  ptNow: "Numbers on this page: {l}, from {d}.",
  ptFrom: "Compared with: {l}, from {d}.",
  ptFirst: "This is the first version kept, so there is nothing to compare it with yet. When the game is updated and the new numbers arrive, every number that changed shows up here, with what it did to each hero's duels.",
  ptMoves: "Who went up and who went down in the duel",
  ptMovesHint: "Average of wins in simulated 1v1 duels against every other hero, before and after. Differences of up to about 6 points are within the luck of the fights.",
  ptMoment: "Moment of the match",
  ptLevel: "level {l}",
  ptHeroes: "Heroes",
  ptCards: "Cards",
  ptNothing: "No number changed.",
  ptNewHero: "New hero",
  ptNewCard: "New card",
  ptGoneCard: "Card taken out of the game",
  ptPts: "{v} points",
  ptField: { health: "Health", shield: "Shield", every: "Time between attacks", base: "Damage", cooldown: "Cooldown", duration: "Duration", hits: "Hits", hitEvery: "Time between hits", price: "Price", effect: "Effect", new: "New", gone: "Gone" },
  ptAt: { lv: "level {n}", sl: "ability at level {n}", q: "{n} cop(ies)", lvs: "from level {a} to {b}", sls: "ability from level {a} to {b}" },
  ptPrimary: "Primary attack",
});

const PT = window.SV_PATCH || { to: null, from: null, heroes: [], cards: [] };
const PB = window.SV_BUILDS || { moments: [] };
let ptAt = Math.min(3, Math.max(PB.moments.length - 1, 0));
const SECONDS = ["every", "cooldown", "duration", "hitEvery"];
/** Where a smaller number is better for whoever plays: green when it goes down. */
const LOWER_BETTER = ["every", "cooldown", "hitEvery", "price"];

const day = (d) => new Date(d + "T12:00:00").toLocaleDateString(S.lang === "pt" ? "pt-BR" : "en-US", { day: "numeric", month: "long", year: "numeric" });
const num = (v, field) => (v == null ? "—" : SECONDS.includes(field) ? fmtNum(v, v < 10 ? 2 : 1) + " s" : Math.abs(v) >= 100 ? fmtInt(v) : fmtNum(v, 2));
const share = (v) => Math.round(v * 100) + "%";

function drawNow() {
  const t = X();
  let html = "";
  if (!PT.to) html = `<p>${t.ptFirst}</p>`;
  else {
    html += `<p class="ptv"><b>${esc(put(t.ptNow, { l: nm(PT.to.label), d: day(PT.to.date) }))}</b></p>`;
    html += PT.from ? `<p class="ptv m">${esc(put(t.ptFrom, { l: nm(PT.from.label), d: day(PT.from.date) }))}</p>` : `<p class="note">${t.ptFirst}</p>`;
  }
  $("now").innerHTML = html;
}

function drawMoves() {
  const t = X();
  const rows = PT.heroes.filter((h) => h.power && h.power.a && HEROES.some((x) => x.key === h.key));
  $("moves").hidden = !PT.from || !rows.length;
  if ($("moves").hidden) return;
  const delta = (h) => h.power.b[ptAt] - h.power.a[ptAt];
  rows.sort((a, b) => delta(b) - delta(a));
  const most = Math.max(0.05, ...rows.map((h) => Math.abs(delta(h))));
  let html = `<h2>${t.ptMoves}</h2><p class="hint">${t.ptMovesHint}</p>`;
  html += `<div class="rkrow"><span class="rkl">${t.ptMoment}</span><div class="seg">${PB.moments.map((m, i) => `<button data-act="at" data-n="${i}" class="${i === ptAt ? "on" : ""}" aria-pressed="${i === ptAt}">${esc(put(t.ptLevel, { l: m[0] }))}</button>`).join("")}</div></div><div class="ptmv">`;
  for (const p of rows) {
    const h = HEROES.find((x) => x.key === p.key);
    const d = delta(p);
    const w = (Math.abs(d) / most) * 50;
    html += `<div class="ptm">${tile(h)}<span class="rkn"><b>${esc(nm(h.name))}</b><span class="m">${share(p.power.a[ptAt])} → ${share(p.power.b[ptAt])}</span></span><span class="ptbar"><i style="${d >= 0 ? "left:50%" : `left:${50 - w}%`};width:${w}%;background:${d >= 0 ? "var(--green)" : "var(--red)"}"></i></span><b class="ptd" style="color:${d >= 0.005 ? "var(--green)" : d <= -0.005 ? "var(--red)" : "var(--dim)"}">${d > 0 ? "+" : d < 0 ? "−" : ""}${esc(put(t.ptPts, { v: Math.round(Math.abs(d) * 100) }))}</b></div>`;
  }
  $("moves").innerHTML = html + "</div>";
}

function lineHtml(l) {
  const t = X();
  const what = [l.name ? nm(l.name) : l.field === "every" ? t.ptPrimary : "", t.ptField[l.field] || l.field].filter(Boolean).join(" · ");
  const at = l.at ? Object.entries(l.at).map(([k, n]) => put(t.ptAt[k], Array.isArray(n) ? { a: n[0], b: n[1] } : { n })).join("") : "";
  if (l.field === "new" || l.field === "gone") return `<li><span>${esc(nm(l.name))}</span><b>${t.ptField[l.field]}</b></li>`;
  if (l.field === "effect") return `<li class="wide"><span>${esc(t.ptField.effect)}${at ? ` <small>${esc(at)}</small>` : ""}</span><b><s>${esc(nm(l.a) || "—")}</s> → ${esc(nm(l.b) || "—")}</b></li>`;
  // (a pair is the first and the last level; the change is told by the last)
  const [a, b] = [l.a, l.b].map((v) => (Array.isArray(v) ? v : [v]));
  const ea = a[a.length - 1],
    eb = b[b.length - 1];
  const better = (eb > ea) !== LOWER_BETTER.includes(l.field);
  const ch = typeof ea === "number" && typeof eb === "number" && ea ? ` <small class="${better ? "up" : "down"}">${eb > ea ? "+" : "−"}${fmtNum(Math.abs((eb / ea - 1) * 100), 1)}%</small>` : "";
  const show = (list) => list.map((v) => num(v, l.field)).join(" – ");
  return `<li><span>${esc(what)}${at ? ` <small>${esc(at)}</small>` : ""}</span><b>${show(a)} → ${show(b)}${ch}</b></li>`;
}

function drawChanges() {
  const t = X();
  $("changes").hidden = !PT.from;
  if (!PT.from) return;
  let html = `<h2>${t.ptHeroes}</h2>`;
  const heroes = PT.heroes.filter((h) => h.added || h.lines.length);
  if (!heroes.length) html += `<p class="hint">${t.ptNothing}</p>`;
  html += `<div class="ptgrid">`;
  for (const p of heroes) {
    const h = HEROES.find((x) => x.key === p.key) || D.heroes.find((x) => x.key === p.key);
    if (!h) continue;
    html += `<article class="ptc"><div class="ptch">${tile(h)}<b>${esc(nm(h.name))}</b>${p.added ? `<span class="kchip">${t.ptNewHero}</span>` : ""}</div><ul class="dfx">${p.lines.map(lineHtml).join("")}</ul></article>`;
  }
  html += `</div><h2>${t.ptCards}</h2>`;
  if (!PT.cards.length) html += `<p class="hint">${t.ptNothing}</p>`;
  html += `<div class="ptgrid">`;
  for (const p of PT.cards) {
    const c = CARD[p.key];
    const name = c ? nm(c.name) : nm(p.name);
    html += `<article class="ptc"><div class="ptch">${c ? cardSym(c) : ""}<b>${esc(name)}</b>${p.added ? `<span class="kchip">${t.ptNewCard}</span>` : p.gone ? `<span class="kchip">${t.ptGoneCard}</span>` : ""}</div><ul class="dfx">${p.lines.map(lineHtml).join("")}</ul></article>`;
  }
  $("changes").innerHTML = html + "</div>";
}

function draw() {
  drawNow();
  drawMoves();
  drawChanges();
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-act=at]");
  if (!b) return;
  ptAt = +b.dataset.n;
  drawMoves();
});

startWiki("patch", draw);
