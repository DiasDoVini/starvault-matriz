// The ranking page: which heroes win the most simulated 1v1 fights at each moment of the match (a tier list), and who
// to pick against each hero. The numbers come from builds.js (tools/best_kits.mjs): both fighters with the cards and
// masteries that did best in the simulation, at the same level, ability level and credits, 80 fights a pair.
"use strict";

Object.assign(WTEXT.pt, {
  rankingBrand: "Ranking",
  rankingTitle: "StarVault — Ranking",
  rankingLead: "Quem vence mais duelos 1v1 simulados em cada momento da partida, e quem escolher contra cada herói. Os dois lados usam as cartas e as maestrias que se saíram melhor na simulação.",
  rkTabTier: "Tier list",
  rkTabVs: "Contra quem?",
  rkMoment: "Momento da partida",
  rkLevel: "nível {l}",
  rkMomentIs: "Nível {l} dos dois, habilidades no nível {s}, {c} créditos em cartas para cada um.",
  rkRole: "Função",
  rkAll: "Todos",
  rkNote: "É um duelo 1v1 simulado em campo aberto, sem aliados, creeps nem cobertura. Tanques e suportes não são feitos para lutar sozinhos, então caem na lista sem serem fracos na partida. Diferenças de até uns 6 pontos estão dentro do acaso das lutas.",
  rkTierTitle: "Tier list do duelo",
  rkTierHint: "A porcentagem é a média de vitórias contra todos os outros heróis. Toque num herói para ver quem vence dele.",
  rkAlong: "Ao longo da partida",
  rkImage: "Imagem da tier list",
  rkImageTitle: "Tier list do duelo · nível {l}",
  rkPick: "Herói inimigo",
  rkVsTitle: "Quem vence {h} no nível {l}",
  rkVsHint: "Chance de vitória de cada herói contra {h}, os dois com as cartas e maestrias que se saíram melhor. As cartas são as que cada um compra com os créditos deste momento.",
  rkBest: "Vencem {h}",
  rkWorst: "Perdem para {h}",
  rkMiddle: "Duelo parelho",
  rkOpen: "Ver no Duelo",
  rkOpenTip: "Abre este duelo na página do Duelo, com as cartas e maestrias dos dois",
  rkNoCards: "sem cartas",
  rkLink: "Copiar link",
  rkLinkDone: "Link copiado",
  rkLinkNo: "O navegador não deixou copiar o link",
});
Object.assign(WTEXT.en, {
  rankingBrand: "Ranking",
  rankingTitle: "StarVault — Ranking",
  rankingLead: "Who wins the most simulated 1v1 duels at each moment of the match, and who to pick against each hero. Both sides use the cards and masteries that did best in the simulation.",
  rkTabTier: "Tier list",
  rkTabVs: "Counter picks",
  rkMoment: "Moment of the match",
  rkLevel: "level {l}",
  rkMomentIs: "Both at level {l}, abilities at level {s}, {c} credits in cards each.",
  rkRole: "Role",
  rkAll: "All",
  rkNote: "It is a simulated 1v1 duel on open ground, with no allies, creeps or cover. Tanks and supports are not made to fight alone, so they sit low here without being weak in a match. Differences of up to about 6 points are within the luck of the fights.",
  rkTierTitle: "Duel tier list",
  rkTierHint: "The share is the average of wins against every other hero. Tap a hero to see who beats them.",
  rkAlong: "Along the match",
  rkImage: "Tier list picture",
  rkImageTitle: "Duel tier list · level {l}",
  rkPick: "Enemy hero",
  rkVsTitle: "Who beats {h} at level {l}",
  rkVsHint: "Each hero's chance to win against {h}, both with the cards and masteries that did best. The cards are the ones each buys with the credits of this moment.",
  rkBest: "Beat {h}",
  rkWorst: "Lose to {h}",
  rkMiddle: "Even duel",
  rkOpen: "See in the Duel",
  rkOpenTip: "Opens this duel on the Duel page, with both sides' cards and masteries",
  rkNoCards: "no cards",
  rkLink: "Copy link",
  rkLinkDone: "Link copied",
  rkLinkNo: "The browser did not allow copying the link",
});

const RB = window.SV_BUILDS || { moments: [], heroes: {}, order: [], vs: {} };
const AT_OF = Object.fromEntries((RB.order || []).map((k, i) => [k, i]));
/** The tiers: name, the least average share of wins, colour. */
const TIERS = [
  ["S", 0.7, "#ffc53d"],
  ["A", 0.57, "#a06bff"],
  ["B", 0.43, "#7f8cff"],
  ["C", 0.3, "#a89bcf"],
  ["D", 0, "#6b5a9e"],
];
const ROLES = [...new Set(HEROES.map((h) => h.role.en))];

