import { ctx, settings, save, who, whoName, inChat, generating, stModule, toast } from "../core/st.js";
import { h, esc, icon, DOTS, flower, chapter, kanji, plain } from "../core/ui.js";
import { sheetOnly } from "../core/page.js";
import { avatarFull, choosePic, cssUrl } from "../core/images.js";
const S = (d, w = 15, sw = 1.5) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" stroke-width="${sw}" aria-hidden="true">${d}</svg>`;
const THINK = S('<path d="M5 5h14a2 2 0 012 2v8a2 2 0 01-2 2h-7l-4 3.500V17H5a2 2 0 01-2-2V7a2 2 0 012-2z"/>');
const EDIT = S('<path d="M4 9.500h16M4 15h9"/>');
const MORE = S('<circle cx="10" cy="12" r="5.500"/><circle cx="19" cy="12" r=".9" fill="currentColor"/>');
const OPT = S('<path d="M4 5.200c2.900-.9 5.700-.6 8 1.100v13.500c-2.300-1.600-5.100-1.900-8-1zM12 6.300c2.300-1.700 5.100-2 8-1.100v13.600c-2.900-.9-5.700-.6-8 1"/><path d="M15.300 5v6.300l1.500-1.300 1.500 1.300V4.800" fill="currentColor" stroke-width=".8"/><path d="M6.300 9.200c1.200-.2 2.300-.1 3.400.4M6.300 12.200c1.200-.2 2.300-.1 3.400.4" stroke-width="1"/>', 20, 1.25);
const EXT = S('<rect x="4" y="4" width="7" height="7" rx="2.200"/><rect x="4" y="13.500" width="7" height="7" rx="2.200"/><rect x="13.500" y="13.500" width="7" height="7" rx="2.200"/><circle cx="17" cy="7.500" r="3.600"/><circle cx="17" cy="7.500" r="1.100" fill="currentColor" stroke="none"/>', 20, 1.25);
const NOTE = S('<path d="M8 7.500V6a2.200 2.200 0 012.200-2.200h7.600A2.200 2.200 0 0120 6v8.300a2.200 2.200 0 01-2.200 2.200h-1.500"/><path d="M6.200 7.500h7.900a2.200 2.200 0 012.200 2.200v8.400a2.200 2.200 0 01-2.200 2.200H8.200L4 16.500V9.700a2.200 2.200 0 012.200-2.200z"/><path d="M4 16.500h2.300a1.900 1.900 0 011.900 1.900v1.900" stroke-width="1"/><path d="M7.200 11.200h5.900M7.200 13.900h3.700" stroke-width="1"/>', 20, 1.25);
const isPlain = (mes, m) => mes.classList.contains("smallSysMes") || ["narrator", "help", "welcome", "slash_commands", "formatting", "hotkeys", "macros", "welcome_prompt", "assistant_note", "comment"].includes(m.extra?.type);
export async function start(scope, app) {
  const chatEl = document.getElementById("chat");
  const form = document.getElementById("send_form");
  if (!chatEl || !form) throw new Error("找不到聊天区");
  const top = scope.el(h(`<div id="mcl-top"><button data-t="back" aria-label="返回">${icon("back")}</button><i class="mcl-gap"></i><button data-t="name" class="mcl-who" aria-label="角色配置"><b></b><small><i></i><span></span></small></button><button data-t="book" aria-label="世界书">${icon("book")}</button><button data-t="more" aria-label="详情">${DOTS}</button></div>`));
  document.body.append(top);
  const sig = () => settings().signatures[who()] || "";
  let busy = generating();
  function drawTop() {
    top.querySelector("b").textContent = whoName();
    top.querySelector("small span").textContent = busy ? "正在输入" : sig() || "オンライン";
    top.querySelector("[data-t=book]").style.visibility = app.isOn("world") || !settings().blocks.world ? "" : "hidden";
  }
  const drawerOpen = () => !!document.querySelector("#top-settings-holder .openDrawer");
  let nativeTop = false, sawDrawer = false;
  function syncTop() {
    const d = drawerOpen();
    if (d) sawDrawer = true;
    else if (sawDrawer) {
      sawDrawer = false;
      nativeTop = false;
    }
    document.body.classList.toggle("mcl-native-top", d || nativeTop);
  }
  scope.add(() => document.body.classList.remove("mcl-native-top"));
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
  scope.on(top, "click", (e) => {
    const t = e.target.closest("[data-t]")?.dataset.t;
    if (t === "back") {
      const home = app.api("home");
      if (home) home.open();
      else document.getElementById("option_close_chat")?.click();
    }
    if (t === "name") config();
    if (t === "more") detail();
    if (t === "book") {
      const w = app.api("world");
      if (w) w.open();
      else document.querySelector("#WI-SP-button .drawer-toggle")?.click();
    }
  });
  function detail() {
    const key = who(), group = key.startsWith("group:");
    sheetOnly("detail", "聊天详情", `<label class="ln">签名<input id="si" maxlength="50" placeholder="オンライン（在线）" value="${esc(sig())}"></label>
<button class="ln" data-a="conf">角色配置${icon("right")}</button>
${group ? "" : `<button class="ln" data-a="pc">角色的照片${icon("right")}</button>`}<button class="ln" data-a="pu">我的照片${icon("right")}</button>
${app.api("home") ? `<div class="ln">置顶这个会话<button class="sw" role="switch" data-a="pin" aria-label="置顶" aria-checked="${app.api("home").isPinned(key)}"><i></i></button></div>` : ""}
<div class="ln">白底<button class="sw" role="switch" data-a="white" aria-label="白底" aria-checked="${settings().white}"><i></i></button></div>
<button class="ln" data-a="native">打开原版顶栏${icon("right")}</button>`, {
      conf: (t, e, p) => {
        p.close();
        config();
      },
      pc: (t, e, p) => pic("chat:" + key, "角色的照片", p),
      pu: (t, e, p) => pic("user:" + userAvatar(), "我的照片", p),
      pin: (t) => {
        const x = app.api("home");
        x.togglePin(key);
        t.setAttribute("aria-checked", x.isPinned(key));
      },
      white: (t) => {
        const s = settings();
        s.white = !s.white;
        save();
        t.setAttribute("aria-checked", s.white);
        white();
      },
      native: (t, e, p) => {
        p.close();
        showNative();
      }
    }).then((p) => p.$("#si").addEventListener("input", (e) => {
      const v = e.target.value.trim(), s = settings().signatures;
      if (v) s[key] = v;
      else delete s[key];
      save();
      drawTop();
    }));
  }
  function pic(key, title, p) {
    choosePic(p, key, title, () => {
      p.close();
      all(true);
    });
    p.onHide = () => p.close();
  }
  async function config() {
    const key = who();
    if (!key) return;
    const c = ctx(), pu = c.powerUserSettings, bind = settings().binds[key] || {};
    const personas = Object.entries(pu.personas || {});
    const pm = c.getPresetManager?.("openai");
    const presets = pm?.getAllPresets?.() || [];
    const api = await import("../core/stations.js").catch(() => null);
    const models = api ? api.modelChoices() : [];
    const opt = (list, v) => `<option value="">不绑定</option>` + list.map(([id, n]) => `<option value="${esc(id)}"${id === v ? " selected" : ""}>${esc(n)}</option>`).join("");
    const p = await sheetOnly("config", "角色配置", `<p class="note mcl-full">${esc(sig() || "オンライン")}</p>
<label class="ln">人设<select data-k="persona">${opt(personas, bind.persona)}</select></label>
<label class="ln">模型<select data-k="model">${opt(models.map((m) => [m.id, m.name]), bind.model)}</select></label>
<label class="ln">预设<select data-k="preset">${opt(presets.map((n) => [n, n]), bind.preset)}</select></label>
`);
    p.app.addEventListener("change", async (e) => {
      const k = e.target.dataset.k;
      if (!k) return;
      const b = settings().binds;
      b[key] ??= {};
      if (e.target.value) b[key][k] = e.target.value;
      else delete b[key][k];
      if (!Object.keys(b[key]).length) delete b[key];
      save();
      if (e.target.value) await bindNow(k);
    });
  }
  const bindNow = (k) => applyBind(k).catch((e) => {
    console.warn("[McLiko]", e);
    toast(e?.name === "Error" && /[\u4e00-\u9fa5]/.test(e.message) ? e.message : "这个角色绑定的设置没有换成功。", "warning");
  });
  async function applyBind(only) {
    const key = who(), b = settings().binds[key];
    if (!b || busy) return;
    const c = ctx(), use = (k) => b[k] && (!only || only === k);
    if (use("persona")) {
      const m = await stModule("/scripts/personas.js");
      if (c.powerUserSettings.personas?.[b.persona] && m.user_avatar !== b.persona) await m.setUserAvatar?.(b.persona, { toastPersonaNameChange: false });
    }
    if (use("preset")) {
      const presets = await import("../core/presets.js");
      await presets.select(b.preset);
    }
    if (use("model") && who() === key) {
      const api = await import("../core/stations.js");
      await api.useChoice(b.model);
    }
  }
  const { user_avatar: ua0 } = await stModule("/scripts/personas.js");
  let personaMod = await stModule("/scripts/personas.js");
  const userAvatar = () => personaMod.user_avatar ?? ua0 ?? "";
  const moment = (v) => {
    try {
      const m = ctx().timestampToMoment?.(v);
      return m?.isValid() ? m : null;
    } catch {
      return null;
    }
  };
  function caption(mes) {
    for (const p of mes.querySelectorAll(".mes_text > p")) {
      const t = plain(p.textContent).replace(/^[\s「『“"'‘（(【\[—…\-·]+/, "");
      const first = t.split(/[，。！？；：…,.!?;:」』”"\n]/)[0].trim();
      if (first) return [...first].slice(0, 10).join("");
    }
    return "";
  }
  const tokens = (n) => n >= 0 && n !== void 0 && n !== null ? Number(n).toLocaleString("en-US") + " tk" : "";
  function took(m) {
    const a = m.gen_started && new Date(m.gen_started), b = m.gen_finished && new Date(m.gen_finished);
    const s = (b - a) / 1e3;
    return a && b && s >= 0 && Number.isFinite(s) ? s.toFixed(1) + " 秒" : "";
  }
  function dress(mes, force) {
    const id = Number(mes.getAttribute("mesid")), m = ctx().chat[id];
    if (!m || !Number.isInteger(id)) return;
    if (isPlain(mes, m)) {
      undress(mes);
      mes.classList.add("mcl-plain");
      return;
    }
    const user = !!m.is_user, live = busy && mes.classList.contains("last_mes") && !user;
    const thumb = mes.querySelector(".avatar img")?.getAttribute("src") || "";
    const imgs = settings().images;
    const ch = m.original_avatar || ctx().characters[ctx().characterId]?.avatar;
    const forced = /[?&]type=persona&file=([^&]+)/.exec(m.force_avatar || "");
    const mine = forced ? decodeURIComponent(forced[1]) : userAvatar();
    const full = user ? imgs["user:" + mine] || (mine ? "User Avatars/" + encodeURIComponent(mine) : thumb) : imgs["chat:char:" + ch] || avatarFull(m, false) || thumb;
    const when = moment(m.send_date);
    const meta = user ? `${when ? when.format("HH:mm") + "　" : ""}既読` : live ? "" : [tokens(m.extra?.token_count), took(m)].filter(Boolean).join(" · ");
    const cap = user ? "" : live ? "" : caption(mes);
    const date = when ? `${kanji(when.month() + 1)}月${kanji(when.date())}日` : "";
    const n = m.swipes?.length || 0, cur = (m.swipe_id || 0) + 1;
    const pager = !user && !live && (n > 1 || id > 0) && ctx().powerUserSettings.swipes !== false;
    const sign = [id, user, m.name, meta, cap, date, full, thumb, pager && `${cur}/${n}`, m.is_system].join("|");
    if (!force && mes.dataset.mcl === sign && mes.querySelector(":scope>.mcl-hh")) return;
    undress(mes);
    mes.dataset.mcl = sign;
    const long = id > 99, ch1 = long ? `第<span class="mcl-num">${id}</span>話` : chapter(id);
    const units = long ? 3 + (id > 999 ? 0.4 : 0) : chapter(id).length;
    const room = user ? 134 - 14 - 4 - 62 : 186 - 14 - 4 - units * 31;
    const seal = [...m.name || ""].length * 12 + 9 <= room ? `<div class="mcl-se">${esc(m.name)}</div>` : "";
    const vt = user ? `<div class="mcl-v1">返事</div><div class="mcl-v2">${ch1}</div><div class="mcl-v3">${date}</div>` : `<div class="mcl-v1">${ch1}</div><div class="mcl-v2">${esc(cap)}</div><div class="mcl-v3">${date}</div>`;
    const head = document.createElement("div");
    head.className = "mcl-m mcl-hh";
    head.innerHTML = `<div class="mcl-im"></div><div class="mcl-vt">${vt}</div>${seal}`;
    head.querySelector(".mcl-im").style.backgroundImage = [cssUrl(full), thumb && cssUrl(thumb)].filter(Boolean).join(",");
    const by = document.createElement("div");
    by.className = "mcl-m mcl-by";
    by.innerHTML = `<img alt="" src="${esc(thumb)}"><b>${esc(m.name)}</b><span class="mcl-g">${esc(meta)}${m.is_system ? "　已隐藏" : ""}</span><button data-m="think" aria-label="思考">${THINK}</button><button data-m="edit" aria-label="编辑">${EDIT}</button><button data-m="more" aria-label="更多">${MORE}</button>`;
    const rule = document.createElement("div");
    rule.className = "mcl-m mcl-ru";
    const end = document.createElement("div");
    end.className = "mcl-m mcl-en";
    end.innerHTML = `${pager ? `<button class="mcl-sw" data-m="prev" aria-label="上一版"${cur < 2 ? " disabled" : ""}>${S('<path d="M15 5l-7 7 7 7"/>', 12)}</button>` : ""}${flower(pager ? 15 : 13)}${pager ? `<button class="mcl-sw" data-m="next" aria-label="下一版">${S('<path d="M9 5l7 7-7 7"/>', 12)}</button><span class="mcl-no">${cur} / ${Math.max(n, 1)}</span>` : ""}`;
    mes.classList.add("mcl-on");
    mes.classList.toggle("mcl-user", user);
    mes.prepend(head, by, rule);
    mes.append(end);
    quotes(mes);
  }
  function undress(mes) {
    mes.querySelectorAll(":scope>.mcl-m").forEach((x) => x.remove());
    mes.classList.remove("mcl-on", "mcl-user", "mcl-plain");
    delete mes.dataset.mcl;
  }
  function lead(p) {
    let n = p.firstChild;
    while (n && n.nodeType !== 3) n = n.firstChild;
    const s = /^[\s\u00a0\u2000-\u200a\u3000]*/.exec(n?.data || "")[0].replace(/[ \t\n\r]/g, "");
    if (!s) return "";
    const em = [...s].reduce((a, c) => a + (/[\u3000\u2003\u2001]/.test(c) ? 1 : /[\u2002\u2000]/.test(c) ? 0.5 : 0.28), 0);
    return `calc(${+em.toFixed(2)}em + ${s.length * 0.5}px)`;
  }
  function quotes(mes) {
    const ps = [...mes.querySelectorAll(".mes_text > p")].map((p) => [p, lead(p)]), spaced = ps.some((x) => x[1]);
    for (const [p, sp] of ps) {
      if ((p.style.getPropertyValue("--mcl-s") || "") !== sp) {
        if (sp) p.style.setProperty("--mcl-s", sp);
        else p.style.removeProperty("--mcl-s");
        p.classList.toggle("mcl-s", !!sp);
      }
      const f = p.firstChild;
      const d = !spaced && (f?.nodeName === "Q" || f?.nodeType === 3 && !f.data.trim() && f.nextSibling?.nodeName === "Q");
      if (p.classList.contains("mcl-d") !== d) p.classList.toggle("mcl-d", d);
    }
  }
  const all = (force) => {
    if (inChat()) chatEl.querySelectorAll(":scope>.mes").forEach((m) => dress(m, force));
  };
  scope.add(() => {
    chatEl.querySelectorAll(".mes").forEach((m) => {
      undress(m);
      m.classList.remove("mcl-think", "mcl-more");
    });
    chatEl.querySelectorAll(".mcl-d").forEach((p) => p.classList.remove("mcl-d"));
    chatEl.querySelectorAll(".mcl-s").forEach((p) => {
      p.classList.remove("mcl-s");
      p.style.removeProperty("--mcl-s");
      if (!p.getAttribute("style")) p.removeAttribute("style");
    });
  });
  const one = (id) => {
    const m = chatEl.querySelector(`:scope>.mes[mesid="${Number(id)}"]`);
    if (m) dress(m, true);
  };
  let watcher = null;
  const unwatch = () => {
    watcher?.disconnect();
    watcher = null;
  };
  scope.add(unwatch);
  function watch() {
    unwatch();
    const last = chatEl.querySelector(":scope>.last_mes");
    const text = last?.querySelector(".mes_text");
    if (!text) return;
    watcher = new MutationObserver(() => quotes(last));
    watcher.observe(text, { childList: true });
  }
  scope.observe(chatEl, { childList: true }, (list) => {
    if (!inChat()) return;
    for (const r of list) for (const n of r.addedNodes) if (n.nodeType === 1 && n.classList.contains("mes")) dress(n);
    if (busy) watch();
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
  scope.on(chatEl, "toggle", (e) => {
    if (e.target.classList?.contains("mes_reasoning_details") && !e.target.open) e.target.closest(".mes")?.classList.remove("mcl-think");
  }, true);
  scope.on(chatEl, "click", (e) => {
    const b = e.target.closest(".mcl-m [data-m]");
    if (!b) return;
    e.stopPropagation();
    const mes = b.closest(".mes"), hit = (s) => mes.querySelector(s)?.click();
    switch (b.dataset.m) {
      case "think": {
        const on = mes.classList.toggle("mcl-think");
        const d = mes.querySelector(".mes_reasoning_details");
        if (d) d.open = on;
        break;
      }
      case "edit":
        hit(".mes_edit");
        break;
      case "more":
        mes.classList.toggle("mcl-more");
        break;
      case "prev":
        hit(".swipe_left");
        break;
      case "next":
        hit(".swipe_right");
        break;
    }
  });
  const line = scope.el(h('<div id="mcl-line"><b></b><span id="mcl-scripts"></span></div>'));
  const items = document.getElementById("nonQRFormItems");
  form.insertBefore(line, items);
  const putIcon = (sel, svg) => {
    const b = document.querySelector(sel);
    if (b) {
      const s = scope.el(h(`<span class="mcl-ico">${svg}</span>`));
      b.append(s);
      b.classList.add("mcl-btn");
      scope.add(() => b.classList.remove("mcl-btn"));
    }
  };
  putIcon("#options_button", OPT);
  putIcon("#extensionsMenuButton", EXT);
  putIcon("#send_but", flower(23, 1));
  putIcon("#mes_stop", flower(23, 1));
  const note = scope.el(h(`<div id="mcl-note" class="interactable" role="button" tabindex="0" aria-label="快速回复">${NOTE}</div>`));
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
  const ta = document.getElementById("send_textarea");
  const oldHint = ta.getAttribute("connected_text"), HINT = "つづきを書く";
  function hint(on) {
    if (!oldHint) return;
    const [from, to] = on ? [oldHint, HINT] : [HINT, oldHint];
    ta.setAttribute("connected_text", to);
    if (ta.placeholder === from) ta.placeholder = to;
  }
  scope.add(() => hint(false));
  const count = () => {
    line.querySelector("b").textContent = chapter(ctx().chat.length);
  };
  const white = () => document.body.classList.toggle("mcl-white", settings().white);
  scope.add(() => document.body.classList.remove("mcl-white", "mcl-chat", "mcl-busy"));
  function page() {
    const on = inChat();
    document.body.classList.toggle("mcl-chat", on);
    hint(on);
    if (on) {
      drawTop();
      count();
      drawNote();
    }
  }
  const setBusy = (v) => {
    if (busy === v) return;
    busy = v;
    document.body.classList.toggle("mcl-busy", v);
    drawTop();
    if (v) watch();
    else {
      unwatch();
      const l = chatEl.querySelector(":scope>.last_mes");
      if (l) dress(l, true);
    }
  };
  scope.observe(document.body, { attributes: true, attributeFilter: ["data-generating"] }, () => setBusy(generating()));
  scope.event("GENERATION_ENDED", () => setBusy(generating()));
  scope.event("CHAT_CHANGED", async () => {
    page();
    all();
    bindNow();
  });
  scope.event("GROUP_UPDATED", drawTop);
  scope.event("PERSONA_CHANGED", () => all());
  document.documentElement.classList.add("mcl-root");
  scope.add(() => document.documentElement.classList.remove("mcl-root"));
  white();
  page();
  all();
  return { refresh: () => {
    drawTop();
    all(true);
  }, showNative };
}
