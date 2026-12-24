import { ctx, settings, save, stModule } from "./st.js";
const oai = () => ctx().chatCompletionSettings;
const pm = () => ctx().getPresetManager("openai");
const clone = (x) => x === void 0 ? void 0 : structuredClone(x);
const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
export class Stop extends Error {
}
let api = {}, ext = {};
export async function ready() {
  [api, ext] = await Promise.all([stModule("/scripts/openai.js"), stModule("/scripts/extensions.js")]);
  if (!pm()) throw new Error("没有找到预设管理");
}
const SECRET = /^(reverse_proxy|proxy_|custom_(url|include|exclude|provider|connection)|vertexai_|azure_|workers_ai_|bind_preset|chat_completion_source|bypass_status_check|show_external_models)|_(model|models|providers?|endpoint|quantizations|middleout|allow_fallbacks|use_fallback)$|password|secret|api_?key/i;
const linkKey = (k) => SECRET.test(k) || api.settingsToUpdate?.[k]?.[3] === true;
const plain = (p) => Object.fromEntries(Object.entries(p).filter(([k]) => !linkKey(k)).map(([k, v]) => [k, clone(v)]));
export const names = () => pm().getAllPresets?.() || [];
export const current = () => oai().preset_settings_openai || pm().getSelectedPresetName();
const slot = (name) => {
  const { presets, preset_names: n2 } = pm().getPresetList();
  return n2[name] === void 0 ? null : { presets, i: n2[name] };
};
export const file = (name) => {
  const s = slot(name);
  return s ? s.presets[s.i] : null;
};
export async function select(name) {
  await ready();
  if (slot(name) && current() !== name) await queue(() => reload(name));
}
const who = () => String(api.promptManager?.activeCharacter?.id ?? 100001);
function orderOf(p, live2) {
  const all = Array.isArray(p.prompt_order) ? p.prompt_order : [];
  return all.find((x) => String(x.character_id) === (live2 ? who() : "100001")) || all.find((x) => String(x.character_id) === "100001") || [...all].sort((a, b) => (b.order?.length || 0) - (a.order?.length || 0))[0] || null;
}
const GROUP = "baibaiToolkit";
export function grouped() {
  const off = new Set(ctx().extensionSettings.disabledExtensions || []);
  return (ext.extensionNames || []).some((n2) => /baibai-?tool/i.test(n2) && !off.has(n2));
}
const groupData = (p) => {
  const g = p.extensions?.[GROUP]?.presetPromptGroups;
  return g && Array.isArray(g.groups) ? g : null;
};
function flat(p, live2) {
  const g = groupData(p), known = new Set((g?.groups || []).map((x) => String(x.id)));
  const byId = new Map((p.prompts || []).filter(Boolean).map((x) => [x.identifier, x])), order = orderOf(p, live2)?.order;
  const list = order ? order.filter((o) => byId.has(o.identifier)).map((o) => ({ id: o.identifier, p: byId.get(o.identifier), on: o.enabled !== false })) : [...byId.values()].map((x) => ({ id: x.identifier, p: x, on: x.enabled !== false }));
  for (const x of list) {
    const k = String(g?.prompts?.[x.id]?.groupId ?? "");
    x.g = known.has(k) ? k : "";
  }
  return list;
}
export const groupName = (p, id) => groupData(p)?.groups.find((g) => String(g.id) === id)?.name || "未命名分组";
export function sections(list, nameOf, on = grouped()) {
  if (!on || !list.some((x) => x.g)) return [{ g: "", name: "", items: list }];
  const out = [];
  for (const x of list) {
    const last = out.at(-1);
    if (last && last.g === x.g) last.items.push(x);
    else out.push({ g: x.g, name: x.g ? nameOf(x.g) : "", items: [x] });
  }
  return out;
}
export function settle(list, isNew) {
  list.forEach((x, i) => {
    if (!isNew(x) || x.g) return;
    const a = list.slice(0, i).reverse().find((y) => !isNew(y))?.g, b = list.slice(i + 1).find((y) => !isNew(y))?.g;
    if (a && a === b) x.g = a;
  });
  return list;
}
export const live = () => ({ name: current(), src: oai(), list: flat(oai(), true) });
export function read(p) {
  const list = flat(p, false), used = new Set(list.map((x) => x.id));
  const rest = (p.prompts || []).filter((x) => x && !used.has(x.identifier)).map((x) => ({ id: x.identifier, p: x, on: false, g: "" }));
  return { src: p, list, rest };
}
export const mark = () => JSON.stringify([current(), oai().prompts, orderOf(oai(), true), groupData(oai())]);
export async function parse(f) {
  if (f.size > 20 * 1024 * 1024) throw new Stop("文件太大了，要在 20 MB 以内。");
  let d;
  try {
    d = JSON.parse((await f.text()).replace(/^\uFEFF/, ""));
  } catch {
    throw new Stop("这个文件读不出来，不是预设 JSON。");
  }
  if (Array.isArray(d)) d = { prompts: d };
  if (!d || !Array.isArray(d.prompts) || !d.prompts.some((x) => x && typeof x === "object")) throw new Stop("这个文件里没有提示词条目，请选聊天补全的预设 JSON。");
  d.prompts = d.prompts.filter((x) => x && typeof x === "object").map((x, i) => ({ ...x, identifier: String(x.identifier || "entry-" + i) }));
  return plain(d);
}
export const versionIn = (s) => /(?:^|[^\d.])v?\s*(\d+(?:\.\d+)+)/i.exec(s)?.[1] || /\bv\s*(\d+)\b/i.exec(s)?.[1] || "";
export function memo(name = current()) {
  const s = settings();
  s.presets ??= {};
  const m = s.presets[name] ??= {};
  m.backups ??= [];
  m.ver ??= versionIn(name);
  return m;
}
export const marks = (name = current()) => settings().marks[name] ??= {};
export function setMark(id, t) {
  const m = marks();
  if (t) m[id] = t;
  else delete m[id];
  save();
}
export function renamed(a, b) {
  const s = settings();
  s.presets ??= {};
  for (const o of [s.presets, s.marks]) if (o[a]) {
    o[b] = o[a];
    delete o[a];
  }
  save();
}
const post = async (url, body) => {
  const r = await fetch(url, { method: "POST", headers: ctx().getRequestHeaders(), body: JSON.stringify(body) });
  if (!r.ok) throw new Error(url + " " + r.status);
  return r;
};
const b64 = (s) => {
  const u = new TextEncoder().encode(s);
  let o = "";
  for (let i = 0; i < u.length; i += 32768) o += String.fromCharCode(...u.subarray(i, i + 32768));
  return btoa(o);
};
let n = 0;
async function put(data) {
  const text = JSON.stringify(data);
  const { path } = await (await post("/api/files/upload", { name: `mcliko-preset-${Date.now()}-${++n}.json`, data: b64(text) })).json();
  const back = await fetch(path, { cache: "no-store" });
  if (!back.ok || await back.text() !== text) throw new Error("备份没有存好");
  return path;
}
const get = async (path) => {
  const r = await fetch(path, { cache: "no-store" });
  if (!r.ok) throw new Stop("这份备份的文件找不到了。");
  return r.json();
};
const KEEP = 20;
async function backup(name, p, why) {
  const m = memo(name), path = await put({ mcliko: 1, name, ver: m.ver, base: m.base || "", marks: marks(name), preset: plain(p) });
  m.backups.unshift({ path, at: Date.now(), ver: m.ver, why, base: m.base || "" });
  const old = m.backups.splice(KEEP);
  save();
  for (const b of old) if (/\/mcliko-preset-[\w-]+\.json$/.test(b.path)) post("/api/files/delete", { path: b.path }).catch(() => {
  });
}
export async function setBase(name, p, ver) {
  const m = memo(name);
  m.base = await put(plain(p));
  if (ver) m.ver = ver;
  save();
}
export const base = async (name = current()) => {
  const b = memo(name).base;
  if (!b) return null;
  try {
    return await get(b);
  } catch {
    return null;
  }
};
let chain = Promise.resolve(), saved = new Set(), pending = null, timer;
const queue = (f) => chain = chain.catch(() => {
}).then(f);
const tuned = {};
export const session = () => {
  saved = new Set();
  for (const k in tuned) delete tuned[k];
};
function bodyNow(name) {
  const old = file(name);
  if (!old) throw new Stop("这套预设已经不在列表里了。");
  const b = clone(old), o = oai();
  b.prompts = clone(o.prompts);
  b.prompt_order = clone(o.prompt_order);
  b.extensions = clone(o.extensions || {});
  for (const k of tuned[name] || []) b[k] = o[settingKey(k)];
  return b;
}
async function write(name, body) {
  await post("/api/presets/save", { apiId: "openai", name, preset: body });
  const s = slot(name);
  if (s) s.presets[s.i] = body;
}
async function first(name) {
  if (saved.has(name)) return;
  await backup(name, file(name), "改动之前");
  saved.add(name);
}
let told = null;
export const onSaved = (f) => {
  told = f;
};
export function touch(fail) {
  const name = current();
  pending = { name, body: bodyNow(name), fail };
  api.promptManager?.render?.(false);
  save();
  clearTimeout(timer);
  timer = setTimeout(flush, 700);
}
export function flush() {
  clearTimeout(timer);
  const j = pending;
  pending = null;
  if (!j) return chain;
  return queue(async () => {
    await first(j.name);
    await write(j.name, j.body);
    told?.(true);
  }).catch((e) => {
    console.error("[McLiko]", e);
    told?.(false);
    j.fail?.();
  });
}
async function replace(name, body, why, keepLive) {
  await flush();
  return queue(async () => {
    if (current() !== name) throw new Stop("正在使用的预设换过了，这次没有写入。");
    const now = bodyNow(name), old = file(name);
    if (!same(plain(now), plain(old))) await backup(name, old, "上次存的");
    await backup(name, now, why);
    const mine = keepLive ? loose(old) : [];
    await write(name, body);
    saved.add(name);
    await reload(name);
    for (const [sel, key, box, v] of mine) {
      const el = globalThis.jQuery(sel);
      (box ? el.prop("checked", v) : el.val(v)).trigger("input");
      oai()[key] = v;
    }
    if (!keepLive) delete tuned[name];
    told?.(true);
  });
}
const loose = (old) => Object.entries(api.settingsToUpdate || {}).filter(([k, [, key]]) => !linkKey(k) && !["prompts", "prompt_order", "extensions"].includes(k) && old[k] !== void 0 && oai()[key] !== void 0 && !same(old[k], oai()[key]) && typeof oai()[key] !== "object").map(([, [sel, key, box]]) => [sel, key, box, oai()[key]]);
async function reload(name) {
  const c = ctx(), o = oai(), bind = o.bind_preset_to_connection, i = slot(name).i;
  const T = c.eventTypes.OAI_PRESET_CHANGED_AFTER;
  o.bind_preset_to_connection = false;
  try {
    await new Promise((res) => {
      const end = () => {
        clearTimeout(t);
        c.eventSource.removeListener(T, end);
        res();
      }, t = setTimeout(end, 8e3);
      c.eventSource.on(T, end);
      globalThis.jQuery("#settings_preset_openai").val(String(i)).trigger("change");
    });
  } finally {
    o.bind_preset_to_connection = bind;
    save();
  }
}
export const F = { role: "system", injection_position: 0, injection_depth: 4, injection_order: 100, injection_trigger: [], forbid_overrides: false };
const val = (p, f) => p[f] ?? F[f] ?? "";
export function toggle(id, on, fail) {
  const e = orderOf(oai(), true)?.order.find((x) => x.identifier === id);
  if (!e) return;
  e.enabled = on;
  touch(fail);
}
export function rewrite(id, patch, fail) {
  const p = oai().prompts.find((x) => x?.identifier === id);
  if (!p) return;
  Object.assign(p, patch);
  touch(fail);
}
export const canToggle = (p) => {
  try {
    return api.promptManager?.isPromptToggleAllowed?.(p) ?? true;
  } catch {
    return true;
  }
};
export const tokens = (id) => {
  try {
    return api.promptManager?.tokenHandler?.getCounts?.()[id] || 0;
  } catch {
    return 0;
  }
};
export const fresh = (p = {}) => ({ name: "", role: "system", content: "", injection_position: 0, injection_depth: 4, injection_order: 100, injection_trigger: [], forbid_overrides: false, ...clone(p), identifier: ctx().uuidv4(), system_prompt: false, marker: false });
function assemble(body, list, groups) {
  const had = new Map((body.prompts || []).filter(Boolean).map((x) => [x.identifier, x]));
  for (const x of list) had.set(x.id, x.p);
  body.prompts = [...had.values()].map(clone);
  const id = Number(who()), all = Array.isArray(body.prompt_order) ? body.prompt_order : body.prompt_order = [];
  let o = all.find((x) => String(x.character_id) === String(id));
  if (!o) all.push(o = { character_id: id, order: [] });
  o.order = list.map((x) => ({ ...o.order?.find((y) => y.identifier === x.id) || {}, identifier: x.id, enabled: !!x.on }));
  if (groups) {
    body.extensions ??= {};
    const bb = body.extensions[GROUP] = { ...body.extensions[GROUP] };
    const map = {};
    for (const x of list) if (x.g) map[x.id] = { groupId: x.g };
    bb.presetPromptGroups = { version: 1, ...groupData(body), groups: clone(groups), prompts: map };
  }
}
export async function layout(list, why, { drop } = {}) {
  const name = current(), body = bodyNow(name), g = groupData(body);
  if (drop) body.prompts = body.prompts.filter((x) => x?.identifier !== drop);
  assemble(body, list, g?.groups);
  if (drop) for (const o of body.prompt_order) o.order = o.order?.filter((x) => x.identifier !== drop) || [];
  await replace(name, body, why, true);
}
const PARAMS = ["temperature", "top_p", "openai_max_context", "openai_max_tokens"];
const OLD = { temperature: ["#temp_openai", "temp_openai"], top_p: ["#top_p_openai", "top_p_openai"], openai_max_context: ["#openai_max_context", "openai_max_context"], openai_max_tokens: ["#openai_max_tokens", "openai_max_tokens"] };
const PNAME = { temperature: "温度", top_p: "Top P", openai_max_context: "上下文长度", openai_max_tokens: "回复长度" };
const settingKey = (k) => (api.settingsToUpdate?.[k] || OLD[k])[1];
export const params = () => PARAMS.map((k) => {
  const el = document.querySelector((api.settingsToUpdate?.[k] || OLD[k])[0]);
  return { k, name: PNAME[k], v: oai()[settingKey(k)], min: +(el?.min || 0), max: +(el?.max || 1), step: +(el?.step || 1) };
});
export function setParam(k, v, fail) {
  globalThis.jQuery((api.settingsToUpdate?.[k] || OLD[k])[0]).val(v).trigger("input");
  (tuned[current()] ??= new Set()).add(k);
  touch(fail);
}
export async function restore(b) {
  const name = current(), d = await get(b.path), body = clone(file(name));
  for (const k of Object.keys(body)) if (!linkKey(k)) delete body[k];
  Object.assign(body, plain(d.preset));
  await replace(name, body, "恢复之前");
  const m = memo(name);
  m.ver = d.ver || "";
  m.base = d.base || "";
  settings().marks[name] = d.marks || {};
  save();
}
const SET = /\{\{\s*(setvar|addvar|setglobalvar|addglobalvar)\s*::\s*([^:{}]+?)\s*(?:::|\}\})/gi, GET = /\{\{\s*(?:getvar|getglobalvar)\s*::\s*([^:{}]+?)\s*(?:::|\}\})/gi;
function vars(t) {
  const s = new Set(), g = new Set(), first2 = new Set();
  for (const m of String(t || "").matchAll(SET)) {
    s.add(m[2]);
    if (/^set/i.test(m[1])) first2.add(m[2]);
  }
  for (const m of String(t || "").matchAll(GET)) g.add(m[1]);
  return { s, g, first: first2 };
}
export function partners(chosen, rest, dest) {
  const here = new Set(), there = { s: new Set(), g: new Set() };
  const all = [...chosen, ...dest].map((p) => vars(p.content));
  for (const v of all) {
    v.s.forEach((x) => there.s.add(x));
    v.g.forEach((x) => there.g.add(x));
  }
  const need = { s: new Set(), g: new Set() };
  for (const p of chosen) {
    const v = vars(p.content);
    v.g.forEach((x) => there.s.has(x) || need.s.add(x));
    v.s.forEach((x) => there.g.has(x) || need.g.add(x));
  }
  for (const p of rest) {
    const v = vars(p.content);
    if ([...v.s].some((x) => need.s.has(x)) || [...v.g].some((x) => need.g.has(x))) here.add(p);
  }
  return [...here];
}
export function clashes(added, dest) {
  const d = new Set(dest.flatMap((p) => [...vars(p.content).first]));
  return [...new Set(added.flatMap((p) => [...vars(p.content).first]))].filter((x) => d.has(x));
}
const FIELDS = ["name", "content", "role", "injection_position", "injection_depth", "injection_order", "injection_trigger", "forbid_overrides"];
export const FNAME = { name: "名称", content: "正文", role: "角色", injection_position: "位置", injection_depth: "深度", injection_order: "同深度顺序", injection_trigger: "触发方式", forbid_overrides: "禁止角色卡覆盖" };
const EXT = { regex_scripts: "预设自带的正则", tavern_helper: "酒馆助手的脚本和变量", SPreset: "SPreset 设置" };
const differ = (a, b) => FIELDS.filter((f) => !same(val(a, f), val(b, f)));
function match(from, to) {
  const m = new Map(), ids = new Map(to.map((x) => [x.id, x])), used = new Set();
  for (const x of from) if (ids.has(x.id)) {
    m.set(x.id, x.id);
    used.add(x.id);
  }
  const only = (a, skip) => {
    const c = new Map();
    for (const x of a) if (!skip(x)) {
      const k = String(x.p.name || "").trim();
      c.set(k, c.has(k) ? null : x);
    }
    return c;
  };
  const A = only(from, (x) => m.has(x.id)), B = only(to, (x) => used.has(x.id));
  for (const [k, x] of A) if (k && x && B.get(k)) m.set(x.id, B.get(k).id);
  return m;
}
export function plan(author, old) {
  const mine = live(), A = flat(author, false), O = old ? flat(old, false) : null;
  const toNew = match(mine.list, A), toOld = O ? match(mine.list, O) : new Map(), oldNew = O ? match(O, A) : new Map();
  const newBy = new Map(A.map((x) => [x.id, x])), oldBy = new Map((O || []).map((x) => [x.id, x]));
  const mineOf = new Map([...toNew].map(([a, b]) => [b, mine.list.find((x) => x.id === a)]));
  const tasks = [], extra = [], mineOnly = [], follow = [], added = [], existing = [];
  for (const x of mine.list) {
    const a = newBy.get(toNew.get(x.id)), b = oldBy.get(toOld.get(x.id));
    if (!a) {
      if (O && !b) extra.push(x);
      else tasks.push({ kind: O ? "del" : "lost", x, id: x.id });
      continue;
    }
    existing.push({ x, a });
    const d = differ(x.p, a.p);
    if (!d.length) continue;
    const clash = b ? d.filter((f) => !same(val(x.p, f), val(b.p, f)) && !same(val(a.p, f), val(b.p, f))) : d;
    if (clash.length) tasks.push({ kind: "both", x, a, b, fields: clash, known: !!b, id: a.id });
    else if (d.some((f) => same(val(x.p, f), val(b.p, f)))) follow.push(a);
    else mineOnly.push(x);
  }
  for (const a of A) if (!mineOf.has(a.id)) {
    const o = O && [...oldNew].find(([, v]) => v === a.id)?.[0];
    if (o) tasks.push({ kind: "gone", x: a, id: a.id });
    else added.push(a);
  }
  const E = { ...clone(author.extensions || {}) }, me = oai().extensions || {}, oe = old?.extensions || {};
  for (const k of new Set([...Object.keys(E), ...Object.keys(me)])) {
    if (k === GROUP) continue;
    if (!(k in E)) {
      if (!old || !(k in oe) || !same(me[k], oe[k])) E[k] = clone(me[k]);
      continue;
    }
    if (!(k in me) || same(E[k], me[k])) continue;
    if (old && same(E[k], oe[k])) E[k] = clone(me[k]);
    else if (!old || !same(me[k], oe[k])) tasks.push({ kind: "ext", k, name: EXT[k] || k, id: "ext:" + k });
  }
  if (me[GROUP]) E[GROUP] = { ...clone(me[GROUP]), ...E[GROUP] };
  const par = PARAMS.filter((k) => author[k] !== void 0).map((k) => ({ name: PNAME[k], a: oai()[settingKey(k)], b: author[k] }));
  return { mine, A, toNew, mineOf, tasks, oldOf: (x) => oldBy.get(toOld.get(x.id)), extra, mineOnly, follow, added, existing, E, me, params: par, author, known: !!old, stamp: mark() };
}
export function merge(pl, choices) {
  const pick = (id) => choices[id]?.type, gA = groupData(pl.author), gM = groupData(pl.mine.src);
  const useMine = !gA?.groups.length && gM?.groups.length;
  const out = [];
  for (const a of pl.A) {
    const x = pl.mineOf.get(a.id), t = pl.tasks.find((t2) => t2.id === a.id);
    if (t?.kind === "gone" && pick(a.id) !== "keep") continue;
    if (!x) {
      out.push({ id: a.id, p: clone(a.p), on: a.on, g: useMine ? "" : a.g, a });
      continue;
    }
    const p = clone(a.p);
    const base2 = pl.oldOf(x);
    for (const f of FIELDS) {
      if (same(val(x.p, f), val(a.p, f))) continue;
      const clash = t?.kind === "both" && t.fields.includes(f);
      if (clash ? pick(a.id) === "mine" || pick(a.id) === "edit" && f !== "content" : base2 && !same(val(x.p, f), val(base2.p, f))) p[f] = clone(x.p[f]);
    }
    if (pick(a.id) === "edit") p.content = choices[a.id].body;
    out.push({ id: a.id, p, on: x.on, g: useMine ? x.g : a.g, x });
  }
  const at = (x) => x ? out.findIndex((o) => o.x === x) : -1, loose2 = [], list = pl.mine.list;
  const stays = (x) => pl.extra.includes(x) || pick(x.id) === "keep" && pl.tasks.some((t) => t.id === x.id && (t.kind === "del" || t.kind === "lost"));
  for (const sec of sections(list, () => "", !!gM)) {
    let last = null;
    for (const [k, x] of sec.items.entries()) {
      if (at(x) >= 0) {
        last = x;
        continue;
      }
      if (!stays(x)) {
        last = null;
        continue;
      }
      const next = sec.items.slice(k + 1).find((y) => !stays(y)), j = last ? at(last) : next ? at(next) : -1;
      const item = { id: x.id, p: clone(x.p), on: x.on, g: x.g, x, own: true };
      if (j < 0) {
        const n2 = list.indexOf(x), pre = x.g ? -1 : at(list[n2 - 1]), post2 = x.g || pre >= 0 ? -1 : at(list.slice(n2 + 1).find((y) => !stays(y)));
        let to = -1;
        if (pre >= 0) {
          to = pre;
          while (out[to].g && out[to + 1]?.g === out[to].g) to++;
          to++;
        } else if (post2 >= 0) {
          to = post2;
          while (out[to].g && out[to - 1]?.g === out[to].g) to--;
        }
        if (to < 0) {
          loose2.push(item);
          continue;
        }
        item.g = "";
        out.splice(to, 0, item);
        last = x;
        continue;
      }
      item.g = useMine ? x.g : out[j].g;
      out.splice(j + (last ? 1 : 0), 0, item);
      last = x;
    }
  }
  const groups = useMine ? gM.groups : gA?.groups || null, ids = new Set();
  for (const o of [...out, ...loose2]) {
    if (ids.has(o.id)) {
      o.id = ctx().uuidv4();
      o.p.identifier = o.id;
    }
    ids.add(o.id);
  }
  const E = clone(pl.E);
  for (const t of pl.tasks) if (t.kind === "ext" && pick(t.id) === "mine") E[t.k] = clone(pl.me[t.k]);
  return { list: out, loose: loose2, groups, E, nameOf: (id) => groups?.find((g) => String(g.id) === id)?.name || "未命名分组" };
}
export async function apply(pl, res, ver) {
  if (mark() !== pl.stamp) throw new Stop("这期间预设在别处改过了，没有写入。请重新来一次。");
  const name = current(), old = file(name), body = Object.fromEntries(Object.entries(old).filter(([k]) => linkKey(k)).map(([k, v]) => [k, clone(v)]));
  Object.assign(body, plain(pl.author));
  body.extensions = clone(res.E);
  if (body.extensions[GROUP]) {
    delete body.extensions[GROUP].presetPromptGroups;
  }
  const has = new Set(body.prompts.map((x) => x.identifier));
  for (const p of oai().prompts) if (p && !has.has(p.identifier) && !pl.mine.list.some((x) => x.id === p.identifier)) body.prompts.push(clone(p));
  body.prompt_order = clone(pl.author.prompt_order || []);
  assemble(body, res.list, res.groups);
  const tag = marks(name), next = {};
  for (const o of res.list) if (o.x && tag[o.x.id]) next[o.id] = tag[o.x.id];
  const path = await put(plain(pl.author));
  await replace(name, body, "更新之前");
  const m = memo(name);
  m.base = path;
  if (ver) m.ver = ver;
  settings().marks[name] = next;
  save();
}