const RK = (() => {
  const o = readJson("sv_rank");
  const known = (k) => HEROES.some((h) => h.key === k);
  return {
    at: clamp(Math.round(+o.at), 0, RB.moments.length - 1) || (o.at === 0 ? 0 : Math.min(3, RB.moments.length - 1)),
    foe: known(o.foe) ? o.foe : HEROES[0].key,
    role: ROLES.includes(o.role) ? o.role : "",
  };
})();
const saveRK = () => localStorage.setItem("sv_rank", JSON.stringify(RK));
// a link can say what to open: #vs=kali, #vs=kali@15, #tier@20
{
  const m = /^#(tier|vs)(?:=([\w-]+))?(?:@(\d+))?$/.exec(location.hash);
  if (m) {
    if (m[2] && HEROES.some((h) => h.key === m[2])) RK.foe = m[2];
    const n = m[3] ? RB.moments.findIndex((x) => x[0] === +m[3]) : -1;
    if (n >= 0) RK.at = n;
    sessionStorage.setItem("sv_tab:ranking", m[1]);
  }
}

const powerOf = (k) => (RB.heroes[k] && RB.heroes[k].power ? RB.heroes[k].power[RK.at] : null);
/** How often a beats b at the moment picked (null = not simulated). */
const vsOf = (a, b) => (RB.vs && RB.vs[a] && RB.vs[a][RK.at] ? RB.vs[a][RK.at][AT_OF[b]] : null);
const pct = (v) => Math.round(v * 100) + "%";
const tierOf = (v) => TIERS.find((x) => v >= x[1]);
const moment = () => RB.moments[RK.at];
/** The cards a hero buys at this moment, with the list that did best. */
const kitOf = (k) => buyCards((RB.heroes[k] || {}).sim || [], moment()[2]);
const heroBy = (k) => HEROES.find((h) => h.key === k);
const fits = (h) => !RK.role || h.role.en === RK.role;

