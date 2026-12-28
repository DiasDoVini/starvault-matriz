// The teams page: two teams of five, what each one has and lacks (healing, damage types, control, towers), and how
// their heroes do against each other in simulated duels.
"use strict";

const TTXT = {
  pt: {
    teamsTitle: "StarVault — Times",
    teamsBrand: "Times",
    teamsLead: "Monte dois times de cinco e veja o que cada um tem, o que falta e quem leva vantagem contra quem.",
    tmNames: ["Time azul", "Time vermelho"],
    tmMoment: "Momento da partida",
    tmMomentSub: "habilidades {s} · {c} créditos por herói",
    tmEmpty: "Escolher herói",
    tmPickTitle: "Escolha para o {t}",
    tmPickHint: "A porcentagem é quantos duelos ele vence, em média, contra o time inimigo.",
    tmIn: "já está no time",
    tmRemove: "Tirar do time",
    tmSwap: "Trocar os lados",
    tmClear: "Limpar",
    tmLink: "Copiar link",
    tmCopied: "Link copiado.",
    tmPlan: "Levar para a Estratégia",
    tmNeed: "Toque num “+” para escolher um herói. Com os dois times montados, a página mostra o que falta em cada um e quem leva vantagem.",
    tmExample: "Ver um exemplo",
    tmRows: {
      total: "Vida + escudo",
      dps: "Dano por segundo",
      types: "Tipos de dano",
      heal: "Cura para aliados em 30 s",
      tower: "Tempo para derrubar uma torre",
      control: "Quem para ou atrasa inimigos",
      climb: "Quem sobe em lugar alto sozinho",
      roles: "Funções",
    },
    tmTips: {
      dps: "Soma do ataque primário dos cinco, com as cartas do momento, sem parar e acertando tudo.",
      heal: "Cura e recarga de escudo que os aliados podem receber, somadas.",
      tower: "Todos atirando juntos, enquanto os creeps seguram os tiros da torre.",
    },
    tmNobody: "ninguém",
    tmWorking: "calculando…",
    tmNever: "não derruba sozinho",
    tmGood: "Equilibrado: sem falta evidente.",
    tmWarn: {
      heal: "Ninguém cura aliados. Quem cura: {h}.",
      type: "{p} do dano é {t}: cartas de defesa contra esse tipo valem em dobro para o inimigo.",
      tank: "Sem tanque: ninguém feito para segurar a frente.",
      control: "Ninguém para ou atrasa os inimigos.",
      tower: "Demora para derrubar torres.",
    },
    tmVs: "Quem leva vantagem",
    tmVsLead: "Duelos que o herói da linha (azul) vence contra o da coluna (vermelho), no nível 15 com 10.000 créditos.",
    tmAvg: "média",
    tmBest: "Bons contra o {t}",
    tmBestHint: "Quem não está no time e vence mais duelos contra os inimigos escolhidos. Clique para pôr no time.",
    tmFull: "Time completo: clique num herói do time para trocar.",
    tmCell: "{a} vence {w} dos duelos contra {b}",
  },
  en: {
    teamsTitle: "StarVault — Teams",
    teamsBrand: "Teams",
    teamsLead: "Build two teams of five and see what each one has, what it lacks and who has the edge against whom.",
    tmNames: ["Blue team", "Red team"],
    tmMoment: "Moment of the match",
    tmMomentSub: "abilities {s} · {c} credits per hero",
    tmEmpty: "Pick a hero",
    tmPickTitle: "Pick for the {t}",
    tmPickHint: "The percentage is how many duels the hero wins, on average, against the enemy team.",
    tmIn: "already in the team",
    tmRemove: "Take out of the team",
    tmSwap: "Swap sides",
    tmClear: "Clear",
    tmLink: "Copy link",
    tmCopied: "Link copied.",
    tmPlan: "Take to the Strategy",
    tmNeed: "Tap a “+” to pick a hero. With both teams set, the page shows what each one is missing and who has the edge.",
    tmExample: "See an example",
    tmRows: {
      total: "Health + shield",
      dps: "Damage per second",
      types: "Damage types",
      heal: "Healing for allies in 30 s",
      tower: "Time to take a tower down",
      control: "Who stops or slows enemies",
      climb: "Who reaches high ground alone",
      roles: "Roles",
    },
    tmTips: {
      dps: "The five primary attacks added up, with the cards of the moment, nonstop and with every hit landing.",
      heal: "Healing and shield recharge the allies can get, added up.",
      tower: "Everyone shooting together, while the creeps take the tower's shots.",
    },
    tmNobody: "nobody",
    tmWorking: "working it out…",
    tmNever: "can't do it alone",
    tmGood: "Balanced: nothing obvious missing.",
    tmWarn: {
      heal: "Nobody heals allies. Who does: {h}.",
      type: "{p} of the damage is {t}: defense cards against that type pay off twice for the enemy.",
      tank: "No tank: nobody built to hold the front.",
      control: "Nobody stops or slows the enemies.",
      tower: "Slow to take towers down.",
    },
    tmVs: "Who has the edge",
    tmVsLead: "Duels the hero of the row (blue) wins against the one of the column (red), at level 15 with 10,000 credits.",
    tmAvg: "average",
    tmBest: "Good against the {t}",
    tmBestHint: "Heroes not in the team that win the most duels against the enemies picked. Click to add to the team.",
    tmFull: "The team is full: click one of its heroes to swap.",
    tmCell: "{a} wins {w} of duels against {b}",
  },
};
Object.assign(WTEXT.pt, TTXT.pt);
Object.assign(WTEXT.en, TTXT.en);

