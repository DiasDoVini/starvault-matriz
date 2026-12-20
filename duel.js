// StarVault — Duelo: a página (a luta vem de sim.js).
"use strict";

// ------------------------------------------------------------------ state of the page

function loadDuel() {
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem("sv_duel") || "{}");
  } catch (e) {}
  DS = Object.assign({}, DUEL_DEFAULTS, saved);
  const pick = (want, fallback) => (HERO[want] ? want : fallback);
  const first = pick("marte", D.heroes[0].key),
    second = pick("kali", D.heroes[1].key);
  if (!Array.isArray(DS.sides) || DS.sides.length !== 2) DS.sides = [newSide(first), newSide(second)];
  // (until version 4 this one did nothing here)
  for (const s of DS.sides) if (s && Array.isArray(s.plan)) s.plan = s.plan.filter((p) => !asleep(s.hero, p, saved.v));
  if (saved.v !== 2) for (const s of DS.sides) if (s && Array.isArray(s.plan)) s.plan = s.plan.filter((p) => !(p.key === "s0" && s.hero === "caleo"));
  DS.sides = DS.sides.map((s, i) => {
    if (!s || !HERO[s.hero]) return newSide(i ? second : first);
    s.level = clamp(+s.level || 10, 1, D.maxLevel);
    s.sl = clamp(+s.sl || 3, 1, 5);
    s.hp = clamp(+s.hp || 100, 1, 100);
    s.cards = (Array.isArray(s.cards) ? s.cards : []).filter(([k]) => CARD[k]);
    s.mast = [0, 1, 2].map((k) => (Array.isArray(s.mast) && (s.mast[k] === 0 || s.mast[k] === 1) ? s.mast[k] : null));
    return syncPlan(s);
  });
  // a building, a creep or the Titan fights a hero, never another of them
  if (DS.sides.every((s) => unitOf(HERO[s.hero]))) DS.sides[1] = newSide(second);
  // (until version 3 the distance was fixed and started at 8 m)
  if (!(DS.v >= 3) && DS.dist === 8) DS.dist = DUEL_DEFAULTS.dist;
  DS.dist = clamp(+DS.dist || 0, 0, 60);
  DS.maxTime = clamp(+DS.maxTime || 120, 20, 300);
  DS.credits = clamp(+DS.credits || 14000, 1000, 24000);
  DS.rules = Object.assign({}, RULES, DS.rules);
  for (const k of Object.keys(RULES)) DS.rules[k] = clamp(isFinite(+DS.rules[k]) ? +DS.rules[k] : RULES[k], 0, k === "react" ? 3 : 100);
  DS.v = DUEL_DEFAULTS.v;
  if (!Array.isArray(DS.filter) || DS.filter.length !== 4) DS.filter = DUEL_DEFAULTS.filter.slice();
}
const saveDuel = () => localStorage.setItem("sv_duel", JSON.stringify(DS));

// ------------------------------------------------------------------ what a kit does, in words

const chipsHtml = (chips) => chips.map(([text, col]) => `<span class="kchip" style="--c:${col}">${esc(text)}</span>`).join("");

// ------------------------------------------------------------------ the page

function duelTexts() {
  const t = X();
  document.documentElement.lang = S.lang === "pt" ? "pt-BR" : "en";
  document.title = t.title;
  document.querySelectorAll("[data-d]").forEach((el) => (el.textContent = t[el.dataset.d]));
  document.querySelectorAll(".lang button").forEach((b) => b.classList.toggle("on", b.dataset.lang === S.lang));
  // only the changed base values count here (the matrix's masteries and ability picks are its own)
  const n = Object.keys(S.edits.rules || {}).filter((k) => k === "bowMax" || k === "lowHp" || k === "berserk" || k === "berserkBelow" || k === "range" || k === "rangeM").length + Object.values(S.edits.heroes || {}).reduce((a, h) => a + Object.keys(h).length, 0);
  $("edited").hidden = !n;
  $("edited").textContent = "● " + put(t.edited, { n });
}

function slider(id, label, min, max, value, unit) {
  return `<label class="sl"><span>${esc(label)}</span><input type="range" data-k="${id}" min="${min}" max="${max}" value="${value}" style="--p:${((value - min) / (max - min)) * 100}%"><output>${value}${unit || ""}</output></label>`;
}

/** One form of the primary attack in words: damage, type and pace. */
function formLine(side, f, row) {
  const t = X();
  let pace;
  if (f.k === 0 && row.stock > 1) pace = put(t.burst, { n: row.stock, g: fmtNum(f.fire, 2), x: fmtNum(f.every, 2) });
  else pace = put(f.k === 0 && row.minimum ? t.least : t.every, { x: fmtNum(f.every, 2) });
  if (f.k === 0 && f.energy && !(row.stock > 1) && f.energy[0] > f.energy[1]) pace += " · " + put(t.energy, { s: fmtNum(1 / (f.energy[0] - f.energy[1]), 1) });
  return `${esc(nm(D.types[f.type].name))} · ${put(t.cDmg, { v: fmtInt(f.base) })} · ${esc(pace)}`;
}

/** The primary attack: its forms, how much each is used and how far it reaches. */
function primaryHtml(side, p, metres) {
  const t = X();
  const row = mainRow(p.hero);
  const d = fmtNum(metres, 1);
  if (p.forms.length < 2) {
    const f = p.forms[0];
    return `<p class="pline"><b>${esc(nm(row.name))}</b> <span class="m">· ${formLine(side, f, row)}${f.reach != null ? ` · ${t.upTo} ${fmtNum(f.reach, 1)} m` : ""}</span>${reaches(f, metres) ? "" : ` <span class="warn">${put(t.outOfReach, { d })}</span>`}</p>`;
  }
  const [a, b] = p.forms;
  let html = `<div class="pickf"><span>${t.pick}</span><div class="seg">${["best", "mix"].map((k) => `<button data-act="pick" data-v="${k}" class="${side.pick === k ? "on" : ""}" aria-pressed="${side.pick === k}">${t.picks[k]}</button>`).join("")}</div></div>`;
  if (side.pick === "best") html += `<p class="hint">${t.pickHint}</p>`;
  else html += `<div class="mix"><span><b>${esc(nm(a.name))}</b> <output data-mix="0">${100 - side.mix}%</output></span><input type="range" data-k="mix" min="0" max="100" step="5" value="${side.mix}" style="--p:${side.mix}%" aria-label="${esc(t.mixHint)}"><span><output data-mix="1">${side.mix}%</output> <b>${esc(nm(b.name))}</b></span></div><p class="hint">${t.mixHint}</p>`;
  for (const f of p.forms) {
    const here = reaches(f, metres);
    html += `<div class="form${here ? "" : " far"}"><div><b>${esc(nm(f.name))}</b> <span class="m">· ${formLine(side, f, row)}</span>`;
    if (f.cone && here) html += `<br><span class="m">${put(t.pellets, { d, p: fmtNum(pelletShare(metres) * 100, 0) })}</span>`;
    if (!here) html += ` <span class="warn">${put(t.outOfReach, { d })}</span>`;
    html += `</div><label class="reach">${t.from} <input type="number" data-act="from" data-f="${f.k}" min="0" max="60" step="1" value="${fmtPlain(f.from)}" aria-label="${esc(nm(f.name))}: ${t.from}"> ${t.upTo} <input type="number" data-act="reach" data-f="${f.k}" min="0" max="60" step="1" value="${f.reach == null ? "" : fmtPlain(f.reach)}" placeholder="${t.reachAny}" aria-label="${esc(nm(f.name))}: ${t.upTo}"> m</label></div>`;
    if (f.procEvery) {
      const kit = K.heroes[side.hero];
      const tier = kit.masteries.findIndex((pair) => pair.some((o) => o.some((c) => c.c === "add" && c.act.st === "stun" && kit.skills[c.slot].more && kit.skills[c.slot].more.variant)));
      const opt = tier < 0 ? -1 : kit.masteries[tier].findIndex((o) => o.some((c) => c.c === "add" && c.act.st === "stun"));
      if (f.procs.length) html += `<label class="check mini"><input type="checkbox" data-act="proc" ${side.proc ? "checked" : ""}><span>${put(t.proc, { s: fmtNum(f.procEvery, 0) })}</span></label>`;
      else if (tier >= 0) html += `<p class="hint">${esc(put(t.procNeeds, { m: nm(p.hero.masteries[tier][opt].name), s: fmtNum(f.procEvery, 0) }))}</p>`;
    }
  }
  if (!p.forms.some((f) => reaches(f, metres) && (side.pick === "best" || f.weight > 0 || f.first))) html += `<p class="warn">${put(t.noForm, { d })}</p>`;
  return html;
}

