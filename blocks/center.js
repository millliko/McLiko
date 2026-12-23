import { ctx, settings, save, toast, stModule, generating } from "../core/st.js";
import { esc, LOGO, icon } from "../core/ui.js";
import { Page, openNative, sheetOnly } from "../core/page.js";
const ART = [
  '<path class="base" d="M5 11.4V22q0 2 2 2h14q2 0 2-2V11.4L14 3.4Z"/><path d="M2.2 14 12.6 4.3q1.4-1.4 2.8 0L25.8 14M19.5 7.8V5.4h2.6v5"/><path class="detail" d="M11 14h6v6h-6zM14 14v6m-3-3h6"/>',
  '<rect class="base" x="2.5" y="4.7" width="23" height="18.6" rx="3.4"/><path class="detail" d="M3 10.4h22m-14.8 0v12.2M6.2 7.6h.1m2.7 0h.1M6 14h1.1M6 17h1.1"/><rect x="13.2" y="13.2" width="9.2" height="6.9" rx="1.4" fill="var(--detail,#e3e3e3)" stroke="none"/>',
  '<path class="base" d="M9.1 9.1C8 1 18.4.6 17.6 9c7.3-4.4 11 5.3 2.6 6.9 7 5.3-1.6 11.8-6.6 4.5-4.6 7.6-13.4 1.4-6.7-4.2C-1.6 15 1.7 5.1 9.1 9.1Z"/><circle cx="13.6" cy="13.6" r="2.55" fill="var(--detail,currentColor)" stroke="none"/><path d="M23.8 .6Q24 3.3 26.7 3.5Q24 3.7 23.8 6.4Q23.6 3.7 20.9 3.5Q23.6 3.3 23.8 .6Z"/>',
  '<path class="base" d="M5 21V6a3 3 0 0 1 3-3h10l5 5v13a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3Z"/><path class="detail" d="M17.5 3.7V7Q17.5 9 19.5 9h3M11 13l-3 2.5 3 2.5m6-5 3 2.5-3 2.5m-2-6.5-2 8"/>',
  '<path d="M3 19.2l9 5a4.4 4.4 0 0 0 4 0l9-5M3 14.5l9 5a4.4 4.4 0 0 0 4 0l9-5"/><path class="base" d="M3.2 10.9Q1.5 10 3.2 9L12 4q2-1 4 0l8.8 5q1.7 1 0 1.9L16 15.7q-2 1-4 0Z"/><path class="detail" d="M12.2 9c.3-1 1.6-.9 1.8 0 .4-.9 1.7-.9 1.8 0 0 .7-.8 1.3-1.8 2-1-.7-1.8-1.3-1.8-2Z" fill="var(--detail,currentColor)"/>'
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
const CN = ["首页", "界面", "美化", "脚本", "搭配"], JP = ["ホーム", "画面", "テーマ", "スクリプト", "コーデ"];
const RING = "M C L I K O　 ✧　 きせかえ　・　millliko　 ✧　 M C L I K O　 ✧　 きせかえ　・　millliko　 ✧";
const STOCK = ["Dark Lite", "Dark V 1.0", "Azure", "Celestial Macaron", "Cappuccino"];
const svg = (d, v = 24) => `<svg viewBox="0 0 ${v} ${v}" aria-hidden="true">${d}</svg>`;
const power = () => ctx().powerUserSettings;
const theme = () => power().theme || "";
const hasCss = () => !!(power().custom_css || "").trim();
const themes = () => [...document.querySelectorAll("#themes option")].map((o) => o.value).filter(Boolean);
function active() {
  const s = settings();
  if (hasCss() && (!s.enabled || s.coexist[theme()] !== "mcliko")) return "t:" + theme();
  if (s.enabled) return "mcl";
  return theme() && !STOCK.includes(theme()) ? "t:" + theme() : "native";
}
const label = (k) => k === "mcl" ? "默认界面" : k === "native" ? "酒馆原生" : k.slice(2) || "自定义 CSS";
const kind = (k) => k === "mcl" ? 0 : k === "native" ? 2 : 1;
const cover = (k) => COVER[kind(k)];
const thumb = (k) => `<i class="thumb">${cover(k)}</i>`;
const inUse = (s) => ({ exists: (k) => k === "mcl" || k === "native" || s.includes(k.slice(2)) });
const NAME = decodeURIComponent(new URL("..", import.meta.url).pathname.split("/").filter(Boolean).pop());
const api = async (path, extra) => {
  const m = await stModule("/scripts/extensions.js");
  const r = await fetch("/api/extensions/" + path, { method: "POST", headers: ctx().getRequestHeaders(), body: JSON.stringify({ extensionName: NAME, global: m.extensionTypes?.["third-party/" + NAME] === "global", ...extra }) });
  if (!r.ok) throw Object.assign(new Error("扩展接口 " + r.status), { status: r.status });
  return r.json();
};
const read = (url, o) => fetch(url, o).then((r) => r.ok ? r.json() : null).catch(() => null);
const mine = async () => await read(new URL("../manifest.json", import.meta.url), { cache: "no-cache" }) || {};
async function remoteNews(url) {
  const m = /github\.com[/:]([\w.-]+)\/([\w.-]+?)(?:\.git)?\/?$/.exec(url || "");
  if (!m) return null;
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), 6e3);
  try {
    return await read(`https://raw.githubusercontent.com/${m[1]}/${m[2]}/HEAD/manifest.json`, { signal: stop.signal, cache: "no-cache", credentials: "omit", referrerPolicy: "no-referrer" });
  } finally {
    clearTimeout(t);
  }
}
const pending = () => settings().update.next;
async function look() {
  const s = settings().update, v = await api("version");
  if (v.isUpToDate !== false) s.next = null;
  else {
    const n = await remoteNews(v.remoteUrl);
    s.next = { id: n?.version || "after-" + v.currentCommitHash, version: String(n?.version || ""), notes: (Array.isArray(n?.notes) ? n.notes : []).map(String).slice(0, 12) };
  }
  s.day = (new Date()).toDateString();
  save();
  return s.next;
}
const letter = (n) => `<p class="note">${n.version ? `McLiko ${esc(n.version)}` : "作者放了新的版本。"}</p>${n.notes.map((x) => `<div class="ln">${esc(x)}</div>`).join("")}`;
let busy = false;
async function upgrade(p) {
  if (busy) return;
  if (generating()) {
    toast("正在生成，等这条写完再更新。", "warning");
    return;
  }
  busy = true;
  const gone = () => {
    if (p.id === "sheet:update") p.close();
  };
  p.sheet("更新", '<p class="note">正在更新，请等一下。</p>', {}, gone);
  try {
    await api("update");
    settings().update.next = null;
    save();
    if (!p.host.isConnected) {
      toast("更新好了，刷新酒馆以后生效。");
      return;
    }
    p.sheet("更新好了", '<p class="note">刷新酒馆以后，新版本才会生效。</p><div class="btns"><button class="soft" data-a="_hide">等会儿</button><button class="black" data-a="re">现在刷新</button></div>', { re: () => location.reload() }, gone);
  } catch (e) {
    console.error("[McLiko]", e);
    p.hideSheet();
    toast(e.status === 403 ? "这个扩展是给所有人安装的，要管理员才能更新。" : "没有更新成功，现在的版本照常能用。可以去「管理扩展程序」再试。", "warning");
  } finally {
    busy = false;
  }
}
export async function daily() {
  const s = settings().update;
  if (s.day === (new Date()).toDateString()) return;
  let n = null;
  try {
    n = await look();
  } catch {
    return;
  }
  if (!n || s.seen === n.id || !settings().enabled || generating() || document.querySelector('.mcl-host[data-page^="sheet:"]')) return;
  s.seen = n.id;
  save();
  await sheetOnly("update", "有新版本", letter(n) + '<div class="btns"><button class="soft" data-a="_hide">以后再说</button><button class="black" data-a="up">更新</button></div>', { up: (t, e, p) => upgrade(p) });
}
let page = null, off = null;
export async function open(app, tab = 0) {
  if (page) {
    page.show(true);
    if (tab) go(app, tab);
    return;
  }
  let now = active(), idx = now;
  const p = page = await Page.create({ id: "center", css: ["center"], label: "McLiko", z: 3550, onClose: () => {
    page = null;
    off?.();
    off = null;
  } });
  p.app.innerHTML = `<header><button data-a="back" aria-label="返回">${svg('<path d="M12 6.8 4.7 14l7.3 7.2M5 14h14m3.6 0h.8"/>', 28)}</button>${LOGO}<button data-a="mail" aria-label="来信">${svg('<rect x="2.3" y="6.2" width="23.4" height="16.5" rx="3.5"/><path d="M3 8 12.5 15Q14 16 15.5 15L25 8" fill="white"/><path fill="currentColor" stroke="white" stroke-width="1.1" d="M14 13.1c-2.5-3.4-7.2 1.3 0 5.6 7.2-4.3 2.5-9 0-5.6Z"/>', 28)}</button><button data-a="prefs" aria-label="偏好">${svg('<path d="M3 9h22M3 19.5h22"/><circle cx="9" cy="9" r="3.4" fill="white"/><circle cx="19" cy="19.5" r="3.4" fill="white"/>', 28)}</button></header>
<div id="body"><section id="shelf"><div class="row"><div class="now"><i aria-hidden="true"><b></b><b></b><b></b><b></b></i><span>正在使用</span><div id="active" class="cut" aria-live="polite"></div></div><button id="choose" data-a="library">更换美化${svg('<path d="M3 9h17l-4-4M21 15H4l4 4"/>')}</button></div>
<div class="stage"><div class="album" aria-hidden="true"><div class="disc"><svg viewBox="0 0 160 160"><defs><path id="arc" d="M80 17a63 63 0 1 1 0 126a63 63 0 1 1 0-126"/></defs><text><textPath href="#arc" textLength="377" lengthAdjust="spacing"></textPath></text></svg></div><div class="sleeve"></div></div></div>
<div class="meta"><button data-a="step" data-d="-1" aria-label="看上一套">${svg('<path d="M14 6l-6 6 6 6"/>')}</button><div><div id="title" class="cut" aria-live="polite"></div><div class="by"></div></div><button data-a="step" data-d="1" aria-label="看下一套">${svg('<path d="M10 6l6 6-6 6"/>')}</button></div>
<div class="pick" hidden><button id="cancel" data-a="cancel">取消预览</button><button id="use" data-a="use">使用这套</button></div></section>
<section id="new"><button id="recent" data-a="recent" hidden>${svg('<path d="M3 5v5h5M3.3 10a9 9 0 1 1 1.1 6.7M12 7.2V12l3.3 2"/>')}<div class="jp"><b lang="ja">最近使ったテーマ</b><small>最近使用</small></div><div id="last" class="cut"></div><div id="pile"></div><svg class="next" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button><div class="row"><div class="jp"><b lang="ja">新着作品</b><small>新作品</small></div></div><p class="none">还没有新作品</p></section></div>
<nav aria-label="主导航"><i class="marker" aria-hidden="true"></i>${JP.map((n, i) => `<button data-a="tab" data-i="${i}" aria-label="${CN[i]}">${svg(ART[i] + `<path class="rays" d="${i === 2 ? "M27 8l2-1M28 11h2" : "M25 3l1.3-2.4M27.2 5.5l2.6-1.1"}"/>`, 28)}<span lang="ja">${n}</span></button>`).join("")}</nav>`;
  const items = () => {
    const a = ["mcl", ...themes().filter((n) => !STOCK.includes(n)).map((n) => "t:" + n), "native"];
    if (!a.includes(now)) a.splice(1, 0, now);
    return a;
  };
  const mark = (i) => {
    p.$(".marker").textContent = CN[i];
    p.$("nav").style.setProperty("--x", 100 * i + "%");
    p.$$("nav button").forEach((b, k) => k === i ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  };
  function show(k) {
    const old = idx, n = kind(k);
    idx = k;
    p.$("#shelf").dataset.n = n;
    p.$("#active").textContent = label(now);
    p.$("textPath").textContent = n === 1 ? "風 の 便 り　 ✧　 ".repeat(4) : n === 2 ? "" : RING;
    const s = p.$(".sleeve");
    s.innerHTML = cover(k);
    const t = s.querySelector(".themeName");
    if (t) {
      const a = [...label(k)];
      t.textContent = a.length > 8 ? a.slice(0, 8).join("") + "…" : a.join("");
      if (a.length > 6) t.setAttribute("font-size", "18");
    }
    p.$("#title").textContent = label(k);
    p.$(".pick").hidden = k === now;
    p.$(".by").textContent = k !== now ? "预览中 · 尚未应用" : ["millliko", "酒馆里的美化", "SillyTavern"][n];
    if (old !== k && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      p.$(".disc").animate([{ transform: `translateX(${n === 2 ? 40 : -39}%) rotate(-45deg)` }, { transform: "none" }], { duration: 700, easing: "cubic-bezier(.2,.8,.2,1)" });
      s.animate([{ opacity: 0.5, transform: "translateY(-4px)" }, { opacity: 1, transform: "none" }], { duration: 420 });
    }
    const r = settings().recent.filter((x) => x !== now && inUse(themes()).exists(x)).slice(0, 5);
    p.$("#recent").hidden = !r.length;
    p.$("#last").textContent = r[0] ? label(r[0]) : "";
    p.$("#pile").innerHTML = r.slice(0, 3).reverse().map(thumb).join("");
  }
  const resync = () => {
    const n = active();
    if (n !== now) {
      now = n;
    }
    show(now);
  };
  const note = (k) => {
    const s = settings();
    s.recent = [k, ...s.recent.filter((x) => x !== k)].slice(0, 6);
    save();
  };
  const setTheme = async (n) => {
    globalThis.jQuery("#themes").val(n).trigger("change");
    await new Promise((r) => setTimeout(r, 400));
  };
  async function use(k) {
    const s = settings(), was = now;
    if (k === "mcl") {
      if (hasCss()) s.coexist[theme()] = "mcliko";
      await app.set(true);
    } else if (k === "native") {
      if (hasCss()) {
        const to = STOCK.find((n) => themes().includes(n));
        if (!to) {
          toast("请到原版「用户设置」里选一个不带美化的主题。", "info");
          return;
        }
        if (!await p.ask("恢复酒馆原生", `会把酒馆的主题从「${theme()}」换成自带的「${to}」。原来的美化还在列表里，随时能换回来。`, "恢复")) return;
        await setTheme(to);
      }
      await app.set(false);
    } else {
      const n = k.slice(2);
      s.coexist[n] = "theme";
      save();
      if (theme() !== n) await setTheme(n);
      await app.refresh();
    }
    note(was);
    resync();
    if (now !== k && k !== "native") toast(`「${label(k)}」只改颜色，界面还是${label(now)}。`, "info");
  }
  const list = (t, arr, empty) => p.sheet(t, arr.map((k) => `<button class="ln" data-a="pre" data-k="${esc(k)}">${thumb(k)}<span class="cut nm">${esc(label(k))}</span><small>${k === now ? "使用中" : "预览"}</small></button>`).join("") || `<p class="note">${empty}</p>`, { pre(b) {
    p.hideSheet();
    show(b.dataset.k);
    p.$("#body").scrollTop = 0;
  } }, () => mark(0));
  function ui() {
    const s = settings(), css = hasCss(), rest = app.dormant();
    const sw = (id, on, name, note2, dis) => `<div class="set1${id === "all" ? " big" : ""}${dis ? " off" : ""}"><div>${name}<small>${note2}</small></div><button class="sw" role="switch" data-a="sw" data-id="${id}" aria-label="${name}" aria-checked="${!!on}"${dis ? " disabled" : ""}><i></i></button></div>`;
    p.sheet("界面", sw("all", s.enabled, "McLiko 默认界面", s.enabled ? "下面每一块可以单独开关" : "关着，酒馆是原来的样子") + Object.entries(app.DEF).map(([id, d]) => sw(id, s.blocks[id], d.name, app.failed(id) ? "没有启动成功，这一块保持原版" : s.enabled && s.blocks[id] && d.visual && rest ? "正在用美化，先休息" : d.note, !s.enabled)).join("") + (css ? `<span class="note" style="display:block;margin:16px 0 0">你正在用美化「${esc(label("t:" + theme()))}」，它和 McLiko 会改同样的地方</span>${[["theme", "用这套美化"], ["mcliko", "用 McLiko 界面"]].map(([v, n]) => `<button class="ln" data-a="co" data-v="${v}" aria-pressed="${(s.coexist[theme()] || "theme") === v}">${n}${(s.coexist[theme()] || "theme") === v ? icon("check") : ""}</button>`).join("")}` : "") + '<div class="btns"><button class="soft" data-a="all0">全部恢复原版</button></div>', {
      async sw(t) {
        const id = t.dataset.id, on = t.getAttribute("aria-checked") !== "true";
        t.setAttribute("aria-checked", on);
        if (id === "all") await app.set(on);
        else await app.setBlock(id, on);
        if (page === p && p.layer) again();
      },
      async co(t) {
        settings().coexist[theme()] = t.dataset.v;
        save();
        await app.refresh();
        again();
      },
      async all0() {
        if (await p.ask("全部恢复原版", "McLiko 的界面会全部收起。设置、标记和预设备份都留着。", "恢复")) await app.restoreAll();
        else ui();
      }
    }, () => mark(0));
  }
  const again = () => {
    const y = p.$(".sb")?.scrollTop || 0;
    ui();
    p.$(".sb").scrollTop = y;
  };
  const tabs = [() => {
    show(now);
    p.$("#body").scrollTop = 0;
  }, ui, () => list("美化", items().filter((k) => k[0] === "t" && k !== "t:"), "酒馆里还没有装美化。"), () => p.sheet("脚本", '<p class="note">还没有脚本。</p>', {}, () => mark(0)), () => p.sheet("搭配", '<p class="note">还没有搭配。</p>', {}, () => mark(0))];
  p.go = (i) => {
    p.hideSheet(true);
    mark(i);
    tabs[i]();
  };
  p.back = () => p.close();
  const dot = () => p.$("[data-a=mail]").classList.toggle("dot", !!pending());
  const acts = {
    back: () => p.close(),
    tab: (t) => p.go(+t.dataset.i),
    library: () => list("更换美化", items()),
    cancel: () => show(now),
    use: () => use(idx),
    step(t) {
      const a = items();
      show(a[(a.indexOf(idx) + +t.dataset.d + a.length) % a.length]);
    },
    recent: () => list("最近使用", settings().recent.filter((k) => k !== now && inUse(themes()).exists(k)).slice(0, 5), ""),
    async mail() {
      const n = pending(), m = await mine();
      const el = p.sheet("来信", n ? `<span class="lab">有新版本</span>${letter(n)}<div class="btns"><button class="black" data-a="up">更新</button></div>` : `<span class="lab">现在的版本</span>${letter({ version: m.version || "", notes: m.notes || [] })}<div class="btns"><button class="soft" data-a="look">检查新版本</button></div>`, {
        up: () => upgrade(p),
        async look(t) {
          t.disabled = true;
          t.textContent = "正在检查";
          try {
            const x = await look();
            if (page !== p || p.layer !== el) return;
            dot();
            if (x) return acts.mail();
            t.textContent = "已经是最新版";
          } catch {
            t.textContent = "没有连上，晚点再试";
          }
          t.disabled = false;
        }
      });
    },
    prefs() {
      const s = settings();
      p.sheet("偏好", `<div class="set1"><div>聊天页白底<small>关掉后露出酒馆的背景图</small></div><button class="sw" role="switch" data-a="white" aria-label="聊天页白底" aria-checked="${!!s.white}"><i></i></button></div><button class="ln" data-a="user">打开原版用户设置${icon("right")}</button>`, {
        white(t) {
          s.white = !s.white;
          save();
          t.setAttribute("aria-checked", s.white);
          if (document.body.classList.contains("mcl-chat")) document.body.classList.toggle("mcl-white", s.white);
        },
        user() {
          if (!openNative("#user-settings-button", resync)) toast("没有找到原版页面。", "warning");
        }
      });
    }
  };
  p.actions(acts, p.app);
  dot();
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
    if (Math.abs(dx) > 28) {
      const a = items();
      show(a[(a.indexOf(idx) - Math.sign(dx) + a.length) % a.length]);
    }
  }, { passive: true });
  off = app.onChange(resync);
  mark(0);
  show(now);
  if (tab) go(app, tab);
}
const go = (app, tab) => page?.go?.(typeof tab === "number" ? tab : { ui: 1, theme: 2, script: 3, set: 4 }[tab] || 0);
