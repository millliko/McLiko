import { ctx, toast } from "../core/st.js";
import { esc } from "../core/ui.js";
import * as bk from "../core/books.js";
import { v, sw } from "./world-kit.js";
const YN = [["null", "跟随全局"], ["true", "是"], ["false", "否"]];
const POS = [[0, "角色描述之前"], [1, "角色描述之后"], [5, "示例消息之前"], [6, "示例消息之后"], [2, "作者注释之前"], [3, "作者注释之后"], [4, "按深度插入"], [7, "锚点（手动调用）"]];
const KIND = ["常驻", "关键词", "向量化"];
const MORE = [
  ["次要关键词", [["keysecondary", "次要关键词", "k"], ["selectiveLogic", "配合方式", "s", [[0, "含任意一个"], [3, "全部都含"], [1, "没有全部含"], [2, "一个都不含"]]]]],
  ["触发节奏", [["sticky", "持续几条消息", "n"], ["cooldown", "冷却几条消息", "n"], ["delay", "满几条消息后才生效", "n"]]],
  ["扫描", [["scanDepth", "扫描最近几条", "n"], ["caseSensitive", "区分大小写", "s", YN], ["matchWholeWords", "匹配整个词", "s", YN]]],
  ["同组只选一条", [["group", "组名", "t"], ["groupWeight", "被选中的权重", "n"], ["useGroupScoring", "按匹配数打分", "s", YN], ["groupOverride", "组内优先", "c"]]],
  ["连锁触发", [["excludeRecursion", "不被其他条目触发", "c"], ["preventRecursion", "不再触发其他条目", "c"], ["delayUntilRecursion", "只在连锁时触发", "c"]]],
  ["也从这些内容里找关键词", [["matchPersonaDescription", "我的人设", "c"], ["matchCharacterDescription", "角色描述", "c"], ["matchCharacterPersonality", "角色性格", "c"], ["matchCharacterDepthPrompt", "角色备注", "c"], ["matchScenario", "场景", "c"], ["matchCreatorNotes", "作者备注", "c"]]],
  ["其他", [["ignoreBudget", "不受字数预算限制", "c"], ["automationId", "自动化 ID", "t"]]]
];
const num = (x) => Number(x) || 0, zh = (a, b) => String(a.comment || "").localeCompare(String(b.comment || ""), "zh");
const SORT = [["优先级", (a, b) => a.disable - b.disable || b.order - a.order], ["自定义", (a, b) => num(a.displayIndex ?? a.uid) - num(b.displayIndex ?? b.uid)], ["标题 A-Z", zh], ["标题 Z-A", (a, b) => zh(b, a)], ["字数少到多", (a, b) => (a.content || "").length - (b.content || "").length], ["字数多到少", (a, b) => (b.content || "").length - (a.content || "").length], ["深度小到大", (a, b) => a.depth - b.depth], ["深度大到小", (a, b) => b.depth - a.depth], ["顺序小到大", (a, b) => a.order - b.order], ["顺序大到小", (a, b) => b.order - a.order], ["创建早到晚", (a, b) => a.uid - b.uid], ["创建晚到早", (a, b) => b.uid - a.uid], ["概率小到大", (a, b) => a.probability - b.probability], ["概率大到小", (a, b) => b.probability - a.probability]];
const kind = (x) => x.constant ? 0 : x.vectorized ? 2 : 1;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const TOK = new Map();
export function use(V) {
  const { p, S, acts, bd } = V, tpl = V.lore.tpl() || {};
  const positions = POS.filter(([x]) => x !== 7 || V.lore.outlet());
  let name = "", data = null, F = null, watch = null;
  const st = () => S.view[name] ??= { f: 0, q: "", find: false, sort: 0, uid: null, more: false };
  const $ = (s) => bd.querySelector(s), R = (uid) => $("#r" + uid);
  const entries = () => Object.values(data?.entries || {});
  const fresh = (uid) => V.isNew?.(name, uid);
  const sorted = () => entries().sort((a, b) => {
    const x = fresh(a.uid), y = fresh(b.uid);
    return x !== y ? x ? 1 : -1 : SORT[x ? 1 : st().sort][1](a, b);
  });
  const match = (q) => (x) => [x.comment, (x.key || []).join("、"), x.content].some((t) => String(t || "").toLowerCase().includes(q));
  const marks = (e) => {
    const k = kind(e);
    return k === 1 ? (e.key || []).map((x) => `<i>${esc(x)}</i>`).join("") || "<i>没有关键词</i>" : `<i class="r5">${KIND[k]}</i>`;
  };
  function row(e, i) {
    const pick = V.picking?.(), o = st().uid === e.uid && !pick, n = fresh(e.uid);
    return `<div class="r1${e.disable && !pick ? " r0" : ""}${kind(e) ? "" : " v1"}${o ? " r9" : ""}${n ? " nw1" : ""}" id="r${e.uid}" data-n="${i}"><div class="r2"${pick ? ` data-a="ck" data-i="${e.uid}" role="checkbox" aria-checked="${pick(name, e.uid)}"` : ""}>${pick ? `<div class="ck${pick(name, e.uid) ? " on" : ""}">${v("ok", 12)}</div>` : `<div class="r0n">${String(i).padStart(2, "0")}</div>`}<button class="r3"${pick ? "" : ` data-a="edit" data-i="${e.uid}" aria-expanded="${o}"`}><b>${esc(bk.nameOf(e))}</b><div class="r4">${marks(e)}</div></button>${n ? '<i class="new">新</i>' : ""}${pick ? "" : `<div class="rt" data-u="${e.uid}"></div>${sw(!e.disable, "tog", e.uid, "启用 " + bk.nameOf(e))}`}</div>${o ? form(e) : ""}</div>`;
  }
  function rows() {
    const s = st(), q = s.q.trim().toLowerCase(), all = sorted(), pick = V.picking?.();
    const a = all.map((e, i) => [e, i + 1]).filter(([e]) => (pick || !s.f || kind(e) === s.f - 1 || s.uid === e.uid) && (!q || match(q)(e)));
    V.shown = a.map((x) => x[0].uid);
    return a.map((x) => row(...x)).join("") || `<p class="no">${all.length ? "没有找到条目" : "还没有条目"}</p>`;
  }
  function bar() {
    const s = st(), a = entries(), pick = V.pickBar?.(name);
    if (pick) return pick;
    const c = [a.length, 0, 0, 0];
    for (const e of a) c[kind(e) + 1]++;
    if (s.f === 3 && !c[3]) s.f = 0;
    return `<div class="fs">${["全部", ...KIND].map((t, i) => i === 3 && !c[3] ? "" : `<button data-a="flt" data-i="${i}" class="${s.f === i ? "sy" : ""}" aria-pressed="${s.f === i}">${t}<em>${c[i]}</em></button>`).join("")}</div>${V.picking ? '<button class="wh" data-a="pon">选择</button>' : ""}<button data-a="new" aria-label="新建条目">${v("plus", 11)}</button>`;
  }
  const seek = () => st().find ? `<div class="p3 fd"><u>${v("search", 13)}</u><input type="search" id="q" placeholder="搜索条目" aria-label="搜索条目" autocomplete="off" value="${esc(st().q)}"><button data-a="unseek" aria-label="收起搜索">${v("x", 10)}</button></div>` : "";
  const redo = () => {
    const l = $("#ls");
    if (!l) return;
    l.innerHTML = rows();
    tokens();
  };
  const rebar = () => {
    const b = $("#fb");
    if (b) b.innerHTML = bar();
  };
  function reone(uid) {
    const el = R(uid), e = data.entries[uid];
    if (!el || !e) return;
    el.outerHTML = row(e, +el.dataset.n);
    tokens();
    grow();
  }
  function tokens() {
    watch ??= new IntersectionObserver((l) => {
      for (const x of l) if (x.isIntersecting) {
        watch.unobserve(x.target);
        count(x.target);
      }
    }, { root: bd, rootMargin: "200px 0px" });
    for (const e of bd.querySelectorAll(".rt:empty")) watch.observe(e);
  }
  async function count(el) {
    const t = data?.entries[el.dataset.u]?.content || "";
    if (!t) {
      el.textContent = "0";
      return;
    }
    if (!TOK.has(t)) {
      if (TOK.size > 3e3) TOK.clear();
      TOK.set(t, ctx().getTokenCountAsync(t));
    }
    try {
      el.textContent = await TOK.get(t);
    } catch {
      TOK.delete(t);
    }
  }
  const known = (x, k) => k in x || k in tpl;
  const opts = (o, x) => o.map(([a, t]) => `<option value="${a}"${String(x ?? null) === String(a) ? " selected" : ""}>${t}</option>`).join("");
  const chips = (k) => `<div class="o1" data-c="${k}"><em>${k === "key" ? "关键词" : "次要"}</em>${(F[k] || []).map((w, i) => `<button data-a="kx" data-k="${k}" data-i="${i}" aria-label="拿掉 ${esc(w)}"><span>${esc(w)}</span>${v("x", 7)}</button>`).join("")}<button data-a="kp" data-k="${k}" aria-label="添加">${v("plus", 10)}</button></div>`;
  const kinds = () => `<div class="o1" id="kn"><em>触发方式</em>${[1, 0, 2].map((i) => `<button data-a="kd" data-i="${i}" class="${F.kind === i ? "oy" : ""}" aria-pressed="${F.kind === i}">${KIND[i]}</button>`).join("")}</div>`;
  const line = (x, [k, l, t, o]) => t === "k" ? chips(k) : `<label class="lb"><span>${l}</span>${t === "c" ? sw(x[k], "flip", k, l).replace('class="sw"', `class="sw" data-k="${k}" data-t="c"`) : t === "s" ? `<select data-k="${k}" data-t="s">${opts(o, x[k])}</select>` : `<input data-k="${k}" data-t="${t}"${t === "n" ? ` type="number" inputmode="numeric" min="0" placeholder="${k === "scanDepth" ? "跟随全局" : "不设"}"` : ""} value="${esc(x[k])}">`}</label>`;
  const more = (x) => `<div id="mf"><div class="zm"><label><em>位置</em><select data-k="position" data-t="s">${opts(positions, x.position)}</select></label><label><em>顺序</em><input type="number" inputmode="numeric" data-k="order" data-t="n" value="${esc(x.order)}"></label><label><em>概率 %</em><input type="number" inputmode="numeric" min="0" max="100" data-k="probability" data-t="n" value="${esc(x.probability)}"></label></div><div class="zm" id="dp"${x.position === 4 ? "" : " hidden"} style="grid-template-columns:1fr 1fr"><label><em>深度</em><input type="number" inputmode="numeric" min="0" data-k="depth" data-t="n" value="${esc(x.depth)}"></label><label><em>身份</em><select data-k="role" data-t="s">${opts([[0, "系统"], [1, "用户"], [2, "角色"]], x.role ?? 0)}</select></label></div><div class="zm" id="ol"${x.position === 7 ? "" : " hidden"} style="grid-template-columns:1fr"><label><em>锚点名称</em><input data-k="outletName" data-t="t" value="${esc(x.outletName)}"></label></div>${MORE.map(([g, f]) => [g, f.filter((a) => known(x, a[0]))]).filter((g) => g[1].length).map((g) => `<p class="gt">${g[0]}</p>${g[1].map((a) => line(x, a)).join("")}`).join("")}<button class="gn" data-a="native">限定角色等，去原版页面设置</button></div>`;
  function form(x) {
    if (F?.uid !== x.uid || F.book !== name) F = { book: name, uid: x.uid, kind: kind(x), key: [...x.key || []], keysecondary: [...x.keysecondary || []], log: [x.content || ""], at: 0 };
    return `<div class="w1" id="fm"><div class="o1" style="margin-top:2px"><em>名称</em><input data-k="comment" data-t="t" value="${esc(x.comment)}" aria-label="名称" placeholder="${esc(bk.nameOf({ ...x, comment: "" }))}"></div><div class="w2"><textarea class="w4" data-k="content" data-t="raw" aria-label="正文" placeholder="写正文">${esc(x.content)}</textarea><div class="w3"><button data-a="un" aria-label="撤回"${F.at ? "" : " disabled"}>${v("undo", 12)}</button><button data-a="re" aria-label="重做"${F.at < F.log.length - 1 ? "" : " disabled"}>${v("redo", 12)}</button><button data-a="full" aria-label="铺满屏幕写">${v("full", 10)}</button></div></div>
${kinds()}<div id="kk"${F.kind ? "" : " hidden"}>${chips("key")}</div>${st().more ? more(x) : ""}<div class="o2"><button data-a="more" aria-expanded="${st().more}">${st().more ? "收起" : "更多设置"}</button><p id="er" aria-live="polite"></p><button data-a="del">删除</button></div></div>`;
  }
  const grow = () => {
    const t = $(".w4");
    if (t) {
      t.style.height = "0";
      t.style.height = Math.max(94, Math.min(t.scrollHeight, 280)) + "px";
    }
  };
  function step(d) {
    const t = $(".w4");
    note();
    F.at += d;
    t.value = F.log[F.at];
    grow();
    tools();
    later();
  }
  const tools = () => {
    const [a, b] = bd.querySelectorAll(".w3 button");
    if (a) {
      a.disabled = !F.at;
      b.disabled = F.at >= F.log.length - 1;
    }
  };
  let noteAt = 0;
  function note() {
    const t = $(".w4")?.value;
    clearTimeout(noteAt);
    if (t === void 0 || !F || F.log[F.at] === t) return;
    F.log.splice(F.at + 1);
    F.log.push(t);
    if (F.log.length > 60) F.log.shift();
    F.at = F.log.length - 1;
    tools();
  }
  let dirty = false, timer = 0;
  const say = (t, bad) => {
    const e = $("#er");
    if (e) {
      e.textContent = t;
      e.className = bad ? "bad" : "";
    }
  };
  function later(ms = 700) {
    dirty = true;
    say("");
    clearTimeout(timer);
    timer = setTimeout(flush, ms);
  }
  function flush() {
    clearTimeout(timer);
    const fm = $("#fm"), old = data?.entries[F?.uid];
    if (!dirty || !fm || !old || F.book !== name) return Promise.resolve();
    dirty = false;
    note();
    const o = {}, uid = F.uid, book = name;
    let why = "";
    for (const n of fm.querySelectorAll("[data-t]")) {
      const k = n.dataset.k, x = n.dataset.t === "c" ? n.getAttribute("aria-checked") === "true" : n.dataset.t === "raw" ? n.value : n.value.trim();
      o[k] = { c: () => x, n: () => x === "" ? null : k === "order" ? Math.round(+x) : Math.max(0, Math.round(+x)), t: () => x, raw: () => x, s: () => x === "null" ? null : x === "true" ? true : x === "false" ? false : +x }[n.dataset.t]();
    }
    o.key = [...F.key];
    if (st().more) o.keysecondary = [...F.keysecondary];
    if (!o.comment && old.comment) {
      delete o.comment;
      why = "名称空着，先留原来的";
    }
    if ("probability" in o && (o.probability === null || o.probability > 100)) {
      delete o.probability;
      why = "概率填 0 到 100";
    }
    if ("order" in o) o.order ??= 100;
    if ("depth" in o) o.depth ??= 4;
    if ("groupWeight" in o) o.groupWeight ??= 100;
    if ("delayUntilRecursion" in o && !!old.delayUntilRecursion === o.delayUntilRecursion) delete o.delayUntilRecursion;
    if (F.kind !== kind(old)) Object.assign(o, { constant: F.kind === 0, vectorized: F.kind === 2 });
    for (const k of Object.keys(o)) if (same(o[k], old[k]) || !(k in old) && (o[k] === null || o[k] === "" || o[k] === false || same(o[k], []))) delete o[k];
    if (!Object.keys(o).length) {
      say(why || "已保存", !!why);
      return Promise.resolve();
    }
    const now = data.entries[uid] = { ...old, ...o }, el = R(uid);
    if (el) {
      el.querySelector(".r3 b").textContent = bk.nameOf(now);
      el.querySelector(".r4").innerHTML = marks(now);
      el.classList.toggle("v1", !kind(now));
      if ("content" in o) count(el.querySelector(".rt"));
      rebar();
    }
    return bk.patch(book, uid, o).then(() => {
      if (F?.uid === uid && name === book && !dirty) say(why || "已保存", !!why);
    }, (e) => {
      console.error("[McLiko]", e);
      say("没有保存成功", true);
      if (name === book && data?.entries[uid] === now) data.entries[uid] = old;
      dirty = true;
      toast("世界书没有保存成功，刚才的改动还没写进去。", "error");
    });
  }
  V.flush = flush;
  async function edit(uid) {
    const s = st(), was = s.uid;
    await flush();
    s.uid = was === uid ? null : uid;
    s.more = false;
    F = null;
    dirty = false;
    if (was !== null && was !== uid) reone(was);
    reone(uid);
  }
  function full() {
    const t = $(".w4"), el = document.createElement("div");
    el.className = "full";
    el.innerHTML = `<header><b>${esc(bk.nameOf(data.entries[F.uid]))}</b><button>完成</button></header><textarea aria-label="正文"></textarea>`;
    const a = el.querySelector("textarea"), vv = globalThis.visualViewport;
    a.value = t.value;
    const fit = () => {
      el.style.height = vv.height + "px";
      el.style.top = vv.offsetTop + "px";
    };
    vv?.addEventListener("resize", fit);
    vv?.addEventListener("scroll", fit);
    a.addEventListener("input", () => {
      t.value = a.value;
      typed();
    });
    el.querySelector("button").onclick = () => {
      vv?.removeEventListener("resize", fit);
      vv?.removeEventListener("scroll", fit);
      el.remove();
      grow();
      flush();
    };
    p.app.append(el);
    a.focus({ preventScroll: true });
    a.setSelectionRange(0, 0);
    a.scrollTop = 0;
  }
  const typed = () => {
    clearTimeout(noteAt);
    noteAt = setTimeout(note, 500);
    later();
  };
  Object.assign(acts, {
    flt(t) {
      flush();
      const s = st();
      s.f = +t.dataset.i;
      s.uid = null;
      F = null;
      rebar();
      redo();
    },
    async tog(t) {
      const uid = +t.dataset.i, e = data.entries[uid], off = !e.disable, d = data, look = (x) => {
        const el = R(uid);
        if (data !== d || !el) return;
        el.classList.toggle("r0", x);
        el.querySelector(".sw").setAttribute("aria-checked", !x);
      };
      e.disable = off;
      look(off);
      try {
        await bk.patch(name, uid, { disable: off });
      } catch (err) {
        d.entries[uid].disable = !off;
        look(!off);
        throw err;
      }
    },
    edit: (t) => edit(+t.dataset.i),
    async new() {
      await flush();
      const s = st(), n = name, { data: d, out } = await bk.addEntry(n);
      if (name !== n) return;
      data = d;
      Object.assign(s, { f: 0, q: "", uid: out, more: false });
      F = null;
      rebar();
      if ($("#q")) $("#q").value = "";
      redo();
      grow();
      R(out)?.scrollIntoView({ block: "center" });
      $("[data-k=comment]")?.select();
    },
    async del() {
      const uid = F.uid, n = name;
      if (!await p.ask("删除条目", `「${bk.nameOf(data.entries[uid])}」会从这本书里删掉，找不回来。`, "删除")) return;
      dirty = false;
      clearTimeout(timer);
      const r = await bk.change(n, (d) => bk.drop(d, uid));
      if (name !== n) return;
      data = r.data;
      st().uid = null;
      F = null;
      rebar();
      redo();
    },
    async more() {
      await flush();
      const s = st();
      s.more = !s.more;
      reone(F.uid);
    },
    kd(t) {
      F.kind = +t.dataset.i;
      $("#kn").outerHTML = kinds();
      $("#kk").hidden = !F.kind;
      later(300);
    },
    kx(t) {
      const k = t.dataset.k;
      F[k].splice(+t.dataset.i, 1);
      $(`[data-c=${k}]`).outerHTML = chips(k);
      later(300);
    },
    kp(t) {
      const k = t.dataset.k, i = document.createElement("input");
      i.className = "ki";
      i.setAttribute("aria-label", "新的关键词");
      i.enterKeyHint = "done";
      const uid = F.uid;
      let done = false;
      const end = (again) => {
        if (done || F?.uid !== uid) return;
        done = true;
        const w = bk.words(i.value).filter((x) => !F[k].includes(x));
        F[k].push(...w);
        const b = $(`[data-c=${k}]`);
        if (b) b.outerHTML = chips(k);
        if (w.length) {
          later(300);
          if (again) acts.kp($(`[data-c=${k}] [data-a=kp]`));
        }
      };
      i.addEventListener("blur", () => end());
      i.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.isComposing) {
          e.preventDefault();
          end(true);
        }
      });
      t.replaceWith(i);
      i.focus();
    },
    flip(t) {
      t.setAttribute("aria-checked", t.getAttribute("aria-checked") !== "true");
      later(300);
    },
    un: () => step(-1),
    re: () => step(1),
    full,
    isg(t) {
      const on = !bk.isGlobal(name);
      bk.setGlobal(name, on);
      t.setAttribute("aria-checked", on);
    },
    seek() {
      V.drop();
      st().find = true;
      $("#sk").innerHTML = seek();
      $("#q").focus();
    },
    unseek() {
      flush();
      Object.assign(st(), { find: false, q: "", uid: null });
      F = null;
      $("#sk").innerHTML = "";
      redo();
    },
    sort() {
      const s = st();
      V.pop("排序", `<div class="p4">${SORT.map((x, i) => `<button class="p6${s.sort === i ? " on" : ""}" data-a="so" data-i="${i}"><b>${x[0]}</b>${s.sort === i ? `<u>${v("ok", 10)}</u>` : ""}</button>`).join("")}</div>`, { async so(t) {
        await flush();
        s.sort = +t.dataset.i;
        s.uid = null;
        F = null;
        p.hideSheet();
        redo();
      } });
    }
  });
  let qt = 0;
  bd.addEventListener("input", (e) => {
    if (e.target.id === "q") {
      flush();
      const s = st();
      s.q = e.target.value;
      s.uid = null;
      F = null;
      clearTimeout(qt);
      qt = setTimeout(() => {
        redo();
        if (V.picking?.()) rebar();
      }, 90);
      return;
    }
    if (!e.target.dataset.t) return;
    if (e.target.dataset.t === "raw") {
      grow();
      typed();
    } else later();
  });
  bd.addEventListener("change", (e) => {
    if (e.target.dataset.k !== "position") return;
    later(300);
    $("#dp").hidden = e.target.value !== "4";
    $("#ol").hidden = e.target.value !== "7";
  });
  const api = {
    redo,
    rebar,
    data: () => data,
    name: () => name,
    async again() {
      const n = name, d = await bk.read(n);
      if (n !== name || !d) return;
      data = d;
      rebar();
      redo();
    },
    async body(n) {
      const d = await bk.read(n);
      if (!d) return { html: () => '<p class="no">没有读到这本世界书</p>' };
      return { html: () => {
        if (name !== n) F = null;
        name = n;
        data = d;
        dirty = false;
        if (!d.entries[st().uid]) st().uid = null;
        const l = rows();
        return `<div class="f1" id="fb">${bar()}</div><div id="sk">${seek()}</div><div id="ls">${l}</div>`;
      }, after() {
        tokens();
        grow();
        V.stop = () => {
          watch?.disconnect();
          watch = null;
        };
      } };
    },
    async html(n) {
      const b = await api.body(n);
      return { html: () => `<div class="n1"><b>${esc(n)}</b><label>全局${sw(bk.isGlobal(n), "isg", "", "全局")}</label></div>${b.html()}`, after: b.after };
    }
  };
  V.book = api;
  return api;
}
