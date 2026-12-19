// The matrix and the duel for AI agents: what the agent asks, in the page's own terms. Runs after the page's files, in
// the same scope (see index.json): it only translates names and gathers results; every number is the page's.
"use strict";

globalThis.AGENT = (() => {
  const { fail, round, flat, find, named } = AB;
  const heroOf = AB.hero;
  const cardsOf = AB.cards;
  const isUnit = (key) => !!unitOf(HERO[key]);

  // ---------------------------------------------------------------- base values changed by the agent

  const RULE = { low_health_percent: ["lowHp", 0.01], berserk_below_percent: ["berserkBelow", 0.01], berserk_bonus_percent: ["berserk", 0.01, 1], range_cards_metres: ["rangeM", 1], range_cards_bonus_percent: ["range", 0.01, 1], full_draw_bonus_percent: ["bowMax", 0.01, 1], longest_time: ["maxTime", 1] };
  /** "What if" values, as the matrix's own window keeps them; they change the matrix and the duel. */
  function editsOf(a) {
    const out = {};
    for (const [k, v] of Object.entries(a.general_rules || {})) (out.rules = out.rules || {})[RULE[k][0]] = v * RULE[k][1] + (RULE[k][2] || 0);
    for (const e of a.base_values || []) {
      const key = AB.unit(e.hero);
      const o = ORIG.heroes.find((h) => h.key === key);
      if (o.npc) fail("The numbers of creeps and of the Titan can't be changed");
      let path = e.what;
      if (!["health", "shield"].includes(e.what)) {
        const rows = o.rows.map((r, j) => ({ key: String(j), name: r.name, r, j }));
        const { r, j } = e.attack == null ? rows.find((x) => x.r.slot === 0) || fail("This one doesn't attack") : find(rows, e.attack, "attack");
        path = { damage: `values.${r.value}.base`, interval: `rows.${j}.every`, cooldown: linked(o, j) ? `values.${r.value}.cooldown` : `rows.${j}.every`, duration: `values.${r.value}.duration`, hits: `values.${r.value}.hits` }[e.what];
      }
      const was = path.split(".").reduce((x, k) => (x == null ? x : x[k]), o);
      if (was == null || (Array.isArray(was) && was.every((x) => x == null))) fail(`${o.name.en} has no "${e.what}" to change there`);
      const list = [].concat(was);
      if (e.percent == null && e.value == null) fail("Say the change in percent or the new value");
      // (a new value is the one at level 1 of what grows with the level, and the same for the five ability levels)
      const k = e.percent != null ? 1 + e.percent / 100 : list.length > 5 && list[0] ? e.value / list[0] : null;
      const now = list.map((x) => (x == null ? x : k == null ? e.value : x * k));
      const all = (out.heroes = out.heroes || {});
      (all[key] = all[key] || {})[path] = Array.isArray(was) ? now : now[0];
    }
    return out;
  }

  // ---------------------------------------------------------------- a duel from what the agent says

  /** The abilities a fighter can use: [{key, name}] for its own and its active cards. */
  const usesOf = (side) => side.plan.map((p) => ({ key: p.key, name: p.key[0] === "c" ? CARD[p.key.slice(2)].name : kitOfKey(side, p.key).name }));
  const IF = { rival_used: "foeUses", rival_on_cooldown: "foeCd", rival_has_state: "foeHas", rival_health: "foeHp", my_health: "meHp", i_have_state: "meHas", i_used: "meUsed", fight_time: "time", distance: "dist" };

  function conditionOf(c, me, foe) {
    const k = IF[c.if];
    const out = Object.assign({ k }, CONDS[k]);
    delete out.cat;
    if ("a" in out) {
      const any = k === "foeUses" && (c.ability == null || flat(c.ability) === "any" ? "any" : flat(c.ability) === "control" ? "control" : null);
      if (!any && c.ability == null) fail(`The condition "${c.if}" needs an ability`);
      out.a = any || find(usesOf(k === "meUsed" ? me : foe), c.ability, "ability").key;
    }
    if ("st" in out) {
      if (c.state == null) fail(`The condition "${c.if}" needs a state: ${Object.keys(DTEXT.en.sts).join(", ")}`);
      out.st = c.state;
      out.not = !!c.not;
    }
    if ("op" in out && c.compare) out.op = c.compare === "above" ? ">" : "<";
    if ("s" in out && c.seconds != null) out.s = c.seconds;
    if ("v" in out && c.value != null) out.v = c.value;
    return out;
  }

  function sideOf(f, warn) {
    const hero = AB.unit(f.hero);
    const acc = f.accuracy || {};
    const sure = HERO[hero].structure ? 100 : null;
    const level = f.level ?? (HERO[hero].by === "tier" ? 1 : 10);
    if (isUnit(hero) && ((f.cards || []).length || (f.masteries || []).length)) warn.push(`${nm(HERO[hero].name)} has no cards or masteries`);
    const side = syncPlan({ hero, level, sl: f.ability_level ?? 3, hp: f.start_health ?? 100, cards: cardsOf(f.cards, warn), mast: [null, null, null], plan: [], acc: { p: acc.primary ?? sure ?? ACC.p, a: acc.abilities ?? sure ?? ACC.a }, creeps: f.creeps_hold_seconds });
    if (f.creeps_hold_seconds != null && hero !== "torre") warn.push("creeps_hold_seconds is only for the defense tower");
    (f.attack_reach || []).forEach((m, k) => m != null && (side.reach[k] = m));
    (f.attack_from || []).forEach((m, k) => (side.from[k] = m));
    if (f.stun_shot_always != null) side.proc = f.stun_shot_always;
    if (isUnit(hero)) return side;
    if (f.second_attack_share != null) [side.mix, side.pick] = [f.second_attack_share, "mix"];
    if (f.movement != null || f.wanted_distance != null) side.move = { k: { close_in: "in", keep_distance: "keep", stand_still: "stay" }[f.movement] || "auto", at: f.wanted_distance ?? null };
    side.mast = AB.mast(f.masteries, side.level, hero, warn);
    return side;
  }

  /** The strategy: what is named goes first, in that order; the rest keeps its usual use after it. */
  function planOf(side, foe, list) {
    const first = [];
    for (const u of list || []) {
      const key = find(usesOf(side), u.ability, "ability").key;
      const p = side.plan.find((x) => x.key === key);
      if (u.use != null) p.on = u.use;
      if (u.when) p.when = u.when.map((g) => g.map((c) => conditionOf(c, side, foe))).filter((g) => g.length);
      if (u.throw_at) p.aim = u.throw_at === "self" ? "me" : "foe";
      if (u.rival_stays_seconds != null) p.stay = u.rival_stays_seconds;
      if (u.from_energy_percent != null) p.from = u.from_energy_percent;
      if (!first.includes(p)) first.push(p);
    }
    side.plan = first.concat(side.plan.filter((p) => !first.includes(p)));
  }

  /** Puts a duel in the page's state and runs its fights. Returns what the agent should be warned about. */
  function open(a, count) {
    S.lang = a.language;
    S.edits = editsOf(a);
    plainValues();
    const warn = [];
    if (S.edits.heroes || S.edits.rules) warn.push("Base values were changed: the link opens this duel with the game's own values");
    let duel;
    if (a.duel) duel = cleanDuel(a.duel) || fail("The link has no valid duel");
    else {
      if (!a.a || !a.b) fail("Say the two fighters (a and b) or give the link of a duel");
      const sides = [sideOf(a.a, warn), sideOf(a.b, warn)];
      planOf(sides[0], sides[1], a.a.strategy);
      planOf(sides[1], sides[0], a.b.strategy);
      const r = a.rules || {};
      const rules = { slow: r.slow_target_bonus, still: r.still_target_chance, haste: r.fast_target_penalty, blind: r.blinded_penalty, react: r.reaction_seconds, back: r.backing_away_speed };
      for (const k of Object.keys(rules)) rules[k] = rules[k] ?? RULES[k];
      duel = cleanDuel({ sides, dist: a.distance, maxTime: a.time_limit, abil: a.use_abilities, rules }) || fail("At least one of the two has to be a hero");
    }
    const asked = duel.seed;
    delete duel.seed;
    DS = Object.assign({}, DUEL_DEFAULTS, duel);
    if (count !== 0) {
      FIGHTS = manyFights(DS.sides.map(specOf), cfg(), DS.rules, COUNT);
      choose(asked && FIGHTS.list.some((f) => f.seed === asked) ? asked : FIGHTS.typical);
    }
    return warn;
  }
  const cfg = () => ({ dist: DS.dist, maxTime: DS.maxTime, abilities: DS.abil });
  function choose(seed) {
    if (!FIGHTS.list.some((f) => f.seed === seed)) fail(`Fight ${seed} does not exist: there are ${FIGHTS.count}`);
    SEED = seed;
    REP = FIGHTS.show(seed);
  }
  /** What goes after the "#d=" of the page's address. */
  const packed = () => packDuel(Object.assign({}, DS, SEED !== (FIGHTS && FIGHTS.typical) ? { seed: SEED } : {}));

  // ---------------------------------------------------------------- answers

  const sayCond = (i, key, c) => plain(condHtml(i, key, c, false));
  function planText(i) {
    return DS.sides[i].plan
      .filter((p) => kitOfKey(DS.sides[i], p.key).acts.length)
      .map((p) => {
        const name = nm(p.key[0] === "c" ? CARD[p.key.slice(2)].name : kitOfKey(DS.sides[i], p.key).name);
        if (!p.on) return `${name}: not used`;
        return `${name}: ${p.when.length ? p.when.map((g) => g.map((c) => sayCond(i, p.key, c)).join(" + ")).join(" | ") : X().ready}`;
      });
  }
  function movement(s) {
    const p = prepare(specOf(s), LIVE(), []);
    return { does: { in: "closes in", keep: "keeps its distance", stay: "stands still" }[p.want.k], to_m: round(p.want.at ?? null) ?? undefined, speed_m_s: p.speed ? round(p.speed[0]) : undefined };
  }
  function fighter(i) {
    const s = DS.sides[i];
    const st = stats(HERO[s.hero], s.level, s.cards.filter(([k]) => !isActive(k)), s.hp / 100, { oppLevel: DS.sides[1 - i].level, t: 0, actives: false, tower: false, sl: s.sl });
    return {
      hero: nm(HERO[s.hero].name),
      key: s.hero,
      [{ minute: "minute_of_the_match", tier: "creep_level" }[HERO[s.hero].by] || "level"]: s.level,
      ability_level: isUnit(s.hero) ? undefined : s.sl,
      creeps_hold_it_for_seconds: s.creeps || undefined,
      health: Math.round(st.get("hp")),
      shield: Math.round(st.get("shield")),
      start_health_percent: s.hp,
      chance_to_hit: { primary: s.acc.p, abilities: s.acc.a },
      movement: isUnit(s.hero) ? undefined : movement(s),
      cards: named(s.cards),
      credits: priceOf(s.cards),
      masteries: s.mast.map((m, t) => (m == null ? null : nm(HERO[s.hero].masteries[t][m].name))),
      strategy: planText(i),
    };
  }
  function odds() {
    const f = FIGHTS;
    const p = (n) => round((n / f.count) * 100);
    return {
      fights: f.count,
      win_percent: { a: p(f.wins[0]), b: p(f.wins[1]), nobody: p(f.none) },
      seconds_when_wins: Object.fromEntries([0, 1].filter((i) => f.times[i]).map((i) => ["ab"[i], { usual: round(f.times[i][1]), fast: round(f.times[i][0]), slow: round(f.times[i][2]) }])),
      summary: oddsOf(sideNames()).text,
    };
  }
  const whoOf = (w, both) => (w === 0 ? "a" : w === 1 ? "b" : both ? "both fall" : "nobody");
  function fight() {
    const r = REP;
    const end = (i) => r.series[i][r.series[i].length - 1][1];
    return {
      number: SEED,
      typical: SEED === FIGHTS.typical,
      winner: whoOf(r.winner, r.both),
      seconds: round(r.time),
      distance_m: r.gap.slice(0, 40).map(([t, d]) => `${round(t)}s: ${round(d)} m`).join(", "),
      sides: Object.fromEntries(
        [0, 1].map((i) => [
          "ab"[i],
          {
            damage_dealt: Math.round(r.dealt[i]),
            healed: Math.round(r.healed[i]),
            fell: r.both || r.winner === 1 - i,
            left: Math.round(end(i)),
            left_percent: round((end(i) / r.maxPool[i]) * 100),
            primary_hits: r.hits[i],
            primary_missed: r.missed[i],
            by_source: r.sources[i].filter((s) => s.uses || s.damage || s.heal).map((s) => ({ name: s.label, uses: s.uses, damage: Math.round(s.damage), heal: Math.round(s.heal) })),
          },
        ])
      ),
    };
  }

  // ---------------------------------------------------------------- the tools

  function heroes(a) {
    S.lang = a.language;
    S.edits = {};
    plainValues();
    return HEROES.map((h) => {
      const st = stats(h, a.level, [], 1, { oppLevel: a.level, t: null, actives: false, tower: false, sl: 3 });
      const row = mainRow(h);
      return { key: h.key, name: nm(h.name), role: nm(h.role), health: Math.round(st.get("hp")), shield: Math.round(st.get("shield")), primary: { name: nm(row.name), damage_type: h.values[row.value].type, damage: Math.round(valBase(h.values[row.value], 3, a.level)) }, abilities: K.heroes[h.key].skills.map((k) => nm(k.name)) };
    });
  }

  function hero(a) {
    S.lang = a.language;
    S.edits = {};
    plainValues();
    const key = heroOf(a.hero);
    const h = HERO[key];
    DS = Object.assign({}, DUEL_DEFAULTS, { sides: [0, 1].map(() => syncPlan({ hero: key, level: a.level, sl: a.ability_level, hp: 100, cards: [], mast: [null, null, null], plan: [] })) });
    const side = DS.sides[0];
    const st = stats(h, a.level, [], 1, { oppLevel: a.level, t: null, actives: false, tower: false, sl: a.ability_level });
    const p = prepare(specOf(side), LIVE(), []);
    const builds = ((window.SV_BUILDS || {}).heroes || {})[key] || {};
    return {
      key,
      name: nm(h.name),
      role: nm(h.role),
      level: a.level,
      ability_level: a.ability_level,
      health: Math.round(st.get("hp")),
      shield: Math.round(st.get("shield")),
      primary_attack: p.forms.map((f, i) => ({ name: nm(f.name), damage: Math.round(f.base), damage_type: f.type, seconds_between_hits: round(f.every, 3), used_up_to_m: f.reach, damage_falls_with_distance: f.cone || undefined, second_attack: i === 1 || undefined })),
      movement: { speed_m_s: p.speed && round(p.speed[0]), usually: p.want.k === "in" ? "closes in" : "keeps its distance", to_m: round(p.want.at) },
      abilities: side.plan.map((x) => {
        const k = p.skills[+x.key.slice(1)];
        const r = readyForUse(Object.assign({}, k), x);
        return { name: nm(kitOfKey(side, x.key).name), effects: kitChips(r).map((c) => c[0]), [r.gauge ? "empty_energy_bar_fills_in_seconds" : "cooldown_seconds"]: round(k.cooldown), used_again_from_energy_percent: r.gauge ? Math.round(r.gauge.from * 100) : undefined, seconds_to_go_out: round(k.cast, 2), usual_use: x.on ? (x.when.length ? x.when.map((g) => g.map((c) => sayCond(0, x.key, c)).join(" + ")).join(" | ") : X().ready) : "not used" };
      }),
      masteries: h.masteries.map((pair, t) => ({ level: 5 * (t + 1), options: pair.map((m, o) => ({ option: o + 1, name: nm(m.name), text: nm(m.text), in_a_duel: masteryLines(side, t, o).join("; ") || "no effect in a duel" })) })),
      what_to_buy_first: ((builds || {}).first || []).map(([order, wins], i) => {
        const [level, sl, credits] = window.SV_BUILDS.stages[i];
        return { credits, at_level: level, ability_level: sl, duels_won_percent: { without_cards: round(wins[0] * 100), with_all: round(wins[wins.length - 1] * 100) }, order: order.map((k, n) => ({ card: nm(CARD[k].name), price: CARD[k].price, duels_won_percent_after: round(wins[n + 1] * 100) })) };
      }),
      best_masteries_in_simulation: builds.mast && builds.mast.map((m) => (m == null ? null : m + 1)),
      recommended_cards: { games_own_order: (builds.game || []).map((k) => nm(CARD[k].name)), best_in_simulation_order: (builds.sim || []).map((k) => nm(CARD[k].name)) },
      matchup_rows: h.rows.map((r) => nm(r.name)),
    };
  }

  function cards(a) {
    S.lang = a.language;
    return D.cards
      .filter((c) => !a.kind || c.kind === a.kind)
      .map((c) => ({ key: c.key, name: nm(c.name), kind: c.kind, price: c.price, max_copies: c.maxQ, sold_in_shop: !!c.shop, counts_in_a_duel: !NOT_FOR_DUEL.includes(c.key) && !!c.shop, text: filled(c) }));
  }
  /** A card's text; the game has one line for each copy, most of the time the same. */
  function filled(c) {
    const lines = nm(c.text) || [];
    const one = [...new Set(lines)];
    if (one.length < 2) return (one[0] || "") + (lines.length > 1 ? " (each copy)" : "");
    return lines.map((l, i) => `copy ${i + 1}: ${l}`).join(" · ");
  }

  function table(a) {
    S.lang = a.language;
    const warn = [];
    // the settings compared with go in first, as the base
    let cmp = null;
    if (a.compare_with) {
      const b = a.compare_with;
      const side = (k) => Object.assign({}, a[k], b[k], { heroes: (a[k] || {}).heroes });
      setUp(Object.assign({}, a, b, { attack: side("attack"), defend: side("defend") }), warn, null);
      cmp = { list: [snapshot()], ref: 0 };
    }
    setUp(a, warn, cmp);
    return warn;
  }
  function setUp(a, warn, cmp) {
    S.edits = editsOf(a);
    // (buildings, creeps and the Titan only when asked for: the table is between heroes)
    const only = (list) => {
      const keep = (list || []).map(AB.unit);
      return D.heroes.map((h) => h.key).filter((k) => (keep.length ? !keep.includes(k) : isUnit(k)));
    };
    const mast = {};
    for (const m of a.masteries || []) mast[heroOf(m.hero)] = [0, 1, 2].map((t) => (m.options[t] ? m.options[t] - 1 : null));
    const abilOff = {};
    for (const x of a.abilities_left_out || []) {
      const h = HERO[heroOf(x.hero)];
      const usable = h.rows.filter((r) => r.slot > 0 && withPrimary(h.values[r.value])).map((r) => ({ key: String(r.value), name: r.name }));
      (abilOff[h.key] = abilOff[h.key] || []).push(+find(usable, x.ability, "ability").key);
    }
    const me = a.attack || {},
      foe = a.defend || {};
    Object.assign(S, {
      la: me.level ?? 10,
      lt: foe.level ?? 10,
      sl: a.ability_level,
      ahp: me.health_percent ?? 100,
      hp: foe.health_percent ?? 100,
      min: a.minute ?? 10,
      tier: a.creep_level ?? 1,
      dist: a.distance,
      ac: cardsOf(me.cards, warn),
      tc: cardsOf(foe.cards, warn),
      aAct: !!me.active_cards_on,
      tAct: !!foe.active_cards_on,
      tower: !!a.defenders_near_tower,
      view: a.show === "cards_difference" ? "delta" : a.show,
      abil: a.use_abilities,
      abilOff,
      mast,
      cmp,
      slots: { primary: [true, false, false, false], abilities: [false, true, true, true], all: [true, true, true, true] }[a.attacks],
      hideRows: only(me.heroes),
      hideCols: only(foe.heroes),
    });
    applyEdits();
  }
  function matrix(a) {
    const warn = table(a);
    const m = matrixModel();
    return {
      shows: AB.text(m.hint),
      settings: { attack: { level: S.la, cards: named(S.ac) }, defend: { level: S.lt, cards: named(S.tc) }, ability_level: S.sl, distance_m: S.dist },
      comparing: m.info ? { base_A: describe(m.info.list[0], null), now_B: describe(snapshot(), m.info.list[0]), note: "B is what the request describes; a difference is B minus A" } : undefined,
      rows: m.lines.map((l) => ({
        attacker: nm(l.hero.name),
        attack: nm(l.row.name),
        settings: l.tag ? l.tag.text : undefined,
        average: l.avg || undefined,
        against: Object.fromEntries(l.cells.map((c, j) => [nm(m.cols[j].tgt.name) + (m.cols[j].tag ? ` [${m.cols[j].tag.text}]` : ""), c.txt + (c.sub ? ` (${/^\(/.test(c.sub) ? "before: " + c.sub.slice(1, -1) : c.sub})` : "") + (c.mark ? ` (${c.mark} uses)` : "")])),
      })),
      warnings: AB.warned(warn),
    };
  }

  function duel(a) {
    const warn = open(a);
    DS.sides.forEach((s, i) => FIGHTS.idle[i] && !isUnit(s.hero) && warn.push(`${sideNames()[i]} never gets to attack: check its movement, attack_reach and the distance`));
    return { a: fighter(0), b: fighter(1), starting_distance_m: DS.dist, ...odds(), shown_fight: fight(), warnings: AB.warned(warn) };
  }

  const WHO = { a: 0, b: 1, nobody: "none", any: "all" };
  const BY = { number: "seed", fastest: "fast", slowest: "slow", closest: "close" };
  function fights(a) {
    const warn = open(a);
    const found = pickFights(FIGHTS.list, WHO[a.winner], BY[a.sort]);
    return { ...odds(), found: found.length, list: found.slice(0, a.limit).map((f) => ({ number: f.seed, winner: whoOf(f.winner, f.left[0] <= 0 && f.left[1] <= 0), seconds: round(f.time), left_percent: { a: round(f.left[0] * 100), b: round(f.left[1] * 100) } })), warnings: AB.warned(warn) };
  }
  /** Shows the fight asked for: by number, or the first of a list ("the closest one B wins"). */
  function pick(a) {
    if (a.fight != null) choose(a.fight);
    else if (a.winner !== "any" || a.sort !== "number") {
      const found = pickFights(FIGHTS.list, WHO[a.winner], BY[a.sort]);
      if (!found.length) fail(`In none of the ${FIGHTS.count} fights: winner = ${a.winner}`);
      choose(found[0].seed);
    }
  }
  function log(a) {
    const warn = open(a);
    pick(a);
    const names = sideNames();
    const events = REP.events.filter((e) => a.every_hit || e.kind !== "hit");
    return { ...fight(), log: events.slice(0, 400).map((e) => `${e.t.toFixed(2)}s ${names[e.side]}: ${e.text}`), cut: events.length > 400 ? events.length - 400 : undefined, approximations: REP.notes, warnings: AB.warned(warn) };
  }
  function image(a) {
    const warn = open(a);
    pick(a);
    return { ...odds(), shown_fight: SEED, warnings: AB.warned(warn) };
  }

  const kitInfo = (k) => ({ kit: k.label || DTEXT.en.auKits[k.key], cards: named(k.cards), credits: k.price });
  function kits(a) {
    const warn = open(a, 0);
    if (isUnit(DS.sides[0].hero)) fail("Fighter A has to be a hero");
    if (isUnit(DS.sides[1].hero) && a.against !== "everyone") fail("Kits are compared against a hero: say one as fighter B, or against: everyone");
    const extra = (a.kits || []).map((k) => ({ key: "own", label: k.name, cards: cardsOf(k.cards, warn) }));
    const job = kitFights(DS.sides, cfg(), DS.rules, { credits: a.credits, all: a.against === "everyone", count: a.against === "everyone" ? 60 : 150, extra });
    let step;
    do step = job.next();
    while (!step.done);
    const o = step.value;
    const rows = o.rows.map((r, i) => ({ ...kitInfo(r), win_percent_average: round(r.mean), win_percent_against: Object.fromEntries(o.cols.map((c, j) => [o.all ? nm(HERO[c.hero].name) : kitInfo(c).kit, round(o.win[i][j].a)])) }));
    return { hero: nm(HERO[o.hero].name), credits: a.credits, fights_per_cell: o.count, best_first: rows.sort((x, y) => y.win_percent_average - x.win_percent_average), rival_kits: o.all ? "each rival with the game's own list" : o.cols.map(kitInfo), warnings: AB.warned(warn) };
  }

  /** Looks for a better fighter A, changing only what was asked, within a budget of credits and of time. */
  function optimize(a) {
    const warn = open(a, 0);
    const until = Date.now() + a.seconds * 1000;
    const late = () => Date.now() > until;
    if (isUnit(DS.sides[0].hero)) fail("Fighter A has to be a hero");
    const foes = a.against === "everyone" ? HEROES.filter((h) => h.key !== DS.sides[0].hero).map((h) => kitRival(DS.sides[1], { hero: h.key, cards: buyCards((window.SV_BUILDS.heroes[h.key] || { game: [] }).game, a.credits) })) : [DS.sides[1]];
    const specs = foes.map(specOf);
    const copy = (x) => JSON.parse(JSON.stringify(x));
    let tries = 0;
    /** How far ahead A ends its fights, from −1 to 1, and how often it wins. */
    const score = (side, n) => {
      tries++;
      let sum = 0,
        won = 0;
      for (const foe of specs) {
        const f = manyFights([specOf(side), foe], cfg(), DS.rules, n);
        for (const r of f.list) sum += (r.left[0] - r.left[1]) / f.count / specs.length;
        won += f.wins[0] / f.count / specs.length;
      }
      return [sum + won, won];
    };
    const few = foes.length > 1 ? 8 : 40;
    const start = copy(DS.sides[0]);
    if (foes.length < 2 && priceOf(foes[0].cards) < a.credits * 0.5) warn.push(`The rival has ${priceOf(foes[0].cards) ? "only " + priceOf(foes[0].cards) + " credits of" : "no"} cards: give it a kit too for a fair comparison`);
    let best = copy(start);
    let top = score(best, few)[0];
    const take = (side) => {
      const s = score(side, few)[0];
      if (s <= top + 0.004) return false;
      top = s;
      best = side;
      return true;
    };
    const change = a.change;
    const masteries = () => {
      for (let t = 0; t < 3; t++) for (const o of [0, 1]) if (!late() && best.level >= 5 * (t + 1) && best.mast[t] !== o) take(Object.assign(copy(best), { mast: best.mast.map((m, k) => (k === t ? o : m)) }));
    };
    const shop = D.cards.filter((c) => c.shop && !NOT_FOR_DUEL.includes(c.key));
    const places = (list) => [true, false].every((act) => list.filter(([k]) => isActive(k) === act).length <= PLACES[act ? "active" : "passive"]);
    /** Adds the card that gains the most per credit, until the credits or the gains end. */
    const grow = () => {
      for (;;) {
        const left = a.credits - priceOf(best.cards);
        let pick = null;
        for (const c of shop) {
          if (late()) break;
          if (c.price > left) continue;
          const list = copy(best.cards);
          const have = list.find((x) => x[0] === c.key);
          if (have && have[1] >= c.maxQ) continue;
          if (have) have[1]++;
          else list.push([c.key, 1]);
          if (!places(list)) continue;
          const side = withCards(best, list);
          const s = score(side, few)[0];
          const gain = (s - top) / c.price;
          if (s > top + 0.004 && (!pick || gain > pick.gain)) pick = { side, s, gain };
        }
        if (!pick) return;
        best = pick.side;
        top = pick.s;
      }
    };
    const shopping = () => {
      // from the best ready kit, then card by card
      if (priceOf(best.cards) > a.credits) {
        best = withCards(best, buyCards(best.cards.flatMap(([k, q]) => Array(q).fill(k)), a.credits));
        top = score(best, few)[0];
      }
      for (const k of kitsFor(Object.assign(copy(best), { cards: [] }), foes[0].hero, settleOf(specOf(best), specOf(foes[0]), cfg()), a.credits)) if (!late()) take(withCards(best, k.cards));
      grow();
      // swaps: without one of the cards, is there something better for its credits?
      for (const [key] of copy(best.cards)) {
        if (late()) break;
        const keep = [best, top];
        best = withCards(best, best.cards.filter((c) => c[0] !== key));
        top = score(best, few)[0];
        grow();
        if (top <= keep[1]) [best, top] = keep;
      }
    };
    const strategy = () => {
      for (let again = true; again && !late(); ) {
        again = false;
        for (let k = 0; k < best.plan.length && !late(); k++) {
          const off = copy(best);
          off.plan[k].on = !off.plan[k].on;
          if (take(off)) again = true;
          if (k + 1 < best.plan.length) {
            const side = copy(best);
            [side.plan[k], side.plan[k + 1]] = [side.plan[k + 1], side.plan[k]];
            if (take(side)) again = true;
          }
        }
      }
    };
    if (change.includes("masteries")) masteries();
    if (change.includes("cards")) shopping();
    if (change.includes("masteries") && change.includes("cards")) masteries();
    if (change.includes("strategy")) strategy();
    const sure = foes.length > 1 ? 60 : COUNT;
    let before = score(start, sure),
      after = score(best, sure);
    if (after[0] < before[0] && priceOf(start.cards) <= a.credits) [best, after] = [start, before];
    DS.sides[0] = best;
    FIGHTS = manyFights(DS.sides.map(specOf), cfg(), DS.rules, COUNT);
    choose(FIGHTS.typical);
    return { changed: change, credits_allowed: a.credits, win_percent_before: round(before[1] * 100), win_percent_after: round(after[1] * 100), against: foes.length > 1 ? "everyone (average)" : nm(HERO[foes[0].hero].name), a: fighter(0), b: fighter(1), versions_tried: tries, stopped_by_time: late() || undefined, warnings: AB.warned(warn) };
  }

  /** The duel's picture, or the matrix's, after image() or table(). */
  const draw = (kind, o) => (kind === "duel" ? duelPicture(o) : matrixPicture(o));
  return { heroes, hero, cards, matrix, table, duel, fights, log, image, kits, optimize, packed, draw };
})();
