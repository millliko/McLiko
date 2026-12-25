import { ctx, stModule, settings, save } from "./st.js";
import * as faces from "./faces.js";
import { sum } from "./sum.js";
export const STOCK = ["Dark Lite", "Dark V 1.0", "Azure", "Celestial Macaron", "Cappuccino"];
const power = () => ctx().powerUserSettings, box = () => document.getElementById("themes"), wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const theme = () => power().theme || "";
export const css = faces.css;
export const names = () => [...box()?.options || []].map((o) => o.value).filter(Boolean);
export function active() {
  const m = faces.mode();
  if (css() && m !== "all") return "t:" + theme();
  if (m !== "none") return "mcl";
  return theme() && !STOCK.includes(theme()) ? "t:" + theme() : "native";
}
export function wearing() {
  const k = active();
  return k === "mcl" && !css() && theme() && !STOCK.includes(theme()) ? "t:" + theme() : k;
}
const put = async (n) => {
  globalThis.jQuery("#themes").val(n).trigger("change");
  settings().unsaved = "";
  save();
  await wait(400);
};
const plain = () => STOCK.find((n) => names().includes(n));
export async function use(app, k, { lost, clean } = {}) {
  const s = settings(), was = active(), other = () => css() || clean && !STOCK.includes(theme());
  if (k === "mcl" || k === "native") {
    if (other()) {
      const to = plain();
      if (!to) {
        lost?.();
        return false;
      }
      await put(to);
    }
    faces.put(k === "mcl" ? faces.ALL() : faces.NONE());
    if (k === "mcl") s.enabled = true;
  } else {
    if (theme() !== k.slice(2)) await put(k.slice(2));
    if (css() && faces.mode() === "all") delete s.faces[faces.key()];
    await app.askFace();
  }
  save();
  await app.refresh();
  if (was !== active()) s.recent = [was, ...s.recent.filter((x) => x !== was)].slice(0, 6);
  save();
  return true;
}
let has = null, reading = null;
export let sums = new Map();
export function look() {
  return reading ??= (async () => {
    try {
      const r = await fetch("/api/settings/get", { method: "POST", headers: ctx().getRequestHeaders(), body: "{}" });
      const list = r.ok ? (await r.json()).themes || [] : [];
      has = new Map(list.map((t) => [t.name, !!String(t.custom_css || "").trim()]));
      sums = new Map(list.map((t) => [t.name, sum(t)]));
    } catch {
      has = new Map();
    }
    setTimeout(() => {
      reading = null;
    }, 6e4);
  })();
}
export const reread = () => {
  reading = null;
  return look();
};
export async function styled(n) {
  await look();
  return has.get(n) ?? true;
}
export const KEYS = {
  font_scale: "font_scale",
  chat_width: "chat_width_slider",
  blur_strength: "blur_strength",
  shadow_width: "shadow_width",
  avatar_style: "avatar_style",
  chat_display: "chat_display",
  media_display: "media_display",
  toastr_position: "toastr_position",
  main_text_color: "main-text-color-picker",
  italics_text_color: "italics-color-picker",
  underline_text_color: "underline-color-picker",
  quote_text_color: "quote-color-picker",
  shadow_color: "shadow-color-picker",
  chat_tint_color: "chat-tint-color-picker",
  blur_tint_color: "blur-tint-color-picker",
  border_color: "border-color-picker",
  user_mes_blur_tint_color: "user-mes-blur-tint-color-picker",
  bot_mes_blur_tint_color: "bot-mes-blur-tint-color-picker",
  timer_enabled: "messageTimerEnabled",
  timestamps_enabled: "messageTimestampsEnabled",
  timestamp_model_icon: "messageModelIconEnabled",
  mesIDDisplay_enabled: "mesIDDisplayEnabled",
  hideChatAvatars_enabled: "hideChatAvatarsEnabled",
  message_token_count_enabled: "messageTokensEnabled",
  expand_message_actions: "expandMessageActions",
  click_to_edit: "click_to_edit",
  compact_input_area: "compact_input_area",
  reduced_motion: "reduced_motion",
  fast_ui_mode: "fast_ui_mode",
  noShadows: "noShadowsmode",
  waifuMode: "waifuMode",
  enableZenSliders: "enableZenSliders",
  enableLabMode: "enableLabMode",
  hotswap_enabled: "hotswapEnabled",
  zoomed_avatar_magnification: "zoomed_avatar_magnification",
  bogus_folders: "bogus_folders",
  show_swipe_num_all_messages: "show_swipe_num_all_messages",
  custom_css: "customCSS"
};
const IDS = new Set(Object.values(KEYS));
export const el = (id) => document.getElementById(id);
export function drive(id, value) {
  const e = el(id);
  if (!e) return;
  if (e.type === "checkbox") e.checked = value;
  else e.value = value;
  for (const t of ["input", "change"]) e.dispatchEvent(new Event(t, { bubbles: true }));
}
export const drop = (id) => el(id)?.dispatchEvent(new Event("touchend", { bubbles: true }));
export function paint(key, rgba) {
  const e = el(KEYS[key]);
  if (!e) return;
  e.setAttribute("color", rgba);
  e.dispatchEvent(new CustomEvent("change", { bubbles: true, detail: { rgba } }));
}
export function setCss(text) {
  if (text === (power().custom_css || "")) return;
  if (text.trim() && settings().enabled && !css()) settings().faces["t:" + theme()] ??= { ...faces.get("") };
  drive(KEYS.custom_css, text);
}
export async function bring(t) {
  const i = el("ui_preset_import_file"), d = new DataTransfer();
  d.items.add(new File([JSON.stringify(t)], t.name + ".json", { type: "application/json" }));
  const from = theme(), stop = Date.now() + 6e4;
  i.files = d.files;
  i.dispatchEvent(new Event("change", { bubbles: true }));
  while (!names().includes(t.name)) {
    if (Date.now() > stop || !i.files.length && !document.querySelector("dialog.popup[open]") && Date.now() > stop - 57e3) throw new Error("没有导入");
    await wait(100);
  }
  await wait(300);
  if (theme() !== from) {
    power().theme = from;
    box().value = from;
    save();
  }
}
export async function swap(name, next) {
  const p = power(), was = { theme: p.theme }, keys = Object.keys(KEYS).filter((k) => k in next);
  for (const k of keys) was[k] = p[k];
  p.theme = name;
  for (const k of keys) p[k] = next[k];
  el("ui-preset-update-button").click();
  await wait(900);
  if (was.theme === name) {
    await put(name);
    return;
  }
  Object.assign(p, was);
  box().value = was.theme;
  save();
}
export const unsaved = () => !!settings().unsaved && settings().unsaved === (theme() || "-");
export function watch(scope, changed) {
  const f = (e) => {
    if (IDS.has(e.target?.id) && !unsaved()) {
      settings().unsaved = theme() || "-";
      save();
    }
  };
  scope.on(document, "input", f, true);
  scope.on(document, "change", f, true);
  globalThis.jQuery?.(box()).on("change.mcliko", () => {
    settings().unsaved = "";
    changed();
  });
  scope.add(() => globalThis.jQuery?.(box()).off("change.mcliko"));
  scope.on(el("ui-preset-update-button"), "click", () => {
    settings().unsaved = "";
  });
  let from = null;
  scope.on(el("ui_preset_import_file"), "change", () => {
    from = theme();
  }, true);
  scope.on(el("ui-preset-save-button"), "click", () => {
    from = null;
  }, true);
  scope.observe(box(), { childList: true }, () => {
    reading = null;
    if (from !== null && theme() !== from) {
      power().theme = from;
      box().value = from;
      save();
    }
    from = null;
    changed();
  });
}
export function keep() {
  el("ui-preset-update-button")?.click();
  settings().unsaved = "";
  save();
}
export async function through(button, value) {
  const old = new Set(document.querySelectorAll("dialog.popup")), hide = document.createElement("style");
  hide.textContent = "dialog.popup,dialog.popup::backdrop{opacity:0!important}";
  document.head.append(hide);
  try {
    button.click();
    let d = null;
    for (let i = 0; i < 60 && !(d = [...document.querySelectorAll("dialog.popup[open]")].find((x) => !old.has(x))); i++) await wait(50);
    if (!d) throw new Error("原版的窗口没有出来");
    if (value !== void 0) {
      const t = d.querySelector(".popup-input");
      t.value = value;
      t.dispatchEvent(new Event("input", { bubbles: true }));
    }
    d.querySelector(".popup-button-ok").click();
    for (let i = 0; i < 60 && d.isConnected && d.open; i++) await wait(50);
  } finally {
    hide.remove();
  }
}
const mine = (from, to) => {
  const s = settings().faces;
  if (s["t:" + from]) s["t:" + to] = { ...s["t:" + from] };
};
export async function saveAs(name) {
  const from = theme();
  if (names().includes(name)) throw Object.assign(new Error("重名"), { same: true });
  mine(from, name);
  await through(el("ui-preset-save-button"), name);
  for (let i = 0; i < 100 && theme() === from; i++) await wait(50);
  const to = theme();
  if (to === from) throw new Error("没有存上");
  if (to !== name) mine(name, to);
  if (!names().includes(to)) box().append(new Option(to, to));
  box().value = to;
  settings().unsaved = "";
  save();
  return to;
}
async function erase(name) {
  const r = await fetch("/api/themes/delete", { method: "POST", headers: ctx().getRequestHeaders(), body: JSON.stringify({ name }) });
  if (!r.ok) throw new Error("没有删掉");
  [...box().options].find((o) => o.value === name)?.remove();
  const s = settings();
  delete s.coexist[name];
  delete s.faces["t:" + name];
  s.recent = s.recent.filter((k) => k !== "t:" + name);
  save();
}
export async function rename(name) {
  const from = theme(), to = await saveAs(name);
  await erase(from);
  return to;
}
export const after = () => plain() || names().find((n) => n !== theme());
export async function remove() {
  const n = theme(), to = after();
  await erase(n);
  if (to) await put(to);
}
export async function exportOut() {
  const P = await stModule("/scripts/power-user.js"), U = await stModule("/scripts/utils.js"), name = theme() || "McLiko";
  const o = P.getThemeObject ? P.getThemeObject(name) : { name, ...Object.fromEntries(Object.keys(KEYS).map((k) => [k, power()[k]])) };
  U.download(JSON.stringify(o, null, 4), name + ".json", "application/json");
}
