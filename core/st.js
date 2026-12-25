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
  update: { day: "", seen: "", next: null }
};
export function settings() {
  const all = ctx().extensionSettings;
  all[KEY] ??= {};
  const s = all[KEY];
  for (const [k, v] of Object.entries(DEFAULTS)) {
    if (s[k] === void 0) s[k] = structuredClone(v);
  }
  delete s.white;
  for (const [k, v] of Object.entries(DEFAULTS.blocks)) s.blocks[k] ??= v;
  return s;
}
export const save = () => ctx().saveSettingsDebounced();
export function toast(text, kind = "info") {
  globalThis.toastr?.[kind]?.(text, "McLiko");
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
export const generating = () => document.body.dataset.generating === "true";
