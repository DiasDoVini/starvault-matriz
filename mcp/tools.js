// The tools of the StarVault MCP: what each one accepts (as JSON Schema) and which page of the site answers it. The
// program people install only downloads this site and passes the calls on, so a new tool here reaches everyone.
"use strict";

globalThis.TOOLS = (() => {
  const { lang, save } = HOST.host;
  const { TextDecoder, TextEncoder, atob, btoa } = HOST.web;

  // ---------------------------------------------------------------- pieces of schema

  const say = (schema, description) => Object.assign({}, schema, { description });
  const text = (max, description) => ({ type: "string", maxLength: max, ...(description ? { description } : {}) });
  const int = (minimum, maximum, o) => Object.assign({ type: "integer", minimum, maximum }, o);
  const num = (minimum, maximum, o) => Object.assign({ type: "number", minimum, maximum }, o);
  const flag = (description, byDefault) => ({ type: "boolean", ...(description ? { description } : {}), ...(byDefault == null ? {} : { default: byDefault }) });
  const one = (list, o) => Object.assign({ type: "string", enum: list }, o);
  const list = (items, maxItems, o) => Object.assign({ type: "array", items, maxItems }, o);
  const obj = (properties, required, o) => Object.assign({ type: "object", properties, additionalProperties: false, ...(required ? { required } : {}) }, o);
  const either = (...anyOf) => ({ anyOf });

  const language = one(["en", "pt"], { default: lang, description: "Language of the names and texts in the answer" });
  const heroName = text(60, "Hero name or key, in English or Portuguese (see list_heroes)");
  const unitName = text(60, 'Hero name or key (see list_heroes), or "Tower", "Core", "Lane creep", "Forest creep", "Wild Titan", "Titan" (a team\'s)');
  const card = either(text(60), obj({ card: text(60), copies: int(1, 5, { default: 1 }) }, ["card"]));
  const cards = list(card, 40, { description: 'Cards: names or {card, copies}. e.g. [{"card": "Fury Glyph", "copies": 5}, "Last Stand"]' });
  const percent = num(0, 100);
  const level = int(1, 33, { default: 10, description: "Hero level" });
  const abilityLevel = int(1, 5, { default: 3, description: "Ability level" });
  const masteries = list(either(int(1, 2), { type: "null" }), 3, { description: "Option 1 or 2 (null = none) for levels 5, 10 and 15, in this order" });
  const credits = num(500, 60000, { default: 14000, description: "Credits to spend on cards, the same for both" });
  const title = text(60, "A title for the picture");

  // "what if" values, in the matrix and in the duel
  const changes = {
    base_values: list(
      obj({ hero: unitName, what: one(["health", "shield", "damage", "interval", "cooldown", "duration", "hits"]), attack: text(80, "Which attack, as in hero_details.matchup_rows. Left out = the first primary attack"), percent: num(-95, 1000, { description: "Change in percent, e.g. -10" }), value: num(0, 1000000, { description: "Or the new value (at level 1, for what grows with the level)" }) }, ["hero", "what"]),
      60,
      { description: "What if: changes to the game's numbers, to test a balance idea" }
    ),
    general_rules: obj(
      { low_health_percent: percent, berserk_below_percent: percent, berserk_bonus_percent: num(0, 500), range_cards_metres: num(0, 60), range_cards_bonus_percent: num(0, 500), full_draw_bonus_percent: num(0, 500), longest_time: num(5, 600) },
      null,
      { description: "What if: the rules behind some cards and attacks" }
    ),
  };

  // ---------------------------------------------------------------- the duel

  const condition = obj(
    {
      if: one(["rival_used", "rival_on_cooldown", "rival_has_state", "rival_health", "my_health", "i_have_state", "i_used", "fight_time", "distance"]),
      ability: text(80, 'For rival_used ("any", "control" = any ability that controls, or a name), rival_on_cooldown and i_used'),
      seconds: num(0, 300, { description: "For rival_used and i_used: used within this many seconds" }),
      state: one(["cantAct", "still", "slow", "mute", "root", "haste", "poison", "weak", "blind", "invincible", "controlImmune", "invisible"], { description: "For rival_has_state and i_have_state. cantAct = stunned or frozen; still = unable to move" }),
      not: flag("For states: true = does NOT have it"),
      compare: one(["below", "above"], { description: "For health, time and distance" }),
      value: num(0, 300, { description: "Health in %, time in s or distance in m" }),
    },
    ["if"]
  );
  const use = obj(
    {
      ability: text(80, "An ability of this hero or one of its active cards"),
      use: flag("false = never used"),
      when: list(list(condition, 8), 8, { description: "Groups of conditions: it is used when ALL of ANY one group are true. [] = as soon as it is ready" }),
      throw_at: one(["self", "rival"], { description: "Only for what can be thrown at one's own feet (Caleo's turtle medallion)" }),
      rival_stays_seconds: num(0, 60, { description: "For areas on the ground: seconds the rival stays inside" }),
      from_energy_percent: int(1, 100, { description: "Only for what runs on an energy bar (HBV's Rapid fire): once empty, it is used again when the bar is back to this %. Default 25" }),
    },
    ["ability"]
  );
  const fighter = (what) =>
    obj(
      {
        hero: unitName,
        level: int(1, 33, { description: "Default 10. For lane creeps and the Titan: the minute of the match. For forest creeps: 1 to 3" }),
        ability_level: int(1, 5, { description: "Default 3" }),
        start_health: num(1, 100, { description: "Health + shield at the start, in %. Default 100" }),
        accuracy: obj({ primary: percent, abilities: percent }, null, { description: "Chance to hit, in %. An assumption about the player, not a game number. Default 70 and 80 (100 for a tower)" }),
        cards,
        masteries,
        strategy: list(use, 12, { description: "Abilities in order of priority. What is left out keeps its usual use, after these" }),
        second_attack_share: say(percent, "For heroes with two forms of primary attack: % of the time on the second one (see hero_details). Left out = at each moment, the one with the most damage per second at that distance"),
        attack_reach: list(either(num(0, 60), { type: "null" }), 2, { description: "Metres up to which each form of the primary attack is used (null = no limit)" }),
        attack_from: list(num(0, 60), 2, { description: "Metres from which each form of the primary attack is used, e.g. [10, 0] with attack_reach [null, 3] = the first one from 10 m on, the second up to 3 m. Default 0" }),
        movement: one(["auto", "close_in", "keep_distance", "stand_still"], { description: "What it does about the distance. auto (default): a hero that lives on a short attack closes in, the others stay where everything they have reaches" }),
        wanted_distance: num(0, 60, { description: "Metres it closes in to, or stays at. Left out = chosen from its attacks" }),
        stun_shot_always: flag("For a second attack that stuns: fire it whenever its stun is ready, even at 0% of the time. Default true"),
        creeps_hold_seconds: num(0, 300, { description: "Only for the tower: seconds in which it shoots the creeps instead of the hero" }),
      },
      ["hero"],
      { description: what }
    );
  const duel = {
    a: fighter("Fighter A (needed unless there is a link)"),
    b: fighter("Fighter B (needed unless there is a link). One of the two can be a tower, the core, a creep or the Titan"),
    link: text(21000, "A duel link from the StarVault page, in place of a, b and the settings below"),
    distance: num(0, 60, { default: 20, description: "Metres between the two at the start; each one then moves as its movement says, at its hero's speed. The range cards change at 10 m; melee reaches about 3 m" }),
    time_limit: num(20, 300, { default: 120 }),
    use_abilities: flag(null, true),
    rules: obj(
      { slow_target_bonus: percent, still_target_chance: percent, fast_target_penalty: percent, blinded_penalty: percent, reaction_seconds: num(0, 3), backing_away_speed: percent },
      null,
      { description: "How states change the chance to hit, in points (defaults 20, 95, 10, 50), the reaction time in s (0.2), and the speed when backing away in % (60). Assumptions, not game numbers" }
    ),
    ...changes,
    language,
  };
  const choice = {
    winner: one(["any", "a", "b", "nobody"], { default: "any", description: "Only the fights this side wins" }),
    sort: one(["number", "fastest", "slowest", "closest"], { default: "number", description: "closest = the winner ended with the least health" }),
  };
  const oneFight = { ...choice, fight: int(1, 300, { description: "Number of the fight. Without it: the first one by winner and sort, or the typical one" }) };

  // ---------------------------------------------------------------- the matrix

  const matrixSide = (what) => obj({ heroes: list(unitName, 23, { description: "Left out = all heroes. Towers, the core, creeps and the Titan appear only when named here" }), level: int(1, 33), health_percent: num(1, 100), cards, active_cards_on: flag() }, null, { description: what });
  const matrixBase = {
    ability_level: abilityLevel,
    distance: num(0, 60, { default: 5, description: "Metres" }),
    defenders_near_tower: flag("The targets are near their own tower (some cards count it)", false),
    minute: int(1, 33, { default: 10, description: "Minute of the match, for lane creeps and the Titan" }),
    creep_level: int(1, 3, { default: 1, description: "Level of the forest creeps" }),
    use_abilities: flag("In time to kill: the primary attack's row also uses the damage abilities", false),
    masteries: list(obj({ hero: heroName, options: masteries }, ["hero", "options"]), 17, { description: "Masteries of each hero" }),
    abilities_left_out: list(obj({ hero: heroName, ability: text(80) }, ["hero", "ability"]), 60, { description: "Abilities the primary attack's row doesn't use (with use_abilities)" }),
    ...changes,
  };
  const bare = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Object.fromEntries(Object.entries(v).filter(([f]) => f !== "default"))]));
  const other = obj({ level: int(1, 33), health_percent: num(1, 100), cards, active_cards_on: flag() });
  const matchup = {
    attack: matrixSide("Who attacks (rows)"),
    defend: matrixSide("Who is hit (columns)"),
    show: one(["hits", "time", "damage", "share", "cards_difference"], { default: "hits", description: "hits to kill, time to kill in s, damage per hit, % of health + shield per hit, or how much the cards change it" }),
    attacks: one(["primary", "abilities", "all"], { default: "primary" }),
    ...matrixBase,
    compare_with: obj({ attack: other, defend: other, ...bare(matrixBase) }, null, { description: "Another set of settings to compare with (the base, A): say only what is different in it" }),
    language,
  };

  // ---------------------------------------------------------------- heroes, cards and teams

  const build = {
    hero: heroName,
    level,
    ability_level: abilityLevel,
    cards,
    ready_kit: one(["game", "simulation", "none"], { description: "In place of cards: the game's own list, or the one that did best in simulated duels" }),
    credits: num(0, 99000, { description: "With ready_kit: buys only as far as these credits go" }),
    masteries,
    situation: obj({ low_health: flag(), active_cards_on: flag(), near_own_tower: flag(), rival_of_higher_level: flag(), far_away: flag("The target is more than 10 m away") }, null, { description: "What is going on: some cards only count then" }),
    language,
  };
  const five = (who) => list(heroName, 5, { description: `The ${who} team: up to five heroes` });

  // ---------------------------------------------------------------- the map

  const place = either(text(40), { type: "array", items: num(0, 1), minItems: 2, maxItems: 2 });
  const where = (description) => Object.assign({ description }, place);
  const PLACE = 'a mark\'s id (see map_info), "blue base", "red base" or [x, y] from 0 to 1';
  const mapData = { map_data: { anyOf: [{ type: "string", maxLength: 400000 }, { type: "object" }], description: "Only for somebody's own map: what the map page's editor copies ({marks, routes, terrain, up, zones})" } };
  const side = one(["blue", "red"]);
  const kitOf = one(["simulation", "game", "none"]);
  const kit = Object.assign({ default: "simulation", description: "Cards: best in simulated duels, the game's own list, or none" }, kitOf);
  const group = { level, ability_level: abilityLevel, credits: num(0, 99000, { default: 14000, description: "Credits of each hero" }) };
  const pinned = list(either(text(60), obj({ hero: heroName, masteries, at: where(`Where it stands: ${PLACE}`), aim_at: where("Where it aims. Left out = 25 m to the right") }, ["hero"])), 10, { minItems: 1, description: "Hero names, or {hero, masteries, at, aim_at}" });
  const token = { team: say(side, "Needed only when both teams have this hero"), hero: heroName };
  const boardTeam = obj({ heroes: list(either(text(60), obj({ hero: heroName, kit: kitOf }, ["hero"])), 5), level: int(1, 33), ability_level: int(1, 5), credits: num(0, 99000), kit: kitOf, siege_protocol: int(0, 5) });
  const board = {
    link: text(60000, "A strategy link from the map page, to start from. What else is said here replaces that part of it"),
    teams: obj({ blue: boardTeam, red: boardTeam }, null, { description: "Five heroes each, with the team's level (default 10), ability level (3) and credits per hero (14000). Blue's base is at the bottom left" }),
    steps: list(
      obj({
        name: text(30),
        positions: list(obj({ ...token, at: where(PLACE) }, ["hero", "at"]), 10, { description: "Who stands where. Whoever is left out stays where it was in the step before (the base, in the first one)" }),
        arrows: list(obj({ team: side, from: where(PLACE), to: where(PLACE) }, ["team", "from", "to"]), 80),
      }),
      40,
      { description: "The strategy step by step. Routes start from the first step's positions" }
    ),
    routes: list(
      obj(
        {
          ...token,
          stops: list(
            obj({
              walk_to: where(PLACE),
              objective: text(14, "Id of a mark: an artifact (defeats the guards and collects it), vision tower or portal (captures it), enemy tower or core (attacks it), Titan (fights it) or fountain (heals)"),
              wait_for_creeps: flag("For a tower: wait for the team's creeps before going in. Default true"),
              fight: text(60, "Name of an enemy hero to go after"),
              distance: num(1, 100, { description: "For a fight: metres to fight from. Left out = automatic" }),
            }),
            60,
            { minItems: 1, description: "In order; each one has walk_to, objective or fight" }
          ),
          fight_creeps_on_the_way: flag("Default true"),
        },
        ["hero", "stops"]
      ),
      10,
      { description: "What each hero does on its own in the simulated match" }
    ),
    ...mapData,
    language,
  };
  const waveSide = one(["both", "blue", "red", "none"]);
  const match = {
    minute: int(1, 33, { default: 1, description: "Minute of the match at the start: creeps get stronger with it, until minute 30" }),
    match: obj(
      {
        seconds_between_waves: int(10, 120),
        creeps_per_wave: int(1, 12),
        special_creeps: flag("Alpha and bomb creeps in some waves"),
        bomb_damage: int(0, 200000),
        artifact_guards_level: int(1, 3),
        vision_tower_capture_seconds: int(1, 120),
        portal_capture_seconds: int(1, 120),
        fountain_seconds: int(1, 120),
        fury_seconds: int(1, 60, { description: "Seconds attacking, after the tower has spun up" }),
        fury_seconds_between_attacks: int(1, 30),
        fury_projectiles: int(1, 10),
        fury_blast_m: int(1, 60),
        fury_dodge_percent: int(0, 100),
        nearby_heroes_join: flag("Heroes close to a fight join it"),
      },
      null,
      { description: "Settings of the simulated match; left out = the page's" }
    ),
  };
  const waves = (byDefault) => ({ waves: { anyOf: [waveSide, obj({ top: waveSide, bottom: waveSide })], default: byDefault, description: "Who sends creep waves, on both lanes or on each one" } });
  const playShown = { ...board, ...waves("none"), ...match, title, whole_map: flag("Show all of the map instead of getting close to the play", false) };

  // ---------------------------------------------------------------- how the answers go

  const answer = (out) => ({ content: [{ type: "text", text: JSON.stringify(out) }] });
  /** Saves a picture in full and gives the agent a smaller one to look at. */
  async function pictureAnswer(img, info) {
    if (!img || img.empty) throw new Error("There is nothing to draw with these choices");
    const file = save(img.name, img.blob);
    const { createCanvas, loadImage } = HOST.canvas();
    const k = Math.min(1, 1500 / Math.max(img.width, img.height));
    const small = createCanvas(Math.round(img.width * k), Math.round(img.height * k));
    const g = small.getContext("2d");
    g.imageSmoothingQuality = "high";
    g.drawImage(await loadImage(img.still || img.blob), 0, 0, small.width, small.height);
    const seen = (await small.encode("jpeg", 86)).toString("base64");
    return { content: [{ type: "image", data: seen, mimeType: "image/jpeg" }, { type: "text", text: JSON.stringify(Object.assign({ saved_to: file, width: img.width, height: img.height }, info)) }] };
  }

  const agent = async (page) => (await HOST.open(page)).AGENT;
  const decode = (code) => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(code.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0))));
  const readDuel = (a) => {
    if (!a.link) return a;
    const code = /#d=([\w-]{1,20000})$/.exec(a.link.trim());
    if (!code) throw new Error('A duel link ends with "#d=" and a code');
    try {
      return Object.assign({}, a, { duel: decode(code[1]) });
    } catch (e) {
      throw new Error("The link is cut or damaged");
    }
  };
  const duelLink = (A) => HOST.site + "duel.html#d=" + btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(A.packed())))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

  const from = (page, fn) => async (a) => answer(await (await agent(page))[fn](a));
  const drawn = (page, fn) => async (a) => pictureAnswer(...(await (await agent(page))[fn](a)));
  const ofDuel = (fn, link) => async (a) => {
    const A = await agent("duel");
    const out = A[fn](readDuel(a));
    return answer(link ? Object.assign(out, { link: duelLink(A) }) : out);
  };

  // ---------------------------------------------------------------- the tools

  // Tools that share settings show them in full only once, so that the whole list stays short for the agent; what each
  // one accepts is always the full thing (see `accepts`).
  const like = (schema, name, what) => ({ type: schema.type || "object", description: `${what ? what + ": the" : "The"} same as in ${name}` });
  const brief = (full, name, keep = []) => Object.fromEntries(Object.entries(full).map(([k, v]) => [k, keep.includes(k) || JSON.stringify(v).length < 260 ? v : like(v, name, (v.description || "").split(/[.:(]/)[0].trim())]));
  const shown = {
    simulate_duel: () => ({ b: { type: "object", description: "Fighter B, with the same fields as a (needed unless there is a link). One of the two can be a tower, the core, a creep or the Titan" }, base_values: like(changes.base_values, "matchup_table", "What if, changes to the game's numbers"), general_rules: like(changes.general_rules, "matchup_table", "What if, the rules behind some cards") }),
    matchup_table: () => ({ compare_with: { type: "object", description: "Another set of settings to compare with (the base, A): the same fields as above, only what is different in it" } }),
  };
  const ofTheDuel = { link: text(21000, "The link simulate_duel gave (or any duel link from the StarVault page): the easiest way to say which duel, in place of a, b and the settings") };
  for (const n of ["list_fights", "show_fight", "compare_card_kits", "optimize_fighter", "duel_image"]) shown[n] = (full) => Object.assign(brief(full, "simulate_duel", ["kits"]), ofTheDuel);
  shown.matchup_image = (full) => brief(full, "matchup_table");
  shown.simulate_play = (full) => Object.assign(brief(full, "strategy_board", ["match"]), { match: like(match.match, "simulate_waves", "Settings of the simulated match") });
  for (const n of ["play_image", "play_animation"]) shown[n] = (full) => Object.assign(brief(full, "simulate_play"), { link: text(60000, "The link strategy_board or simulate_play gave: the easiest way to say which strategy") });

  const tools = [];
  const tool = (name, title, description, properties, required, run) =>
    tools.push({ name, title, description, accepts: obj(properties, required), inputSchema: obj(Object.assign({}, properties, shown[name] && shown[name](properties)), required), annotations: { title, readOnlyHint: !/_(image|animation)$/.test(name), destructiveHint: false, openWorldHint: false }, run });

  tool("list_heroes", "List heroes", "All heroes with role, health, shield, primary attack and ability names.", { level, language }, [], from("duel", "heroes"));
  tool("hero_details", "Hero details", "One hero in a fight: primary attack forms, what each ability does, cooldowns, masteries, what to buy first and recommended card orders. For its numbers with cards on, use hero_build.", { hero: heroName, level, ability_level: abilityLevel, language }, ["hero"], from("duel", "hero"));
  tool("hero_build", "A hero with a build", "The hero's sheet with the cards and masteries picked: health, shield, speed, damage, defense against each damage type, every ability by level, and how it grows. Shows what the build changed.", build, ["hero"], from("heroes", "build"));
  tool("compare_heroes", "Compare heroes", "Two to four heroes side by side: pool, damage, speed, reach, healing, how strong each one is along the match and who beats whom.", { heroes: list(heroName, 4, { minItems: 2 }), level, ability_level: abilityLevel, language }, ["heroes"], from("heroes", "compare"));
  tool("healing_sources", "Healing sources", "Every way to get health or shield back, with how much each one gives in a fight of some seconds: the hero's own abilities, the other heroes', cards and the map.", { ...build, seconds: num(1, 300, { default: 30, description: "Length of the fight" }) }, ["hero"], from("heroes", "healing"));
  tool("hero_image", "Picture of a hero", "Makes the StarVault picture of a hero (art, numbers, abilities, cards and rivals) and saves it as a PNG on this computer.", build, ["hero"], drawn("heroes", "image"));
  tool("list_cards", "List cards", "Cards of the shop: effect, price and copies. The shop has 5 places for passive cards and 3 for active ones.", { kind: one(["attack", "defense", "active", "utility", "special", "survival"]), language }, [], from("duel", "cards"));
  tool("card_details", "Card details", "One card in full: what each number of copies does, its price, and which heroes buy it.", { card: text(60, "Card name or key, in English or Portuguese"), language }, ["card"], from("heroes", "card"));
  tool("team_report", "Two teams", "One or two teams of up to five: health, damage, damage types, healing, control, time to take a tower, what is missing, who beats whom, and which heroes would fit best against the other team.", { blue: five("blue"), red: five("red"), level: { type: "integer", enum: [1, 5, 10, 15, 20, 26, 33], default: 15, description: "Moment of the match; ability levels and credits follow it" }, language }, [], from("teams", "report"));
  tool("matchup_table", "Matchup table", "Hits to kill, time to kill or damage of the attackers' attacks against each target: heroes, towers, the core, creeps and the Titan. Exact arithmetic: every shot hits and nobody fights back. × = uses of the ability needed, ~ = estimated pace, + = at least.", matchup, [], from("duel", "matrix"));
  tool("matchup_image", "Picture of the matchup table", "Makes the StarVault picture of the matchup table and saves it as a PNG on this computer. Fewer heroes, or only the primary attack, read better.", { ...matchup, title }, [], async (a) => {
    const A = await agent("duel");
    const warnings = A.table(a);
    return pictureAnswer(await A.draw("matrix", { title: a.title || "" }), warnings.length ? { warnings } : {});
  });
  tool("simulate_duel", "Simulate a duel", "Simulates 300 fights between two heroes (or a hero and a tower, the core, creeps or the Titan) and tells how often each wins, how long it takes and how a typical fight goes.", duel, [], ofDuel("duel", true));
  tool("list_fights", "List the fights", "The individual fights of a duel, filtered by winner and sorted (e.g. the closest fights that B wins). Use a number with show_fight or duel_image.", { ...duel, ...choice, limit: int(1, 300, { default: 15 }) }, [], ofDuel("fights"));
  tool("show_fight", "Show one fight", "One fight of a duel, moment by moment: abilities used, states, healing and (if asked) every hit.", { ...duel, ...oneFight, every_hit: flag(null, false) }, [], ofDuel("log", true));
  tool("compare_card_kits", "Compare card kits", "Fights fighter A's recommended card kits (plus the ones you give) against the rival's kits, or against every hero, with the same credits.", { ...duel, credits, against: one(["rival", "everyone"], { default: "rival" }), kits: list(obj({ name: { type: "string", minLength: 1, maxLength: 40 }, cards }, ["name", "cards"]), 6, { description: "Other kits to try for fighter A (not limited by the credits)" }) }, [], ofDuel("kits"));
  tool("optimize_fighter", "Optimize a fighter", "Searches for better cards, masteries and ability order for fighter A against B (or against every hero). A quick search, not a proof of the best. Takes up to the given seconds.", { ...duel, credits, change: list(one(["cards", "masteries", "strategy"]), 3, { minItems: 1, default: ["cards", "masteries"] }), against: one(["rival", "everyone"], { default: "rival" }), seconds: num(2, 45, { default: 20 }) }, [], ofDuel("optimize", true));
  tool("duel_image", "Picture of a duel", "Makes the StarVault picture of a duel (odds, health chart, abilities used, effects, cards and strategy) and saves it as a PNG on this computer.", { ...duel, ...oneFight, title, show_strategy: flag(null, true) }, [], async (a) => {
    const A = await agent("duel");
    const info = A.image(readDuel(a));
    const link = duelLink(A);
    return pictureAnswer(await A.draw("duel", { title: a.title || "", plan: a.show_strategy }), Object.assign(info, { link }));
  });
  tool("map_info", "The map", "The map guide and everything marked on it: towers and cores, artifacts, portals, vision towers, the Titan, fountains and jump pads, with ids and places, tower zones, lanes and which heroes climb alone. Other map tools use these ids.", { kind: one(["core", "tower", "titan", "vision_tower", "artifact", "portal", "rite", "fountain", "jump_pad"], { description: "Only this kind" }), places: list(place, 20, { description: "Places to tell the height and the closest mark of" }), ...mapData, language }, [], from("map", "info"));
  tool("map_image", "Picture of the map", "Draws the map with the marks and, if asked, their ids, the lanes, the towers' zones and the heights, and saves it as a PNG on this computer. Look at it to choose places.", { show: list(one(["ids", "lanes", "tower_zones", "heights"]), 4, { default: ["ids", "lanes", "tower_zones"] }), around: where(`Get close to a place: ${PLACE}`), metres_around: num(10, 200, { default: 60 }), ...mapData, language }, [], drawn("map", "mapImage"));
  tool("travel_time", "Travel time", "The quickest way between two places and how long each hero takes: walking, climbing, jump pads, captured portals, going around enemy towers.", { from: where(PLACE), to: where(PLACE), heroes: list(heroName, 17, { description: "Left out = every hero. With only one, the answer has its path" }), team: Object.assign({ default: "blue", description: "Whose side the heroes are on" }, side), ...group, kit, captured_portals: list(text(14), 10, { description: "Portals this team holds: they go from its base" }), towers_down: list(text(14), 40, { description: "Enemy towers already down" }), avoid_enemy_towers: flag(null, true), ...mapData, language }, ["from", "to"], from("map", "travel"));
  tool("attack_ranges", "Attack ranges", "How far each attack and ability of some heroes goes and the ground it covers, with masteries.", { heroes: pinned, ability_level: abilityLevel, ...mapData, language }, ["heroes"], from("map", "ranges"));
  tool("range_image", "Picture of attack ranges", "Draws heroes on the map with the ground their attacks cover, to scale, and saves it as a PNG on this computer. The first hero gets the labels.", { heroes: pinned, ability_level: abilityLevel, whole_map: flag(null, false), ...mapData, language }, ["heroes"], drawn("map", "rangeImage"));
  tool("siege_time", "Siege", "How long a group takes to bring down a tower or the core, who the tower shoots and who falls.", { structure: one(["tower", "core"], { default: "tower" }), heroes: list(either(text(60), obj({ hero: heroName, kit: kitOf, cards }, ["hero"])), 10, { minItems: 1, description: "Who attacks, in the order the tower aims at them" }), ...group, kit, siege_protocol: int(0, 5, { default: 0, description: "Copies of Siege Protocol each hero buys first" }), creeps_hold_seconds: num(0, 300, { default: 0, description: "Seconds in which the tower shoots the creeps instead" }), structure_health: num(1, 100, { default: 100, description: "In %" }), language }, ["heroes"], from("map", "siege"));
  tool("strategy_board", "Strategy board", "Builds or reads a 5-against-5 strategy on the map: teams, step-by-step positions, arrows and the heroes' routes. Returns a link that opens it on the StarVault page.", board, [], from("map", "strategy"));
  tool("simulate_waves", "Simulate creep waves", "Creep waves alone on the lanes: which towers and cores fall and when. With both sides sending waves they nearly cancel out.", { ...waves("blue"), ...match, max_seconds: int(10, 3000, { default: 900, description: "Seconds of the match to play" }), ...mapData, language }, [], from("map", "play"));
  tool("simulate_play", "Simulate a play", "Plays a strategy in a simulated match: heroes follow their routes, fight each other, guards, creeps and the Titan, capture and take towers, along with the creep waves. Returns what happened, hero by hero, and a link.", { ...board, ...waves("both"), ...match, max_seconds: int(10, 1800, { default: 600, description: "Seconds of the match to play" }), stop_when_routes_end: flag(null, true) }, [], from("map", "play"));
  tool("play_image", "Picture of a play", "Draws a moment of a strategy on the map (a step, or a second of the simulated play) and saves it as a PNG on this computer.", { ...playShown, step: int(1, 40, { description: "Step to draw, when there are no routes" }), at_second: num(0, 900, { description: "Second of the play to draw. Left out = the end" }) }, [], drawn("map", "playImage"));
  tool("play_animation", "Animation of a play", "Turns a strategy (its steps, or the simulated play) into an animated GIF saved on this computer. Takes up to a minute. For an MP4 video, open the link and use the page's video button.", { ...playShown, seconds: num(3, 30, { default: 12, description: "Length of the animation; longer plays are sped up" }) }, [], drawn("map", "playGif"));

  const run = Object.fromEntries(tools.map((t) => [t.name, t.run]));
  return {
    list: tools.map(({ run: _, accepts: __, ...t }) => t),
    accepts: Object.fromEntries(tools.map((t) => [t.name, t.accepts])),
    call: (name, args) => run[name](args),
    instructions: `Everything the StarVault page (${HOST.site}) does for the VR game STARVAULT: hits and time to kill, hero builds, healing, teams, 1v1 duels, card kits, the map with travel times and attack ranges, sieges, creep waves and 5v5 strategies, with shareable pictures.
Start with list_heroes / list_cards / map_info to get names and ids. "Who wins": simulate_duel. "Which cards": compare_card_kits or optimize_fighter. One fight: list_fights then show_fight, with the link simulate_duel gave. A hero's numbers: hero_build. A line-up: team_report. A plan on the map: map_info (or map_image), then strategy_board or simulate_play; show it with play_image or play_animation.
Say this when giving advice: a duel is 1v1 over open ground (each fighter closes in, keeps a distance or stands still), with no cover, dodging, allies or creeps; the chance to hit is an assumption (70% primary, 80% abilities unless the user says otherwise), so ask about or vary it when the result is close. Values are approximate and unofficial, and the simulated match has estimates (heights, capture times, creep pace, tower fury). Differences under about 6 points between win rates are within the noise of 300 fights.
Many answers carry a link that opens the same thing on the StarVault page: give it to the user.`,
  };
})();
