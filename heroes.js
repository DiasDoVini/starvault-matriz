// The heroes page: a hero's sheet by level, with the cards and masteries picked for it.
"use strict";

Object.assign(WTEXT.pt, LTEXT.pt);
Object.assign(WTEXT.en, LTEXT.en);
const BASE = Object.fromEntries(ORIG.heroes.map((h) => [h.key, h]));
const hero = () => HERO[HS.hero];
const cardsOf = () => HS.cards[HS.hero];
const UP = "#4be04b";
const DOWN = "#ff7a88";
const num = (v) => (Math.abs(v) >= 100 ? fmtInt(v) : fmtNum(v, Math.abs(v) < 10 ? 2 : 1));
const same = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a));

// ------------------------------------------------------------------ the numbers

/** The hero's attack values with the masteries open at this level. */
function setMasteries(level) {
  S.mast = { [HS.hero]: HS.mast[HS.hero] };
  S.la = level;
  applyEdits();
}

/** Speed, recharge, XP and credits: what cards and masteries multiply. */
function moves(cards, level, withMast) {
  const out = { speed: [], regen: [], xp: [], credits: [] };
  let shared = null;
  for (const [k, q] of cards)
    for (const m of (W.cards[k] || [])[q - 1] || []) {
      if ((m.when === "lowHp" && !HS.sit.low) || (m.when === "actives" && !HS.sit.act)) continue;
      if (m.one) shared = !shared || m.v > shared.v ? m : shared;
      else out[m.a].push(m);
    }
  if (shared) out.speed.push(shared);
  if (withMast)
    HS.mast[HS.hero].forEach((i, tier) => {
      if (i != null && tierOpen(tier, level)) for (const m of W.heroes[HS.hero].mast[tier][i]) if (out[m.a]) out[m.a].push(m);
    });
  return out;
}

/** The hero at a level: pools, speed, primary attack, defenses. `full` = with the cards and masteries. */
function sheet(level, full) {
  const h = full ? hero() : BASE[HS.hero];
  const cards = full ? cardsOf() : [];
  const ctx = { oppLevel: HS.sit.dog ? level + 2 : level, t: null, actives: !!HS.sit.act, tower: !!HS.sit.tower, sl: HS.sl };
  const at = (share) => stats(h, level, cards, share, ctx);
  const high = at(1);
  const low = at(0.1);
  const st = HS.sit.low ? low : high;
  const mult = (type) => {
    let v = st.get("attack." + type);
    if (st.tags.has("berserk") && HS.sit.low) v *= R.berserk;
    if (st.tags.has("near") && !HS.sit.far) v *= R.range;
    if (st.tags.has("far") && HS.sit.far) v *= R.range;
    return v;
  };
  const row = h.rows.find((r) => r.slot === 0 && r.main) || h.rows[0];
  const value = h.values[row.value];
  const dmg = value.base[level - 1] * mult(value.type);
  // (a weapon loaded round by round fires slower on average: the loading counts)
  const rate = 1 / loadedEvery(h.key, row.every[HS.sl - 1], full ? HS.mast[HS.hero] : null, level);
  const mv = moves(cards, level, full);
  const pool = h.shieldFirst ? st.maxh + st.maxs : st.maxh;
  // how much of the pool goes away with health + shield already below the low-health line
  const line = (st.maxh + st.maxs) * R.lowHp;
  const tail = h.shieldFirst ? R.lowHp : clamp((line - st.maxs) / st.maxh, 0, 1);
  const defense = {};
  const taken = (x, t) => aggregate(1, x.mods.filter((m) => m.a === "taken." + t));
  for (const t of HERO_TYPES) defense[t] = { resist: 1 - taken(st, t), ehp: pool * ((1 - tail) / taken(high, t) + tail / taken(low, t)) };
  return { h, st, mult, hp: st.maxh, shield: st.maxs, total: st.maxh + st.maxs, speed: aggregate(W.heroes[HS.hero].speed, mv.speed), dmg, rate, dps: dmg * rate * steadyMult(value, 1 / rate), heal: st.get("heal"), vamp: aggregate(0, st.mods.filter((m) => m.a === "vamp")), regen: aggregate(1, mv.regen), xp: aggregate(1, mv.xp), credit: aggregate(1, mv.credits), defense };
}

/** Which situations matter for the cards in use: { key: names of the cards it turns on }. */
function situations() {
  const on = { low: [], act: [], tower: [], dog: [], far: [] };
  const push = (k, c) => on[k].includes(nm(c.name)) || on[k].push(nm(c.name));
  for (const [k, q] of cardsOf()) {
    const c = CARD[k];
    for (const e of c.effects[q - 1]) {
      if (e.when === "lowHp" || e.tags.includes("berserk")) push("low", c);
      if (e.when === "actives" || e.when.startsWith("timed")) push("act", c);
      if (e.when === "tower") push("tower", c);
      if (e.when === "underdog") push("dog", c);
      if (e.tags.includes("near") || e.tags.includes("far")) push("far", c);
    }
    for (const m of (W.cards[k] || [])[q - 1] || []) if (m.when) push(m.when === "lowHp" ? "low" : "act", c);
  }
  return on;
}

