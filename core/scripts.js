import { ctx, settings, save, toast } from "./st.js";
import { Scope } from "./scope.js";
import { hash } from "./sum.js";
import { kit, still } from "./th.js";
import { setFrom } from "./player.js";
import * as faces from "./personas.js";
import { SCRIPTS, BASE } from "../works/scripts.js";
const HEAD = "// mcliko-script", run = new Map(), busy = new Map(), wrong = new Set(), subs = new Set();
let list = null, asked = 0;
const recs = () => settings().scripts, base = () => (settings().scriptsFrom || BASE).replace(/\/*$/, "/");
export const all = () => SCRIPTS;
export const one = (id) => SCRIPTS.find((s) => s.id === id);
export const rec = (id) => recs()[id];
export const info = (id) => list?.[id] || rec(id)?.row || null;
export const isBusy = (id) => busy.get(id) || "";
export const isWrong = (id) => wrong.has(id);
export const running = (id) => run.has(id);
export const newer = (id) => {
  const r = rec(id), n = list?.[id];
  return !!r && !!n && n.sum !== r.sum;
};
export const pack = (id) => settings().unsealed[id];
export const locked = (id) => {
  if (!one(id).lock) return false;
  const k = pack(id), n = list?.[id];
  return !k || !!n && n.sum !== k.sum;
};
export const onChange = (f) => {
  subs.add(f);
  return () => subs.delete(f);
};
function tell() {
  paint();
  for (const f of subs) try {
    f();
  } catch (e) {
    console.error("[McLiko]", e);
  }
}
async function pull(name, raw) {
  const url = base() + name, wait = () => AbortSignal.timeout?.(6e4), ways = [
    () => fetch("/api/assets/download", { method: "POST", headers: ctx().getRequestHeaders(), signal: wait(), body: JSON.stringify({ url, category: "character", filename: `mcliko-get-${Date.now()}.txt` }) }),
    () => fetch(url, { cache: "no-store", signal: wait() })
  ];
  let last;
  for (const go of ways) try {
    const r = await go();
    if (!r.ok) throw new Error(`${r.status}`);
    const b = await r.arrayBuffer();
    return raw ? new Uint8Array(b) : new TextDecoder().decode(b);
  } catch (e) {
    last = e;
  }
  throw last;
}
export async function check(force) {
  if (!force && list && Date.now() - asked < 6e5) return list;
  const d = JSON.parse(await pull("list.json"));
  if (!d || typeof d.scripts !== "object") throw new Error("名单不对");
  list = d.scripts;
  asked = Date.now();
  if (Array.isArray(d.music)) setFrom(d.music);
  tell();
  return list;
}
const post = (u, b) => fetch(u, { method: "POST", headers: ctx().getRequestHeaders(), body: JSON.stringify(b) });
async function put(name, text) {
  const b = new TextEncoder().encode(text);
  let s = "";
  for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768));
  const r = await post("/api/files/upload", { name, data: btoa(s) });
  if (!r.ok) throw new Error("没有存上");
}
const drop = (f) => f && post("/api/files/delete", { path: "/user/files/" + f }).catch(() => {
});
const partFiles = (x) => Object.values(x?.parts || {}).map((p) => p.file);
const dropParts = (old, ...now) => {
  const k = new Set(now.flatMap(partFiles));
  for (const f of partFiles(old)) if (!k.has(f)) drop(f);
};
async function part(id, name, key) {
  const p = rec(id)?.parts?.[name];
  if (!p) throw new Error("没有这一份");
  const url = "/user/files/" + p.file;
  if (!key) return read(p.file, p.sum);
  const at = p.at?.[key];
  if (!at) throw new Error("没有这一段");
  const [a, b] = at, r = await fetch(url, { headers: { Range: `bytes=${a}-${b - 1}` } });
  if (!r.ok) throw new Error("存的那份读不出来");
  let d = new Uint8Array(await r.arrayBuffer());
  if (d.length !== b - a) d = d.slice(a, b);
  return new TextDecoder().decode(d);
}
async function read(f, sum) {
  const r = await fetch("/user/files/" + f, { cache: "no-cache" }), t = r.ok ? await r.text() : "";
  if (hash(t) !== sum) throw new Error("存的那份读不出来");
  return t;
}
export function stop(id) {
  const r = run.get(id);
  if (!r) return;
  run.delete(id);
  r.mcl.end();
  r.scope.stop();
}
async function start(id) {
  if (run.has(id)) return;
  const r = rec(id), scope = new Scope(), mcl = kit(scope);
  mcl.part = (n, k) => part(id, n, k);
  run.set(id, { scope, mcl });
  let u = "";
  try {
    u = URL.createObjectURL(new Blob([await read(r.file, r.sum)], { type: "text/javascript" }));
    const [m] = await Promise.all([import(u), faces.ready()]);
    if (scope.closed) return;
    await m.default(mcl);
  } catch (e) {
    stop(id);
    scope.stop();
    throw e;
  } finally {
    URL.revokeObjectURL(u);
  }
}
const clash = (s) => toast(`酒馆助手里的「${s.name}」还开着，先去那边关掉它，再回来打开。`, "warning");
async function on(id, quiet) {
  const s = one(id);
  if (s.mark && still(s.mark)) {
    wrong.add(id);
    clash(s);
    return false;
  }
  try {
    await start(id);
    wrong.delete(id);
    return true;
  } catch (e) {
    console.error("[McLiko]", s.name, e);
    wrong.add(id);
    if (!quiet) toast(`「${s.name}」没有打开，再试一次。`, "error");
    return false;
  }
}
export async function toggle(id, v) {
  const r = rec(id);
  if (!r) return;
  r.on = v;
  save();
  if (v) {
    if (!await on(id)) {
      r.on = false;
      save();
    }
  } else {
    stop(id);
    wrong.delete(id);
  }
  tell();
}
export async function open(id, el) {
  if (!run.has(id)) await toggle(id, true);
  return !!run.get(id)?.mcl.open(el);
}
export async function unlock(id, word) {
  const n = (await check(true))[id];
  if (!n?.file) throw new Error("名单里没有");
  const box = await pull(n.file, true), { unseal } = await import("./lock.js"), got = unseal(word, box);
  if (!got) return false;
  const { code, icon, card } = JSON.parse(new TextDecoder().decode(got));
  if (!code.startsWith(HEAD) || hash(code) !== n.sum) throw new Error("下载的不完整");
  const file = `mcliko-s-${id}-${n.sum}.txt`, old = pack(id);
  await put(file, code);
  await read(file, n.sum);
  const parts = {};
  for (const p of n.parts || []) {
    const f = `mcliko-p-${id}-${p.name}-${p.sum}.txt`;
    if (old?.parts?.[p.name]?.sum !== p.sum || !await read(f, p.sum).then(() => true, () => false)) {
      const x = unseal(word, await pull(p.file, true)), t = x && new TextDecoder().decode(x);
      if (!t || hash(t) !== p.sum) throw new Error("下载的不完整");
      await put(f, t);
      await read(f, p.sum);
    }
    parts[p.name] = { file: f, sum: p.sum, at: p.at };
  }
  settings().unsealed[id] = { v: n.v, sum: n.sum, file, icon, card, row: { ...n, parts: void 0 }, parts };
  wrong.delete(id);
  save();
  if (old && old.file !== file && rec(id)?.file !== old.file) drop(old.file);
  dropParts(old, pack(id), rec(id));
  tell();
  return true;
}
export async function get(id) {
  if (busy.has(id)) return false;
  const old = rec(id), s = one(id);
  busy.set(id, old ? "更新中" : "获取中");
  wrong.delete(id);
  tell();
  let file = "", saved = false;
  try {
    let n;
    if (s.lock) {
      const k = pack(id);
      if (!k) throw new Error("还没有口令");
      n = k.row;
      await read(k.file, k.sum);
      file = k.file;
    } else {
      n = (await check(true))[id];
      if (!n?.file) throw new Error("名单里没有");
      const t = await pull(n.file);
      if (!t.startsWith(HEAD) || hash(t) !== n.sum) throw new Error("下载的不完整");
      file = `mcliko-s-${id}-${n.sum}.txt`;
      await put(file, t);
      await read(file, n.sum);
      saved = true;
    }
    recs()[id] = { v: n.v, sum: n.sum, file, on: old ? old.on : true, at: old?.at || Date.now(), row: n, ...s.lock && pack(id).parts ? { parts: pack(id).parts } : {} };
    stop(id);
    if (recs()[id].on && !await on(id, true)) {
      if (old) {
        recs()[id] = old;
        save();
        await on(id, true);
        throw new Error("新的打不开");
      }
      recs()[id].on = false;
    }
    save();
    if (old && old.file !== file) drop(old.file);
    dropParts(old, rec(id), pack(id));
    return true;
  } catch (e) {
    console.error("[McLiko]", s.name, e);
    wrong.add(id);
    if (!s.lock && file && file !== old?.file && (saved || !rec(id) || rec(id).file !== file)) drop(file);
    if (!old) delete recs()[id];
    save();
    return false;
  } finally {
    busy.delete(id);
    tell();
  }
}
export async function remove(id, wipe) {
  const s = one(id), r = rec(id);
  if (!r) return;
  stop(id);
  wrong.delete(id);
  delete recs()[id];
  save();
  if (r.file !== pack(id)?.file) await drop(r.file);
  dropParts(r, pack(id));
  if (wipe) {
    for (const k of Object.keys(localStorage)) if (s.keep(k)) localStorage.removeItem(k);
    s.wipe?.(ctx());
  }
  tell();
}
export function halt() {
  for (const id of Object.keys(recs())) {
    recs()[id].on = false;
    stop(id);
  }
  save();
  tell();
}
export function paint() {
  const box = document.getElementById("mcliko-scripts");
  if (!box) return;
  const on2 = SCRIPTS.filter((s) => run.has(s.id)), key = on2.map((s) => s.id).join();
  if (box.dataset.k === key) return;
  box.dataset.k = key;
  box.replaceChildren(...on2.map((s) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = s.tab || s.name;
    b.addEventListener("click", () => open(s.id, b));
    return b;
  }));
}
export async function boot(app) {
  app.onChange(paint);
  for (const s of SCRIPTS) if (rec(s.id)?.on) await on(s.id);
  tell();
}
