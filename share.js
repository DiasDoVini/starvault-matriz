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
    now: "now",
    cmpCell: "each cell shows the current value and, below it, the difference from the base ({x})",
    better: "better than {x}",
    worse: "worse than {x}",
  },
};
const ST = () => SHARE_TEXT[S.lang];
const say = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? "");
const KIND = $("mx") ? "matrix" : "duel";
const PAGE_OF = { matrix: "index.html", duel: "duel.html" };
const SITE = "diasdovini.github.io/starvault-matriz";
const copyOf = (o) => JSON.parse(JSON.stringify(o));

// ------------------------------------------------------------------ what is on screen, and putting it back

const MATRIX_KEYS = CFG_KEYS.concat(["view", "slots", "hideRows", "hideCols", "cmp"]);
const DUEL_KEYS = ["sides", "dist", "maxTime", "abil", "rules", "v"];

function capture() {
  if (KIND === "matrix") return copyOf(Object.fromEntries(MATRIX_KEYS.map((k) => [k, S[k]])));
  // a duel also needs the base values changed in the matrix: they are part of its numbers
  return copyOf(Object.assign(Object.fromEntries(DUEL_KEYS.map((k) => [k, DS[k]])), { edits: S.edits }));
}

function putBack(data) {
  data = copyOf(data);
  if (KIND === "matrix") {
    const known = (list) => (Array.isArray(list) ? list.filter(([k]) => CARD[k]) : []);
    for (const k of MATRIX_KEYS) S[k] = k in data ? data[k] : copyOf(DEFAULTS[k]);
    for (const x of [S, ...((S.cmp && S.cmp.list) || [])]) {
      x.ac = known(x.ac);
      x.tc = known(x.tc);
    }
    save();
    applyEdits();
    badge();
    rerender();
    return;
  }
  S.edits = data.edits || {};
  delete data.edits;
  save();
  plainValues();
  localStorage.setItem("sv_duel", JSON.stringify(Object.assign({}, DS, data)));
  loadDuel();
  duelTexts();
  drawSettings();
  refresh();
}

const editsIn = (data) => {
  const e = data.edits || {};
  return Object.keys(e.rules || {}).length + Object.values(e.heroes || {}).reduce((a, h) => a + Object.keys(h).length, 0);
};

/** A name for what is on screen, used when the person gives none. */
function usualName() {
  if (KIND === "duel") return sideNames().join(" × ") + ` · ${ST().lv.toLowerCase()} ${DS.sides.map((s) => s.level).join(" × ")}`;
  const only = (key) => {
    const list = D.heroes.filter((h) => !S[key].includes(h.key));
    return list.length && list.length <= 3 ? list.map((h) => nm(h.name)).join(", ") : null;
  };
  const who = [only("hideRows"), only("hideCols")];
  const heroes = who[0] || who[1] ? `${who[0] || T().all} » ${who[1] || T().all} · ` : "";
  return `${heroes}${T().views[curView()]} · ${ST().lv.toLowerCase()} ${S.la} » ${S.lt}`;
}

// ------------------------------------------------------------------ the saved list

function readSaved() {
  try {
    const x = JSON.parse(localStorage.getItem("sv_saved") || "{}");
    return Array.isArray(x.list) ? x.list.filter((e) => e && e.id && PAGE_OF[e.kind] && e.data) : [];
  } catch (e) {
    return [];
  }
}
function writeSaved(list) {
  try {
    localStorage.setItem("sv_saved", JSON.stringify({ v: 1, list }));
    return true;
  } catch (e) {
    toast(ST().noRoom);
    return false;
  }
}

function makeEntry(name) {
  const e = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), kind: KIND, name: (name || "").trim().slice(0, 80) || usualName(), at: Date.now(), data: capture() };
  if (KIND === "duel" && FIGHTS) e.odds = FIGHTS.wins.map((w) => Math.round((w / FIGHTS.count) * 100));
  return e;
}

/** Opens a saved entry; what was on screen comes back with "undo". */
function openEntry(e) {
  if (e.kind !== KIND) {
    sessionStorage.setItem("sv_open", e.id);
    location.href = PAGE_OF[e.kind];
    return;
  }
  const before = capture();
  const other = KIND === "duel" && JSON.stringify(before.edits) !== JSON.stringify(e.data.edits || {});
  putBack(e.data);
  if (WINDOW.open) WINDOW.close();
  toast(say(other ? ST().didOpenEdits : ST().didOpen, { n: e.name }), () => putBack(before));
}