/** The Duel page with these two, each with its best cards and masteries at this moment. */
function duelLink(a, b) {
  const [level, sl] = moment();
  const side = (k) => ({ hero: k, level, sl, cards: kitOf(k), mast: (RB.heroes[k] || {}).mast || [null, null, null] });
  const json = JSON.stringify({ sides: [side(a), side(b)], dist: 20 });
  const code = btoa(String.fromCharCode(...new TextEncoder().encode(json))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return "duel.html#d=" + code;
}

function drawBar() {
  const t = X();
  const [level, sl, credits] = moment();
  let html = `<div class="rkrow"><span class="rkl">${t.rkMoment}</span><div class="seg rkat">${RB.moments.map((m, i) => `<button data-act="at" data-n="${i}" class="${i === RK.at ? "on" : ""}" aria-pressed="${i === RK.at}">${esc(put(t.rkLevel, { l: m[0] }))}</button>`).join("")}</div></div>`;
  html += `<p class="hint">${esc(put(t.rkMomentIs, { l: level, s: sl, c: fmtInt(credits) }))}</p>`;
  html += `<div class="rkrow"><span class="rkl">${t.rkRole}</span><div class="seg">${[["", t.rkAll], ...ROLES.map((r) => [r, nm(HEROES.find((h) => h.role.en === r).role)])].map(([r, n]) => `<button data-act="role" data-key="${r}" class="${RK.role === r ? "on" : ""}" aria-pressed="${RK.role === r}">${esc(n)}</button>`).join("")}</div></div>`;
  html += `<p class="note">${t.rkNote}</p>`;
  $("rkbar").innerHTML = html;
}

/** A small line of the hero's share of wins along the match (one point a moment). */
function along(k) {
  const p = (RB.heroes[k] || {}).power || [];
  if (!p.length) return "";
  const W = 74,
    H = 18;
  const x = (i) => (i * W) / Math.max(p.length - 1, 1);
  const y = (v) => H - v * H;
  const d = p.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("");
  return `<svg class="rkspark" viewBox="-2 -2 ${W + 4} ${H + 4}" aria-hidden="true"><path d="M0 ${H / 2}H${W}" class="mid"/><path d="${d}"/><circle cx="${x(RK.at)}" cy="${y(p[RK.at])}" r="2.6"/></svg>`;
}

function drawTier() {
  const t = X();
  const list = HEROES.filter((h) => powerOf(h.key) != null).sort((a, b) => powerOf(b.key) - powerOf(a.key));
  let html = `<div class="stitle"><h2>${t.rkTierTitle}</h2><button class="small" data-act="image">${t.rkImage}</button></div><p class="hint">${t.rkTierHint}</p><div class="rktiers">`;
  for (const [name, , color] of TIERS) {
    const here = list.filter((h) => tierOf(powerOf(h.key))[0] === name);
    html += `<div class="rktr" style="--c:${color}"><b class="rkt">${name}</b><div class="rkths">`;
    html += here
      .map((h) => {
        const tip = `${nm(h.name)} · ${t.rkAlong}: ${RB.moments.map((m, i) => `${put(t.rkLevel, { l: m[0] })} ${pct(RB.heroes[h.key].power[i])}`).join(" · ")}`;
        return `<button class="rkh${fits(h) ? "" : " dim"}" data-act="foe" data-key="${h.key}" data-tip="1" data-text="${esc(tip)}">${tile(h)}<span class="rkn"><b>${esc(nm(h.name))}</b><span class="m">${esc(nm(h.role))}</span></span><span class="rkp">${pct(powerOf(h.key))}</span>${along(h.key)}</button>`;
      })
      .join("");
    html += `</div></div>`;
  }
  $("tier").innerHTML = html + "</div>";
}

function drawVs() {
  const t = X();
  const foe = heroBy(RK.foe);
  const [level] = moment();
  let html = `<h2>${t.rkPick}</h2><div class="rkpick">${HEROES.map((h) => `<button data-act="pick" data-key="${h.key}" class="${h.key === RK.foe ? "on" : ""}" aria-pressed="${h.key === RK.foe}" title="${esc(nm(h.name))}">${tile(h)}<span>${esc(nm(h.name))}</span></button>`).join("")}</div>`;
  const rows = HEROES.filter((h) => h.key !== foe.key && vsOf(h.key, foe.key) != null).sort((a, b) => vsOf(b.key, foe.key) - vsOf(a.key, foe.key));
  html += `<div class="stitle"><h2>${esc(put(t.rkVsTitle, { h: nm(foe.name), l: level }))}</h2><button class="small" data-act="link">${t.rkLink}</button></div><p class="hint">${esc(put(t.rkVsHint, { h: nm(foe.name) }))}</p>`;
  // (beyond about 7 points from even, the luck of the fights no longer explains it)
  const group = (v) => (v >= 0.57 ? "best" : v < 0.43 ? "worst" : "middle");
  let last = null;
  html += `<div class="rkvsl">`;
  rows.forEach((h, i) => {
    const v = vsOf(h.key, foe.key);
    const g = group(v);
    if (g !== last) html += `<h3 class="rkg ${g}">${esc(put(g === "best" ? t.rkBest : g === "worst" ? t.rkWorst : t.rkMiddle, { h: nm(foe.name) }))}</h3>`;
    last = g;
    const kit = kitOf(h.key);
    const color = g === "best" ? "#4be04b" : g === "worst" ? "#ff4358" : "#a89bcf";
    html += `<div class="rkv${fits(h) ? "" : " dim"}"><span class="rkr">${i + 1}</span>${tile(h)}<span class="rkn"><b>${esc(nm(h.name))}</b><span class="m">${esc(nm(h.role))}</span></span>`;
    html += `<span class="rkbar2"><i style="width:${(v * 100).toFixed(1)}%;background:${color}"></i><b>${pct(v)}</b></span>`;
    html += `<span class="rkkit">${kit.length ? kit.map(([k, q]) => `<span data-tip="card" data-key="${k}" data-q="${q}">${cardTile(CARD[k])}${q > 1 ? `<small>×${q}</small>` : ""}</span>`).join("") : `<span class="m">${t.rkNoCards}</span>`}</span>`;
    html += `<a class="small rkgo" href="${duelLink(h.key, foe.key)}" title="${esc(t.rkOpenTip)}">${t.rkOpen}</a></div>`;
  });
  html += `</div>`;
  $("vs").innerHTML = html;
}

function draw() {
  drawBar();
  drawTier();
  drawVs();
}

// ------------------------------------------------------------------ the tier list as a picture

async function tierPicture() {
  const t = X();
  const [level, sl, credits] = moment();
  const list = HEROES.filter((h) => powerOf(h.key) != null && fits(h)).sort((a, b) => powerOf(b.key) - powerOf(a.key));
  const pics = Object.fromEntries(await Promise.all(list.map(async (h) => [h.key, await picture(h.portrait)])));
  const WIDE = 1200,
    FACE = 84,
    GAP = 14,
    LEFT = 48 + 96;
  const per = Math.floor((WIDE - LEFT - 48 + GAP) / (FACE + GAP));
  const img = await paper(
    WIDE,
    3000,
    (p) => {
      p.brand(48, 70, put(t.rkImageTitle, { l: level }));
      p.text(put(t.rkMomentIs, { l: level, s: sl, c: fmtInt(credits) }), 48, 108, { size: 18, color: INK.muted, max: WIDE - 96 });
      let y = 140;
      for (const [name, , color] of TIERS) {
        const here = list.filter((h) => tierOf(powerOf(h.key))[0] === name);
        const lines = Math.max(1, Math.ceil(here.length / per));
        const h = lines * (FACE + 58) + 14;
        p.box(48, y, WIDE - 96, h, 6, INK.panel, INK.line);
        p.box(48, y, 80, h, 6, color);
        p.text(name, 88, y + h / 2 + 22, { size: 50, weight: "head", align: "center", color: "#0b0718" });
        here.forEach((x, i) => {
          const cx = LEFT + (i % per) * (FACE + GAP);
          const cy = y + 14 + Math.floor(i / per) * (FACE + 58);
          p.face(x, pics[x.key], cx, cy, FACE, 6, color, 2);
          // (a name of three words or more is a title and a name: the last word is enough)
          const words = nm(x.name).split(" ");
          p.text(words.length > 2 ? words[words.length - 1] : nm(x.name), cx + FACE / 2, cy + FACE + 21, { size: 15, weight: 650, align: "center", max: FACE + GAP - 2 });
          p.text(pct(powerOf(x.key)), cx + FACE / 2, cy + FACE + 40, { size: 14, weight: 700, align: "center", color });
        });
        y += h + 10;
      }
      const note = p.lines(t.rkNote, WIDE - 96, 15, 400, 4);
      note.forEach((line, i) => p.text(line, 48, y + 26 + i * 21, { size: 15, color: INK.dim }));
      y += 26 + note.length * 21 + 18;
      p.footer(WIDE, y + 10);
      return y + 36;
    },
    (p, H) => {
      const g = p.g;
      const sky = g.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, "#1a0f3a");
      sky.addColorStop(1, INK.bg);
      g.fillStyle = sky;
      g.fillRect(0, 0, WIDE, H);
    }
  );
  img.name = `starvault-tier-list-${S.lang === "pt" ? "nivel" : "level"}-${level}.png`;
  return img;
}

