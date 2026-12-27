// The heroes page's two panels made from simulated fights: what to buy first, and heroes side by side.
"use strict";

const CTEXT = {
  pt: {
    byTitle: "O que comprar primeiro",
    byLead: "A lista que mais venceu duelos contra os outros heróis com cada orçamento, na ordem de compra.",
    byCredits: "{n} créditos",
    byLevel: "herói nível {l}, habilidades {s}",
    byWins: "Vence {b} dos duelos",
    byBefore: "sem cartas: {a}",
    byEach: "Depois desta compra: {w} dos duelos, {c} créditos gastos.",
    byUse: "Equipar esta lista",
    byMast: "Maestrias que mais ajudaram: {m}.",
    byNote: "Duelos 1x1 simulados em campo aberto, começando a 20 m, com 70% de acerto no primário e 80% nas habilidades. Quem luta de longe ou vive de apoiar o time vale mais numa partida do que aparece aqui.",
    cpTitle: "Comparar heróis",
    cpLead: "Escolha até 4. Números sem cartas, no herói nível {l} e habilidades {s}.",
    cpRows: {
      total: "Vida + escudo",
      dps: "Dano por segundo",
      hit: "Dano por acerto",
      speed: "Velocidade",
      reach: "Alcance do primário",
      heal: "Cura para aliados em 30 s",
      self: "Recupera sozinho em 30 s",
      win: "Duelos vencidos, com cartas",
    },
    cpFree: "sem limite conhecido",
    cpBest: "Mais forte no nível {n}: vence {w}",
    cpChart: "Duelos vencidos ao longo da partida",
    cpChartHint: "Contra todos os outros heróis, com as melhores cartas e maestrias de cada momento.",
    cpPoint: "{h}, nível {l} ({c} créditos): vence {w}",
    cpVs: "Um contra o outro, no nível 15",
    cpVsCell: "{a} vence {w} dos duelos contra {b}",
    cpAlone: "Escolha mais um herói para comparar.",
  },
  en: {
    byTitle: "What to buy first",
    byLead: "The list that won the most duels against the other heroes with each budget, in the order to buy.",
    byCredits: "{n} credits",
    byLevel: "hero level {l}, abilities {s}",
    byWins: "Wins {b} of duels",
    byBefore: "no cards: {a}",
    byEach: "After this purchase: {w} of duels, {c} credits spent.",
    byUse: "Equip this list",
    byMast: "Masteries that helped the most: {m}.",
    byNote: "1v1 duels simulated over open ground, starting 20 m apart, with 70% of primary shots and 80% of abilities hitting. Heroes who fight from afar or live to support the team are worth more in a match than it shows here.",
    cpTitle: "Compare heroes",
    cpLead: "Pick up to 4. Numbers without cards, at hero level {l} and ability level {s}.",
    cpRows: {
      total: "Health + shield",
      dps: "Damage per second",
      hit: "Damage per hit",
      speed: "Speed",
      reach: "Primary attack range",
      heal: "Healing for allies in 30 s",
      self: "Own recovery in 30 s",
      win: "Duels won, with cards",
    },
    cpFree: "no known limit",
    cpBest: "Strongest at level {n}: wins {w}",
    cpChart: "Duels won along the match",
    cpChartHint: "Against every other hero, with the best cards and masteries of each moment.",
    cpPoint: "{h}, level {l} ({c} credits): wins {w}",
    cpVs: "One against the other, at level 15",
    cpVsCell: "{a} wins {w} of duels against {b}",
    cpAlone: "Pick one more hero to compare.",
  },
};
Object.assign(WTEXT.pt, CTEXT.pt);
Object.assign(WTEXT.en, CTEXT.en);

const BUILDS = window.SV_BUILDS || { heroes: {}, stages: [], moments: [] };
/** How often a hero beats a rival at level 15 (both ways of the matchup, averaged), or null. */
const rivalOf = (a, b) => {
  const r = (x, y) => ((BUILDS.heroes[x] || {}).rivals || {})[y];
  return r(a, b) == null || r(b, a) == null ? null : (r(a, b) + 1 - r(b, a)) / 2;
};
const inPct = (v) => fmtNum(v * 100, 0) + "%";

