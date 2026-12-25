export default function(mcl) {
  const { window, eventOn, tavern_events } = mcl;
  (() => {
    const W = window.parent || window, D = W.document, ID = "mk-yuki", A = "data-" + ID, TAG = "snow_bar";
    try {
      W.__mkYuki && W.__mkYuki.destroy && W.__mkYuki.destroy();
    } catch (e) {
    }
    D.querySelectorAll("[" + A + "]").forEach((e) => e.remove());
    const log = (...a) => console.warn("[平安夜]", ...a);
    const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
    const rnd = (a, b) => a + Math.random() * (b - a);
    const DPR = Math.min(2, W.devicePixelRatio || 1);
    const ctx = () => {
      try {
        return W.SillyTavern.getContext();
      } catch (e) {
        return null;
      }
    };
    const chatArr = () => ctx()?.chat || [];
    const el = (tag, cls, html) => {
      const n = D.createElement(tag);
      if (cls) n.className = cls;
      n.setAttribute(A, "");
      if (html != null) n.innerHTML = html;
      return n;
    };
    const vw = () => D.documentElement.clientWidth || W.innerWidth;
    const vh = () => W.visualViewport && W.visualViewport.height || W.innerHeight || D.documentElement.clientHeight;
    const DEF = {
      snow: { on: true, lv: 1, wind: true },
      wl: { show: false },
      bg: "frost",
      tn: { d: "", s: 0 },
      img: {},
      bar: { on: true, f: { t: 1, e: 1, q: 1, d: 1, h: 1, p: 1, w: 1, c: 1 }, enter: true, snow: true, tap: true, follow: false, anim: 2 },
      mu: { srv: "netease", lists: [{ id: "def", name: "我的歌", items: [] }], cl: "def", idx: 0, mode: "all", vol: 0.85 }
    };
    const merge = (a, b) => {
      if (!b || typeof b !== "object" || Array.isArray(b)) return b === void 0 ? a : b;
      const o = Array.isArray(a) ? [] : { ...a };
      for (const k of Object.keys(b)) o[k] = a && typeof a[k] === "object" && !Array.isArray(a[k]) ? merge(a[k], b[k]) : b[k];
      return o;
    };
    let C = JSON.parse(JSON.stringify(DEF));
    try {
      C = merge(C, mcl.data.get());
    } catch (e) {
    }
    delete C.mu;
    let saveT = 0;
    const saveOwn = () => {
      clearTimeout(saveT);
      saveT = 0;
      try {
        mcl.data.set(JSON.parse(JSON.stringify(C)));
      } catch (e) {
        log("保存设置失败", e);
      }
    };
    const save = () => {
      if (MU) MU.save();
      clearTimeout(saveT);
      saveT = setTimeout(saveOwn, 400);
    };
    const themeOn = () => {
      try {
        return !!W.getComputedStyle(D.documentElement).getPropertyValue("--mt-zone").trim();
      } catch (e) {
        return false;
      }
    };
    const stops = [];
    const on = (name, fn) => {
      try {
        const ev = tavern_events[name];
        if (ev) {
          const r = eventOn(ev, fn);
          if (r && r.stop) stops.push(r.stop);
        }
      } catch (e) {
        log(e);
      }
    };
    const fmt = (s) => {
      s = Math.max(0, Math.floor(s || 0));
      return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
    };
    const cssStr = (s) => '"' + String(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, " ") + '"';
    const cssUrl = (u) => 'url("' + String(u).replace(/["\\\n]/g, encodeURIComponent) + '")';
    const EZ = "cubic-bezier(.32,.72,0,1)";
    const fx = (n, frames, ms, ease) => {
      try {
        return n && n.animate ? n.animate(frames, { duration: ms, easing: ease || "ease", fill: "none" }) : null;
      } catch (e) {
        return null;
      }
    };
    const fxIn = (n, ms = 520) => fx(n, [{ opacity: 0, filter: "blur(5px)", transform: "translateY(6px)" }, { opacity: 1, filter: "blur(0)", transform: "none" }], ms, EZ);
    const fxDone = (a, fn, ms) => {
      let d = false;
      const go = () => {
        if (!d) {
          d = true;
          fn();
        }
      };
      if (a) a.onfinish = go;
      setTimeout(go, ms + 80);
    };
    let tipEl = null, tipT = 0;
    function tip(m) {
      if (!tipEl) {
        tipEl = el("div", "mk-tip");
        D.body.appendChild(tipEl);
      }
      tipEl.textContent = m;
      tipEl.style.top = (vh() * 0.16 | 0) + "px";
      tipEl.style.left = (vw() / 2 | 0) + "px";
      if (!tipEl.classList.contains("on")) fx(tipEl, [{ opacity: 0, transform: "translate(-50%,-6px)", filter: "blur(4px)" }, { opacity: 1, transform: "translate(-50%,0)", filter: "blur(0)" }], 420, EZ);
      tipEl.classList.add("on");
      clearTimeout(tipT);
      tipT = setTimeout(() => {
        if (!tipEl) return;
        fx(tipEl, [{ opacity: 1, filter: "blur(0)" }, { opacity: 0, filter: "blur(4px)" }], 420);
        tipEl.classList.remove("on");
      }, 2600);
    }
    const LV = [40, 75, 130];
    function crystal(disp, plateOk = true) {
      const S2 = Math.ceil(disp * DPR * 1.25), c = D.createElement("canvas");
      c.width = c.height = S2;
      const g = c.getContext("2d");
      const R = S2 * 0.4, lw = Math.max(0.7, S2 * 0.026), kind = Math.random();
      g.translate(S2 / 2, S2 / 2);
      g.rotate(rnd(0, Math.PI));
      g.lineCap = "round";
      g.lineJoin = "round";
      const arm = [], plate = plateOk && kind < 0.25, nb = plate ? 1 : Math.floor(rnd(2, 4.99));
      for (let b = 0; b < nb; b++) {
        const t = rnd(0.22, 0.82);
        arm.push({ t, l: R * rnd(0.14, 0.34) * (1 - t * 0.45), sub: Math.random() < 0.4 });
      }
      const drawArm = (scale) => {
        const len = R * scale, gr = g.createLinearGradient(0, 0, 0, -len);
        gr.addColorStop(0, "rgba(248,248,244,.95)");
        gr.addColorStop(1, "rgba(248,248,244,.35)");
        g.strokeStyle = gr;
        g.lineWidth = lw;
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(0, -len);
        g.stroke();
        g.lineWidth = lw * 0.8;
        for (const a of arm) {
          if (a.t * R > len) continue;
          const y = -a.t * R, l = a.l * rnd(0.8, 1.1);
          for (const sd of [-1, 1]) {
            const ex = sd * l * 0.866, ey = y - l * 0.5;
            g.beginPath();
            g.moveTo(0, y);
            g.lineTo(ex, ey);
            g.stroke();
            if (a.sub && l > R * 0.18) {
              g.lineWidth = lw * 0.6;
              const mx = ex * 0.55, my = y + (ey - y) * 0.55;
              g.beginPath();
              g.moveTo(mx, my);
              g.lineTo(mx, my - l * 0.35);
              g.stroke();
              g.lineWidth = lw * 0.8;
            }
          }
        }
      };
      g.shadowColor = "rgba(255,255,255,.55)";
      g.shadowBlur = S2 * 0.05;
      for (let k = 0; k < 6; k++) {
        g.save();
        g.rotate(k * Math.PI / 3);
        drawArm(Math.random() < 0.12 ? rnd(0.55, 0.75) : rnd(0.86, 1));
        g.restore();
      }
      if (plate) {
        g.strokeStyle = "rgba(248,248,244,.7)";
        g.lineWidth = lw * 0.8;
        g.beginPath();
        for (let k = 0; k <= 6; k++) {
          const a = k * Math.PI / 3, r = R * 0.26;
          g.lineTo(Math.sin(a) * r, -Math.cos(a) * r);
        }
        g.stroke();
      }
      g.fillStyle = "rgba(250,250,246,.9)";
      g.beginPath();
      g.arc(0, 0, lw * 0.9, 0, 6.28);
      g.fill();
      return c;
    }
    let SPR = null;
    const sprites = () => {
      if (!SPR) {
        SPR = { s: [], m: [], l: [] };
        for (let i = 0; i < 12; i++) {
          SPR.s.push(crystal(9));
          SPR.m.push(crystal(14));
          SPR.l.push(crystal(22));
        }
      }
      return SPR;
    };
    const SN = { cv: null, cx: null, W: 0, H: 0, F: [], GU: [], raf: 0, last: 0, story: null, lp: null, pace: 1, aim: 1, gust: 0, dim: 1, dimAim: 1 };
    const snowState = () => {
      if (C.bar.follow && C.bar.on && SN.story != null) return SN.story < 0 ? { on: false, lv: 0 } : { on: C.snow.on, lv: SN.story };
      return { on: C.snow.on, lv: C.snow.lv };
    };
    function snowMk(top, w = SN.W, h = SN.H) {
      const S = sprites(), r = Math.random(), t = r < 0.58 ? "dot" : r < 0.96 ? "cr" : "bk", z = Math.random();
      const o = { t, z, x: rnd(0, w), y: top ? rnd(-40, -10) : rnd(0, h), ph: rnd(0, 6.28), rot: rnd(0, 6.28), vr: rnd(-6e-3, 6e-3), vx: 0, vy: 0, spin: 0 };
      if (t === "dot") {
        o.r = 0.5 + z * 1.3;
        o.a = 0.12 + z * 0.42;
      } else if (t === "cr") {
        const b = z < 0.5 ? "s" : z < 0.9 ? "m" : "l";
        o.sp = S[b][Math.floor(rnd(0, 12))];
        o.sz = (b === "s" ? 9 : b === "m" ? 14 : 22) * rnd(0.8, 1.1);
        o.a = b === "s" ? rnd(0.45, 0.7) : b === "m" ? rnd(0.6, 0.85) : rnd(0.5, 0.7);
        o.bl = b === "l" ? 0.7 : 0;
      } else {
        o.r = rnd(14, 26);
        o.a = rnd(0.04, 0.08);
        o.z = 1;
      }
      return o;
    }
    function snowSize() {
      if (!SN.cv) return;
      const w = vw(), h = Math.max(vh(), W.innerHeight || 0);
      if (w === SN.W && h === SN.H) return;
      SN.W = w;
      SN.H = h;
      SN.cv.width = Math.round(w * DPR);
      SN.cv.height = Math.round(h * DPR);
      SN.cv.style.width = w + "px";
      SN.cv.style.height = h + "px";
      SN.cx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    function snowFill() {
      const s = snowState();
      SN.F = s.on ? Array.from({ length: LV[s.lv] || 75 }, () => snowMk(false)) : [];
    }
    function snowApply() {
      const s = snowState();
      if (!s.on) {
        SN.F = [];
        if (SN.cx) SN.cx.clearRect(0, 0, SN.W, SN.H);
        return;
      }
      const want = LV[s.lv] || 75;
      if (SN.F.length > want) SN.F.length = want;
      else while (SN.F.length < want) SN.F.push(snowMk(true));
      if (SN.cv && !SN.raf && !D.hidden) SN.raf = W.requestAnimationFrame(snowTick);
    }
    function snowPt(x, y, down) {
      if (!C.snow.wind || !SN.F.length) return;
      const t = performance.now(), lp = SN.lp;
      if (down || !lp) {
        SN.GU.push({ x, y, vx: 0, vy: 0, puff: 1 });
        SN.lp = { x, y, t };
        return;
      }
      const dt = Math.max(8, t - lp.t);
      let vx = (x - lp.x) / dt * 16, vy = (y - lp.y) / dt * 16;
      const sp = Math.hypot(vx, vy);
      if (sp > 40) {
        vx *= 40 / sp;
        vy *= 40 / sp;
      }
      const n = Math.max(1, Math.ceil(Math.hypot(x - lp.x, y - lp.y) / 24));
      for (let i = 1; i <= n && SN.GU.length < 40; i++) SN.GU.push({ x: lp.x + (x - lp.x) * i / n, y: lp.y + (y - lp.y) * i / n, vx, vy });
      SN.lp = { x, y, t };
    }
    function snowGust() {
      if (!SN.GU.length) return;
      const R = 78;
      for (const g of SN.GU) {
        const sp = Math.hypot(g.vx, g.vy);
        for (const f of SN.F) {
          const dx = f.x - g.x, dy = f.y - g.y;
          if (dx > R || dx < -R || dy > R || dy < -R) continue;
          const d = Math.hypot(dx, dy);
          if (d >= R) continue;
          const k = (1 - d / R) * (1 - d / R) * (0.35 + f.z * 0.75), nx = d ? dx / d : Math.random() - 0.5, ny = d ? dy / d : Math.random() - 0.5, side = nx * g.vy - ny * g.vx > 0 ? 1 : -1;
          if (g.puff) {
            f.vx += nx * 2.2 * k;
            f.vy += ny * 2.2 * k - 0.6 * k;
            continue;
          }
          f.vx += (g.vx * 0.16 + nx * sp * 0.11 - ny * side * sp * 0.05) * k;
          f.vy += (g.vy * 0.16 + ny * sp * 0.11 + nx * side * sp * 0.05) * k - sp * 0.025 * k;
          f.spin += side * sp * 2e-3 * k;
        }
      }
      SN.GU.length = 0;
    }
    function snowTick(t) {
      const cx = SN.cx, w = SN.W, h = SN.H, F = SN.F;
      if (!F.length || !cx) {
        cx && cx.clearRect(0, 0, w, h);
        SN.raf = 0;
        return;
      }
      SN.raf = W.requestAnimationFrame(snowTick);
      if (t - SN.last < 33) return;
      SN.last = t;
      cx.clearRect(0, 0, w, h);
      snowGust();
      SN.pace += (SN.aim - SN.pace) * 0.035;
      SN.gust *= 0.962;
      if (SN.gust < 0.01) SN.gust = 0;
      SN.dim += (SN.dimAim - SN.dim) * 0.03;
      const pc = SN.pace, gu = SN.gust, dm = SN.dim;
      for (let i = 0; i < F.length; i++) {
        const f = F[i], v = (f.t === "bk" ? 0.3 : 0.18 + f.z * 0.62) * pc;
        if (f.vx || f.vy) {
          const m = Math.hypot(f.vx, f.vy);
          if (m > 9) {
            f.vx *= 9 / m;
            f.vy *= 9 / m;
          }
          f.x += f.vx;
          f.y += f.vy;
          f.vx *= 0.955;
          f.vy *= 0.955;
          if (m < 0.02) f.vx = f.vy = 0;
        }
        if (f.spin) {
          f.rot += f.spin;
          f.spin *= 0.96;
          if (Math.abs(f.spin) < 5e-4) f.spin = 0;
        }
        f.y += v;
        f.ph += (9e-3 + f.z * 4e-3) * pc;
        f.x += Math.sin(f.ph) * (0.12 + f.z * 0.28) * pc + gu * (0.25 + f.z * 0.9);
        f.rot += f.vr * pc;
        if (f.x < -30) f.x += w + 60;
        else if (f.x > w + 30) f.x -= w + 60;
        if (f.y < -40) f.y += h + 60;
        if (f.y > h + 30) {
          F[i] = snowMk(true);
          continue;
        }
        if (f.t === "dot") {
          const g = cx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.8);
          g.addColorStop(0, "rgba(246,246,242," + f.a * dm + ")");
          g.addColorStop(1, "rgba(246,246,242,0)");
          cx.fillStyle = g;
          cx.beginPath();
          cx.arc(f.x, f.y, f.r * 1.8, 0, 6.28);
          cx.fill();
        } else if (f.t === "cr") {
          cx.save();
          cx.globalAlpha = f.a * dm;
          cx.translate(f.x, f.y);
          cx.rotate(f.rot);
          if (f.bl) cx.filter = "blur(" + f.bl + "px)";
          const s = f.sz * 1.25;
          cx.drawImage(f.sp, -s / 2, -s / 2, s, s);
          cx.restore();
        } else {
          const g = cx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
          g.addColorStop(0, "rgba(242,242,238," + f.a * dm + ")");
          g.addColorStop(0.6, "rgba(242,242,238," + f.a * 0.5 * dm + ")");
          g.addColorStop(1, "rgba(242,242,238,0)");
          cx.fillStyle = g;
          cx.beginPath();
          cx.arc(f.x, f.y, f.r, 0, 6.28);
          cx.fill();
        }
      }
      cx.globalAlpha = 1;
    }
    const snowEv = {
      down: (e) => snowPt(e.clientX, e.clientY, 1),
      move: (e) => {
        if (e.pointerType === "mouse" && !e.buttons) return;
        if (e.pointerType === "touch") return;
        snowPt(e.clientX, e.clientY);
      },
      up: () => {
        SN.lp = null;
      },
      tmove: (e) => {
        const q = e.touches && e.touches[0];
        if (q) snowPt(q.clientX, q.clientY);
      },
      vis: () => {
        if (D.hidden) {
          W.cancelAnimationFrame(SN.raf);
          SN.raf = 0;
        } else if (SN.cv && !SN.raf && SN.F.length) SN.raf = W.requestAnimationFrame(snowTick);
      }
    };
    function snowStart() {
      if (SN.cv) return;
      SN.cv = el("canvas");
      SN.cv.id = "mk-snow";
      SN.cx = SN.cv.getContext("2d");
      D.body.appendChild(SN.cv);
      SN.W = SN.H = 0;
      snowSize();
      snowFill();
      D.addEventListener("pointerdown", snowEv.down, { passive: true, capture: true });
      D.addEventListener("pointermove", snowEv.move, { passive: true, capture: true });
      D.addEventListener("pointerup", snowEv.up, { passive: true, capture: true });
      D.addEventListener("pointercancel", snowEv.up, { passive: true, capture: true });
      D.addEventListener("touchmove", snowEv.tmove, { passive: true, capture: true });
      D.addEventListener("touchend", snowEv.up, { passive: true, capture: true });
      D.addEventListener("visibilitychange", snowEv.vis);
      SN.raf = W.requestAnimationFrame(snowTick);
    }
    function snowStop() {
      W.cancelAnimationFrame(SN.raf);
      SN.raf = 0;
      D.removeEventListener("pointerdown", snowEv.down, { capture: true });
      D.removeEventListener("pointermove", snowEv.move, { capture: true });
      D.removeEventListener("pointerup", snowEv.up, { capture: true });
      D.removeEventListener("pointercancel", snowEv.up, { capture: true });
      D.removeEventListener("touchmove", snowEv.tmove, { capture: true });
      D.removeEventListener("touchend", snowEv.up, { capture: true });
      D.removeEventListener("visibilitychange", snowEv.vis);
      SN.cv?.remove();
      SN.cv = SN.cx = null;
      SN.F = [];
      SN.GU = [];
    }
    let MU = null;
    const { PF, PS, LY, C: MC, pfName, songKey, curList, nowSong, hasSong, isPlaying, isBad, deck, tonight, nwLeft, nwCycle, playAt, playLoose, toggle, skip, seekTo, setMode, songAdd, addFromText, useList, delList: dropList, removeAt } = mcl.player;
    Object.defineProperty(C, "mu", { get: () => MC.mu, enumerable: false });
    const SQ = { q: "", res: null, busy: false, n: 0 };
    const findSong = (s) => curList().findIndex((x) => songKey(x) === songKey(s));
    let lastSong = null;
    function musicStart() {
      if (MU) return;
      MU = mcl.music();
      if (mcl.oldMusic) {
        mcl.shelf.merge(mcl.oldMusic);
        mcl.oldMusic = null;
        saveOwn();
      }
      MU.on("tip", tip);
      MU.on("lists", () => pnRender());
      MU.on("tonight", tnPaint);
      MU.on("state", (ch) => {
        if (PS.song !== lastSong) {
          lastSong = PS.song;
          if (lastSong) SN.gust = 2.4;
        }
        stSync(ch);
      });
      MU.on("lyrics", () => lyReset());
      MU.on("line", () => lyLine());
      MU.on("pos", () => posTick());
      MU.on("timer", () => {
        snowMood();
        nwPaint();
        if (!PS.nw && PS.nwk === 0) {
          lyrBye();
          setTimeout(snowMood, 2700);
        }
      });
    }
    function engineStop() {
      if (MU) {
        MU.release();
        MU = null;
      }
    }
    const tnHTML = () => `<i></i>TONIGHT<em>${tonight()} min</em><span>今夜 · 零点重新计</span>`;
    function tnPaint() {
      const n = WL.node && WL.node.querySelector(".mk-tn");
      if (n) n.innerHTML = tnHTML();
    }
    function nwPaint() {
      const n = $(".mk-nw");
      if (!n) return;
      const m = PS.nw && PS.nw.mode, r = nwLeft();
      n.classList.toggle("on", !!m);
      n.querySelector("b").innerHTML = (m ? "<i></i>" : "") + (!m ? "NIGHT WATCH" : m === "song" ? "THIS SONG" : fmt(Math.ceil(r)));
      n.querySelector("small").textContent = !m ? "守夜 · 未开" : m === "song" ? "守夜 · 这首放完" : "守夜 · 还剩";
    }
    function snowMood() {
      SN.aim = Math.min(PS.st === "paused" && PS.hung ? 0.08 : 1, 0.08 + 0.92 * PS.nwk);
      SN.dimAim = 0.15 + 0.85 * PS.nwk;
    }
    async function searchRun() {
      const w = SQ.q.trim();
      if (!w || !MU) return;
      const n = ++SQ.n;
      SQ.busy = true;
      SQ.res = null;
      pnResults();
      const r = (await MU.search(w)).songs;
      if (n !== SQ.n) return;
      SQ.busy = false;
      SQ.res = r || [];
      if (!r) tip("接口连不上，晚点再试");
      pnResults();
    }
    const MODES = { all: ["順番", "Order"], one: ["一曲", "Repeat"], shuffle: ["シャッフル", "Shuffle"] };
    const LVN = [["Light", "小雪 · ちらちら"], ["Snowy", "中雪 · 降ってる"], ["Heavy", "大雪 · 積もりそう"]];
    const PN = { root: null, shade: null, v: 0, flip: false, edit: false, mini: null, thumb: null, sig: void 0 };
    const $ = (s) => PN.root && PN.root.querySelector(s);
    const $$ = (s) => PN.root ? [...PN.root.querySelectorAll(s)] : [];
    const listName = () => (C.mu.lists.find((l) => l.id === C.mu.cl) || {}).name || "";
    const sw = (on2, a, k) => `<div class="mk-sw${on2 ? " on" : ""}" data-a="${a}"${k ? ` data-k="${k}"` : ""}></div>`;
    function pnHTML() {
      return `<div class="mk-grab" data-a="close"></div>
 <div class="mk-kick"><b class="mk-kk">NOW PLAYING</b> · <span class="mk-kk2">再生中</span></div>
 <div class="mk-links"><span data-a="view" data-k="1">Search<small>搜歌</small></span><span data-a="view" data-k="2">Lists<small>歌单</small></span><span data-a="view" data-k="3">Snow<small>落雪</small></span><span data-a="view" data-k="4">Bar<small>状态栏</small></span><span data-a="view" data-k="5">Photo<small>图片</small></span></div>
 <div class="mk-back" data-a="view" data-k="0">‹ Back 返回</div>
 <div class="mk-body">
  <div class="mk-view">
   <div class="mk-fa" data-a="flip"><div class="mk-vin"></div><div class="mk-arm"></div>
    <div class="mk-ttl"><b></b><small></small><div class="mk-al"></div></div>
    <div class="mk-lyA"><p class="mk-lyc"></p><p class="mk-lyn"></p></div></div>
   <div class="mk-fb" data-a="flip"><div class="mk-hdB"><div class="c"></div><div><b></b><small></small></div></div>
    <div class="mk-lyB"><div class="mk-in2"></div></div></div>
   <div class="mk-ctlA"><div class="mk-bar2" data-a="seek"><i class="mk-pgx"></i></div><div class="mk-tms"><span class="mk-t0">00:00</span><span class="mk-nw" data-a="nw"><b>NIGHT WATCH</b><small>守夜 · 未开</small></span><span class="mk-t1">00:00</span></div>
    <div class="mk-btns"><span class="mk-md" data-a="mode"></span><div class="mk-mid2"><i class="g mk-prev" data-a="prev"></i><div class="mk-play" data-a="play"><i class="mk-ppx"></i></div><i class="g mk-next" data-a="next"></i></div><span class="mk-md r mk-flp" data-a="flip">Lyrics<br>歌词</span></div></div>
   <div class="mk-nxt"><div class="mk-h">UP NEXT · 次の曲</div><div class="mk-q"></div></div>
  </div>
  <div class="mk-view"><div class="mk-sub">
   <div class="mk-sw2">${Object.keys(PF).map((k) => `<span data-a="srv" data-k="${k}"${k === C.mu.srv ? ' class="on"' : ""}>${pfName(k)}</span>`).join("")}</div>
   <div class="mk-inp"><i class="mk-mg"></i><input class="mk-qin" type="search" enterkeyhint="search" placeholder="Song · Artist 歌名 / 歌手" value="${esc(SQ.q)}"><span class="mk-go3" data-a="search">Go 搜</span></div>
   <div class="mk-st">RESULTS · 结果</div><div class="mk-res"></div></div></div>
  <div class="mk-view"><div class="mk-sub">
   <div class="mk-inp"><input class="mk-lin" placeholder="Paste a link 粘贴歌单 / 歌曲链接"><span class="mk-go3" data-a="import">Import 导入</span></div>
   <div class="mk-st">MY LISTS · 我的歌单<span class="mk-edt" data-a="edit"></span></div><div class="mk-lists"></div>
   <div class="mk-st">SONGS · <span class="mk-ln"></span></div><div class="mk-songs"></div></div></div>
  <div class="mk-view"><div class="mk-sub mk-sn2">
   <div class="mk-win2"><canvas class="mk-mini"></canvas><i class="mk-mul"></i></div>
   <div class="mk-snc"><div class="mk-k2">OUTSIDE · 窓の外</div><b class="mk-lvN"></b><small class="mk-lvC"></small>
    <div class="mk-row2"><span>Snow<small>落雪</small></span>${sw(C.snow.on, "snowon")}</div></div>
   <div class="mk-seg4"><i class="mk-kn"></i>${LVN.map((l, i) => `<span data-a="lv" data-k="${i}">${l[0]}<small>${["小雪", "中雪", "大雪"][i]}</small></span>`).join("")}</div>
   <div class="mk-row2 mk-wd"><span>Breeze<small>指尖拂雪</small></span>${sw(C.snow.wind, "wind")}</div>
  </div></div>
  <div class="mk-view"><div class="mk-sub mk-bs">
   <div class="mk-bth" data-a="replay"><div class="mk-bth-in"></div><div class="mk-rp">Replay 重播</div></div>
   <div class="mk-bsh"><div><span class="mk-k2">STATUS BAR · 正文前</span><b>Lamplight<small>灯下の雪</small></b></div>${sw(C.bar.on, "baron")}</div>
   <div class="mk-bss">
    <div class="mk-st">SHOW · 显示内容</div>
    <div class="mk-chips">${[["t", "Title", "标题"], ["e", "English", "英文"], ["q", "Line", "一句话"], ["d", "Date", "日期"], ["h", "Time", "钟点"], ["p", "Place", "地点"], ["w", "Snow", "雪况"], ["c", "Temp", "气温"]].map(([k, en, cn]) => `<span data-a="field" data-k="${k}">${en}<small>${cn}</small></span>`).join("")}</div>
    <div class="mk-st">MOTION · 动效</div>
    <div class="mk-brs">
     <div class="mk-row2"><span>Lights On<small>入场亮灯</small></span>${sw(C.bar.enter, "bopt", "enter")}</div>
     <div class="mk-row2"><span>Falling Snow<small>栏内落雪</small></span>${sw(C.bar.snow, "bopt", "snow")}</div>
     <div class="mk-row2"><span>Tap to Brush<small>点击拂雪</small></span>${sw(C.bar.tap, "bopt", "tap")}</div>
     <div class="mk-row2"><span>Follow Story<small>全屏落雪跟随剧情</small></span>${sw(C.bar.follow, "bopt", "follow")}</div>
    </div>
    <div class="mk-st">ANIMATE · 动画楼层</div>
    <div class="mk-seg3"><i class="mk-kn"></i>${[1, 2, 3].map((n) => `<span data-a="anim" data-k="${n}">Latest ${n}<small>最新 ${n} 层</small></span>`).join("")}</div>
    <div style="height:28px"></div>
   </div></div></div>
  ${phHTML()}
 </div>`;
    }
    function pnSize() {
      if (!PN.root) return;
      const V = W.visualViewport, w = vw(), full = W.innerHeight || vh(), h = V ? V.height : full, oy = V ? V.offsetTop : 0, kb = full - h > 120;
      const ph = kb ? Math.max(260, Math.round(Math.min(580, h - 24))) : Math.min(580, Math.round(h - 70));
      Object.assign(PN.shade.style, { width: w + "px", height: Math.max(full, h) + 200 + "px", top: "0px" });
      Object.assign(PN.root.style, { width: w + "px", height: ph + "px", top: Math.round(oy + h - ph) + "px" });
      PN.root.classList.toggle("mk-kb", kb);
    }
    function pnOpen(v = 0) {
      if (!PN.root) {
        PN.shade = el("div", "mk-shade");
        PN.root = el("div", "mk-pn");
        PN.root.innerHTML = pnHTML();
        D.body.append(PN.shade, PN.root);
        PN.shade.addEventListener("click", pnClose);
        PN.root.addEventListener("click", pnClick);
        PN.root.addEventListener("keydown", (e) => {
          e.stopPropagation();
          if (e.key === "Enter") {
            if (e.target.classList.contains("mk-qin")) {
              SQ.q = e.target.value;
              searchRun();
              e.target.blur();
            } else if (e.target.classList.contains("mk-purl")) {
              phClick("purl");
            } else if (e.target.classList.contains("mk-lin")) {
              const v2 = e.target.value;
              e.target.value = "";
              e.target.blur();
              addFromText(v2);
            }
          }
        });
        PN.root.addEventListener("input", (e) => {
          if (e.target.classList.contains("mk-qin")) SQ.q = e.target.value;
        });
        pnSize();
        void PN.root.offsetWidth;
      }
      if (!PN.root.classList.contains("on")) {
        fx(PN.root, [{ transform: "translateY(105%)" }, { transform: "none" }], 640, EZ);
        fx(PN.shade, [{ opacity: 0 }, { opacity: 1 }], 420);
      }
      PN.shade.classList.add("on");
      PN.root.classList.add("on");
      pnView(v);
      stSync(true);
      posTick();
      nwPaint();
    }
    function pnClose() {
      if (!PN.root) return;
      const r = PN.root, s = PN.shade;
      if (D.activeElement && r.contains(D.activeElement)) D.activeElement.blur();
      const an = fx(r, [{ transform: "none" }, { transform: "translateY(105%)" }], 520, "cubic-bezier(.4,0,.6,1)");
      fx(s, [{ opacity: 1 }, { opacity: 0 }], 460);
      r.classList.remove("on");
      s.classList.remove("on");
      r.style.transform = "translateY(105%)";
      miniStop();
      thumbStop();
      PN.root = PN.shade = null;
      fxDone(an, () => {
        r.remove();
        s.remove();
      }, 520);
      lyrPos();
      if (active && isPlaying()) lyrSync();
    }
    function pnView(v) {
      const was = PN.v;
      PN.v = +v;
      $$(".mk-view").forEach((x, j) => {
        const on2 = j === PN.v;
        if (on2 && was !== PN.v) fxIn(x, 560);
        if (!on2 && j === was && was !== PN.v) fx(x, [{ opacity: 1 }, { opacity: 0 }], 260);
        x.classList.toggle("on", on2);
      });
      $$(".mk-links span").forEach((x) => x.classList.toggle("on", +x.dataset.k === PN.v));
      $(".mk-back").style.display = PN.v ? "block" : "none";
      $(".mk-kick").style.display = PN.v ? "none" : "block";
      if (PN.v === 3) {
        snowPage();
        miniStart();
      } else miniStop();
      if (PN.v === 4) {
        barPage();
        thumbStart();
      } else thumbStop();
      if (PN.v === 5) phPage();
      pnRender();
    }
    function pnRender() {
      if (!PN.root) return;
      if (PN.v === 1) pnResults();
      if (PN.v === 2) pnLists();
    }
    function pnMain(changed) {
      if (!PN.root) return;
      const t = nowSong(), list = curList(), p = isPlaying();
      PN.root.classList.toggle("mk-playing", p);
      PN.root.classList.toggle("mk-paused", !p);
      $(".mk-ppx").className = "mk-ppx" + (p ? " pz" : "");
      const [jp, en] = MODES[C.mu.mode] || MODES.all;
      $(".mk-md").innerHTML = jp + "<br>" + en;
      if (!changed) return;
      const vin = $(".mk-vin"), hc = $(".mk-hdB .c");
      [vin, hc].forEach((n) => {
        if (t && t.cover) n.style.setProperty("--cv", cssUrl(t.cover));
        else n.style.removeProperty("--cv");
      });
      $(".mk-ttl b").textContent = t ? t.title : "Not Playing";
      $(".mk-ttl small").textContent = t ? t.artist || "—" : "未在播放 · 去 Search 搜歌";
      const k = PS.loose ? -1 : C.mu.idx;
      const sig = t ? songKey(t) : "";
      if (PN.sig !== void 0 && PN.sig !== sig) [$(".mk-ttl"), $(".mk-hdB")].forEach((n) => fx(n, [{ opacity: 0, filter: "blur(9px)" }, { opacity: 1, filter: "blur(0)" }], 1400, "cubic-bezier(.2,.7,.25,1)"));
      PN.sig = sig;
      $(".mk-al").innerHTML = esc(listName()) + "<br>" + (t && t.p ? pfName(t.p) : "") + (list.length ? " · " + (k + 1 > 0 ? k + 1 : "—") + " / " + list.length : "");
      $(".mk-hdB b").textContent = t ? t.title : "Not Playing";
      $(".mk-hdB small").textContent = t ? [t.artist, listName()].filter(Boolean).join(" · ") : "未在播放";
      const nx = [];
      if (list.length) for (let i = 1; i <= Math.min(3, list.length - (PS.loose ? 0 : 1)); i++) {
        const j = ((PS.loose ? C.mu.idx - 1 : C.mu.idx) + i) % list.length;
        nx.push([j, list[j]]);
      }
      $(".mk-q").innerHTML = nx.length ? nx.map(([j, s]) => `<div data-a="pick" data-k="${j}">${esc(s.title)}<small>${esc(s.artist || "")}</small></div>`).join("") : '<div class="mk-dim">—<small>歌单是空的</small></div>';
      lyReset();
    }
    function pnResults() {
      const box = $(".mk-res");
      if (!box || PN.v !== 1) return;
      $$(".mk-sw2 span").forEach((x) => x.classList.toggle("on", x.dataset.k === C.mu.srv));
      if (SQ.busy) {
        box.innerHTML = '<div class="mk-empty">Searching · 正在搜…</div>';
        return;
      }
      if (!SQ.res) {
        box.innerHTML = "";
        return;
      }
      if (!SQ.res.length) {
        box.innerHTML = '<div class="mk-empty">Nothing · 没搜到</div>';
        return;
      }
      box.innerHTML = SQ.res.slice(0, 40).map((s, i) => {
        const got = findSong(s) >= 0;
        return `<div class="mk-song" data-a="playres" data-k="${i}"><span class="mk-n2">${String(i + 1).padStart(2, "0")}</span><div class="mk-m"><b>${esc(s.title)}</b><small>${esc(s.artist)}</small></div><span class="mk-pl2${got ? " in" : ""}" data-a="addres" data-k="${i}">${got ? "Added 已加" : "＋"}</span></div>`;
      }).join("");
    }
    function pnLists() {
      const box = $(".mk-lists");
      if (!box || PN.v !== 2) return;
      $(".mk-edt").textContent = PN.edit ? "Done 完成" : "Edit 编辑";
      PN.root.classList.toggle("mk-editing", PN.edit);
      box.innerHTML = C.mu.lists.map((l) => {
        const cv = l.cover || l.items[0] && l.items[0].cover || "";
        return `<div data-a="list" data-k="${esc(l.id)}"${l.id === C.mu.cl ? ' class="on"' : ""}><i${cv ? ` style="background-image:${esc(cssUrl(cv))}"` : ""}></i><b data-a="${PN.edit ? "rename" : "list"}" data-k="${esc(l.id)}">${esc(l.name)}</b><small>${l.srv ? pfName(l.srv) : "Mine 自建"} · ${l.items.length}</small>${PN.edit && C.mu.lists.length > 1 ? `<u data-a="dellist" data-k="${esc(l.id)}">×</u>` : ""}</div>`;
      }).join("");
      $(".mk-ln").textContent = listName();
      const cur = PS.loose ? -1 : C.mu.idx;
      $(".mk-songs").innerHTML = curList().length ? curList().map((s, i) => {
        const bad = isBad(s);
        return `<div class="mk-song${i === cur ? " cur" : ""}${bad ? " lk" : ""}" data-a="pick" data-k="${i}"><span class="mk-n2">${String(i + 1).padStart(2, "0")}</span><div class="mk-m"><b>${esc(s.title)}</b><small>${esc(s.artist || "")}${s.cut ? "<em>PREVIEW · 试听</em>" : ""}${bad ? "<em>UNAVAILABLE · 暂时放不了</em>" : ""}</small>${s.w && s.w.length ? `<small class="mk-w">WITH · 陪过 <span>${s.w.map(esc).join(" · ")}</span></small>` : ""}</div>${PN.edit ? `<span class="mk-pl2" data-a="delsong" data-k="${i}">×</span>` : ""}</div>`;
      }).join("") : '<div class="mk-empty">Empty · 还没有歌</div>';
    }
    function snowPage() {
      const s = C.snow;
      $(".mk-seg4 .mk-kn").style.transform = "translateX(" + s.lv * 100 + "%)";
      $$(".mk-seg4 span").forEach((e, j) => e.classList.toggle("on", j === s.lv));
      $(".mk-lvN").textContent = LVN[s.lv][0];
      $(".mk-lvC").textContent = s.on ? LVN[s.lv][1] : "止んでる · 已关闭";
      const f = C.bar.follow && SN.story != null;
      if (f) $(".mk-lvC").textContent = "Story 跟随剧情中";
    }
    function miniStart() {
      const cv = $(".mk-mini");
      if (!cv || PN.mini) return;
      const w = 124, h = 164;
      cv.width = w * 2;
      cv.height = h * 2;
      const cx = cv.getContext("2d");
      cx.scale(2, 2);
      const M = { cv, cx, F: [], ph: 0, raf: 0, last: 0 };
      M.fill = () => {
        M.F = Array.from({ length: [10, 20, 36][C.snow.lv] }, () => {
          const o = snowMk(false, w, h);
          return o;
        });
      };
      M.fill();
      const tick = (t) => {
        M.raf = W.requestAnimationFrame(tick);
        if (t - M.last < 33) return;
        M.last = t;
        cx.clearRect(0, 0, w, h);
        if (!C.snow.on) return;
        M.ph += 4e-3;
        const g2 = Math.sin(M.ph) * 0.25;
        for (const f of M.F) {
          f.y += f.t === "bk" ? 0.25 : 0.15 + f.z * 0.5;
          f.ph += 0.01;
          f.x += Math.sin(f.ph) * (0.1 + f.z * 0.2) + g2 * f.z;
          if (f.y > 170) {
            f.y = -8;
            f.x = Math.random() * w;
          }
          if (f.x < -10) f.x = 130;
          if (f.x > 134) f.x = -6;
          if (f.t === "cr") {
            cx.save();
            cx.globalAlpha = f.a;
            cx.translate(f.x, f.y);
            cx.rotate(f.rot += f.vr);
            const z = f.sz * 0.85;
            cx.drawImage(f.sp, -z / 2, -z / 2, z, z);
            cx.restore();
          } else {
            const r = f.t === "bk" ? f.r * 0.6 : f.r, gg = cx.createRadialGradient(f.x, f.y, 0, f.x, f.y, r * 1.8);
            gg.addColorStop(0, "rgba(246,246,242," + f.a + ")");
            gg.addColorStop(1, "rgba(246,246,242,0)");
            cx.fillStyle = gg;
            cx.beginPath();
            cx.arc(f.x, f.y, r * 1.8, 0, 6.28);
            cx.fill();
          }
        }
        cx.globalAlpha = 1;
      };
      M.raf = W.requestAnimationFrame(tick);
      PN.mini = M;
    }
    function miniStop() {
      if (PN.mini) {
        W.cancelAnimationFrame(PN.mini.raf);
        PN.mini = null;
      }
    }
    function barPage() {
      const b = C.bar;
      PN.root.classList.toggle("mk-bsOff", !b.on);
      $$(".mk-chips span").forEach((c) => {
        c.classList.toggle("on", !!b.f[c.dataset.k]);
        c.classList.toggle("dep", c.dataset.k === "e" && !b.f.t);
      });
      $(".mk-seg3 .mk-kn").style.transform = "translateX(" + (b.anim - 1) * 100 + "%)";
      $$(".mk-seg3 span").forEach((e) => e.classList.toggle("on", +e.dataset.k === b.anim));
    }
    function thumbStart(replay) {
      const box = $(".mk-bth-in");
      if (!box) return;
      thumbStop();
      const real = BR.chat && BR.chat.querySelector(".mes .mk-ls"), pw = box.parentNode.clientWidth;
      const bw = Math.round(real && real.clientWidth || Math.min(vw(), 640)), s = 0.6;
      Object.assign(box.style, { width: bw + "px", transform: "scale(" + s + ")", left: Math.round((pw - bw * s) / 2) + "px" });
      const data = barSample();
      const bar = barBuild(data, { enter: C.bar.enter, d0: C.bar.enter ? 4 : 0 });
      box.innerHTML = "";
      box.appendChild(bar.el);
      bar.measure();
      barLive(bar, true);
      PN.thumb = bar;
    }
    function thumbStop() {
      if (PN.thumb) {
        barKill(PN.thumb);
        PN.thumb = null;
      }
    }
    function thumbRelayout() {
      if (PN.thumb) barRelayout(PN.thumb, barSample());
    }
    function pnClick(e) {
      const t = e.target.closest("[data-a]");
      if (!t || !PN.root) return;
      const a = t.dataset.a, k = t.dataset.k;
      e.stopPropagation();
      switch (a) {
        case "close":
          pnClose();
          break;
        case "view":
          pnView(+k);
          break;
        case "flip":
          PN.flip = !PN.flip;
          {
            const a1 = $(PN.flip ? ".mk-fb" : ".mk-fa"), a0 = $(PN.flip ? ".mk-fa" : ".mk-fb");
            fx(a1, [{ opacity: 0, filter: "blur(8px)", transform: "translateY(10px)" }, { opacity: 1, filter: "blur(0)", transform: "none" }], 700, EZ);
            fx(a0, [{ opacity: 1, filter: "blur(0)", transform: "none" }, { opacity: 0, filter: "blur(8px)", transform: "scale(.97)" }], 600, EZ);
          }
          PN.root.classList.toggle("mk-ly", PN.flip);
          $(".mk-flp").innerHTML = PN.flip ? "Disc<br>唱片" : "Lyrics<br>歌词";
          $(".mk-kk").textContent = PN.flip ? "LYRICS" : "NOW PLAYING";
          $(".mk-kk2").textContent = PN.flip ? "歌詞" : "再生中";
          lyScroll();
          break;
        case "play":
          toggle();
          break;
        case "prev":
          skip(-1);
          break;
        case "next":
          skip(1);
          break;
        case "nw":
          nwCycle();
          break;
        case "mode":
          setMode(C.mu.mode === "all" ? "one" : C.mu.mode === "one" ? "shuffle" : "all");
          pnMain();
          break;
        case "seek": {
          const r = t.getBoundingClientRect();
          seekTo((e.clientX - r.left) / r.width);
          break;
        }
        case "pick":
          playAt(+k);
          pnRender();
          break;
        case "srv":
          C.mu.srv = k;
          save();
          pnResults();
          if (SQ.q.trim()) searchRun();
          break;
        case "search": {
          const i = $(".mk-qin");
          SQ.q = i.value;
          i.blur();
          searchRun();
          break;
        }
        case "playres": {
          const r = SQ.res && SQ.res[+k];
          if (r) {
            playLoose({ ...r });
            tip("正在播放「" + r.title + "」");
          }
          break;
        }
        case "addres": {
          const r = SQ.res && SQ.res[+k];
          if (r) {
            songAdd(r);
            pnResults();
            stSync(true);
          }
          break;
        }
        case "import": {
          const i = $(".mk-lin"), v = i.value;
          i.value = "";
          i.blur();
          if (v.trim()) addFromText(v);
          else tip("先粘贴一个链接");
          break;
        }
        case "edit":
          PN.edit = !PN.edit;
          pnLists();
          break;
        case "list":
          useList(k);
          pnLists();
          stSync(true);
          break;
        case "rename": {
          const l = C.mu.lists.find((x) => x.id === k);
          const n = l && W.prompt("歌单名字", l.name);
          if (n && n.trim()) {
            l.name = n.trim().slice(0, 16);
            save();
            pnLists();
          }
          break;
        }
        case "dellist":
          if (W.confirm("删掉这个歌单？")) dropList(k);
          break;
        case "delsong": {
          removeAt(+k);
          pnLists();
          stSync(true);
          break;
        }
        case "snowon":
          C.snow.on = !C.snow.on;
          t.classList.toggle("on", C.snow.on);
          save();
          snowApply();
          snowPage();
          break;
        case "wind":
          C.snow.wind = !C.snow.wind;
          t.classList.toggle("on", C.snow.wind);
          save();
          break;
        case "lv": {
          C.snow.lv = +k;
          save();
          const b = $(".mk-lvN");
          b.style.opacity = 0;
          setTimeout(() => {
            snowPage();
            b.style.opacity = 1;
          }, 250);
          $(".mk-seg4 .mk-kn").style.transform = "translateX(" + k * 100 + "%)";
          $$(".mk-seg4 span").forEach((x, j) => x.classList.toggle("on", j === +k));
          snowApply();
          if (PN.mini) PN.mini.fill();
          break;
        }
        case "baron":
          C.bar.on = !C.bar.on;
          t.classList.toggle("on", C.bar.on);
          save();
          barPage();
          barConfig();
          break;
        case "field":
          C.bar.f[k] = C.bar.f[k] ? 0 : 1;
          save();
          barPage();
          thumbRelayout();
          barConfig();
          break;
        case "bopt":
          C.bar[k] = !C.bar[k];
          t.classList.toggle("on", C.bar[k]);
          save();
          if (k === "enter") thumbStart();
          else if (k === "snow" && PN.thumb) barLive(PN.thumb, true);
          if (k === "follow") {
            barStory();
            snowPage();
          }
          barConfig(k);
          break;
        case "anim":
          C.bar.anim = +k;
          save();
          barPage();
          barStill();
          break;
        case "replay":
          thumbStart();
          break;
        default:
          phClick(a, k, t);
      }
    }
    function stSync(changed) {
      pnMain(changed);
      entSync(changed);
      if (PN.v === 2 && changed) pnLists();
      snowMood();
      nwPaint();
    }
    function posTick() {
      const a = deck(), live = !!(a && hasSong() && a.getAttribute("src")), cur = live ? a.currentTime : 0, dur = live && a.duration > 0 && isFinite(a.duration) ? a.duration : 0;
      const L = LY.lines;
      let li = -1, fi = -1;
      for (let i = 0; i < L.length; i++) {
        if (L[i].t > cur + 0.75) break;
        fi = i;
        if (L[i].t <= cur + 0.09) li = i;
      }
      if (li !== LY.li) {
        LY.li = li;
        lyLine();
      }
      if (fi !== LY.fi) {
        LY.fi = fi;
        lyrSync();
      }
      if (!PN.root) return;
      const pg = $(".mk-pgx");
      if (pg) pg.style.width = (dur ? cur / dur * 100 : 0).toFixed(2) + "%";
      const t0 = $(".mk-t0"), t1 = $(".mk-t1");
      if (t0) t0.textContent = fmt(cur);
      if (t1) t1.textContent = fmt(dur);
    }
    function lyReset() {
      const box = $(".mk-in2");
      if (box) box.innerHTML = LY.lines.length ? LY.lines.map((l) => "<p>" + esc(l.x) + "</p>").join("") : '<p class="c">' + (nowSong() ? "No lyrics · 暂无歌词" : "—") + "</p>";
      lyLine();
    }
    function lyLine() {
      const L = LY.lines, i = LY.li, cur = i >= 0 ? L[i].x : "", nx = L[i + 1] ? L[i + 1].x : "";
      if (PN.root) {
        const c = $(".mk-lyc"), n = $(".mk-lyn");
        if (c) c.textContent = L.length ? cur || "…" : nowSong() ? "No lyrics · 暂无歌词" : "";
        if (n) n.textContent = nx;
        lyScroll();
      }
      lyrSync();
    }
    function lyScroll() {
      const box = $(".mk-in2");
      if (!box || !LY.lines.length) return;
      const k = Math.max(0, LY.li);
      [...box.children].forEach((p, j) => p.classList.toggle("c", j === LY.li));
      box.style.transform = "translateY(" + (95 - k * 40) + "px)";
    }
    const ENT = { tb: "", lyr: null, fog: null, bye: false };
    const npHTML = () => {
      const t = nowSong(), p = isPlaying();
      if (!t) return '<i class="mk-dk"></i><b>Music</b><span>· 点歌</span>';
      return `<i class="mk-dk"></i><b>${esc(t.title)}</b>${t.artist ? `<span>· ${esc(t.artist)}</span>` : ""}${p ? '<em class="mk-eqs"><i></i><i></i><i></i></em>' : ""}`;
    };
    function entSync(changed) {
      const t = nowSong(), real = hasSong(), p = isPlaying(), root = D.documentElement.style;
      const sig = t && real ? (p ? 1 : 0) + "|" + t.title + "|" + t.artist : "";
      if (sig !== ENT.tb) {
        ENT.tb = sig;
        if (sig) {
          root.setProperty("--mt-tb-title", cssStr(t.title));
          root.setProperty("--mt-tb-line2", cssStr([t.artist, listName()].filter(Boolean).join(" · ") || "Music"));
          root.setProperty("--mt-tb-now", cssStr(p ? "再生中" : "一時停止"));
          D.documentElement.classList.add("mk-tbm");
        } else entClear();
      }
      const h = npHTML();
      D.querySelectorAll(".mk-np").forEach((n) => {
        if (n.mkH !== h) {
          n.mkH = h;
          n.innerHTML = h;
        }
        n.classList.toggle("mk-on", p);
      });
      if (!p) lyrShow("", "");
      else if (changed) lyrSync();
    }
    function entClear() {
      const root = D.documentElement.style;
      ["--mt-tb-title", "--mt-tb-line2", "--mt-tb-now"].forEach((v) => root.removeProperty(v));
      D.documentElement.classList.remove("mk-tbm");
      ENT.tb = "";
    }
    function npMount() {
      const chat = D.getElementById("chat");
      if (!chat) return;
      const all = chat.querySelectorAll('.mes[is_user="false"]:not([is_system="true"])'), last = all[all.length - 1];
      chat.querySelectorAll(":scope > .mes > .mk-np").forEach((n2) => {
        if (n2.parentNode !== last) n2.remove();
      });
      if (!last || last.querySelector(":scope > .mk-np")) return;
      const n = el("div", "mk-np");
      n.addEventListener("click", (e) => {
        e.stopPropagation();
        pnOpen(0);
      });
      n.mkH = npHTML();
      n.innerHTML = n.mkH;
      n.classList.toggle("mk-on", isPlaying());
      last.appendChild(n);
    }
    function lyrPos() {
      const n = ENT.lyr;
      if (!n) return;
      const f = D.getElementById("send_form") || D.getElementById("form_sheld"), r = f && f.getBoundingClientRect();
      const w = vw(), ft = r && r.top > 0 ? r.top : vh() - 74, top = ft - 46;
      Object.assign(n.style, { left: "28px", width: w - 56 + "px", top: Math.round(top) + "px" });
      if (ENT.fog) Object.assign(ENT.fog.style, { left: "0px", width: w + "px", top: Math.round(top - 34) + "px", height: Math.round(ft + 6 - (top - 34)) + "px" });
    }
    const lyrSync = () => {
      const L = LY.lines, i = LY.fi ?? -1;
      lyrShow(i >= 0 && L[i] ? L[i].x : "", L[i + 1] ? L[i + 1].x : "");
    };
    function lyrShow(cur, nx) {
      if (ENT.bye) return;
      const show = !!(cur || nx) && isPlaying() && !PN.root;
      if (!ENT.lyr) {
        if (!show) return;
        ENT.fog = el("div", "mk-lyrbg");
        D.body.appendChild(ENT.fog);
        ENT.lyr = el("div", "mk-lyr");
        ENT.lyr.addEventListener("click", (e) => {
          e.stopPropagation();
          pnOpen(0);
        });
        D.body.appendChild(ENT.lyr);
        lyrPos();
      }
      const n = ENT.lyr, fg = ENT.fog, was = n.classList.contains("on");
      if (show !== was) {
        fx(fg, show ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 0 }], 1200, "ease");
        fg.classList.toggle("on", show);
        if (!show) {
          n.getAnimations().forEach((x) => x.cancel());
          fx(n, [{ opacity: 1, filter: "blur(0)" }, { opacity: 0, filter: "blur(9px)" }], 700, "cubic-bezier(.5,0,.75,.4)");
        }
      }
      n.classList.toggle("on", show);
      if (!show) {
        n.mkK = null;
        return;
      }
      const k = cur + "\n" + nx;
      if (n.mkK === k) return;
      n.mkK = k;
      lyrPos();
      n.mkNext = [cur, nx];
      const put = () => {
        const [cur2, nx2] = n.mkNext;
        n.getAnimations().forEach((x) => x.cancel());
        n.textContent = "";
        const a1 = el("div", "mk-cur"), b1 = el("div", "mk-nx");
        a1.textContent = cur2;
        b1.textContent = nx2;
        n.append(a1, b1);
        fx(n, [{ opacity: 0, filter: "blur(9px)" }, { opacity: 1, filter: "blur(0)" }], 820, "cubic-bezier(.2,.7,.25,1)");
      };
      if (n.mkBusy) return;
      if (!was || !n.firstChild) {
        put();
        return;
      }
      n.mkBusy = 1;
      n.getAnimations().forEach((x) => x.cancel());
      const an = fx(n, [{ opacity: 1, filter: "blur(0)" }, { opacity: 0, filter: "blur(9px)" }], 560, "cubic-bezier(.5,0,.75,.4)");
      if (an) an.onfinish = null;
      n.style.opacity = "0";
      fxDone(an, () => {
        n.mkBusy = 0;
        n.style.opacity = "";
        put();
      }, 560);
    }
    function lyrBye() {
      if (PN.root || !active) return;
      if (!ENT.lyr) {
        ENT.fog = el("div", "mk-lyrbg");
        D.body.appendChild(ENT.fog);
        ENT.lyr = el("div", "mk-lyr");
        ENT.lyr.addEventListener("click", (e) => {
          e.stopPropagation();
          pnOpen(0);
        });
        D.body.appendChild(ENT.lyr);
      }
      const n = ENT.lyr, fg = ENT.fog;
      ENT.bye = true;
      lyrPos();
      n.getAnimations().forEach((x) => x.cancel());
      n.mkBusy = 0;
      n.mkK = null;
      n.style.opacity = "";
      n.textContent = "";
      const a1 = el("div", "mk-cur"), b1 = el("div", "mk-nx");
      a1.textContent = "おやすみ";
      b1.textContent = "good night";
      n.append(a1, b1);
      if (!fg.classList.contains("on")) fx(fg, [{ opacity: 0 }, { opacity: 1 }], 1400, "ease");
      fg.classList.add("on");
      n.classList.add("on");
      fx(n, [{ opacity: 0, filter: "blur(9px)" }, { opacity: 1, filter: "blur(0)" }], 1800, "cubic-bezier(.2,.7,.25,1)");
      setTimeout(() => {
        if (ENT.lyr !== n) {
          ENT.bye = false;
          return;
        }
        const an = fx(n, [{ opacity: 1, filter: "blur(0)" }, { opacity: 0, filter: "blur(9px)" }], 1600, "cubic-bezier(.5,0,.75,.4)");
        n.style.opacity = "0";
        fx(fg, [{ opacity: 1 }, { opacity: 0 }], 1800, "ease");
        fg.classList.remove("on");
        fxDone(an, () => {
          n.classList.remove("on");
          n.style.opacity = "";
          n.textContent = "";
          ENT.bye = false;
        }, 1600);
      }, 5200);
    }
    const SLOTS = [
      { k: "cover", v: "--mt-cc-cover", en: "Cover", cn: "封面", at: "顶部", d: "角色消息最上面的大图<br>横图最好 · 自动压到 1600px", s: "w", max: 1600 },
      { k: "left", v: "--mt-tb-img-left", en: "Left", cn: "顶栏左", at: "顶栏", d: "顶栏左边的小圆<br>方图最好 · 自动压到 400px", s: "c", max: 400 },
      { k: "right", v: "--mt-tb-img-right", en: "Right", cn: "顶栏右", at: "顶栏", d: "顶栏右边的圆角方块<br>方图最好 · 自动压到 400px", s: "sq", max: 400 },
      { k: "toast", v: "--mt-tb-img-toast", en: "Toast", cn: "通知头像", at: "顶栏", d: "顶栏通知里的小头像<br>方图最好 · 自动压到 400px", s: "c", max: 400 },
      { k: "banner", v: "--mt-tb-img-bg", en: "Banner", cn: "通知底纹", at: "顶栏", d: "顶栏通知的底纹<br>横图最好 · 自动压到 900px", s: "p", max: 900 },
      { k: "attach", v: "--mt-us-att-img", en: "Attach", cn: "附件图", at: "user 消息", d: "user 消息里的附件小图<br>方图最好 · 自动压到 600px", s: "sq", max: 600 },
      { k: "f1", v: "--mt-cc-mutual1", en: "Friend 1", cn: "共同好友", at: "名字下面", d: "名字下面叠着的第一个小头像<br>方图最好 · 自动压到 300px", s: "c", max: 300 },
      { k: "f2", v: "--mt-cc-mutual2", en: "Friend 2", cn: "共同好友", at: "名字下面", d: "名字下面叠着的第二个小头像<br>方图最好 · 自动压到 300px", s: "c", max: 300 },
      { k: "thumb", v: "--mt-cc-thumb", en: "Thumb", cn: "底栏方块", at: "角色消息底栏", d: "角色消息底栏左边的小方块<br>方图最好 · 自动压到 400px", s: "sq", max: 400 },
      { k: "r1", v: "--mt-cc-read1", en: "Read 1", cn: "已读小圆", at: "角色消息底栏", d: "底栏叠着的第一个已读小圆<br>方图最好 · 自动压到 300px", s: "c", max: 300 },
      { k: "r2", v: "--mt-cc-read2", en: "Read 2", cn: "已读小圆", at: "角色消息底栏", d: "底栏叠着的第二个已读小圆<br>方图最好 · 自动压到 300px", s: "c", max: 300 }
    ];
    const MAP = { cover: "left:0;top:0;width:150px;height:118px;border-radius:24px 24px 0 0", left: "left:10px;top:10px;width:16px;height:16px", right: "right:10px;top:10px;width:16px;height:16px;border-radius:5px", toast: "left:32px;top:12px;width:12px;height:12px", banner: "left:30px;top:10px;width:70px;height:16px;border-radius:8px", f1: "left:57px;top:121px;width:9px;height:9px", f2: "left:63px;top:121px;width:9px;height:9px", thumb: "left:16px;top:180px;width:13px;height:13px;border-radius:4px", r1: "left:110px;top:182px;width:9px;height:9px", r2: "left:116px;top:182px;width:9px;height:9px", attach: "left:40px;top:216px;width:12px;height:12px;border-radius:4px" };
    const PH = { sel: "cover", busy: "", file: null };
    const imgApply = () => {
      const st = D.documentElement.style;
      SLOTS.forEach((s) => {
        const u = C.img[s.k];
        if (u) st.setProperty(s.v, cssUrl(u));
        else st.removeProperty(s.v);
      });
    };
    const bgApply = () => D.documentElement.classList.toggle("mk-bg-black", C.bg === "black");
    const bgClear = () => D.documentElement.classList.toggle("mk-bg-black", false);
    const imgClear = () => {
      const st = D.documentElement.style;
      SLOTS.forEach((s) => st.removeProperty(s.v));
    };
    const bgOf = (k) => C.img[k] ? ` style="background-image:${esc(cssUrl(C.img[k]))}"` : "";
    function phHTML() {
      return `<div class="mk-view"><div class="mk-sub mk-ph">
   <div class="mk-map"><div class="mk-cvb"></div>${["banner", "left", "toast", "right", "f1", "f2", "thumb", "r1", "r2", "attach", "cover"].map((k) => `<i class="mk-slot mk-s-${k}" data-a="psel" data-k="${k}" style="${MAP[k]}"></i>`).join("")}
    <div class="mk-mav"></div><div class="mk-mln" style="left:76px;top:125px;width:24px"></div><div class="mk-mln" style="left:16px;right:16px;top:144px"></div><div class="mk-mln" style="left:16px;right:30px;top:152px"></div><div class="mk-mln" style="left:16px;right:22px;top:160px"></div><div class="mk-mln" style="left:16px;right:60px;top:168px"></div><div class="mk-mln mk-mub"></div>
    <div class="mk-mtg">TAP A SLOT · 点一格</div></div>
   <div class="mk-det"></div>
   <div class="mk-st mk-pst">ALL SLOTS · 全部图片栏<u class="mk-pcn"></u></div>
   <div class="mk-all">${SLOTS.map((s) => `<div class="mk-${s.s}" data-a="psel" data-k="${s.k}"><i></i>${s.en}<small>${s.cn}</small></div>`).join("")}</div>
   <div class="mk-st mk-bgst">BACKGROUND · 背景</div>
   <div class="mk-chips mk-bgm">${[["frost", "Frost", "磨砂"], ["black", "Black", "纯黑"]].map((b) => `<span data-a="pbg" data-k="${b[0]}">${b[1]}<small>${b[2]}</small></span>`).join("")}</div>
   <input class="mk-pfile" type="file" accept="image/*" hidden>
   <div style="height:24px"></div></div></div>`;
    }
    function phPage() {
      if (!PN.root) return;
      const s = SLOTS.find((x) => x.k === PH.sel) || SLOTS[0], u = C.img[s.k], n = SLOTS.indexOf(s) + 1;
      $$(".mk-ph [data-k]").forEach((e) => {
        const k = e.dataset.k, has = !!C.img[k];
        e.classList.toggle("on", k === s.k);
        e.classList.toggle("has", has);
        const i = e.tagName === "I" ? e : e.querySelector("i");
        if (i) i.style.backgroundImage = has ? cssUrl(C.img[k]) : "";
      });
      const cv = $(".mk-cvb");
      if (cv) cv.style.backgroundImage = C.img.cover ? cssUrl(C.img.cover) : "";
      $$(".mk-bgm span").forEach((e) => e.classList.toggle("on", e.dataset.k === (C.bg === "black" ? "black" : "frost")));
      $(".mk-pcn").textContent = SLOTS.filter((x) => C.img[x.k]).length + " / " + SLOTS.length + " 已设";
      const name = u ? decodeURIComponent(String(u).split(/[/?#]/).filter(Boolean).pop() || "").slice(0, 28) : "";
      $(".mk-det").innerHTML = `<div class="mk-k2">SLOT ${String(n).padStart(2, "0")} · ${s.at}</div><b>${s.en}<small>${s.cn}</small></b><p>${s.d}</p>
     <div class="mk-pv2 mk-${s.s}"${bgOf(s.k)}>${u ? `<em>${esc(name)}</em>` : "<em>Empty · 未设</em>"}</div>
     <div class="mk-acts"><div class="mk-go4${PH.busy ? " mk-busy" : ""}" data-a="palbum">${PH.busy ? "Uploading<em>上传中</em>" : "Album<em>相册</em>"}</div>${u ? '<div class="mk-lk" data-a="pclear">Clear<small>清除</small></div>' : ""}</div>
     <div class="mk-inp"><input class="mk-purl" placeholder="Paste a link 粘贴链接"><span class="mk-go3 mk-use" data-a="purl">Use 用</span></div>`;
    }
    function phSet(k, url) {
      if (url) C.img[k] = url;
      else delete C.img[k];
      save();
      imgApply();
      phPage();
    }
    async function phShrink(file, max) {
      const url = URL.createObjectURL(file);
      try {
        const im = await new Promise((ok, no) => {
          const i = new W.Image();
          i.onload = () => ok(i);
          i.onerror = no;
          i.src = url;
        });
        const r = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), w = Math.max(1, Math.round(im.naturalWidth * r)), h = Math.max(1, Math.round(im.naturalHeight * r));
        const cv = D.createElement("canvas");
        cv.width = w;
        cv.height = h;
        cv.getContext("2d").drawImage(im, 0, 0, w, h);
        let d = cv.toDataURL("image/webp", 0.86), fmt2 = "webp";
        if (!d.startsWith("data:image/webp")) {
          if (/png|gif/i.test(file.type)) {
            d = cv.toDataURL("image/png");
            fmt2 = "png";
          } else {
            d = cv.toDataURL("image/jpeg", 0.88);
            fmt2 = "jpeg";
          }
        }
        return { b64: d.slice(d.indexOf(",") + 1), fmt: fmt2 };
      } finally {
        URL.revokeObjectURL(url);
      }
    }
    async function phUpload(file) {
      const s = SLOTS.find((x) => x.k === PH.sel);
      if (!s || !file) return;
      PH.busy = s.k;
      phPage();
      try {
        const { b64, fmt: fmt2 } = await phShrink(file, s.max);
        const r = await W.fetch("/api/images/upload", { method: "POST", headers: ctx().getRequestHeaders(), body: JSON.stringify({ image: b64, format: fmt2, ch_name: "平安夜", filename: s.k + "_" + Date.now() }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || !j.path) throw new Error(j.error || r.status);
        PH.busy = "";
        phSet(s.k, String(j.path).replace(/\\/g, "/"));
        tip("「" + s.cn + "」已换上");
      } catch (e) {
        log("上传图片失败", e);
        PH.busy = "";
        phPage();
        tip("上传失败，换张图试试");
      }
    }
    function phClick(a, k, t) {
      if (a === "psel") {
        PH.sel = k;
        phPage();
      } else if (a === "palbum") {
        if (PH.busy) return;
        const f = $(".mk-pfile");
        if (!f) return;
        f.value = "";
        f.onchange = () => phUpload(f.files && f.files[0]);
        f.click();
      } else if (a === "pbg") {
        if ((C.bg || "frost") === k) return;
        C.bg = k;
        save();
        phPage();
        fx(D.getElementById("bg1"), [{ opacity: 0, filter: "blur(8px)" }, { opacity: 1, filter: "blur(0)" }], 1100, EZ);
        bgApply();
        tip(k === "black" ? "已换成纯黑背景" : "已换成磨砂背景");
      } else if (a === "pclear") {
        const s = SLOTS.find((x) => x.k === PH.sel);
        phSet(PH.sel);
        tip("「" + s.cn + "」已清除，回到主题里的原图");
      } else if (a === "purl") {
        const i = $(".mk-purl"), v = (i.value || "").trim();
        i.blur();
        if (!/^(https?:\/\/|\/|user\/|data:image\/)/i.test(v)) {
          tip("先粘贴一个图片链接");
          return;
        }
        phSet(PH.sel, v);
        tip("已换上");
      }
    }
    const WL = { node: null, tab: 0, q: "", data: null, busy: false, open: new Set(), sig: "" };
    const WD = ["日", "月", "火", "水", "木", "金", "土"];
    const toMs = (v) => {
      if (v == null || v === "") return 0;
      if (typeof v === "number") return v < 1e12 ? v * 1e3 : v;
      const s = String(v).trim();
      if (/^\d+$/.test(s)) return toMs(+s);
      let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})\s*@\s*(\d{1,2})h\s*(\d{1,2})m(?:\s*(\d{1,2})s)?(?:\s*(\d{1,3})ms)?/);
      if (m) return new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0)).getTime();
      const t = Date.parse(s.replace(/(\d)(am|pm)$/i, "$1 $2"));
      return isNaN(t) ? 0 : t;
    };
    const md = (ms) => {
      if (!ms) return "—";
      const d = new Date(ms);
      return d.getMonth() + 1 + "/" + String(d.getDate()).padStart(2, "0");
    };
    const ago = (ms) => {
      if (!ms) return "";
      const s = (Date.now() - ms) / 1e3;
      if (s < 60) return "たった今";
      if (s < 3600) return Math.floor(s / 60) + "分前";
      if (s < 86400) return Math.floor(s / 3600) + "時間前";
      if (s < 172800) return "昨日";
      if (s < 604800) return Math.floor(s / 86400) + "日前";
      return md(ms);
    };
    const greet = (h) => h < 5 ? "まだ起きてるの？" : h < 11 ? "おはよう" : h < 17 ? "こんにちは" : h < 22 ? "こんばんは" : "そろそろ寝る？";
    const size = (b) => {
      if (typeof b === "string" && /[a-z]/i.test(b)) return b.replace(/\s*([kmg]?b)$/i, (m, u) => " " + u.toUpperCase());
      b = +b || 0;
      return b > 1048576 ? (b / 1048576).toFixed(2) + " MB" : (b / 1024).toFixed(1) + " KB";
    };
    const hm = (ms) => {
      if (!ms) return "—";
      const d = new Date(ms);
      return md(ms) + " " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
    };
    const clean = (t) => String(t || "").replace(/<(think|thinking)>[\s\S]*?(<\/\1>|$)/gi, "").replace(/<snow_bar>[\s\S]*?(<\/snow_bar>|$)/g, "").replace(/<!--[\s\S]*?(-->|$)/g, "").replace(/【[^】\n]{0,12}(开始|開始)】[\s\S]*?(【[^】\n]{0,12}(结束|終了|結束)】|$)/g, "").replace(/```[\s\S]*?(```|$)/g, "").replace(/<[^>\n]{1,80}>/g, "").replace(/\s+/g, " ").trim();
    const PY = "ABCDEFGHJKLMNOPQRSTWXYZ", PYB = "阿八嚓哒妸发旮哈讥咔垃妈拏噢妑七呥扨它穵夕丫帀";
    let COL = null;
    try {
      COL = new Intl.Collator("zh-Hans-CN-u-co-pinyin");
    } catch (e) {
    }
    const initial = (name) => {
      const c = String(name || "").trim().charAt(0);
      if (!c) return "#";
      if (/[a-z]/i.test(c)) return c.toUpperCase();
      if (/[0-9]/.test(c)) return "#";
      if (!COL || !/[\u4e00-\u9fff]/.test(c)) return "#";
      for (let i = PYB.length - 1; i >= 0; i--) if (COL.compare(c, PYB[i]) >= 0) return PY[i];
      return "#";
    };
    async function wlFetch() {
      const c = ctx();
      if (!c) return [];
      try {
        const r = await W.fetch("/api/chats/recent", { method: "POST", headers: c.getRequestHeaders(), body: JSON.stringify({ max: 200, pinned: [] }), cache: "no-cache" });
        const d = r.ok ? await r.json() : [];
        return Array.isArray(d) ? d : [];
      } catch (e) {
        log("最近聊天读取失败", e);
        return [];
      }
    }
    function wlBuild(list) {
      const c = ctx(), chars = c.characters || [], groups = c.groups || [];
      const native = new Map();
      D.querySelectorAll("#chat .welcomePanel .recentChat").forEach((n) => native.set((n.dataset.group ? "g" + n.dataset.group : "c" + n.dataset.avatar) + "|" + n.dataset.file, n));
      const G = new Map();
      list.forEach((x) => {
        const ch = x.avatar ? chars.find((y) => y.avatar === x.avatar) : null, gr = x.group ? groups.find((y) => y.id === x.group) : null;
        if (!ch && !gr) return;
        const key = gr ? "g" + gr.id : "c" + ch.avatar, name = (gr ? gr.name : ch.name) || "";
        const file = String(x.file_name || "").replace(/\.jsonl$/, ""), t = toMs(x.last_mes);
        const nat = native.get(key + "|" + file);
        const f = { file, t, mes: String(x.mes || ""), n: +x.chat_items || 0, size: size(x.file_size), nat, pinned: !!nat?.querySelector(".recentChatPinned") };
        if (!G.has(key)) G.set(key, { key, name, avatar: ch ? ch.avatar : "", group: gr ? gr.id : "", img: ch ? c.getThumbnailUrl("avatar", ch.avatar) : "", files: [], chid: ch ? chars.indexOf(ch) : -1 });
        G.get(key).files.push(f);
      });
      const talk = [...G.values()].map((g) => {
        g.files.sort((a, b) => b.pinned - a.pinned || b.t - a.t);
        g.t = Math.max(...g.files.map((f) => f.t));
        g.pin = g.files.some((f) => f.pinned);
        return g;
      }).sort((a, b) => b.pin - a.pin || b.t - a.t);
      const contacts = chars.map((ch, i) => {
        const g = G.get("c" + ch.avatar), fs = g ? g.files : [];
        return { i, name: ch.name || "", img: c.getThumbnailUrl("avatar", ch.avatar), n: fs.length, floors: fs.reduce((s, f) => s + f.n, 0), first: fs.length ? Math.min(...fs.map((f) => f.t).filter(Boolean)) : 0, last: fs.length ? Math.max(...fs.map((f) => f.t)) : 0, added: toMs(ch.create_date || ch.date_added), g };
      });
      return { talk, contacts, ver: (D.querySelector("#chat .welcomeHeaderVersionDisplay")?.textContent || "").trim() };
    }
    const av = (img, cls = "") => `<div class="mk-av${cls}"${img ? ` style="background-image:${esc(cssUrl(img))}"` : ""}></div>`;
    function wlTalk(d) {
      const q = WL.q.trim().toLowerCase(), T = d.talk.filter((g) => !q || g.name.toLowerCase().includes(q));
      const files = T.reduce((s, g) => s + g.files.length, 0);
      if (!T.length) return `<div class="mk-sec"><span>キャラクター</span><span>0</span></div><div class="mk-none">${q ? "Not found · 没找到" : "No chats yet · 还没有聊天"}</div>`;
      return `<div class="mk-sec"><span>キャラクター</span><span class="mk-eye${C.wl.show ? " on" : ""}" data-a="eye"><i></i>${C.wl.show ? "Hide<small>隐藏</small>" : "Show<small>显示</small>"}</span><span>${T.length}人 · ${files}件</span></div>` + T.map((g) => {
        const f0 = g.files[0], open = WL.open.has(g.key);
        return `<div class="mk-grow${open ? " open" : ""}${g.pin ? " pin" : ""}" data-key="${esc(g.key)}"><div class="mk-row" data-a="grp">${av(g.img)}<div class="mk-mid"><div class="mk-t1"><b>${esc(g.name)}</b><span class="mk-cnt">${g.files.length} 件</span><u></u><time>${md(g.t)}</time></div><div class="mk-pv">${esc(clean(f0.mes).slice(0, 120)) || "…"}</div><div class="mk-meta"><span class="mk-n">${f0.n}</span>最新のトーク · ${ago(g.t)}${g.pin ? '<span class="mk-sp"></span><i class="mk-ic pin on"></i>' : ""}</div></div><div class="mk-chev"></div></div>
  <div class="mk-files"><div>${g.files.map((f, j) => `<div class="mk-file${j === 0 ? " cur" : ""}" data-a="openf" data-k="${j}"><div class="mk-fm"><b>${esc(clean(f.mes).slice(0, 200)) || "…"}</b><small><em>${hm(f.t)}</em> · ${f.n} フロア · ${f.size}</small></div>${f.nat ? `<i class="mk-ic pin${f.pinned ? " on" : ""}" data-a="nat" data-k="${j}" data-b="pinChat"></i><i class="mk-ic ed" data-a="nat" data-k="${j}" data-b="renameChat"></i><i class="mk-ic del" data-a="nat" data-k="${j}" data-b="deleteChat"></i>` : ""}</div>`).join("")}${g.chid >= 0 ? '<div class="mk-newf" data-a="newf">＋ 新しいトーク · 新聊天</div>' : ""}</div></div></div>`;
      }).join("");
    }
    function wlContacts(d) {
      const q = WL.q.trim().toLowerCase(), all = d.contacts.filter((x) => !q || x.name.toLowerCase().includes(q));
      const week = Date.now() - 7 * 864e5;
      const recent = q ? [] : d.contacts.slice().sort((a, b) => b.added - a.added).slice(0, 5);
      let h = "";
      if (recent.length) h += `<div class="mk-sec"><span>最近追加</span><span>自動で追加 · ${d.contacts.length}人</span></div><div class="mk-recent">${recent.map((x) => `<div data-a="contact" data-k="${x.i}"${x.added > week ? ' class="new"' : ""}>${av(x.img)}<span>${esc(x.name)}</span></div>`).join("")}</div>`;
      const groups = new Map();
      all.slice().sort((a, b) => COL ? COL.compare(a.name, b.name) : a.name.localeCompare(b.name)).forEach((x) => {
        const k = initial(x.name);
        if (!groups.has(k)) groups.set(k, []);
        groups.get(k).push(x);
      });
      const keys = [...groups.keys()].sort((a, b) => a === "#" ? 1 : b === "#" ? -1 : a.localeCompare(b));
      if (!keys.length) return h + `<div class="mk-none">${q ? "Not found · 没找到" : "No contacts · 还没有角色"}</div>`;
      keys.forEach((k) => {
        h += `<div class="mk-idx">${k}</div>` + groups.get(k).map((x) => `<div class="mk-crow" data-a="contact" data-k="${x.i}">${av(x.img, " s")}<div class="mk-mid"><b>${esc(x.name)}</b><p>${x.n ? `トーク ${x.n} · ${x.floors} フロア · 初めて ${md(x.first)}` : "まだ話してない · 还没聊过"}</p></div><div class="r"><b>${x.last ? md(x.last) : "—"}</b>${x.last ? "最後" : ""}</div></div>`).join("");
      });
      return h;
    }
    function wlHTML(d) {
      const now = new Date(), last = d.talk[0], s = snowState();
      return `<div class="mk-date">${now.getMonth() + 1}月${now.getDate()}日 ${WD[now.getDay()]}曜日 · ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}</div>
 <div class="mk-hello"><div><b>${greet(now.getHours())}</b><small>${last ? "最後のトーク · " + ago(last.t) : "はじめまして"}</small></div><div class="mk-tn">${tnHTML()}</div></div>
 <div class="mk-nowl" data-a="music"><div class="mk-np mk-np-w">${npHTML()}</div><span class="mk-sp"></span><u>Snow · ${s.on ? ["小雪", "中雪", "大雪"][s.lv] : "已停"}</u></div>
 <div class="mk-search"><i></i><input class="mk-wq" type="search" placeholder="検索 · 搜索" value="${esc(WL.q)}"></div>
 <div class="mk-seg"><div data-a="tab" data-k="0"${WL.tab === 0 ? ' class="on"' : ""}>トーク<span>${d.talk.length}人</span></div><div data-a="tab" data-k="1"${WL.tab === 1 ? ' class="on"' : ""}>連絡先<span>${d.contacts.length}</span></div></div>
 <div class="mk-tabc">${WL.tab === 0 ? wlTalk(d) : wlContacts(d)}</div>
 <div class="mk-foot">${esc(d.ver ? "SillyTavern " + d.ver : "SillyTavern")}</div>`;
    }
    function wlPaint() {
      if (!WL.node || !WL.data) return;
      const y = WL.node.querySelector(".mk-wq"), f = y && D.activeElement === y;
      WL.node.innerHTML = wlHTML(WL.data);
      if (f) {
        const n = WL.node.querySelector(".mk-wq");
        n.focus();
        n.setSelectionRange(n.value.length, n.value.length);
      }
    }
    function wlTabOnly() {
      const t = WL.node && WL.node.querySelector(".mk-tabc");
      if (t) t.innerHTML = WL.tab === 0 ? wlTalk(WL.data) : wlContacts(WL.data);
    }
    async function wlOpenChat(g, f) {
      if (f.nat && f.nat.isConnected) {
        f.nat.click();
        return;
      }
      const c = ctx();
      try {
        if (g.group) {
          await c.openGroupChat(g.group, f.file);
          return;
        }
        if (g.chid < 0) return;
        await c.selectCharacterById(g.chid);
        if (c.getCurrentChatId() !== f.file) await ctx().openCharacterChat(f.file);
      } catch (e) {
        log(e);
        tip("打不开这个聊天");
      }
    }
    async function wlClick(e) {
      const t = e.target.closest("[data-a]");
      if (!t || !WL.data) return;
      const a = t.dataset.a, k = t.dataset.k, gEl = t.closest(".mk-grow"), g = gEl && WL.data.talk.find((x) => x.key === gEl.dataset.key);
      e.stopPropagation();
      if (a === "tab") {
        if (WL.tab === +k) return;
        WL.tab = +k;
        WL.node.querySelectorAll(".mk-seg>div").forEach((x) => x.classList.toggle("on", +x.dataset.k === WL.tab));
        wlTabOnly();
        fxIn(WL.node.querySelector(".mk-tabc"), 560);
      } else if (a === "music") pnOpen(0);
      else if (a === "eye") {
        C.wl.show = !C.wl.show;
        save();
        WL.node.querySelectorAll(".mk-grow:not(.open) .mk-pv").forEach((p) => fx(p, C.wl.show ? [{ filter: "blur(3.2px)", opacity: 0.75 }, { filter: "blur(0)", opacity: 1 }] : [{ filter: "blur(0)", opacity: 1 }, { filter: "blur(3.2px)", opacity: 0.75 }], 600));
        WL.node.classList.toggle("mk-show", C.wl.show);
        t.classList.toggle("on", C.wl.show);
        t.innerHTML = "<i></i>" + (C.wl.show ? "Hide<small>隐藏</small>" : "Show<small>显示</small>");
      } else if (a === "grp" && g) {
        const fl = gEl.querySelector(".mk-files"), h0 = fl.offsetHeight;
        gEl.classList.toggle("open");
        const op = gEl.classList.contains("open");
        if (op) WL.open.add(g.key);
        else WL.open.delete(g.key);
        const h1 = op ? fl.firstElementChild.scrollHeight : 0;
        fx(fl, [{ height: h0 + "px" }, { height: h1 + "px" }], 480, EZ);
        if (op) fx(fl.firstElementChild, [{ opacity: 0, filter: "blur(4px)" }, { opacity: 1, filter: "blur(0)" }], 560);
        const pv = gEl.querySelector(".mk-pv");
        if (pv && !op) fx(pv, [{ opacity: 0 }, { opacity: W.getComputedStyle(pv).opacity }], 480);
      } else if (a === "openf" && g) wlOpenChat(g, g.files[+k]);
      else if (a === "nat" && g) {
        const f = g.files[+k], b = f.nat && f.nat.querySelector("." + t.dataset.b);
        if (b) b.click();
      } else if (a === "newf" && g) {
        try {
          await ctx().selectCharacterById(g.chid);
          setTimeout(() => D.getElementById("option_start_new_chat")?.click(), 300);
        } catch (err) {
          log(err);
        }
      } else if (a === "contact") {
        const x = WL.data.contacts.find((y) => y.i === +k);
        if (!x) return;
        if (x.g && x.g.files.length) wlOpenChat(x.g, x.g.files[0]);
        else {
          try {
            await ctx().selectCharacterById(x.i);
          } catch (err) {
            log(err);
          }
        }
      }
    }
    async function wlCheck() {
      const chat = D.getElementById("chat");
      if (!chat) return;
      const panel = chat.querySelector(":scope > .welcomePanel, .welcomePanel");
      const isW = !!panel && ctx()?.getCurrentChatId?.() === void 0;
      if (!isW) {
        if (WL.node) {
          WL.node.remove();
          WL.node = null;
        }
        chat.classList.remove("mk-welcome");
        return;
      }
      chat.classList.add("mk-welcome");
      if (!WL.node || !WL.node.isConnected) {
        WL.node = el("div", "mk-wel" + (C.wl.show ? " mk-show" : ""));
        WL.node.addEventListener("click", wlClick);
        WL.node.addEventListener("input", (e) => {
          if (e.target.classList.contains("mk-wq")) {
            WL.q = e.target.value;
            wlTabOnly();
          }
        });
        WL.node.addEventListener("keydown", (e) => e.stopPropagation());
        chat.insertBefore(WL.node, chat.firstChild);
        if (WL.data) wlPaint();
        fxIn(WL.node, 700);
      }
      const sig = panel.querySelectorAll(".recentChat").length + "|" + [...panel.querySelectorAll(".recentChat")].map((n) => n.dataset.file + (n.querySelector(".recentChatPinned") ? "*" : "")).join(",");
      if (sig === WL.sig && WL.data) return;
      if (WL.busy) return;
      WL.busy = true;
      WL.sig = sig;
      try {
        const list = await wlFetch();
        WL.data = wlBuild(list);
        wlPaint();
      } finally {
        WL.busy = false;
      }
    }
    function wlStop() {
      WL.node?.remove();
      WL.node = null;
      WL.data = null;
      WL.sig = "";
      D.getElementById("chat")?.classList.remove("mk-welcome");
    }
    const LAMP_DEFS = '<defs>\n<linearGradient id="mkLpIron" x1="0" x2="1"><stop offset="0" stop-color="#121212"/><stop offset=".35" stop-color="#5e5e5c"/><stop offset=".5" stop-color="#9a9a98"/><stop offset=".65" stop-color="#3a3a39"/><stop offset="1" stop-color="#0e0e0e"/></linearGradient>\n<linearGradient id="mkLpIronV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a7a78"/><stop offset=".5" stop-color="#2a2a29"/><stop offset="1" stop-color="#101010"/></linearGradient>\n<linearGradient id="mkLpGlass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a3834" stop-opacity=".9"/><stop offset=".25" stop-color="#d8d2c4" stop-opacity=".55"/><stop offset=".5" stop-color="#fffaf0" stop-opacity=".9"/><stop offset=".75" stop-color="#d8d2c4" stop-opacity=".55"/><stop offset="1" stop-color="#3a3834" stop-opacity=".9"/></linearGradient>\n<linearGradient id="mkLpGlassOff" x1="0" x2="1"><stop offset="0" stop-color="#151515"/><stop offset=".5" stop-color="#3a3a38"/><stop offset="1" stop-color="#151515"/></linearGradient>\n<radialGradient id="mkLpCore"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#fff8ea" stop-opacity=".85"/><stop offset="1" stop-color="#fff2dc" stop-opacity="0"/></radialGradient>\n<radialGradient id="mkLpHalo"><stop offset="0" stop-color="#fff8ea" stop-opacity=".42"/><stop offset=".25" stop-color="#fff4e2" stop-opacity=".16"/><stop offset=".6" stop-color="#fff" stop-opacity=".04"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>\n<linearGradient id="mkLpCone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6e6" stop-opacity=".2"/><stop offset=".6" stop-color="#fff6e6" stop-opacity=".06"/><stop offset="1" stop-color="#fff6e6" stop-opacity="0"/></linearGradient>\n<radialGradient id="mkLpPool"><stop offset="0" stop-color="#fffaf0" stop-opacity=".28"/><stop offset=".6" stop-color="#fffaf0" stop-opacity=".07"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>\n<linearGradient id="mkLpSnow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#e6e4de"/><stop offset="1" stop-color="#9a9894"/></linearGradient>\n<linearGradient id="mkLpIce" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity=".1"/></linearGradient>\n<linearGradient id="mkLpCurb" x1="40" x2="250" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><filter id="mkLpB6" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>\n<filter id="mkLpB1" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.2"/></filter>\n</defs>', LAMP_BODY = '<g class="far" style="--dl:0.6s" filter="url(#mkLpB1)"><circle cx="214" cy="149.3" r="18.2" fill="url(#mkLpHalo)"/><path d="M210.4 151.4 L217.6 151.4 L224.4 193 L203.6 193Z" fill="url(#mkLpCone)" opacity=".7"/><ellipse cx="214" cy="193" rx="13.0" ry="1.6" fill="url(#mkLpPool)"/><path d="M214 154.0 V193" stroke="#3a3a38" stroke-width="0.78"/><path d="M212.2 147.2 H215.8 L215.3 151.4 H212.7Z" fill="#fff8ea" fill-opacity=".85"/><path d="M211.1 147.2 Q214 144.6 216.9 147.2Z" fill="#d8d6d0"/><circle cx="214" cy="149.3" r="1.5" fill="#fff"/></g><g class="far" style="--dl:1.2s" filter="url(#mkLpB1)"><circle cx="178" cy="130.8" r="28.0" fill="url(#mkLpHalo)"/><path d="M172.4 134.0 L183.6 134.0 L194.0 198 L162.0 198Z" fill="url(#mkLpCone)" opacity=".7"/><ellipse cx="178" cy="198" rx="20.0" ry="2.4" fill="url(#mkLpPool)"/><path d="M178 138.0 V198" stroke="#3a3a38" stroke-width="1.20"/><path d="M175.2 127.6 H180.8 L180.0 134.0 H176.0Z" fill="#fff8ea" fill-opacity=".85"/><path d="M173.6 127.6 Q178 123.6 182.4 127.6Z" fill="#d8d6d0"/><circle cx="178" cy="130.8" r="2.0" fill="#fff"/></g><g class="far" style="--dl:1.8s" filter="url(#mkLpB1)"><circle cx="141" cy="103.2" r="42.0" fill="url(#mkLpHalo)"/><path d="M132.6 108.0 L149.4 108.0 L165.0 204 L117.0 204Z" fill="url(#mkLpCone)" opacity=".7"/><ellipse cx="141" cy="204" rx="30.0" ry="3.6" fill="url(#mkLpPool)"/><path d="M141 114.0 V204" stroke="#3a3a38" stroke-width="1.80"/><path d="M136.8 98.4 H145.2 L144.0 108.0 H138.0Z" fill="#fff8ea" fill-opacity=".85"/><path d="M134.4 98.4 Q141 92.4 147.6 98.4Z" fill="#d8d6d0"/><circle cx="141" cy="103.2" r="2.6" fill="#fff"/></g><path d="M40 219 Q150 207 250 192" fill="none" stroke="url(#mkLpCurb)" stroke-width=".5"/><path class="cone" d="M80 84 L104 84 L176 226 L18 226Z" fill="url(#mkLpCone)" filter="url(#mkLpB6)"/>\n<ellipse class="pool" cx="96" cy="214" rx="96" ry="10" fill="url(#mkLpPool)"/>\n<circle class="halo" cx="92" cy="60" r="84" fill="url(#mkLpHalo)"/>\n<g class="body">\n <path d="M89.6 86 H94.4 L95 214 H89 Z" fill="url(#mkLpIron)"/>\n <path d="M90.6 88 V212" stroke="#fff" stroke-opacity=".18" stroke-width=".35"/>\n <rect x="87.4" y="122" width="9.2" height="2.6" rx="1.3" fill="url(#mkLpIron)"/><rect x="88.2" y="125.4" width="7.6" height="1.2" rx=".6" fill="url(#mkLpIron)"/>\n <path d="M86.6 176 h10.8 l-.8 3 h-9.2z" fill="url(#mkLpIron)"/>\n <path d="M84 206 Q92 200 100 206 L102 216 H82Z" fill="url(#mkLpIron)"/>\n <path d="M86 78 H98 L96.4 84 Q92 87 87.6 84Z" fill="url(#mkLpIronV)"/><rect x="85" y="76.6" width="14" height="2" rx="1" fill="url(#mkLpIron)"/>\n <path d="M79 44 H105 L100 74 H84Z" fill="url(#mkLpGlassOff)"/>\n <g class="on1"><path d="M79 44 H105 L100 74 H84Z" fill="url(#mkLpGlass)"/><ellipse cx="92" cy="58" rx="8" ry="12" fill="url(#mkLpCore)"/><path d="M90.4 60 q1.6 -4 3.2 0" fill="none" stroke="#fff" stroke-width=".5"/></g>\n <path d="M79 44 H105 L100 74 H84Z M87.6 44 L89.4 74 M96.4 44 L94.6 74" fill="none" stroke="#1a1a1a" stroke-width=".9" stroke-linejoin="round"/>\n <path d="M79.6 44.6 L84.5 73.4" stroke="#fff" stroke-opacity=".28" stroke-width=".4"/>\n <rect x="82.4" y="72.6" width="19.2" height="2.6" rx="1.2" fill="url(#mkLpIron)"/>\n <path d="M72.5 42.6 Q92 24 111.5 42.6 L108.6 44.4 Q92 33.4 75.4 44.4Z" fill="url(#mkLpIronV)"/>\n <path d="M75 42.4 Q92 27.8 109 42.4" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width=".35"/>\n <rect x="76" y="43.4" width="32" height="2" rx="1" fill="url(#mkLpIron)"/>\n <path d="M92 16 L93.1 24 H90.9Z" fill="url(#mkLpIron)"/><circle cx="92" cy="26.4" r="2.4" fill="url(#mkLpIron)"/>\n</g>\n<g class="snowcap">\n <path d="M71.8 42.2 Q75 37.6 80 35.6 Q86 31.6 92 31.2 Q98.4 31.6 104 35.6 Q109.4 37.8 112.2 42.2 Q110 40.4 107.4 41 Q104.6 38.4 101.4 39.4 Q97.6 36.6 93.4 37.8 Q89 36.4 85.6 38.6 Q81.4 37.6 78.6 40.4 Q75 39.6 71.8 42.2Z" fill="url(#mkLpSnow)"/>\n <path d="M89.4 26.2 Q92 22.2 94.6 26.2 Q92 25.2 89.4 26.2Z" fill="url(#mkLpSnow)"/>\n <path d="M84.6 77 Q92 74.6 99.4 77 Q92 76.2 84.6 77Z" fill="url(#mkLpSnow)"/>\n <path d="M86.8 122.4 Q92 119.6 97.2 122.4Z" fill="url(#mkLpSnow)"/>\n</g>\n<g fill="url(#mkLpIce)">\n <path class="ici" style="--dl:3.0s" d="M77.6 45.2 l.8 0 l-.4 5z"/><path class="ici" style="--dl:3.3s" d="M81 45.2 l.9 0 l-.45 3.2z"/><path class="ici" style="--dl:3.1s" d="M103 45.2 l.9 0 l-.45 4.2z"/><path class="ici" style="--dl:3.5s" d="M106.2 45.2 l.7 0 l-.35 6.4z"/><path class="ici" style="--dl:3.2s" d="M98.6 75.2 l.6 0 l-.3 3z"/>\n</g>\n<circle class="drip" style="--dl:4s" cx="106.55" cy="52" r=".6" fill="#fff"/><circle class="drip" style="--dl:7.2s" cx="77.95" cy="50.6" r=".55" fill="#fff"/>\n<ellipse class="fp" style="--dl:3.60s" cx="76" cy="215.6" rx="1.6" ry=".55" fill="#000" fill-opacity="0.50" stroke="#fff" stroke-opacity="0.12" stroke-width=".3" transform="rotate(-6 76 215.6)"/><ellipse class="fp" style="--dl:3.78s" cx="84" cy="216.39999999999998" rx="1.6" ry=".55" fill="#000" fill-opacity="0.46" stroke="#fff" stroke-opacity="0.11" stroke-width=".3" transform="rotate(-6 84 215.2)"/><ellipse class="fp" style="--dl:3.96s" cx="92" cy="216.4" rx="1.6" ry=".55" fill="#000" fill-opacity="0.41" stroke="#fff" stroke-opacity="0.10" stroke-width=".3" transform="rotate(-6 92 216.4)"/><ellipse class="fp" style="--dl:4.14s" cx="101" cy="217.2" rx="1.6" ry=".55" fill="#000" fill-opacity="0.36" stroke="#fff" stroke-opacity="0.09" stroke-width=".3" transform="rotate(-6 101 216.0)"/><ellipse class="fp" style="--dl:4.32s" cx="110" cy="217.4" rx="1.6" ry=".55" fill="#000" fill-opacity="0.32" stroke="#fff" stroke-opacity="0.08" stroke-width=".3" transform="rotate(-6 110 217.4)"/><ellipse class="fp" style="--dl:4.50s" cx="120" cy="218.2" rx="1.6" ry=".55" fill="#000" fill-opacity="0.28" stroke="#fff" stroke-opacity="0.07" stroke-width=".3" transform="rotate(-6 120 217.0)"/><ellipse class="fp" style="--dl:4.68s" cx="131" cy="218.6" rx="1.6" ry=".55" fill="#000" fill-opacity="0.23" stroke="#fff" stroke-opacity="0.06" stroke-width=".3" transform="rotate(-6 131 218.6)"/><ellipse class="fp" style="--dl:4.86s" cx="143" cy="219.39999999999998" rx="1.6" ry=".55" fill="#000" fill-opacity="0.18" stroke="#fff" stroke-opacity="0.04" stroke-width=".3" transform="rotate(-6 143 218.2)"/><ellipse class="fp" style="--dl:5.04s" cx="156" cy="219.8" rx="1.6" ry=".55" fill="#000" fill-opacity="0.14" stroke="#fff" stroke-opacity="0.03" stroke-width=".3" transform="rotate(-6 156 219.8)"/><path d="M0 216 Q60 208 120 212 T240 214 T340 211 T600 212 V226 H0Z" fill="#fff" fill-opacity=".05"/>\n<path d="M14 214.4 Q60 207.8 120 211.6 T230 213.4" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width=".4"/>\n<circle class="spk" cx="63.0" cy="207.0" r="0.46" fill="#fff" style="--dl:4.6s;--d:1.9s"/><circle class="spk" cx="86.2" cy="215.2" r="0.62" fill="#fff" style="--dl:7.1s;--d:2.2s"/><circle class="spk" cx="105.1" cy="208.8" r="0.37" fill="#fff" style="--dl:4.4s;--d:2.2s"/><circle class="spk" cx="159.8" cy="214.3" r="0.62" fill="#fff" style="--dl:7.2s;--d:2.1s"/><circle class="spk" cx="73.4" cy="212.3" r="0.59" fill="#fff" style="--dl:7.4s;--d:3.4s"/><circle class="spk" cx="42.1" cy="212.1" r="0.57" fill="#fff" style="--dl:6.0s;--d:2.1s"/><circle class="spk" cx="96.3" cy="206.9" r="0.67" fill="#fff" style="--dl:7.5s;--d:2.8s"/><circle class="spk" cx="72.0" cy="215.1" r="0.53" fill="#fff" style="--dl:7.5s;--d:3.3s"/><circle class="spk" cx="101.2" cy="210.1" r="0.54" fill="#fff" style="--dl:5.7s;--d:2.1s"/><circle class="spk" cx="72.7" cy="214.1" r="0.32" fill="#fff" style="--dl:4.2s;--d:2.9s"/>';
    const SNOW_CN = ["雪停", "小雪", "中雪", "大雪"], SNOW_EN = ["SNOW STOPPED", "LIGHT SNOW", "STILL SNOWING", "HEAVY SNOW"];
    const BAR_N = [0, 40, 70, 110];
    const KEYS = { t: "章名", e: "英文", q: "一句", d: "日期", h: "钟点", p: "地点", w: "雪况", c: "气温" };
    const SAMPLE = { no: "24", t: "好久不见", e: "LONG TIME NO SEE", q: "路灯底下的雪落得很慢，像停在半空", d: "12.19 SAT", h: "23:10", p: "城南 · 旧公寓楼下", wc: "中雪", c: "−3°C" };
    const BR = { list: new Set(), raf: 0, last: 0, io: null, mo: null, chat: null, seen: new Set(), defs: null, SP: null, SPL: null, BK: null };
    const lastTag = (t) => {
      const a = [...String(t).matchAll(new RegExp("<" + TAG + ">([\\s\\S]*?)</" + TAG + ">", "g"))];
      return a.length ? a[a.length - 1][1] : null;
    };
    const snowIdx = (s) => {
      s = String(s || "");
      if (/停|晴|无雪|没雪/.test(s)) return 0;
      if (/大|暴|鹅毛/.test(s)) return 3;
      if (/小|细|零星/.test(s)) return 1;
      if (/雪/.test(s)) return 2;
      return -1;
    };
    function barParse(body, no) {
      const o = {};
      String(body).split("\n").forEach((l) => {
        const m = l.trim().match(/^([^：:]{1,4})[：:]\s*(.+)$/);
        if (m) o[m[1].trim()] = m[2].trim();
      });
      const w = snowIdx(o["雪况"]);
      return { no: String(no), t: o["章名"] || "", e: o["英文"] || "", q: o["一句"] || "", d: o["日期"] || "", h: o["钟点"] || "", p: o["地点"] || "", wc: w >= 0 ? SNOW_CN[w] : o["雪况"] || "", we: w >= 0 ? SNOW_EN[w] : "", c: o["气温"] || "", wi: w };
    }
    function barSample() {
      const a = chatArr();
      for (let i = a.length - 1; i >= 0; i--) {
        const m = a[i];
        if (m && !m.is_user) {
          const b = lastTag(m.mes || "");
          if (b != null) return barParse(b, i);
        }
      }
      const s = { ...SAMPLE };
      s.wi = 2;
      s.we = SNOW_EN[2];
      return s;
    }
    function lxBuild(Fc, Dd, d0, st) {
      const F = {};
      Object.keys(KEYS).forEach((k) => {
        F[k] = !!Fc[k] && !!(k === "w" ? Dd.wc : Dd[k]);
      });
      if (!F.t) F.e = false;
      const j = (a2) => a2.filter(Boolean).join(" · ");
      let lead = "", sub = "", kind = "";
      if (F.t) {
        lead = Dd.t;
        sub = F.e ? Dd.e : "";
        kind = "t";
      } else if (F.h || F.d) {
        lead = F.h ? Dd.h : Dd.d;
        sub = F.h && F.d ? Dd.d : "";
        kind = "h";
      } else if (F.q) {
        lead = Dd.q;
        kind = "q";
      } else if (F.p) {
        lead = Dd.p;
        kind = "p";
      } else if (F.w) {
        lead = Dd.wc;
        sub = j([Dd.we, F.c && Dd.c]);
        kind = "w";
      } else if (F.c) {
        lead = Dd.c;
        kind = "c";
      }
      const q = F.q && kind !== "q" ? Dd.q : "";
      const m1 = kind === "h" ? "" : j([F.d && Dd.d, F.h && Dd.h]), m2 = kind !== "p" && F.p ? Dd.p : "", m3 = kind === "w" ? "" : j([F.w && Dd.wc, F.w && Dd.we, kind !== "c" && F.c && Dd.c]);
      const n = Object.keys(F).filter((k) => F[k]).length, dens = !kind ? "none" : n <= 2 ? "airy" : n >= 6 ? "dense" : "";
      let i = 0;
      const a = () => d0 < 0 ? '"' : ` up" style="animation-delay:${(d0 + st * i++).toFixed(2)}s"`;
      let h = `<div class="lx ${dens} k-${kind || "x"}"><div class="k${a()}>No.${esc(Dd.no)} · 灯下の雪</div>`;
      if (lead) h += `<div class="ld${a()}>${esc(lead)}</div>`;
      if (sub) h += `<div class="sb${a()}>${esc(sub)}</div>`;
      if (q) h += `<div class="q${a()}>${esc(q)}</div>`;
      if (m1 || m2 || m3) h += `<div class="m${a()}>${m1 ? `<b>${esc(m1)}</b>` : ""}${m2 ? `<span>${esc(m2)}</span>` : ""}${m3 ? `<small>${esc(m3)}</small>` : ""}</div>`;
      return { html: h + "</div>", n: kind ? n : 0 };
    }
    const lxShift = (n, w, lampX) => n === 0 ? Math.round(w / 2 - lampX) : n <= 2 ? Math.round(w * 0.07) : 0;
    const lxFit = (g) => {
      const ld = g.querySelector(".lx.k-t .ld");
      if (ld && ld.scrollWidth > 170) ld.style.fontSize = (parseFloat(W.getComputedStyle(ld).fontSize) * 170 / ld.scrollWidth).toFixed(1) + "px";
    };
    function barSprites() {
      if (BR.SP) return;
      BR.SP = [];
      for (let i = 0; i < 10; i++) BR.SP.push(crystal(rnd(7, 13), false));
      BR.SPL = [];
      for (let i = 0; i < 4; i++) BR.SPL.push(crystal(22, false));
      const s = Math.ceil(60 * DPR), c = D.createElement("canvas");
      c.width = c.height = s;
      const g = c.getContext("2d"), r = s / 2, gr = g.createRadialGradient(r, r, 0, r, r, r);
      gr.addColorStop(0, "rgba(255,253,246,.32)");
      gr.addColorStop(0.7, "rgba(255,253,246,.2)");
      gr.addColorStop(0.86, "rgba(255,253,246,.32)");
      gr.addColorStop(0.95, "rgba(255,253,246,.1)");
      gr.addColorStop(1, "rgba(255,253,246,0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, s, s);
      BR.BK = c;
    }
    function barDefs() {
      if (BR.defs && BR.defs.isConnected) return;
      BR.defs = D.createElementNS("http://www.w3.org/2000/svg", "svg");
      BR.defs.setAttribute(A, "");
      BR.defs.setAttribute("class", "mk-defs");
      BR.defs.setAttribute("width", "0");
      BR.defs.setAttribute("height", "0");
      BR.defs.innerHTML = LAMP_DEFS;
      D.body.appendChild(BR.defs);
    }
    function barBuild(data, o) {
      barDefs();
      barSprites();
      const n = el("div", "mk-ls" + (o.enter ? " mk-in" : ""));
      const L = lxBuild(C.bar.f, data, o.enter ? o.d0 ?? 4 : -1, 0.22);
      n.innerHTML = `<svg class="lp" viewBox="0 0 340 226" preserveAspectRatio="xMinYMid meet">${LAMP_BODY}</svg><canvas></canvas><div class="rt${L.n ? "" : " none"}">${L.html}</div>`;
      const bar = { el: n, data, cv: n.querySelector("canvas"), F: [], T0: performance.now(), enter: !!o.enter, sxc: 0, n: L.n, W: 0, H: 0, gust: [], live: false };
      bar.measure = () => {
        const w = n.clientWidth, h = n.clientHeight;
        if (!w || !h) return false;
        if (w !== bar.W || h !== bar.H) {
          bar.W = w;
          bar.H = h;
          bar.cv.width = Math.round(w * DPR);
          bar.cv.height = Math.round(h * DPR);
          bar.cv.style.width = w + "px";
          bar.cv.style.height = h + "px";
          bar.cx = bar.cv.getContext("2d");
          bar.cx.setTransform(DPR, 0, 0, DPR, 0, 0);
        }
        const sx = lxShift(bar.n, w, 92 * h / 226);
        n.style.setProperty("--sx", sx + "px");
        if (!bar.live) bar.sxc = sx;
        lxFit(n);
        return true;
      };
      n.addEventListener("pointerdown", (e) => {
        if (!C.bar.tap) return;
        e.stopPropagation();
        const r = bar.cv.getBoundingClientRect();
        bar.gust.push({ x: e.clientX - r.left, y: e.clientY - r.top });
        n.classList.remove("mk-flk");
        void n.offsetWidth;
        n.classList.add("mk-flk");
      });
      return bar;
    }
    function barRelayout(bar, data) {
      bar.data = data;
      const rt = bar.el.querySelector(".rt"), old = rt.firstChild;
      if (old) old.classList.add("fade");
      const L = lxBuild(C.bar.f, data, 0, 0.06);
      bar.n = L.n;
      bar.measure();
      setTimeout(() => {
        rt.className = "rt" + (L.n ? "" : " none");
        rt.innerHTML = L.html;
        lxFit(bar.el);
      }, 320);
    }
    function barMk(bar, top) {
      const w = bar.W, h = bar.H, r = Math.random(), z = Math.random();
      const o = { x: rnd(-10, w + 10), y: top ? rnd(-30, -6) : rnd(0, h), z, ph: rnd(0, 6.28), rot: rnd(0, 6.28), vr: rnd(-8e-3, 8e-3), vx: 0, vy: 0, tw: rnd(0, 6.28) };
      if (r < 0.5) {
        o.t = "d";
        o.r = 0.5 + z * 1.3;
        o.a = 0.25 + z * 0.45;
      } else if (r < 0.94) {
        o.t = "c";
        o.sp = BR.SP[Math.floor(rnd(0, BR.SP.length))];
        o.sz = rnd(6, 11) * (0.7 + z * 0.5);
        o.a = rnd(0.5, 0.85);
      } else {
        o.t = "b";
        o.r = rnd(14, 26);
        o.a = rnd(0.35, 0.7);
        o.z = 1;
      }
      return o;
    }
    function barFill(bar) {
      bar.F = [];
      if (!C.bar.snow || !bar.W) return;
      const lv = bar.data.wi >= 0 ? bar.data.wi : 2, N = BAR_N[lv];
      for (let i = 0; i < N; i++) bar.F.push(barMk(bar, false));
      if (lv) for (let i = 0; i < 2; i++) {
        const o = barMk(bar, false);
        o.t = "L";
        o.sp = BR.SPL[i];
        o.sz = rnd(18, 24);
        o.a = 0.5;
        o.z = 1;
        o.x = rnd(bar.W * 0.05, bar.W * 0.5);
        bar.F.push(o);
      }
    }
    function barLive(bar, on2) {
      if (on2) {
        if (!bar.W) bar.measure();
        if (!bar.live || !bar.F.length) barFill(bar);
        bar.live = true;
        BR.list.add(bar);
        bar.el.classList.remove("mk-still");
        if (!BR.raf) BR.raf = W.requestAnimationFrame(barTick);
      } else {
        bar.live = false;
        BR.list.delete(bar);
        bar.el.classList.add("mk-still");
      }
    }
    function barKill(bar) {
      barLive(bar, false);
      bar.el.remove();
    }
    function barTick(t) {
      if (!BR.list.size) {
        BR.raf = 0;
        return;
      }
      BR.raf = W.requestAnimationFrame(barTick);
      if (t - BR.last < 33) return;
      BR.last = t;
      BR.list.forEach((bar) => {
        if (!bar.el.isConnected) {
          BR.list.delete(bar);
          return;
        }
        barDraw(bar, t);
      });
    }
    function barDraw(bar, t) {
      const cx = bar.cx;
      if (!cx) return;
      const w = bar.W, h = bar.H, sc = h / 226, LY2 = 58 * sc;
      const sx = parseFloat(bar.el.style.getPropertyValue("--sx")) || 0;
      bar.sxc += (sx - bar.sxc) * 0.09;
      const LX = 92 * sc + bar.sxc;
      const lightOn = bar.enter ? (t - bar.T0 - 3e3) / 1500 : 1, glow = lightOn > 0 ? 1 : 0, fade = bar.enter ? Math.min(1, (t - bar.T0) / 2200) : 1;
      const lit = (x, y) => {
        const dx = x - LX, dy = y - LY2, r = Math.hypot(dx, dy), hh = Math.exp(-(r * r) / (70 * 70 * sc * sc));
        let c = 0;
        if (dy > 10) {
          const ww = 12 + dy * 0.5;
          c = Math.exp(-(dx * dx) / (ww * ww)) * 0.8;
        }
        return Math.min(1.2, (hh * 1.3 + c) * glow);
      };
      cx.clearRect(0, 0, w, h);
      const F = bar.F;
      if (!F.length) return;
      for (const p of bar.gust) for (const f of F) {
        const dx = f.x - p.x, dy = f.y - p.y, d = Math.hypot(dx, dy);
        if (d < 90 && d > 0) {
          const k = (1 - d / 90) ** 2 * (0.4 + f.z);
          f.vx += dx / d * 3.2 * k;
          f.vy += dy / d * 3.2 * k - 1.2 * k;
        }
      }
      bar.gust.length = 0;
      for (let i = 0; i < F.length; i++) {
        const f = F[i], sp = f.t === "b" ? 0.16 : f.t === "L" ? 0.32 : 0.16 + f.z * 0.5;
        f.x += Math.sin(f.ph) * (0.1 + f.z * 0.25) + f.vx;
        f.y += sp + f.vy;
        f.vx *= 0.95;
        f.vy *= 0.95;
        f.ph += 8e-3 + f.z * 4e-3;
        f.rot += f.vr;
        f.tw += 0.06;
        if (f.y > h + 30 || f.x < -40 || f.x > w + 40) {
          const nn = barMk(bar, true);
          if (f.t === "L") {
            nn.t = "L";
            nn.sp = f.sp;
            nn.sz = f.sz;
            nn.a = 0.55;
            nn.z = 1;
          }
          F[i] = nn;
          continue;
        }
        const L = lit(f.x, f.y), ed = Math.min(1, f.y / 30, (h - f.y) / 40, f.x / 24, (w - f.x) / 24);
        if (ed <= 0) continue;
        const al = ed * fade;
        if (f.t === "d") {
          const a = f.a * (0.35 + L * 1.6) * al, gr = cx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 2);
          gr.addColorStop(0, `rgba(255,253,246,${Math.min(1, a)})`);
          gr.addColorStop(1, "rgba(255,253,246,0)");
          cx.fillStyle = gr;
          cx.beginPath();
          cx.arc(f.x, f.y, f.r * 2, 0, 6.28);
          cx.fill();
        } else if (f.t === "c" || f.t === "L") {
          cx.save();
          cx.globalAlpha = Math.min(1, f.a * (0.42 + L * 1.3) * al);
          cx.translate(f.x, f.y);
          cx.rotate(f.rot);
          if (f.t === "L") cx.filter = "blur(1.4px)";
          cx.drawImage(f.sp, -f.sz / 2, -f.sz / 2, f.sz, f.sz);
          cx.restore();
          if (L > 0.45 && Math.sin(f.tw) > 0.93) {
            cx.globalAlpha = al * 0.9;
            const gr = cx.createRadialGradient(f.x, f.y, 0, f.x, f.y, 5);
            gr.addColorStop(0, "rgba(255,255,255,.9)");
            gr.addColorStop(1, "rgba(255,255,255,0)");
            cx.fillStyle = gr;
            cx.beginPath();
            cx.arc(f.x, f.y, 5, 0, 6.28);
            cx.fill();
          }
        } else {
          cx.globalAlpha = f.a * (0.4 + L) * al;
          cx.drawImage(BR.BK, f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
        }
        cx.globalAlpha = 1;
      }
    }
    function barBare(m) {
      if (m.mkBar) {
        barLive(m.mkBar, false);
        m.mkBar.el.remove();
        BR.io?.unobserve(m.mkBar.el);
        m.mkBar = null;
      }
      m.querySelectorAll(":scope .mk-ls").forEach((x) => x.remove());
      m.classList.remove("mk-wait");
    }
    function barPaint(m, chat) {
      const i = +m.getAttribute("mesid"), msg = chat[i], text = m.querySelector(".mes_text");
      if (!text || !msg || msg.is_user || !C.bar.on) return barBare(m);
      const raw = String(msg.mes || "").replace(/<think(ing)?>[\s\S]*?<\/think(ing)?>/g, ""), a = raw.lastIndexOf("<" + TAG + ">");
      const waiting = a >= 0 && raw.indexOf("</" + TAG + ">", a) < 0 && i === chat.length - 1;
      if (waiting) {
        barBare(m);
        return;
      }
      m.classList.remove("mk-wait");
      const body = lastTag(raw);
      if (body == null) return barBare(m);
      const data = barParse(body, i), sig = JSON.stringify(data);
      let bar = m.mkBar;
      if (bar && bar.sig !== sig) {
        if (bar.data.wi !== data.wi) {
          barKill(bar);
          bar = m.mkBar = null;
        } else {
          bar.sig = sig;
          barRelayout(bar, data);
        }
      }
      if (!bar) {
        const key = (msg.send_date || "") + "|" + i + "|" + (msg.swipe_id || 0);
        const enter = C.bar.enter && i === chat.length - 1 && !BR.seen.has(key);
        BR.seen.add(key);
        bar = barBuild(data, { enter });
        bar.sig = sig;
        m.mkBar = bar;
        BR.io?.observe(bar.el);
      }
      if (bar.el.nextElementSibling !== text || bar.el.parentNode !== text.parentNode) text.parentNode.insertBefore(bar.el, text);
      bar.measure();
    }
    function barStill() {
      const chat = BR.chat;
      if (!chat) return;
      const ms = [...chat.querySelectorAll(".mes")].filter((m) => m.mkBar), keep = Math.max(1, C.bar.anim || 2);
      ms.forEach((m, k) => {
        const b = m.mkBar, on2 = k >= ms.length - keep && !b.off;
        if (on2 !== b.live) barLive(b, on2);
      });
    }
    function barStory() {
      const chat = BR.chat, ms = chat ? [...chat.querySelectorAll(".mes")].filter((m) => m.mkBar) : [], last = ms[ms.length - 1];
      const v = C.bar.follow && C.bar.on && last ? last.mkBar.data.wi : -9;
      const story = v === -9 || v < 0 ? null : v === 0 ? -1 : v - 1;
      if (story !== SN.story) {
        SN.story = story;
        snowApply();
        if (PN.root && PN.v === 3) snowPage();
      }
    }
    function barScan() {
      const chat = D.getElementById("chat");
      if (!chat) return;
      const c = chatArr();
      chat.querySelectorAll(".mes").forEach((m) => {
        try {
          barPaint(m, c);
        } catch (e) {
          log(e);
          barBare(m);
        }
      });
      barStill();
      barStory();
      npMount();
    }
    function barMount() {
      const chat = D.getElementById("chat");
      if (!chat) return;
      if (chat === BR.chat && BR.mo) return;
      barUnmount();
      BR.chat = chat;
      if (W.IntersectionObserver) BR.io = new W.IntersectionObserver((es) => {
        es.forEach((e) => {
          const m = e.target.closest(".mes");
          if (m && m.mkBar) m.mkBar.off = !e.isIntersecting;
        });
        barStill();
      });
      let q = 0;
      BR.mo = new W.MutationObserver((list) => {
        const set = new Set();
        for (const r of list) {
          const t = r.target.nodeType === 1 ? r.target : r.target.parentElement;
          if (!t || t.closest(".mk-ls,.mk-np,.mk-wel")) continue;
          const m = t.closest(".mes");
          if (m) set.add(m);
          r.addedNodes.forEach((n) => {
            if (n.nodeType === 1 && n.classList.contains("mes")) set.add(n);
            if (n.nodeType === 1 && n.classList.contains("welcomePanel")) q = 1;
          });
          if (r.removedNodes.length && t === chat) q = 1;
        }
        if (set.size) {
          const c = chatArr();
          set.forEach((m) => {
            try {
              barPaint(m, c);
            } catch (e) {
              log(e);
              barBare(m);
            }
          });
          barStill();
          barStory();
          npMount();
        }
        if (q || chat.querySelector(".welcomePanel") || chat.classList.contains("mk-welcome")) {
          q = 0;
          wlCheck();
        }
      });
      BR.mo.observe(chat, { childList: true, subtree: true, characterData: true });
      barScan();
      wlCheck();
    }
    function barUnmount() {
      BR.mo?.disconnect();
      BR.io?.disconnect();
      BR.mo = BR.io = null;
      BR.list.clear();
      W.cancelAnimationFrame(BR.raf);
      BR.raf = 0;
      BR.chat?.querySelectorAll(".mes").forEach((m) => {
        if (m.mkBar) m.mkBar = null;
        m.classList.remove("mk-wait");
      });
      BR.chat?.querySelectorAll(".mk-ls,.mk-np").forEach((n) => n.remove());
      BR.chat = null;
      SN.story = null;
    }
    function barConfig(k) {
      inject();
      if (!BR.chat) return;
      if (!C.bar.on) {
        BR.chat.querySelectorAll(".mes").forEach(barBare);
        barStory();
        return;
      }
      if (k === "snow") {
        BR.list.forEach((b) => barFill(b));
        BR.chat.querySelectorAll(".mes").forEach((m) => {
          if (m.mkBar && !m.mkBar.live) m.mkBar.F = [];
        });
        return;
      }
      if (k === "follow" || k === "enter" || k === "tap") {
        barStory();
        return;
      }
      BR.chat.querySelectorAll(".mes").forEach((m) => {
        if (m.mkBar) barRelayout(m.mkBar, m.mkBar.data);
      });
      barScan();
    }
    const INJ = "mk-yuki-bar";
    function promptText() {
      const f = C.bar.f, L = [];
      if (f.t) {
        L.push("章名：这一段的小标题，2~8 个字");
        if (f.e) L.push("英文：章名的英文意译，全大写");
      }
      if (f.q) L.push("一句：一句有画面感的旁白，不超过 20 字");
      if (f.d) L.push("日期：月.日 星期英文缩写，例如 12.19 SAT");
      if (f.h) L.push("钟点：24 小时制，例如 23:10");
      if (f.p) L.push("地点：此刻所在的地方，可写成「区域 · 具体位置」");
      L.push("雪况：只能写 雪停 / 小雪 / 中雪 / 大雪 其中之一，按剧情此刻的天气");
      if (f.c) L.push("气温：例如 −3°C");
      return `[雪状态栏]
在本次回复正文的最开头，先输出下面这个状态栏（每次回复只写一次；标签原样保留；不要放进代码块；冒号后面直接写内容）：
<${TAG}>
${L.join("\n")}
</${TAG}>
然后另起一行写正文。`;
    }
    function writeBarPrompt(content) {
      try {
        const st = ctx();
        if (typeof st?.setExtensionPrompt === "function") {
          st.setExtensionPrompt(INJ, content, st.extensionPromptTypes?.IN_CHAT ?? 1, 0, false, st.extensionPromptRoles?.SYSTEM ?? 0);
          return;
        }
        if (typeof uninjectPrompts === "function") uninjectPrompts([INJ]);
        if (content && typeof injectPrompts === "function") injectPrompts([{ id: INJ, position: "in_chat", depth: 0, role: "system", content, should_scan: false }], { once: false });
        else if (content) log("状态栏提示接口不可用");
      } catch (e) {
        log("注入失败", e);
      }
    }
    function inject() {
      writeBarPrompt(active && C.bar.on ? promptText() : "");
    }
    function uninject() {
      writeBarPrompt("");
    }
    const HIDE_ID = "mk-yuki-hide";
    let hrOn = null, hrBusy = false;
    async function hideRx(on2) {
      if (hrOn === on2 || hrBusy) return;
      hrBusy = true;
      try {
        await mcl.tag(HIDE_ID, "平安夜 · 隐藏状态栏标签", "/<" + TAG + ">[\\s\\S]*?<\\/" + TAG + ">\\s*/g", on2, "<" + TAG);
        if (active) barScan();
        hrOn = on2;
      } catch (e) {
        log("隐藏标签正则", e);
      } finally {
        hrBusy = false;
      }
    }
    let active = false, styleEl = null, dead = false;
    const CSS = `/* ===== 平安夜：基础层 ===== */
@keyframes mkSpin{to{transform:rotate(360deg)}}
@keyframes mkEq{0%,100%{transform:scaleY(.35)}50%{transform:scaleY(1)}}
#mk-snow{position:fixed;left:0;top:0;z-index:3005;pointer-events:none;transition:opacity .5s}
html:has(.drawer-icon.openIcon) #mk-snow,html:has(.drawer-icon.openIcon) .mk-lyr,html:has(.drawer-icon.openIcon) .mk-lyrbg{opacity:0!important;pointer-events:none!important}
.mk-defs{position:absolute;left:0;top:0;width:0;height:0;overflow:hidden;pointer-events:none}
.mk-tip{position:fixed;z-index:3200;transform:translate(-50%,-6px);max-width:76vw;padding:8px 14px;border-radius:12px;background:rgba(22,22,22,.9);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);box-shadow:inset 0 0 0 .5px rgba(255,255,255,.12);font-size:10px;line-height:15px;letter-spacing:.5px;color:#e6e6e4;text-align:center;opacity:0;pointer-events:none;transition:opacity .35s,transform .35s;font-family:-apple-system,"Hiragino Sans","PingFang SC",sans-serif}
.mk-tip.on{opacity:1;transform:translate(-50%,0)}
.mk-shade{position:fixed;left:0;top:0;z-index:3099;background:rgba(0,0,0,.07);opacity:0;pointer-events:none;transition:opacity .4s}
.mk-shade.on{opacity:1;pointer-events:auto}
/* 欢迎页接管时，藏起原生欢迎面板 */
#chat.mk-welcome>:not(.mk-wel){display:none!important}
/* 状态栏标签还没写完：先不露出原文 */
.mes.mk-wait .mes_text{visibility:hidden}
.mes_text snow_bar{display:none}
/* 名字下面：正在播放 */
.mes>.mk-np{position:absolute;left:50%;top:124px;text-shadow:0 1px 6px rgba(0,0,0,.7);z-index:2;transform:translateX(-50%);max-width:78%}
.mk-np{display:flex;align-items:center;gap:6px;min-width:0;font-size:8px;line-height:16px;letter-spacing:.4px;color:#cfcfcd;white-space:nowrap;cursor:pointer;-webkit-tap-highlight-color:transparent;font-family:-apple-system,"Hiragino Sans","PingFang SC",sans-serif}
.mk-np b{font-weight:500;overflow:hidden;text-overflow:ellipsis;min-width:0}
.mk-np span{flex:none;color:#7e7e7c;max-width:40%;overflow:hidden;text-overflow:ellipsis}
.mk-np em{font-style:normal;flex:none}
.mk-np:not(.mk-on) .mk-dk{animation-play-state:paused}
/* 输入栏上方：浮动歌词 */
.mk-lyr{position:fixed;z-index:3004;height:34px;text-align:center;cursor:pointer;opacity:0;pointer-events:none;transition:opacity .8s;font-family:-apple-system,"Hiragino Sans","PingFang SC",sans-serif;-webkit-tap-highlight-color:transparent}
.mk-lyr.on{opacity:1;pointer-events:auto}
.mk-lyr>div{position:absolute;left:0;right:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 6px rgba(0,0,0,.6)}
.mk-lyr .mk-cur{top:0;font-size:10.5px;letter-spacing:1px;color:#e6e6e4;line-height:16px}
.mk-lyr .mk-nx{top:18px;font-size:8px;letter-spacing:.8px;color:#7e7e7c;line-height:12px}
.mk-lyr .out{opacity:0;filter:blur(5px);transform:translateY(-6px)}
.mk-lyr .in{opacity:0;filter:blur(5px);transform:translateY(5px);transition:none}
/* 面板外壳 */
.mk-pn,.mk-wel{font-family:-apple-system,"Hiragino Sans","PingFang SC",sans-serif;-webkit-font-smoothing:antialiased;-webkit-tap-highlight-color:transparent}
.mk-pn input,.mk-wel input{-webkit-appearance:none;appearance:none;flex:1;min-width:0;width:auto;height:100%;margin:0;padding:0;border:0!important;outline:0!important;box-shadow:none!important;background:none!important;color:#e6e6e4;font:inherit;font-size:10px;letter-spacing:.5px}
.mk-pn input::placeholder,.mk-wel input::placeholder{color:#555553;opacity:1}
.mk-pn input::-webkit-search-cancel-button,.mk-wel input::-webkit-search-cancel-button{-webkit-appearance:none;display:none}
/* 顶栏放歌时：标题、第二行截断，不压到右边 */
html.mk-tbm #top-settings-holder::before{max-width:100px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
html.mk-tbm #top-settings-holder::after{max-width:122px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
/* 悬浮歌词背后的暗雾：从歌词上方慢慢变浓，往下融进输入栏自己的雾（只在歌词出现时显示） */
.mk-lyrbg{position:fixed;z-index:3003;pointer-events:none;opacity:0;
  background:linear-gradient(rgba(13,13,13,0),rgba(13,13,13,.32) 50%,rgba(13,13,13,.46));
  -webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);
  -webkit-mask-image:linear-gradient(transparent,rgba(0,0,0,.6) 28%,#000 50%,#000 72%,transparent);mask-image:linear-gradient(transparent,rgba(0,0,0,.6) 28%,#000 50%,#000 72%,transparent)}
.mk-lyrbg.on{opacity:1}
/* 面板（来自预览） */
.mk-pn{position:absolute;left:0;right:0;bottom:0;z-index:11;height:580px;border-radius:28px 28px 0 0;background:#0f0f0f;box-shadow:inset 0 .5px 0 rgba(255,255,255,.12),0 -20px 60px rgba(0,0,0,.5);overflow:hidden;transform:translateY(105%);transition:transform .6s cubic-bezier(.32,.72,0,1)}
.mk-pn.on{transform:none}
.mk-pn .mk-grab{position:absolute;left:50%;top:8px;margin-left:-17px}
.mk-pn .mk-kick{position:absolute;left:22px;top:30px;font-size:7px;letter-spacing:2.2px;color:#5c5c5a}
.mk-pn .mk-kick b{font-weight:400;color:#9a9a98}
.mk-pn .mk-links{position:absolute;right:22px;top:27px;display:flex;gap:12px;font-size:8.5px;color:#7e7e7c;letter-spacing:.4px}
.mk-pn .mk-links span{cursor:pointer;display:flex;flex-direction:column;align-items:flex-end;line-height:11px}
.mk-pn .mk-links span small{font-size:6.5px;color:#4f4f4d}
.mk-pn .mk-links span.on{color:#ededeb}
.mk-pn .mk-body{position:absolute;left:0;right:0;top:64px;bottom:0}
.mk-pn .mk-view{position:absolute;inset:0;opacity:0;pointer-events:none;transition:opacity .45s}
.mk-pn .mk-view.on{opacity:1;pointer-events:auto}
.mk-pn .mk-vin{position:absolute;left:175px;top:6px;width:300px;height:300px;border-radius:50%;
 background:radial-gradient(circle,#0f0f0f 0 5px,transparent 5.5px),radial-gradient(circle,transparent 0 52px,#0b0b0b 52.5px 54px,transparent 54.5px),
 radial-gradient(circle,var(--lab,conic-gradient(#555,#222)) 0 0),repeating-radial-gradient(circle,#1b1b1b 0 .6px,#0c0c0c .6px 2.2px);
 box-shadow:0 0 0 .5px rgba(255,255,255,.1),0 30px 60px rgba(0,0,0,.6)}
.mk-pn .mk-vin::before{content:"";position:absolute;left:50%;top:50%;width:108px;height:108px;margin:-54px 0 0 -54px;border-radius:50%;background:radial-gradient(circle,#0f0f0f 0 5px,transparent 5.5px),conic-gradient(from 20deg,#7a7a78,#2e2e2c,#8a8a88,#262624,#7a7a78)}
.mk-pn .mk-vin::after{content:"";position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 210deg,transparent 0 20%,rgba(255,255,255,.05) 26%,transparent 32%,transparent 70%,rgba(255,255,255,.04) 76%,transparent 82%)}
.mk-pn.mk-playing .mk-vin{animation:mkSpin 24s linear infinite}
.mk-pn .mk-arm{position:absolute;left:338px;top:-8px;width:10px;height:10px;border-radius:50%;box-shadow:0 0 0 .6px rgba(255,255,255,.35);z-index:2}
.mk-pn .mk-arm::after{content:"";position:absolute;left:4.5px;top:8px;width:.8px;height:150px;background:linear-gradient(rgba(255,255,255,.4),rgba(255,255,255,.2));transform-origin:0 0;transform:rotate(18deg);transition:transform .8s}
.mk-pn.mk-paused .mk-arm::after{transform:rotate(4deg)}
.mk-pn .mk-ttl{position:absolute;left:22px;top:44px;width:150px}
.mk-pn .mk-ttl b{display:block;font-weight:300;font-size:21px;letter-spacing:1px;color:#ededeb;line-height:28px}
.mk-pn .mk-ttl small{display:block;margin-top:6px;font-size:8.5px;color:#7e7e7c;letter-spacing:.6px}
.mk-pn .mk-ttl .mk-al{margin-top:14px;font-size:7.5px;color:#4f4f4d;letter-spacing:.5px;line-height:13px}
.mk-pn .mk-lyA{position:absolute;left:22px;top:196px;width:160px}
.mk-pn .mk-lyA p{margin:0;font-size:10px;line-height:17px;color:#e6e6e4;letter-spacing:.6px}
.mk-pn .mk-lyA p+p{font-size:8px;color:#4f4f4d;margin-top:4px}
.mk-pn .mk-ctlA{position:absolute;left:22px;right:22px;top:345px}
.mk-pn .mk-bar2{height:1px;background:#262626;position:relative}
.mk-pn .mk-bar2 i{position:absolute;left:0;top:0;height:1px;background:#cfcfcd}
.mk-pn .mk-bar2 i::after{content:"";position:absolute;right:-2.5px;top:-2px;width:5px;height:5px;border-radius:50%;background:#ededeb}
.mk-pn .mk-tms{display:flex;justify-content:space-between;margin-top:7px;font-size:7px;color:#4f4f4d;letter-spacing:.6px}
.mk-pn .mk-btns{display:flex;align-items:center;justify-content:space-between;margin-top:18px}
.mk-pn .mk-btns .g{width:15px;height:15px;background:#8a8a88;-webkit-mask:var(--m) center/contain no-repeat;mask:var(--m) center/contain no-repeat;cursor:pointer}
.mk-pn .mk-btns .mk-mid2{display:flex;align-items:center;gap:30px}
.mk-pn .mk-btns .mk-play{width:52px;height:40px;border-radius:13px;background:#ededeb;display:flex;align-items:center;justify-content:center;cursor:pointer}
.mk-pn .mk-btns .mk-play i{width:13px;height:13px;background:#161616}
.mk-pn .mk-btns .mk-md{font-size:7px;line-height:11px;color:#6a6a68;letter-spacing:.6px;cursor:pointer;width:52px}
.mk-pn .mk-btns .mk-md.r{text-align:right}
.mk-pn .mk-nxt{position:absolute;left:22px;right:22px;top:470px}
.mk-pn .mk-nxt .mk-h{font-size:7px;letter-spacing:2px;color:#4f4f4d}
.mk-pn .mk-nxt .mk-q{display:flex;gap:18px;margin-top:10px;overflow:hidden}
.mk-pn .mk-nxt .mk-q div{flex:none;font-size:9.5px;color:#9a9a98;letter-spacing:.4px}
.mk-pn .mk-nxt .mk-q div small{display:block;margin-top:3px;font-size:7px;color:#4f4f4d}
.mk-pn .mk-hdB{position:absolute;left:22px;right:22px;top:4px;display:flex;align-items:center;gap:11px}
.mk-pn .mk-hdB .c{width:38px;height:38px;border-radius:50%;background:conic-gradient(from 20deg,#7a7a78,#2e2e2c,#8a8a88,#262624,#7a7a78);box-shadow:0 0 0 .5px rgba(255,255,255,.2);position:relative}
.mk-pn .mk-hdB .c::after{content:"";position:absolute;left:16px;top:16px;width:6px;height:6px;border-radius:50%;background:#0f0f0f}
.mk-pn.mk-playing .mk-hdB .c{animation:mkSpin 16s linear infinite}
.mk-pn .mk-hdB b{display:block;font-weight:400;font-size:12px;color:#ededeb;letter-spacing:.6px}
.mk-pn .mk-hdB small{font-size:8px;color:#6a6a68}
.mk-pn .mk-lyB{position:absolute;left:22px;right:22px;top:58px;height:270px;overflow:hidden;-webkit-mask-image:linear-gradient(transparent,#000 22%,#000 70%,transparent);mask-image:linear-gradient(transparent,#000 22%,#000 70%,transparent)}
.mk-pn .mk-lyB .mk-in2{transition:transform 1s cubic-bezier(.4,0,.2,1)}
.mk-pn .mk-lyB p{margin:0;height:40px;display:flex;align-items:center;font-size:11px;letter-spacing:1px;color:#3f3f3d;transition:color .8s,font-size .8s,filter .8s;filter:blur(.4px)}
.mk-pn .mk-lyB p.c{color:#ededeb;font-size:15px;font-weight:300;filter:none}
.mk-pn .mk-lyB p.c+p{color:#6a6a68}
.mk-pn .mk-sub{position:absolute;left:22px;right:22px;top:6px;bottom:20px;overflow:hidden}
.mk-pn .mk-st{font-size:7px;letter-spacing:2.2px;color:#4f4f4d;margin:18px 0 8px}
.mk-pn .mk-sw2{display:flex;gap:16px;font-size:10px;color:#6a6a68;letter-spacing:.4px}
.mk-pn .mk-sw2 span{cursor:pointer;padding-bottom:5px}
.mk-pn .mk-sw2 span.on{color:#ededeb;background:linear-gradient(#ededeb,#ededeb) 0 100%/14px 1px no-repeat}
.mk-pn .mk-inp{margin-top:12px;height:34px;display:flex;align-items:center;gap:8px;font-size:11px;color:#e6e6e4;background:linear-gradient(#2a2a2a,#2a2a2a) 0 100%/100% .5px no-repeat}
.mk-pn .mk-inp .mk-mg{width:10px;height:10px;border:1px solid #6a6a68;border-radius:50%;box-sizing:border-box}
.mk-pn .mk-inp.mk-ph2{color:#4f4f4d;font-size:9.5px}
.mk-pn .mk-inp .mk-go3{margin-left:auto;font-size:9px;color:#161616;background:#ededeb;border-radius:9px;padding:5px 11px}
.mk-pn .mk-song{display:flex;align-items:center;gap:12px;padding:10px 0}
.mk-pn .mk-song .mk-n2{width:14px;font-size:8px;color:#4f4f4d}
.mk-pn .mk-song .mk-m{flex:1}
.mk-pn .mk-song b{display:block;font-weight:400;font-size:10.5px;color:#e6e6e4;letter-spacing:.3px}
.mk-pn .mk-song small{font-size:7.5px;color:#5c5c5a;letter-spacing:.3px}
.mk-pn .mk-song em{font-style:normal;font-size:6.5px;color:#6a6a68;margin-left:5px;letter-spacing:.6px}
.mk-pn .mk-song.lk b{color:#5c5c5a}
.mk-pn .mk-song .mk-pl2{font-size:8px;color:#9a9a98;letter-spacing:.5px}
.mk-pn .mk-lists{display:grid;grid-template-columns:repeat(3,1fr);gap:18px 14px;margin-top:8px}
.mk-pn .mk-lists div{font-size:9.5px;color:#e6e6e4}
.mk-pn .mk-lists div i{display:block;width:62px;height:62px;border-radius:50%;background:conic-gradient(from 40deg,#5a5a58,#232322,#6a6a68,#1c1c1b,#5a5a58);margin-bottom:8px;box-shadow:0 0 0 .5px rgba(255,255,255,.12)}
.mk-pn .mk-lists div small{display:block;font-size:7px;color:#5c5c5a;margin-top:2px}
.mk-pn{background:linear-gradient(170deg,rgba(58,58,56,.38),rgba(24,24,24,.5) 46%,rgba(14,14,14,.62));-webkit-backdrop-filter:blur(30px) saturate(1.25) brightness(.9);backdrop-filter:blur(30px) saturate(1.25) brightness(.9);box-shadow:inset 0 .5px 0 rgba(255,255,255,.22),inset 0 0 0 .5px rgba(255,255,255,.07),0 -24px 60px rgba(0,0,0,.35)}
.mk-pn::before{content:"";position:absolute;right:-80px;top:-60px;width:340px;height:340px;border-radius:50%;background:radial-gradient(circle,rgba(235,235,230,.13),rgba(235,235,230,0) 65%);pointer-events:none}
.mk-pn::after{content:"";position:absolute;left:0;right:0;top:0;height:120px;background:linear-gradient(rgba(255,255,255,.05),transparent);pointer-events:none;border-radius:28px 28px 0 0}
.mk-pn .mk-fa,.mk-pn .mk-fb{position:absolute;left:0;right:0;top:0;height:335px;transition:opacity .7s cubic-bezier(.4,0,.2,1),filter .7s,transform .7s cubic-bezier(.4,0,.2,1);cursor:pointer}
.mk-pn .mk-fb{opacity:0;filter:blur(8px);transform:translateY(10px);pointer-events:none}
.mk-pn.mk-ly .mk-fa{opacity:0;filter:blur(8px);transform:scale(.97);pointer-events:none}
.mk-pn.mk-ly .mk-fb{opacity:1;filter:none;transform:none;pointer-events:auto}
.mk-pn .mk-vin{box-shadow:0 0 0 .5px rgba(255,255,255,.14),0 24px 50px rgba(0,0,0,.45)}
.mk-pn .mk-btns .mk-play{background:rgba(237,237,235,.92);box-shadow:0 6px 18px rgba(0,0,0,.25)}
.mk-pn .mk-bar2{background:rgba(255,255,255,.12)}
.mk-pn .mk-inp{background:linear-gradient(rgba(255,255,255,.16),rgba(255,255,255,.16)) 0 100%/100% .5px no-repeat}
.mk-pn .mk-lyB p{color:rgba(237,237,235,.28)}
.mk-pn .mk-lyB p.c+p{color:rgba(237,237,235,.5)}
.mk-pn .mk-nxt .mk-q div{color:#b2b2b0}
.mk-pn .mk-sn2{top:2px}
.mk-pn .mk-win2{position:absolute;left:0;top:14px;width:124px;height:164px;border-radius:62px 62px 16px 16px;overflow:hidden;background:linear-gradient(#1a1a1a,#0b0b0b 70%,#151515);box-shadow:inset 0 0 0 .5px rgba(255,255,255,.22),0 0 0 4px rgba(255,255,255,.03),0 0 0 4.5px rgba(255,255,255,.1),0 14px 30px rgba(0,0,0,.35)}
.mk-pn .mk-win2 canvas{position:absolute;left:0;top:0;width:124px;height:164px}
.mk-pn .mk-win2 .mk-mul{position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,transparent 61.5px,rgba(255,255,255,.14) 61.5px 62.5px,transparent 62.5px),linear-gradient(transparent 92px,rgba(255,255,255,.14) 92px 93px,transparent 93px),linear-gradient(160deg,rgba(255,255,255,.07),transparent 40%)}
.mk-pn .mk-win2::after{content:"";position:absolute;left:0;right:0;bottom:0;height:22px;background:linear-gradient(transparent,rgba(240,240,236,.07));pointer-events:none}
.mk-pn .mk-snc{position:absolute;left:146px;right:0;top:20px;height:158px}
.mk-pn .mk-k2{font-size:7px;letter-spacing:2.2px;color:#5c5c5a}
.mk-pn .mk-snc b{display:block;margin-top:14px;font-weight:300;font-size:26px;letter-spacing:1px;color:#ededeb;transition:opacity .4s}
.mk-pn .mk-snc>small{display:block;margin-top:5px;font-size:8px;color:#7e7e7c;letter-spacing:.6px}
.mk-pn .mk-row2{display:flex;align-items:center;justify-content:space-between}
.mk-pn .mk-row2 span{font-size:10px;color:#e6e6e4;letter-spacing:.4px;line-height:13px}
.mk-pn .mk-row2 span small{display:block;font-size:7px;color:#5c5c5a;letter-spacing:.3px}
.mk-pn .mk-snc .mk-row2{position:absolute;left:0;right:0;bottom:0}
.mk-pn .mk-seg4{position:absolute;left:0;right:0;top:204px;height:46px;border-radius:15px;background:rgba(255,255,255,.04);box-shadow:inset 0 0 0 .5px rgba(255,255,255,.1);display:flex}
.mk-pn .mk-seg4 .mk-kn{position:absolute;top:3px;bottom:3px;left:3px;width:calc((100% - 6px)/3);border-radius:12px;background:rgba(255,255,255,.11);box-shadow:inset 0 .5px 0 rgba(255,255,255,.2);transition:transform .55s cubic-bezier(.32,.72,0,1)}
.mk-pn .mk-seg4 span{flex:1;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:9.5px;color:#7e7e7c;cursor:pointer;line-height:12px;transition:color .4s}
.mk-pn .mk-seg4 span small{font-size:6.5px;color:#4f4f4d}
.mk-pn .mk-seg4 span.on{color:#ededeb}
.mk-pn .mk-wd{position:absolute;left:0;right:0;top:272px;padding-top:16px;background:linear-gradient(rgba(255,255,255,.08),rgba(255,255,255,.08)) 0 0/100% .5px no-repeat}
.mk-pn .mk-back{position:absolute;left:22px;top:27px;font-size:8.5px;color:#7e7e7c;cursor:pointer;z-index:3;display:none}
.mk-pn .mk-bs{overflow-y:auto;scrollbar-width:none;top:0}
.mk-pn .mk-bs::-webkit-scrollbar{display:none}
.mk-pn .mk-bth{position:relative;height:112px;margin:0 -22px;-webkit-mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent),linear-gradient(transparent,#000 12%,#000 80%,transparent);-webkit-mask-composite:source-in;mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent),linear-gradient(transparent,#000 12%,#000 80%,transparent);mask-composite:intersect;cursor:pointer;transition:opacity .6s,filter .6s}
.mk-pn .mk-chips span.dep{opacity:.35}
.mk-pn .mk-bth .mk-rp{position:absolute;left:30px;bottom:10px;font-size:6.5px;letter-spacing:1.6px;color:rgba(255,255,255,.4)}
.mk-pn .mk-bsh{display:flex;align-items:center;justify-content:space-between;margin-top:4px;padding-bottom:14px;background:linear-gradient(rgba(255,255,255,.08),rgba(255,255,255,.08)) 0 100%/100% .5px no-repeat}
.mk-pn .mk-bsh .mk-k2{display:block;margin-bottom:6px}
.mk-pn .mk-bsh b{display:block;font-weight:300;font-size:17px;letter-spacing:1px;color:#ededeb;line-height:20px}
.mk-pn .mk-bsh b small{font-size:8px;color:#7e7e7c;letter-spacing:.6px;margin-left:6px}
.mk-pn .mk-bss{transition:opacity .5s}
.mk-pn.mk-bsOff .mk-bss{opacity:.32;pointer-events:none}
.mk-pn.mk-bsOff .mk-bth{opacity:.3;filter:grayscale(1) blur(.5px)}
.mk-pn .mk-chips{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.mk-pn .mk-chips span{height:30px;padding:0 10px;border-radius:10px;display:flex;flex-direction:column;justify-content:center;font-size:8.5px;line-height:10px;color:#7e7e7c;cursor:pointer;box-shadow:inset 0 0 0 .5px rgba(255,255,255,.12);transition:background .4s,color .4s,box-shadow .4s}
.mk-pn .mk-chips span small{font-size:6px;color:#4f4f4d;transition:color .4s}
.mk-pn .mk-chips span.on{background:rgba(255,255,255,.1);color:#ededeb;box-shadow:inset 0 0 0 .5px rgba(255,255,255,.2),inset 0 .5px 0 rgba(255,255,255,.18)}
.mk-pn .mk-chips span.on small{color:#8a8a88}
.mk-pn .mk-brs .mk-row2{height:38px;background:linear-gradient(rgba(255,255,255,.06),rgba(255,255,255,.06)) 0 100%/100% .5px no-repeat}
.mk-pn .mk-brs .mk-row2:last-child{background:none}
.mk-pn .mk-brs .mk-row2 span em{font-style:normal;font-size:7px;color:#4f4f4d;margin-left:5px}
.mk-pn .mk-seg3{position:relative;height:38px;border-radius:13px;background:rgba(255,255,255,.04);box-shadow:inset 0 0 0 .5px rgba(255,255,255,.1);display:flex}
.mk-pn .mk-seg3 .mk-kn{position:absolute;top:3px;bottom:3px;left:3px;width:calc((100% - 6px)/3);border-radius:10px;background:rgba(255,255,255,.11);box-shadow:inset 0 .5px 0 rgba(255,255,255,.2);transition:transform .55s cubic-bezier(.32,.72,0,1)}
.mk-pn .mk-seg3 span{flex:1;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:9px;color:#7e7e7c;cursor:pointer;line-height:11px;transition:color .4s}
.mk-pn .mk-seg3 span small{font-size:6px;color:#4f4f4d}
.mk-pn .mk-seg3 span.on{color:#ededeb}
/* ===== 面板（补充） ===== */
.mk-pn{position:fixed!important;left:0;right:auto!important;bottom:auto!important;z-index:3100;color:#cfcfcd;font-size:10px;line-height:normal;text-align:left}
.mk-pn .mk-grab{width:34px;height:4px;border-radius:2px;background:rgba(255,255,255,.22);cursor:pointer;z-index:3}
.mk-pn .mk-grab::after{content:"";position:absolute;left:-20px;right:-20px;top:-10px;bottom:-12px}
.mk-pn .mk-sw{width:30px;height:17px;border-radius:9px;background:rgba(255,255,255,.14);position:relative;cursor:pointer;flex:none;transition:background .3s}
.mk-pn .mk-sw::after{content:"";position:absolute;left:2px;top:2px;width:13px;height:13px;border-radius:50%;background:#8a8a88;transition:.3s}
.mk-pn .mk-sw.on{background:#ededeb}.mk-pn .mk-sw.on::after{left:15px;background:#161616}
.mk-pn .mk-vin{left:calc(100% - 215px)}
.mk-pn .mk-arm{left:calc(100% - 52px)}
.mk-pn .mk-vin::before{background:radial-gradient(circle,#0f0f0f 0 5px,rgba(255,255,255,.18) 5.5px 6px,transparent 6.5px),var(--cv,conic-gradient(from 20deg,#7a7a78,#2e2e2c,#8a8a88,#262624,#7a7a78)) center/cover no-repeat}
.mk-pn .mk-hdB .c{background:var(--cv,conic-gradient(from 20deg,#7a7a78,#2e2e2c,#8a8a88,#262624,#7a7a78)) center/cover no-repeat;flex:none}
.mk-pn .mk-hdB>div:last-child{min-width:0}
.mk-pn .mk-hdB b,.mk-pn .mk-ttl b{overflow:hidden;text-overflow:ellipsis}
.mk-pn .mk-hdB b{white-space:nowrap}
.mk-pn .mk-ttl b{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical}
.mk-pn .mk-lyA p{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mk-pn .mk-lyB p{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mk-pn .mk-bar2{cursor:pointer;padding:8px 0;margin:-8px 0;background-clip:content-box}
.mk-pn .mk-bar2 i{top:8px}
.mk-pn .mk-prev{--m:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%23000' stroke-width='1' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 3.5v9M12.5 3.5L6.5 8l6 4.5z'/%3E%3C/svg%3E")}
.mk-pn .mk-next{--m:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%23000' stroke-width='1' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 3.5v9M3.5 3.5L9.5 8l-6 4.5z'/%3E%3C/svg%3E")}
.mk-pn .mk-ppx{display:block;--m:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 14 14'%3E%3Cpath d='M4.5 2.8v8.4c0 .5.5.8.9.5l6.3-4.2a.6.6 0 0 0 0-1L5.4 2.3c-.4-.3-.9 0-.9.5z'/%3E%3C/svg%3E");-webkit-mask:var(--m) center/contain no-repeat;mask:var(--m) center/contain no-repeat}
.mk-pn .mk-ppx.pz{--m:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 14 14'%3E%3Crect x='3.5' y='3' width='2.2' height='8' rx='1.1'/%3E%3Crect x='8.3' y='3' width='2.2' height='8' rx='1.1'/%3E%3C/svg%3E")}
.mk-pn .mk-q div{cursor:pointer;max-width:42%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mk-pn .mk-q div small{overflow:hidden;text-overflow:ellipsis}
.mk-pn .mk-q .mk-dim{color:#5c5c5a!important;cursor:default}
.mk-pn .mk-sub{overflow-y:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
.mk-pn .mk-sub::-webkit-scrollbar{display:none}
.mk-pn .mk-sn2{overflow:hidden}
.mk-pn .mk-sw2 span small{font-size:inherit}
.mk-pn .mk-go3{flex:none;cursor:pointer}
.mk-pn .mk-mg{flex:none}
.mk-pn .mk-song{cursor:pointer}
.mk-pn .mk-song .mk-m{min-width:0}
.mk-pn .mk-song b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mk-pn .mk-song.cur b{color:#fff}.mk-pn .mk-song.cur .mk-n2{color:#ededeb}
.mk-pn .mk-song .mk-pl2{flex:none;cursor:pointer;padding:6px 0 6px 10px}
.mk-pn .mk-song .mk-pl2.in{color:#5c5c5a}
.mk-pn .mk-empty{padding:12px 0;font-size:8.5px;color:#5c5c5a;letter-spacing:.5px}
.mk-pn .mk-st .mk-edt{float:right;letter-spacing:.6px;color:#9a9a98;cursor:pointer;font-size:7.5px}
.mk-pn .mk-lists div{position:relative;cursor:pointer;min-width:0}
.mk-pn .mk-lists div i{background-size:cover;background-position:center}
.mk-pn .mk-lists div b{display:block;font-weight:400;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mk-pn .mk-lists div.on i{box-shadow:0 0 0 1px rgba(237,237,235,.9),0 0 0 4px rgba(255,255,255,.06)}
.mk-pn .mk-lists div.on b{color:#fff}
.mk-pn .mk-lists u{position:absolute;left:48px;top:-3px;width:17px;height:17px;border-radius:50%;background:#ededeb;color:#161616;text-decoration:none;font-size:10px;line-height:17px;text-align:center}
.mk-pn.mk-editing .mk-lists b{text-decoration:underline dotted rgba(255,255,255,.35);text-underline-offset:3px}
.mk-pn .mk-bth{height:136px;cursor:pointer;overflow:hidden}
.mk-pn .mk-bth-in{position:absolute;left:0;top:0;transform-origin:0 0}
.mk-pn .mk-bth .mk-ls{margin:0;cursor:pointer}
.mk-pn .mk-bth .mk-rp{z-index:2}
.mk-pn .mk-chips span,.mk-pn .mk-seg3 span,.mk-pn .mk-seg4 span,.mk-pn .mk-links span{-webkit-user-select:none;user-select:none}
/* ===== Photo 图片页 ===== */
.mk-pn .mk-links{gap:11px}
.mk-pn .mk-ph .mk-map{position:absolute;left:0;top:6px;width:150px;height:262px;border-radius:24px;background:rgba(0,0,0,.28);box-shadow:inset 0 0 0 .5px rgba(255,255,255,.16);overflow:hidden}
.mk-pn .mk-ph .mk-cvb{position:absolute;left:0;right:0;top:0;height:118px;background:linear-gradient(135deg,#8a8a86,#3a3a38 60%,#222) center/cover no-repeat}
.mk-pn .mk-ph .mk-cvb::after{content:"";position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,0) 40%,rgba(10,10,10,.92))}
.mk-pn .mk-ph .mk-slot{position:absolute;display:block;cursor:pointer;border-radius:50%;box-shadow:0 0 0 .5px rgba(255,255,255,.35);background:repeating-linear-gradient(45deg,rgba(255,255,255,.07) 0 2px,transparent 2px 5px);background-size:cover;background-position:center;transition:box-shadow .3s}
.mk-pn .mk-ph .mk-slot.has{background-color:#3a3a38}
.mk-pn .mk-ph .mk-s-cover{background:none!important;box-shadow:none;z-index:0}
.mk-pn .mk-ph .mk-s-cover.on{box-shadow:inset 0 0 0 1px #ededeb}
.mk-pn .mk-ph .mk-slot:not(.mk-s-cover){z-index:2}
.mk-pn .mk-ph .mk-slot.on:not(.mk-s-cover){box-shadow:0 0 0 1px #ededeb,0 0 0 4px rgba(237,237,235,.16)}
.mk-pn .mk-ph .mk-s-banner{background-color:rgba(0,0,0,.3)}
.mk-pn .mk-ph .mk-mav{position:absolute;left:62px;top:82px;width:26px;height:26px;border-radius:50%;background:#2a2a28;box-shadow:0 0 0 1.5px rgba(255,255,255,.8);z-index:1}
.mk-pn .mk-ph .mk-mln{position:absolute;height:2px;border-radius:1px;background:rgba(255,255,255,.12)}
.mk-pn .mk-ph .mk-mub{left:56px;right:14px;top:214px;height:16px;border-radius:8px;background:rgba(255,255,255,.08)}
.mk-pn .mk-ph .mk-mtg{position:absolute;left:16px;bottom:12px;font-size:5px;color:#7e7e7c;letter-spacing:.6px}
.mk-pn .mk-ph .mk-det{position:absolute;left:166px;right:0;top:12px}
.mk-pn .mk-ph .mk-det b{display:block;margin-top:10px;font-weight:300;font-size:20px;letter-spacing:1px;color:#ededeb}
.mk-pn .mk-ph .mk-det b small{font-size:8px;color:#7e7e7c;letter-spacing:.6px;margin-left:5px}
.mk-pn .mk-ph .mk-det p{margin:6px 0 0;font-size:7.5px;line-height:12px;color:#6a6a68;letter-spacing:.4px}
.mk-pn .mk-ph .mk-pv2{position:relative;margin-top:14px;height:74px;border-radius:16px;background:repeating-linear-gradient(45deg,rgba(255,255,255,.05) 0 2px,transparent 2px 6px) center/cover no-repeat;box-shadow:inset 0 0 0 .5px rgba(255,255,255,.16);overflow:hidden}
.mk-pn .mk-ph .mk-pv2.mk-c{width:74px;border-radius:50%}
.mk-pn .mk-ph .mk-pv2.mk-sq{width:74px;border-radius:20px}
.mk-pn .mk-ph .mk-pv2.mk-p{height:30px;border-radius:15px;margin-top:20px;margin-bottom:24px}
.mk-pn .mk-ph .mk-pv2[style]{background-size:cover;background-position:center}
.mk-pn .mk-ph .mk-pv2 em{position:absolute;right:9px;bottom:7px;font-style:normal;font-size:6px;letter-spacing:1px;color:rgba(255,255,255,.6);text-shadow:0 1px 4px rgba(0,0,0,.6);white-space:nowrap}
.mk-pn .mk-ph .mk-pv2.mk-c em,.mk-pn .mk-ph .mk-pv2.mk-sq em{left:86px;right:auto;bottom:auto;top:32px;color:#6a6a68;text-shadow:none}
.mk-pn .mk-ph .mk-acts{display:flex;align-items:center;gap:12px;margin-top:12px}
.mk-pn .mk-ph .mk-go4{height:30px;padding:0 13px;border-radius:11px;background:rgba(237,237,235,.92);color:#161616;font-size:9px;display:flex;align-items:center;gap:6px;cursor:pointer;transition:opacity .4s}
.mk-pn .mk-ph .mk-go4 em{font-style:normal;font-size:7px;color:#555}
.mk-pn .mk-ph .mk-go4.mk-busy{opacity:.5}
.mk-pn .mk-ph .mk-lk{font-size:8.5px;color:#9a9a98;line-height:10px;cursor:pointer}
.mk-pn .mk-ph .mk-lk small{display:block;font-size:6px;color:#5c5c5a}
.mk-pn .mk-ph .mk-inp{height:28px}
.mk-pn .mk-ph .mk-inp input{font-size:8.5px}
.mk-pn .mk-ph .mk-use{padding:4px 9px;font-size:8px}
.mk-pn .mk-ph .mk-pst{position:absolute;left:0;right:0;top:282px;margin:0;display:flex;justify-content:space-between}
.mk-pn .mk-ph .mk-pst u{text-decoration:none;letter-spacing:.6px;color:#6a6a68}
.mk-pn .mk-ph .mk-all{position:absolute;left:0;right:0;top:302px;display:grid;grid-template-columns:repeat(6,1fr);gap:14px 6px;padding-bottom:30px}
.mk-pn .mk-ph .mk-all>div{display:flex;flex-direction:column;align-items:center;font-size:7.5px;color:#9a9a98;letter-spacing:.3px;text-align:center;line-height:10px;cursor:pointer;transition:color .3s}
.mk-pn .mk-ph .mk-all>div small{font-size:5.5px;color:#4f4f4d}
.mk-pn .mk-ph .mk-all i{display:block;width:36px;height:36px;margin-bottom:6px;box-shadow:0 0 0 .5px rgba(255,255,255,.3);background:repeating-linear-gradient(45deg,rgba(255,255,255,.07) 0 2px,transparent 2px 5px);background-size:cover;background-position:center;transition:box-shadow .3s}
.mk-pn .mk-ph .mk-all .on{color:#ededeb}
.mk-pn .mk-ph .mk-all .on i{box-shadow:0 0 0 1px #ededeb,0 0 0 4px rgba(237,237,235,.14)}
.mk-pn .mk-ph .mk-all .mk-w i{width:48px;height:30px;border-radius:9px;margin-top:3px;margin-bottom:9px}
.mk-pn .mk-ph .mk-all .mk-sq i{border-radius:11px}
.mk-pn .mk-ph .mk-all .mk-c i{border-radius:50%}
.mk-pn .mk-ph .mk-all .mk-p i{width:48px;height:16px;border-radius:8px;margin-top:10px;margin-bottom:16px}
.mk-pn{background:linear-gradient(170deg,rgba(82,82,80,.21),rgba(24,24,24,.31) 46%,rgba(14,14,14,.43));-webkit-backdrop-filter:blur(9px) saturate(1.45) brightness(1.08);backdrop-filter:blur(9px) saturate(1.45) brightness(1.08)}
.mk-pn .mk-ph .mk-bgst{position:absolute;left:0;right:0;top:470px;margin:0}
.mk-pn .mk-ph .mk-bgm{position:absolute;left:0;right:0;top:490px;grid-template-columns:1fr 1fr;padding-bottom:30px}
/* 守夜：进度条下面两个时间之间 */
.mk-pn .mk-tms{align-items:flex-start}
.mk-pn .mk-nw{position:relative;cursor:pointer;text-align:center;padding:6px 14px 16px;margin:-6px -14px -16px;-webkit-user-select:none;user-select:none}
.mk-pn .mk-nw b{display:block;font-weight:400;font-size:7px;letter-spacing:1.4px;color:#4f4f4d;white-space:nowrap;transition:color .8s}
.mk-pn .mk-nw b i{display:inline-block;width:3px;height:3px;border-radius:50%;background:currentColor;margin-right:5px;vertical-align:1.5px}
.mk-pn .mk-nw small{position:absolute;left:50%;top:17px;transform:translateX(-50%);white-space:nowrap;font-size:6.5px;letter-spacing:.4px;color:#3f3f3d;transition:color .8s}
.mk-pn .mk-nw.on b{color:#c9c9c7}.mk-pn .mk-nw.on small{color:#6a6a68}
/* 歌单：陪过 */
.mk-pn .mk-song .mk-w{display:block;margin-top:2px;font-size:6.5px;letter-spacing:.6px;color:#4a4a48;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mk-pn .mk-song .mk-w span{color:#7a7a78;letter-spacing:.3px}
.mk-pn .mk-song.lk small{color:#454543}
/* 欢迎页（来自预览） */
.mk-wel .mk-date{font-size:8.5px;letter-spacing:1.2px;color:#6a6a68}
.mk-wel .mk-hello{display:flex;align-items:flex-end;justify-content:space-between;margin-top:5px}
.mk-wel .mk-hello b{font-weight:300;font-size:19px;letter-spacing:1px;color:#ededeb}
.mk-wel .mk-hello small{display:block;font-size:8.5px;color:#5c5c5a;letter-spacing:.6px;margin-top:4px}
.mk-wel .mk-search{margin-top:14px;height:30px;border-radius:10px;background:#151515;display:flex;align-items:center;padding:0 11px;gap:7px;font-size:9.5px;color:#555553;letter-spacing:.6px}
.mk-wel .mk-search i{width:10px;height:10px;border:1px solid #555553;border-radius:50%;position:relative;box-sizing:border-box}
.mk-wel .mk-search i::after{content:"";position:absolute;right:-3px;bottom:-3px;width:4px;height:1px;background:#555553;transform:rotate(45deg)}
.mk-wel .mk-seg{margin-top:12px;display:flex;height:26px;border-radius:9px;background:#141414;padding:2px;box-sizing:border-box}
.mk-wel .mk-seg div{flex:1;border-radius:7px;display:flex;align-items:center;justify-content:center;gap:5px;font-size:9.5px;color:#7e7e7c;letter-spacing:.6px;cursor:pointer}
.mk-wel .mk-seg div.on{background:#262626;color:#ededeb;box-shadow:inset 0 .5px 0 rgba(255,255,255,.08)}
.mk-wel .mk-seg div span{font-size:7.5px;color:#5c5c5a}
.mk-wel .mk-sec{margin:16px 2px 6px;font-size:8px;letter-spacing:1.4px;color:#5c5c5a;display:flex;justify-content:space-between}
.mk-wel .mk-row{display:flex;gap:11px;padding:9px 2px;align-items:flex-start}
.mk-wel .mk-av{flex:none;width:40px;height:40px;border-radius:50%;background:linear-gradient(135deg,#5a5a58,#232322);box-shadow:0 0 0 .5px rgba(255,255,255,.12)}
.mk-wel .mk-av.s{width:34px;height:34px}
.mk-wel .mk-mid{flex:1;min-width:0}
.mk-wel .mk-t1{display:flex;align-items:baseline;gap:6px}
.mk-wel .mk-t1 b{font-weight:500;font-size:12px;color:#e6e6e4;white-space:nowrap}
.mk-wel .mk-t1 u{text-decoration:none;font-size:8px;color:#5c5c5a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1}
.mk-wel .mk-t1 time{font-size:8px;color:#6a6a68;white-space:nowrap}
.mk-wel .mk-pv{margin-top:3px;font-size:9.5px;line-height:14px;color:#7e7e7c;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.mk-wel .mk-meta{margin-top:5px;display:flex;align-items:center;gap:8px;font-size:7.5px;color:#4f4f4d;letter-spacing:.4px}
.mk-wel .mk-meta .mk-n{min-width:14px;height:14px;padding:0 4px;box-sizing:border-box;border-radius:7px;background:#ededeb;color:#161616;font-size:7.5px;display:flex;align-items:center;justify-content:center}
.mk-wel .mk-meta .mk-n.g{background:#222;color:#8a8a88}
.mk-wel .mk-meta .mk-sp{flex:1}
.mk-wel .mk-meta i{width:10px;height:10px;background:#6a6a68;-webkit-mask:var(--m) center/contain no-repeat;mask:var(--m) center/contain no-repeat}
.mk-wel .mk-pinned{border-radius:14px;background:#121212;padding:2px 10px;margin:0 -4px}
.mk-wel .mk-foot{margin-top:18px;text-align:center;font-size:7px;letter-spacing:1.4px;color:#3f3f3d}
.mk-wel .mk-grow{border-radius:14px;padding:0 2px;margin:2px -4px;transition:background .3s}
.mk-wel .mk-grow.open{background:#121212;padding:0 10px}
.mk-wel .mk-grow>.mk-row{cursor:pointer}
.mk-wel .mk-cnt{display:inline-flex;align-items:center;height:13px;padding:0 5px;border-radius:4px;background:#1c1c1c;color:#8a8a88;font-size:7px;letter-spacing:.4px;margin-left:2px}
.mk-wel .mk-chev{flex:none;width:10px;height:10px;margin-top:3px;background:#5c5c5a;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 10' fill='none' stroke='%23000' stroke-width='1' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3 4l2 2 2-2'/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 10' fill='none' stroke='%23000' stroke-width='1' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3 4l2 2 2-2'/%3E%3C/svg%3E") center/contain no-repeat;transition:transform .35s}
.mk-wel .mk-grow.open .mk-chev{transform:rotate(180deg)}
.mk-wel .mk-files{display:grid;grid-template-rows:0fr;transition:grid-template-rows .45s cubic-bezier(.32,.72,0,1)}
.mk-wel .mk-grow.open .mk-files{grid-template-rows:1fr}
.mk-wel .mk-files>div{overflow:hidden;padding-left:51px}
.mk-wel .mk-file{display:flex;align-items:center;gap:8px;padding:8px 0 8px 0;position:relative}
.mk-wel .mk-file::before{content:"";flex:none;width:5px;height:5px;border-radius:50%;background:#3a3a3a}
.mk-wel .mk-file.cur::before{background:#ededeb}
.mk-wel .mk-file .mk-fm{flex:1;min-width:0}
.mk-wel .mk-file .mk-fm b{display:block;font-weight:400;font-size:9.5px;color:#cfcfcd;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mk-wel .mk-file .mk-fm small{display:block;margin-top:2px;font-size:7.5px;color:#5c5c5a;letter-spacing:.3px}
.mk-wel .mk-file i{flex:none;width:10px;height:10px;background:#6a6a68;-webkit-mask:var(--m) center/contain no-repeat;mask:var(--m) center/contain no-repeat}
.mk-wel .mk-newf{margin:2px 0 10px 51px;height:26px;border-radius:8px;box-shadow:inset 0 0 0 .5px rgba(255,255,255,.1);display:flex;align-items:center;justify-content:center;font-size:8.5px;color:#8a8a88;letter-spacing:.6px}
.mk-wel .mk-nowl{margin-top:12px;display:flex;align-items:center;gap:7px;font-size:8.5px;color:#8a8a88;letter-spacing:.4px;cursor:pointer}
.mk-wel .mk-nowl b{font-weight:500;color:#e6e6e4;font-size:9px}
.mk-wel .mk-nowl .mk-sp{flex:1}
.mk-wel .mk-nowl u{text-decoration:none;font-size:7.5px;color:#5c5c5a}
.mk-wel .mk-recent{display:flex;gap:12px;overflow:hidden;padding:4px 2px}
.mk-wel .mk-recent div{text-align:center;font-size:8px;color:#9a9a98}
.mk-wel .mk-recent div .mk-av{margin:0 auto 5px;width:46px;height:46px;position:relative}
.mk-wel .mk-recent div .mk-av::after{content:"NEW";position:absolute;right:-6px;top:-2px;height:12px;padding:0 4px;border-radius:6px;background:#ededeb;color:#161616;font-size:6px;line-height:12px;letter-spacing:.5px}
.mk-wel .mk-recent div.old .mk-av::after{content:none}
.mk-wel .mk-idx{margin:14px 2px 2px;font-size:8.5px;color:#9a9a98;letter-spacing:1px;display:flex;align-items:center;gap:8px}
.mk-wel .mk-idx::after{content:"";flex:1}
.mk-wel .mk-crow{display:flex;align-items:center;gap:11px;padding:8px 2px}
.mk-wel .mk-crow .mk-mid b{font-weight:500;font-size:12px;color:#e6e6e4}
.mk-wel .mk-crow .mk-mid p{margin:3px 0 0;font-size:8px;color:#6a6a68;letter-spacing:.4px}
.mk-wel .mk-crow .r{text-align:right;font-size:7.5px;color:#4f4f4d;line-height:13px}
.mk-wel .mk-crow .r b{display:block;font-weight:400;font-size:8.5px;color:#9a9a98}
.mk-dk{flex:none;width:16px;height:16px;border-radius:50%;background:radial-gradient(circle,#161616 0 2px,transparent 2.4px),conic-gradient(from 30deg,#6a6a68,#2a2a28,#7a7a78,#232322,#6a6a68);box-shadow:0 0 0 .5px rgba(255,255,255,.2);animation:mkSpin 14s linear infinite}
.mk-eqs{display:flex;align-items:flex-end;gap:1.5px;height:8px}
.mk-eqs i{width:1.5px;height:8px;border-radius:1px;background:#9a9a98;transform-origin:50% 100%;animation:mkEq 1.8s ease-in-out infinite}
.mk-eqs i:nth-child(2){animation-delay:-.6s}
.mk-eqs i:nth-child(3){animation-delay:-1.2s}
/* ===== 欢迎页（补充） ===== */
.mk-wel{box-sizing:border-box;width:100%;max-width:620px;margin:0 auto;align-self:center;flex:none;padding:22px 16px 40px;color:#cfcfcd;font-size:10px}
.mk-wel .mk-av{background-size:cover;background-position:center}
.mk-wel .mk-search input{font-size:9.5px}
.mk-wel .mk-seg div{-webkit-user-select:none;user-select:none}
.mk-wel .mk-row,.mk-wel .mk-crow,.mk-wel .mk-file,.mk-wel .mk-newf,.mk-wel .mk-recent>div,.mk-wel .mk-nowl{cursor:pointer}
.mk-wel .mk-ic{flex:none;width:10px;height:10px;background:#6a6a68;-webkit-mask:var(--m) center/contain no-repeat;mask:var(--m) center/contain no-repeat;cursor:pointer;padding:4px;margin:-4px;box-sizing:content-box;-webkit-mask-origin:content-box;mask-origin:content-box}
.mk-wel .mk-ic.pin.on{background:#ededeb}
.mk-wel .mk-file .mk-ic+.mk-ic{margin-left:6px}
.mk-wel .mk-ic.pin{--m:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 10'%3E%3Ccircle cx='5' cy='4' r='2.2' fill='none' stroke='%23000' stroke-width='.9'/%3E%3Cpath d='M5 6.2V9' stroke='%23000' stroke-width='.9' stroke-linecap='round'/%3E%3C/svg%3E")}
.mk-wel .mk-ic.ed{--m:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 10' fill='none' stroke='%23000' stroke-width='.9' stroke-linecap='round'%3E%3Cpath d='M2 8h6M2 5.5h4M2 3h2'/%3E%3C/svg%3E")}
.mk-wel .mk-ic.del{--m:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 10' fill='none' stroke='%23000' stroke-width='.9' stroke-linecap='round'%3E%3Cpath d='M3 3l4 4M7 3L3 7'/%3E%3C/svg%3E")}
.mk-wel .mk-t1 b{overflow:hidden;text-overflow:ellipsis;min-width:0}
.mk-wel .mk-grow.pin:not(.open){background:rgba(255,255,255,.03)}
.mk-wel .mk-none{padding:34px 0;text-align:center;font-size:9px;color:#5c5c5a;letter-spacing:.6px}
.mk-wel .mk-recent{overflow-x:auto;scrollbar-width:none}
.mk-wel .mk-recent::-webkit-scrollbar{display:none}
.mk-wel .mk-recent>div{flex:none;width:52px}
.mk-wel .mk-recent>div span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mk-wel .mk-recent>div:not(.new) .mk-av::after{content:none}
.mk-wel .mk-nowl .mk-np-w{flex:0 1 auto;font-size:8.5px}
.mk-wel .mk-nowl u{flex:none}
.mk-wel .mk-crow .mk-mid{min-width:0}
.mk-wel .mk-crow .mk-mid b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
/* 收起时预览模糊，Show 显示 后变清楚；展开后藏起 */
.mk-wel .mk-pv{transition:filter .6s ease,opacity .6s ease;-webkit-user-select:none;user-select:none}
.mk-wel:not(.mk-show) .mk-pv{filter:blur(3.2px);opacity:.75}
.mk-wel .mk-grow.open .mk-pv{display:none}
.mk-wel .mk-sec .mk-eye{margin-left:auto;margin-right:12px;display:flex;align-items:center;gap:4px;cursor:pointer;letter-spacing:.6px;color:#6a6a68}
.mk-wel .mk-sec .mk-eye small{font-size:6.5px;color:#4f4f4d;margin-left:2px;letter-spacing:.3px}
.mk-wel .mk-sec .mk-eye i{width:11px;height:11px;background:#6a6a68;-webkit-mask:var(--m) center/contain no-repeat;mask:var(--m) center/contain no-repeat;--m:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12' fill='none' stroke='%23000' stroke-width='.9' stroke-linecap='round'%3E%3Cpath d='M1.2 6C2.5 3.8 4.1 2.8 6 2.8S9.5 3.8 10.8 6C9.5 8.2 7.9 9.2 6 9.2S2.5 8.2 1.2 6z'/%3E%3Ccircle cx='6' cy='6' r='1.6'/%3E%3Cpath d='M2 10.2L10 1.8'/%3E%3C/svg%3E")}
.mk-wel .mk-sec .mk-eye.on i{--m:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12' fill='none' stroke='%23000' stroke-width='.9'%3E%3Cpath d='M1.2 6C2.5 3.8 4.1 2.8 6 2.8S9.5 3.8 10.8 6C9.5 8.2 7.9 9.2 6 9.2S2.5 8.2 1.2 6z'/%3E%3Ccircle cx='6' cy='6' r='1.6'/%3E%3C/svg%3E")}
/* 展开后：每个聊天档露出最后一句，最多三行 */
.mk-wel .mk-file{align-items:flex-start}
.mk-wel .mk-file::before{margin-top:5px}
.mk-wel .mk-file .mk-fm b{white-space:normal;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;line-height:14px;color:#b5b5b3}
.mk-wel .mk-file.cur .mk-fm b{color:#e6e6e4}
.mk-wel .mk-file .mk-fm small{margin-top:4px}
.mk-wel .mk-file .mk-fm small em{font-style:normal;color:#6a6a68}
.mk-wel .mk-file .mk-ic{margin-top:2px}
.mk-wel .mk-files{transition:none}
/* 磨砂模式下的搜索框、切换条与件数 */
html:not(.mk-bg-black) .mk-wel .mk-search{background:rgba(255,255,255,.07);box-shadow:inset 0 0 0 .5px rgba(255,255,255,.1);color:#9a9a98}
html:not(.mk-bg-black) .mk-wel .mk-search i{border-color:#9a9a98}
html:not(.mk-bg-black) .mk-wel .mk-search i::after{background:#9a9a98}
html:not(.mk-bg-black) .mk-wel .mk-seg{background:rgba(255,255,255,.06);box-shadow:inset 0 0 0 .5px rgba(255,255,255,.08)}
html:not(.mk-bg-black) .mk-wel .mk-seg div.on{background:rgba(255,255,255,.12);box-shadow:inset 0 .5px 0 rgba(255,255,255,.14)}
html:not(.mk-bg-black) .mk-wel .mk-seg div:not(.on){color:#a6a6a4}
html:not(.mk-bg-black) .mk-wel .mk-seg div span{color:#8f8f8d}
html:not(.mk-bg-black) .mk-wel .mk-cnt{background:rgba(255,255,255,.09);color:#b0b0ae}
/* 今夜听了多久 */
.mk-wel .mk-hello .mk-tn{flex:none;text-align:right;font-size:7px;letter-spacing:1.6px;color:#8a8a88;padding-bottom:2px;white-space:nowrap}
.mk-wel .mk-hello .mk-tn i{display:inline-block;width:3px;height:3px;border-radius:50%;background:#bdbdbb;margin-right:5px;vertical-align:1.5px;animation:mk-tnb 3.6s ease-in-out infinite}
.mk-wel .mk-hello .mk-tn em{font-style:normal;font-size:9px;letter-spacing:.4px;color:#cfcfcd;margin-left:4px}
.mk-wel .mk-hello .mk-tn span{display:block;font-size:6.5px;letter-spacing:.4px;color:#5c5c5a;margin-top:3px}
@keyframes mk-tnb{50%{opacity:.25}}
/* ===== 灯下の雪 · 状态栏 ===== */
.mk-ls{position:relative;height:226px;margin:0 0 6px;color:#f2f2ee;cursor:pointer;text-align:left;line-height:normal;font-style:normal;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;-webkit-mask-image:linear-gradient(transparent,#000 8%,#000 88%,transparent),linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent);-webkit-mask-composite:source-in;mask-image:linear-gradient(transparent,#000 8%,#000 88%,transparent),linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent);mask-composite:intersect;font-family:-apple-system,"Hiragino Sans","PingFang SC",sans-serif;-webkit-font-smoothing:antialiased}
.mk-ls svg.lp{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none;translate:var(--sx,0px) 0;transition:translate 1.1s cubic-bezier(.32,.72,0,1)}
.mk-ls canvas{position:absolute;left:0;top:0;pointer-events:none}
/* 常态：灯一直亮着，只有呼吸 */
.mk-ls .on1{animation:mkLsBr 6s ease-in-out infinite alternate}
.mk-ls .halo{transform-box:fill-box;transform-origin:center;animation:mkLsHb 7s ease-in-out infinite alternate}
.mk-ls .far{animation:mkLsFb 5s ease-in-out infinite alternate var(--dl)}
.mk-ls .ici{transform-box:fill-box;transform-origin:50% 0}
.mk-ls .drip{opacity:0;animation:mkLsDr 5s ease-in infinite var(--dl)}
.mk-ls .spk{opacity:0;transform-box:fill-box;transform-origin:center;animation:mkLsTw var(--d) ease-in-out infinite alternate var(--dl)}
/* 入场：从暗里慢慢亮起来（只有最新一层第一次出现时） */
.mk-ls.mk-in .on1{opacity:0;animation:mkLsOn 2.6s steps(1) forwards 2.6s,mkLsBr 6s ease-in-out infinite alternate 5.6s}
.mk-ls.mk-in .halo{opacity:0;animation:mkLsHa 3s cubic-bezier(.22,1,.36,1) forwards 3.2s,mkLsHb 7s ease-in-out infinite alternate 6.2s}
.mk-ls.mk-in .cone,.mk-ls.mk-in .pool,.mk-ls.mk-in .lit2{opacity:0;animation:mkLsIn 3.4s ease forwards 3.3s}
.mk-ls.mk-in .body,.mk-ls.mk-in .snowcap{opacity:0;animation:mkLsSil 2.4s ease forwards .4s,mkLsLit 1.6s ease forwards 3s}
.mk-ls.mk-in svg.lp{transform-origin:92px 150px;animation:mkLsCam 6s cubic-bezier(.25,.8,.3,1) both}
.mk-ls.mk-in .far{opacity:0;animation:mkLsFar 2.6s ease forwards var(--dl),mkLsFb 5s ease-in-out infinite alternate calc(var(--dl) + 2.6s)}
.mk-ls.mk-in .fp{opacity:0;animation:mkLsIn 2s ease forwards var(--dl)}
.mk-ls.mk-in .ici{transform:scaleY(0);animation:mkLsIc 2.4s cubic-bezier(.22,1,.36,1) forwards var(--dl)}
/* 点一下：灯闪一闪 */
.mk-ls.mk-flk .on1{animation:mkLsOn 1.4s steps(1) forwards,mkLsBr 6s ease-in-out infinite alternate 1.4s}
/* 不在最新几层 / 屏幕外：全部停住 */
.mk-ls.mk-still,.mk-ls.mk-still *{animation-play-state:paused!important}
@keyframes mkLsOn{0%{opacity:.5}6%{opacity:0}11%{opacity:.8}15%{opacity:.15}22%{opacity:.9}26%{opacity:.4}34%,100%{opacity:1}}
@keyframes mkLsBr{from{opacity:1}to{opacity:.8}}
@keyframes mkLsHa{from{opacity:0;transform:scale(.4)}to{opacity:1;transform:none}}
@keyframes mkLsHb{from{opacity:1;transform:none}to{opacity:.75;transform:scale(.94)}}
@keyframes mkLsSil{to{opacity:.32}}@keyframes mkLsLit{from{opacity:.32}to{opacity:1}}
@keyframes mkLsCam{from{transform:scale(1.07) translateY(4px);filter:blur(1.6px)}55%{filter:blur(0)}to{transform:none;filter:none}}
@keyframes mkLsFar{0%{opacity:0}40%{opacity:.5}55%{opacity:.25}to{opacity:1}}@keyframes mkLsFb{from{opacity:1}to{opacity:.7}}
@keyframes mkLsIc{to{transform:none}}
@keyframes mkLsDr{0%,70%{opacity:0;transform:none}74%{opacity:.9}100%{opacity:0;transform:translateY(46px)}}
@keyframes mkLsTw{from{opacity:0;transform:scale(.4)}to{opacity:.9;transform:none}}
@keyframes mkLsIn{to{opacity:1}}
.mk-ls .rt{position:absolute;right:24px;top:22px;bottom:42px;display:flex;flex-direction:column;justify-content:center;align-items:flex-end}
.mk-ls .rt.none{left:0;right:0;top:auto;bottom:24px;align-items:center}
/* 自适应排版 */
.mk-ls .lx{--u:1;--g:12px;display:flex;flex-direction:column;align-items:flex-end;text-align:right;transition:opacity .32s ease,filter .32s ease}
.mk-ls .lx.fade{opacity:0;filter:blur(3px)}
.mk-ls .lx.airy{--g:17px}.mk-ls .lx.dense{--g:9px}
.mk-ls .lx>div{margin-bottom:0;padding:0}
.mk-ls .lx .k{font-size:calc(var(--u)*6.5px);letter-spacing:.46em;margin-right:-.46em;color:rgba(255,255,255,.42);white-space:nowrap}
.mk-ls .lx .ld{margin-top:calc(var(--u)*8px);font-weight:300;color:#f4f2ec;text-shadow:0 0 10px rgba(255,248,232,.3);white-space:nowrap;line-height:1.35}
.mk-ls .lx .sb{margin-top:calc(var(--u)*4px);font-size:calc(var(--u)*6px);letter-spacing:.5em;margin-right:-.5em;color:rgba(255,255,255,.5);white-space:nowrap}
.mk-ls .lx .q{margin-top:var(--g);max-width:calc(var(--u)*150px);font-size:calc(var(--u)*8px);line-height:1.75;letter-spacing:.15em;color:rgba(255,255,255,.6)}
.mk-ls .lx .m{margin-top:calc(var(--g)*1.6)}
.mk-ls .lx .ld+.m,.mk-ls .lx .sb+.m{margin-top:calc(var(--g)*1.25)}
.mk-ls .lx .m>*{display:block;white-space:nowrap;font-variant-numeric:tabular-nums;font-style:normal}
.mk-ls .lx .m>*+*{margin-top:calc(var(--u)*4px)}
.mk-ls .lx .m b{font-weight:300;font-size:calc(var(--u)*8px);letter-spacing:.28em;margin-right:-.28em;color:rgba(255,255,255,.75)}
.mk-ls .lx .m span{font-size:calc(var(--u)*7.5px);letter-spacing:.24em;margin-right:-.24em;color:rgba(255,255,255,.5)}
.mk-ls .lx .m small{font-size:calc(var(--u)*6px);letter-spacing:.4em;margin-right:-.4em;color:rgba(255,255,255,.34)}
.mk-ls .lx.k-t .ld{font-size:calc(var(--u)*14px);letter-spacing:.28em;margin-right:-.28em}
.mk-ls .lx.k-t.airy .ld{font-size:calc(var(--u)*17px)}
.mk-ls .lx.k-h .ld{font-size:calc(var(--u)*21px);font-weight:200;letter-spacing:.08em;margin-right:-.08em;font-variant-numeric:tabular-nums}
.mk-ls .lx.k-h.airy .ld{font-size:calc(var(--u)*25px)}
.mk-ls .lx.k-q .ld{max-width:calc(var(--u)*156px);white-space:normal;font-size:calc(var(--u)*10.5px);line-height:1.8;letter-spacing:.2em;margin-right:-.2em}
.mk-ls .lx.k-p .ld{font-size:calc(var(--u)*12.5px);letter-spacing:.26em;margin-right:-.26em}
.mk-ls .lx.k-w .ld{font-size:calc(var(--u)*16px);letter-spacing:.4em;margin-right:-.4em}
.mk-ls .lx.k-c .ld{font-size:calc(var(--u)*22px);font-weight:200;letter-spacing:.06em}
.mk-ls .lx.none{align-items:center;text-align:center}
.mk-ls .lx.none .k{margin-right:0;padding-left:.46em}
.mk-ls .lx .up{opacity:0;animation:mkLxUp 1.6s cubic-bezier(.22,1,.36,1) forwards}
@keyframes mkLxUp{from{opacity:0;transform:translateY(4px);filter:blur(2px)}to{opacity:1;transform:none;filter:none}}
@media (prefers-reduced-motion:reduce){.mk-ls *{animation-duration:.01s!important;animation-iteration-count:1!important}}
`;
    function wake() {
      if (active || dead) return;
      active = true;
      styleEl = el("style");
      styleEl.textContent = CSS;
      D.head.appendChild(styleEl);
      musicStart();
      snowStart();
      imgApply();
      bgApply();
      barMount();
      inject();
      hideRx(true);
      entSync(true);
    }
    function sleep() {
      if (!active) return;
      active = false;
      pnClose();
      snowStop();
      barUnmount();
      wlStop();
      uninject();
      hideRx(false);
      engineStop();
      entClear();
      imgClear();
      bgClear();
      ENT.lyr?.remove();
      ENT.lyr = null;
      ENT.fog?.remove();
      ENT.fog = null;
      tipEl?.remove();
      tipEl = null;
      BR.defs?.remove();
      BR.defs = null;
      styleEl?.remove();
      styleEl = null;
      D.querySelectorAll("[" + A + "]").forEach((e) => e.remove());
    }
    function check() {
      if (dead) return;
      if (themeOn()) {
        wake();
        if (active && D.getElementById("chat") !== BR.chat) barMount();
      } else sleep();
    }
    let rsT = 0;
    const onResize = () => {
      clearTimeout(rsT);
      rsT = setTimeout(() => {
        if (!active) return;
        snowSize();
        pnSize();
        lyrPos();
        BR.list.forEach((b) => b.measure());
        if (PN.thumb) thumbStart();
      }, 160);
    };
    W.addEventListener("resize", onResize);
    W.visualViewport?.addEventListener("resize", onResize);
    const onVV = () => {
      if (active && PN.root) pnSize();
    };
    W.visualViewport?.addEventListener("resize", onVV);
    W.visualViewport?.addEventListener("scroll", onVV);
    const poll = setInterval(check, 2e3);
    const later = (fn) => () => setTimeout(() => {
      if (active) fn();
    }, 120);
    on("CHAT_CHANGED", later(() => {
      BR.seen.clear();
      inject();
      barMount();
      barScan();
      wlCheck();
      entSync(true);
    }));
    ["MESSAGE_RECEIVED", "MESSAGE_EDITED", "MESSAGE_DELETED", "MESSAGE_SWIPED", "MESSAGE_UPDATED", "CHARACTER_MESSAGE_RENDERED", "GENERATION_ENDED", "MORE_MESSAGES_LOADED"].forEach((n) => on(n, later(barScan)));
    ["GENERATION_STARTED", "GENERATION_AFTER_COMMANDS"].forEach((k) => on(k, () => {
      if (active) inject();
    }));
    function destroy() {
      if (dead) return;
      if (saveT) saveOwn();
      sleep();
      dead = true;
      clearInterval(poll);
      clearTimeout(rsT);
      W.removeEventListener("resize", onResize);
      W.visualViewport?.removeEventListener("resize", onResize);
      W.visualViewport?.removeEventListener("resize", onVV);
      W.visualViewport?.removeEventListener("scroll", onVV);
      stops.forEach((s) => {
        try {
          s();
        } catch (e) {
        }
      });
      D.querySelectorAll("[" + A + "]").forEach((e) => e.remove());
      if (W.__mkYuki && W.__mkYuki.destroy === destroy) delete W.__mkYuki;
    }
    W.__mkYuki = { destroy };
    window.addEventListener("pagehide", destroy);
    check();
  })();
}