// ------------------------------------------------------------------ drawing

function drawList() {
  $("list").innerHTML = HEROES.map((h) => `<button data-act="hero" data-key="${h.key}" class="${h.key === HS.hero ? "on" : ""}" aria-pressed="${h.key === HS.hero}" style="--c:${D.types[W.heroes[h.key].type].color}">${tile(h)}<span class="ht"><b>${esc(nm(h.name))}</b><span class="m">${esc(nm(h.role))}</span></span></button>`).join("");
  // on phones the list is a strip: the hero on screen stays in view
  const on = $("list").querySelector(".on");
  if ($("list").scrollWidth > $("list").clientWidth) $("list").scrollLeft = on.offsetLeft - $("list").offsetLeft - ($("list").clientWidth - on.clientWidth) / 2;
}

function drawHead() {
  const t = X();
  const h = hero();
  const w = W.heroes[h.key];
  const ty = D.types[w.type];
  const bar = (v, i) => `<div class="rate"><span>${t.ratings[i]}</span><i style="--v:${clamp(v, 0, 1) * 100}%"></i></div>`;
  const sl = (id, label, max, v) => `<label class="sl"><span>${label}</span><input type="range" data-k="${id}" min="1" max="${max}" value="${v}" style="--p:${((v - 1) / (max - 1)) * 100}%"><output>${v}</output></label>`;
  $("head").style.setProperty("--c", ty.color);
  $("head").innerHTML = `<img class="hface" src="${h.portrait}" alt="" width="150" height="150">
    <div class="hwho"><h1>${esc(nm(h.name))}</h1><p class="hfac">${esc(nm(w.faction))}</p>
      <p class="hchips"><span class="kchip" style="--c:var(--muted)">${esc(nm(h.role))}</span><span class="kchip" style="--c:${ty.color}">${esc(nm(ty.name))}</span></p>
      <p class="hint">${!h.health[0] ? t.shieldOnly : h.shieldFirst ? t.shieldFirst : t.healthFirst}</p><button class="small" data-act="image">${t.kcBtn}</button></div>
    <div class="hrates">${w.rating.map(bar).join("")}</div>
    <div class="hsl">${sl("level", t.level, D.maxLevel, HS.level)}${sl("sl", t.skill, 5, HS.sl)}</div>`;
}

function placeHtml(c, q) {
  return `<div class="place on" style="--c:${cardColor(c)}" data-tip="card" data-key="${c.key}" data-q="${q}">${cardSym(c)}<span class="pn"><b>${esc(nm(c.name))}</b>${dotsHtml(c, q, "copies")}</span><button class="x" data-act="drop" data-key="${c.key}" aria-label="${esc(put(X().remove, { n: nm(c.name) }))}">×</button></div>`;
}

function drawBuild() {
  const t = X();
  const cards = cardsOf();
  const [p, a] = taken(cards);
  const group = (title, list, n, kind) =>
    `<h3>${title}${n ? ` <span class="m">${list.length}/${n}</span>` : ""}</h3><div class="places">${list.map(([k, q]) => placeHtml(CARD[k], q)).join("")}${!n || list.length < n ? `<button class="place add" data-act="pick" data-kind="${kind}">${t.addHere}</button>` : ""}</div>`;
  const price = priceOf(cards);
  const own = ((window.SV_BUILDS || {}).heroes || {})[HS.hero] || {};
  let html = `<div class="ptop"><h2>${t.build}</h2><span class="cost">${t.cost} <b>${fmtInt(price)}</b> ${t.credits}</span></div>
    <div class="kits">${own.game ? `<button class="small" data-act="kit" data-key="game" data-tip="text" data-text="${esc(t.kitHint)}">${t.kitGame}</button>` : ""}${own.sim ? `<button class="small" data-act="kit" data-key="sim" data-tip="text" data-text="${esc(t.kitHint)}">${t.kitSim}</button>` : ""}<button class="small" data-act="clear"${cards.length ? "" : " disabled"}>${t.clear}</button></div>`;
  html += group(t.passive, cards.filter(([k]) => !isActive(k) && !isArtifact(k)), PLACES.passive, "passive");
  html += group(t.active, cards.filter(([k]) => isActive(k)), PLACES.active, "active");
  const arts = cards.filter(([k]) => isArtifact(k));
  html += `<h3>${t.artifacts}</h3><div class="places">${arts.map(([k, q]) => placeHtml(CARD[k], q)).join("")}${arts.length < D.cards.filter((c) => c.kind === "survival").length ? `<button class="place add" data-act="pick" data-kind="survival">${t.addHere}</button>` : ""}</div>`;
  const on = situations();
  const sits = [["low", t.sitLow, t.sitLowTip], ["act", t.sitAct, t.sitActTip], ["tower", t.sitTower, t.sitTowerTip], ["dog", t.sitDog, t.sitDogTip], ["far", t.sitFar, t.sitFarTip]].filter(([k]) => on[k].length);
  if (sits.length) html += `<h3>${t.when}</h3><div class="sits">${sits.map(([k, label, tip]) => `<label class="check" data-tip="text" data-text="${esc(put(tip, { c: on[k].join(", ") }))}"><input type="checkbox" data-sit="${k}"${HS.sit[k] ? " checked" : ""}><span>${label} <small>${esc(on[k].join(", "))}</small></span></label>`).join("")}</div>`;
  $("build").innerHTML = html;
}

