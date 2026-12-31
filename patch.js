// The page of the game's updates: the patch notes (patch-notes.js), and the comparison of the numbers of one version
// with the one before (patch-data.js, made by tools/patch_notes.mjs), with how each hero's simulated duels moved.
"use strict";

Object.assign(WTEXT.pt, {
  patchBrand: "Atualizações",
  patchTitle: "StarVault — Atualizações",
  patchLead: "As notas de cada atualização do jogo, e a comparação de cada número que mudou, com o efeito nos duelos de cada herói.",
  ptTabNotes: "Notas do patch",
  ptTabCmp: "Comparar",
  ptSeeNumbers: "Comparar os números",
  ptNoNotes: "Nenhuma nota ainda.",
  ptUp: "melhorou",
  ptDown: "piorou",
  ptCmpTitle: "Comparar versões",
  ptPick: "Versões",
  ptPair: "{a} → {b}",
  ptNow: "Números desta página: {l}, de {d}.",
  ptFrom: "Comparados com: {l}, de {d}.",
  ptFirst: "Esta é a primeira versão guardada, então ainda não há com o que comparar. Quando o jogo for atualizado e os números novos chegarem, cada número que mudou aparece aqui, com o efeito nos duelos de cada herói.",
  ptMoves: "Quem subiu e quem caiu no duelo",
  ptMovesHint: "Média de vitórias em duelos 1v1 simulados contra todos os outros heróis, antes e depois, cada lado com as cartas e maestrias que se saíram melhor. Diferenças de até uns 6 pontos estão dentro do acaso das lutas.",
  ptMoment: "Momento da partida",
  ptLevel: "nível {l}",
  ptHeroes: "Heróis",
  ptCards: "Cartas",
  ptNothing: "Nenhum número mudou.",
  ptNewHero: "Herói novo",
  ptNewCard: "Carta nova",
  ptGoneCard: "Carta que saiu do jogo",
  ptPts: "{v} pontos",
  ptField: {
    health: "Vida",
    shield: "Escudo",
    speed: "Velocidade",
    every: "Tempo entre ataques",
    base: "Dano",
    cooldown: "Recarga",
    duration: "Duração",
    hits: "Golpes",
    hitEvery: "Tempo entre golpes",
    rradius: "Raio",
    rreach: "Alcance",
    rwidth: "Largura",
    rlength: "Comprimento",
    rinner: "Raio do dano cheio",
    taken_energy: "Dano de Energia recebido",
    taken_explosive: "Dano Explosivo recebido",
    taken_arcane: "Dano Arcano recebido",
    mastery: "Maestria",
    price: "Preço",
    effect: "Efeito",
    text: "Texto",
    new: "Novo",
    gone: "Saiu",
  },
  ptAt: { lv: "nível {n}", sl: "habilidade no nível {n}", q: "{n} cópia(s)", lvs: "do nível {a} ao {b}", sls: "habilidade do nível {a} ao {b}" },
  ptPrimary: "Ataque primário",
  ptGame: "Patch do jogo",
  ptFix: "Correção do site",
});
Object.assign(WTEXT.en, {
  patchBrand: "Updates",
  patchTitle: "StarVault — Updates",
  patchLead: "The notes of each game update, and the comparison of every number that changed, with what it did to each hero's duels.",
  ptTabNotes: "Patch notes",
  ptTabCmp: "Compare",
  ptSeeNumbers: "Compare the numbers",
  ptNoNotes: "No notes yet.",
  ptUp: "better",
  ptDown: "worse",
  ptCmpTitle: "Compare versions",
  ptPick: "Versions",
  ptPair: "{a} → {b}",
  ptNow: "Numbers on this page: {l}, from {d}.",
  ptFrom: "Compared with: {l}, from {d}.",
  ptFirst: "This is the first version kept, so there is nothing to compare it with yet. When the game is updated and the new numbers arrive, every number that changed shows up here, with what it did to each hero's duels.",
  ptMoves: "Who went up and who went down in the duel",
  ptMovesHint: "Average of wins in simulated 1v1 duels against every other hero, before and after, each side with the cards and masteries that did best. Differences of up to about 6 points are within the luck of the fights.",
  ptMoment: "Moment of the match",
  ptLevel: "level {l}",
  ptHeroes: "Heroes",
  ptCards: "Cards",
  ptNothing: "No number changed.",
  ptNewHero: "New hero",
  ptNewCard: "New card",
  ptGoneCard: "Card taken out of the game",
  ptPts: "{v} points",
  ptField: {
    health: "Health",
    shield: "Shield",
    speed: "Speed",
    every: "Time between attacks",
    base: "Damage",
    cooldown: "Cooldown",
    duration: "Duration",
    hits: "Hits",
    hitEvery: "Time between hits",
    rradius: "Radius",
    rreach: "Range",
    rwidth: "Width",
    rlength: "Length",
    rinner: "Full-damage radius",
    taken_energy: "Energy damage taken",
    taken_explosive: "Explosive damage taken",
    taken_arcane: "Arcane damage taken",
    mastery: "Mastery",
    price: "Price",
    effect: "Effect",
    text: "Text",
    new: "New",
    gone: "Gone",
  },
  ptAt: { lv: "level {n}", sl: "ability at level {n}", q: "{n} cop(ies)", lvs: "from level {a} to {b}", sls: "ability from level {a} to {b}" },
  ptPrimary: "Primary attack",
  ptGame: "Game patch",
  ptFix: "Site correction",
});