/** What the fighter does about the distance: the way, the metres, and what that means in words. */
function moveHtml(side, p) {
  const t = X();
  const w = p.want;
  let html = `<div class="movef"><div class="seg">${MOVES.map((k) => `<button data-act="move" data-v="${k}" class="${side.move.k === k ? "on" : ""}" aria-pressed="${side.move.k === k}">${t.moves[k]}</button>`).join("")}</div>`;
  if (side.move.k !== "stay") html += `<label class="reach">${t.moveAt[side.move.k]} <input type="number" data-act="moveAt" min="0" max="60" step="1" value="${side.move.at == null ? "" : fmtPlain(side.move.at)}" placeholder="${fmtPlain(Math.round(w.at * 10) / 10)}"> m</label>`;
  html += `</div><p class="hint">${esc(put(t.moveSays[w.k], { d: fmtNum(w.at ?? 0, 1) }))}`;
  if (w.k !== "stay" && p.speed) html += ` ${esc(put(t.moveSpeed, { v: fmtNum(p.speed[0], 1) }))}`;
  return html + "</p>";
}

/** Will this condition never hold, because nobody uses what it waits for? */
function condIdle(i, c, ready) {
  if (c.k !== "foeUses" && c.k !== "foeCd" && c.k !== "meUsed") return false;
  const items = ready[c.k === "meUsed" ? i : 1 - i].items;
  return !items.some((x) => c.a === "any" || (c.a === "control" ? x.hard : x.key === c.a));
}

/** One ability or active card of the plan: what it does, and the chain of conditions that leads to its use. */
function useHtml(i, p, idx, ready) {
  const t = X();
  const side = DS.sides[i];
  const kit = kitOfKey(side, p.key);
  if (!kit) return "";
  const isCard = p.key[0] === "c";
  const name = isCard ? nm(CARD[p.key.slice(2)].name) : nm(kit.name);
  const copies = isCard ? (side.cards.find(([k]) => k === p.key.slice(2)) || [0, 1])[1] : side.sl;
  // an ability with the masteries picked; a card by its copies
  const pr = isCard ? prepareKit(kit, copies, side.level, null, name, true, null, true) : Object.assign({}, ready[i].skills[+p.key.slice(1)]);
  readyForUse(pr, p);
  const chips = kitChips(pr);
  const col = isCard ? KIND_COLOR.active : SLOT_HEX[+p.key.slice(1) + 1] || SLOT_HEX[3];
  const meta = [isCard ? t.card : null, pr.cooldown != null ? put(pr.gauge ? t.barFills : t.cooldown, { x: fmtNum(pr.cooldown, 1) }) : chips.length ? t.once : null, pr.cast > 0 && chips.length ? put(t.cast, { x: fmtNum(pr.cast, 2) }) : null].filter(Boolean).join(" · ");
  let html = `<div class="scard${p.on && chips.length ? "" : " off"}" style="--c:${col}" data-i="${idx}"><div class="shead">
      <span class="ord"><button data-act="up" ${idx ? "" : "disabled"} title="${t.earlier}" aria-label="${t.earlier}">▲</button><button data-act="down" ${idx + 1 < side.plan.length ? "" : "disabled"} title="${t.later}" aria-label="${t.later}">▼</button></span>
      <div class="pbody"><div class="pname">${isCard ? (CARD[p.key.slice(2)].icon ? `<img class="kimg" src="${CARD[p.key.slice(2)].icon}" alt="">` : "") : skillIcon(HERO[side.hero], +p.key.slice(1))}<b>${esc(name)}</b>${meta ? ` <span class="m">· ${esc(meta)}</span>` : ""}${kit.weak ? ` <span class="weak" title="${t.weak}">~</span>` : ""}</div>
      <div class="kchips">${chips.length ? chipsHtml(chips) : `<span class="m">${t.nothing}</span>`}</div></div>
      ${chips.length ? `<label class="switch" title="${t.useIt}"><input type="checkbox" data-act="on" ${p.on ? "checked" : ""} aria-label="${t.useIt}: ${esc(name)}"><i></i></label>` : ""}</div>`;
  if (!p.on || !chips.length) return html + "</div>";
  // the chain: WHEN (a and b) or (c) → USE
  html += `<div class="flow"><span class="node">${t.when}</span><div class="ways">`;
  if (!p.when.length) html += `<div class="way"><span class="cblk ready">${t.ready}</span><button class="cadd" data-act="cond" data-g="-1">${t.addCond}</button></div>`;
  else {
    p.when.forEach((g, gi) => {
      if (gi) html += `<div class="orline"><span>${t.or}</span></div>`;
      html += `<div class="way">`;
      g.forEach((c, ci) => {
        if (ci) html += `<span class="link">${t.and}</span>`;
        const idle = condIdle(i, c, ready);
        html += `<span class="cblk ${CONDS[c.k].cat}${idle ? " idle" : ""}" data-g="${gi}" data-n="${ci}"><span class="ctext">${condHtml(i, p.key, c, true)}</span><button class="x" data-act="uncond" title="${t.removeCond}" aria-label="${t.removeCond}">×</button>${idle ? `<em>${c.k === "meUsed" ? t.neverMe : t.never}</em>` : ""}</span>`;
      });
      html += `<button class="cadd" data-act="cond" data-g="${gi}">${t.addAnd}</button></div>`;
    });
    html += `<div class="way"><button class="cadd" data-act="cond" data-g="-1">${t.addOr}</button></div>`;
  }
  html += `</div><span class="node go">${t.then}</span></div>`;
  if (pr.feet) {
    html += `<div class="sopt"><label>${t.throwAt} <select data-act="aim"><option value="me" ${pr.feet.me ? "selected" : ""}>${t.throwMe}</option><option value="foe" ${pr.feet.me ? "" : "selected"}>${t.throwFoe}</option></select></label>`;
    if (pr.feet.me && p.when.some((g) => g.some((c) => c.k === "foeUses"))) html += `<span class="m">${put(t.guardHint, { s: fmtNum(pr.feet.immune, 2) })}</span>`;
    html += "</div>";
  }
  if (pr.gauge)
    html += `<div class="sopt"><label>${t.barFrom} <input type="number" data-act="from" min="1" max="100" step="5" value="${fmtPlain(pr.gauge.from * 100)}"> ${t.barFromOf}</label><span class="m">${t.barHint}</span></div>`;
  if (pr.zoned) {
    const all = Math.max(...pr.acts.filter((a) => (a.do === "dot" && a.zone && !a.homing) || (a.do === "status" && !a.me)).map((a) => a.dur));
    html += `<div class="sopt"><label>${t.stay} <input type="number" data-act="stay" min="0" max="${fmtPlain(all)}" step="0.5" value="${fmtPlain(Math.min(pr.stay ?? all, all))}"> ${put(t.stayOf, { n: fmtNum(all, 1) })}</label><span class="m">${t.stayHint}</span></div>`;
  }
  return html + "</div>";
}

/** Is each fighter played by somebody with a level of skill? */
const played = () => DS.sides.some((s) => s.ai);
/** Both are played or neither is; a tower, a creep or the Titan plays by itself. */
function evenPlayers() {
  const on = played();
  for (const s of DS.sides) {
    if (!on || unitOf(HERO[s.hero])) delete s.ai;
    else s.ai = clamp(Math.round(+s.ai) || 3, 1, 4);
  }
}
/** How many fights of these settings are played: those of the AI go step by step over the ground. */
const fightCount = () => (played() ? 150 : COUNT);

const levelHtml = (i) => `<div class="seg lvls" role="group" aria-label="${esc(X().aiLevel)}">${X().aiNames.map((n, k) => `<button data-i="${i}" data-ai="${k + 1}" class="${DS.sides[i].ai === k + 1 ? "on" : ""}" aria-pressed="${DS.sides[i].ai === k + 1}"><span class="pips" aria-hidden="true">${[0, 1, 2, 3].map((d) => `<i class="${d <= k ? "in" : ""}"></i>`).join("")}</span>${n}</button>`).join("")}</div><p class="hint">${X().aiSays[(DS.sides[i].ai || 3) - 1]}</p>`;

