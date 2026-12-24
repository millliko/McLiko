import { ctx, stModule, who, generating, toast } from "./st.js";
import { plain } from "./ui.js";
const post = (url, body) => fetch(url, { method: "POST", headers: ctx().getRequestHeaders(), body: JSON.stringify(body), cache: "no-cache" });
const bare = (s) => String(s || "").replace(/\.jsonl$/, "");
const group = (key) => key.startsWith("group:") ? ctx().groups.find((g) => g.id == key.slice(6)) : null;
export const moment = (v) => {
  try {
    const m = ctx().timestampToMoment?.(v);
    return m?.isValid() ? m : null;
  } catch {
    return null;
  }
};
const row = (q) => {
  const t = moment(q.last_mes);
  return { file: bare(q.file_name), text: /^\[The (chat|message) is empty\]$/.test(q.mes) ? "" : plain(q.mes).slice(0, 160), count: Number(q.chat_items) || 0, at: t?.valueOf() || 0 };
};
export async function count(key) {
  const g = group(key);
  if (g) return g.chats?.length || 0;
  const r = await post("/api/characters/chats", { avatar_url: key.slice(5), simple: true });
  if (!r.ok) throw new Error("对话数没有读到");
  return Object.values(await r.json() || {}).filter((q) => q?.file_name).length;
}
export async function list(key) {
  const g = group(key);
  let a;
  if (g) a = (await Promise.all((g.chats || []).map(async (id) => {
    const r = await post("/api/chats/group/info", { id });
    if (r.ok) {
      const d2 = await r.json();
      return d2.file_name ? { ...row(d2), file: id } : null;
    }
    const o = await post("/api/chats/group/get", { id }), d = o.ok ? await o.json() : null;
    if (!Array.isArray(d) || !d.length) return null;
    const m = d.at(-1);
    return row({ file_name: id, mes: m.mes || "", last_mes: m.send_date, chat_items: d.length - (d[0].mes === void 0 ? 1 : 0) });
  }))).filter(Boolean);
  else {
    const r = await post("/api/characters/chats", { avatar_url: key.slice(5) });
    if (!r.ok) throw new Error("对话没有读到");
    a = Object.values(await r.json() || {}).filter((q) => q?.file_name).map(row);
  }
  return a.sort((x, y) => y.at - x.at);
}
const free = () => {
  if (!generating()) return true;
  toast("正在生成，等它写完再来。", "warning");
  return false;
};
export async function open(file) {
  if (!free()) return false;
  const c = ctx(), key = who();
  if (c.getCurrentChatId() !== file) await (key.startsWith("group:") ? c.openGroupChat(key.slice(6), file) : c.openCharacterChat(file));
  return true;
}
export async function fresh() {
  if (!free()) return false;
  await (await stModule("/script.js")).doNewChat({ deleteCurrentChat: false });
  return true;
}
export function ago(m) {
  if (!m) return "";
  const s = Math.max(0, Math.floor((Date.now() - m.valueOf()) / 6e4));
  return s < 1 ? "たった今" : s < 60 ? s + "分前" : s < 1440 ? Math.floor(s / 60) + "時間前" : Math.floor(s / 1440) + "日前";
}
export const date = (v) => {
  const m = moment(v);
  return m ? m.format(m.year() === (new Date()).getFullYear() ? "M/D HH:mm" : "YYYY/M/D") : "";
};
export function day(v) {
  const m = moment(v);
  if (!m) return "";
  const n = new Date(), d = Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate()) - new Date(m.year(), m.month(), m.date())) / 864e5);
  return d <= 0 ? m.format("HH:mm") : d === 1 ? "昨天" : (m.year() === n.getFullYear() ? "" : m.year() + "年") + `${m.month() + 1}月${m.date()}日`;
}
export function since(m) {
  if (!m) return "";
  const s = Math.max(0, Math.floor((Date.now() - m.valueOf()) / 6e4));
  return s < 1 ? "刚刚" : s < 60 ? s + " 分钟前" : s < 1440 ? Math.floor(s / 60) + " 小时前" : Math.floor(s / 1440) + " 天前";
}
export async function dump(format) {
  const c = ctx(), key = who(), file = c.getCurrentChatId(), name = `${file}.${format}`;
  await (await stModule("/script.js")).saveChatConditional();
  const r = await post("/api/chats/export", { is_group: key.startsWith("group:"), avatar_url: key.startsWith("char:") ? key.slice(5) : void 0, file: file + ".jsonl", exportfilename: name, format });
  const d = await r.json();
  if (!r.ok) throw new Error(d.message || "没有导出");
  (await stModule("/scripts/utils.js")).download(d.result, name, format === "txt" ? "text/plain" : "application/octet-stream");
}