/** One number of the sheet: the value with the cards and, when it changed, the one without and the difference. */
function statHtml(label, a, b, show, opt) {
  const o = opt || {};
  const moved = !same(a, b);
  const diff = o.points ? signed((b - a) * 100, 1) + "%" : a ? signed((b / a - 1) * 100, 1) + "%" : "";
  return `<div class="st${moved ? " moved" : ""}"${o.tip ? ` data-tip="text" data-text="${esc(o.tip)}"` : ""}><span>${label}</span><b>${show(b)}</b>${moved ? `<small><s>${show(a)}</s> <em style="color:${b > a ? UP : DOWN}">${b > a ? "▲" : "▼"} ${diff}</em></small>` : ""}</div>`;
}

function drawNumbers(A, B) {
  const t = X();
  const pct = (v) => fmtNum(v * 100, 1) + "%";
  const ms = (v) => fmtNum(v, 2) + " m/s";
  const heals = W.heroes[HS.hero].skills.some((s) => s.params.some((p) => p.k === "heal"));
  let html = `<h2>${t.numbers}</h2><div class="stats">`;
  // most heroes have only a shield: their pool is one number
  if (A.hp || B.hp) html += statHtml(t.hp, A.hp, B.hp, fmtInt);
  html += statHtml(t.shield, A.shield, B.shield, fmtInt);
  if (A.hp || B.hp) html += statHtml(t.total, A.total, B.total, fmtInt);
  html += statHtml(t.speed, A.speed, B.speed, ms);
  html += statHtml(t.dmg, A.dmg, B.dmg, (v) => fmtNum(v, v < 100 ? 1 : 0)) + statHtml(t.rate, A.rate, B.rate, (v) => fmtNum(v, 1)) + statHtml(t.dps, A.dps, B.dps, fmtInt, { tip: t.dpsTip });
  if (heals || !same(A.heal, B.heal)) html += statHtml(t.heal, A.heal, B.heal, pct);
  if (B.vamp) html += statHtml(t.vamp, 0, B.vamp, pct, { tip: t.vampTip, points: true });
  for (const k of ["regen", "xp", "credit"]) if (!same(A[k], B[k])) html += statHtml(t[k], A[k], B[k], pct);
  html += `</div><h3>${t.defense}</h3><table class="deft"><thead><tr><th>${t.type}</th><th>${t.resist}</th><th data-tip="text" data-text="${esc(B.h.shieldFirst ? t.ehpTip : t.ehpTipHp)}"><span class="q">${t.ehp}</span></th></tr></thead><tbody>`;
  const cell = (a, b, show) => `<td>${same(a, b) ? "" : `<s>${show(a)}</s> `}<b${same(a, b) ? "" : ` style="color:${b > a ? UP : DOWN}"`}>${show(b)}</b></td>`;
  for (const [k, ty] of HERO_TYPES.map((k) => [k, D.types[k]])) html += `<tr><th><i style="background:${ty.color}"></i>${esc(nm(ty.name))}</th>${cell(A.defense[k].resist, B.defense[k].resist, pct)}${cell(A.defense[k].ehp, B.defense[k].ehp, fmtInt)}</tr>`;
  html += "</tbody></table>";
  const notes = [];
  const cards = cardsOf();
  if (B.st.tags.has("invincible")) notes.push(put(t.immune, { c: nm(CARD["null-field"].name), s: R.timed[1].on }));
  if (["haste-rune", "jump-boost"].every((k) => cards.some((c) => c[0] === k))) notes.push(t.haste);
  for (const [k, q] of cards) if (q > 1 && flatCopies(CARD[k])) notes.push(put(t.oneCount, { c: nm(CARD[k].name) }));
  const idle = cards.filter(([k, q]) => !cardLines(CARD[k], q).length).map(([k]) => nm(CARD[k].name));
  if (idle.length) notes.push(put(t.noNumber, { c: idle.join(", ") }));
  $("nums").innerHTML = html + notes.map((n) => `<p class="note">${esc(n)}</p>`).join("");
}

/** A text of the game with its values at the current levels. */
function wikiText(o) {
  let s = esc(nm(o));
  (o.v || []).forEach((v, i) => {
    const x = Array.isArray(v) ? v[(v.length === 5 ? HS.sl : HS.level) - 1] : v;
    s = s.split(`{${i}}`).join(`<b>${num(x)}</b>`);
  });
  return s;
}