let LEVELS_WERE = [3, 3];
/** Who plays: the fixed chances, or somebody with a level of skill on each side. */
function drawWho() {
  const t = X();
  const on = played();
  const names = sideNames();
  const el = $("who");
  el.innerHTML =
    `<div class="whoh"><h2>${t.whoPlays}</h2><div class="seg">${t.whoWays.map((w, k) => `<button data-way="${k}" class="${!!k === on ? "on" : ""}${k ? " pbeta" : ""}" aria-pressed="${!!k === on}">${w}${k ? '<span class="beta">BETA</span>' : ""}</button>`).join("")}</div><p class="hint">${on ? t.whoHint : t.whoOff}</p></div>` +
    (on ? `<div class="whos">${DS.sides.map((s, i) => (s.ai ? `<div style="--c:${SIDE_HEX[i]}"><b>${tile(HERO[s.hero])}${esc(names[i])}</b>${levelHtml(i)}</div>` : "")).join("")}</div>` : "");
  el.querySelectorAll("[data-way]").forEach(
    (b) =>
      (b.onclick = () => {
        if ((b.dataset.way === "1") === played()) return;
        if (played()) LEVELS_WERE = DS.sides.map((s, i) => s.ai || LEVELS_WERE[i]);
        DS.sides.forEach((s, i) => (b.dataset.way === "1" ? (s.ai = LEVELS_WERE[i]) : delete s.ai));
        refresh();
        drawSettings();
        $("who").querySelector(`[data-way="${b.dataset.way}"]`).focus();
      })
  );
  el.querySelectorAll("[data-ai]").forEach(
    (b) =>
      (b.onclick = () => {
        DS.sides[+b.dataset.i].ai = +b.dataset.ai;
        refresh();
        $("who").querySelector(`[data-i="${b.dataset.i}"][data-ai="${b.dataset.ai}"]`).focus();
      })
  );
}

/** The parts of a fighter open and close; phones start with the cards only. */
const FOLDS = {};
const fold = (key, title, now, body) => `<details class="fold" data-fold="${key}" ${FOLDS[key] ?? (!PHONE.matches || key === "cards") ? "open" : ""}><summary><span>${title}</span>${now ? `<span class="m">${esc(now)}</span>` : ""}</summary>${body}</details>`;

function fighterHtml(i) {
  const t = X();
  const side = DS.sides[i];
  const hero = HERO[side.hero];
  const hk = K.heroes[side.hero];
  const role = nm(hero.role) + (hero.structure ? " · " + put(t.hpOf, { n: fmtInt(hero.health[0]) }) : "");
  let html = `<div class="fhead" style="--c:${SIDE_HEX[i]}"><button class="face" data-act="hero" aria-label="${esc(t.pickHero)}">${tile(hero)}</button><div class="ht"><span class="ftag">${t.fighter[i]}</span><b class="dt">${esc(nm(hero.name))}</b><span class="m">${esc(role)}</span></div><span class="sp"></span><button class="small" data-act="hero">${t.change}</button></div>`;
  // a tower or the core: its health, and for the tower, its aim and the creeps that hold it for a while
  if (hero.structure) {
    html += slider("hp", t.hp0, 1, 100, side.hp, "%");
    const row = hero.rows[0];
    if (row) {
      html += `<h3>${t.primary}</h3>${slider("acc.p", t.aimTower, 0, 100, side.acc.p, "%")}`;
      html += `<label class="rule"><span>${t.creeps}</span><span class="cnum"><input type="number" data-act="creeps" min="0" max="300" step="1" value="${side.creeps || 0}"> s</span></label><p class="hint">${t.creepsHint}</p>`;
    }
    const v = row ? hero.values[row.value] : null;
    html += `<p class="hint">${esc(put(row ? t.towerNote : t.coreNote, { d: v ? fmtInt(v.base[0]) : "", s: row ? fmtNum(row.every[0], 1) : "" }))}</p>`;
    return html;
  }
  // a creep or the Titan: how far into the match (or its level), its health and its aim
  if (hero.npc) {
    const v = hero.values[0];
    const at = side.level - 1;
    html += slider("level", hero.by === "tier" ? t.level : t.minute, 1, hero.health.length, side.level) + slider("hp", t.hp0, 1, 100, side.hp, "%");
    html += `<h3>${t.primary}: ${esc(nm(v.name))}</h3>${slider("acc.p", t.aimUnit, 0, 100, side.acc.p, "%")}`;
    html += `<p class="hint">${esc(put(t.unitNote[hero.npc === "titan" ? "titan" : hero.by], { h: fmtInt(hero.health[at] + hero.shield[at]), d: fmtInt(v.base[at]), s: fmtNum(hero.rows[0].every[0], 1) }))}</p>`;
    return html;
  }
  const ready = DS.sides.map((s) => prepare(specOf(s), LIVE(), []));
  html += slider("level", t.level, 1, D.maxLevel, side.level) + slider("sl", t.skill, 1, 5, side.sl) + slider("hp", t.hp0, 1, 100, side.hp, "%");
  html += fold("cards", t.cards, side.cards.length ? String(side.cards.length) : "", '<div class="cards"></div>');
  if (side.ai) html += fold("aim", t.aim, "", `<p class="hint">${t.aiAim}</p>`);
  else html += fold("aim", t.aim, `${side.acc.p}% · ${side.acc.a}%`, `${slider("acc.p", t.aimP, 0, 100, side.acc.p, "%")}${slider("acc.a", t.aimA, 0, 100, side.acc.a, "%")}<p class="hint">${t.aimHint}</p>`);
  html += fold("primary", t.primary, "", primaryHtml(side, ready[i], WALK.settle(ready[0], ready[1], DS.dist)));
  html += fold("move", t.move, "", moveHtml(side, ready[i]));
  // masteries
  let mast = "";
  (hero.masteries || []).forEach((pair, tier) => {
    const open = side.level >= 5 * (tier + 1);
    mast += `<div class="mtier${open ? "" : " shut"}"><div class="mlv"><b>${put(t.mastLevel, { n: 5 * (tier + 1) })}</b><span class="${open ? "m" : "warn"}">${open ? t.pickOne : put(t.opensAt, { n: 5 * (tier + 1) })}</span></div><div class="mpair">`;
    pair.forEach((m, opt) => {
      const lines = hk ? masteryLines(side, tier, opt) : [];
      mast += `<button class="mopt${side.mast[tier] === opt ? " on" : ""}${lines.length ? "" : " flat"}" data-act="mast" data-t="${tier}" data-o="${opt}" aria-pressed="${side.mast[tier] === opt}"><b>${esc(nm(m.name))}</b><span>${esc(nm(m.text))}</span><i>${esc(lines.length ? lines.join(" · ") : t.nothing)}</i></button>`;
    });
    mast += "</div></div>";
  });
  html += fold("mast", t.masteries, `${side.mast.filter((m) => m != null).length}/${(hero.masteries || []).length}`, mast);
  // the strategy: abilities and active cards, with their conditions
  const plan = side.plan.map((p, idx) => useHtml(i, p, idx, ready)).join("");
  return html + fold("plan", t.plan, side.plan.length ? String(side.plan.length) : "", `<div class="stitle"><p class="hint">${side.ai ? t.aiPlan : t.planHint}</p><button class="small" data-act="resetPlan">${t.resetPlan}</button></div><div class="plan">${plan}</div>`);
}

/** The window that adds a condition to an ability: to the group g, or a new one (-1). */
function pickCond(i, idx, g) {
  const t = X();
  const p = DS.sides[i].plan[idx];
  const kit = kitOfKey(DS.sides[i], p.key);
  const name = p.key[0] === "c" ? nm(CARD[p.key.slice(2)].name) : nm(kit.name);
  const make = (k, o) => Object.assign({ k }, CONDS[k], { cat: undefined }, o);
  const mine = namedUses(i, p.key);
  const theirs = namedUses(1 - i);
  const list = [
    ...[["foeUses", { a: "control" }], ["foeUses", { a: "any" }], ...theirs.map(([a]) => ["foeUses", { a }]), ["foeHas", { st: "cantAct" }], ["foeHas", { st: "still" }], ["foeHas", { st: "slow" }], ["foeHas", { st: "invincible", not: true }], ["foeHp", {}], ...theirs.slice(-1).map(([a]) => ["foeCd", { a }])],
    ...[["meHp", {}], ...mine.map(([a]) => ["meUsed", { a }]), ["meHas", { st: "slow" }], ["meHas", { st: "poison" }], ["meHas", { st: "haste" }]],
    ...[["time", {}], ["dist", {}]],
  ].map(([k, o]) => make(k, o));
  openDialog((dlg, done) => {
    let html = `<div class="phead"><span class="dt">${esc(put(t.condTitle, { l: name }))}</span><span class="sp"></span><button class="small xbtn" id="pclose" aria-label="${t.close}">✕</button></div><div class="plist"><p class="hint">${t.condHint}</p>`;
    for (const cat of ["foe", "me", "fight"]) {
      html += `<h3>${t.cats[cat]}</h3><div class="cgrid">`;
      list.forEach((c, n) => (html += CONDS[c.k].cat === cat ? `<button class="cwhen ${cat}" data-n="${n}"><span>${condHtml(i, p.key, c, false)}</span></button>` : ""));
      html += "</div>";
    }
    dlg.innerHTML = html + "</div>";
    done();
    $("pclose").onclick = () => dlg.close();
    dlg.querySelectorAll(".cwhen").forEach(
      (b) =>
        (b.onclick = () => {
          const c = JSON.parse(JSON.stringify(list[+b.dataset.n]));
          if (g < 0) p.when.push([c]);
          else p.when[g].push(c);
          dlg.close();
          refresh();
        })
    );
  });
}

