// The zones of the defense towers on the map: how far each one shoots, calm and in a fury. In the editor the circles of
// the picked tower can be dragged, and every tower follows. The waves (waves.js) and the routes (hero-route.js) go by them.
"use strict";

const ZTEXT = {
  pt: {
    zShow: "Alcance das torres",
    zTitle: "Alcance (todas as torres)",
    zCalm: "Zona normal (m)",
    zFury: "Zona em fúria (m)",
    zHint: "Arraste a bolinha de cada círculo, ou digite os metros: todas as torres mudam juntas. O círculo cheio é a zona normal; o tracejado, a da fúria.",
    zNow: "em fúria",
    zSecs: "Fúria da torre: segundos atacando",
    zEvery: "Fúria: segundos entre ataques",
    zShots: "Fúria: projéteis em cada alvo",
    zDodge: "Fúria: herói desvia (%)",
    zArea: "Fúria: raio da explosão (m)",
  },
  en: {
    zShow: "Tower range",
    zTitle: "Range (every tower)",
    zCalm: "Normal zone (m)",
    zFury: "Zone in a fury (m)",
    zHint: "Drag the dot on each circle, or type the metres: every tower changes together. The full circle is the normal zone; the dashed one is the fury's.",
    zNow: "in a fury",
    zSecs: "Tower fury: seconds attacking",
    zEvery: "Fury: seconds between attacks",
    zShots: "Fury: projectiles at each target",
    zDodge: "Fury: a hero dodges (%)",
    zArea: "Fury: blast radius (m)",
  },
};
Object.assign(WTEXT.pt, ZTEXT.pt);
Object.assign(WTEXT.en, ZTEXT.en);

/** The metres the page comes with. */
const DEFAULT_ZONES = { calm: 44, fury: 79.2 };
/** The shares of its health at which a tower goes into a fury, once each. */
const FURY_AT = [2 / 3, 1 / 3];
/** A fury: seconds it winds up before the first salvo, seconds still in it after the last one, and the damage of each
 *  projectile. */
const FURY = { wind: 2.6, rest: 1.3, damage: 3000 };
// own = this person's zones (null = the page's)
const TZ = { own: null, show: true };
const zonesNow = () => TZ.own || DEFAULT_ZONES;
function cleanZones(raw) {
  if (!raw || !isFinite(+raw.calm) || !isFinite(+raw.fury)) return null;
  const calm = +clamp(+raw.calm, 5, 200).toFixed(1);
  const z = { calm, fury: +clamp(+raw.fury, calm, 200).toFixed(1) };
  return z.calm === DEFAULT_ZONES.calm && z.fury === DEFAULT_ZONES.fury ? null : z;
}

/** Is a tower of a running match in a fury, and how far it shoots now. */
const furious = (w, st) => st.fury > w.t;
const zoneNow = (w, st) => zonesNow()[furious(w, st) ? "fury" : "calm"];
/** A tower whose health has just come down to one of those shares goes into a fury. */
function enrage(w, st) {
  FURY_AT.forEach((k, i) => {
    if (st.raged[i] || st.hp > st.max * k) return;
    st.raged[i] = true;
    // (one at a time: a tower already in a fury goes on with it)
    if (furious(w, st)) return;
    st.left = Math.max(Math.round(w.cfg.furyS / w.cfg.furyE), 1);
    st.next = w.t + FURY.wind;
    st.fury = st.next + (st.left - 1) * w.cfg.furyE + FURY.rest;
  });
}

// ------------------------------------------------------------------ the circles

const pickedTower = () => (M.edit && !PL.on && !RG.on && !TR.tool && !RT.lane ? M.marks.find((m) => m.id === M.sel && m.type === "torre") : null);

