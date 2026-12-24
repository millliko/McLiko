import { ctx, settings, save, stModule } from "./st.js";
const HOME = { assets: "assets_container", attachments: "", caption: "caption_container", "connection-manager": "", expressions: "expressions_container", gallery: "", memory: "summarize_container", "quick-reply": "qr_container", "stable-diffusion": "sd_container", "token-counter": "", translate: "translation_container", tts: "tts_container", vectors: "vectors_container" };
const NAMES = { assets: "下载扩展程序和资源", attachments: "数据库", caption: "图片描述", "connection-manager": "连接配置", expressions: "角色表情", gallery: "画廊", memory: "总结", "quick-reply": "快速回复", "stable-diffusion": "图像生成", "token-counter": "Token 计数器", translate: "聊天翻译", tts: "TTS", vectors: "向量存储" };
const manifests = {};
const man = async (n) => {
  manifests[n] ??= fetch(`/scripts/extensions/${n.split("/").map(encodeURIComponent).join("/")}/manifest.json`).then((r) => r.ok ? r.json() : null).catch(() => null);
  return await manifests[n] || (delete manifests[n], {});
};
const key = (s) => String(s || "").toLowerCase().replace(/^third-party\//, "").replace(/sillytavern|silly tavern|extension|酒馆扩展|^st[-_ ]|[-_ ]st$/g, "").replace(/[^\p{L}\p{N}]/gu, "");
export const folder = (id) => id.replace(/^third-party/, "");
function blocks() {
  const out = [];
  for (const side of document.querySelectorAll("#extensions_settings, #extensions_settings2")) for (const n of side.children) {
    const parts = n.matches(".inline-drawer") ? [n] : [...n.querySelectorAll(".inline-drawer")].filter((d) => !d.parentElement.closest(".inline-drawer"));
    for (const d of parts.length ? parts : n.childElementCount ? [n] : []) out.push({ el: d, box: n, title: d.querySelector(".inline-drawer-header")?.textContent.trim() || "", used: false });
  }
  return out;
}
function find(all, e) {
  if (!e.third) {
    const id = HOME[e.id];
    return id ? all.find((b2) => b2.box.id === id) : null;
  }
  const known = /js-slash-runner$/i.test(e.id) && all.find((x) => x.box.id === "tavern_helper");
  if (known) return known;
  const a = key(e.name), b = key(e.id), free = all.filter((x) => !Object.values(HOME).includes(x.box.id) && x.box.id !== "regex_container");
  const title = (x) => key(x.title), ids = (x) => key([x.box.id, x.el.id, ...x.box.classList, ...x.el.classList].join(" ")), long = (s, n) => s.length > (/[^a-z0-9]/.test(s) ? 1 : 2) && s && n.includes(s);
  return free.find((x) => title(x) && (title(x) === a || title(x) === b)) || free.find((x) => long(a, title(x)) || long(title(x), a) || long(b, title(x))) || free.find((x) => long(b, ids(x)) || long(a, ids(x))) || null;
}
export async function read() {
  const m = await stModule("/scripts/extensions.js"), off = new Set(ctx().extensionSettings.disabledExtensions || []), all = blocks();
  const list = await Promise.all((m.extensionNames || []).map(async (id) => {
    const x = await man(id), third = id.startsWith("third-party");
    return { id, third, name: third ? x.display_name || folder(id).slice(1) : NAMES[id] || x.display_name || id, author: String(x.author || ""), version: String(x.version || ""), on: !off.has(id) };
  }));
  for (const e of list) if (e.on) {
    const b = find(all, e);
    if (b) {
      b.used = true;
      e.el = b.el;
    }
  }
  let rest = all.filter((b) => !b.used && b.title && b.box.id !== "regex_container" && !Object.values(HOME).includes(b.box.id));
  const lone = list.filter((e) => e.on && e.third && !e.el);
  if (lone.length === 1 && rest.length === 1) {
    lone[0].el = rest[0].el;
    rest = [];
  }
  const stray = rest.length > 0;
  for (const e of list) e.set = e.on && (!!e.el || e.third && stray);
  const newer = settings().newer;
  let cut = false;
  for (const [id, was] of Object.entries(newer)) {
    const e = list.find((x) => x.id === id);
    if (!e || e.version !== was) {
      delete newer[id];
      cut = true;
    }
  }
  if (cut) save();
  return { third: list.filter((e) => e.third), inner: list.filter((e) => !e.third && e.id !== "regex"), news: list.filter((e) => e.id in newer) };
}
export function watch(scope, changed) {
  const mark = async (id, on) => {
    const n = settings().newer;
    if (on === id in n) return;
    if (on) n[id] = String((await man(id)).version || "");
    else delete n[id];
    save();
    changed();
  };
  const seen = new WeakSet();
  async function toastText(t) {
    if (seen.has(t)) return;
    seen.add(t);
    const c = ctx(), title = t.querySelector(".toast-title")?.textContent;
    if (title !== c.translate("Extension updates available")) return;
    const names = (t.querySelector(".toast-message")?.textContent || "").split("\n").map((x) => x.replace(/^\s*•\s*/, "").trim()), m = await stModule("/scripts/extensions.js");
    for (const id of m.extensionNames || []) if (id.startsWith("third-party") && names.includes(String((await man(id)).display_name).trim())) await mark(id, true);
  }
  const toasts = () => document.querySelectorAll("#toast-container .toast").forEach((t) => toastText(t).catch(console.error));
  let win = null, live = null;
  function rows() {
    for (const b of win.querySelectorAll(".extension_block")) {
      const name = b.querySelector(".extension_name"), ver = b.querySelector(".extension_version")?.textContent || "";
      if (!b.dataset.name?.startsWith("/")) continue;
      const news = name?.classList.contains("update_available");
      if (news || /\([^)]+-[0-9a-f]{7}\)\s*$/.test(ver)) mark("third-party" + b.dataset.name, !!news).catch(console.error);
    }
  }
  function look() {
    toasts();
    const w = document.querySelector(".extensions_info");
    if (w === win) return;
    live?.disconnect();
    win = w;
    if (!w) {
      changed();
      return;
    }
    live = new MutationObserver(rows);
    live.observe(w, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["class"] });
    rows();
  }
  scope.observe(document.body, { childList: true }, look);
  let box = null;
  const hook = () => {
    const t = document.getElementById("toast-container");
    if (t && t !== box) {
      box = t;
      scope.observe(t, { childList: true }, toasts);
      toasts();
    }
  };
  scope.observe(document.body, { childList: true }, hook);
  hook();
  scope.add(() => live?.disconnect());
}
export async function update(id) {
  document.getElementById("extensions_details")?.click();
  const sel = `.extensions_info .extension_block[data-name="${CSS.escape(folder(id))}"] .btn_update`;
  for (let i = 0; i < 60; i++) {
    const b = document.querySelector(sel);
    if (b) {
      b.click();
      return true;
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  return false;
}
export function reveal(el) {
  const d = el.matches(".inline-drawer") ? el : el.querySelector(".inline-drawer"), c = d?.querySelector(":scope>.inline-drawer-content");
  if (c && getComputedStyle(c).display === "none") d.querySelector(":scope>.inline-drawer-toggle, :scope>.inline-drawer-header")?.click();
  const go = () => el.scrollIntoView({ block: "start" });
  go();
  setTimeout(go, 350);
}