function cardBox(box, i) {
  const t = X();
  const list = DS.sides[i].cards;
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
          refresh();
        })
    );
    chip.querySelector(".x").onclick = () => {
      list.splice(idx, 1);
      syncPlan(DS.sides[i]);
      refresh();
    };
    box.appendChild(chip);
  });
  const add = document.createElement("button");
  add.className = "small";
  add.textContent = t.addCard;
  add.onclick = () => pickCard(i);
  box.appendChild(add);
}

/** A window to pick something; the tooltip goes inside it while it is open (a modal covers the rest of the page). */
function openDialog(paint) {
  const dlg = $("picker");
  const box = $("tip");
  paint(dlg, () => dlg.appendChild(box));
  dlg.onmousemove = (e) => duelTip(e);
  dlg.onmouseleave = () => (box.style.display = "none");
  dlg.onclose = () => {
    box.style.display = "none";
    document.body.appendChild(box);
    dlg.innerHTML = "";
  };
  if (!dlg.open) dlg.showModal();
}

function pickCard(i) {
  const t = X();
  const side = DS.sides[i];
  const taken = new Set(side.cards.map(([k]) => k));
  let q = "";
  openDialog((dlg, done) => {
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
      done();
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
            side.cards.push([b.dataset.key, 1]);
            syncPlan(side);
            dlg.close();
            refresh();
          })
      );
    };
    paint();
  });
  $("pq").focus();
}

function pickHero(i) {
  const t = X();
  openDialog((dlg, done) => {
    let html = `<div class="phead"><span class="dt">${t.fighter[i]}: ${t.pickHero.toLowerCase()}</span><span class="sp"></span><button class="small xbtn" id="pclose" aria-label="${t.close}">✕</button></div><div class="plist"><div class="pgrid heroes">`;
    const card = (h) => `<button class="pcard${h.key === DS.sides[i].hero ? " on" : ""}" data-key="${h.key}">${tile(h)}<span class="ht"><b>${esc(nm(h.name))}</b><span class="m">${esc(nm(h.role))}</span></span></button>`;
    for (const h of HEROES) html += card(h);
    html += "</div>";
    // a tower, the core, a creep or the Titan, when the other fighter is a hero
    if (!unitOf(HERO[DS.sides[1 - i].hero]))
      for (const [title, has] of [
        [t.structuresH, (h) => h.structure],
        [t.unitsH, (h) => h.npc],
      ])
        html += `<h3>${title}</h3><div class="pgrid heroes">${D.heroes.filter(has).map(card).join("")}</div>`;
    dlg.innerHTML = html + "</div>";
    done();
    $("pclose").onclick = () => dlg.close();
    dlg.querySelectorAll(".pcard").forEach(
      (b) =>
        (b.onclick = () => {
          const old = DS.sides[i];
          if (b.dataset.key !== old.hero) {
            // another character: its own abilities and masteries; level, cards, their plan and the aim stay
            // (between a hero and the rest the aim and the level start over)
            const kind = (k) => HERO[k].structure || HERO[k].by || "hero";
            const same = kind(b.dataset.key) === kind(old.hero);
            DS.sides[i] = syncPlan({ hero: b.dataset.key, level: same ? old.level : kind(b.dataset.key) === "tier" ? 1 : 10, sl: old.sl, hp: old.hp, cards: old.cards, mast: [null, null, null], plan: old.plan.filter((p) => p.key[0] === "c"), acc: same ? old.acc : undefined, creeps: old.creeps, ai: old.ai || DS.sides[1 - i].ai });
          }
          dlg.close();
          refresh();
        })
    );
  });
}

function drawFighter(i) {
  const el = $(i ? "fb" : "fa");
  const side = DS.sides[i];
  el.innerHTML = fighterHtml(i);
  if (el.querySelector(".cards")) cardBox(el.querySelector(".cards"), i);
  el.querySelectorAll('[data-act="hero"]').forEach((b) => (b.onclick = () => pickHero(i)));
  el.querySelectorAll(".fold > summary").forEach((x) => (x.onclick = () => (FOLDS[x.parentElement.dataset.fold] = !x.parentElement.open)));
  el.querySelectorAll('input[type="range"]').forEach((r) => {
    r.oninput = () => {
      const [k, sub] = r.dataset.k.split(".");
      if (sub) side[k][sub] = +r.value;
      else side[k] = +r.value;
      r.style.setProperty("--p", ((r.value - r.min) / (r.max - r.min)) * 100 + "%");
      if (k === "mix") el.querySelectorAll("[data-mix]").forEach((o) => (o.textContent = (o.dataset.mix === "1" ? +r.value : 100 - r.value) + "%"));
      else r.nextElementSibling.textContent = r.value + (k === "hp" || k === "acc" ? "%" : "");
      saveDuel();
      run();
    };
    // the numbers on the cards of this panel follow the levels: redraw it when the slider is let go
    r.onchange = () => {
      drawFighter(i);
      // (where the fight happens depends on both)
      drawFighter(1 - i);
    };
  });
  const own = (act) => [...el.querySelectorAll(`[data-act="${act}"]`)].filter((x) => !x.closest(".scard"));
  own("pick").forEach((b) => (b.onclick = () => {
    side.pick = b.dataset.v;
    refresh();
  }));
  own("move").forEach((b) => (b.onclick = () => {
    // a distance chosen for one way of moving means something else in another
    if (side.move.k !== b.dataset.v) side.move = { k: b.dataset.v, at: null };
    refresh();
  }));
  own("moveAt").forEach((x) => (x.onchange = () => {
    side.move.at = x.value.trim() === "" ? null : clamp(+x.value || 0, 0, 60);
    refresh();
  }));
  own("from").forEach((x) => (x.onchange = () => {
    side.from[x.dataset.f] = clamp(+x.value || 0, 0, 60);
    refresh();
  }));
  el.querySelectorAll(".scard").forEach((rowEl) => {
    const idx = +rowEl.dataset.i;
    const p = side.plan[idx];
    const at = (act, what, fn) => rowEl.querySelectorAll(`[data-act="${act}"]`).forEach((x) => (x[what] = (e) => fn(x, e)));
    const move = (d) => {
      const j = idx + d;
      if (j < 0 || j >= side.plan.length) return;
      [side.plan[idx], side.plan[j]] = [side.plan[j], side.plan[idx]];
      refresh();
    };
    at("up", "onclick", () => move(-1));
    at("down", "onclick", () => move(1));
    at("on", "onchange", (x) => {
      p.on = x.checked;
      refresh();
    });
    at("cond", "onclick", (x) => pickCond(i, idx, +x.dataset.g));
    at("uncond", "onclick", (x) => {
      const b = x.closest(".cblk");
      p.when[+b.dataset.g].splice(+b.dataset.n, 1);
      p.when = p.when.filter((g) => g.length);
      refresh();
    });
    at("aim", "onchange", (x) => {
      p.aim = x.value;
      refresh();
    });
    at("from", "onchange", (x) => {
      p.from = x.value === "" ? undefined : clamp(Math.round(+x.value) || 1, 1, 100);
      refresh();
    });
    at("stay", "onchange", (x) => {
      p.stay = x.value === "" ? undefined : clamp(+x.value || 0, 0, +x.max);
      refresh();
    });
    rowEl.querySelectorAll("[data-c]").forEach(
      (x) =>
        (x.onchange = () => {
          const b = x.closest(".cblk");
          const c = p.when[+b.dataset.g][+b.dataset.n];
          const k = x.dataset.c;
          c[k] = k === "not" ? x.value === "1" : k === "s" || k === "v" ? clamp(+x.value || 0, +x.min, +x.max) : x.value;
          refresh();
        })
    );
  });
  el.querySelectorAll('[data-act="reach"]').forEach(
    (x) =>
      (x.onchange = () => {
        side.reach[x.dataset.f] = x.value.trim() === "" ? null : clamp(+x.value || 0, 0, 60);
        refresh();
      })
  );
  el.querySelectorAll('[data-act="proc"]').forEach(
    (x) =>
      (x.onchange = () => {
        side.proc = x.checked;
        refresh();
      })
  );
  const reset = el.querySelector('[data-act="resetPlan"]');
  if (reset)
    reset.onclick = () => {
      side.plan = [];
      syncPlan(side);
      refresh();
    };
  el.querySelectorAll('[data-act="creeps"]').forEach(
    (x) =>
      (x.onchange = () => {
        side.creeps = clamp(Math.round(+x.value) || 0, 0, 300);
        refresh();
      })
  );
  el.querySelectorAll('[data-act="mast"]').forEach(
    (b) =>
      (b.onclick = () => {
        const tier = +b.dataset.t,
          opt = +b.dataset.o;
        side.mast[tier] = side.mast[tier] === opt ? null : opt;
        refresh();
      })
  );
}