// ------------------------------------------------------------------ what to buy first

function drawBuy() {
  const t = X();
  const own = BUILDS.heroes[HS.hero];
  $("buy").hidden = !own || !own.first;
  if (!own || !own.first) return;
  let html = `<h2>${t.byTitle}</h2><p class="hint">${t.byLead}</p><div class="bylist">`;
  own.first.forEach(([order, wins], i) => {
    const [level, sl, credits] = BUILDS.stages[i];
    html += `<article class="byone"><div class="byh"><b>${put(t.byCredits, { n: fmtInt(credits) })}</b><span class="m">${put(t.byLevel, { l: level, s: sl })}</span></div>`;
    html += `<p class="bywin"><b>${put(t.byWins, { b: inPct(wins[wins.length - 1]) })}</b> <span class="m">(${put(t.byBefore, { a: inPct(wins[0]) })})</span></p><ol>`;
    // copies of a card one after another are a single line
    let spent = 0;
    const lines = [];
    order.forEach((k, n) => {
      spent += CARD[k].price;
      const last = lines[lines.length - 1];
      if (last && last.k === k) Object.assign(last, { q: last.q + 1, spent, w: wins[n + 1] });
      else lines.push({ k, q: 1, spent, w: wins[n + 1] });
    });
    for (const x of lines) html += `<li data-tip="text" data-text="${esc(put(t.byEach, { w: inPct(x.w), c: fmtInt(x.spent) }))}">${cardSym(CARD[x.k])}<span class="byn">${esc(nm(CARD[x.k].name))}${x.q > 1 ? ` <b>×${x.q}</b>` : ""}</span><span class="m">${fmtInt(CARD[x.k].price * x.q)}</span></li>`;
    html += `</ol><button class="small" data-act="first" data-n="${i}">${t.byUse}</button></article>`;
  });
  const best = own.mast.map((i, tier) => (i == null ? null : nm(hero().masteries[tier][i].name))).filter(Boolean);
  $("buy").innerHTML = html + `</div><p class="note">${best.length ? esc(put(t.byMast, { m: best.join(", ") })) + " " : ""}${t.byNote}</p>`;
}

// ------------------------------------------------------------------ heroes side by side

/** Four colours told apart in a chart, always in this order. */
const VS_HEX = ["#338ced", "#e76624", "#00a888", "#d28e05"];
const vsKeys = () => [HS.hero].concat(HS.vs.filter((k) => k !== HS.hero && HERO[k])).slice(0, 4);

/** A hero's plain numbers at these levels, without cards. */
function plainOf(key) {
  const h = BASE[key];
  const i = HS.level - 1;
  const row = h.rows.find((r) => r.slot === 0 && r.main) || h.rows[0];
  const hit = h.values[row.value].base[i];
  const total = h.health[i] + h.shield[i];
  const reach = ((window.SV_RANGES && SV_RANGES.heroes[key]) || []).filter((a) => a.slot === 0).map((a) => atSl(a.reach, HS.sl) ?? atSl(a.radius, HS.sl) ?? null);
  const heals = healsOf(key, { sl: HS.sl, level: HS.level, pool: total });
  const back = (who) => heals.filter((s) => s.kind !== "wall" && who.includes(s.who)).reduce((a, s) => a + healIn(s, 30), 0);
  const own = BUILDS.heroes[key];
  // the moment of the match closest to this level
  const at = BUILDS.moments.reduce((b, m, n) => (Math.abs(m[0] - HS.level) < Math.abs(BUILDS.moments[b][0] - HS.level) ? n : b), 0);
  return { total, hit, dps: (hit * steadyMult(h.values[row.value], row.every[HS.sl - 1])) / loadedEvery(key, row.every[HS.sl - 1], null, HS.level), speed: W.heroes[key].speed, reach: reach.length && !reach.includes(null) ? Math.max(...reach) : null, heal: back(["one", "area"]), self: back(["self"]), win: own ? own.power[at] : null };
}