function skillHtml(k, i, A, B) {
  const t = X();
  const slot = i + 1;
  const h = hero();
  const unit = (v, u) => num(v) + (u === "%" ? "%" : u ? " " + u : "");
  const five = (v) => (Array.isArray(v) ? v : [v, v, v, v, v]);
  const line = (name, v, u, cls) => {
    const flat = v.every((x) => same(x, v[0]));
    return `<tr class="${cls || ""}"><th>${name}</th>${flat ? `<td colspan="5" class="flat">${unit(v[0], u)}</td>` : v.map((x, n) => `<td class="${n + 1 === HS.sl ? "now" : ""}">${unit(x, u)}</td>`).join("")}</tr>`;
  };
  const row = h.rows.find((r) => r.slot === slot && !h.values[r.value].during);
  const spared = row && (row.spares || h.values[row.value].spares);
  const now = row && h.values[row.value];
  const was = row && BASE[h.key].values[row.value];
  let body = "";
  const pair = (name, u, a, b) => {
    body += line(esc(name), a, u) + (a.some((x, n) => !same(x, b[n])) ? line(t.withBuild, b, u, "with") : "");
  };
  // damage that follows the primary attack's goes by the hero's level
  if (now && !now.skill) pair(put(S.lang === "pt" ? "Dano por acerto ({n})" : "Damage per hit ({n})", { n: put(t.levelShort, { n: HS.level }) }), "", five(was.base[HS.level - 1] * A.mult(was.type)), five(now.base[HS.level - 1] * B.mult(now.type)));
  for (const p of k.params) {
    const v = five(p.v);
    if (p.k === "dmg" && now && now.skill) pair(nm(p.n), p.u, was.base.map((x) => x * A.mult(was.type)), now.base.map((x) => x * B.mult(now.type)));
    else if (p.k === "heal") pair(nm(p.n), p.u, v, v.map((x) => x * B.heal));
    else if (p.k === "cd") {
      let cut = v;
      HS.mast[h.key].forEach((o, tier) => {
        if (o != null && tierOpen(tier, HS.level)) for (const m of W.heroes[h.key].mast[tier][o]) if (m.a === "cd" && m.slot === slot) cut = cut.map((x) => (m.op === "mul" ? x * m.v : Math.max(x + m.v, 0)));
      });
      pair(nm(p.n), p.u, v, cut);
    } else if (now && !p.k && !p.u && v.every((x, n) => x === five(was.hits)[n])) pair(nm(p.n), p.u, v, five(now.hits));
    else body += line(esc(nm(p.n)), v, p.u);
  }
  return `<article class="skill" style="--c:${SLOT_HEX[slot]}"><div class="skh"><span class="badge${h.icons && h.icons[i] ? " pic" : ""}">${skillIcon(h, i, "bimg") || SLOT_TAG[slot]}</span><span class="ht"><b>${esc(nm(k.name))}</b><span class="m">${t.slotNames[slot]}</span></span></div>
    <p>${wikiText(k.text)}</p><p class="how"><b>${t.how}:</b> ${esc(nm(k.how))}</p>${spared ? `<p class="how">⚠ ${spared.includes("titan") ? t.spareTitan : t.spareAll}</p>` : ""}
    <div class="ptw"><table class="ptab"><thead><tr><th></th>${[1, 2, 3, 4, 5].map((n) => `<th class="${n === HS.sl ? "now" : ""}"><button data-act="sl" data-n="${n}">${put(t.lv, { n })}</button></th>`).join("")}</tr></thead><tbody>${body}</tbody></table></div></article>`;
}

function drawSkills(A, B) {
  const t = X();
  const h = hero();
  const w = W.heroes[h.key];
  // every form of the primary attack: damage per hit and pace
  const forms = [];
  for (const r of h.rows.filter((x) => x.slot === 0)) {
    const v = h.values[r.value];
    const was = BASE[h.key].values[r.value].base[HS.level - 1] * A.mult(v.type);
    const now = v.base[HS.level - 1] * B.mult(v.type);
    const f = (x) => fmtNum(x, x < 100 ? 1 : 0);
    const add = (name, k, pace) => forms.push(`<tr><th>${esc(name)}</th><td>${same(was, now) ? "" : `<s>${f(was * k)}</s> `}<b>${f(now * k)}</b></td><td>${pace}</td></tr>`);
    add(nm(r.name), 1, put(r.minimum ? t.atLeast : t.perSec, { n: fmtNum(1 / r.every[HS.sl - 1], 1) }));
    // the bow: 1 s between arrows is enough to draw it all the way
    if (v.bow) add(t.drawn, R.bowMax, put(t.perSec, { n: 1 }));
    // the sword: full damage takes a second between swings
    if (v.swing) add(t.fastSwing, swingMult(r.every[HS.sl - 1]), put(t.perSec, { n: fmtNum(1 / r.every[HS.sl - 1], 1) }));
    if (r.spares) forms.push(`<tr><td colspan="3" class="m">${esc(nm(r.name))}: ${r.spares.includes("titan") ? t.spareTitan : t.spareAll}</td></tr>`);
  }
  let html = `<h2>${t.skills}</h2><div class="skills"><article class="skill" style="--c:${SLOT_HEX[0]}"><div class="skh"><span class="badge">P</span><span class="ht"><b>${t.primary}</b><span class="m">${esc(nm(D.types[w.type].name))}</span></span></div><p>${wikiText(w.primary)}</p>${w.passives ? `<p class="pas"><b>${t.passiveT}:</b> ${wikiText(w.passives)}</p>` : ""}<table class="ptab forms"><tbody>${forms.join("")}</tbody></table></article>`;
  html += w.skills.map((k, i) => skillHtml(k, i, A, B)).join("");
  $("skills").innerHTML = html + "</div>";
}