/** What states do to the chance to hit, and the time to react: this page's own numbers, all open to change. */
function rulesHtml() {
  const t = X();
  const f = (k, label, unit, max, step) => `<label class="rule"><span>${label}</span><span class="cnum"><input type="number" data-rule="${k}" min="0" max="${max}" step="${step}" value="${DS.rules[k]}"> ${unit}</span></label>`;
  return `<details class="help rules"><summary>${t.rulesT}</summary><p class="hint">${played() ? t.aiRules : t.rulesHint}</p><div class="rgrid">${played() ? f("blind", t.rBlind, t.ptsU, 100, 5) : `${f("slow", t.rSlow, t.ptsU, 100, 5)}${f("still", t.rStill, "%", 100, 5)}${f("haste", t.rHaste, t.ptsU, 100, 5)}${f("small", t.rSmall, t.ptsU, 100, 5)}${f("blind", t.rBlind, t.ptsU, 100, 5)}${f("react", t.rReact, "s", 3, 0.05)}`}${f("back", t.rBack, "%", 100, 5)}</div></details>`;
}

function drawSettings() {
  const t = X();
  const el = $("fight");
  el.innerHTML = `<h2>${t.fight}</h2><div class="fset">${slider("dist", t.distance, 0, 60, DS.dist, " m")}${slider("maxTime", t.limit, 20, 300, DS.maxTime, " s")}<label class="check"><input type="checkbox" id="abil" ${DS.abil ? "checked" : ""}><span>${t.useAbil}</span></label><button class="small" id="swap">${t.swap}</button></div>` + rulesHtml();
  el.querySelectorAll("[data-rule]").forEach(
    (x) =>
      (x.onchange = () => {
        DS.rules[x.dataset.rule] = clamp(isFinite(+x.value) && x.value !== "" ? +x.value : RULES[x.dataset.rule], +x.min, +x.max);
        x.value = DS.rules[x.dataset.rule];
        saveDuel();
        run();
      })
  );
  el.querySelectorAll('input[type="range"]').forEach((r) => {
    r.oninput = () => {
      DS[r.dataset.k] = +r.value;
      r.style.setProperty("--p", ((r.value - r.min) / (r.max - r.min)) * 100 + "%");
      r.nextElementSibling.textContent = r.value + (r.dataset.k === "dist" ? " m" : " s");
      saveDuel();
      run();
    };
    // what reaches the rival depends on the distance
    r.onchange = () => r.dataset.k === "dist" && refresh();
  });
  $("abil").onchange = (e) => {
    DS.abil = e.target.checked;
    refresh();
  };
  $("swap").onclick = () => {
    DS.sides.reverse();
    refresh();
  };
}

/** Everything again after a change. */
let BUILDING = null;
function refresh() {
  evenPlayers();
  saveDuel();
  drawWho();
  drawFighter(0);
  drawFighter(1);
  // the kit comparison is between heroes: it comes and goes with anything else in the fight
  const b = DS.sides.some((s) => unitOf(HERO[s.hero]));
  if (BUILDING !== null && b !== BUILDING) drawAuto();
  BUILDING = b;
  run();
}

let waiting = 0;

/** Runs the fights again: at once, or when the browser next draws while a slider is being dragged. */
function run() {
  if (waiting) return;
  waiting = requestAnimationFrame(() => {
    waiting = 0;
    FIGHTS = manyFights(DS.sides.map(specOf), { dist: DS.dist, maxTime: DS.maxTime, abilities: DS.abil }, DS.rules, fightCount());
    drawScore();
    // a fight asked for (by a saved duel or a link) is shown when these are the same fights
    showFight(WANTED && FIGHTS.list.some((f) => f.seed === WANTED) ? WANTED : FIGHTS.typical);
    WANTED = null;
    staleKits();
  });
}
let WANTED = null;
/** The odds, always in sight while the fighters are being set up. */
function drawScore() {
  const f = FIGHTS;
  const names = sideNames();
  const pc = (k) => fmtNum((f.wins[k] / f.count) * 100, 0) + "%";
  const bar = [[f.wins[0], SIDE_HEX[0]], [f.none, "#4b3a80"], [f.wins[1], SIDE_HEX[1]]].map(([n, c]) => (n ? `<i style="flex:${n};--c:${c}"></i>` : "")).join("");
  const who = (i) => `<button class="vs${i ? " b" : ""}" data-vs="${i}" style="--c:${SIDE_HEX[i]}" aria-label="${esc(`${X().fighter[i]}: ${names[i]}. ${X().pickHero}`)}">${tile(HERO[DS.sides[i].hero])}<span><i>${esc(names[i])}</i><small>${X().change}</small></span></button>`;
  const odds = (i) => `<b style="--c:${SIDE_HEX[i]}">${pc(i)}</b>`;
  $("score").innerHTML = `${who(0)}${odds(0)}<span class="sbar" role="img" aria-label="${esc(`${names[0]} ${pc(0)}, ${names[1]} ${pc(1)}`)}">${bar}</span>${odds(1)}${who(1)}<button class="btn go" id="watch"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5 13 8l-9 5.5z"/></svg><span>${X().arWatch}</span></button>`;
  $("score").querySelectorAll("[data-vs]").forEach((b) => (b.onclick = () => pickHero(+b.dataset.vs)));
  $("tabA").textContent = names[0];
  $("tabB").textContent = names[1];
  $("watch").onclick = () => {
    if (PHONE.matches) openSection("fight");
    $("arena").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
    ARENA.play();
  };
  drawIdle(names);
}
/** Says so when a fighter never gets to attack, with the way out. */
function drawIdle(names) {
  const t = X();
  const el = $("idle");
  const ready = DS.sides.map((s) => prepare(specOf(s), LIVE(), []));
  const d = WALK.settle(ready[0], ready[1], DS.dist);
  el.innerHTML = DS.sides
    .map((s, i) => {
      if (!FIGHTS.idle[i] || unitOf(HERO[s.hero])) return "";
      const p = ready[i];
      const any = p.forms.some((f) => reaches(f, d) && (s.pick === "best" || f.weight > 0 || f.first)) || p.items.some((it) => (it.aims || it.shots) && reaches(it, d));
      return `<p><span>${esc(put(any ? t.idleLate : t.idle, { name: names[i], d: fmtNum(d, 1) }))}</span>${any ? "" : `<button class="small" data-i="${i}">${t.idleFix}</button>`}</p>`;
    })
    .join("");
  el.querySelectorAll("button").forEach(
    (b) =>
      (b.onclick = () => {
        DS.sides[+b.dataset.i].move = { k: "in", at: null };
        refresh();
      })
  );
}

/** again = somebody picked this fight: the arena plays it when one was already being watched there. */
function showFight(seed, again) {
  SEED = seed;
  REP = FIGHTS.show(seed);
  drawResult(again);
}

function oddsHtml(names) {
  if (FIGHTS.count < 2) return "";
  const { pc, show, top, open, text, times, color } = oddsOf(names);
  let html = `<p class="banner" style="--c:${color}">${open ? "" : tile(HERO[DS.sides[top].hero])}<b>${esc(text)}</b></p><div class="odds" role="img" aria-label="${esc(names[0])} ${show(pc[0])}%, ${esc(names[1])} ${show(pc[1])}%">`;
  [0, 2, 1].forEach((k) => (html += pc[k] > 0 ? `<span style="flex:${pc[k]};--c:${k === 2 ? "#4b3a80" : SIDE_HEX[k]}">${pc[k] >= 8 ? show(pc[k]) + "%" : ""}</span>` : ""));
  return html + `</div><p class="hint">${[put(X().fights, { n: FIGHTS.count }), ...times].map(esc).join(" · ")}</p>`;
}