function drawCompare() {
  const t = X();
  const keys = vsKeys();
  const color = (n) => VS_HEX[n];
  let html = `<h2>${t.cpTitle}</h2><p class="hint">${put(t.cpLead, { l: HS.level, s: HS.sl })}</p>`;
  html += `<div class="vspick">${HEROES.map((h) => {
    const n = keys.indexOf(h.key);
    return `<button data-act="vs" data-key="${h.key}" class="${n >= 0 ? "on" : ""}" style="--c:${n >= 0 ? color(n) : "transparent"}" aria-pressed="${n >= 0}" title="${esc(nm(h.name))}" aria-label="${esc(nm(h.name))}"${n < 0 && keys.length >= 4 ? " disabled" : ""}><img src="${h.portrait}" alt=""></button>`;
  }).join("")}</div>`;
  if (keys.length < 2) return void ($("comp").innerHTML = html + `<p class="m">${t.cpAlone}</p>`);
  const all = keys.map(plainOf);
  const show = {
    hit: (v) => fmtNum(v, v < 100 ? 1 : 0),
    speed: (v) => fmtNum(v, 1) + " m/s",
    reach: (v) => (v == null ? t.cpFree : fmtNum(v, 1) + " m"),
    heal: (v) => (v ? fmtInt(v) : "—"),
    self: (v) => (v ? fmtInt(v) : "—"),
    win: (v) => (v == null ? "—" : inPct(v)),
  };
  html += `<div class="cptw"><table class="cptab"><thead><tr><th></th>${keys.map((k, n) => `<th style="--c:${color(n)}"><img src="${HERO[k].portrait}" alt=""><span>${esc(nm(HERO[k].name))}</span></th>`).join("")}</tr></thead><tbody>`;
  for (const f of Object.keys(t.cpRows)) {
    const vals = all.map((x) => x[f]);
    if (vals.every((v) => !v)) continue;
    const top = Math.max(...vals.map((v) => v || 0));
    html += `<tr><th>${t.cpRows[f]}</th>${vals.map((v, n) => `<td><b class="${v && same(v, top) && !vals.every((x) => x && same(x, top)) ? "top" : ""}">${(show[f] || fmtInt)(v)}</b><i style="--c:${color(n)};width:${v ? (v / top) * 100 : 0}%"></i></td>`).join("")}</tr>`;
  }
  const best = keys.map((k) => {
    const p = (BUILDS.heroes[k] || {}).power;
    if (!p) return "";
    const n = p.indexOf(Math.max(...p));
    return put(t.cpBest, { n: BUILDS.moments[n][0], w: inPct(p[n]) });
  });
  html += `<tr class="cpbest"><th></th>${best.map((x) => `<td>${x}</td>`).join("")}</tr></tbody></table></div>`;
  html += `<div class="cpduo"><figure><figcaption>${t.cpChart}<span class="m">${t.cpChartHint}</span></figcaption><div class="chart cpch" id="cpch"></div></figure>`;
  html += `<figure><figcaption>${t.cpVs}</figcaption><div class="cptw"><table class="cpvs"><thead><tr><th></th>${keys.map((k) => `<th><img src="${HERO[k].portrait}" alt="${esc(nm(HERO[k].name))}"></th>`).join("")}</tr></thead><tbody>`;
  keys.forEach((a, n) => {
    html += `<tr><th style="--c:${color(n)}"><span>${esc(nm(HERO[a].name))}</span></th>${keys
      .map((b) => {
        const w = a === b ? null : rivalOf(a, b);
        if (w == null) return "<td>—</td>";
        return `<td style="--v:${Math.abs(w - 0.5) * 120}%;--h:${w >= 0.5 ? "#338ced" : "#e76624"}" data-tip="text" data-text="${esc(put(t.cpVsCell, { a: nm(HERO[a].name), b: nm(HERO[b].name), w: inPct(w) }))}">${inPct(w)}</td>`;
      })
      .join("")}</tr>`;
  });
  html += `</tbody></table></div></figure></div><p class="note">${t.byNote}</p>`;
  $("comp").innerHTML = html;
  paintCompare();
}

/** The share of duels won at each moment of the match, one line for each hero. */
function paintCompare() {
  const el = $("cpch");
  if (!el) return;
  const t = X();
  const w = Math.max(el.clientWidth, 240),
    H = 230,
    P = { l: 40, r: 40, t: 12, b: 24 };
  const ms = BUILDS.moments;
  const x = (n) => P.l + (n / (ms.length - 1)) * (w - P.l - P.r);
  const y = (v) => H - P.b - v * (H - P.t - P.b);
  let g = "";
  for (const v of [0, 0.5, 1]) g += `<line class="${v ? "grid" : "axis"}" x1="${P.l}" x2="${w - P.r}" y1="${y(v)}" y2="${y(v)}"/><text x="${P.l - 7}" y="${y(v) + 4}" text-anchor="end">${v * 100}%</text>`;
  ms.forEach((m, n) => (g += `<text x="${x(n)}" y="${H - 7}" text-anchor="middle">${S.lang === "pt" ? "Nv" : "Lv"} ${m[0]}</text>`));
  const ends = [];
  vsKeys().forEach((k, i) => {
    const p = (BUILDS.heroes[k] || {}).power;
    if (!p) return;
    const pt = p.map((v, n) => [x(n), y(v)]);
    g += `<path d="${pt.map((q, n) => (n ? "L" : "M") + q.map((v) => v.toFixed(1)).join(" ")).join("")}" fill="none" stroke="${VS_HEX[i]}" stroke-width="2" stroke-linejoin="round"/>`;
    p.forEach((v, n) => {
      const tip = esc(put(t.cpPoint, { h: nm(HERO[k].name), l: ms[n][0], c: fmtInt(ms[n][2]), w: inPct(v) }));
      g += `<circle cx="${pt[n][0]}" cy="${pt[n][1]}" r="4" fill="${VS_HEX[i]}" stroke="var(--well)" stroke-width="2"/><circle cx="${pt[n][0]}" cy="${pt[n][1]}" r="12" fill="transparent" data-tip="text" data-text="${tip}"/>`;
    });
    ends.push([y(p[p.length - 1]), k]);
  });
  // each line ends in its hero's face, pushed apart when they would cover each other
  ends.sort((a, b) => a[0] - b[0]);
  ends.forEach((e, i) => (e[2] = Math.max(e[0] - 11, i ? ends[i - 1][2] + 23 : 0)));
  const over = ends.length ? Math.max(ends[ends.length - 1][2] + 22 - (H - 2), 0) : 0;
  for (const [, k, top] of ends) g += `<image href="${HERO[k].portrait}" x="${w - 30}" y="${top - over}" width="22" height="22" clip-path="inset(0 round 6px)"><title>${esc(nm(HERO[k].name))}</title></image>`;
  el.innerHTML = `<svg width="${w}" height="${H}" viewBox="0 0 ${w} ${H}" role="img" aria-label="${esc(t.cpChart)}">${g}</svg>`;
}

const COMPARE_ACTS = {
  first: (d) => {
    HS.cards[HS.hero] = buyCards(BUILDS.heroes[HS.hero].first[+d.n][0], Infinity).concat(cardsOf().filter(([k]) => isArtifact(k)));
    refresh();
  },
  vs: (d) => {
    if (d.key === HS.hero) return;
    const now = vsKeys().slice(1);
    HS.vs = now.includes(d.key) ? now.filter((k) => k !== d.key) : now.concat(d.key).slice(0, 3);
    saveHS();
    drawCompare();
  },
};
