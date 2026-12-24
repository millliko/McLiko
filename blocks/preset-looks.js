import { settings } from "../core/st.js";
import { esc } from "../core/ui.js";
import * as d from "../core/presets.js";
import * as lk from "../core/looks.js";
import { v } from "./world-kit.js";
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
export const master = () => d.doubled() ? "" : `<span>启用</span>${sw(d.allowed(), "rall", "", "这套预设的正则总开关")}`;
export const leave = () => lk.rest();
const TWICE = '<div class="tip">这套预设的正则还由 SPreset 存了一份，怕两边互相盖掉，这里只能看，开关请到 SPreset 里改。</div>';
export function use(V) {
  const { p, acts, views } = V;
  let G = null, sign = "", picking = null, openRx = "", shut = new Map(), see = new Map();
  const entries = () => {
    const { list, src } = d.live(), has = new Set(list.map((x) => x.id));
    return [...list, ...(src.prompts || []).filter((x) => x && !has.has(x.identifier)).map((x) => ({ id: x.identifier, p: x, on: false, out: true }))];
  };
  d.regexReady().then(() => {
    if (V.alive()) {
      V.draw();
      warm();
    }
  });
  const warm = () => (globalThis.requestIdleCallback || setTimeout)(() => {
    if (V.alive() && d.canRegex()) load();
  });
  async function load() {
    const name = d.current(), s = name + d.pulse() + JSON.stringify(settings().looks[name]?.move || {});
    if (G && sign === s) return G;
    const g = await lk.groups(name, entries(), d.regexes());
    if (!V.alive() || d.current() !== name) return null;
    G = g;
    G.name = name;
    sign = name + d.pulse() + JSON.stringify(settings().looks[name]?.move || {});
    return G;
  }
  const fresh = () => G && G.name === d.current() && sign === G.name + d.pulse() + JSON.stringify(settings().looks[G.name]?.move || {});
  const fail = () => V.fail();
  const show = async (box2, x, near) => {
    const h = await lk.sample(x, near).catch(() => null);
    if (box2.isConnected) lk.frame(box2, h);
  };
  views[1] = () => {
    const L = d.regexes(), two = d.doubled(), on = d.allowed();
    if (picking && picking.name !== d.current()) picking = null;
    const home = (id) => fresh() ? G.find((g) => g.rx.some((x) => x.id === id)) : null;
    const html = !L.length ? '<div class="no">这套预设没有自带正则</div>' : `${two ? TWICE : ""}<div class="xt"><span>${picking ? `已选择 ${picking.ids.size} 条` : `${L.length} 条${on || two ? "" : "　总开关关着，下面的都不会生效"}`}</span>${picking ? '<button data-a="rput">归到款式</button><button data-a="rsel">取消</button>' : '<button data-a="rsel">选择</button>'}</div><div class="xc${on || two || picking ? "" : " dim"}">${L.map((x) => {
      const g = home(x.id), name = x.scriptName || "未命名", y = picking?.ids.has(x.id);
      return `<div class="r1${x.disabled ? " of" : ""}"><button class="rn" data-a="${picking ? "rck" : "rx"}" data-id="${esc(x.id)}" ${picking ? `aria-pressed="${!!y}"` : `aria-expanded="${openRx === x.id}"`}>${picking ? `<i class="ck${y ? " on" : ""}">${v("ok", 10)}</i>` : ""}<span><b>${esc(name)}</b><small>${lk.kind(x)}${g ? `　款式：${esc(g.name)}` : ""}</small></span></button>${picking ? "" : sw(!x.disabled, "rsw", `data-id="${esc(x.id)}"`, name, two)}</div>${!picking && openRx === x.id ? '<div class="v1"><div class="v2"></div></div>' : ""}`;
    }).join("")}</div>`;
    return { html, after() {
      if (!fresh()) load().then((g) => {
        if (g && V.cats()[V.cat] === "正则") V.draw();
      });
      const x = !picking && L.find((y) => y.id === openRx), b = V.bd.querySelector(".v2");
      if (x && b) show(b, x, entries().map((e) => e.p.content));
    } };
  };
  const need = async () => d.allowed() || await p.ask("正则总开关是关的", "这套预设自带的正则现在都不生效，要打开总开关吗？", "打开") && (d.allow(true), true);
  Object.assign(acts, {
    rall(t) {
      const on = !d.allowed();
      d.allow(on);
      t.setAttribute("aria-checked", on);
      V.stale();
      V.draw();
    },
    rsw(t) {
      const x = d.regexes().find((y) => y.id === t.dataset.id);
      if (!x || d.doubled()) return;
      d.flags({ rx: { [x.id]: !!x.disabled } }, fail);
      V.stale();
      V.draw();
    },
    rx(t) {
      openRx = openRx === t.dataset.id ? "" : t.dataset.id;
      V.draw();
    },
    rsel() {
      picking = picking ? null : { name: d.current(), ids: new Set() };
      openRx = "";
      V.draw();
    },
    rck(t) {
      const id = t.dataset.id;
      if (!picking.ids.delete(id)) picking.ids.add(id);
      V.draw();
    },
    async rput() {
      const ids = [...picking.ids], name = d.current();
      if (!ids.length) return;
      const g = await load() || [];
      const put = (key) => {
        p.hideSheet();
        lk.move(name, ids, key);
        picking = null;
        V.cat = 2;
        V.draw(1);
        load().then(() => V.draw());
      };
      const el = p.sheet("归到款式", `<input class="in" placeholder="新的名字" aria-label="新的名字" maxlength="30" enterkeyhint="done"><div class="p4" style="margin-top:6px">${g.map((x, i) => `<button class="p6" data-a="g" data-i="${i}"><b>${esc(x.name)}</b><em>${x.rx.length} 款</em></button>`).join("")}</div><button class="ok" data-a="new">用新名字</button>`, { g: (t) => put(g[+t.dataset.i].key), new() {
        const n = el.querySelector("input").value.trim();
        if (n) put("n:" + n);
        else el.querySelector("input").focus();
      } });
    }
  });
  const live = (g) => g.rx.find((x) => !x.disabled), isOn = (g) => g.entry ? g.entry.on : !!live(g);
  const at = (g) => {
    const k = G.name + g.key, i = see.has(k) ? g.rx.findIndex((x) => x.id === see.get(k)) : -1;
    if (i >= 0) return i;
    const u = live(g) || g.rx.find((x) => x.id === lk.lastUse(G.name, g.key));
    return Math.max(0, g.rx.indexOf(u));
  };
  const box = (g, i) => {
    const n = at(g), x = g.rx[n], using = isOn(g) && !x.disabled;
    return `<div class="v1"><div class="v2"></div><div class="v3">${g.rx.map((y, j) => `<button class="${j === n ? "on" : ""}" data-a="lsee" data-i="${i}" data-j="${j}" aria-pressed="${j === n}">${g.rx.length > 6 ? j + 1 : "美化" + (j + 1)}</button>`).join("")}<span></span>${using ? "<em>使用中</em>" : `<button class="go2" data-a="luse" data-i="${i}"${d.doubled() ? " disabled" : ""}>用这款</button>`}</div><div class="v4"><b>${esc(x.scriptName || "未命名")}</b><button data-a="lout" data-i="${i}">移出款式</button></div></div>`;
  };
  const open = (g) => shut.has(G.name + g.key) ? shut.get(G.name + g.key) : isOn(g) && G.filter(isOn).indexOf(g) === 0;
  views[2] = () => {
    if (!d.regexes().length) return '<div class="no">这套预设没有自带正则</div>';
    if (!fresh()) {
      load().then((g) => {
        if (g && V.cats()[V.cat] === "款式") V.draw();
      });
      if (!G || G.name !== d.current()) return '<div class="no">正在整理</div>';
    }
    const now = new Map(entries().map((x) => [x.id, x])), rx = new Map(d.regexes().map((x) => [x.id, x]));
    for (const g of G) {
      if (g.entry) g.entry = now.get(g.entry.id) || null;
      g.rx = g.rx.map((x) => rx.get(x.id)).filter(Boolean);
    }
    const L = G.filter((g) => g.rx.length);
    if (!L.length) return '<div class="no">没有找到美化。可以在「正则」里点选择，自己归到款式</div>';
    return {
      html: `${d.doubled() ? TWICE : ""}<div class="xk">${L.map((g) => {
        const i = G.indexOf(g), o = open(g);
        return `<div class="xh"><button class="n1x${isOn(g) ? "" : " of"}" data-a="lopen" data-i="${i}" aria-expanded="${o}"><b>${esc(g.name)}</b>${g.rx.length > 1 ? `<em>${g.rx.length} 款</em>` : ""}<span class="cv">${v("down", 10)}</span></button>${sw(isOn(g), "lsw", `data-i="${i}"`, g.name, d.doubled())}</div>${o ? box(g, i) : ""}`;
      }).join("")}</div>`,
      after() {
        const O = L.filter(open);
        V.bd.querySelectorAll(".v2").forEach((b, k) => {
          const g = O[k];
          show(b, g.rx[at(g)], g.entry ? [g.entry.p.content] : entries().map((e) => e.p.content));
        });
      }
    };
  };
  function apply(f, msg) {
    const name = d.current(), was = d.flags(f, fail);
    V.stale();
    V.draw();
    V.say(msg, () => {
      if (d.current() !== name) throw new d.Stop("预设已经换过了，不能撤销。");
      d.flags(was, fail);
      V.stale();
    });
  }
  const only = (g, x) => Object.fromEntries(g.rx.map((y) => [y.id, y === x]));
  Object.assign(acts, {
    lopen(t) {
      const g = G[+t.dataset.i];
      shut.set(G.name + g.key, !open(g));
      V.draw();
    },
    lsee(t) {
      const g = G[+t.dataset.i];
      see.set(G.name + g.key, g.rx[+t.dataset.j].id);
      shut.set(G.name + g.key, true);
      V.draw();
    },
    async luse(t) {
      const g = G[+t.dataset.i], x = g.rx[at(g)];
      if (d.doubled() || !await need() || !V.alive()) return;
      lk.keepUse(G.name, g.key, x.id);
      shut.set(G.name + g.key, true);
      apply({ entries: g.entry && !g.entry.out ? { [g.entry.id]: true } : {}, rx: only(g, x) }, `「${g.name}」已换成这一款`);
    },
    async lsw(t) {
      const g = G[+t.dataset.i], on = !isOn(g), x = live(g) || g.rx[at(g)];
      if (d.doubled() || on && !await need() || !V.alive()) return;
      lk.keepUse(G.name, g.key, x.id);
      see.set(G.name + g.key, x.id);
      apply({ entries: g.entry && !g.entry.out ? { [g.entry.id]: on } : {}, rx: on ? only(g, x) : { [x.id]: false } }, `「${g.name}」已${on ? "打开" : "关闭"}`);
    },
    lout(t) {
      const g = G[+t.dataset.i], x = g.rx[at(g)], name = G.name, was = settings().looks[name]?.move?.[x.id];
      lk.move(name, [x.id], "");
      V.draw();
      V.say("已移出，可以在「正则」里重新归", () => lk.move(name, [x.id], was ?? g.key));
    }
  });
  views[3] = () => {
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
  warm();
}
