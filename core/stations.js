import { ctx, settings, save, stModule, generating, toast } from "./st.js";
export class Stop extends Error {
  constructor(text, id) {
    super(text);
    this.name = "Stop";
    this.id = id;
  }
}
const O = "/scripts/openai.js", K = "/scripts/secrets.js", S = "/script.js";
let oa = {}, sec = {}, st = {}, cp = {};
export async function ready() {
  [oa, sec, st] = await Promise.all([stModule(O), stModule(K), stModule(S)]);
  if (oa.restoreCustomConnection) cp = await stModule("/scripts/custom-providers.js");
}
const $ = (s) => globalThis.jQuery(s);
const oai = () => ctx().chatCompletionSettings;
const store = () => ctx().extensionSettings.connectionManager ??= { profiles: [], selectedProfile: null };
export const profiles = () => store().profiles;
const norm = (u) => String(u || "").trim().replace(/\/+$/, "").toLowerCase();
const NOPROXY = "None";
const PROXY = ["claude", "openai", "mistralai", "makersuite", "vertexai", "deepseek", "xai", "zai", "moonshot"];
export const canProxy = (src) => PROXY.includes(src);
export const proxyNames = () => (oa.proxies || []).map((p) => p.name).filter((n) => n !== NOPROXY);
export const sources = () => [...document.querySelectorAll("#chat_completion_source option")].map((o) => [o.value, o.textContent.trim()]);
export const sourceName = (src) => sources().find((x) => x[0] === src)?.[1] || src || "";
const apiMap = () => ctx().CONNECT_API_MAP || {};
export const sourceOf = (p) => p.mode === "tc" ? "" : apiMap()[p.api]?.source || "";
const apiOf = (src) => Object.keys(apiMap()).find((k) => apiMap()[k].selected === "openai" && apiMap()[k].source === src);
export function secretKey(src) {
  if (src === "vertexai") return oai().vertexai_auth_mode === "full" ? sec.SECRET_KEYS.VERTEXAI_SERVICE_ACCOUNT : sec.SECRET_KEYS.VERTEXAI;
  const name = Object.entries(oa.chat_completion_sources || {}).find(([, v]) => v === src)?.[0];
  return sec.SECRET_KEYS?.[name] || "";
}
export function keys(src) {
  const list = sec.secret_state?.[secretKey(src)];
  return Array.isArray(list) ? list.map((x, i) => ({ id: x.id, name: x.label || "第 " + (i + 1) + " 把", active: !!x.active })) : [];
}
const activeKey = (src) => keys(src).find((x) => x.active)?.id;
async function rotate(src, id) {
  if (activeKey(src) === id) return;
  const r = await fetch("/api/secrets/rotate", { method: "POST", headers: ctx().getRequestHeaders(), body: JSON.stringify({ key: secretKey(src), id }) });
  if (r.ok) await sec.readSecretState();
  if (activeKey(src) !== id) throw new Stop("密钥没有换成功，已经停下，没有连接。");
}
export async function openKeys(src) {
  const btn = document.querySelector(`.manage-api-keys[data-key="${secretKey(src)}"]`);
  if (!btn) throw new Stop("没有找到酒馆的密钥窗口，请去原版页面添加。");
  const before = activeKey(src), had = new Set(document.querySelectorAll("dialog"));
  btn.click();
  let dlg;
  for (let i = 0; i < 40 && !dlg; i++) {
    await new Promise((r) => setTimeout(r, 50));
    dlg = [...document.querySelectorAll("dialog")].find((d) => !had.has(d));
  }
  while (dlg?.isConnected && dlg.open) await new Promise((r) => setTimeout(r, 200));
  if (before && live().src === src && keys(src).some((k) => k.id === before)) await rotate(src, before);
}
export function live() {
  const o = oai(), chat = ctx().mainApi === "openai";
  return { chat, src: chat ? o.chat_completion_source : "", url: o.custom_url || "", proxy: canProxy(o.chat_completion_source) ? o.reverse_proxy || "" : "" };
}
const proxyUrl = (p) => p.proxy && p.proxy !== NOPROXY ? oa.proxies?.find((x) => x.name === p.proxy)?.url || "?" : "";
const keyOf = (p) => p["custom-connection"]?.credential?.id || p["secret-id"];
const urlOf = (p) => p["custom-connection"]?.settings?.custom_url || p["api-url"];
const sameSite = (p, l = live()) => l.chat && sourceOf(p) === l.src && (l.src === "custom" ? norm(urlOf(p)) === norm(l.url) : norm(proxyUrl(p)) === norm(l.proxy));
const usesKey = (p) => sourceOf(p) === "custom" || !proxyUrl(p);
export const safe = (p, byId) => {
  const now = activeKey(sourceOf(p)), k = keyOf(p);
  return !usesKey(p) || !now || (k ? byId || k === now : sameSite(p));
};
const sameKey = (p) => !usesKey(p) || !keyOf(p) || keyOf(p) === activeKey(sourceOf(p));
export function current() {
  const sel = store().selectedProfile, near = profiles().filter((p) => sameSite(p));
  return near.find((p) => p.id === sel && sameKey(p)) || near.find(sameKey) || near.find((p) => p.id === sel) || near[0] || null;
}
export const host = (p) => {
  const src = sourceOf(p), u = src === "custom" ? urlOf(p) : proxyUrl(p);
  try {
    return new URL(u).host;
  } catch {
    return src ? sourceName(src) : "文本补全";
  }
};
export const liveHost = () => {
  const l = live();
  try {
    return new URL(l.src === "custom" ? l.url : l.proxy).host;
  } catch {
    return l.src ? sourceName(l.src) : "还没有连接";
  }
};
export const online = () => {
  const v = st.online_status ?? ctx().onlineStatus;
  return !!v && v !== "no_connection";
};
export function mismatch() {
  const l = live(), o = oai();
  if (!l.chat) return "";
  if (l.src === "custom") {
    if (o.custom_provider_state?.active) return "";
    const key = activeKey("custom");
    if (!key) return "";
    const all = profiles().filter((p) => sourceOf(p) === "custom");
    const here = all.filter((p) => sameSite(p)), bound = here.filter(keyOf);
    if (bound.some((p) => keyOf(p) === key)) return "";
    const owner = all.find((p) => keyOf(p) === key && !sameSite(p));
    if (owner) return `现在的密钥是「${owner.name}」的，地址却是${here[0] ? "「" + here[0].name + "」" : "另一个站"}的。`;
    if (bound.length) return `现在的密钥不是「${bound[0].name}」绑定的那把。`;
    return "";
  }
  if (l.proxy) {
    const list = oa.proxies || [], pw = o.proxy_password || "";
    const own = list.filter((x) => norm(x.url) === norm(l.proxy));
    if (own.length && pw && !own.some((x) => (x.password || "") === pw)) {
      const other = list.find((x) => x.password && x.password === pw);
      if (other) return `现在的代理密码是「${other.name}」的，地址却是「${own[0].name}」的。`;
    }
  }
  return "";
}
export const idNow = () => current()?.id || "live";
export function memo(id = idNow()) {
  const m = settings().stations[id] ??= {};
  m.fav ??= [];
  m.nick ??= {};
  m.all ??= [];
  return m;
}
export const nick = (model2, id) => memo(id).nick[model2] || model2;
const SEL = { makersuite: "model_google_select", custom: "model_custom_select", azure_openai: "azure_openai_model" };
const modelSelect = (src) => document.getElementById(SEL[src] || `model_${src}_select`);
const options = (src) => [...modelSelect(src)?.querySelectorAll("option") || []].filter((o) => o.value && !o.disabled).map((o) => o.value);
export const model = () => live().chat ? String((live().src === "custom" ? oai().custom_model : oa.getChatCompletionModel?.()) || "") : "";
function applyModel(src, id) {
  if (src === "custom") {
    $("#custom_model_id").val(id).trigger("input");
    $("#model_custom_select").val(id);
    return true;
  }
  if (!options(src).includes(id)) return false;
  $(modelSelect(src)).val(id).trigger("change");
  return true;
}
export function setModel(id) {
  if (!applyModel(live().src, id)) throw new Stop("酒馆的模型列表里现在没有这个模型。");
  memo().active = id;
  save();
}
export function capture() {
  const l = live();
  if (!l.chat || !online()) return;
  const list = [...new Set(options(l.src))], m = memo();
  if (list.length && JSON.stringify(list) !== JSON.stringify(m.all)) {
    m.all = list;
    save();
  }
}
let turn = 0;
const lock = () => {
  if (generating()) throw new Stop("正在生成，等这条写完再换。");
};
function button() {
  $("#api_button_openai").trigger("click");
}
function quietly(fn) {
  const el = document.getElementById("api_button_openai");
  try {
    if (el) el.id = "api_button_openai_wait";
    fn();
  } finally {
    if (el) el.id = "api_button_openai";
  }
}
export function check(p) {
  const src = sourceOf(p);
  if (!src) throw new Stop("这是文本补全的站点，请在原版页面切换。", p.id);
  if (src === "custom" && !/^https?:\/\/.+/.test(urlOf(p) || "")) throw new Stop("这个站点还没有填地址。", p.id);
  if (src !== "custom" && proxyUrl(p) === "?") throw new Stop(`代理「${p.proxy}」已经不在酒馆里了，请重新选一个。`, p.id);
  if (!usesKey(p) || p["custom-connection"]) return;
  const id = keyOf(p), list = keys(src);
  if (id && !list.some((k) => k.id === id)) throw new Stop("这个站点绑定的密钥已经不在酒馆里了，请重新选一把。", p.id);
  if (!id && src === "custom" && list.length) throw new Stop("这个站点还没有绑定密钥。先选一把，免得把别的站的密钥发过去。", p.id);
  if (!id && src !== "custom" && !list.length && src !== "pollinations") throw new Stop("这个站点还没有密钥。", p.id);
}
export async function switchTo(id, wantModel) {
  lock();
  const p = profiles().find((x) => x.id === id);
  if (!p) throw new Stop("这个站点已经不在了。");
  check(p);
  const my = ++turn, src = sourceOf(p), c = ctx(), o = oai(), m = memo(id), pick = wantModel || m.active || p.model;
  const wasSrc = o.chat_completion_source, wasMain = c.mainApi;
  const blank = src === "custom" && !pick && !sameSite(p);
  st.cancelStatusCheck?.("McLiko 换站");
  if (src === "custom" && oa.restoreCustomConnection && (p["custom-connection"] || o.custom_provider_state?.active)) {
    const snap = cp.getProfileCustomConnection(p) ?? cp.resolveLegacyCustomConnection(o, p);
    if (!snap) throw new Stop("这个站点没有保存连接内容，请在原版页面处理。", id);
    const release = oa.beginCustomConnectionTransition(), old = o.custom_provider_state?.active?.provider?.id ?? null;
    try {
      o.chat_completion_source = src;
      $("#chat_completion_source").val(src);
      oa.restoreCustomConnection(snap);
      if (pick) applyModel(src, pick);
      else if (blank) applyModel(src, "");
      oa.commitCustomConnection(old);
    } finally {
      release();
    }
  } else {
    if (usesKey(p) && keyOf(p)) await rotate(src, keyOf(p));
    if (my !== turn) return;
    if (src === "custom") {
      $("#custom_api_url_text").val(p["api-url"]).trigger("input");
      if (pick) applyModel(src, pick);
      else if (blank) applyModel(src, "");
    }
    o.chat_completion_source = src;
    $("#chat_completion_source").val(src);
    if (canProxy(src)) {
      const name = p.proxy && p.proxy !== NOPROXY ? p.proxy : NOPROXY, x = oa.proxies.find((v) => v.name === name);
      if (x && (o.reverse_proxy !== x.url || o.proxy_password !== x.password)) quietly(() => $("#openai_proxy_preset").val(name).trigger("change"));
    }
  }
  const post = m.post ?? p["prompt-post-processing"];
  if (post !== void 0) $("#custom_prompt_post_processing").val(post === "none" ? "" : post).trigger("change");
  store().selectedProfile = id;
  $("#connection_profiles").val(id);
  if (pick) m.active = pick;
  save();
  quietly(() => {
    if (wasMain !== "openai") $("#main_api").val("openai").trigger("change");
    if (wasSrc !== src) $("#chat_completion_source").trigger("change");
  });
  st.setOnlineStatus?.("no_connection");
  st.resultCheckStatus?.();
  button();
  c.eventSource.emit(c.eventTypes.CONNECTION_PROFILE_LOADED || "connection_profile_loaded", p.name);
  if (pick && src !== "custom") {
    for (let i = 0; i < 40; i++) {
      if (my !== turn) return;
      if (applyModel(src, pick)) return;
      await new Promise((r) => setTimeout(r, 200));
    }
    toast(`酒馆里没有找到模型「${pick}」，已保留原来的选择。`, "warning");
  }
}
export function connect() {
  lock();
  const why = mismatch();
  if (why) throw new Stop(why + "没有连接。", current()?.id);
  if (!live().chat) throw new Stop("先选一个站点。");
  button();
}
export function disconnect() {
  lock();
  st.cancelStatusCheck?.("McLiko 断开");
  st.setOnlineStatus("no_connection");
  st.resultCheckStatus();
}
function syncNative() {
  const el = document.getElementById("connection_profiles");
  if (!el) return;
  el.replaceChildren(new Option("<None>", "", false, !store().selectedProfile), ...profiles().slice().sort((a, b) => a.name.localeCompare(b.name)).map((p) => new Option(p.name, p.id, false, p.id === store().selectedProfile)));
}
const emit = (name, ...a) => {
  const c = ctx(), t = c.eventTypes[name];
  if (t) c.eventSource.emit(t, ...a);
};
export function saveStation(id, v) {
  const list = profiles(), old = list.find((p2) => p2.id === id);
  if (list.some((p2) => p2.name === v.name && p2.id !== id) || v.name === "<None>") throw new Stop("已经有同名的站点了。");
  const p = old || { id: ctx().uuidv4?.() || crypto.randomUUID(), mode: "cc", exclude: ["preset", "stop-strings", "start-reply-with", "reasoning-template", "regex-preset"] };
  const before = structuredClone(p);
  p.name = v.name;
  if (!p["custom-connection"] && p.mode !== "tc") {
    const put = (k, x) => {
      if (x) p[k] = x;
      else delete p[k];
    };
    if (v.src !== sourceOf(p)) {
      put("api", apiOf(v.src));
      if (old) delete p.model;
    }
    if (v.src === "custom") put("api-url", v.url);
    else if (sourceOf(before) === "custom") delete p["api-url"];
    put("proxy", canProxy(v.src) ? v.proxy || NOPROXY : "");
    put("secret-id", v.src !== "custom" && v.proxy ? "" : v.key);
  }
  if (!old) {
    list.push(p);
    const temp = settings().stations.live;
    if (temp && sameSite(p)) {
      settings().stations[p.id] = temp;
      delete settings().stations.live;
    }
  }
  syncNative();
  save();
  old ? emit("CONNECTION_PROFILE_UPDATED", before, p) : emit("CONNECTION_PROFILE_CREATED", p);
  return p.id;
}
export function removeStation(id) {
  const list = profiles(), i = list.findIndex((p2) => p2.id === id);
  if (i < 0) return;
  const [p] = list.splice(i, 1);
  if (store().selectedProfile === id) store().selectedProfile = null;
  delete settings().stations[id];
  delete settings().images["api:" + id];
  syncNative();
  save();
  emit("CONNECTION_PROFILE_DELETED", p);
}
export function modelChoices() {
  return profiles().flatMap((p) => (settings().stations[p.id]?.fav || []).map((m) => ({ id: p.id + "|" + m, name: nick(m, p.id) + " · " + p.name })));
}
export async function useChoice(v) {
  await ready();
  const k = v.indexOf("|"), id = v.slice(0, k), m = v.slice(k + 1);
  if (current()?.id === id && !mismatch()) {
    if (model() !== m) setModel(m);
    return;
  }
  await switchTo(id, m);
}
