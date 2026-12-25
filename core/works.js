import { ctx, settings, save } from "./st.js";
import * as skins from "./themes.js";
import { sum } from "./sum.js";
import { LOOKS } from "../works/looks.js";
const root = new URL("../works/", import.meta.url), at = (e, f) => e.box ? `/user/files/mcliko-${e.id}-${f}` : new URL(`${e.id}/${f}`, root).href;
const rec = (e) => settings().works[e.id];
export const looks = () => LOOKS.map((e) => {
  const r = e.lock && rec(e)?.open;
  return r ? { ...r, id: e.id, name: e.name, test: true, box: true, v: r.v, wait: r.v !== e.v } : e;
});
export const look = (id) => looks().find((e) => e.id === id);
export const cover = (e) => at(e, "cover.webp");
export const shot = (e, n) => at(e, n + ".webp");
export const inside = (e) => [e.name, ...e.old || []].find((n) => skins.names().includes(n)) || "";
export const byTheme = (n) => n && looks().find((e) => !e.lock && (e.name === n || e.old?.includes(n)));
export const using = (e) => {
  const k = skins.active();
  return k[0] === "t" && inside(e) === k.slice(2);
};
export const ready = () => skins.look();
const changed = (e) => {
  const n = skins.sums.get(inside(e)), r = rec(e)?.sum;
  return !!n && n !== e.sum && n !== r;
};
export const newer = (e) => {
  if (e.lock || !inside(e)) return false;
  if (e.wait) return true;
  const r = rec(e);
  return r?.sum ? r.v !== e.v : e.log.length > 1 && changed(e);
};
async function theme(e) {
  const r = await fetch(at(e, "theme.json"), { cache: "no-cache" });
  if (!r.ok) throw new Error("作品没有读到");
  return r.json();
}
const note = async (e, n) => {
  await skins.reread();
  settings().works[e.id] = { ...rec(e), v: e.v, sum: skins.sums.get(n) };
  save();
};
export async function install(e) {
  const have = inside(e);
  if (have) return have;
  const t = await theme(e);
  await skins.bring(t);
  await note(e, e.name);
  return e.name;
}
export { changed };
export async function update(e, keep) {
  const n = inside(e), t = await theme(e);
  if (keep) {
    const r = await fetch("/api/settings/get", { method: "POST", headers: ctx().getRequestHeaders(), body: "{}" }), old = (await r.json()).themes.find((x) => x.name === n);
    if (!old) throw new Error("旧的没有读到");
    let to = n + " 旧", i = 2;
    while (skins.names().includes(to)) to = `${n} 旧 ${i++}`;
    await skins.bring({ ...old, name: to });
  }
  await skins.swap(n, t);
  await note(e, n);
}
async function upload(name, bytes) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 32768) s += String.fromCharCode(...bytes.subarray(i, i + 32768));
  const r = await fetch("/api/files/upload", { method: "POST", headers: ctx().getRequestHeaders(), body: JSON.stringify({ name, data: btoa(s) }) });
  if (!r.ok) throw new Error("没有存上");
}
const raw = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
export async function open(e, word) {
  const r = await fetch(new URL(`locked/${e.id}.bin`, root), { cache: "no-cache" });
  if (!r.ok) throw new Error("作品没有读到");
  const box = new Uint8Array(await r.arrayBuffer()), { unseal } = await import("./lock.js"), got = unseal(word, box);
  if (!got) return false;
  const { theme: t, pics, id, name, ...row } = JSON.parse(new TextDecoder().decode(got));
  await upload(`mcliko-${e.id}-theme.json`, new TextEncoder().encode(JSON.stringify(t)));
  for (const [f, d] of Object.entries(pics)) await upload(`mcliko-${e.id}-${f}`, raw(d));
  settings().works[e.id] = { ...rec(e), open: { ...row, sum: sum(t) } };
  save();
  return true;
}