/** A line at the bottom of the screen, with an optional way back. */
let toastTimer = 0;
function toast(text, undo) {
  document.querySelectorAll(".toast").forEach((x) => x.remove());
  clearTimeout(toastTimer);
  const el = document.createElement("div");
  el.className = "toast";
  el.setAttribute("role", "status");
  const span = document.createElement("span");
  span.textContent = text;
  el.appendChild(span);
  if (undo) {
    const b = document.createElement("button");
    b.className = "small";
    b.textContent = ST().undo;
    b.onclick = () => {
      el.remove();
      undo();
    };
    el.appendChild(b);
  }
  // an open window covers the rest of the page: the line goes inside it
  (WINDOW.open ? WINDOW : document.body).appendChild(el);
  toastTimer = setTimeout(() => el.remove(), undo ? 9000 : 4500);
}

const WINDOW = document.createElement("dialog");
WINDOW.className = "dlg mid sharew";
WINDOW.tabIndex = -1;
document.body.appendChild(WINDOW);
{
  let down = null;
  WINDOW.addEventListener("pointerdown", (e) => (down = e.target));
  WINDOW.addEventListener("click", (e) => e.target === WINDOW && down === WINDOW && WINDOW.close());
  WINDOW.addEventListener("close", () => {
    const line = WINDOW.querySelector(".toast");
    if (line) document.body.appendChild(line);
    WINDOW.innerHTML = "";
    if (IMAGE) URL.revokeObjectURL(IMAGE.url);
    IMAGE = null;
    drawing++;
  });
}
const headHtml = (title) => `<div class="phead"><span class="dt">${esc(title)}</span><span class="sp"></span><button class="small xbtn" data-x="close" aria-label="${ST().close}">✕</button></div>`;

function showWindow(html) {
  WINDOW.innerHTML = html;
  WINDOW.querySelector('[data-x="close"]').onclick = () => WINDOW.close();
  if (!WINDOW.open) WINDOW.showModal();
}

function entryHtml(e) {
  const t = ST();
  const d = e.data;
  let face, meta;
  if (e.kind === "duel") {
    const who = (d.sides || []).map((s) => D.heroes.find((h) => h.key === s.hero)).filter(Boolean);
    face = `<span class="sfaces">${who.map((h) => tile(h)).join("")}</span>`;
    meta = [e.odds ? `${e.odds[0]}% × ${e.odds[1]}%` : null, `${d.dist} m`];
  } else {
    const cards = (d.ac || []).length + (d.tc || []).length;
    face = `<span class="sgrid" aria-hidden="true">${"<i></i>".repeat(9)}</span>`;
    meta = [T().views ? T().views[d.view] : null, `${t.lv.toLowerCase()} ${d.la} » ${d.lt}`, cards ? (cards === 1 ? t.card1 : say(t.cardN, { n: cards })) : null];
  }
  const n = editsIn(d);
  if (n) meta.push(n === 1 ? t.edit1 : say(t.edits, { n }));
  meta.push(new Date(e.at).toLocaleString(S.lang === "pt" ? "pt-BR" : "en-US", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }));
  return `<div class="sitem" data-id="${esc(e.id)}"><button class="sopen" data-do="open">${face}<span class="ht"><b>${esc(e.name)}</b><span class="m">${esc(meta.filter(Boolean).join(" · "))}</span></span></button><span class="sacts"><button class="small go" data-do="open">${t.open}</button>${e.kind === KIND ? `<button class="small" data-do="update" title="${t.updateTip}">${t.update}</button>` : ""}<button class="small" data-do="rename">${t.rename}</button><button class="small" data-do="remove">${t.remove}</button></span></div>`;
}

