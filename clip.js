// Fights and plays as a video or an animated GIF. The page draws each picture; the browser records the video as it
// plays, and the GIF is put together here, picture by picture, without anything sent anywhere.
"use strict";

const CLIP_TEXT = {
  pt: {
    clKind: "Formato",
    clVideo: "Vídeo",
    clGif: "GIF animado",
    clMake: "Criar",
    clAgain: "Criar de novo",
    clWait: "Preparando…",
    clRec: "Gravando: {a} de {b} s. Deixe esta aba aberta na tela.",
    clGifNow: "Montando o GIF: {p}%",
    clDone: "Pronto: {s} s, {m} MB.",
    clBig: "Passa de 10 MB, o limite do Discord: escolha uma opção mais curta ou use o vídeo.",
    clFail: "Este navegador não conseguiu criar o arquivo.",
    clNoVideo: "Este navegador não grava vídeo; o GIF funciona.",
    clVideoHint: "MP4 ou WebM, com boa qualidade. A gravação leva o tempo do vídeo.",
    clGifHint: "Toca sozinho em qualquer lugar, mas pesa mais e tem menos cores.",
  },
  en: {
    clKind: "Format",
    clVideo: "Video",
    clGif: "Animated GIF",
    clMake: "Make",
    clAgain: "Make again",
    clWait: "Getting ready…",
    clRec: "Recording: {a} of {b} s. Keep this tab on screen.",
    clGifNow: "Putting the GIF together: {p}%",
    clDone: "Done: {s} s, {m} MB.",
    clBig: "Over 10 MB, the Discord limit: pick a shorter option or use the video.",
    clFail: "This browser could not make the file.",
    clNoVideo: "This browser can't record video; the GIF works.",
    clVideoHint: "MP4 or WebM, good quality. Recording takes as long as the video.",
    clGifHint: "Plays by itself anywhere, but it is heavier and has fewer colours.",
  },
};
const CT = () => CLIP_TEXT[S.lang];

const CLIP = { gif: { fps: 10, colors: 160 }, types: ["video/mp4;codecs=avc1.4d0028", "video/mp4", "video/webm;codecs=vp9", "video/webm"], fps: 30 };
const canVideo = () => typeof MediaRecorder !== "undefined" && !!HTMLCanvasElement.prototype.captureStream && CLIP.types.some((x) => MediaRecorder.isTypeSupported(x));
const nextTurn = () => new Promise((ok) => setTimeout(ok));
const clipFonts = () => (document.fonts ? Promise.all(["600 12px Saira", "600 12px Teko", "700 12px Saira"].map((f) => document.fonts.load(f).catch(() => null))) : Promise.resolve());

// ------------------------------------------------------------------ video