const SIDES = ["#3b8cff", "#ff4358"];
const FIVE = [0, 1, 2, 3, 4];
/** Slow to take a tower: more than this many seconds. */
const SLOW_TOWER = 20;

/** Teams as this page keeps them: five places each, real heroes, none twice in a team. */
function cleanTeams(raw) {
  return [0, 1].map((t) => {
    const list = raw && Array.isArray(raw[t]) ? raw[t] : [];
    return FIVE.map((i) => (HERO[list[i]] && !unitOf(HERO[list[i]]) && list.indexOf(list[i]) === i ? list[i] : null));
  });
}
const TS = (() => {
  const o = readJson("sv_teams");
  const hash = location.hash.match(/^#([\w.-]*)~([\w.-]*)(?:~(\d))?$/);
  const ts = { teams: cleanTeams(hash ? [hash[1].split("."), hash[2].split(".")] : o.teams), at: clamp(Math.round(+(hash ? hash[3] ?? 3 : o.at ?? 3)) || 0, 0, BUILDS.moments.length - 1) };
  if (hash) history.replaceState(null, "", location.pathname);
  return ts;
})();
const saveTeams = () => localStorage.setItem("sv_teams", JSON.stringify({ v: 1, ...TS }));
const teamLink = () => location.href.split("#")[0] + "#" + TS.teams.map((l) => l.map((k) => k || "").join(".")).join("~") + "~" + TS.at;

// ------------------------------------------------------------------ what a team has

/** A hero at the moment picked, with its best cards and masteries for it. */
function memberOf(key) {
  const [level, sl, credits] = BUILDS.moments[TS.at];
  const own = BUILDS.heroes[key];
  const cards = buyCards(own.sim, credits);
  S.mast = { [key]: own.mast };
  S.la = level;
  applyEdits();
  const h = HERO[key];
  const st = stats(h, level, cards, 1, { oppLevel: level, t: null, actives: false, tower: false, sl });
  const row = h.rows.find((r) => r.slot === 0 && r.main) || h.rows[0];
  const value = h.values[row.value];
  const total = st.maxh + st.maxs;
  const heals = healsOf(key, { sl, level, pool: total, mult: st.get("heal"), mast: own.mast });
  return {
    key,
    level,
    sl,
    cards,
    total,
    type: W.heroes[key].type,
    dps: (value.base[level - 1] * st.get("attack." + value.type) * steadyMult(value, row.every[sl - 1])) / loadedEvery(key, row.every[sl - 1], own.mast, level),
    heal: heals.filter((s) => s.who === "one" || s.who === "area").reduce((a, s) => a + healIn(s, 30), 0),
    control: W.heroes[key].skills.some((s) => /stun|silenc|\bmute|immobili|slows? (?:all|and|enem|them|the target)|slowed/i.test(s.text.en)),
    climb: !!CLIMBS[key],
  };
}
const names = (list) => list.map((k) => nm(HERO[k].name)).join(", ");

function teamSheet(t) {
  const list = TS.teams[t].filter(Boolean).map(memberOf);
  const sum = (f) => list.reduce((a, x) => a + x[f], 0);
  const types = {};
  for (const x of list) types[x.type] = (types[x.type] || 0) + x.dps;
  return { list, total: sum("total"), dps: sum("dps"), heal: sum("heal"), types, control: list.filter((x) => x.control).map((x) => x.key), climb: list.filter((x) => x.climb).map((x) => x.key) };
}

// the team's fights against a tower, in the strategy board's worker
const SIEGE = { worker: null, done: new Map(), asked: "" };
const TEAM_V = new URL(document.currentScript.src).search;
const siegeJob = (x) => ({ key: JSON.stringify([x.key, x.level, x.sl, x.cards]), hero: x.key, level: x.level, sl: x.sl, cards: x.cards });
/** Seconds five heroes take to bring a tower down: a number, null while it is worked out, Infinity when they can't. */
function towerTime(list) {
  const jobs = list.map(siegeJob);
  const need = jobs.filter((j) => !SIEGE.done.has(j.key));
  if (need.length) {
    if (!SIEGE.worker) {
      SIEGE.worker = new Worker("siege-worker.js" + TEAM_V);
      SIEGE.worker.onmessage = (e) => {
        for (const [k, v] of Object.entries(e.data.res)) SIEGE.done.set(k, v);
        drawSheet();
      };
      SIEGE.worker.onerror = () => {};
    }
    const id = need.map((j) => j.key).join();
    if (SIEGE.asked !== id) SIEGE.worker.postMessage({ id: 1, jobs: need });
    SIEGE.asked = id;
    return null;
  }
  const res = jobs.map((j) => SIEGE.done.get(j.key)).filter((r) => r && !r.error);
  const full = HERO.torre.health[0];
  for (let t = 0; t <= 300; t += 0.1) if (res.reduce((a, r) => a + dealtBy(r, t), 0) >= full) return t;
  return Infinity;
}

// ------------------------------------------------------------------ drawing

function drawTeams() {
  const t = X();
  const ms = BUILDS.moments;
  const [, sl, credits] = ms[TS.at];
  let html = `<div class="tmtop"><span class="m tmwhen">${t.tmMoment}</span><span class="seg">${ms.map((m, i) => `<button class="${i === TS.at ? "on" : ""}" data-act="at" data-n="${i}"><i>${put(t.levelShort, { n: "" })}</i> ${m[0]}</button>`).join("")}</span><span class="m tmwhen">${put(t.tmMomentSub, { s: sl, c: fmtInt(credits) })}</span><span class="sp"></span><button class="small" data-act="swap">⇄ ${t.tmSwap}</button><button class="small" data-act="clear">${t.tmClear}</button><button class="small" data-act="link">${t.tmLink}</button>${videoBtn("teams")}<button class="small go" data-act="plan">${t.tmPlan}</button></div>`;
  html += TS.teams
    .map(
      (list, ti) =>
        `<div class="tmside" style="--tm:${SIDES[ti]}"><b class="tmname">${t.tmNames[ti]}</b><div class="tmfive">${list
          .map((k, i) => `<button class="tmslot${k ? "" : " empty"}" data-act="slot" data-t="${ti}" data-n="${i}">${k ? `<img src="${HERO[k].portrait}" alt=""><span>${esc(nm(HERO[k].name))}</span><small>${esc(nm(HERO[k].role))}</small>` : `<i>+</i><span>${t.tmEmpty}</span>`}</button>`)
          .join("")}</div></div>`
    )
    .join("");
  $("teams").innerHTML = html;
}

/** What is missing in a team, in words. */
function warnsOf(s, time) {
  const t = X();
  const out = [];
  if (!s.list.length) return out;
  if (!s.heal) out.push(put(t.tmWarn.heal, { h: names(HEROES.map((h) => h.key).filter((k) => healsOf(k, { sl: 1, pool: 1 }).some((x) => x.who === "one" || x.who === "area"))) }));
  const [type, most] = Object.entries(s.types).sort((a, b) => b[1] - a[1])[0];
  if (s.list.length > 2 && most / s.dps >= 0.7) out.push(put(t.tmWarn.type, { p: inPct(most / s.dps), t: nm(D.types[type].name).toLowerCase() }));
  if (!s.list.some((x) => HERO[x.key].role.en === "Tank")) out.push(t.tmWarn.tank);
  if (!s.control.length) out.push(t.tmWarn.control);
  if (s.list.length === 5 && time != null && time > SLOW_TOWER) out.push(t.tmWarn.tower);
  return out;
}

function drawSheet() {
  const t = X();
  const two = [0, 1].map(teamSheet);
  if (!two[0].list.length && !two[1].list.length) return void ($("sheet").innerHTML = `<div class="tmnone"><p>${t.tmNeed}</p><button class="btn go" data-act="example">${t.tmExample}</button></div>`);
  const time = two.map((s) => (s.list.length ? towerTime(s.list) : Infinity));
  const faces = (list) => (list.length ? `<span class="tmfaces">${list.map((k) => `<img src="${HERO[k].portrait}" alt="${esc(nm(HERO[k].name))}" title="${esc(nm(HERO[k].name))}">`).join("")}</span>` : `<span class="warn">${t.tmNobody}</span>`);
  // a number on each side, with bars that meet in the middle; the better one in bold
  const line = (f, vals, show, less) => {
    const ok = vals.map((v) => v != null && isFinite(v));
    const top = Math.max(...vals.filter((v, i) => ok[i]), 1e-9);
    const win = ok[0] && ok[1] && !same2(vals[0], vals[1]) ? (vals[0] > vals[1] !== !!less ? 0 : 1) : -1;
    const side = (i) => `<div class="tmv${win === i ? " top" : ""}" style="--tm:${SIDES[i]}"><b>${vals[i] == null ? t.tmWorking : ok[i] ? show(vals[i]) : "—"}</b><i style="width:${ok[i] ? (vals[i] / top) * 100 : 0}%"></i></div>`;
    return `<div class="tmrow">${side(0)}<span class="tmlabel"${t.tmTips[f] ? ` data-tip="text" data-text="${esc(t.tmTips[f])}"` : ""}>${t.tmRows[f]}</span>${side(1)}</div>`;
  };
  const cells = (f, show) => `<div class="tmrow"><div class="tmv">${show(two[0])}</div><span class="tmlabel">${t.tmRows[f]}</span><div class="tmv">${show(two[1])}</div></div>`;
  let html = line("total", two.map((s) => s.total), fmtInt) + line("dps", two.map((s) => s.dps), fmtInt);
  html += cells("types", (s) =>
    s.dps
      ? `<span class="tmmix">${Object.entries(s.types)
          .sort((a, b) => b[1] - a[1])
          .map(([k, v]) => `<i style="flex:${v};background:${D.types[k].color}" data-tip="text" data-text="${esc(nm(D.types[k].name))}: ${inPct(v / s.dps)}"></i>`)
          .join("")}</span><small>${Object.entries(s.types)
          .sort((a, b) => b[1] - a[1])
          .map(([k, v]) => `${esc(nm(D.types[k].name))} ${inPct(v / s.dps)}`)
          .join(" · ")}</small>`
      : "—"
  );
  html += line("heal", two.map((s) => s.heal), fmtInt);
  html += line("tower", time, (v) => fmtNum(v, 1) + " s", true);
  html += cells("control", (s) => faces(s.control)) + cells("climb", (s) => faces(s.climb));
  html += cells("roles", (s) => {
    const n = {};
    for (const x of s.list) n[nm(HERO[x.key].role)] = (n[nm(HERO[x.key].role)] || 0) + 1;
    return `<small>${Object.entries(n).map(([k, v]) => `${v} ${esc(k)}`).join(" · ") || "—"}</small>`;
  });
  html += `<div class="tmwarns">${two
    .map((s, i) => {
      const w = warnsOf(s, time[i]);
      return `<div style="--tm:${SIDES[i]}"><b>${t.tmNames[i]}</b>${s.list.length ? (w.length ? `<ul>${w.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : `<p>✓ ${t.tmGood}</p>`) : `<p class="m">—</p>`}</div>`;
    })
    .join("")}</div>`;
  $("sheet").innerHTML = html;
}
const same2 = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a));

/** How many duels a hero wins on average against a list of rivals (the hero itself counts as even). */
const against = (key, foes) => (foes.length ? foes.reduce((a, f) => a + (f === key ? 0.5 : rivalOf(key, f) ?? 0.5), 0) / foes.length : null);

function drawVersus() {
  const t = X();
  const [a, b] = TS.teams.map((l) => l.filter(Boolean));
  const cell = (w, tip, strong) => `<td class="${strong ? "avg2" : ""}" style="--v:${Math.abs(w - 0.5) * 120}%;--h:${w >= 0.5 ? "#338ced" : "#eb6263"}"${tip ? ` data-tip="text" data-text="${esc(tip)}"` : ""}>${inPct(w)}</td>`;
  let html = `<h2>${t.tmVs}</h2><div class="tmcols"><div>`;
  if (a.length && b.length) {
    html += `<p class="hint">${t.tmVsLead}</p><div class="cptw"><table class="cpvs tmvs"><thead><tr><th></th>${b.map((k) => `<th><img src="${HERO[k].portrait}" alt="${esc(nm(HERO[k].name))}" title="${esc(nm(HERO[k].name))}"></th>`).join("")}<th class="m">${t.tmAvg}</th></tr></thead><tbody>`;
    for (const x of a) html += `<tr><th style="--c:${SIDES[0]}"><span>${esc(nm(HERO[x].name))}</span></th>${b.map((y) => (x === y ? cell(0.5) : cell(rivalOf(x, y), put(t.tmCell, { a: nm(HERO[x].name), b: nm(HERO[y].name), w: inPct(rivalOf(x, y)) })))).join("")}${cell(against(x, b), "", true)}</tr>`;
    html += `<tr><th class="m">${t.tmAvg}</th>${b.map((y) => cell(1 - against(y, a), "", true)).join("")}${cell(a.reduce((s, x) => s + against(x, b), 0) / a.length, "", true)}</tr></tbody></table></div>`;
  }
  html += "</div><div>";
  for (const ti of [0, 1]) {
    const foes = TS.teams[1 - ti].filter(Boolean);
    if (!foes.length) continue;
    const best = HEROES.map((h) => h.key)
      .filter((k) => !TS.teams[ti].includes(k))
      .sort((x, y) => against(y, foes) - against(x, foes))
      .slice(0, 5);
    html += `<h3 style="color:${SIDES[ti]}">${put(t.tmBest, { t: t.tmNames[1 - ti].toLowerCase() })}</h3><p class="hint">${t.tmBestHint}</p><div class="tmbest">${best.map((k) => `<button data-act="add" data-t="${ti}" data-key="${k}"><img src="${HERO[k].portrait}" alt=""><span><b>${esc(nm(HERO[k].name))}</b><small>${esc(nm(HERO[k].role))}</small></span><em>${inPct(against(k, foes))}</em></button>`).join("")}</div>`;
  }
  $("versus").innerHTML = html + `</div></div><p class="note">${t.byNote}</p>`;
  $("versus").hidden = !a.length && !b.length;
}