function openSaved() {
  const t = ST();
  showWindow(`${headHtml(t.savedTitle)}<div class="plist sbody"><form class="snew"><label for="sname">${t.saveNow[KIND]}</label><div><input id="sname" maxlength="80" autocomplete="off" placeholder="${esc(usualName())}" aria-label="${t.name}"><button class="btn go">${t.save}</button></div></form><div class="slists"></div><p class="hint">${t.onlyHere}</p></div>`);
  const lists = WINDOW.querySelector(".slists");
  const paint = () => {
    if (!lists.isConnected) return;
    const all = readSaved().sort((a, b) => b.at - a.at);
    lists.innerHTML = [KIND, KIND === "duel" ? "matrix" : "duel"]
      .map((k) => {
        const list = all.filter((e) => e.kind === k);
        return `<h3>${t.kinds[k]}</h3>${list.length ? list.map(entryHtml).join("") : `<p class="hint">${t.empty[k]}</p>`}`;
      })
      .join("");
  };
  /** Changes the stored list; "undo" puts the former entry back where it was. */
  const change = (id, fn, text) => {
    const list = readSaved();
    const at = list.findIndex((e) => e.id === id);
    if (at < 0) return paint();
    const old = copyOf(list[at]);
    fn(list, at);
    if (!writeSaved(list)) return;
    paint();
    if (text)
      toast(say(text, { n: old.name }), () => {
        const now = readSaved().filter((e) => e.id !== id);
        now.splice(Math.min(at, now.length), 0, old);
        writeSaved(now);
        paint();
      });
  };
  WINDOW.querySelector(".snew").onsubmit = (ev) => {
    ev.preventDefault();
    const input = $("sname");
    const e = makeEntry(input.value);
    if (!writeSaved(readSaved().concat(e))) return;
    input.value = "";
    paint();
    toast(say(t.didSave, { n: e.name }));
  };
  lists.onclick = (ev) => {
    const b = ev.target.closest("[data-do]");
    if (!b) return;
    const box = b.closest(".sitem");
    const id = box.dataset.id;
    const e = readSaved().find((x) => x.id === id);
    if (!e) return paint();
    if (b.dataset.do === "open") openEntry(e);
    else if (b.dataset.do === "remove") change(id, (list, at) => list.splice(at, 1), t.didRemove);
    else if (b.dataset.do === "update") change(id, (list, at) => (list[at] = Object.assign(makeEntry(e.name), { id })), t.didUpdate);
    else {
      // the name becomes a field: Enter or leaving it keeps the change, Esc gives up
      const name = box.querySelector(".sopen b");
      const input = document.createElement("input");
      input.value = e.name;
      input.maxLength = 80;
      input.className = "srename";
      input.setAttribute("aria-label", t.name);
      box.querySelector(".sopen").replaceWith(input);
      let done = false;
      const end = (keep) => {
        if (done) return;
        done = true;
        const v = input.value.trim();
        if (keep && v && v !== name.textContent) change(id, (list, at) => (list[at].name = v));
        else paint();
      };
      input.onblur = () => end(true);
      input.onkeydown = (k) => {
        if (k.key === "Enter") end(true);
        if (k.key === "Escape") {
          k.preventDefault();
          end(false);
        }
      };
      input.focus();
      input.select();
    }
  };
  paint();
}

// ------------------------------------------------------------------ drawing

const INK = { bg: "#0a0c13", well: "#0d1019", panel: "#141824", panel2: "#1c2131", panel3: "#2a3148", line: "#2b3249", line2: "#4a5376", text: "#eef1fb", muted: "#c2c9df", dim: "#98a1bf", cyan: "#62d6f8", accent2: "#a99cff", gold: "#f3c55f", green: "#50dc8c" };
const font = (size, weight) => `${weight || 400} ${size}px Inter, "Segoe UI Variable Text", "Segoe UI", system-ui, -apple-system, Roboto, sans-serif`;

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