/** The health + shield of both sides over time, as steps. */
function chartSvg(r, width) {
  const t = X();
  const W = Math.max(width, 280),
    H = W < 520 ? 210 : 270;
  const m = { l: W < 520 ? 44 : 56, r: 12, t: 10, b: 30 };
  const end = Math.max(r.time, 1);
  const top = Math.max(r.maxPool[0], r.maxPool[1], 1);
  const x = (v) => m.l + (v / end) * (W - m.l - m.r);
  const y = (v) => m.t + (1 - v / top) * (H - m.t - m.b);
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(t.pool)}">`;
  const ys = niceStep(top, 4);
  for (let v = 0; v <= top + 1e-6; v += ys) s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${m.l - 6}" y="${y(v) + 4}" text-anchor="end">${top >= 10000 && v > 0 ? fmtNum(v / 1000, 1) + "k" : fmtInt(v)}</text>`;
  const xs = niceStep(end, W < 520 ? 4 : 8);
  for (let v = 0; v <= end + 1e-6; v += xs) s += `<line x1="${x(v)}" x2="${x(v)}" y1="${H - m.b}" y2="${H - m.b + 4}" class="axis"/><text x="${x(v)}" y="${H - m.b + 16}" text-anchor="middle">${fmtNum(v, 1)}</text>`;
  s += `<line x1="${m.l}" x2="${W - m.r}" y1="${H - m.b}" y2="${H - m.b}" class="axis"/><text x="${W - m.r}" y="${H - 3}" text-anchor="end">${t.seconds}</text>`;
  for (const e of r.events.filter((e) => e.kind === "cast").slice(0, 200)) s += `<line x1="${x(e.t)}" x2="${x(e.t)}" y1="${m.t}" y2="${H - m.b}" stroke="${SIDE_HEX[e.side]}" class="cast"/>`;
  for (let i = 0; i < 2; i++) {
    const low = r.maxPool[i] * R.lowHp;
    s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(low)}" y2="${y(low)}" stroke="${SIDE_HEX[i]}" class="low"/>`;
    const pts = [];
    const ser = r.series[i];
    for (let k = 0; k + 1 < ser.length; k++) {
      pts.push([ser[k][0], ser[k][1]]);
      pts.push([ser[k + 1][0], ser[k][1]]);
    }
    if (ser.length) pts.push(ser[ser.length - 1]);
    // who fell has nothing left, even with a shield that doesn't cover the body
    if (ser.length && (r.both || r.winner === 1 - i)) pts.push([r.time, 0]);
    s += `<polyline points="${pts.map((p) => `${x(p[0]).toFixed(1)},${y(p[1]).toFixed(1)}`).join(" ")}" fill="none" stroke="${SIDE_HEX[i]}" class="pool"/>`;
  }
  s += `<line id="cross" x1="0" x2="0" y1="${m.t}" y2="${H - m.b}" class="cross" style="display:none"/><line id="head" x1="0" x2="0" y1="${m.t}" y2="${H - m.b}" class="head" style="display:none"/></svg>`;
  return { svg: s, x0: m.l, x1: W - m.r, end };
}

/** The states and effects each side went through, as bars on the fight's clock. */
function lanesHtml(r, side, names) {
  const t = X();
  const end = Math.max(r.time, 1);
  const bands = r.bands.filter((b) => b.side === side && b.to > b.from);
  const rows = [];
  let html = "";
  for (const b of bands.slice(0, 300)) {
    let row = rows.findIndex((e) => e <= b.from + 1e-6);
    if (row < 0) row = rows.push(0) - 1;
    rows[row] = b.to;
    const col = b.st ? STATE_HEX[b.st] : "#a06bff";
    const tipText = `${b.label} · ${fmtNum(b.from, 1)}–${fmtNum(b.to, 1)} s`;
    html += `<span class="band" style="left:${(b.from / end) * 100}%;width:max(3px,${((b.to - b.from) / end) * 100}%);top:${row * 19 + 1}px;--c:${col}" data-tip="text" data-text="${esc(tipText)}"><em>${esc(b.label)}</em></span>`;
  }
  if (!bands.length) html = `<span class="m empty">${t.none}</span>`;
  return `<div class="lane"><div class="lname" style="color:${SIDE_HEX[side]}">${esc(put(t.lanes, { name: names[side] }))}</div><div class="ltrack" style="height:${Math.max(rows.length, 1) * 19 + 1}px">${html}</div></div>`;
}

/** The distance between the two over the fight, on the chart's clock. Nothing when it never changes. */
function gapHtml(r) {
  const t = X();
  const list = r.gap;
  const top = Math.max(...list.map((p) => p[1]));
  if (list.every((p) => Math.abs(p[1] - list[0][1]) < 0.05)) return "";
  const end = Math.max(r.time, 1);
  const y = (v) => 6 + (1 - v / top) * 36;
  const label = ([, v], side) => `<em class="${side}" style="top:${clamp(y(v) - 8, 0, 32)}px">${fmtNum(v, v < 10 ? 1 : 0)} m</em>`;
  return `<div class="lane"><div class="lname">${t.gapT}</div><div class="ltrack gapl"><svg viewBox="0 0 1000 48" preserveAspectRatio="none" aria-hidden="true"><polyline points="${list.map((p) => `${((p[0] / end) * 1000).toFixed(1)},${y(p[1]).toFixed(1)}`).join(" ")}"/></svg>${label(list[0], "l")}${label(list[list.length - 1], "r")}</div></div>`;
}
/** The distance at second t of the fight shown. */
function gapAt(list, t) {
  const k = list.findIndex((p) => p[0] > t);
  if (k < 0) return list[list.length - 1][1];
  if (!k) return list[0][1];
  const [a, b] = [list[k - 1], list[k]];
  return a[1] + ((b[1] - a[1]) * (t - a[0])) / (b[0] - a[0]);
}

let CHART = null;
/** The width the chart was drawn at. */
let DRAWN = 0;

function drawResult(again) {
  const t = X();
  const r = REP;
  const names = sideNames();
  const banner = r.winner != null ? put(t.wins, { name: names[r.winner], t: fmtNum(r.time, 1) }) : put(r.both ? t.both : t.draw, { t: fmtNum(r.time, r.both ? 1 : 0) });
  const odds = oddsHtml(names);
  let html = `<h2>${t.result}</h2>${odds}`;
  const arena = `<div id="arena"></div>`;
  if (odds) html += `<div class="shown"><h3>${SEED === FIGHTS.typical ? t.shown : put(t.shownOther, { n: SEED })}</h3><span>${esc(banner)}</span><span class="sp"></span>${SEED === FIGHTS.typical ? "" : `<button class="small" id="typical">${t.backTypical}</button>`}<button class="small" id="another">${t.another}</button></div>${listHtml(names)}${arena}<div class="kpis">`;
  else html += `<p class="banner" style="--c:${r.winner != null ? SIDE_HEX[r.winner] : "var(--gold)"}">${r.winner != null ? tile(HERO[DS.sides[r.winner].hero]) : ""}<b>${esc(banner)}</b></p><p class="hint">${t.sure}</p>${arena}<div class="kpis">`;
  for (let i = 0; i < 2; i++) {
    const left = r.series[i].length ? r.series[i][r.series[i].length - 1][1] : 0;
    const healed = r.sources[i].reduce((a, s) => a + s.heal, 0);
    html += `<div class="kside" style="--c:${SIDE_HEX[i]}"><div class="kname">${tile(HERO[DS.sides[i].hero])}<b>${esc(names[i])}</b></div>
      <div class="kpi"><span>${t.dealt}</span><b style="color:var(--c)">${fmtInt(r.dealt[i])}</b><small>${put(t.primHits, { n: r.hits[i] })}${r.missed[i] ? " · " + put(t.landed, { p: fmtNum((r.hits[i] / (r.hits[i] + r.missed[i])) * 100, 0) }) : ""}</small></div>
      <div class="kpi"><span>${t.healed}</span><b style="color:#4be04b">${fmtInt(healed)}</b></div>
      <div class="kpi"><span>${t.left}</span><b style="color:${left > 0.5 ? "#4be04b" : "#ff4358"}">${fmtInt(left)}</b><small>${put(t.of, { n: fmtInt(r.maxPool[i]) })}</small></div></div>`;
  }
  html += `</div><div class="chart" id="chart"></div><p class="hint">${put(t.chartNote, { low: fmtNum(R.lowHp * 100, 0) })}</p><div class="lanes">${gapHtml(r)}${lanesHtml(r, 0, names)}${lanesHtml(r, 1, names)}</div>`;
  $("result").innerHTML = html;
  if ($("another")) $("another").onclick = () => showFight((SEED % FIGHTS.count) + 1, true);
  if ($("typical")) $("typical").onclick = () => showFight(FIGHTS.typical, true);
  if ($("flist")) wireList();
  const box = $("chart");
  DRAWN = box.clientWidth;
  CHART = chartSvg(r, DRAWN);
  box.innerHTML = CHART.svg;
  box.onclick = (e) => {
    const px = e.clientX - box.getBoundingClientRect().left;
    if (px >= CHART.x0 && px <= CHART.x1) {
      ARENA.stop();
      ARENA.seek(((px - CHART.x0) / (CHART.x1 - CHART.x0)) * CHART.end);
    }
  };
  ARENA.onTime = (at) => {
    const head = document.getElementById("head");
    if (!head) return;
    head.style.display = at == null ? "none" : "";
    if (at != null) head.setAttribute("x1", CHART.x0 + (at / CHART.end) * (CHART.x1 - CHART.x0)), head.setAttribute("x2", CHART.x0 + (at / CHART.end) * (CHART.x1 - CHART.x0));
  };
  ARENA.mount($("arena"), r, DS.sides, SEED, again);
  // the bars of states sit under the chart's clock
  $("result").querySelector(".lanes").style.setProperty("--ml", CHART.x0 + "px");
  // damage and healing by source
  let src = "";
  for (let i = 0; i < 2; i++) {
    src += `<section class="panel"><h2 style="color:${SIDE_HEX[i]}">${esc(put(t.bySource, { name: names[i] }))}</h2><table class="srct"><thead><tr><th>${t.source}</th><th>${t.uses}</th>${r.rolled ? `<th>${t.hitCol}</th>` : ""}<th>${t.damage}</th><th>${t.healCol}</th></tr></thead><tbody>`;
    for (const s of r.sources[i]) src += `<tr><td>${esc(s.label)}</td><td>${s.uses}</td>${r.rolled ? `<td>${s.uses ? fmtNum((1 - (s.miss || 0) / s.uses) * 100, 0) + "%" : "—"}</td>` : ""}<td class="${s.damage > 0 ? "dmg" : "zero"}">${fmtInt(s.damage)}</td><td class="${s.heal > 0 ? "heal" : "zero"}">${fmtInt(s.heal)}</td></tr>`;
    src += `</tbody></table><p class="hint">${put(t.primEvery, { x: fmtNum(r.interval[i], 2) })}</p></section>`;
  }
  $("bysrc").innerHTML = src;
  drawLog();
}

