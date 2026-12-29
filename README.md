**English** | [Português (Brasil)](README.pt-BR.md)

# StarVault — Matrix

Unofficial fan page: how many hits (or how much time) each attack of each STARVAULT character takes to take down each of the others. Rows attack, columns defend.

- **Hits**, **Time to kill**, **Damage per hit** and **% per hit**.
- Level, starting health + shield and **cards** (with the number of copies) for the attacker and the defender; ability level and distance.
- Situational cards: Last Stand kicks in mid-sequence, Berserk by the attacker's health, Underdog by level difference, Guardian Matrix near a tower, active cards (Overload, Null Field) within their time windows.
- **Card difference**: hits more or fewer than with no cards.
- Rows per attack: primary (gray), ability 1 (blue), ability 2 (orange) and ultimate (purple), with a filter.
- Hover a cell to see the detail (on mobile, tap).
- **Base values**: each character's health, shield, damage, interval, cooldown and duration can be changed (they stay only in your browser). Clicking a character's portrait in the matrix opens their values.
- Abilities that are worth more than one hit per use (Kali's ultimate) or that deal damage over a few seconds (RSD's and Nitro's ultimates) have an editable maximum number of hits and duration; the ×2 mark in the corner of the cell warns when a single use is not enough.
- **Ability timing**: an ability's row shows how long ONE use of it takes to take the target down, not counting cooldown; when one use is not enough, the cell shows how many uses are needed (×3). The primary row can combine the damaging abilities, and you can choose which ones in each character's portrait.
- **Caleo's Barrage**: 5 daggers ready, thrown one after another; then each dagger takes 0.7 s to return (editable values).
- **Caleo's Death Hook**: its own row, with the daggers that fit in the 3 s the target stays stunned; masteries that increase this damage count, and the seconds are editable.
- **HBV's Rapid Fire**: its own row, with the primary attack's damage at 6 to 10 shots per second depending on the ability level, as long as there is energy in the bar (24 to 60 shots). Together with the primary, the bar works like a burst: the extra shots go out as soon as there is energy, without waiting for it to fill. Shots per bar, interval and time to fill are editable.
- **Rows and columns of your choice**: one selector for the attacker (rows) and another for the defender (columns); double-click leaves only that character.
- **Masteries** at levels 5, 10 and 15: choose in the character's portrait and see the effect in the matrix (health and shield, resistance, damage, attack speed, extra hits). Each one only applies from its level.
- **Comparison**: pin the current settings as the base (A), change level, cards or masteries, and each cell shows the new value with the difference from the base. With a single character in the rows (or a single one in the columns), each saved configuration (A, B, C…) gets its own row (or column), with the actual numbers and the difference at the end.
- **Tower and core**: their own columns as targets (72,000 and 144,000 health), and the tower also as an attack row (2,400 per shot, one per second). Siege Protocol gives +4% damage against them per copy; the averages remain among heroes only.
- **Creeps and Titan**: lane creep, forest creep, wild Titan and controlled Titan in the rows and columns. The Titan and the lane creeps get stronger every minute of the match, up to minute 33, and the forest ones have three levels: two controls in the settings choose the minute and the level. The attack rhythm, the fireball damage and the forest creeps' numbers are estimates.
- **Colors** of the scale of your choice.
- English (default) and Portuguese: use the PT/EN button in the header; your choice is remembered in the browser.

## Duel (`duel.html`)

Two characters fighting against the clock, with the same numbers as the matrix (including the base values you changed there).

- Each side: character, level, ability level, health + shield at the start, cards (with copies) and **masteries**.
- **Tower and core as opponents**: the tower shoots the hero in its zone (2,400 per second), with the option of creeps holding the tower for a few seconds; the core does not attack. Structures suffer no control or effects, and every attack against them hits.
- **Creeps and Titan as opponents**: each with its own minute or level. Some attacks deal no damage to the Titan and are left out.
- **Hit chance**, separate for the primary attack and for abilities. The page simulates 300 fights and shows how often each side wins, in how much time, and a typical fight in detail.
- **Primary attack forms** (ApeX-9, Caleo, Marte, Stern and Kali): how much of the time goes to each one and up to what distance it is used. Stern's shotgun loses damage with distance and, with the level 15 mastery, stuns every 10 s.
- **Block-based strategy**: each ability or active card has its own "when… and… or… use" chain. There are conditions about the rival (used a given ability, is stunned, is on cooldown, health), about the fighter itself (health, state, used a given ability) and about the fight (time, distance).
- **States that change the fight**: stunning cancels the ability being cast or held and prevents attacking; silencing prevents abilities; a slowed or stopped target is easier to hit; blindness hampers aim; poison takes health; control immunity protects.
- **Turtle Medallion** thrown at one's own feet: it waits for the rival's ability and protects Caleo at the right moment.
- **Ground areas**: seconds the rival stays inside (2 s by default); stunned or immobilized, they do not leave.
- HBV's Rapid Fire energy bar: drained while shooting, refills when it stops, and you can choose from what level it is used again.
- Heals with cooldown (Smith, Zara), shield, firing modes, life steal and Oblivion's explosion.
- **Choosing a fight**: the list of the 300 simulated fights, with a filter by winner and ordering (closest, fastest, longest); tapping one opens its chart and log.
- **Automatic simulation with cards**: recommended kits for each character (the game's own list, the best in simulation, attack, defense, active cards and the current cards), bought with the same credits, against each other or against all characters. Tapping a cell takes the kits to the duel. "Best in simulation" was searched card by card in fights at level 15, at 8 m, against rivals with the game's list.
- Result: health + shield chart, state bars, damage, healing and hits by source, and the fight log.

The hit chances, the reaction time, the 3 m of melee and the share of the shotgun's projectiles that hit are choices of this page, not game numbers; all of them can be changed, except the last one. The distance stays the same throughout the fight.

## On mobile

- The pages sit in a bar at the bottom of the screen, and each page shows one section at a time; the same buttons, on the computer, take you to the section.
- **Matrix**: "One hero" shows the chosen hero against everyone, attacking or defending; "Full table" returns to the complete table.
- **Map**: pinch to zoom or open in full screen.
- The fonts (Teko, Saira and Orbitron) ship with the page, with the license in `fonts/OFL.txt`.

## Heroes (`heroes.html`)

Each character's sheet, from level 1 to 33.

- Faction, role, damage type and the ratings for speed, armor, damage and difficulty.
- **Equipped cards**: 5 slots for passives and 3 for actives, plus artifacts, with copies and cost; or a ready-made list (the game's, the best in simulation). Health, shield, speed, damage, healing and defense appear with the new value, the previous one and the difference.
- Card **situations** (low health, actives on, near a tower, rival above, distance): the switch only appears when an equipped card depends on it.
- **Masteries** at levels 5, 10 and 15.
- Primary attack, passives and abilities: what they do, how to use them and the table for the 5 levels; damage, healing and cooldown get a second line when cards or masteries change the value.
- Health, shield and damage per level in a chart and in a table, without and with cards.
- **Purchase order**: what to buy first with 2,000, 5,000 and 10,000 credits, from the list that wins the most in the simulated fights.
- **Healing and shield recharge**: each healing source, per second, per use and in a fight of a few seconds, next to those of all characters, of the healing sources and of the shield patch.
- **Compare**: up to 4 characters side by side, with health, damage, speed, healing, range, duels won at each moment of the match and against each other.
- **Sheet as an image**: an image of the character with numbers, cards, masteries and rivals, to copy, download or send.
- `heroes.html#kali` opens directly on a character.

## Teams (`teams.html`)

Build two teams of 5, choose the moment of the match and see what each has (health, damage, healing, time to take down a tower), what is missing (healing, tank, control, damage variety), who has the advantage against whom and good characters against the enemy team. **Copy link** opens the same teams in another browser, and "Take to Strategy" puts both on the map. The matchups are 1 versus 1.

## Cards (`cards.html`)

All cards by type, with search, filter and ordering by name or price. Each one shows the price, the text and the effect per number of copies, and can be equipped on the character open on the Heroes page.

The two pages always use the original values (what was edited in the matrix does not carry over).

## Map (`map.html`)

- **Top-down map** with markers for core, towers, Titan, vision towers, artifacts (green, purple or orange), portals, Crystal Rite, healing fountains and jump pads, per team. Hover or tap a marker to see a balloon with the image and description. Zoom with the mouse wheel or the buttons.
- **Edit**: places, moves, renames and removes markers; they stay in the browser, and you can copy and paste the list.
- **Lane routes**: in Edit, draw each lane's path with the mouse or your finger; "Copy routes" copies the drawing and "Paste markers" also accepts routes. Without a drawing, the page's routes apply.
- **Map guide**: what each thing does, with the known numbers.
- **Strategy** (5 versus 5): choose the heroes, level, abilities, credits and card kit of each team, drag the heroes around the map and draw arrows for the plays, in steps that can be animated. **Copy link** opens the same strategy in another browser (the data goes after the `#`).
- **Siege**: in Strategy mode, click a tower or a core to see how long the enemy team takes to take it down. Each hero fights as in the duel, against the structure; the tower shoots the creeps for the given time and then one hero at a time, in list order, until it takes them down. It does not count defenders or healing from allies.
- **Creep waves**: in Strategy mode, "Release waves" makes both teams' creeps walk the lanes, fight each other and attack the towers and the core, with the health and damage of the match minute. You can choose who sends waves in each lane, the speed, the interval, the wave size and the bomb damage. Heroes only enter this calculation when they have a lane; rhythm, range and special creeps are estimates.
- **A hero's route**: in Strategy mode, "Route" button: choose the hero and click or drag on the map to trace where they walk. Click an artifact, portal, vision tower, defense tower, core, Titan, fountain or enemy hero to choose the objective. "Simulate" makes the hero walk at their speed, kill the creeps along the way, defeat the 3 guards before the artifact appears, capture and battle. Each fight is the duel simulator's, with level, cards, artifacts and the remaining health, at the distance the abilities reach (or the one you choose). Near a tower, they wait for the team's creeps and retreat when they become the target. Capture, guard and fountain times are estimates that can be changed.
- **Tower range**: each tower shows its zone, and in rage (at 75% and 25% health) the larger zone. In Edit, click a tower and drag the circles: all of them change together. The sizes are estimates.
- **Portals and vision towers**: take the color of the team that captured them, and only that team uses the portal.
- **Heights**: the map already comes with the high places, cliffs, ramps and jumps marked; in Edit you can change everything. Heroes take the shortest path to each objective and go around where they cannot pass; those who fly, jump high or climb go straight up, and anyone can jump from a high place down. Portals and jump pads are part of the path. They avoid the zone of enemy towers on foot when there is a way. How much each hero climbs is an estimate.
- **Group fights**: on a route that ends at an enemy or the Titan, those nearby join the fight, from 2 versus 2 up to 5 versus 5, with healing from allies. The Titan can be contested by both teams.
- **Record video**: records the simulation (or the steps, when there is no route) in a video of up to 2 minutes, made in the browser itself, to download or send. The format is MP4, or WebM in browsers that do not record MP4.
- **Range**: place heroes on the map and see, to scale, how far each attack goes: a line for shots and projectiles, a circle, rectangle or cone for areas. The chosen masteries change the range and the area. Drag the aim to point; hover an attack in the list to highlight it or click to see only it. Lines in the same direction sit side by side, with the distance at the tip. "≈" marks approximate distances.

## MCP (`mcp.html`)

This page's tools for AI agents (Claude, Codex and others): hit table, duels, builds, teams, map, ranges, sieges, waves and plays, with images and animations.

- The **MCP** button, at the top of every page, leads to the Claude installers for Windows and Mac and to the Claude Code and Codex commands.
- The installed program downloads this page's files (listed in `mcp/index.json`, with each one's checksum) and runs everything on the person's computer. When the page changes, the tools change with it.
- `mcp/tools.js` describes the tools and `mcp/agent-*.js` calls each page's functions.

## Save and share

- **Saved** (on both pages): store the matrix or duel on screen under a name, with the changed base values, and later open, update, rename or delete it. It stays only in the browser of whoever saved it.
- **Share**: generates an image of the matrix or the duel, to copy and paste into a chat or download; on mobile, also to send to another app. The image is made in the browser itself and is not sent anywhere.

- **Copy link** (in the duel): an address that opens the same duel. The data goes after the `#`, so it never reaches any server.

Items are not included. The values are approximate. Portraits: public character art. STARVAULT, the logo and the art belong to Theia Games and come from the game's creator kit; this page is not made or endorsed by them.

It is a static page (HTML, CSS and JavaScript, no dependencies): open `index.html` (the home page), `matrix.html` (the matrix), `duel.html` (the duel), `heroes.html` (the heroes), `cards.html` (the cards), `teams.html` (the teams) or `map.html` (the map), or publish the folder on GitHub Pages.
