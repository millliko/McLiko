export default function(mcl) {
  const { window, eventOn, tavern_events } = mcl;
  (function() {
    "use strict";
    const P = window.parent || window;
    const D = P.document;
    if (P.__sbTeardown) {
      try {
        P.__sbTeardown();
      } catch (e) {
      }
    }
    const TAGS = {};
    const OPEN_FIRST = true;
    const KEY = "sb.settings.v1";
    const DEF = {
      group: true,
      fs: null,
      lh: null,
      ls: null,
      ps: null,
      side: null,
      indent: false,
      mode: "day",
      glass: false,
      gblur: 2,
      gshade: 35,
      gtext: "dark",
      native: false,
      imgs: {},
      priv: { name: false, msg: false, desc: false, avatar: false, words: [], lvl: 2 },
      font: null,
      bg: null,
      marks: {},
      schemes: [],
      favs: []
    };
    let S = Object.assign({}, DEF);
    try {
      Object.assign(S, JSON.parse(P.localStorage.getItem(KEY) || "{}"));
    } catch (e) {
    }
    S.priv = Object.assign({}, DEF.priv, S.priv || {});
    if (!Array.isArray(S.priv.words)) S.priv.words = [];
    if (S.gtext !== "light") S.gtext = "dark";
    const resMode = () => S.glass ? "day" : S.mode === "auto" ? P.matchMedia && P.matchMedia("(prefers-color-scheme: dark)").matches ? "night" : "day" : S.mode === "night" ? "night" : "day";
    const gtEff = () => S.gtext === "light" ? "light" : "dark";
    const saveS = () => {
      try {
        P.localStorage.setItem(KEY, JSON.stringify(S));
      } catch (e) {
      }
    };
    const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    const timers = [];
    const listeners = [];
    const on = (t, ev, fn, o) => {
      t.addEventListener(ev, fn, o);
      listeners.push([t, ev, fn, o]);
    };
    const ctx = () => {
      try {
        return P.SillyTavern.getContext();
      } catch (e) {
        return {};
      }
    };
    const getChat = () => {
      const c = ctx();
      return Array.isArray(c.chat) ? c.chat : [];
    };
    const exec = (cmd) => {
      const c = ctx();
      try {
        if (c.executeSlashCommandsWithOptions) return c.executeSlashCommandsWithOptions(cmd);
        if (c.executeSlashCommands) return c.executeSlashCommands(cmd);
        if (typeof P.triggerSlash === "function") return P.triggerSlash(cmd);
        if (typeof triggerSlash === "function") return triggerSlash(cmd);
      } catch (e) {
        console.warn("[sb] slash", e);
      }
    };
    function idb() {
      return new Promise((res, rej) => {
        const r = P.indexedDB.open("sb-files", 1);
        r.onupgradeneeded = () => r.result.createObjectStore("f");
        r.onsuccess = () => res(r.result);
        r.onerror = () => rej(r.error);
      });
    }
    async function idbPut(k, v) {
      const db = await idb();
      return new Promise((res, rej) => {
        const t = db.transaction("f", "readwrite");
        t.objectStore("f").put(v, k);
        t.oncomplete = () => res();
        t.onerror = () => rej(t.error);
      });
    }
    async function idbGet(k) {
      const db = await idb();
      return new Promise((res, rej) => {
        const t = db.transaction("f", "readonly");
        const q = t.objectStore("f").get(k);
        q.onsuccess = () => res(q.result);
        q.onerror = () => rej(q.error);
      });
    }
    async function idbDel(k) {
      const db = await idb();
      return new Promise((res, rej) => {
        const t = db.transaction("f", "readwrite");
        t.objectStore("f").delete(k);
        t.oncomplete = () => res();
        t.onerror = () => rej(t.error);
      });
    }
    const urlCache = new Map();
    async function blobUrl(key) {
      if (urlCache.has(key)) return urlCache.get(key);
      const b = await idbGet(key);
      if (!b) return "";
      const u = P.URL.createObjectURL(b);
      urlCache.set(key, u);
      return u;
    }
    function compress(file, max, q, type) {
      return new Promise((res, rej) => {
        const u = P.URL.createObjectURL(file);
        const im = new P.Image();
        im.onload = () => {
          const sc = Math.min(1, max / Math.max(im.width, im.height));
          const c = D.createElement("canvas");
          c.width = Math.max(1, Math.round(im.width * sc));
          c.height = Math.max(1, Math.round(im.height * sc));
          c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
          c.toBlob((b) => {
            P.URL.revokeObjectURL(u);
            b ? res(b) : rej(new Error("toBlob"));
          }, type || "image/jpeg", q);
        };
        im.onerror = () => rej(new Error("image"));
        im.src = u;
      });
    }
    function pickFile(accept) {
      return new Promise((res) => {
        const i = D.createElement("input");
        i.type = "file";
        i.accept = accept;
        i.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0";
        i.onchange = () => {
          const f = i.files && i.files[0];
          i.remove();
          res(f || null);
        };
        D.body.appendChild(i);
        i.click();
      });
    }
    const ST = {
      fs: { min: 12, max: 28, step: 1, start: 16, unit: "px", name: "Font size", zh: "字号" },
      lh: { min: 1.3, max: 3, step: 0.1, start: 1.8, unit: "", name: "Line height", zh: "行间距" },
      ls: { min: 0, max: 0.2, step: 0.01, start: 0.02, unit: "em", name: "Letter spacing", zh: "字间距" },
      ps: { min: 0, max: 2, step: 0.1, start: 0.6, unit: "em", name: "Paragraph gap", zh: "段落间距" },
      side: { min: 0, max: 40, step: 2, start: 8, unit: "px", name: "Side padding", zh: "左右边距" }
    };
    const r2 = (n) => Math.round(n * 100) / 100;
    let styleEl = null, faceEl = null, linkEl = null;
    const mk = (id, tag) => {
      let e = D.getElementById(id);
      if (!e) {
        e = D.createElement(tag);
        e.id = id;
        (tag === "link" ? D.head : D.head).appendChild(e);
      }
      return e;
    };
    function applyAppearance() {
      styleEl = mk("sb-user-style", "style");
      const b = "#chat .mes_text";
      const r = [];
      if (S.fs != null) r.push(b + "{font-size:" + S.fs + "px!important}");
      if (S.lh != null) r.push(b + "," + b + " p{line-height:" + S.lh + "!important}");
      if (S.ls != null) r.push(b + "{letter-spacing:" + S.ls + "em!important}");
      if (S.ps != null) r.push(b + " p{margin:0 0 " + S.ps + "em!important}");
      if (S.indent) r.push(b + " p{text-indent:2em!important}");
      if (S.side != null) r.push(b + "{padding-left:" + S.side + "px!important;padding-right:" + S.side + "px!important}");
      if (S.font) {
        const fam = S.font.kind === "css" ? S.font.family : "SBFont";
        if (fam) r.push(b + "," + b + " p," + b + " q," + b + " em," + b + ' i{font-family:"' + fam.replace(/"/g, "") + '",system-ui,sans-serif!important}');
      }
      if (S.bg) {
        r.push("html body #bg1,html body #bg_custom{background-image:var(--sb-bg-img)!important;background-size:cover!important;background-position:center!important;background-repeat:no-repeat!important;background-color:transparent!important}");
        r.push("html body #sheld,html body #chat,html body #form_sheld,html body #send_form{background-color:transparent!important}");
      }
      const nat = !!(S.glass || S.native);
      if (nat) {
        r.push("html:root{background-color:" + (resMode() === "night" || S.glass && gtEff() === "light" ? "#121214" : "#fff") + "!important}");
        r.push("html:root body{background:transparent!important}");
        r.push("html:root body #bg1,html:root body #bg_custom{background-image:var(--sb-native-img,none)!important;background-color:transparent!important}");
        if (S.glass) {
          r.push("html[data-sb-glass=on] body :is(#bg1,#bg_custom){visibility:hidden!important}");
          r.push("html[data-sb-glass=on] #sb-gbg{background-color:" + (gtEff() === "light" ? "#121214" : "#f4f4f6") + ";position:fixed;left:0;top:0;z-index:-1;pointer-events:none;margin:0;padding:0;border:0;transform-origin:0 0;background-size:cover;background-position:center;background-repeat:no-repeat;background-image:linear-gradient(var(--sb-gtc),var(--sb-gtc)),var(--sb-native-img,none)}");
        }
        r.push("html:root body #bg_custom::before,html:root body #bg_custom::after{background-color:transparent!important}");
        r.push("html:root body #sheld,html:root body #chat,html:root body #form_sheld,html:root body #send_form{background-color:transparent!important}");
      }
      styleEl.textContent = r.join("\n");
      const root2 = D.documentElement;
      root2.setAttribute("data-sb-mode", resMode());
      try {
        let tm = D.querySelector("meta[name=theme-color]");
        if (!tm) {
          tm = D.createElement("meta");
          tm.name = "theme-color";
          tm.setAttribute("data-sb", "1");
          D.head.appendChild(tm);
        } else if (!tm.hasAttribute("data-sb") && !tm.hasAttribute("data-sb-o")) tm.setAttribute("data-sb-o", tm.content || "");
        tm.content = resMode() === "night" || S.glass && gtEff() === "light" ? "#121214" : "#ffffff";
      } catch (e) {
      }
      root2.setAttribute("data-sb-glass", S.glass ? "on" : "off");
      if (S.glass) {
        const a = Math.max(0, Math.min(80, +S.gshade || 0)) / 100;
        root2.style.setProperty("--sb-gb", [14, 32, 60][(S.gblur || 2) - 1] + "px");
        root2.style.setProperty("--sb-gts", gtEff() === "light" ? "rgba(0,0,0," + (0.22 + a * 0.3).toFixed(2) + ")" : "rgba(255,255,255," + (0.28 + a * 0.3).toFixed(2) + ")");
        root2.style.setProperty("--sb-gtc", gtEff() === "light" ? "rgba(0,0,0," + Math.min(0.8, a * 1.35).toFixed(2) + ")" : "rgba(255,255,255," + a + ")");
      } else {
        root2.style.removeProperty("--sb-gb");
        root2.style.removeProperty("--sb-gtc");
        root2.style.removeProperty("--sb-gts");
      }
      root2.setAttribute("data-sb-gt", gtEff());
      if (S.bg) root2.setAttribute("data-sb-bg", "1");
      else {
        root2.removeAttribute("data-sb-bg");
        root2.style.removeProperty("--sb-bg-img");
      }
      root2.setAttribute("data-sb-native", nat ? "on" : "off");
      gbgSync();
      syncNative();
      applyFont();
      applyBg();
      if (typeof applyImgs === "function") applyImgs();
      if (typeof applyPriv === "function") applyPriv();
      paintRoot();
    }
    let gbgEl = null, gbgRs = false;
    function gbgSize() {
      if (!gbgEl) return;
      const w = P.innerWidth || 390, h2 = P.innerHeight || 800;
      const st = gbgEl.style;
      const tgt = [14, 32, 60][(S.gblur || 2) - 1] || 32, bpx = (tgt / 4.4).toFixed(1) + "px";
      st.webkitFilter = "blur(" + bpx + ")";
      st.filter = "blur(" + bpx + ")";
      const pad = Math.ceil(tgt * 3.2);
      st.width = (w + pad * 2) / 4.4 + "px";
      st.height = (h2 + pad * 2) / 4.4 + "px";
      st.transform = "translate(" + -pad + "px," + -pad + "px) scale(4.4)";
    }
    function gbgSync() {
      try {
        if (!S.glass) {
          if (gbgEl) {
            gbgEl.remove();
            gbgEl = null;
          }
          return;
        }
        if (!gbgEl || !gbgEl.isConnected) {
          gbgEl = D.createElement("div");
          gbgEl.id = "sb-gbg";
          D.body.appendChild(gbgEl);
        }
        if (!gbgRs) {
          gbgRs = true;
          on(P, "resize", gbgSize);
        }
        gbgSize();
      } catch (e) {
      }
    }
    function gbgOff() {
      try {
        if (gbgEl) gbgEl.remove();
        gbgEl = null;
        D.querySelectorAll("#sb-gbg").forEach((e) => e.remove());
      } catch (e) {
      }
    }
    function syncNative() {
      try {
        const rt = D.documentElement;
        if (!(S.glass || S.native)) {
          if (rt.style.getPropertyValue("--sb-native-img")) rt.style.removeProperty("--sb-native-img");
          return;
        }
        let v = "";
        ["bg_custom", "bg1"].forEach((id) => {
          const e = D.getElementById(id);
          if (!v && e && e.style && e.style.backgroundImage && e.style.backgroundImage !== "none") v = e.style.backgroundImage;
        });
        v = v || "none";
        if (rt.style.getPropertyValue("--sb-native-img") !== v) rt.style.setProperty("--sb-native-img", v);
      } catch (e) {
      }
    }
    let fontToken = 0;
    async function applyFont() {
      const tok = ++fontToken;
      faceEl = mk("sb-font-face", "style");
      if (linkEl) {
        linkEl.remove();
        linkEl = null;
      }
      const f = S.font;
      if (!f) {
        faceEl.textContent = "";
        return;
      }
      try {
        if (f.kind === "css") {
          faceEl.textContent = "";
          linkEl = D.createElement("link");
          linkEl.rel = "stylesheet";
          linkEl.href = f.src;
          linkEl.id = "sb-font-link";
          D.head.appendChild(linkEl);
        } else if (f.kind === "url") {
          faceEl.textContent = '@font-face{font-family:"SBFont";src:url("' + String(f.src).replace(/"/g, "%22") + '");font-display:swap}';
        } else if (f.kind === "file") {
          const u = await blobUrl("font:" + f.id);
          if (tok !== fontToken) return;
          faceEl.textContent = u ? '@font-face{font-family:"SBFont";src:url("' + u + '");font-display:swap}' : "";
        }
      } catch (e) {
        console.warn("[sb] font", e);
      }
    }
    let bgToken = 0;
    async function applyBg() {
      const tok = ++bgToken;
      const root2 = D.documentElement;
      if (!S.bg) return;
      const it = S.favs.find((x) => x.id === S.bg);
      if (!it) {
        S.bg = null;
        saveS();
        applyAppearance();
        return;
      }
      let u = it.src;
      if (it.kind === "file") u = await blobUrl("bg:" + it.id);
      if (tok !== bgToken || !u) return;
      root2.style.setProperty("--sb-bg-img", 'url("' + String(u).replace(/"/g, "%22") + '")');
    }
    let lastTB = "";
    function chatEl() {
      return D.getElementById("chat");
    }
    function mesList() {
      const c = chatEl();
      return c ? Array.from(c.querySelectorAll(":scope > .mes")) : [];
    }
    function visibleMes() {
      const c = chatEl();
      if (!c) return null;
      const list = mesList();
      if (!list.length) return null;
      const top = c.getBoundingClientRect().top + 60;
      let lo = 0, hi = list.length - 1, ans = list.length - 1;
      while (lo <= hi) {
        const m = lo + hi >> 1;
        if (list[m].getBoundingClientRect().bottom > top) {
          ans = m;
          hi = m - 1;
        } else lo = m + 1;
      }
      return list[ans];
    }
    function readMins(el) {
      const body = el?.querySelector(".mes_text");
      if (!body || !body.getClientRects().length) return 1;
      let cjk = 0, words = 0;
      const skip = 'script,style,template,noscript,svg,button,textarea,select,iframe,[hidden],[aria-hidden="true"],.mes_reasoning,.mes_reasoning_details,think,thinking,.arw-bar';
      const walk = (node) => {
        if (node.nodeType === 3) {
          const str = node.nodeValue || "";
          cjk += (str.match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/gu) || []).length;
          words += (str.match(/[\p{Script=Latin}\p{Script=Cyrillic}\p{N}]+(?:['’-][\p{Script=Latin}\p{Script=Cyrillic}\p{N}]+)*/gu) || []).length;
          return;
        }
        if (node.nodeType !== 1 || node.matches(skip)) return;
        const st = P.getComputedStyle(node);
        if (st.display === "none" || st.visibility === "hidden" || st.opacity === "0" || st.contentVisibility === "hidden") return;
        if (node.matches("details:not([open])")) {
          const s = node.querySelector(":scope > summary");
          if (s) walk(s);
          return;
        }
        node.childNodes.forEach(walk);
      };
      walk(body);
      return Math.max(1, Math.round(cjk / 500 + words / 230));
    }
    function updateTB() {
      try {
        const rs = D.documentElement.style;
        const el = visibleMes();
        let txt = "";
        if (el) {
          const id = el.getAttribute("mesid");
          if (id != null && id !== "") txt = "Floor " + id + " / " + readMins(el) + " min read";
        }
        if (txt === lastTB) return;
        lastTB = txt;
        rs.setProperty("--tb-floor", '"' + txt + '"');
      } catch (e) {
      }
    }
    let tbRaf = 0;
    const tbSoon = () => {
      if (tbRaf) return;
      tbRaf = P.requestAnimationFrame(() => {
        tbRaf = 0;
        updateTB();
      });
    };
    function curFloor() {
      const el = visibleMes();
      return el ? +el.getAttribute("mesid") : -1;
    }
    const openSet = new Set();
    let firstBuild = true;
    let wObserver = null;
    const h = (tag, cls, text) => {
      const e = D.createElement(tag);
      if (cls) e.className = cls;
      if (text != null) e.textContent = text;
      return e;
    };
    const abs = (u) => {
      try {
        return new URL(u, P.location.href).href;
      } catch (e) {
        return u;
      }
    };
    function loadAvatar(box, srcs, letter) {
      box.textContent = letter;
      let i = 0;
      (function next() {
        if (i >= srcs.length) return;
        const u = srcs[i++];
        const im = new P.Image();
        im.onload = function() {
          if ((im.naturalWidth || 0) < 16) {
            next();
            return;
          }
          box.style.backgroundImage = 'url("' + u.replace(/"/g, "%22") + '")';
          box.classList.add("has");
          box.textContent = "";
        };
        im.onerror = next;
        im.src = u;
      })();
    }
    function parseRecent(list) {
      return Array.from(list.querySelectorAll(".recentChat")).map((el) => {
        const q = (s) => el.querySelector(s);
        const date = q(".chatDate"), msg = q(".chatMessage");
        return {
          el,
          isGroup: el.classList.contains("group"),
          avatarFile: el.getAttribute("data-avatar") || "",
          key: el.getAttribute("data-group") || el.getAttribute("data-avatar") || "",
          file: (el.getAttribute("data-file") || "").replace(/\.jsonl$/i, ""),
          name: (q(".characterName") ? q(".characterName").textContent : "").trim(),
          date: date ? date.textContent.trim() : "",
          dateLong: date ? date.getAttribute("title") || "" : "",
          msg: msg ? msg.textContent.trim() : "",
          count: q(".counterBlock small") ? q(".counterBlock small").textContent.trim() : "",
          size: q(".fileSize") ? q(".fileSize").textContent.trim() : "",
          pinned: !!q(".recentChatPinned"),
          avatar: q(".avatar")
        };
      });
    }
    function dayDiff(it) {
      const s = it.dateLong + " " + it.date;
      const m = s.match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);
      if (!m) return null;
      const d = new Date(+m[1], +m[2] - 1, +m[3]);
      const n = new Date();
      return Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate()) - d) / 864e5);
    }
    function wcCleanup(panel) {
      panel.querySelectorAll(".wc-hero,.wc-tabs,.wc-list,.wc-foot").forEach((n) => n.remove());
      panel.removeAttribute("data-wc");
    }
    function wcActions(cls, it, map) {
      const ac = h("div", "wc-ac" + (cls ? " " + cls : ""));
      const a1 = h("a", it.pinned ? "on" : "", it.pinned ? "PINNED" : "PIN");
      a1.setAttribute("data-a", "pinChat");
      const a2 = h("a", "", "EDIT");
      a2.setAttribute("data-a", "renameChat");
      const a3 = h("a", "", "DEL");
      a3.setAttribute("data-a", "deleteChat");
      ac.append(a1, a2, a3);
      map.set(ac, it);
      return ac;
    }
    function wcBuild(panel) {
      wcCleanup(panel);
      const rec = panel.querySelector(".welcomeRecent");
      const list = panel.querySelector(".recentChatList");
      if (!rec || !list) return;
      const items = parseRecent(list);
      if (!items.length) return;
      const flat = S.group === false;
      const groups = new Map();
      items.forEach((it, i) => {
        const k = flat ? "#" + i : it.key || it.name;
        if (!groups.has(k)) groups.set(k, []);
        groups.get(k).push(it);
      });
      if (firstBuild && OPEN_FIRST && !flat) {
        const first = groups.keys().next().value;
        if (groups.get(first).length > 1) openSet.add(first);
      }
      firstBuild = false;
      const hero = h("div", "wc-hero");
      const ht = h("div", "wc-hero-t");
      const top = h("div", "wc-top");
      top.append(h("div", "wc-l"), h("div", "wc-q"), h("div", "wc-s"));
      ht.append(top, h("div", "wc-d"));
      hero.append(ht, h("div", "wc-img"));
      const tabs = h("div", "wc-tabs");
      for (let i = 0; i < 4; i++) tabs.append(h("span"));
      const wl = h("div", "wc-list" + (flat ? " flat" : ""));
      const map = new WeakMap();
      const arrs = Array.from(groups.entries());
      const pinnedN = arrs.filter((e) => e[1].some((x) => x.pinned)).length;
      const secDone = { p: false, r: false };
      const section = (label, n) => {
        const s = h("div", "wc-sec");
        s.append(h("span", "", label), h("span", "wc-sc", String(n)));
        wl.append(s);
      };
      arrs.forEach((entry2) => {
        const key = entry2[0], arr = entry2[1], head2 = arr[0];
        const isPinned = arr.some((x) => x.pinned);
        if (isPinned && !secDone.p) {
          section("PINNED", pinnedN);
          secDone.p = true;
        }
        if (!isPinned && !secDone.r) {
          section("RECENT", arrs.length - pinnedN);
          secDone.r = true;
        }
        const multi = arr.length > 1;
        const g = h("div", "wc-g" + (multi ? " multi" : ""));
        g.setAttribute("data-k", key);
        if (multi && openSet.has(key)) g.classList.add("open");
        const row = h("div", "wc-row");
        const avw = h("div", "wc-avw");
        const av = h("div", "wc-av");
        const srcs = [];
        const push = (u) => {
          if (!u) return;
          const x = abs(u);
          if (srcs.indexOf(x) < 0) srcs.push(x);
        };
        const img = head2.avatar ? head2.avatar.querySelector("img") : null;
        if (head2.avatarFile && !head2.isGroup) push("thumbnail?type=avatar&file=" + encodeURIComponent(head2.avatarFile));
        if (img) {
          push(img.getAttribute("data-src"));
          push(img.currentSrc);
          push(img.src);
        }
        if (head2.avatarFile && !head2.isGroup) push("characters/" + encodeURIComponent(head2.avatarFile));
        if (!img && head2.isGroup && head2.avatar) Array.from(head2.avatar.childNodes).forEach((n2) => av.append(n2.cloneNode(true)));
        else loadAvatar(av, srcs, (head2.name || "?").charAt(0));
        avw.append(av);
        const diff = dayDiff(head2);
        if (diff !== null && diff <= 0) avw.append(h("span", "wc-dot"));
        const mid = h("div", "wc-mid");
        const nm = h("div", "wc-nm");
        nm.append(h("b", "", head2.name));
        if (diff !== null) nm.append(h("span", "wc-st" + (diff <= 0 ? " now" : ""), diff <= 0 ? "TODAY" : diff <= 6 ? "THIS WEEK" : "QUIET"));
        if (TAGS[head2.name]) nm.append(h("span", "wc-tag", TAGS[head2.name]));
        if (isPinned) nm.append(h("span", "wc-flag", "PINNED"));
        mid.append(nm);
        if (!multi) {
          if (flat && head2.file) mid.append(h("div", "wc-fn", head2.file));
          mid.append(h("div", "wc-pv", head2.msg));
          mid.append(wcActions("single", head2, map));
        }
        const rt = h("div", "wc-rt");
        rt.append(h("span", "wc-t", head2.date));
        const n = h("span", "wc-n", flat ? head2.count ? head2.count + " MSGS" : "1 FILE" : arr.length + (arr.length === 1 ? " FILE" : " FILES"));
        if (multi) n.append(h("em", "wc-chev"));
        rt.append(n);
        row.append(avw, mid, rt);
        g.append(row);
        if (multi) {
          const files = h("div", "wc-files");
          const fi = h("div", "wc-fi");
          const fl = h("div", "wc-fl");
          arr.forEach((it, idx) => {
            const li = h("div", "wc-it" + (idx === 0 ? "" : " old"));
            const ib = h("div", "wc-ib");
            const il = h("div", "wc-il");
            const b = h("b", "", it.date);
            if (it.dateLong) b.setAttribute("title", it.dateLong);
            il.append(b, h("span", "", [it.count ? it.count + " msgs" : "", it.size].filter(Boolean).join(" / ")));
            ib.append(il, h("div", "wc-pv", it.msg));
            li.append(h("span", "wc-sq"), ib, wcActions("", it, map));
            map.set(li, it);
            fl.append(li);
          });
          fi.append(fl);
          files.append(fi);
          g.append(files);
          map.set(row, { group: g, key });
        } else map.set(row, { single: head2 });
        wl.append(g);
      });
      wl.addEventListener("click", (ev) => {
        const act = ev.target.closest(".wc-ac a");
        if (act) {
          ev.stopPropagation();
          const it = map.get(act.closest(".wc-ac"));
          const btn = it && it.el.querySelector("." + act.getAttribute("data-a"));
          if (btn) btn.click();
          return;
        }
        const li = ev.target.closest(".wc-it");
        if (li) {
          const it = map.get(li);
          if (it) it.el.click();
          return;
        }
        const row = ev.target.closest(".wc-row");
        if (!row) return;
        const info = map.get(row);
        if (!info) return;
        if (info.single) info.single.el.click();
        else {
          const on2 = info.group.classList.toggle("open");
          if (on2) openSet.add(info.key);
          else openSet.delete(info.key);
        }
      });
      const foot = h("div", "wc-foot");
      const vEl = panel.querySelector(".welcomeHeaderVersionDisplay");
      const m = vEl ? vEl.textContent.match(/\d+\.\d+(\.\d+)?/) : null;
      const ppl = new Set(items.map((x) => x.key || x.name)).size;
      const parts = [];
      if (m) parts.push("SILLYTAVERN " + m[0]);
      parts.push(ppl + (ppl === 1 ? " PERSON" : " PEOPLE"));
      parts.push(items.length + (items.length === 1 ? " FILE" : " FILES"));
      foot.setAttribute("data-sum", parts.join(" / "));
      panel.append(hero, tabs, foot);
      rec.insertBefore(wl, list);
      panel.setAttribute("data-wc", "1");
    }
    function wcScan() {
      D.querySelectorAll("#chat .welcomePanel:not([data-wc])").forEach((p) => {
        try {
          wcBuild(p);
        } catch (e) {
          console.warn("[sb] welcome", e);
        }
      });
    }
    function wcRebuild() {
      D.querySelectorAll(".welcomePanel[data-wc]").forEach(wcCleanup);
      wcScan();
    }
    function wcStart() {
      const chat = chatEl();
      if (!chat) return false;
      if (wObserver) wObserver.disconnect();
      wObserver = new P.MutationObserver(() => {
        wcScan();
        tbSoon();
      });
      wObserver.observe(chat, { childList: true });
      wcScan();
      return true;
    }
    async function hdrs() {
      const c = ctx();
      if (typeof c.getRequestHeaders === "function") return c.getRequestHeaders();
      let tok = "";
      try {
        tok = (await (await P.fetch("/csrf-token")).json()).token;
      } catch (e) {
      }
      return { "Content-Type": "application/json", "X-CSRF-Token": tok };
    }
    async function wiList() {
      try {
        const r = await P.fetch("/api/worldinfo/list", { method: "POST", headers: await hdrs(), body: JSON.stringify({}) });
        const a = await r.json();
        return (Array.isArray(a) ? a : []).map((x) => typeof x === "string" ? x : x.name || x.file_id).filter(Boolean).sort((a2, b) => a2.localeCompare(b));
      } catch (e) {
        console.warn("[sb] wiList", e);
        return [];
      }
    }
    async function wiLoad(name) {
      const c = ctx();
      try {
        if (typeof c.loadWorldInfo === "function") {
          const d = await c.loadWorldInfo(name);
          if (d && d.entries) return d;
        }
      } catch (e) {
      }
      try {
        const r = await P.fetch("/api/worldinfo/get", { method: "POST", headers: await hdrs(), body: JSON.stringify({ name }) });
        const d = await r.json();
        return d && d.entries ? d : { entries: {} };
      } catch (e) {
        console.warn("[sb] wiLoad", e);
        return null;
      }
    }
    async function wiSave(name, data) {
      const c = ctx();
      if (typeof c.saveWorldInfo === "function") {
        await c.saveWorldInfo(name, data, true);
      } else {
        const r = await P.fetch("/api/worldinfo/edit", { method: "POST", headers: await hdrs(), body: JSON.stringify({ name, data }) });
        if (!r.ok) throw new Error("save " + r.status);
      }
      try {
        const ev = (c.eventTypes || c.event_types || {}).WORLDINFO_UPDATED;
        if (ev && c.eventSource) c.eventSource.emit(ev, name, data);
      } catch (e) {
      }
    }
    function wiBindings() {
      const c = ctx();
      const out = { char: [], persona: [], chat: [], global: [] };
      const add = (k, n) => {
        if (n && typeof n === "string" && out[k].indexOf(n) < 0) out[k].push(n);
      };
      try {
        const ch = c.characters && c.characters[c.characterId];
        if (ch && ch.data && ch.data.extensions) add("char", ch.data.extensions.world);
      } catch (e) {
      }
      try {
        const th = { getCharWorldbookNames: mcl.charBooks };
        if (typeof th.getCharWorldbookNames === "function") {
          const r = th.getCharWorldbookNames("current");
          add("char", r && r.primary);
          (r && r.additional || []).forEach((n) => add("char", n));
        } else if (typeof th.getCharLorebooks === "function") {
          const r = th.getCharLorebooks();
          add("char", r && r.primary);
          (r && r.additional || []).forEach((n) => add("char", n));
        } else if (typeof P.getCharLorebooks === "function") {
          const r = P.getCharLorebooks();
          add("char", r && r.primary);
          (r && r.additional || []).forEach((n) => add("char", n));
        }
      } catch (e) {
      }
      try {
        add("persona", c.powerUserSettings && c.powerUserSettings.persona_description_lorebook);
      } catch (e) {
      }
      try {
        add("chat", c.chatMetadata && c.chatMetadata.world_info);
      } catch (e) {
      }
      try {
        const $ = P.$ || P.jQuery;
        const norm = (n) => {
          const all = V.allBooks;
          if (!all || all.indexOf(n) >= 0) return n;
          const t = n.replace(/\s*\(\d+\)\s*$/, "");
          return all.indexOf(t) >= 0 ? t : n;
        };
        if ($) $("#world_info option:selected").each(function() {
          const t = String($(this).text() || "").trim();
          if (t) add("global", norm(t));
        });
      } catch (e) {
      }
      return out;
    }
    const entList = (data) => Object.keys(data && data.entries || {}).map((k) => data.entries[k]).sort((a, b) => a.displayIndex != null && b.displayIndex != null ? a.displayIndex - b.displayIndex : +a.uid - +b.uid);
    const entName = (e) => e.comment && String(e.comment).trim() || (e.key || []).join(", ") || "(untitled)";
    const splitKeys = (s) => String(s || "").split(/[,，]/).map((x) => x.trim()).filter(Boolean);
    const PL = { 1: "User input", 2: "AI output", 3: "Slash", 5: "Lorebook", 6: "Reasoning" };
    function rgxScripts(scope) {
      const c = ctx();
      try {
        if (scope === "char") {
          const ch = c.characters && c.characters[c.characterId];
          const a2 = ch && ch.data && ch.data.extensions && ch.data.extensions.regex_scripts;
          return Array.isArray(a2) ? a2 : [];
        }
        const a = c.extensionSettings && c.extensionSettings.regex;
        return Array.isArray(a) ? a : [];
      } catch (e) {
        return [];
      }
    }
    async function rgxSave(scope) {
      const c = ctx();
      if (scope === "char") {
        const ch = c.characters && c.characters[c.characterId];
        const a = ch && ch.data && ch.data.extensions && ch.data.extensions.regex_scripts;
        if (typeof c.writeExtensionField === "function") await c.writeExtensionField(c.characterId, "regex_scripts", a);
      } else if (typeof c.saveSettingsDebounced === "function") c.saveSettingsDebounced();
    }
    const rgxMeta = (s) => {
      const pl = (s.placement || []).map((p) => PL[p]).filter(Boolean).join(" · ");
      const mode = s.markdownOnly ? "Display only" : s.promptOnly ? "Prompt only" : "";
      return [pl, mode].filter(Boolean).join(" · ") || "No target";
    };
    let PAV = null, PAVL = false;
    async function loadPav(cb) {
      if (PAVL) return;
      PAVL = true;
      try {
        const c = ctx();
        const r = await P.fetch("/api/avatars/get", { method: "POST", headers: c.getRequestHeaders ? c.getRequestHeaders() : { "Content-Type": "application/json" }, body: "{}" });
        const a = await r.json();
        if (Array.isArray(a) && a.length) {
          const ch = !PAV || PAV.join("|") !== a.join("|");
          PAV = a;
          if (ch && cb) cb();
        }
      } catch (e) {
        console.warn("[sb] avatars", e);
      }
      PAVL = false;
    }
    function personaList() {
      const c = ctx();
      const pu = c.powerUserSettings || {};
      const names = pu.personas || {};
      const descs = pu.persona_descriptions || {};
      let cur = "";
      try {
        const el = D.querySelector("#user_avatar_block .avatar-container.selected");
        cur = el ? el.getAttribute("data-avatar-id") : "";
      } catch (e) {
      }
      let ids = PAV || [];
      if (!ids.length) {
        try {
          ids = Array.from(D.querySelectorAll("#user_avatar_block .avatar-container")).map((x) => x.getAttribute("data-avatar-id")).filter(Boolean);
        } catch (e) {
        }
      }
      if (!ids.length) ids = Object.keys(names);
      return ids.filter((av) => names[av] || D.querySelector('#user_avatar_block .avatar-container[data-avatar-id="' + av.replace(/"/g, "") + '"] .ch_name')).map((av) => {
        let nm = names[av];
        if (!nm) {
          try {
            nm = D.querySelector('#user_avatar_block .avatar-container[data-avatar-id="' + av.replace(/"/g, "") + '"] .ch_name').textContent.trim();
          } catch (e) {
          }
        }
        return { av, name: nm || av, desc: descs[av] && descs[av].description || "", cur: av === cur };
      });
    }
    function setPersona(av, name) {
      let el = null;
      try {
        el = Array.from(D.querySelectorAll("#user_avatar_block .avatar-container")).find((x) => x.getAttribute("data-avatar-id") === av);
      } catch (e) {
      }
      if (el) el.click();
      else exec("/persona " + name);
    }
    const SVG = {
      type: '<path d="M4 7V5h16v2M9 19h6M12 5v14"/>',
      marks: '<path d="M6 4h12v17l-6-4-6 4z"/>',
      user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
      image: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="M4 18l5-5 4 4 3-3 4 4"/>',
      book: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',
      regex: '<path d="M12 4v10M7.5 6.5l9 5M16.5 6.5l-9 5"/><circle cx="7" cy="18" r="1.4"/>',
      search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4-4"/>',
      sw: '<path d="M4 8h10M18 8h2M4 16h2M10 16h10"/><circle cx="16" cy="8" r="2"/><circle cx="8" cy="16" r="2"/>'
    };
    const ic = (n) => '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + SVG[n] + "</svg>";
    const NIGHT_CSS = `html[data-sb-mode=night]{--tb-bg:#19191c;--tb-ink:#dcdcdf;--tb-soft:#b2b2bc;--tb-mute:#b6b6bf;--tb-line:#2c2c30;--tb-ring:#3f3f44;--ic-bell:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23bababa' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9'/%3E%3Cpath d='M10.3 21a1.94 1.94 0 0 0 3.4 0'/%3E%3C/svg%3E")}
html[data-sb-mode=night] #top-bar::before{background-color:#2c2c30 !important}
html[data-sb-mode=night]{--sc-end-img:linear-gradient(135deg,#262629,#3f3f44);--sc-fade:#121214;--sc-ic-verified:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><path fill='%23dcdcdf' d='M12 1.5l2.5 2 3.2-.3 1.2 3 2.9 1.5-.6 3.1 1.6 2.8-2.2 2.4-.2 3.2-3.1.8-2 2.6-2.6-1.6-3 1.1-1.6-2.8-3-1.3.2-3.2L1.8 12l2.4-2.3.3-3.2 3.2-.7z'/><path d='M7.6 12.2l3 3 5.8-6' fill='none' stroke='%23121214' stroke-width='2.1' stroke-linecap='round' stroke-linejoin='round'/></svg>");--sc-ic-chev:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='8' height='5' viewBox='0 0 8 5'><path d='M1 1l3 3 3-3' fill='none' stroke='%23868689' stroke-width='1.2' stroke-linecap='round' stroke-linejoin='round'/></svg>")}
html[data-sb-mode=night] .mes[is_user="false"]{background-color:#121214 !important}
html[data-sb-mode=night] .mes[is_user="false"]::before{background-image:var(--sc-cover,none),linear-gradient(to right,#4d4d52 0%,#3f3f44 45%,#262629 80%,#121214 100%) !important}
html[data-sb-mode=night] .mes[is_user="false"] .mes_block::before{color:#e1e1e4 !important}
html[data-sb-mode=night] .mes[is_user="false"] .name_text{color:#dcdcdf !important}
html[data-sb-mode=night] .mes[is_user="false"] .mesAvatarWrapper::before{color:#a9a9b2 !important}
html[data-sb-mode=night] .mes[is_user="false"] .ch_name::before{color:#949498 !important}
html[data-sb-mode=night] .mes[is_user="false"] :is(.tokenCounterDisplay,.mesIDDisplay,.mes_timer,.timestamp){color:#868689 !important}
html[data-sb-mode=night] .mes[is_user="false"] :is(.tokenCounterDisplay,.mesIDDisplay,.mes_timer)::before,
html[data-sb-mode=night] .mes[is_user="false"] .ch_name::after{background-color:#4d4d52 !important}


html[data-sb-mode=night] .mes[is_user="false"] .mes_block::after{border-top:.5px solid #262629 !important;background:linear-gradient(90deg,#dcdcdf 0,#dcdcdf 42px,#616165 42px) 0 0/100% 100% no-repeat,
    linear-gradient(#868689,#868689) 0 29px/35px 1.5px no-repeat,
    var(--sc-ic-chev) 43px 13px/8px 5px no-repeat !important;-webkit-background-clip:text,padding-box,padding-box !important;background-clip:text,padding-box,padding-box !important;-webkit-text-fill-color:transparent !important}
html[data-sb-mode=night] .mes[is_user="false"] .mes_reasoning{color:#a9a9b2 !important}
html[data-sb-mode=night] .mes[is_user="false"] .mes_reasoning::before{color:#a9a9b2 !important}
html[data-sb-mode=night] .mes[is_user="false"] .mes_text{color:#bababa !important}
html[data-sb-mode=night] .mes[is_user="false"] .mes_text::after{color:#a9a9b2 !important;background:linear-gradient(90deg,transparent,#37383b 22%,#37383b 78%,transparent) 0 0/100% .5px no-repeat !important}
html[data-sb-mode=night] .mes[is_user="false"] .mesAvatarWrapper::after{color:#a9a9b2 !important}
html[data-sb-mode=night] .mes[is_user="false"] .swipe_left,
html[data-sb-mode=night] .mes[is_user="false"] .swipe_right{color:#a9a9b2 !important}
html[data-sb-mode=night] .mes[is_user="false"] .swipes-counter{color:#a9a9b2 !important}
html[data-sb-mode=night] .mes[is_user="false"] .extraMesButtons .mes_button{color:#a9a9b2 !important}
html[data-sb-mode=night] .mes[is_user="false"] :is(.edit_textarea,#curEditTextarea){background-color:#19191c !important;color:#bababa !important}
html[data-sb-mode=night] .mes[is_user="false"] .mes_edit_buttons :is(.mes_button,.menu_button),
html[data-sb-mode=night] .mes[is_user="false"] :is(.mes_edit_done,.mes_edit_cancel,.mes_edit_copy,.mes_edit_delete,.mes_edit_up,.mes_edit_down,.mes_edit_add_reasoning){background-color:#19191c !important;color:#a9a9b2 !important}
html[data-sb-mode=night] .mes[is_user="false"] :is(.mes_edit_done,.mes_edit_buttons .mes_edit_done){background-color:#dcdcdf !important;color:#121214 !important}
html[data-sb-mode=night] #ai-config-button::before{color:#a9a9b2 !important;background:var(--sc-fade) !important}
html[data-sb-mode=night] .mes[is_user="false"] .mes_block::before{color:#a9a9b2 !important;background:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23616165' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'><path d='M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0'/><path d='M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0z'/></svg>") left center/12px 12px no-repeat !important}
html[data-sb-mode=night] .mes[is_user="false"]::after{color:#a9a9b2 !important}
html[data-sb-mode=night] .mes[is_user="false"] .name_text::before{color:#a9a9b2 !important;background:linear-gradient(#3f3f44,#3f3f44) left center/22px .5px no-repeat !important}
html[data-sb-mode=night] #ai-config-button::before{background:var(--sc-fade) !important}
html[data-sb-mode=night] .mes[is_user="false"] .mes_buttons :is(.mes_edit,.extraMesButtonsHint)::before{color:#a9a9b2 !important}
html[data-sb-mode=night]{--sc-end-img:url("https://i.postimg.cc/nL0qqy7S/IMG-9609.jpg") !important}
html[data-sb-mode=night]{--su-ic-chev:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 10'><path d='M2 3.8l3 3 3-3' fill='none' stroke='#121214' stroke-width='1.3' stroke-linecap='round' stroke-linejoin='round'/></svg>");--su-ic-conn:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='60' height='52' viewBox='0 0 60 52'><path d='M27 0V34a16 16 0 0 0 16 16h11' fill='none' stroke='%2337383b' stroke-width='1.5' stroke-linecap='round'/></svg>")}
html[data-sb-mode=night] .mes[is_user="true"]{background-color:#121214 !important}
html[data-sb-mode=night] .mes[is_user="false"]:has(+ .mes[is_user="true"]){background-image:linear-gradient(#37383b,#37383b) !important}
html[data-sb-mode=night] .mes[is_user="true"]::after{background:linear-gradient(#37383b,rgba(55,56,59,0)) !important}
html[data-sb-mode=night] .mes[is_user="true"] .avatar{border:.5px solid #3a3b3f !important;background-color:#242427 !important}
html[data-sb-mode=night] .mes[is_user="true"] .avatar::after{background-color:#dcdcdf !important;border:1.5px solid #121214 !important}
html[data-sb-mode=night] .mes[is_user="true"] .name_text{color:#dcdcdf !important}
html[data-sb-mode=night] .mes[is_user="true"] .name_text::after{border:.5px solid #3a3b3f !important;color:#a9a9b2 !important}
html[data-sb-mode=night] .mes[is_user="true"] .timestamp{color:#a9a9b2 !important}
html[data-sb-mode=night] .mes[is_user="true"] .ch_name::before{color:#a9a9b2 !important}
html[data-sb-mode=night] .mes[is_user="true"] .mes_text{color:#bababa !important}
html[data-sb-mode=night] .mes[is_user="true"] :is(.tokenCounterDisplay,.mesIDDisplay){color:#a9a9b2 !important}
html[data-sb-mode=night] .mes[is_user="true"] :is(.tokenCounterDisplay,.mesIDDisplay)::before{background-color:#4d4d52 !important}
html[data-sb-mode=night] .mes[is_user="true"] .mes_buttons :is(.mes_edit,.extraMesButtonsHint)::before{color:#a9a9b2 !important}
html[data-sb-mode=night] .mes[is_user="true"] .extraMesButtons .mes_button{color:#a9a9b2 !important}
html[data-sb-mode=night] .mes[is_user="true"] .ch_name::after{background:linear-gradient(rgba(55,56,59,0),#37383b) 12px 0/1.5px 100% no-repeat !important}
html[data-sb-mode=night] .mes[is_user="true"] .mesAvatarWrapper::before,
html[data-sb-mode=night] .mes[is_user="true"] .mesAvatarWrapper::after{border:1.5px solid #121214 !important}
html[data-sb-mode=night] .mes[is_user="true"] .mesAvatarWrapper::before{background-color:#2c2c30 !important}
html[data-sb-mode=night] .mes[is_user="true"] .mesAvatarWrapper::after{background-color:#212125 !important}
html[data-sb-mode=night] .mes[is_user="true"] .mes_block::before{border:1.5px solid #121214 !important;background-color:#dcdcdf var(--su-ic-chev) center/10px 10px no-repeat !important}
html[data-sb-mode=night] .mes[is_user="true"] .mes_block::after{color:#a9a9b2 !important}
html[data-sb-mode=night] .mes[is_user="true"] :is(.edit_textarea,#curEditTextarea){background-color:#19191c !important;color:#bababa !important}
html[data-sb-mode=night] .mes[is_user="true"] .mes_edit_buttons :is(.mes_button,.menu_button),
html[data-sb-mode=night] .mes[is_user="true"] :is(.mes_edit_done,.mes_edit_cancel,.mes_edit_copy,.mes_edit_delete,.mes_edit_up,.mes_edit_down,.mes_edit_add_reasoning){background-color:#19191c !important;color:#a9a9b2 !important}
html[data-sb-mode=night] .mes[is_user="true"] :is(.mes_edit_done,.mes_edit_buttons .mes_edit_done){background-color:#dcdcdf !important;color:#121214 !important}
html[data-sb-mode=night] #ai-config-button::before{color:#a9a9b2 !important;background:none !important}
html[data-sb-mode=night]:has(.drawer-icon.openIcon){--tb-bg:#121214}
html[data-sb-mode=night]:has(.drawer-icon.openIcon) #top-bar{background:linear-gradient(var(--tb-line),var(--tb-line)) 18px calc(var(--tb-top) + 38px) / calc(100% - 36px) .5px no-repeat,
    #121214 !important}
html[data-sb-mode=night]{--wc-ink:#dbdbdb;--wc-mid:#818286;--wc-soft:#5c5c60;--wc-line:#1f1f22;--wc-chip:#19191c}
html[data-sb-mode=night] .wc-img::after{background-color:#121214 !important}
html[data-sb-mode=night] .wc-tag{border:.5px solid #3a3b3f !important}
html[data-sb-mode=night] .wc-flag{color:#121214 !important}
html[data-sb-mode=night] .wc-it.old .wc-sq{background-color:#121214 !important}
html[data-sb-mode=night],
html[data-sb-mode=night] body{background-color:#121214 !important}
html[data-sb-mode=night] #bg1,
html[data-sb-mode=night] #bg_custom,
html[data-sb-mode=night] #bg_custom::before,
html[data-sb-mode=night] #bg_custom::after{background-color:#121214 !important}
html[data-sb-mode=night] #sheld,
html[data-sb-mode=night] #chat,
html[data-sb-mode=night] #form_sheld,
html[data-sb-mode=night] #send_form{background-color:#121214 !important}
html[data-sb-mode=night] #send_form{background-color:#121214 !important;border-top:.5px solid #262629 !important}
html[data-sb-mode=night] #options_button::before,
html[data-sb-mode=night] #extensionsMenuButton::before{color:#a9a9b2 !important}
html[data-sb-mode=night] #send_textarea{background-color:#19191c !important;color:#bababa !important}
html[data-sb-mode=night] #send_textarea::placeholder{color:#a9a9b2 !important}
html[data-sb-mode=night] #rightSendForm>:not(#send_but):not(#mes_stop):not(#mes_continue)::before{color:#a9a9b2 !important}
html[data-sb-mode=night] #send_but,
html[data-sb-mode=night] #mes_stop{background-color:#dcdcdf !important}
html[data-sb-mode=night] #send_but::before{background-color:#121214 !important}
html[data-sb-mode=night] #mes_stop::before{background-color:#121214 !important;box-shadow:-6px 0 #121214,6px 0 #121214 !important}
html[data-sb-mode=night] #mes_stop::after{border:1px solid #262629 !important;border-top-color:#78787c !important}
html[data-sb-mode=night] #send_textarea::placeholder{color:transparent !important}
html[data-sb-mode=night] #send_textarea:placeholder-shown{background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='24'><text x='0' y='16' font-family='-apple-system,Helvetica Neue,Arial,sans-serif' font-size='12.5' fill='%23b1b1ba'>Add to thread…</text></svg>") !important}
html[data-sb-mode=night] #send_form:is(:has(#mes_stop[style*="flex"]),:has(#mes_stop[style*="block"]),:has(#mes_stop[style*="inline"])) #send_textarea:placeholder-shown{background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='24'><text x='0' y='16' font-family='-apple-system,Helvetica Neue,Arial,sans-serif' font-size='12.5' letter-spacing='0.5' fill='%23b1b1ba'>Writing…</text></svg>") !important}
html[data-sb-mode=night] #form_sheld{background-color:#121214 !important}
html[data-sb-mode=night] body .drawer-content:not(#_a):not(#_b):not(#_c):not(#_d){--SmartThemeBodyColor:#c6c6c9 !important;--SmartThemeEmColor:#78787c !important;--SmartThemeQuoteColor:#818286 !important;--SmartThemeBorderColor:#1f1f22 !important;--SmartThemeBlurTintColor:#121214 !important;background-color:#121214 !important;color:#c6c6c9 !important}
html[data-sb-mode=night] body .drawer-content hr:not(#_a):not(#_b):not(#_c):not(#_d){border-top:.5px solid #1f1f22 !important}
html[data-sb-mode=night] body .drawer-content :is(h3,h4,h5):not(.standoutHeader):not(.inline-drawer-header):not(#_a):not(#_b):not(#_c):not(#_d){color:#dbdbdb !important}
html[data-sb-mode=night] body .drawer-content .inline-drawer-header:not(#_a):not(#_b):not(#_c):not(#_d),
html[data-sb-mode=night] body .drawer-content .inline-drawer-toggle:not(#_a):not(#_b):not(#_c):not(#_d){background-color:#121214 !important;border:.5px solid #1f1f22 !important;color:#d3d3d5 !important}
html[data-sb-mode=night] body .drawer-content .inline-drawer-header:not(#_a):not(#_b):not(#_c):not(#_d):is(:hover,:active,:focus,:focus-within),
html[data-sb-mode=night] body .drawer-content .inline-drawer-toggle:not(#_a):not(#_b):not(#_c):not(#_d):is(:hover,:active,:focus,:focus-within){background-color:#121214 !important}
html[data-sb-mode=night] body .drawer-content .inline-drawer-header :is(b,strong):not(#_a):not(#_b):not(#_c):not(#_d){color:#d3d3d5 !important}
html[data-sb-mode=night] body .drawer-content .inline-drawer-icon:not(#_a):not(#_b):not(#_c):not(#_d)::before{background-color:#5c5c60 !important}
html[data-sb-mode=night] body .drawer-content :is(h3,h4,h5,.standoutHeader,.title_restorable):not(#_a):not(#_b):not(#_c):not(#_d){color:#dbdbdb !important}
html[data-sb-mode=night] body .drawer-content .text_pole:not(#_a):not(#_b):not(#_c):not(#_d),
html[data-sb-mode=night] body .drawer-content input[type="text"]:not(#_a):not(#_b):not(#_c):not(#_d),
html[data-sb-mode=night] body .drawer-content input[type="number"]:not(#_a):not(#_b):not(#_c):not(#_d),
html[data-sb-mode=night] body .drawer-content input[type="password"]:not(#_a):not(#_b):not(#_c):not(#_d),
html[data-sb-mode=night] body .drawer-content input[type="search"]:not(#_a):not(#_b):not(#_c):not(#_d),
html[data-sb-mode=night] body .drawer-content input[type="url"]:not(#_a):not(#_b):not(#_c):not(#_d),
html[data-sb-mode=night] body .drawer-content select:not(#_a):not(#_b):not(#_c):not(#_d){background-color:#121214 !important;border:.5px solid #27272b !important;color:#d3d3d5 !important}
html[data-sb-mode=night] body .drawer-content textarea:not(#_a):not(#_b):not(#_c):not(#_d),
html[data-sb-mode=night] body .drawer-content textarea.text_pole:not(#_a):not(#_b):not(#_c):not(#_d){background-color:#121214 !important;border:.5px solid #27272b !important;color:#d3d3d5 !important}
html[data-sb-mode=night] body .drawer-content select:not(#_a):not(#_b):not(#_c):not(#_d){background-image:url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%235c5c60' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6l6 -6'/%3E%3C/svg%3E") !important}
html[data-sb-mode=night] body .drawer-content :is(.text_pole,input,textarea,select):not(#_a):not(#_b):not(#_c):not(#_d):focus{border-color:#dbdbdb !important}
html[data-sb-mode=night] body .drawer-content :is(input,textarea):not(#_a):not(#_b):not(#_c):not(#_d)::placeholder{color:#4f5053 !important}
html[data-sb-mode=night] body .drawer-content .menu_button:not(#_a):not(#_b):not(#_c):not(#_d){background-color:#121214 !important;border:.5px solid #2c2c30 !important;color:#959599 !important}
html[data-sb-mode=night] body .drawer-content .menu_button:not(#_a):not(#_b):not(#_c):not(#_d):is(:hover,:active){background-color:#19191c !important}
html[data-sb-mode=night] body .drawer-content input[type="range"]:not(#_a):not(#_b):not(#_c):not(#_d){background-color:#1f1f22 !important}
html[data-sb-mode=night] body .drawer-content input[type="range"]:not(#_a):not(#_b):not(#_c):not(#_d)::-webkit-slider-thumb{background-color:#dbdbdb !important;border:2px solid #121214 !important}
html[data-sb-mode=night] body .drawer-content input[type="range"]:not(#_a):not(#_b):not(#_c):not(#_d)::-moz-range-track{background-color:#1f1f22 !important}
html[data-sb-mode=night] body .drawer-content input[type="range"]:not(#_a):not(#_b):not(#_c):not(#_d)::-moz-range-thumb{background-color:#dbdbdb !important;border:2px solid #121214 !important}
html[data-sb-mode=night] body .drawer-content .range-block-counter input:not(#_a):not(#_b):not(#_c):not(#_d),
html[data-sb-mode=night] body .drawer-content input.neo-range-input:not(#_a):not(#_b):not(#_c):not(#_d){border:.5px solid #27272b !important;background-color:#121214 !important;color:#c6c6c9 !important}
html[data-sb-mode=night] body .drawer-content .world_entry:not(#_a):not(#_b):not(#_c):not(#_d),
html[data-sb-mode=night] body .drawer-content .completion_prompt_manager_prompt:not(#_a):not(#_b):not(#_c):not(#_d){background-color:#121214 !important;border:.5px solid #1f1f22 !important}
html[data-sb-mode=night] body .drawer-content .world_entry :is(.text_pole,input[type="text"],input[type="number"],select):not(textarea):not(#_a):not(#_b):not(#_c):not(#_d){background-color:#121214 !important;border:.5px solid #1f1f22 !important}
html[data-sb-mode=night] body .drawer-content .world_entry textarea:not(#_a):not(#_b):not(#_c):not(#_d){background-color:#121214 !important;border:.5px solid #1f1f22 !important}
html[data-sb-mode=night] body .drawer-content .world_entry .inline-drawer-icon:not(#_a):not(#_b):not(#_c):not(#_d){border:.5px solid #1f1f22 !important;background-color:#121214 !important;background-image:url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%235c5c60' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6l6 -6'/%3E%3C/svg%3E") !important}
html[data-sb-mode=night] body .drawer-content .completion_prompt_manager_prompt:not(#_a):not(#_b):not(#_c):not(#_d){color:#c6c6c9 !important}
html[data-sb-mode=night] body .drawer-content .completion_prompt_manager_prompt :is(.completion_prompt_manager_prompt_name,.completion_prompt_manager_prompt_name *,.prompt-manager-inspect-action,span,a):not(#_a):not(#_b):not(#_c):not(#_d){color:#c6c6c9 !important;-webkit-text-fill-color:#c6c6c9 !important}
html[data-sb-mode=night] body .drawer-content .completion_prompt_manager_prompt_disabled:not(#_a):not(#_b):not(#_c):not(#_d){background-color:#151519 !important}
html[data-sb-mode=night] body .drawer-content .completion_prompt_manager_prompt_disabled :is(.completion_prompt_manager_prompt_name,.completion_prompt_manager_prompt_name *,span,a):not(#_a):not(#_b):not(#_c):not(#_d){color:#5c5c60 !important;-webkit-text-fill-color:#5c5c60 !important}
html[data-sb-mode=night] body .drawer-content .completion_prompt_manager_prompt :is(.fa-solid,.fa-regular,i):not(#_a):not(#_b):not(#_c):not(#_d){color:#a9a9b2 !important}
html[data-sb-mode=night] body .drawer-content input[type="checkbox"]:not(#_a):not(#_b):not(#_c):not(#_d){background-color:#2b2b2b !important;background-image:radial-gradient(circle at center,#121214 0,#121214 5px,transparent 5.5px) !important}
html[data-sb-mode=night] body .drawer-content input[type="checkbox"]:not(#_a):not(#_b):not(#_c):not(#_d):checked{background-color:#dbdbdb !important}
html[data-sb-mode=night] body .drawer-content input[type="radio"]:not(#_a):not(#_b):not(#_c):not(#_d){border:1px solid #353539 !important;background-color:#121214 !important}
html[data-sb-mode=night] body .drawer-content input[type="radio"]:not(#_a):not(#_b):not(#_c):not(#_d):checked{border:5px solid #dbdbdb !important}
html[data-sb-mode=night] body #user_avatar_block .avatar-container:not(#_a):not(#_b):not(#_c):not(#_d){background-color:#121214 !important;border:.5px solid #1f1f22 !important}
html[data-sb-mode=night] body #user_avatar_block .avatar-container.selected:not(#_a):not(#_b):not(#_c):not(#_d){border:1px solid #dbdbdb !important}
html[data-sb-mode=night] body #user_avatar_block .avatar-container:not(#_a):not(#_b):not(#_c):not(#_d):is(:hover,:active){background-color:#121214 !important}
html[data-sb-mode=night] body #user_avatar_block .avatar-container .avatar img:not(#_a):not(#_b):not(#_c):not(#_d){border:.5px solid #242427 !important}
html[data-sb-mode=night] body #user_avatar_block .avatar-container.default_persona .avatar img:not(#_a):not(#_b):not(#_c):not(#_d){border:1px solid #dbdbdb !important}
html[data-sb-mode=night] body #user_avatar_block .avatar-container .ch_name:not(#_a):not(#_b):not(#_c):not(#_d){color:#dbdbdb !important}
html[data-sb-mode=night] body #user_avatar_block .avatar-container .ch_description:not(#_a):not(#_b):not(#_c):not(#_d){color:#5c5c60 !important}
html[data-sb-mode=night] body #user_avatar_block .avatar_upload:not(#_a):not(#_b):not(#_c):not(#_d){border:.5px solid #27272b !important;color:#5c5c60 !important}
html[data-sb-mode=night] body #user_avatar_block.gridView .avatar-container.default_persona:not(#_a):not(#_b):not(#_c):not(#_d)::after{background-color:#dbdbdb !important}
html[data-sb-mode=night] body #right-nav-panel #rm_print_characters_block :is(.character_select,.group_select,.bogus_folder_select):not(#_a):not(#_b):not(#_c):not(#_d){background-color:#121214 !important;border:.5px solid #1f1f22 !important}
html[data-sb-mode=night] body #right-nav-panel #rm_print_characters_block :is(.character_select,.group_select,.bogus_folder_select):not(#_a):not(#_b):not(#_c):not(#_d):is(:hover,:active){background-color:#121214 !important}
html[data-sb-mode=night] body #right-nav-panel #rm_print_characters_block .avatar img:not(#_a):not(#_b):not(#_c):not(#_d){border:.5px solid #242427 !important}
html[data-sb-mode=night] body #right-nav-panel #rm_print_characters_block :is(.ch_name,.character_name_block span):not(#_a):not(#_b):not(#_c):not(#_d){color:#dbdbdb !important}
html[data-sb-mode=night] body #right-nav-panel #rm_print_characters_block .ch_description:not(#_a):not(#_b):not(#_c):not(#_d){color:#5c5c60 !important}
html[data-sb-mode=night] body :is(#persona-management-block,#right-nav-panel) .paginationjs-pages ul li a:not(#_a):not(#_b):not(#_c):not(#_d){border:.5px solid #27272b !important;background-color:#121214 !important;color:#818286 !important}
html[data-sb-mode=night] body :is(#persona-management-block,#right-nav-panel) .paginationjs-pages ul li.active a:not(#_a):not(#_b):not(#_c):not(#_d){background-color:#dbdbdb !important;border-color:#dbdbdb !important;color:#121214 !important}
html[data-sb-mode=night] body :is(#persona-management-block,#right-nav-panel) .paginationjs-nav:not(#_a):not(#_b):not(#_c):not(#_d){color:#5c5c60 !important}
html[data-sb-mode=night] body #right-nav-panel .rm_tag_controls .tag:not(#_a):not(#_b):not(#_c):not(#_d){border:.5px solid #27272b !important;background-color:#121214 !important;color:#818286 !important}
html[data-sb-mode=night] body #right-nav-panel .rm_tag_controls .tag.selected:not(#_a):not(#_b):not(#_c):not(#_d){background-color:#dbdbdb !important;border-color:#dbdbdb !important;color:#121214 !important}
html[data-sb-mode=night] body #completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt:not(#_a):not(#_b):not(#_c):not(#_d){background-color:#121214 !important;border-bottom:.5px solid #1f1f22 !important;color:#959599 !important}
html[data-sb-mode=night] body .drawer-content :is(.standoutHeader,.title_restorable):not(#_a):not(#_b):not(#_c):not(#_d){color:#818286 !important}
html[data-sb-mode=night] body .drawer-content .inline-drawer-header:not(#_a):not(#_b):not(#_c):not(#_d),
html[data-sb-mode=night] body .drawer-content .inline-drawer-toggle:not(#_a):not(#_b):not(#_c):not(#_d){border-color:#1f1f22 !important}
html[data-sb-mode=night] body .drawer-content :is(h3,h4,h5):not(.standoutHeader):not(.inline-drawer-header):not(#_a):not(#_b):not(#_c):not(#_d){color:#dbdbdb !important}
html[data-sb-mode=night] body *::-webkit-scrollbar-thumb{background-color:#2f2f32 !important}
html[data-sb-mode=night] body *::-webkit-scrollbar-thumb:hover,
html[data-sb-mode=night] body *::-webkit-scrollbar-thumb:active{background-color:#4d4e52 !important}
html[data-sb-mode=night] body #dialogue_del_mes:not(#_a):not(#_b){background-color:#121214 !important;border-top:.5px solid #1f1f22 !important}
html[data-sb-mode=night] body #dialogue_del_mes_cancel:not(#_a):not(#_b){background-color:#121214 !important;border:.5px solid #2c2c30 !important;color:#959599 !important}
html[data-sb-mode=night] body #dialogue_del_mes_ok:not(#_a):not(#_b){background-color:#dbdbdb !important;border:.5px solid #dbdbdb !important;color:#121214 !important}
html[data-sb-mode=night] .mes_text q{color:#999999 !important;background-color:#191919 !important}
html[data-sb-mode=night] .mes_text q::before{color:#404040 !important}
html[data-sb-mode=night] .mes_text q::after{color:#404040 !important}
@media (prefers-color-scheme: dark){
html[data-sb-mode=night] .mes_text q{color:#a9a9b2 !important}
html[data-sb-mode=night] .mes_text q::before,
html[data-sb-mode=night] .mes_text q::after{color:#9e9e9e !important}
}html[data-sb-glass=on][data-sb-mode=day]{--sc-fade:transparent !important}
html[data-sb-glass=on][data-sb-mode=day] .mes[is_user="false"]{background-color:transparent !important}
html[data-sb-glass=on][data-sb-mode=day] .mes[is_user="false"] :is(.edit_textarea,#curEditTextarea){background-color:transparent !important}
html[data-sb-glass=on][data-sb-mode=day] .mes[is_user="false"] .mes_edit_buttons :is(.mes_button,.menu_button),
html[data-sb-glass=on][data-sb-mode=day] .mes[is_user="false"] :is(.mes_edit_done,.mes_edit_cancel,.mes_edit_copy,.mes_edit_delete,.mes_edit_up,.mes_edit_down,.mes_edit_add_reasoning){background-color:transparent !important}
html[data-sb-glass=on][data-sb-mode=day] .mes[is_user="false"] :is(.mes_edit_done,.mes_edit_buttons .mes_edit_done){background-color:rgba(0,0,0,.34) !important}
html[data-sb-glass=on][data-sb-mode=day] .mes[is_user="true"]{background-color:transparent !important}
html[data-sb-glass=on][data-sb-mode=day] .mes[is_user="false"]:has(+ .mes[is_user="true"]){background-image:linear-gradient(rgba(255,255,255,.34),rgba(255,255,255,.34)) !important}
html[data-sb-glass=on][data-sb-mode=day] .mes[is_user="true"] :is(.edit_textarea,#curEditTextarea){background-color:transparent !important}
html[data-sb-glass=on][data-sb-mode=day] .mes[is_user="true"] .mes_edit_buttons :is(.mes_button,.menu_button),
html[data-sb-glass=on][data-sb-mode=day] .mes[is_user="true"] :is(.mes_edit_done,.mes_edit_cancel,.mes_edit_copy,.mes_edit_delete,.mes_edit_up,.mes_edit_down,.mes_edit_add_reasoning){background-color:transparent !important}
html[data-sb-glass=on][data-sb-mode=day] .mes[is_user="true"] :is(.mes_edit_done,.mes_edit_buttons .mes_edit_done){background-color:rgba(0,0,0,.34) !important}
html[data-sb-glass=on][data-sb-mode=day] .wc-it.old .wc-sq{background-color:transparent !important}
html[data-sb-glass=on][data-sb-mode=day],
html[data-sb-glass=on][data-sb-mode=day] body{background-color:transparent !important}
html[data-sb-glass=on][data-sb-mode=day] #sheld,
html[data-sb-glass=on][data-sb-mode=day] #chat,
html[data-sb-glass=on][data-sb-mode=day] #form_sheld,
html[data-sb-glass=on][data-sb-mode=day] #send_form{background-color:transparent !important}
html[data-sb-glass=on][data-sb-mode=day] #send_form{background-color:transparent !important}
html[data-sb-glass=on][data-sb-mode=day] #send_textarea{background-color:transparent !important}
html[data-sb-glass=on][data-sb-mode=day] #send_but,
html[data-sb-glass=on][data-sb-mode=day] #mes_stop{background-color:rgba(0,0,0,.34) !important}
html[data-sb-glass=on][data-sb-mode=day] #form_sheld{background-color:transparent !important}
html[data-sb-glass=on][data-sb-mode=day] body .drawer-content:not(#_a):not(#_b):not(#_c):not(#_d){--smartthemeblurtintcolor:transparent !important;background-color:transparent !important}
html[data-sb-glass=on][data-sb-mode=day] body .drawer-content .inline-drawer-header:not(#_a):not(#_b):not(#_c):not(#_d),
html[data-sb-glass=on][data-sb-mode=day] body .drawer-content .inline-drawer-toggle:not(#_a):not(#_b):not(#_c):not(#_d){background-color:transparent !important}
html[data-sb-glass=on][data-sb-mode=day] body .drawer-content .inline-drawer-header:not(#_a):not(#_b):not(#_c):not(#_d):is(:hover,:active,:focus,:focus-within),
html[data-sb-glass=on][data-sb-mode=day] body .drawer-content .inline-drawer-toggle:not(#_a):not(#_b):not(#_c):not(#_d):is(:hover,:active,:focus,:focus-within){background-color:transparent !important}
html[data-sb-glass=on][data-sb-mode=day] body .drawer-content .text_pole:not(#_a):not(#_b):not(#_c):not(#_d),
html[data-sb-glass=on][data-sb-mode=day] body .drawer-content input[type="text"]:not(#_a):not(#_b):not(#_c):not(#_d),
html[data-sb-glass=on][data-sb-mode=day] body .drawer-content input[type="number"]:not(#_a):not(#_b):not(#_c):not(#_d),
html[data-sb-glass=on][data-sb-mode=day] body .drawer-content input[type="password"]:not(#_a):not(#_b):not(#_c):not(#_d),
html[data-sb-glass=on][data-sb-mode=day] body .drawer-content input[type="search"]:not(#_a):not(#_b):not(#_c):not(#_d),
html[data-sb-glass=on][data-sb-mode=day] body .drawer-content input[type="url"]:not(#_a):not(#_b):not(#_c):not(#_d),
html[data-sb-glass=on][data-sb-mode=day] body .drawer-content select:not(#_a):not(#_b):not(#_c):not(#_d){background-color:transparent !important}
html[data-sb-glass=on][data-sb-mode=day] body .drawer-content textarea:not(#_a):not(#_b):not(#_c):not(#_d),
html[data-sb-glass=on][data-sb-mode=day] body .drawer-content textarea.text_pole:not(#_a):not(#_b):not(#_c):not(#_d){background-color:transparent !important}
html[data-sb-glass=on][data-sb-mode=day] body .drawer-content .menu_button:not(#_a):not(#_b):not(#_c):not(#_d){background-color:transparent !important}
html[data-sb-glass=on][data-sb-mode=day] body .drawer-content .menu_button:not(#_a):not(#_b):not(#_c):not(#_d):is(:hover,:active){background-color:transparent !important}
html[data-sb-glass=on][data-sb-mode=day] body .drawer-content input[type="range"]:not(#_a):not(#_b):not(#_c):not(#_d){background-color:transparent !important}
html[data-sb-glass=on][data-sb-mode=day] body .drawer-content input[type="range"]:not(#_a):not(#_b):not(#_c):not(#_d)::-moz-range-track{background-color:transparent !important}
html[data-sb-glass=on][data-sb-mode=day] body .drawer-content .range-block-counter input:not(#_a):not(#_b):not(#_c):not(#_d),
html[data-sb-glass=on][data-sb-mode=day] body .drawer-content input.neo-range-input:not(#_a):not(#_b):not(#_c):not(#_d){background-color:transparent !important}
html[data-sb-glass=on][data-sb-mode=day] body .drawer-content .world_entry:not(#_a):not(#_b):not(#_c):not(#_d),
html[data-sb-glass=on][data-sb-mode=day] body .drawer-content .completion_prompt_manager_prompt:not(#_a):not(#_b):not(#_c):not(#_d){background-color:transparent !important}
html[data-sb-glass=on][data-sb-mode=day] body .drawer-content .world_entry :is(.text_pole,input[type="text"],input[type="number"],select):not(textarea):not(#_a):not(#_b):not(#_c):not(#_d){background-color:transparent !important}
html[data-sb-glass=on][data-sb-mode=day] body .drawer-content .world_entry textarea:not(#_a):not(#_b):not(#_c):not(#_d){background-color:transparent !important}
html[data-sb-glass=on][data-sb-mode=day] body .drawer-content .world_entry .inline-drawer-icon:not(#_a):not(#_b):not(#_c):not(#_d){background-color:transparent !important}
html[data-sb-glass=on][data-sb-mode=day] body .drawer-content .completion_prompt_manager_prompt_disabled:not(#_a):not(#_b):not(#_c):not(#_d){background-color:transparent !important}
html[data-sb-glass=on][data-sb-mode=day] body .drawer-content input[type="checkbox"]:not(#_a):not(#_b):not(#_c):not(#_d){background-color:rgba(255,255,255,.34) !important;background-image:radial-gradient(circle at center,transparent 0,transparent 5px,transparent 5.5px) !important}
html[data-sb-glass=on][data-sb-mode=day] body .drawer-content input[type="checkbox"]:not(#_a):not(#_b):not(#_c):not(#_d):checked{background-color:rgba(0,0,0,.34) !important}
html[data-sb-glass=on][data-sb-mode=day] body .drawer-content input[type="radio"]:not(#_a):not(#_b):not(#_c):not(#_d){background-color:transparent !important}
html[data-sb-glass=on][data-sb-mode=day] body #right-nav-panel #rm_print_characters_block :is(.character_select,.group_select,.bogus_folder_select):not(#_a):not(#_b):not(#_c):not(#_d){background-color:transparent !important}
html[data-sb-glass=on][data-sb-mode=day] body #right-nav-panel #rm_print_characters_block :is(.character_select,.group_select,.bogus_folder_select):not(#_a):not(#_b):not(#_c):not(#_d):is(:hover,:active){background-color:transparent !important}
html[data-sb-glass=on][data-sb-mode=day] body :is(#persona-management-block,#right-nav-panel) .paginationjs-pages ul li a:not(#_a):not(#_b):not(#_c):not(#_d){background-color:transparent !important}
html[data-sb-glass=on][data-sb-mode=day] body :is(#persona-management-block,#right-nav-panel) .paginationjs-pages ul li.active a:not(#_a):not(#_b):not(#_c):not(#_d){background-color:rgba(0,0,0,.34) !important}
html[data-sb-glass=on][data-sb-mode=day] body #right-nav-panel .rm_tag_controls .tag:not(#_a):not(#_b):not(#_c):not(#_d){background-color:transparent !important}
html[data-sb-glass=on][data-sb-mode=day] body #right-nav-panel .rm_tag_controls .tag.selected:not(#_a):not(#_b):not(#_c):not(#_d){background-color:rgba(0,0,0,.34) !important}
html[data-sb-glass=on][data-sb-mode=day] body #completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt:not(#_a):not(#_b):not(#_c):not(#_d){background-color:transparent !important}
html[data-sb-glass=on][data-sb-mode=day] body #dialogue_del_mes:not(#_a):not(#_b){background-color:transparent !important}
html[data-sb-glass=on][data-sb-mode=day] body #dialogue_del_mes_cancel:not(#_a):not(#_b){background-color:transparent !important}
html[data-sb-glass=on][data-sb-mode=day] body #dialogue_del_mes_ok:not(#_a):not(#_b){background-color:rgba(0,0,0,.34) !important}
html[data-sb-glass=on][data-sb-mode=day] .mes_text q{background-color:transparent !important}
html[data-sb-glass=on][data-sb-mode=day][data-sb-gt=light]{--tb-ink:#dcdcdf !important;--tb-soft:#868689 !important}
html[data-sb-glass=on][data-sb-mode=day][data-sb-gt=light] .mes[is_user="false"] .mes_block::before{color:#e1e1e4 !important}
html[data-sb-glass=on][data-sb-mode=day][data-sb-gt=light] .mes[is_user="false"] .name_text{color:#dcdcdf !important}
html[data-sb-glass=on][data-sb-mode=day][data-sb-gt=light] .mes[is_user="false"] .ch_name::before{color:#949498 !important}
html[data-sb-glass=on][data-sb-mode=day][data-sb-gt=light] .mes[is_user="false"] :is(.tokenCounterDisplay,.mesIDDisplay,.mes_timer,.timestamp){color:#868689 !important}
html[data-sb-glass=on][data-sb-mode=day][data-sb-gt=light] .mes[is_user="false"] .mes_text{color:#bababa !important}
html[data-sb-glass=on][data-sb-mode=day][data-sb-gt=light] .mes[is_user="true"] .name_text{color:#dcdcdf !important}
html[data-sb-glass=on][data-sb-mode=day][data-sb-gt=light] .mes[is_user="true"] .mes_text{color:#bababa !important}
html[data-sb-glass=on][data-sb-mode=day][data-sb-gt=light]{--wc-ink:#dbdbdb !important;--wc-mid:#818286 !important}
html[data-sb-glass=on][data-sb-mode=day][data-sb-gt=light] body .drawer-content:not(#_a):not(#_b):not(#_c):not(#_d){--SmartThemeBodyColor:#c6c6c9 !important;--SmartThemeQuoteColor:#818286 !important;color:#c6c6c9 !important}
html[data-sb-glass=on][data-sb-mode=day][data-sb-gt=light] body .drawer-content :is(h3,h4,h5):not(.standoutHeader):not(.inline-drawer-header):not(#_a):not(#_b):not(#_c):not(#_d){color:#dbdbdb !important}
html[data-sb-glass=on][data-sb-mode=day][data-sb-gt=light] body .drawer-content .inline-drawer-header:not(#_a):not(#_b):not(#_c):not(#_d),
html[data-sb-glass=on][data-sb-mode=day][data-sb-gt=light] body .drawer-content .inline-drawer-toggle:not(#_a):not(#_b):not(#_c):not(#_d){color:#d3d3d5 !important}
html[data-sb-glass=on][data-sb-mode=day][data-sb-gt=light] body .drawer-content .inline-drawer-header :is(b,strong):not(#_a):not(#_b):not(#_c):not(#_d){color:#d3d3d5 !important}
html[data-sb-glass=on][data-sb-mode=day][data-sb-gt=light] body .drawer-content :is(h3,h4,h5,.standoutHeader,.title_restorable):not(#_a):not(#_b):not(#_c):not(#_d){color:#dbdbdb !important}
html[data-sb-glass=on][data-sb-mode=day][data-sb-gt=light] body .drawer-content .text_pole:not(#_a):not(#_b):not(#_c):not(#_d),
html[data-sb-glass=on][data-sb-mode=day][data-sb-gt=light] body .drawer-content input[type="text"]:not(#_a):not(#_b):not(#_c):not(#_d),
html[data-sb-glass=on][data-sb-mode=day][data-sb-gt=light] body .drawer-content input[type="number"]:not(#_a):not(#_b):not(#_c):not(#_d),
html[data-sb-glass=on][data-sb-mode=day][data-sb-gt=light] body .drawer-content input[type="password"]:not(#_a):not(#_b):not(#_c):not(#_d),
html[data-sb-glass=on][data-sb-mode=day][data-sb-gt=light] body .drawer-content input[type="search"]:not(#_a):not(#_b):not(#_c):not(#_d),
html[data-sb-glass=on][data-sb-mode=day][data-sb-gt=light] body .drawer-content input[type="url"]:not(#_a):not(#_b):not(#_c):not(#_d),
html[data-sb-glass=on][data-sb-mode=day][data-sb-gt=light] body .drawer-content select:not(#_a):not(#_b):not(#_c):not(#_d){color:#d3d3d5 !important}
html[data-sb-glass=on][data-sb-mode=day][data-sb-gt=light] body .drawer-content .menu_button:not(#_a):not(#_b):not(#_c):not(#_d){color:#959599 !important}
html[data-sb-glass=on][data-sb-mode=day][data-sb-gt=light] body .drawer-content .range-block-counter input:not(#_a):not(#_b):not(#_c):not(#_d),
html[data-sb-glass=on][data-sb-mode=day][data-sb-gt=light] body .drawer-content input.neo-range-input:not(#_a):not(#_b):not(#_c):not(#_d){color:#c6c6c9 !important}
html[data-sb-glass=on][data-sb-mode=day][data-sb-gt=light] body .drawer-content .completion_prompt_manager_prompt:not(#_a):not(#_b):not(#_c):not(#_d){color:#c6c6c9 !important}
html[data-sb-glass=on][data-sb-mode=day][data-sb-gt=light] body .drawer-content .completion_prompt_manager_prompt :is(.completion_prompt_manager_prompt_name,.completion_prompt_manager_prompt_name *,.prompt-manager-inspect-action,span,a):not(#_a):not(#_b):not(#_c):not(#_d){color:#c6c6c9 !important}
html[data-sb-glass=on][data-sb-mode=day][data-sb-gt=light] body #user_avatar_block .avatar-container .ch_name:not(#_a):not(#_b):not(#_c):not(#_d){color:#dbdbdb !important}
html[data-sb-glass=on][data-sb-mode=day][data-sb-gt=light] body #right-nav-panel #rm_print_characters_block :is(.ch_name,.character_name_block span):not(#_a):not(#_b):not(#_c):not(#_d){color:#dbdbdb !important}
html[data-sb-glass=on][data-sb-mode=day][data-sb-gt=light] body :is(#persona-management-block,#right-nav-panel) .paginationjs-pages ul li a:not(#_a):not(#_b):not(#_c):not(#_d){color:#818286 !important}
html[data-sb-glass=on][data-sb-mode=day][data-sb-gt=light] body #right-nav-panel .rm_tag_controls .tag:not(#_a):not(#_b):not(#_c):not(#_d){color:#818286 !important}
html[data-sb-glass=on][data-sb-mode=day][data-sb-gt=light] body #completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt:not(#_a):not(#_b):not(#_c):not(#_d){color:#959599 !important}
html[data-sb-glass=on][data-sb-mode=day][data-sb-gt=light] body .drawer-content :is(.standoutHeader,.title_restorable):not(#_a):not(#_b):not(#_c):not(#_d){color:#818286 !important}
html[data-sb-glass=on][data-sb-mode=day][data-sb-gt=light] body .drawer-content :is(h3,h4,h5):not(.standoutHeader):not(.inline-drawer-header):not(#_a):not(#_b):not(#_c):not(#_d){color:#dbdbdb !important}
html[data-sb-glass=on][data-sb-mode=day][data-sb-gt=light] body #dialogue_del_mes_cancel:not(#_a):not(#_b){color:#959599 !important}
html[data-sb-glass=on][data-sb-mode=day][data-sb-gt=light] .mes_text q{color:#999999 !important}
@media (prefers-color-scheme: dark){
html[data-sb-glass=on][data-sb-mode=day][data-sb-gt=light] .mes_text q::before,
html[data-sb-glass=on][data-sb-mode=day][data-sb-gt=light] .mes_text q::after{color:#9e9e9e !important}
}
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode]{--tb-soft:#c4c4c5 !important;--tb-mute:#9e9ea2 !important}
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode] .mes[is_user="false"] .mesAvatarWrapper::before{color:#9e9ea2 !important}
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode] .mes[is_user="false"] .ch_name::before{color:#d2d2d4 !important}
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode] .mes[is_user="false"] :is(.tokenCounterDisplay,.mesIDDisplay,.mes_timer,.timestamp){color:#c4c4c5 !important}
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode] .mes[is_user="false"] .mes_reasoning{color:#b6b6b8 !important}
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode] .mes[is_user="false"] .mes_reasoning::before{color:#898990 !important}
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode] .mes[is_user="false"] .mes_text::after{color:#898990 !important}
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode] .mes[is_user="false"] .mesAvatarWrapper::after{color:#898990 !important}
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode] .mes[is_user="false"] .swipe_left,
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode] .mes[is_user="false"] .swipe_right{color:#898990 !important}
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode] .mes[is_user="false"] .swipes-counter{color:#9e9ea2 !important}
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode] .mes[is_user="false"] .extraMesButtons .mes_button{color:#9e9ea2 !important}
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode] .mes[is_user="false"] .mes_edit_buttons :is(.mes_button,.menu_button),
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode] .mes[is_user="false"] :is(.mes_edit_done,.mes_edit_cancel,.mes_edit_copy,.mes_edit_delete,.mes_edit_up,.mes_edit_down,.mes_edit_add_reasoning){color:#b6b6b8 !important}
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode] #ai-config-button::before{color:#898990 !important}
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode] .mes[is_user="false"] .mes_block::before{color:#b6b6b8 !important}
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode] .mes[is_user="false"] .name_text::before{color:#9e9ea2 !important}
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode] .mes[is_user="true"] .name_text::after{color:#b6b6b8 !important}
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode] .mes[is_user="true"] .timestamp{color:#898990 !important}
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode] .mes[is_user="true"] .ch_name::before{color:#9e9ea2 !important}
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode] .mes[is_user="true"] :is(.tokenCounterDisplay,.mesIDDisplay){color:#9e9ea2 !important}
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode] .mes[is_user="true"] .extraMesButtons .mes_button{color:#9e9ea2 !important}
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode] .mes[is_user="true"] .mes_block::after{color:#898990 !important}
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode] .mes[is_user="true"] .mes_edit_buttons :is(.mes_button,.menu_button),
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode] .mes[is_user="true"] :is(.mes_edit_done,.mes_edit_cancel,.mes_edit_copy,.mes_edit_delete,.mes_edit_up,.mes_edit_down,.mes_edit_add_reasoning){color:#b6b6b8 !important}
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode] #ai-config-button::before{color:#898990 !important}
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode]{--wc-mid:#bfc0c2 !important;--wc-soft:#99999d !important}
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode] #rightSendForm>:not(#send_but):not(#mes_stop):not(#mes_continue)::before{color:#b6b6b8 !important}
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode] body .drawer-content:not(#_a):not(#_b):not(#_c):not(#_d){--SmartThemeEmColor:#b6b6b8 !important;--SmartThemeQuoteColor:#bfc0c2 !important}
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode] body .drawer-content .menu_button:not(#_a):not(#_b):not(#_c):not(#_d){color:#d3d3d5 !important}
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode] body .drawer-content .completion_prompt_manager_prompt_disabled :is(.completion_prompt_manager_prompt_name,.completion_prompt_manager_prompt_name *,span,a):not(#_a):not(#_b):not(#_c):not(#_d){color:#99999d !important}
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode] body .drawer-content .completion_prompt_manager_prompt :is(.fa-solid,.fa-regular,i):not(#_a):not(#_b):not(#_c):not(#_d){color:#b6b6b8 !important}
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode] body #user_avatar_block .avatar-container .ch_description:not(#_a):not(#_b):not(#_c):not(#_d){color:#99999d !important}
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode] body #user_avatar_block .avatar_upload:not(#_a):not(#_b):not(#_c):not(#_d){color:#99999d !important}
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode] body #right-nav-panel #rm_print_characters_block .ch_description:not(#_a):not(#_b):not(#_c):not(#_d){color:#99999d !important}
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode] body :is(#persona-management-block,#right-nav-panel) .paginationjs-pages ul li a:not(#_a):not(#_b):not(#_c):not(#_d){color:#bfc0c2 !important}
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode] body :is(#persona-management-block,#right-nav-panel) .paginationjs-nav:not(#_a):not(#_b):not(#_c):not(#_d){color:#99999d !important}
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode] body #right-nav-panel .rm_tag_controls .tag:not(#_a):not(#_b):not(#_c):not(#_d){color:#bfc0c2 !important}
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode] body #completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt:not(#_a):not(#_b):not(#_c):not(#_d){color:#d3d3d5 !important}
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode] body .drawer-content :is(.standoutHeader,.title_restorable):not(#_a):not(#_b):not(#_c):not(#_d){color:#bfc0c2 !important}
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode] body #dialogue_del_mes_cancel:not(#_a):not(#_b){color:#d3d3d5 !important}
html[data-sb-glass=on][data-sb-gt=light][data-sb-mode] .mes_text q{color:#d6d6d6 !important}
`;
    const CSS = `
/* Rain: keep status inside the toolbar, tint the already blurred wallpaper only once. */
html[data-sb-mode] body :is(#top-bar,#top-settings-holder){width:100%!important;margin-inline:0!important;box-sizing:border-box!important}
html[data-sb-mode]:not(:has(.drawer-icon.openIcon)) body #top-bar{z-index:40!important}
html[data-sb-mode]:not(:has(.drawer-icon.openIcon)) body #top-settings-holder{z-index:41!important}
html[data-sb-mode]:not(:has(.drawer-icon.openIcon))::after,html[data-sb-mode]:not(:has(.drawer-icon.openIcon)) body::before,html[data-sb-mode]:not(:has(.drawer-icon.openIcon)) body::after{z-index:42!important}
html:has(#sb-online-entry):not(:has(.drawer-icon.openIcon))::before{content:none!important}
#top-settings-holder>#sb-online-entry{all:unset!important;display:block!important;position:absolute!important;left:12px!important;top:39px!important;height:18px!important;padding:0 6px 0 16px!important;box-sizing:border-box!important;cursor:pointer!important;pointer-events:auto!important;touch-action:manipulation!important;z-index:4!important;color:var(--tb-mute)!important;font:400 10px/18px system-ui,-apple-system,sans-serif!important;white-space:nowrap!important;background:radial-gradient(circle at 8.5px 9px,transparent 1.5px,var(--tb-mute) 1.7px,var(--tb-mute) 2.5px,transparent 2.7px)!important}
#top-settings-holder>#sb-online-entry::before{content:var(--tb-status)!important}
#top-settings-holder>#sb-online-entry:focus-visible{outline:1px solid currentColor!important;border-radius:5px!important}
html:has(.drawer-icon.openIcon,dialog[open],.xsj-phone.show,[aria-modal=true]:not([aria-hidden=true]):not([hidden]),:fullscreen) #top-settings-holder>#sb-online-entry{display:none!important}
html[data-sb-phone-open] #top-settings-holder>#sb-online-entry,html[data-sb-phone-open]::before,html[data-sb-phone-open]::after{display:none!important;pointer-events:none!important}
#sb-haze{display:none;pointer-events:none!important}
html[data-sb-glass=on] #sb-haze{display:block;position:fixed;inset:0 0 auto;height:calc(var(--tb-top,0px) + var(--zone,54px) + 54px);z-index:39;background:var(--sb-gts);--sb-ramp:linear-gradient(to top,transparent 0px,rgba(0,0,0,.04) 10px,rgba(0,0,0,.16) 22px,rgba(0,0,0,.38) 36px,rgba(0,0,0,.65) 51px,rgba(0,0,0,.86) 65px,rgba(0,0,0,.97) 77px,#000 88px);-webkit-mask-image:var(--sb-ramp);mask-image:var(--sb-ramp)}
html[data-sb-glass=on][data-sb-gt=light]{--sb-guide:rgba(255,255,255,.10)}
html[data-sb-glass=on][data-sb-gt=dark]{--sb-guide:rgba(0,0,0,.08)}
html[data-sb-glass=on][data-sb-gt] body #top-bar{background:linear-gradient(var(--sb-guide),var(--sb-guide)) 18px calc(var(--tb-top) + 38px)/calc(100% - 36px) 1px no-repeat,linear-gradient(var(--tb-ink),var(--tb-ink)) 58px calc(var(--tb-top) + 37.5px)/34px 1.5px no-repeat!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;-webkit-mask-image:none!important;mask-image:none!important}
html[data-sb-glass=on][data-sb-gt]:has(.drawer-icon.openIcon) body #top-bar{background:linear-gradient(var(--sb-guide),var(--sb-guide)) 18px calc(var(--tb-top) + 38px)/calc(100% - 36px) 1px no-repeat!important}
#sb-root{position:fixed;left:0;top:0;display:none;z-index:2147483000;font-family:-apple-system,"PingFang SC",system-ui,sans-serif;--sf:env(safe-area-inset-top,0px);--bg:#fff;--ink:#1a1a1a;--mut:#8a8a8a;--soft:#b3b3b3;--ln:#ececec;--fill:#f4f4f4;--on:#1a1a1a;--knob:#fff;--off:#c9c9c9;-webkit-tap-highlight-color:transparent;color:var(--ink)}
html[data-sb-mode=night] #sb-root{--bg:#151517;--ink:#ececee;--mut:#8e8e93;--soft:#5e5e63;--ln:#27272b;--fill:#202024;--on:#ececee;--knob:#151517;--off:#4a4a50}
#sb-root *{box-sizing:border-box}
#sb-root .ov{position:absolute;left:0;top:0;background:rgba(255,255,255,.14);-webkit-backdrop-filter:blur(14px) saturate(1.1)!important;backdrop-filter:blur(14px) saturate(1.1)!important;opacity:0;transition:opacity .38s ease}
html[data-sb-mode=night] #sb-root .ov{background:rgba(0,0,0,.18)}
#sb-root .dr{position:absolute;left:0;top:0;background:var(--bg);border-radius:0 22px 22px 0;transform:translateX(-102%);transition:transform .34s cubic-bezier(.22,.7,.2,1),width .34s cubic-bezier(.22,.7,.2,1);overflow:hidden}
html[data-sb-glass=on] #sb-root .dr{background:rgba(255,255,255,.34);-webkit-backdrop-filter:blur(12px)!important;backdrop-filter:blur(12px)!important}
html[data-sb-glass=on][data-sb-gt=light] #sb-root .dr{background:rgba(18,18,20,.42)}
#sb-root.on .ov{opacity:1}
#sb-root.on .dr{transform:none}
#sb-root .in{height:100%;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
#sb-root .hd{display:flex;align-items:center;gap:8px;padding:calc(var(--sf) + 16px) 20px 10px}
#sb-root .hd{gap:4px;padding-left:10px;position:sticky;top:0;z-index:6;background:var(--bg);padding-bottom:8px}
html[data-sb-glass=on] #sb-root .hd{background:transparent!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;border-bottom:.5px solid rgba(128,128,128,.22)}
#sb-root .hd .bk{font-size:26px;line-height:26px;font-weight:200;color:var(--mut);padding:4px 12px 6px 10px;margin:-4px 0 -6px;flex:none}
#sb-root .tt{font-size:14px;font-weight:500;line-height:1.3;max-width:280px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#sb-root .sb{font-size:10px;color:var(--soft);line-height:1.4}
#sb-root .gl{font-size:9px;letter-spacing:.2em;color:var(--soft);padding:20px 20px 4px}
#sb-root .rw,#sb-root .ir,#sb-root .rs{display:flex;align-items:center;gap:12px;padding:12px 20px 12px 0;margin-left:20px;border-top:.5px solid var(--ln)}
#sb-root .gl+.rw,#sb-root .gl+.ir{border-top:none}
#sb-root .rw .m{min-width:0;flex:1}
#sb-root .rw b{display:block;font-weight:400;font-size:13px;line-height:1.35;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#sb-root .rw small{display:block;font-size:10px;color:var(--soft);line-height:1.45;margin-top:1px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#sb-root .rw .ch{margin-left:auto;font-size:13px;color:var(--soft);flex:none}
#sb-root .rw .tag{font-size:8.5px;letter-spacing:.16em;color:var(--ink);flex:none}
#sb-root .em{padding:12px 20px;font-size:10px;color:var(--soft);line-height:1.7}
#sb-root .sw{width:22px;height:13px;border-radius:7px;border:.5px solid var(--off);position:relative;flex:none;margin-left:auto;transition:background .2s,border-color .2s}
#sb-root .sw:after{content:"";position:absolute;top:1.5px;left:2px;width:8px;height:8px;border-radius:50%;background:var(--off);transition:left .2s,background .2s}
#sb-root .sw.on{background:var(--on);border-color:var(--on)}
#sb-root .sw.on:after{left:11px;background:var(--knob)}
#sb-root .sp{display:flex;align-items:center;gap:2px;margin-left:auto;flex:none}
#sb-root .rb{width:24px;text-align:center;font-size:15px;font-weight:200;line-height:1;color:var(--mut);padding:5px 0}
#sb-root .sv{min-width:48px;text-align:center;font-size:13px;color:var(--ink)}
#sb-root .fr{display:flex;gap:18px;padding:8px 20px;align-items:center;flex-wrap:wrap}
#sb-root .fr.col{flex-direction:column;align-items:stretch;gap:2px}
#sb-root .ip{flex:1;min-width:0;width:100%;height:34px;border:none;border-bottom:.5px solid var(--soft);background:transparent;color:var(--ink);border-radius:0;padding:0;font-size:13px;font-weight:300;outline:none;font-family:inherit;-webkit-appearance:none}
#sb-root .ip::placeholder{color:var(--soft)}
#sb-root textarea.ip{height:auto;padding:10px 12px;font-size:12.5px;line-height:1.7;resize:none;border:.5px solid var(--ln);border-radius:14px}
#sb-root .bt,#sb-root .lk{flex:none;font-size:9.5px;letter-spacing:.14em;color:var(--mut);padding:5px 0;white-space:nowrap}
#sb-root .bt.k{color:var(--ink);border-bottom:1px solid var(--ink);padding-bottom:3px}
#sb-root .seg{display:flex;gap:12px;margin-left:auto;flex:none}
#sb-root .seg span{font-size:9px;letter-spacing:.14em;color:var(--soft);padding-bottom:3px}
#sb-root .seg span.on{color:var(--ink);border-bottom:1px solid var(--ink)}
#sb-root .tabs{display:flex;gap:20px;padding:8px 20px 10px;font-size:9px;letter-spacing:.14em;color:var(--soft)}
#sb-root .tabs span.on{color:var(--ink);border-bottom:1px solid var(--ink);padding-bottom:3px}
#sb-root .pa{width:28px;height:28px;border-radius:50%;background:var(--fill) center/cover no-repeat;border:.5px solid var(--ln);flex:none}
#sb-root .ck{width:13px;height:13px;border-radius:50%;border:.5px solid var(--soft);flex:none}
#sb-root .ck.on{background:var(--on);border-color:var(--on)}
#sb-root .bar{position:sticky;bottom:0;background:var(--bg);border-top:.5px solid var(--ln);padding:10px 16px;display:flex;justify-content:center}
#sb-root .rs{display:block;font-size:10.5px;line-height:1.6;color:var(--mut)}
#sb-root .rs b{display:block;font-size:11.5px;font-weight:400;color:var(--ink)}
#sb-root .rs mark{background:none;color:var(--ink);border-bottom:.5px solid var(--ink)}
#sb-root .ir .th{width:44px;height:44px;background:var(--fill) center/cover no-repeat;border:.5px solid var(--ln);flex:none}
#sb-root .ir .th.r1{width:62px;border-radius:12px}
#sb-root .ir .th.r2{border-radius:22px 22px 8px 8px;background-size:contain}
#sb-root .ir .th.r3{border-radius:50%}
#sb-root .ir .th.r4{width:34px;height:34px;border-radius:50%;margin:0 5px}
#sb-root .ir .m{flex:1;min-width:0}
#sb-root .ie{margin:0 20px 6px 20px;padding:0 0 6px 0}
#sb-root .fl2{display:flex;align-items:center;gap:8px}
#sb-root .fl2 i{font-style:normal;font-size:8.5px;letter-spacing:.14em;color:var(--soft);flex:none;width:58px}
#sb-root .cap{font-size:8.5px;letter-spacing:.2em;color:var(--soft)}
#sb-root .zh{font-size:9.5px;color:var(--soft);line-height:1.4}
#sb-root .en{font-size:12px;color:var(--ink);line-height:1.3}
#sb-root .rowf{display:flex;align-items:center;gap:8px}
#sb-root .hm{min-height:100%;display:flex;flex-direction:column}
#sb-root .hm.pad{padding-top:calc(var(--sf) + 10px)}
#sb-root .hm>.hmod:not([data-m=banner]){margin:0 16px;flex:none}
#sb-root .hmod{position:relative}
#sb-root .hm.edit .hmod:not([data-m=banner]){border-top:.5px solid var(--ln);margin-top:6px;padding:9px 0 6px}
#sb-root .hmod.off{opacity:.4}
#sb-root .mh{display:flex;align-items:center;gap:12px;margin-bottom:4px}
#sb-root .mh .cap{flex:1}
#sb-root [data-m=banner] .mh{padding:0 16px;margin:2px 0 6px}
#sb-root .mh .lk{font-size:8.5px;padding:3px 0}
#sb-root .bn{position:relative;height:calc(128px + var(--bs,0px));flex:none}
#sb-root .bn .ph{position:absolute;inset:0;background:var(--fill) center/cover no-repeat;-webkit-mask-image:linear-gradient(180deg,#000 45%,transparent);mask-image:linear-gradient(180deg,#000 45%,transparent);border-radius:0 22px 0 0}
#sb-root .bn .a{position:absolute}
#sb-root .bn .dt{left:16px;bottom:16px;font-size:10px;letter-spacing:.22em;color:var(--mut)}
#sb-root .bn .fl{right:16px;bottom:16px;font-size:9.5px;color:var(--soft)}
#sb-root .bn .ed{right:14px;top:calc(12px + var(--bs,0px));font-size:9px;letter-spacing:.2em;color:var(--ink);padding:4px 10px;border-radius:10px;background:rgba(255,255,255,.72);-webkit-backdrop-filter:blur(8px)!important;backdrop-filter:blur(8px)!important}
#sb-root .bn .hint{left:16px;top:calc(12px + var(--bs,0px))}
#sb-root .av2{width:30px;height:30px;border-radius:50%;background:var(--fill) center/cover no-repeat;border:.5px solid var(--soft);flex:none;display:flex;align-items:center;justify-content:center;font-size:9px;color:var(--soft)}
#sb-root .nm{font-size:13.5px;font-weight:500}
#sb-root .qt{text-align:center;margin:14px 0 6px;padding-bottom:8px;border-bottom:.5px solid var(--ln)}
#sb-root .ix{display:flex;align-items:center;gap:12px;padding:9px 0;border-top:.5px solid var(--ln)}
#sb-root .ix:first-child{border-top:none}
#sb-root .ix.off{opacity:.4}
#sb-root .ix .n{font-size:24px;font-weight:200;color:var(--soft);opacity:.7;width:34px;line-height:1;flex:none}
#sb-root .ix .m{flex:1;min-width:0}
#sb-root .cr{display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-top:.5px solid var(--ln)}
#sb-root .ca2{width:16px;height:16px;border-radius:50%;background:var(--fill) center/cover no-repeat;border:.5px solid var(--soft);margin-left:-5px;flex:none}
#sb-root .ca2:first-child{margin-left:0}
#sb-root .hf{display:flex;align-items:center;justify-content:space-between;margin-top:auto;padding:12px 16px 14px;border-top:.5px solid var(--ln);flex:none}
#sb-root .hm .ip.sm,#sb-root .ie .ip.sm{height:28px}
#sb-root .edp{display:flex;flex-direction:column;gap:2px;margin-top:2px}
@keyframes sbf{from{opacity:0;transform:translateX(18px)}to{opacity:1;transform:none}}
@keyframes sbb{from{opacity:0;transform:translateX(-18px)}to{opacity:1;transform:none}}
#sb-root .in.af{animation:sbf .36s cubic-bezier(.22,.7,.2,1)}
#sb-root .in.ab{animation:sbb .36s cubic-bezier(.22,.7,.2,1)}
#sb-root .phe{position:relative;height:150px;margin-top:2px}
#sb-root .phe .pim{position:absolute;right:0;top:0;width:62%;height:150px;background:var(--fill) center/cover no-repeat;border-radius:75px 0 0 75px;-webkit-mask-image:linear-gradient(to right,transparent,#000 55%);mask-image:linear-gradient(to right,transparent,#000 55%)}
#sb-root .phe .pt{position:absolute;left:20px;bottom:14px;right:40%}
#sb-root .phe .pt b{display:block;font-size:20px;font-weight:300;line-height:1.25;margin-top:4px}
#sb-root .phe .pt small{display:block;font-size:10px;color:var(--soft);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#sb-root .bo .tg{font-size:8px;letter-spacing:.14em;color:var(--mut);flex:none}
#sb-root .bo .ch{font-size:13px;color:var(--soft);flex:none}
#sb-root .it{display:flex;align-items:center;gap:12px;margin:0 20px;padding:11px 0;border-top:.5px solid var(--ln)}
#sb-root .it .n{font-size:20px;font-weight:200;color:var(--soft);opacity:.75;width:30px;line-height:1;flex:none}
#sb-root .it .m{flex:1;min-width:0}
#sb-root .it .t{font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#sb-root .it .k{font-size:10px;color:var(--soft);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px}
#sb-root .it .al{font-size:8px;letter-spacing:.14em;color:var(--mut);flex:none}
#sb-root .dtp{padding:10px 0 10px 12px;flex:none}
#sb-root .d{display:block;width:10px;height:10px;border-radius:50%;border:1px solid var(--soft)}
#sb-root .d.on{background:var(--on);border-color:var(--on)}
#sb-root .cnt{display:flex;justify-content:space-between;margin:14px 20px 2px}
#sb-root .toast{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);background:var(--on);color:var(--bg);font-size:11px;padding:8px 14px;border-radius:12px;opacity:0;pointer-events:none;transition:opacity .25s;max-width:80%;text-align:center;z-index:5}
#sb-root .toast.on{opacity:1}

.mes[is_user="false"] .mesAvatarWrapper:has(.sb-bm)::after{flex:0 0 auto !important}
.mes[is_user="false"] .sb-bm{order:82;margin:-8px auto -8px 2px;padding:8px 9px;display:inline-flex;align-items:center;color:#b9bac2;opacity:.6;cursor:pointer;-webkit-tap-highlight-color:transparent}
.mes[is_user="false"] .sb-bm.on{color:#7d7e88;opacity:1}
.mes[is_user="false"] .sb-bm svg{width:10px;height:10px;display:block;fill:none;stroke:currentColor;stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round}
.mes[is_user="false"] .sb-bm.on svg{fill:currentColor}

html[data-sb-pl="1"]{--sb-bl:3px;--sb-bla:5px}
html[data-sb-pl="2"]{--sb-bl:5px;--sb-bla:9px}
html[data-sb-pl="3"]{--sb-bl:8px;--sb-bla:14px}
html[data-sb-pm] .mes[is_user="true"] .name_text,html[data-sb-pm] .sb-pw,html[data-sb-pm] #sb-root .pn{filter:blur(var(--sb-bl))}
html[data-sb-pd] #sb-root .pdsc{filter:blur(var(--sb-bl))}
html[data-sb-pg] .mes[is_user="true"] .mes_text{filter:blur(var(--sb-bl))}
html[data-sb-pa] .mes[is_user="true"] :is(.avatar img,img.avatar),html[data-sb-pa] #user_avatar_block img,html[data-sb-pa] #sb-root :is(.pa,.pim){filter:blur(var(--sb-bla))}
html[data-sb-pa]{--su-avatar:linear-gradient(135deg,#d7dbe2,#ece4e8)!important;--su-mini1:linear-gradient(135deg,#d7dbe2,#ece4e8)!important;--su-mini2:linear-gradient(135deg,#d7dbe2,#ece4e8)!important}
#sb-root .chp{display:inline-flex;align-items:center;gap:6px;border:.5px solid var(--ln);border-radius:14px;padding:4px 6px 4px 11px;font-size:11.5px;margin:0 6px 6px 0}
#sb-root .chp i{font-style:normal;color:var(--soft);font-size:12px;padding:0 4px}
#sb-root .chs{padding:6px 20px 0}
#sb-root .au{padding:0 20px 8px;font-size:10px;color:var(--soft);line-height:1.7}

html[data-sb-glass=on] body .mes[is_user="false"],html[data-sb-glass=on] body .mes[is_user="true"]{background-color:transparent!important}
html[data-sb-glass=on] body :is(#send_form,#form_sheld){background-color:transparent!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
html[data-sb-glass=on] body :is(#options,#extensionsMenu,.options-content,.list-group,.drawer-content,.popup,.dialogue_popup,#character_popup,.ui-dialog,.select2-dropdown,#rightNavHolder .drawer-content,#leftNavDrawer,#left-nav-panel,#right-nav-panel,#WI-SP-panel,#rm_ch_create_block,#rm_characters_block,#rm_api_block,#world_popup){background-color:rgba(255,255,255,.42)!important;-webkit-backdrop-filter:blur(12px)!important;backdrop-filter:blur(12px)!important}
html[data-sb-glass=on][data-sb-gt=light] body :is(#options,#extensionsMenu,.options-content,.list-group,.drawer-content,.popup,.dialogue_popup,#character_popup,.ui-dialog,.select2-dropdown,#rightNavHolder .drawer-content,#leftNavDrawer,#left-nav-panel,#right-nav-panel,#WI-SP-panel,#rm_ch_create_block,#rm_characters_block,#rm_api_block,#world_popup){background-color:rgba(20,20,24,.5)!important}
html[data-sb-fade=on] #chat{-webkit-mask-image:linear-gradient(to bottom,transparent 0,transparent var(--sb-m1,0px),#000 var(--sb-m2,0px),#000 calc(100% - 56px),transparent 100%)!important;mask-image:linear-gradient(to bottom,transparent 0,transparent var(--sb-m1,0px),#000 var(--sb-m2,0px),#000 calc(100% - 56px),transparent 100%)!important}
html:has(.drawer-icon.openIcon)[data-sb-fade=on] #chat{-webkit-mask-image:none!important;mask-image:none!important}
html[data-sb-glass=on][data-sb-glass=on][data-sb-glass=on] #ai-config-button::before{background:none!important;background-color:transparent!important}
html[data-sb-glass=on][data-sb-glass=on][data-sb-glass=on] body :is(.drawer-content,#right-nav-panel,#left-nav-panel,#rm_extensions_block,#rm_ch_create_block,#character_popup,#WI-SP-panel,#rm_characters_block,#rm_api_block):not(#_a):not(#_b):not(#_c):not(#_d):not(#_e):not(#_f):not(#_g){background-color:rgba(247,248,250,.42)!important;-webkit-backdrop-filter:blur(12px)!important;backdrop-filter:blur(12px)!important}
html[data-sb-glass=on][data-sb-glass=on][data-sb-glass=on][data-sb-gt=light] body :is(.drawer-content,#right-nav-panel,#left-nav-panel,#rm_extensions_block,#rm_ch_create_block,#character_popup,#WI-SP-panel,#rm_characters_block,#rm_api_block):not(#_a):not(#_b):not(#_c):not(#_d):not(#_e):not(#_f):not(#_g){background-color:rgba(20,21,26,.77)!important}
html[data-sb-glass=on]:has(.drawer-icon.openIcon) #chat{opacity:0!important;pointer-events:none!important}
html[data-sb-glass=on] body :is(.drawer-content,#options,#extensionsMenu) :is(.list-group-item,.options-content a,.extension_container){background-color:transparent!important}
html[data-sb-mode=night]{color-scheme:dark}
html[data-sb-mode=night] .mes[is_user="false"] .mes_buttons :is(.mes_edit,.extraMesButtonsHint){background:none!important;background-color:transparent!important;border:0!important;box-shadow:none!important}
html[data-sb-mode=night] .mes[is_user="false"] .mes_buttons :is(.mes_edit,.extraMesButtonsHint)::before{background:none!important;background-color:transparent!important;border:0!important;box-shadow:none!important;color:#8e8f97!important}
html[data-sb-mode=night] body #top-bar{background-color:#121214!important}
html[data-sb-mode=night]:root{--tb-bg:#121214!important}

html[data-sb-mode=night]:has(.drawer-icon.openIcon) body #top-bar{background-color:#121214!important}
html:is([data-sb-mode=night],[data-sb-glass=on][data-sb-gt=light]) #sb-root{--bg:#17181c;--ink:#ededf1;--mut:#bcbcc5;--soft:#a6a6b0;--ln:rgba(214,216,228,.15);--fill:#282930;--on:#e1e1e7;--knob:#151517;--off:#595961;color-scheme:dark}
html[data-sb-glass=on][data-sb-gt=light] #sb-root .ov{background:rgba(5,6,10,.28)}
html[data-sb-glass=on][data-sb-gt=light] #sb-root .dr{background:rgba(18,19,24,.72)}
html[data-sb-glass=on][data-sb-gt=light] #sb-root .hd{background:rgba(22,23,28,.92)!important}
html:is([data-sb-mode=night],[data-sb-glass=on][data-sb-gt=light]) body #chat .mes .mes_buttons :is(.mes_edit,.extraMesButtonsHint),html:is([data-sb-mode=night],[data-sb-glass=on][data-sb-gt=light]) body #chat .mes .mes_buttons :is(.mes_edit,.extraMesButtonsHint)::before{border:0!important;background:none!important;box-shadow:none!important;opacity:1!important}
html:is([data-sb-mode=night],[data-sb-glass=on][data-sb-gt=light]) body #chat .mes .mes_buttons :is(.mes_edit,.extraMesButtonsHint)::before{color:#c4c4ce!important;-webkit-text-fill-color:currentColor!important}
html:is([data-sb-mode=night],[data-sb-glass=on][data-sb-gt=light]) #chat .mes[is_user=false]::after{color:#c6c6ce!important}
html:is([data-sb-mode=night],[data-sb-glass=on][data-sb-gt=light]) #chat .mes[is_user=false] :is(.mes_block,.name_text,.mesAvatarWrapper)::before,html:is([data-sb-mode=night],[data-sb-glass=on][data-sb-gt=light]) #chat .mes :is(.timestamp,.mesIDDisplay,.mes_timer,.tokenCounterDisplay){color:#b7b7c1!important}
html:is([data-sb-mode=night],[data-sb-glass=on][data-sb-gt=light]) #chat .mes[is_user=false] .mes_block::after{background-image:linear-gradient(90deg,#f1f1f5 0,#f1f1f5 42px,#bcbcc6 42px),linear-gradient(#aaaab5,#aaaab5),var(--sc-ic-chev)!important;background-clip:text,padding-box,padding-box!important;-webkit-background-clip:text,padding-box,padding-box!important}
html:is([data-sb-mode=night],[data-sb-glass=on][data-sb-gt=light]) #chat .mes .arw-bar .arw-row{opacity:.88!important}
html:is([data-sb-mode=night],[data-sb-glass=on][data-sb-gt=light]) #chat .mes .arw-bar :is(.arw-row,.arw-row *,.arw-msg,.arw-note){color:#c4c4cd!important}
#chat .mes[is_user=false] .mes_block>.arw-bar{margin-bottom:16px!important}
html[data-sb-mode=night] body #ai-config-button::before{background:none!important;box-shadow:none!important;backdrop-filter:none!important;mask-image:none!important}
html[data-sb-mode=night] body #sheld #chat{--sb-m2:54px;background-color:transparent!important}
html[data-sb-mode=night][data-sb-native=off] body #sheld{background-color:#121214!important}
html[data-sb-glass=on][data-sb-gt=light] body #send_form #send_textarea:placeholder-shown{background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='24'><text x='0' y='16' font-family='-apple-system,Helvetica Neue,Arial,sans-serif' font-size='12.5' fill='%23d5d5de'>Add to thread…</text></svg>") !important;}
html[data-sb-glass=on][data-sb-gt=light] body #send_form:is(:has(#mes_stop[style*="flex"]),:has(#mes_stop[style*="block"]),:has(#mes_stop[style*="inline"])) #send_textarea:placeholder-shown{background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='24'><text x='0' y='16' font-family='-apple-system,Helvetica Neue,Arial,sans-serif' font-size='12.5' letter-spacing='0.5' fill='%23d5d5de'>Writing…</text></svg>") !important;}
html[data-sb-glass=on][data-sb-gt=light] body #chat .mes[is_user=false] .mes_block>.arw-bar{order:79!important}
#sb-root .in .rw[data-act=copen] b{white-space:normal;line-height:1.45}
#sb-root .in .rw[data-act=copen] small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
html[data-sb-mode=night] body #sb-haze{display:block;position:fixed;inset:0 0 auto;height:calc(var(--tb-top,0px) + var(--zone,54px) + 48px);z-index:39;pointer-events:none;background:linear-gradient(#121214 var(--zone,54px),rgba(18,18,20,.55) 69%,rgba(18,18,20,.13) 87%,transparent)}
#sb-root .pim .hero-original{display:block;width:100%;height:100%;object-fit:cover;border-radius:inherit}
#sb-root .active-persona small{font-size:9px;color:var(--mut);font-weight:400;margin-left:4px}
#sb-root .welcome-switch .zh{color:var(--ink);font-size:12px}
#sb-root .rw .m{min-width:0}#sb-root .rw .m b{overflow-wrap:anywhere}
html[data-sb-glass=on][data-sb-gt=light]{color-scheme:dark;--tb-mute:#c3c3cd!important}
html:is([data-sb-mode=night],[data-sb-glass=on][data-sb-gt=light]) body :is(dialog.popup,.popup,#options,#extensionsMenu,.select2-dropdown,.ui-autocomplete,.options-content):not(#_a):not(#_b):not(#_c):not(#_d):not(#_e):not(#_f){background-color:rgba(24,25,31,.96)!important;color:#e0e0e6!important;--SmartThemeBodyColor:#e0e0e6;--SmartThemeBlurTintColor:#191a20;--SmartThemeBorderColor:#363840}
html:is([data-sb-mode=night],[data-sb-glass=on][data-sb-gt=light]) body :is(dialog.popup,.popup,#options,#extensionsMenu,.select2-dropdown) :is(.list-group-item,.text_pole,select,textarea,.menu_button,input[type=text],input[type=search]):not(#_a):not(#_b):not(#_c):not(#_d):not(#_e){background-color:#292a31!important;color:#dedee5!important;border-color:#404049!important}
@media(min-width:900px){
html[data-sb-mode]{--rain-col:clamp(680px,66vw,900px);--rain-side:calc((100vw - var(--rain-col))/2)}
html[data-sb-mode] body #sheld{width:var(--rain-col)!important;margin-inline:auto!important}
html[data-sb-mode] body :is(#top-bar,#top-settings-holder){width:var(--rain-col)!important;left:var(--rain-side)!important;right:auto!important}
html[data-sb-mode] :is(#top-bar,#top-settings-holder)::before,html[data-sb-mode] :is(#top-bar,#top-settings-holder)::after{position:absolute!important}
html[data-sb-mode] body::before{right:calc(var(--rain-side) + 15px)!important}html[data-sb-mode] body::after{left:calc(var(--rain-side) + 95px)!important}
html[data-sb-mode]::after{right:calc(var(--rain-side) + 18px)!important}html[data-sb-mode]::before{left:calc(var(--rain-side) + 18px)!important}
#sb-root :is(.ix,.cr,.it,.rw,[data-act]){cursor:pointer}#sb-root :is(.ix,.it,.cr,.rw[data-act]):hover{background-color:rgba(135,135,150,.09);border-radius:8px}
#sb-root .in{scrollbar-width:thin;scrollbar-color:var(--ln) transparent}
html[data-sb-mode] #chat .mes .mes_buttons :is(.mes_edit,.extraMesButtonsHint){min-height:20px!important;cursor:pointer}
}
`;
    let root = null, inEl = null, toastEl = null, toastT = 0;
    const V = { edit: false, hq: "", open: false, view: "home", stack: [], book: "", uid: null, data: null, io: "", anim: "", sel: new Set(), selMode: false, scope: "global", sc: {}, dirty: false, allBooks: null, cache: new Map(), q: "" };
    const TITLES = {
      look: ["Appearance", "字体 · 排版 · 昼夜模式"],
      floors: ["Navigation", "楼层导航 · 书签 · 搜索"],
      persona: ["Persona", "人设切换"],
      priv: ["Privacy", "截图隐私保护"],
      bg: ["Wallpaper & Images", "壁纸与界面图片"],
      books: ["Lorebooks", "世界书 · 搜索 · 缝合"],
      regex: ["Regex", "正则脚本管理"],
      chats: ["Chats", "当前角色聊天档"],
      others: ["Others", "其他角色"],
      files: ["Chats", "角色聊天档"],
      entry: ["Entry", "条目"],
      spick: ["Stitch from", "选择来源世界书"],
      ssel: ["Pick entries", "选择条目"],
      bsearch: ["Search results", "搜索结果"]
    };
    function toast(t) {
      if (!toastEl) return;
      toastEl.textContent = t;
      toastEl.classList.add("on");
      clearTimeout(toastT);
      toastT = setTimeout(() => toastEl.classList.remove("on"), 1900);
    }
    function layout() {
      if (!root) return;
      const vv = P.visualViewport;
      const w = Math.round(vv && vv.width || P.innerWidth), hg = Math.round(vv && vv.height || P.innerHeight);
      const dw = Math.min(Math.round(w * 0.74), w >= 900 ? 390 : 340), ph = Math.max(100, hg);
      root.style.top = "0px";
      root.style.width = w + "px";
      root.style.height = ph + "px";
      const ov = root.querySelector(".ov"), dr = root.querySelector(".dr");
      ov.style.width = w + "px";
      ov.style.height = ph + "px";
      dr.style.width = dw + "px";
      dr.style.height = ph + "px";
      inEl.style.height = ph + "px";
    }
    function paintRoot() {
    }
    function openDrawer() {
      if (!root) return;
      layout();
      V.open = true;
      if (!V.view) V.view = "home";
      if (!V.stack) V.stack = [];
      HC.loaded = false;
      loadHomeChats();
      root.style.display = "block";
      render();
      P.requestAnimationFrame(() => P.requestAnimationFrame(() => root && root.classList.add("on")));
      [260, 700].forEach((t) => setTimeout(() => {
        if (V.open && inEl && V.sc[V.view]) inEl.scrollTop = V.sc[V.view];
      }, t));
    }
    function closeDrawer() {
      if (!root || !V.open) return;
      try {
        V.sc[V.view] = inEl.scrollTop;
      } catch (e) {
      }
      V.open = false;
      V.edit = false;
      V.io = "";
      root.classList.remove("on");
      setTimeout(() => {
        if (root && !V.open) root.style.display = "none";
      }, 330);
      if (V.dirty) {
        V.dirty = false;
        try {
          const c = ctx();
          if (c.reloadCurrentChat) c.reloadCurrentChat();
        } catch (e) {
        }
      }
    }
    function go(v, keep) {
      V.sc[V.view] = inEl.scrollTop;
      V.stack.push(V.view);
      V.view = v;
      V.anim = "af";
      if (!keep) V.sc[v] = 0;
      render();
    }
    function back() {
      if (!V.stack.length) {
        V.view = "home";
        render();
        return;
      }
      V.sc[V.view] = 0;
      V.view = V.stack.pop();
      V.anim = "ab";
      render();
    }
    function head(v) {
      if (v === "home") return "";
      let t = TITLES[v] || [v, ""];
      let title = t[0], sub = t[1];
      if (v === "chats" || v === "files") {
        title = nameOf(v === "chats" ? curAvatar() : V.fileAvatar) || "Chats";
        sub = "聊天档";
      }
      if (v === "book") {
        title = V.book;
        sub = "Lorebook 世界书";
      }
      if (v === "spick") sub = "选择来源世界书 · 缝合至 " + V.book;
      if (v === "ssel") sub = V.src || "";
      return '<div class="hd"><span class="bk" data-act="back">‹</span><div><div class="tt">' + esc(title) + '</div><div class="sb">' + esc(sub) + "</div></div></div>";
    }
    const rowGo = (icon, title, sub, act) => '<div class="rw" data-act="' + act + '">' + ic(icon) + '<div class="m"><b>' + title + "</b><small>" + sub + '</small></div><span class="ch">›</span></div>';
    const tog = (act, on2, extra) => '<span class="sw' + (on2 ? " on" : "") + '" data-act="' + act + '"' + (extra || "") + "></span>";
    const SIG_OLD = "在这里写一句签名，随时可改", SIG_NEW = "Write a short signature 写一句签名";
    const HOME_DEF = { order: ["banner", "ident", "tools", "chats"], hide: {}, thide: {}, name: "", sig: SIG_NEW, av: null, slot: null };
    S.home = Object.assign({}, HOME_DEF, S.home || {});
    if (!S.home.thide) S.home.thide = {};
    if (S.home.sig === SIG_OLD) S.home.sig = SIG_NEW;
    {
      const ord = (S.home.order || []).filter((k) => HOME_DEF.order.indexOf(k) >= 0);
      HOME_DEF.order.forEach((k) => {
        if (ord.indexOf(k) < 0) ord.push(k);
      });
      S.home.order = ord;
    }
    if (S.bg) S.bg = null;
    if (!S.imgs) S.imgs = {};
    const HC = { list: null, loaded: false };
    const hs = () => S.home;
    const userName = () => {
      const c = ctx();
      return hs().name || c.name1 || "You";
    };
    const fdate = (t) => {
      try {
        const d = new Date(t);
        if (isNaN(d)) return String(t || "").slice(0, 10);
        const p = (n) => String(n).padStart(2, "0");
        return d.getFullYear() + "/" + p(d.getMonth() + 1) + "/" + p(d.getDate());
      } catch (e) {
        return "";
      }
    };
    function curAvatar() {
      const c = ctx();
      try {
        const ch = c.characters && c.characters[c.characterId];
        return ch ? ch.avatar : "";
      } catch (e) {
        return "";
      }
    }
    function chatsMine() {
      return (HC.list || []).filter((x) => x.avatar && x.avatar === curAvatar());
    }
    function chatsOthers() {
      return (HC.list || []).filter((x) => !(x.avatar && x.avatar === curAvatar()));
    }
    const nameOf = (av) => {
      const c = ctx();
      try {
        const ch = (c.characters || []).find((x) => x.avatar === av);
        return ch ? ch.name : av.replace(/\.png$/, "");
      } catch (e) {
        return av;
      }
    };
    const thumb = (av) => av ? "/thumbnail?type=avatar&file=" + encodeURIComponent(av).replace(/'/g, "%27") : "";
    async function loadHomeChats() {
      if (HC.busy) return;
      HC.busy = true;
      HC.failed = false;
      try {
        const r = await P.fetch("/api/chats/recent", { method: "POST", headers: await hdrs(), body: JSON.stringify({ max: 1e5 }) });
        const a = await r.json();
        if (!r.ok || !Array.isArray(a)) throw Error("chat list");
        HC.list = (Array.isArray(a) ? a : []).map((x) => ({
          avatar: x.avatar || "",
          group: x.group || "",
          file: String(x.file_name || x.file || "").replace(/\.jsonl$/i, ""),
          date: fdate(x.last_mes || x.date),
          msgs: x.chat_items || x.count || 0,
          preview: String(x.mes || "").slice(0, 60)
        })).filter((x) => x.file);
      } catch (e) {
        HC.failed = true;
        HC.list = [];
      } finally {
        HC.busy = false;
      }
      HC.loaded = true;
      if (V.open && V.view === "home") paintHomeChats();
      if (V.open && ["chats", "others", "files"].includes(V.view)) rerender();
    }
    function paintHomeChats() {
      const n = inEl.querySelector("#hm-nk"), o = inEl.querySelector("#hm-ot");
      const mine = chatsMine(), oth = chatsOthers();
      if (n) {
        const nm = ctx().name2 || "Chat";
        const f = mine[0];
        n.hidden = !curAvatar();
        n.style.display = curAvatar() ? "" : "none";
        n.setAttribute("data-act", "g:chats");
        n.innerHTML = '<div><span class="en">' + esc(nm) + '</span> <span class="zh" style="display:inline;margin-left:3px">Chats 聊天</span></div><span class="zh">' + (HC.loaded ? mine.length ? "All 全部 " + mine.length + " " : "None 暂无 " : "Loading 读取中 ") + "›</span>";
      }
      if (o) {
        const av = [];
        oth.forEach((x) => {
          if (x.avatar && av.indexOf(x.avatar) < 0) av.push(x.avatar);
        });
        o.innerHTML = '<div class="rowf" style="gap:7px"><span class="en">Others</span><span class="zh" style="margin-right:2px">其他角色</span><span class="rowf" style="gap:0">' + av.slice(0, 3).map((a) => `<span class="ca2" style="background-image:url('` + thumb(a) + `')"></span>`).join("") + '</span><span class="zh">' + av.length + ' 位角色</span></div><span class="zh">›</span>';
      }
    }
    const TOOLS = [["look", "Appearance", "字体 · 排版 · 昼夜模式"], ["floors", "Navigation", "楼层导航 · 书签 · 搜索"], ["persona", "Persona", "人设切换"], ["bg", "Wallpaper & Images", "壁纸与界面图片"], ["priv", "Privacy", "截图打码 · 隐藏姓名、头像与消息"], ["books", "Lorebooks", "世界书 · 搜索 · 缝合"], ["regex", "Regex", "正则"]];
    const MODS = { banner: "BANNER 横幅", ident: "PROFILE 名片", tools: "TOOLS 工具", chats: "CHATS 聊天" };
    function regexCount() {
      try {
        const a = rgxScripts("global");
        const on2 = a.filter((x) => !x.disabled).length;
        return on2 + " 已启用 · " + (a.length - on2) + " 已停用";
      } catch (e) {
        return "正则";
      }
    }
    function hmod(id, inner) {
      const h2 = hs(), off = !!h2.hide[id];
      if (off && !V.edit) return "";
      const mh = V.edit ? '<div class="mh"><span class="cap">' + MODS[id] + '</span><span class="lk" data-act="hmv" data-id="' + id + '" data-d="-1">UP 上移</span><span class="lk" data-act="hmv" data-id="' + id + '" data-d="1">DOWN 下移</span><span class="lk" data-act="hhide" data-id="' + id + '">' + (off ? "SHOW 显示" : "HIDE 隐藏") + "</span>" + (id === "banner" ? '<span class="lk" data-act="hedit" style="color:var(--ink)">DONE 完成</span>' : "") + "</div>" : "";
      return '<div class="hmod' + (off ? " off" : "") + '" data-m="' + id + '">' + mh + inner + "</div>";
    }
    function firstTop() {
      if (V.edit) return false;
      const o = hs().order.filter((id) => !hs().hide[id]);
      return o[0] === "banner";
    }
    function mBanner() {
      const h2 = hs(), edit = V.edit;
      let fl = "–", mn = "";
      const el = visibleMes();
      if (el) {
        fl = el.getAttribute("mesid");
        mn = readMins(el);
      }
      const d = new Date();
      const MO = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"], WK = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
      return '<div class="bn"' + (firstTop() ? ' style="--bs:var(--sf)"' : "") + '><div class="ph" data-hi="slot" ' + (edit ? 'data-act="himg" data-k="slot"' : "") + "></div>" + (edit ? "" : '<span class="a ed" data-act="hedit">EDIT 编辑</span>') + (h2.slot ? "" : '<span class="cap a hint" style="margin-top:' + (firstTop() ? 0 : 0) + 'px;top:calc(38px + var(--bs,0px))">IMAGE 图片位</span>') + '<span class="a dt">' + MO[d.getMonth()] + " " + d.getDate() + " · " + WK[d.getDay()] + '</span><span class="a fl">Floor ' + fl + (mn ? " · " + mn + " min" : "") + "</span></div>" + (edit ? '<div class="edp" style="margin:4px 16px 0"><div class="zh">Tap the image to pick from album, or paste a link 点图片从相册选，或粘贴链接</div><div class="fl2"><i>LINK 链接</i><input class="ip sm" id="hm-slu" placeholder="https://…" value="' + esc(h2.slot && h2.slot.kind === "url" ? h2.slot.src : "") + '"></div><span class="lk" data-act="hclr">CLEAR IMAGES 清除图片</span></div>' : "");
    }
    function mIdent() {
      const c = ctx();
      const nm = userName();
      const h2 = hs();
      const edit = V.edit;
      return '<div class="rowf" style="gap:9px"><div class="av2" data-hi="av" ' + (edit ? 'data-act="himg" data-k="av"' : "") + ">" + esc(nm.charAt(0)) + '</div><div style="min-width:0;flex:1">' + (edit ? '<div class="zh">Tap the avatar to pick from album 点头像从相册选</div>' : '<div class="nm">' + esc(nm) + '</div><div class="zh" style="margin-top:1px">' + esc(h2.sig) + "</div>") + "</div></div>" + (edit ? '<div class="edp"><div class="fl2"><i>NAME 名字</i><input class="ip sm" id="hm-name" placeholder="Name 名字" value="' + esc(h2.name) + '"></div><div class="fl2"><i>SIGN 签名</i><input class="ip sm" id="hm-sig" placeholder="Signature 签名" value="' + esc(h2.sig) + '"></div><div class="fl2"><i>AVATAR 头像</i><input class="ip sm" id="hm-avu" placeholder="https://…" value="' + esc(h2.av && h2.av.kind === "url" ? h2.av.src : "") + '"></div></div>' : "");
    }
    function mTools() {
      const h2 = hs();
      let k = 0;
      return "<div>" + TOOLS.map((t) => {
        const off = !!h2.thide[t[0]];
        if (off && !V.edit) return "";
        k++;
        const sub = t[0] === "regex" ? "正则脚本 · " + regexCount() : t[2];
        if (V.edit) return '<div class="ix' + (off ? " off" : "") + '"><span class="n">0' + k + '</span><div class="m"><div class="en">' + t[1] + '</div><div class="zh">' + sub + '</div></div><span class="lk" data-act="thide" data-id="' + t[0] + '">' + (off ? "SHOW 显示" : "HIDE 隐藏") + "</span></div>";
        return '<div class="ix" data-act="g:' + t[0] + '"><span class="n">0' + k + '</span><div class="m"><div class="en">' + t[1] + '</div><div class="zh">' + sub + '</div></div><span class="zh">›</span></div>';
      }).join("") + "</div>";
    }
    function mChats() {
      return '<div class="cap" style="margin:10px 0 4px">CHATS 聊天</div><div class="cr welcome-switch"><span class="zh">欢迎页按角色分组</span>' + tog("swg", S.group !== false) + '</div><div class="cr" id="hm-nk" data-act="g:chats"></div><div class="cr" id="hm-ot" data-act="g:others"></div>';
    }
    function vHome() {
      const M = { banner: mBanner, ident: mIdent, tools: mTools, chats: mChats };
      const parts = hs().order.map((id) => hmod(id, M[id]())).join("");
      const solo = !V.edit && hs().hide.banner ? '<div class="mh" style="justify-content:flex-end;padding:0 16px 6px"><span class="lk" data-act="hedit" style="color:var(--ink)">EDIT 编辑</span></div>' : "";
      return '<div class="hm' + (V.edit ? " edit" : "") + (firstTop() ? "" : " pad") + '">' + solo + parts + "</div>";
    }
    async function fillHome() {
      for (const k of ["av", "slot"]) {
        const o = hs()[k];
        const el = inEl.querySelector('[data-hi="' + k + '"]');
        if (!el) continue;
        let u = "";
        if (o && o.kind === "url") u = o.src;
        else if (o && o.kind === "file") {
          try {
            u = await blobUrl("home:" + o.id);
          } catch (e) {
          }
        } else if (k === "av") {
          const c = ctx();
          if (c.user_avatar) u = "/thumbnail?type=persona&file=" + encodeURIComponent(c.user_avatar);
        }
        if (u) {
          el.style.backgroundImage = 'url("' + u + '")';
          if (k === "av") el.textContent = "";
        }
      }
      paintHomeChats();
      if (!HC.loaded) loadHomeChats();
    }
    function vChats() {
      if (!HC.loaded) return '<div class="em">读取中…</div>';
      if (HC.failed) return '<div class="rw" data-act="retryfiles">聊天档读取失败 · 重试</div>';
      if (V.view === "others") {
        const groups = new Map();
        for (const x of chatsOthers()) {
          if (!x.avatar) continue;
          if (!groups.has(x.avatar)) groups.set(x.avatar, { count: 0, index: HC.list.indexOf(x) });
          groups.get(x.avatar).count++;
        }
        return Array.from(groups, ([av, g]) => '<div class="rw" data-act="charfiles" data-i="' + g.index + '"><div class="pa" style="background-image:url(&quot;' + thumb(av) + '&quot;)"></div><div class="m"><b>' + esc(nameOf(av)) + "</b><small>" + g.count + ' 个聊天档</small></div><span class="ch">›</span></div>').join("") || '<div class="em">暂无其他角色</div>';
      }
      const selected = V.view === "files" ? V.fileAvatar : curAvatar();
      const MO = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
      const out = [];
      let last = "";
      (HC.list || []).forEach((x, i) => {
        if (!selected || x.avatar !== selected) return;
        const m = /^(\d{4})\/(\d{2})/.exec(x.date || "");
        const g = m ? MO[+m[2] - 1] + " " + m[1] : "EARLIER 更早";
        if (g !== last) {
          out.push('<div class="gl">' + g + "</div>");
          last = g;
        }
        out.push('<div class="rw" data-act="copen" data-i="' + i + `"><div class="pa" style="background-image:url('` + thumb(x.avatar) + `')"></div><div class="m"><b>` + esc(x.file) + "</b><small>" + esc(x.date) + " · " + (x.msgs || "") + " 条消息 · " + esc(x.preview) + '</small></div><span class="ch">›</span></div>');
      });
      return out.join("") || '<div class="em">No chats found 没有找到聊天</div>';
    }
    async function openChatItem(i) {
      const x = (HC.list || [])[i];
      if (!x) return;
      try {
        const c = ctx();
        if (x.avatar && x.avatar !== curAvatar()) {
          const idx = (c.characters || []).findIndex((y) => y.avatar === x.avatar);
          if (idx < 0) {
            toast("Character not found 找不到角色");
            return;
          }
          await c.selectCharacterById(idx);
          await new Promise((r) => setTimeout(r, 400));
        }
        await ctx().openCharacterChat(x.file);
        closeDrawer();
      } catch (e) {
        console.warn("[sb] open chat", e);
        toast("Could not open this chat 无法打开聊天");
      }
    }
    function stepRow(k) {
      const d = ST[k], v = S[k];
      const show = v == null ? "Default 默认" : r2(v) + d.unit;
      return '<div class="rw"><div class="m"><b>' + d.name + "</b><small>" + d.zh + '</small></div><div class="sp"><span class="rb" data-act="st" data-k="' + k + '" data-d="-1">–</span><span class="sv" data-act="st" data-k="' + k + '" data-d="0">' + show + '</span><span class="rb" data-act="st" data-k="' + k + '" data-d="1">+</span></div></div>';
    }
    function schemeSub(s) {
      return [s.fs != null ? s.fs + "px" : "", s.lh != null ? s.lh : "", s.glass ? "Glass 毛玻璃" : s.mode === "night" ? "Night 夜间" : s.mode === "auto" ? "Auto 自动" : "Day 日间"].filter(Boolean).join(" · ");
    }
    function glassRows() {
      if (!S.glass) return "";
      const b = S.gblur || 2, t = S.gtext === "light" ? "light" : "dark";
      return '<div class="rw"><div class="m"><b>Blur</b><small>模糊程度</small></div><div class="seg"><span class="' + (b === 1 ? "on" : "") + '" data-act="gblur" data-v="1">LIGHT 轻</span><span class="' + (b === 2 ? "on" : "") + '" data-act="gblur" data-v="2">MID 中</span><span class="' + (b === 3 ? "on" : "") + '" data-act="gblur" data-v="3">HEAVY 重</span></div></div><div class="rw"><div class="m"><b>Shade</b><small>遮罩深浅</small></div><div class="sp"><span class="rb" data-act="gshade" data-d="-1">–</span><span class="sv" data-act="gshade" data-d="0">' + (S.gshade == null ? 35 : S.gshade) + '%</span><span class="rb" data-act="gshade" data-d="1">+</span></div></div><div class="rw"><div class="m"><b>Text colour</b><small>字色 · 亮字可配深色壁纸</small></div><div class="seg"><span class="' + (t === "dark" ? "on" : "") + '" data-act="gtext" data-v="dark">DARK 暗字</span><span class="' + (t === "light" ? "on" : "") + '" data-act="gtext" data-v="light">LIGHT 亮字</span></div></div>';
    }
    function vLook() {
      const fl = S.font ? S.font.kind === "css" ? S.font.family || "CSS font" : S.font.name || "Custom font" : "Default 默认";
      return '<div class="gl">TYPE 文字</div>' + ["fs", "lh", "ls"].map(stepRow).join("") + '<div class="gl">PAGE 版面</div>' + stepRow("ps") + stepRow("side") + '<div class="rw"><div class="m"><b>First-line indent</b><small>段首缩进</small></div>' + tog("indent", S.indent) + '</div><div class="gl">FONT 字体 · ' + esc(fl) + '</div><div class="fr col"><input class="ip" id="sb-furl" placeholder="Font link 字体链接 (css / ttf / otf / woff)"><input class="ip" id="sb-ffam" placeholder="Font name 字体名（css 链接需要）"></div><div class="fr"><span class="bt k" data-act="fapply">APPLY 应用</span><span class="bt" data-act="ffile">FROM FILE 本地文件</span><span class="bt" data-act="freset">RESET 还原</span></div><div class="gl">DISPLAY 显示</div><div class="rw"><div class="m"><b>Style</b><small>形态</small></div><div class="seg"><span class="' + (S.glass ? "on" : "") + '" data-act="form" data-v="glass">GLASS 毛玻璃</span><span class="' + (!S.glass && S.mode !== "night" && !(S.mode === "auto" && resMode() === "night") ? "on" : "") + '" data-act="form" data-v="day">DAY 日间</span><span class="' + (!S.glass && (S.mode === "night" || S.mode === "auto" && resMode() === "night") ? "on" : "") + '" data-act="form" data-v="night">NIGHT 夜间</span></div></div>' + (S.glass ? "" : '<div class="rw"><div class="m"><b>Auto</b><small>自动 · 跟随手机深浅色</small></div>' + tog("auto", S.mode === "auto") + "</div>") + glassRows() + '<div class="gl">SCHEMES 外观方案</div><div class="fr"><input class="ip" id="sb-sname" placeholder="Scheme name 方案名"><span class="bt k" data-act="ssave">SAVE 保存</span></div>' + (S.schemes.length ? S.schemes.map((s, i) => '<div class="rw"><div class="m"><b>' + esc(s.n) + "</b><small>" + esc(schemeSub(s)) + '</small></div><span class="bt" data-act="sapply" data-i="' + i + '">APPLY 应用</span><span class="bt" data-act="sdel" data-i="' + i + '">DELETE 删除</span></div>').join("") : '<div class="em">No schemes yet 还没有方案。调好后起个名字，点 SAVE 保存。</div>') + '<div style="height:24px"></div>';
    }
    function chatKey() {
      const c = ctx();
      return String(c.groupId != null ? "g" + c.groupId : "c" + c.characterId) + "|" + String(c.getCurrentChatId && c.getCurrentChatId() || c.chatId || "");
    }
    const plain = (t) => String(t || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
    function marksHtml() {
      const arr = (S.marks[chatKey()] || []).slice().sort((a, b) => a.f - b.f);
      return arr.length ? arr.map((m) => '<div class="rw" data-act="mjump" data-f="' + m.f + '"><div class="m"><b>Floor ' + m.f + (m.note ? " · " + esc(m.note) : "") + "</b><small>" + esc(m.sn) + '</small></div><span class="bt" data-act="mdel" data-f="' + m.f + '">DELETE 删除</span></div>').join("") : '<div class="em">No bookmarks yet 本聊天还没有书签</div>';
    }
    function vFloors() {
      const cf = curFloor();
      return '<div class="gl">JUMP 跳转</div><div class="fr"><input class="ip" id="sb-jump" type="number" inputmode="numeric" placeholder="Floor number 楼层号"><span class="bt k" data-act="jgo">GO 前往</span></div><div class="fr"><span class="bt" data-act="jfirst">FIRST 最前</span><span class="bt" data-act="jlast">LATEST 最新</span>' + (cf >= 0 ? '<span class="bt" data-act="jcur">READING 当前 ' + cf + "</span>" : "") + '</div><div class="gl">BOOKMARKS 书签</div><div class="fr"><input class="ip" id="sb-note" placeholder="' + (cf >= 0 ? "Note for floor " + cf + " 备注（可选）" : "Open a chat first 请先打开聊天") + '"><span class="bt k" data-act="madd">ADD 添加</span></div><div id="sb-marks">' + marksHtml() + '</div><div class="gl">SEARCH 聊天内搜索</div><div class="fr"><input class="ip" id="sb-q" placeholder="Search this chat 搜索本聊天" value="' + esc(V.q) + '"></div><div id="sb-res"></div><div style="height:24px"></div>';
    }
    function searchChat(q) {
      const chat = getChat();
      const ql = q.toLowerCase();
      const out = [];
      for (let i = 0; i < chat.length && out.length < 60; i++) {
        const m = chat[i];
        const t = plain(m && m.mes);
        const at = t.toLowerCase().indexOf(ql);
        if (at < 0) continue;
        const a = Math.max(0, at - 18), b = Math.min(t.length, at + q.length + 28);
        out.push({ i, who: m.is_user ? "You" : m.name || "Char", sys: !!m.is_system, pre: (a > 0 ? "…" : "") + t.slice(a, at), hit: t.slice(at, at + q.length), post: t.slice(at + q.length, b) + (b < t.length ? "…" : "") });
      }
      return out;
    }
    function paintRes() {
      const el = inEl.querySelector("#sb-res");
      if (!el) return;
      const q = V.q.trim();
      if (!q) {
        el.innerHTML = "";
        return;
      }
      const r = searchChat(q);
      el.innerHTML = r.length ? r.map((x) => '<div class="rs" data-act="mjump" data-f="' + x.i + '"><b>Floor ' + x.i + " · " + esc(x.who) + (x.sys ? " · hidden 隐藏" : "") + "</b>" + esc(x.pre) + "<mark>" + esc(x.hit) + "</mark>" + esc(x.post) + "</div>").join("") : '<div class="em">Nothing found 没有找到</div>';
    }
    function jumpTo(n) {
      n = +n;
      if (isNaN(n) || n < 0) {
        toast("Enter a floor number 请输入楼层号");
        return;
      }
      const find = () => D.querySelector('#chat .mes[mesid="' + n + '"]');
      closeDrawer();
      setTimeout(() => {
        const el = find();
        if (el) el.scrollIntoView({ block: "start" });
        else {
          exec("/chat-jump " + n);
        }
        tbSoon();
      }, 340);
    }
    function vPersona() {
      const l = personaList();
      if (!l.length) return '<div class="em">No personas found 没有找到人设</div>';
      const cur = l.find((p) => p.cur), rest = l;
      const th = (av) => "url('thumbnail?type=persona&file=" + encodeURIComponent(av).replace(/'/g, "%27") + "')";
      const hero = cur ? '<div class="phe"><div class="pim" style="background-image:' + th(cur.av) + '"><img class="hero-original" alt="" src="/User%20Avatars/' + encodeURIComponent(cur.av) + '"></div><div class="pt"><span class="cap">IN USE 使用中</span><b class="pn">' + esc(cur.name) + '</b><small class="pdsc">' + esc(plain(cur.desc).slice(0, 36)) + "</small></div></div>" : "";
      return hero + '<div class="gl" style="padding-top:18px">PERSONAS 人设列表</div>' + rest.map((p, i) => '<div class="it' + (p.cur ? " active-persona" : "") + '" data-act="pset" data-a="' + esc(p.av) + '" data-n="' + esc(p.name) + '"><span class="n">' + (i + 1 < 10 ? "0" : "") + (i + 1) + '</span><div class="m"><div class="t pn">' + esc(p.name) + (p.cur ? " <small>使用中</small>" : "") + '</div><div class="k pdsc">' + esc(plain(p.desc).slice(0, 34) || " ") + '</div></div><div class="pa" style="background-image:' + th(p.av) + '"></div></div>').join("") + '<div style="height:24px"></div>';
    }
    const IMGS = [
      ["cover", "--sc-cover", "Header image", "角色消息头图", "r1"],
      ["end", "--sc-end-img", "Footer image", "角色消息底图", "r3"],
      ["tbav", "--tb-avatar", "Top bar avatar", "顶栏头像", "r3"],
      ["uav", "--su-avatar", "User avatar", "用户消息头像", "r3"],
      ["mini1", "--su-mini1", "Thumbnail 1", "小头像 1 · 用户消息底部", "r4"],
      ["mini2", "--su-mini2", "Thumbnail 2", "小头像 2 · 用户消息底部", "r4"]
    ];
    async function applyImgs() {
      const r = D.documentElement;
      for (const m of IMGS) {
        const o = S.imgs && S.imgs[m[0]];
        if (!o) {
          r.style.removeProperty(m[1]);
          continue;
        }
        let u = "";
        if (o.kind === "url") u = o.src;
        else if (o.kind === "file") {
          try {
            u = await blobUrl("img:" + o.id);
          } catch (e) {
          }
        }
        if (u) r.style.setProperty(m[1], 'url("' + String(u).replace(/"/g, "%22") + '")');
        else r.style.removeProperty(m[1]);
      }
    }
    function vBg() {
      const natRow = S.glass ? '<div class="rw"><div class="m"><b>Native wallpaper</b><small>酒馆壁纸 · 毛玻璃联动</small></div><span class="sw on" style="opacity:.35"></span></div>' : '<div class="rw"><div class="m"><b>Native wallpaper</b><small>使用酒馆背景图</small></div>' + tog("nat", !!S.native) + "</div>";
      return '<div class="gl">WALLPAPER 壁纸</div>' + natRow + '<div class="em">毛玻璃模式自动启用酒馆壁纸。</div><div class="gl">IMAGES 界面图片</div><div id="sb-imgs">' + IMGS.map((m) => {
        const o = S.imgs && S.imgs[m[0]];
        const row = '<div class="ir" data-act="iopen" data-k="' + m[0] + '"><div class="th ' + m[4] + '" data-ik="' + m[0] + '"></div><div class="m"><div class="en">' + m[2] + '</div><div class="zh">' + m[3] + '</div></div><span class="zh">' + (o ? "CUSTOM 自定义" : "DEFAULT 默认") + "</span></div>";
        if (V.io !== m[0]) return row;
        return row + '<div class="ie"><div class="fl2"><i>LINK 链接</i><input class="ip sm" id="sb-iu" placeholder="https://…" value="' + esc(o && o.kind === "url" ? o.src : "") + '"></div><div class="fr" style="padding:6px 0 0"><span class="bt k" data-act="iapply" data-k="' + m[0] + '">APPLY 应用</span><span class="bt" data-act="ialbum" data-k="' + m[0] + '">ALBUM 相册</span><span class="bt" data-act="ireset" data-k="' + m[0] + '">RESET 还原</span></div></div>';
      }).join("") + '</div><div class="em">更换图片后自动保存。还原可恢复主题默认图片。</div><div style="height:24px"></div>';
    }
    async function fillImgs() {
      await applyImgs();
      if (V.view !== "bg") return;
      const cs = P.getComputedStyle(D.documentElement);
      IMGS.forEach((m) => {
        const el = inEl.querySelector('[data-ik="' + m[0] + '"]');
        if (!el) return;
        const v = cs.getPropertyValue(m[1]).trim();
        if (v && v !== "none") el.style.backgroundImage = v;
      });
    }
    const nn = (i) => (i < 9 ? "0" : "") + (i + 1);
    const bookRow = (n, i, tag) => '<div class="it bo" data-act="book" data-n="' + esc(n) + '"><span class="n">' + nn(i) + '</span><div class="m"><div class="t">' + esc(n) + "</div></div>" + (tag ? '<span class="tg">' + tag + "</span>" : "") + '<span class="ch">›</span></div>';
    function bindHtml() {
      const b = wiBindings();
      const rows = [];
      [["char", "CHARACTER 角色"], ["persona", "PERSONA 人设"], ["chat", "CHAT 聊天"], ["global", "GLOBAL 全局"]].forEach((k) => (b[k[0]] || []).forEach((n) => rows.push(bookRow(n, rows.length, k[1]))));
      return rows.length ? '<div class="gl">IN USE 当前使用</div>' + rows.join("") : "";
    }
    function vBooks() {
      return '<div class="fr"><input class="ip" id="sb-bq" placeholder="Search entries 搜索条目（全部世界书）"><span class="bt k" data-act="bsearch">SEARCH 搜索</span></div><div id="sb-bind">' + bindHtml() + '</div><div class="gl">ALL BOOKS 全部世界书</div><div id="sb-all"><div class="em">Loading 读取中…</div></div><div style="height:24px"></div>';
    }
    async function fillAllBooks() {
      if (!V.allBooks) V.allBooks = await wiList();
      const bd = inEl.querySelector("#sb-bind");
      if (bd) bd.innerHTML = bindHtml();
      const el = inEl.querySelector("#sb-all");
      if (!el) return;
      el.innerHTML = V.allBooks.length ? V.allBooks.map((n, i) => bookRow(n, i)).join("") : '<div class="em">No lorebooks found 没有找到世界书</div>';
    }
    const dotTog = (act, on2, extra) => '<span class="dtp" data-act="' + act + '"' + (extra || "") + '><span class="d' + (on2 ? " on" : "") + '"></span></span>';
    function vBook() {
      return '<div class="fr"><input class="ip" id="sb-bf" placeholder="Filter entries 筛选条目"><span class="bt k" data-act="bstitch">STITCH 缝合</span></div><div class="cnt" id="sb-cnt"></div><div id="sb-ents"><div class="em">Loading 读取中…</div></div><div style="height:24px"></div>';
    }
    async function loadBook() {
      const d = await wiLoad(V.book);
      V.data = d;
      paintEnts();
    }
    const two = (n) => (n < 9 ? "0" : "") + (n + 1);
    function paintEnts() {
      const el = inEl.querySelector("#sb-ents");
      if (!el) return;
      if (!V.data) {
        el.innerHTML = '<div class="em">Could not open this book 无法打开此世界书</div>';
        return;
      }
      const f = (inEl.querySelector("#sb-bf") || {}).value || "";
      const fl = f.trim().toLowerCase();
      const all = entList(V.data);
      const list = all.map((e, i) => ({ e, i })).filter((x) => !fl || (entName(x.e) + " " + (x.e.key || []).join(" ") + " " + (x.e.content || "")).toLowerCase().indexOf(fl) >= 0);
      const cnt = inEl.querySelector("#sb-cnt");
      if (cnt) cnt.innerHTML = '<span class="cap">ENTRIES 条目 · ' + all.length + '</span><span class="cap">ON 开 ' + all.filter((x) => !x.disable).length + "</span>";
      el.innerHTML = list.length ? list.map((x) => {
        const e = x.e, u = e.uid;
        return '<div class="it" data-act="ent" data-u="' + u + '"><span class="n">' + two(x.i) + '</span><div class="m"><div class="t">' + esc(entName(e)) + '</div><div class="k">' + esc((e.key || []).slice(0, 3).join(", ") || " ") + "</div></div>" + (e.constant ? '<span class="al">ALWAYS 常开</span>' : "") + dotTog("etog", !e.disable, ' data-u="' + u + '"') + "</div>";
      }).join("") : '<div class="em">No entries 没有条目</div>';
    }
    function vEntry() {
      const e = V.data && V.data.entries && V.data.entries[V.uid];
      if (!e) return '<div class="em">Entry not found 找不到条目</div>';
      return '<div class="fr col"><input class="ip" id="sb-en" placeholder="Name 名称" value="' + esc(e.comment || "") + '"><input class="ip" id="sb-ek" placeholder="Keywords 关键词（逗号分隔）" value="' + esc((e.key || []).join(", ")) + '"><textarea class="ip" id="sb-ec" rows="14" placeholder="Content 内容" style="margin-top:8px">' + esc(e.content || "") + '</textarea></div><div class="rw"><div class="m"><b>Enabled</b><small>启用</small></div>' + tog("eon", !e.disable) + '</div><div class="fr"><span class="bt k" data-act="esave">SAVE 保存</span><span class="bt" data-act="back">CANCEL 取消</span></div><div style="height:24px"></div>';
    }
    function vSpick() {
      return '<div class="fr"><input class="ip" id="sb-pf" placeholder="Filter books 筛选世界书"></div><div id="sb-pl"><div class="em">Loading 读取中…</div></div>';
    }
    async function fillSpick() {
      if (!V.allBooks) V.allBooks = await wiList();
      paintSpick();
    }
    function paintSpick() {
      const el = inEl.querySelector("#sb-pl");
      if (!el) return;
      const f = ((inEl.querySelector("#sb-pf") || {}).value || "").trim().toLowerCase();
      const l = (V.allBooks || []).filter((n) => n !== V.book && (!f || n.toLowerCase().indexOf(f) >= 0));
      el.innerHTML = l.length ? l.map((n) => '<div class="rw" data-act="sbook" data-n="' + esc(n) + '"><div class="m"><b>' + esc(n) + '</b></div><span class="ch">›</span></div>').join("") : '<div class="em">No other lorebooks 没有其他世界书</div>';
    }
    function vSsel() {
      return '<div class="fr"><input class="ip" id="sb-sf" placeholder="Filter entries 筛选条目"><span class="bt" id="sb-sall" data-act="ssall">SELECT ALL 全选</span></div><div class="cnt" id="sb-scnt"></div><div id="sb-sents"></div><div style="height:12px"></div><div class="bar" id="sb-sbar"></div>';
    }
    function haveNames() {
      return new Set(entList(V.data || {}).map((e) => entName(e).trim().toLowerCase()));
    }
    function sFiltered() {
      const fl = ((inEl && inEl.querySelector("#sb-sf") || {}).value || "").trim().toLowerCase();
      return entList(V.srcData || {}).map((e, i) => ({ e, i })).filter((x) => !fl || (entName(x.e) + " " + (x.e.key || []).join(" ") + " " + (x.e.content || "")).toLowerCase().indexOf(fl) >= 0);
    }
    function paintSents() {
      const el = inEl.querySelector("#sb-sents");
      if (!el) return;
      const have = haveNames();
      const list = sFiltered();
      const all = entList(V.srcData || {});
      el.innerHTML = list.length ? list.map((x) => {
        const e = x.e, u = String(e.uid), dup = have.has(entName(e).trim().toLowerCase());
        return '<div class="it" data-act="sone" data-u="' + u + '"><span class="n">' + two(x.i) + '</span><div class="m"><div class="t">' + esc(entName(e)) + '</div><div class="k">' + esc((e.key || []).slice(0, 3).join(", ") || " ") + "</div></div>" + (dup ? '<span class="al">ALREADY 已有</span>' : "") + '<span class="dtp"><span class="d' + (V.sel.has(u) ? " on" : "") + '"></span></span></div>';
      }).join("") : '<div class="em">No entries 没有条目</div>';
      const c = inEl.querySelector("#sb-scnt");
      if (c) c.innerHTML = '<span class="cap">SELECTED 已选 ' + V.sel.size + '</span><span class="cap">ENTRIES 条目 · ' + all.length + "</span>";
      const b = inEl.querySelector("#sb-sbar");
      if (b) b.innerHTML = V.sel.size ? '<span class="bt k" data-act="sdo">STITCH 缝入 ' + V.sel.size + " → " + esc(V.book) + "</span>" : '<span class="lk">STITCH 缝入</span>';
      const sa = inEl.querySelector("#sb-sall");
      if (sa) sa.textContent = V.sel.size ? "CLEAR 清除" : "SELECT ALL 全选";
    }
    async function stitchDo() {
      const src = V.srcData;
      if (!src || !V.sel.size) return;
      const td = await wiLoad(V.book);
      if (!td) {
        toast("Could not open 无法打开 " + V.book);
        return;
      }
      td.entries = td.entries || {};
      const ks = Object.keys(td.entries).map(Number).filter((n2) => !isNaN(n2));
      let u = ks.length ? Math.max.apply(null, ks) + 1 : 0, n = 0;
      entList(src).forEach((e) => {
        if (!V.sel.has(String(e.uid))) return;
        const cp = JSON.parse(JSON.stringify(e));
        cp.uid = u;
        cp.disable = true;
        if (cp.displayIndex != null) cp.displayIndex = u;
        td.entries[u] = cp;
        u++;
        n++;
      });
      try {
        await wiSave(V.book, td);
        V.cache.delete(V.book);
        V.data = td;
        toast(n + " stitched 已缝入 · off 默认关闭");
        V.sel.clear();
        V.stack.pop();
        V.view = V.stack.pop() || "book";
        V.anim = "ab";
        render();
      } catch (e) {
        console.warn("[sb] stitch", e);
        toast("Could not save 保存失败 " + V.book);
      }
    }
    async function searchBooks() {
      const q = (inEl.querySelector("#sb-bq") || {}).value || V.q;
      V.q = String(q || "").trim();
      if (!V.q) {
        toast("Type a keyword first 请先输入关键词");
        return;
      }
      go("bsearch");
    }
    async function runBookSearch() {
      const el = inEl.querySelector("#sb-bsr");
      if (!el) return;
      if (!V.allBooks) V.allBooks = await wiList();
      const ql = V.q.toLowerCase();
      let found = 0;
      const out = [];
      const names = V.allBooks.slice();
      const tick = () => {
        el.innerHTML = '<div class="em">Searching 搜索中 ' + names.length + " books…  " + found + " found 已找到</div>" + out.join("");
      };
      tick();
      for (let i = 0; i < names.length && found < 80; i += 4) {
        const part = await Promise.all(names.slice(i, i + 4).map(async (n) => {
          if (!V.cache.has(n)) {
            const d = await wiLoad(n);
            if (d) V.cache.set(n, d);
          }
          return [n, V.cache.get(n)];
        }));
        part.forEach(([n, d]) => {
          if (!d) return;
          entList(d).forEach((e) => {
            if (found >= 80) return;
            const hay = entName(e) + "\n" + (e.key || []).join(" ") + "\n" + (e.content || "");
            const at = hay.toLowerCase().indexOf(ql);
            if (at < 0) return;
            const t = plain(e.content || "");
            const ci = t.toLowerCase().indexOf(ql);
            const sn = ci >= 0 ? t.slice(Math.max(0, ci - 14), ci + V.q.length + 26) : plain((e.key || []).join(", "));
            found++;
            out.push('<div class="rs" data-act="bopen" data-n="' + esc(n) + '" data-u="' + e.uid + '"><b>' + esc(entName(e)) + ' <span style="color:var(--soft);font-weight:400">· ' + esc(n) + "</span></b>" + esc(sn) + "</div>");
          });
        });
        if (V.view !== "bsearch") return;
        tick();
      }
      if (V.view === "bsearch") el.innerHTML = '<div class="em">' + found + " found 已找到，共搜索 " + names.length + " books" + (found >= 80 ? " (showing the first 80)" : "") + "</div>" + out.join("");
    }
    function rgxRows() {
      const arr = rgxScripts(V.scope);
      const f = ((inEl && inEl.querySelector("#sb-rf") || {}).value || "").trim().toLowerCase();
      const rows = arr.map((s, i) => ({ s, i })).filter((x) => !f || String(x.s.scriptName || "").toLowerCase().indexOf(f) >= 0).map((x) => '<div class="rw"><div class="m"><b>' + esc(x.s.scriptName || "(unnamed)") + "</b><small>" + esc(rgxMeta(x.s)) + "</small></div>" + dotTog("rtog", !x.s.disabled, ' data-i="' + x.i + '"') + "</div>").join("");
      return rows || '<div class="em">' + (V.scope === "char" ? "This character has no scoped regex 此角色没有专属正则" : "No regex scripts 没有正则") + "</div>";
    }
    function vRegex() {
      const arr = rgxScripts(V.scope);
      const on2 = arr.filter((s) => !s.disabled).length;
      return '<div class="fr"><input class="ip" id="sb-rf" placeholder="Search regex 搜索正则"><span id="sb-rc" class="zh" style="white-space:nowrap">' + on2 + " of " + arr.length + ' on 已开</span></div><div class="tabs"><span class="' + (V.scope === "global" ? "on" : "") + '" data-act="rscope" data-v="global">GLOBAL 全局</span><span class="' + (V.scope === "char" ? "on" : "") + '" data-act="rscope" data-v="char">CHARACTER 角色</span></div><div id="sb-rl">' + rgxRows() + '</div><div class="em">改动立即保存，关闭侧栏后应用到聊天。Saved at once, applied when you close this panel.</div>';
    }
    function render() {
      if (!inEl) return;
      const v = V.view;
      layout();
      if (v !== "bg") V.io = "";
      let html = "";
      switch (v) {
        case "home":
          html = vHome();
          break;
        case "others":
        case "files":
        case "chats":
          html = vChats();
          break;
        case "look":
          html = vLook();
          break;
        case "floors":
          html = vFloors();
          break;
        case "persona":
          html = vPersona();
          loadPav(() => {
            if (V.open && V.view === "persona") rerender();
          });
          break;
        case "bg":
          html = vBg();
          break;
        case "priv":
          html = vPriv();
          break;
        case "books":
          html = vBooks();
          break;
        case "book":
          html = vBook();
          break;
        case "entry":
          html = vEntry();
          break;
        case "spick":
          html = vSpick();
          break;
        case "ssel":
          html = vSsel();
          break;
        case "bsearch":
          html = '<div id="sb-bsr"></div>';
          break;
        case "regex":
          html = vRegex();
          break;
      }
      inEl.innerHTML = head(v) + html;
      inEl.scrollTop = V.sc[v] || 0;
      if (V.anim) {
        try {
          inEl.classList.remove("af");
          inEl.classList.remove("ab");
          void inEl.offsetWidth;
          inEl.classList.add(V.anim);
        } catch (e) {
        }
        V.anim = "";
      }
      if (v === "home") fillHome();
      if (v === "floors") paintRes();
      if (v === "persona") {
        const img = inEl.querySelector(".hero-original");
        if (img) {
          img.onerror = () => img.remove();
          if (img.complete && !img.naturalWidth) img.remove();
        }
      }
      if (v === "bg") fillImgs();
      if (v === "books") fillAllBooks();
      if (v === "book") loadBook();
      if (v === "spick") fillSpick();
      if (v === "ssel") paintSents();
      if (v === "bsearch") runBookSearch();
    }
    function rerender() {
      const t = inEl.scrollTop;
      render();
      inEl.scrollTop = t;
    }
    const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
    function applySchemeObj(s) {
      ["fs", "lh", "ls", "ps", "side", "indent", "mode", "glass", "gblur", "gshade", "gtext", "native", "font"].forEach((k) => {
        S[k] = s[k] === void 0 ? DEF[k] : s[k];
      });
      if (s.bg && S.favs.some((f) => f.id === s.bg)) S.bg = s.bg;
      else if (!s.bg) S.bg = null;
      saveS();
      applyAppearance();
    }
    async function onClick(ev) {
      const t = ev.target.closest("[data-act]");
      if (!t || !root.contains(t)) {
        if (ev.target.classList && ev.target.classList.contains("ov")) closeDrawer();
        return;
      }
      const a = t.getAttribute("data-act"), ds = t.dataset;
      if (a.indexOf("g:") === 0) {
        go(a.slice(2));
        return;
      }
      switch (a) {
        case "hedit":
          V.edit = !V.edit;
          rerender();
          break;
        case "hmv": {
          const o = hs().order, i = o.indexOf(ds.id), j = i + +ds.d;
          if (i >= 0 && j >= 0 && j < o.length) {
            const t2 = o[i];
            o[i] = o[j];
            o[j] = t2;
            saveS();
            rerender();
          }
          break;
        }
        case "hhide":
          hs().hide[ds.id] = !hs().hide[ds.id];
          saveS();
          rerender();
          break;
        case "himg": {
          const k = ds.k;
          const f = await pickFile("image/*");
          if (!f) break;
          try {
            const b = await compress(f, k === "av" ? 400 : 900, 0.82);
            const id = k + String(Date.now());
            await idbPut("home:" + id, b);
            hs()[k] = { kind: "file", id };
            saveS();
            rerender();
          } catch (e) {
            console.warn("[sb] home img", e);
            toast("Could not read this image 无法读取图片");
          }
          break;
        }
        case "hclr":
          hs().av = null;
          hs().slot = null;
          saveS();
          rerender();
          break;
        case "hsrc": {
          V.q = V.hq || "";
          if (ds.w === "chat") go("floors");
          else {
            go("bsearch");
          }
          break;
        }
        case "retryfiles":
          loadHomeChats();
          break;
        case "charfiles":
          V.fileAvatar = HC.list[+ds.i]?.avatar;
          if (V.fileAvatar) go("files");
          break;
        case "copen":
          openChatItem(+ds.i);
          break;
        case "close":
          closeDrawer();
          break;
        case "back":
          back();
          break;
        case "st": {
          const k = ds.k, d = ST[k], dir = +ds.d;
          if (dir === 0) S[k] = null;
          else if (S[k] == null) S[k] = d.start;
          else S[k] = r2(clamp(S[k] + dir * d.step, d.min, d.max));
          saveS();
          applyAppearance();
          rerender();
          break;
        }
        case "indent":
          S.indent = !S.indent;
          saveS();
          applyAppearance();
          rerender();
          break;
        case "form":
          if (ds.v === "glass") S.glass = true;
          else {
            S.glass = false;
            S.mode = ds.v;
          }
          saveS();
          applyAppearance();
          dnSync();
          rerender();
          break;
        case "auto":
          S.mode = S.mode === "auto" ? resMode() : "auto";
          saveS();
          applyAppearance();
          dnSync();
          rerender();
          break;
        case "mode":
          S.mode = ds.v;
          saveS();
          applyAppearance();
          rerender();
          break;
        case "gblur":
          S.gblur = +ds.v;
          saveS();
          applyAppearance();
          rerender();
          break;
        case "gshade":
          S.gshade = Math.max(0, Math.min(80, (S.gshade == null ? 35 : S.gshade) + 5 * (+ds.d || 0)));
          saveS();
          applyAppearance();
          rerender();
          break;
        case "gtext":
          S.gtext = ds.v;
          saveS();
          applyAppearance();
          rerender();
          break;
        case "glass":
          S.glass = !S.glass;
          saveS();
          applyAppearance();
          rerender();
          break;
        case "fapply": {
          const u = ((inEl.querySelector("#sb-furl") || {}).value || "").trim();
          const fam = ((inEl.querySelector("#sb-ffam") || {}).value || "").trim();
          if (!u) {
            toast("Paste a font link first 请先粘贴字体链接");
            break;
          }
          if (/\.css(\?|#|$)/i.test(u) || /fonts\.googleapis|fontsapi|\/css\d?\?/i.test(u)) {
            if (!fam) {
              toast("Add the font name 请填写字体名");
              break;
            }
            S.font = { kind: "css", src: u, family: fam };
          } else S.font = { kind: "url", src: u, name: u.split("/").pop().split("?")[0] || "Custom font" };
          saveS();
          applyAppearance();
          rerender();
          toast("Font applied 字体已应用");
          break;
        }
        case "ffile": {
          const f = await pickFile(".ttf,.otf,.woff,.woff2,font/*");
          if (!f) break;
          try {
            const id = String(Date.now());
            await idbPut("font:" + id, f);
            S.font = { kind: "file", id, name: f.name };
            saveS();
            applyAppearance();
            rerender();
            toast("Font imported 字体已导入");
          } catch (e) {
            console.warn("[sb] font file", e);
            toast("Could not store this font 无法保存字体");
          }
          break;
        }
        case "freset":
          S.font = null;
          saveS();
          applyAppearance();
          rerender();
          break;
        case "ssave": {
          const n = ((inEl.querySelector("#sb-sname") || {}).value || "").trim();
          if (!n) {
            toast("Name the scheme first 请先写方案名");
            break;
          }
          const s = { n, fs: S.fs, lh: S.lh, ls: S.ls, ps: S.ps, side: S.side, indent: S.indent, mode: S.mode, glass: S.glass, native: S.native, font: S.font, bg: null };
          const i = S.schemes.findIndex((x) => x.n === n);
          if (i >= 0) S.schemes[i] = s;
          else S.schemes.push(s);
          saveS();
          rerender();
          toast("Scheme saved 方案已保存");
          break;
        }
        case "sapply": {
          const s = S.schemes[+ds.i];
          if (s) {
            applySchemeObj(s);
            rerender();
            toast("Applied 已应用");
          }
          break;
        }
        case "sdel":
          S.schemes.splice(+ds.i, 1);
          saveS();
          rerender();
          break;
        case "jgo":
          jumpTo((inEl.querySelector("#sb-jump") || {}).value);
          break;
        case "jfirst":
          jumpTo(0);
          break;
        case "jlast":
          jumpTo(Math.max(0, getChat().length - 1));
          break;
        case "jcur":
          jumpTo(curFloor());
          break;
        case "mjump":
          jumpTo(ds.f);
          break;
        case "madd": {
          const f = curFloor();
          if (f < 0) {
            toast("Open a chat first 请先打开聊天");
            break;
          }
          const note = ((inEl.querySelector("#sb-note") || {}).value || "").trim();
          const k = chatKey();
          const arr = S.marks[k] || (S.marks[k] = []);
          const m = getChat()[f];
          const sn = plain(m && m.mes).slice(0, 36);
          const i = arr.findIndex((x) => x.f === f);
          const o = { f, note, sn, t: Date.now() };
          if (i >= 0) arr[i] = o;
          else arr.push(o);
          saveS();
          const el = inEl.querySelector("#sb-marks");
          if (el) el.innerHTML = marksHtml();
          toast("Bookmarked floor 已加书签 " + f);
          break;
        }
        case "mdel": {
          ev.stopPropagation();
          const k = chatKey();
          S.marks[k] = (S.marks[k] || []).filter((x) => x.f !== +ds.f);
          saveS();
          const el = inEl.querySelector("#sb-marks");
          if (el) el.innerHTML = marksHtml();
          break;
        }
        case "pset":
          if (personaList().some((x) => x.av === ds.a && x.cur)) break;
          setPersona(ds.a, ds.n);
          setTimeout(() => {
            if (V.view === "persona") rerender();
          }, 500);
          toast("Persona 人设: " + ds.n);
          break;
        case "thide":
          hs().thide[ds.id] = !hs().thide[ds.id];
          saveS();
          rerender();
          break;
        case "ptog":
          S.priv[ds.k] = !S.priv[ds.k];
          saveS();
          applyPriv();
          rerender();
          break;
        case "pall": {
          const v = !PRIV_ROWS.every((r) => S.priv[r[0]]);
          PRIV_ROWS.forEach((r) => {
            S.priv[r[0]] = v;
          });
          saveS();
          applyPriv();
          rerender();
          break;
        }
        case "plvl":
          S.priv.lvl = +ds.v;
          saveS();
          applyPriv();
          rerender();
          break;
        case "padd": {
          const w = ((inEl.querySelector("#sb-pw") || {}).value || "").trim();
          if (!w) break;
          if (S.priv.words.indexOf(w) < 0) S.priv.words.push(w);
          saveS();
          applyPriv();
          rerender();
          break;
        }
        case "pdel":
          S.priv.words.splice(+ds.i, 1);
          saveS();
          applyPriv();
          rerender();
          break;
        case "nat":
          S.native = !S.native;
          saveS();
          applyAppearance();
          rerender();
          break;
        case "iopen":
          V.io = V.io === ds.k ? "" : ds.k;
          rerender();
          break;
        case "iapply": {
          const u = ((inEl.querySelector("#sb-iu") || {}).value || "").trim();
          if (!/^https?:\/\//i.test(u) && !/^data:image\//i.test(u)) {
            toast("Paste an image link 请粘贴图片链接");
            break;
          }
          S.imgs[ds.k] = { kind: "url", src: u };
          saveS();
          await applyImgs();
          rerender();
          toast("Applied 已应用");
          break;
        }
        case "ialbum": {
          const f = await pickFile("image/*");
          if (!f) break;
          try {
            const b = await compress(f, ds.k === "cover" ? 1200 : 600, 0.86, "image/jpeg");
            const id = ds.k + String(Date.now());
            await idbPut("img:" + id, b);
            const old = S.imgs[ds.k];
            if (old && old.kind === "file") {
              try {
                await idbDel("img:" + old.id);
                urlCache.delete("img:" + old.id);
              } catch (e) {
              }
            }
            S.imgs[ds.k] = { kind: "file", id };
            saveS();
            await applyImgs();
            rerender();
            toast("Applied 已应用");
          } catch (e) {
            console.warn("[sb] img file", e);
            toast("Could not read this image 无法读取图片");
          }
          break;
        }
        case "ireset": {
          const o = S.imgs[ds.k];
          delete S.imgs[ds.k];
          if (o && o.kind === "file") {
            try {
              await idbDel("img:" + o.id);
              urlCache.delete("img:" + o.id);
            } catch (e) {
            }
          }
          saveS();
          await applyImgs();
          rerender();
          break;
        }
        case "book":
          V.book = ds.n;
          V.data = null;
          V.sel = new Set();
          go("book");
          break;
        case "bsearch":
          searchBooks();
          break;
        case "bopen":
          V.book = ds.n;
          V.uid = ds.u;
          V.data = V.cache.get(ds.n) || await wiLoad(ds.n);
          go("entry", true);
          break;
        case "ent":
          V.uid = ds.u;
          go("entry");
          break;
        case "etog": {
          ev.stopPropagation();
          const e = V.data && V.data.entries[ds.u];
          if (!e) break;
          e.disable = !e.disable;
          try {
            await wiSave(V.book, V.data);
            V.cache.delete(V.book);
          } catch (er) {
            e.disable = !e.disable;
            toast("Could not save 保存失败");
          }
          paintEnts();
          break;
        }
        case "eon": {
          const e = V.data.entries[V.uid];
          if (e) {
            e.disable = !e.disable;
            t.classList.toggle("on", !e.disable);
          }
          break;
        }
        case "esave": {
          const e = V.data && V.data.entries[V.uid];
          if (!e) break;
          e.comment = (inEl.querySelector("#sb-en") || {}).value || "";
          e.key = splitKeys((inEl.querySelector("#sb-ek") || {}).value);
          e.content = (inEl.querySelector("#sb-ec") || {}).value || "";
          try {
            await wiSave(V.book, V.data);
            V.cache.delete(V.book);
            toast("Saved 已保存");
            back();
          } catch (er) {
            console.warn("[sb] entry save", er);
            toast("Could not save 保存失败");
          }
          break;
        }
        case "bstitch":
          go("spick");
          break;
        case "sbook": {
          const d = V.cache.get(ds.n) || await wiLoad(ds.n);
          if (!d) {
            toast("Could not open 无法打开 " + ds.n);
            break;
          }
          V.cache.set(ds.n, d);
          V.src = ds.n;
          V.srcData = d;
          V.sel = new Set();
          go("ssel");
          break;
        }
        case "sone": {
          const u = String(ds.u);
          if (V.sel.has(u)) V.sel.delete(u);
          else V.sel.add(u);
          paintSents();
          break;
        }
        case "ssall": {
          if (V.sel.size) V.sel.clear();
          else {
            const have = haveNames();
            sFiltered().forEach((x) => {
              if (!have.has(entName(x.e).trim().toLowerCase())) V.sel.add(String(x.e.uid));
            });
          }
          paintSents();
          break;
        }
        case "sdo":
          stitchDo();
          break;
        case "rscope":
          V.scope = ds.v;
          rerender();
          break;
        case "rtog": {
          const arr = rgxScripts(V.scope);
          const s = arr[+ds.i];
          if (!s) break;
          s.disabled = !s.disabled;
          try {
            await rgxSave(V.scope);
            V.dirty = true;
          } catch (er) {
            s.disabled = !s.disabled;
            toast("Could not save 保存失败");
          }
          {
            const el = inEl.querySelector("#sb-rl");
            if (el) el.innerHTML = rgxRows();
            const rc = inEl.querySelector("#sb-rc");
            if (rc) rc.textContent = arr.filter((x) => !x.disabled).length + " of " + arr.length + " on";
          }
          break;
        }
        case "swg":
          S.group = S.group === false;
          saveS();
          wcRebuild();
          rerender();
          break;
      }
    }
    function onInput(ev) {
      const id = ev.target && ev.target.id;
      if (id === "hm-name") {
        hs().name = ev.target.value;
        saveS();
        return;
      }
      if (id === "hm-sig") {
        hs().sig = ev.target.value;
        saveS();
        return;
      }
      if (id === "hm-q1") {
        hs().q1 = ev.target.value;
        saveS();
        return;
      }
      if (id === "hm-q2") {
        hs().q2 = ev.target.value;
        saveS();
        return;
      }
      if (id === "hm-avu" || id === "hm-slu") {
        const k = id === "hm-avu" ? "av" : "slot";
        const u = ev.target.value.trim();
        hs()[k] = /^https?:\/\//i.test(u) ? { kind: "url", src: u } : hs()[k] && hs()[k].kind === "file" ? hs()[k] : null;
        saveS();
        const el = inEl.querySelector('[data-hi="' + k + '"]');
        if (el && hs()[k] && hs()[k].kind === "url") {
          el.style.backgroundImage = 'url("' + hs()[k].src + '")';
        }
        return;
      }
      if (id === "sb-q") {
        V.q = ev.target.value;
        clearTimeout(onInput.t);
        onInput.t = setTimeout(paintRes, 220);
      } else if (id === "sb-bf") paintEnts();
      else if (id === "sb-pf") paintSpick();
      else if (id === "sb-sf") paintSents();
      else if (id === "sb-rf") {
        const el = inEl.querySelector("#sb-rl");
        if (el) el.innerHTML = rgxRows();
      }
    }
    let entry = null, haze = null;
    let phoneNode = null, phoneObserver = null;
    function phoneVisible() {
      const host = D.getElementById("xsj-root");
      return !!(host && (host.shadowRoot || host).querySelector(".xsj-phone.show"));
    }
    function syncPhone() {
      if (!awake || !entry) return;
      const host = D.getElementById("xsj-root");
      const node = host && (host.shadowRoot || host).querySelector(".xsj-phone");
      if (phoneNode !== node) {
        if (phoneObserver) phoneObserver.disconnect();
        phoneNode = node;
        if (node) {
          phoneObserver = new P.MutationObserver(syncPhone);
          phoneObserver.observe(node, { attributes: true, attributeFilter: ["class"] });
        }
      }
      const covered = !!node && node.classList.contains("show");
      D.documentElement.toggleAttribute("data-sb-phone-open", covered);
      if (covered && V.open) closeDrawer();
    }
    function mountStatus() {
      const holder = D.getElementById("top-settings-holder");
      if (!holder) return;
      haze = D.createElement("div");
      haze.id = "sb-haze";
      haze.setAttribute("aria-hidden", "true");
      D.body.appendChild(haze);
      entry = D.createElement("button");
      entry.type = "button";
      entry.id = "sb-online-entry";
      entry.setAttribute("aria-label", "Online now · 打开侧栏");
      holder.appendChild(entry);
      syncPhone();
      on(entry, "click", (ev) => {
        if (!awake || V.open || phoneVisible() || !entry || !entry.isConnected || !themeOn()) return;
        if (D.querySelector(".drawer-icon.openIcon,dialog[open],.xsj-phone.show") || D.fullscreenElement) return;
        const r = entry.getBoundingClientRect();
        if (!r.width || !r.height || D.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) !== entry) return;
        ev.preventDefault();
        ev.stopPropagation();
        openDrawer();
      });
    }
    let sw0 = null, vpOld = null;
    function build() {
      try {
        const mv = D.querySelector("meta[name=viewport]");
        if (mv && !/maximum-scale/i.test(mv.content || "")) {
          vpOld = mv.content;
          mv.content = vpOld + ", maximum-scale=1";
        }
      } catch (e) {
      }
      const st = D.createElement("style");
      st.id = "sb-css";
      st.textContent = CSS;
      D.head.appendChild(st);
      const sn = D.createElement("style");
      sn.id = "sb-night";
      const panels = NIGHT_CSS.slice(NIGHT_CSS.indexOf("html[data-sb-mode=night] body .drawer-content"), NIGHT_CSS.indexOf("html[data-sb-mode=night] .mes_text q{")).replaceAll("html[data-sb-mode=night]", "html[data-sb-glass=on][data-sb-gt=light][data-sb-mode]:root").replaceAll("background-color:#121214", "background-color:rgba(19,20,24,.82)");
      sn.textContent = NIGHT_CSS + "\n" + panels;
      D.head.appendChild(sn);
      root = D.createElement("div");
      root.id = "sb-root";
      root.innerHTML = '<div class="ov"></div><div class="dr"><div class="in"></div><div class="toast"></div></div>';
      D.documentElement.appendChild(root);
      inEl = root.querySelector(".in");
      toastEl = root.querySelector(".toast");
      on(root, "click", onClick);
      on(root, "input", onInput);
      on(root, "touchstart", (e) => {
        const t = e.touches[0];
        sw0 = { x: t.clientX, y: t.clientY };
      }, { passive: true });
      on(root, "touchend", (e) => {
        if (!sw0) return;
        const t = e.changedTouches[0];
        if (t.clientX - sw0.x < -70 && Math.abs(t.clientY - sw0.y) < 45) closeDrawer();
        sw0 = null;
      }, { passive: true });
      mountStatus();
      on(P, "resize", () => {
        if (V.open) layout();
      });
      if (P.visualViewport) on(P.visualViewport, "resize", () => {
        if (V.open) layout();
      });
      on(D, "scroll", (e) => {
        if (e.target && e.target.id === "chat") tbSoon();
      }, true);
    }
    const evOff = [];
    function hookEvents() {
      const c = ctx();
      if (!c.eventSource) return false;
      const T = c.eventTypes || c.event_types || {};
      const sub = (name, fn) => {
        if (!name) return;
        c.eventSource.on(name, fn);
        evOff.push([name, fn]);
      };
      sub(T.CHAT_CHANGED, () => {
        HC.loaded = false;
        if (["files", "others", "chats"].includes(V.view)) {
          V.view = "home";
          V.stack = [];
        }
        if (V.open) {
          V.dirty = false;
          closeDrawer();
        }
        lastTB = "";
        setTimeout(() => {
          wcScan();
          tbSoon();
        }, 150);
      });
      ["MESSAGE_RECEIVED", "MESSAGE_SENT", "MESSAGE_UPDATED", "MESSAGE_DELETED", "MESSAGE_SWIPED", "CHARACTER_MESSAGE_RENDERED", "USER_MESSAGE_RENDERED", "GENERATION_ENDED", "GENERATION_STOPPED"].forEach((k) => sub(T[k], () => tbSoon()));
      return true;
    }
    const PRIV_ROWS = [["name", "Name", "姓名与自定义关键词"], ["msg", "My messages", "本人消息全文打码"], ["desc", "Persona text", "人设描述"], ["avatar", "Avatar", "头像"]];
    function autoWords() {
      const out = new Set();
      const names = [];
      try {
        const c = personaList().find((x) => x.cur);
        if (c) names.push(c.name);
      } catch (e) {
      }
      try {
        const n1 = ctx().name1;
        if (n1) names.push(n1);
      } catch (e) {
      }
      names.forEach((nm) => {
        nm = String(nm || "").trim();
        if (!nm || /[{}]/.test(nm)) return;
        out.add(nm);
        if (/^[\u4e00-\u9fff]{3,4}$/.test(nm)) {
          out.add(nm.slice(1));
          if (nm.length === 4) out.add(nm.slice(2));
        } else nm.split(/\s+/).forEach((t) => {
          if (t.length >= 2) out.add(t);
        });
      });
      return Array.from(out);
    }
    function privWords() {
      if (!S.priv.name) return [];
      const set = new Set(autoWords());
      (S.priv.words || []).forEach((w) => {
        w = String(w).trim();
        if (w) set.add(w);
      });
      return Array.from(set).sort((a, b) => b.length - a.length);
    }
    function vPriv() {
      const p = S.priv, all = PRIV_ROWS.every((r) => p[r[0]]);
      const aw = autoWords();
      return '<div class="gl" style="padding-top:8px">QUICK 快捷</div><div class="rw"><div class="m"><b>Mask all</b><small>一键全开 · 截图前点一下</small></div>' + dotTog("pall", all) + '</div><div class="gl">WHAT TO MASK 打码内容</div>' + PRIV_ROWS.map((r) => '<div class="rw"><div class="m"><b>' + r[1] + "</b><small>" + r[2] + "</small></div>" + dotTog("ptog", p[r[0]], ' data-k="' + r[0] + '"') + "</div>").join("") + '<div class="gl">STRENGTH 强度</div><div class="rw"><div class="m"><b>Blur</b><small>模糊程度</small></div><div class="seg"><span class="' + (p.lvl === 1 ? "on" : "") + '" data-act="plvl" data-v="1">LIGHT 轻</span><span class="' + (p.lvl === 2 ? "on" : "") + '" data-act="plvl" data-v="2">MID 中</span><span class="' + (p.lvl === 3 ? "on" : "") + '" data-act="plvl" data-v="3">HEAVY 重</span></div></div><div class="gl">WORDS 打码词表</div><div class="au">AUTO 自动 · ' + (aw.length ? esc(aw.join(" ")) : "none 暂无") + '</div><div class="chs">' + (p.words.length ? p.words.map((w, i) => '<span class="chp">' + esc(w) + '<i data-act="pdel" data-i="' + i + '">×</i></span>').join("") : "") + '</div><div class="fr"><input class="ip" id="sb-pw" placeholder="Add a word 添加词（昵称、小名）"><span class="bt k" data-act="padd">ADD 添加</span></div><div style="height:24px"></div>';
    }
    function applyPriv() {
      const r = D.documentElement, p = S.priv;
      [["pm", "name"], ["pg", "msg"], ["pd", "desc"], ["pa", "avatar"]].forEach((a) => {
        if (p[a[1]]) r.setAttribute("data-sb-" + a[0], "1");
        else r.removeAttribute("data-sb-" + a[0]);
      });
      r.setAttribute("data-sb-pl", String(p.lvl || 2));
      privScan();
    }
    let pwSig = "";
    const reEsc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    function privUnwrap() {
      D.querySelectorAll(".sb-pw").forEach((sp) => sp.replaceWith(D.createTextNode(sp.textContent)));
      D.querySelectorAll("[data-sb-ps]").forEach((e) => {
        e.removeAttribute("data-sb-ps");
        try {
          e.normalize();
        } catch (x) {
        }
      });
    }
    function generating() {
      try {
        const b = D.getElementById("mes_stop");
        return !!(b && b.offsetParent !== null && P.getComputedStyle(b).display !== "none");
      } catch (e) {
        return false;
      }
    }
    function privScan() {
      const words = privWords(), sig = words.join("");
      if (!words.length) {
        if (pwSig) {
          privUnwrap();
          pwSig = "";
        }
        return;
      }
      if (generating()) return;
      if (sig !== pwSig) {
        privUnwrap();
        pwSig = sig;
      }
      const re = new RegExp(words.map(reEsc).join("|"), "g");
      D.querySelectorAll("#chat .mes .mes_text").forEach((el) => {
        const t = el.textContent || "", key = t.length + ":" + t.slice(0, 8) + t.slice(-8);
        if (el.getAttribute("data-sb-ps") === key) return;
        const nodes = [], tw = D.createTreeWalker(el, 4, null);
        let n;
        while (n = tw.nextNode()) {
          if (!(n.parentNode && n.parentNode.closest && n.parentNode.closest(".sb-pw,script,style"))) nodes.push(n);
        }
        nodes.forEach((nd) => {
          const txt = nd.nodeValue;
          re.lastIndex = 0;
          if (!re.test(txt)) return;
          re.lastIndex = 0;
          const fr = D.createDocumentFragment();
          let last = 0, m;
          while (m = re.exec(txt)) {
            if (m.index > last) fr.appendChild(D.createTextNode(txt.slice(last, m.index)));
            const sp = D.createElement("span");
            sp.className = "sb-pw";
            sp.textContent = m[0];
            fr.appendChild(sp);
            last = m.index + m[0].length;
            if (m[0].length === 0) re.lastIndex++;
          }
          if (last < txt.length) fr.appendChild(D.createTextNode(txt.slice(last)));
          nd.parentNode.replaceChild(fr, nd);
        });
        el.setAttribute("data-sb-ps", key);
      });
    }
    function dnSync() {
      syncPhone();
      try {
        try {
          const ch = D.getElementById("chat"), tbr = D.getElementById("top-bar");
          if (ch && tbr) {
            const cr = ch.getBoundingClientRect(), bb = tbr.getBoundingClientRect().bottom, rt = D.documentElement;
            if (cr.height > 0) {
              const m1 = Math.max(0, Math.round(bb - cr.top - 4));
              rt.style.setProperty("--sb-m1", m1 + "px");
              rt.style.setProperty("--sb-m2", m1 + 40 + "px");
              rt.setAttribute("data-sb-fade", "on");
            }
          }
        } catch (x) {
        }
      } catch (e) {
      }
    }
    const BM_SVG = '<svg viewBox="0 0 24 24"><path d="M6 3.5h12v17l-6-4.5-6 4.5z"/></svg>';
    function bmScan() {
      try {
        const marks = S.marks[chatKey()] || [];
        D.querySelectorAll('#chat .mes[is_user="false"]').forEach((m) => {
          const w = m.querySelector(".mesAvatarWrapper");
          if (!w) return;
          let b = w.querySelector(".sb-bm");
          if (!b) {
            b = D.createElement("span");
            b.className = "sb-bm";
            b.innerHTML = BM_SVG;
            w.appendChild(b);
          }
          const f = parseInt(m.getAttribute("mesid"), 10);
          const on_ = marks.some((x) => x.f === f);
          if (b.classList.contains("on") !== on_) b.classList.toggle("on", on_);
        });
      } catch (e) {
      }
    }
    function onBmClick(ev) {
      const b = ev.target && ev.target.closest && ev.target.closest(".sb-bm");
      if (!b) return;
      ev.preventDefault();
      ev.stopPropagation();
      ev.stopImmediatePropagation();
      const m = b.closest(".mes");
      const f = m ? parseInt(m.getAttribute("mesid"), 10) : NaN;
      if (isNaN(f)) return;
      const k = chatKey();
      const arr = S.marks[k] || (S.marks[k] = []);
      const i = arr.findIndex((x) => x.f === f);
      if (i >= 0) {
        arr.splice(i, 1);
        toast("Removed 已取消书签 " + f);
      } else {
        const c = getChat()[f];
        arr.push({ f, note: "", sn: plain(c && c.mes).slice(0, 36), t: Date.now() });
        toast("Bookmarked 已加书签 " + f);
      }
      saveS();
      bmScan();
      const el = inEl && inEl.querySelector("#sb-marks");
      if (el) el.innerHTML = marksHtml();
    }
    function sleep() {
      if (phoneObserver) phoneObserver.disconnect();
      phoneNode = phoneObserver = null;
      D.documentElement.removeAttribute("data-sb-phone-open");
      if (entry) entry.remove();
      if (haze) haze.remove();
      entry = haze = null;
      gbgRs = false;
      lastTB = "";
      sw0 = null;
      timers.forEach(clearInterval);
      timers.length = 0;
      listeners.forEach(([t, ev, fn, o]) => {
        try {
          t.removeEventListener(ev, fn, o);
        } catch (e) {
        }
      });
      listeners.length = 0;
      try {
        const c = ctx();
        evOff.forEach(([n, fn]) => c.eventSource.removeListener(n, fn));
      } catch (e) {
      }
      evOff.length = 0;
      if (wObserver) {
        wObserver.disconnect();
        wObserver = null;
      }
      ["sb-css", "sb-night", "sb-user-style", "sb-font-face", "sb-font-link"].forEach((id) => {
        const e = D.getElementById(id);
        if (e) e.remove();
      });
      if (root) {
        root.remove();
        root = null;
      }
      try {
        if (vpOld != null) {
          const mv = D.querySelector("meta[name=viewport]");
          if (mv) mv.content = vpOld;
          vpOld = null;
        }
      } catch (e) {
      }
      V.open = false;
      D.querySelectorAll(".welcomePanel[data-wc]").forEach(wcCleanup);
      D.querySelectorAll(".sb-bm").forEach((e) => e.remove());
      gbgOff();
      try {
        const tm = D.querySelector("meta[name=theme-color]");
        if (tm) {
          if (tm.hasAttribute("data-sb")) tm.remove();
          else if (tm.hasAttribute("data-sb-o")) {
            tm.content = tm.getAttribute("data-sb-o");
            tm.removeAttribute("data-sb-o");
          }
        }
      } catch (e) {
      }
      try {
        privUnwrap();
        pwSig = "";
        const r22 = D.documentElement;
        ["pm", "pg", "pd", "pa", "pl"].forEach((a) => r22.removeAttribute("data-sb-" + a));
      } catch (e) {
      }
      try {
        const r = D.documentElement;
        r.style.removeProperty("--tb-floor");
        r.style.removeProperty("--sb-bg-img");
        r.removeAttribute("data-sb-mode");
        r.removeAttribute("data-sb-glass");
        r.removeAttribute("data-sb-gt");
        r.style.removeProperty("--sb-gb");
        r.style.removeProperty("--sb-gtc");
        r.style.removeProperty("--sb-gts");
        r.style.removeProperty("--sb-m1");
        r.style.removeProperty("--sb-m2");
        r.removeAttribute("data-sb-fade");
        [].forEach((id) => {
          const e = D.getElementById(id);
          if (e) e.remove();
        });
        r.removeAttribute("data-sb-bg");
        r.removeAttribute("data-sb-native");
        r.style.removeProperty("--sb-native-img");
        IMGS.forEach((m) => r.style.removeProperty(m[1]));
      } catch (e) {
      }
    }
    let watch = null, awake = false;
    function themeOn() {
      try {
        return P.getComputedStyle(D.documentElement).getPropertyValue("--tb-status").trim() !== "";
      } catch (e) {
        return true;
      }
    }
    function wake() {
      awake = true;
      build();
      applyAppearance();
      updateTB();
      const ti = (f, ms) => timers.push(setInterval(() => {
        if (!D.hidden) f();
      }, ms));
      ti(updateTB, 1200);
      ti(syncNative, 1500);
      ti(bmScan, 1e3);
      ti(privScan, 1500);
      ti(dnSync, 1e3);
      dnSync();
      try {
        const mq = P.matchMedia("(prefers-color-scheme: dark)");
        const f = () => {
          if (S.mode === "auto") {
            applyAppearance();
            dnSync();
          }
        };
        if (mq.addEventListener) on(mq, "change", f);
      } catch (e) {
      }
      on(D, "click", onBmClick, true);
      if (!wcStart()) {
        let n = 0;
        const p = setInterval(() => {
          if (wcStart() || ++n > 60) clearInterval(p);
        }, 500);
        timers.push(p);
      }
      if (!hookEvents()) {
        let n = 0;
        const p = setInterval(() => {
          if (hookEvents() || ++n > 60) clearInterval(p);
        }, 500);
        timers.push(p);
      }
    }
    function check() {
      const on_ = themeOn();
      if (on_ && !awake) wake();
      else if (!on_ && awake) {
        awake = false;
        sleep();
      }
    }
    function teardown() {
      if (P.__sbTeardown !== teardown) return;
      if (watch) {
        clearInterval(watch);
        watch = null;
      }
      awake = false;
      sleep();
      if (P.__sbTeardown === teardown) P.__sbTeardown = null;
    }
    P.__sbTeardown = teardown;
    if (P.__SB_TEST) P.__sbTest = { V, S, render, go, onClick, onInput, jumpTo, stitch: stitchDo, searchChat, get inEl() {
      return inEl;
    }, get root() {
      return root;
    }, updateTB, wcBuild, rgxRows, applyAppearance, check, get awake() {
      return awake;
    } };
    check();
    watch = setInterval(check, 1500);
    window.addEventListener("pagehide", teardown);
    window.addEventListener("unload", teardown);
  })();
}
