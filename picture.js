// StarVault — salvos e imagens: guarda no navegador configurações da matriz e duelos, e desenha uma imagem de
// cada um para baixar, copiar ou compartilhar. Usado pelas duas páginas, depois de app.js (e de duel.js no duelo).
"use strict";

const SHARE_TEXT = {
  pt: {
    saved: "Salvos",
    share: "Compartilhar",
    savedTitle: "Salvos neste navegador",
    close: "fechar",
    saveNow: { matrix: "Salvar a matriz de agora", duel: "Salvar o duelo de agora" },
    name: "Nome",
    save: "Salvar",
    kinds: { matrix: "Matrizes", duel: "Duelos" },
    empty: { matrix: "Nenhuma matriz salva ainda.", duel: "Nenhum duelo salvo ainda." },
    onlyHere: "Fica só neste navegador: limpar os dados do site apaga os salvos.",
    open: "Abrir",
    update: "Atualizar",
    updateTip: "trocar pelo que está na tela agora",
    rename: "Renomear",
    remove: "Apagar",
    undo: "desfazer",
    didSave: "“{n}” foi salvo",
    didOpen: "“{n}” foi aberto",
    link: "Copiar link",
    linkTip: "Um endereço que abre este duelo, com as cartas, as maestrias e a estratégia dos dois",
    linkDone: "Link copiado. Quem abrir vê este mesmo duelo",
    linkEdits: "Link copiado. Ele não leva os valores base que você mudou na matriz",
    linkNo: "O navegador não deixou copiar o link",
    linkOpen: "Duelo do link aberto",
    linkOpenEdits: "Duelo do link aberto, calculado com os valores base que você mudou na matriz",
    linkBad: "Este link não tem um duelo válido",
    mLinkTip: "Um endereço que abre esta matriz, com os níveis, as cartas, as maestrias e o que está à mostra",
    mLinkDone: "Link copiado. Quem abrir vê esta mesma matriz",
    mLinkOpen: "Matriz do link aberta",
    mLinkOpenEdits: "Matriz do link aberta, calculada com os valores base que você mudou",
    mLinkBad: "Este link não tem uma matriz válida",
    didOpenEdits: "“{n}” foi aberto, e os valores base da matriz também mudaram",
    didUpdate: "“{n}” foi atualizado",
    didRemove: "“{n}” foi apagado",
    noRoom: "Não deu para salvar: o navegador bloqueou ou está sem espaço.",
    edits: "{n} valores alterados",
    edit1: "1 valor alterado",
    cardN: "{n} cartas",
    card1: "1 carta",
    shareTitle: { matrix: "Compartilhar a matriz", duel: "Compartilhar o duelo" },
    title: "Título (opcional)",
    withPlan: "mostrar a estratégia",
    copy: "Copiar imagem",
    copied: "Imagem copiada. Agora é só colar no chat.",
    noCopy: "O navegador não deixou copiar. Use Baixar.",
    download: "Baixar",
    send: "Enviar…",
    drawing: "desenhando…",
    failed: "Não deu para criar a imagem.",
    nothing: "A matriz está vazia: escolha ao menos um personagem nas linhas e um nas colunas.",
    big: "São muitas linhas. Para ler melhor num chat, deixe menos personagens ou só o ataque primário.",
    lv: "Nível",
    sk: "Habilidades nível",
    begins: "começa com {n}%",
    shieldAt: "escudo em {n}%",
    attack: "Quem ataca",
    defend: "Quem defende",
    noCards: "sem cartas",
    cards: "Cartas",
    masteries: "Maestrias",
    plan: "Estratégia",
    ready: "assim que pronta",
    and: " e ",
    or: " ou ",
    aim: "Acerto",
    aimP: "primário",
    aimA: "habilidades",
    actives: "cartas ativas ligadas",
    tower: "perto de torre aliada",
    noAbil: "só ataque primário",
    forStun: "só quando atordoa",
    fights: "{n} lutas simuladas",
    typical: "Luta típica",
    other: "Luta nº {n}",
    footer: "Ferramenta de fã, não oficial",
    vs: "VS",
    uses: "usos",
    effects: "efeitos",
    noUses: "nenhuma habilidade usada",
    noEffects: "nenhum efeito",
    cut: "{l} (cortada)",
    more: "+{n}",
    now: "agora",
    cmpCell: "cada célula mostra o valor de agora e, embaixo, a diferença para a base ({x})",
    better: "melhor que {x}",
    worse: "pior que {x}",
  },
  en: {
    saved: "Saved",
    share: "Share",
    savedTitle: "Saved in this browser",
    close: "close",
    saveNow: { matrix: "Save the current matrix", duel: "Save the current duel" },
    name: "Name",
    save: "Save",
    kinds: { matrix: "Matrices", duel: "Duels" },
    empty: { matrix: "No matrix saved yet.", duel: "No duel saved yet." },
    onlyHere: "Kept in this browser only: clearing the site's data erases what you saved.",
    open: "Open",
    update: "Update",
    updateTip: "replace it with what is on screen now",
    rename: "Rename",
    remove: "Delete",
    undo: "undo",
    didSave: "“{n}” was saved",
    didOpen: "“{n}” was opened",
    link: "Copy link",
    linkTip: "An address that opens this duel, with both fighters' cards, masteries and strategy",
    linkDone: "Link copied. Whoever opens it sees this same duel",
    linkEdits: "Link copied. It does not carry the base values you changed in the matrix",
    linkNo: "The browser did not allow copying the link",
    linkOpen: "Duel from the link opened",
    linkOpenEdits: "Duel from the link opened, calculated with the base values you changed in the matrix",
    linkBad: "This link has no valid duel",
    mLinkTip: "An address that opens this matrix, with its levels, cards, masteries and what is on show",
    mLinkDone: "Link copied. Whoever opens it sees this same matrix",
    mLinkOpen: "Matrix from the link opened",
    mLinkOpenEdits: "Matrix from the link opened, calculated with the base values you changed",
    mLinkBad: "This link has no valid matrix",
    didOpenEdits: "“{n}” was opened, and the matrix's base values changed too",
    didUpdate: "“{n}” was updated",
    didRemove: "“{n}” was deleted",
    noRoom: "Could not save: the browser blocked it or is out of space.",
    edits: "{n} changed values",
    edit1: "1 changed value",
    cardN: "{n} cards",
    card1: "1 card",
    shareTitle: { matrix: "Share the matrix", duel: "Share the duel" },
    title: "Title (optional)",
    withPlan: "show the strategy",
    copy: "Copy image",
    copied: "Image copied. Now just paste it in the chat.",
    noCopy: "The browser did not allow copying. Use Download.",
    download: "Download",
    send: "Send…",
    drawing: "drawing…",
    failed: "Could not create the image.",
    nothing: "The matrix is empty: pick at least one character in the rows and one in the columns.",
    big: "That is a lot of rows. To read it better in a chat, keep fewer characters or only the primary attack.",
    lv: "Level",
    sk: "Abilities level",
    begins: "starts with {n}%",
    shieldAt: "shield at {n}%",
    attack: "Attackers",
    defend: "Targets",
    noCards: "no cards",
    cards: "Cards",
    masteries: "Masteries",
    plan: "Strategy",
    ready: "as soon as ready",
    and: " and ",
    or: " or ",
    aim: "Chance to hit",
    aimP: "primary",
    aimA: "abilities",
    actives: "active cards on",
    tower: "near an allied tower",
    noAbil: "primary attack only",
    forStun: "only when it stuns",
    fights: "{n} fights simulated",
    typical: "Typical fight",
    other: "Fight no. {n}",
    footer: "Fan-made, unofficial tool",
    vs: "VS",
    uses: "uses",
    effects: "effects",
    noUses: "no ability used",
    noEffects: "no effects",
    cut: "{l} (cut short)",
    more: "+{n}",
    now: "now",
    cmpCell: "each cell shows the current value and, below it, the difference from the base ({x})",
    better: "better than {x}",
    worse: "worse than {x}",
  },
};const ST = () => SHARE_TEXT[S.lang];