function openTierPicture() {
  const t = X(),
    s = ST();
  const dlg = $("picker");
  const ways = imageWays(note);
  dlg.innerHTML = `<div class="phead"><span class="dt">${esc(put(t.rkImageTitle, { l: moment()[0] }))}</span><span class="sp"></span><button class="small xbtn" id="pclose" aria-label="×">✕</button></div><div class="plist sbody"><div class="sprev" aria-live="polite"><span class="m">${s.drawing}</span></div></div><div class="sbtns">${ways.map((x, i) => `<button class="btn${i ? "" : " go"}" data-way="${x.k}" disabled>${s[x.k]}</button>`).join("")}</div>`;
  $("pclose").onclick = () => dlg.close();
  dlg.showModal();
  const box = dlg.querySelector(".sprev");
  tierPicture().then(
    (img) => {
      if (!box.isConnected) return;
      img.url = URL.createObjectURL(img.blob);
      dlg.addEventListener("close", () => URL.revokeObjectURL(img.url), { once: true });
      box.innerHTML = `<img src="${img.url}" alt="${esc(put(t.rkImageTitle, { l: moment()[0] }))}" width="${img.width}" height="${img.height}">`;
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

// ------------------------------------------------------------------ the buttons

const ACT = {
  at: (b) => {
    RK.at = +b.dataset.n;
    draw();
  },
  role: (b) => {
    RK.role = b.dataset.key;
    draw();
  },
  foe: (b) => {
    RK.foe = b.dataset.key;
    drawVs();
    openSection("vs");
  },
  pick: (b) => {
    RK.foe = b.dataset.key;
    drawVs();
  },
  image: () => openTierPicture(),
  link: async () => {
    const url = location.href.split("#")[0] + `#vs=${RK.foe}@${moment()[0]}`;
    try {
      await navigator.clipboard.writeText(url);
      note(X().rkLinkDone);
    } catch (e) {
      note(X().rkLinkNo);
    }
  },
};
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-act]");
  if (!b || !ACT[b.dataset.act] || b.closest("#picker")) return;
  ACT[b.dataset.act](b);
  saveRK();
});

startWiki("ranking", draw);
