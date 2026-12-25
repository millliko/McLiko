import { ctx, stModule, settings, save, inChat } from "./st.js";
let G = {}, all = null, times = null;
export async function ready() {
  G = await stModule("/scripts/backgrounds.js");
  if (!G.background_settings) throw new Error("没有读到背景设置");
}
const NONE = "__transparent.png";
const heads = () => ({ method: "POST", headers: ctx().getRequestHeaders(), body: "{}" });
export const urlOf = (f) => `url("backgrounds/${encodeURIComponent(f)}")`;
export const thumb = (f) => ctx().getThumbnailUrl("bg", f);
export const locked = () => inChat() && ctx().chatMetadata?.custom_background || "";
const now = () => locked() || G.background_settings?.url;
export function current() {
  const m = /url\((["']?)(.*?)\1\)/.exec(now() || ""), p = m?.[2] || "";
  if (!p.startsWith("backgrounds/")) return p;
  try {
    return decodeURIComponent(p.slice(12));
  } catch {
    return p.slice(12);
  }
}
export const own = (f) => f.includes("/");
export const SORTS = [["az", "A-Z"], ["za", "Z-A"], ["newest", "最新"], ["oldest", "最旧"]];
const native = () => document.getElementById("bg-sort");
export const sorts = () => native() ? SORTS.filter((s) => [...native().options].some((o) => o.value === s[0])) : SORTS.slice(0, 2);
export const sort = () => native() ? G.background_settings.sortOrder || "az" : settings().bgSort;
export async function setSort(v) {
  if (native()) {
    native().value = v;
    native().dispatchEvent(new Event("change", { bubbles: true }));
  } else {
    settings().bgSort = v;
    save();
  }
}
async function added() {
  if (times) return;
  try {
    const r = await fetch("/api/image-metadata/all", { ...heads(), body: JSON.stringify({ prefix: "backgrounds/" }) });
    times = r.ok ? (await r.json()).images || {} : {};
  } catch {
    times = {};
  }
}
export async function list(fresh) {
  if (fresh || !all) {
    const r = await fetch("/api/backgrounds/all", heads());
    if (!r.ok) throw new Error("背景没有读到");
    all = ((await r.json()).images || []).map((x) => typeof x === "string" ? x : x.filename).filter((f) => f && f !== NONE);
    times = null;
  }
  const s = sort(), a = [...all];
  if (s === "newest" || s === "oldest") {
    await added();
    const t = (f) => times["backgrounds/" + f]?.addedTimestamp ?? 0;
    return a.sort((x, y) => s === "newest" ? t(y) - t(x) : t(x) - t(y));
  }
  a.sort((x, y) => x.localeCompare(y, void 0, { sensitivity: "base" }));
  return s === "za" ? a.reverse() : a;
}
function mark() {
  for (const e of document.querySelectorAll(".bg_example")) {
    const u = globalThis.jQuery?.(e).data("url");
    e.classList.toggle("locked-background", !!locked() && u === locked());
    e.classList.toggle("selected-background", u === G.background_settings.url);
  }
}
const show = (u) => {
  const e = document.getElementById("bg1");
  if (e) e.style.backgroundImage = u;
};
export function pick(f) {
  const u = own(f) ? `url("${encodeURI(f)}")` : urlOf(f);
  if (locked()) {
    ctx().chatMetadata.custom_background = u;
    ctx().saveMetadata();
  } else {
    if (own(f)) return;
    Object.assign(G.background_settings, { name: f, url: u });
    save();
  }
  show(u);
  mark();
  if (!own(f)) used(f);
}
export const base = () => G.background_settings?.name || "";
export function setBase(f) {
  Object.assign(G.background_settings, { name: f, url: urlOf(f) });
  save();
  if (!locked()) show(now());
  mark();
}
function used(f) {
  const s = settings();
  s.bgUsed = [f, ...s.bgUsed.filter((x) => x !== f)].slice(0, 12);
  save();
}
export async function lock(on) {
  if (!inChat()) return;
  if (on) ctx().chatMetadata.custom_background = G.background_settings.url;
  else delete ctx().chatMetadata.custom_background;
  show(now());
  mark();
  await ctx().saveMetadata();
}
export async function add(files) {
  let last = "";
  const have = new Set((await list(true)).map((x) => x.toLowerCase()));
  for (const x of files) {
    if (!x.size) continue;
    const [, stem, ext] = /^(.*?)(\.[^.]*)?$/.exec(x.name);
    let name = x.name;
    for (let i = 2; have.has(name.toLowerCase()); i++) name = `${stem} ${i}${ext || ""}`;
    have.add(name.toLowerCase());
    const d = new FormData();
    d.append("avatar", new File([x], name, { type: x.type }));
    const { "Content-Type": _, ...h } = ctx().getRequestHeaders();
    const r = await fetch("/api/backgrounds/upload", { method: "POST", headers: h, body: d, cache: "no-cache" });
    if (!r.ok) throw new Error("背景没有传上去");
    last = await r.text();
  }
  all = null;
  if (!last) return "";
  pick(last);
  await G.getBackgrounds?.();
  mark();
  return last;
}
export async function recent(n = 24) {
  const a = await list(), c = current();
  const got = settings().bgUsed.filter((f) => a.includes(f)), rest = a.filter((f) => !got.includes(f)), top = [...got];
  if (c && c !== NONE && !top.includes(c)) top.unshift(c);
  return [...new Set([...top, ...rest])].slice(0, Math.max(n, top.length));
}
