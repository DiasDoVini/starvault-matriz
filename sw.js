// The site without the network, for the phone with it installed (or any browser that comes back): it keeps the pages,
// the files they load and the pictures already seen. A page always tries the network first, so a new version shows up as
// soon as there is one; the files with a version in their address (?v=…) never change, so they come from here.
"use strict";

const CACHE = "sv-1";
const PAGES = ["./", "index.html", "matrix.html", "duel.html", "ranking.html", "heroes.html", "cards.html", "teams.html", "map.html", "patch.html", "mcp.html"];
// (the MCP packages are big and only downloaded once: never kept)
const SKIP = /\/mcp\/download\/|\.(?:mp4|webm|zip|tgz|mcpb)$/;

/** Keeps a page and everything its <script> and <link> load. */
async function keep(cache, page) {
  const res = await fetch(page, { cache: "reload" });
  if (!res.ok) return;
  const text = await res.clone().text();
  await cache.put(page, res);
  const files = [...text.matchAll(/(?:src|href)="([\w./-]+\.(?:js|css|woff2|webp|svg)(?:\?v=\w+)?)"/g)].map((m) => m[1]);
  await Promise.allSettled(files.map((f) => cache.match(f).then((hit) => hit || cache.add(f))));
}

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((cache) => Promise.allSettled(PAGES.map((p) => keep(cache, p)))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

/** A file with a version: what is kept, or the network (and then it is kept, and its older versions go). */
async function versioned(req) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) {
    await cache.put(req, res.clone());
    const path = new URL(req.url).pathname;
    for (const old of await cache.keys()) {
      const u = new URL(old.url);
      if (u.pathname === path && u.search !== new URL(req.url).search) cache.delete(old);
    }
  }
  return res;
}

/** A page: the network, kept for later; without it, what was kept (or the first page). */
async function page(req) {
  const cache = await caches.open(CACHE);
  try {
    const res = await fetch(req);
    if (res.ok) cache.put(req, res.clone());
    return res;
  } catch (err) {
    return (await cache.match(req, { ignoreSearch: true })) || (await cache.match("index.html")) || Response.error();
  }
}

/** Anything else (pictures, data): what was kept at once, and a fresh copy for next time. */
async function other(req) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(req);
  const fresh = fetch(req)
    .then((res) => {
      if (res.ok) cache.put(req, res.clone());
      return res;
    })
    .catch(() => null);
  return hit || (await fresh) || Response.error();
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin || SKIP.test(url.pathname)) return;
  if (req.mode === "navigate" || url.pathname.endsWith(".html") || url.pathname.endsWith("/")) e.respondWith(page(req));
  else if (/[?&]v=\w+/.test(url.search)) e.respondWith(versioned(req));
  else e.respondWith(other(req));
});