const NOTES = window.SV_NOTES || [];
const PT = window.SV_PATCH || { versions: [], diffs: [] };
const PB = window.SV_BUILDS || { moments: [] };
const PS = { at: Math.min(3, Math.max(PB.moments.length - 1, 0)), diff: 0 };
// a link can open a comparison: #cmp=2026-12-23 (the version that has the patch)
{
  const m = /^#cmp(?:=([\d-]+))?$/.exec(location.hash);
  if (m) {
    const i = PT.diffs.findIndex((d) => d.to.date === m[1]);
    if (i >= 0) PS.diff = i;
    sessionStorage.setItem("sv_tab:patch", "cmp");
  }
}
const SECONDS = ["every", "cooldown", "duration", "hitEvery"];
const METRES = ["rradius", "rreach", "rwidth", "rlength", "rinner"];
/** Where a smaller number is better for whoever plays: green when it goes down. */
const LOWER_BETTER = ["every", "cooldown", "hitEvery", "price", "taken_energy", "taken_explosive", "taken_arcane"];
const WORDS = ["effect", "text", "mastery"];

const day = (d) => new Date(d + "T12:00:00").toLocaleDateString(S.lang === "pt" ? "pt-BR" : "en-US", { day: "numeric", month: "long", year: "numeric" });
const short = (d) => new Date(d + "T12:00:00").toLocaleDateString(S.lang === "pt" ? "pt-BR" : "en-US", { day: "numeric", month: "short" });
const num = (v, field) =>
  v == null ? "—" : field.startsWith("taken_") ? Math.round(v * 100) + "%" : SECONDS.includes(field) ? fmtNum(v, v < 10 ? 2 : 1) + " s" : METRES.includes(field) ? fmtNum(v, 1) + " m" : field === "speed" ? fmtNum(v, 1) + " m/s" : Math.abs(v) >= 100 ? fmtInt(v) : fmtNum(v, 2);
const share = (v) => Math.round(v * 100) + "%";
const diffNow = () => PT.diffs[PS.diff] || null;

// ------------------------------------------------------------------ the notes

