import { ctx } from "./st.js";
import { shelf } from "./player.js";
const box = (name, store) => ({
  async open(make) {
    if (!make && indexedDB.databases && !(await indexedDB.databases()).some((d) => d.name === name)) return null;
    return new Promise((ok, no) => {
      const r = indexedDB.open(name, 1);
      let none = false;
      r.onupgradeneeded = () => {
        if (make) r.result.createObjectStore(store);
        else {
          none = true;
          r.transaction.abort();
        }
      };
      r.onsuccess = () => ok(r.result);
      r.onerror = () => none ? ok(null) : no(r.error);
    });
  },
  async run(mode, fn, make) {
    const d = await this.open(make);
    if (!d) return void 0;
    try {
      return await new Promise((ok, no) => {
        const t = d.transaction(store, mode), q = fn(t.objectStore(store));
        t.oncomplete = () => ok(q.result);
        t.onerror = t.onabort = () => no(t.error);
      });
    } finally {
      d.close();
    }
  }
});
const keep = box("mcliko-move", "bak"), oldFiles = box("llj-music", "files");
const json = (s) => {
  try {
    return JSON.parse(s);
  } catch (e) {
    return null;
  }
};
function* walk(o, deep = 0) {
  if (!o || typeof o !== "object" || deep > 9) return;
  yield o;
  for (const k of Object.keys(o)) if (o[k] && typeof o[k] === "object") yield* walk(o[k], deep + 1);
}
function* scripts() {
  const all = ctx().extensionSettings || {};
  for (const k of Object.keys(all)) if (/tavern_?helper/i.test(k)) yield* walk(all[k]);
}
const PLAT = { netease: "netease", tencent: "tencent", qq: "tencent" };
function song(t) {
  const m = String(t.url || "").match(/^meting:(\w+):(\w+)$/), o = { title: t.title || "未命名", artist: t.artist || "", cover: /^https:/.test(t.cover || "") ? t.cover : "" };
  if (m && PLAT[m[1]]) return { ...o, p: PLAT[m[1]], id: m[2] };
  return t.url ? { ...o, link: String(t.url) } : null;
}
export function oldVars(key) {
  for (const o of scripts()) if (o[key] && typeof o[key] === "object" && !Array.isArray(o[key])) return structuredClone(o[key]);
  return null;
}
export function oldLists() {
  const out = [], a = json(localStorage.getItem("llj_music_v1"));
  if (a) for (const l of Array.isArray(a.lists) && a.lists.length ? a.lists : [{ name: "默认", items: a.list }]) out.push({ name: String(l.name || "歌单").replace(/^默认 Default$/, "我的歌"), items: (Array.isArray(l.items) ? l.items : []).filter(Boolean).map(song).filter(Boolean) });
  const seen = new Set();
  for (const o of scripts()) {
    const L = o.yuki?.mu?.lists;
    if (!Array.isArray(L) || seen.has(L)) continue;
    seen.add(L);
    for (const l of L) if (Array.isArray(l?.items)) out.push({ name: String(l.name || "歌单"), srv: l.srv, pid: l.pid, cover: l.cover, items: l.items.filter((s) => s && (s.p && s.id || s.link)) });
  }
  return out.filter((l) => l.items.length);
}
export function oldLibs() {
  for (const o of scripts()) {
    const t = typeof o.content === "string" ? o.content : "";
    if (!t.includes("const DEF_MEME = ")) continue;
    const get = (n) => {
      const m = t.match(new RegExp("const " + n + " = (.+?);?[ \\t]*\\r?\\n"));
      return m ? json(m[1]) : null;
    }, meme = get("DEF_MEME"), stk = get("DEF_STK");
    if (typeof meme === "string" && meme.trim() || Array.isArray(stk) && stk.length) return { meme: typeof meme === "string" ? meme : "", stk: (Array.isArray(stk) ? stk : []).filter((x) => x?.u) };
  }
  return null;
}
export async function moveIn(extra) {
  const lists = oldLists(), before = shelf.raw(), files = [], lost = [];
  const ids = [...new Set(lists.flatMap((l) => l.items).map((s) => /^idb:/.test(s.link || "") ? s.link.slice(4) : "").filter(Boolean))];
  if (!await keep.run("readonly", (s) => s.get("last"), true).catch(() => null)) await keep.run("readwrite", (s) => s.put({ at: Date.now(), music: before, extra, files }, "last"), true);
  for (const id of ids) {
    if (await shelf.has(id)) continue;
    const b = await oldFiles.run("readonly", (s) => s.get(id)).catch(() => null);
    if (!b) {
      lost.push(id);
      continue;
    }
    await shelf.put(id, b);
    files.push(id);
    const k = await keep.run("readonly", (s) => s.get("last"), true);
    k.files.push(id);
    await keep.run("readwrite", (s) => s.put(k, "last"), true);
  }
  return { lists: lists.length, songs: shelf.merge(lists), files: files.length, lost: lost.length };
}
export const canUndo = () => keep.run("readonly", (s) => s.get("last")).then((x) => !!x, () => false);
export async function moveOut() {
  const k = await keep.run("readonly", (s) => s.get("last")).catch(() => null);
  if (!k) return null;
  shelf.back(k.music);
  for (const id of k.files) await shelf.drop(id).catch(() => {
  });
  await keep.run("readwrite", (s) => s.delete("last"));
  return k.extra ?? {};
}