const say = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? "");

const SITE = "diasdovini.github.io/starvault-matriz";

const editsIn = (data) => {
  const e = data.edits || {};
  return Object.keys(e.rules || {}).length + Object.values(e.heroes || {}).reduce((a, h) => a + Object.keys(h).length, 0);
};

// ------------------------------------------------------------------ drawing

const INK = { bg: "#0b0718", well: "#120b26", panel: "#171031", panel2: "#211745", panel3: "#34265f", line: "#34265f", line2: "#4f3d88", text: "#f1edff", muted: "#c5b9e6", dim: "#a89bcf", cyan: "#8ab6ff", accent2: "#a06bff", gold: "#ffc53d", green: "#4be04b" };
const font = (size, weight) => `${weight || 400} ${size}px Saira, "Segoe UI Variable Text", "Segoe UI", system-ui, -apple-system, Roboto, sans-serif`;
/** The titles' letters, narrower: the same height asks for a bigger size. */
const headFont = (size) => `600 ${size * 1.3}px Teko, "Arial Narrow", "Segoe UI", sans-serif`;

const pictures = new Map();
/** A portrait; null when it can't be used (a page opened straight from the disk can't export pictures). */
function picture(src) {
  if (location.protocol === "file:") return Promise.resolve(null);
  if (!pictures.has(src))
    pictures.set(
      src,
      new Promise((ok) => {
        const img = new Image();
        img.onload = () => ok(img);
        img.onerror = () => ok(null);
        img.src = src;
      })
    );
  return pictures.get(src);
}

/** The page's fonts, ready to draw with (a canvas doesn't wait for them by itself). */
const letters = () => (document.fonts && document.fonts.load ? Promise.all([font(16), font(16, 700), headFont(16)].map((f) => document.fonts.load(f))).catch(() => {}) : null);

