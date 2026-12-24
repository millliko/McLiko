import { ctx, settings, save } from "./st.js";
import * as me from "./personas.js";
const box = (who) => settings().picks[who];
export const of = (who, id) => id && box(who)[id] || [];
export const on = (who, id, b, u) => of(who, id).some((x) => x[0] === b && x[1] == u);
export function set(who, id, b, u, v) {
  if (!id || on(who, id, b, u) === v) return;
  const a = v ? [...of(who, id), [b, Number(u)]] : of(who, id).filter((x) => !(x[0] === b && x[1] == u));
  if (a.length) box(who)[id] = a;
  else delete box(who)[id];
  save();
}
const K = (b, u) => b + "\n" + u, all = () => ["char", "me"].flatMap((w) => Object.keys(box(w)).map((id) => [w, id]));
export function follow(to) {
  const log = [];
  for (const [w, id] of all()) {
    const seen = new Set(), a = [];
    for (const x of box(w)[id]) {
      const y = to.get(K(...x)) || x;
      if (y !== x) log.push([w, id, x, y]);
      if (!seen.has(K(...y))) {
        seen.add(K(...y));
        a.push(y);
      }
    }
    box(w)[id] = a;
  }
  if (log.length) save();
  return log;
}
export const key = K;
export function unfollow(log, at = new Map()) {
  const gone = new Set();
  for (const [w, id, x, y] of log) {
    const a = box(w)[id] || [], i = a.findIndex((z) => K(...z) === K(...y)), k = w + "\n" + id + "\n" + K(...y);
    if (i < 0 && !gone.has(k)) continue;
    if (i >= 0) a.splice(i, 1);
    gone.add(k);
    const b = at.get(K(...x)) || x;
    if (!a.some((z) => K(...z) === K(...b))) a.push(b);
    box(w)[id] = a;
  }
  if (log.length) save();
}
export function renameBook(old, to) {
  for (const [w, id] of all()) box(w)[id] = box(w)[id].map((x) => x[0] === old ? [to, x[1]] : x);
  const m = settings().meBooks;
  for (const id of Object.keys(m)) m[id] = m[id].map((n) => n === old ? to : n);
  save();
}
export function whose(b, u) {
  const c = ctx();
  return on("char", c.characters[c.characterId]?.avatar, b, u) ? "char" : on("me", me.now(), b, u) ? "persona" : "";
}
export function watch(scope) {
  scope.event("CHARACTER_RENAMED", (old, to) => {
    const b = box("char");
    if (b[old]) {
      b[to] = b[old];
      delete b[old];
      save();
    }
  });
  scope.event("CHARACTER_DELETED", (x) => {
    const a = x?.character?.avatar, b = box("char");
    if (a && b[a]) {
      delete b[a];
      save();
    }
  });
}
