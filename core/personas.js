import { ctx, stModule, settings, save, who, whoName, inChat } from "./st.js";
import { drive, el, through } from "./themes.js";
let P = {}, S = {};
export async function ready() {
  P = await stModule("/scripts/personas.js");
  S = await stModule("/script.js");
}
const pu = () => ctx().powerUserSettings;
export const now = () => P.user_avatar || "";
export const nameOf = (id) => pu().personas?.[id] || id === now() && ctx().name1 || "未命名";
export const desc = (id) => id === now() ? pu().persona_description || "" : pu().persona_descriptions?.[id]?.description || "";
const first = (id) => (id === now() ? pu().persona_description_lorebook : pu().persona_descriptions?.[id]?.lorebook) || "";
export const books = (id) => [...new Set([first(id), ...settings().meBooks[id] || []])].filter(Boolean);
export async function setBooks(list2, id = now()) {
  const s = pu(), [a = "", ...more] = [...new Set(list2)];
  if (id === now()) {
    s.persona_description_lorebook = a;
    P.getOrCreatePersonaDescriptor().lorebook = a;
    document.getElementById("persona_lore_button")?.classList.toggle("world_set", !!a);
  } else (s.persona_descriptions[id] ??= { description: "", position: 0, depth: 2, role: 0, lorebook: "", connections: [], title: "" }).lorebook = a;
  if (more.length) settings().meBooks[id] = more;
  else delete settings().meBooks[id];
  save();
  await tell("PERSONA_UPDATED", id);
}
const fresh = {};
export const face = (id) => ctx().getThumbnailUrl("persona", id) + (fresh[id] ? "&t=" + fresh[id] : "");
const full = (id) => "User Avatars/" + encodeURIComponent(id);
export async function list() {
  const u = settings().meUsed, a = [...new Set(await P.getUserAvatars(false) || [])], me = now();
  return a.map((id) => ({ id, name: nameOf(id), at: id === me ? Infinity : u[id]?.at || 0 })).sort((x, y) => y.at - x.at || x.name.localeCompare(y.name, "zh"));
}
export function lastWith(id) {
  const u = settings().meUsed[id];
  if (!u?.key) return "";
  const c = ctx(), [k, x] = [u.key.slice(0, u.key.indexOf(":")), u.key.slice(u.key.indexOf(":") + 1)];
  return (k === "group" ? c.groups.find((g) => g.id == x) : c.characters.find((y) => y.avatar === x))?.name || u.name;
}
export function watch(scope) {
  scope.event("MESSAGE_SENT", () => {
    const id = now();
    if (!id || !who()) return;
    settings().meUsed[id] = { at: Date.now(), key: who(), name: whoName() };
    save();
  });
}
export const pinned = () => inChat() && ctx().chatMetadata?.persona || "";
function hush(f) {
  const s = pu(), was = s.persona_show_notifications;
  s.persona_show_notifications = false;
  try {
    return f();
  } finally {
    s.persona_show_notifications = was;
  }
}
function pinNow() {
  const job = hush(() => P.setPersonaLockState(true, "chat"));
  return Promise.all([job, ctx().saveMetadata()]);
}
export const pin = (on) => on ? pinNow() : P.setPersonaLockState(false, "chat");
let chain = Promise.resolve();
export function use(id, lock = false) {
  const job = chain.then(async () => {
    const hold = lock || !!pinned(), u = settings().meUsed;
    const going = id === now() ? null : hush(() => P.setUserAvatar(id, { toastPersonaNameChange: false }));
    const lock2 = hold && inChat() && pinned() !== id ? pinNow() : null;
    await going;
    await lock2;
    if (!lock) {
      u[id] = { ...u[id], at: Date.now() };
      save();
    }
    said();
  });
  chain = job.catch(() => {
  });
  return job;
}
async function upload(blob, id) {
  const f = new FormData();
  f.append("avatar", new File([blob], "avatar.png", { type: blob.type || "image/png" }));
  f.append("overwrite_name", id);
  const r = await fetch("/api/avatars/upload", { method: "POST", headers: S.getRequestHeaders({ omitContentType: true }), cache: "no-cache", body: f });
  if (!r.ok) throw new Error("头像没有存上去");
  const url = ctx().getThumbnailUrl("persona", id);
  await Promise.all([full(id), url].map((u) => fetch(u, { cache: "reload" }).catch(() => {
  })));
  fresh[id] = Date.now();
  for (const i of document.querySelectorAll(".mes img")) if ((i.getAttribute("src") || "").startsWith(url)) i.src = face(id);
}
export const changes = new Set();
const said = () => {
  for (const f of changes) f();
};
const tell = async (name, ...a) => {
  said();
  const c = ctx(), e = (c.eventTypes || c.event_types)?.[name];
  if (e) await c.eventSource.emit(e, ...a);
};
export async function edit({ name, text, blob }) {
  const id = now(), old = nameOf(id), s = pu();
  if (blob) await upload(blob, id);
  s.personas[id] = name;
  s.persona_description = text;
  P.getOrCreatePersonaDescriptor().description = text;
  if (ctx().name1 !== name) S.setUserName(name, { toastPersonaNameChange: false });
  P.setPersonaDescription();
  save();
  if (old !== name) await tell("PERSONA_RENAMED", { avatarId: id, oldName: old, newName: name });
  await tell("PERSONA_UPDATED", id);
  await P.getUserAvatars(true, id);
}
export async function create({ name, text, blob, from }) {
  const id = `${Date.now()}-${name.replace(/[^a-zA-Z0-9]/g, "")}.png`, s = pu(), src = s.persona_descriptions?.[from];
  if (!blob) {
    const r = await fetch(from ? full(from) : S.default_user_avatar);
    if (!r.ok) throw new Error("头像没有读到");
    blob = await r.blob();
  }
  await upload(blob, id);
  await P.initPersona(id, name, text, src?.title || "");
  if (src) {
    for (const k of ["position", "depth", "role", "lorebook"]) if (src[k] !== void 0) s.persona_descriptions[id][k] = src[k];
  }
  if (src && settings().meBooks[from]) settings().meBooks[id] = [...settings().meBooks[from]];
  if (src && settings().picks.me[from]) settings().picks.me[id] = structuredClone(settings().picks.me[from]);
  save();
  await P.getUserAvatars(true, id);
  return id;
}
export const LINKS = [["default", "默认"], ["character", "角色"], ["chat", "聊天"]];
export const linked = (t) => !!P.isPersonaLocked?.(t);
export const canLink = (t) => t === "default" || (t === "chat" ? inChat() : !!who());
export const link = (t, on) => t === "chat" ? pin(on) : hush(() => P.setPersonaLockState(on, t));
const AT = { 9: "无（已禁用）", 0: "在提示词管理器中", 2: "作者注释的顶部", 3: "作者注释的底部", 4: "聊天的特定深度" };
export const places = () => [...el("persona_description_position")?.options || []].map((o) => [o.value, AT[o.value] || o.textContent.trim()]);
export const place = () => ({ at: String(pu().persona_description_position ?? 0), depth: pu().persona_description_depth ?? 2, role: String(pu().persona_description_role ?? 0) });
export function setPlace(k, v) {
  drive({ at: "persona_description_position", depth: "persona_depth_value", role: "persona_depth_role" }[k], v);
  said();
}
export async function remove() {
  const id = now(), b = document.getElementById("persona_delete_button");
  if (!b) throw new Error("没有找到原版的删除");
  await through(b);
  for (let i = 0; i < 100 && now() === id; i++) await new Promise((r) => setTimeout(r, 50));
  const s = settings();
  if (!pu().personas[id]) {
    delete s.meUsed[id];
    delete s.meBooks[id];
    delete s.picks.me[id];
    save();
  }
  said();
}
export async function roll() {
  const a = await list(), s = settings().meSort;
  return s === "recent" ? a : a.sort((x, y) => (s === "za" ? -1 : 1) * x.name.localeCompare(y.name, "zh"));
}