/** The drawing tools over a canvas context. */
function pen(g) {
  const p = {
    g,
    wide(s, size, weight) {
      g.font = weight === "head" ? headFont(size) : font(size, weight);
      return g.measureText(s).width;
    },
    /** Text on one line (baseline at y), cut with "…" when wider than max. Returns its width. */
    text(s, x, y, o) {
      o = o || {};
      s = String(s);
      const size = o.size || 16;
      let w = p.wide(s, size, o.weight);
      if (o.max && w > o.max) {
        while (s.length > 1 && p.wide(s + "…", size, o.weight) > o.max) s = s.slice(0, -1);
        s = s.trimEnd() + "…";
        w = p.wide(s, size, o.weight);
      }
      g.fillStyle = o.color || INK.text;
      g.textAlign = o.align || "left";
      g.textBaseline = "alphabetic";
      g.fillText(s, x, y);
      return w;
    },
    /** The lines a text takes in a width; the last one allowed is cut with "…". */
    lines(s, max, size, weight, most) {
      const out = [];
      let cur = "";
      for (const word of String(s).split(/\s+/)) {
        const next = cur ? cur + " " + word : word;
        if (cur && p.wide(next, size, weight) > max) {
          out.push(cur);
          cur = word;
        } else cur = next;
      }
      if (cur) out.push(cur);
      if (most && out.length > most) {
        const last = out.slice(most - 1).join(" ");
        out.length = most - 1;
        out.push(last);
      }
      return out;
    },
    box(x, y, w, h, r, fillWith, line, thick) {
      g.beginPath();
      g.moveTo(x + r, y);
      g.arcTo(x + w, y, x + w, y + h, r);
      g.arcTo(x + w, y + h, x, y + h, r);
      g.arcTo(x, y + h, x, y, r);
      g.arcTo(x, y, x + w, y, r);
      g.closePath();
      if (fillWith) {
        g.fillStyle = fillWith;
        g.fill();
      }
      if (line) {
        g.strokeStyle = line;
        g.lineWidth = thick || 1;
        g.stroke();
      }
    },
    face(hero, img, x, y, s, r, ring, thick) {
      g.save();
      p.box(x, y, s, s, r, heroColor(hero.key));
      g.clip();
      if (img) g.drawImage(img, x, y, s, s);
      else p.text(initials(nm(hero.name)), x + s / 2, y + s / 2 + s * 0.14, { size: s * 0.4, weight: 700, align: "center", color: "#fff" });
      g.restore();
      if (ring) p.box(x, y, s, s, r, null, ring, thick || 3);
    },
    /** Small labels one after the other, wrapped to the width. Returns the y below them. */
    chips(list, x, y, max, size) {
      size = size || 15;
      const h = size + 13;
      let cx = x;
      for (const [label, color] of list) {
        const w = Math.min(p.wide(label, size, 600) + 20, max);
        if (cx > x && cx + w > x + max) {
          cx = x;
          y += h + 6;
        }
        g.globalAlpha = 0.16;
        p.box(cx, y, w, h, 8, color);
        g.globalAlpha = 1;
        p.box(cx, y, w, h, 8, null, color);
        p.text(label, cx + 10, y + h / 2 + size * 0.36, { size, weight: 600, color: INK.text, max: w - 20 });
        cx += w + 6;
      }
      return y + (list.length ? h : 0);
    },
    label(s, x, y, color) {
      p.text(s, x, y, { size: 15, weight: 650, color: color || INK.dim });
    },
    brand(x, y, what) {
      const w = p.text("STARVAULT", x, y, { size: 27, weight: "head" });
      g.fillStyle = INK.line2;
      g.fillRect(x + w + 14, y - 20, 1, 24);
      p.text(what, x + w + 28, y, { size: 27, weight: "head", color: INK.accent2 });
    },
    footer(W, y) {
      p.text(SITE, 48, y, { size: 16, weight: 600, color: INK.cyan });
      p.text(ST().footer, W - 48, y, { size: 15, color: INK.dim, align: "right" });
    },
  };
  return p;
}

/** A picture of width W whose height is known only after it is drawn: `paint(p)` draws on a clear sheet and returns
 *  the height, `back(p, H)` then paints what goes behind it. Sharper on purpose (2×), within what phones accept. */
async function paper(W, tallest, paint, back) {
  await letters();
  const scale = Math.min(2, Math.sqrt(15e6 / (W * tallest)));
  const make = (h) => {
    const c = document.createElement("canvas");
    c.width = Math.round(W * scale);
    c.height = Math.round(h * scale);
    const g = c.getContext("2d");
    g.scale(scale, scale);
    g.imageSmoothingQuality = "high";
    return [c, g];
  };
  const [front, g1] = make(tallest);
  const H = Math.min(Math.ceil(paint(pen(g1))), tallest);
  const [out, g2] = make(H);
  g2.fillStyle = INK.bg;
  g2.fillRect(0, 0, W, H);
  back(pen(g2), H);
  g2.setTransform(1, 0, 0, 1, 0, 0);
  g2.drawImage(front, 0, 0);
  const blob = await new Promise((ok) => out.toBlob(ok, "image/png"));
  if (!blob) throw new Error("no image");
  return { blob, width: out.width, height: out.height };
}

/** What this browser can do with a finished picture ({blob, url, name}), the handiest first; `tell` shows a line. */
function imageWays(tell) {
  const file = (img) => new File([img.blob], img.name, { type: img.blob.type });
  const canCopy = !!(navigator.clipboard && navigator.clipboard.write && window.ClipboardItem);
  const canSend = !!(navigator.canShare && matchMedia("(pointer: coarse)").matches && navigator.canShare({ files: [new File([""], "a.png", { type: "image/png" })] }));
  const send = async (img) => {
    try {
      await navigator.share({ files: [file(img)] });
    } catch (e) {
      // closed without sending: nothing to say
    }
  };
  const copy = async (img) => {
    try {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": img.blob })]);
      tell(ST().copied);
    } catch (e) {
      tell(ST().noCopy);
    }
  };
  const download = (img) => {
    const a = document.createElement("a");
    a.href = img.url;
    a.download = img.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };
  return [canSend && { k: "send", run: send }, canCopy && { k: "copy", run: copy }, { k: "download", run: download }].filter(Boolean);
}

/** Plain text of a piece of the page's HTML. */
const plain = (html) => html.replace(/<[^>]*>/g, "").replace(/&(amp|lt|gt|quot);/g, (_, k) => ({ amp: "&", lt: "<", gt: ">", quot: '"' })[k]);

function glow(g, x, y, r, color, alpha) {
  const c = g.createRadialGradient(x, y, 0, x, y, r);
  c.addColorStop(0, color);
  c.addColorStop(1, "transparent");
  g.globalAlpha = alpha;
  g.fillStyle = c;
  g.fillRect(x - r, y - r, 2 * r, 2 * r);
  g.globalAlpha = 1;
}

// ------------------------------------------------------------------ the picture of a duel

