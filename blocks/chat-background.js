import { ctx, toast } from "../core/st.js";
import { esc } from "../core/ui.js";
import { Page, growFrom, tall } from "../core/page.js";
import * as bg from "../core/backgrounds.js";
import { keys } from "./chat-panel.js";
import { v, B } from "./side.js";
export async function openBackground({ picked, all, gone }) {
  await bg.ready();
  const list = await bg.recent(), form = document.getElementById("send_form");
  const p = await Page.create({ id: "chat-background", css: ["background"], label: "更换背景", clear: true, onClose: gone });
  p.app.innerHTML = `<div class="cb9" lang="zh-CN"><div class="hd" data-a="hide"></div><div class="pn"><div class="st"></div><div class="ft"><div role="switch" tabindex="0" data-a="lock"><i class="sw"></i>锁定到聊天</div>${all ? `<span ${B} data-a="all">全部背景</span>` : ""}</div></div></div>`;
  keys(p);
  const box = p.$(".pn"), strip = p.$(".st");
  const at = () => p.app.style.setProperty("--b", Math.max(10, tall() - (form?.getBoundingClientRect().top ?? tall() - 64) + 10) + "px");
  const src = (f) => bg.own(f) ? f : bg.thumb(f);
  const draw = () => {
    const c = bg.current();
    strip.innerHTML = list.map((f) => `<div class="bg${f === c ? " on" : ""}" ${B} data-a="pick" data-f="${esc(f)}" aria-label="${esc(f)}" aria-pressed="${f === c}"><img alt="" loading="lazy" decoding="async" src="${esc(src(f))}"></div>`).join("") + `<div class="ad" ${B} data-a="add" aria-label="添加">${v("M12 6v12M6 12h12", 12)}</div>`;
    state();
  };
  const state = () => {
    p.$("[data-a=lock]").setAttribute("aria-checked", !!bg.locked());
    const c = bg.current();
    for (const e of p.$$(".bg")) {
      const on = e.dataset.f === c;
      e.classList.toggle("on", on);
      e.setAttribute("aria-pressed", on);
    }
  };
  const off = () => {
    window.removeEventListener("resize", at);
  };
  p.hide = () => {
    if (p.gone) return;
    p.gone = true;
    off();
    box.classList.remove("o");
    p.host.style.pointerEvents = "none";
    setTimeout(() => p.close(), matchMedia("(prefers-reduced-motion:reduce)").matches ? 0 : 700);
  };
  p.back = p.hide;
  const close = p.onClose;
  p.onClose = () => {
    off();
    close?.();
  };
  window.addEventListener("resize", at);
  at();
  draw();
  const chat = ctx().getCurrentChatId(), same = () => ctx().getCurrentChatId() === chat;
  p.actions({
    hide: () => p.hide(),
    pick(t) {
      if (!same()) return p.hide();
      bg.pick(t.dataset.f);
      state();
      picked();
    },
    async lock() {
      if (!same()) return p.hide();
      await bg.lock(!bg.locked());
      state();
      picked(true);
    },
    add() {
      const i = document.createElement("input");
      i.type = "file";
      i.accept = "image/*";
      i.addEventListener("change", async () => {
        if (!i.files.length) return;
        try {
          const f = await bg.add([...i.files]);
          if (!f) return;
          picked();
          if (p.gone) return;
          list.splice(0, list.length, f, ...list.filter((x) => x !== f));
          draw();
          strip.scrollLeft = 0;
        } catch (e) {
          console.error("[McLiko]", e);
          toast("背景没有传上去，再试一次。", "error");
        }
      });
      i.click();
    },
    async all(t) {
      growFrom(t, 12);
      await all();
      p.close();
    }
  });
  void box.offsetWidth;
  box.classList.add("o");
  return p;
}
