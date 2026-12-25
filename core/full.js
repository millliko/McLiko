import { settings, save } from "./st.js";
import * as faces from "./faces.js";
import { inset } from "./page.js";
const root = document.documentElement;
export const patched = () => !!document.getElementById("lf-fullscreen-fix");
const theme = () => faces.key() || "-";
const rec = () => settings().full[theme()];
export const choice = () => rec()?.pick || "";
export function choose(v) {
  settings().full[theme()] = { ...rec(), pick: v };
  save();
  apply();
}
let top = 0, bottom = 0, guard = null, strip = null, mode = "", seen = "";
const mark = () => {
  const s = faces.css();
  let a = 7;
  for (let i = 0; i < s.length; i += 7) a = Math.imul(a, 31) + s.charCodeAt(i) | 0;
  return "2." + s.length + "." + a + "." + Math.round(top);
};
const visible = (e) => {
  const r = e.getBoundingClientRect();
  if (r.width < 4 || r.height < 4) return null;
  const s = getComputedStyle(e);
  return s.visibility === "hidden" || +s.opacity < 0.05 ? null : r;
};
const ICONS = "#top-settings-holder .drawer-icon,#top-settings-holder button,#top-bar button,#sheld>:not(#chat,#form_sheld) button";
function hit() {
  return [...document.querySelectorAll(ICONS)].some((e) => {
    const r = e.matches(".drawer-icon") && getComputedStyle(e).display !== "none" ? e.getBoundingClientRect() : visible(e);
    if (!r || r.width < 4 || r.top >= top - 4 || r.bottom <= 0 || r.right <= 0 || r.left >= innerWidth) return false;
    return !e.closest(".closedDrawer");
  });
}
function measure() {
  const had = [...root.classList];
  root.classList.remove("mcliko-low", "st-auto");
  root.classList.add("mcliko-full", "st-bleed");
  try {
    return hit() ? "off" : "on";
  } finally {
    root.className = had.join(" ");
  }
}
function cap() {
  const b = document.getElementById("top-bar"), r = b && visible(b), s = r && getComputedStyle(b);
  if (!r || r.top > top + 1 || r.width < innerWidth * 0.95) {
    strip?.remove();
    strip = null;
    return;
  }
  if (!strip?.isConnected) {
    strip = document.createElement("div");
    strip.id = "mcliko-strip";
    document.body.append(strip);
  }
  strip.style.background = s.backgroundColor;
  strip.style.backdropFilter = strip.style.webkitBackdropFilter = s.backdropFilter || s.webkitBackdropFilter || "";
}
const bare = () => {
  root.style.removeProperty("--mcliko-foot");
  root.classList.remove("mcliko-foot", "mcliko-wide");
};
function foot() {
  bare();
  if (!bottom || root.classList.contains("st-kb")) return;
  const low = () => Math.max(0, ...[...document.querySelectorAll("#send_form .interactable,#send_form textarea,#send_but,#options_button,#extensionsMenuButton")].map((e) => visible(e)?.bottom || 0)), line = innerHeight - bottom, first = low(), need = first - line;
  if (!first || need < 5 || need > bottom + 2) return;
  for (const id of ["send_form", "form_sheld"]) {
    const f = document.getElementById(id), s = f && getComputedStyle(f), wide = id === "send_form";
    if (!f || wide && (f.getBoundingClientRect().width < innerWidth * 0.95 || /, 0\)$|transparent/.test(s.backgroundColor))) continue;
    root.style.setProperty("--mcliko-foot", (parseFloat(s.paddingBottom) || 0) + need + "px");
    root.classList.add("mcliko-foot");
    root.classList.toggle("mcliko-wide", wide);
    if (low() <= line + 4) return;
    bare();
  }
}
export function clear() {
  guard?.disconnect();
  guard = null;
  strip?.remove();
  strip = null;
  mode = "";
  root.classList.remove("mcliko-low", "mcliko-full", "mcliko-foot", "mcliko-wide");
  root.style.removeProperty("--mcliko-foot");
  if (root.style.getPropertyValue("--st-fullbleed") !== "") root.style.removeProperty("--st-fullbleed");
  root.style.removeProperty("--st-fullbleed");
}
const live = () => patched() && root.classList.contains("st-app") && innerHeight > innerWidth && (top = inset("top")) > 0;
export function apply() {
  if (!live()) {
    clear();
    seen = "";
    return;
  }
  bottom = inset("bottom");
  clear();
  let m = "on";
  if (!root.classList.contains("mcliko-root")) {
    const r = rec(), k = mark();
    m = r?.pick;
    if (!m) {
      m = r?.key === k && r.auto;
      if (!m) {
        m = /--st-fullbleed\s*:\s*[^;}\s]/.test(faces.css()) ? "on" : measure();
        settings().full[theme()] = { ...r, auto: m, key: k };
        save();
      }
    }
  }
  mode = m;
  for (const d of cut) d.style.removeProperty("max-height");
  cut.clear();
  root.classList.remove("st-auto");
  root.classList.toggle("st-bleed", m === "on");
  root.classList.add(m === "on" ? "mcliko-full" : "mcliko-low");
  if (m === "on") root.style.setProperty("--st-fullbleed", "1");
  else {
    root.style.setProperty("--st-fullbleed", " ");
    cap();
    guard = new MutationObserver(() => {
      if (root.classList.contains("st-bleed") || root.classList.contains("st-auto")) root.classList.remove("st-bleed", "st-auto");
    });
    guard.observe(root, { attributes: true, attributeFilter: ["class"] });
  }
  foot();
  seen = theme();
}
const eased = new Map();
function ease(e) {
  if (mode !== "on" || eased.has(e) || !e.isConnected || e.id.startsWith("mcliko") || e.classList.contains("mcl-host") || e.matches("#bg1,#bg_custom,#sheld,#top-bar,#top-settings-holder,#preloader,#loader,dialog,iframe,script,style")) return;
  const s = getComputedStyle(e);
  if (s.position !== "fixed" || s.display === "none") return;
  const r = e.getBoundingClientRect();
  if (r.top > 2 || r.width < innerWidth * 0.95 || r.height < innerHeight * 0.95) return;
  const covered = () => [...e.querySelectorAll("button,[role=button],[onclick],a[href],input,select,.menu_button,.interactable")].some((x) => {
    const b = visible(x);
    return b && b.top < top - 4 && b.bottom > 0;
  });
  if (!covered()) return;
  const was = e.getAttribute("style"), back = () => {
    if (was === null) e.removeAttribute("style");
    else e.setAttribute("style", was);
  };
  e.style.setProperty("box-sizing", "border-box", "important");
  e.style.setProperty("padding-top", (parseFloat(s.paddingTop) || 0) + top + "px", "important");
  if (covered()) {
    back();
    return;
  }
  eased.set(e, back);
}
const cut = new Set();
function shorten(d) {
  if (!d.classList.contains("openDrawer")) {
    if (cut.delete(d)) d.style.removeProperty("max-height");
    return;
  }
  if (!mode || cut.has(d) || d.style.position === "fixed") return;
  const r = d.getBoundingClientRect(), over = r.bottom - innerHeight;
  if (over < 2 || r.height - over < 200) return;
  d.style.setProperty("max-height", r.height - over + "px", "important");
  cut.add(d);
}
export function start(scope) {
  if (!patched()) return;
  let t = 0;
  const soon = () => {
    clearTimeout(t);
    t = setTimeout(() => {
      if (!scope.closed) apply();
    }, 350);
  };
  scope.add(() => {
    clearTimeout(t);
    clear();
    for (const [e, back] of eased) if (e.isConnected) back();
    eased.clear();
  });
  scope.on(window, "orientationchange", soon);
  scope.on(document, "change", (e) => {
    if (e.target?.id === "themes") apply();
  });
  globalThis.jQuery?.("#themes").on("change.mclikofull", () => queueMicrotask(apply));
  scope.add(() => globalThis.jQuery?.("#themes").off("change.mclikofull"));
  const look = (e) => {
    if (e.nodeType === 1) requestAnimationFrame(() => {
      if (!scope.closed) ease(e);
    });
  }, eye = new MutationObserver((l) => {
    for (const m of l) if (m.type === "attributes") look(m.target);
  }), watch = (e) => {
    if (e.nodeType === 1 && !eased.has(e) && !e.classList.contains("mcl-host")) {
      eye.observe(e, { attributes: true, attributeFilter: ["class", "style", "open"] });
      look(e);
    }
  };
  scope.observe(document.body, { childList: true }, (l) => l.forEach((m) => m.addedNodes.forEach(watch)));
  scope.add(() => eye.disconnect());
  for (const e of document.body.children) watch(e);
  for (const d of document.querySelectorAll("#top-settings-holder .drawer-content")) scope.observe(d, { attributes: true, attributeFilter: ["class"] }, () => {
    shorten(d);
    setTimeout(() => {
      if (!scope.closed && mode) shorten(d);
    }, 320);
  });
  scope.add(() => {
    for (const d of cut) d.style.removeProperty("max-height");
    cut.clear();
  });
  apply();
}
