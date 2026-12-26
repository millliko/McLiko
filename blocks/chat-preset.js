import { save, toast } from "../core/st.js";
import { esc } from "../core/ui.js";
import { Page, openNative, growFrom } from "../core/page.js";
import * as d from "../core/presets.js";
import { keys } from "./chat-panel.js";
import { v, B, recents } from "./side.js";
const calm = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
const X = "M6 6l12 12M18 6L6 18", DN = "M6 9.5l6 6 6-6", FIND = "M17 17l4 4M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16";
export async function presetPanel(form, app, { from, changed, gone }) {
  await d.ready();
  const cut = () => Math.round(form.getBoundingClientRect().top), tag = (n) => {
    const y = d.isVar(n);
    return `<em class="${y ? "v" : ""}">${y ? "变量" : "文字"}</em>`;
  };
  const p = await Page.create({ id: "entries", css: ["panel"], label: "预设条目", clear: true, cut, onClose: () => {
    eye.disconnect();
    window.removeEventListener("resize", fit);
    gone();
  } });
  p.app.innerHTML = `<div class="qk" lang="zh-CN"><div class="ve" ${B} aria-label="收起" data-a="hide"></div><div class="pn"><div class="hd"></div><div class="md"><div class="rl"></div><div class="rt"><div class="gt"></div><div class="ls"></div></div><div class="pk"></div></div></div></div>`;
  keys(p);
  const $ = (s) => p.$(s), box = $(".qk"), pn = $(".pn"), ls = $(".ls");
  let query = "", finding = false, picking = false, group = null, sign = "", G = [], busy = false, raf = 0;
  const see = new Set(), rl = $(".rl"), rt = $(".rt"), H = 42;
  function fit() {
    p.fit();
    pn.style.height = Math.min(436, Math.max(180, cut() - 60)) + "px";
    const a = from.getBoundingClientRect(), b = pn.getBoundingClientRect(), w = b.width;
    const l = Math.max(0, a.left - b.left), r = Math.max(0, b.right - a.right);
    pn.style.setProperty("--from", `inset(${b.height - 24}px ${Math.min(r, w - 40)}px 0 ${Math.min(l, w - 40)}px round 12px)`);
  }
  const eye = new ResizeObserver(fit);
  function groups() {
    const { src, list: list2 } = d.live(), out = new Map();
    for (const s of d.sections(list2, (g) => d.groupName(src, g))) {
      if (!out.has(s.g)) out.set(s.g, { g: s.g, name: s.name, items: [] });
      out.get(s.g).items.push(...s.items);
    }
    G = [...out.values()];
    for (const x of G) x.name ||= G.length > 1 ? "不在分组里" : "全部";
    const want = group ?? d.memo().at ?? null;
    group = (G.find((x) => x.g === want) || G[0])?.g ?? "";
  }
  function edge() {
    const bl = $(".bl");
    if (!bl) return;
    const off = !!query || !G.length, y = bl.getBoundingClientRect().top - rl.getBoundingClientRect().top, z = rl.clientHeight - y - H, c = (n) => off ? 20 : n >= 0 ? Math.min(20, n) : n <= -H ? 20 : 0;
    rt.style.borderTopLeftRadius = c(y) + "px";
    rt.style.borderBottomLeftRadius = c(z) + "px";
    bl.style.setProperty("--a", Math.max(0.5, Math.min(13, y)) + "px");
    bl.style.setProperty("--b", Math.max(0.5, Math.min(13, z)) + "px");
  }
  const follow = () => {
    const t = performance.now();
    cancelAnimationFrame(raf);
    const f = () => {
      edge();
      if (!p.gone && performance.now() - t < 700) raf = requestAnimationFrame(f);
    };
    f();
  };
  rl.addEventListener("scroll", edge, { passive: true });
  function bring(now) {
    const i = G.findIndex((x) => x.g === group);
    if (i < 0) return;
    const top = i * H, s = rl.scrollTop, h = rl.clientHeight, to = top - H / 2 < s ? top - H / 2 : top + H * 1.5 > s + h ? top + H * 1.5 - h : s;
    if (to !== s) rl.scrollTo({ top: Math.max(0, to), behavior: now || calm() ? "auto" : "smooth" });
  }
  const text = (x) => x.p.marker || !x.p.content ? d.sourceOf(x.id) || x.p.marker ? "由酒馆自动填入" : "没有内容" : esc(x.p.content);
  const inside = (x) => `<div class="ct"><div class="tx">${text(x)}</div><span class="ed" ${B} data-a="edit" data-i="${esc(x.id)}">编辑</span></div>`;
  const row = (x) => {
    const t = d.tokens(x), n = esc(x.p.name || "未命名条目"), o = see.has(x.id), i = `data-i="${esc(x.id)}"`;
    return `<div class="it${x.on ? "" : " f"}${o ? " o" : ""}" ${i}><div class="r"><div class="rn" ${B} data-a="see" ${i} aria-expanded="${o}"><b>${n}</b><small>${t ? t.toLocaleString("en-US") + " token" : ""}</small></div>${d.canToggle(x.p) ? `<span class="sw" role="switch" tabindex="0" aria-checked="${x.on}" aria-label="${n}" data-a="sw" ${i}></span>` : ""}</div><div class="mo"><div>${o ? inside(x) : ""}</div></div></div>`;
  };
  function list(fresh) {
    const q = query.toLowerCase(), y = ls.scrollTop;
    const html = q ? G.map((s) => {
      const a = s.items.filter((x) => String(x.p.name || "").toLowerCase().includes(q));
      return a.length ? `<div class="q">${esc(s.name)}</div>` + a.map(row).join("") : "";
    }).join("") || '<div class="n">没有找到条目</div>' : (G.find((x) => x.g === group)?.items || []).map(row).join("") || '<div class="n">这套预设里还没有条目</div>';
    ls.innerHTML = `<div class="${fresh ? "fd" : ""}">${html}</div>`;
    ls.scrollTop = fresh ? 0 : y;
  }
  function count() {
    const i = G.findIndex((x) => x.g === group), q = !!query, bl = $(".bl"), me = G[i], on = d.groupOn(me?.g);
    p.$$(".g").forEach((e, k) => {
      e.classList.toggle("on", k === i && !q);
      e.setAttribute("aria-pressed", k === i && !q);
      e.classList.toggle("x", !d.groupOn(G[k].g));
      e.querySelector("small").textContent = `${G[k].items.filter((x) => x.on).length} / ${G[k].items.length}`;
    });
    bl.style.transform = `translateY(${Math.max(0, i) * 42}px)`;
    bl.style.opacity = q || !G.length ? 0 : 1;
    const gt = $(".gt");
    gt.hidden = q;
    ls.classList.toggle("x", !q && !on);
    if (gt.dataset.g !== me?.g + "|" + me?.name) {
      gt.dataset.g = me?.g + "|" + me?.name;
      gt.innerHTML = `<b>${esc(me?.name || "")}</b>${me?.g ? `<span class="sw" role="switch" tabindex="0" aria-label="整组开关" data-a="gsw"></span>` : ""}`;
    }
    gt.querySelector(".sw")?.setAttribute("aria-checked", on);
  }
  function head() {
    const now = d.current();
    $(".hd").innerHTML = finding ? `<input type="search" placeholder="搜索条目" aria-label="搜索条目" value="${esc(query)}"><u ${B} aria-label="关闭搜索" data-a="find">${v(X, 15)}</u>` : `<div class="nm${picking ? " o" : ""}" ${B} data-a="names" aria-expanded="${picking}"><b>${esc(now)}</b>${tag(now)}${v(DN)}</div><u ${B} aria-label="搜索" data-a="find">${v(FIND, 14)}</u><span ${B} data-a="full">管理</span>`;
    const pk = $(".pk");
    pk.classList.toggle("o", picking);
    pk.inert = !picking;
    if (picking) pk.innerHTML = recents().map((n) => `<div class="o1${n === now ? " on" : ""}" ${B} data-a="use" data-n="${esc(n)}"><b>${esc(n)}</b>${tag(n)}</div>`).join("") + `<div class="o1 al" ${B} data-a="all">全部预设</div>`;
  }
  const mark = () => {
    const l = d.live();
    return JSON.stringify([l.name, l.list.map((x) => [x.id, x.on, x.g, x.p.name, x.p.content, d.groupOn(x.g)])]);
  };
  const tok = () => {
    const m = new Map(d.live().list.map((x) => [x.id, x]));
    for (const e of ls.querySelectorAll(".it")) {
      const x = m.get(e.dataset.i), t = x && d.tokens(x);
      if (x) e.querySelector("small").textContent = t ? t.toLocaleString("en-US") + " token" : "";
    }
  };
  const weigh = () => {
    const n = d.current();
    d.weigh(tok, () => !p.gone && p.host.isConnected && d.current() === n).catch(() => {
    });
  };
  let shown = "";
  function draw(fresh) {
    const now = d.current();
    if (now !== shown) {
      group = null;
      shown = now;
      fresh = true;
      see.clear();
    }
    groups();
    sign = mark();
    const y = rl.scrollTop;
    rl.innerHTML = '<i class="bl"></i>' + G.map((x, i) => `<div class="g" ${B} data-a="group" data-g="${i}"><b>${esc(x.name)}</b><small></small></div>`).join("");
    rl.scrollTop = y;
    list(fresh);
    count();
    if (fresh) bring(true);
    follow();
    weigh();
  }
  const page = (pick) => {
    p.gone = true;
    p.close();
    const x = app.api("preset");
    if (x?.open) return x.open(pick);
    openNative("#ai-config-button");
  };
  p.hide = () => {
    if (p.gone) return;
    p.gone = true;
    fit();
    box.classList.remove("op");
    from.classList.remove("on");
    setTimeout(() => p.close(), calm() ? 0 : 760);
  };
  p.back = () => {
    if (picking) {
      picking = false;
      head();
    } else p.hide();
  };
  p.actions({
    hide: () => p.hide(),
    full: () => page(),
    all: () => page(true),
    names() {
      picking = !picking;
      head();
    },
    find() {
      finding = !finding;
      picking = false;
      const had = query;
      query = "";
      head();
      if (had) {
        list(true);
        count();
        follow();
      }
      if (finding) $(".hd input").focus({ preventScroll: true });
    },
    group(t) {
      group = G[+t.dataset.g].g;
      const m = d.memo();
      if (m.at !== group) {
        m.at = group;
        save();
      }
      query = "";
      if (finding) {
        finding = false;
        head();
      }
      list(true);
      count();
      bring();
      follow();
    },
    async use(t) {
      if (busy) return;
      busy = true;
      try {
        await d.flush();
        await d.select(t.dataset.n);
        picking = false;
      } finally {
        busy = false;
        if (!p.gone) {
          head();
          draw(true);
        }
        changed();
      }
    },
    see(t) {
      const id = t.dataset.i, x = d.live().list.find((e) => e.id === id), it = t.closest(".it"), box2 = it.querySelector(".mo>div");
      if (!x) return draw();
      const on = !see.delete(id) && !!see.add(id);
      if (on) box2.innerHTML = inside(x);
      void box2.offsetWidth;
      it.classList.toggle("o", on);
      t.setAttribute("aria-expanded", on);
      if (!on) setTimeout(() => {
        if (!it.classList.contains("o")) box2.innerHTML = "";
      }, 650);
    },
    edit(t) {
      const x = app.api("preset");
      if (!x?.open) return page();
      growFrom(t.closest(".it"), 15);
      return x.open({ edit: t.dataset.i, onClose() {
        if (!p.gone) {
          draw();
          changed();
        }
      } });
    },
    async gsw(t) {
      const g = group;
      if (!g || busy) return;
      busy = true;
      const on = !d.groupOn(g);
      t.setAttribute("aria-checked", on);
      ls.classList.toggle("x", !on);
      try {
        await d.groupSet(g, on, () => {
          toast("这一步没有存成功。", "error");
          if (!p.gone) draw();
        });
      } catch (e) {
        console.error("[McLiko]", e);
        toast("这一步没有存成功。", "error");
      } finally {
        busy = false;
      }
      if (p.gone) return;
      count();
      sign = mark();
      changed();
    },
    sw(t) {
      const id = t.dataset.i, x = d.live().list.find((e) => e.id === id);
      if (!x) {
        draw();
        return;
      }
      const on = !x.on;
      d.toggle(id, on, () => {
        toast("这一步没有存成功。", "error");
        if (!p.gone) draw();
      });
      t.setAttribute("aria-checked", on);
      t.closest(".it").classList.toggle("f", !on);
      for (const s of G) for (const e of s.items) if (e.id === id) e.on = on;
      count();
      tok();
      sign = mark();
      changed();
    }
  });
  $(".hd").addEventListener("input", (e) => {
    query = e.target.value.trim();
    list(true);
    count();
    follow();
  });
  head();
  draw(true);
  fit();
  eye.observe(form);
  window.addEventListener("resize", fit);
  void pn.offsetWidth;
  box.classList.add("op");
  p.refresh = () => {
    if (p.gone || busy) return;
    if (shown !== d.current()) {
      head();
      draw(true);
    } else if (mark() !== sign) draw();
  };
  return p;
}