async function duelPicture(o) {
  const t = ST(),
    x = X();
  const W = 1200,
    M = 48;
  const heroes = DS.sides.map((s) => HERO[s.hero]);
  const faces = await Promise.all(heroes.map((h) => picture(h.portrait)));
  const names = sideNames();
  const odds = oddsOf(names);
  const r = REP;
  const ready = DS.sides.map((s) => prepare(specOf(s), LIVE(), []));

  const paint = (p) => {
    const g = p.g;
    p.brand(M, 56, x.brand);
    // (where it starts, and where the fight on the picture ends up)
    const last = r.gap[r.gap.length - 1][1];
    const facts = [`${fmtNum(DS.dist, 0)} m${Math.abs(last - DS.dist) < 0.5 ? "" : ` → ${fmtNum(last, last < 10 ? 1 : 0)} m`}`, DS.abil ? null : t.noAbil, FIGHTS.count > 1 ? say(t.fights, { n: FIGHTS.count }) : null].filter(Boolean).join("  ·  ");
    p.text(facts, W - M, 55, { size: 17, color: INK.muted, align: "right" });
    let y = 92;
    if (o.title) {
      p.text(o.title, W / 2, y + 36, { size: 38, weight: "head", align: "center", max: W - 2 * M });
      y += 64;
    }
    // the two faces, looking at each other
    const F = 196;
    for (const i of [0, 1]) {
      const s = DS.sides[i];
      const left = i === 0;
      p.face(heroes[i], faces[i], left ? M : W - M - F, y, F, 28, SIDE_HEX[i], 5);
      const tx = left ? M + F + 26 : W - M - F - 26;
      const align = left ? "left" : "right";
      const max = 246;
      let size = 38;
      while (size > 27 && p.wide(names[i], size, 800) > max) size--;
      const lines = p.lines(names[i], max, size, 800, 2);
      let ty = y + 76 - (lines.length - 1) * 22;
      for (const l of lines) {
        p.text(l, tx, ty, { size, weight: 800, align, max });
        ty += size * 1.12;
      }
      if (!HERO[s.hero].structure) p.text(HERO[s.hero].by === "minute" ? put(X().minuteOf, { n: s.level }) : `${t.lv} ${s.level}`, tx, ty + 4, { size: 20, weight: 700, color: SIDE_HEX[i], align });
      if (!unitOf(HERO[s.hero])) p.text(`${t.sk} ${s.sl}`, tx, ty + 30, { size: 17, color: INK.muted, align, max });
      if (s.hp !== 100) p.text(say(t.begins, { n: s.hp }), tx, ty + 54, { size: 16, color: INK.gold, align, max });
    }
    p.box(W / 2 - 37, y + F / 2 - 37, 74, 74, 37, INK.panel, INK.line2, 2);
    p.text(t.vs, W / 2, y + F / 2 + 10, { size: 28, weight: 800, align: "center", color: INK.gold });
    y += F + 30;
    // who usually wins
    p.text(`${odds.show(odds.pc[0])}%`, M, y + 50, { size: 58, weight: 800, color: SIDE_HEX[0] });
    p.text(`${odds.show(odds.pc[1])}%`, W - M, y + 50, { size: 58, weight: 800, color: SIDE_HEX[1], align: "right" });
    p.text(odds.text, W / 2, y + 44, { size: 34, weight: "head", align: "center", color: odds.color, max: 700 });
    y += 70;
    g.save();
    p.box(M, y, W - 2 * M, 26, 13, INK.panel3);
    g.clip();
    let bx = M;
    for (const k of [0, 2, 1]) {
      const w = ((W - 2 * M) * odds.pc[k]) / 100;
      g.fillStyle = k === 2 ? INK.line2 : SIDE_HEX[k];
      g.fillRect(bx, y, w, 26);
      bx += w;
    }
    g.restore();
    y += 26;
    const times = FIGHTS.count > 1 ? odds.times.join("  ·  ") : "";
    if (times) {
      p.text(times, W / 2, y + 30, { size: 17, color: INK.muted, align: "center", max: W - 2 * M });
      y += 34;
    }
    y += 22;
    // the fight shown on the page
    const CH = 284;
    const chartTop = y;
    p.label(FIGHTS.count < 2 || SEED === FIGHTS.typical ? t.typical : say(t.other, { n: SEED }), M + 22, y + 32);
    const banner = r.winner != null ? put(x.wins, { name: names[r.winner], t: fmtNum(r.time, 1) }) : put(r.both ? x.both : x.draw, { t: fmtNum(r.time, r.both ? 1 : 0) });
    p.text(banner, W - M - 22, y + 33, { size: 17, weight: 600, align: "right", color: r.winner != null ? SIDE_HEX[r.winner] : INK.gold });
    fightChart(p, r, M + 76, y + 52, W - 2 * M - 100, CH - 88);
    // under it, on the same clock: what each one used, and the states and effects on them
    y += CH;
    if (r.bands.length || r.events.some((e) => e.use)) for (const i of [0, 1]) y = fightBars(p, r, i, names[i], M + 76, y, W - 2 * M - 100);
    g.globalCompositeOperation = "destination-over";
    p.box(M, chartTop, W - 2 * M, y + 6 - chartTop, 18, INK.panel, INK.line);
    g.globalCompositeOperation = "source-over";
    y += 22;
    // each side: numbers of this fight, aim, cards, masteries, strategy
    const cw = (W - 2 * M - 16) / 2;
    const sides = [0, 1].map((i) => {
      const X0 = M + i * (cw + 16);
      return [X0, sideDetails(p, i, X0 + 22, y + 24, cw - 44, o, ready)];
    });
    const bottom = Math.max(...sides.map((s) => s[1])) + 22;
    g.globalCompositeOperation = "destination-over";
    sides.forEach(([X0], i) => {
      g.fillStyle = SIDE_HEX[i];
      g.fillRect(X0 + 18, y, cw - 36, 3);
      p.box(X0, y, cw, bottom - y, 18, INK.panel, INK.line);
    });
    g.globalCompositeOperation = "source-over";
    y = bottom + 40;
    p.footer(W, y);
    return y + 28;
  };
  const back = (p) => {
    const g = p.g;
    glow(g, 60, 220, 620, SIDE_HEX[0], 0.3);
    glow(g, W - 60, 220, 620, SIDE_HEX[1], 0.3);
  };
  const out = await paper(W, 3300, paint, back);
  out.name = `starvault-${S.lang === "pt" ? "duelo" : "duel"}-${DS.sides.map((s) => s.hero).join("-x-")}.png`;
  return out;
}