// ------------------------------------------------------------------ healing

const FIGHTS = [10, 30, 60, 120];

/** Every way to get health or shield back, side by side: the hero's own (with its cards) and everyone else's. */
function drawHeal(A, B) {
  const t = X();
  const T = FIGHTS.includes(HS.fight) ? HS.fight : 30;
  const own = healsOf(HS.hero, { sl: HS.sl, level: HS.level, pool: B.total, mult: B.heal, mast: HS.mast[HS.hero] });
  const bare = healsOf(HS.hero, { sl: HS.sl, level: HS.level, pool: A.total, mult: 1 });
  let list = own.slice();
  for (const h of HEROES) {
    if (h.key === HS.hero) continue;
    const b = BASE[h.key];
    list.push(...healsOf(h.key, { sl: HS.sl, level: HS.level, pool: b.health[HS.level - 1] + b.shield[HS.level - 1] }));
  }
  list = list.concat(healsOfAll(HS.hero, B.dps, B.total));
  const rows = list.map((s) => [s, healIn(s, T)]).sort((a, b) => (b[1] ?? -1) - (a[1] ?? -1));
  const top = Math.max(...rows.map((r) => r[1] || 0));
  const name = nm(hero().name);
  const best = own.filter((s) => s.who !== "wall").reduce((m, s) => Math.max(m, healIn(s, T)), 0);
  let html = `<div class="ptop"><h2>${t.hlTitle}</h2><span class="hlt"><span class="m">${t.hlFight}</span><span class="seg">${FIGHTS.map((n) => `<button class="${n === T ? "on" : ""}" data-act="fight" data-n="${n}">${put(t.hlSec, { n })}</button>`).join("")}</span></span></div>`;
  html += `<p class="hint">${best ? put(t.hlYes, { h: `<b>${esc(name)}</b>`, v: `<b>${fmtInt(best)}</b>`, n: T }) : put(t.hlNo, { h: `<b>${esc(name)}</b>` })} ${put(t.hlLead, { n: HS.sl })}</p>`;
  html += `<div class="hltab"><div class="hlr hlh"><span></span><span>${t.hlPer}</span><span>${t.hlUse}</span><span>${t.hlWho}</span><span>${put(t.hlIn, { n: T })}</span></div>`;
  for (const [s, v] of rows) {
    const c = s.card && CARD[s.card];
    const h = !c && s.hero && HERO[s.hero];
    const mine = own.includes(s);
    const pic = h ? `<img src="${h.portrait}" alt="">` : c ? cardSym(c) : `<span class="hlm">+</span>`;
    const title = h ? nm(W.heroes[s.hero].skills[s.skill].name) : c ? nm(c.name) : t.hlFountain;
    const when = put(t.hlWhen[s.when], { a: fmtNum(s.on, 1), b: fmtNum(s.when === "cd" ? s.on + s.off : s.off, 1), c: c && c.price, n: s.uses || "", h: name });
    const was = mine && bare.find((x) => x.id === s.id);
    const diff = (f) => (was && !same(f(was), f(s)) ? `<s>${fmtInt(f(was))}</s> ` : "");
    const use = healUse(s);
    const who = { self: t.hlSelf, one: t.hlOne, area: put(t.hlArea, { n: s.m }), wall: t.hlWall, near: put(t.hlNear, { n: s.m }) }[s.who];
    html += `<div class="hlr${mine ? " mine" : ""}" style="--c:${h ? D.types[W.heroes[s.hero].type].color : c ? cardColor(c) : "#a6f7a0"}"><span class="hln">${pic}<span><b>${esc(title)}</b>${h ? ` <span class="m">${esc(nm(h.name))}</span>` : ""}<small>${t.hlFor[s.kind]} · ${esc(when)}${s.more ? ` · ${put(t.hlWhen[s.more], { n: HEAL.storm })}` : ""}</small></span></span>`;
    html += `<span data-l="${t.hlPer}">${s.rate == null ? "—" : diff((x) => x.rate) + fmtInt(s.rate)}</span><span data-l="${t.hlUse}">${use == null ? "—" : diff(healUse) + fmtInt(use)}</span><span data-l="${t.hlWho}">${who}</span>`;
    html += `<span class="hlb" data-l="${put(t.hlIn, { n: T })}">${v == null ? `<em class="warn">${t.hlUnsure}</em>` : `<span class="hltr"><i style="width:${(v / top) * 100}%"></i></span><span><b>${fmtInt(v)}</b>${s.unsure ? `<br><em class="warn">${t.hlUnsure}</em>` : ""}</span>`}</span></div>`;
  }
  $("heal").innerHTML = html + `</div><p class="note">${put(t.hlNote, { h: esc(name) })}</p>`;
}

