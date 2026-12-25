import { ctx, settings, save, toast, stModule } from "./st.js";
import { Scope } from "./scope.js";
import { kit, still } from "./th.js";
import { player, shelf } from "./player.js";
import { oldVars } from "./move.js";
import { PAIRS } from "../works/pairs.js";
const run = new Map(), wrong = new Set(), clash = new Set(), told = new Set(), subs = new Set();
const recs = () => settings().pairs, theme = () => ctx().powerUserSettings?.theme || "";
export const one = (id) => PAIRS.find((p) => p.id === id);
export const off = (p) => !!recs()[p.id]?.off || resting();
export const running = (id) => run.has(id);
export const state = (p) => off(p) ? "已关闭" : clash.has(p.id) ? "酒馆助手里还开着" : wrong.has(p.id) ? "没有打开" : run.has(p.id) ? "运行中" : "";
export const onChange = (f) => {
  subs.add(f);
  return () => subs.delete(f);
};
const tell = () => {
  for (const f of subs) try {
    f();
  } catch (e) {
    console.error("[McLiko]", e);
  }
};
const resting = () => {
  const r = settings().pairsRest;
  if (r === void 0) return false;
  if (r === theme()) return true;
  delete settings().pairsRest;
  save();
  return false;
};
async function tag(id, name, find, on, text) {
  const c = ctx(), x = c.extensionSettings, all = Array.isArray(x.regex) ? x.regex : x.regex = [], at = all.findIndex((r) => r?.id === id);
  if (on === at >= 0) return;
  if (on) all.push({ id, scriptName: name, findRegex: find, replaceString: "", trimStrings: [], placement: [2], disabled: false, markdownOnly: true, promptOnly: false, runOnEdit: true, substituteRegex: 0, minDepth: null, maxDepth: null });
  else all.splice(at, 1);
  c.saveSettingsDebounced();
  for (const m of document.querySelectorAll("#chat > .mes")) {
    const i = +m.getAttribute("mesid"), d = c.chat[i];
    if (d?.mes?.includes(text) && !m.querySelector("#curEditTextarea")) c.updateMessageBlock?.(i, d);
  }
}
function tools(p, scope, world) {
  const mcl = kit(scope), r = () => recs()[p.id] ??= {};
  if (p.vars && !r().data) {
    const old = oldVars(p.vars);
    if (old) {
      mcl.oldMusic = (Array.isArray(old.mu?.lists) ? old.mu.lists : []).filter((l) => Array.isArray(l?.items)).map((l) => ({ name: String(l.name || "歌单"), srv: l.srv, pid: l.pid, cover: l.cover, items: l.items.filter((s) => s && (s.p && s.id || s.link)) })).filter((l) => l.items.length);
      delete old.mu;
      if (!mcl.oldMusic.length) mcl.oldMusic = null;
      r().data = old;
      save();
    }
  }
  return Object.assign(mcl, {
    player,
    shelf,
    tag,
    data: { get: () => structuredClone(r().data), set: (v) => {
      r().data = v;
      save();
    } },
    charBooks() {
      const c = ctx(), ch = c.characters[c.characterId], f = ch?.avatar.replace(/\.[^.]+$/, "");
      return { primary: ch?.data?.extensions?.world || null, additional: world?.world_info?.charLore?.find((x) => x.name === f)?.extraBooks || [] };
    }
  });
}
function stop(id) {
  const r = run.get(id);
  if (!r) return;
  run.delete(id);
  r.mcl?.end();
  r.scope.stop();
}
async function start(p) {
  const r = { scope: new Scope(), mcl: null };
  run.set(p.id, r);
  try {
    const [m, world] = await Promise.all([import(`../works/${p.id}/script.js`), stModule("/scripts/world-info.js").catch(() => null)]);
    if (r.scope.closed) return;
    r.mcl = tools(p, r.scope, world);
    m.default(r.mcl);
    wrong.delete(p.id);
  } catch (e) {
    console.error("[McLiko]", p.name, e);
    stop(p.id);
    wrong.add(p.id);
    toast(`「${p.name}」的配套脚本没有打开。`, "error");
  }
}
export function sync() {
  const css = getComputedStyle(document.documentElement);
  let hit = false;
  for (const p of PAIRS) {
    const on = !!css.getPropertyValue(p.sign).trim() && !off(p), old = on && still(p.mark);
    if (!on) {
      wrong.delete(p.id);
      told.delete(p.id);
    }
    if (old !== clash.has(p.id)) {
      old ? clash.add(p.id) : clash.delete(p.id);
      hit = true;
    }
    if (old && !told.has(p.id)) {
      told.add(p.id);
      toast(`酒馆助手里「${p.name}」的配套脚本还开着，McLiko 的这份先不开。`, "warning");
    }
    const want = on && !old && !wrong.has(p.id);
    if (want === run.has(p.id)) continue;
    hit = true;
    if (want) start(p).then(tell);
    else stop(p.id);
  }
  if (hit) tell();
}
export function set(id, on) {
  if (on) delete settings().pairsRest;
  const r = recs()[id] ??= {};
  r.off = !on;
  wrong.delete(id);
  save();
  sync();
  tell();
}
export function wake() {
  if (settings().pairsRest === void 0) return;
  delete settings().pairsRest;
  save();
  sync();
  tell();
}
export function halt() {
  settings().pairsRest = theme();
  for (const id of [...run.keys()]) stop(id);
  save();
  tell();
}
export function boot(app) {
  let t = 0, seen = null;
  const soon = () => {
    clearTimeout(t);
    t = setTimeout(() => {
      watch();
      sync();
    }, 80);
  }, o = new MutationObserver(soon);
  const watch = () => {
    const s = document.getElementById("custom-style");
    if (s === seen) return;
    o.disconnect();
    seen = s;
    o.observe(document.head, { childList: true });
    if (s) o.observe(s, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ["media"] });
  };
  app.onChange(soon);
  ctx().eventSource.on(ctx().eventTypes.SETTINGS_UPDATED, soon);
  watch();
  sync();
}