/** Health + shield of both fighters, second by second. */
function fightChart(p, r, x0, y0, w, h) {
  const g = p.g;
  const end = Math.max(r.time, 1);
  const top = Math.max(r.maxPool[0], r.maxPool[1], 1);
  const px = (t) => x0 + (t / end) * w;
  const py = (v) => y0 + (1 - v / top) * h;
  const ys = niceStep(top, 4);
  for (let v = 0; v <= top + 1e-6; v += ys) {
    g.fillStyle = "#ffffff14";
    g.fillRect(x0, py(v), w, 1);
    p.text(top >= 10000 && v > 0 ? fmtNum(v / 1000, 1) + "k" : fmtInt(v), x0 - 10, py(v) + 5, { size: 14, color: INK.dim, align: "right" });
  }
  const xs = niceStep(end, 8);
  for (let v = 0; v <= end + 1e-6; v += xs) p.text(fmtNum(v, 1) + " s", px(v), y0 + h + 24, { size: 14, color: INK.dim, align: "center" });
  for (const i of [0, 1]) {
    const ser = r.series[i];
    const path = () => {
      g.beginPath();
      ser.forEach(([t, v], k) => {
        if (k) g.lineTo(px(t), py(ser[k - 1][1]));
        if (k) g.lineTo(px(t), py(v));
        else g.moveTo(px(t), py(v));
      });
    };
    path();
    g.lineTo(px(end), py(0));
    g.lineTo(px(0), py(0));
    g.closePath();
    const c = g.createLinearGradient(0, y0, 0, y0 + h);
    c.addColorStop(0, SIDE_HEX[i] + "44");
    c.addColorStop(1, SIDE_HEX[i] + "05");
    g.fillStyle = c;
    g.fill();
    path();
    g.strokeStyle = SIDE_HEX[i];
    g.lineWidth = 3.5;
    g.lineJoin = "round";
    g.stroke();
  }
  // a dot where each ability went out
  for (const e of r.events) {
    if (!e.use) continue;
    g.beginPath();
    g.arc(px(e.t), py(Math.min(seriesAt(r.series[e.side], e.t), top)), 5.5, 0, 7);
    g.fillStyle = INK.text;
    g.fill();
    g.strokeStyle = SIDE_HEX[e.side];
    g.lineWidth = 3;
    g.stroke();
  }
}

/** Bars on a clock, in as few rows as they fit: { from, to, label, color }. A label that doesn't fit inside its bar
 *  goes beside it; with no room left in the rows allowed, first the label is dropped, then the bar is counted as left
 *  out. Returns [placed bars with their row, rows used, how many were left out]. */
function packBars(p, bars, px, right, most) {
  const rows = [];
  const placed = [];
  let out = 0;
  const free = (a, b) => {
    for (let k = 0; k < most; k++) if (!rows[k] || rows[k].every(([c, d]) => b <= c || a >= d)) return k;
    return -1;
  };
  for (const b of bars) {
    const x = px(b.from);
    const w = Math.max(px(b.to) - x, 6);
    const tw = p.wide(b.label, 13, 600);
    const inside = tw + 12 <= w;
    // beside the bar: to the right, or to the left near the end of the fight
    const after = x + w + 5 + tw <= right;
    const tries = inside ? [["in", x, x + w]] : after ? [["after", x, x + w + 5 + tw]] : [["before", x - 5 - tw, x + w]];
    tries.push(["none", x, x + w]);
    const hit = tries.map(([where, a, z]) => [where, a, z, free(a - 3, z + 3)]).find((q) => q[3] >= 0 && q[1] >= px(0) - 1);
    if (!hit) {
      out++;
      continue;
    }
    const [where, a, z, row] = hit;
    (rows[row] = rows[row] || []).push([a - 3, z + 3]);
    placed.push(Object.assign({ x, w, where, row }, b));
  }
  return [placed, Math.max(rows.length, 1), out];
}

