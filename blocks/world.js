import { ctx, inChat, toast } from "../core/st.js";
import { esc } from "../core/ui.js";
import { Page, openNative } from "../core/page.js";
import * as bk from "../core/books.js";
import * as me from "../core/personas.js";
import * as lore from "../core/lore.js";
import * as picks from "../core/picks.js";
import { v, sw, row, find } from "./world-kit.js";
import * as book from "./world-book.js";
import * as bind from "./world-bind.js";
import * as stitch from "./world-stitch.js";
const FIX = { h: "世界书", c: "char世界书", u: "user世界书" };
const calm = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
const EASE = "cubic-bezier(.3,.8,.25,1)";
export async function start(scope) {
  const wi = await lore.ready();
  if (!wi.loadWorldInfo && !ctx().loadWorldInfo) throw new Error("这个版本没有世界书接口");
  lore.feedBooks(scope);
  lore.feedPicks(scope);
  picks.watch(scope);
  followNative(scope);
  const S = { t: "h", w: [], sc: {}, view: {}, cv: "", u: "", act: false };
  let page = null;
  scope.add(() => page?.close());
  async function open(name) {
    if (page) return;
    const p = page = await Page.create({ id: "world", css: ["world"], label: "世界书", onClose: () => {
      document.removeEventListener("visibilitychange", hidden);
      V.leave();
      page = null;
    } });
    const hidden = () => {
      if (document.hidden) V.flush();
    };
    document.addEventListener("visibilitychange", hidden);
    p.app.lang = "zh-CN";
    p.app.innerHTML = `<div class="zw"><div class="a1"><button data-a="back" aria-label="返回">${v("back", 16)}</button><div class="ts"><div class="bb"></div></div><button data-a="menu" aria-label="更多">${v("dots", 15)}</button></div><div class="bd"></div><div class="tb"></div><div class="ov"></div></div>`;
    const $ = (s) => p.$(s), ts = $(".ts"), bb = $(".bb"), bd = $(".bd"), ov = $(".ov"), T = {};
    const acts = {}, views = {};
    const V = {
      p,
      S,
      bd,
      acts,
      $,
      lore,
      seq: 0,
      alive: () => page === p,
      flush: () => Promise.resolve(),
      leave() {
        V.flush();
        V.stop?.();
      },
      cur: () => S.t.startsWith("b:") ? S.t.slice(2) : views[S.t]?.cur?.() || "",
      async draw(o = {}) {
        const my = ++V.seq, t = S.t, view = views[t] || views.b;
        bd.style.pointerEvents = "none";
        const r = await view.html(t.startsWith("b:") ? t.slice(2) : "").catch((e) => {
          console.error("[McLiko]", e);
          return { html: '<p class="no">没有读到，过一会儿再试</p>' };
        });
        if (my !== V.seq || !V.alive()) return;
        const y = o.top !== void 0 ? o.top : bd.scrollTop;
        V.stop?.();
        V.stop = null;
        bd.innerHTML = typeof r.html === "function" ? r.html() : r.html;
        bd.style.pointerEvents = "";
        r.after?.();
        V.tray?.();
        bd.scrollTop = y;
        if (o.x !== void 0 && !calm()) bd.animate(o.x ? [{ opacity: 0.1, transform: `translateX(${o.x * 18}px)` }, { opacity: 1, transform: "none" }] : [{ opacity: 0.4 }, { opacity: 1 }], { duration: o.x ? 460 : 320, easing: EASE });
      },
      async to(k, top) {
        const L = list(), o = S.t, d = L.indexOf(k) < L.indexOf(o) ? -1 : 1;
        await V.flush();
        if (!V.alive()) return;
        S.sc[o] = bd.scrollTop;
        S.t = k;
        V.drop();
        V.moved?.(o !== k);
        tabs();
        return V.draw({ top: top ?? S.sc[k] ?? 0, x: o === k ? void 0 : d });
      },
      open(n) {
        if (!bk.has(n)) {
          toast("没有找到这本世界书。", "warning");
          return;
        }
        if (views.c?.owns?.(n)) {
          const same = S.cv === n;
          S.cv = n;
          return V.to("c", same ? void 0 : 0);
        }
        if (!S.w.includes(n)) S.w.push(n);
        return V.to("b:" + n);
      },
      shut(k) {
        const L = list(), left = L[L.indexOf(k) - 1], n = k.slice(2);
        return (S.t === k ? V.flush() : Promise.resolve()).then(() => {
          if (!V.alive()) return;
          const here = S.t === k;
          S.w = S.w.filter((x) => x !== n);
          delete S.sc[k];
          delete S.view[n];
          if (!here) {
            tabs();
            return;
          }
          S.t = left;
          V.drop();
          V.moved?.(true);
          tabs();
          return V.draw({ top: S.sc[left] || 0, x: -1 });
        });
      },
      drop() {
        ov.innerHTML = "";
      },
      tabs: (f) => tabs(f),
      pop(title, html, a = {}, o = {}) {
        V.drop();
        const el = p.sheet(title, html, a, o.hide);
        if (o.cls) el.querySelector(".sb").classList.add(o.cls);
        if (o.back) {
          el.querySelector(".sh").insertAdjacentHTML("afterbegin", `<button class="bk" data-a="_back" aria-label="返回">${v("back", 14)}</button>`);
          el.querySelector(".bk").onclick = o.back;
        }
        return el;
      },
      pickBook(title, names, tag, fn, o = {}) {
        const html = (q) => names.filter((n) => n.toLowerCase().includes(q)).map((n) => row(n, "one", tag?.(n) || "")).join("") || '<div class="p5">没有找到</div>';
        const el = V.pop(title, `${find("搜索世界书")}<div class="p4">${html("")}</div>${o.make ? `<button class="p6 nw" data-a="make">${v("plus", 11)}<b>新建一本</b></button>` : ""}`, { one: (t) => fn(t.dataset.n), make: () => o.make() }, { cls: "ls", back: o.back });
        el.addEventListener("input", (e) => {
          el.querySelector(".p4").innerHTML = html(e.target.value.trim().toLowerCase());
        });
      },
      askName(title, val, note, yes, job) {
        const el = V.pop(title, `<input class="in" value="${esc(val)}" aria-label="名字" enterkeyhint="done"><p class="note">${esc(note)}</p><div class="btns"><button class="soft" data-a="_hide">取消</button><button class="black" data-a="y">${yes}</button></div>`, {
          async y(t) {
            t.disabled = true;
            const n = el.querySelector(".note");
            try {
              await job(el.querySelector(".in").value);
              p.hideSheet();
            } catch (e) {
              if (!(e instanceof bk.Oops)) throw e;
              n.textContent = e.message;
              n.classList.add("bad");
            } finally {
              t.disabled = false;
            }
          }
        });
        el.querySelector(".in").addEventListener("keydown", (e) => {
          if (e.key === "Enter" && !e.isComposing) el.querySelector(".black").click();
        });
      },
      async tell(job) {
        try {
          return await job;
        } catch (e) {
          if (!(e instanceof bk.Oops)) throw e;
          toast(e.message, "warning");
        }
      },
      newBook: (go) => V.askName("新建世界书", "新的世界书", "", "新建", async (n) => {
        const x = await bk.create(n);
        await (go || V.open)(x);
      })
    };
    const list = () => [...Object.keys(FIX), ...S.w.map((n) => "b:" + n)];
    function tabs(first) {
      const L = list(), M = !calm() && !first;
      for (const k in T) if (!L.includes(k)) {
        const e = T[k];
        delete T[k];
        e.style.width = 0;
        e.style.opacity = 0;
        e.style.pointerEvents = "none";
        setTimeout(() => e.remove(), M ? 520 : 0);
      }
      let x = 13, A;
      for (const k of L) {
        let e = T[k];
        if (!e) {
          e = T[k] = document.createElement("div");
          e.className = "b2";
          e.dataset.a = "tab";
          e.dataset.n = k;
          e.setAttribute("role", "button");
          e.innerHTML = `<div><b>${esc(FIX[k] || k.slice(2))}</b>${FIX[k] ? "" : `<u role="button" aria-label="关闭这张标签" data-a="shut" data-n="${esc(k)}">${v("x", 8)}</u>`}</div>`;
          ts.append(e);
          e.w = Math.ceil(e.firstChild.offsetWidth);
          if (M) {
            e.style.width = 0;
            e.style.opacity = 0;
            e.offsetWidth;
          }
          e.style.width = e.w + "px";
          e.style.opacity = 1;
        }
        e.classList.toggle("by", k === S.t);
        e.setAttribute("aria-pressed", k === S.t);
        if (k === S.t) A = [x, e.w];
        x += e.w;
      }
      bb.style.width = A[1] + "px";
      bb.style.transform = `translateX(${A[0]}px)`;
      const W = ts.clientWidth, l = ts.scrollLeft, to = A[0] + A[1] + 13 > l + W ? A[0] + A[1] + 13 - W : A[0] - 13 < l ? A[0] - 13 : l;
      const go = () => ts.scrollTo({ left: to, behavior: M ? "smooth" : "auto" });
      go();
      if (M) setTimeout(go, 260);
    }
    V.uses = () => {
      const m = new Map(), add2 = (l, k) => l.forEach((n) => {
        if (bk.has(n) && !m.has(n)) m.set(n, k);
      });
      if (inChat()) add2(lore.ofChar(), "角色");
      add2(me.books(me.now()), "人设");
      if (inChat()) add2([ctx().chatMetadata?.[wi.METADATA_KEY || "world_info"]], "聊天");
      add2(bk.globals(), "全局");
      return m;
    };
    V.counts = async () => {
      for (const e of p.$$("[data-ct]")) {
        const n = e.dataset.ct, d = await bk.read(n).catch(() => null);
        e.textContent = d ? Object.keys(d.entries).length + " 条" : bk.has(n) ? "没有读到" : "找不到了";
      }
    };
    V.tile = (n, a, l) => `<div class="c2" data-a="go" data-n="${esc(n)}" role="button"><b>${esc(n)}</b><div><span data-ct="${esc(n)}"></span><button data-a="${a}" data-n="${esc(n)}" aria-label="${l}${esc(n)}">${v("x", 7)}</button></div></div>`;
    V.head = (t, j, x) => `<div class="g2">${t}<em lang="ja" aria-hidden="true">${j}</em>${x}</div>`;
    const add = (a) => `<button class="dk" data-a="${a}">${v("plus", 10)}添加</button>`;
    V.add = add;
    const num = (id, l, u) => `<div><em>${l}</em><b>${esc(bk.act(id))}<s>${u}</s></b></div>`;
    const home = () => {
      const G = bk.globals(), pct = Number(bk.act("world_info_budget")) || 0;
      return `<div class="g1" id="gl">${V.head("全局", "いつも", add("glob"))}${G.length ? `<div class="cg">${G.map((n) => V.tile(n, "unglob", "取消全局 ")).join("")}</div>` : '<div class="c0">未挂载</div>'}</div>
<div class="g1">${V.head("编辑世界书", "えらぶ", '<button data-a="make">新建</button><button data-a="load">导入</button>')}<button class="a2" data-a="choose"><u>${v("search", 13)}</u><b>选择或搜索世界书</b><em>${bk.names().length} 本${v("down", 8)}</em></button></div>
<div class="z0${S.act ? " z8" : ""}" data-a="fold" role="button" aria-expanded="${S.act}">激活设置<em lang="ja" aria-hidden="true">しくみ</em><button data-a="act">修改</button><u>${v("down", 9)}</u></div><div class="zq"><div><div class="q1"><div class="qa"><em>上下文占比</em><b>${pct}<s>%</s></b><u style="--n:${pct}%"></u></div>${num("world_info_depth", "扫描深度", "层")}${num("world_info_min_activations", "最少激活", "条")}<div class="qd"><em>递归扫描</em>${sw(bk.act("world_info_recursive"), "recur", "", "递归扫描")}</div></div></div></div>`;
    };
    views.h = { html: async () => ({ html: home(), after: V.counts }) };
    function down(anchor, over, html) {
      const a = $(anchor), box = $(".zw").getBoundingClientRect(), r = a.getBoundingClientRect();
      const y = Math.max(8, Math.min(over ? r.top - box.top : r.bottom - box.top + 7, box.height - 230));
      ov.innerHTML = `<div class="p1" data-a="drop"></div><div class="p2" style="left:17px;right:17px;top:${y}px">${find("搜索世界书")}<div class="p4" style="max-height:${Math.min(262, box.height - y - 60)}px">${html("")}</div></div>`;
      ov.querySelector("input").addEventListener("input", (e) => {
        ov.querySelector(".p4").innerHTML = html(e.target.value.trim().toLowerCase());
      });
      return { y, html };
    }
    const group = (t, l, f) => l.length ? `<div class="p5">${t}</div>${l.map(f).join("")}` : "";
    const hit = (l, q) => l.filter((n) => n.toLowerCase().includes(q)), none = '<div class="p5">没有找到</div>';
    Object.assign(acts, {
      back: () => p.close(),
      drop: () => V.drop(),
      tab: (t) => t.dataset.n === S.t ? void 0 : V.to(t.dataset.n),
      shut: (t) => V.shut(t.dataset.n),
      go: (t) => V.open(t.dataset.n),
      unglob(t) {
        bk.setGlobal(t.dataset.n, false);
        return V.draw();
      },
      glob() {
        const was = bk.globals();
        V.gl = down("#gl", false, (q) => group("已挂全局", hit(was, q), (n) => row(n, "tick", "", bk.isGlobal(n))) + group("其他世界书", hit(bk.names().filter((n) => !was.includes(n)), q), (n) => row(n, "tick", "", bk.isGlobal(n))) || none);
      },
      async tick(t) {
        await V.tell((async () => bk.setGlobal(t.dataset.n, !bk.isGlobal(t.dataset.n)))());
        const l = ov.querySelector(".p4"), y = l.scrollTop;
        l.innerHTML = V.gl.html(ov.querySelector("input").value.trim().toLowerCase());
        l.scrollTop = y;
        await V.draw();
        const box = $(".zw").getBoundingClientRect(), e = ov.querySelector(".p2");
        if (e) e.style.top = Math.max(8, Math.min($("#gl").getBoundingClientRect().bottom - box.top + 7, box.height - 230)) + "px";
      },
      choose() {
        const u = V.uses(), a = [...u.keys()], b = bk.names().filter((n) => !u.has(n));
        down(".a2", true, (q) => group("正在使用", hit(a, q), (n) => row(n, "go", u.get(n))) + group("其他世界书", hit(b, q), (n) => row(n, "go", "")) || none);
      },
      make: () => {
        V.drop();
        V.newBook();
      },
      load() {
        V.drop();
        const i = document.createElement("input");
        i.type = "file";
        i.accept = ".json,.lorebook,.png";
        i.onchange = async () => {
          const f = i.files[0];
          if (!f) return;
          const n = await bk.importFile(f);
          if (!V.alive()) return;
          if (n) {
            delete S.view[n];
            await V.open(n);
          } else await V.draw();
        };
        i.click();
      },
      fold(t) {
        S.act = !S.act;
        t.classList.toggle("z8", S.act);
        t.setAttribute("aria-expanded", S.act);
      },
      recur(t) {
        const on = !bk.act("world_info_recursive");
        bk.setAct("world_info_recursive", on);
        t.setAttribute("aria-checked", !!bk.act("world_info_recursive"));
      },
      act() {
        const line = ([id, l, k, u]) => `<div class="sq">${l}${k === "c" ? sw(bk.act(id), "set", id, l) : k === "s" ? `<select data-k="${id}" aria-label="${l}">${["一起按顺序排", "角色的在前", "全局的在前"].map((x, i) => `<option value="${i}"${bk.act(id) === i ? " selected" : ""}>${x}</option>`).join("")}</select>` : `<input type="number" inputmode="numeric" data-k="${id}" value="${esc(bk.act(id))}" aria-label="${l}"><s>${u || ""}</s>`}</div>`;
        const el = V.pop("激活设置", `<div class="p4">${bk.ACT.map(line).join("")}</div><p class="note">最少激活和递归最多几轮不能一起用，填了一个，另一个会变成 0。</p><button class="ok" data-a="_hide">完成</button>`, { set(t) {
          bk.setAct(t.dataset.i, !bk.act(t.dataset.i));
          t.setAttribute("aria-checked", !!bk.act(t.dataset.i));
        } }, { hide: () => V.draw() });
        el.addEventListener("change", (e) => {
          const id = e.target.dataset.k;
          if (!id) return;
          if (e.target.value !== "" && !isNaN(+e.target.value)) bk.setAct(id, Math.round(+e.target.value));
          for (const x of el.querySelectorAll("[data-k]")) x.value = bk.act(x.dataset.k);
        });
      },
      menu() {
        const n = V.cur(), b = (a, t) => `<button data-a="${a}">${t}</button>`;
        ov.innerHTML = `<div class="p1" data-a="drop"></div><div class="p2 p7" style="right:12px;top:${$(".a1").offsetHeight - 6}px;width:124px">${n ? b("seek", "搜索条目") + b("sort", "排序") + b("ren", "改名") + b("dup", "复制") + b("exp", "导出") + b("rm", "删除") : b("make", "新建") + b("load", "导入")}<hr>${b("native", "打开原版页面")}</div>`;
      },
      async ren() {
        const n = V.cur();
        await V.flush();
        const k = bk.linked(n).length;
        V.askName("改名", n, k ? `有 ${k} 张角色卡绑着这一本，会一起改到新名字。` : "绑着这一本的地方会一起改。", "改名", async (x) => {
          if (x.trim() === n) return;
          let to = "";
          try {
            to = await bk.rename(n, x, (a, b) => {
              to = b;
              picks.renameBook(a, b);
            });
          } finally {
            if (to) {
              if (S.cv === n) S.cv = to;
              if (S.view[n]) {
                S.view[to] = S.view[n];
                delete S.view[n];
              }
              S.w = S.w.map((y) => y === n ? to : y);
              if (S.t === "b:" + n) S.t = "b:" + to;
              V.renamed?.(n, to);
              tabs();
              await V.draw();
            }
          }
        });
      },
      async dup() {
        const n = V.cur();
        await V.flush();
        V.askName("复制一本", bk.freeName(n), "", "复制", async (x) => {
          await V.open(await bk.duplicate(n, x));
        });
      },
      async exp() {
        V.drop();
        await V.flush();
        await V.tell(bk.exportBook(V.cur()));
      },
      async rm() {
        const n = V.cur();
        V.drop();
        await V.flush();
        if (!await p.ask("删除世界书", `「${n}」和里面的条目会一起删掉，找不回来。`, "删除")) return;
        await V.tell(bk.remove(n));
        if (bk.has(n)) return;
        V.removed?.(n);
        const k = "b:" + n;
        delete S.view[n];
        if (S.w.includes(n)) await V.shut(k);
        else {
          S.cv = "";
          await V.draw({ top: 0 });
        }
      },
      async native() {
        const n = V.cur();
        V.drop();
        await V.flush();
        if (n) {
          const i = (wi.world_names || bk.names()).indexOf(n);
          globalThis.jQuery("#world_editor_select").val(i).trigger("change");
        }
        if (!openNative("#WI-SP-button", () => {
          if (V.alive()) {
            check();
            tabs();
            V.draw();
          }
        })) document.querySelector("#WI-SP-button .drawer-toggle")?.click();
      }
    });
    const check = () => {
      S.w = S.w.filter(bk.has);
      if (S.t.startsWith("b:") && !S.w.includes(S.t.slice(2))) S.t = "h";
    };
    views.b = book.use(V);
    Object.assign(views, bind.use(V));
    stitch.use(V);
    p.back = () => p.close();
    p.actions(acts);
    check();
    if (name && bk.has(name)) {
      if (views.c.owns?.(name)) {
        S.cv = name;
        S.t = "c";
      } else {
        if (!S.w.includes(name)) S.w.push(name);
        S.t = "b:" + name;
      }
    }
    tabs(true);
    await V.draw({ top: S.sc[S.t] || 0 });
  }
  return { open };
}
function followNative(scope) {
  let wait = null;
  scope.on(document, "click", (e) => {
    if (!e.target.closest?.("#world_popup_name_button")) return;
    const old = document.querySelector("#world_editor_select option:checked")?.textContent;
    if (bk.has(old)) wait = { old, was: new Set(bk.names()), at: Date.now() };
  }, true);
  scope.event("WORLDINFO_UPDATED", async (name) => {
    const w = wait;
    if (!w || w.was.has(name) || Date.now() - w.at > 3e5) return;
    wait = null;
    (async () => {
      for (let i = 0; i < 60; i++) {
        await new Promise((r) => setTimeout(r, 250));
        if (!bk.has(w.old) && bk.has(name)) {
          picks.renameBook(w.old, name);
          return;
        }
      }
    })();
  });
}
