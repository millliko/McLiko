import { ctx, who, toast } from "../core/st.js";
import { esc } from "../core/ui.js";
import { Page, openNative } from "../core/page.js";
import { v, I } from "../core/decor.js";
import * as chats from "../core/chats.js";
export const tint = (p) => p.app.classList.toggle("wh", document.documentElement.classList.contains("mcliko-wh"));
const B = 'role="button" tabindex="0"';
export const keys = (p) => p.app.addEventListener("keydown", (e) => {
  if ((e.key === "Enter" || e.key === " ") && e.target.matches("[role=button],[role=switch],[role=tab]") && e.target.tagName !== "BUTTON") {
    e.preventDefault();
    e.target.click();
  }
});
export async function rise(id, label, html, o = {}) {
  const p = await Page.create({ id, css: ["chat", ...o.css || []], label, clear: true, z: o.z || 3500, cut: o.cut, onClose: o.onClose });
  p.app.innerHTML = `<div class="hd" data-a="hide"></div><section class="hs${o.cls ? " " + o.cls : ""}"><div class="hg"></div>${html}</section>`;
  tint(p);
  keys(p);
  const s = p.$(".hs");
  p.hide = () => {
    if (p.gone) return;
    p.gone = true;
    p.app.classList.add("hc");
    setTimeout(() => p.close(), matchMedia("(prefers-reduced-motion:reduce)").matches ? 0 : 520);
  };
  p.back = p.hide;
  p.tall = () => {
    s.style.maxHeight = Math.max(160, Math.min(o.max || 1e4, (o.cut ? o.cut() : window.innerHeight) - (o.top || 110))) + "px";
  };
  p.tall();
  window.addEventListener("resize", p.tall);
  const close = p.onClose;
  p.onClose = () => {
    window.removeEventListener("resize", p.tall);
    close?.();
  };
  return p;
}
export const chatRow = (f, now) => `<div class="cr${f.file === now ? " on" : ""}" ${B} data-a="go" data-f="${esc(f.file)}"><div class="l"><b class="cut">${esc(f.file)}</b><small>${chats.date(f.at)}</small></div><p>${esc(f.text) || "暂无正文"}</p><small>${f.count ? `第${f.count - 1}話` : "空白"}${f.file === now ? "　正在看" : ""}</small></div>`;
export async function chatList() {
  const key = who(), now = ctx().getCurrentChatId();
  const p = await rise("chats", "其他对话", `<div class="ht"><div><div class="hn">ほかの話</div><div class="hj">这个${key.startsWith("group:") ? "群聊" : "角色"}的对话</div></div><div class="ha"><div ${B} data-a="fresh" aria-label="开新对话">${v(15, 1.6, I.plus)}</div></div></div><div class="hl"><div class="no">正在读取</div></div>`, { max: 480 });
  p.actions({
    hide: () => p.hide(),
    async go(t) {
      if (await chats.open(t.dataset.f)) p.hide();
    },
    async fresh() {
      if (await chats.fresh()) p.hide();
    }
  });
  try {
    const a = await chats.list(key);
    p.$(".hl").innerHTML = a.map((f) => chatRow(f, now)).join("") || '<div class="no">还没有对话</div>';
  } catch (e) {
    console.warn("[McLiko]", e);
    p.$(".hl").innerHTML = '<div class="no">没有读到，关掉再点一次试试</div>';
  }
}
export async function presetPanel(form, app, { changed, gone }) {
  const d = await import("../core/presets.js");
  await d.ready();
  const cut = () => Math.round(form.getBoundingClientRect().top);
  let only = false, query = "", names = false;
  const folded = new Set(), stay = new Set();
  const p = await rise("entries", "预设条目", `<div class="ht"><div><div class="hn" ${B} data-a="names"><span class="cut"></span>${v(9, 2.2, I.down)}</div><div class="hj">プリセット　预设</div></div><div class="ha"><div ${B} data-a="find" aria-label="搜索条目">${v(15, 1.6, I.find)}</div><div ${B} data-a="full" aria-label="打开完整预设页">${v(15, 1.6, I.out)}</div></div></div><label class="hf" hidden><input type="search" placeholder="搜索条目" aria-label="搜索条目"></label><div class="hb"><div class="on" ${B} data-a="all">全部</div><div ${B} data-a="only">开着的</div><span></span></div><div class="hl"></div>`, { max: 400, cut, onClose: () => {
    eye.disconnect();
    gone();
  } });
  const eye = new ResizeObserver(() => {
    p.fit();
    p.tall();
  });
  eye.observe(form);
  const box = p.$(".hl"), input = p.$(".hf input"), fail = () => toast("这一步没有存成功。", "error");
  let sign = "";
  function draw(force) {
    const { name, src, list } = d.live();
    const k = JSON.stringify([name, names, only, query, [...folded], names ? d.names() : list.map((x) => [x.id, x.on, x.g, x.p.name, d.tokens(x.id)])]);
    if (!force && k === sign) return;
    sign = k;
    p.$(".hn span").textContent = name;
    p.$(".hb").hidden = names;
    p.app.classList.toggle("pick", names);
    const y = box.scrollTop, on = list.filter((x) => x.on).length;
    p.$(".hb span").innerHTML = `开着 <b>${on}</b> / ${list.length}`;
    if (names) box.innerHTML = d.names().map((n) => `<div class="hr pk${n === name ? " on" : ""}" ${B} data-a="use" data-n="${esc(n)}"><p>${esc(n)}</p>${n === name ? "<small>正在用</small>" : ""}</div>`).join("");
    else {
      const q = query.toLowerCase(), hit = (x) => (!only || x.on || stay.has(x.id)) && (!q || String(x.p.name || "").toLowerCase().includes(q));
      box.innerHTML = d.sections(list, (g) => d.groupName(src, g)).map((s, i) => {
        const a = s.items.filter(hit);
        if (!a.length) return "";
        const id = (s.g || "_") + i, shut = folded.has(id) && !q;
        return (s.name ? `<div class="hq${shut ? " sh" : ""}" ${B} data-a="fold" data-g="${esc(id)}" aria-expanded="${!shut}">${v(9, 2.2, I.down)}<b class="cut">${esc(s.name)}</b><span>${s.items.filter((x) => x.on).length} / ${s.items.length}</span></div>` : "") + (shut ? "" : a.map((x) => {
          const t = d.tokens(x.id), can = d.canToggle(x.p);
          return `<div class="hr${x.on ? "" : " no"}"><p>${esc(x.p.name || "未命名条目")}</p>${t ? `<small>${t.toLocaleString("en-US")}</small>` : ""}${can ? `<div class="hw" role="switch" tabindex="0" aria-checked="${x.on}" aria-label="${esc(x.p.name || "未命名条目")}" data-a="sw" data-i="${esc(x.id)}"><i></i></div>` : ""}</div>`;
        }).join(""));
      }).join("") || `<div class="no">${q ? "没有找到" : "没有开着的条目"}</div>`;
    }
    box.scrollTop = y;
  }
  const tab = (x) => {
    only = x;
    stay.clear();
    p.$$(".hb div").forEach((e, i) => e.classList.toggle("on", !!i === x));
    draw();
    box.scrollTop = 0;
  };
  p.actions({
    hide: () => p.hide(),
    all: () => tab(false),
    only: () => tab(true),
    names() {
      names = !names;
      draw();
      box.scrollTop = 0;
    },
    find() {
      const f = p.$(".hf");
      f.hidden = !f.hidden;
      if (f.hidden) {
        query = input.value = "";
        draw();
      } else {
        if (names) {
          names = false;
          draw();
        }
        input.focus();
      }
    },
    fold(t) {
      const g = t.dataset.g;
      if (!folded.delete(g)) folded.add(g);
      draw();
    },
    full() {
      p.close();
      const x = app.api("preset");
      if (x?.open) x.open();
      else openNative("#ai-config-button");
    },
    async use(t) {
      t.classList.add("on");
      try {
        await d.select(t.dataset.n);
      } finally {
        names = false;
        draw(true);
        box.scrollTop = 0;
        changed();
      }
    },
    sw(t) {
      const id = t.dataset.i, x = d.live().list.find((e) => e.id === id);
      if (!x) return;
      const on = !x.on;
      stay.add(id);
      d.toggle(id, on, () => {
        fail();
        draw(true);
      });
      t.setAttribute("aria-checked", on);
      t.closest(".hr").classList.toggle("no", !on);
      const l = d.live();
      p.$(".hb span b").textContent = l.list.filter((e) => e.on).length;
      d.sections(l.list, (g) => d.groupName(l.src, g)).forEach((s, i) => {
        const e = [...box.querySelectorAll(".hq")].find((q) => q.dataset.g === (s.g || "_") + i);
        if (e) e.querySelector("span").textContent = `${s.items.filter((z) => z.on).length} / ${s.items.length}`;
      });
      sign = JSON.stringify([l.name, names, only, query, [...folded], l.list.map((z) => [z.id, z.on, z.g, z.p.name, d.tokens(z.id)])]);
      changed();
    }
  });
  input.addEventListener("input", () => {
    query = input.value.trim();
    draw();
    box.scrollTop = 0;
  });
  draw(true);
  p.refresh = () => {
    if (!p.gone) draw();
  };
  return p;
}
