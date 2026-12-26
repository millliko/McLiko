import { ctx, stModule } from "./st.js";
import { music } from "./player.js";
import * as move from "./move.js";
import * as msgs from "./msgs.js";
import * as faces from "./personas.js";
import { tall, inset } from "./page.js";
const wi = () => stModule("/scripts/world-info.js");
async function wbNames() {
  const c = ctx();
  return [...c.getWorldInfoNames?.() || (await wi()).world_names || []];
}
async function wbRead(n) {
  const d = await ctx().loadWorldInfo(n);
  return Object.values(d?.entries || {}).map((e) => ({ uid: e.uid, name: e.comment || "", comment: e.comment || "", content: e.content || "", enabled: !e.disable }));
}
async function wbOwn() {
  const c = ctx(), ch = c.characters[c.characterId];
  if (!ch) return { primary: null, additional: [] };
  const f = ch.avatar.replace(/\.[^.]+$/, ""), m = await wi();
  return { primary: ch.data?.extensions?.world || null, additional: [...m.world_info?.charLore?.find((x) => x.name === f)?.extraBooks || []] };
}
function preset(which) {
  const c = ctx();
  if (which !== "in_use" || c.mainApi !== "openai") return null;
  const o = c.chatCompletionSettings, order = o.prompt_order?.find((x) => x.character_id === 100001)?.order || [], by = new Map((o.prompts || []).map((p) => [p.identifier, p]));
  const used = order.filter((x) => by.has(x.identifier)).map((x) => ({ ...by.get(x.identifier), id: x.identifier, enabled: x.enabled })), ids = new Set(order.map((x) => x.identifier));
  return { prompts: used, prompts_unused: (o.prompts || []).filter((p) => !ids.has(p.identifier)).map((p) => ({ ...p, id: p.identifier, enabled: false })) };
}
async function rawGen({ ordered_prompts = [], user_input } = {}) {
  const c = ctx(), t = (s) => c.substituteParams(s), out = [];
  let w = null;
  const world = async (k) => {
    w ??= await c.getWorldInfoPrompt(c.chat.filter((m) => !m.is_system).map((m) => `${m.name}: ${m.mes}`).reverse(), c.maxContext, true, { trigger: "quiet" }).catch(() => ({}));
    return w[k] || "";
  };
  for (const p of ordered_prompts) {
    if (typeof p === "object") {
      out.push({ role: p.role, content: p.content });
      continue;
    }
    const s = { world_info_before: () => world("worldInfoBefore"), world_info_after: () => world("worldInfoAfter"), persona_description: () => t("{{persona}}"), char_description: () => t("{{description}}"), char_personality: () => t("{{personality}}"), scenario: () => t("{{scenario}}"), user_input: () => user_input || "" }[p], v = s ? await s() : "";
    if (v?.trim()) out.push({ role: p === "user_input" ? "user" : "system", content: v });
  }
  return c.generateRaw({ prompt: out, trimNames: false });
}
export function kit(scope) {
  const ends = new Set(), taps = new Set(), real = globalThis;
  const add = (t, f, o) => {
    if (t === "pagehide" || t === "unload" || t === "beforeunload") ends.add(f);
    else {
      real.addEventListener(t, f, o);
      scope.add(() => real.removeEventListener(t, f, o));
    }
  };
  const own = { parent: real, top: real, frameElement: null, addEventListener: add, removeEventListener: (t, f, o) => {
    ends.delete(f);
    real.removeEventListener(t, f, o);
  } };
  const win = new Proxy(own, { get(o, k) {
    if (k in o) return o[k];
    const v = real[k];
    return typeof v === "function" && !v.prototype ? v.bind(real) : v;
  }, set(o, k, v) {
    o[k] = v;
    return true;
  }, has: (o, k) => k in o || k in real });
  const c = ctx(), on = (type, fn) => {
    if (typeof type !== "string" || !type) return;
    if (type.startsWith("mcl-tap:")) {
      taps.add(fn);
      return;
    }
    c.eventSource.on(type, fn);
    scope.add(() => c.eventSource.removeListener(type, fn));
  };
  return {
    window: win,
    eventOn: on,
    eventOnButton: (_, fn) => {
      taps.add(fn);
    },
    getButtonEvent: (n) => "mcl-tap:" + n,
    tavern_events: c.eventTypes,
    toastr: real.toastr,
    scope,
    music,
    move,
    tall,
    inset,
    me: () => {
      const id = faces.now();
      return { id, name: faces.nameOf(id), face: id ? faces.face(id) : "" };
    },
    getPreset: preset,
    generateRaw: rawGen,
    getWorldbookNames: wbNames,
    getWorldbook: wbRead,
    getCharWorldbookNames: wbOwn,
    getChatMessages: msgs.read,
    setChatMessages: msgs.write,
    getLastMessageId: () => c.chat.length - 1,
    stopAllGeneration: () => c.stopGeneration(),
    triggerSlash: (t) => c.executeSlashCommandsWithOptions(t),
    sites: msgs.sites,
    ask: msgs.ask,
    getGlobalWorldbookNames: async () => [...(await wi()).selected_world_info || []],
    from: null,
    open(el) {
      this.from = el || null;
      for (const f of taps) f();
      return taps.size > 0;
    },
    end() {
      for (const f of [...ends]) try {
        f({ type: "pagehide", persisted: false });
      } catch (e) {
        console.error("[McLiko]", e);
      }
      ends.clear();
      taps.clear();
    }
  };
}
export function still(mark) {
  const c = ctx(), seen = new Set(), look = (o, d = 0) => {
    if (!o || typeof o !== "object" || d > 7 || seen.has(o)) return false;
    seen.add(o);
    if (Array.isArray(o)) return o.some((x) => look(x, d + 1));
    if (o.enabled === false) return false;
    if (typeof o.content === "string" && o.content.includes(mark) && o.enabled) return true;
    return Object.entries(o).some(([, v]) => v && typeof v === "object" && look(v, d + 1));
  };
  const box = (e) => Object.entries(e || {}).some(([k, v]) => /^tavern_?helper/i.test(k) && look(v)), ch = c.characters[c.characterId];
  return (!!document.querySelector("#tavern_helper,#tavern-helper") || !!globalThis.TavernHelper) && (box(c.extensionSettings) || box(ch?.data?.extensions) || box(c.chatCompletionSettings?.extensions));
}
