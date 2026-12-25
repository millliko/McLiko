import { h, esc } from "../core/ui.js";
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export function ask(p, o) {
  const el = h(`<div class="vl"><div class="mo" role="dialog" aria-label="口令"><button class="x" data-a="q" aria-label="关闭"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 5 14 14M19 5 5 19"/></svg></button><div class="cd">${o.disc}<div class="cv"></div><div class="wh"><span>${o.seal}</span></div></div><div class="t">${esc(o.name)}<span class="tg">测试中</span></div><small lang="ja">ひみつ</small><div class="fm"><input type="password" aria-label="口令" placeholder="口令" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done"><div class="er" role="alert"></div><button class="ok" data-a="g">确定</button></div></div></div>`);
  const st = document.createElement("style");
  st.textContent = CSS;
  el.prepend(st);
  p.app.append(el);
  const $ = (s) => el.querySelector(s), input = $("input");
  let busy = false, gone = false;
  const shut = () => {
    if (gone) return;
    gone = true;
    input.blur();
    el.classList.remove("o");
    setTimeout(() => el.remove(), 460);
  };
  async function go() {
    if (busy || gone) return;
    const w = input.value.trim();
    if (!w) {
      $(".er").textContent = "口令不正确";
      return;
    }
    busy = true;
    $(".ok").textContent = "正在打开";
    await wait(60);
    let ok = false, bad = "口令不正确";
    try {
      ok = await o.open(w);
    } catch (e) {
      console.error("[McLiko]", e);
      bad = "没有打开，再试一次";
    }
    busy = false;
    if (gone) return;
    if (!ok) {
      $(".ok").textContent = "确定";
      $(".er").textContent = bad;
      return;
    }
    input.blur();
    input.value = "";
    const r = o.done();
    if (r.cover) {
      const i = new Image();
      i.src = r.cover;
      i.alt = "";
      await i.decode().catch(() => {
      });
      $(".cv").replaceChildren(i);
    }
    if (r.html) $(".cv").innerHTML = r.html;
    el.classList.add("ok1");
    await wait(1300);
    r.go?.();
    shut();
  }
  p.actions({ q: shut, g: go }, el);
  el.addEventListener("click", (e) => {
    e.stopPropagation();
    if (e.target === el && !busy) shut();
  });
  input.addEventListener("input", () => {
    $(".er").textContent = "";
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.isComposing) {
      e.preventDefault();
      go();
    }
  });
  el.offsetWidth;
  el.classList.add("o");
  input.focus({ preventScroll: true });
}
const CSS = `.vl{position:absolute;inset:0;z-index:25;background:rgba(14,14,17,.46);opacity:0;visibility:hidden;transition:opacity .45s ease,visibility .45s}.vl.o{opacity:1;visibility:visible}
.mo{position:absolute;left:50%;top:max(118px,calc(env(safe-area-inset-top) + 92px));width:280px;margin-left:-140px;padding:84px 26px 24px;background:#161618;color:#f2f2f4;border-radius:30px 30px 30px 9px;box-shadow:0 0 0 .5px #3a3a3f;text-align:center;transform:translateY(70px) scale(.8);opacity:0;transition:transform .3s ease-in,opacity .28s}.vl.o .mo{transform:none;opacity:1;transition:transform .62s cubic-bezier(.25,1.6,.45,1),opacity .2s}
.mo .x{position:absolute;right:6px;top:6px;width:44px;height:44px;justify-content:center;color:#8a8a90;z-index:3}.mo .x svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round}
.mo .cd{position:absolute;left:50%;top:-62px;width:128px;height:128px;margin:0 0 0 -64px;border:0;transform:translateY(74px) scale(.72);transition:transform .3s ease-in}.vl.o .mo .cd{transform:none;transition:transform .7s .13s cubic-bezier(.25,1.75,.45,1)}
.mo .cv{left:0;width:128px;height:128px;border-radius:7px;z-index:1;background:#2a2a2d}.mo .ds{width:120px;height:120px;left:4px;bottom:4px;animation:none;transition:left .8s cubic-bezier(.3,1.35,.5,1)}.ok1 .mo .ds{left:58px}
.mo .wh{position:absolute;inset:0;z-index:2;border-radius:7px;background:#f7f6f3;box-shadow:inset 0 0 0 .5px #c9c9ce;transition:opacity .7s .12s}.mo .wh span{position:absolute;right:-17px;top:47px;width:34px;height:34px;padding:8px;border-radius:50%;background:#e4e3df;box-shadow:0 0 0 .5px #b9b8b4;color:#161618;transition:opacity .6s}.app .mo .wh svg{display:block;width:18px;height:18px;stroke:none}.ok1 .mo .wh,.ok1 .mo .wh span{opacity:0}
.mo .cz{width:276px;transform:scale(.4638);transform-origin:0 0;text-align:left;color:#1b1b1d}.mo .cz .st{height:276px;border-radius:15px}
.mo .t{display:flex;justify-content:center;align-items:center;gap:7px;font-size:16px;letter-spacing:1px}.mo .tg{color:#a9a9af;box-shadow:inset 0 0 0 .75px #5c5c62}.mo small{display:block;margin-top:3px;font-size:11px;color:#7f7f86}
.mo .fm{max-height:170px;transition:opacity .5s,max-height 1.1s cubic-bezier(.3,.75,.2,1)}.ok1 .mo .fm{opacity:0;max-height:0;pointer-events:none;overflow:hidden}
.mo input{display:block;width:100%;height:44px;margin-top:18px;border-bottom:.75px solid #4a4a50;color:#fff;text-align:center;font-size:16px;letter-spacing:3px}.mo input::placeholder{color:#7f7f86;font-size:13px;letter-spacing:1px}.mo .er{height:30px;padding-top:7px;font-size:11px;color:#b9b9bf}
.mo .ok{width:100%;height:40px;justify-content:center;background:#f4f4f6;color:#161618;border-radius:20px 20px 20px 6px;font-weight:500;font-size:12.5px}
@media(prefers-reduced-motion:reduce){.mo,.mo .cd,.vl.o .mo,.vl.o .mo .cd{transform:none!important}}`;
