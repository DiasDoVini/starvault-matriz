// The little of a browser that this site's pages need to run without one, for the StarVault MCP (see mcp.html).
// Nothing is shown: what a page writes into its elements is only kept, and its drawings go to HOST's canvas.
"use strict";

var window = globalThis;
var self = globalThis;
{
  const { URL, TextEncoder, TextDecoder, btoa, atob, setTimeout, clearTimeout, performance } = HOST.web;
  Object.assign(globalThis, { URL, TextEncoder, TextDecoder, btoa, atob, setTimeout, clearTimeout, performance });
  const nothing = () => {};

  class Element {
    constructor(tag) {
      Object.assign(this, { tagName: String(tag || "div").toUpperCase(), innerHTML: "", textContent: "", value: "", className: "", id: "", hidden: false, open: false, disabled: false, checked: false, isConnected: false });
      Object.assign(this, { dataset: {}, children: [], clientWidth: 1000, clientHeight: 1000, offsetWidth: 0, offsetHeight: 0, scrollLeft: 0, scrollTop: 0 });
      this.style = { setProperty: nothing, removeProperty: nothing };
      this.classList = { add: nothing, remove: nothing, toggle: nothing, contains: () => false };
    }
    querySelector() {
      return new Element();
    }
    querySelectorAll() {
      return [];
    }
    closest() {
      return new Element();
    }
    contains() {
      return true;
    }
    appendChild(x) {
      return x;
    }
    insertBefore(x) {
      return x;
    }
    getBoundingClientRect() {
      return { left: 0, top: 0, right: 1000, bottom: 1000, width: 1000, height: 1000, x: 0, y: 0 };
    }
    getAttribute() {
      return null;
    }
  }
  for (const f of ["addEventListener", "removeEventListener", "setAttribute", "removeAttribute", "append", "prepend", "replaceChildren", "remove", "focus", "blur", "click", "showModal", "close", "scrollIntoView", "scrollTo", "setPointerCapture", "releasePointerCapture", "insertAdjacentHTML"]) Element.prototype[f] = nothing;

  const byId = new Map();
  const canvas = () => {
    const c = HOST.canvas().createCanvas(1, 1);
    c.toBlob = (ok) => c.encode("png").then(ok, () => ok(null));
    return c;
  };
  const kept = () => {
    const m = new Map();
    return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => void m.set(k, String(v)), removeItem: (k) => void m.delete(k) };
  };
  globalThis.document = {
    title: "",
    body: new Element("body"),
    documentElement: new Element("html"),
    activeElement: null,
    currentScript: { src: HOST.site + "page.js" },
    addEventListener: nothing,
    removeEventListener: nothing,
    contains: () => true,
    getElementById(id) {
      if (!byId.has(id)) byId.set(id, new Element());
      return byId.get(id);
    },
    querySelector: () => new Element(),
    querySelectorAll: () => [],
    createElement: (tag) => (tag === "canvas" ? canvas() : new Element(tag)),
  };
  Object.assign(globalThis, {
    localStorage: kept(),
    sessionStorage: kept(),
    navigator: { language: "en" },
    location: { href: HOST.site + HOST.page + ".html", origin: new URL(HOST.site).origin, pathname: new URL(HOST.site).pathname + HOST.page + ".html", protocol: "https:", hash: "", search: "" },
    history: { replaceState: nothing, pushState: nothing },
    console: { log: nothing, warn: nothing, info: nothing, error: (...a) => HOST.log(a.map((x) => (x && x.stack) || String(x)).join(" ")) },
    innerWidth: 1400,
    innerHeight: 900,
    devicePixelRatio: 1,
    addEventListener: nothing,
    removeEventListener: nothing,
    matchMedia: () => ({ matches: false, addEventListener: nothing }),
    requestAnimationFrame: () => 1,
    cancelAnimationFrame: nothing,
    alert: nothing,
    confirm: () => false,
    prompt: () => null,
    HTMLCanvasElement: class {},
    ResizeObserver: class {
      observe() {}
      disconnect() {}
    },
    // the fights' worker runs right here, and answers before postMessage returns
    Worker: class {
      postMessage(data) {
        const out = HOST.fights(data);
        if (this.onmessage) this.onmessage({ data: out });
      }
      terminate() {}
    },
  });
}
