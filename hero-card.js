// The heroes page's picture: one hero on a sheet (official art, numbers, abilities, cards, rivals), to download, copy
// or send. Uses the drawing tools of picture.js.
"use strict";

const KTEXT = {
  pt: {
    kcBtn: "Ficha em imagem",
    kcTitle: "Ficha de {h}",
    kcWhat: "Herói",
    kcAt: "nível {l} · habilidades {s}",
    kcWith: "com as cartas e maestrias abaixo",
    kcNums: ["Vida", "Escudo", "Dano por segundo", "Dano por acerto", "Velocidade", "Alcance"],
    kcBuild: "Cartas ({c} créditos)",
    kcFirst: "Comece por (5.000 créditos)",
    kcNone: "ninguém",
    kcGood: "Vence mais contra",
    kcBad: "Sofre mais contra",
    kcBest: "Mais forte no nível {n}",
    kcDuel: "duelos 1x1 simulados",
  },
  en: {
    kcBtn: "Sheet as a picture",
    kcTitle: "{h}'s sheet",
    kcWhat: "Hero",
    kcAt: "level {l} · abilities {s}",
    kcWith: "with the cards and masteries below",
    kcNums: ["Health", "Shield", "Damage per second", "Damage per hit", "Speed", "Range"],
    kcBuild: "Cards ({c} credits)",
    kcFirst: "Start with (5,000 credits)",
    kcNone: "nobody",
    kcGood: "Wins the most against",
    kcBad: "Struggles the most against",
    kcBest: "Strongest at level {n}",
    kcDuel: "simulated 1v1 duels",
  },
};
Object.assign(WTEXT.pt, KTEXT.pt);
Object.assign(WTEXT.en, KTEXT.en);

/** Heroes with official art; "cut" = a render without background, the others are square portraits. */
const ART = { "ten-c-jones": "cut", marte: "cut", "r3-prometheus": "cut", artheya: "cut", niederhorn: "cut", hbv: "cut", rsd: "cut", "dr-j-stern": "cut", caleo: "cut", "cel-george-smith": "cut", nemesis: "cut", "daniel-slater": "square", "apex-9": "square", "zara-lex": "square" };

