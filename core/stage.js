import { h, esc, icon } from "./ui.js";
import { tall } from "./page.js";
let on = null;
const EASE = "cubic-bezier(.3,.7,.2,1)", still = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
const rgb = (c) => (/rgba?\(([^)]+)\)/.exec(c || "")?.[1] || "").split(",").map(parseFloat);
function ground() {
  const s = getComputedStyle(document.documentElement), a = rgb(s.getPropertyValue("--SmartThemeBlurTintColor")), t = rgb(s.getPropertyValue("--SmartThemeBodyColor")), o = a[3] ?? 1, under = (t[0] ?? 255) + (t[1] ?? 255) + (t[2] ?? 255) > 382 ? 28 : 255;
  return a.length < 3 ? "#1c1c1e" : `rgb(${a.slice(0, 3).map((x) => Math.round(x * o + under * (1 - o))).join(",")})`;
}
const LIGHT = "background:#fff!important;color:#33343a!important;text-shadow:none!important;color-scheme:light;--SmartThemeBodyColor:#33343a;--SmartThemeEmColor:#8b8c94;--SmartThemeQuoteColor:#a9abb5;--SmartThemeUnderlineColor:#54555e;--SmartThemeBlurTintColor:#fff;--SmartThemeChatTintColor:#fff;--SmartThemeUserMesBlurTintColor:#fff;--SmartThemeBotMesBlurTintColor:#fff;--SmartThemeBorderColor:#e6e6ea;--SmartThemeShadowColor:transparent;--SmartThemeCheckboxBgColorR:84;--SmartThemeCheckboxBgColorG:85;--SmartThemeCheckboxBgColorB:94;--SmartThemeCheckboxTickColor:#fff;--black30a:#f4f4f6;--black50a:#f4f4f6;--black70a:#f0f0f3;--black90a:#ececf0;--black100:#e4e4e9;--white20a:#e6e6ea;--white30a:#dcdce1;--white50a:#a3a4ab;--white60a:#8b8c94;--white70a:#74757d;--white100:#33343a;--grey10:#f4f4f6;--grey30:#e6e6ea;--grey50:#a3a4ab;--grey5050a:#dcdce1;--grey7070a:#e6e6ea;--grey75:#54555e;";
function css(o, w, H, top) {
  const box = "#" + CSS.escape(o.panel.id), hold = "#top-settings-holder", own = "#" + CSS.escape(o.drawer.id);
  return `${hold}{z-index:${o.z}!important;overflow:visible!important}${hold},${own}{transform:none!important;filter:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;background:none!important;box-shadow:none!important;border-color:transparent!important;contain:none!important;opacity:1!important;visibility:visible!important}
${hold}>*:not(${own}),${own}>.drawer-toggle{visibility:hidden!important}${hold}>*:not(${own}) *{visibility:hidden!important}
${box}{display:block!important;visibility:visible!important;position:fixed!important;left:0!important;top:calc(var(--mcliko-up,0px)*-1)!important;right:auto!important;bottom:auto!important;width:${w}px!important;height:${H}px!important;min-width:0!important;min-height:0!important;max-width:none!important;max-height:none!important;margin:0!important;padding:${top}px ${Math.max(16, (w - 620) / 2)}px calc(40px + env(safe-area-inset-bottom))!important;border:0!important;border-radius:0!important;box-shadow:none!important;overflow:hidden auto!important;overscroll-behavior:contain;opacity:1!important;z-index:9!important;box-sizing:border-box!important;${o.light ? LIGHT : `background:${o.ground}!important;`}}
${o.only ? `#rm_extensions_block .extensions_block>*:not(#extensions_settings,#extensions_settings2),#extensions_settings>*:not([data-mcl-on]),#extensions_settings2>*:not([data-mcl-on]),#rm_extensions_block [data-mcl-off][data-mcl-off]{display:none!important}#extensions_settings,#extensions_settings2{flex:1 1 100%!important;width:100%!important;max-width:none!important;min-width:0!important}[data-mcl-head]{display:none!important}` : ""}
${o.light ? `${box} input[type=checkbox]:not(:checked){filter:none!important;background-color:#d3d4db!important;border-color:transparent!important}` : ""}
body>.select2-container--open,body>.ui-autocomplete{z-index:${o.z + 30}!important}`;
}
export function openStage(o) {
  closeStage(true);
  const drawer = document.querySelector(o.drawer), panel = drawer?.querySelector(".drawer-content");
  if (!panel) return false;
  const s = { ...o, drawer, panel, marks: [], undo: [], z: o.live ? 3620 : 3450 }, st = document.createElement("style");
  const mark = (el, k) => {
    if (el) {
      el.setAttribute(k, "");
      s.marks.push([el, k]);
    }
  };
  if (!o.light) s.ground = ground();
  if (o.live) {
    const isOpen = () => panel.classList.contains("openDrawer"), flip = () => {
      const $ = globalThis.jQuery, was = $?.fx.off;
      if ($) $.fx.off = true;
      try {
        drawer.querySelector(".drawer-toggle")?.click();
      } finally {
        if ($) $.fx.off = was;
      }
    };
    if (!isOpen()) flip();
    const w2 = new MutationObserver(() => {
      if (on === s && !isOpen()) closeStage();
    });
    setTimeout(() => {
      if (on === s) w2.observe(panel, { attributes: true, attributeFilter: ["class"] });
    }, 700);
    s.undo.push(() => {
      w2.disconnect();
      if (isOpen()) flip();
    });
  }
  if (o.only) {
    const { el, box } = o.only;
    mark(box, "data-mcl-on");
    for (const id of ["extensions_settings", "extensions_settings2"]) {
      const c = document.getElementById(id);
      if (c && !c.contains(box)) mark(c, "data-mcl-off");
    }
    if (el !== box) {
      for (let n = el; n && n !== box; n = n.parentElement) for (const x of n.parentElement.children) if (x !== n && (x.matches(".inline-drawer") || x.querySelector(".inline-drawer"))) mark(x, "data-mcl-off");
    }
    const d = el.matches(".inline-drawer") ? el : el.querySelector(".inline-drawer"), head = d?.querySelector(":scope>.inline-drawer-header,:scope>.inline-drawer-toggle"), body = d?.querySelector(":scope>.inline-drawer-content");
    const flip = () => {
      const $ = globalThis.jQuery, was = $?.fx.off;
      if ($) $.fx.off = true;
      try {
        (d.querySelector(":scope>.inline-drawer-toggle") || head).click();
      } finally {
        if ($) $.fx.off = was;
      }
    };
    if (head && body) {
      if (getComputedStyle(body).display === "none") {
        flip();
        s.undo.push(() => {
          if (body.isConnected && getComputedStyle(body).display !== "none") flip();
        });
      }
      mark(head, "data-mcl-head");
    }
  }
  s.bar = document.createElement("div");
  s.bar.className = "mcl-host";
  s.bar.dataset.page = "stage";
  s.bar.style.cssText = `position:fixed;left:0;top:calc(var(--mcliko-up,0px)*-1);margin:0;padding:0;z-index:${s.z + 10};display:block`;
  s.bar.attachShadow({ mode: "open" }).append(h(`<div class="b"><style>:host{all:initial}.b{box-sizing:border-box;display:flex;align-items:center;gap:2px;height:100%;padding:env(safe-area-inset-top) 18px 0 6px;color:${o.light ? "#33343a" : "var(--SmartThemeBodyColor)"};background:${o.light ? "#fff" : s.ground};font:500 15px/1 -apple-system,"PingFang SC","Hiragino Sans",sans-serif;letter-spacing:.3px;white-space:nowrap}.b button{all:unset;display:grid;place-items:center;width:44px;height:52px;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}.b button:focus-visible{outline:1.5px solid #777;outline-offset:-6px;border-radius:12px}.b svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}.b span{overflow:hidden;text-overflow:ellipsis;line-height:22px}</style><button aria-label="返回">${icon("back")}</button><span>${esc(o.title)}</span></div>`));
  s.bar.shadowRoot.querySelector("button").addEventListener("click", (e) => {
    e.stopPropagation();
    closeStage();
  });
  for (const t of ["pointerdown", "mousedown", "touchstart", "click"]) s.bar.addEventListener(t, (e) => e.stopPropagation(), { passive: true });
  const probe = h('<div style="position:fixed;visibility:hidden;padding-top:env(safe-area-inset-top)"></div>');
  document.body.append(probe);
  const safe = parseFloat(getComputedStyle(probe).paddingTop) || 0;
  probe.remove();
  const fit = () => {
    const w2 = window.innerWidth, H2 = tall();
    st.textContent = css(s, w2, H2, 56 + safe);
    s.bar.style.width = w2 + "px";
    s.bar.style.height = 52 + safe + "px";
  };
  fit();
  document.head.append(st);
  document.body.append(s.bar);
  window.addEventListener("resize", fit);
  s.undo.push(() => window.removeEventListener("resize", fit), () => st.remove(), () => s.bar.remove(), () => {
    for (const [e, k] of s.marks) e.removeAttribute(k);
  });
  const keep = panel.scrollTop;
  panel.scrollTop = 0;
  s.undo.unshift(() => {
    panel.scrollTop = keep;
  });
  const w = window.innerWidth, H = tall(), r = o.from?.getBoundingClientRect();
  s.way = still() ? [{ opacity: 0 }, { opacity: 1 }] : r ? [{ clipPath: `inset(${r.top}px ${Math.max(0, w - r.right)}px ${Math.max(0, H - r.bottom)}px ${r.left}px round 16px)` }, { clipPath: "inset(0px 0px 0px 0px round 0px)" }] : [{ transform: `translateX(${w}px)` }, { transform: "translateX(0px)" }];
  s.ms = still() ? 200 : r ? 620 : 500;
  for (const e of [panel, s.bar]) e.animate(s.way, { duration: s.ms, easing: EASE });
  if (o.shown) setTimeout(() => {
    if (on === s) o.shown();
  }, s.ms + 60);
  on = s;
  return true;
}
export function closeStage(now) {
  const s = on;
  if (!s) return;
  on = null;
  const end = () => {
    for (const f of s.undo) try {
      f();
    } catch (e) {
      console.error("[McLiko]", e);
    }
    if (now !== true) s.onClose?.();
  };
  if (now === true) {
    s.leave?.();
    s.panel.getAnimations().forEach((a) => a.cancel());
    end();
    return;
  }
  s.leave?.();
  s.bar.inert = true;
  let done = false;
  const once = () => {
    if (!done) {
      done = true;
      end();
      s.last.forEach((a) => a.cancel());
    }
  };
  s.last = [s.panel, s.bar].map((e) => e.animate([...s.way].reverse(), { duration: s.ms, easing: EASE, fill: "forwards" }));
  s.last[0].onfinish = once;
  setTimeout(once, s.ms + 200);
}
export const staged = () => !!on;
