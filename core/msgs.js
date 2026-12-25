import { ctx, settings, stModule } from "./st.js";
import * as sta from "./stations.js";
const copy = (x) => structuredClone(x ?? {});
export async function read(range, o = {}) {
  const chat = ctx().chat, [a, b = a] = String(range).split("-").map(Number), out = [];
  for (let i = Math.max(0, a); i <= Math.min(b, chat.length - 1); i++) {
    const m = chat[i], n = m.swipe_id || 0, base = { message_id: i, name: m.name, role: m.is_user ? "user" : m.is_system && !m.name ? "system" : "assistant", is_hidden: !!m.is_system };
    const many = m.swipes?.length ? m.swipes : [m.mes];
    out.push(o.include_swipes ? { ...base, swipe_id: n, swipes: [...many], swipes_data: many.map((_, k) => copy(m.variables?.[k])) } : { ...base, message: m.mes, data: copy(m.variables?.[n]) });
  }
  return out;
}
export async function write(list) {
  const c = ctx(), { refreshSwipeButtons } = await stModule("/script.js"), T = c.eventTypes;
  for (const u of list) {
    const m = c.chat[u.message_id];
    if (!m) continue;
    const vars = Array.isArray(m.variables) ? m.variables : Object.assign([], m.variables);
    if (u.swipes) {
      const old = m.swipe_id || 0, info = m.swipe_info ??= [];
      info[old] ??= { send_date: m.send_date, gen_started: m.gen_started, gen_finished: m.gen_finished, extra: copy(m.extra) };
      for (let k = 0; k < u.swipes.length; k++) info[k] ??= { send_date: m.send_date, extra: {} };
      m.swipes = [...u.swipes];
      m.variables = u.swipes_data;
      m.swipe_id = u.swipe_id;
      m.mes = m.swipes[u.swipe_id];
      m.extra = copy(info[u.swipe_id].extra);
    } else {
      const n = m.swipe_id || 0;
      for (let k = 0; k <= n; k++) vars[k] ??= {};
      if (u.data) {
        vars[n] = u.data;
        m.variables = vars;
      }
      if (typeof u.message === "string") {
        m.mes = u.message;
        if (m.swipes?.length) m.swipes[n] = u.message;
      }
    }
    if (document.querySelector(`#chat .mes[mesid="${u.message_id}"]`)) c.updateMessageBlock(u.message_id, m);
  }
  refreshSwipeButtons?.(true);
  for (const u of list) await c.eventSource.emit(u.swipes ? T.MESSAGE_SWIPED : T.MESSAGE_UPDATED, u.message_id);
  await c.saveChat();
}
const CM = () => ctx().ConnectionManagerRequestService;
export function sites() {
  let l = [];
  try {
    l = CM().getSupportedProfiles();
  } catch {
  }
  return l.map((p) => {
    const m = settings().stations[p.id] || {};
    return { id: p.id, name: p.name, model: p.model || "", models: [...new Set([p.model, ...m.fav || [], ...m.all || []].filter(Boolean))] };
  });
}
export async function ask({ site, model, text, signal }) {
  const c = ctx(), p = sta.profiles().find((x) => x.id === site);
  if (!p) throw new Error("没有找到这个站点");
  await sta.ready();
  if (!sta.safe(p, /secret_id/.test(String(CM().sendRequest)))) throw new Error("这个站点的密钥不是正在用的那把");
  let got;
  const f = (d, dry) => {
    if (dry) got ??= d?.prompt;
  }, E = c.eventTypes.GENERATE_AFTER_DATA;
  c.eventSource.on(E, f);
  try {
    await c.generate("quiet", { quiet_prompt: text, force_name2: true }, true);
  } finally {
    c.eventSource.removeListener(E, f);
  }
  if (!got) throw new Error("没有拼好提示词");
  signal?.throwIfAborted();
  let msgs = got;
  if (Array.isArray(got)) {
    msgs = got.map((x) => ({ ...x }));
    const me = msgs.findLast((x) => typeof x.content === "string" && x.content.trim() === c.substituteParams(text).trim());
    if (me) me.role = "user";
    else msgs.push({ role: "user", content: text });
  }
  try {
    const r = await CM().sendRequest(site, msgs, c.chatCompletionSettings.openai_max_tokens || 4096, { stream: false, signal, extractData: true }, model ? { model } : {});
    return String(r?.content ?? "");
  } catch (e) {
    throw new Error(String(e?.cause?.message || e?.message || "请求失败"));
  }
}
