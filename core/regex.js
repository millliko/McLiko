import { ctx, stModule, who, generating } from "./st.js";
import * as presets from "./presets.js";
let rx = {}, ut = {};
export class Stop extends Error {
}
export const KINDS = [["GLOBAL", "全局"], ["PRESET", "预设"], ["SCOPED", "角色"]];
export const WHERE = [[1, "用户输入"], [2, "AI 输出"], [3, "快捷命令"], [5, "世界书"], [6, "推理"]];
const NEED = ["getScriptsByType", "saveScriptsByType", "runRegexScript", "isScopedScriptsAllowed", "allowScopedScripts", "disallowScopedScripts", "isPresetScriptsAllowed", "allowPresetScripts", "disallowPresetScripts", "getCurrentPresetAPI", "getCurrentPresetName"];
const off = () => (ctx().extensionSettings.disabledExtensions || []).includes("regex");
export async function ready() {
  [rx, ut] = await Promise.all([stModule("/scripts/extensions/regex/engine.js"), stModule("/scripts/utils.js")]);
  await presets.ready().catch(() => {
  });
  return !off() && NEED.every((k) => typeof rx[k] === "function") && KINDS.every(([k]) => rx.SCRIPT_TYPES?.[k] !== void 0) && !!document.getElementById("saved_regex_scripts");
}
const type = (k) => rx.SCRIPT_TYPES[KINDS[k][0]];
export const list = (k) => {
  const a = rx.getScriptsByType(type(k));
  return Array.isArray(a) ? a.filter((x) => x && typeof x === "object") : [];
};
const char = () => {
  const c = ctx();
  return c.groupId ? null : c.characters[c.characterId] || null;
};
const isOai = () => rx.getCurrentPresetAPI() === "openai";
export function owner(k) {
  if (k === 1) {
    const name = rx.getCurrentPresetName();
    return { name: name || "", why: name ? "" : "没有选择预设" };
  }
  if (k === 2) {
    const c = char();
    return { name: c?.name || "", why: c ? "" : ctx().groupId ? "群聊里不能编辑角色正则" : "先打开一个角色" };
  }
  return { name: "", why: "" };
}
export const locked = (k) => k === 1 && isOai() && presets.doubled();
export const allowed = (k) => k === 1 ? rx.isPresetScriptsAllowed(rx.getCurrentPresetAPI(), rx.getCurrentPresetName()) : k === 2 ? rx.isScopedScriptsAllowed(char()) : true;
function permit(k, on) {
  if (k === 1) (on ? rx.allowPresetScripts : rx.disallowPresetScripts)(rx.getCurrentPresetAPI(), rx.getCurrentPresetName());
  if (k === 2) (on ? rx.allowScopedScripts : rx.disallowScopedScripts)(char());
  ctx().saveSettingsDebounced();
}
const check = () => {
  if (generating()) throw new Stop("正在生成，等它写完再来。");
};
let chain = Promise.resolve();
const line = (f) => {
  const r = chain.then(f);
  chain = r.catch(() => {
  });
  return r;
};
function edit(kinds, fn, grant) {
  check();
  const at = who() + rx.getCurrentPresetName();
  return line(async () => {
    if (kinds.includes(1) && isOai()) await presets.stash();
    if (at !== who() + rx.getCurrentPresetName()) throw new Stop("角色或预设换过了，这次没有改。");
    const lists = Object.fromEntries(kinds.map((k) => [k, list(k)]));
    fn(lists);
    for (const k of kinds) {
      await rx.saveScriptsByType(lists[k], type(k));
      if (grant?.includes(k) && !allowed(k)) permit(k, true);
    }
    ctx().saveSettingsDebounced();
    again();
  });
}
const id = () => ctx().uuidv4();
export const toggle = (k, items, on) => edit([k], () => items.forEach((x) => {
  x.disabled = !on;
}), on ? [k] : []);
export const put = (k, old, v) => edit([k], (L) => {
  if (old && L[k].includes(old)) Object.assign(old, v);
  else L[k].push({ id: id(), disabled: false, ...v });
}, [k]);
export const drop = (k, items) => edit([k], (L) => {
  L[k] = L[k].filter((x) => !items.includes(x));
});
export const order = (k, items) => edit([k], (L) => {
  const now = L[k];
  if (items.length === now.length && items.every((x) => now.includes(x))) L[k] = items;
});
export const move = (k, items, to) => edit([k, to], (L) => {
  const go = L[k].filter((x) => items.includes(x));
  L[k] = L[k].filter((x) => !go.includes(x));
  L[to].push(...go);
}, [to]);
export function allow(k, on) {
  check();
  permit(k, on);
  again();
}
const text = (x) => typeof x === "string" ? x : "";
export async function parse(files) {
  const good = [], bad = [];
  for (const f of files) {
    try {
      const d = JSON.parse(await ut.getFileText(f)), a = (Array.isArray(d) ? d : [d]).filter((x) => x && typeof x === "object" && x.scriptName);
      if (!a.length) throw 0;
      good.push(...a.map((x) => ({ ...x, scriptName: String(x.scriptName), findRegex: text(x.findRegex), replaceString: text(x.replaceString), trimStrings: Array.isArray(x.trimStrings) ? x.trimStrings : [], placement: Array.isArray(x.placement) ? x.placement : [] })));
    } catch {
      bad.push(f.name);
    }
  }
  return { good, bad };
}
export const add = (k, items) => edit([k], (L) => L[k].push(...items.map((x) => ({ ...x, id: id() }))));
export function exportOut(items) {
  const one = items.length === 1, name = one ? String(items[0].scriptName || "").replace(/[\s.<>:"/\\|?*\x00-\x1F\x7F]/g, "_").toLowerCase() : (new Date()).toISOString();
  ut.download(JSON.stringify(one ? items[0] : items, null, 4), `regex-${name}.json`, "application/json");
}
let timer = 0;
export const quiet = { at: "" };
export const here = () => who() + "|" + (ctx().getCurrentChatId() || "");
function again() {
  clearTimeout(timer);
  timer = setTimeout(settle, 350);
}
async function settle() {
  clearTimeout(timer);
  timer = 0;
  await line(async () => {
    const c = ctx();
    if (c.getCurrentChatId() && !generating()) {
      await c.reloadCurrentChat();
      return;
    }
    const f = (c.eventSource.events?.[c.eventTypes.CHAT_CHANGED] || []).find((x) => x.name === "checkCharEmbeddedRegexScripts");
    if (f) await f();
  }).catch((e) => console.error("[McLiko]", e));
}
export const finish = () => timer ? settle() : chain;
const box = () => document.getElementById("regex_presets");
export const combos = () => box() ? (ctx().extensionSettings.regex_presets || []).map((x) => ({ id: x.id, name: x.name, on: box().value === x.id })) : [];
export async function combo(act, value) {
  check();
  await finish();
  if (act !== "create" && isOai() && list(1).length) await presets.stash();
  if (act === "use") {
    box().value = value;
    box().dispatchEvent(new Event("change", { bubbles: true }));
  } else document.getElementById("regex_preset_" + act)?.click();
}
const guard = (s) => typeof s === "string" ? s.replace(/[\n\r\t\v\f\0.^$*+?{}[\]\\/|()]/g, (c) => ({ "\n": "\\n", "\r": "\\r", "	": "\\t", "\v": "\\v", "\f": "\\f", "\0": "\\0" })[c] || "\\" + c) : s;
let job = null;
export async function test(v, raw) {
  job?.();
  if (!v.findRegex || !raw) return { out: raw };
  const c = ctx(), src = +v.substituteRegex ? c.substituteParamsExtended(v.findRegex, {}, +v.substituteRegex === 2 ? guard : void 0) : v.findRegex, re = ut.regexFromString(src);
  if (!re) return { bad: "查找的内容写错了" };
  const url = URL.createObjectURL(new Blob(['onmessage=e=>{const{s,f,t}=e.data;let n=0;t.replace(new RegExp(s,f),()=>{n++;return""});postMessage(n)}'], { type: "text/javascript" }));
  let w;
  try {
    w = new Worker(url);
  } catch {
    URL.revokeObjectURL(url);
    return { bad: "这个浏览器不能测试" };
  }
  const r = await new Promise((res) => {
    const end = (x) => {
      clearTimeout(t);
      w.terminate();
      URL.revokeObjectURL(url);
      if (job === stop) job = null;
      res(x);
    }, stop = () => end("stop"), t = setTimeout(() => end("slow"), 1500);
    job = stop;
    w.onmessage = () => end("ok");
    w.onerror = () => end("bad");
    w.postMessage({ s: re.source, f: re.flags, t: raw });
  });
  if (r === "stop") return null;
  if (r === "slow") return { bad: "这条正则太慢，已经停下" };
  if (r === "bad") return { bad: "查找的内容写错了" };
  return { out: rx.runRegexScript({ ...v, disabled: false }, raw) };
}