// ------------------------------------------------------------------ every fight simulated

const LIST = { open: false, who: "all", by: "seed", top: 0 };

/** The list of the fights behind the odds, to pick one by who wins, how long it takes or how close it is. */
function listHtml(names) {
  const t = X();
  const f = FIGHTS;
  const left = (r, i) => fmtNum(r.left[i] * 100, 0);
  const whos = [["all", t.flAll, f.count], [0, put(t.flWins, { name: names[0] }), f.wins[0]], [1, put(t.flWins, { name: names[1] }), f.wins[1]], ["none", t.flNone, f.none]].filter((w) => w[0] !== "none" || w[2]);
  if (!whos.some((w) => w[0] === LIST.who)) LIST.who = "all";
  const rows = pickFights(f.list, LIST.who, LIST.by);
  let html = `<details class="flist" id="flist" ${LIST.open ? "open" : ""}><summary>${t.fl} <span class="m">· ${LIST.who === "all" ? fmtInt(f.count) : put(t.flN, { n: rows.length, t: f.count })}</span></summary>`;
  html += `<div class="fbar"><div class="seg wrap">${whos.map(([k, label, n]) => `<button data-who="${k}" class="${k === LIST.who ? "on" : ""}"${typeof k === "number" ? ` style="--c:${SIDE_HEX[k]}"` : ""}>${esc(label)} <i>${n}</i></button>`).join("")}</div>`;
  html += `<label class="fsort">${t.flSort} <select id="flby">${Object.entries(t.flBy).map(([k, v]) => `<option value="${k}" ${k === LIST.by ? "selected" : ""}>${v}</option>`).join("")}</select></label></div><div class="frows">`;
  for (const r of rows) {
    const won = r.winner;
    const what = won != null ? put(t.flWins, { name: names[won] }) : r.left[0] <= 0 && r.left[1] <= 0 ? t.flBoth : t.flDraw;
    html += `<button class="frow${r.seed === SEED ? " on" : ""}" data-seed="${r.seed}" aria-pressed="${r.seed === SEED}" style="--c:${won != null ? SIDE_HEX[won] : "#ffc53d"}"><span class="fn">#${r.seed}</span><b>${esc(what)}</b><span class="ft">${fmtNum(r.time, 1)} s</span><span class="fl">${won != null ? put(t.flLeft, { p: r.left[won] > 0 && r.left[won] < 0.01 ? "<1" : left(r, won) }) : `${left(r, 0)}% × ${left(r, 1)}%`}</span></button>`;
  }
  return html + (rows.length ? "" : `<p class="hint">${put(t.flEmpty, { n: f.count })}</p>`) + "</div></details>";
}

function wireList() {
  const el = $("flist");
  const rows = el.querySelector(".frows");
  rows.scrollTop = LIST.top;
  rows.onscroll = () => (LIST.top = rows.scrollTop);
  el.ontoggle = () => {
    LIST.open = el.open;
    rows.scrollTop = LIST.top;
  };
  el.querySelectorAll("[data-who]").forEach(
    (b) =>
      (b.onclick = () => {
        LIST.who = b.dataset.who === "0" || b.dataset.who === "1" ? +b.dataset.who : b.dataset.who;
        LIST.top = 0;
        drawResult();
      })
  );
  $("flby").onchange = (e) => {
    LIST.by = e.target.value;
    LIST.top = 0;
    drawResult();
  };
  el.querySelectorAll("[data-seed]").forEach(
    (b) =>
      (b.onclick = () => {
        LIST.open = true;
        showFight(+b.dataset.seed, true);
        const now = $("flist").querySelector(".frow.on");
        if (now) now.focus({ preventScroll: true });
      })
  );
}

// ------------------------------------------------------------------ automatic simulation with kits of cards

const AUTO = { all: false, out: null, about: "", turn: 0, at: null };
/** What the results depend on: everything that changes the fight. */
const autoKey = () => JSON.stringify([DS.sides, DS.dist, DS.maxTime, DS.abil, DS.rules, S.edits]);
const kitTitle = (k) => X().auKits[k.key];
const cardsText = (cards) => cards.map(([k, q]) => nm(CARD[k].name) + (q > 1 ? ` ×${q}` : "")).join(", ") || X().auNone;

function drawAuto() {
  const t = X();
  const names = sideNames();
  const el = $("auto");
  if (DS.sides.some((s) => unitOf(HERO[s.hero]))) {
    AUTO.out = null;
    el.innerHTML = `<h2>${t.au}</h2><p class="hint">${t.noAutoStructure}</p>`;
    return;
  }
  el.innerHTML = `<h2>${t.au}</h2><p class="hint">${t.auHint}</p><div class="fset"><label class="sl"><span>${t.auCredits}</span><input type="range" id="aucr" min="1000" max="24000" step="500" value="${DS.credits}" style="--p:${((DS.credits - 1000) / 23000) * 100}%"><output>${fmtInt(DS.credits)}</output></label><div class="seg wrap">${[["", put(t.auVs.one, { name: names[1] })], ["1", t.auVs.all]].map(([k, v]) => `<button data-all="${k}" class="${!!k === AUTO.all ? "on" : ""}">${esc(v)}</button>`).join("")}</div><button class="btn go" id="aurun">${t.auRun}</button></div><div id="auout" aria-live="polite"></div>`;
  const r = $("aucr");
  r.oninput = () => {
    DS.credits = +r.value;
    r.style.setProperty("--p", ((r.value - r.min) / (r.max - r.min)) * 100 + "%");
    r.nextElementSibling.textContent = fmtInt(DS.credits);
    saveDuel();
    staleKits();
  };
  el.querySelectorAll("[data-all]").forEach(
    (b) =>
      (b.onclick = () => {
        AUTO.all = !!b.dataset.all;
        AUTO.out = null;
        AUTO.turn++;
        drawAuto();
      })
  );
  $("aurun").onclick = runKits;
  drawKits();
}

/** Runs every kit, a slice of time at a time so that the page keeps answering. */
function runKits() {
  const t = X();
  const turn = ++AUTO.turn;
  const about = autoKey() + DS.credits;
  const job = kitFights(JSON.parse(JSON.stringify(DS.sides)), { dist: DS.dist, maxTime: DS.maxTime, abilities: DS.abil }, Object.assign({}, DS.rules), { credits: DS.credits, all: AUTO.all, count: (AUTO.all ? 100 : 200) / (played() ? 4 : 1) });
  $("aurun").disabled = true;
  const slice = () => {
    if (turn !== AUTO.turn) return;
    const until = performance.now() + 40;
    let step;
    do step = job.next();
    while (!step.done && performance.now() < until);
    if (!step.done) {
      $("auout").innerHTML = `<p class="hint">${put(t.auRunning, { p: Math.floor(step.value * 100) })}</p><div class="aubar"><i style="width:${step.value * 100}%"></i></div>`;
      return void setTimeout(slice);
    }
    AUTO.out = step.value;
    AUTO.about = about;
    AUTO.at = null;
    $("aurun").disabled = false;
    drawKits();
  };
  slice();
}

