import { ctx, settings, save } from "./st.js";
export const PARTS = [["chat", "聊天页"], ["home", "消息首页和通讯录"], ["world", "世界书"], ["preset", "预设"], ["api", "API"], ["load", "加载页"]];
const power = () => ctx().powerUserSettings;
export const css = () => power().custom_css_enabled === false ? "" : (power().custom_css || "").trim();
export const key = () => css() ? "t:" + (power().theme || "") : "";
export const name = () => css() ? power().theme || "自定义 CSS" : "酒馆原版";
const fill = (f) => Object.fromEntries(PARTS.map(([k]) => [k, f(k)]));
export const ALL = () => fill(() => true), CHAT = () => fill((k) => k !== "chat"), NONE = () => fill(() => false);
export const known = (k = key()) => !!settings().faces[k];
export function get(k = key()) {
  const s = settings();
  if (s.faces[k]) return s.faces[k];
  const old = (p) => p === "load" || s.blocks[p] !== false, n = k.slice(2);
  if (!k) return s.faces[k] = fill(old);
  if (s.coexist[n] === "mcliko") return s.faces[k] = fill(old);
  if (s.coexist[n] === "theme") return s.faces[k] = fill((p) => p !== "chat" && p !== "home" && old(p));
  return CHAT();
}
export function put(f, k = key()) {
  settings().faces[k] = { ...get(k), ...f };
  save();
}
export function mode(f = settings().enabled ? get() : NONE()) {
  const on = PARTS.filter(([k]) => f[k]).length;
  return on === PARTS.length ? "all" : !on ? "none" : on === PARTS.length - 1 && !f.chat ? "chat" : "mix";
}
export const label = (m, n = name()) => m === "all" ? "全部 McLiko" : m === "chat" ? `聊天页用${n}` : m === "none" ? `全部${n}` : "逐页选择";