function drawMasteries() {
  const t = X();
  const h = hero();
  let html = `<h2>${t.masteries}</h2><div class="mlist">`;
  h.masteries.forEach((pair, tier) => {
    const open = tierOpen(tier, HS.level);
    html += `<div class="mtier${open ? "" : " shut"}"><div class="mlv"><b>${put(t.mastLv, { n: 5 * (tier + 1) })}</b>${open ? "" : `<span class="warn">${put(t.mastShut, { n: 5 * (tier + 1) })}</span>`}</div><div class="mpair">`;
    pair.forEach((m, i) => {
      const on = HS.mast[h.key][tier] === i;
      // follow: damage left on the ground afterwards; foe: what the target takes. Neither is on this page's numbers.
      const shows = m.fx.some((f) => f.k !== "follow" && f.k !== "foe") || W.heroes[h.key].mast[tier][i].length;
      html += `<button class="mopt${on ? " on" : ""}${shows ? "" : " flat"}" data-act="mast" data-tier="${tier}" data-n="${i}" aria-pressed="${on}"><b>${esc(nm(m.name))}</b><span>${esc(nm(m.text))}</span>${m.after ? `<i>${put(t.mastAfter, { s: fmtNum(m.after.seconds), a: esc(nm(m.after.ability)) })}</i>` : shows ? "" : `<i>${t.mastFlat}</i>`}</button>`;
    });
    html += "</div></div>";
  });
  $("mast").innerHTML = html + "</div>";
}

// ------------------------------------------------------------------ growth by level

let GROW = null;
const PAD = { l: 46, r: 12, t: 10, b: 22 };

function growthData() {
  const a = [];
  const b = [];
  for (let l = 1; l <= D.maxLevel; l++) {
    a.push(sheet(l, false));
    setMasteries(l);
    b.push(sheet(l, true));
  }
  setMasteries(HS.level);
  return ["hp", "shield", "dmg"].map((k) => ({ k, a: a.map((x) => x[k]), b: b.map((x) => x[k]) })).filter((s) => s.a.some((v) => v > 0) || s.b.some((v) => v > 0));
}

function niceTop(v) {
  const p = 10 ** Math.floor(Math.log10(v));
  return [1, 1.5, 2, 3, 4, 5, 6, 8, 10].map((x) => x * p).find((x) => x >= v) || v;
}

function chartHtml(s, w) {
  const H = 170;
  const top = niceTop(Math.max(...s.a, ...s.b));
  const x = (l) => PAD.l + ((l - 1) / (D.maxLevel - 1)) * (w - PAD.l - PAD.r);
  const y = (v) => H - PAD.b - (v / top) * (H - PAD.t - PAD.b);
  const path = (arr) => arr.map((v, i) => `${i ? "L" : "M"}${x(i + 1).toFixed(1)} ${y(v).toFixed(1)}`).join("");
  const moved = s.a.some((v, i) => !same(v, s.b[i]));
  let g = "";
  for (const f of [0, 0.5, 1]) g += `<line class="${f ? "grid" : "axis"}" x1="${PAD.l}" x2="${w - PAD.r}" y1="${y(top * f)}" y2="${y(top * f)}"/><text x="${PAD.l - 7}" y="${y(top * f) + 4}" text-anchor="end">${num(top * f)}</text>`;
  for (const l of [1, 10, 20, 33]) g += `<text x="${x(l)}" y="${H - 6}" text-anchor="${l === 33 ? "end" : "middle"}">${l}</text>`;
  g += `<line class="mark" x1="${x(HS.level)}" x2="${x(HS.level)}" y1="${PAD.t}" y2="${H - PAD.b}"/>`;
  if (moved) g += `<path class="was" d="${path(s.a)}"/>`;
  g += `<path class="new" d="${path(s.b)}"/><circle class="dot" cx="${x(HS.level)}" cy="${y(s.b[HS.level - 1])}" r="4.5"/><line class="cross" x1="0" x2="0" y1="${PAD.t}" y2="${H - PAD.b}" style="display:none"/>`;
  return `<svg width="${w}" height="${H}" viewBox="0 0 ${w} ${H}" role="img" aria-label="${esc(X()[s.k])}">${g}</svg>`;
}

