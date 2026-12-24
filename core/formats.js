import { ctx, settings, save, stModule } from "./st.js";
import * as d from "./presets.js";
let R = {};
export async function ready() {
  [R] = await Promise.all([stModule("/scripts/reasoning.js"), d.ready()]);
}
export const el = (id) => document.getElementById(id);
export const KEYS = ["prefix", "suffix", "separator"];
const now = () => ctx().powerUserSettings.reasoning || {};
export const templates = () => (R.reasoning_templates || []).map((t) => t.name);
const tpl = (name) => (R.reasoning_templates || []).find((t) => t.name === name);
const pick = (o) => Object.fromEntries(KEYS.map((k) => [k, String(o?.[k] ?? "")]));
const same = (a, b) => KEYS.every((k) => String(a?.[k] ?? "") === String(b?.[k] ?? ""));
export const live = () => ({ name: tpl(now().name) ? now().name : "", ...pick(now()) });
export const changed = () => {
  const t = tpl(now().name);
  return !!t && !same(t, now());
};
export function put(e, v) {
  if (!e) return;
  if (e.type === "checkbox") {
    if (e.checked !== !!v) e.click();
    return;
  }
  e.value = v;
  for (const t of ["input", "change"]) e.dispatchEvent(new Event(t, { bubbles: true }));
}
export function setTemplate(name) {
  put(el("reasoning_select"), name);
}
export function setPart(k, v) {
  const e = el("reasoning_" + k);
  if (e) {
    e.value = v;
    e.dispatchEvent(new Event("input", { bubbles: true }));
  }
}
const box = () => settings().formats;
export const following = () => settings().follow;
export function remember(name = d.current()) {
  if (!following() || !name) return;
  const v = live(), t = tpl(v.name);
  v.own = !t || !same(t, v);
  if (JSON.stringify(box()[name]) !== JSON.stringify(v)) {
    box()[name] = v;
    save();
  }
}
export const recall = (name) => box()[name] || null;
export function apply(name = d.current()) {
  const m = following() && box()[name];
  if (!m) return false;
  const t = tpl(m.name), want = t && !m.own ? pick(t) : pick(m);
  if (now().name === m.name && same(now(), want)) return false;
  if (t) {
    if (now().name !== m.name) setTemplate(m.name);
  } else if (el("reasoning_select")) {
    now().name = "";
    el("reasoning_select").value = "";
  }
  for (const k of KEYS) if (String(now()[k] ?? "") !== want[k]) setPart(k, want[k]);
  save();
  return true;
}
export function setFollow(on) {
  settings().follow = on;
  if (on) remember();
  save();
}
function copies() {
  for (const m of Object.values(box())) {
    const t = !m.own && tpl(m.name);
    if (t) Object.assign(m, pick(t));
  }
  save();
}
export function watch(scope, tell) {
  const redo = () => {
    apply();
    tell();
  };
  scope.event("OAI_PRESET_CHANGED_AFTER", redo);
  scope.event("CONNECTION_PROFILE_LOADED", redo);
  scope.event("PRESET_RENAMED", (e) => {
    const b = box();
    if (e?.apiId === "openai" && b[e.oldName]) {
      b[e.newName] = b[e.oldName];
      delete b[e.oldName];
      save();
    }
    if (e?.apiId === "reasoning") {
      for (const m of Object.values(b)) if (m.name === e.oldName) m.name = e.newName;
      save();
    }
    tell();
  });
  scope.event("PRESET_DELETED", (e) => {
    if (e?.apiId === "openai" && box()[e.name]) {
      delete box()[e.name];
      save();
    }
    tell();
  });
  const mine = (e) => {
    if (e.isTrusted) {
      setTimeout(() => {
        remember();
        tell();
      }, 0);
    }
  };
  for (const [id, t] of [["reasoning_select", "change"], ...KEYS.map((k) => ["reasoning_" + k, "input"])]) scope.on(el(id), t, mine);
  scope.on(document, "click", (e) => {
    if (!e.target.closest?.(["update", "new", "restore", "delete"].map((x) => `[data-preset-manager-${x}=reasoning]`).join())) return;
    const was = JSON.stringify(live());
    settle(() => {
      if (scope.closed) return;
      copies();
      if (JSON.stringify(live()) !== was || recall(d.current())) remember();
      tell();
    });
  }, true);
}
export async function settle(done) {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  await wait(350);
  for (let i = 0; i < 3e3 && document.querySelector("dialog[open]"); i++) await wait(200);
  await wait(500);
  done();
}
