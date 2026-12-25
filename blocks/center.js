import * as pairs from "../core/pairs.js";
import { settings, toast } from "../core/st.js";
import { esc, LOGO, DOTS } from "../core/ui.js";
import { Page } from "../core/page.js";
import * as upd from "./update.js";
import * as skins from "../core/themes.js";
import * as faces from "../core/faces.js";
import * as works from "../core/works.js";
import * as face from "./face.js";
import { store } from "./store.js";
const ART = [
  '<path class="base" d="M5 11.4V22q0 2 2 2h14q2 0 2-2V11.4L14 3.4Z"/><path d="M2.2 14 12.6 4.3q1.4-1.4 2.8 0L25.8 14M19.5 7.8V5.4h2.6v5"/><path class="detail" d="M11 14h6v6h-6zM14 14v6m-3-3h6"/>',
  '<path class="base" d="M9.1 9.1C8 1 18.4.6 17.6 9c7.3-4.4 11 5.3 2.6 6.9 7 5.3-1.6 11.8-6.6 4.5-4.6 7.6-13.4 1.4-6.7-4.2C-1.6 15 1.7 5.1 9.1 9.1Z"/><circle cx="13.6" cy="13.6" r="2.55" fill="var(--detail,currentColor)" stroke="none"/><path d="M23.8 .6Q24 3.3 26.7 3.5Q24 3.7 23.8 6.4Q23.6 3.7 20.9 3.5Q23.6 3.3 23.8 .6Z"/>',
  '<path class="base" d="M5 21V6a3 3 0 0 1 3-3h10l5 5v13a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3Z"/><path class="detail" d="M17.5 3.7V7Q17.5 9 19.5 9h3M11 13l-3 2.5 3 2.5m6-5 3 2.5-3 2.5m-2-6.5-2 8"/>'
];
const COVER = [`<svg class="print" viewBox="0 0 240 240"><defs><filter id="paper0"><feTurbulence baseFrequency=".66" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><radialGradient id="pearl" cy="28%" r="74%"><stop stop-color="white" style="stroke:currentColor;fill:none"/><stop offset=".67" stop-color="#eee"/><stop offset="1" stop-color="#999"/></radialGradient><filter id="mist"><feGaussianBlur stdDeviation="2.4"/></filter></defs>
<rect width="240" height="240" fill="#181818"/><g transform="translate(132 123) rotate(12)"><g class="bloom"><g filter="url(#mist)"><ellipse cx="0" cy="-40" rx="33" ry="43" transform="rotate(0)" fill="url(#pearl)"/><ellipse cx="0" cy="-40" rx="33" ry="43" transform="rotate(72)" fill="url(#pearl)"/><ellipse cx="0" cy="-40" rx="33" ry="43" transform="rotate(144)" fill="url(#pearl)"/><ellipse cx="0" cy="-40" rx="33" ry="43" transform="rotate(216)" fill="url(#pearl)"/><ellipse cx="0" cy="-40" rx="33" ry="43" transform="rotate(288)" fill="url(#pearl)"/><circle r="18" fill="#171717"/></g></g></g>
<rect width="240" height="240" filter="url(#paper0)" opacity=".26"/><svg xmlns="http://www.w3.org/2000/svg" width="77" height="32" fill="none" stroke="currentColor" color="white" style="stroke:currentColor;fill:none" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 77 32" role="img" aria-label="McLiko" x="16" y="12"><g stroke-width="2.52"><path d="M3 23V12m0 4.5c0-6.5 9-6.7 9 .1V23m0-6.5c0-6.5 9-6.7 9 .1V23M34.4 13.4a5.8 5.8 0 1 0 0 8.1M39.3 5.5v17.4M45 12.9V23M51 5.5V23m0-4.3 8-6.5m-5 4.2 5.6 6.6"/><circle cx="68.4" cy="17.5" r="5.7"/></g><g fill="currentColor" stroke="none" transform="translate(45 6.8) rotate(-12)"><path d="M-1.45-1.9C-1.4-5 2-4.2 1.54-1.73 4.55-2.5 4.5 1.1 2 1.06 3.4 3.8.2 4.6 0 2.45-1.35 4.67-4 2.61-2.25.89-5 0-3.54-2.9-1.45-1.9"/><circle r=".88" fill="white"/></g>
</svg>
<path d="M194 40q10 0 10-11q0 11 10 11-10 0-10 11 0-11-10-11M48 158q7 0 7-8 0 8 7 8-7 0-7 8 0-8-7-8" fill="white"/>
<g fill="white" font-size="10" letter-spacing="1.4"><text x="22" y="221">MCL — 00</text><text x="220" y="221" text-anchor="end">はじまり</text></g></svg>`, `<svg class="print" viewBox="0 0 240 240"><defs><filter id="paper1"><feTurbulence baseFrequency=".66" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter></defs><rect width="240" height="240" fill="#f5f5f5"/><rect width="240" height="240" filter="url(#paper1)" opacity=".21"/>
<g transform="translate(164 22) rotate(8 28 34)">
<rect width="54" height="66" fill="#fff" stroke="#bbb" stroke-width="3" stroke-dasharray="1 5"/>
<rect x="5" y="5" width="44" height="56" fill="#303030"/>
<path fill="white" d="M9 22q14 9 19 8 5-10 16-13l-9 13 9 1-10 4-10 13 1-11-12 1 8-5Z"/>
<text x="27" y="56" text-anchor="middle" fill="white" font-size="8" letter-spacing="1">POST</text></g>
<g fill="none" stroke="#676767" stroke-width="1.1" opacity=".73" transform="rotate(-12 145 78)"><circle cx="145" cy="78" r="27"/><circle cx="145" cy="78" r="23"/>
<path d="M121 71h48m-48 14h48M170 78q10-6 20 0t22 0M170 83q10-6 20 0t22 0M170 88q10-6 20 0t22 0"/></g>
<text x="145" y="81" font-size="9" letter-spacing="1" text-anchor="middle" fill="#555" transform="rotate(-12 145 78)">GUEST</text>
<g fill="#333"><text x="23" y="36" font-size="9.6" letter-spacing="1.5">AIR MAIL</text><text x="27" y="127" font-size="10" letter-spacing="2">FROM</text>
<text class="themeName" x="28" y="159" font-size="23" font-family="system-ui,sans-serif" font-weight="300" letter-spacing="1.5"></text>
<path stroke="#999" d="M27 168h182M27 191h182" stroke-width=".8"/><text x="28" y="185" font-size="10" letter-spacing="1.8">GUEST THEME</text>
<path d="M190 181c-6-9-14 0 0 7 14-7 6-16 0-7" /></g></svg>`, `<svg class="print" viewBox="0 0 240 240"><path d="M1 1h238v238H1Z" stroke="#bbb" fill="none"/>
<path d="M2 230L83 147M237 230l-82-83M1 9l105 105q14 13 28 0L239 9" stroke="#aaa" stroke-opacity=".48" fill="none"/>
<path d="M2 5l106 105q12 12 24 0L238 5" fill="#ffffff40" stroke="white"/>
<circle cx="120" cy="111" r="22" fill="#ffffff9c" stroke="#eee"/><circle cx="120" cy="111" r="17" fill="none" stroke="#aaa" stroke-width=".8"/>
<path d="M111 107h18q-1 12-9 12t-9-12M128 108q8-1 3 5l-4 1M111 121h18m-11-17q-2-2 0-4m5 4q-2-2 0-4" fill="none" stroke="#444" stroke-width="1.5"/>
<g fill="#555" font-size="10" letter-spacing="1.5"><text x="23" y="30">ORIGINAL</text><text x="120" y="214" text-anchor="middle">SILLYTAVERN</text></g></svg>`];
const CN = ["首页", "美化", "脚本"], JP = ["ホーム", "テーマ", "スクリプト"];
const RING = "M C L I K O　 ✧　 きせかえ　・　millliko　 ✧　 M C L I K O　 ✧　 きせかえ　・　millliko　 ✧";
const svg = (d, v = 24) => `<svg viewBox="0 0 ${v} ${v}" aria-hidden="true">${d}</svg>`;
const EQ = '<span class="eq" aria-hidden="true"><u></u><u></u><u></u></span>', SEAL = svg('<path fill="currentColor" d="M9.1 9.1C8 1 18.4.6 17.6 9c7.3-4.4 11 5.3 2.6 6.9 7 5.3-1.6 11.8-6.6 4.5-4.6 7.6-13.4 1.4-6.7-4.2C-1.6 15 1.7 5.1 9.1 9.1Z"/><circle cx="13.6" cy="13.6" r="2.5" fill="#e4e3df"/>', 28);
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const { theme, active, names: themes } = skins;
const mine = (k) => k[0] === "t" ? works.byTheme(k.slice(2)) : null;
const label = (k) => k === "mcl" ? "默认界面" : k === "native" ? "酒馆原生" : work(k)?.name || k.slice(2) || "自定义 CSS";
const kind = (k) => k === "mcl" ? 0 : k === "native" ? 2 : mine(k) || k[0] === "w" ? 3 : 1;
const work = (k) => k[0] === "w" ? works.look(k.slice(2)) : mine(k);
const cover = (k) => {
  const e = work(k);
  return e ? `<img src="${esc(works.cover(e))}" alt="">` : COVER[kind(k)];
};
const lit = (c) => {
  const n = parseInt((c || "#000").slice(1), 16);
  return (n >> 16) * 0.3 + (n >> 8 & 255) * 0.59 + (n & 255) * 0.11 > 170;
};
const thumb = (k) => `<i class="thumb">${cover(k)}</i>`;
const exists = (k) => k === "mcl" || k === "native" || themes().includes(k.slice(2));
let page = null, off = null;
export async function open(app, tab = 0) {
  if (page) {
    page.show(true);
    if (tab) go(tab);
    return;
  }
  let now = active(), idx = now, at = 0, over = null, each = false, q = "", busy = "";
  const p = page = await Page.create({ id: "center", css: ["center", "face"], label: "McLiko", z: 3550, onClose: () => {
    shop.hide();
    page = null;
    off?.();
    off = null;
  } });
  p.app.innerHTML = `<header><button data-a="back" aria-label="返回">${svg('<path d="M12 6.8 4.7 14l7.3 7.2M5 14h14m3.6 0h.8"/>', 28)}</button>${LOGO}<button data-a="mail" aria-label="来信">${svg('<rect x="2.3" y="6.2" width="23.4" height="16.5" rx="3.5"/><path d="M3 8 12.5 15Q14 16 15.5 15L25 8" fill="white"/><path fill="currentColor" stroke="white" stroke-width="1.1" d="M14 13.1c-2.5-3.4-7.2 1.3 0 5.6 7.2-4.3 2.5-9 0-5.6Z"/>', 28)}</button></header>
<main><div class="pane o" id="body"><section id="shelf"><div class="row"><div class="now"><i aria-hidden="true"><b></b><b></b><b></b><b></b></i><span>正在使用</span><div id="active" class="cut" aria-live="polite"></div></div><button id="choose" data-a="tab" data-i="1">更换美化${svg('<path d="M3 9h17l-4-4M21 15H4l4 4"/>')}</button></div>
<div class="stage"><div class="album" aria-hidden="true"><div class="disc"><svg viewBox="0 0 160 160"><defs><path id="arc" d="M80 17a63 63 0 1 1 0 126a63 63 0 1 1 0-126"/></defs><text><textPath href="#arc" textLength="377" lengthAdjust="spacing"></textPath></text></svg></div><div class="sleeve"></div></div></div>
<div class="meta"><button data-a="step" data-d="-1" aria-label="看上一套">${svg('<path d="M14 6l-6 6 6 6"/>')}</button><div><div id="title" class="cut" aria-live="polite"></div><div class="by"></div><div class="pick"></div></div><button data-a="step" data-d="1" aria-label="看下一套">${svg('<path d="M10 6l6 6-6 6"/>')}</button></div></section>
<section id="new"><button id="recent" data-a="recent" hidden>${svg('<path d="M3 5v5h5M3.3 10a9 9 0 1 1 1.1 6.7M12 7.2V12l3.3 2"/>')}<div class="jp"><b lang="ja">最近使ったテーマ</b><small>最近使用</small></div><div id="last" class="cut"></div><div id="pile"></div><svg class="next" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button><div class="row"><div class="jp"><b lang="ja">新着作品</b><small>新作品</small></div><button id="more" data-a="tab" data-i="1" aria-label="全部作品"><span lang="ja">すべて見る</span>${svg('<path d="M4 12h15m-5-5 5 5-5 5"/>')}</button></div><div id="rail"></div></section></div>
<div class="pane" id="looks"><div class="tt"><span lang="ja">テーマ</span><small>美化</small><i></i><label class="fi">${svg('<circle cx="11" cy="11" r="6.2"/><path d="m15.8 15.8 4 4"/>')}<input placeholder="搜索" aria-label="搜索" autocapitalize="off" autocorrect="off"></label></div><div class="gr"></div></div>
<div class="pane" id="store"></div></main>
<nav aria-label="主导航"><i class="marker" aria-hidden="true"></i>${JP.map((n, i) => `<button data-a="tab" data-i="${i}" aria-label="${CN[i]}">${svg(ART[i] + `<path class="rays" d="${i === 1 ? "M27 8l2-1M28 11h2" : "M25 3l1.3-2.4M27.2 5.5l2.6-1.1"}"/>`, 28)}<span lang="ja">${n}</span></button>`).join("")}</nav><div class="dt" inert></div>`;
  const shop = store({ app, p, el: () => p.$("#store"), over: (from, cls, html) => spread(from, cls, html), shut, dt: () => p.$(".dt"), seal: SEAL });
  const key = (e) => {
    const n = works.inside(e);
    return n ? "t:" + n : "w:" + e.id;
  };
  const items = () => {
    const a = ["mcl", ...works.looks().filter((e) => !e.lock).map(key)];
    if (!a.includes(now)) a.unshift(now);
    return a;
  };
  function show(k, dir) {
    const old = idx, n = kind(k), e = work(k);
    idx = k;
    p.$("#shelf").dataset.n = n;
    p.$("#active").textContent = label(now);
    p.$("textPath").textContent = n === 1 ? "風 の 便 り　 ✧　 ".repeat(4) : n === 2 ? "" : RING;
    const s = p.$(".sleeve");
    s.innerHTML = cover(k) + (e ? `<div class="pt${lit(e.bg) ? " k" : ""}"><span lang="ja">${esc(e.jp)}</span></div>` : "");
    s.style.background = e?.bg || "";
    const t = s.querySelector(".themeName");
    if (t) {
      const a = [...label(k)];
      t.textContent = a.length > 8 ? a.slice(0, 8).join("") + "…" : a.join("");
      if (a.length > 6) t.setAttribute("font-size", "18");
    }
    p.$("#title").textContent = label(k);
    p.$(".by").textContent = ["millliko", "酒馆里的美化", "SillyTavern", "millliko"][n];
    p.$(".pick").innerHTML = k !== now ? `<button class="bt" data-a="use" data-k="${esc(k)}">${busy === k ? "正在换" : "使用"}</button>` : n === 1 ? "" : face.button();
    if (old !== k && !calm()) {
      p.$(".disc").animate([{ transform: `translateX(${n === 2 ? 40 : -39}%) rotate(-45deg)` }, { transform: "none" }], { duration: 700, easing: "cubic-bezier(.2,.8,.2,1)" });
      s.animate([{ opacity: 0.5, transform: `translateX(${(dir || 0) * 8}px)` }, { opacity: 1, transform: "none" }], { duration: 420 });
    }
    const r = settings().recent.filter((x) => x !== now && exists(x)).slice(0, 5);
    p.$("#recent").hidden = !r.length;
    p.$("#last").textContent = r[0] ? label(r[0]) : "";
    p.$("#pile").innerHTML = r.slice(0, 3).reverse().map(thumb).join("");
  }
  function fresh() {
    const e = works.looks().find((x) => !x.lock), s = shop.latest(), row = (pic, t, c, k, a) => `<button ${a}><i class="thumb">${pic}</i><span class="jp"><b lang="ja">${esc(t)}</b><small>${esc(c)}</small></span><s></s><em>${svg(ART[k].replace(/class="base"/g, ""), 28)}${CN[k]}</em>${svg('<path d="m9 5 7 7-7 7"/>')}</button>`;
    p.$("#rail").innerHTML = (e ? row(`<img src="${esc(works.cover(e))}" alt="">`, e.jp, e.name, 1, `data-a="look" data-id="${e.id}"`) : "") + (s ? row(s.icon, s.jp, s.name, 2, `data-a="s-see" data-id="${s.id}"`) : "");
  }
  const step = (d) => {
    const a = items();
    show(a[(a.indexOf(idx) + d + a.length) % a.length], d);
  };
  const disc = '<div class="ds"></div>', art = (e) => e.lock ? `<div class="cv lk"></div><span class="sl">${SEAL}</span>` : `<div class="cv" style="background-color:${e.bg}"><img loading="lazy" src="${esc(works.cover(e))}" alt=""></div>`;
  const tag = (e) => e.lock || e.test ? '<span class="tg">测试中</span>' : "", nw = (e) => works.using(e) ? EQ : works.newer(e) ? '<span class="nw">更新</span>' : "";
  function grid() {
    const a = works.looks().filter((e) => (e.name + (e.jp || "")).toLowerCase().includes(q));
    p.$(".gr").innerHTML = a.map((e) => `<button class="it${works.using(e) ? " on" : ""}" data-a="${e.lock ? "word" : "look"}" data-id="${e.id}"><div class="cd">${e.lock ? "" : disc}${art(e)}</div><div class="nm"><b class="cut">${esc(e.name)}</b>${tag(e)}${nw(e)}</div><small lang="ja">${esc(e.jp || "ひみつ")}</small></button>`).join("") || '<div class="no">没有找到</div>';
  }
  function detail(e) {
    const on = works.using(e), up = works.newer(e), b = busy === e.id;
    return `<div class="cd" data-a="shut" role="button" tabindex="0" aria-label="收起">${disc}${art(e)}</div><div class="rw"><div><div class="nn">${esc(e.name)}${tag(e)}</div><small lang="ja">${esc(e.jp)}</small></div><i></i>${up ? `<button class="bt q" data-a="renew" data-id="${e.id}">${b ? "更新中" : "更新"}</button>` : ""}<button class="bt${on ? " q" : ""}" data-a="use" data-id="${e.id}"${on ? " disabled" : ""}>${b && !up ? "正在换" : on ? "使用中" : "使用"}</button><button class="dd" data-a="menu" data-id="${e.id}" aria-label="更多">${DOTS}</button></div>
<div class="tb" role="tablist">${["预览", "脚本", "更新记录"].map((t, i) => `<button role="tab" data-a="seg" data-i="${i}" aria-selected="${!i}">${t}</button>`).join("")}</div>
<div class="pg o"><div class="ss">${Array.from({ length: e.shots }, (_, i) => `<button data-a="zoom" data-i="${i}" aria-label="放大"><img src="${esc(works.shot(e, i + 1))}" alt="预览 ${i + 1}"></button>`).join("")}</div></div><div class="pg">${shop.partOf(e)}</div><div class="pg">${e.log.map(([a, d, t]) => `<div class="up"><b>${esc(a)}</b><small>${esc(d)}</small><br>${esc(t)}</div>`).join("")}</div>`;
  }
  function spread(from, cls, html) {
    const D = p.$(".dt"), r = p.app.getBoundingClientRect(), top = p.$("header").offsetTop + p.$("header").offsetHeight;
    D.style.top = top + "px";
    const b = (from || p.$(".gr")).getBoundingClientRect(), z = [b.top - r.top - top, r.right - b.right, r.bottom - b.bottom, b.left - r.left].map((x) => Math.max(0, Math.round(x)) + "px");
    D.className = "dt " + cls;
    D.innerHTML = `<div class="in">${html}</div>`;
    D.inert = false;
    D.scrollTop = 0;
    over = z;
    D.style.visibility = "visible";
    D.animate(calm() ? [{ opacity: 0 }, { opacity: 1 }] : [{ clipPath: `inset(${z.join(" ")} round 8px)` }, { clipPath: "inset(0px 0px 0px 0px round 0px)" }], { duration: calm() ? 200 : 700, easing: "cubic-bezier(.3,.75,.2,1)" });
    requestAnimationFrame(() => D.classList.add("o"));
  }
  function shut() {
    const D = p.$(".dt"), z = over;
    if (!z) return;
    over = null;
    D.inert = true;
    D.classList.remove("o");
    D.animate(calm() ? [{ opacity: 1 }, { opacity: 0 }] : [{ clipPath: "inset(0px 0px 0px 0px round 0px)" }, { clipPath: `inset(${z.join(" ")} round 8px)` }], { duration: calm() ? 200 : 700, easing: "cubic-bezier(.3,.75,.2,1)", fill: "forwards" }).onfinish = (e) => {
      if (!over) {
        D.style.visibility = "hidden";
        D.innerHTML = "";
      }
      e.target.cancel();
    };
    if (D.classList.contains("face")) each = false;
  }
  const body = () => p.$(".dt .in"), redraw = (e) => {
    if (over && p.$(".dt").dataset.id === e.id) {
      const i = p.$$(".tb button").findIndex((b) => b.getAttribute("aria-selected") === "true");
      body().innerHTML = detail(e);
      if (i > 0) seg(i);
    }
  };
  const seg = (i) => {
    p.$$(".dt .tb button").forEach((b, k) => b.setAttribute("aria-selected", k === i));
    p.$$(".dt .pg").forEach((b, k) => b.classList.toggle("o", k === i));
  };
  const seeLook = (e, from) => {
    spread(from, "look", detail(e));
    p.$(".dt").dataset.id = e.id;
  };
  const seeFace = (from) => {
    spread(from, "face", face.view(each));
  };
  async function use(k, e) {
    if (busy) return;
    busy = e?.id || k;
    if (e) redraw(e);
    else show(idx);
    try {
      if (e) k = "t:" + await works.install(e);
      if (!await skins.use(app, k, { clean: true, lost: () => toast("请到原版「用户设置」里选一个不带美化的主题。", "info") })) return;
      pairs.wake();
    } catch (x) {
      console.error("[McLiko]", x);
      toast("没有换成功，再试一次。", "error");
    } finally {
      busy = "";
      if (page === p) {
        now = active();
        show(now);
        grid();
        if (e) redraw(works.look(e.id));
      }
    }
  }
  async function renew(e, keep) {
    if (busy) return;
    busy = e.id;
    redraw(e);
    try {
      await works.update(e, keep);
      toast(`「${e.name}」已更新。`, "success");
    } catch (x) {
      console.error("[McLiko]", x);
      toast("没有更新成功，原来的还在。", "error");
    } finally {
      busy = "";
      if (page === p) {
        grid();
        redraw(works.look(e.id));
      }
    }
  }
  async function askRenew(e) {
    if (e.wait) {
      word(e);
      return;
    }
    if (!works.changed(e)) return renew(e);
    p.sheet(`更新「${e.name}」`, '<p class="note">这套改过。更新会换成新的，改过的不会留下。</p><div class="btns"><button class="soft" data-a="a">留一份再更新</button><button class="black" data-a="b">更新</button></div>', { a() {
      p.hideSheet();
      return renew(e, true);
    }, b() {
      p.hideSheet();
      return renew(e);
    } });
  }
  const word = (e, from) => import("./word.js").then((m) => m.ask(p, { name: e.name, disc, seal: SEAL, open: (w) => works.open(e, w), done: () => {
    const x = works.look(e.id);
    grid();
    return { cover: works.cover(x), go: () => seeLook(x, p.$(`.it[data-id="${e.id}"] .cv`)) };
  } }));
  const mark = (i) => {
    p.$(".marker").textContent = CN[i];
    p.$("nav").style.setProperty("--x", 100 * i + "%");
    p.$$("nav button").forEach((b, k) => k === i ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  };
  p.go = (i) => {
    p.hideSheet(true);
    shut();
    mark(i);
    at = i;
    p.$$(".pane").forEach((b, k) => b.classList.toggle("o", k === i));
    if (i === 0) {
      show(now);
      fresh();
    }
    if (i === 1) {
      grid();
      works.ready().then(() => {
        if (page === p) grid();
      });
    }
    if (i === 2) shop.show();
  };
  p.back = () => {
    if (over) shut();
    else p.close();
  };
  const resync = () => {
    now = active();
    show(now);
    grid();
    shop.sync();
    if (over && p.$(".dt").classList.contains("face")) body().innerHTML = face.view(each);
  };
  const dot = () => p.$("[data-a=mail]").classList.toggle("dot", !!upd.pending());
  p.actions({
    back: () => p.back(),
    tab: (t) => p.go(+t.dataset.i),
    step: (t) => step(+t.dataset.d),
    shut,
    look: (t) => seeLook(works.look(t.dataset.id), t.querySelector(".cv,.thumb")),
    word: (t) => word(works.look(t.dataset.id), t),
    use: (t) => t.dataset.id ? use("", works.look(t.dataset.id)) : t.dataset.k[0] === "w" ? use(t.dataset.k, works.look(t.dataset.k.slice(2))) : use(t.dataset.k),
    renew: (t) => askRenew(works.look(t.dataset.id)),
    seg: (t) => seg(+t.dataset.i),
    face: (t) => seeFace(t),
    zoom(t) {
      const e = works.look(p.$(".dt").dataset.id);
      import("./zoom.js").then((m) => m.zoom(p, t.querySelector("img"), Array.from({ length: e.shots }, (_, i) => works.shot(e, i + 1)), +t.dataset.i));
    },
    menu(t) {
      const e = works.look(t.dataset.id), n = works.inside(e);
      p.sheet(e.name, `<div class="ln">版本<small>${esc(e.v)}</small></div><div class="ln">更新日期<small>${esc(e.day || "")}</small></div>${n ? `<button class="ln" data-a="re">重新安装</button>` : ""}`, { re() {
        p.hideSheet();
        return askRenew({ ...e, wait: false });
      } });
    },
    recent() {
      const a = settings().recent.filter((k) => k !== now && exists(k)).slice(0, 5);
      p.sheet("最近使用", a.map((k) => `<div class="ln">${thumb(k)}<span class="cut nm">${esc(label(k))}</span><button class="bt" data-a="go" data-k="${esc(k)}">使用</button></div>`).join(""), { go(b) {
        p.hideSheet();
        return use(b.dataset.k);
      } });
    },
    mail: () => upd.open({ onChange: () => {
      if (page === p) dot();
    } }),
    ...face.acts(app, { draw: () => {
      if (page === p && over) body().innerHTML = face.view(each);
    }, open: () => each, setOpen: (v) => {
      each = v;
    } }),
    ...shop.acts
  }, p.app);
  dot();
  p.$(".fi input").addEventListener("input", (e) => {
    q = e.target.value.trim().toLowerCase();
    grid();
  });
  const st = p.$(".stage");
  let x0 = null;
  st.addEventListener("touchstart", (e) => {
    x0 = e.touches[0].clientX;
  }, { passive: true });
  st.addEventListener("touchmove", (e) => {
    if (x0 !== null) p.$(".album").style.transform = `translateX(${Math.max(-20, Math.min(20, (e.touches[0].clientX - x0) / 3))}px)`;
  }, { passive: true });
  st.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - x0;
    x0 = null;
    p.$(".album").style.transform = "";
    if (kind(now) !== 1 && Math.abs(dx) > 28) step(-Math.sign(dx));
  }, { passive: true });
  off = app.onChange(resync);
  mark(0);
  show(now);
  fresh();
  if (tab) go(tab);
}
const go = (tab) => page?.go?.(typeof tab === "number" ? tab : { theme: 1, script: 2 }[tab] || 0);