function drawGrowth() {
  const t = X();
  const open = $("growth").querySelector("details") && $("growth").querySelector("details").open;
  const series = growthData();
  GROW = series;
  const moved = series.some((s) => s.a.some((v, i) => !same(v, s.b[i])));
  const at = HS.level - 1;
  const val = (s) => (same(s.a[at], s.b[at]) ? "" : `<s>${num(s.a[at])}</s> `) + `<b>${num(s.b[at])}</b>`;
  let html = `<div class="ptop"><h2>${t.growth}</h2><span class="hint">${t.growthHint}</span></div>`;
  if (moved) html += `<p class="gleg"><i class="was"></i>${t.without}<i class="new"></i>${t.withCards}</p>`;
  html += `<div class="grow">${series.map((s, i) => `<figure><figcaption><span>${t[s.k]}</span><span>${val(s)}</span></figcaption><div class="chart gch" data-i="${i}"></div></figure>`).join("")}</div>`;
  html += `<details class="help"${open ? " open" : ""}><summary>${t.table}</summary><div class="gtab"><table class="srct"><thead><tr><th>${t.level}</th>${series.map((s) => `<th>${t[s.k]}</th>`).join("")}</tr></thead><tbody>${series[0].a.map((_, l) => `<tr${l === at ? ' class="now"' : ""}><td>${l + 1}</td>${series.map((s) => `<td>${same(s.a[l], s.b[l]) ? "" : `<s>${num(s.a[l])}</s> `}${num(s.b[l])}</td>`).join("")}</tr>`).join("")}</tbody></table></div></details>`;
  $("growth").innerHTML = html;
  paintCharts();
}

function paintCharts() {
  document.querySelectorAll(".gch").forEach((el) => (el.innerHTML = chartHtml(GROW[+el.dataset.i], Math.max(el.clientWidth, 200))));
}

/** The hero level under the pointer in a growth chart. */
function levelAt(e) {
  const el = e.target.closest ? e.target.closest(".gch") : null;
  if (!el || !GROW) return null;
  const r = el.getBoundingClientRect();
  const l = 1 + ((e.clientX - r.left - PAD.l) / (r.width - PAD.l - PAD.r)) * (D.maxLevel - 1);
  return l < 0 || l > D.maxLevel + 1 ? null : [el, clamp(Math.round(l), 1, D.maxLevel)];
}

function growthTip(e) {
  document.querySelectorAll(".gch .cross").forEach((x) => (x.style.display = "none"));
  const hit = levelAt(e);
  if (!hit) return null;
  const [el, l] = hit;
  const s = GROW[+el.dataset.i];
  const x = PAD.l + ((l - 1) / (D.maxLevel - 1)) * (el.clientWidth - PAD.l - PAD.r);
  const cross = el.querySelector(".cross");
  cross.setAttribute("x1", x);
  cross.setAttribute("x2", x);
  cross.style.display = "";
  const t = X();
  return `<b>${put(t.levelShort, { n: l })}</b><br>${t[s.k]}: <span class="g">${num(s.b[l - 1])}</span>${same(s.a[l - 1], s.b[l - 1]) ? "" : ` <span class="m">(${t.without}: ${num(s.a[l - 1])})</span>`}`;
}

// ------------------------------------------------------------------ picking cards

function pickCards(kind) {
  const t = X();
  const dlg = $("picker");
  let q = "";
  dlg.innerHTML = `<div class="phead"><input id="pq" type="search" placeholder="${t.search}" aria-label="${t.search}"><button class="small go" id="pclose">${t.done}</button><span class="hint" id="proom"></span></div><div class="plist" id="plist"></div>`;
  dlg.appendChild($("tip"));
  const paint = (warn) => {
    const cards = cardsOf();
    const [p, a] = taken(cards);
    $("proom").textContent = put(t.places, { a: p, b: PLACES.passive, c: a, d: PLACES.active }) + (warn ? " — " + t.full : "");
    $("proom").classList.toggle("warn", !!warn);
    let html = "";
    for (const k of KIND_ORDER) {
      const list = D.cards.filter((c) => c.kind === k && (!q || nm(c.name).toLowerCase().includes(q) || c.text[S.lang][0].toLowerCase().includes(q)));
      if (!list.length) continue;
      html += `<h3 id="pk-${k}" style="color:${KIND_COLOR[k]}">${esc(nm(list[0].kindName))}</h3><div class="pgrid wide">`;
      for (const c of list) {
        const have = cards.find((x) => x[0] === c.key);
        html += `<div class="pk${have ? " on" : ""}${!have && !roomFor(cards, c.key) ? " no" : ""}" style="--c:${cardColor(c)}"><button class="pkb" data-act="toggle" data-key="${c.key}" aria-pressed="${!!have}">${cardSym(c)}<span class="ht"><b>${esc(nm(c.name))}</b><span class="m">${c.shop ? fmtInt(c.price) + " " + t.credits : esc(nm(c.kindName))}${have ? " · " + t.equipped : ""}</span></span></button><p>${esc(c.text[S.lang][(have ? have[1] : 1) - 1])}</p>${have ? dotsHtml(c, have[1], "copies") : ""}</div>`;
      }
      html += "</div>";
    }
    $("plist").innerHTML = html || `<p class="hint">${t.none}</p>`;
  };
  paint();
  dlg.paint = paint;
  $("pq").oninput = () => {
    q = $("pq").value.trim().toLowerCase();
    paint();
  };
  $("pclose").onclick = () => dlg.close();
  dlg.showModal();
  const first = $("pk-" + (kind === "passive" ? KIND_ORDER[0] : kind));
  if (first && kind !== "passive") first.scrollIntoView({ block: "start" });
  if (matchMedia("(hover: hover)").matches) $("pq").focus({ preventScroll: true });
}