function drawNotes() {
  const t = X();
  if (!NOTES.length) return void ($("notes").innerHTML = `<p class="hint">${t.ptNoNotes}</p>`);
  let html = "";
  for (const n of NOTES) {
    const cmp = PT.diffs.findIndex((d) => d.to.date === n.version);
    html += `<article class="ptrel"><header class="ptrh"><div><span class="ptdate">${esc(day(n.date))} · ${n.fix ? t.ptFix : t.ptGame}</span><h2>${esc(nm(n.title))}</h2></div>${cmp >= 0 ? `<button class="small" data-act="cmp" data-n="${cmp}">${t.ptSeeNumbers}</button>` : ""}</header>`;
    for (const s of n.sections) {
      html += `<section class="ptsec ${s.kind}"><h3>${esc(nm(s.title))}</h3>`;
      if (s.items) html += `<ul class="ptitems">${s.items.map((i) => `<li${i.big ? ' class="big"' : ""}>${esc(nm(i))}</li>`).join("")}</ul>`;
      if (s.groups) {
        html += `<div class="ptgroups">`;
        for (const g of s.groups) {
          const h = g.hero && HEROES.find((x) => x.key === g.hero);
          const c = g.card && CARD[g.card];
          const head = h ? `<a class="ptgh" href="heroes.html#${h.key}">${tile(h)}<b>${esc(nm(h.name))}</b></a>` : c ? `<a class="ptgh" href="cards.html#${c.key}" data-tip="card" data-key="${c.key}">${cardSym(c)}<b>${esc(nm(c.name))}</b></a>` : "";
          const mark = (i) => (i.up === true ? ["up", "▲", t.ptUp] : i.up === false ? ["down", "▼", t.ptDown] : ["", "•", ""]);
          html += `<div class="ptg">${head}<ul>${g.items.map((i) => `<li class="${mark(i)[0]}"><i title="${mark(i)[2]}">${mark(i)[1]}</i><span>${esc(nm(i))}</span></li>`).join("")}</ul></div>`;
        }
        html += `</div>`;
      }
      html += `</section>`;
    }
    html += `</article>`;
  }
  $("notes").innerHTML = html;
}

// ------------------------------------------------------------------ the comparison

function drawNow() {
  const t = X();
  const d = diffNow();
  let html = `<h2>${t.ptCmpTitle}</h2>`;
  if (PT.diffs.length > 1)
    html += `<div class="rkrow"><span class="rkl">${t.ptPick}</span><div class="seg">${PT.diffs.map((x, i) => `<button data-act="diff" data-n="${i}" class="${i === PS.diff ? "on" : ""}" aria-pressed="${i === PS.diff}">${esc(put(t.ptPair, { a: short(x.from.date), b: short(x.to.date) }))}</button>`).join("")}</div></div>`;
  if (!d) {
    const v = PT.versions[0];
    if (v) html += `<p class="ptv"><b>${esc(put(t.ptNow, { l: nm(v.label), d: day(v.date) }))}</b></p>`;
    html += `<p class="note">${t.ptFirst}</p>`;
  } else {
    html += `<p class="ptv"><b>${esc(put(t.ptNow, { l: nm(d.to.label), d: day(d.to.date) }))}</b></p>`;
    html += `<p class="ptv m">${esc(put(t.ptFrom, { l: nm(d.from.label), d: day(d.from.date) }))}</p>`;
  }
  $("now").innerHTML = html;
}

function drawMoves() {
  const t = X();
  const d = diffNow();
  const rows = d ? d.heroes.filter((h) => h.power && h.power.a && HEROES.some((x) => x.key === h.key)) : [];
  $("moves").hidden = !rows.length;
  if (!rows.length) return;
  const delta = (h) => h.power.b[PS.at] - h.power.a[PS.at];
  rows.sort((a, b) => delta(b) - delta(a));
  const most = Math.max(0.05, ...rows.map((h) => Math.abs(delta(h))));
  let html = `<h2>${t.ptMoves}</h2><p class="hint">${t.ptMovesHint}</p>`;
  html += `<div class="rkrow"><span class="rkl">${t.ptMoment}</span><div class="seg">${PB.moments.map((m, i) => `<button data-act="at" data-n="${i}" class="${i === PS.at ? "on" : ""}" aria-pressed="${i === PS.at}">${esc(put(t.ptLevel, { l: m[0] }))}</button>`).join("")}</div></div><div class="ptmv">`;
  for (const p of rows) {
    const h = HEROES.find((x) => x.key === p.key);
    const dv = delta(p);
    const w = (Math.abs(dv) / most) * 50;
    html += `<div class="ptm">${tile(h)}<span class="rkn"><b>${esc(nm(h.name))}</b><span class="m">${share(p.power.a[PS.at])} → ${share(p.power.b[PS.at])}</span></span><span class="ptbar"><i style="${dv >= 0 ? "left:50%" : `left:${50 - w}%`};width:${w}%;background:${dv >= 0 ? "var(--green)" : "var(--red)"}"></i></span><b class="ptd" style="color:${dv >= 0.005 ? "var(--green)" : dv <= -0.005 ? "var(--red)" : "var(--dim)"}">${dv > 0 ? "+" : dv < 0 ? "−" : ""}${esc(put(t.ptPts, { v: Math.round(Math.abs(dv) * 100) }))}</b></div>`;
  }
  $("moves").innerHTML = html + "</div>";
}