/** Says so when what is on the table no longer matches the settings (a kit taken from it doesn't count). */
function staleKits() {
  const el = $("austale");
  if (el && AUTO.out) el.hidden = autoKey() + DS.credits === AUTO.about;
  const vs = $("auto").querySelector('[data-all=""]');
  if (vs) vs.textContent = put(X().auVs.one, { name: sideNames()[1] });
}

function drawKits() {
  const t = X();
  const o = AUTO.out;
  if (!o) return void ($("auout").innerHTML = "");
  const names = [nm(HERO[o.hero].name)];
  const show = (v) => (v > 0 && v < 1 ? "<1" : v > 99 && v < 100 ? ">99" : fmtNum(v, 0));
  const best = o.rows.reduce((a, r) => (r.mean > a.mean ? r : a));
  const head = (c) => (o.all ? tile(HERO[c.hero]) : `<b>${esc(kitTitle(c))}</b><small>${put(t.auCost, { n: fmtInt(c.price) })}</small>`);
  const tipOf = (c, hero) => esc(`${hero ? nm(HERO[hero].name) + " · " : ""}${kitTitle(c)}: ${cardsText(c.cards)}`);
  const cell = (v) => {
    const bg = heat(1 - v / 100);
    return `background:${bg};color:${ink(bg)}`;
  };
  let html = `<p class="stale" id="austale" hidden>${t.auStale}</p><p class="aubest">${esc(put(o.all ? t.auBestAll : t.auBest, { name: names[0], kit: kitTitle(best), p: show(best.mean), n: o.cols.length }))}</p><p class="m aucards">${esc(cardsText(best.cards))}</p>`;
  html += `<p class="hint">${esc(put(t.auCell, { name: names[0] }))}</p><div class="table-wrap"><table class="autab${o.all ? " all" : ""}"><thead><tr><th></th><th class="amean">${t.auMean}</th>`;
  o.cols.forEach((c) => (html += `<th data-tip="text" data-text="${tipOf(c, c.hero)}">${head(c)}</th>`));
  html += "</tr></thead><tbody>";
  o.rows.forEach((r, i) => {
    html += `<tr><th data-tip="text" data-text="${esc(t.auWhat[r.key])}"><b>${esc(kitTitle(r))}</b><small>${put(t.auCost, { n: fmtInt(r.price) })}</small><small class="kcards">${esc(cardsText(r.cards))}</small></th><td class="amean"><b>${show(r.mean)}%</b></td>`;
    o.cols.forEach((c, j) => {
      const w = o.win[i][j];
      const on = AUTO.at && AUTO.at[0] === i && AUTO.at[1] === j;
      html += `<td><button data-i="${i}" data-j="${j}" class="${on ? "on" : ""}" style="${cell(w.a)}">${show(w.a)}%</button></td>`;
    });
    html += "</tr>";
  });
  html += `</tbody></table></div><p class="hint">${put(t.auFoot, { n: o.count, m: fmtNum(98 / Math.sqrt(o.count), 0) })}</p>`;
  const box = $("auout");
  box.innerHTML = html;
  staleKits();
  box.querySelectorAll("[data-i]").forEach((b) => (b.onclick = () => takeKits(+b.dataset.i, +b.dataset.j)));
}

/** Brings the two kits of a cell (and, against everyone, that rival) to the fighters. */
function takeKits(i, j) {
  const o = AUTO.out;
  const before = JSON.stringify(DS.sides);
  const c = o.cols[j];
  // the fighters as they were when the kits were tried, so that the fight is the one of the cell
  const was = JSON.parse(o.sides);
  DS.sides = [withCards(was[0], o.rows[i].cards), kitRival(was[1], c)];
  AUTO.at = [i, j];
  AUTO.about = autoKey() + DS.credits;
  refresh();
  drawKits();
  if (typeof toast === "function")
    toast(X().auDid, () => {
      DS.sides = JSON.parse(before);
      AUTO.at = null;
      refresh();
      drawKits();
    });
}

function drawLog() {
  const t = X();
  const r = REP;
  const names = sideNames();
  const kinds = ["cast", "state", "heal", "hit"];
  let html = `<h2>${t.log}</h2><div class="lfilter">${t.filters.map((f, k) => `<label class="check"><input type="checkbox" data-f="${k}" ${DS.filter[k] ? "checked" : ""}><span>${f}</span></label>`).join("")}</div><div class="log">`;
  for (const e of r.events) {
    const k = kinds.indexOf(e.kind);
    if (k >= 0 && !DS.filter[k]) continue;
    html += `<div class="lrow${e.kind === "death" ? " death" : ""}"><span class="lt">${e.t.toLocaleString(S.lang === "pt" ? "pt-BR" : "en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} s</span><span class="lw" style="color:${e.kind === "death" ? "var(--gold)" : SIDE_HEX[e.side]}">${esc(names[e.side])}</span><span>${esc(e.text)}</span></div>`;
  }
  html += "</div>";
  const notes = (played() ? [t.nAi] : [t.nAlways, t.nGuess]).concat(r.notes);
  html += `<details class="help limits"><summary>${put(t.limits, { n: notes.length })}</summary>${notes.map((n) => `<p>• ${esc(n)}</p>`).join("")}</details>`;
  const el = $("logp");
  el.innerHTML = html;
  el.querySelectorAll("[data-f]").forEach(
    (c) =>
      (c.onchange = () => {
        DS.filter[+c.dataset.f] = c.checked;
        saveDuel();
        drawLog();
      })
  );
}

/** The detail box: a card, a plain text, or the chart at the second under the pointer. */
function duelTip(e, sheet) {
  const box = $("tip");
  const cross = document.getElementById("cross");
  let html = null;
  const el = e.target.closest ? e.target.closest("[data-tip]") : null;
  const chart = e.target.closest ? e.target.closest("#chart") : null;
  if (el) {
    if (el.dataset.tip === "card") html = cardTip(CARD[el.dataset.key], +el.dataset.q || 1);
    else if (el.dataset.tip === "text") html = esc(el.dataset.text);
  } else if (chart && CHART && REP) {
    const rect = chart.getBoundingClientRect();
    const px = e.clientX - rect.left;
    if (px >= CHART.x0 && px <= CHART.x1) {
      const at = ((px - CHART.x0) / (CHART.x1 - CHART.x0)) * CHART.end;
      const names = sideNames();
      html = `<b>${fmtNum(at, 1)} s</b>` + [0, 1].map((i) => `<br><span style="color:${SIDE_HEX[i]}">${esc(names[i])}</span>: ${fmtInt(seriesAt(REP.series[i], at))}`).join("") + `<br>${X().gapT}: ${fmtNum(gapAt(REP.gap, at), 1)} m`;
      if (cross) {
        cross.setAttribute("x1", px);
        cross.setAttribute("x2", px);
        cross.style.display = "";
      }
    }
  }
  if (cross && !(chart && html)) cross.style.display = "none";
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
  box.style.left = Math.min(e.clientX + 14, window.innerWidth - box.offsetWidth - 8) + "px";
  box.style.top = Math.min(e.clientY + 14, window.innerHeight - box.offsetHeight - 8) + "px";
}

function startDuel() {
  loadDuel();
  document.querySelectorAll(".lang button").forEach(
    (b) =>
      (b.onclick = () => {
        S.lang = b.dataset.lang;
        save();
        duelTexts();
        drawSettings();
        drawAuto();
        refresh();
      })
  );
  const noHover = matchMedia("(hover: none)");
  let touch = noHover.matches;
  document.addEventListener("pointerdown", (e) => (touch = e.pointerType !== "mouse" || noHover.matches), true);
  document.addEventListener("mousemove", (e) => {
    if (!touch && !$("picker").open) duelTip(e);
  });
  document.addEventListener("click", (e) => {
    if (!touch) return;
    if (e.target.closest("button, input, select, label, .dots, summary")) return void ($("tip").style.display = "none");
    duelTip(e, true);
  });
  const dlg = $("picker");
  let down = null;
  dlg.addEventListener("pointerdown", (e) => (down = e.target));
  dlg.addEventListener("click", (e) => {
    if (e.target === dlg && down === dlg) dlg.close();
  });
  // the chart is drawn at the width it has
  const fit = () => {
    const w = $("chart") ? $("chart").clientWidth : 0;
    if (w && Math.abs(w - DRAWN) > 4 && REP) drawResult();
  };
  window.addEventListener("resize", fit);
  document.addEventListener("svtab", fit);
  duelTexts();
  drawSettings();
  drawAuto();
  refresh();
}

if (typeof document !== "undefined" && $("fa")) startDuel();
