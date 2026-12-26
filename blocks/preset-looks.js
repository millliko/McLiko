import { settings, save } from "../core/st.js";
import { esc } from "../core/ui.js";
import * as d from "../core/presets.js";
import * as lk from "../core/looks.js";
import * as row from "./preset-row.js";
import { sw } from "./preset.js";
const helper = () => {
  const h = globalThis.TavernHelper;
  return h?.getScriptTrees && h?.replaceScriptTrees ? h : null;
};
const trees = () => {
  try {
    if (helper()) return helper().getScriptTrees({ type: "preset" }) || [];
  } catch {
  }
  const a = d.live().src.extensions?.tavern_helper?.scripts;
  return Array.isArray(a) ? a : [];
};
export const hasRegex = () => d.canRegex();
export const hasScripts = () => trees().some((t) => t && (t.type !== "folder" || t.scripts?.length));
export const master = () => d.doubled() || !d.regexes().length ? "" : row.sz(d.allowed(), "rall", "", "这套预设的正则总开关");
export const many = [["yon", "启用"], ["yoff", "停用"], ["rput", "归组"], ["ydel", "删除"]];
export const leave = () => lk.rest();
const TWICE = '<div class="tip">这套预设的正则还由 SPreset 存了一份，怕两边互相盖掉，这里只能看，开关请到 SPreset 里改。</div>';
export let peek, remove, flip;
export function use(V) {
  const { p, acts, views } = V, see = new Set(), nameOf = (x) => x.scriptName || "未命名";
  const texts = () => (d.live().src.prompts || []).map((x) => x?.content).filter((t) => typeof t === "string" && t);
  d.regexReady().then(() => {
    if (V.alive()) V.draw();
  });
  const fail = () => V.fail(), W = (id) => V.bd.querySelector(`.yw[data-id="${CSS.escape(id)}"]`), get = (id) => d.regexes().find((x) => x.id === id);
  const team = (id, name = d.current()) => {
    const k = lk.mine(name, id);
    return k.startsWith("n:") ? k.slice(2) : k ? (d.live().src.prompts || []).find((x) => "e:" + x?.identifier === k)?.name || nameOf(get(k.slice(2)) || { scriptName: "一组" }) : "";
  };
  const mates = (x) => {
    const k = lk.mine(d.current(), x.id);
    return k ? d.regexes().filter((y) => y !== x && lk.mine(d.current(), y.id) === k) : [];
  };
  const box = '<div class="yx yx2"><div class="yx3"></div></div>';
  async function show(id) {
    const x = get(id), at = () => W(id)?.querySelector(".yx3");
    if (!x) return;
    const s = await lk.sample(x, texts()).catch(() => ({ html: "" })), b = at();
    if (!b || !see.has(id)) return;
    b.parentNode.querySelector("u")?.remove();
    if (!s.real) b.insertAdjacentHTML("beforebegin", "<u>示例</u>");
    lk.frame(b, s.html);
  }
  const count = () => {
    const L = d.regexes(), c = V.bd.querySelector(".yc0");
    if (c && !V.mode()) c.textContent = `已开 ${L.filter((x) => !x.disabled).length} / ${L.length}`;
  };
  views[1] = () => {
    const L = d.regexes(), two = d.doubled(), m = V.mode();
    for (const id of see) if (!get(id)) see.delete(id);
    const html = !L.length ? '<div class="no">这套预设没有自带正则</div>' : `${two ? TWICE : ""}${two ? '<div class="ys"><div class="yc0"></div></div>' : V.top("", L.map((x) => x.id))}<div class="yb ybf${two || d.allowed() ? "" : " yxx"}">${L.map((x) => {
      const t = team(x.id), look = lk.pretty(x);
      return row.line({ id: x.id, name: nameOf(x), small: t ? `<small>${esc(t)}</small>` : "", right: lk.side(x), on: !x.disabled, a: "rsw", off: two, see: look, open: see.has(x.id), body: box, acts: [...look ? [["ysee", "效果"]] : [], ...two ? [] : [["edit", "编辑"], ["ydel", "删除"]]], mode: m?.kind, picked: m?.ids?.has(x.id) });
    }).join("")}</div>`;
    return { html, after() {
      count();
      if (!V.mode()) for (const id of see) show(id);
    } };
  };
  peek = (w, id) => {
    const on = !see.delete(id) && !!see.add(id);
    row.unfold(w, on, box);
    if (on) show(id);
  };
  let dup = null;
  const paint = (map) => {
    for (const id in map) {
      const w = W(id);
      if (w) row.set(w, map[id]);
    }
    row.shape(V.bd);
    count();
  };
  const write = (map) => {
    d.flags({ rx: map }, fail);
    V.stale();
    V.mine();
    paint(map);
  };
  const calmDown = () => {
    if (dup) {
      const w = W(dup.id);
      if (w) row.askIn(w, "");
      dup = null;
    }
  };
  flip = (ids, on) => {
    const map = {};
    if (d.doubled()) return;
    for (const id of ids) {
      const x = get(id);
      if (!x) continue;
      if (on) {
        for (const y of mates(x)) if (!y.disabled || map[y.id]) map[y.id] = false;
      }
      map[id] = on;
    }
    d.flags({ rx: map }, fail);
    V.stale();
    V.mine();
    V.setMode(null);
  };
  remove = async (ids) => {
    if (d.doubled() || !ids.length) return;
    const name = d.current(), was = d.regexes(), gone = new Set(ids);
    if (V.mode()) V.setMode(null);
    for (const id of ids) W(id)?.classList.add("go");
    row.shape(V.bd);
    const ok = await V.after(async () => {
      if (d.current() !== name) throw new d.Stop("预设已经换过了，没有写入。");
      await d.setRegex(d.regexes().filter((x) => !gone.has(x.id)), fail);
      V.stale();
    });
    if (!V.alive()) return;
    V.draw();
    if (ok) V.say(`已删除${ids.length > 1 ? ` ${ids.length} 条` : ""}`, async () => {
      if (d.current() !== name) throw new d.Stop("预设已经换过了，不能撤销。");
      const now = d.regexes();
      was.forEach((x, i) => {
        if (!gone.has(x.id) || now.includes(x)) return;
        const prev = was.slice(0, i).reverse().find((y) => now.includes(y));
        now.splice(prev ? now.indexOf(prev) + 1 : 0, 0, x);
      });
      await d.setRegex(now, fail);
      V.stale();
    }, 6e3);
  };
  V.sorted[1] = async (w, prev) => {
    const id = w.dataset.id, L = d.regexes(), me = get(id);
    if (!me) return V.draw();
    if (prev) prev.after(w);
    else w.parentNode.prepend(w);
    row.shape(V.bd);
    const rest = L.filter((x) => x !== me);
    rest.splice(prev ? rest.findIndex((x) => x.id === prev.dataset.id) + 1 : 0, 0, me);
    await V.after(() => d.setRegex(rest, fail));
    V.stale();
    if (V.alive()) V.draw();
  };
  V.editRegex = async (id) => {
    const { open } = await import("./regex.js");
    await d.flush();
    V.stale();
    await open({ only: id, onClose: () => {
      if (V.alive()) V.draw();
    } });
  };
  Object.assign(acts, {
    rall(t) {
      const on = !d.allowed();
      d.allow(on);
      t.setAttribute("aria-checked", on);
      V.bd.querySelector(".yb")?.classList.toggle("yxx", !on);
      V.stale();
    },
    async rsw(t) {
      const x = get(t.dataset.id);
      if (!x) return V.draw();
      if (d.doubled()) return;
      calmDown();
      const on = !!x.disabled, map = { [x.id]: on };
      if (on) {
        for (const y2 of mates(x)) if (!y2.disabled) map[y2.id] = false;
      }
      write(map);
      if (!on) return;
      const y = await lk.clash(x, d.regexes().filter((y2) => y2 !== x && !y2.disabled && lk.pretty(y2)), texts()).catch(() => null), w = W(x.id);
      if (!y || !w || x.disabled || y.disabled || V.mode()) return;
      dup = { id: x.id, other: y.id };
      row.askIn(w, `与「${nameOf(y)}」重复`, ["rkeep", "都保留"], ["rshut", "关闭那款"]);
    },
    rkeep: calmDown,
    rshut() {
      const y = dup && get(dup.other);
      calmDown();
      if (y && !y.disabled) write({ [y.id]: false });
    },
    rput(t) {
      const ids = V.target(t), name = d.current();
      if (!ids.length) return;
      const M = settings().looks[name]?.move || {}, G = [...new Set(d.regexes().map((x) => M[x.id]).filter(Boolean))], any = ids.some((id) => M[id]);
      const put = (key) => {
        p.hideSheet();
        lk.move(name, ids, key);
        save();
        V.setMode(null);
      };
      const el = p.sheet("归成一组", `<input class="in" placeholder="组名" aria-label="组名" maxlength="30" enterkeyhint="done">${G.length ? `<div class="p4" style="margin-top:6px">${G.map((k, i) => {
        const L = d.regexes().filter((x) => M[x.id] === k);
        return `<button class="p6" data-a="g" data-i="${i}"><b>${esc(team(L[0].id))}</b><em>${L.length} 条</em></button>`;
      }).join("")}</div>` : ""}${any ? '<button class="p6 nw" data-a="g" data-i="-1"><b>从组里移出来</b></button>' : ""}<button class="ok" data-a="new">好了</button>`, { g: (t2) => put(+t2.dataset.i < 0 ? "" : G[+t2.dataset.i]), new() {
        const n = el.querySelector("input").value.trim();
        if (n) put("n:" + n);
        else el.querySelector("input").focus();
      } });
    }
  });
  views[2] = () => {
    const T = trees(), h = helper(), name = d.current(), th = globalThis.SillyTavern.getContext().extensionSettings.tavern_helper;
    const off = h && Array.isArray(th?.script?.enabled?.presets) && !th.script.enabled.presets.includes(name);
    const one = (s, k) => `<div class="r1${s.enabled ? "" : " of"}"><div class="rn"><b>${esc(s.name || "未命名")}</b></div>${sw(s.enabled, "jsw", `data-id="${esc(s.id)}"`, s.name, !h || k)}</div>`;
    return `${h ? off ? '<div class="tip">酒馆助手里，这套预设的脚本还没有启用，这里打开了也不会运行。</div>' : "" : '<div class="tip">要装酒馆助手才能运行和开关这些脚本，现在只能看。</div>'}<div class="xc" style="margin-top:9px">${T.filter((s) => s.type !== "folder").map((s) => one(s)).join("")}</div>${T.filter((s) => s.type === "folder").map((f) => `<div class="xb${f.enabled ? "" : " of2"}"><div class="r1 hd"><div class="rn"><span><b>${esc(f.name || "未命名")}</b>${f.enabled ? "" : "<small>总开关关着，里面的都不会运行</small>"}</span></div>${sw(f.enabled, "jsw", `data-id="${esc(f.id)}"`, f.name, !h)}</div>${(f.scripts || []).map((s) => one(s)).join("")}</div>`).join("")}`;
  };
  acts.jsw = async (t) => {
    const id = t.dataset.id, name = d.current();
    if (!helper()) return;
    await V.work(async () => {
      await d.stash();
      if (d.current() !== name) return;
      const T = helper().getScriptTrees({ type: "preset" }), x = T.flatMap((s) => [s, ...s.scripts || []]).find((s) => s.id === id);
      if (!x) return;
      x.enabled = !x.enabled;
      helper().replaceScriptTrees(T, { type: "preset" });
    });
    V.draw();
  };
}
