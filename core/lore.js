import { ctx, inChat, who, settings, save } from "./st.js";
import * as me from "./personas.js";
import * as bk from "./books.js";
import * as pick from "./picks.js";
let wi = {};
export async function ready() {
  wi = await bk.ready();
  return wi;
}
export const names = () => ctx().getWorldInfoNames?.() ?? [...wi.world_names || []];
export function active() {
  const c = ctx(), out = new Map(), all = new Set(names()), add = (n, kind) => {
    if (n && all.has(n) && !out.has(n)) out.set(n, kind);
  };
  if (inChat()) {
    add(c.chatMetadata?.[wi.METADATA_KEY || "world_info"], "chat");
    for (const n of wi.selected_world_info || []) add(n, "global");
    add(c.powerUserSettings.persona_description_lorebook, "persona");
    for (const n of ofChar()) add(n, "char");
    for (const n of me.books(me.now()).slice(1)) add(n, "persona");
  } else for (const n of wi.selected_world_info || []) add(n, "global");
  return [...out].map(([name, kind]) => ({ name, kind }));
}
export function ofChar() {
  const c = ctx(), g = c.groupId && c.groups.find((x) => x.id == c.groupId), out = new Set();
  for (const ch of g ? c.characters.filter((x) => g.members.includes(x.avatar)) : [c.characters[c.characterId]].filter(Boolean)) {
    if (ch.data?.extensions?.world) out.add(ch.data.extensions.world);
    for (const n of wi.world_info?.charLore?.find((e) => e.name === ch.avatar.replace(/\.[^/.]+$/, ""))?.extraBooks || []) out.add(n);
  }
  return [...out];
}
export const read = async (name) => Object.values((await (wi.loadWorldInfo || ctx().loadWorldInfo)(name))?.entries || {});
export async function lit() {
  await ready();
  const n = await Promise.all(active().map(async (b) => (await read(b.name).catch(() => [])).filter((e) => !e.disable).length));
  return n.reduce((a, b) => a + b, 0);
}
export const setOff = (book, uid, off) => bk.patch(book, uid, { disable: off });
export const nameOf = bk.nameOf;
export const tpl = () => wi.newWorldInfoEntryTemplate;
export const outlet = () => wi.world_info_position?.outlet !== void 0;
const LISTS = ["characterLore", "personaLore", "chatLore", "globalLore"];
const shape = (world, { uid, ...rest }) => ({ uid, world, ...rest });
const fed = new WeakSet();
export function feedBooks(scope) {
  scope.event("WORLDINFO_ENTRIES_LOADED", async (g) => {
    if (!Array.isArray(g?.personaLore) || fed.has(g)) return;
    fed.add(g);
    const c = ctx(), all = new Set(names()), more = me.books(me.now()).slice(1);
    const used = new Set([c.chatMetadata?.[wi.METADATA_KEY || "world_info"], ...wi.selected_world_info || [], c.powerUserSettings.persona_description_lorebook, ...ofChar()]);
    for (const n of more) {
      if (used.has(n) || !all.has(n)) continue;
      used.add(n);
      try {
        const es = await read(n), got = new Set(LISTS.flatMap((k) => g[k] || []).filter((e) => e.world === n).map((e) => e.uid));
        g.personaLore.push(...es.filter((e) => !got.has(e.uid)).map((e) => shape(n, e)));
      } catch (e) {
        console.warn("[McLiko]", n, e);
      }
    }
  });
}
export function feedPicks(scope) {
  scope.event("WORLDINFO_ENTRIES_LOADED", async (g) => {
    if (!Array.isArray(g?.personaLore)) return;
    const c = ctx(), all = new Set(names()), books = {};
    const want = [...pick.of("char", c.characters[c.characterId]?.avatar).map((x) => [...x, "characterLore"]), ...pick.of("me", me.now()).map((x) => [...x, "personaLore"])];
    for (const [n, u, to] of want) {
      let here = false;
      for (const k of LISTS) (g[k] || []).forEach((e, i) => {
        if (e.world === n && e.uid == u) {
          here = true;
          if (e.disable) g[k][i] = { ...e, disable: false };
        }
      });
      if (here || !all.has(n)) continue;
      try {
        const e = (await (books[n] ??= read(n))).find((x) => x.uid == u);
        if (e) g[to].push({ ...shape(n, e), disable: false });
      } catch (e) {
        console.warn("[McLiko]", n, e);
      }
    }
  });
}
export function watch(scope) {
  let quiet = false, got = null;
  const here = () => [who(), ctx().getCurrentChatId()];
  scope.event("GENERATION_STARTED", (type, o, dry) => {
    if (dry) return;
    quiet = type === "quiet" || type === "impersonate";
    got = quiet ? null : [];
  });
  scope.event("WORLD_INFO_ACTIVATED", (list) => {
    if (quiet || !got) return;
    const kinds = new Map(active().map((b) => [b.name, b.kind]));
    got = (Array.isArray(list) ? list : []).map((e) => [e.world, e.uid, kinds.get(e.world) || pick.whose(e.world, e.uid) || "global"]);
  });
  scope.event("MESSAGE_RECEIVED", (id, type) => {
    if (!got || type === "first_message" || type === "command") return;
    const [key, file] = here();
    settings().lastLore = { key, file, items: got };
    got = null;
    save();
  });
}
export const lastUsed = () => {
  const l = settings().lastLore;
  return l && l.key === who() && l.file === ctx().getCurrentChatId() ? l.items : null;
};