function pickHeroFor(ti, i) {
  const t = X();
  const dlg = $("picker");
  const foes = TS.teams[1 - ti].filter(Boolean);
  const now = TS.teams[ti][i];
  const list = HEROES.map((h) => h.key).sort((a, b) => (foes.length ? against(b, foes) - against(a, foes) : 0));
  let html = `<div class="phead"><span class="dt">${put(t.tmPickTitle, { t: t.tmNames[ti].toLowerCase() })}</span><span class="sp"></span>${now ? `<button class="small danger" data-act="out" data-t="${ti}" data-n="${i}">${t.tmRemove}</button>` : ""}<button class="small xbtn" id="pclose" aria-label="×">✕</button></div><div class="plist">${foes.length ? `<p class="hint">${t.tmPickHint}</p>` : ""}<div class="tmbest">`;
  for (const k of list) {
    const taken = TS.teams[ti].includes(k) && k !== now;
    html += `<button class="${k === now ? "on" : ""}" data-act="put" data-t="${ti}" data-n="${i}" data-key="${k}"${taken ? " disabled" : ""}><img src="${HERO[k].portrait}" alt=""><span><b>${esc(nm(HERO[k].name))}</b><small>${esc(taken ? t.tmIn : nm(HERO[k].role))}</small></span>${foes.length ? `<em>${inPct(against(k, foes))}</em>` : ""}</button>`;
  }
  dlg.innerHTML = html + "</div></div>";
  $("pclose").onclick = () => dlg.close();
  dlg.showModal();
}

