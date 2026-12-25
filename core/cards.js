import { ctx, stModule, settings, save, generating } from "./st.js";
let S = {}, T = {}, U = {}, P = {}, R = {};
export async function ready() {
  [S, T, U, P, R] = await Promise.all(["/script.js", "/scripts/tags.js", "/scripts/utils.js", "/scripts/personas.js", "/scripts/RossAscends-mods.js"].map(stModule));
}
export class Oops extends Error {
}
export class Clash extends Error {
  constructor(keys) {
    super("clash");
    this.keys = keys;
  }
}
const post = (url, body2) => fetch(url, { method: "POST", headers: ctx().getRequestHeaders(), body: JSON.stringify(body2), cache: "no-cache" });
export const all = () => ctx().characters;
export const find = (a) => all().find((c) => c.avatar === a);
export const index = (a) => all().findIndex((c) => c.avatar === a);
export const isFav = (c) => c.fav === true || c.fav === "true" || c.data?.extensions?.fav === true;
const ver = {};
const v = (u, a) => ver[a] ? `${u}${u.includes("?") ? "&" : "?"}mcl=${ver[a]}` : u;
export const thumb = (a) => v(ctx().getThumbnailUrl("avatar", a), a);
export const pic = (a) => v("/characters/" + encodeURIComponent(a), a);
export async function freshPic(a) {
  await Promise.all([ctx().getThumbnailUrl("avatar", a), "/characters/" + encodeURIComponent(a)].map((u) => fetch(u, { cache: "reload" }).catch(() => {
  })));
  ver[a] = Date.now();
}
export const picVer = (a) => ver[a] || 0;
export const LABEL = { description: "描述", first_mes: "开场白", alternate_greetings: "其他开场白", personality: "角色设定摘要", scenario: "情景", mes_example: "对话示例", system_prompt: "主要提示词", post_history_instructions: "历史后置指令", depth_prompt: "角色备注", talkativeness: "发言频率", creator: "创作者", creator_notes: "创作者的注释", character_version: "角色版本", tags: "标签" };
const str = (x) => x === void 0 || x === null ? "" : String(x);
export function fields(c) {
  const d = c.data || {}, e = d.extensions || {}, n = e.depth_prompt || {}, both = (k) => str(d[k] ?? c[k]), talk = parseFloat(e.talkativeness ?? c.talkativeness);
  return {
    description: both("description"),
    first_mes: both("first_mes"),
    alternate_greetings: (Array.isArray(d.alternate_greetings) ? d.alternate_greetings : []).map(str),
    personality: both("personality"),
    scenario: both("scenario"),
    mes_example: both("mes_example"),
    system_prompt: str(d.system_prompt),
    post_history_instructions: str(d.post_history_instructions),
    depth_prompt: { prompt: str(n.prompt), depth: Number(n.depth ?? 4), role: n.role || "system" },
    talkativeness: Number.isFinite(talk) ? talk : 0.5,
    creator: str(d.creator),
    creator_notes: str(d.creator_notes || c.creatorcomment),
    character_version: str(d.character_version),
    tags: (Array.isArray(d.tags) ? d.tags : []).map(str)
  };
}
export async function read(avatar) {
  const r = await post("/api/characters/get", { avatar_url: avatar });
  if (!r.ok) throw new Oops("没有读到这张卡。");
  const c = await r.json();
  let raw = null;
  try {
    raw = JSON.parse(c.json_data);
  } catch {
  }
  return { card: c, raw, now: fields(c) };
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export const changed = (a, b) => Object.keys(LABEL).filter((k) => !same(a[k], b[k]));
const TOP = ["description", "first_mes", "personality", "scenario", "mes_example", "tags"];
const NEED = { name: "", description: "", personality: "", scenario: "", first_mes: "", mes_example: "", creator_notes: "", system_prompt: "", post_history_instructions: "", alternate_greetings: [], tags: [], creator: "", character_version: "" };
function body(avatar, got, to, keys) {
  const b = { avatar, data: {} }, c = got.card, raw = got.raw || c;
  if (!raw.spec || !raw.data) {
    Object.assign(b, { spec: "chara_card_v2", spec_version: "2.0" });
    b.data = structuredClone(c.data || { ...Object.fromEntries(Object.entries(NEED).map(([k, x]) => [k, c[k] ?? x])), creator_notes: c.creatorcomment || "", tags: Array.isArray(c.tags) ? c.tags : [], extensions: { talkativeness: c.talkativeness ?? 0.5, fav: isFav(c) } });
  } else for (const [k, x] of Object.entries(NEED)) if (!(k in raw.data)) b.data[k] = c.data?.[k] ?? (k === "name" ? c.name : x);
  if (!raw.data?.extensions) b.data.extensions ??= {};
  for (const k of keys) {
    const x = to[k];
    if (k === "depth_prompt") {
      (b.data.extensions ??= {}).depth_prompt = { ...x };
      continue;
    }
    if (k === "talkativeness") {
      (b.data.extensions ??= {}).talkativeness = x;
      b.talkativeness = x;
      continue;
    }
    b.data[k] = x;
    if (TOP.includes(k)) b[k] = x;
    if (k === "creator_notes") b.creatorcomment = x;
  }
  return b;
}
async function merge(b) {
  let r;
  try {
    r = await post("/api/characters/merge-attributes", b);
  } catch {
    throw new Oops("没有连上酒馆，没存上。");
  }
  if (r.ok) return;
  const t = await r.text().catch(() => "");
  console.error("[McLiko] 角色卡没有存上", r.status, t.slice(0, 300));
  throw new Oops(r.status === 400 ? "酒馆说这张卡的格式不对，没存上。" : "酒馆没有存上。");
}
export async function refresh(avatar) {
  await S.getOneCharacter(avatar);
  const c = ctx(), i = index(avatar);
  if (i >= 0 && !c.groupId && String(c.characterId) === String(i) && S.menu_type !== "create") S.select_selected_character(i, { switchMenu: false });
  S.printCharactersDebounced?.();
  if (i >= 0) await c.eventSource.emit(c.eventTypes.CHARACTER_EDITED, { detail: { id: String(i), character: c.characters[i] } });
}
export async function store(avatar, was, to, force) {
  const keys = changed(was, to);
  if (!keys.length) return read(avatar);
  let got;
  try {
    got = await read(avatar);
  } catch (e) {
    throw e instanceof Oops ? e : new Oops("没有连上酒馆，没存上。");
  }
  const hit = keys.filter((k) => !same(got.now[k], was[k]) && !same(got.now[k], to[k]));
  if (hit.length && !force) throw new Clash(hit);
  await merge(body(avatar, got, to, keys));
  let end;
  try {
    end = await read(avatar);
  } catch {
    throw new Oops("存的时候断开了，不确定存上没有。");
  }
  if (keys.some((k) => !same(end.now[k], to[k]))) throw new Oops("存完读回来不一样，没有存好。");
  await refresh(avatar).catch((e) => console.error("[McLiko]", e));
  return end;
}
export async function setFav(avatar, on) {
  await merge({ avatar, fav: on, data: { extensions: { fav: on } } });
  await refresh(avatar);
  R.favsToHotswap?.();
}
export async function duplicate(avatar) {
  const r = await post("/api/characters/duplicate", { avatar_url: avatar });
  if (!r.ok) throw new Oops("没有复制成功。");
  const d = await r.json(), c = ctx();
  if (c.eventTypes.CHARACTER_DUPLICATED) await c.eventSource.emit(c.eventTypes.CHARACTER_DUPLICATED, { oldAvatar: avatar, newAvatar: d.path });
  await S.getCharacters();
  return d.path;
}
export async function exportCard(avatar, format) {
  const r = await post("/api/characters/export", { format, avatar_url: avatar });
  if (!r.ok) throw new Oops("没有导出成功。");
  const a = document.createElement("a"), u = URL.createObjectURL(await r.blob());
  a.href = u;
  a.download = avatar.replace(/\.png$/, "." + format);
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 6e4);
}
async function keepPlace(fn) {
  if (generating()) throw new Oops("正在生成，等它写完再来。");
  const c = ctx(), g = c.groupId, a = !g && c.characters[c.characterId]?.avatar, file = c.getCurrentChatId();
  let renamed = null;
  const seen = (o, n) => {
    if (o === a) renamed = n;
  };
  c.eventSource.on(c.eventTypes.CHARACTER_RENAMED, seen);
  try {
    return await fn();
  } finally {
    c.eventSource.removeListener(c.eventTypes.CHARACTER_RENAMED, seen);
    const x = ctx(), at = renamed || a;
    if (g) {
      if (x.groups.some((y) => y.id == g) && x.groupId != g) await (await stModule("/scripts/group-chats.js")).openGroupById(g);
    } else if (a) {
      const i = index(at);
      if (i >= 0 && x.characters[x.characterId]?.avatar !== at) await x.selectCharacterById(i);
    } else if (x.characterId !== void 0) await S.closeCurrentChat?.();
    if (file && (g || a) && ctx().getCurrentChatId() && ctx().getCurrentChatId() !== file && !g) await ctx().openCharacterChat(file).catch(() => {
    });
  }
}
export const rename = (avatar, name) => keepPlace(async () => {
  let to = "";
  const c = ctx(), seen = (o, n) => {
    if (o === avatar) to = n;
  };
  c.eventSource.on(c.eventTypes.CHARACTER_RENAMED, seen);
  try {
    if (c.groupId || c.characters[c.characterId]?.avatar !== avatar) await c.selectCharacterById(index(avatar));
    const x = ctx();
    if (x.groupId || x.characters[x.characterId]?.avatar !== avatar) throw new Oops("酒馆正忙，等一下再改名。");
    await S.renameCharacter(name, { silent: true, renameChats: true });
  } finally {
    c.eventSource.removeListener(c.eventTypes.CHARACTER_RENAMED, seen);
  }
  if (!to || index(to) < 0) throw new Oops("没有改成，名字还是原来的。");
  return to;
});
export const remove = (avatar, chats) => keepPlace(async () => {
  await S.deleteCharacter(avatar, { deleteChats: !!chats });
  if (index(avatar) >= 0) throw new Oops("没有删掉，角色还在。");
});
export async function replace(avatar, from) {
  if (generating()) throw new Oops("正在生成，等它写完再来。");
  const text = typeof from !== "string" && /\.(json|ya?ml)$/i.test(from.name), old = text ? await fetch(pic(avatar)).then((x) => x.ok ? x.blob() : null) : null;
  if (text && !old) throw new Oops("没有读到原来的图，先不换。");
  const chat = find(avatar)?.chat, had = (await read(avatar)).card.json_data;
  if (typeof from === "string") await U.importFromExternalUrl(from, { preserveFileName: avatar });
  else await S.processDroppedFiles([from], new Map([[from, avatar]]));
  const got = await read(avatar);
  if (old && got.card.json_data !== had) await putPic(avatar, old, "");
  if (chat && index(avatar) >= 0 && find(avatar).chat !== chat) await S.updateRemoteChatName?.(index(avatar), chat);
  await freshPic(avatar);
  await refresh(avatar);
  return got.card.json_data !== had;
}
async function putPic(avatar, file, crop) {
  const f = new FormData();
  f.append("avatar", file, file.name || "avatar.png");
  f.append("avatar_url", avatar);
  const h = { ...ctx().getRequestHeaders() };
  delete h["Content-Type"];
  const r = await fetch("/api/characters/edit-avatar" + crop, { method: "POST", headers: h, body: f, cache: "no-cache" });
  if (!r.ok) throw new Oops("图没有换成。");
}
export async function setPic(avatar, file) {
  const c = ctx();
  let crop = "";
  if (!c.powerUserSettings.never_resize_avatars && c.Popup && c.POPUP_TYPE) {
    const src = await new Promise((ok, no) => {
      const r = new FileReader();
      r.onload = () => ok(r.result);
      r.onerror = no;
      r.readAsDataURL(file);
    });
    const d = new c.Popup("选要留下的部分", c.POPUP_TYPE.CROP, "", { cropImage: src });
    if (!await d.show()) return false;
    if (d.cropData) crop = "?crop=" + encodeURIComponent(JSON.stringify(d.cropData));
  }
  await putPic(avatar, file, crop);
  await freshPic(avatar);
  await refresh(avatar);
  return true;
}
export async function toPersona(avatar) {
  await S.unshallowCharacter?.(index(avatar));
  return P.convertCharacterToPersona(index(avatar));
}
export function tagsOf(avatar) {
  const ids = T.tag_map?.[avatar] || [], a = T.tags || [];
  return ids.map((i) => a.find((t) => t.id === i)).filter(Boolean);
}
export function tagList() {
  const have = new Map();
  for (const c of all()) for (const id of T.tag_map?.[c.avatar] || []) {
    if (!have.has(id)) have.set(id, []);
    have.get(id).push(c);
  }
  const a = (T.tags || []).filter((t) => have.has(t.id)).map((t) => ({ id: t.id, name: t.name, tag: t, who: have.get(t.id) })), mode = ctx().powerUserSettings.tag_sort_mode;
  const by = [...T.tags || []].sort((x, y) => (x.sort_order ?? 1e9) - (y.sort_order ?? 1e9)), M = T.tag_sort_mode;
  const moved = by.some((t, i) => i && (t.create_date || 0) < (by[i - 1].create_date || 0));
  if (M && mode !== void 0 && mode !== M.MANUAL || moved) {
    const n = new Map(a.map((x) => [x.id, x.who.length]));
    a.sort((x, y) => T.compareTagsForSort(x.tag, y.tag, n));
  } else a.sort((x, y) => y.who.length - x.who.length);
  return a;
}
const EDGE = [..."阿八嚓哒妸发旮哈讥咔垃痳拏噢妑七呥扨它穵夕丫帀"], AZ = "ABCDEFGHJKLMNOPQRSTWXYZ", zh = Intl.Collator.supportedLocalesOf("zh-CN").length ? new Intl.Collator("zh-CN") : null, memo = new Map();
export const byName = (a, b) => zh ? zh.compare(a, b) : a.localeCompare(b);
export function letter(name) {
  if (memo.has(name)) return memo.get(name);
  let r = "#";
  const c = (name.normalize("NFKD").match(/[\p{L}\p{N}]/u) || [""])[0], u = c.toUpperCase();
  if (/^[A-Z]$/.test(u)) r = u;
  else if (zh && /\p{Script=Han}/u.test(c)) {
    let i = -1;
    while (i + 1 < EDGE.length && zh.compare(EDGE[i + 1], c) <= 0) i++;
    if (i >= 0) r = AZ[i];
  }
  memo.set(name, r);
  return r;
}
export function follow(scope) {
  scope.event("CHARACTER_RENAMED", (old, to) => {
    const s = settings(), a = "char:" + old, b = "char:" + to;
    s.pins = s.pins.map((k) => k === a ? b : k);
    s.chatPins = s.chatPins.map((x) => x.key === a ? { ...x, key: b } : x);
    for (const k of Object.keys(s.pinOpen)) if (k.startsWith(a + "/")) {
      s.pinOpen[b + k.slice(a.length)] = s.pinOpen[k];
      delete s.pinOpen[k];
    }
    for (const box of [s.signatures, s.images, s.crops, s.binds]) for (const k of Object.keys(box)) if (k === a || k.endsWith(":" + a)) {
      box[k.slice(0, k.length - a.length) + b] = box[k];
      delete box[k];
    }
    if (s.lastLore?.key === a) s.lastLore.key = b;
    save();
  });
}
