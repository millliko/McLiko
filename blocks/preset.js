import { ctx, settings, save, inChat, generating, toast } from "../core/st.js";
import { esc } from "../core/ui.js";
import { Page, openNative } from "../core/page.js";
import * as d from "../core/presets.js";
import { v, find } from "./world-kit.js";
import * as edit from "./preset-edit.js";
import * as looks from "./preset-looks.js";
import * as stitch from "./preset-stitch.js";
import * as update from "./preset-update.js";
const pad = (n) => String(n).padStart(2, "0");
const when = (t) => {
  const x = new Date(t);
  return `${x.getMonth() + 1}月${x.getDate()}日 ${pad(x.getHours())}:${pad(x.getMinutes())}`;
};
const calm = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
const EASE = "cubic-bezier(.3,.8,.25,1)", KEEP = 3, ROW = 43;
export const title = (p) => String(p.name || "").trim() || "未命名";
export const tag = (n) => {
  const y = d.isVar(n);
  return `<em class="tg${y ? " v" : ""}">${y ? "变量" : "文字"}</em>`;
};
export const sw = (on, a, x, l, off) => `<button class="sw" role="switch" aria-checked="${!!on}" data-a="${a}" ${x} aria-label="${esc(l)}"${off ? " disabled" : ""}></button>`;
function used(name) {
  if (!name) return;
  const u = settings().presetUse;
  u.tabs ??= [];
  u.used ??= [];
  const all = new Set(d.names()), was = JSON.stringify(u);
  u.used = [name, ...u.used.filter((n) => n !== name && all.has(n))].slice(0, 8);
  u.tabs = u.tabs.filter((n) => all.has(n));
  if (!u.tabs.includes(name)) {
    while (u.tabs.length >= KEEP) {
      const old = [...u.tabs].sort((a, b) => (u.used.indexOf(b) + 1 || 99) - (u.used.indexOf(a) + 1 || 99))[0];
      u.tabs = u.tabs.filter((n) => n !== old);
    }
    u.tabs.unshift(name);
  }
  if (JSON.stringify(u) !== was) save();
}
export async function start(scope) {
  await d.ready();
  let page = null, V = null, state = "", fade;
  scope.add(() => {
    d.flush();
    page?.close();
  });
  const showState = () => {
    const e = page?.$(".xs");
    if (e) {
      e.textContent = state === "bad" ? "没有保存成功" : "已保存";
      e.className = "xs " + (state && "s" + state);
    }
  };
  d.onSaved((ok) => {
    clearTimeout(fade);
    state = ok ? "ok" : "bad";
    showState();
    if (ok) fade = setTimeout(() => {
      state = "";
      showState();
    }, 3500);
  });
  scope.add(() => {
    clearTimeout(fade);
    d.onSaved(null);
  });
  scope.event("OAI_PRESET_CHANGED_AFTER", () => {
    used(d.current());
    V?.changed();
  });
  scope.event("PRESET_RENAMED", (e) => {
    if (e?.apiId !== "openai") return;
    d.renamed(e.oldName, e.newName);
    const u = settings().presetUse;
    for (const k of ["tabs", "used"]) u[k] = (u[k] || []).map((n) => n === e.oldName ? e.newName : n);
    V?.changed();
  });
  scope.event("PRESET_DELETED", (e) => {
    if (e?.apiId === "openai") V?.changed();
  });
  scope.event("OAI_PRESET_IMPORT_READY", (e) => {
    if (e?.data?.prompts && e.presetName) return d.setBase(e.presetName, e.data, d.versionIn(e.presetName)).catch((x) => console.warn("[McLiko] 原文件没有留成", x));
  });
  async function open(pick) {
    if (page) {
      page.show(true);
      V?.changed();
      if (pick === true) V?.acts.pick();
      return;
    }
    d.session();
    used(d.current());
    const p = page = await Page.create({ id: "preset", css: ["world", "preset"], label: "生成预设", onClose: () => {
      clearInterval(beat);
      clearTimeout(enter2);
      page = null;
      const x = V;
      V = null;
      d.flush();
      x?.left();
    } });
    if (scope.closed) {
      p.close();
      return;
    }
    p.app.lang = "zh-CN";
    p.app.innerHTML = `<div class="zw"><div class="a1"><button data-a="back" aria-label="返回">${v("back", 16)}</button><div class="ts"><div class="bb"></div></div><button data-a="pick" aria-label="选别的预设">${v("plus", 14)}</button><button data-a="menu" aria-label="更多">${v("dots", 15)}</button></div><div class="l1"></div><div class="bd"></div><div class="tb"></div><div class="ov"></div></div>`;
    const $ = (s) => p.$(s), zw = $(".zw"), ts = $(".ts"), bb = $(".bb"), bd = $(".bd"), ov = $(".ov"), tb = $(".tb");
    const acts = {}, views = [], per = new Map();
    let choosing = false, chosen = "", enter2, seen = "", shown = "", undo = null, busy = false, chatStale = false, tick = 0;
    const S = V = {
      p,
      d,
      acts,
      views,
      bd,
      cat: 0,
      alive: () => page === p,
      st() {
        const n = d.current();
        if (!per.has(n)) per.set(n, { open: null, q: "", warn: "" });
        return per.get(n);
      },
      fail: () => {
        toast("这次改动没有存进预设文件，请检查网络后再试。", "error");
        S.draw();
      },
      async work(job2) {
        if (busy) return false;
        busy = true;
        try {
          await job2();
          return true;
        } catch (e) {
          if (e instanceof d.Stop) toast(e.message, "warning");
          else {
            console.error("[McLiko]", e);
            toast("没有写入，预设还是原来的样子。", "error");
          }
          return false;
        } finally {
          busy = false;
          seen = d.pulse();
        }
      },
      say(msg, back2) {
        undo = back2 || null;
        clearTimeout(tick);
        tb.innerHTML = msg ? `<div class="to"><span>${esc(msg)}</span>${undo ? '<button data-a="undo">撤销</button>' : ""}</div>` : "";
        if (msg) tick = setTimeout(() => S.say(""), undo ? 2e4 : 4e3);
      },
      stale() {
        chatStale = true;
      },
      left() {
        clearTimeout(tick);
        looks.leave();
        if (chatStale && inChat() && !generating()) ctx().reloadCurrentChat?.();
      },
      over(cls, html, a, back2) {
        const el = document.createElement("div");
        el.className = "xo " + cls;
        el.innerHTML = html;
        p.app.append(el);
        const was = p.back, o = { el, $: (s) => el.querySelector(s), async back() {
          if (await back2?.() === false) return;
          o.end();
        }, end() {
          el.remove();
          p.back = was;
          o.gone?.();
        } };
        p.actions({ xback: o.back, ...a }, el);
        p.back = o.back;
        return o;
      },
      drop() {
        ov.innerHTML = "";
      },
      menu(items) {
        ov.innerHTML = `<div class="p1" data-a="drop"></div><div class="p2 p7" style="right:12px;top:${$(".a1").offsetHeight - 6}px;width:124px">${items.map(([a, t]) => a ? `<button data-a="${a}">${t}</button>` : "<hr>").join("")}</div>`;
      },
      changed() {
        if (!S.alive()) return;
        const now = d.current();
        seen = d.pulse();
        if (choosing) {
          if (chosen !== now && !enter2) chosen = now;
          tabs();
          list();
          return;
        }
        if (shown !== now) {
          S.say("");
          S.cat = Math.min(S.cat, S.cats().length - 1);
        }
        tabs();
        S.draw(shown !== now ? 1 : 0);
      },
      cats: () => ["条目", ...looks.hasRegex() ? ["正则", "款式"] : [], ...looks.hasScripts() ? ["脚本"] : []],
      draw(dir) {
        if (!S.alive() || choosing) return;
        const y = dir || shown !== d.current() ? 0 : bd.scrollTop;
        shown = d.current();
        sub();
        const r = views[["条目", "正则", "款式", "脚本"].indexOf(S.cats()[S.cat])]();
        bd.innerHTML = typeof r === "string" ? r : r.html;
        r.after?.();
        bd.scrollTop = y;
        if (dir) slide(dir);
      },
      tabs: () => tabs()
    };
    const slide = (x) => {
      if (!calm()) bd.animate([{ opacity: 0.1, transform: `translateX(${x * 20}px)` }, { opacity: 1, transform: "none" }], { duration: 460, easing: EASE });
    };
    const put = (b, e) => {
      b.style.width = e.offsetWidth + "px";
      b.style.transform = `translateX(${e.offsetLeft}px)`;
    };
    function tabs() {
      const now = d.current(), T = (settings().presetUse.tabs || []).filter((n) => d.names().includes(n));
      ts.querySelectorAll(".b3").forEach((e2) => e2.remove());
      ts.insertAdjacentHTML("beforeend", T.map((n) => {
        const on = !choosing && n === now;
        return `<button class="b3${on ? " on" : ""}${n === now ? " us" : ""}" data-a="tab" data-n="${esc(n)}" aria-pressed="${on}">${n === now ? '<i class="dt" aria-label="正在用"></i>' : ""}<b>${esc(n)}</b>${on ? tag(n) : ""}</button>`;
      }).join("") + (choosing ? '<button class="b3 on"><b>选预设</b></button>' : ""));
      const e = ts.querySelector(".b3.on");
      bb.style.visibility = e ? "" : "hidden";
      if (e) {
        put(bb, e);
        ts.scrollLeft = Math.max(0, e.offsetLeft + e.offsetWidth + 14 - ts.clientWidth);
      }
      $("[data-a=pick]").style.visibility = choosing ? "hidden" : "";
    }
    function sub() {
      const l = $(".l1"), C = S.cats();
      if (S.cat >= C.length) S.cat = 0;
      if (!l.firstChild) l.innerHTML = '<div class="l2"><div class="lb"></div></div><span class="xs" aria-live="polite"></span><span class="xr"></span>';
      const g = l.querySelector(".l2");
      g.querySelectorAll(".l3").forEach((e) => e.remove());
      g.insertAdjacentHTML("beforeend", C.map((t, i) => `<button class="l3${i === S.cat ? " on" : ""}" data-a="cat" data-i="${i}" aria-pressed="${i === S.cat}">${t}</button>`).join(""));
      l.hidden = false;
      put(g.querySelector(".lb"), g.querySelectorAll(".l3")[S.cat]);
      l.querySelector(".xr").innerHTML = C[S.cat] === "正则" ? looks.master() : "";
      showState();
    }
    async function use(name) {
      if (name === d.current()) return;
      const ok = await S.work(async () => {
        await d.flush();
        await d.select(name);
      });
      if (ok) used(d.current());
    }
    let flat = [], flt = 0, query = "", job = 0;
    function choose() {
      choosing = true;
      chosen = d.current();
      flt = 0;
      query = "";
      S.drop();
      S.say("");
      $(".l1").hidden = true;
      tabs();
      bd.innerHTML = `<div class="xf">${find("搜索预设的名字")}</div><div class="l1"><div class="l2 sm">${["全部", "文字", "变量"].map((t, i) => `<button class="l3${i ? "" : " on wh"}" data-a="flt" data-i="${i}">${t}</button>`).join("")}</div></div><div class="xl"></div>`;
      bd.scrollTop = 0;
      bd.querySelector("input").addEventListener("input", (e) => {
        query = e.target.value.trim().toLowerCase();
        list(true);
      });
      list(true);
      slide(0);
    }
    function list(fresh) {
      if (!choosing) return;
      const my = ++job, all = d.names(), hit = (n) => !query || n.toLowerCase().includes(query), box = bd.querySelector(".xl");
      const fill = (pass) => {
        const near = (settings().presetUse.used || []).slice(0, 5).filter((n) => all.includes(n) && pass(n)), rest = all.filter(pass);
        flat = [...near.length ? [{ t: "最近用过" }, ...near.map((n) => ({ n }))] : [], ...rest.length ? [{ t: "全部" }, ...rest.map((n) => ({ n }))] : []];
        let y = 0;
        for (const x of flat) {
          x.y = y;
          y += x.t ? 40 : ROW;
        }
        box.style.height = (y || 80) + "px";
        if (fresh) bd.scrollTop = Math.min(bd.scrollTop, 60);
        paint();
      };
      if (!flt) {
        fill(hit);
        return;
      }
      const names = all.filter(hit), good = new Set();
      let i = 0;
      const step = () => {
        if (my !== job || !choosing) return;
        const t = performance.now();
        while (i < names.length && performance.now() - t < 12) {
          if (d.isVar(names[i]) === (flt === 2)) good.add(names[i]);
          i++;
        }
        fill((n) => good.has(n));
        if (i < names.length) setTimeout(step, 0);
      };
      step();
    }
    function paint() {
      if (!choosing) return;
      const box = bd.querySelector(".xl"), top = bd.scrollTop - box.offsetTop, h = bd.clientHeight;
      box.innerHTML = flat.filter((x) => x.y > top - 200 && x.y < top + h + 200).map((x) => x.t ? `<div class="xg" style="top:${x.y}px">${x.t}</div>` : `<button class="xp${x.n === chosen ? " us" : ""}" style="top:${x.y}px" role="radio" aria-checked="${x.n === chosen}" data-a="use" data-n="${esc(x.n)}"><i class="rg"></i><b>${esc(x.n)}</b>${tag(x.n)}<em>正在用</em></button>`).join("") || '<div class="no">没有找到</div>';
    }
    bd.addEventListener("scroll", () => {
      if (choosing) paint();
    }, { passive: true });
    const back = (dir) => {
      choosing = false;
      clearTimeout(enter2);
      enter2 = 0;
      tabs();
      S.draw(dir || 1);
    };
    const view = S.sections = () => {
      const { list: l, src } = d.live();
      return d.sections(l, (g) => d.groupName(src, g));
    };
    const key = (s, i) => s.g + "#" + i;
    const opened = (secs) => S.st().open ??= new Set(secs.slice(0, 2).map(key));
    const line = (x, t) => `<div class="r1${x.on ? "" : " of"}${S.fresh?.has(x.id) ? " nw1" : ""}"><button class="rn" data-a="edit" data-id="${esc(x.id)}"><b>${esc(title(x.p))}</b>${t ? `<em class="mk">${esc(t)}</em>` : ""}</button>${d.canToggle(x.p) ? sw(x.on, "sw", `data-id="${esc(x.id)}"`, title(x.p)) : ""}</div>${S.st().warn === x.id ? '<div class="w1"><p>关了它，之前选过的可能清不掉，会混进这次回复里</p><button data-a="off">还是关</button><button class="dk" data-a="keep">留着</button></div>' : ""}`;
    function rows() {
      const secs = view(), o = opened(secs), q = S.st().q.trim().toLowerCase(), M = d.marks();
      return secs.map((s, i) => {
        const items = q ? s.items.filter((x) => (title(x.p) + " " + (x.p.content || "")).toLowerCase().includes(q)) : s.items;
        if (!items.length && (q || !s.name)) return "";
        const bare = secs.length === 1 && !s.name, on = bare || !!q || o.has(key(s, i));
        return `${bare ? "" : `<button class="xh" data-a="fold" data-k="${esc(key(s, i))}" aria-expanded="${on}"><b>${esc(s.name || "不在分组里")}</b><em>${s.items.filter((x) => x.on).length} / ${s.items.length}</em><span class="cv">${v("down", 10)}</span></button>`}${on ? items.map((x) => line(x, M[x.id])).join("") : ""}`;
      }).join("") || '<div class="no">没有找到</div>';
    }
    views[0] = () => {
      const [t] = d.params();
      return { html: `<div class="x3"><button data-a="add">新增条目</button><button data-a="stitch">缝合条目</button><button data-a="update">更新预设</button></div><div class="s1"><u>${v("search", 13)}</u><input type="search" placeholder="搜索条目" aria-label="搜索条目" value="${esc(S.st().q)}"><button data-a="params">温度 ${esc(t.v)}${v("down", 9)}</button></div><div class="rs">${rows()}</div>`, after() {
        bd.querySelector(".s1 input").addEventListener("input", (e) => {
          S.st().q = e.target.value;
          refill();
        });
      } };
    };
    const refill = () => {
      const y = bd.scrollTop, r = bd.querySelector(".rs");
      if (r) {
        r.innerHTML = rows();
        bd.scrollTop = y;
      }
    };
    const counts = () => {
      const m = new Map(view().map((s, i) => [key(s, i), s]));
      for (const b of p.$$(".xh")) {
        const s = m.get(b.dataset.k);
        if (s) b.querySelector("em").textContent = `${s.items.filter((x) => x.on).length} / ${s.items.length}`;
      }
    };
    S.reveal = (id) => {
      S.cat = 0;
      const secs = view(), i = secs.findIndex((s) => s.items.some((x) => x.id === id));
      if (i >= 0) opened(secs).add(key(secs[i], i));
      S.st().q = "";
      S.draw();
      p.$(`.rn[data-id="${CSS.escape(id)}"]`)?.scrollIntoView({ block: "center" });
    };
    function flip(id, on) {
      d.toggle(id, on, S.fail);
      seen = d.pulse();
      S.st().warn = "";
      refill();
      counts();
    }
    Object.assign(acts, {
      back: () => p.back(),
      drop: () => S.drop(),
      pick: choose,
      async tab(t) {
        const n = t.dataset.n;
        if (busy) return;
        const was = settings().presetUse.tabs, dir = was.indexOf(n) < was.indexOf(d.current()) ? -1 : 1, same = n === d.current();
        if (!same) await use(n);
        if (!S.alive()) return;
        if (choosing) back(dir);
        else if (!same) {
          tabs();
          S.draw(dir);
        }
      },
      cat(t) {
        const i = +t.dataset.i;
        if (i === S.cat) return;
        const dir = i > S.cat ? 1 : -1;
        S.cat = i;
        S.draw(dir);
      },
      flt(t) {
        flt = +t.dataset.i;
        bd.querySelectorAll(".l3").forEach((e, i) => {
          e.classList.toggle("on", i === flt);
          e.classList.toggle("wh", i === flt);
        });
        list(true);
      },
      async use(t) {
        const n = t.dataset.n;
        clearTimeout(enter2);
        enter2 = -1;
        chosen = n;
        p.$$(".xp").forEach((e) => {
          const y = e.dataset.n === n;
          e.classList.toggle("us", y);
          e.setAttribute("aria-checked", y);
        });
        const at = performance.now();
        while (busy) {
          await new Promise((r) => setTimeout(r, 60));
          if (chosen !== n || !S.alive()) return;
        }
        await use(n);
        if (!S.alive() || !choosing || chosen !== n) return;
        clearTimeout(enter2);
        enter2 = setTimeout(() => {
          if (S.alive() && choosing && chosen === n) back(1);
        }, Math.max(0, 900 - (performance.now() - at)));
      },
      fold(t) {
        const st = S.st();
        if (st.q) return;
        const o = opened(view()), k = t.dataset.k;
        if (!o.delete(k)) o.add(k);
        refill();
      },
      sw(t) {
        const id = t.dataset.id, on = t.getAttribute("aria-checked") !== "true", x = d.live().list.find((y) => y.id === id);
        if (!x) return S.draw();
        if (!on && d.clears(x.p)) {
          S.st().warn = S.st().warn === id ? "" : id;
          refill();
          return;
        }
        flip(id, on);
      },
      off() {
        flip(S.st().warn, false);
      },
      keep() {
        S.st().warn = "";
        refill();
      },
      async undo() {
        const f = undo;
        if (!f || busy) return;
        S.say("");
        if (await S.work(f)) {
          S.fresh = null;
          S.tabs();
          S.draw();
        }
      },
      menu() {
        S.menu([["imp", "导入预设"], ["exp", "导出这套预设"], ["bak", "预设备份"], [], ["native", "打开原版页面"]]);
      },
      imp() {
        S.drop();
        document.getElementById("import_oai_preset")?.click();
      },
      async exp() {
        S.drop();
        await d.flush();
        document.getElementById("export_oai_preset")?.click();
      },
      async native() {
        S.drop();
        await d.flush();
        if (!openNative("#ai-config-button", () => S.changed())) toast("没有找到原版页面。", "warning");
      },
      bak() {
        S.drop();
        S.backups();
      },
      params() {
        const el = p.sheet("生成参数", d.params().map((x) => `<div class="pm"><div><span>${x.name}</span><input type="number" inputmode="decimal" data-k="${x.k}" min="${x.min}" max="${x.max}" step="${x.step}" value="${x.v}" aria-label="${x.name}"></div><input type="range" data-k="${x.k}" min="${x.min}" max="${x.max}" step="${x.step}" value="${x.v}" aria-label="${x.name}"></div>`).join("") + '<button class="ok" data-a="_hide">完成</button>', {}, () => S.draw());
        el.addEventListener("input", (e) => {
          if (e.target.type === "range") e.target.closest(".pm").querySelector("[type=number]").value = e.target.value;
        });
        el.addEventListener("change", (e) => {
          const t = e.target;
          if (!t.dataset.k || t.value === "" || !Number.isFinite(+t.value)) return;
          const n = Math.min(+t.max, Math.max(+t.min, +t.value));
          d.setParam(t.dataset.k, n, S.fail);
          t.closest(".pm").querySelectorAll("input").forEach((x) => {
            x.value = n;
          });
        });
      }
    });
    S.backups = () => {
      const m = d.memo(), t = (b) => [b.ver && "v" + b.ver, b.why].filter(Boolean).join("　");
      p.sheet("预设备份", `<div class="p4">${m.backups.map((b, i) => `<button class="p6" data-a="b" data-i="${i}"><b>${when(b.at)}</b><em>${esc(t(b))}</em></button>`).join("") || '<p class="note">改动之前会在这里留一份备份。</p>'}</div>`, {
        async b(e) {
          const b = m.backups[+e.dataset.i];
          if (!await p.ask("恢复这份备份", `${when(b.at)}　${t(b)}。现在的内容也会先备份一份，站点和密钥不变。`, "恢复")) return;
          if (await S.work(() => d.restore(b))) {
            S.fresh = null;
            S.changed();
            S.say("已经恢复");
          }
        }
      });
    };
    edit.use(S);
    looks.use(S);
    stitch.use(S);
    update.use(S);
    p.back = () => {
      if (ov.innerHTML) S.drop();
      else if (choosing) back(-1);
      else p.close();
    };
    p.actions(acts, zw);
    tabs();
    S.draw();
    if (pick === true) choose();
    beat = setInterval(() => {
      if (!S.alive() || p.host.style.display === "none" || busy || choosing || p.layer || p.$(".xo")) return;
      if (d.pulse() !== seen) {
        const first = !seen;
        seen = d.pulse();
        if (!first) {
          tabs();
          S.draw();
        }
      }
    }, 1200);
    seen = d.pulse();
  }
  let beat, enter;
  return { open };
}