/** Records `seconds` of what draw(second) puts on the canvas, as it plays: {blob, seconds, ext}. */
async function recordVideo(canvas, seconds, draw, tell, alive) {
  const mime = CLIP.types.find((x) => MediaRecorder.isTypeSupported(x));
  draw(0);
  const rec = new MediaRecorder(canvas.captureStream(CLIP.fps), { mimeType: mime, videoBitsPerSecond: clamp(canvas.width * canvas.height * 3, 2.5e6, 5e6) });
  const parts = [];
  rec.ondataavailable = (e) => e.data.size && parts.push(e.data);
  const closed = new Promise((ok, fail) => {
    rec.onstop = ok;
    rec.onerror = (e) => fail(e.error || new Error("recorder"));
  });
  rec.start(1000);
  const start = performance.now();
  await new Promise((ok) => {
    const frame = () => {
      const t = (performance.now() - start) / 1000;
      if (!alive()) return ok();
      draw(Math.min(t, seconds));
      tell(Math.min(t, seconds), seconds);
      if (t >= seconds + 0.2) return ok();
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
  rec.stop();
  await closed;
  return { blob: new Blob(parts, { type: mime.split(";")[0] }), seconds, ext: mime.startsWith("video/mp4") ? "mp4" : "webm" };
}

// ------------------------------------------------------------------ GIF

/** The colours most used in some pictures, by median cut over a 5-bit-per-channel count: [[r, g, b], …]. */
function gifPalette(count, most) {
  const bins = [];
  for (let i = 0; i < 32768; i++) if (count[i]) bins.push(i);
  const ch = (b, c) => (b >> (10 - 5 * c)) & 31;
  const boxes = [bins];
  const spread = (box) => {
    let best = -1,
      on = 0;
    for (let c = 0; c < 3; c++) {
      let lo = 31,
        hi = 0;
      for (const b of box) {
        const v = ch(b, c);
        if (v < lo) lo = v;
        if (v > hi) hi = v;
      }
      if (hi - lo > best) [best, on] = [hi - lo, c];
    }
    let n = 0;
    for (const b of box) n += count[b];
    return { size: best * Math.sqrt(n), on };
  };
  while (boxes.length < most) {
    let pick = -1,
      top = 0,
      axis = 0;
    boxes.forEach((box, i) => {
      if (box.length < 2) return;
      const s = spread(box);
      if (s.size > top) [top, pick, axis] = [s.size, i, s.on];
    });
    if (pick < 0) break;
    const box = boxes[pick].sort((a, b) => ch(a, axis) - ch(b, axis));
    let all = 0;
    for (const b of box) all += count[b];
    let k = 0,
      half = 0;
    while (k < box.length - 1 && half + count[box[k]] < all / 2) half += count[box[k++]];
    k = clamp(k, 1, box.length - 1);
    boxes.splice(pick, 1, box.slice(0, k), box.slice(k));
  }
  return boxes.map((box) => {
    const sum = [0, 0, 0];
    let n = 0;
    for (const b of box) {
      for (let c = 0; c < 3; c++) sum[c] += ((ch(b, c) << 3) | 4) * count[b];
      n += count[b];
    }
    return sum.map((v) => Math.round(v / Math.max(n, 1)));
  });
}

/** LZW, the way GIF wants it, into 255-byte blocks. */
function gifLzw(px, out) {
  const MIN = 8,
    CLEAR = 256,
    EOI = 257;
  const L = gifLzw.mem || (gifLzw.mem = { table: new Int32Array(4096 * 256), stamp: new Int32Array(4096 * 256), gen: 0 });
  const { table, stamp } = L;
  let gen = ++L.gen,
    size = MIN + 1,
    next = EOI + 1;
  const block = new Uint8Array(255);
  let used = 0,
    acc = 0,
    bits = 0;
  const byte = (b) => {
    block[used++] = b;
    if (used === 255) {
      out.push(Uint8Array.of(255), block.slice());
      used = 0;
    }
  };
  const emit = (code) => {
    acc |= code << bits;
    bits += size;
    while (bits >= 8) {
      byte(acc & 255);
      acc >>>= 8;
      bits -= 8;
    }
  };
  out.push(Uint8Array.of(MIN));
  emit(CLEAR);
  let prefix = px[0];
  for (let i = 1; i < px.length; i++) {
    const k = px[i];
    const key = (prefix << 8) | k;
    if (stamp[key] === gen) {
      prefix = table[key];
      continue;
    }
    emit(prefix);
    if (next === 4096) {
      emit(CLEAR);
      gen = ++L.gen;
      size = MIN + 1;
      next = EOI + 1;
    } else {
      if (next >= 1 << size) size++;
      table[key] = next++;
      stamp[key] = gen;
    }
    prefix = k;
  }
  emit(prefix);
  emit(EOI);
  if (bits > 0) byte(acc & 255);
  if (used) out.push(Uint8Array.of(used), block.slice(0, used));
  out.push(Uint8Array.of(0));
}

/**
 * An animated GIF of `count` pictures, w × h, `ms` each, drawn by draw(i, g). Only what changes from one picture to the
 * next is kept. tell(0–1) says how far it is; alive() says whether to go on. Gives a Blob, or null when stopped.
 */
async function makeGif({ w, h, count, ms, draw, tell, alive, hold = 1500 }) {
  const canvas = Object.assign(document.createElement("canvas"), { width: w, height: h });
  const g = canvas.getContext("2d", { willReadFrequently: true });
  const pixels = () => g.getImageData(0, 0, w, h).data;
  const key = (d, i) => ((d[i] >> 3) << 10) | ((d[i + 1] >> 3) << 5) | (d[i + 2] >> 3);
  // the colours, from a few pictures spread over the whole
  const count5 = new Uint32Array(32768);
  const looks = Math.min(count, 12);
  for (let n = 0; n < looks; n++) {
    await draw(Math.round((n * (count - 1)) / Math.max(looks - 1, 1)), g);
    const d = pixels();
    for (let i = 0; i < d.length; i += 8) count5[key(d, i)]++;
    if (!alive()) return null;
    await nextTurn();
  }
  const pal = gifPalette(count5, Math.min(CLIP.gif.colors, 255)); // (the last colour stands for "as before")
  const SEE = 255;
  const near = new Int16Array(32768).fill(-1);
  const nearest = (b) => {
    const r = ((b >> 10) << 3) | 4,
      gg = (((b >> 5) & 31) << 3) | 4,
      bl = ((b & 31) << 3) | 4;
    let best = 0,
      far = Infinity;
    for (let i = 0; i < real; i++) {
      const c = pal[i];
      const d = 2 * (c[0] - r) ** 2 + 4 * (c[1] - gg) ** 2 + 3 * (c[2] - bl) ** 2;
      if (d < far) [far, best] = [d, i];
    }
    return (near[b] = best);
  };
  const out = [];
  const head = new Uint8Array(13 + 768 + 19);
  const real = pal.length;
  while (pal.length < 256) pal.push([0, 0, 0]);
  head.set([71, 73, 70, 56, 57, 97, w & 255, w >> 8, h & 255, h >> 8, 0xf7, 0, 0]);
  pal.forEach((c, i) => head.set(c, 13 + i * 3));
  head.set([0x21, 0xff, 0x0b, ...[..."NETSCAPE2.0"].map((c) => c.charCodeAt(0)), 3, 1, 0, 0, 0], 13 + 768);
  out.push(head);
  let before = null,
    waiting = null,
    late = 0;
  const flush = (extra) => {
    if (!waiting) return;
    const cs = Math.max(2, Math.round((waiting.ms + extra + late) / 10));
    late += waiting.ms + extra - cs * 10;
    const { x, y, cw, chh } = waiting;
    out.push(Uint8Array.of(0x21, 0xf9, 4, (1 << 2) | (before && waiting.part ? 1 : 0), cs & 255, cs >> 8, SEE, 0));
    out.push(Uint8Array.of(0x2c, x & 255, x >> 8, y & 255, y >> 8, cw & 255, cw >> 8, chh & 255, chh >> 8, 0));
    gifLzw(waiting.px, out);
    waiting = null;
  };
  for (let n = 0; n < count; n++) {
    await draw(n, g);
    if (!alive()) return null;
    const d = pixels();
    const now = new Uint8Array(w * h);
    for (let i = 0, j = 0; j < now.length; i += 4, j++) {
      const b = key(d, i);
      now[j] = near[b] >= 0 ? near[b] : nearest(b);
    }
    // the box around what changed
    let x0 = w,
      y0 = h,
      x1 = -1,
      y1 = -1;
    if (before)
      for (let y = 0; y < h; y++)
        for (let x = 0, j = y * w; x < w; x++, j++)
          if (now[j] !== before[j]) {
            if (x < x0) x0 = x;
            if (x > x1) x1 = x;
            if (y < y0) y0 = y;
            if (y > y1) y1 = y;
          }
    if (before && x1 < 0) {
      waiting.ms += ms; // nothing changed: the last picture stays longer
    } else {
      flush(0);
      const part = !!before;
      if (!part) [x0, y0, x1, y1] = [0, 0, w - 1, h - 1];
      const cw = x1 - x0 + 1,
        chh = y1 - y0 + 1;
      const px = new Uint8Array(cw * chh);
      for (let y = 0; y < chh; y++)
        for (let x = 0; x < cw; x++) {
          const j = (y + y0) * w + x + x0;
          px[y * cw + x] = part && now[j] === before[j] ? SEE : now[j];
        }
      waiting = { x: x0, y: y0, cw, chh, px, ms, part };
    }
    before = now;
    tell((n + 1) / count);
    await nextTurn();
  }
  flush(hold);
  out.push(Uint8Array.of(0x3b));
  return new Blob(out, { type: "image/gif" });
}

// ------------------------------------------------------------------ the window

/**
 * The window that makes a clip: choices on top (selects and a title), then the video or the GIF, then how to keep it.
 * o = {title, lead, fields: [{k, label, options: [[value, text]], value} | {k, label, text: true, value}], make(values, box, tell, alive) → {blob, seconds, name} | null, changed(values, dlg)}.
 */
function openClip(o) {
  const t = CT(),
    s = ST();
  const dlg = $("picker");
  const turn = { n: 0 };
  const vals = Object.fromEntries(o.fields.map((f) => [f.k, f.value]));
  const video = canVideo();
  if (!video) vals.kind = "gif";
  const field = (f) =>
    f.text
      ? `<input data-k="${f.k}" maxlength="60" autocomplete="off" placeholder="${f.label}" aria-label="${f.label}" value="${esc(f.value || "")}">`
      : `<label>${f.label} <select data-k="${f.k}">${f.options.map(([v, l]) => `<option value="${v}"${String(vals[f.k]) === String(v) ? " selected" : ""}>${l}</option>`).join("")}</select></label>`;
  const kinds = `<div class="seg clkind" role="group" aria-label="${t.clKind}"><button data-kind="video"${video ? "" : " disabled"}>${t.clVideo}</button><button data-kind="gif">${t.clGif}</button></div>`;
  dlg.innerHTML = `<div class="phead"><span class="dt">${o.title}</span><span class="sp"></span><button class="small xbtn" id="pclose" aria-label="×">✕</button></div>
    <div class="plist sbody"><p class="hint">${o.lead}</p>${kinds}<p class="hint clsays" id="clkhint"></p><div class="fmset">${o.fields.filter((f) => f.k !== "kind").map(field).join("")}</div>
    <div class="sprev fmbox" id="clbox"></div><p class="hint" id="clsay" aria-live="polite"></p></div><div class="sbtns" id="clbtns"><button class="btn go" id="clgo">${t.clMake}</button></div>`;
  const tell = (text) => $("clsay") && ($("clsay").textContent = text);
  const kind = () => {
    dlg.querySelectorAll("[data-kind]").forEach((b) => b.classList.toggle("on", b.dataset.kind === vals.kind));
    $("clkhint").textContent = video ? (vals.kind === "gif" ? t.clGifHint : t.clVideoHint) : t.clNoVideo;
    if (o.changed) o.changed(vals, dlg);
  };
  dlg.querySelectorAll("[data-kind]").forEach((b) => (b.onclick = () => ((vals.kind = b.dataset.kind), kind())));
  dlg.querySelectorAll("[data-k]").forEach((x) => (x[x.tagName === "INPUT" ? "oninput" : "onchange"] = () => ((vals[x.dataset.k] = x.tagName === "INPUT" ? x.value.trim() : x.value), o.changed && o.changed(vals, dlg))));
  $("pclose").onclick = () => dlg.close();
  let url = null;
  dlg.addEventListener(
    "close",
    () => {
      turn.n++;
      if (url) URL.revokeObjectURL(url);
    },
    { once: true }
  );
  $("clgo").onclick = async () => {
    const my = ++turn.n;
    const alive = () => my === turn.n && dlg.open;
    const off = (v) => dlg.querySelectorAll("#clgo, .fmset select, .fmset input, [data-kind]").forEach((x) => (x.disabled = v || (x.dataset.kind === "video" && !video)));
    off(true);
    tell(t.clWait);
    dlg.querySelectorAll("[data-way]").forEach((x) => x.remove());
    try {
      await clipFonts();
      const out = await o.make(Object.assign({}, vals), $("clbox"), tell, alive);
      if (!alive()) return;
      off(false);
      if (!out) return;
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(out.blob);
      const show = out.blob.type === "image/gif" ? Object.assign(document.createElement("img"), { src: url, alt: o.title }) : Object.assign(document.createElement("video"), { src: url, controls: true, loop: true, muted: true, playsInline: true, autoplay: true });
      $("clbox").replaceChildren(show);
      const mb = out.blob.size / 1e6;
      tell(put(t.clDone, { s: fmtNum(out.seconds, 0), m: fmtNum(mb, 1) }) + (mb > 10 ? " " + t.clBig : ""));
      $("clgo").textContent = t.clAgain;
      $("clgo").classList.remove("go");
      const file = { blob: out.blob, url, name: out.name };
      const sendable = navigator.canShare && navigator.canShare({ files: [new File([out.blob], out.name, { type: out.blob.type })] });
      for (const way of imageWays(tell).filter((x) => x.k !== "copy" && (x.k !== "send" || sendable))) $("clbtns").appendChild(Object.assign(document.createElement("button"), { className: "btn go", textContent: s[way.k], onclick: () => way.run(file) })).dataset.way = way.k;
    } catch (e) {
      console.error(e);
      off(false);
      tell(t.clFail);
    }
  };
  kind();
  dlg.showModal();
}