/** What fighter i used and what was on them, under the chart and on its clock. Returns the y where it ends. */
function fightBars(p, r, i, name, x0, y, w) {
  const t = ST();
  const g = p.g;
  const end = Math.max(r.time, 1);
  const px = (v) => x0 + (Math.min(v, end) / end) * w;
  const RH = 25;
  const colorOf = (key) => (key[0] === "c" ? KIND_COLOR.active : SLOT_HEX[+key.slice(1) + 1]);
  const uses = r.events.filter((e) => e.use && e.side === i).map((e) => ({ from: e.t, to: e.use.to, name: e.use.label, label: e.use.off ? say(t.cut, { l: e.use.label }) : e.use.label, color: colorOf(e.use.key) }));
  // the same effect renewed before it ended is one bar, and so are two effects of one ability that last the same;
  // what an ability does to its own user while it is in use is already the bar of that use
  const same = (a, b) => Math.abs(a - b) < 0.05;
  const twin = (b, o) => !b.st && !o.st && o !== b && same(b.from, o.from) && same(b.to, o.to) && o.label.startsWith(b.label + " (");
  const inUse = (b) => !b.st && uses.some((u) => u.name === b.label && u.from <= b.from + 0.05 && u.to >= b.to - 0.05);
  const fx = [];
  for (const b of r.bands.filter((b, _, all) => b.side === i && b.to > b.from && !inUse(b) && !all.some((o) => o.side === i && twin(b, o))).sort((a, b) => a.from - b.from)) {
    const last = fx.filter((f) => f.label === b.label && f.to >= b.from - 1e-6).pop();
    if (last) last.to = Math.max(last.to, b.to);
    else fx.push({ from: b.from, to: b.to, label: b.label, color: b.st ? STATE_HEX[b.st] : INK.accent2 });
  }
  p.label(name, x0, y + 16, SIDE_HEX[i]);
  y += 26;
  for (const [label, none, bars, most] of [
    [t.uses, t.noUses, uses, 5],
    [t.effects, t.noEffects, fx, 7],
  ]) {
    const [placed, n, out] = packBars(p, bars, px, x0 + w, most);
    const h = n * RH + 5;
    p.box(x0, y, w, h, 8, INK.well, INK.line);
    const xs = niceStep(end, 8);
    g.fillStyle = "#ffffff0d";
    for (let v = xs; v < end - 1e-6; v += xs) g.fillRect(px(v), y + 1, 1, h - 2);
    p.text(label, x0 - 10, y + 19, { size: 13, color: INK.dim, align: "right", max: 64 });
    if (out) p.text(say(t.more, { n: out }), x0 + w + 4, y + 19, { size: 12, color: INK.dim, max: 20 });
    if (!bars.length) p.text(none, x0 + 10, y + 19, { size: 13, color: INK.dim });
    for (const b of placed) {
      const by = y + 3 + b.row * RH;
      const bw = Math.min(b.w, x0 + w - b.x);
      p.box(b.x, by + 1, bw, RH - 4, Math.min(5, bw / 2), b.color + (b.where === "in" ? "4d" : "b3"), b.color);
      if (b.where === "in") p.text(b.label, b.x + 6, by + 16, { size: 13, weight: 600, max: bw - 8 });
      else if (b.where === "after") p.text(b.label, b.x + b.w + 5, by + 16, { size: 13, weight: 600, color: b.color });
      else if (b.where === "before") p.text(b.label, b.x - 5, by + 16, { size: 13, weight: 600, color: b.color, align: "right" });
    }
    y += h + 6;
  }
  return y + 6;
}

/** The lower half of a side: returns the y where it ends. */
function sideDetails(p, i, x, y, w, o, ready) {
  const t = ST(),
    k = X();
  const s = DS.sides[i];
  const r = REP;
  const hero = HERO[s.hero];
  const left = r.series[i].length ? r.series[i][r.series[i].length - 1][1] : 0;
  const nums = [
    [k.dealt, fmtInt(r.dealt[i]), SIDE_HEX[i]],
    [k.healed, fmtInt(r.sources[i].reduce((a, z) => a + z.heal, 0)), INK.green],
    [k.left, fmtInt(left), left > 0.5 ? INK.green : "#f05078"],
  ];
  nums.forEach(([label, v, color], n) => {
    const nx = x + (n * w) / 3;
    p.text(label.toUpperCase(), nx, y + 12, { size: 12, weight: 600, color: INK.dim, max: w / 3 - 8 });
    p.text(v, nx, y + 44, { size: 28, weight: 800, color });
  });
  y += 78;
  const line = (label, text) => {
    p.label(label, x, y);
    for (const l of p.lines(text, w, 16, 400, 3)) {
      y += 23;
      p.text(l, x, y, { size: 16, color: INK.text, max: w });
    }
    y += 32;
  };
  // a tower or the core: its aim and the creep wave, nothing else
  if (hero.structure) {
    if (hero.rows.length) line(t.aim, `${k.aimTower} ${s.acc.p}%` + (s.creeps > 0 ? `  ·  ${k.creeps} ${s.creeps} s` : ""));
    return y;
  }
  if (hero.npc) {
    line(t.aim, `${k.aimUnit} ${s.acc.p}%`);
    return y;
  }
  if (s.ai && t.aiNames) line(t.aiLevel, `${t.whoWays[1]}: ${t.aiNames[s.ai - 1]}`);
  else line(t.aim, `${t.aimP} ${s.acc.p}%  ·  ${t.aimA} ${s.acc.a}%`);
  // the forms of the primary attack, when more than the usual one is used
  const forms = ready[i].forms.filter((f) => f.weight > 0 || f.first);
  if (forms.length > 1 || forms.some((f) => f !== ready[i].forms[0])) line(k.primary, forms.map((f) => `${nm(f.name)} ${f.weight > 0 ? f.weight + "%" : `(${t.forStun})`}`).join("  ·  "));
  p.label(t.cards, x, y);
  if (s.cards.length) y = p.chips(s.cards.map(([c, q]) => [nm(CARD[c].name) + (q > 1 ? ` ×${q}` : ""), KIND_COLOR[CARD[c].kind]]), x, y + 10, w) + 32;
  else {
    p.text(t.noCards, x, y + 23, { size: 16, color: INK.muted });
    y += 55;
  }
  const picked = s.mast.map((m, tier) => (m != null && s.level >= 5 * (tier + 1) && hero.masteries[tier] ? nm(hero.masteries[tier][m].name) : null)).filter(Boolean);
  if (picked.length) line(t.masteries, picked.join("  ·  "));
  if (o.plan && DS.abil) {
    const uses = s.plan.filter((u) => u.on && (kitOfKey(s, u.key) || { acts: [] }).acts.length);
    if (uses.length) {
      p.label(t.plan, x, y);
      y += 6;
      uses.forEach((u, n) => {
        const card = u.key[0] === "c";
        const name = card ? nm(CARD[u.key.slice(2)].name) : nm(kitOfKey(s, u.key).name);
        const color = card ? KIND_COLOR.active : SLOT_HEX[+u.key.slice(1) + 1];
        y += 25;
        p.text(`${n + 1}`, x, y, { size: 15, weight: 700, color: INK.dim });
        p.text(name, x + 20, y, { size: 17, weight: 700, color, max: w - 20 });
        const when = u.when.length ? `${k.when} ` + u.when.map((gr) => gr.map((c) => plain(condHtml(i, u.key, c, false))).join(t.and)).join(t.or) : t.ready;
        for (const l of p.lines(when, w - 20, 15, 400, 3)) {
          y += 20;
          p.text(l, x + 20, y, { size: 15, color: INK.muted, max: w - 20 });
        }
        y += 4;
      });
    }
  }
  return y;
}