// ------------------------------------------------------------------ the page

/** Redraws what the cards, masteries and levels change; the keyboard focus stays on the same button. */
function refresh(parts) {
  const f = document.activeElement;
  const mark = f && f.dataset && f.dataset.act ? ["act", "key", "n", "tier", "kind"].filter((k) => f.dataset[k] != null).map((k) => `[data-${k}="${f.dataset[k]}"]`).join("") : null;
  const sit = f && f.dataset && f.dataset.sit;
  const inside = f && f.closest("#picker") ? "#picker " : "";
  saveHS();
  setMasteries(HS.level);
  const A = sheet(HS.level, false);
  const B = sheet(HS.level, true);
  if (parts !== "levels") drawBuild();
  drawNumbers(A, B);
  drawSkills(A, B);
  drawHeal(A, B);
  drawMasteries();
  drawGrowth();
  drawBuy();
  drawCompare();
  if ($("picker").open && $("picker").paint) $("picker").paint();
  if (!document.contains(f)) {
    const to = sit ? document.querySelector(`[data-sit="${sit}"]`) : mark ? document.querySelector(inside + mark) : null;
    if (to) to.focus({ preventScroll: true });
  }
}

function drawAll() {
  drawList();
  drawHead();
  refresh();
}

function goHero(key) {
  HS.hero = key;
  history.replaceState(null, "", "#" + key);
  drawAll();
}

const ACTS = {
  hero: (d) => {
    goHero(d.key);
    if (window.scrollY > $("head").offsetTop) $("head").scrollIntoView({ block: "start" });
  },
  pick: (d) => pickCards(d.kind),
  drop: (d) => {
    HS.cards[HS.hero] = cardsOf().filter(([k]) => k !== d.key);
    refresh();
  },
  copies: (d) => {
    const c = cardsOf().find(([k]) => k === d.key);
    if (c) c[1] = +d.n;
    refresh();
  },
  toggle: (d) => {
    const cards = cardsOf();
    if (cards.some(([k]) => k === d.key)) HS.cards[HS.hero] = cards.filter(([k]) => k !== d.key);
    else if (roomFor(cards, d.key)) cards.push([d.key, 1]);
    else return $("picker").paint(true);
    refresh();
  },
  kit: (d) => {
    // the list fills the shop's places; artifacts stay
    HS.cards[HS.hero] = buyCards(window.SV_BUILDS.heroes[HS.hero][d.key], Infinity).concat(cardsOf().filter(([k]) => isArtifact(k)));
    refresh();
  },
  clear: () => {
    HS.cards[HS.hero] = [];
    refresh();
  },
  mast: (d) => {
    const m = HS.mast[HS.hero];
    m[+d.tier] = m[+d.tier] === +d.n ? null : +d.n;
    refresh();
  },
  sl: (d) => setLevel("sl", +d.n),
  ...COMPARE_ACTS,
  image: () => openHeroCard(),
  fight: (d) => {
    HS.fight = +d.n;
    refresh("levels");
  },
};

function setLevel(k, v) {
  HS[k] = v;
  const input = document.querySelector(`#head input[data-k="${k}"]`);
  input.value = v;
  input.style.setProperty("--p", ((v - 1) / (input.max - 1)) * 100 + "%");
  input.nextElementSibling.textContent = v;
  refresh("levels");
}

/** #kali opens a hero. */
function readHash() {
  const x = decodeURIComponent(location.hash.slice(1));
  if (HERO[x]) HS.hero = x;
  history.replaceState(null, "", "#" + HS.hero);
}

readHash();
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-act]");
  if (b) return ACTS[b.dataset.act](b.dataset);
  const hit = levelAt(e);
  if (hit) setLevel("level", hit[1]);
});
document.addEventListener("input", (e) => {
  if (e.target.dataset.k) setLevel(e.target.dataset.k, +e.target.value);
});
document.addEventListener("change", (e) => {
  if (!e.target.dataset.sit) return;
  HS.sit[e.target.dataset.sit] = e.target.checked;
  refresh();
});
window.addEventListener("hashchange", () => {
  readHash();
  drawAll();
});
let wide = window.innerWidth;
window.addEventListener("resize", () => {
  if (Math.abs(window.innerWidth - wide) < 4) return;
  wide = window.innerWidth;
  paintCharts();
  paintCompare();
});
// what is drawn at the width it has, when its section shows
document.addEventListener("svtab", () => {
  paintCharts();
  paintCompare();
});
startWiki("heroes", drawAll, growthTip);
