// StarVault — salvar no navegador e compartilhar (o desenho da imagem vem de picture.js).
"use strict";

const KIND = $("mx") ? "matrix" : "duel";
const PAGE_OF = { matrix: "matrix.html", duel: "duel.html" };
const copyOf = (o) => JSON.parse(JSON.stringify(o));

// ------------------------------------------------------------------ what is on screen, and putting it back

const MATRIX_KEYS = CFG_KEYS.concat(["view", "slots", "hideRows", "hideCols", "cmp"]);
const DUEL_KEYS = ["sides", "dist", "maxTime", "abil", "rules", "v"];

function capture() {
  if (KIND === "matrix") return copyOf(Object.fromEntries(MATRIX_KEYS.map((k) => [k, S[k]])));
  // a duel also needs the base values changed in the matrix: they are part of its numbers
  return copyOf(Object.assign(Object.fromEntries(DUEL_KEYS.map((k) => [k, DS[k]])), { edits: S.edits }, SEED !== (FIGHTS && FIGHTS.typical) ? { seed: SEED } : {}));
}

function putBack(data) {
  data = copyOf(data);
  if (KIND === "matrix") {
    const known = (list) => (Array.isArray(list) ? list.filter(([k]) => CARD[k]) : []);
    for (const k of MATRIX_KEYS) S[k] = k in data ? data[k] : copyOf(DEFAULTS[k]);
    for (const x of [S, ...((S.cmp && S.cmp.list) || [])]) {
      x.ac = known(x.ac);
      x.tc = known(x.tc);
      for (const k of ["min", "tier"]) if (x[k] == null) x[k] = DEFAULTS[k];
    }
    save();
    applyEdits();
    badge();
    rerender();
    return;
  }
  S.edits = data.edits || {};
  WANTED = +data.seed || null;
  delete data.edits;
  delete data.seed;
  save();
  plainValues();
  localStorage.setItem("sv_duel", JSON.stringify(Object.assign({}, DS, data)));
  loadDuel();
  duelTexts();
  drawSettings();
  drawAuto();
  refresh();
}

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

// ------------------------------------------------------------------ the window that shares

let IMAGE = null;
let drawing = 0;
let withPlan = true;

function openShare() {
  const t = ST();
  const ways = imageWays(toast);
  let html = `${headHtml(t.shareTitle[KIND])}<div class="plist sbody"><div class="sset"><input id="stitle" maxlength="60" autocomplete="off" placeholder="${t.title}" aria-label="${t.title}">`;
  if (KIND === "duel" && DS.abil) html += `<label class="check"><input type="checkbox" id="splan" ${withPlan ? "checked" : ""}><span>${t.withPlan}</span></label>`;
  html += `</div><div class="sprev" aria-live="polite"><span class="m">${t.drawing}</span></div><p class="hint sbig" hidden>${t.big}</p></div><div class="sbtns">`;
  html += ways.map((x, i) => `<button class="btn${i ? "" : " go"}" data-a="${x.k}" disabled>${t[x.k]}</button>`).join("");
  if (navigator.clipboard) html += `<button class="btn" id="slink" title="${KIND === "duel" ? t.linkTip : t.mLinkTip}">${t.link}</button>`;
  html += "</div>";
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
  if ($("slink"))
    $("slink").onclick = async () => {
      try {
        await navigator.clipboard.writeText(pageLink());
        toast(editsIn(S) ? t.linkEdits : KIND === "duel" ? t.linkDone : t.mLinkDone);
      } catch (e) {
        toast(t.linkNo);
      }
    };
  buttons.forEach((b) => (b.onclick = () => IMAGE && ways.find((x) => x.k === b.dataset.a).run(IMAGE)));
  redraw();
}

// ------------------------------------------------------------------ a duel or a matrix in an address

const toCode = (o) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromCode = (code) => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(code.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0))));

/** What of the matrix goes in a link: what is on screen, without the base values changed here (whoever opens it keeps
 *  their own) and without what is already the usual choice. */
function packMatrix(data) {
  const out = {};
  for (const [k, v] of Object.entries(data)) if (k !== "edits" && JSON.stringify(v) !== JSON.stringify(DEFAULTS[k])) out[k] = v;
  if (out.cmp && Array.isArray(out.cmp.list)) out.cmp = Object.assign({}, out.cmp, { list: out.cmp.list.map((x) => Object.assign({}, x, { edits: undefined })) });
  return out;
}
/** Only the keys of the matrix, each with the kind of value it should have. */
function cleanMatrix(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const kind = (v) => (Array.isArray(v) ? "list" : v === null ? "none" : typeof v);
  const out = {};
  for (const k of MATRIX_KEYS) if (k in raw && k !== "edits" && (kind(raw[k]) === kind(DEFAULTS[k]) || raw[k] === null || DEFAULTS[k] === null)) out[k] = raw[k];
  return Object.keys(out).length ? out : null;
}

/** The address of this page with the duel or the matrix on screen after the "#": it never reaches a server. */
function pageLink() {
  const code = KIND === "duel" ? "d=" + toCode(packDuel(capture())) : "m=" + toCode(packMatrix(capture()));
  return location.href.split("#")[0] + "#" + code;
}

/** Opens the duel or the matrix of the address, if it has one. The base values changed by whoever opens it stay as they are. */
function openLink() {
  const m = new RegExp(`^#${KIND === "duel" ? "d" : "m"}=([\\w-]{1,20000})$`).exec(location.hash);
  if (!m) return false;
  let got = null;
  try {
    got = KIND === "duel" ? cleanDuel(fromCode(m[1])) : cleanMatrix(fromCode(m[1]));
  } catch (e) {
    // cut or changed on the way: said below
  }
  // what the link had is now the page's own: reloading keeps what is changed from here on
  history.replaceState(null, "", location.href.split("#")[0]);
  const t = ST();
  if (!got) return toast(KIND === "duel" ? t.linkBad : t.mLinkBad), true;
  const before = capture();
  // (the settings kept for a comparison use the base values of whoever opens it, too)
  if (got.cmp && Array.isArray(got.cmp.list)) got.cmp.list.forEach((x) => (x.edits = copyOf(S.edits || {})));
  putBack(Object.assign(got, { edits: S.edits }));
  const edited = editsIn(S);
  toast(KIND === "duel" ? (edited ? t.linkOpenEdits : t.linkOpen) : edited ? t.mLinkOpenEdits : t.mLinkOpen, () => putBack(before));
  return true;
}
window.addEventListener("hashchange", openLink);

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
  if (!openLink() && e && e.kind === KIND) openEntry(e);
}
