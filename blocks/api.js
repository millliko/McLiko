import { ctx, settings, save, stModule, toast } from "../core/st.js";
import { esc, icon } from "../core/ui.js";
import { Page, openNative } from "../core/page.js";
import { picCss, choosePic } from "../core/images.js";
import * as s from "../core/stations.js";
import * as presets from "../core/presets.js";
const svg = (d) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const ART = {
  api: svg("M15 3l-4 4 6 6 4-4M14 10l-4 4M3 15l4-4 6 6-4 4M18 6l3-3M3 21l3-3"),
  model: svg("M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"),
  preset: svg("M3 6h5m4 0h9M3 17h11m4 0h3M8 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0M14 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0"),
  format: svg("M4 8V4h16v4M12 4v16M8 20h8"),
  mcl: svg("M12 2.3c3.1-3.3 7.8.6 5.6 4.4 5.8-1.3 7.2 6.2 1.4 7.4 4 4.1-1.7 9.5-5.6 5.2-2.1 5.4-9.2 2.4-7.1-2.9-5.6 1-7.1-6.4-1.4-7.5C.8 5 6.6-.6 10.5 3.6ZM9.7 12a2.3 2.3 0 1 0 4.6 0 2.3 2.3 0 1 0-4.6 0")
};
const BARS = [4, 9, 6, 14, 8, 12, 5, 8, 4].map((h) => `<b style="height:${h}px"></b>`).join("");
const words = (a, b) => `<div class="words"><span>${esc(a)}</span>${b ? `<small>${esc(b)}</small>` : ""}</div>`;
export async function start(scope, app) {
  await s.ready();
  const persona = await stModule("/scripts/personas.js");
  let page = null;
  scope.add(() => page?.close());
  const listeners = new Set();
  const tell = () => {
    for (const f of [...listeners]) f();
  };
  let timer;
  const later = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      s.capture();
      tell();
    }, 350);
  };
  scope.add(() => clearTimeout(timer));
  for (const e of ["ONLINE_STATUS_CHANGED", "CONNECTION_PROFILE_LOADED", "CHATCOMPLETION_SOURCE_CHANGED", "CHATCOMPLETION_MODEL_CHANGED", "MAIN_API_CHANGED", "OAI_PRESET_CHANGED_AFTER"]) scope.event(e, later);
  let warned = 0;
  globalThis.mcliko_guard = (chat, size, abort) => {
    const why = s.mismatch();
    if (!why) return;
    abort(true);
    if (Date.now() - warned > 1500) {
      warned = Date.now();
      toast(why + "已经停下，没有发送。去「API 连接」里重新选一下站点。", "warning");
    }
  };
  scope.add(() => {
    delete globalThis.mcliko_guard;
  });
  async function run(p, job) {
    try {
      await job();
    } catch (e) {
      if (!(e instanceof s.Stop)) throw e;
      if (e.id && await p.ask("先停一下", e.message, "去处理")) {
        if (p === page) form(e.id);
        else open(() => form(e.id));
      } else if (!e.id) toast(e.message, "warning");
    }
    later();
  }
  let tab = 0, managing = false, query = "", more = false;
  async function open(then) {
    if (page) {
      then?.();
      return;
    }
    tab = 0;
    managing = false;
    query = "";
    more = false;
    const p = page = await Page.create({ id: "api", css: ["api"], label: "API 连接", onClose: () => {
      page = null;
      listeners.delete(draw);
      tell();
    } });
    if (scope.closed) {
      p.close();
      return;
    }
    p.app.innerHTML = `<div class="pg"><div id="top"><button data-a="back" aria-label="返回">${icon("back")}</button><b>API 连接</b><button data-a="add" aria-label="添加站点">${icon("plus")}</button></div><main></main></div>`;
    p.back = () => p.close();
    p.actions({
      back: () => p.close(),
      add: () => form(),
      sites,
      edit: () => form(s.current()?.id || "live"),
      tab(t) {
        tab = +t.dataset.i;
        managing = false;
        query = "";
        draw();
      },
      manage() {
        managing = !managing;
        tab = 0;
        draw();
      },
      use: (t) => run(p, () => {
        s.setModel(t.dataset.m);
        tab = 0;
        query = "";
        draw();
        p.$(".pg").scrollTop = 0;
      }),
      pick,
      manual,
      nick(t) {
        const m = t.dataset.m, el = p.sheet("模型昵称", `<p class="note" style="overflow-wrap:anywhere">${esc(m)}</p><input class="fi" maxlength="26" placeholder="留空恢复原名" value="${esc(s.memo().nick[m] || "")}"><div class="btns"><button class="black" data-a="ok">保存</button></div>`, {
          ok() {
            const v = el.querySelector("input").value.trim(), n = s.memo().nick;
            if (v) n[m] = v;
            else delete n[m];
            save();
            p.hideSheet();
            draw();
            tell();
          }
        });
      },
      up(t) {
        const f = s.memo().fav, i = +t.dataset.i;
        f.splice(i - 1, 0, f.splice(i, 1)[0]);
        save();
        draw();
        tell();
      },
      out(t) {
        s.memo().fav.splice(+t.dataset.i, 1);
        save();
        draw();
        tell();
      },
      hide(t) {
        const m = s.memo();
        m.hideAll = !m.hideAll;
        save();
        t.setAttribute("aria-checked", m.hideAll);
        draw();
      },
      auto(t) {
        document.getElementById("auto-connect-checkbox")?.click();
        t.setAttribute("aria-checked", !!ctx().powerUserSettings.auto_connect);
      },
      more() {
        more = !more;
        draw();
      },
      native() {
        nativeApi();
      },
      test: () => run(p, () => {
        const why = s.mismatch();
        if (why) throw new s.Stop(why + "没有发送。", s.current()?.id);
        document.getElementById("test_api_button")?.click();
      }),
      link: () => run(p, () => s.online() ? s.disconnect() : s.connect())
    });
    p.app.addEventListener("input", (e) => {
      if (e.target.id === "q") {
        query = e.target.value;
        list();
      }
    });
    p.app.addEventListener("change", (e) => {
      if (e.target.id !== "post") return;
      globalThis.jQuery("#custom_prompt_post_processing").val(e.target.value).trigger("change");
      s.memo().post = e.target.value;
      save();
    });
    listeners.add(draw);
    s.capture();
    draw();
    then?.();
  }
  const nativeApi = () => {
    if (!openNative("#sys-settings-button", () => {
      s.capture();
      draw();
      tell();
    })) toast("没有找到原版页面。", "warning");
  };
  function draw() {
    if (!page) return;
    const p = page, top = p.$(".pg").scrollTop, cur = s.current(), m = s.memo(), on = s.online(), now = s.model(), why = s.mismatch(), l = s.live();
    const post = [...document.querySelectorAll("#custom_prompt_post_processing option")];
    p.$("main").innerHTML = `<div class="skyline${on ? "" : " off"}"><div class="status">${ART.api}${on ? "已连接" : "未连接"}<i>${BARS}</i></div><div class="siteLine"><button data-a="sites" aria-label="切换站点"><div class="name"><span class="cut">${esc(cur?.name || (l.chat ? "还没存成站点" : "还没有选站点"))}</span>${icon("down")}</div><small class="cut">${esc(cur ? s.host(cur) : s.liveHost())}　/　${l.chat ? "聊天补全" : "其他接口"}</small></button><button data-a="edit" aria-label="编辑站点">${icon("pen")}</button></div></div>
${why ? `<p class="warn">${esc(why)}现在不会发送，请重新选一次站点。</p>` : ""}
<div class="modelTabs"><button data-a="tab" data-i="0" class="${tab ? "" : "hot"}">常用<sup>${m.fav.length || ""}</sup></button>${m.hideAll ? "" : `<button data-a="tab" data-i="1" class="${tab ? "hot" : ""}">全部<sup>${m.all.length || ""}</sup></button>`}<button data-a="manage">${managing ? "完成" : "编辑常用"}</button></div>
${tab ? `<input type="search" id="q" placeholder="搜索模型 ID 或昵称" value="${esc(query)}">` : ""}
${!managing && !tab && now && !m.fav.includes(now) ? `<div class="line" aria-pressed="true"><i class="ring"></i>${words(m.nick[now] || now, m.nick[now] ? now : "正在使用")}</div>` : ""}
<div id="results"></div>
${managing ? `<div class="btns"><button class="soft" data-a="pick">选择模型</button><button class="soft" data-a="manual">手动输入 ID</button></div><div class="set">隐藏「全部」<button class="sw" role="switch" data-a="hide" aria-label="隐藏全部" aria-checked="${!!m.hideAll}"><i></i></button></div>` : `<h2>接続設定　连接设置</h2><div class="set">自动连接<button class="sw" role="switch" data-a="auto" aria-label="自动连接" aria-checked="${!!ctx().powerUserSettings.auto_connect}"><i></i></button></div>
<button class="set" data-a="more" aria-expanded="${more}">其他参数${icon(more ? "up" : "down")}</button><div class="fold${more ? " o" : ""}"><div>${post.length ? `<label class="ln">提示词后处理<select id="post">${post.map((o) => `<option value="${esc(o.value)}"${o.selected ? " selected" : ""}>${esc(o.textContent.trim())}</option>`).join("")}</select></label>` : ""}<button class="ln" data-a="native">打开原版页面${icon("right")}</button></div></div>
<div class="btns"><button class="soft" data-a="test">发送测试</button><button class="black" data-a="link">${on ? "断开连接" : "连接"}</button></div>`}`;
    p.$(".skyline").style.setProperty("--pic", picCss("api:" + s.idNow()));
    list();
    p.$(".pg").scrollTop = top;
  }
  function list() {
    const m = s.memo(), now = s.model(), q = query.trim().toLowerCase();
    const ids = tab ? m.all.filter((x) => (x + " " + (m.nick[x] || "")).toLowerCase().includes(q)) : m.fav;
    const gone = (x) => m.all.length && !m.all.includes(x);
    page.$("#results").innerHTML = ids.slice(0, 400).map((x, i) => {
      const t = words(m.nick[x] || x, [m.nick[x] ? x : "", gone(x) ? "站点的列表里暂时没有" : ""].filter(Boolean).join("　"));
      return managing ? `<div class="ops"><button data-a="nick" data-m="${esc(x)}" aria-label="改昵称 ${esc(x)}">${t}${icon("pen")}</button><button data-a="up" data-i="${i}" aria-label="上移"${i ? "" : " disabled"}>${icon("up")}</button><button data-a="out" data-i="${i}" aria-label="移出常用">${icon("close")}</button></div>` : `<button class="line" data-a="use" data-m="${esc(x)}" aria-pressed="${x === now}"><i class="ring"></i>${t}${x === now ? icon("check") : ""}</button>`;
    }).join("") || (tab ? `<div class="empty">${m.all.length ? "没有找到模型" : "连接以后，这里会列出站点的模型"}</div>` : `<button class="line" data-a="pick">${icon("plus")}添加常用模型</button>`);
  }
  function pick() {
    const p = page, m = s.memo(), draft = new Set(m.fav), all = [...new Set([...m.all, ...m.fav])];
    if (!all.length) {
      manual();
      return;
    }
    const el = p.sheet("选择常用模型", `<input type="search" placeholder="搜索模型 ID 或昵称"><div class="scroll"></div><div class="btns"><button class="black" data-a="ok"></button></div>`, {
      chk(t) {
        const x = t.dataset.m, on = !draft.has(x);
        if (on) draft.add(x);
        else draft.delete(x);
        t.setAttribute("aria-checked", on);
        t.querySelector(".chk").innerHTML = on ? icon("check") : "";
        count();
      },
      ok() {
        m.fav = [...draft];
        save();
        p.hideSheet();
        draw();
        tell();
      }
    });
    const count = () => {
      el.querySelector(".black").textContent = "保存常用 · " + draft.size;
    };
    const fill = () => {
      const q = el.querySelector("input").value.trim().toLowerCase();
      el.querySelector(".scroll").innerHTML = all.filter((x) => (x + " " + (m.nick[x] || "")).toLowerCase().includes(q)).slice(0, 400).map((x) => `<button class="line" role="checkbox" data-a="chk" data-m="${esc(x)}" aria-checked="${draft.has(x)}">${words(m.nick[x] || x, m.nick[x] ? x : "")}<i class="chk">${draft.has(x) ? icon("check") : ""}</i></button>`).join("") || '<div class="empty">没有找到模型</div>';
    };
    el.querySelector("input").oninput = fill;
    fill();
    count();
  }
  function manual() {
    const p = page, el = p.sheet("手动输入", `<input class="fi" maxlength="160" placeholder="模型 ID" autocapitalize="off" autocorrect="off"><div class="btns"><button class="black" data-a="ok">加入常用</button></div>`, {
      ok() {
        const v = el.querySelector("input").value.trim(), f = s.memo().fav;
        if (!v) return;
        if (!f.includes(v)) f.push(v);
        save();
        p.hideSheet();
        draw();
        tell();
      }
    });
  }
  function sites() {
    const p = page, cur = s.current()?.id;
    const el = p.sheet("切换站点", `<input type="search" placeholder="搜索站名或地址"><div class="scroll"></div><div class="btns"><button class="soft" data-a="add">添加站点</button></div>`, {
      add: () => form(),
      go: (t) => {
        p.hideSheet();
        tab = 0;
        managing = false;
        query = "";
        return run(p, () => s.switchTo(t.dataset.id));
      }
    });
    const fill = () => {
      const q = el.querySelector("input").value.trim().toLowerCase();
      const a = s.profiles().filter((x) => (x.name + " " + s.host(x)).toLowerCase().includes(q));
      el.querySelector(".scroll").innerHTML = a.map((x) => `<button class="line" data-a="go" data-id="${esc(x.id)}"><i class="face"></i>${words(x.name, s.host(x))}${x.id === cur ? icon("check") : ""}</button>`).join("") || `<div class="empty">${s.profiles().length ? "没有匹配的站点" : "还没有站点"}</div>`;
      [...el.querySelectorAll(".face")].forEach((i, k) => {
        i.style.background = picCss("api:" + a[k].id);
        i.style.backgroundSize = "cover";
        i.style.backgroundPosition = "center";
      });
    };
    el.querySelector("input").oninput = fill;
    fill();
  }
  function form(id, draft) {
    const p = page, old = s.profiles().find((x) => x.id === id), l = s.live(), fresh = !old;
    const src0 = old ? s.sourceOf(old) : id === "live" && l.src ? l.src : "custom";
    const v = draft || {
      name: old?.name || "",
      src: src0,
      url: old ? old["api-url"] || "" : id === "live" ? l.url : "",
      proxy: old ? old.proxy === "None" ? "" : old.proxy || "" : "",
      key: old ? old["secret-id"] || "" : id === "live" ? s.keys(src0).find((k) => k.active)?.id || "" : ""
    };
    const locked = old && (old["custom-connection"] || old.mode === "tc");
    const opt = (a, x) => a.map(([k, n]) => `<option value="${esc(k)}"${k === x ? " selected" : ""}>${esc(n)}</option>`).join("");
    const body = () => locked ? '<p class="note">这个站点的连接内容请在原版页面修改，这里可以改名字和图。</p>' : `<label class="ln">来源<select data-k="src">${opt(s.sources(), v.src)}</select></label>
${v.src === "custom" ? `<label class="ln">地址<input data-k="url" inputmode="url" autocapitalize="off" autocorrect="off" placeholder="https://…/v1" value="${esc(v.url)}"></label>` : ""}
${s.canProxy(v.src) ? `<label class="ln">反向代理<select data-k="proxy">${opt([["", "不用，直接连官方"], ...s.proxyNames().map((n) => [n, n])], v.proxy)}</select></label>` : ""}
${v.src !== "custom" && v.proxy ? "" : `<label class="ln">密钥<select data-k="key">${opt([["", s.keys(v.src).length ? "请选择" : "酒馆里还没有"], ...s.keys(v.src).map((k) => [k.id, k.name])], v.key)}</select></label><button class="ln" data-a="key">在酒馆里添加密钥${icon("right")}</button>`}`;
    const el = p.sheet(fresh ? id === "live" ? "存成站点" : "添加站点" : "编辑站点", `<label class="ln">名称<input data-k="name" maxlength="26" placeholder="给站点起个名字" value="${esc(v.name)}"></label><div id="fb">${body()}</div>${old ? `<button class="ln" data-a="pic">换顶部的图${icon("right")}</button>` : ""}${locked ? `<button class="ln" data-a="native">打开原版页面${icon("right")}</button>` : ""}<p id="er" aria-live="polite"></p><div class="btns">${old ? '<button class="soft" data-a="del">删除</button>' : ""}<button class="black" data-a="ok">保存</button></div>`, {
      pic: () => choosePic(p, "api:" + old.id, "顶部的图", () => {
        draw();
      }),
      native() {
        nativeApi();
      },
      async key() {
        const had = new Set(s.keys(v.src).map((k) => k.id));
        try {
          await s.openKeys(v.src);
        } catch (e) {
          if (e instanceof s.Stop) {
            er(e.message);
            return;
          }
          throw e;
        }
        const add = s.keys(v.src).find((k) => !had.has(k.id));
        if (add) v.key = add.id;
        if (page === p && p.layer) el.querySelector("#fb").innerHTML = body();
      },
      async del() {
        if (!await p.ask("删除站点", `「${old.name}」会从酒馆的连接配置里删掉。密钥还留在酒馆里。`, "删除")) return;
        s.removeStation(old.id);
        draw();
        tell();
      },
      async ok() {
        v.name = v.name.trim();
        v.url = v.url.trim();
        if (!v.name) return er("先起个名字");
        if (!locked && v.src === "custom" && !/^https?:\/\/.+/.test(v.url)) return er("地址要以 https:// 或 http:// 开头");
        if (!locked && v.src === "custom" && !v.key && s.keys("custom").length) return er("请选一把密钥。酒馆里存着别的站的密钥，不选会发错。没有密钥的站，添加时存一把空的就行。");
        if (!locked && v.src !== "custom" && !v.proxy && !v.key && s.keys(v.src).length) return er("请选一把密钥");
        const live = s.current()?.id === id;
        let nid;
        try {
          nid = s.saveStation(old?.id, v);
        } catch (e) {
          if (e instanceof s.Stop) return er(e.message);
          throw e;
        }
        p.hideSheet();
        draw();
        tell();
        if (fresh || live) await run(p, () => s.switchTo(nid));
      }
    });
    const er = (t) => {
      el.querySelector("#er").textContent = t;
    };
    el.addEventListener("input", (e) => {
      const k = e.target.dataset.k;
      if (k === "name" || k === "url") {
        v[k] = e.target.value;
        er("");
      }
    });
    el.addEventListener("change", (e) => {
      const k = e.target.dataset.k;
      if (!["src", "proxy", "key"].includes(k)) return;
      v[k] = e.target.value;
      er("");
      if (k === "src") {
        v.proxy = "";
        v.key = "";
      }
      if (k !== "key") el.querySelector("#fb").innerHTML = body();
    });
  }
  async function openSide(p, { native, refresh }) {
    if (p.$("#side")) return;
    const side = document.createElement("div");
    side.id = "side";
    side.innerHTML = `<div class="sky"></div><div class="upper">メニュー<button aria-label="收起菜单" data-a="fold"><span style="display:flex;transform:scaleX(-1)">${icon("arrow")}</span></button></div><div class="who"><img alt=""><div><b class="cut"></b><small>ペルソナ　当前人设</small></div></div>
<h2>接続</h2><div class="duo"><button class="item" data-a="drop" data-i="1"></button><button class="edit" data-a="api" aria-label="管理站点">${icon("write")}</button></div><div class="drop" id="d1"><div></div></div>
<button class="item" data-a="drop" data-i="2"></button><div class="drop" id="d2"><div></div></div>
<h2>生成設定</h2><div class="duo"><button class="item" data-a="drop" data-i="3"></button><button class="edit" data-a="preset" aria-label="管理生成预设">${icon("write")}</button></div><div class="drop" id="d3"><div></div></div>
<button class="item" data-a="format">${ART.format}<span>提示词格式</span><em></em>${icon("right")}</button>
<button id="control" data-a="mcl">${ART.mcl}<b>McLiko</b>${icon("right")}</button>`;
    const edge = document.createElement("button");
    edge.id = "edge";
    edge.dataset.a = "fold";
    edge.setAttribute("aria-label", "返回消息");
    p.app.prepend(side);
    p.app.append(edge);
    const home = p.$(".home");
    home.inert = true;
    const pm = () => ctx().getPresetManager?.("openai");
    let which = 0;
    const sync = () => {
      const c = ctx(), cur = s.current(), now = s.model(), m = s.memo();
      side.querySelector(".sky").style.background = picCss("api:" + s.idNow()) + " center/cover";
      side.querySelector(".who img").src = c.getThumbnailUrl("persona", persona.user_avatar || "");
      side.querySelector(".who b").textContent = c.name1;
      const item = (i, art, name, val, cls) => {
        const b = side.querySelector(`.item[data-i="${i}"]`);
        b.innerHTML = `${art}<span>${name}</span><em class="${cls || ""}">${esc(val)}</em>${icon("down")}`;
        b.setAttribute("aria-expanded", which === i);
      };
      item(1, ART.api, "API 连接", cur?.name || s.liveHost(), s.online() ? "live" : "");
      item(2, ART.model, "模型", now ? m.nick[now] || now : "未选择");
      const preset = pm()?.getSelectedPresetName?.() || "";
      item(3, ART.preset, "生成预设", preset);
      side.querySelector("[data-a=format] em").textContent = c.powerUserSettings.instruct?.enabled ? c.powerUserSettings.instruct.preset || "" : "";
      const fill = (i, arr, sel, add) => {
        side.querySelector(`#d${i}>div`).innerHTML = arr.map(([v, n]) => `<button data-a="set" data-i="${i}" data-v="${esc(v)}" aria-pressed="${v === sel}">${esc(n)}${v === sel ? icon("check") : ""}</button>`).join("") + (arr.length ? "" : `<button data-a="api">${add}</button>`);
      };
      fill(1, s.profiles().map((x) => [x.id, x.name]), cur?.id, "添加站点");
      fill(2, m.fav.map((x) => [x, m.nick[x] || x]), now, "添加常用模型");
      fill(3, (pm()?.getAllPresets?.() || []).map((n) => [n, n]), preset, "");
      [1, 2, 3].forEach((i) => side.querySelector("#d" + i).classList.toggle("o", which === i));
    };
    const fold = () => {
      p.app.classList.remove("open");
      home.inert = false;
      listeners.delete(sync);
      p.back = back;
      setTimeout(() => {
        side.remove();
        edge.remove();
      }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 520);
      refresh?.();
    };
    const back = p.back;
    p.back = fold;
    const old = p.onClose;
    p.onClose = () => {
      listeners.delete(sync);
      old?.();
    };
    const acts = {
      fold,
      api: () => {
        which = 0;
        open();
      },
      format: () => native("format", sync),
      mcl: () => app.openCenter(),
      preset: () => app.api("preset")?.open ? app.api("preset").open() : native("preset", sync),
      drop(t) {
        which = which === +t.dataset.i ? 0 : +t.dataset.i;
        sync();
        if (which) setTimeout(() => side.querySelector("#d" + which)?.scrollIntoView({ block: "nearest", behavior: "smooth" }), 420);
      },
      async set(t) {
        const i = +t.dataset.i, v = t.dataset.v;
        which = 0;
        sync();
        if (i === 1) await run(p, () => s.switchTo(v));
        if (i === 2) await run(p, () => s.setModel(v));
        if (i === 3) {
          await presets.select(v);
          later();
        }
        sync();
      }
    };
    p.actions(acts, side);
    edge.addEventListener("click", fold);
    let x0 = 0;
    p.app.addEventListener("touchstart", (e) => {
      x0 = e.touches[0].clientX;
    }, { passive: true });
    p.app.addEventListener("touchend", (e) => {
      if (p.app.classList.contains("open") && !p.layer && x0 - e.changedTouches[0].clientX > 65) fold();
    }, { passive: true });
    listeners.add(sync);
    s.capture();
    sync();
    void side.offsetWidth;
    p.app.classList.add("open");
  }
  return { open, openSide, onChange: (f) => {
    listeners.add(f);
    return () => listeners.delete(f);
  } };
}