function lineHtml(l) {
  const t = X();
  const name = l.name ? nm(l.name) : l.field === "every" ? t.ptPrimary : "";
  const what = [name, l.field === "mastery" ? "" : t.ptField[l.field] || l.field].filter(Boolean).join(" · ");
  const at = l.at ? Object.entries(l.at).map(([k, n]) => put(t.ptAt[k], Array.isArray(n) ? { a: n[0], b: n[1] } : { n })).join("") : "";
  const small = at ? ` <small>${esc(at)}</small>` : "";
  if (l.field === "new" || l.field === "gone") return `<li><span>${esc(name)}</span><b>${t.ptField[l.field]}</b></li>`;
  if (WORDS.includes(l.field)) return `<li class="wide"><span>${l.field === "mastery" ? `${esc(t.ptField.mastery)} · ${esc(name)}` : esc(t.ptField[l.field])}${small}</span><b><s>${esc(nm(l.a) || "—")}</s><br>${esc(nm(l.b) || "—")}</b></li>`;
  // (a pair is the first and the last level; the change is told by the last)
  const [a, b] = [l.a, l.b].map((v) => (Array.isArray(v) ? v : [v]));
  const ea = a[a.length - 1],
    eb = b[b.length - 1];
  const better = (eb > ea) !== LOWER_BETTER.includes(l.field);
  const ch = typeof ea === "number" && typeof eb === "number" && ea ? ` <small class="${better ? "up" : "down"}">${eb > ea ? "+" : "−"}${fmtNum(Math.abs((eb / ea - 1) * 100), 1)}%</small>` : "";
  const show = (list) => list.map((v) => num(v, l.field)).join(" – ");
  return `<li><span>${esc(what)}${small}</span><b>${show(a)} → ${show(b)}${ch}</b></li>`;
}

function drawChanges() {
  const t = X();
  const d = diffNow();
  $("changes").hidden = !d;
  if (!d) return;
  let html = `<h2>${t.ptHeroes}</h2>`;
  const heroes = d.heroes.filter((h) => h.added || h.lines.length);
  if (!heroes.length) html += `<p class="hint">${t.ptNothing}</p>`;
  html += `<div class="ptgrid">`;
  for (const p of heroes) {
    const h = HEROES.find((x) => x.key === p.key) || D.heroes.find((x) => x.key === p.key);
    if (!h) continue;
    html += `<article class="ptc"><div class="ptch">${tile(h)}<b>${esc(nm(h.name))}</b>${p.added ? `<span class="kchip">${t.ptNewHero}</span>` : ""}</div><ul class="dfx">${p.lines.map(lineHtml).join("")}</ul></article>`;
  }
  html += `</div><h2>${t.ptCards}</h2>`;
  if (!d.cards.length) html += `<p class="hint">${t.ptNothing}</p>`;
  html += `<div class="ptgrid">`;
  for (const p of d.cards) {
    const c = CARD[p.key];
    const name = c ? nm(c.name) : nm(p.name);
    html += `<article class="ptc"><div class="ptch">${c ? cardSym(c) : ""}<b>${esc(name)}</b>${p.added ? `<span class="kchip">${t.ptNewCard}</span>` : p.gone ? `<span class="kchip">${t.ptGoneCard}</span>` : ""}</div><ul class="dfx">${p.lines.map(lineHtml).join("")}</ul></article>`;
  }
  $("changes").innerHTML = html + "</div>";
}

function drawCmp() {
  drawNow();
  drawMoves();
  drawChanges();
}

function draw() {
  drawNotes();
  drawCmp();
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-act]");
  if (!b) return;
  if (b.dataset.act === "at") {
    PS.at = +b.dataset.n;
    drawMoves();
  } else if (b.dataset.act === "diff") {
    PS.diff = +b.dataset.n;
    drawCmp();
  } else if (b.dataset.act === "cmp") {
    PS.diff = +b.dataset.n;
    drawCmp();
    openSection("cmp");
  }
});

startWiki("patch", draw);
