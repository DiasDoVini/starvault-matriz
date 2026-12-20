// The map page for AI agents: the guide and the marks, ways and travel times, attack ranges, sieges, creep waves, and
// the strategy board with its simulated plays, pictures and animations. Runs after the page's files, in the same scope.
"use strict";

globalThis.AGENT = (() => {
  const { round, fail, warned } = AB;
  const SIDES = ["blue", "red"];
  const teamNo = (x) => SIDES.indexOf(x);
  const KIND = { core: "core", torre: "tower", tita: "titan", visao: "vision_tower", artefato: "artifact", portal: "portal", rito: "rite", cura: "fountain", jumppad: "jump_pad" };
  const heroIs = (k) => nm(HERO[k].name);
  const at4 = (p) => p.map((v) => round(v, 4));
  const metres = (p, q) => Math.hypot((p[0] - q[0]) * rScale().w, (p[1] - q[1]) * rScale().h);

  // ---------------------------------------------------------------- the map in use

  let used = "null";
  /** The page's own map, or the one somebody drew on the page and copied from it. */
  function open(a, warn) {
    S.lang = a.language;
    S.edits = {};
    S.mast = {};
    applyEdits();
    let raw = a.map_data || null;
    if (typeof raw === "string")
      try {
        raw = JSON.parse(raw);
      } catch (e) {
        fail("map_data is not the text copied from the map page");
      }
    if (Array.isArray(raw)) raw = { marks: raw };
    const key = JSON.stringify(raw);
    if (key !== used) {
      const marks = raw && raw.marks ? cleanMarks(raw.marks) : null;
      if (raw && raw.marks && !(marks && marks.length)) fail("map_data has no valid marks");
      const land = raw && raw.terrain ? cleanTerrain(raw.terrain) : null;
      if (raw && !marks && !land && !raw.routes && !raw.zones) fail("map_data has no marks, paths, heights or zones");
      used = key;
      M.marks = marks || defaults();
      RT.own = cleanRoutes(raw && raw.routes);
      TR.own = land;
      TR.up = cleanUp(raw && raw.up);
      TZ.own = cleanZones(raw && raw.zones);
      TR.v++;
    }
    if (raw) warn.push("The links open on the page's own map: they don't carry map_data");
  }
  const markOf = (id) => M.marks.find((m) => AB.flat(m.id) === AB.flat(id));
  /** A place said as a mark's id, a base, or [x, y] from 0 to 1. */
  function place(x) {
    if (Array.isArray(x)) return at4(x);
    const s = AB.flat(x);
    const base = /^(blue|red) (base|core)$/.exec(s);
    const m = base ? M.marks.find((k) => k.type === "core" && k.team === TEAM_KEYS[teamNo(base[1])]) : markOf(x);
    if (m) return at4([m.x, m.y]);
    if (s === "middle") return [0.5, 0.5];
    return fail(`"${x}" is not a place: use a mark's id (see map_info), "blue base", "red base" or [x, y] from 0 to 1`);
  }
  const lanesNow = () => Object.fromEntries(LANES.map((k) => [k, routeOf(k)]));
  /** Each tower's lane and how far along it stands from its own core. */
  function lanesOf() {
    const w = makeWaves(M.marks, lanesNow(), rScale(), cleanCfg(null), []);
    const out = {};
    if (w) for (const s of w.structures) if (s.tower && s.on[0]) out[s.mark] = { lane: LANES[s.on[0].lane], from: s.team ? w.lanes[s.on[0].lane].len - s.on[0].s : s.on[0].s };
    return out;
  }
  const teamOf = (m) => SIDES[TEAM_KEYS.indexOf(m.team)] || undefined;
  const nearest = (p) => M.marks.map((m) => ({ m, d: metres(p, [m.x, m.y]) })).sort((x, y) => x.d - y.d)[0];
  const whereIs = (p) => {
    const n = nearest(p);
    return { at: at4(p), closest_mark: n && `${n.m.id} (${[teamOf(n.m), KIND[n.m.type]].filter(Boolean).join(" ")}, ${round(n.d, 0)} m)` };
  };
  function heightAt(p) {
    const size = rScale();
    const g = landNow(size);
    const h = g ? g.H[cellAt(g, [p[0] * size.w, p[1] * size.h])] : 0;
    return isFinite(h) ? round(h) : "nobody gets up there";
  }

  function info(a) {
    const warn = [];
    open(a, warn);
    const t = X();
    const lane = lanesOf();
    const kinds = Object.keys(KINDS_MAP).filter((k) => !a.kind || KIND[k] === a.kind);
    const z = zonesNow();
    return {
      picture_size_m: rScale(),
      coordinates: "[x, y] from 0 to 1: x from left to right, y from top to bottom. Blue's base is at the bottom left and red's at the top right",
      kinds: kinds.map((k) => {
        const i = infoOf(k);
        return { kind: KIND[k], name: t.types[k], what_it_does: t.about[k], numbers: i.nums && Object.fromEntries(i.nums.map(([n, v, unsure]) => [n, v + (unsure ? ` (${t.toConfirm})` : "")])), bonuses: k === "artefato" ? Object.fromEntries(ARTS.map((c) => [t.artNames[c], CARD[c].text[S.lang]])) : undefined };
      }),
      marks: M.marks.filter((m) => kinds.includes(m.type)).map((m) => ({ id: m.id, kind: KIND[m.type], team: teamOf(m), at: at4([m.x, m.y]), name: m.label || undefined, artifact: m.art, lane: lane[m.id] && lane[m.id].lane, metres_from_its_core_along_the_lane: lane[m.id] && round(lane[m.id].from, 0) })),
      tower_zone_m: { usual: z.calm, in_a_fury: z.fury, fury: `at ${FURY_AT.map((v) => fmtNum(v * 100, 0) + "%").join(" and ")} of its health: ${FURY.wind} s spinning, then ${Math.round(cleanCfg(null).furyS / cleanCfg(null).furyE)} salvos, one every ${cleanCfg(null).furyE} s, of ${cleanCfg(null).furyN} projectiles of ${fmtInt(FURY.damage)} damage at each target in its zone` },
      also: a.kind ? undefined : Object.keys(t.more).map(moreOf).map((x) => ({ name: x.name, what_it_is: x.about, numbers: Object.fromEntries(x.nums) })),
      places: a.places && a.places.map((x) => Object.assign({ place: x, height_m: heightAt(place(x)) }, whereIs(place(x)))),
      climbs_alone: a.kind ? undefined : HEROES.map((h) => [h, climbOf(h.key, 3)]).filter(([, c]) => c.h > 0).map(([h, c]) => ({ hero: nm(h.name), up_to_m: c.h, with: c.name ? nm(c.name) : "its own jump", recharge_s: c.name ? round(c.cd) : undefined })),
      link: HOST.site + "map.html",
      warnings: warned(warn),
    };
  }

  // ---------------------------------------------------------------- ways

  const KITS = { simulation: "sim", game: "game", none: "none" };
  const KIT_SAID = { sim: "simulation", game: "game", none: "none" };
  const teamSpec = (a) => ({ level: a.level ?? 10, sl: a.ability_level ?? 3, credits: a.credits ?? 14000, siege: a.siege_protocol ?? 0 });

  function travel(a) {
    const warn = [];
    open(a, warn);
    const size = rScale();
    const m2 = (p) => [p[0] * size.w, p[1] * size.h];
    const from = place(a.from),
      to = place(a.to);
    const team = teamNo(a.team);
    const spec = teamSpec(a);
    const mine = (a.captured_portals || []).map((id) => {
      const m = markOf(id);
      if (!m || m.type !== "portal") fail(`"${id}" is not a portal (see map_info)`);
      return m.id;
    });
    const marks = M.marks.map((m) => ({ id: m.id, type: m.type, team: mine.includes(m.id) ? team : TEAM_KEYS.indexOf(m.team), p: m2([m.x, m.y]) }));
    const core = marks.find((m) => m.type === "core" && m.team === team);
    const fallen = (a.towers_down || []).map((id) => (markOf(id) || fail(`"${id}" is not a mark (see map_info)`)).id);
    const shun = a.avoid_enemy_towers ? marks.filter((m) => m.type === "torre" && m.team === 1 - team && !fallen.includes(m.id)).map((m) => ({ p: m.p, r: zonesNow().calm })) : [];
    const keys = a.heroes && a.heroes.length ? [...new Set(a.heroes.map(AB.hero))] : HEROES.map((h) => h.key);
    const rows = keys.map((key) => {
      const cards = kitCards(spec, { hero: key, kit: KITS[a.kit] });
      const v = heroSpeed({ arts: [{}, {}] }, { team, key, cards, hp: 1 });
      const r = wayOf(size, m2(from), m2(to), { v, up: climbOf(key, spec.sl), ready: 0, links: portalsOf(team, marks, core && core.p), shun });
      return {
        hero: heroIs(key),
        seconds: round(r.time),
        walks_m: round(r.len, 0),
        speed_m_per_s: round(v, 2),
        climbs: r.climbs || undefined,
        jump_pads: r.pts.filter((x) => x.t && !x.portal).length || undefined,
        portals: r.pts.filter((x) => x.portal).length || undefined,
        gets_there: r.whole,
        stops_short_by_m: r.whole ? undefined : round(apart(r.pts[r.pts.length - 1].p, m2(to)), 0),
        path: keys.length === 1 ? r.pts.map((x) => at4([x.p[0] / size.w, x.p[1] / size.h])) : undefined,
      };
    });
    return { from: whereIs(from), to: Object.assign(whereIs(to), { height_m: heightAt(to) }), straight_line_m: round(metres(from, to), 0), fastest_first: rows.sort((x, y) => y.gets_there - x.gets_there || x.seconds - y.seconds), note: "Walking without stopping. Heights were measured over the map by hand, and how high each hero climbs is an estimate.", warnings: warned(warn) };
  }

  // ---------------------------------------------------------------- attack ranges

  function pins(a, warn) {
    RG.sl = a.ability_level;
    RG.hide = [];
    RG.solo = null;
    RG.sel = 0;
    const size = rScale();
    RG.list = a.heroes.map((h, i) => {
      const x = typeof h === "string" ? { hero: h } : h;
      const key = AB.hero(x.hero);
      const p = x.at != null ? place(x.at) : [0.5 + (i % 5) * 0.05, 0.5 + Math.floor(i / 5) * 0.05];
      const aim = x.aim_at != null ? place(x.aim_at) : [clamp(p[0] + 25 / size.w, 0, 1), p[1]];
      return { hero: key, at: p, aim, mast: AB.mast(x.masteries, D.maxLevel, key, warn) };
    });
  }
  const SLOT = ["primary", "ability 1", "ability 2", "ultimate"];
  function ranges(a) {
    const warn = [];
    open(a, warn);
    pins(a, warn);
    const size = rScale();
    return {
      ability_level: RG.sl,
      heroes: RG.list.map((p) => ({
        hero: heroIs(p.hero),
        everything_reaches_from_m: round(liked(p.hero, RG.sl)),
        attacks: rAttacks(p).map((x) => ({ attack: rName(p.hero, x), slot: SLOT[x.slot], range: AB.text(atkDesc(x)), changed_by: x.by.length ? x.by.map((m) => nm(m.name)) : undefined })),
      })),
      note: put(X().scaleNote, { w: fmtNum(size.w, 0), h: fmtNum(size.h, 0) }),
      warnings: warned(warn),
    };
  }

  // the look each class has in the page's style sheet: fill, line, width and dashes in pixels of the screen, [back, front]
  const LOOK = {
    rarea: { fill: [0.1, 0.16], line: [0.5, 1], w: [1.5, 2] },
    rring: { line: [0.5, 1], w: [3, 4] },
    rline: { line: [0.55, 1], w: [2.5, 4] },
    rreach: { line: [0.5, 0.9], w: [1.2, 1.2], dash: "6 11" },
    rfar: { fill: [0.06, 0.12], line: [0.5, 1], w: [1.2, 1.2], dash: "6 9" },
    rpath: { line: [0.7, 0.7], w: [1.2, 1.2], dash: "3 9" },
    raimline: { line: [0.35, 0.35], w: [0.75, 0.75], dash: "2 9", color: "#fff" },
  };
  /** The page's drawing with its style written on each shape; U = the drawing's units in a pixel. */
  const inked = (svg, U) =>
    svg.replace(/ class="(r\w+)([^"]*)"([^>]*?)(?: style="([^"]*)")?\/>/g, (_, kind, more, rest, style) => {
      const s = LOOK[kind];
      const on = / on\b/.test(more) ? 1 : 0;
      const of = (re) => (re.exec(style || "") || [])[1];
      const col = of(/--c:([^;]+)/) || s.color || "#fff";
      const dash = / far\b/.test(more) ? "2 11" : of(/stroke-dasharray:([\d. ]+)/) || s.dash;
      const off = of(/stroke-dashoffset:([-\d.]+)/);
      const px = (v) => (v * U).toFixed(2);
      const attrs = { fill: s.fill ? col : "none", "fill-opacity": s.fill && s.fill[on], stroke: col, "stroke-opacity": s.line[on], "stroke-width": px(s.w[on]), "stroke-linecap": "round", "stroke-dasharray": dash && dash.trim().split(/\s+/).map(px).join(" "), "stroke-dashoffset": off && px(+off) };
      return `${rest} ${Object.entries(attrs).filter(([, v]) => v).map(([k, v]) => `${k}="${v}"`).join(" ")}/>`;
    });

  // ---------------------------------------------------------------- pictures of the map

  const SIZE = 900,
    PANEL = 440;
  const SVG = "data:image/svg+xml;utf8,";
  const WHOLE = { x: 0, y: 0, s: 1 };
  /** The square of the map around some places, with some metres around them. */
  function viewOf(pts, around, least) {
    const [x0, x1, y0, y1] = [0, 1].flatMap((i) => [Math.min(...pts.map((p) => p[i])), Math.max(...pts.map((p) => p[i]))]);
    const s = clamp(Math.max(x1 - x0, y1 - y0) + (2 * around) / rScale().w, least, 1);
    return { s, x: clamp((x0 + x1 - s) / 2, 0, 1 - s), y: clamp((y0 + y1 - s) / 2, 0, 1 - s) };
  }
  /** A picture with the map on the left (`onMap` draws over it) and a column beside it (`beside`). */
  async function sheetOf(view, title, onMap, beside) {
    const c = Object.assign(document.createElement("canvas"), { width: SIZE + PANEL, height: SIZE });
    const g = c.getContext("2d");
    const p = pen(g);
    g.fillStyle = INK.bg;
    g.fillRect(0, 0, c.width, c.height);
    const map = await picture("img/map.jpg");
    g.save();
    g.beginPath();
    g.rect(0, 0, SIZE, SIZE);
    g.clip();
    if (map) g.drawImage(map, view.x * map.width, view.y * map.height, view.s * map.width, view.s * map.height, 0, 0, SIZE, SIZE);
    await onMap(p, (q) => [((q[0] - view.x) / view.s) * SIZE, ((q[1] - view.y) / view.s) * SIZE]);
    g.restore();
    const x = SIZE + 28;
    p.brand(x, 50, title);
    await beside(p, x, PANEL - 56);
    p.text(SITE, x, SIZE - 24, { size: 14, weight: 600, color: INK.cyan });
    return { blob: await new Promise((ok) => c.toBlob(ok)), width: c.width, height: c.height };
  }
  async function drawnMarks(p, px, ids) {
    for (const { m, img } of (await filmKit()).marks) {
      const [x, y] = px([m.x, m.y]);
      const s = m.type === "artefato" ? 36 : 27;
      if (img) p.g.drawImage(img, x - s / 2, y - s / 2, s, s);
      if (!ids) continue;
      const w = p.wide(m.id, 13, 700) + 8;
      p.box(x - w / 2, y + s / 2 + 1, w, 17, 4, "#0b0718d9");
      p.text(m.id, x, y + s / 2 + 14, { size: 13, weight: 700, align: "center" });
    }
  }

  async function rangeImage(a) {
    const warn = [];
    open(a, warn);
    pins(a, warn);
    const first = RG.list[0];
    const farOf = (p) => Math.max(8, ...rAttacks(p).filter((x) => x.shape !== "none").map((x) => Math.min((rAt(x.reach) || 0) + (rAt(x.splash) || 0), 60) + (rAt(x.radius) || rAt(x.length) || 0) * (x.far || 1)));
    const view = a.whole_map ? WHOLE : viewOf(RG.list.flatMap((p) => [p.at, p.aim]), Math.min(Math.max(...RG.list.map(farOf)) + 6, 90), 0.1);
    // (the page sizes lines and labels by the pixels the whole map takes on the screen)
    $("min").clientWidth = SIZE / view.s;
    const tags = [];
    const svg = RG.list.map((p, i) => (i ? areasSvg(p, false) : "")).join("") + areasSvg(first, true, tags);
    const labels = [...tagsHtml(first, tags).matchAll(/left:([\d.]+)%;top:([\d.]+)%;--c:([^"]+)">([^<]*)</g)];
    const box = [view.x, view.y, view.s, view.s].map((v) => v * 1000).join(" ");
    const areas = await picture(SVG + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="${box}">${inked(svg, perPx())}</svg>`));
    const faces = await Promise.all(RG.list.map((q) => picture(HERO[q.hero].portrait)));
    const img = await sheetOf(
      view,
      X().modeRange,
      async (p, px) => {
        const g = p.g;
        g.fillStyle = "#0b071860";
        g.fillRect(0, 0, SIZE, SIZE);
        await drawnMarks(p, px, false);
        if (areas) g.drawImage(areas, 0, 0, SIZE, SIZE);
        for (const [, x, y, color, text] of labels) {
          const [lx, ly] = px([x / 100, y / 100]);
          const w = p.wide(text, 12, 700) + 14;
          p.box(lx - w / 2, ly - 10, w, 20, 10, color, "#000a");
          p.text(text, lx, ly + 4.5, { size: 12, weight: 700, color: "#0b0718", align: "center" });
        }
        RG.list.forEach((q, i) => {
          const [x, y] = px(q.at);
          p.face(HERO[q.hero], faces[i], x - 18, y - 18, 36, 18, "#fff", 2);
        });
        g.strokeStyle = "#fff";
        g.lineWidth = 2;
        g.beginPath();
        g.arc(...px(first.aim), 9, 0, Math.PI * 2);
        g.stroke();
      },
      (p, x, wide) => {
        p.face(HERO[first.hero], faces[0], x, 84, 56, 12, INK.line2, 2);
        p.text(heroIs(first.hero), x + 70, 108, { size: 24, weight: 700, max: wide - 70 });
        p.text(`${X().skillLv}: ${RG.sl}`, x + 70, 132, { size: 15, color: INK.muted, max: wide - 70 });
        let y = 176;
        for (const k of rAttacks(first)) {
          const lines = p.lines(AB.text(atkDesc(k)), wide - 22, 14, 400, 4);
          if (y + 24 + lines.length * 20 > SIZE - 50) break;
          p.box(x, y - 12, 12, 12, 3, k.color || SLOT_HEX[k.slot]);
          p.text(`${TAGS[k.slot]} · ${rName(first.hero, k)}`, x + 22, y, { size: 16, weight: 700, max: wide - 22 });
          for (const l of lines) p.text(l, x + 22, (y += 20), { size: 14, color: INK.muted });
          y += 28;
        }
      }
    );
    return [Object.assign(img, { name: "starvault-range.png" }), { heroes: RG.list.map((p) => heroIs(p.hero)), labelled: heroIs(first.hero), map_width_in_the_picture_m: round(view.s * rScale().w, 0), warnings: warned(warn) }];
  }

  async function mapImage(a) {
    const warn = [];
    open(a, warn);
    const t = X();
    const show = a.show;
    const view = a.around != null ? viewOf([place(a.around)], a.metres_around, 0.08) : WHOLE;
    const signs = await Promise.all(Object.keys(KINDS_MAP).map(async (k) => [k, await picture(SVG + encodeURIComponent(shapeSvg(k, "neutro", 64).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" font-family="Segoe UI, system-ui, sans-serif" ')))]));
    const size = (x) => (x.k === "area" ? landSize(x.p) : 0);
    const land = show.includes("heights") ? terrainNow().slice().sort((x, y) => TKINDS.indexOf(x.k) - TKINDS.indexOf(y.k) || size(y) - size(x)) : [];
    const img = await sheetOf(
      view,
      t.mapBrand,
      async (p, px) => {
        const g = p.g;
        const trace = (pts, color, wide, close) => {
          g.strokeStyle = g.fillStyle = color;
          g.lineWidth = wide;
          g.beginPath();
          pts.forEach((q, i) => g[i ? "lineTo" : "moveTo"](...px(q)));
          if (close) g.closePath();
        };
        for (const x of land) {
          trace(x.p, x.k === "climb" ? "#ffffff" : x.k === "jump" ? KINDS_MAP.jumppad.color : heightHex(x.h), x.k === "wall" ? 4 : 2.5, x.k === "area");
          if (x.k === "area") {
            g.globalAlpha = 0.3;
            g.fill();
            g.globalAlpha = 1;
          }
          if (x.k === "jump") g.setLineDash([6, 6]);
          g.stroke();
          g.setLineDash([]);
        }
        if (show.includes("lanes"))
          for (const k of LANES) {
            trace(routeOf(k), LANE_HEX[k], 3);
            g.stroke();
          }
        if (show.includes("tower_zones"))
          for (const m of M.marks.filter((x) => x.type === "torre")) {
            g.strokeStyle = TEAM_HEX[m.team];
            g.lineWidth = 1.5;
            g.beginPath();
            g.arc(...px([m.x, m.y]), (zonesNow().calm / rScale().w / view.s) * SIZE, 0, Math.PI * 2);
            g.stroke();
          }
        for (const x of land) if (x.k === "area") p.text(`${fmtNum(x.h, 0)} m`, ...px(landMiddle(x.p)), { size: 14, weight: 700, align: "center" });
        await drawnMarks(p, px, show.includes("ids"));
      },
      (p, x, wide) => {
        let y = 104;
        for (const [k, sign] of signs) {
          if (sign) p.g.drawImage(sign, x, y - 20, 28, 28);
          p.text(t.types[k], x + 42, y, { size: 17, weight: 600, max: wide - 42 });
          y += 40;
        }
        y += 12;
        if (show.includes("lanes"))
          for (const k of LANES) {
            p.box(x, y - 8, 28, 5, 2, LANE_HEX[k]);
            p.text(t.laneNames[k], x + 42, y, { size: 16, color: INK.muted });
            y += 28;
          }
        if (show.includes("tower_zones")) p.text(`${t.types.torre}: ${fmtNum(zonesNow().calm, 0)} m`, x, y + 4, { size: 15, color: INK.muted, max: wide });
      }
    );
    return [Object.assign(img, { name: "starvault-map.png" }), { shows: show, corners: { top_left: at4([view.x, view.y]), bottom_right: at4([view.x + view.s, view.y + view.s]) }, warnings: warned(warn) }];
  }

  // ---------------------------------------------------------------- a siege

  // (the worker answers at once here: no play has to wait for a fight to be worked out)
  const asked = fightResult;
  fightResult = (job) => asked(job) || asked(job);

  function siege(a) {
    const warn = [];
    open(a, warn);
    const spec = teamSpec(a);
    const list = a.heroes.map((h, i) => {
      const x = typeof h === "string" ? { hero: h } : h;
      const key = AB.hero(x.hero);
      const cards = (x.cards || []).length ? AB.cards(x.cards, warn) : kitCards(spec, { hero: key, kit: KITS[x.kit || a.kit] });
      return { id: String(i), key, cards, r: fightResult({ key: JSON.stringify([key, spec.level, spec.sl, cards]), hero: key, level: spec.level, sl: spec.sl, cards }) };
    });
    const tower = a.structure === "tower";
    const r = siegeTimeline({ type: tower ? "torre" : "core" }, list, { creeps: tower ? a.creeps_hold_seconds : 0, hp: a.structure_health });
    if (r.error) fail(r.error);
    const name = (id) => heroIs(list[+id].key);
    const t = X();
    const SAY = { creeps: "evCreeps", aim: "evAim", down: "evDown", fall: "evFall" };
    return {
      structure: a.structure,
      falls: r.fell != null,
      falls_in_seconds: round(r.fell) ?? undefined,
      health_left_percent: r.fell != null ? 0 : round(r.left * 100),
      heroes: r.per.map((x) => ({ hero: name(x.id), damage: round(Math.min(x.d, r.full), 0), down_at_second: round(x.down) ?? undefined, cards: AB.named(list[+x.id].cards) })),
      what_happens: r.ev.map(([k, s, id]) => put(t[SAY[k]], { s: fmtNum(s, 1), h: id == null ? "" : name(id) })),
      note: t.siegeNote,
      warnings: warned(warn),
    };
  }

  // ---------------------------------------------------------------- the strategy board

  const who = (id) => `${SIDES[+id[0]]} ${heroName(id)}`;
  /** A hero of the board: its place in the teams ("0-2"). */
  function tokOf(x, only) {
    const t = only ?? (typeof x === "string" || !x.team ? null : teamNo(x.team));
    const key = AB.hero(typeof x === "string" ? x : x.hero);
    const found = tokIds().filter((id) => heroOf(id).hero === key && (t == null || +id[0] === t));
    if (!found.length) fail(`${heroIs(key)} is not in ${t == null ? "any of the teams" : `the ${SIDES[t]} team`} of this board`);
    if (found.length > 1) fail(`${heroIs(key)} is in both teams: say which one`);
    return found[0];
  }
  function stopOf(s, id) {
    if (s.walk_to != null) return { k: "go", p: place(s.walk_to) };
    if (s.fight != null) return { k: "foe", id: tokOf(s.fight, 1 - +id[0]), d: s.distance ?? null };
    if (s.objective == null) fail("Each stop needs walk_to, objective or fight");
    const m = markOf(s.objective) || fail(`"${s.objective}" is not a mark (see map_info)`);
    const k = STOP_OF[m.type] || fail(`There is nothing to do at ${m.id} (${KIND[m.type]}): use walk_to`);
    if (k === "tower" && m.team === TEAM_KEYS[+id[0]]) fail(`${m.id} belongs to ${who(id)}'s own team`);
    return { k, m: m.id, ...(k === "tower" && s.wait_for_creeps === false ? { w: false } : {}) };
  }

  /** Puts a strategy on the board: the one of a link, changed by what else is said, or a new one. */
  function board(a, warn) {
    open(a, warn);
    let plan = null;
    if (a.link) {
      const code = /#plan=([\w-]+)/.exec(a.link) || fail('A strategy link has "#plan=" and a code');
      try {
        plan = cleanPlan(JSON.parse(unpack(code[1])));
      } catch (e) {
        // cut or changed on the way: said below
      }
      if (!plan) fail("The link is cut or damaged");
    }
    Object.assign(PL, plan || freshPlan(), { on: true, cur: 0, sel: null, siege: null });
    SIDES.forEach((side, t) => {
      const spec = (a.teams || {})[side];
      if (!spec) return;
      const was = PL.teams[t];
      const list = (spec.heroes || []).map((h) => (typeof h === "string" ? { hero: h } : h)).map((h) => ({ hero: AB.hero(h.hero), kit: KITS[h.kit || spec.kit || "simulation"] }));
      if (new Set(list.map((h) => h.hero)).size < list.length) fail(`The ${side} team has the same hero twice`);
      if (list.length) {
        const spare = HEROES.map((h) => h.key).filter((k) => !list.some((h) => h.hero === k));
        if (list.length < TEAM_SIZE) warn.push(`The board has five heroes in each team: ${side} was filled with ${spare.slice(0, TEAM_SIZE - list.length).map(heroIs).join(", ")}, who stay at the base`);
        while (list.length < TEAM_SIZE) list.push({ hero: spare.shift(), kit: "sim" });
        was.heroes = list;
      } else if (spec.kit) was.heroes.forEach((h) => (h.kit = KITS[spec.kit]));
      Object.assign(was, { level: spec.level ?? was.level, sl: spec.ability_level ?? was.sl, credits: spec.credits ?? was.credits, siege: spec.siege_protocol ?? was.siege });
    });
    if (a.steps && a.steps.length) {
      let pos = basePositions();
      PL.steps = a.steps.map((s) => {
        pos = Object.assign({}, pos);
        for (const x of s.positions || []) pos[tokOf(x)] = place(x.at);
        return { name: s.name || "", pos, arrows: (s.arrows || []).map((r) => ({ t: teamNo(r.team), a: place(r.from), b: place(r.to) })) };
      });
    }
    if (a.routes) {
      PL.routes = {};
      PL.calm = [];
      for (const r of a.routes) {
        const id = tokOf(r);
        PL.routes[id] = (PL.routes[id] || []).concat(r.stops.map((s) => stopOf(s, id)));
        if (r.fight_creeps_on_the_way === false) PL.calm.push(id);
      }
    }
    Object.assign(PL, cleanPlan(PL));
    const step = a.step ?? 1;
    if (step > PL.steps.length) fail(`This strategy has ${PL.steps.length} step(s)`);
    PL.cur = step - 1;
    for (const id of Object.keys(PL.routes)) routeWay(id).bad.forEach((i) => warn.push(`${who(id)} has no way to get to stop ${i + 1} of its route`));
  }
  const planLink = () => location.origin + location.pathname + "#plan=" + pack(JSON.stringify({ teams: PL.teams, steps: PL.steps, routes: PL.routes, calm: PL.calm }));
  const teamsSaid = () => Object.fromEntries(PL.teams.map((t, i) => [SIDES[i], { level: t.level, ability_level: t.sl, credits: t.credits, siege_protocol: t.siege || undefined, heroes: t.heroes.map((h) => ({ hero: heroIs(h.hero), kit: KIT_SAID[h.kit], cards: AB.named(kitCards(t, h)) })) }]));
  function stopSaid(s) {
    if (s.k === "go") return `${X().hActs.go} [${s.p.join(", ")}]`;
    const m = s.m && markOf(s.m);
    return stopLabel(s) + (m ? ` [${[m.id, teamOf(m)].filter(Boolean).join(", ")}]` : "") + (s.d != null ? ` (${s.d} m)` : "");
  }

  function strategy(a) {
    const warn = [];
    board(a, warn);
    const homes = basePositions();
    return {
      teams: teamsSaid(),
      steps: PL.steps.map((s, i) => ({
        step: i + 1,
        name: stepLabel(s, i),
        away_from_base: Object.fromEntries(tokIds().filter((id) => metres(s.pos[id], homes[id]) > 1).map((id) => [who(id), whereIs(s.pos[id])])),
        arrows: s.arrows.length ? s.arrows.map((r) => ({ team: SIDES[r.t], from: whereIs(r.a), to: whereIs(r.b) })) : undefined,
      })),
      routes: Object.keys(PL.routes).map((id) => {
        const r = routeWay(id);
        return { hero: who(id), fights_creeps_on_the_way: !PL.calm.includes(id), stops: PL.routes[id].map(stopSaid), walks_m: round(r.len, 0), seconds_walking: round(r.time), climbs: r.climbs || undefined };
      }),
      link: planLink(),
      warnings: warned(warn),
    };
  }

  // ---------------------------------------------------------------- the simulated match

  function settings(a) {
    const s = a.match || {};
    const sends = (lane) => {
      const x = typeof a.waves === "object" ? a.waves[lane] ?? "none" : a.waves;
      return SIDES.map((k) => x === "both" || x === k);
    };
    WV.cfg = cleanCfg({ start: a.minute, every: s.seconds_between_waves, size: s.creeps_per_wave, special: s.special_creeps, bomb: s.bomb_damage, who: Object.fromEntries(LANES.map((k) => [k, sends(k)])), guard: s.artifact_guards_level, capV: s.vision_tower_capture_seconds, capP: s.portal_capture_seconds, heal: s.fountain_seconds, furyS: s.fury_seconds, furyE: s.fury_seconds_between_attacks, furyN: s.fury_projectiles, furyA: s.fury_blast_m, furyD: s.fury_dodge_percent, join: s.nearby_heroes_join });
  }
  const anyWave = () => LANES.some((k) => WV.cfg.who[k].some(Boolean));

  function play(a) {
    const warn = [];
    board(a, warn);
    settings(a);
    const routes = anyRoute();
    if (!routes && !anyWave()) fail("Nothing happens without a route or creep waves");
    const w = makeWaves(M.marks, lanesNow(), rScale(), WV.cfg, squadNow()) || fail(X().wNoCore);
    w.result = fightResult;
    const over = () => w.over != null || quietNow(w) || (routes && a.stop_when_routes_end && w.heroes.every((h) => !h.busy && (!h.acts || h.mode !== "walk")));
    const until = Date.now() + 60000;
    let late = false;
    while (w.t < a.max_seconds && !over() && !late) {
      w.stall = null;
      stepWaves(w, 0.1);
      late = Date.now() > until;
    }
    if (late) warn.push("This took too long on this computer and stopped early: ask for fewer seconds");
    const lane = lanesOf();
    const t = X();
    const hit = w.structures.filter((s) => s.hp < s.max).sort((x, y) => (x.downAt ?? 1e9) - (y.downAt ?? 1e9) || x.hp / x.max - y.hp / y.max);
    return {
      ended_at: clock(w.t),
      seconds: round(w.t),
      match_minute: minuteOf(w),
      why_it_ended: w.over != null ? `the ${SIDES[w.over]} core fell` : over() ? "every route ended" : late ? "time on this computer" : "max_seconds",
      heroes: routes
        ? w.heroes
            .filter((h) => h.acts || h.log.length)
            .map((h) => ({
              hero: who(h.id),
              health_percent: round(Math.max(h.hp, 0) * 100),
              now: h.mode === "dead" ? "down" : !h.acts ? undefined : h.mode === "walk" ? "still on the route" : "route finished",
              log: h.log.map((e) => `${clock(e.t)} ${evText(e)}${e.m ? ` [${e.m}]` : ""} · ${put(t.hLeft, { p: fmtNum(e.hp * 100, 0) })}`),
            }))
        : undefined,
      artifacts: w.arts.some((x) => Object.keys(x).length) ? Object.fromEntries(w.arts.map((x, i) => [SIDES[i], Object.fromEntries(Object.entries(x).map(([k, n]) => [t.artNames[k], `level ${n}`]))])) : undefined,
      towers_and_cores_hit: hit.map((s) => ({ id: s.mark, kind: s.tower ? "tower" : "core", team: SIDES[s.team], lane: lane[s.mark] && lane[s.mark].lane, health_percent: round(Math.max(s.hp / s.max, 0) * 100), down_at: s.downAt != null ? clock(s.downAt) : undefined })),
      creeps_alive: Object.fromEntries(SIDES.map((k, i) => [k, w.creeps.filter((c) => c.team === i).length])),
      teams: routes ? teamsSaid() : undefined,
      note: routes ? t.hNote : t.wNote,
      link: routes ? planLink() : HOST.site + "map.html",
      link_note: "The link opens the heroes, steps and routes; the waves and the match settings are chosen on the page.",
      warnings: warned(warn),
    };
  }

  // ---------------------------------------------------------------- pictures of a play

  async function film(a, warn) {
    board(a, warn);
    settings(a);
    const link = planLink();
    FM.near = !a.whole_map;
    FM.name = a.title || "";
    if (!anyRoute() && (a.step != null || (PL.steps.length < 2 && !anyWave()))) {
      // one step, standing still
      const s = Object.assign({}, stepNow(), { name: stepLabel(stepNow(), PL.cur) });
      PL.steps = [s, s];
      PL.cur = 0;
    }
    const shown = (await filmPlay(() => true)) || fail("There is nothing to draw with these choices");
    const kit = await filmKit();
    kit.ways = Object.keys(PL.routes).map((id) => ({ pts: routeWay(id).pts, color: SIDE_HEX_MAP(+id[0]) }));
    const c = Object.assign(document.createElement("canvas"), { width: FILM.w, height: FILM.h });
    const p = pen(c.getContext("2d"));
    const view = filmView(shown);
    return { shown, c, link, whole: (shown.shots.length - 1) * FILM.step, draw: (t, rate) => filmFrame(p, shown, kit, view, t, rate), png: () => new Promise((ok) => c.toBlob(ok)) };
  }
  async function playImage(a) {
    const warn = [];
    const f = await film(a, warn);
    const t = Math.min(a.at_second ?? (anyRoute() || anyWave() ? f.whole : 0), f.whole);
    f.draw(t, 1);
    return [{ blob: await f.png(), width: FILM.w, height: FILM.h, name: "starvault-play.png" }, { second: round(t), play_lasts_seconds: round(f.whole), link: f.link, warnings: warned(warn) }];
  }
  const GIF = { w: 960, h: 540, fps: 10, hold: 2000 };
  /** The rectangle of a picture that is not as in the one before, clear where nothing changed; null = all the same. */
  function changed(was, now, w, h) {
    if (!was) return { x: 0, y: 0, w, h, px: now.slice() };
    const same = (i) => Math.abs(now[i] - was[i]) + Math.abs(now[i + 1] - was[i + 1]) + Math.abs(now[i + 2] - was[i + 2]) < 4;
    let [x0, y0, x1, y1] = [w, h, -1, -1];
    for (let i = 0; i < now.length; i += 4)
      if (!same(i)) {
        const x = (i / 4) % w,
          y = (i / 4 - x) / w;
        [x0, y0, x1, y1] = [Math.min(x, x0), Math.min(y, y0), Math.max(x, x1), y];
      }
    if (x1 < 0) return null;
    const out = { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
    out.px = new Uint8Array(out.w * out.h * 4);
    for (let y = 0; y < out.h; y++)
      for (let x = 0; x < out.w; x++) {
        const i = ((y + y0) * w + x + x0) * 4;
        if (!same(i)) out.px.set(now.subarray(i, i + 4), (y * out.w + x) * 4);
      }
    return out;
  }
  async function playGif(a) {
    const warn = [];
    if (a.step != null && !(a.routes || []).length) fail("A single step doesn't move: use play_image");
    const f = await film(a, warn);
    if (f.whole < 1) fail("Nothing moves in this play: use play_image");
    const { GifEncoder, createCanvas } = HOST.canvas();
    const rate = Math.max(f.whole / a.seconds, 1);
    const frames = Math.ceil((f.whole / rate) * GIF.fps);
    const small = createCanvas(GIF.w, GIF.h);
    const g = small.getContext("2d");
    g.imageSmoothingQuality = "high";
    const gif = new GifEncoder(GIF.w, GIF.h, { repeat: 0, quality: 10 });
    // (each picture keeps only what changed since the one before: the map behind would make the file huge)
    let before = null,
      waiting = null;
    const add = () => waiting && gif.addFrame(waiting.px, waiting.w, waiting.h, { left: waiting.x, top: waiting.y, delay: waiting.ms });
    for (let i = 0; i <= frames; i++) {
      f.draw(Math.min((i / GIF.fps) * rate, f.whole), rate);
      g.drawImage(f.c, 0, 0, GIF.w, GIF.h);
      const now = new Uint8Array(g.getImageData(0, 0, GIF.w, GIF.h).data);
      const part = changed(before, now, GIF.w, GIF.h);
      if (part) {
        add();
        waiting = Object.assign(part, { ms: 0 });
        before = now;
      }
      waiting.ms += i === frames ? GIF.hold : 1000 / GIF.fps;
      if (i % 10 === 9) await new Promise((ok) => setTimeout(ok));
    }
    add();
    return [{ blob: gif.finish(), width: GIF.w, height: GIF.h, name: "starvault-play.gif", still: await f.png() }, { seconds: round(frames / GIF.fps), play_lasts_seconds: round(f.whole), speed: round(rate), events: f.shown.events.map((e) => `${clock(e.t)} ${e.hero ? who(e.hero) + ": " : ""}${e.text}`), link: f.link, warnings: warned(warn) }];
  }

  return { info, travel, ranges, rangeImage, mapImage, siege, strategy, play, playImage, playGif };
})();