/** The picture of the hero on screen, as it is set up now. */
async function heroPicture() {
  const t = X();
  const h = hero();
  const w = W.heroes[h.key];
  const own = BUILDS.heroes[h.key] || {};
  const n = sheet(HS.level, true);
  const color = D.types[w.type].color;
  const cards = cardsOf();
  const names = HS.mast[h.key].map((i, tier) => (i == null || !tierOpen(tier, HS.level) ? null : nm(h.masteries[tier][i].name))).filter(Boolean);
  // without cards chosen, the purchases to start with
  const shown = cards.length ? cards : own.first ? buyCards(own.first[1][0], Infinity) : [];
  const rivals = HEROES.filter((x) => x.key !== h.key && rivalOf(h.key, x.key) != null).sort((a, b) => rivalOf(h.key, b.key) - rivalOf(h.key, a.key));
  const load = async (list) => Object.fromEntries(await Promise.all(list.filter(Boolean).map(async (src) => [src, await picture(src)])));
  const artSrc = ART[h.key] ? `img/art/${h.key}.webp` : h.portrait;
  const pics = await load([artSrc, ...(h.icons || []), ...shown.map(([k]) => CARD[k].icon), ...rivals.map((x) => x.portrait)]);
  const art = pics[artSrc];
  const WIDE = 1200,
    X0 = 500,
    IN = WIDE - 48 - X0;

  const paint = (p) => {
    const g = p.g;
    p.brand(48, 64, t.kcWhat);
    p.text(put(t.kcAt, { l: HS.level, s: HS.sl }), WIDE - 48, 62, { size: 18, weight: 600, color: INK.muted, align: "right" });
    let y = 148;
    p.text(nm(h.name), X0, y, { size: 56, weight: 800, max: IN });
    p.text(nm(w.faction), X0, (y += 32), { size: 18, color: INK.muted, max: IN });
    y = p.chips([[nm(h.role), INK.line2], [nm(D.types[w.type].name), color]], X0, y + 16, IN, 16) + 30;
    w.rating.forEach((v, i) => {
      const x = X0 + (i % 2) * (IN / 2 + 8);
      const yy = y + Math.floor(i / 2) * 28;
      p.text(t.ratings[i], x, yy, { size: 15, color: INK.muted });
      p.box(x + 110, yy - 10, IN / 2 - 126, 8, 4, INK.panel3);
      const full = (IN / 2 - 126) * clamp(v, 0, 1);
      if (full > 8) p.box(x + 110, yy - 10, full, 8, 4, color);
    });
    y += 52;
    // the numbers
    const plainReach = plainOf(h.key).reach;
    const vals = [n.hp ? fmtInt(n.hp) : "—", n.shield ? fmtInt(n.shield) : "—", fmtInt(n.dps), fmtNum(n.dmg, n.dmg < 100 ? 1 : 0), fmtNum(n.speed, 1) + " m/s", plainReach == null ? "—" : fmtNum(plainReach, 1) + " m"];
    const tw = (IN - 20) / 3;
    vals.forEach((v, i) => {
      const x = X0 + (i % 3) * (tw + 10),
        yy = y + Math.floor(i / 3) * 78;
      p.box(x, yy, tw, 68, 12, INK.panel2, INK.line);
      p.text(t.kcNums[i], x + 14, yy + 24, { size: 14, color: INK.dim, max: tw - 28 });
      p.text(v, x + 14, yy + 54, { size: 25, weight: 700 });
    });
    y += 156;
    if (cards.length || names.length) p.text(t.kcWith, X0, y + 14, { size: 14, color: INK.dim });
    y = Math.max(y + (cards.length || names.length ? 34 : 10), 560);

    // the abilities
    const sw = (WIDE - 96 - 24) / 3;
    const rows = w.skills.map((k, i) => {
      const values = k.params.filter((x) => atSl(x.v, HS.sl) != null).slice(0, 4);
      return { k, i, lines: p.lines(plain(wikiText(k.text)), sw - 32, 15, 400, 4), values };
    });
    const sh = Math.max(...rows.map((r) => 92 + r.lines.length * 21 + r.values.length * 24 + 12));
    rows.forEach((r, i) => {
      const x = 48 + i * (sw + 12);
      p.box(x, y, sw, sh, 14, INK.panel, INK.line);
      const icon = h.icons && pics[h.icons[i]];
      g.save();
      p.box(x + 16, y + 16, 54, 54, 12, INK.panel3);
      g.clip();
      if (icon) g.drawImage(icon, x + 16, y + 16, 54, 54);
      else p.text(SLOT_TAG[i + 1], x + 43, y + 52, { size: 24, weight: 800, align: "center", color });
      g.restore();
      p.lines(nm(r.k.name), sw - 102, 18, 700, 2).forEach((l, j, all) => p.text(l, x + 84, y + (all.length > 1 ? 38 : 49) + j * 22, { size: 18, weight: 700, max: sw - 98 }));
      let yy = y + 96;
      for (const l of r.lines) {
        p.text(l, x + 16, yy, { size: 15, color: INK.muted, max: sw - 32 });
        yy += 21;
      }
      yy += 8;
      for (const v of r.values) {
        const num = fmtPlainNum(atSl(v.v, HS.sl)) + (v.u === "%" ? "%" : v.u ? " " + v.u : "");
        const nw = p.wide(num, 15, 700);
        p.text(num, x + sw - 16, yy, { size: 15, weight: 700, align: "right" });
        p.text(nm(v.n), x + 16, yy, { size: 14, color: INK.dim, max: sw - 48 - nw });
        yy += 24;
      }
    });
    y += sh + 36;

    // the cards
    if (shown.length) {
      p.label(cards.length ? put(t.kcBuild, { c: fmtInt(priceOf(cards)) }) : t.kcFirst, 48, y);
      y += 16;
      let x = 48;
      for (const [k, q] of shown) {
        const c = CARD[k];
        const label = nm(c.name) + (q > 1 ? ` ×${q}` : "");
        const cw = p.wide(label, 15, 600) + 60;
        if (x > 48 && x + cw > WIDE - 48) {
          x = 48;
          y += 52;
        }
        p.box(x, y, cw, 44, 10, INK.panel2, cardColor(c));
        const icon = c.icon && pics[c.icon];
        if (icon) g.drawImage(icon, x + 6, y + 6, 32, 32);
        else p.box(x + 14, y + 14, 16, 16, 4, cardColor(c));
        p.text(label, x + 46, y + 28, { size: 15, weight: 600 });
        x += cw + 8;
      }
      y += 60;
      if (names.length) y = p.chips(names.map((x) => [x, INK.gold]), 48, y - 4, WIDE - 96, 14) + 12;
      y += 24;
    }

    // how it does against the others
    if (rivals.length) {
      const half = (WIDE - 96 - 24) / 2;
      const wins = (r) => rivalOf(h.key, r.key) >= 0.5;
      [[t.kcGood, rivals.filter(wins).slice(0, 5)], [t.kcBad, rivals.filter((r) => !wins(r)).slice(-5).reverse()]].forEach(([title, list], i) => {
        const x = 48 + i * (half + 24);
        p.label(title, x, y, i ? "#ff8f9f" : INK.green);
        if (!list.length) p.text(t.kcNone, x, y + 50, { size: 18, color: INK.muted });
        list.forEach((r, j) => {
          const fx = x + j * 78;
          p.face(r, pics[r.portrait], fx, y + 14, 62, 12, INK.line2, 1.5);
          p.text(inPct(rivalOf(h.key, r.key)), fx + 31, y + 96, { size: 15, weight: 700, align: "center" });
        });
      });
      y += 128;
      const top = own.power.indexOf(Math.max(...own.power));
      p.text(put(t.kcBest, { n: BUILDS.moments[top][0] }) + " · " + t.kcDuel, 48, y, { size: 15, color: INK.muted });
      y += 18;
    }
    p.footer(WIDE, y + 34);
    return y + 62;
  };
  const back = (p) => {
    const g = p.g;
    glow(g, 250, 320, 430, color, 0.34);
    glow(g, WIDE, 0, 520, INK.accent2, 0.12);
    const box = { x: 40, y: 92, w: 430, h: 452 };
    if (!art) return;
    if (ART[h.key] === "cut") {
      const k = Math.min(box.w / art.width, box.h / art.height);
      g.drawImage(art, box.x + (box.w - art.width * k) / 2, box.y + (box.h - art.height * k) / 2, art.width * k, art.height * k);
    } else {
      g.save();
      p.box(box.x + 8, box.y + 10, 414, 414, 26, INK.panel);
      g.clip();
      g.drawImage(art, box.x + 8, box.y + 10, 414, 414);
      g.restore();
      p.box(box.x + 8, box.y + 10, 414, 414, 26, null, color, 2);
    }
  };
  return Object.assign(await paper(WIDE, 2200, paint, back), { name: `starvault-${h.key}.png` });
}
const fmtPlainNum = (v) => fmtNum(v, Number.isInteger(v) || Math.abs(v) >= 100 ? 0 : Math.abs(v) < 10 ? 2 : 1);