// ------------------------------------------------------------------ the picture of the matrix

async function matrixPicture(o) {
  const t = ST(),
    k = T();
  const { lines: rows, cols: heads, info, hint } = matrixModel();
  if (!rows.length || !heads.length) return { empty: true };
  const M = 40,
    nameW = 262,
    avgW = 66,
    gap = 3;
  // few columns get wider cells, so that the picture keeps its proportions
  const cell = clamp(Math.floor((1000 - 2 * M - nameW - avgW) / heads.length) - gap, 50, 120);
  const rowH = 40;
  const gridW = nameW + heads.length * (cell + gap) + avgW;
  const W = Math.max(gridW + 2 * M, 1000);
  const x0 = Math.round((W - gridW) / 2);
  const heroes = new Set([...heads.map((c) => c.tgt), ...rows.map((r) => r.hero)]);
  const faces = new Map(await Promise.all([...heroes].map(async (h) => [h, await picture(h.portrait)])));
  // the page's colour names, as the picture needs them
  const solid = (c) => ({ "var(--panel2)": INK.panel2, "var(--text)": INK.text })[c] || c;

  const paint = (p) => {
    const g = p.g;
    p.brand(M, 52, k.brand);
    p.text([`${t.sk} ${S.sl}`, `${fmtNum(S.dist, 0)} m`].join("  ·  "), W - M, 51, { size: 17, color: INK.muted, align: "right" });
    let y = 80;
    p.text(o.title || k.views[curView()], M, y + 34, { size: 38, weight: "head", max: W - 2 * M });
    y += 48;
    // comparing the whole matrix: the colours say what got better, not what kills faster
    const both = info && rows[0].kind === "both" && heads.every((h) => !h.tag);
    const base = info ? letter(info.ref) : "";
    const what = both ? say(t.cmpCell, { x: base }) : hint.split(" · ")[0];
    for (const l of p.lines((o.title ? k.views[curView()] + ": " : "") + what, W - 2 * M, 16, 400, 2)) {
      y += 22;
      p.text(l, M, y, { size: 16, color: INK.muted, max: W - 2 * M });
    }
    y += 22;
    // the two sides' settings
    const cw = (W - 2 * M - 14) / 2;
    const side = (i) => {
      const [title, level, share, cards, act, hide] = i ? [t.defend, S.lt, S.hp, S.tc, S.tAct, S.hideCols] : [t.attack, S.la, S.ahp, S.ac, S.aAct, S.hideRows];
      const X0 = M + i * (cw + 14),
        x = X0 + 18,
        w = cw - 36;
      const color = i ? "#f05078" : INK.cyan;
      let yy = y + 32;
      const tw = p.text(title, x, yy, { size: 19, weight: 700, color });
      p.text([`${t.lv} ${level}`, share !== 100 ? say(t.shieldAt, { n: share }) : null].filter(Boolean).join("  ·  "), x + tw + 14, yy, { size: 17, weight: 600, max: w - tw - 14 });
      yy += 14;
      if (cards.length) yy = p.chips(cards.map(([c, q]) => [nm(CARD[c].name) + (q > 1 ? ` ×${q}` : ""), KIND_COLOR[CARD[c].kind]]), x, yy, w, 14);
      else {
        yy += 18;
        p.text(t.noCards, x, yy, { size: 15, color: INK.dim });
      }
      const extra = [act && cards.some(([c]) => CARD[c].kind === "active") ? t.actives : null, i && S.tower ? t.tower : null].filter(Boolean);
      const level5 = (n) => level >= 5 * (n + 1);
      const mast = D.heroes
        .filter((h) => !hide.includes(h.key))
        .map((h) => [h, (S.mast[h.key] || []).map((m, n) => (m != null && level5(n) && h.masteries[n] ? nm(h.masteries[n][m].name) : null)).filter(Boolean)])
        .filter(([, list]) => list.length)
        .map(([h, list]) => `${nm(h.name)} (${list.join(", ")})`);
      if (mast.length) extra.push(`${t.masteries}: ${mast.join("; ")}`);
      if (extra.length)
        for (const l of p.lines(extra.join(" · "), w, 14, 400, 3)) {
          yy += 21;
          p.text(l, x, yy, { size: 14, color: INK.muted, max: w });
        }
      return yy + 16;
    };
    const bottom = Math.max(side(0), side(1));
    g.globalCompositeOperation = "destination-over";
    for (const i of [0, 1]) p.box(M + i * (cw + 14), y, cw, bottom - y, 14, INK.panel, INK.line);
    g.globalCompositeOperation = "source-over";
    y = bottom + 14;
    // what is compared
    if (info) {
      const { list, ref, same } = info;
      const all = list.map((c, n) => [letter(n), describe(c, n === ref ? null : list[ref])]);
      if (same < 0) all.push([t.now, describe(snapshot(), list[ref])]);
      for (const [name, text] of all) {
        const tw = p.text(name, M, y + 18, { size: 16, weight: 800, color: INK.gold });
        const ls = p.lines(text, W - 2 * M - tw - 14, 15, 400, 2);
        ls.forEach((l, n) => p.text(l, M + tw + 14, y + 18 + n * 20, { size: 15, color: INK.muted, max: W - 2 * M - tw - 14 }));
        y += 6 + ls.length * 20;
      }
      y += 12;
    }
    const n = editsIn(S);
    if (n) {
      p.text(n === 1 ? t.edit1 : say(t.edits, { n }), M, y + 18, { size: 15, weight: 600, color: INK.gold });
      y += 28;
    }
    // the scale
    const [fast, slow] = both ? [say(t.better, { x: base }), say(t.worse, { x: base })] : [k.fast, k.slow];
    const lw = p.wide(fast, 15),
      sw = p.wide(slow, 15);
    const lx = x0 + gridW - (lw + sw + 180);
    p.text(fast, lx, y + 20, { size: 15, color: INK.muted });
    const scale = g.createLinearGradient(lx + lw + 10, 0, lx + lw + 170, 0);
    scaleColors().forEach((c, q) => scale.addColorStop(q / 2, c));
    p.box(lx + lw + 10, y + 9, 160, 12, 6, scale);
    p.text(slow, lx + lw + 180, y + 20, { size: 15, color: INK.muted });
    y += 38;
    // the columns
    const tile = Math.min(cell, 60);
    const marked = heads.some((h) => h.tag);
    heads.forEach((h, j) => {
      const cx = x0 + nameW + j * (cell + gap) + cell / 2;
      const face = h.kind !== "delta";
      if (face) p.face(h.tgt, faces.get(h.tgt), cx - tile / 2, y, tile, 10);
      else p.text("Δ", cx, y + tile / 2 + 9, { size: 26, weight: 800, align: "center", color: INK.gold });
      if (h.tag && face) p.text(h.tag.text, cx, y + tile + 18, { size: 14, weight: 700, align: "center", color: INK.gold, max: cell });
    });
    const avgX = x0 + nameW + heads.length * (cell + gap) + avgW / 2;
    p.text(k.attacks, x0 + nameW - 10, y + tile - 6, { size: 14, color: INK.dim, align: "right" });
    // in the damage views the page's averages are of hits: without its note they would mislead
    const averages = curView() !== "damage" && curView() !== "share";
    const hasAvg = averages && rows.some((r) => r.avg);
    if (hasAvg) p.text(k.avg, avgX, y + tile - 6, { size: 14, color: INK.dim, align: "center", max: avgW });
    y += tile + (marked ? 26 : 8);
    // the rows
    rows.forEach((line, i) => {
      const color = SLOT_HEX[line.row.slot];
      if (line.first && i) y += 8;
      g.fillStyle = color;
      g.fillRect(x0, y + 1, 3, rowH - 2);
      if (line.first) p.face(line.hero, faces.get(line.hero), x0 + 9, y + 1, rowH - 2, 9);
      const badge = !line.sub;
      const tag = line.tag;
      const tagW = tag ? p.wide(tag.text, 14, 700) + 10 : 0;
      let nx = x0 + 9 + rowH + 6;
      if (badge) {
        p.box(nx, y + 9, 22, 22, 6, color + "22", color);
        p.text(SLOT_TAG[line.row.slot], nx + 11, y + 25, { size: 14, weight: 700, align: "center", color });
      }
      nx += 30;
      const room = x0 + nameW - 8 - nx - tagW;
      const label = line.sub ? line.what : nm(line.row.name);
      const ls = p.lines(label, room, badge ? 15 : 12, badge ? 600 : 400, 2);
      ls.forEach((l, q) => p.text(l, nx, y + 25 + (q - (ls.length - 1) / 2) * 16, { size: badge ? 15 : 12, weight: badge ? 600 : 400, color: badge ? color : INK.muted, max: room }));
      if (tag) p.text(tag.text, x0 + nameW - 8, y + 25, { size: 14, weight: 700, align: "right", color: INK.gold });
      line.cells.forEach((c, j) => {
        const fg = solid(ink(c.bg));
        const cx = x0 + nameW + j * (cell + gap);
        p.box(cx, y + 1, cell, rowH - 2, 7, solid(c.bg));
        p.text(c.txt, cx + cell / 2, y + (c.sub ? 19 : 26), { size: c.sub ? 15 : 17, weight: 700, align: "center", color: fg, max: cell - 4 });
        if (c.sub) p.text(c.sub, cx + cell / 2, y + 33, { size: 12, weight: 600, align: "center", color: fg, max: cell - 4 });
        if (c.mark) p.text(c.mark, cx + cell - 4, y + 12, { size: 10, weight: 700, align: "right", color: fg });
      });
      if (hasAvg) p.text(line.avg, avgX, y + 26, { size: 15, color: INK.muted, align: "center", max: avgW - 4 });
      y += rowH + gap;
    });
    if (averages && heads.some((c) => c.avg)) {
      y += 6;
      p.text(k.avg, x0 + nameW - 10, y + 18, { size: 14, color: INK.dim, align: "right" });
      heads.forEach((c, j) => p.text(c.avg, x0 + nameW + j * (cell + gap) + cell / 2, y + 18, { size: 14, color: INK.muted, align: "center", max: cell }));
      y += 24;
    }
    y += 40;
    p.footer(W, y);
    return y + 28;
  };
  const back = (p) => {
    glow(p.g, W * 0.2, -60, 620, "#6c5ce7", 0.28);
    glow(p.g, W * 0.85, -60, 520, INK.cyan, 0.16);
  };
  const out = await paper(W, 1100 + rows.length * (rowH + gap + 8), paint, back);
  out.name = `starvault-${S.lang === "pt" ? "matriz" : "matrix"}-${S.la}-${S.lt}.png`;
  out.many = rows.length > 26;
  return out;
}
