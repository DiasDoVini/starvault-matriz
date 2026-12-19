// The heroes and cards pages for AI agents: a hero's sheet with the cards and masteries picked for it, healing, heroes
// side by side, the hero's picture and what each card does. Runs after the heroes page's files, in the same scope.
"use strict";

globalThis.AGENT = (() => {
  const { round, warned } = AB;
  const SITS = { low_health: "low", active_cards_on: "act", near_own_tower: "tower", rival_of_higher_level: "dog", far_away: "far" };

  /** Puts a hero on the page as the agent describes it. */
  function open(a, warn) {
    S.lang = a.language;
    S.edits = {};
    S.abilOff = {};
    const key = AB.hero(a.hero);
    const own = BUILDS.heroes[key] || {};
    HS.hero = key;
    HS.level = a.level;
    HS.sl = a.ability_level;
    HS.vs = [];
    const list = a.ready_kit && a.ready_kit !== "none" ? own[{ game: "game", simulation: "sim" }[a.ready_kit]] || [] : null;
    if (list && (a.cards || []).length) warn.push("cards were given: the ready kit was left out");
    HS.cards[key] = (a.cards || []).length || !list ? AB.cards(a.cards, warn) : buyCards(list, a.credits ?? Infinity);
    HS.mast[key] = AB.mast(a.masteries, a.level, key, warn);
    HS.sit = Object.fromEntries(Object.entries(SITS).map(([k, v]) => [v, !!(a.situation || {})[k]]));
    setMasteries(a.level);
    return key;
  }
  const site = (page, key) => HOST.site + page + "#" + key;
  /** A number with the build and, when the build changed it, the plain one. */
  const pair = (a, b, d) => (same(a, b) ? round(b, d) : { now: round(b, d), without_cards_and_masteries: round(a, d), change_percent: a ? round((b / a - 1) * 100) : undefined });

  function build(a) {
    const warn = [];
    const key = open(a, warn);
    const h = hero();
    const w = W.heroes[key];
    const A = sheet(HS.level, false),
      B = sheet(HS.level, true);
    const matters = situations();
    const series = growthData();
    const levels = [1, 5, 10, 15, 20, 25, 30, 33];
    const name = { hp: "health", shield: "shield", dmg: "primary_damage" };
    drawNumbers(A, B);
    drawSkills(A, B);
    const notes = ($("nums").innerHTML.match(/<p class="note">.*?<\/p>/g) || []).map(AB.text);
    const forms = /<table class="ptab.*?<\/table>|<table class="srct.*?<\/table>/.exec($("skills").innerHTML.split("</article>")[0]);
    return {
      hero: nm(h.name),
      key,
      role: nm(h.role),
      faction: nm(w.faction),
      damage_type: nm(D.types[w.type].name),
      level: HS.level,
      ability_level: HS.sl,
      cards: AB.named(cardsOf()),
      credits: priceOf(cardsOf()),
      masteries: HS.mast[key].map((m, t) => (m == null ? null : nm(h.masteries[t][m].name))),
      numbers: {
        health: pair(A.hp, B.hp, 0),
        shield: pair(A.shield, B.shield, 0),
        health_and_shield: pair(A.total, B.total, 0),
        speed_m_per_s: pair(A.speed, B.speed, 2),
        primary_damage_per_hit: pair(A.dmg, B.dmg),
        primary_hits_per_second: pair(A.rate, B.rate, 2),
        primary_damage_per_second: pair(A.dps, B.dps, 0),
        healing_power_percent: pair(A.heal * 100, B.heal * 100),
        damage_turned_into_shield_percent: B.vamp ? round(B.vamp * 100) : undefined,
        ability_recharge_percent: same(A.regen, B.regen) ? undefined : pair(A.regen * 100, B.regen * 100),
        experience_percent: same(A.xp, B.xp) ? undefined : pair(A.xp * 100, B.xp * 100),
        credits_gained_percent: same(A.credit, B.credit) ? undefined : pair(A.credit * 100, B.credit * 100),
      },
      defense: Object.fromEntries(HERO_TYPES.map((t) => [nm(D.types[t].name), { resistance_percent: pair(A.defense[t].resist * 100, B.defense[t].resist * 100), damage_needed_to_kill: pair(A.defense[t].ehp, B.defense[t].ehp, 0) }])),
      situations_assumed: Object.keys(SITS).filter((k) => HS.sit[SITS[k]]),
      situations_that_change_this_build: Object.fromEntries(Object.entries(SITS).filter(([, v]) => matters[v].length).map(([k, v]) => [k, matters[v]])),
      primary_attack: AB.text(forms ? forms[0] : $("skills").innerHTML.split("</article>")[0]),
      abilities: w.skills.map((k, i) => ({ name: nm(k.name), slot: i === 2 ? "ultimate" : i + 1, columns: "ability levels 1 to 5, when a line has five values", sheet: AB.text(skillHtml(k, i, A, B)) })),
      growth: levels.map((l) => Object.assign({ level: l }, Object.fromEntries(series.map((s) => [name[s.k], pair(s.a[l - 1], s.b[l - 1], 0)])))),
      notes: notes.length ? notes : undefined,
      link: site("heroes.html", key),
      warnings: warned(warn),
    };
  }

  function healing(a) {
    const warn = [];
    const key = open(a, warn);
    const t = X();
    const A = sheet(HS.level, false),
      B = sheet(HS.level, true);
    const T = a.seconds;
    let list = healsOf(key, { sl: HS.sl, level: HS.level, pool: B.total, mult: B.heal, mast: HS.mast[key] });
    const own = list.length;
    for (const h of HEROES) if (h.key !== key) list = list.concat(healsOf(h.key, { sl: HS.sl, level: HS.level, pool: BASE[h.key].health[HS.level - 1] + BASE[h.key].shield[HS.level - 1] }));
    list = list.concat(healsOfAll(key, B.dps, B.total));
    const name = nm(hero().name);
    return {
      hero: name,
      level: HS.level,
      ability_level: HS.sl,
      fight_seconds: T,
      sources: list
        .map((s, i) => {
          const c = s.card && CARD[s.card];
          const when = put(t.hlWhen[s.when], { a: fmtNum(s.on, 1), b: fmtNum(s.when === "cd" ? s.on + s.off : s.off, 1), c: c && c.price, n: s.uses || "", h: name });
          return {
            source: c ? nm(c.name) : s.hero ? nm(W.heroes[s.hero].skills[s.skill].name) : t.hlFountain,
            from: c ? "card, any hero" : s.hero ? nm(HERO[s.hero].name) : "map",
            of_this_hero: i < own || undefined,
            gives: t.hlFor[s.kind],
            reaches: { self: t.hlSelf, one: t.hlOne, area: put(t.hlArea, { n: s.m }), wall: t.hlWall, near: put(t.hlNear, { n: s.m }) }[s.who],
            per_second: round(s.rate, 0),
            per_use: round(healUse(s), 0),
            in_the_fight: round(healIn(s, T), 0),
            use: when + (s.more ? " · " + put(t.hlWhen[s.more], { n: HEAL.storm }) : ""),
            to_be_confirmed: s.unsure || undefined,
          };
        })
        .sort((x, y) => (y.in_the_fight ?? -1) - (x.in_the_fight ?? -1)),
      note: put(t.hlNote, { h: name }),
      warnings: warned(warn),
    };
  }

  function compare(a) {
    S.lang = a.language;
    S.edits = {};
    const keys = [...new Set(a.heroes.map(AB.hero))];
    if (keys.length < 2) AB.fail("Say at least two different heroes");
    Object.assign(HS, { hero: keys[0], vs: keys.slice(1), level: a.level, sl: a.ability_level });
    setMasteries(a.level);
    const plainHero = (k) => nm(HERO[k].name);
    return {
      level: a.level,
      ability_level: a.ability_level,
      heroes: keys.map((k) => {
        const p = plainOf(k);
        const power = (BUILDS.heroes[k] || {}).power;
        return {
          hero: plainHero(k),
          role: nm(HERO[k].role),
          health_and_shield: round(p.total, 0),
          primary_damage_per_hit: round(p.hit),
          primary_damage_per_second: round(p.dps, 0),
          speed_m_per_s: round(p.speed, 2),
          primary_reach_m: round(p.reach) ?? "no known limit",
          heals_allies_in_30s: round(p.heal, 0),
          heals_itself_in_30s: round(p.self, 0),
          duels_won_percent_along_the_match: power && power.map((v, n) => ({ level: BUILDS.moments[n][0], credits: BUILDS.moments[n][2], against_everyone: round(v * 100, 0) })),
        };
      }),
      duels_won_percent_at_level_15: Object.fromEntries(keys.map((x) => [plainHero(x), Object.fromEntries(keys.filter((y) => y !== x).map((y) => [plainHero(y), round(rivalOf(x, y) * 100, 0)]))])),
      note: "Numbers without cards; the duels use the best cards and masteries of each moment.",
      link: site("heroes.html", keys[0]),
    };
  }

  async function image(a) {
    const warn = [];
    open(a, warn);
    return [await heroPicture(), { hero: nm(hero().name), cards: AB.named(cardsOf()), link: site("heroes.html", HS.hero), warnings: warned(warn) }];
  }

  /** A card in full: what each number of copies does, and who ends up with it. */
  function card(a) {
    S.lang = a.language;
    S.edits = {};
    S.mast = {};
    applyEdits();
    const c = CARD[AB.card(a.card)];
    const by = (list) => HEROES.filter((h) => buyCards((BUILDS.heroes[h.key] || {})[list] || [], Infinity).some(([k]) => k === c.key)).map((h) => nm(h.name));
    const lines = (q) => cardLines(c, q).map((l) => `${l.label}: ${l.text}${l.cond ? ` (${l.cond})` : ""}`);
    return {
      card: nm(c.name),
      key: c.key,
      kind: nm(c.kindName),
      price: c.shop ? c.price : null,
      sold_in_shop: !!c.shop,
      takes_a_place: isArtifact(c.key) ? "none (map artifact)" : isActive(c.key) ? "active (3 in the shop)" : "passive (5 in the shop)",
      copies: Array.from({ length: c.maxQ }, (_, i) => ({ copies: i + 1, total_price: c.shop ? c.price * (i + 1) : undefined, text: c.text[S.lang][i] ?? c.text[S.lang][0], effects: lines(i + 1) })),
      more_copies_change_nothing: flatCopies(c) || undefined,
      in_the_games_own_list_of: by("game"),
      in_the_best_simulated_kit_of: by("sim"),
      link: site("cards.html", c.key),
    };
  }

  return { build, healing, compare, image, card };
})();
