import { ctx, stModule, settings, save } from "./st.js";
import * as me from "./personas.js";
let wi = {}, S = {}, U = {};
export async function ready() {
  await me.ready();
  [wi, S, U] = await Promise.all(["/scripts/world-info.js", "/script.js", "/scripts/utils.js"].map(stModule));
  return wi;
}
export const names = () => ctx().getWorldInfoNames?.() ?? [...wi.world_names || []];
export const has = (n) => !!n && names().includes(n);
export class Oops extends Error {
}
export const nameOf = (e) => e.comment || (e.key || []).join("、") || "未命名条目";
let chain = Promise.resolve();
export function run(fn) {
  const job = chain.then(fn);
  chain = job.catch(() => {
  });
  return job;
}
export async function read(name) {
  const d = await (wi.loadWorldInfo || ctx().loadWorldInfo)(name);
  return d?.entries ? structuredClone(d) : null;
}
const put = (name, d) => (wi.saveWorldInfo || ctx().saveWorldInfo)(name, d, true);
const reload = (name) => (ctx().reloadWorldInfoEditor || wi.reloadEditor)?.(name);
export function change(name, fn) {
  return run(async () => {
    const d = await read(name);
    if (!d) throw new Error("没有读到这本世界书");
    const out = fn(d);
    await put(name, d);
    reload(name);
    return { data: structuredClone(d), out };
  });
}
async function onDisk(name) {
  const r = await fetch("/api/worldinfo/get", { method: "POST", headers: S.getRequestHeaders(), body: JSON.stringify({ name }), cache: "no-cache" });
  if (!r.ok) throw new Error("读不到 " + name);
  return r.json();
}
export async function putSure(name, d) {
  let bad = null, ok = false;
  try {
    await put(name, d);
  } catch (e) {
    bad = e;
  }
  try {
    ok = JSON.stringify((await onDisk(name)).entries) === JSON.stringify(JSON.parse(JSON.stringify(d.entries)));
  } catch (e) {
    bad ??= e;
  }
  if (!ok) {
    wi.worldInfoCache?.delete(name);
    throw bad || new Error("存完读回来不一样");
  }
  reload(name);
}
const ORIG = { key: "keys", keysecondary: "secondary_keys", comment: "comment", content: "content", constant: "constant", order: "insertion_order" };
export function mirror(d, uid, k, v) {
  if (!d.originalData || !wi.setWIOriginalDataValue) return;
  if (k === "disable") {
    wi.setWIOriginalDataValue(d, uid, "enabled", !v);
    return;
  }
  const path = ORIG[k] || wi.originalWIDataKeyMap?.[k];
  if (path) wi.setWIOriginalDataValue(d, uid, path, v);
}
export const patch = (name, uid, o) => change(name, (d) => {
  const e = d.entries[uid];
  if (!e) throw new Error("这条已经不在了");
  for (const [k, v] of Object.entries(o)) {
    if (JSON.stringify(e[k]) === JSON.stringify(v)) continue;
    e[k] = v;
    mirror(d, uid, k, v);
  }
});
export const addEntry = (name) => change(name, (d) => {
  const e = wi.createWorldInfoEntry(name, d);
  e.comment = "新条目";
  e.addMemo = true;
  return e.uid;
});
export function drop(d, uid) {
  delete d.entries[uid];
  wi.deleteWIOriginalDataValue?.(d, uid);
}
export const freeUid = (d) => wi.getFreeWorldEntryUid(d);
export const words = (s) => {
  const t = s.trim();
  return t.startsWith("/") && wi.splitKeywordsAndRegexes ? wi.splitKeywordsAndRegexes(t) : t.split(/[、,，]/).map((x) => x.trim()).filter(Boolean);
};
export const isGlobal = (n) => (wi.selected_world_info || []).includes(n);
export const globals = () => (wi.selected_world_info || []).filter(has);
export function setGlobal(name, on) {
  const sel = document.getElementById("world_info"), o = [...sel?.options || []].find((x) => x.textContent === name);
  if (!o) throw new Oops("没有找到这本书，去原版页面看看。");
  if (o.selected === on && isGlobal(name) === on) return;
  o.selected = on;
  globalThis.jQuery(sel).trigger("change");
}
export const freeName = (n) => wi.getFreeWorldName?.(n) || `${n || "新的世界书"} (1)`;
async function clean(name) {
  let n = name.trim();
  if (!n) throw new Oops("名字还空着。");
  n = await U.getSanitizedFilename?.(n) || n;
  if (names().some((x) => x.toLowerCase() === n.toLowerCase())) throw new Oops("已经有一本叫这个名字了。");
  return n;
}
async function fresh(name, d) {
  try {
    await putSure(name, d);
  } catch (e) {
    console.error("[McLiko]", e);
    throw new Oops("没有存成功，原来的书都没有动。");
  }
  await wi.updateWorldInfoList();
  return name;
}
export const create = (name) => run(async () => fresh(await clean(name), { entries: {} }));
export const duplicate = (from, name) => run(async () => {
  const d = await read(from);
  if (!d) throw new Oops("没有读到这本世界书。");
  return fresh(await clean(name), d);
});
export async function exportBook(name) {
  const d = await read(name);
  if (!d) throw new Oops("没有读到这本世界书。");
  U.download(JSON.stringify(d), name + ".json", "application/json");
}
const fileOf = (avatar) => avatar.replace(/\.[^/.]+$/, "");
export const remove = (name) => run(async () => {
  const all = wi.world_info?.charLore;
  if (!await wi.deleteWorldInfo(name)) throw new Oops("没有删掉，书还在。");
  if (all?.some((x) => x.extraBooks?.includes(name))) {
    for (let i = all.length - 1; i >= 0; i--) {
      all[i].extraBooks = (all[i].extraBooks || []).filter((x) => x !== name);
      if (!all[i].extraBooks.length) all.splice(i, 1);
    }
    save();
  }
});
export const importFile = (file) => run(async () => {
  const was = new Set(names()), want = file.name.replace(/\.[^.]*$/, "");
  if (await wi.importWorldInfo(file) === false) return "";
  return names().find((n) => !was.has(n)) || (has(want) ? want : "");
});
export const linked = (name) => ctx().characters.filter((c) => c.data?.extensions?.world === name);
export async function bindMain(avatar, name) {
  const r = await fetch("/api/characters/merge-attributes", { method: "POST", headers: S.getRequestHeaders(), body: JSON.stringify({ avatar, data: { extensions: { world: name } } }) });
  if (!r.ok) throw new Oops("角色卡没有存成功。");
  await S.getOneCharacter(avatar);
  const c = ctx();
  if (!c.groupId && c.characters[c.characterId]?.avatar === avatar && S.menu_type !== "create") {
    S.select_selected_character(c.characterId, { switchMenu: false });
    wi.setWorldInfoButtonClass?.(c.characterId, !!name);
  }
}
export const extras = (avatar) => wi.world_info?.charLore?.find((e) => e.name === fileOf(avatar))?.extraBooks || [];
export function setExtras(avatar, list) {
  if (wi.charSetAuxWorlds && S.menu_type !== "create") {
    wi.charSetAuxWorlds(fileOf(avatar), list);
    return;
  }
  const all = wi.world_info.charLore ??= [], i = all.findIndex((e) => e.name === fileOf(avatar)), next = [...new Set(list)];
  if (!next.length) {
    if (i >= 0) all.splice(i, 1);
  } else if (i < 0) all.push({ name: fileOf(avatar), extraBooks: next });
  else all[i].extraBooks = next;
  save();
}
export const rename = (old, name, moved) => run(async () => {
  const to = await clean(name), d = await read(old), c = ctx(), pu = c.powerUserSettings;
  if (!d) throw new Oops("没有读到这本世界书。");
  const glob = isGlobal(old);
  await fresh(to, d);
  for (const x of wi.world_info?.charLore || []) if (x.extraBooks?.includes(old)) x.extraBooks = x.extraBooks.map((n) => n === old ? to : n);
  for (const x of Object.values(pu.persona_descriptions || {})) if (x?.lorebook === old) x.lorebook = to;
  if (pu.persona_description_lorebook === old) pu.persona_description_lorebook = to;
  const M = wi.METADATA_KEY || "world_info";
  if (c.chatMetadata?.[M] === old) {
    c.chatMetadata[M] = to;
    await c.saveMetadata();
  }
  let left = 0;
  for (const ch of linked(old)) await bindMain(ch.avatar, to).catch((e) => {
    console.error("[McLiko]", e);
    left++;
  });
  if (glob) setGlobal(to, true);
  moved?.(old, to);
  save();
  if (left) throw new Oops(`新名字已经存好，有 ${left} 张角色卡没改过去，所以旧的那本先留着。`);
  if (!await wi.deleteWorldInfo(old)) throw new Oops("新名字已经存好，旧的那本没删掉，两本都在。");
  return to;
});
export const ACT = [["world_info_budget", "上下文占比", "n", "%"], ["world_info_budget_cap", "最多用多少 token", "n"], ["world_info_depth", "扫描深度", "n", "层"], ["world_info_min_activations", "最少激活", "n", "条"], ["world_info_min_activations_depth_max", "为凑够条数最多扫到", "n", "层"], ["world_info_max_recursion_steps", "递归最多几轮", "n"], ["world_info_character_strategy", "角色和全局谁在前", "s"], ["world_info_recursive", "递归扫描", "c"], ["world_info_include_names", "扫描时带上名字", "c"], ["world_info_case_sensitive", "区分大小写", "c"], ["world_info_match_whole_words", "匹配整个词", "c"], ["world_info_use_group_scoring", "同组按匹配数打分", "c"], ["world_info_overflow_alert", "超出占比时提醒", "c"]];
export const act = (id) => wi[id];
export function setAct(id, v) {
  const el = document.getElementById(id), $ = globalThis.jQuery;
  if (!el) throw new Oops("没有找到这一项，去原版页面看看。");
  if (el.type === "checkbox") {
    el.checked = !!v;
    $(el).trigger("input").trigger("change");
  } else {
    $(el).val(v).trigger(el.tagName === "SELECT" ? "change" : "input");
  }
}
