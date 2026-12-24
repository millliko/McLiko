import { h, esc, icon } from "./ui.js";
const base = new URL("../styles/", import.meta.url);
const sheets = {};
async function css(name) {
  sheets[name] ??= fetch(new URL(name + ".css", base)).then((r) => {
    if (!r.ok) throw new Error("样式没有读到：" + name);
    return r.text();
  });
  try {
    return await sheets[name];
  } catch (e) {
    delete sheets[name];
    throw e;
  }
}
const open = new Set();
const inset = (side) => {
  const d = document.createElement("div");
  d.style.cssText = `position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;padding-top:env(safe-area-inset-${side})`;
  document.documentElement.append(d);
  const n = parseFloat(getComputedStyle(d).paddingTop) || 0;
  d.remove();
  return n;
};
const BAR = { 812: 50, 844: 47, 852: 59, 874: 62, 896: 48, 926: 47, 932: 59, 956: 62 };
export function tall() {
  const h2 = window.innerHeight, gap = screen.height - h2;
  if (!navigator.standalone || window.innerWidth > h2 || gap > 100) return h2;
  const under = inset("top") > 0;
  if (gap >= 1) return under ? screen.height : h2;
  return under || window.innerWidth > 500 ? h2 : h2 - (inset("bottom") > 0 ? BAR[screen.height] || 62 : 20);
}
const size = () => ({ w: window.innerWidth, h: tall() });
function fit() {
  const s = size();
  for (const p of open) {
    p.host.style.width = s.w + "px";
    p.host.style.height = (p.cut ? p.cut() : s.h) + "px";
  }
}
const paper = () => document.documentElement.classList.toggle("mcl-paper", [...open].some((p) => !p.clear && p.host.style.display !== "none"));
const still = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
const EASE = { duration: 750, easing: "cubic-bezier(.3,.75,.2,1)", fill: "both" }, FULL = { clipPath: "inset(0px 0px 0px 0px round 0px)" };
let seed = null;
export function growFrom(el, round = 18) {
  const b = el.getBoundingClientRect();
  seed = { at: Date.now(), box: { clipPath: `inset(${b.top}px ${Math.max(0, window.innerWidth - b.right)}px ${Math.max(0, tall() - b.bottom)}px ${b.left}px round ${round}px)` } };
}
const SWALLOW = ["keydown", "keyup", "keypress", "click", "mousedown", "mouseup", "pointerdown", "pointerup", "touchstart", "touchend", "touchmove", "input", "change", "wheel"];
export class Page {
  static async create(o) {
    const p = new Page();
    const text = (await Promise.all(["base", ...o.css].map(css))).join("\n");
    p.id = o.id;
    p.clear = !!o.clear;
    p.onClose = o.onClose;
    p.cut = o.cut;
    p.host = document.createElement("div");
    p.host.className = "mcl-host";
    p.host.dataset.page = o.id;
    p.host.style.cssText = `position:fixed;left:0;top:0;margin:0;padding:0;z-index:${o.z || 3500};display:block;`;
    for (const t of SWALLOW) p.host.addEventListener(t, (e) => e.stopPropagation(), { passive: true });
    p.root = p.host.attachShadow({ mode: "open" });
    p.root.innerHTML = `<style>${text}</style><div class="app ${o.clear ? "clear" : ""}" role="dialog" aria-label="${esc(o.label)}"></div>`;
    p.app = p.root.querySelector(".app");
    p.app.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        p.layer ? p.hideSheet() : p.back?.();
      }
    });
    if (!open.size) window.addEventListener("resize", fit);
    open.add(p);
    document.body.append(p.host);
    fit();
    paper();
    if (seed && !o.clear) {
      if (Date.now() - seed.at < 4e3 && !still()) {
        p.seed = seed.box;
        p.host.animate([p.seed, FULL], { ...EASE, fill: "backwards" });
      }
      seed = null;
    }
    return p;
  }
  $(sel) {
    return this.app.querySelector(sel);
  }
  $$(sel) {
    return [...this.app.querySelectorAll(sel)];
  }
  actions(map, node = this.app) {
    node.addEventListener("click", async (e) => {
      const t = e.target.closest("[data-a]");
      if (!t || t.disabled) return;
      const f = map[t.dataset.a];
      if (!f) return;
      try {
        await f(t, e);
      } catch (err) {
        console.error("[McLiko]", err);
        globalThis.toastr?.error("这一步没有成功，原来的内容没有动。", "McLiko");
      }
    });
  }
  sheet(title, html, acts = {}, onHide) {
    this.hideSheet(true);
    const el = h(`<div class="layer"><div class="shade" data-a="_hide"></div><div class="sheet" role="dialog" aria-label="${esc(title)}"><div class="sh"><b>${esc(title)}</b><button data-a="_hide" aria-label="关闭">${icon("close")}</button></div><div class="sb"></div></div></div>`);
    el.querySelector(".sb").innerHTML = html;
    el.addEventListener("click", (e) => e.stopPropagation());
    this.actions({ ...acts, _hide: () => this.hideSheet() }, el);
    this.layer = el;
    this.onHide = onHide;
    this.app.append(el);
    return el;
  }
  hideSheet(silent) {
    if (!this.layer) return;
    const f = this.onHide;
    this.layer.remove();
    this.layer = null;
    this.onHide = null;
    if (!silent) f?.();
  }
  ask(title, text, yes = "确认", no = "取消") {
    return new Promise((res) => {
      let done = false;
      const end = (v) => {
        if (!done) {
          done = true;
          this.hideSheet(true);
          res(v);
        }
      };
      this.sheet(
        title,
        `<p class="note">${esc(text)}</p><div class="btns"><button class="soft" data-a="n">${esc(no)}</button><button class="black" data-a="y">${esc(yes)}</button></div>`,
        { y: () => end(true), n: () => end(false) },
        () => end(false)
      );
    });
  }
  fit() {
    fit();
  }
  show(v) {
    this.host.style.display = v ? "block" : "none";
    paper();
  }
  close() {
    if (!open.delete(this)) return;
    const host = this.host;
    if (this.seed && host.style.display !== "none" && !still()) {
      host.inert = true;
      host.style.pointerEvents = "none";
      for (const e of this.app.children) e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: "both" });
      host.animate([FULL, this.seed], EASE);
      setTimeout(() => host.remove(), 740);
    } else host.remove();
    paper();
    if (!open.size) window.removeEventListener("resize", fit);
    this.onClose?.();
  }
}
export function closeAll() {
  watch?.disconnect();
  watch = null;
  for (const p of [...open]) p.close();
}
export async function sheetOnly(id, title, html, acts = {}, onHide) {
  for (const p2 of [...open]) if (p2.id === "sheet:" + id) p2.close();
  const p = await Page.create({ id: "sheet:" + id, css: [], label: title, clear: true, z: 3600 });
  const wrap = Object.fromEntries(Object.entries(acts).map(([k, f]) => [k, (t, e) => f(t, e, p)]));
  p.sheet(title, html, wrap, () => {
    p.close();
    onHide?.();
  });
  return p;
}
let watch = null;
export function openNative(sel, back) {
  const box = document.querySelector(sel), c = box?.querySelector(".drawer-content");
  if (!c) return false;
  const hid = [...open].filter((p) => p.host.style.display !== "none");
  for (const p of hid) {
    p.hideSheet(true);
    p.show(false);
  }
  if (!c.classList.contains("openDrawer")) setTimeout(() => box.querySelector(".drawer-toggle")?.click(), 0);
  let seen = false;
  watch?.disconnect();
  watch = new MutationObserver(() => {
    if (c.classList.contains("openDrawer")) {
      seen = true;
      return;
    }
    if (!seen) return;
    watch.disconnect();
    watch = null;
    for (const p of hid) if (open.has(p)) p.show(true);
    back?.();
  });
  watch.observe(c, { attributes: true, attributeFilter: ["class"] });
  return true;
}