function drawAll() {
  drawTeams();
  drawSheet();
  drawVersus();
}
function teamsChanged() {
  saveTeams();
  drawAll();
}

const ACTS = {
  example: () => {
    TS.teams = cleanTeams([["marte", "ten-c-jones", "zara-lex", "kali", "hbv"], ["apex-9", "dr-j-stern", "artheya", "nitro", "caleo"]]);
    teamsChanged();
  },
  at: (d) => {
    TS.at = +d.n;
    teamsChanged();
  },
  slot: (d) => pickHeroFor(+d.t, +d.n),
  put: (d) => {
    TS.teams[+d.t][+d.n] = d.key;
    $("picker").close();
    teamsChanged();
  },
  out: (d) => {
    TS.teams[+d.t][+d.n] = null;
    $("picker").close();
    teamsChanged();
  },
  add: (d) => {
    const list = TS.teams[+d.t];
    const i = list.indexOf(null);
    if (i < 0) return note(X().tmFull);
    list[i] = d.key;
    teamsChanged();
  },
  swap: () => {
    TS.teams.reverse();
    teamsChanged();
  },
  clear: () => {
    TS.teams = cleanTeams(null);
    teamsChanged();
  },
  link: () => {
    const done = () => note(X().tmCopied);
    if (navigator.clipboard) navigator.clipboard.writeText(teamLink()).then(done, () => prompt(X().tmLink, teamLink()));
    else prompt(X().tmLink, teamLink());
  },
  // the strategy board keeps its steps and routes: only the heroes, the level and the credits change
  plan: () => {
    const [level, sl, credits] = BUILDS.moments[TS.at];
    const old = readJson("sv_plan");
    const was = Array.isArray(old.teams) ? old.teams : [];
    const spare = HEROES.map((h) => h.key);
    const teams = TS.teams.map((list, t) => ({
      level,
      sl,
      credits,
      siege: (was[t] && was[t].siege) || 0,
      heroes: list.map((k, i) => ({ hero: k || spare.filter((x) => !list.includes(x))[i], kit: "sim" })),
    }));
    localStorage.setItem("sv_plan", JSON.stringify({ steps: [{ name: "", pos: {}, arrows: [] }], ...old, v: 1, teams, on: true }));
    location.href = "map.html";
  },
};
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-act]");
  if (b && !b.disabled && ACTS[b.dataset.act]) ACTS[b.dataset.act](b.dataset);
});
startWiki("teams", drawAll);
