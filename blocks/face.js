import { ctx, settings, save, toast, inChat, generating, stModule } from "../core/st.js";
import { h, esc } from "../core/ui.js";
import { sheetOnly, tall, closeAll } from "../core/page.js";
import * as faces from "../core/faces.js";
import * as works from "../core/works.js";
import * as full from "../core/full.js";
import { copyCss } from "../core/loading.js";
const DOWN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 9 7 7 7-7"/></svg>';
const R = (x, y, w, h2, r, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h2}" rx="${r}" fill="${f}"/>`, C = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const LIST = R(0, 0, 110, 150, 0, "#fff") + C(17, 20, 6, "#c9cbd2") + R(28, 16, 26, 3.4, 1.7, "#1b1b1d") + R(28, 22, 16, 2.4, 1.2, "#c4c4ca") + [["#8f929b", 24, 56], ["#b7b9c1", 30, 44], ["#6f727b", 20, 60], ["#a3a6ae", 27, 38]].map(([c, a, b], i) => C(17, 42 + i * 22, 7, c) + R(30, 37 + i * 22, a, 3.4, 1.7, "#3a3a3f") + R(30, 44 + i * 22, b, 2.4, 1.2, "#d0d0d5")).join("") + '<path d="M110 118a32 32 0 0 0-32 32" stroke="#c4c4ca" fill="none"/>' + C(95, 135, 4.5, "#1b1b1d");
const solid = (c) => {
  const m = /rgba?\(([^)]+)\)/.exec(c || ""), a = m ? m[1].split(",").map(parseFloat) : null;
  if (!a) return "";
  const o = a[3] ?? 1;
  return `rgb(${a.slice(0, 3).map((x) => Math.round(x * o + 255 * (1 - o))).join(",")})`;
};
function skin() {
  const p = ctx().powerUserSettings, e = faces.css() && works.byTheme(p.theme), bg = solid(p.blur_tint_color) || "#e9e9ed", ink = solid(p.main_text_color) || "#444", q = solid(p.quote_text_color) || "#777";
  if (e) return `<image href="${esc(works.cover(e))}" x="-20" width="150" height="150" preserveAspectRatio="xMidYMid slice"/>` + R(10, 30, 88, 36, 8, "#ffffffc8") + [66, 74, 48].map((w, i) => R(18, 38 + i * 9, w, 2.8, 1.4, "#55565e")).join("") + R(40, 82, 58, 24, 8, "#5b5d66") + R(50, 92.5, 38, 2.8, 1.4, "#fff") + R(12, 130, 86, 10, 5, "#ffffffc8");
  return R(0, 0, 110, 150, 0, bg) + R(12, 15, 34, 4, 2, ink) + R(10, 30, 88, 46, 8, "#ffffff8c") + [60, 68, 40].map((w, i) => R(19, 41 + i * 9.5, w, 2.8, 1.4, ink)).join("") + R(40, 87, 58, 24, 8, q) + R(50, 97.5, 38, 2.8, 1.4, "#fff") + R(12, 127, 86, 12, 6, "#ffffffa0");
}
let seq = 0;
const card = (art, x, y) => {
  const id = "fc" + ++seq;
  return `<g transform="translate(${x} ${y}) scale(.8)"><clipPath id="${id}"><rect width="110" height="150" rx="19"/></clipPath><g clip-path="url(#${id})">${art}</g><rect width="110" height="150" rx="19" fill="none" stroke="#c9c9ce" stroke-width="1.500"/></g>`;
};
const pic = (m) => {
  const s = skin(), [a, b] = m === "all" ? [LIST, LIST] : m === "chat" ? [s, LIST] : [s, s];
  return `<svg viewBox="0 0 150 150" aria-hidden="true">${card(b, 58, 4)}${card(a, 4, 24)}</svg>`;
};
const picks = (now) => `<div class="fk">${["all", "chat", "none"].map((m) => `<button data-a="f-pick" data-m="${m}" aria-pressed="${m === now}">${pic(m)}<span class="cut">${esc(faces.label(m))}</span></button>`).join("")}</div>`;
const seg = (a, list, now, attr = "") => `<div class="fs">${list.map(([k, t]) => `<button data-a="${a}" data-v="${k}"${attr} aria-pressed="${k === now}"><span class="cut">${esc(t)}</span></button>`).join("")}</div>`;
const screen = () => full.patched() ? `<div class="fr">全屏${seg("f-full", [["", "自动"], ["on", "铺满"], ["off", "避开状态栏"]], full.choice())}</div>` : "";
export const button = () => `<button class="fb" data-a="face" aria-label="界面"><span class="cut">${esc(faces.label(faces.mode()))}</span>${DOWN}</button>`;
let ready = null;
export function view(open) {
  copyCss().then((f2) => {
    ready = f2;
  });
  const m = faces.mode(), f = settings().enabled ? faces.get() : faces.NONE(), n = faces.name();
  return `<div class="ft">界面</div>${picks(m)}<button class="fr" data-a="f-each" aria-expanded="${!!open}">逐页选择${DOWN}</button><div class="fo${open ? " o" : ""}"><div>${faces.PARTS.map(([k, t]) => `<div class="fl">${t}${seg("f-one", [["1", "McLiko"], ["", n]], f[k] ? "1" : "", ` data-k="${k}"`)}</div>`).join("")}</div></div>${screen()}<button class="fr" data-a="f-load">复制加载页样式</button>`;
}
const still = () => matchMedia("(prefers-reduced-motion:reduce)").matches, wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function veil(from, color, work) {
  const W = window.innerWidth, H = Math.max(tall(), window.innerHeight), b = from?.getBoundingClientRect(), d = h(`<div style="position:fixed;left:0;top:calc(var(--mcliko-up,0px)*-1);width:${W}px;height:${H}px;z-index:9990;background:${color}"></div>`);
  document.body.append(d);
  const grow = still() || !b ? [{ opacity: 0 }, { opacity: 1 }] : [{ clipPath: `inset(${b.top}px ${W - b.right}px ${H - b.bottom}px ${b.left}px round 22px)`, opacity: 0.4 }, { opacity: 1, offset: 0.3 }, { clipPath: "inset(0px 0px 0px 0px round 0px)", opacity: 1 }];
  await d.animate(grow, { duration: still() ? 260 : 760, easing: "cubic-bezier(.3,.75,.2,1)", fill: "both" }).finished;
  try {
    await work();
    const stop = wait(2600), pics = async () => {
      await wait(260);
      const url = ["#bg1", "#bg_custom", "body", "#sheld", "#top-bar"].flatMap((s) => {
        const e = document.querySelector(s);
        return e ? [...getComputedStyle(e).backgroundImage.matchAll(/url\(["']?([^"')]+)/g)].map((x) => x[1]) : [];
      });
      await Promise.all(url.map((u) => {
        const i = new Image();
        i.src = u;
        return i.decode().catch(() => {
        });
      }));
      await document.fonts?.ready;
    };
    await Promise.race([stop, pics()]);
    await wait(120);
  } finally {
    await d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 620, easing: "ease", fill: "both" }).finished;
    d.remove();
  }
}
export async function apply(app, next, from) {
  const s = settings(), was = faces.mode();
  if (generating()) {
    toast("正在生成，等它结束再换。", "warning");
    return false;
  }
  const keep = (f) => {
    faces.put(f);
    s.enabled = true;
    save();
  }, m = faces.mode(next), script = await stModule("/script.js");
  const leave = async () => {
    if (inChat() && await script.closeCurrentChat?.() === false) throw new Error("聊天没有关上");
  };
  if (m === "none" && was !== "none") {
    await veil(from, solid(ctx().powerUserSettings.blur_tint_color) || "#fff", async () => {
      await leave();
      keep(next);
      await app.refresh();
      closeAll();
    });
    return true;
  }
  if (m === "all" && was === "none") {
    await veil(from, "#fff", async () => {
      await leave();
      keep(next);
      await app.refresh();
      closeAll();
      await app.api("home")?.open();
    });
    return true;
  }
  keep(next);
  await app.refresh();
  return true;
}
const of = (m) => m === "all" ? faces.ALL() : m === "none" ? faces.NONE() : faces.CHAT();
export const acts = (app, { draw, open, setOpen }) => ({
  async "f-pick"(t) {
    if (t.getAttribute("aria-pressed") === "true") return;
    await apply(app, of(t.dataset.m), t);
    draw();
  },
  "f-each"(t) {
    const o = !open();
    setOpen(o);
    t.setAttribute("aria-expanded", o);
    t.nextElementSibling.classList.toggle("o", o);
  },
  async "f-one"(t) {
    if (t.getAttribute("aria-pressed") === "true") return;
    const f = { ...settings().enabled ? faces.get() : faces.NONE(), [t.dataset.k]: !!t.dataset.v };
    await apply(app, f, t);
    draw();
  },
  "f-full"(t) {
    full.choose(t.dataset.v);
    draw();
  },
  async "f-load"(t) {
    t.disabled = true;
    t.textContent = await (ready || await copyCss())() ? "已复制" : "没有复制成功";
    setTimeout(() => {
      if (t.isConnected) draw();
    }, 1600);
  }
});
let asking = null;
export function ask(app) {
  return asking ??= new Promise((res) => {
    let m = "chat", done = false;
    const key = faces.key(), n = faces.name(), html = () => picks(m) + screen();
    const end = async (p, from, ok) => {
      if (done) return;
      done = true;
      if (ok) {
        await apply(app, of(m), from).catch((e) => {
          console.error("[McLiko]", e);
          toast("没有换成功，再试一次。", "error");
        });
      } else faces.put(faces.CHAT(), key);
      p?.close();
      await app.refresh();
      asking = null;
      res(ok);
    };
    sheetOnly("face", n, `<div class="fa">${html()}</div><button class="fy" data-a="ok">完成</button>`, {
      "f-pick"(t, e, p) {
        m = t.dataset.m;
        p.$$(".fk button").forEach((b) => b.setAttribute("aria-pressed", b === t));
      },
      "f-full"(t, e, p) {
        full.choose(t.dataset.v);
        p.$(".fa").innerHTML = html();
      },
      ok: (t, e, p) => end(p, p.$(".fk [aria-pressed=true]"), true)
    }, () => end(null, null, false), ["face"]);
  });
}
export function mountNative(app, scope) {
  const row = document.getElementById("themes")?.closest(".flex-container");
  if (!row) return;
  const host = scope.el(h('<div id="mcliko_face" style="width:100%;margin:6px 0 2px"></div>')), root = host.attachShadow({ mode: "open" });
  row.after(host);
  const draw = () => {
    root.innerHTML = `<style>:host{all:initial;display:block;width:100%}button{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;gap:9px;max-width:100%;height:32px;padding:0 13px 0 15px;border-radius:16px 16px 16px 5px;background:#fff;color:#1b1b1d;box-shadow:0 0 0 .5px #cfcfd4;font:13px -apple-system,"PingFang SC",sans-serif;cursor:pointer;-webkit-tap-highlight-color:transparent}span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}svg{width:12px;height:12px;flex:none;color:#8c8c92}</style>${button()}`;
  };
  root.addEventListener("click", async (e) => {
    if (!e.target.closest("button")) return;
    e.stopPropagation();
    await panel(app);
  });
  scope.add(app.onChange(draw));
  draw();
}
export async function panel(app) {
  let open = false;
  const css = ["face"];
  let q;
  const draw = () => {
    const b = q?.$(".fa");
    if (b) b.innerHTML = view(open);
  };
  q = await sheetOnly("face", faces.name(), '<div class="fa"></div>', acts(app, { draw, open: () => open, setOpen: (v) => {
    open = v;
  } }), null, css);
  draw();
}
