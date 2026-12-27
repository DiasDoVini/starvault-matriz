// What every page has around it: the small menu of the bar and the page's sections. Phones show one section at a time;
// wider screens show them all, and the same buttons go to the place.
"use strict";

(() => {
  const narrow = matchMedia("(max-width: 860px)");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  // ---------------------------------------------------------------- the menu
  const btn = document.getElementById("menuBtn");
  const menu = document.getElementById("menu");
  let veil = null;
  const setMenu = (open) => {
    if (open === menu.classList.contains("open")) return;
    menu.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", open);
    if (veil) veil.remove();
    veil = null;
    if (open && narrow.matches) {
      veil = document.createElement("div");
      veil.className = "veil";
      document.body.appendChild(veil);
    }
  };
  btn.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
  document.addEventListener("click", (e) => {
    // (the language can be tried without the menu going away)
    if (!e.target.closest("#menuBtn, .lang, #installBtn")) setMenu(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !menu.classList.contains("open")) return;
    setMenu(false);
    btn.focus();
  });

  // ---------------------------------------------------------------- on the phone, like an app
  // (the published site only: the copy on this computer stays as it is on disk)
  if ("serviceWorker" in navigator && (location.protocol === "https:" || localStorage.getItem("sv_sw"))) navigator.serviceWorker.register("sw.js").catch(() => {});
  const install = document.getElementById("installBtn");
  const how = document.getElementById("installHow");
  const installed = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  let ask = null;
  if (install && !installed) {
    // Chrome and Edge offer it themselves; Safari on the iPhone only from its Share button
    addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      ask = e;
      install.hidden = false;
    });
    addEventListener("appinstalled", () => (install.hidden = true));
    if (/iPhone|iPad|iPod/.test(navigator.userAgent)) install.hidden = false;
    install.addEventListener("click", async () => {
      if (!ask) return void (how.hidden = !how.hidden);
      ask.prompt();
      await ask.userChoice.catch(() => null);
      ask = null;
      install.hidden = true;
    });
  }

  // ---------------------------------------------------------------- the sections
  const bar = document.getElementById("tabs");
  if (!bar) return;
  const main = document.querySelector("main");
  const buttons = [...bar.querySelectorAll("[data-tab]")];
  const parts = [...main.querySelectorAll("[data-tab]")].filter((x) => !bar.contains(x));
  const KEY = "sv_tab:" + location.pathname.split("/").pop().replace(".html", "");
  bar.classList.toggle("few", buttons.length < 4);

  const mark = (key) => {
    main.dataset.now = key;
    for (const b of buttons) {
      const on = b.dataset.tab === key;
      b.classList.toggle("on", on);
      b.setAttribute("aria-current", on);
      if (on) bar.scrollLeft = b.offsetLeft - (bar.clientWidth - b.offsetWidth) / 2;
    }
  };
  const show = (key) => {
    mark(key);
    for (const x of parts) x.classList.toggle("now", x.dataset.tab === key);
    try {
      sessionStorage.setItem(KEY, key);
    } catch (e) {}
    // what is drawn at the width it has needs to know that it has one now
    if (narrow.matches) document.dispatchEvent(new Event("svtab"));
  };
  const go = (key) => {
    show(key);
    const smooth = calm.matches ? "auto" : "smooth";
    if (narrow.matches) {
      // a section is read from its top, with the buttons still in sight
      const top = bar.getBoundingClientRect().top + scrollY;
      if (getComputedStyle(bar).position === "sticky" && scrollY > place()) scrollTo({ top: place() });
      else if (scrollY > top) scrollTo({ top });
    } else parts.find((x) => x.dataset.tab === key).scrollIntoView({ behavior: smooth, block: "start" });
  };
  /** Where the buttons are in the page when they aren't stuck to the top. */
  const place = () => {
    const before = bar.previousElementSibling;
    return before && before.offsetHeight ? before.getBoundingClientRect().bottom + scrollY : main.getBoundingClientRect().top + scrollY;
  };
  bar.addEventListener("click", (e) => {
    const b = e.target.closest("[data-tab]");
    if (b) go(b.dataset.tab);
  });
  // a link to a place of the page opens the section it is in
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    const to = a && document.getElementById(a.getAttribute("href").slice(1));
    const part = to && to.closest("[data-tab]");
    if (!part) return;
    show(part.dataset.tab);
    if (to.tagName === "DETAILS") to.open = true;
  });
  // on wide screens the button of the section being read lights up
  let wait = 0;
  const follow = () => {
    wait = 0;
    if (narrow.matches) return;
    const line = bar.getBoundingClientRect().bottom + 120;
    let key = parts[0].dataset.tab,
      best = -Infinity;
    for (const x of parts) {
      const at = x.getBoundingClientRect().top;
      // (side by side, the first one)
      if (x.offsetHeight && at <= line && at > best + 1) [key, best] = [x.dataset.tab, at];
    }
    if (main.dataset.now !== key) mark(key);
  };
  addEventListener("scroll", () => (wait = wait || requestAnimationFrame(follow)), { passive: true });
  narrow.addEventListener("change", () => show(main.dataset.now));

  let first = null;
  try {
    first = sessionStorage.getItem(KEY);
  } catch (e) {}
  show(buttons.some((b) => b.dataset.tab === first) ? first : buttons[0].dataset.tab);
  window.openSection = go;
})();
