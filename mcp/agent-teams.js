// The teams page for AI agents: two teams of up to five, what each one has and lacks, and who has the edge. Runs after
// the page's files, in the same scope.
"use strict";

globalThis.AGENT = (() => {
  const { round, fail } = AB;
  const NAMES = ["blue", "red"];
  const pct = (v) => round(v * 100, 0);

  function report(a) {
    S.lang = a.language;
    S.edits = {};
    S.abilOff = {};
    TS.teams = NAMES.map((n) => {
      const keys = [...new Set((a[n] || []).map(AB.hero))];
      if (keys.length < (a[n] || []).length) fail(`The ${n} team has the same hero twice`);
      return FIVE.map((i) => keys[i] || null);
    });
    TS.at = BUILDS.moments.findIndex((m) => m[0] === a.level);
    const [level, sl, credits] = BUILDS.moments[TS.at];
    const own = TS.teams.map((l) => l.filter(Boolean));
    if (!own[0].length && !own[1].length) fail("Say the heroes of at least one team");
    const hero = (k) => nm(HERO[k].name);
    const team = (t) => {
      if (!own[t].length) return undefined;
      const s = teamSheet(t);
      // (the fights against the tower are worked out in the first call and read in the second)
      const time = towerTime(s.list) ?? towerTime(s.list);
      const missing = warnsOf(s, time);
      return {
        heroes: s.list.map((x) => ({ hero: hero(x.key), role: nm(HERO[x.key].role), health_and_shield: round(x.total, 0), damage_per_second: round(x.dps, 0), damage_type: nm(D.types[x.type].name), cards: AB.named(x.cards) })),
        health_and_shield: round(s.total, 0),
        damage_per_second: round(s.dps, 0),
        damage_types_percent: Object.fromEntries(Object.entries(s.types).map(([k, v]) => [nm(D.types[k].name), pct(v / s.dps)])),
        healing_for_allies_in_30s: round(s.heal, 0),
        seconds_to_take_a_tower: isFinite(time) ? round(time) : "can't do it alone",
        stops_or_slows_enemies: s.control.map(hero),
        reaches_high_ground_alone: s.climb.map(hero),
        missing: missing.length ? missing : [X().tmGood],
      };
    };
    const good = (t) => {
      const foes = own[1 - t];
      if (!foes.length) return undefined;
      return HEROES.map((h) => h.key)
        .filter((k) => !TS.teams[t].includes(k))
        .sort((x, y) => against(y, foes) - against(x, foes))
        .slice(0, 5)
        .map((k) => ({ hero: hero(k), role: nm(HERO[k].role), duels_won_percent: pct(against(k, foes)) }));
    };
    const both = own[0].length && own[1].length;
    const spare = HEROES.map((h) => h.key);
    const plan = { teams: TS.teams.map((list) => ({ level, sl, credits, siege: 0, heroes: list.map((k, i) => ({ hero: k || spare.filter((x) => !list.includes(x))[i], kit: "sim" })) })), steps: [{ name: "", pos: {}, arrows: [] }] };
    const code = btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(plan)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    return {
      moment: { level, ability_level: sl, credits_per_hero: credits, cards: "each hero's best simulated kit" },
      blue: team(0),
      red: team(1),
      duels_blue_wins_percent: both ? Object.fromEntries(own[0].map((x) => [hero(x), Object.assign(Object.fromEntries(own[1].map((y) => [hero(y), x === y ? 50 : pct(rivalOf(x, y))])), { average: pct(against(x, own[1])) })])) : undefined,
      duels_note: "1v1 duels at level 15 with 10,000 credits: a hint of who beats whom, not of the team fight.",
      good_additions_to_blue: good(0),
      good_additions_to_red: good(1),
      link: teamLink(),
      strategy_board_link: HOST.site + "map.html#plan=" + code,
    };
  }
  return { report, levels: BUILDS.moments.map((m) => m[0]) };
})();