/** The drawing tools over a canvas context. */
function pen(g) {
  const p = {
    g,
    wide(s, size, weight) {
      g.font = font(size, weight);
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
      p.text(s.toUpperCase(), x, y, { size: 13, weight: 700, color: color || INK.dim });
    },
    brand(x, y, what) {
      const w = p.wide("STARVAULT", 24, 800);
      const c = g.createLinearGradient(x, 0, x + w, 0);
      c.addColorStop(0, INK.cyan);
      c.addColorStop(1, INK.accent2);
      p.text("STARVAULT", x, y, { size: 24, weight: 800, color: c });
      g.fillStyle = INK.line2;
      g.fillRect(x + w + 14, y - 20, 1, 24);
      p.text(what, x + w + 28, y, { size: 24, weight: 500, color: INK.muted });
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
async function sheet(W, tallest, paint, back) {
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

/** Plain text of a piece of the page's HTML. */
const plain = (html) => {
  const el = document.createElement("i");
  el.innerHTML = html;
  return el.textContent;
};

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
    const facts = [`${fmtNum(DS.dist, 0)} m`, DS.abil ? null : t.noAbil, FIGHTS.count > 1 ? say(t.fights, { n: FIGHTS.count }) : null].filter(Boolean).join("  ·  ");
    p.text(facts, W - M, 55, { size: 17, color: INK.muted, align: "right" });
    let y = 92;
    if (o.title) {
      p.text(o.title, W / 2, y + 36, { size: 34, weight: 800, align: "center", max: W - 2 * M });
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
      p.text(`${t.lv} ${s.level}`, tx, ty + 4, { size: 20, weight: 700, color: SIDE_HEX[i], align });
      p.text(`${t.sk} ${s.sl}`, tx, ty + 30, { size: 17, color: INK.muted, align, max });
      if (s.hp !== 100) p.text(say(t.begins, { n: s.hp }), tx, ty + 54, { size: 16, color: INK.gold, align, max });
    }
    p.box(W / 2 - 37, y + F / 2 - 37, 74, 74, 37, INK.panel, INK.line2, 2);
    p.text(t.vs, W / 2, y + F / 2 + 10, { size: 28, weight: 800, align: "center", color: INK.gold });
    y += F + 30;
    // who usually wins
    p.text(`${odds.show(odds.pc[0])}%`, M, y + 50, { size: 58, weight: 800, color: SIDE_HEX[0] });
    p.text(`${odds.show(odds.pc[1])}%`, W - M, y + 50, { size: 58, weight: 800, color: SIDE_HEX[1], align: "right" });
    p.text(odds.text, W / 2, y + 44, { size: 30, weight: 700, align: "center", color: odds.color, max: 700 });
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
    p.box(M, y, W - 2 * M, CH, 18, INK.panel, INK.line);
    p.label(FIGHTS.count < 2 || SEED === FIGHTS.typical ? t.typical : say(t.other, { n: SEED }), M + 22, y + 32);
    const banner = r.winner != null ? put(x.wins, { name: names[r.winner], t: fmtNum(r.time, 1) }) : put(r.both ? x.both : x.draw, { t: fmtNum(r.time, r.both ? 1 : 0) });
    p.text(banner, W - M - 22, y + 33, { size: 17, weight: 600, align: "right", color: r.winner != null ? SIDE_HEX[r.winner] : INK.gold });
    fightChart(p, r, M + 76, y + 52, W - 2 * M - 100, CH - 88);
    y += CH + 16;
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
  const out = await sheet(W, 2600, paint, back);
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
  line(t.aim, `${t.aimP} ${s.acc.p}%  ·  ${t.aimA} ${s.acc.a}%`);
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
  const table = $("mx");
  const rows = [...table.tBodies[0].rows];
  const heads = [...table.tHead.rows[0].querySelectorAll("th.col:not(.avgh)")];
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
  const heroes = new Set([...shown.cols, ...shown.rows.map((r) => r.hero)]);
  const faces = new Map(await Promise.all([...heroes].map(async (h) => [h, await picture(h.portrait)])));
  const ink = (el) => {
    const c = getComputedStyle(el);
    return [c.backgroundColor, c.color];
  };
  const own = (el) => (el.firstChild && el.firstChild.nodeType === 3 ? el.firstChild.nodeValue : "");

  const paint = (p) => {
    const g = p.g;
    p.brand(M, 52, k.brand);
    p.text([`${t.sk} ${S.sl}`, `${fmtNum(S.dist, 0)} m`].join("  ·  "), W - M, 51, { size: 17, color: INK.muted, align: "right" });
    let y = 80;
    p.text(o.title || k.views[curView()], M, y + 34, { size: 34, weight: 800, max: W - 2 * M });
    y += 48;
    // comparing the whole matrix: the colours say what got better, not what kills faster
    const both = shown.cmp && shown.rows[0].kind === "both" && heads.every((h) => !h.querySelector(".cfg"));
    const base = shown.cmp ? letter(shown.cmp.ref) : "";
    const what = both ? say(t.cmpCell, { x: base }) : $("viewHint").textContent.split(" · ")[0];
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
    if (shown.cmp) {
      const { list, ref, same } = shown.cmp;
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
    const marked = heads.some((h) => h.querySelector(".cfg"));
    heads.forEach((h, j) => {
      const cx = x0 + nameW + j * (cell + gap) + cell / 2;
      const tag = h.querySelector(".cfg");
      if (h.querySelector(".tile")) p.face(shown.cols[j], faces.get(shown.cols[j]), cx - tile / 2, y, tile, 10);
      else p.text("Δ", cx, y + tile / 2 + 9, { size: 26, weight: 800, align: "center", color: INK.gold });
      if (tag && h.querySelector(".tile")) p.text(tag.textContent, cx, y + tile + 18, { size: 14, weight: 700, align: "center", color: INK.gold, max: cell });
    });
    const avgX = x0 + nameW + heads.length * (cell + gap) + avgW / 2;
    p.text(k.attacks, x0 + nameW - 10, y + tile - 6, { size: 14, color: INK.dim, align: "right" });
    // in the damage views the page's averages are of hits: without its note they would mislead
    const averages = curView() !== "damage" && curView() !== "share";
    const hasAvg = averages && rows.some((r) => r.querySelector("td.avg").textContent);
    if (hasAvg) p.text(k.avg, avgX, y + tile - 6, { size: 14, color: INK.dim, align: "center", max: avgW });
    y += tile + (marked ? 26 : 8);
    // the rows
    rows.forEach((tr, i) => {
      const line = shown.rows[i];
      const color = SLOT_HEX[line.row.slot];
      const first = i === 0 || shown.rows[i - 1].hero !== line.hero;
      if (first && i) y += 8;
      g.fillStyle = color;
      g.fillRect(x0, y + 1, 3, rowH - 2);
      if (first) p.face(line.hero, faces.get(line.hero), x0 + 9, y + 1, rowH - 2, 9);
      const badge = tr.querySelector(".badge:not(.none)");
      const tag = tr.querySelector("th .cfg");
      const tagW = tag ? p.wide(tag.textContent, 14, 700) + 10 : 0;
      let nx = x0 + 9 + rowH + 6;
      if (badge) {
        p.box(nx, y + 9, 22, 22, 6, color + "22", color);
        p.text(SLOT_TAG[line.row.slot], nx + 11, y + 25, { size: 14, weight: 700, align: "center", color });
      }
      nx += 30;
      const room = x0 + nameW - 8 - nx - tagW;
      const label = tr.querySelector(".rname").textContent;
      const ls = p.lines(label, room, badge ? 15 : 12, badge ? 600 : 400, 2);
      ls.forEach((l, q) => p.text(l, nx, y + 25 + (q - (ls.length - 1) / 2) * 16, { size: badge ? 15 : 12, weight: badge ? 600 : 400, color: badge ? color : INK.muted, max: room }));
      if (tag) p.text(tag.textContent, x0 + nameW - 8, y + 25, { size: 14, weight: 700, align: "right", color: INK.gold });
      [...tr.querySelectorAll("td.c")].forEach((td, j) => {
        const [bg, fg] = ink(td);
        const cx = x0 + nameW + j * (cell + gap);
        p.box(cx, y + 1, cell, rowH - 2, 7, bg);
        const small = td.querySelector("small"),
          uses = td.querySelector(".ux");
        p.text(own(td), cx + cell / 2, y + (small ? 19 : 26), { size: small ? 15 : 17, weight: 700, align: "center", color: fg, max: cell - 4 });
        if (small) p.text(small.textContent, cx + cell / 2, y + 33, { size: 12, weight: 600, align: "center", color: fg, max: cell - 4 });
        if (uses) p.text(uses.textContent, cx + cell - 4, y + 12, { size: 10, weight: 700, align: "right", color: fg });
      });
      if (hasAvg) p.text(tr.querySelector("td.avg").textContent, avgX, y + 26, { size: 15, color: INK.muted, align: "center", max: avgW - 4 });
      y += rowH + gap;
    });
    const foot = [...table.tFoot.rows[0].querySelectorAll("td.avg")];
    if (averages && foot.some((f) => f.textContent)) {
      y += 6;
      p.text(k.avg, x0 + nameW - 10, y + 18, { size: 14, color: INK.dim, align: "right" });
      foot.forEach((f, j) => p.text(f.textContent, x0 + nameW + j * (cell + gap) + cell / 2, y + 18, { size: 14, color: INK.muted, align: "center", max: cell }));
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
  const out = await sheet(W, 1100 + rows.length * (rowH + gap + 8), paint, back);
  out.name = `starvault-${S.lang === "pt" ? "matriz" : "matrix"}-${S.la}-${S.lt}.png`;
  out.many = rows.length > 26;
  return out;
}

// ------------------------------------------------------------------ the window that shares

let IMAGE = null;
let drawing = 0;
let withPlan = true;

function openShare() {
  const t = ST();
  const file = (img) => new File([img.blob], img.name, { type: "image/png" });
  const canCopy = !!(navigator.clipboard && navigator.clipboard.write && window.ClipboardItem);
  const canSend = !!(navigator.canShare && matchMedia("(pointer: coarse)").matches && navigator.canShare({ files: [new File([""], "a.png", { type: "image/png" })] }));
  let html = `${headHtml(t.shareTitle[KIND])}<div class="plist sbody"><div class="sset"><input id="stitle" maxlength="60" autocomplete="off" placeholder="${t.title}" aria-label="${t.title}">`;
  if (KIND === "duel" && DS.abil) html += `<label class="check"><input type="checkbox" id="splan" ${withPlan ? "checked" : ""}><span>${t.withPlan}</span></label>`;
  html += `</div><div class="sprev" aria-live="polite"><span class="m">${t.drawing}</span></div><p class="hint sbig" hidden>${t.big}</p></div><div class="sbtns">`;
  if (canSend) html += `<button class="btn go" data-a="send" disabled>${t.send}</button>`;
  if (canCopy) html += `<button class="btn${canSend ? "" : " go"}" data-a="copy" disabled>${t.copy}</button>`;
  html += `<button class="btn${canCopy || canSend ? "" : " go"}" data-a="download" disabled>${t.download}</button></div>`;
  showWindow(html);
  const box = WINDOW.querySelector(".sprev");
  const buttons = [...WINDOW.querySelectorAll("[data-a]")];
  const redraw = async () => {
    const turn = ++drawing;
    buttons.forEach((b) => (b.disabled = true));
    let img = null;
    try {
      const o = { title: $("stitle").value.trim(), plan: withPlan };
      img = await (KIND === "duel" ? duelPicture(o) : matrixPicture(o));
    } catch (e) {
      console.error(e);
    }
    if (turn !== drawing || !box.isConnected) return;
    if (IMAGE) URL.revokeObjectURL(IMAGE.url);
    IMAGE = null;
    if (!img || img.empty) return void (box.innerHTML = `<span class="m">${img ? t.nothing : t.failed}</span>`);
    IMAGE = Object.assign(img, { url: URL.createObjectURL(img.blob) });
    box.innerHTML = `<img src="${IMAGE.url}" alt="${esc(t.shareTitle[KIND])}" width="${img.width}" height="${img.height}">`;
    WINDOW.querySelector(".sbig").hidden = !img.many;
    buttons.forEach((b) => (b.disabled = false));
  };
  let later = 0;
  $("stitle").oninput = () => {
    clearTimeout(later);
    later = setTimeout(redraw, 250);
  };
  if ($("splan"))
    $("splan").onchange = (e) => {
      withPlan = e.target.checked;
      redraw();
    };
  const on = { copy: null, send: null, download: null };
  on.copy = async (img) => {
    try {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": img.blob })]);
      toast(t.copied);
    } catch (e) {
      toast(t.noCopy);
    }
  };
  on.send = async (img) => {
    try {
      await navigator.share({ files: [file(img)] });
    } catch (e) {
      // closed without sending: nothing to say
    }
  };
  on.download = (img) => {
    const a = document.createElement("a");
    a.href = img.url;
    a.download = img.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };
  buttons.forEach((b) => (b.onclick = () => IMAGE && on[b.dataset.a](IMAGE)));
  redraw();
}

// ------------------------------------------------------------------ the page's buttons

function shareTexts() {
  document.querySelectorAll("[data-sh]").forEach((el) => (el.textContent = ST()[el.dataset.sh]));
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-share]");
  if (b) b.dataset.share === "saved" ? openSaved() : openShare();
});
// the pages change the language on their own buttons; these texts follow
document.querySelectorAll(".lang button").forEach((b) => b.addEventListener("click", shareTexts));
shareTexts();
// opened from the other page's list
{
  const id = sessionStorage.getItem("sv_open");
  sessionStorage.removeItem("sv_open");
  const e = id && readSaved().find((x) => x.id === id);
  if (e && e.kind === KIND) openEntry(e);
}