/** The window with the picture and what to do with it. */
function openHeroCard() {
  const t = X(),
    s = ST();
  const dlg = $("picker");
  const ways = imageWays(note);
  dlg.innerHTML = `<div class="phead"><span class="dt">${esc(put(t.kcTitle, { h: nm(hero().name) }))}</span><span class="sp"></span><button class="small xbtn" id="pclose" aria-label="×">✕</button></div><div class="plist sbody"><div class="sprev" aria-live="polite"><span class="m">${s.drawing}</span></div></div><div class="sbtns">${ways.map((x, i) => `<button class="btn${i ? "" : " go"}" data-way="${x.k}" disabled>${s[x.k]}</button>`).join("")}</div>`;
  $("pclose").onclick = () => dlg.close();
  dlg.showModal();
  const box = dlg.querySelector(".sprev");
  heroPicture().then(
    (img) => {
      if (!box.isConnected) return;
      img.url = URL.createObjectURL(img.blob);
      dlg.addEventListener("close", () => URL.revokeObjectURL(img.url), { once: true });
      box.innerHTML = `<img src="${img.url}" alt="${esc(put(t.kcTitle, { h: nm(hero().name) }))}" width="${img.width}" height="${img.height}">`;
      dlg.querySelectorAll("[data-way]").forEach((b) => {
        b.disabled = false;
        b.onclick = () => ways.find((x) => x.k === b.dataset.way).run(img);
      });
    },
    (e) => {
      console.error(e);
      box.innerHTML = `<span class="m">${s.failed}</span>`;
    }
  );
}