/** Every standing tower's zone; the picked one's two circles with a dot to drag each. */
function drawZones() {
  const el = heroLayer("zlayer", $("mlayer"));
  const size = rScale();
  const w = PL.on ? WV.w : null;
  const pick = pickedTower();
  let svg = "",
    html = "";
  if (!RG.on && !M.hide.includes("torre") && (TZ.show || pick))
    for (const m of M.marks) {
      if (m.type !== "torre") continue;
      const st = w && w.structures.find((x) => x.mark === m.id);
      if (st && st.hp <= 0) continue;
      const ring = (r, cls) => `<ellipse class="${cls}" cx="${(m.x * 1000).toFixed(1)}" cy="${(m.y * 1000).toFixed(1)}" rx="${((r / size.w) * 1000).toFixed(1)}" ry="${((r / size.h) * 1000).toFixed(1)}" style="--tm:${TEAM_HEX[m.team]}"/>`;
      const mad = !!st && furious(w, st);
      if (TZ.show || m === pick) svg += ring(zonesNow()[mad ? "fury" : "calm"], mad ? "zone mad" : "zone");
      if (m !== pick) continue;
      svg += ring(zonesNow().fury, "zone far");
      // (the dots go towards the middle of the map, where there is always room)
      const a = Math.atan2(0.5 - m.y, 0.5 - m.x);
      for (const k of ["calm", "fury"]) {
        const r = zonesNow()[k];
        html += `<i class="rpt zpt" data-z="${k}" style="left:${(m.x + (Math.cos(a) * r) / size.w) * 100}%;top:${(m.y + (Math.sin(a) * r) / size.h) * 100}%;--c:${TEAM_HEX[m.team]}"><b>${fmtNum(r, 1)} m</b></i>`;
      }
    }
  const all = svg ? `<svg class="landsvg" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">${svg}</svg>${html}` : "";
  // (the same picture stays, so that a fury keeps turning)
  if (el.lastHtml !== all) el.innerHTML = el.lastHtml = all;
}

function changeZones(z, done) {
  TZ.own = cleanZones(z);
  drawZones();
  if (!done) return;
  stopWaves();
  saveMap();
  drawSide();
}
/** The fields of a picked tower in the editor. */
const zoneFields = () => {
  const t = X();
  const num = (k, label) => `<label class="wnum"><span>${label}</span><input type="number" min="5" max="200" step="0.5" value="${zonesNow()[k]}" data-zf="${k}"></label>`;
  return `<div class="wbox"><h3 class="ph">${t.zTitle}</h3>${num("calm", t.zCalm)}${num("fury", t.zFury)}<p class="hint">${t.zHint}</p></div>`;
};
function wireZoneFields() {
  $("mside")
    .querySelectorAll("[data-zf]")
    .forEach((el) => (el.onchange = () => changeZones(withZone(el.dataset.zf, +el.value || zonesNow()[el.dataset.zf]), true)));
}
/** The zones with one of them changed (the fury's is never the smaller one). */
function withZone(k, r) {
  const z = Object.assign({}, zonesNow(), { [k]: r });
  if (z.fury < z.calm) z[k === "calm" ? "fury" : "calm"] = r;
  return z;
}

function wireZones() {
  const box = $("mbox");
  let k = null;
  box.addEventListener(
    "pointerdown",
    (e) => {
      const dot = e.target.closest("[data-z]");
      if (!dot || e.button !== 0 || !pickedTower()) return;
      e.stopImmediatePropagation();
      e.preventDefault();
      k = dot.dataset.z;
      try {
        box.setPointerCapture(e.pointerId);
      } catch (err) {}
    },
    true
  );
  box.addEventListener(
    "pointermove",
    (e) => {
      const m = k && pickedTower();
      if (!m) return;
      e.stopImmediatePropagation();
      const [x, y] = spot(e);
      const size = rScale();
      changeZones(withZone(k, Math.hypot((x - m.x) * size.w, (y - m.y) * size.h)));
    },
    true
  );
  for (const end of ["pointerup", "pointercancel"])
    box.addEventListener(
      end,
      (e) => {
        if (!k) return;
        k = null;
        e.stopImmediatePropagation();
        changeZones(zonesNow(), true);
      },
      true
    );
  document.addEventListener("click", (e) => {
    if (!e.target.closest("[data-zshow]")) return;
    TZ.show = !TZ.show;
    saveMap();
    drawBar();
    drawZones();
  });
}
wireZones();
