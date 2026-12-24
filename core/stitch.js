import * as bk from "./books.js";
import * as picks from "./picks.js";
const last = (d) => Object.values(d.entries).reduce((m, e) => Math.max(m, Number(e.displayIndex ?? e.uid) || 0), -1);
const orig = (d, u) => {
  const l = d.originalData?.entries, i = Array.isArray(l) ? l.findIndex((x) => x.uid == u) : -1;
  return i < 0 ? null : { i, x: structuredClone(l[i]) };
};
const inOrder = (l) => [...l].sort((a, b) => (a.o?.i ?? 0) - (b.o?.i ?? 0));
const named = (e) => !!(e.comment || (e.key || []).length);
const same = (a, b) => named(a) && named(b) && bk.nameOf(a).trim() === bk.nameOf(b).trim();
function place(d, e, uid, o) {
  const u = uid !== void 0 && !(uid in d.entries) ? uid : bk.freeUid(d);
  if (u === null) throw new Error("没有空的编号了");
  d.entries[u] = { ...structuredClone(e), uid: u };
  const l = d.originalData?.entries;
  if (o && u === uid && Array.isArray(l) && !l.some((x) => x.uid == u)) l.splice(o.i, 0, structuredClone(o.x));
  return u;
}
export async function dupes(list, target) {
  const d = await bk.read(target), out = [];
  if (!d) throw new bk.Oops("没有读到要放进去的那本。");
  for (const x of list) {
    const e = (await bk.read(x.b))?.entries[x.u];
    if (e && Object.values(d.entries).some((y) => same(y, e))) out.push(bk.nameOf(e));
  }
  return out;
}
export const put = (list, target, how, move) => bk.run(async () => {
  const d = await bk.read(target);
  if (!d) throw new bk.Oops("没有读到要放进去的那本，什么都没动。");
  const src = {}, log = { target, move, items: [], old: [], refs: [] };
  for (const b of new Set(list.map((x) => x.b))) {
    src[b] = await bk.read(b);
    if (!src[b]) throw new bk.Oops(`没有读到「${b}」，什么都没动。`);
  }
  const was = Object.values(d.entries), out = new Map();
  let at = last(d);
  for (const { b, u } of list) {
    const e = src[b].entries[u];
    if (!e || b === target) continue;
    const hit = was.filter((y) => same(y, e));
    if (hit.length && how === "skip") continue;
    const n = place(d, { ...e, displayIndex: ++at });
    log.items.push({ b, u: Number(u), n, e: structuredClone(e), o: orig(src[b], u) });
    if (how === "rep") {
      for (const y of hit) if (!out.has(y.uid)) out.set(y.uid, n);
    }
  }
  if (!log.items.length) return log;
  for (const [u] of out) {
    log.old.push({ u, e: structuredClone(d.entries[u]), o: orig(d, u) });
    bk.drop(d, u);
  }
  try {
    await bk.putSure(target, d);
  } catch (e) {
    console.error("[McLiko]", e);
    throw new bk.Oops(`「${target}」没有存成功。原来的条目都还在，没有删任何一条。`);
  }
  const to = new Map([...out].map(([u, n]) => [picks.key(target, u), [target, n]]));
  if (move) for (const b of Object.keys(src)) {
    const mine = log.items.filter((x) => x.b === b);
    if (!mine.length) continue;
    try {
      const s = await bk.read(b);
      let n = 0;
      for (const x of mine) {
        const now = s.entries[x.u];
        if (now && JSON.stringify(now) !== JSON.stringify(x.e)) continue;
        bk.drop(s, x.u);
        x.gone = true;
        n++;
      }
      if (n) await bk.putSure(b, s);
      for (const x of mine) if (x.gone) to.set(picks.key(b, x.u), [target, x.n]);
      if (n < mine.length) log.stop = `「${b}」里有 ${mine.length - n} 条刚好被改过，所以原来的也留着。`;
    } catch (e) {
      console.error("[McLiko]", e);
      for (const x of mine) x.gone = false;
      log.stop = `已经放进「${target}」，但「${b}」里原来的没删掉，两边都有，没有少。`;
      break;
    }
  }
  log.refs = picks.follow(to);
  return log;
});
export const undo = (log) => bk.run(async () => {
  const t = await bk.read(log.target);
  if (!t) throw new bk.Oops("没有读到那本世界书，没有撤销。");
  const at = new Map(), books = [...new Set(log.items.filter((x) => x.gone).map((x) => x.b))];
  for (const b of books) {
    const s = await bk.read(b);
    if (!s) throw new bk.Oops(`没有读到「${b}」，没有撤销，条目都还在「${log.target}」。`);
    for (const x of inOrder(log.items)) if (x.b === b && x.gone) {
      const now = t.entries[x.n], e = now ? { ...now, displayIndex: x.e.displayIndex } : x.e;
      if (e.displayIndex === void 0) delete e.displayIndex;
      const u = place(s, e, x.u, now && JSON.stringify({ ...now, uid: 0, displayIndex: 0 }) !== JSON.stringify({ ...x.e, uid: 0, displayIndex: 0 }) ? null : x.o);
      at.set(picks.key(b, x.u), [b, u]);
    }
    try {
      await bk.putSure(b, s);
    } catch (e) {
      console.error("[McLiko]", e);
      throw new bk.Oops(`「${b}」没有存成功，没有撤销完。条目都还在「${log.target}」。`);
    }
    for (const x of log.items) if (x.b === b) x.gone = false;
  }
  const d = await bk.read(log.target);
  for (const x of log.items) if (d.entries[x.n]) bk.drop(d, x.n);
  for (const x of inOrder(log.old)) at.set(picks.key(log.target, x.u), [log.target, place(d, x.e, x.u, x.o)]);
  try {
    await bk.putSure(log.target, d);
  } catch (e) {
    console.error("[McLiko]", e);
    throw new bk.Oops(`原来的已经放回去了，但「${log.target}」没有存成功，那边还留着一份。`);
  }
  picks.unfollow(log.refs, at);
});
