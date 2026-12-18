// StarVault — salvar no navegador e compartilhar (o desenho da imagem vem de picture.js).
"use strict";

const KIND = $("mx") ? "matrix" : "duel";
const PAGE_OF = { matrix: "index.html", duel: "duel.html" };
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
  const file = (img) => new File([img.blob], img.name, { type: "image/png" });
  const canCopy = !!(navigator.clipboard && navigator.clipboard.write && window.ClipboardItem);
  const canSend = !!(navigator.canShare && matchMedia("(pointer: coarse)").matches && navigator.canShare({ files: [new File([""], "a.png", { type: "image/png" })] }));
  let html = `${headHtml(t.shareTitle[KIND])}<div class="plist sbody"><div class="sset"><input id="stitle" maxlength="60" autocomplete="off" placeholder="${t.title}" aria-label="${t.title}">`;
  if (KIND === "duel" && DS.abil) html += `<label class="check"><input type="checkbox" id="splan" ${withPlan ? "checked" : ""}><span>${t.withPlan}</span></label>`;
  html += `</div><div class="sprev" aria-live="polite"><span class="m">${t.drawing}</span></div><p class="hint sbig" hidden>${t.big}</p></div><div class="sbtns">`;
  if (canSend) html += `<button class="btn go" data-a="send" disabled>${t.send}</button>`;
  if (canCopy) html += `<button class="btn${canSend ? "" : " go"}" data-a="copy" disabled>${t.copy}</button>`;
  html += `<button class="btn${canCopy || canSend ? "" : " go"}" data-a="download" disabled>${t.download}</button>`;
  if (KIND === "duel" && navigator.clipboard) html += `<button class="btn" id="slink" title="${t.linkTip}">${t.link}</button>`;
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
  if ($("slink"))
    $("slink").onclick = async () => {
      try {
        await navigator.clipboard.writeText(duelLink());
        toast(editsIn(S) ? t.linkEdits : t.linkDone);
      } catch (e) {
        toast(t.linkNo);
      }
    };
  buttons.forEach((b) => (b.onclick = () => IMAGE && on[b.dataset.a](IMAGE)));
  redraw();
}

// ------------------------------------------------------------------ a duel in an address

/** The address of this page with the duel on screen after the "#": it never reaches a server. */
function duelLink() {
  const json = JSON.stringify(packDuel(capture()));
  const bytes = new TextEncoder().encode(json);
  const code = btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return location.href.split("#")[0] + "#d=" + code;
}

/** Opens the duel of the address, if it has one. The base values changed by whoever opens it stay as they are. */
function openLink() {
  const m = KIND === "duel" && /^#d=([\w-]{1,20000})$/.exec(location.hash);
  if (!m) return false;
  let duel = null;
  try {
    const bytes = Uint8Array.from(atob(m[1].replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
    duel = cleanDuel(JSON.parse(new TextDecoder().decode(bytes)));
  } catch (e) {
    // cut or changed on the way: said below
  }
  // the duel is now the page's own: reloading keeps what is changed from here on
  history.replaceState(null, "", location.href.split("#")[0]);
  if (!duel) return toast(ST().linkBad), true;
  const before = capture();
  putBack(Object.assign(duel, { edits: S.edits }));
  toast(editsIn(S) ? ST().linkOpenEdits : ST().linkOpen, () => putBack(before));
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
