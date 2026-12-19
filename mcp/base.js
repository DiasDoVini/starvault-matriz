// What every page's agent needs: finding heroes and cards by name, and the page's HTML as plain text.
"use strict";

const AB = {
  fail(text) {
    throw new Error(text);
  },
  round: (v, d = 1) => (v == null || !isFinite(v) ? null : Math.round(v * 10 ** d) / 10 ** d),
  flat: (s) =>
    String(s)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim(),
  /** The item of a list meant by a text: its key or its name in either language, whole or a part only it has. */
  find(list, text, what) {
    const want = AB.flat(text);
    const all = (x) => [x.key, x.name.en, x.name.pt].map(AB.flat);
    const exact = list.filter((x) => all(x).includes(want));
    if (exact.length) return exact[0];
    const part = want ? list.filter((x) => all(x).some((n) => n.includes(want))) : [];
    if (part.length === 1) return part[0];
    AB.fail(`${part.length ? "More than one" : "No"} ${what} matches "${text}". ${part.length ? "Did you mean" : "Known"}: ${(part.length ? part : list).map((x) => `${x.name.en} (${x.key})`).join(", ")}`);
  },
  hero: (text) => AB.find(HEROES, text, "hero").key,
  /** A hero, or a tower, the core, a creep or the Titan. */
  unit: (text) => AB.find(D.heroes, text, "hero or unit").key,
  card: (text) => AB.find(D.cards, text, "card").key,
  /** Cards as the pages keep them: [key, copies]. Accepts names or {card, copies}. */
  cards(list, warn) {
    const out = [];
    for (const c of list || []) {
      const key = AB.card(typeof c === "string" ? c : c.card);
      const n = (typeof c === "object" && c.copies) || 1;
      const have = out.find((x) => x[0] === key);
      if (have) have[1] += n;
      else out.push([key, n]);
    }
    for (const c of out)
      if (c[1] > CARD[c[0]].maxQ) {
        warn.push(`${CARD[c[0]].name.en}: at most ${CARD[c[0]].maxQ} copies; used ${CARD[c[0]].maxQ}`);
        c[1] = CARD[c[0]].maxQ;
      }
    const active = out.filter(([k]) => isActive(k)).length;
    const passive = out.filter(([k]) => !isActive(k) && CARD[k].kind !== "survival").length;
    if (active > PLACES.active || passive > PLACES.passive) warn.push(`The shop has ${PLACES.passive} places for passive cards and ${PLACES.active} for active ones; this kit has ${passive} and ${active}, so it can't be bought in the game`);
    return out;
  },
  named: (cards) => cards.map(([k, q]) => nm(CARD[k].name) + (q > 1 ? ` x${q}` : "")),
  /** Masteries said as option 1 or 2 (null = none), as the pages keep them: 0, 1 or null. */
  mast(list, level, hero, warn) {
    return [0, 1, 2].map((tier) => {
      const m = (list || [])[tier];
      if (m == null) return null;
      if (level < 5 * (tier + 1)) warn.push(`${nm(HERO[hero].name)}: the mastery of level ${5 * (tier + 1)} has no effect at level ${level}`);
      return m - 1;
    });
  },
  /** The page's HTML as lines of text; a struck-out value is what it was before. */
  text: (html) =>
    html
      .replace(/<svg[\s\S]*?<\/svg>/g, "")
      .replace(/<s>(.*?)<\/s>/g, "(was $1)")
      .replace(/<\/(tr|li|p|h2|h3|div|article|ul|table|label|figcaption)>|<br>/g, "\n")
      .replace(/<\/(td|th|span|b|small|button|em)>/g, " ")
      .replace(/<[^>]*>/g, "")
      .replace(/&(amp|lt|gt|quot);/g, (_, k) => ({ amp: "&", lt: "<", gt: ">", quot: '"' })[k])
      .split("\n")
      .map((l) => l.replace(/\s+/g, " ").trim())
      .filter(Boolean)
      .join("\n"),
  warned: (warn) => (warn.length ? [...new Set(warn)] : undefined),
};

// the pages that draw pictures load their images from the site's files
if (typeof picture === "function") {
  const loaded = new Map();
  const part = (hex, i) => parseInt(hex.slice(1 + 2 * i, 3 + 2 * i), 16);
  // (a drawing read outside a browser doesn't know how to mix colours)
  const mixed = (svg) => svg.replace(/color-mix\(in srgb, (#\w{6}) (\d+)%, (#\w{6})\)/g, (_, a, p, b) => "#" + [0, 1, 2].map((i) => Math.round((part(a, i) * p + part(b, i) * (100 - p)) / 100).toString(16).padStart(2, "0")).join(""));
  const DRAWING = "data:image/svg+xml;utf8,";
  picture = (src) => {
    if (!loaded.has(src)) loaded.set(src, HOST.image(src.startsWith(DRAWING) ? DRAWING + encodeURIComponent(mixed(decodeURIComponent(src.slice(DRAWING.length)))) : src).catch(() => null));
    return loaded.get(src);
  };
}
