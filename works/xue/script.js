export default function(mcl) {
  (() => {
    if (window.SnowFX) return;
    const ID = Math.random();
    let asleep = false, destroyed = false;
    const T = [], L = [];
    const every = (f, ms) => T.push(setInterval(() => {
      if (!asleep && !destroyed) f();
    }, ms));
    const on = (t, ev, f, o) => {
      t.addEventListener(ev, f, o);
      L.push(() => t.removeEventListener(ev, f, o));
    };
    const marker = () => getComputedStyle(document.documentElement).getPropertyValue("--snow-theme").trim() === "1";
    const KEY = "snowfx.cfg", DK = "snowfx.depth";
    const def = { mode: "gen", form: "both", amount: 2, pile: "A", glass: 0, blur: 18, max: 1, wind: 25 };
    let cfg = Object.assign({}, def);
    try {
      Object.assign(cfg, JSON.parse(localStorage.getItem(KEY) || "{}"));
    } catch (e) {
    }
    delete cfg.night;
    delete cfg.thin;
    const save = () => {
      try {
        localStorage.setItem(KEY, JSON.stringify(cfg));
      } catch (e) {
      }
    };
    const $ = (s, r = document) => r.querySelector(s);
    const root = document.documentElement;
    const flake = "data:image/svg+xml;utf8," + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -12 24 24" fill="none" stroke="#9c9c9c" stroke-width="1.1" stroke-linecap="round">' + [0, 60, 120].map((a) => `<g transform="rotate(${a})"><path d="M0-10V10M0-6l-2.6-2.6M0-6l2.6-2.6M0 6l-2.6 2.6M0 6l2.6 2.6"/></g>`).join("") + "</svg>"
    );
    const css = `
:root{--snow-depth:0;--snowfx-z:30}
#snowfx{position:fixed;left:0;top:0;width:100vw;height:100vh;height:100dvh;pointer-events:none;z-index:var(--snowfx-z)}
.snowcap{position:absolute;pointer-events:none;z-index:5;opacity:calc(min(1,var(--snow-depth)*6));transition:opacity 2.4s ease,height 2.4s ease;
  --sc-fill:#fff;filter:drop-shadow(0 -.5px 0 rgba(255,255,255,.95)) drop-shadow(0 1px .7px rgba(110,110,110,.5)) blur(.2px)}
html[data-snow-pile="B"] .snowcap{--sc-fill:#fff;filter:drop-shadow(0 -.7px 0 rgba(150,150,150,.65)) drop-shadow(0 .6px .6px rgba(150,150,150,.5)) blur(.2px)}
html[data-snow-pile="off"] .snowcap{display:none}
.snowcap.rect{height:calc(var(--ph)*(.3 + var(--snow-depth)*.7))}
.snowcap.av{--dd:var(--snow-depth);
  background:
   radial-gradient(ellipse 9% 5% at 36% calc(7% - var(--dd)*2%),var(--sc-fill) 90%,transparent 100%),
   radial-gradient(ellipse 7% 4.4% at 64% calc(6% - var(--dd)*2%),var(--sc-fill) 90%,transparent 100%),
   radial-gradient(circle at 50% calc(50% - var(--dd)*7%),var(--sc-fill) 43.6%,transparent 44.2%);
  -webkit-mask:radial-gradient(circle at 50% 50%,transparent 42.4%,#000 43.2%);mask:radial-gradient(circle at 50% 50%,transparent 42.4%,#000 43.2%)}
#send_form{position:relative}
/* 生成提示：停止键换成转动的小雪花 */
/* 入口小雪花 + 设置页 */
#snowfx-btn{position:absolute;z-index:6;width:40px;height:40px;right:8px;top:0;display:flex;align-items:center;justify-content:center;cursor:pointer;-webkit-tap-highlight-color:transparent}
#snowfx-btn svg{width:17px;height:17px;opacity:.5;transition:opacity .2s,transform .6s}
#snowfx-btn:active svg,#snowfx-btn.on svg{opacity:1;transform:rotate(60deg)}
#snowfx-mask{position:fixed;left:0;top:0;right:0;bottom:0;z-index:99998;background:rgba(40,44,52,.2);-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px);display:none}
#snowfx-mask.on{display:block}
#snowfx-panel{position:fixed;left:50vw;top:50vh;top:50dvh;transform:translate(-50%,-50%);width:min(90vw,370px);max-height:80vh;overflow:auto;box-sizing:border-box;padding:16px 18px 18px;background:#fbfbfb;border:.5px solid #ececec;border-radius:20px;z-index:99999;font:12px/1.5 -apple-system,"PingFang SC","Helvetica Neue",sans-serif;color:#666;display:none;-webkit-overflow-scrolling:touch}
#snowfx-panel.on{display:block}
#snowfx-panel *{box-sizing:border-box;letter-spacing:normal;text-indent:0;text-shadow:none!important;-webkit-text-stroke:0!important;filter:none!important}
#snowfx-panel .sfh{display:flex;justify-content:space-between;align-items:center}
#snowfx-panel .sfh b{font-weight:400;font-size:12px;letter-spacing:.2em;color:#a8a8a8}
#snowfx-panel .sfh u{text-decoration:none;color:#b0b0b0;font-size:20px;line-height:1;padding:4px 6px;cursor:pointer}
#snowfx-panel .sft{display:flex;gap:6px;margin:12px 0 2px}
#snowfx-panel .sft i{flex:1;font-style:normal;text-align:center;padding:9px 0;border-radius:16px 4px 16px 4px;background:#f2f2f2;color:#8a8a8a;font-size:12.5px;letter-spacing:.12em;cursor:pointer}
#snowfx-panel .sft i.a{background:#4a4a4a;color:#fff}
#snowfx-panel .sfs{margin-top:18px}
#snowfx-panel h6{margin:0;display:flex;align-items:center;gap:8px;font-size:12.5px;font-weight:500;color:#555;letter-spacing:.06em}
#snowfx-panel h6::after{content:"";flex:1;border-top:1px dotted #cfcfcf}
#snowfx-panel .hn{margin:3px 0 9px;font-size:10.5px;line-height:1.5;color:#b0b0b0}
#snowfx-panel .sfc{display:flex;flex-wrap:wrap;gap:6px}
#snowfx-panel .sfc i{font-style:normal;padding:7px 14px;border-radius:14px 14px 14px 4px;background:#f2f2f2;color:#8a8a8a;font-size:12.5px;cursor:pointer}
#snowfx-panel .sfc i.a{background:#4a4a4a;color:#fff}
#snowfx-panel .pr{display:flex;align-items:center}
#snowfx-panel .pb{flex:1;display:flex;gap:4px;padding:11px 0;cursor:pointer}
#snowfx-panel .pb i{flex:1;height:6px;border-radius:3px;background:#e6e6e6}
#snowfx-panel .pb i.a{background:#4a4a4a}
#snowfx-panel .sl{flex:1;position:relative;height:36px;margin:0 6px 0 0;touch-action:none;cursor:pointer}
#snowfx-panel .sl::before{content:"";position:absolute;left:0;right:0;top:15px;height:6px;border-radius:3px;background:#e6e6e6}
#snowfx-panel .sl u{position:absolute;left:0;top:15px;height:6px;border-radius:3px;background:#4a4a4a;text-decoration:none}
#snowfx-panel .sl b{position:absolute;top:8px;width:20px;height:20px;margin-left:-10px;border-radius:50%;background:#fff;border:.5px solid #cfcfcf;box-shadow:0 1px 4px rgba(0,0,0,.14)}
#snowfx-panel .pr em{font-style:normal;margin-left:12px;min-width:34px;text-align:right;font-size:11.5px;color:#999}
#snowfx-panel .sfx{margin-top:12px;text-align:center;padding:10px;border-radius:16px 4px 16px 4px;background:#f2f2f2;color:#8a8a8a;letter-spacing:.12em;cursor:pointer}`;
    const st = document.createElement("style");
    st.id = "snowfx-css";
    st.textContent = css;
    document.head.appendChild(st);
    const cv = document.createElement("canvas");
    cv.id = "snowfx";
    document.body.appendChild(cv);
    const cx = cv.getContext("2d");
    let W = 0, H = 0, DPR = Math.min(window.devicePixelRatio || 1, 2), P = [], alpha = 0, target = 0, last = 0, raf = 0, generating = false;
    const sprite = (draw2, s) => {
      const c = document.createElement("canvas");
      c.width = c.height = s * DPR;
      const g = c.getContext("2d");
      g.scale(DPR, DPR);
      draw2(g, s);
      return c;
    };
    const soft = sprite((g, s) => {
      const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      r.addColorStop(0, "rgba(255,255,255,.95)");
      r.addColorStop(0.5, "rgba(246,246,246,.5)");
      r.addColorStop(0.85, "rgba(170,170,170,.07)");
      r.addColorStop(1, "rgba(150,150,150,0)");
      g.fillStyle = r;
      g.fillRect(0, 0, s, s);
    }, 24);
    const dot = sprite((g, s) => {
      g.fillStyle = "rgba(255,255,255,.98)";
      g.strokeStyle = "rgba(120,120,120,.38)";
      g.lineWidth = 0.8;
      g.beginPath();
      g.arc(s / 2, s / 2, s / 2 - 0.8, 0, 7);
      g.fill();
      g.stroke();
    }, 6);
    const star = sprite((g, s) => {
      g.translate(s / 2, s / 2);
      g.lineCap = "round";
      [["rgba(120,120,120,.4)", 1.9], ["rgba(255,255,255,.98)", 0.95]].forEach(([col, lw]) => {
        g.strokeStyle = col;
        g.lineWidth = lw;
        g.save();
        for (let i = 0; i < 3; i++) {
          g.rotate(Math.PI / 3);
          g.beginPath();
          g.moveTo(0, -s / 2 + 1);
          g.lineTo(0, s / 2 - 1);
          g.moveTo(0, -s / 4);
          g.lineTo(-s / 9, -s / 3.2);
          g.moveTo(0, -s / 4);
          g.lineTo(s / 9, -s / 3.2);
          g.moveTo(0, s / 4);
          g.lineTo(-s / 9, s / 3.2);
          g.moveTo(0, s / 4);
          g.lineTo(s / 9, s / 3.2);
          g.stroke();
        }
        g.restore();
      });
    }, 20);
    const rnd = (a, b) => a + Math.random() * (b - a);
    function mk(kind, init) {
      const p = { k: kind, x: rnd(0, W), y: init ? rnd(0, H) : rnd(-30, -4), ph: rnd(0, 6.28), sw: rnd(0.4, 1.1) };
      if (kind === "d") {
        p.s = rnd(1.4, 3.2);
        p.v = rnd(18, 42);
        p.a = rnd(0.45, 0.95);
        p.dr = rnd(-6, 6);
      } else if (kind === "f") {
        p.s = rnd(8, 24);
        p.v = rnd(14, 30);
        p.a = rnd(0.5, 1);
        p.dr = rnd(-10, 10);
      } else {
        p.s = rnd(9, 16);
        p.v = rnd(16, 30);
        p.a = rnd(0.55, 0.95);
        p.dr = rnd(-10, 10);
        p.r = rnd(0, 6.28);
        p.rv = rnd(-0.9, 0.9);
      }
      return p;
    }
    function fit() {
      W = innerWidth;
      H = innerHeight;
      cv.width = W * DPR;
      cv.height = H * DPR;
      cx.setTransform(DPR, 0, 0, DPR, 0, 0);
      const area = W * H / (390 * 844), k = [0.5, 1, 1.7][cfg.amount - 1] || 1;
      const nd = cfg.form === "flake" ? 0 : Math.round(90 * k * area * (cfg.form === "both" ? 0.7 : 1));
      const nf = cfg.form === "powder" ? 0 : Math.round(22 * k * area), ns = cfg.form === "powder" ? 0 : Math.round(5 * k * area);
      P = [];
      for (let i = 0; i < nd; i++) P.push(mk("d", 1));
      for (let i = 0; i < nf; i++) P.push(mk("f", 1));
      for (let i = 0; i < ns; i++) P.push(mk("s", 1));
    }
    function frame(t) {
      raf = 0;
      const dt = Math.min(0.05, (t - last) / 1e3 || 0.016);
      last = t;
      alpha += (target - alpha) * Math.min(1, dt / 1.1);
      if (Math.abs(target - alpha) < 0.01) alpha = target;
      cx.clearRect(0, 0, W, H);
      if (alpha > 0) {
        cx.globalAlpha = alpha;
        const gt = t / 1e3, wd = (cfg.wind || 0) / 100, gu = 0.55 + 0.45 * Math.sin(gt * 0.8 + Math.sin(gt * 0.31) * 2), wx = wd * (70 + 330 * gu * gu);
        for (const p of P) {
          p.ph += dt * p.sw;
          p.y += (p.v * (1 + wd * 0.8) + wd * Math.sin(p.ph * 1.9 + gt * 1.3) * 28) * dt;
          p.x += (p.dr + Math.sin(p.ph) * 14 + wx * (0.5 + p.sw * 0.6) + wd * Math.sin(p.ph * 2.7 + gt * 1.9) * 95) * dt;
          if (p.y > H + 20) {
            p.y = rnd(-24, -4);
            p.x = rnd(0, W);
          }
          if (p.x < -20) p.x = W + 10;
          else if (p.x > W + 20) p.x = -10;
          if (p.k === "d") {
            cx.globalAlpha = alpha * p.a;
            cx.drawImage(dot, p.x, p.y, p.s, p.s);
          } else if (p.k === "f") {
            cx.globalAlpha = alpha * p.a;
            cx.drawImage(soft, p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
          } else {
            p.r += p.rv * dt * (1 + wd * 3);
            cx.globalAlpha = alpha * p.a;
            cx.save();
            cx.translate(p.x, p.y);
            cx.rotate(p.r);
            cx.drawImage(star, -p.s / 2, -p.s / 2, p.s, p.s);
            cx.restore();
          }
        }
      }
      if (alpha > 0 || target > 0) raf = requestAnimationFrame(frame);
    }
    const kick = () => {
      if (!raf && !document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    let depth = 0, lastT = Date.now();
    try {
      const o = JSON.parse(localStorage.getItem(DK) || "null");
      if (o) {
        depth = o.d || 0;
        if (cfg.mode !== "on") depth = Math.max(0, depth - (Date.now() - o.t) / 1e3 / 1800);
      }
    } catch (e) {
    }
    const active = () => cfg.mode === "on" || cfg.mode === "gen" && generating;
    function setDepth(d) {
      depth = Math.max(0, Math.min(cfg.max || 1, d));
      root.style.setProperty("--snow-depth", depth.toFixed(3));
    }
    setDepth(depth);
    every(() => {
      const now = Date.now(), dt = Math.min(5, (now - lastT) / 1e3);
      lastT = now;
      const g = [300, 180, 100][cfg.amount - 1] * (cfg.mode === "gen" ? 0.5 : 1);
      if (active()) setDepth(depth + dt / g);
      else if (cfg.mode !== "on") setDepth(depth - dt / 1800);
      try {
        localStorage.setItem(DK, JSON.stringify({ d: depth, t: now }));
      } catch (e) {
      }
    }, 1e3);
    function refresh() {
      const stop = $("#mes_stop");
      generating = !!stop && getComputedStyle(stop).display !== "none";
      const want = active() ? 1 : 0;
      if (want !== target) {
        target = want;
        kick();
      }
    }
    every(refresh, 400);
    function mounds(seed, n) {
      let s = seed;
      const r = () => (s = s * 16807 % 2147483647) / 2147483647, L2 = [];
      for (let i = 0; i < n; i++) {
        const w = 26 + r() * 30, x = (i + 0.5) / n * (100 - w) * 1.05 + r() * 6, h = 55 + r() * 45;
        L2.push(`radial-gradient(ellipse 50% 100% at 50% 100%,var(--sc-fill) 94%,transparent 100%) ${Math.min(100 - w, x).toFixed(1)}% 100%/${w.toFixed(1)}% ${h.toFixed(0)}% no-repeat`);
      }
      return L2.join(",");
    }
    function cap(host2, kind, key, seed) {
      let el = host2.querySelector(`:scope > .snowcap[data-k="${key}"]`);
      if (!el) {
        el = document.createElement("i");
        el.className = "snowcap " + kind;
        el.dataset.k = key;
        if (kind === "rect") el.style.background = mounds(seed, 3 + seed % 2);
        host2.appendChild(el);
      }
      return el;
    }
    function off(el, mes) {
      let x = 0, y = 0, e = el;
      while (e && e !== mes) {
        x += e.offsetLeft;
        y += e.offsetTop;
        e = e.offsetParent;
      }
      return e === mes ? { x, y } : null;
    }
    function pseudoRect(E, ps, mes) {
      const c = getComputedStyle(E, ps);
      if (c.content === "none" || c.content === "normal" || c.position !== "absolute") return null;
      const pe = getComputedStyle(E).position !== "static" ? E : E.offsetParent;
      if (!pe) return null;
      const b = pe.getBoundingClientRect(), m = mes.getBoundingClientRect(), bw = parseFloat(getComputedStyle(pe).borderLeftWidth) || 0, bt = parseFloat(getComputedStyle(pe).borderTopWidth) || 0;
      const l = parseFloat(c.left), t = parseFloat(c.top), w = parseFloat(c.width), h = parseFloat(c.height);
      if ([l, t, w, h].some(isNaN) || w < 6 || h < 6) return null;
      return { x: b.left + bw + l - m.left, y: b.top + bt + t - m.top, w, h, rad: parseFloat(c.borderTopLeftRadius) || 0 };
    }
    function place(el, r, mes, kind) {
      if (!r) {
        el.style.display = "none";
        return;
      }
      el.style.display = "";
      if (kind === "av") {
        el.style.cssText += `;left:${r.x - r.w * 0.08}px;top:${r.y - r.h * 0.08}px;width:${r.w * 1.16}px;height:${r.h * 1.16}px`;
        return;
      }
      const ins = Math.min((r.rad || 0) * 0.5, r.w * 0.2), w2 = r.w - 2 * ins, ph = w2 < 45 ? Math.max(5, w2 * 0.22) : Math.max(4, Math.min(11, w2 * 0.13));
      el.style.setProperty("--ph", ph + "px");
      el.style.left = r.x + ins + "px";
      el.style.width = w2 + "px";
      el.style.top = r.y - ph * 0.6 + "px";
      el.style.bottom = "auto";
    }
    const mesSeed = (m) => (parseInt(m.getAttribute("mesid") || "1") * 7919 + 13) % 2147483646 + 1;
    function updateMes(mes) {
      if (getComputedStyle(mes).position === "static") {
        mes.style.position = "relative";
        mes.setAttribute("data-snowpos", "");
      }
      const seed = mesSeed(mes), user = mes.getAttribute("is_user") === "true" || mes.classList.contains("is_user");
      const oldAv = mes.querySelector(":scope > .snowcap.av");
      if (oldAv) oldAv.remove();
      const mr = null;
      if (!user) {
        const nt = $(".name_text", mes);
        let rc = null;
        if (nt) {
          const c = getComputedStyle(nt, "::after"), no = off(nt, mes);
          if (no && c.content !== "none" && c.content !== "normal") {
            const bb = c.boxSizing === "border-box", w = parseFloat(c.width) + (bb ? 0 : parseFloat(c.paddingLeft) + parseFloat(c.paddingRight)), h = parseFloat(c.height) + (bb ? 0 : parseFloat(c.paddingTop) + parseFloat(c.paddingBottom));
            if (w > 6 && h > 6) rc = { x: no.x + nt.offsetWidth - w, y: no.y + (nt.offsetHeight - h) / 2, w, h, rad: h / 2 };
          }
        }
        place(cap(mes, "rect", "chip", seed + 5), rc, mes, "rect");
        const bl = $(".mes_block", mes), R1 = bl && pseudoRect(bl, "::after", mes), R2 = pseudoRect(mes, "::after", mes);
        if (R1) {
          const s = R1.w / 362;
          place(cap(mes, "rect", "nx", seed + 6), { x: R1.x + 4 * s, y: R1.y + 90 * s, w: 22 * s, h: 22 * s, rad: 11 * s }, mes, "rect");
          place(cap(mes, "rect", "qt", seed + 7), { x: R1.x + 30 * s, y: R1.y + 128 * s, w: 300 * s, h: 20 * s }, mes, "rect");
        } else {
          place(cap(mes, "rect", "nx", seed + 6), null, mes, "rect");
          place(cap(mes, "rect", "qt", seed + 7), null, mes, "rect");
        }
        if (R2) {
          const s = R2.w / 362;
          place(cap(mes, "rect", "id", seed + 8), { x: R2.x + 340 * s, y: R2.y + 58 * s, w: 22 * s, h: 22 * s, rad: 11 * s }, mes, "rect");
        } else place(cap(mes, "rect", "id", seed + 8), null, mes, "rect");
      }
      if (user) {
        place(cap(mes, "rect", "tile", seed + 1), pseudoRect(mes, "::before", mes), mes, "rect");
        [[".swipeRightBlock", "::before", "c1"], [".swipeRightBlock", "::after", "c2"], [".mes_text", "::before", "c3"]].forEach(([s, p, k], i) => {
          const E = $(s, mes);
          if (E) place(cap(mes, "rect", k, seed + 2 + i), pseudoRect(E, p, mes), mes, "rect");
        });
      }
    }
    function bar() {
      const f = $("#send_form");
      if (!f) return;
      const el = cap(f, "rect", "bar", 4242), w = f.getBoundingClientRect().width;
      el.style.left = w * 0.18 + "px";
      el.style.width = w * 0.64 + "px";
      el.style.setProperty("--ph", "8px");
      el.style.top = "-7px";
    }
    let tm = 0;
    const sched = () => {
      if (asleep || destroyed) return;
      clearTimeout(tm);
      tm = setTimeout(scan, 250);
    };
    function scan() {
      const all = document.querySelectorAll("#chat .mes");
      for (let i = Math.max(0, all.length - 40); i < all.length; i++) updateMes(all[i]);
      bar();
      entry();
    }
    const chat = $("#chat");
    const mo = chat && new MutationObserver(sched), ro = window.ResizeObserver && chat && new ResizeObserver(sched);
    if (mo) mo.observe(chat, { childList: true, subtree: true });
    if (ro) ro.observe(chat);
    on(window, "resize", () => {
      if (!asleep) {
        fit();
        sched();
      }
    });
    on(window, "orientationchange", () => setTimeout(() => {
      if (!asleep) {
        fit();
        sched();
      }
    }, 300));
    on(document, "visibilitychange", () => {
      if (!document.hidden && !asleep) kick();
    });
    const st2 = document.createElement("style");
    st2.id = "snowfx-css2";
    st2.textContent = `html[data-snow-glass] body #bg1:not(#_a):not(#_b){display:block!important;background:var(--sn-wall1,none) center/cover no-repeat!important}
html[data-snow-glass] body #bg_custom:not(#_a):not(#_b){display:block!important;background:var(--sn-wall2,none) center/cover no-repeat!important}
html[data-snow-glass] body:not(#_a):not(#_b){background:transparent!important}
html[data-snow-glass] body #sheld:not(#_a):not(#_b),html[data-snow-glass] body #form_sheld:not(#_a):not(#_b):not(#_c):not(#_d):not(#_e):not(#_f){background:transparent!important}
html[data-snow-glass] body #chat:not(#_a):not(#_b){background:transparent!important}
html[data-snow-glass] body #form_sheld:not(#_a):not(#_b):not(#_c):not(#_d):not(#_e):not(#_f) #send_form{background:color-mix(in srgb,var(--sn-page,#fff) calc((100 - var(--sn-T))*.55%),transparent)!important}
#snowfx-glass{position:fixed;left:0;top:0;width:100vw;height:100vh;height:100dvh;pointer-events:none;z-index:-1;display:none}
html[data-snow-glass] #snowfx-glass{display:block}
#snowfx-glass::before,#snowfx-glass::after{content:"";position:absolute;left:0;top:0;right:0;bottom:0}
#snowfx-glass::before{background:color-mix(in srgb,var(--sn-page,#fff) calc((100 - var(--sn-T))*1%),transparent);-webkit-backdrop-filter:blur(var(--sn-blur)) saturate(1.08);backdrop-filter:blur(var(--sn-blur)) saturate(1.08)}
#snowfx-glass::after{background:url("data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22120%22%20height%3D%22120%22%3E%3Cfilter%20id%3D%22n%22%20x%3D%220%22%20y%3D%220%22%20width%3D%22100%25%22%20height%3D%22100%25%22%3E%3CfeTurbulence%20type%3D%22fractalNoise%22%20baseFrequency%3D%220.8%22%20numOctaves%3D%222%22%20seed%3D%223%22%20stitchTiles%3D%22stitch%22%2F%3E%3CfeColorMatrix%20values%3D%220%200%200%200%20.45%20%200%200%200%200%20.45%20%200%200%200%200%20.45%20%200%200%200%202.6%20-1%22%2F%3E%3C%2Ffilter%3E%3Crect%20width%3D%22120%22%20height%3D%22120%22%20filter%3D%22url(%23n)%22%2F%3E%3C%2Fsvg%3E") 0 0/var(--sn-hgrain-size,120px) var(--sn-hgrain-size,120px) repeat;opacity:var(--sn-hgrain,.22)}
html[data-snow-glass] body #chat .mes:not(#_a):not(#_b):not(#_c):not(#_d):not(#_e){background:transparent!important}
`;
    document.head.appendChild(st2);
    const gl = document.createElement("div");
    gl.id = "snowfx-glass";
    document.body.appendChild(gl);
    const FL = '<svg viewBox="-12 -12 24 24" fill="none" stroke="#8a8a8a" stroke-width="1.5" stroke-linecap="round"><path d="M0-10V10M-8.6-5L8.6 5M-8.6 5L8.6-5"/></svg>';
    const btn = document.createElement("div");
    btn.id = "snowfx-btn";
    btn.innerHTML = FL;
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      e.preventDefault();
      open();
    });
    function entry() {
      const f = $("#send_form");
      if (!f) return;
      if (btn.parentNode !== f) f.appendChild(btn);
      const ta = $("#send_textarea"), b = f.getBoundingClientRect();
      if (ta) {
        const a = ta.getBoundingClientRect();
        btn.style.top = a.top - b.top + Math.min(a.height, 40) / 2 - 20 + "px";
      }
    }
    function setWall() {
      [["#bg1", "--sn-wall1"], ["#bg_custom", "--sn-wall2"]].forEach(([s, v]) => {
        const el = $(s);
        const b = el && el.style.backgroundImage;
        root.style.setProperty(v, b && b !== "none" ? b : "none");
      });
    }
    every(() => {
      if (cfg.glass > 0) setWall();
    }, 1500);
    const mask = document.createElement("div");
    mask.id = "snowfx-mask";
    const pn = document.createElement("div");
    pn.id = "snowfx-panel";
    let tab = 0;
    const TABS = ["下雪", "积雪", "磨砂"];
    const chips = (k, o) => `<div class="sfc">${o.map(([v, n]) => `<i data-k="${k}" data-v="${v}" class="${String(cfg[k]) === String(v) ? "a" : ""}">${n}</i>`).join("")}</div>`;
    const bar_ = (k, vals, label) => {
      const cur = cfg[k];
      let n = 0;
      vals.forEach((v, i) => {
        if (v <= cur + 1e-6) n = i + 1;
      });
      return `<div class="pr"><div class="pb" data-k="${k}">${vals.map((v, i) => `<i class="${i < n ? "a" : ""}"></i>`).join("")}</div><em>${label}</em></div>`;
    };
    const slider = (k, mn, mx, st_, label) => {
      const v = k === "max" ? Math.round(cfg.max * 100) : cfg[k];
      return `<div class="pr"><div class="sl" data-k="${k}" data-mn="${mn}" data-mx="${mx}" data-st="${st_}"><u style="width:${(v - mn) / (mx - mn) * 100}%"></u><b style="left:${(v - mn) / (mx - mn) * 100}%"></b></div><em>${label}</em></div>`;
    };
    const sec = (h, p, body) => `<div class="sfs"><h6>${h}</h6><div class="hn">${p}</div>${body}</div>`;
    const V10 = (k) => Array.from({ length: 10 }, (_, i) => (i + 1) * k);
    function draw() {
      let h = `<div class="sfh"><b>雪 的 设 置</b><u data-close="1">×</u></div><div class="sft">${TABS.map((n, i) => `<i data-tab="${i}" class="${i === tab ? "a" : ""}">${n}</i>`).join("")}</div>`;
      if (tab === 0) h += sec("什么时候下雪", "“只在生成时”：你等回复的时候下，回复完就停，最省电。", chips("mode", [["off", "不下"], ["gen", "只在生成时"], ["on", "一直下"]])) + sec("雪的样子", "粉雪是细小的点，雪片是慢慢转的雪花。", chips("form", [["powder", "粉雪"], ["flake", "雪片"], ["both", "两种都要"]])) + sec("雪的多少", "往右雪越多，手机卡的话就调小一点。", bar_("amount", [1, 2, 3], ["", "小", "中", "大"][cfg.amount])) + sec("风的强度", "往右风越大，雪会被吹得斜着、乱着飞；0 就是没有风。", slider("wind", 0, 100, 1, cfg.wind ? cfg.wind + "%" : "无风"));
      else if (tab === 1) h += sec("积雪样式", "积在头像、小标签和输入栏的上边。", chips("pile", [["off", "不要"], ["A", "柔和"], ["B", "带描边"]])) + sec("最厚能积到多少", "停雪后大约半小时会慢慢化掉；选“一直下”时不会化。", slider("max", 10, 100, 5, Math.round(cfg.max * 100) + "%")) + `<div class="sfx" data-clear="1">一键扫掉积雪（现在 ${Math.round(depth * 100)}%）</div>`;
      else h += sec("背景透明度", "往右越透，能透出你设置的聊天壁纸；0 就是不透明。", slider("glass", 0, 100, 1, cfg.glass ? cfg.glass + "%" : "关")) + sec("模糊程度", "透出壁纸后的朦胧感，和顶栏的磨砂是同一种。", slider("blur", 0, 40, 1, cfg.blur));
      pn.innerHTML = h;
    }
    function paint() {
      root.dataset.snowPile = cfg.pile;
      delete root.dataset.snowThin;
      delete root.dataset.snowNight;
      delete root.dataset.snowThin;
      root.style.setProperty("--sn-T", cfg.glass);
      root.style.setProperty("--sn-blur", cfg.blur + "px");
      if (cfg.glass > 0) root.dataset.snowGlass = "1";
      else delete root.dataset.snowGlass;
      draw();
      sched();
    }
    pn.addEventListener("click", (e) => {
      e.stopPropagation();
      const t = e.target;
      if (t.dataset.close) {
        open(false);
        return;
      }
      if (t.dataset.tab !== void 0) {
        tab = +t.dataset.tab;
        draw();
        return;
      }
      if (t.dataset.clear) {
        setDepth(0);
        draw();
        return;
      }
      const pb = t.closest(".pb");
      if (pb) {
        const k = pb.dataset.k, n = pb.children.length, r = pb.getBoundingClientRect(), idx = Math.max(0, Math.min(n - 1, Math.floor((e.clientX - r.left) / r.width * n)));
        const vals = [1, 2, 3];
        let v2 = vals[idx];
        cfg[k] = v2;
        save();
        fit();
        paint();
        refresh();
        return;
      }
      if (!t.dataset.k) return;
      const v = t.dataset.v;
      cfg[t.dataset.k] = isNaN(v) ? v : +v;
      save();
      paint();
      if (t.dataset.k === "form") fit();
      refresh();
    });
    let drag = null;
    function slide(e) {
      const el = drag, r = el.getBoundingClientRect(), mn = +el.dataset.mn, mx = +el.dataset.mx, s = +el.dataset.st, k = el.dataset.k;
      let f = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), v = Math.round((mn + f * (mx - mn)) / s) * s;
      v = Math.max(mn, Math.min(mx, v));
      const p = (v - mn) / (mx - mn) * 100;
      el.firstChild.style.width = p + "%";
      el.lastChild.style.left = p + "%";
      cfg[k] = k === "max" ? v / 100 : v;
      const em = el.parentNode.lastChild;
      if (k === "max") {
        em.textContent = v + "%";
        setDepth(depth);
      } else if (k === "glass") {
        em.textContent = v ? v + "%" : "关";
        root.style.setProperty("--sn-T", v);
        if (v > 0) root.dataset.snowGlass = "1";
        else delete root.dataset.snowGlass;
        setWall();
      } else if (k === "wind") em.textContent = v ? v + "%" : "无风";
      else {
        em.textContent = v;
        root.style.setProperty("--sn-blur", v + "px");
      }
    }
    pn.addEventListener("pointerdown", (e) => {
      const el = e.target.closest && e.target.closest(".sl");
      if (!el) return;
      drag = el;
      try {
        el.setPointerCapture(e.pointerId);
      } catch (x) {
      }
      slide(e);
      e.preventDefault();
    });
    pn.addEventListener("pointermove", (e) => {
      if (drag) slide(e);
    });
    const endDrag = () => {
      if (drag) {
        drag = null;
        save();
      }
    };
    pn.addEventListener("pointerup", endDrag);
    pn.addEventListener("pointercancel", endDrag);
    document.body.append(mask, pn);
    const open = (f) => {
      entry();
      const on_ = f === void 0 ? !pn.classList.contains("on") : f;
      if (on_) draw();
      pn.classList.toggle("on", on_);
      mask.classList.toggle("on", on_);
      btn.classList.toggle("on", on_);
    };
    mask.addEventListener("click", (e) => {
      e.stopPropagation();
      open(false);
    });
    paint();
    setWall();
    fit();
    refresh();
    sched();
    setTimeout(sched, 1500);
    on(window, "resize", () => {
      if (!asleep) entry();
    });
    window.SnowFX = { open, cfg, scan, setDepth, paint, destroy, __id: ID };
    function sleep() {
      if (asleep) return;
      asleep = true;
      target = 0;
      alpha = 0;
      clearTimeout(tm);
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      [st, st2, cv, btn, mask, pn, gl].forEach((n) => n.remove());
      document.querySelectorAll(".snowcap").forEach((n) => n.remove());
      document.querySelectorAll("[data-snowpos]").forEach((n) => {
        n.style.position = "";
        n.removeAttribute("data-snowpos");
      });
      ["snowPile", "snowThin", "snowNight", "snowGlass"].forEach((k) => delete root.dataset[k]);
      ["--snow-depth", "--sn-T", "--sn-blur", "--sn-wall1", "--sn-wall2"].forEach((v) => root.style.removeProperty(v));
    }
    function wake() {
      if (!asleep) return;
      asleep = false;
      document.head.append(st, st2);
      document.body.append(cv, mask, pn, gl);
      setDepth(depth);
      paint();
      setWall();
      fit();
      refresh();
      entry();
      sched();
    }
    function destroy() {
      if (destroyed) return;
      sleep();
      destroyed = true;
      T.forEach(clearInterval);
      L.forEach((f) => f());
      if (mo) mo.disconnect();
      if (ro) ro.disconnect();
      if (window.SnowFX && window.SnowFX.__id === ID) delete window.SnowFX;
    }
    const host = window.__snowfxHost || null;
    window.__snowfxHost = null;
    T.push(setInterval(() => {
      if (destroyed) return;
      if (host && !host.isConnected) {
        destroy();
        return;
      }
      const m = marker();
      if (m && asleep) wake();
      else if (!m && !asleep) sleep();
    }, 1e3));
    if (!marker()) sleep();
  })();
  mcl.scope.add(() => {
    if (window.SnowFX) window.SnowFX.destroy();
  });
}
