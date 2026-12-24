import { ctx, who } from "../core/st.js";
import { esc } from "../core/ui.js";
import { Page } from "../core/page.js";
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
