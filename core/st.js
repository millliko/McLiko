export const ctx = () => globalThis.SillyTavern.getContext();
const cache = {};
export async function stModule(path) {
  if (!cache[path]) {
    cache[path] = import(path).catch((e) => {
      console.warn("[McLiko] 模块不可用", path, e);
      return {};
    });
  }
  return cache[path];
}
const KEY = "mcliko";
const DEFAULTS = {
  enabled: false,
  blocks: { chat: true, world: true, home: true, api: true, preset: true },
  skin: "mist",
  mini: true,
  coexist: {},
  faces: {},
  works: {},
  scripts: {},
  pairs: {},
  unsealed: {},
  bgOf: {},
  full: {},
  signatures: {},
  images: {},
  crops: {},
  binds: {},
  lastLore: null,
  meUsed: {},
  meBooks: {},
  picks: { char: {}, me: {} },
  pins: [],
  chatPins: [],
  pinOpen: {},
  newest: true,
  cardGrid: true,
  stations: {},
  lastModel: {},
  recent: [],
  marks: {},
  presetUse: { tabs: [], used: [] },
  looks: {},
  presets: {},
  follow: true,
  formats: {},
  newer: {},
  bgUsed: [],
  bgSort: "az",
  meSort: "recent",
  unsaved: "",
  plus: [],
  update: { day: "", seen: "", next: null }
};
const kind = (x) => Array.isArray(x) ? "list" : x === null ? "null" : typeof x, seen = new WeakSet();
const ROWS = ["stations", "marks", "works", "scripts", "unsealed", "looks", "presets", "full", "crops"];
function mend(s, base = DEFAULTS, at = "") {
  for (const [k, v] of Object.entries(base)) {
    if (s[k] === void 0 || v === null) continue;
    if (kind(s[k]) !== kind(v)) {
      console.warn("[McLiko] 设置坏了一项，换回默认", at + k);
      s[k] = structuredClone(v);
      continue;
    }
    if (kind(v) === "list") {
      const ok = k === "chatPins" ? (x) => typeof x?.key === "string" && typeof x.file === "string" : (x) => typeof x === "string";
      if (!at && !s[k].every(ok)) s[k] = s[k].filter(ok);
      continue;
    }
    if (kind(v) !== "object") continue;
    for (const [n, x] of Object.entries(s[k])) if (x === void 0 || x === null && v[n] !== null || ROWS.includes(k) && !at && kind(x) !== "object") delete s[k][n];
    if (!at && Object.keys(v).length) {
      mend(s[k], v, k + ".");
      for (const [n, x] of Object.entries(v)) if (s[k][n] === void 0) s[k][n] = structuredClone(x);
    }
  }
}
export function settings() {
  const all = ctx().extensionSettings;
  if (kind(all[KEY]) !== "object") all[KEY] = {};
  const s = all[KEY];
  if (!seen.has(s)) {
    seen.add(s);
    mend(s);
  }
  for (const [k, v] of Object.entries(DEFAULTS)) {
    if (s[k] === void 0) s[k] = structuredClone(v);
  }
  delete s.white;
  for (const [k, v] of Object.entries(DEFAULTS.blocks)) s.blocks[k] ??= v;
  return s;
}
export const save = () => ctx().saveSettingsDebounced();
export function toast(text, kind2 = "info") {
  globalThis.toastr?.[kind2]?.(text, "McLiko");
}
export function who() {
  const c = ctx();
  if (c.groupId) return "group:" + c.groupId;
  const ch = c.characters[c.characterId];
  return ch ? "char:" + ch.avatar : "";
}
export function whoName() {
  const c = ctx();
  if (c.groupId) return c.groups.find((g) => g.id == c.groupId)?.name || "";
  return c.characters[c.characterId]?.name || "";
}
export const inChat = () => !!who() && !!ctx().getCurrentChatId();
let main = {}, crowd = {};
import("/script.js").then((m) => {
  main = m;
}, () => {
});
import("/scripts/group-chats.js").then((m) => {
  crowd = m;
}, () => {
});
export const generating = () => document.body.dataset.generating === "true" || !!main.is_send_press || !!crowd.is_group_generating;
export async function reach() {
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), 6e3);
  try {
    const r = await fetch("/api/ping", { method: "POST", headers: ctx().getRequestHeaders(), signal: stop.signal });
    if (r.ok || r.status === 404) return true;
  } catch {
  } finally {
    clearTimeout(t);
  }
  toast("没有连上酒馆，先不换聊天。看看网络再试一次。", "warning");
  return false;
}
export function writing(text = "正在生成，等它写完再来。") {
  if (!generating()) return false;
  toast(text, "warning");
  return true;
}
