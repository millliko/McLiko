import { ctx, settings, save, who, whoName, inChat, writing, stModule, toast } from "../core/st.js";
import { h, esc, kanji, plain, FLOWER } from "../core/ui.js";
import { sheetOnly, tall, openNative } from "../core/page.js";
import { v, I, bloom, petal, PETAL, SHAPES, place, mist } from "../core/decor.js";
import * as chats from "../core/chats.js";
import * as lore from "../core/lore.js";
import * as me from "../core/personas.js";
import * as faces from "../core/faces.js";
const isPlain = (mes, m) => mes.classList.contains("smallSysMes") || ["narrator", "help", "welcome", "slash_commands", "formatting", "hotkeys", "macros", "welcome_prompt", "assistant_note", "comment"].includes(m.extra?.type);
const DAY = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"], SEASON = ["冬", "冬", "春", "春", "春", "夏", "夏", "夏", "秋", "秋", "秋", "冬"];
const HI = "あなたに、ひとつ届きました";
const DROP = 'transform="rotate(180 12 6)" d="' + PETAL + '"';
const level = (w, n) => `<u style="width:${+(w * 0.82).toFixed(2)}px;height:${+(w * 1.2).toFixed(2)}px;--n:${n > 3 ? 100 : n * 23}%"${n > 4 ? ' class="hi"' : ""}></u>`;
const GROW = `<small>つぼみ</small>${[8.2, 9.4, 10.7, 11.9, 13.9].map((w, i) => bloom(w, i + 1)).join("<i></i>")}<small>満開</small><button class="mcliko-tg" data-m="mini" aria-label="小气泡 显示或收起"><svg width="14" height="13" viewBox="0 0 17 16" aria-hidden="true"><path class="bb" d="M8.500 1.200c4 0 7 2.400 7 5.800s-3 5.800-7 5.800c-.8 0-1.600-.1-2.300-.3L3 14.400l.5-3.200C2.200 10.100 1.500 8.700 1.500 7c0-3.400 3-5.800 7-5.800z"/><path class="pp" transform="translate(8.500 7) scale(.62) translate(-12 -6)" d="${PETAL}"/></svg></button>`;
const RAIN = `<small>しずく</small>${[7, 8, 9, 10, 11.5].map((w, i) => level(w, i + 1)).join("<i></i>")}<small>うるおい</small><button class="mcliko-sw" data-m="mini" aria-label="小气泡 显示或收起"><b>${petal(3, true)}</b></button>`;
const ring = (n) => `<span class="mcliko-ri"><svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9.300" stroke-width=".8" opacity=".19"/><circle cx="10" cy="10" r="9.300" stroke-width="1" stroke-dasharray="${n} 80"/></svg>${petal(4.4)}</span>`;
const DN = v(8, 2.4, I.down);
export async function start(scope, app) {
  const chatEl = document.getElementById("chat");
  const form = document.getElementById("send_form");
  if (!chatEl || !form) throw new Error("找不到聊天区");
  const persona = await stModule("/scripts/personas.js"), script = await stModule("/script.js");
  await Promise.all([lore.ready(), me.ready()]);
  const userAvatar = () => persona.user_avatar || "";
  const body = document.body, thumb = (t, f) => f ? ctx().getThumbnailUrl(t, f) : "";
  const char = () => ctx().groupId ? null : ctx().characters[ctx().characterId];
  for (const [k, x] of Object.entries(SHAPES)) document.documentElement.style.setProperty(k, x);
  scope.add(() => {
    for (const k in SHAPES) document.documentElement.style.removeProperty(k);
  });
  const sig = () => settings().signatures[who()] || "";
  const generating = () => body.dataset.generating === "true";
  let busy = generating(), failed = false;
  const fog = mist(scope, () => [char() ? "characters/" + encodeURIComponent(char().avatar) : "", userAvatar() ? "User Avatars/" + encodeURIComponent(userAvatar()) : ""]);
  const skin = () => {
    document.documentElement.classList.toggle("mcliko-wh", settings().skin === "white");
    fog();
  };
  scope.add(() => document.documentElement.classList.remove("mcliko-wh", "mcliko-on", "mcliko-root"));
  const mini = () => body.classList.toggle("mcliko-nomini", !settings().mini);
  scope.add(() => body.classList.remove("mcliko-chat", "mcliko-busy", "mcliko-nomini", "mcliko-native-top"));
  const sheld = document.getElementById("sheld"), root = document.documentElement;
  const loose = () => {
    body.classList.remove("mcliko-fit");
    root.style.removeProperty("--mcliko-h");
  };
  let whole = [0, 0], plan = 0;
  function fitH() {
    plan = 0;
    if (!sheld) return;
    if (!body.classList.contains("mcliko-chat")) return loose();
    const see = tall(), typing = document.activeElement?.matches?.("textarea,input,[contenteditable]");
    if (typing && whole[0] === innerWidth && see < whole[1] - 120) return;
    whole = [innerWidth, see];
    const at = chatEl.scrollTop, end = chatEl.scrollHeight - chatEl.clientHeight - at < 2;
    const had = body.classList.contains("mcliko-fit");
    if (had) loose();
    const r = sheld.getBoundingClientRect(), over = r.bottom - root.getBoundingClientRect().top - see;
    if (over > 0.5) {
      root.style.setProperty("--mcliko-h", r.height - over + "px");
      body.classList.add("mcliko-fit");
    }
    if (over > 0.5 || had) chatEl.scrollTop = end ? chatEl.scrollHeight : at;
  }
  const fitSoon = () => {
    plan ||= requestAnimationFrame(() => {
      if (!scope.closed) fitH();
    });
  };
  scope.add(() => {
    cancelAnimationFrame(plan);
    loose();
  });
  for (const e of ["resize", "orientationchange", "pageshow", "focusout"]) scope.on(window, e, () => {
    fitSoon();
    setTimeout(fitSoon, 350);
  });
  scope.on(document, "visibilitychange", fitSoon);
  scope.on(window.visualViewport, "resize", fitSoon);
  if (sheld) {
    const o = new ResizeObserver(fitSoon);
    o.observe(sheld);
    scope.add(() => o.disconnect());
  }
  const top = scope.el(h(`<div id="mcliko-top"><div class="a"><button data-t="back" aria-label="返回">${v(17, 1.7, I.back)}</button><div class="nn"><b></b></div><button data-t="chats" class="ct" aria-label="这个角色的其他对话"><u></u>${DN}</button><button data-t="user" class="nn y" aria-label="换人设"><b></b>${DN}</button><button data-t="book" class="ic" aria-label="世界书">${v(16, 1.5, I.book)}<u hidden></u></button><button data-t="more" class="ic" aria-label="聊天详情">${v(16, 1.6, I.two)}</button></div>
<div class="b"><div class="on"><b></b><span></span></div><div class="k" role="slider" tabindex="0" aria-label="跳到第几話" aria-valuemin="0"><i></i><b>${bloom(10)}<span></span></b></div><div class="al"></div><button data-t="skin" aria-label="磨砂或白底"><svg width="9" height="13" viewBox="9 1.700 6 8.600" aria-hidden="true"><path class="wo" ${DROP}/><path class="wf" transform="rotate(180 12 6)" d="M12 9.500c-2.600-2.600-2.600-7 0-7z"/></svg></button></div></div>`));
  body.append(top);
  const T = (s) => top.querySelector(s), put = (e, t) => {
    if (e.textContent !== t) e.textContent = t;
  };
  const offline = () => failed || ctx().onlineStatus === "no_connection" || navigator.onLine === false;
  function drawTop() {
    if (!inChat()) return;
    const c = ctx();
    put(T(".nn b"), whoName());
    put(T(".y b"), c.name1 || "");
    T(".on").classList.toggle("off", !busy && offline());
    put(T(".on b"), busy ? "入力中" : offline() ? "オフライン" : "オンライン");
    const last = c.chat.findLast((m) => !m.is_user && !isPlain(top, m)), t = last && chats.ago(chats.moment(last.send_date));
    put(T(".on span"), t ? t + "に返信" : "");
    put(T(".al"), `全${c.chat.length}話`);
    T("[data-t=book]").style.visibility = app.isOn("world") || !faces.get().world ? "" : "hidden";
  }
  let seq = 0;
  async function counts() {
    const my = ++seq, key = who();
    if (!key) return;
    const [n, l] = await Promise.all([chats.count(key).catch(() => 0), lore.lit().catch(() => 0)]);
    if (my !== seq || scope.closed) return;
    put(T(".ct u"), n ? String(n) : "");
    const u = T(".ic u");
    u.hidden = !l;
    put(u, String(l));
  }
  let cTimer;
  const recount = () => {
    clearTimeout(cTimer);
    cTimer = setTimeout(counts, 400);
  };
  const clock = setInterval(drawTop, 3e4);
  scope.add(() => {
    clearInterval(clock);
    clearTimeout(cTimer);
  });
  for (const e of ["online", "offline"]) scope.on(window, e, drawTop);
  const drawerOpen = () => !!document.querySelector("#top-settings-holder .openDrawer");
  let nativeTop = false, sawDrawer = false;
  function syncTop() {
    const d = drawerOpen();
    if (d) sawDrawer = true;
    else if (sawDrawer) {
      sawDrawer = false;
      nativeTop = false;
    }
    body.classList.toggle("mcliko-native-top", d || nativeTop);
  }
  for (const d of document.querySelectorAll("#top-settings-holder .drawer-content")) scope.observe(d, { attributes: true, attributeFilter: ["class"] }, syncTop);
  scope.on(document.getElementById("sheld"), "pointerdown", () => {
    if (nativeTop) {
      nativeTop = false;
      syncTop();
    }
  });
  const showNative = () => {
    nativeTop = true;
    syncTop();
  };
  let mine = null;
  scope.add(() => mine?.close?.());
  const go = {
    back() {
      if (writing("正在生成，等它写完再退出。")) return;
      const home = app.api("home");
      if (home) home.open();
      else document.getElementById("option_close_chat")?.click();
    },
    more: () => detail(),
    async user() {
      if (mine) return;
      mine = {};
      ta.blur();
      try {
        mine = await (await import("./chat-persona.js")).openPersona({ changed: seeMe, relore: recount, gone: () => {
          mine = null;
        } });
      } catch (e) {
        mine = null;
        throw e;
      }
    },
    chats: async () => (await import("./chat-panel.js")).chatList(),
    book() {
      const w = app.api("world");
      if (w) w.open();
      else document.querySelector("#WI-SP-button .drawer-toggle")?.click();
    },
    skin() {
      const s = settings();
      s.skin = s.skin === "white" ? "mist" : "white";
      save();
      skin();
    }
  };
  let back = null;
  scope.add(() => back?.close?.());
  const paper = scope.el(h('<div id="mcliko_bg" class="extension_container"><div class="list-group-item flex-container flexGap5 interactable" tabindex="0"><div class="fa-solid fa-image extensionsMenuExtensionButton"></div><span>更换背景</span></div></div>'));
  document.getElementById("extensionsMenu")?.append(paper);
  scope.on(paper.firstElementChild, "click", async () => {
    if (back) return;
    back = {};
    ta.blur();
    const home = app.api("home");
    try {
      back = await (await import("./chat-background.js")).openBackground({
        gone: () => {
          back = null;
        },
        all: home ? () => home.mine(1) : () => {
          openNative("#backgrounds-button");
        },
        picked: (only) => {
          const s = settings();
          if (!only && s.skin === "white") {
            s.skin = "mist";
            save();
          }
          skin();
        }
      });
    } catch (e) {
      back = null;
      console.error("[McLiko]", e);
      toast("没有打开，再点一次试试。", "error");
    }
    if (scope.closed) back?.close?.();
  });
  scope.event("CHAT_CHANGED", () => back?.close?.());
  scope.on(T(".nn"), "click", () => {
  });
  scope.on(top, "click", (e) => {
    const t = e.target.closest("[data-t]")?.dataset.t;
    if (t) return Promise.resolve(go[t]()).catch((err) => {
      console.error("[McLiko]", err);
      toast("没有打开，再点一次试试。", "error");
    });
  });
  const track = T(".k"), knob = T(".k b"), label = T(".k b span");
  let drag = null, frame = 0;
  const shown = () => chatEl.querySelectorAll(":scope>.mes"), rows = chatEl.getElementsByClassName("mes");
  const firstId = () => Number(chatEl.querySelector(":scope>.mes")?.getAttribute("mesid") ?? 0);
  const atEnd = () => chatEl.scrollHeight - chatEl.scrollTop - chatEl.clientHeight < 40;
  function here() {
    const a = rows, y = chatEl.getBoundingClientRect().top + 60;
    let lo = 0, hi = a.length - 1;
    while (lo < hi) {
      const m = lo + hi + 1 >> 1;
      if (a[m].getBoundingClientRect().top <= y) lo = m;
      else hi = m - 1;
    }
    return Number(a[lo]?.getAttribute("mesid") ?? 0);
  }
  function setKnob(id, end) {
    const n = ctx().chat.length - 1, p = end || n < 1 ? 1 : Math.min(1, id / n);
    put(label, end ? "最新" : `第${id}話`);
    knob.style.left = (p * 100).toFixed(2) + "%";
    knob.style.translate = (p * -100).toFixed(2) + "% 0";
    track.setAttribute("aria-valuemax", Math.max(0, n));
    track.setAttribute("aria-valuenow", end ? n : id);
    track.setAttribute("aria-valuetext", label.textContent);
  }
  const track2 = () => {
    if (frame || drag) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (!drag && inChat()) {
        const e = atEnd();
        setKnob(e ? 0 : here(), e);
      }
    });
  };
  scope.add(() => cancelAnimationFrame(frame));
  scope.on(chatEl, "scroll", track2, { passive: true });
  let loading = false;
  async function load(id) {
    while (firstId() > id && !scope.closed) {
      const file = ctx().getCurrentChatId(), low = chatEl.scrollHeight - chatEl.scrollTop, was2 = firstId();
      await script.showMoreMessages(Math.min(30, was2 - id));
      shown().forEach((m) => {
        if (!m.classList.contains("mcliko-on")) dress(m);
      });
      chatEl.scrollTop = chatEl.scrollHeight - low;
      if (firstId() >= was2) return false;
      await new Promise((r) => requestAnimationFrame(r));
      if (ctx().getCurrentChatId() !== file) return false;
    }
    return true;
  }
  async function jump(id, end) {
    if (loading) return;
    loading = true;
    try {
      if (end) chatEl.scrollTop = chatEl.scrollHeight;
      else if (await load(Math.max(0, id - 1))) {
        const go2 = () => {
          const m = chatEl.querySelector(`:scope>.mes[mesid="${id}"]`);
          if (m) chatEl.scrollTop += m.getBoundingClientRect().top - chatEl.getBoundingClientRect().top;
        };
        go2();
        await new Promise((r) => setTimeout(r, 60));
        go2();
      }
    } finally {
      loading = false;
      drag = null;
      track2();
    }
  }
  const where = (x) => {
    const r = track.getBoundingClientRect(), w = knob.offsetWidth, p = Math.min(1, Math.max(0, (x - drag.dx - r.left) / Math.max(1, r.width - w))), n = ctx().chat.length - 1;
    return { id: Math.round(p * n), end: p > 0.985 };
  };
  scope.on(track, "pointerdown", (e) => {
    if (loading || ctx().chat.length < 2) return;
    const r = knob.getBoundingClientRect(), on = e.clientX >= r.left - 8 && e.clientX <= r.right + 8;
    drag = { dx: on ? e.clientX - r.left : r.width / 2 };
    track.setPointerCapture(e.pointerId);
    e.preventDefault();
    if (!on) {
      drag.to = where(e.clientX);
      setKnob(drag.to.id, drag.to.end);
    }
  });
  scope.on(track, "pointermove", (e) => {
    if (!drag || loading) return;
    drag.to = where(e.clientX);
    setKnob(drag.to.id, drag.to.end);
  });
  scope.on(track, "pointerup", () => {
    if (!drag || loading) return;
    if (drag.to) return jump(drag.to.id, drag.to.end);
    drag = null;
  });
  scope.on(track, "pointercancel", () => {
    if (!loading) {
      drag = null;
      track2();
    }
  });
  scope.on(track, "keydown", (e) => {
    const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!d) return;
    e.preventDefault();
    e.stopPropagation();
    const n = ctx().chat.length - 1, id = (atEnd() ? n : here()) + d;
    return jump(Math.max(0, id), id >= n);
  });
  scope.on(chatEl, "click", (e) => {
    if (!e.target.closest("#show_more_messages")) return;
    e.stopPropagation();
    if (!loading) return load(Math.max(0, firstId() - (ctx().powerUserSettings.chat_truncation || 100)));
  }, true);
  let sheet = null;
  async function detail() {
    if (sheet || !who()) return;
    sheet = {};
    ta.blur();
    try {
      sheet = await (await import("./chat-detail.js")).openDetail(app, { hi: HI, me: userAvatar, script, bind: setBind, redraw: () => {
        drawTop();
        all();
      }, gone: () => {
        sheet = null;
        drawTop();
        recount();
      } });
    } catch (e) {
      sheet = null;
      throw e;
    }
  }
  scope.add(() => sheet?.close?.());
  async function setBind(key, k, x) {
    const b = settings().binds;
    b[key] ??= {};
    if (x) b[key][k] = x;
    else delete b[key][k];
    if (!Object.keys(b[key]).length) delete b[key];
    save();
    if (x) await bindNow(k);
  }
  const bindNow = (k) => applyBind(k).catch((e) => {
    console.warn("[McLiko]", e);
    toast(e?.name === "Error" && /[\u4e00-\u9fa5]/.test(e.message) ? e.message : "这个角色绑定的设置没有换成功。", "warning");
  });
  async function moveOld() {
    const all2 = settings().binds, key = who(), id = all2[key]?.persona;
    if (!id || !inChat()) return;
    if (!me.pinned() && ctx().powerUserSettings.personas?.[id]) await me.use(id, true);
    if (all2[key]?.persona !== id) return;
    delete all2[key].persona;
    if (!Object.keys(all2[key]).length) delete all2[key];
    save();
  }
  async function applyBind(only) {
    if (!only) {
      await moveOld();
      seeMe();
    }
    const key = who(), b = settings().binds[key];
    if (!b || busy) return;
    const use = (k) => b[k] && (!only || only === k);
    if (use("preset")) await (await import("../core/presets.js")).select(b.preset);
    if (use("model") && who() === key) await (await import("../core/stations.js")).useChoice(b.model);
  }
  const took = (m) => {
    const s = (new Date(m.gen_finished) - new Date(m.gen_started)) / 1e3;
    return m.gen_started && m.gen_finished && s >= 0 && Number.isFinite(s) ? (s < 10 ? s.toFixed(1) : Math.round(s)) + "秒" : "";
  };
  const num = (n) => n >= 0 && n !== void 0 && n !== null ? Number(n).toLocaleString("en-US") : "";
  function part(mes, k, cls, html, add) {
    let e = mes.querySelector(`.mcliko-m[data-p="${k}"]`);
    if (html === null) {
      e?.remove();
      return;
    }
    if (!e) {
      e = document.createElement("div");
      e.dataset.p = k;
      e.className = "mcliko-m " + cls;
      e.innerHTML = e._h = html;
      add(e);
    }
    if (e._h !== html) {
      e.innerHTML = html;
      e._h = html;
    }
    return e;
  }
  function art(mes, user, key) {
    const u = settings().images[key], a = u && place(user ? "d" : "f", u, settings().crops[key]);
    for (const [k, x] of [["--mcliko-pic", a?.image], ["--mcliko-ps", a?.size], ["--mcliko-pp", a?.pos]]) if ((mes.style.getPropertyValue(k) || "") !== (x || "")) {
      if (x) mes.style.setProperty(k, x);
      else mes.style.removeProperty(k);
    }
  }
  const near = new IntersectionObserver((list) => {
    for (const e of list) e.target.classList.toggle("mcliko-far", !e.isIntersecting);
  }, { root: chatEl, rootMargin: "1600px 0px" });
  scope.add(() => near.disconnect());
  function dress(mes) {
    const id = Number(mes.getAttribute("mesid")), c = ctx(), m = c.chat[id], block = mes.querySelector(":scope>.mes_block");
    if (!m || !block || !Number.isInteger(id)) return;
    if (isPlain(mes, m)) {
      undress(mes);
      mes.classList.add("mcliko-plain");
      return;
    }
    const user = !!m.is_user, live = busy && !user && mes.classList.contains("last_mes"), face = mes.querySelector(".avatar img")?.getAttribute("src") || "";
    if (mes.classList.contains("mcliko-on") && mes.classList.contains("mcliko-user") !== user) undress(mes);
    const t = chats.moment(m.send_date), clock2 = (x, n = 0) => x ? x.clone().add(n, "minutes").format("HH:mm") : "";
    const forced = /[?&]type=persona&file=([^&]+)/.exec(m.force_avatar || ""), ch = m.original_avatar || c.characters[c.characterId]?.avatar;
    art(mes, user, user ? "user:" + (forced ? decodeURIComponent(forced[1]) : userAvatar()) : "chat:char:" + ch);
    const mark = user ? petal(4.5, true) : bloom(8), icons = `<button data-m="edit" aria-label="编辑">${v(12, 1.6, I.pen)}</button><button data-m="more" aria-label="更多">${v(12, 1.8, I.two)}</button>`;
    const d0 = `<div class="d0"><i></i>${mark}<span>第${id}話</span><small>${t ? DAY[t.day()] + " " + clock2(t) : ""}</small>${m.is_system ? "<small>已隐藏</small>" : ""}${mark}<i></i></div>`;
    const av = `<img class="av" alt="" src="${esc(face)}">`, date = t ? `${kanji(t.month() + 1)}月${kanji(t.date())}日` : "";
    const vt = (a, b) => `<div class="vt v1">${a}</div><div class="vt v2">${b}</div><div class="vt v3">${date}</div>`;
    const first = (e) => mes.prepend(e), inBlock = (e) => block.insertBefore(e, block.querySelector(":scope>.mes_text")), after = (e) => mes.append(e);
    if (user) {
      const to = whoName();
      part(mes, "head", "mcliko-hd", `<div class="ar"><i></i></div>${d0}<div class="d1"><div class="op">${icons}</div><div class="wh"><div class="nm"><small>WATERED</small><span>水やり</span><b>${esc(m.name)}</b></div><div class="sb"><span>${esc(to)}の花に、お水をあげました</span>${petal(5.5, true)}</div></div>${av}</div><div class="dc">${vt("雫だより", "花に、ひとしずく")}</div><div class="gr">${RAIN}</div>`, first);
      part(mes, "ob", "mcliko-ob", `${petal(5, true)}お水、どうぞ<small>FOR YOU</small><i></i><i></i>`, (e) => block.append(e));
      part(mes, "mini", "mcliko-fold", `<div><div class="ch"><div class="x1">ごくごく、おいしい<em>${petal(5, true)}1</em></div><small>${clock2(t)}</small></div><div class="ch me"><small>${clock2(t, 1)}</small><div class="x2">たくさん飲んでね</div></div></div>`, after);
      const tk = num(m.extra?.token_count);
      part(mes, "end", "mcliko-ft", `${ring(38)}<b>つぎの花が、育っています</b>${tk ? `<span>${tk}</span><small>TOKENS</small>` : ""}`, after);
    } else {
      const word = settings().signatures[c.groupId ? "group:" + c.groupId : "char:" + ch] || HI, me2 = thumb("persona", userAvatar());
      part(mes, "head", "mcliko-hd", `${d0}<div class="d1">${av}<div class="wh"><div class="nm"><b>${esc(m.name)}</b><span>咲きました</span><small>IN BLOOM</small></div><div class="sb">${bloom(9)}<span>${esc(word)}</span></div></div><div class="rt"><div class="op">${icons}</div><div class="to"><small>TO</small><span>${esc(c.name1)}</span><img alt="" src="${esc(me2)}"></div></div></div><div class="dc"><div class="ar"><i></i><i></i></div>${vt("花だより", (t ? SEASON[t.month()] : "今日") + "に、ひとつ咲いて")}</div><div class="gr">${GROW}</div>`, first);
      const r = m.extra?.reasoning_duration, secs = r > 0 ? (r < 1e4 ? (r / 1e3).toFixed(1) : Math.round(r / 1e3)) + "秒" : "";
      part(mes, "think", "mcliko-th", `<button data-m="think" aria-label="思考">${ring(21.9)}<b>つぼみの間</b><p>${esc(plain(m.extra?.reasoning_display_text || m.extra?.reasoning).slice(0, 60))}</p><span>${secs}</span>${DN}</button>`, (first2) => mes.insertBefore(first2, block));
      const F = petal(5);
      part(mes, "mini", "mcliko-fold", `<div><div class="ch"><div class="x1">咲いたよ<em>${bloom(8)}1</em></div><small>${clock2(t)}</small></div><div class="ch me"><small>既読<br>${clock2(t, 1)}</small><div class="x2"><div class="qu"><s></s>${v(8, 2, "M9 7l-5 5 5 5M4 12h10a6 6 0 0 1 6 6")}咲いたよ</div>いま、見にいく</div></div><div class="ch"><div class="x3">${F}${F}${F}</div><small class="ty">花が入力中</small></div></div>`, inBlock);
      const n = Math.max(1, m.swipes?.length || 0), cur = Math.min(n, (m.swipe_id || 0) + 1), turn = !live && (n > 1 || id > 0) && (document.getElementById("swipes-checkbox")?.checked ?? true);
      const tk = live ? "" : num(m.extra?.token_count), tm = live ? "" : took(m);
      part(mes, "end", "mcliko-en", `${tk ? `<div class="sl l">${tk}<small>TOKENS</small></div>` : ""}<div class="fw">${turn ? `<button class="mcliko-tn" data-m="prev" aria-label="上一版"${cur < 2 ? " disabled" : ""}>${v(10, 1.8, I.left)}</button>` : ""}${bloom(19, Math.min(5, cur))}${turn ? `<button class="mcliko-tn" data-m="next" aria-label="下一版">${v(10, 1.8, I.right)}</button>` : ""}</div><p>${cur < 100 ? kanji(cur) : cur}輪目の花</p><small>${cur} OF ${n} BLOOMS</small>${tm ? `<div class="sl r">${tm}<small>TO BLOOM</small></div>` : ""}`, after);
    }
    if (!mes.classList.contains("mcliko-on")) {
      if (id < c.chat.length - 15) mes.classList.add("mcliko-far");
      near.observe(mes);
    }
    mes.classList.add("mcliko-on");
    mes.classList.toggle("mcliko-user", user);
  }
  function undress(mes) {
    near.unobserve(mes);
    mes.querySelectorAll(".mcliko-m").forEach((x) => x.remove());
    mes.classList.remove("mcliko-on", "mcliko-far", "mcliko-user", "mcliko-plain", "mcliko-think", "mcliko-more", "mcliko-ease");
    for (const k of ["--mcliko-pic", "--mcliko-ps", "--mcliko-pp"]) mes.style.removeProperty(k);
    if (!mes.getAttribute("style")) mes.removeAttribute("style");
  }
  const all = () => {
    if (inChat()) shown().forEach(dress);
  };
  scope.add(() => chatEl.querySelectorAll(".mes").forEach(undress));
  const one = (id) => {
    const m = chatEl.querySelector(`:scope>.mes[mesid="${Number(id)}"]`);
    if (m) dress(m);
  };
  scope.observe(chatEl, { childList: true }, (list) => {
    if (!inChat()) return;
    for (const r of list) for (const n of r.addedNodes) if (n.nodeType === 1 && n.classList.contains("mes")) dress(n);
    count();
  });
  scope.observe(chatEl, { subtree: true, attributes: true, attributeFilter: ["mesid"] }, (list) => {
    for (const r of list) if (r.target.classList.contains("mes")) dress(r.target);
  });
  for (const e of ["CHARACTER_MESSAGE_RENDERED", "USER_MESSAGE_RENDERED", "MESSAGE_SWIPED", "MESSAGE_EDITED", "MESSAGE_UPDATED", "MESSAGE_REASONING_EDITED", "MESSAGE_REASONING_DELETED"]) scope.event(e, (id) => {
    one(id);
    count();
  });
  scope.event("MESSAGE_DELETED", () => {
    all();
    count();
  });
  let hold = 0;
  function setMini(btn) {
    const s = settings(), y = btn.getBoundingClientRect().top, view = chatEl.getBoundingClientRect(), end = performance.now() + 700, my = ++hold;
    shown().forEach((m) => {
      const r = m.getBoundingClientRect();
      m.classList.toggle("mcliko-ease", r.bottom > view.top && r.top < view.bottom);
    });
    s.mini = !s.mini;
    save();
    mini();
    const keep = () => {
      if (my !== hold || scope.closed || !btn.isConnected) return;
      const d = btn.getBoundingClientRect().top - y;
      if (Math.abs(d) > 0.5) chatEl.scrollTop += d;
      if (performance.now() < end) requestAnimationFrame(keep);
      else shown().forEach((m) => m.classList.remove("mcliko-ease"));
    };
    keep();
  }
  scope.on(chatEl, "touchmove", () => {
    hold++;
  }, { passive: true });
  scope.on(chatEl, "toggle", (e) => {
    if (e.target.classList?.contains("mes_reasoning_details") && !e.target.open) e.target.closest(".mes")?.classList.remove("mcliko-think");
  }, true);
  scope.on(chatEl, "click", (e) => {
    const b = e.target.closest(".mcliko-m [data-m]");
    if (!b) return;
    e.stopPropagation();
    const mes = b.closest(".mes"), hit = (s) => mes.querySelector(s)?.click();
    switch (b.dataset.m) {
      case "think": {
        const on = mes.classList.toggle("mcliko-think");
        const d = mes.querySelector(".mes_reasoning_details");
        if (d) d.open = on;
        break;
      }
      case "edit":
        hit(".mes_edit");
        break;
      case "more":
        mes.classList.toggle("mcliko-more");
        break;
      case "prev":
        hit(".swipe_left");
        break;
      case "next":
        hit(".swipe_right");
        break;
      case "mini":
        setMini(b);
        break;
    }
  });
  function keepPlus() {
    const left = document.getElementById("leftSendForm"), id = "extensionsMenuButton", first = document.getElementById(id);
    if (!left || !first) return;
    let own = null;
    const note2 = (why) => {
      const e = document.getElementById(id), t = `${why}｜${e?.getAttribute("style") || ""}｜${e?.className || ""}｜${e?.parentElement?.id || ""}｜${document.getElementById("extensionsMenu")?.childElementCount ?? "无"}`, log = settings().plus;
      if (log.at(-1)?.t === t) return;
      log.push({ at: (new Date()).toISOString().slice(0, 16), t });
      log.splice(0, log.length - 10);
      save();
    };
    const look = () => {
      let e = document.getElementById(id);
      if (!e) {
        note2("不在页面上");
        left.append(first);
        e = first;
      }
      if (e.style.display === "none") note2("被藏起来");
      if (!e.classList.contains("mcliko-btn")) {
        note2("样子被换");
        e.classList.add("mcliko-btn");
      }
      if (!e.querySelector(".mcliko-ico")) {
        note2("图标没了");
        e.append(h(`<span class="mcliko-ico">${v(15, 1.6, I.plus)}</span>`));
      }
      if (e !== own) {
        own = e;
        scope.add(() => {
          e.querySelector(".mcliko-ico")?.remove();
          e.classList.remove("mcliko-btn");
        });
        scope.observe(e, { attributes: true, attributeFilter: ["style", "class"], childList: true }, look);
      }
    };
    scope.observe(left, { childList: true }, look);
    look();
  }
  const line = scope.el(h(`<div id="mcliko-line"><b><i>${petal(4.4, true)}</i><i>${bloom(8)}</i></b><span class="no"></span><small></small><span id="mcliko-scripts"></span><button id="mcliko-preset" hidden>预设<small></small></button></div>`));
  form.insertBefore(line, document.getElementById("nonQRFormItems"));
  const putIcon = (sel, svg) => {
    const b = document.querySelector(sel);
    if (b) {
      b.append(scope.el(h(`<span class="mcliko-ico">${svg}</span>`)));
      b.classList.add("mcliko-btn");
      scope.add(() => b.classList.remove("mcliko-btn"));
    }
  };
  const send = `<svg width="22" height="22" viewBox="2 1 20 20" aria-hidden="true">${FLOWER.map((d) => `<path d="${d}"/>`).join("")}</svg>`;
  putIcon("#options_button", v(15, 1.6, I.opt));
  putIcon("#extensionsMenuButton", v(15, 1.6, I.plus));
  keepPlus();
  putIcon("#send_but", send);
  putIcon("#mes_stop", send);
  const note = scope.el(h(`<div id="mcliko-note" class="interactable" role="button" tabindex="0" aria-label="快速回复">${v(15, 1.6, I.note)}</div>`));
  document.getElementById("rightSendForm")?.prepend(note);
  const helper = () => document.getElementById("quick-reply-rocket-button");
  const qrName = (b) => (b.querySelector(".qr--button-label") || b).textContent.trim() || b.title.split("\n")[0].trim();
  const qrs = () => [...document.querySelectorAll("#qr--bar .qr--button")].filter((b) => b.id !== "qr--popoutTrigger" && qrName(b));
  const drawNote = () => {
    note.hidden = !helper() && !qrs().length;
  };
  scope.on(note, "click", (e) => {
    e.stopPropagation();
    if (helper()) {
      helper().click();
      return;
    }
    const list = qrs();
    sheetOnly("qr", "快速回复", list.map((b, i) => `<button class="ln" data-a="go" data-i="${i}">${esc(qrName(b))}</button>`).join(""), { go: (t, e2, p) => {
      p.close();
      list[+t.dataset.i]?.click();
    } });
  });
  scope.observe(form, { childList: true, subtree: true }, drawNote);
  const ta = document.getElementById("send_textarea"), sendBut = document.getElementById("send_but");
  const oldHint = ta.getAttribute("connected_text"), HINT = ["花に、話しかける", "咲くのを、待っています"];
  function hint(on) {
    if (!oldHint) return;
    const to = on ? HINT[+busy] : oldHint;
    ta.setAttribute("connected_text", to);
    if ([oldHint, ...HINT].includes(ta.placeholder)) ta.placeholder = to;
  }
  scope.add(() => hint(false));
  function count() {
    const n = [...ta.value.trim()].length, petals = !n ? 0 : 1 + [6, 14, 24, 40].filter((x) => n >= x).length;
    sendBut?.querySelectorAll(".mcliko-ico path").forEach((p, i) => p.classList.toggle("o", i < petals));
    line.classList.toggle("go", busy);
    put(line.querySelector(".no"), `第${ctx().chat.length}話`);
    put(line.querySelector("b~small"), busy ? "花が、咲いています" : n ? "しずくを、あつめています" : "つぎの、ひとしずく");
  }
  scope.on(ta, "input", count);
  scope.add(() => sendBut?.querySelectorAll("path").forEach((p) => p.classList.remove("o")));
  const pre = line.querySelector("#mcliko-preset");
  let panel = null;
  async function drawPreset() {
    const ok = ctx().mainApi === "openai";
    pre.hidden = !ok;
    if (!ok) {
      panel?.close();
      return;
    }
    const d = await import("../core/presets.js");
    await d.ready();
    put(pre.querySelector("small"), String(d.live().list.filter((x) => x.on && d.groupOn(x.g)).length));
    panel?.refresh();
  }
  const pull = () => drawPreset().catch((e) => {
    pre.hidden = true;
    console.warn("[McLiko]", e);
  });
  for (const e of ["SETTINGS_UPDATED", "OAI_PRESET_CHANGED_AFTER", "MAIN_API_CHANGED"]) scope.event(e, pull);
  scope.on(document.getElementById("main_api"), "change", () => {
    setTimeout(pull, 0);
  });
  scope.on(document.getElementById("swipes-checkbox"), "change", () => {
    if (inChat()) all();
  });
  scope.on(pre, "click", async (e) => {
    e.stopPropagation();
    if (panel) {
      panel.hide();
      return;
    }
    ta.blur();
    panel = await (await import("./chat-preset.js")).presetPanel(form, app, { from: pre, changed: pull, gone: () => {
      panel = null;
      pre.classList.remove("on");
    } });
    pre.classList.add("on");
  });
  scope.add(() => panel?.close());
  lore.feedBooks(scope);
  lore.watch(scope);
  me.watch(scope);
  let run = null, fTimer;
  scope.event("GENERATION_STARTED", (type, o, dry) => {
    if (!dry && type !== "quiet") {
      run = { type };
      clearTimeout(fTimer);
      failed = false;
    }
  });
  scope.event("GENERATION_STOPPED", () => {
    if (run) run.stop = true;
  });
  for (const e of ["MESSAGE_RECEIVED", "IMPERSONATE_READY"]) scope.event(e, (a, type) => {
    if (!run || type === "first_message" || type === "command") return;
    const m = typeof a === "number" && ctx().chat[a], empty = m && !m.is_user && !/\S/.test(m.mes || "") && !m.extra?.media?.length && !m.extra?.image;
    if (!run.stop && (empty || ctx().streamingProcessor?.isStopped)) run.broke = true;
    else run.got = true;
    if (run.got && failed) {
      failed = false;
      drawTop();
    }
  });
  const judge = () => {
    clearTimeout(fTimer);
    const r = run;
    if (r) fTimer = setTimeout(() => {
      if (run !== r || busy) return;
      run = null;
      failed = !r.stop && !r.got;
      drawTop();
    }, 1500);
  };
  scope.add(() => clearTimeout(fTimer));
  function page() {
    const on = inChat();
    body.classList.toggle("mcliko-chat", on);
    document.documentElement.classList.toggle("mcliko-on", on);
    fitH();
    hint(on);
    if (on) {
      drawTop();
      count();
      drawNote();
      fog();
      track2();
    } else panel?.close();
  }
  const setBusy = (x) => {
    if (busy === x) return;
    busy = x;
    body.classList.toggle("mcliko-busy", x);
    hint(inChat());
    drawTop();
    count();
    if (!x) {
      judge();
      const l = chatEl.querySelector(":scope>.last_mes");
      if (l && inChat()) dress(l);
    }
  };
  scope.observe(body, { attributes: true, attributeFilter: ["data-generating"] }, () => setBusy(generating()));
  scope.event("GENERATION_ENDED", () => setBusy(generating()));
  let lastKey = who();
  scope.event("CHAT_CHANGED", () => {
    if (lastKey !== who()) {
      lastKey = who();
      T(".ct u").textContent = "";
    }
    failed = false;
    run = null;
    page();
    all();
    recount();
    pull();
    bindNow();
  });
  for (const e of ["ONLINE_STATUS_CHANGED", "GROUP_UPDATED", "MESSAGE_RECEIVED", "MESSAGE_SENT", "MESSAGE_DELETED"]) scope.event(e, () => {
    drawTop();
    track2();
  });
  for (const e of ["WORLDINFO_UPDATED", "WORLDINFO_SETTINGS_UPDATED", "GROUP_CHAT_DELETED", "CHAT_DELETED", "CHAT_CREATED", "GROUP_CHAT_CREATED"]) scope.event(e, recount);
  let was = "";
  const seeMe = () => {
    const k = userAvatar() + "|" + ctx().name1;
    if (k === was) return;
    was = k;
    drawTop();
    all();
    fog();
    recount();
  };
  for (const e of ["PERSONA_CHANGED", "SETTINGS_UPDATED"]) scope.event(e, seeMe);
  document.documentElement.classList.add("mcliko-root");
  body.classList.toggle("mcliko-busy", busy);
  was = userAvatar() + "|" + ctx().name1;
  const stay = () => {
    if (!inChat()) return () => {
    };
    const end = atEnd(), y = chatEl.getBoundingClientRect().top, m = end ? null : [...rows].find((x) => x.getBoundingClientRect().bottom > y), at = m ? m.getBoundingClientRect().top - y : 0;
    return () => {
      if (end) chatEl.scrollTop = chatEl.scrollHeight;
      else if (m?.isConnected) chatEl.scrollTop += m.getBoundingClientRect().top - chatEl.getBoundingClientRect().top - Math.max(at, -m.offsetHeight + 40);
    };
  };
  const settle = stay();
  mini();
  page();
  skin();
  all();
  recount();
  pull();
  settle();
  scope.add(() => {
    const put2 = stay();
    queueMicrotask(put2);
  });
  return { refresh: () => {
    drawTop();
    all();
  }, showNative };
}
