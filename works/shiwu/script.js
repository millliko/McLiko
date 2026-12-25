export default function(mcl) {
  const { window, eventOn, tavern_events } = mcl;
  (() => {
    "use strict";
    const W = window.parent && window.parent !== window ? window.parent : window;
    const D = W.document;
    const KEY = "lf_companion_v1";
    const TAG = "lf-cmp";
    if (W.__lfCmp && typeof W.__lfCmp.stop === "function") {
      try {
        W.__lfCmp.stop();
      } catch (e) {
      }
    }
    const st = (() => {
      try {
        return JSON.parse(W.localStorage.getItem(KEY)) || {};
      } catch (e) {
        return {};
      }
    })();
    if (!st.mode) st.mode = "auto";
    if (!st.since) st.since = Date.now();
    const save = () => {
      try {
        W.localStorage.setItem(KEY, JSON.stringify(st));
      } catch (e) {
      }
    };
    save();
    let active = false, bgLight = false, bgKnown = false;
    const timers = new Set(), obs = new Set(), offs = [];
    const later = (fn, ms) => {
      const t = W.setTimeout(() => {
        timers.delete(t);
        fn();
      }, ms);
      timers.add(t);
      return t;
    };
    const every = (fn, ms) => {
      const t = W.setInterval(fn, ms);
      timers.add(t);
      return t;
    };
    const on = (el, ev, fn, opt) => {
      el.addEventListener(ev, fn, opt);
      offs.push(() => el.removeEventListener(ev, fn, opt));
    };
    const $ = (s, r = D) => r.querySelector(s);
    const $$ = (s, r = D) => Array.from(r.querySelectorAll(s));
    const themeOn = () => W.getComputedStyle(D.documentElement).getPropertyValue("--lf-zone").trim() !== "";
    const CSS = `
#${TAG}-even{position:fixed;left:0;top:0;z-index:1;pointer-events:none;opacity:0;
  background-repeat:no-repeat;background-position:center;filter:blur(26px);transform:scale(1.12);
  transition:opacity .9s ease}
#${TAG}-even.on{opacity:1}
#${TAG}-btn{position:absolute;right:10px;top:35px;z-index:60;width:20px;height:20px;border-radius:50%;
  display:flex;align-items:center;justify-content:center;cursor:pointer;-webkit-tap-highlight-color:transparent;
  -webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:manipulation;
  color:rgba(255,255,255,.82);transition:color .4s ease}
#${TAG}-btn i{display:block;width:13px;height:13px;border-radius:50%;border:1px solid currentColor;box-sizing:border-box;
  background:linear-gradient(90deg,currentColor 50%,transparent 50%);transition:transform .45s ease}
#${TAG}-btn.ink i{transform:rotate(180deg)}
#${TAG}-btn::after{content:"";position:absolute;inset:0;border-radius:50%;border:.5px dashed currentColor;opacity:0;transition:opacity .4s ease}
#${TAG}-btn.auto::after{opacity:.7}
html.lf-light #${TAG}-btn{color:#2a3b40}
html body #form_sheld #send_form #nonQRFormItems #send_textarea{padding-right:36px !important}
html.${TAG}-swap body *{transition:color .45s ease,background-color .45s ease,border-color .45s ease !important}

/* 欢迎页 */
.welcomePanel.${TAG}-on{background:transparent !important;border:0 !important;box-shadow:none !important;
  -webkit-backdrop-filter:none !important;backdrop-filter:none !important;padding:0 !important;margin:0 !important}
.welcomePanel.${TAG}-on > :not(.${TAG}-lock){display:none !important}
.${TAG}-lock{--i:#fff;--s:rgba(255,255,255,.66);--f:rgba(255,255,255,.5);--card:rgba(255,255,255,.17);--line:rgba(255,255,255,.3);
  --pcard:rgba(255,255,255,.24);--pline:rgba(255,255,255,.5);
  --wg:rgba(255,255,255,.13);--app:rgba(255,255,255,.88);--appi:#364d54;
  position:relative;overflow:hidden;padding:24px 12px 22px;color:var(--i);
  -webkit-user-select:none;user-select:none;-webkit-touch-callout:none;
  font-family:-apple-system,"Hiragino Sans","PingFang SC",sans-serif;-webkit-tap-highlight-color:transparent}
html.lf-light .${TAG}-lock{--i:rgba(38,56,64,.88);--s:rgba(38,56,64,.62);--f:rgba(38,56,64,.45);--card:rgba(255,255,255,.3);--line:rgba(255,255,255,.85);
  --pcard:rgba(255,255,255,.42);--pline:#fff;--wg:rgba(255,255,255,.26);--app:rgba(79,111,124,.86);--appi:#fff}
.${TAG}-lock .rn{position:absolute;top:-80px;width:.5px;height:70px;pointer-events:none;
  background:linear-gradient(transparent,var(--line));animation:${TAG}-fall linear infinite}
@keyframes ${TAG}-fall{to{transform:translateY(1400px)}}
.${TAG}-lock .lb{font-size:10px;letter-spacing:1.3px;color:var(--s)}
.${TAG}-lock .hd{text-align:center;position:relative}
.${TAG}-lock .clk{font-size:52px;font-weight:200;letter-spacing:2px;line-height:1.05;margin-top:4px}
.${TAG}-lock .dte{font-size:11.5px;letter-spacing:1px;color:var(--s)}
.${TAG}-lock .wgs{display:flex;gap:6px;margin-top:16px;position:relative}
.${TAG}-lock .wg{flex:1;min-width:0;border-radius:14px;background:var(--wg);border:.5px solid var(--line);padding:7px 9px}
.${TAG}-lock .wg b{display:block;font-size:13px;font-weight:500;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.${TAG}-lock .bar{display:flex;justify-content:space-between;align-items:center;margin:18px 4px 7px;position:relative}
.${TAG}-lock .bar .t{font-size:11.5px;font-weight:500;letter-spacing:.5px}
.${TAG}-lock .more-all{cursor:pointer}
.${TAG}-lock .list{display:flex;flex-direction:column;gap:6px;position:relative}
.${TAG}-lock .sw{position:relative;border-radius:17px;overflow:hidden}
.${TAG}-lock .act{position:absolute;right:0;top:0;bottom:0;display:flex;gap:6px;align-items:center;padding-right:4px;opacity:0;pointer-events:none;transition:opacity .3s ease}
.${TAG}-lock .sw.show .act{opacity:1;pointer-events:auto}
.${TAG}-lock .act span{width:40px;height:40px;border-radius:13px;display:flex;align-items:center;justify-content:center;
  background:var(--wg);border:.5px solid var(--line);cursor:pointer}
.${TAG}-lock .act span.del{background:rgba(214,120,120,.22);border-color:rgba(240,170,170,.4)}
.${TAG}-lock .act svg{width:15px;height:15px}
.${TAG}-lock .nt{position:relative;border-radius:17px;background:var(--card);border:.5px solid var(--line);padding:9px 11px;
  display:flex;gap:9px;align-items:flex-start;cursor:pointer;transition:transform .35s cubic-bezier(.32,.72,0,1)}
.${TAG}-lock .ap{position:relative;width:24px;height:24px;border-radius:7px;background:var(--app);color:var(--appi);flex:none;display:flex;align-items:center;justify-content:center}
.${TAG}-lock .bdg{position:absolute;top:-5px;right:-6px;min-width:14px;height:14px;padding:0 3.5px;box-sizing:border-box;border-radius:7px;background:var(--app);color:var(--appi);font-size:8.5px;font-weight:600;line-height:14px;text-align:center;box-shadow:0 0 0 1px var(--line)}
.${TAG}-lock .ap svg{width:14px;height:14px}
.${TAG}-lock .bd{flex:1;min-width:0}
.${TAG}-lock .t1{display:flex;justify-content:space-between;align-items:baseline;gap:8px}
.${TAG}-lock .t1 b{font-size:11.5px;font-weight:500;letter-spacing:.4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.${TAG}-lock .t1 b em{font-style:normal;font-size:10px;font-weight:400;color:var(--s);margin-left:4px;transition:opacity .4s ease}
.${TAG}-lock .t1 span{font-size:10px;color:var(--s);flex:none}
.${TAG}-lock .t2{font-size:10.5px;line-height:1.55;color:var(--s);margin-top:2px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;word-break:break-all}
.${TAG}-lock .grp .gh{display:flex;justify-content:space-between;align-items:center;margin:0 4px;max-height:0;opacity:0;overflow:hidden;
  transition:max-height .5s ease,opacity .4s ease,margin .5s ease}
.${TAG}-lock .grp.open .gh{max-height:24px;opacity:1;margin:0 4px 7px}
.${TAG}-lock .grp .gh b{font-size:11.5px;font-weight:500}
.${TAG}-lock .grp .gh span{font-size:10px;padding:2px 8px;border-radius:9px;background:var(--wg);cursor:pointer}
.${TAG}-lock .grp > .sw{transition:box-shadow .5s ease}
/* 叠层：和顶栏通知卡同一种做法，窄窄露出一点（画在外层上，卡片自己会裁掉超出的部分） */
.${TAG}-lock{--stk1:rgba(255,255,255,.12);--stk1l:rgba(255,255,255,.22);--stk2:rgba(255,255,255,.07);--stk2l:rgba(255,255,255,.15)}
html.lf-light .${TAG}-lock{--stk1:rgba(255,255,255,.34);--stk1l:rgba(70,100,114,.14);--stk2:rgba(255,255,255,.22);--stk2l:rgba(70,100,114,.09)}
.${TAG}-lock .grp.two:not(.open) > .sw{box-shadow:0 10.5px 0 -7px var(--stk1),0 10.5px 0 -6.5px var(--stk1l)}
.${TAG}-lock .grp.many:not(.open) > .sw{box-shadow:0 10.5px 0 -7px var(--stk1),0 10.5px 0 -6.5px var(--stk1l),0 21px 0 -14px var(--stk2),0 21px 0 -13.5px var(--stk2l)}
.${TAG}-lock .grp{transition:margin-bottom .5s ease}
.${TAG}-lock .grp.two:not(.open){margin-bottom:4px}
.${TAG}-lock .grp.many:not(.open){margin-bottom:8px}
/* 叠着时显示寄存文案，展开后换成聊天原文 */
.${TAG}-lock .top .t2 .real{display:none}
.${TAG}-lock .grp.open .top .t2 .copy{display:none}
.${TAG}-lock .grp.open .top .t2 .real{display:inline}
.${TAG}-lock .t3{font-size:10.5px;line-height:1.55;color:var(--s);margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.${TAG}-lock .pn{display:inline-block;width:8px;height:8px;margin-right:4px;vertical-align:-.5px}
.${TAG}-lock .pins{display:flex;flex-direction:column;gap:6px;margin-top:14px;position:relative}
.${TAG}-lock .pins:empty{display:none}
.${TAG}-lock .pins > .sw > .nt,.${TAG}-lock .pins .grp > .sw > .nt{background:var(--pcard);border-color:var(--pline);box-shadow:inset 0 .5px 0 var(--pline)}
.${TAG}-lock .act span.pin{color:inherit}
#${TAG}-sb{position:fixed;left:0;top:0;z-index:3005;pointer-events:none;opacity:0;transition:opacity .9s ease;
  background:linear-gradient(180deg,rgba(28,48,58,var(--a,.26)),rgba(28,48,58,0))}
#${TAG}-sb.on{opacity:1}
html body .${TAG}-row.${TAG}-row{background:var(--lf-l1,rgba(255,255,255,.2)) !important;
  border:.5px solid var(--lf-l1-line,rgba(255,255,255,.6)) !important;
  box-shadow:var(--lf-l1-shadow,inset 0 .5px 0 rgba(255,255,255,.7),0 1px 3px rgba(30,50,60,.1)) !important;
  border-radius:12px !important}
.${TAG}-lock .grp.open .top .bd b em{opacity:0}
.${TAG}-lock .grp .wrap{display:grid;grid-template-rows:0fr;transition:grid-template-rows .6s cubic-bezier(.32,.72,0,1)}
.${TAG}-lock .grp.open .wrap{grid-template-rows:1fr}
.${TAG}-lock .grp .inner{overflow:hidden;display:flex;flex-direction:column;gap:6px;padding-top:0;transition:padding-top .6s cubic-bezier(.32,.72,0,1)}
.${TAG}-lock .grp.open .inner{padding-top:6px}
.${TAG}-lock .grp .inner .sw{opacity:0;transform:translateY(-22px) scale(.94);filter:blur(4px);
  transition:opacity .45s ease,transform .6s cubic-bezier(.32,.72,0,1),filter .5s ease}
.${TAG}-lock .grp.open .inner .sw{opacity:1;transform:none;filter:none}
.${TAG}-lock .grp.open .inner .sw:nth-child(2){transition-delay:.06s}
.${TAG}-lock .grp.open .inner .sw:nth-child(n+3){transition-delay:.1s}
.${TAG}-lock .foot{display:flex;justify-content:center;margin-top:20px;position:relative}
.${TAG}-lock .foot span{font-size:10.5px;padding:5px 13px;border-radius:13px;background:var(--wg);border:.5px solid var(--line);letter-spacing:.6px;cursor:pointer}
.${TAG}-lock .empty{font-size:10.5px;color:var(--f);text-align:center;padding:14px 0}
`;
    const ICON = {
      umb: '<svg viewBox="0 0 12 12"><path d="M6 1.2a4.8 4.8 0 014.8 4.8H1.2A4.8 4.8 0 016 1.2z" fill="currentColor"/><path d="M6 6v3.6a1 1 0 01-2 0" fill="none" stroke="currentColor" stroke-width=".9" stroke-linecap="round"/></svg>',
      edit: '<svg viewBox="0 0 16 16"><path d="M3 13l.6-2.7L10.8 3a1.3 1.3 0 011.9 0l.3.3a1.3 1.3 0 010 1.9L5.7 12.4z" fill="none" stroke="currentColor" stroke-width="1" stroke-linejoin="round"/></svg>',
      pin: '<svg viewBox="0 0 16 16"><path d="M5.6 2.5h4.8l-.8 4 2.1 2.2H4.3l2.1-2.2z M8 8.7v4.8" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      pn: '<svg class="pn" viewBox="0 0 10 10"><path d="M3.2 1h3.6l-.6 3 1.6 1.6H2.2L3.8 4z" fill="currentColor"/><path d="M5 5.6V9" stroke="currentColor" stroke-width=".8" stroke-linecap="round"/></svg>',
      del: '<svg viewBox="0 0 16 16"><path d="M3.5 4.5h9M6.5 4.5V3h3v1.5M4.6 4.5l.6 8.5h5.6l.6-8.5" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    };
    const want = () => st.mode === "auto" ? bgKnown && bgLight ? "ink" : "white" : st.mode;
    function applyMode(animate) {
      if (!active) return;
      const root = D.documentElement;
      const ink = want() === "ink";
      if (ink === root.classList.contains("lf-light")) {
        refreshBtn();
        return;
      }
      if (animate) {
        root.classList.add(`${TAG}-swap`);
        later(() => root.classList.remove(`${TAG}-swap`), 600);
      }
      root.classList.toggle("lf-light", ink);
      refreshBtn();
      paintEven();
    }
    function refreshBtn() {
      const b = D.getElementById(`${TAG}-btn`);
      if (!b) return;
      b.classList.toggle("auto", st.mode === "auto");
      b.classList.toggle("ink", want() === "ink");
      b.title = { white: "白字", ink: "深字", auto: "自动" }[st.mode] + "（点一下切换）";
    }
    function mountBtn() {
      const host = $("#nonQRFormItems");
      if (!host || D.getElementById(`${TAG}-btn`)) return;
      const b = D.createElement("div");
      b.id = `${TAG}-btn`;
      b.innerHTML = "<i></i>";
      b.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        st.mode = { white: "ink", ink: "auto", auto: "white" }[st.mode] || "white";
        save();
        applyMode(true);
        refreshBtn();
      });
      host.appendChild(b);
      refreshBtn();
    }
    let lum = null, lw = 0, lh = 0, bgSig = "";
    function bgUrl() {
      for (const id of ["bg_custom", "bg1"]) {
        const el = D.getElementById(id);
        if (!el) continue;
        const cs = W.getComputedStyle(el);
        if (cs.display === "none" || cs.visibility === "hidden" || +cs.opacity === 0) continue;
        const m = /url\(["']?(.*?)["']?\)/.exec(cs.backgroundImage || "");
        if (m && m[1]) return m[1];
      }
      return "";
    }
    function analyze() {
      if (!active) return;
      const url = bgUrl();
      const vw = W.innerWidth, vh = W.innerHeight;
      const sig = url + "|" + vw + "x" + vh;
      if (sig === bgSig) return;
      bgSig = sig;
      if (!url) {
        lum = null;
        bgKnown = false;
        applyMode(true);
        paintEven();
        return;
      }
      const img = new W.Image();
      try {
        if (new W.URL(url, W.location.href).origin !== W.location.origin) img.crossOrigin = "anonymous";
      } catch (e) {
      }
      img.onload = () => {
        if (!active) return;
        try {
          lw = 24;
          lh = Math.max(24, Math.round(24 * vh / vw));
          const c = D.createElement("canvas");
          c.width = lw;
          c.height = lh;
          const x = c.getContext("2d", { willReadFrequently: true });
          const s = Math.max(lw / img.naturalWidth, lh / img.naturalHeight);
          const dw = img.naturalWidth * s, dh = img.naturalHeight * s;
          x.drawImage(img, (lw - dw) / 2, (lh - dh) / 2, dw, dh);
          const px = x.getImageData(0, 0, lw, lh).data;
          lum = new Float32Array(lw * lh);
          let sum = 0;
          for (let i = 0; i < lw * lh; i++) {
            const r = px[i * 4] / 255, g = px[i * 4 + 1] / 255, b = px[i * 4 + 2] / 255;
            lum[i] = 0.2126 * r + 0.7152 * g + 0.0722 * b;
            sum += lum[i];
          }
          const avg = sum / (lw * lh);
          bgKnown = true;
          bgLight = avg > 0.6;
        } catch (e) {
          lum = null;
          bgKnown = false;
        }
        applyMode(true);
        paintEven();
      };
      img.onerror = () => {
        lum = null;
        bgKnown = false;
        applyMode(true);
        paintEven();
      };
      img.src = url;
    }
    function paintEven() {
      const el = D.getElementById(`${TAG}-even`);
      if (!el) return;
      el.style.width = W.innerWidth + "px";
      el.style.height = W.innerHeight + "px";
      if (!lum) {
        el.classList.remove("on");
        paintSb();
        return;
      }
      const ink = D.documentElement.classList.contains("lf-light");
      const c = D.createElement("canvas");
      c.width = lw;
      c.height = lh;
      const x = c.getContext("2d");
      const im = x.createImageData(lw, lh);
      for (let i = 0; i < lw * lh; i++) {
        const L = lum[i];
        let a = 0, r = 0, g = 0, b = 0;
        if (!ink) {
          const T = 0.5;
          if (L > T) {
            a = Math.min(0.4, (L - T) * 1.1);
            r = 66;
            g = 74;
            b = 80;
          }
        } else {
          const T = 0.62;
          if (L < T) {
            a = Math.min(0.3, (T - L) * 0.8);
            r = 242;
            g = 244;
            b = 245;
          }
        }
        im.data[i * 4] = r;
        im.data[i * 4 + 1] = g;
        im.data[i * 4 + 2] = b;
        im.data[i * 4 + 3] = Math.round(a * 255);
      }
      x.putImageData(im, 0, 0);
      el.style.backgroundImage = `url(${c.toDataURL()})`;
      el.style.backgroundSize = W.innerWidth + "px " + W.innerHeight + "px";
      el.classList.add("on");
      paintSb();
    }
    function safeTop() {
      const p = D.createElement("div");
      p.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;visibility:hidden;padding-top:env(safe-area-inset-top,0px)";
      D.body.appendChild(p);
      const v = parseFloat(W.getComputedStyle(p).paddingTop) || 0;
      p.remove();
      return v;
    }
    function paintSb() {
      const el = D.getElementById(`${TAG}-sb`);
      if (!el) return;
      const top = safeTop();
      if (!top || !lum) {
        el.classList.remove("on");
        return;
      }
      const rows = Math.max(1, Math.round(lh * (top + 20) / W.innerHeight));
      let sum = 0;
      for (let y = 0; y < rows; y++) for (let x = 0; x < lw; x++) sum += lum[y * lw + x];
      const L = sum / (rows * lw);
      el.style.width = W.innerWidth + "px";
      el.style.height = top + 22 + "px";
      if (L < 0.5) {
        el.classList.remove("on");
        return;
      }
      el.style.setProperty("--a", Math.min(0.32, 0.12 + (L - 0.5) * 0.6).toFixed(3));
      el.classList.add("on");
    }
    function mountEven() {
      if (D.getElementById(`${TAG}-even`)) return;
      const el = D.createElement("div");
      el.id = `${TAG}-even`;
      D.body.appendChild(el);
      const sb = D.createElement("div");
      sb.id = `${TAG}-sb`;
      D.body.appendChild(sb);
      const watch = new W.MutationObserver(() => {
        later(analyze, 250);
      });
      for (const id of ["bg1", "bg_custom"]) {
        const b = D.getElementById(id);
        if (b) watch.observe(b, { attributes: true, attributeFilter: ["style", "class"] });
      }
      obs.add(watch);
      let rt = null;
      on(W, "resize", () => {
        if (rt) W.clearTimeout(rt);
        rt = W.setTimeout(() => {
          bgSig = "";
          analyze();
        }, 300);
      });
    }
    const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
    const txt = (el) => el ? el.textContent.replace(/\s+/g, " ").trim() : "";
    const WD = ["日", "月", "火", "水", "木", "金", "土"];
    function parseDate(s) {
      if (!s) return null;
      let d = new Date(s);
      if (!isNaN(d)) return d;
      const m = /(\d{4})[\/\-.年](\d{1,2})[\/\-.月](\d{1,2})(?:[^\d]+(\d{1,2})[h:时](\d{1,2}))?/.exec(s);
      if (m) {
        d = new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0));
        if (!isNaN(d)) return d;
      }
      return null;
    }
    function rel(d, raw) {
      if (!d) return raw || "";
      const s = (Date.now() - d.getTime()) / 1e3;
      if (s < 60) return "いま";
      if (s < 3600) return Math.floor(s / 60) + "分前";
      const now = new Date(), y = new Date(now);
      y.setDate(now.getDate() - 1);
      if (d.toDateString() === now.toDateString()) return Math.floor(s / 3600) + "時間前";
      if (d.toDateString() === y.toDateString()) return "昨日";
      const days = Math.floor(s / 86400);
      if (days < 7) return days + "日前";
      return d.getMonth() + 1 + "/" + d.getDate();
    }
    const FILE_RE = /^(.+?)\s+[-–—]\s+\d{4}/;
    const clean = (n) => String(n || "").replace(/\.(png|webp|jpe?g|gif|jsonl?)$/i, "").trim();
    function nameOf(el) {
      const nm = $$('[class*="name" i]', el).map(txt).find((t) => t && !/^\d/.test(t));
      if (nm) return { name: clean(nm.split(/\s[–—-]\s/)[0]), src: nm };
      for (const n of [el, ...$$("*", el)]) {
        for (const a of ["data-file", "data-chat", "data-filename", "title"]) {
          const v = n.getAttribute && n.getAttribute(a);
          const m = v && FILE_RE.exec(v);
          if (m) return { name: clean(m[1]), src: v };
        }
      }
      for (const n of $$("*", el)) {
        if (n.children.length) continue;
        const t = txt(n), m = FILE_RE.exec(t);
        if (m) return { name: clean(m[1]), src: t };
      }
      const im = $("img", el);
      if (im) {
        try {
          const u = new W.URL(im.getAttribute("src") || "", W.location.href);
          const f = u.searchParams.get("file") || u.searchParams.get("avatar") || decodeURIComponent(u.pathname.split("/").pop() || "");
          if (f && !/^(img|thumbnail)$/i.test(f)) return { name: clean(f), src: "" };
        } catch (e) {
        }
        const t = im.title || im.alt || im.parentNode && im.parentNode.title;
        if (t) return { name: clean(t), src: "" };
      }
      for (const a of ["data-avatar", "data-ch-name", "data-name"]) {
        const v = el.getAttribute(a) || ($(`[${a}]`, el) || { getAttribute: () => "" }).getAttribute(a);
        if (v) return { name: clean(v), src: "" };
      }
      return { name: "", src: "" };
    }
    function readChats(panel) {
      return $$(".recentChat", panel).map((el, i) => {
        const { name, src } = nameOf(el);
        const dEl = $(".chatDate", el);
        const rawDate = txt(dEl);
        const date = parseDate(dEl && dEl.getAttribute("title")) || parseDate(rawDate);
        let mes = txt($(".chatMessage", el));
        if (!mes) {
          let best = "";
          $$("*", el).forEach((n) => {
            if (!n.children.length) {
              const t = txt(n);
              if (t.length > best.length && t !== src && t !== rawDate && !FILE_RE.test(t)) best = t;
            }
          });
          mes = best;
        }
        const btn = (re) => $$('[class*="fa-"]', el).find((b) => re.test(b.className));
        const pinned = el.matches('.pinned, [data-pinned="true"], .pinnedChat') || !!$(".fa-thumbtack.active, .pinned, .pinnedChat", el);
        return { el, name: name || "—", key: name || "#" + i, mes, date, rawDate, pinned, edit: btn(/fa-(pen|pencil|edit)/), del: btn(/fa-(trash|xmark-circle)/) };
      });
    }
    function findTemp(panel) {
      const btns = $$(".welcomeShortcuts .menu_button, .welcomeShortcuts button, .welcomeShortcuts a", panel);
      return btns.find((b) => /臨時|临时|temp/i.test(txt(b) + " " + (b.title || ""))) || btns.find((b) => /fa-comment/.test(b.innerHTML + b.className)) || null;
    }
    function findMore(panel) {
      return $$('[class*="showMore"], [class*="show_more"], .recentChatsMore, .fa-chevron-down, .fa-angle-down', panel).map((n) => n.closest(".menu_button, button, div") || n).find((n) => !n.closest(`.${TAG}-lock`)) || null;
    }
    const clickNative = (el) => {
      if (el) {
        el.dispatchEvent(new W.MouseEvent("click", { bubbles: true, cancelable: true, view: W }));
      }
    };
    let lastSig = "", openGroups = new Set(), clockT = null;
    if (!Array.isArray(st.pins)) st.pins = [];
    const UMB = ["透明のビニール傘", "紺の折りたたみ傘", "白い縁の傘", "黒い長傘"];
    const hash = (t) => {
      let h = 0;
      for (const ch of String(t)) h = h * 31 + ch.charCodeAt(0) >>> 0;
      return h;
    };
    const md = (d) => d ? d.getMonth() + 1 + "月" + d.getDate() + "日" : "";
    const hm = (d) => d ? String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0") : "";
    function ago(d) {
      if (!d) return "少し前";
      const s = (Date.now() - d.getTime()) / 1e3, now = new Date(), y = new Date(now);
      y.setDate(now.getDate() - 1);
      if (s < 3600) return Math.max(1, Math.floor(s / 60)) + "分前";
      if (d.toDateString() === now.toDateString()) return Math.floor(s / 3600) + "時間前";
      if (d.toDateString() === y.toDateString()) return "昨日";
      const days = Math.floor(s / 86400);
      return days < 31 ? days + "日前" : md(d);
    }
    const isPinned = (arr) => st.pins.includes(arr[0].name) || arr.some((c) => c.pinned);
    function togglePin(name) {
      const i = st.pins.indexOf(name);
      if (i >= 0) st.pins.splice(i, 1);
      else st.pins.push(name);
      save();
      renderWelcome(true);
    }
    function card(c, mode, o) {
      const sw = D.createElement("div");
      sw.className = "sw";
      const pinBtn = mode !== "item" && c.name !== "—" ? `<span class="pin">${ICON.pin}</span>` : "";
      const acts = pinBtn || c.edit || c.del ? `<div class="act">${pinBtn}${c.edit ? `<span class="ed">${ICON.edit}</span>` : ""}${c.del ? `<span class="del">${ICON.del}</span>` : ""}</div>` : "";
      const nBtn = (pinBtn ? 1 : 0) + (c.edit ? 1 : 0) + (c.del ? 1 : 0);
      const umb = UMB[hash(c.rawDate + c.mes.slice(0, 12)) % UMB.length];
      let title, right, body;
      if (mode === "item") {
        title = esc(md(c.date) || c.rawDate) + " · " + umb;
        right = esc(hm(c.date) || rel(c.date, c.rawDate));
        body = `<div class="t2">${esc(c.mes)}</div>`;
      } else {
        title = esc(c.name);
        right = (o.pinned ? ICON.pn : "") + esc(rel(c.date, c.rawDate));
        const copy = o.pinned ? "大切なお預かり物です · 係員が保管しています" : mode === "single" ? `傘を1本お預かりしています · ${md(c.date) || c.rawDate}` : `最後のお預けは${ago(c.date)}です。雨がやむまで、ここでお待ちしています。`;
        body = mode === "top" ? `<div class="t2"><span class="copy">${esc(copy)}</span><span class="real">${esc(c.mes)}</span></div>` : `<div class="t2">${esc(copy)}</div><div class="t3">${esc(c.mes)}</div>`;
      }
      const badge = mode === "top" && o.count > 1 ? `<span class="bdg">${o.count}</span>` : "";
      sw.innerHTML = `${acts}<div class="nt${mode === "top" ? " top" : ""}"><div class="ap">${ICON.umb}${badge}</div><div class="bd"><div class="t1"><b>${title}</b><span>${right}</span></div>${body}</div></div>`;
      const nt = $(".nt", sw);
      const ed = $(".ed", sw), de = $(".del", sw), pn = $(".pin", sw);
      if (ed) ed.addEventListener("click", (e) => {
        e.stopPropagation();
        closeSwipe();
        clickNative(c.edit);
      });
      if (de) de.addEventListener("click", (e) => {
        e.stopPropagation();
        closeSwipe();
        clickNative(c.del);
      });
      if (pn) pn.addEventListener("click", (e) => {
        e.stopPropagation();
        closeSwipe();
        togglePin(c.name);
      });
      const maxX = nBtn ? nBtn * 46 + 4 : 0;
      let sx = 0, sy = 0, dx = 0, drag = false, moved = false;
      nt.addEventListener("touchstart", (e) => {
        const t = e.touches[0];
        sx = t.clientX;
        sy = t.clientY;
        dx = 0;
        drag = false;
        moved = false;
      }, { passive: true });
      nt.addEventListener("touchmove", (e) => {
        if (!maxX) return;
        const t = e.touches[0], mx = t.clientX - sx, my = t.clientY - sy;
        if (!drag && Math.abs(mx) > 8 && Math.abs(mx) > Math.abs(my)) {
          drag = true;
          closeSwipe(nt);
          nt.style.transition = "none";
          sw.classList.add("show");
        }
        if (drag) {
          moved = true;
          const base = nt.dataset.open ? -maxX : 0;
          dx = Math.max(-maxX, Math.min(0, base + mx));
          nt.style.transform = `translateX(${dx}px)`;
        }
      }, { passive: true });
      nt.addEventListener("touchend", () => {
        if (!drag) return;
        nt.style.transition = "";
        if (dx < -maxX / 2) {
          nt.style.transform = `translateX(${-maxX}px)`;
          nt.dataset.open = "1";
        } else {
          nt.style.transform = "";
          delete nt.dataset.open;
          W.setTimeout(() => {
            if (!nt.dataset.open) sw.classList.remove("show");
          }, 350);
        }
        drag = false;
      });
      nt.addEventListener("click", (e) => {
        if (moved) {
          moved = false;
          return;
        }
        if (nt.dataset.open) {
          closeSwipe();
          return;
        }
        const g = nt.closest(".grp");
        if (mode === "top" && g && !g.classList.contains("open")) {
          closeSwipe();
          g.classList.add("open");
          openGroups.add(g.dataset.key);
          return;
        }
        clickNative(c.el);
      });
      return sw;
    }
    function closeSwipe(except) {
      $$(`.${TAG}-lock .nt[data-open]`).forEach((n) => {
        if (n !== except) {
          n.style.transform = "";
          delete n.dataset.open;
          const s = n.parentNode;
          W.setTimeout(() => {
            if (!n.dataset.open && s) s.classList.remove("show");
          }, 350);
        }
      });
    }
    function group(arr, pinned) {
      const name = arr[0].name, key = arr[0].key;
      if (arr.length === 1) return card(arr[0], "single", { pinned });
      const g = D.createElement("div");
      g.className = "grp " + (arr.length > 2 ? "many" : "two");
      g.dataset.key = key;
      if (openGroups.has(key)) g.classList.add("open");
      g.innerHTML = `<div class="gh"><b>${esc(name)}</b><span>折りたたむ ⌃</span></div>`;
      $(".gh span", g).addEventListener("click", (e) => {
        e.stopPropagation();
        g.classList.remove("open");
        openGroups.delete(key);
        closeSwipe();
      });
      g.appendChild(card(arr[0], "top", { pinned, count: arr.length }));
      const wrap = D.createElement("div");
      wrap.className = "wrap";
      const inner = D.createElement("div");
      inner.className = "inner";
      arr.slice(1).forEach((c) => inner.appendChild(card(c, "item", {})));
      wrap.appendChild(inner);
      g.appendChild(wrap);
      return g;
    }
    function renderWelcome(force) {
      if (!active) return;
      const panel = $(".welcomePanel");
      if (!panel) {
        lastSig = "";
        return;
      }
      const chats = readChats(panel);
      const sig = chats.map((c) => c.name + "|" + c.pinned + "|" + c.mes.slice(0, 40) + "|" + c.rawDate).join("\n") + "|" + st.pins.join(",") + "|" + !!D.querySelector(`.${TAG}-lock`);
      if (!force && sig === lastSig && panel.querySelector(`.${TAG}-lock`)) return;
      lastSig = sig;
      let lock = panel.querySelector(`.${TAG}-lock`);
      if (!lock) {
        lock = D.createElement("div");
        lock.className = `${TAG}-lock`;
        panel.prepend(lock);
      }
      panel.classList.add(`${TAG}-on`);
      const days = Math.max(1, Math.floor((Date.now() - st.since) / 864e5) + 1);
      const last = chats[0] ? chats[0].name : "—";
      lock.innerHTML = `
      <div class="hd"><div class="lb">12° · 雨 · 3番線</div><div class="clk"></div><div class="dte"></div>
        <div class="lb" style="margin-top:4px;letter-spacing:2px">忘れ物センター · LOST &amp; FOUND</div></div>
      <div class="wgs"><div class="wg"><div class="lb">お預かり中</div><b>${chats.length}件</b></div>
        <div class="wg"><div class="lb">最後の受付</div><b>${esc(last)}</b></div>
        <div class="wg"><div class="lb">雨の日</div><b>${days}日目</b></div></div>
      <div class="pins"></div>
      <div class="bar"><span class="t">通知センター <span class="lb" style="margin-left:4px">NOTIFICATIONS</span></span><span class="lb more-all"></span></div>
      <div class="list"></div>
      <div class="foot"></div>`;
      [[8, 9, 0], [23, 12, -4], [41, 10, -2], [57, 13, -7], [72, 11, -5], [88, 14, -1], [95, 12, -9]].forEach(([l, d, dl]) => {
        const s = D.createElement("span");
        s.className = "rn";
        s.style.left = l + "%";
        s.style.animationDuration = d + "s";
        s.style.animationDelay = dl + "s";
        lock.prepend(s);
      });
      const list = $(".list", lock), pins = $(".pins", lock);
      if (!chats.length) list.innerHTML = '<div class="empty">お預かり中の傘はありません · NO ITEMS</div>';
      const groups = new Map();
      chats.forEach((c) => {
        if (!groups.has(c.key)) groups.set(c.key, []);
        groups.get(c.key).push(c);
      });
      groups.forEach((arr) => {
        const p = isPinned(arr);
        (p ? pins : list).appendChild(group(arr, p));
      });
      const more = findMore(panel), ma = $(".more-all", lock);
      if (more) {
        ma.textContent = "すべて表示 ›";
        ma.addEventListener("click", () => clickNative(more));
      }
      const temp = findTemp(panel), ft = $(".foot", lock);
      if (temp) {
        const s = D.createElement("span");
        s.textContent = "臨時チャット · TEMP";
        s.addEventListener("click", () => clickNative(temp));
        ft.appendChild(s);
      }
      tick();
    }
    function tick() {
      const lock = D.querySelector(`.${TAG}-lock`);
      if (!lock) return;
      const n = new Date();
      const c = $(".clk", lock), d = $(".dte", lock);
      const t = String(n.getHours()).padStart(2, "0") + ":" + String(n.getMinutes()).padStart(2, "0");
      if (c && c.textContent !== t) c.textContent = t;
      const ds = n.getMonth() + 1 + "月" + n.getDate() + "日 " + WD[n.getDay()] + "曜日";
      if (d && d.textContent !== ds) d.textContent = ds;
    }
    function watchChat() {
      const chat = D.getElementById("chat");
      if (!chat) return;
      let t = null;
      const o = new W.MutationObserver((ms) => {
        if (ms.every((m) => m.target.closest && m.target.closest(`.${TAG}-lock`))) return;
        if (t) W.clearTimeout(t);
        t = W.setTimeout(() => renderWelcome(false), 160);
      });
      o.observe(chat, { childList: true, subtree: true });
      obs.add(o);
    }
    const DEL = ".fa-trash, .fa-trash-can, .fa-trash-alt";
    const rowsTagged = new Set();
    function tagRows() {
      if (!active) return;
      rowsTagged.forEach((el) => {
        if (!el.isConnected || el.querySelector(".inline-drawer-toggle, .inline-drawer-header")) {
          el.classList.remove(`${TAG}-row`);
          rowsTagged.delete(el);
        }
      });
      $$(".openDrawer").forEach((root) => {
        const rw = root.clientWidth || 0;
        if (!rw) return;
        $$(DEL, root).forEach((t) => {
          if (!t.offsetParent || !t.getBoundingClientRect().height) return;
          let a = t;
          while (a.parentElement && a.parentElement !== root && a.parentElement.querySelectorAll(DEL).length === 1 && a.parentElement.offsetHeight < 120) a = a.parentElement;
          if (a === t || a.offsetWidth < rw * 0.6 || a.classList.contains(`${TAG}-row`)) return;
          if (a.matches(".inline-drawer, .inline-drawer-toggle, .inline-drawer-header") || a.querySelector(".inline-drawer-toggle, .inline-drawer-header")) return;
          a.classList.add(`${TAG}-row`);
          rowsTagged.add(a);
        });
      });
    }
    function watchDrawers() {
      let t = null;
      const kick = () => {
        if (t) W.clearTimeout(t);
        t = W.setTimeout(tagRows, 220);
      };
      const o = new W.MutationObserver(kick);
      ["top-settings-holder", "right-nav-panel", "left-nav-panel"].forEach((id) => {
        const el = D.getElementById(id);
        if (el) o.observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
      });
      obs.add(o);
      kick();
    }
    const metaBak = [];
    function setMeta(name, val, merge) {
      let m = D.head.querySelector(`meta[name="${name}"]`), created = false;
      if (!m) {
        m = D.createElement("meta");
        m.name = name;
        D.head.appendChild(m);
        created = true;
      }
      const old = m.getAttribute("content") || "";
      const next = merge ? old.includes(val) ? old : (old ? old + ", " : "") + val : val;
      if (next === old) {
        if (created) m.remove();
        return;
      }
      metaBak.push(() => {
        if (created) m.remove();
        else m.setAttribute("content", old);
      });
      m.setAttribute("content", next);
    }
    function fullScreenMeta() {
      setMeta("apple-mobile-web-app-capable", "yes");
      setMeta("mobile-web-app-capable", "yes");
      setMeta("apple-mobile-web-app-status-bar-style", "black-translucent");
      setMeta("viewport", "viewport-fit=cover", true);
    }
    function start() {
      if (active) return;
      active = true;
      const s = D.createElement("style");
      s.id = `${TAG}-style`;
      s.textContent = CSS;
      D.head.appendChild(s);
      fullScreenMeta();
      mountEven();
      mountBtn();
      watchChat();
      watchDrawers();
      bgSig = "";
      analyze();
      applyMode(false);
      renderWelcome(true);
      clockT = every(() => {
        tick();
        if (!D.getElementById(`${TAG}-btn`)) mountBtn();
      }, 15e3);
    }
    function stop() {
      active = false;
      timers.forEach((t) => {
        W.clearTimeout(t);
        W.clearInterval(t);
      });
      timers.clear();
      obs.forEach((o) => o.disconnect());
      obs.clear();
      offs.splice(0).forEach((f) => f());
      ["style", "even", "sb", "btn"].forEach((k) => {
        const el = D.getElementById(`${TAG}-${k}`);
        if (el) el.remove();
      });
      $$(`.${TAG}-lock`).forEach((el) => el.remove());
      $$(`.${TAG}-on`).forEach((el) => el.classList.remove(`${TAG}-on`));
      rowsTagged.forEach((el) => el.classList.remove(`${TAG}-row`));
      rowsTagged.clear();
      D.documentElement.classList.remove("lf-light", `${TAG}-swap`);
      metaBak.splice(0).reverse().forEach((f) => f());
      lastSig = "";
      bgSig = "";
    }
    const loop = W.setInterval(() => {
      const on2 = themeOn();
      if (on2 && !active) start();
      else if (!on2 && active) stop();
    }, 1500);
    const quit = () => {
      W.clearInterval(loop);
      if (active) stop();
    };
    W.__lfCmp = { stop: quit };
    window.addEventListener("pagehide", quit);
    window.addEventListener("unload", quit);
    if (themeOn()) start();
  })();
}
