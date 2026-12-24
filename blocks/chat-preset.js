import { save, toast } from "../core/st.js";
import { esc } from "../core/ui.js";
import { Page, openNative } from "../core/page.js";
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
  p.app.innerHTML = `<div class="qk" lang="zh-CN"><div class="ve" ${B} aria-label="收起" data-a="hide"></div><div class="pn"><div class="hd"></div><div class="md"><div class="rl"></div><div class="ls"></div><div class="pk"></div></div></div></div>`;
  keys(p);
  const $ = (s) => p.$(s), box = $(".qk"), pn = $(".pn"), ls = $(".ls");
  let query = "", finding = false, picking = false, group = null, sign = "", G = [], busy = false;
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
  const row = (x) => {
    const t = d.tokens(x.id), n = esc(x.p.name || "未命名条目"), can = d.canToggle(x.p);
    return `<div class="r${x.on ? "" : " f"}"${can ? ` role="switch" tabindex="0" aria-checked="${x.on}" data-a="sw" data-i="${esc(x.id)}"` : ""}><div><b>${n}</b>${t ? `<small>${t.toLocaleString("en-US")} token</small>` : ""}</div>${can ? '<i class="sw"></i>' : ""}</div>`;
  };
  function list(fresh) {
    const q = query.toLowerCase(), y = ls.scrollTop;
    const html = q ? G.map((s) => {
      const a = s.items.filter((x) => String(x.p.name || "").toLowerCase().includes(q));
      return a.length ? `<div class="q">${esc(s.name)}</div>` + a.map(row).join("") : "";
    }).join("") || '<div class="n">没有找到条目</div>' : (G.find((x) => x.g === group)?.items || []).map(row).join("") || '<div class="n">这套预设里还没有条目</div>';
    ls.innerHTML = `<div class="${fresh ? "fd" : ""}">${html}</div>`;
    ls.scrollTop = fresh ? 0 : y;
    ls.classList.toggle("a", !q && G[0]?.g === group);
  }
  function count() {
    const i = G.findIndex((x) => x.g === group), q = !!query, bl = $(".bl");
    p.$$(".g").forEach((e, k) => {
      e.classList.toggle("on", k === i && !q);
      e.setAttribute("aria-pressed", k === i && !q);
      e.querySelector("small").textContent = `${G[k].items.filter((x) => x.on).length} / ${G[k].items.length}`;
    });
    bl.style.transform = `translateY(${Math.max(0, i) * 42}px)`;
    bl.style.opacity = q || !G.length ? 0 : 1;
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
    return JSON.stringify([l.name, l.list.map((x) => [x.id, x.on, x.g, x.p.name, d.tokens(x.id)])]);
  };
  let shown = "";
  function draw(fresh) {
    const now = d.current();
    if (now !== shown) {
      group = null;
      shown = now;
      fresh = true;
    }
    groups();
    sign = mark();
    const rl = $(".rl"), y = rl.scrollTop;
    rl.innerHTML = '<i class="bl"></i>' + G.map((x, i) => `<div class="g" ${B} data-a="group" data-g="${i}"><b>${esc(x.name)}</b><small></small></div>`).join("");
    rl.scrollTop = y;
    list(fresh);
    count();
    if (fresh) rl.querySelector(".on")?.scrollIntoView({ block: "nearest" });
  }
  const page = (pick) => {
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
      t.classList.toggle("f", !on);
      for (const s of G) for (const e of s.items) if (e.id === id) e.on = on;
      count();
      sign = mark();
      changed();
    }
  });
  $(".hd").addEventListener("input", (e) => {
    query = e.target.value.trim();
    list(true);
    count();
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
