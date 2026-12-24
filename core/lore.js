import { ctx, stModule, inChat, who, settings, save } from "./st.js";
import * as me from "./personas.js";
let wi = {};
export async function ready() {
  await me.ready();
  wi = await stModule("/scripts/world-info.js");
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
let chain = Promise.resolve();
export function setOff(book, uid, off) {
  const job = chain.then(async () => {
    const c = ctx(), d = await c.loadWorldInfo(book), e = d?.entries?.[uid];
    if (!e) throw new Error("这条已经不在了");
    e.disable = off;
    if (d.originalData) wi.setWIOriginalDataValue?.(d, uid, "enabled", !off);
    await c.saveWorldInfo(book, d, true);
    c.reloadWorldInfoEditor?.(book);
  });
  chain = job.catch(() => {
  });
  return job;
}
export const nameOf = (e) => e.comment || (e.key || []).join("、") || "未命名条目";
export function watch(scope) {
  let quiet = false, got = null;
  scope.event("WORLDINFO_ENTRIES_LOADED", async (g) => {
    if (!Array.isArray(g?.personaLore)) return;
    const c = ctx(), all = new Set(names()), more = me.books(me.now()).slice(1);
    const had = new Set([c.chatMetadata?.[wi.METADATA_KEY || "world_info"], ...wi.selected_world_info || [], c.powerUserSettings.persona_description_lorebook, ...ofChar()]);
    for (const k of ["globalLore", "characterLore", "chatLore", "personaLore"]) for (const e of g[k] || []) had.add(e.world);
    for (const n of more) {
      if (had.has(n) || !all.has(n)) continue;
      had.add(n);
      try {
        g.personaLore.push(...(await read(n)).map(({ uid, ...rest }) => ({ uid, world: n, ...rest })));
      } catch (e) {
        console.warn("[McLiko]", n, e);
      }
    }
  });
  const here = () => [who(), ctx().getCurrentChatId()];
  scope.event("GENERATION_STARTED", (type, o, dry) => {
    if (dry) return;
    quiet = type === "quiet" || type === "impersonate";
    got = quiet ? null : [];
  });
  scope.event("WORLD_INFO_ACTIVATED", (list) => {
    if (quiet || !got) return;
    const kinds = new Map(active().map((b) => [b.name, b.kind]));
    got = (Array.isArray(list) ? list : []).map((e) => [e.world, e.uid, kinds.get(e.world) || "global"]);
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
