import { ctx, settings, save, stModule, toast } from "../core/st.js";
import { esc } from "../core/ui.js";
import { Page, openNative } from "../core/page.js";
import * as s from "../core/stations.js";
import * as presets from "../core/presets.js";
import * as fmt from "../core/formats.js";
import { keys } from "./chat-panel.js";
import { openSide, v, B, first } from "./side.js";
const I = { b: "M15 5l-7 7 7 7", p: "M12 5v14M5 12h14", e: "M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19zM14.5 6.5l3 3", d: "M6 9.5l6 6 6-6", r: "M9.5 6l6 6-6 6", c: "M6 12.5l4 4 8-9", s: "M17 17l4 4M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16", u: "M12 19V5M6 11l6-6 6 6", x: "M6 6l12 12M18 6L6 18", k: "M6.5 4h11v16L12 15.8 6.5 20z" };
const MAKERS = [["Claude", /^claude/], ["Gemini", /^(gemini|gemma|learnlm)/], ["DeepSeek", /^deepseek/], ["GPT", /^(gpt|chatgpt|o[1-9](\b|-)|codex)/], ["Grok", /^grok/], ["Qwen", /^(qwen|qwq|qvq)/], ["GLM", /^(glm|chatglm|zai)/], ["Kimi", /^(kimi|moonshot)/], ["MiniMax", /^(minimax|abab)/], ["豆包", /^(doubao|seed)/], ["Mistral", /^(mistral|mixtral|magistral|codestral|ministral|pixtral)/], ["Llama", /^(llama|meta-llama)/], ["Command", /^(command|c4ai)/]];
export function maker(id) {
  let t = String(id).toLowerCase().trim();
  for (let was = ""; was !== t; ) {
    was = t;
    t = t.replace(/^(\[[^\]]*\]|【[^】]*】|\([^)]*\)|（[^）]*）)/, "").replace(/^[\s\-_:：|·]+/, "");
  }
  return MAKERS.find((x) => x[1].test(t.split("/").pop()))?.[0] || MAKERS.find((x) => x[1].test(t))?.[0] || "其他";
}
export async function start(scope, app) {
  await Promise.all([s.ready(), presets.ready(), fmt.ready()]);
  const persona = await stModule("/scripts/personas.js");
  let page = null, fpage = null;
  scope.add(() => {
    page?.close();
    fpage?.close();
  });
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
  fmt.watch(scope, later);
  const linkBtn = document.getElementById("api_button_openai"), linking = () => s.live().chat && !!linkBtn?.classList.contains("disabled");
  scope.observe(linkBtn, { attributes: true, attributeFilter: ["class"] }, later);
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
  let tab = 0, managing = false, query = "", opened = null, F = null, was = "";
  async function open(then) {
    if (page) {
      page.show(true);
      if (typeof then === "function") then();
      return;
    }
    tab = 0;
    managing = false;
    query = "";
    opened = null;
    F = null;
    was = "";
    const p = page = await Page.create({ id: "api", css: ["api"], label: "API 连接", onClose: () => {
      page = null;
      listeners.delete(draw);
      tell();
    } });
    if (scope.closed) {
      p.close();
      return;
    }
    p.app.innerHTML = `<div class="ak" lang="zh-CN"><div class="ra"><u ${B} aria-label="返回" data-a="back">${v(I.b, 17)}</u><div class="rl"></div><u ${B} aria-label="添加站点" data-a="add">${v(I.p, 17)}</u></div><div class="pa"></div></div>`;
    keys(p);
    p.back = () => {
      if (F) leave();
      else p.close();
    };
    p.actions({
      back: () => p.close(),
      add: () => form(),
      edit: () => form(s.current()?.id || "live"),
      shut: () => leave(),
      async site(t) {
        const id = t.dataset.v;
        if (F && !await dropped()) return;
        F = null;
        managing = false;
        query = "";
        opened = null;
        if (id === s.current()?.id && s.online()) {
          draw(1);
          return;
        }
        draw(1);
        await run(p, () => s.switchTo(id));
        draw(1);
      },
      tab(t) {
        tab = +t.dataset.i;
        managing = false;
        query = "";
        draw(1);
      },
      manage() {
        managing = !managing;
        draw();
      },
      use: (t) => run(p, () => {
        s.setModel(t.dataset.m);
        draw();
      }),
      mark(t) {
        const f = s.memo().fav, m = t.dataset.m, i = f.indexOf(m);
        if (i < 0) f.push(m);
        else f.splice(i, 1);
        save();
        draw();
        tell();
      },
      nick(t) {
        const m = t.dataset.m, el = p.sheet("模型昵称", `<p class="note" style="overflow-wrap:anywhere">${esc(m)}</p><input class="fi" maxlength="26" placeholder="留空恢复原名" value="${esc(s.memo().nick[m] || "")}"><div class="btns"><button class="black" data-a="ok">保存</button></div>`, {
          ok() {
            const x = el.querySelector("input").value.trim(), n = s.memo().nick;
            if (x) n[m] = x;
            else delete n[m];
            save();
            p.hideSheet();
            draw();
            tell();
          }
        });
      },
      up(t) {
        const f = s.memo().fav, i = f.indexOf(t.dataset.m);
        if (i > 0) {
          f.splice(i - 1, 0, f.splice(i, 1)[0]);
          save();
          draw();
          tell();
        }
      },
      manual() {
        const el = p.sheet("手动输入", '<input class="fi" maxlength="160" placeholder="模型 ID" autocapitalize="off" autocorrect="off"><div class="btns"><button class="black" data-a="ok">加入常用</button></div>', {
          ok() {
            const x = el.querySelector("input").value.trim(), f = s.memo().fav;
            if (!x) return;
            if (!f.includes(x)) f.push(x);
            save();
            p.hideSheet();
            draw();
            tell();
          }
        });
      },
      group(t) {
        const g = t.dataset.g;
        opened = opened === g ? "" : g;
        list();
      },
      hide() {
        const m = s.memo();
        m.hideAll = !m.hideAll;
        save();
        draw();
      },
      auto() {
        document.getElementById("auto-connect-checkbox")?.click();
        draw();
      },
      more: () => {
        document.getElementById("customize_additional_parameters")?.click();
      },
      native: () => nativeApi(),
      test: () => run(p, () => {
        const why = s.mismatch();
        if (why) throw new s.Stop(why + "没有发送。", s.current()?.id);
        document.getElementById("test_api_button")?.click();
      }),
      link: () => run(p, () => s.online() ? s.disconnect() : s.connect()),
      key: () => F?.key(),
      del: () => F?.del(),
      ok: () => F?.ok()
    });
    p.app.addEventListener("input", (e) => {
      if (e.target.id === "q") {
        query = e.target.value;
        list();
      } else if (F && e.target.dataset.k) F.type(e.target);
    });
    p.app.addEventListener("change", (e) => {
      if (e.target.id === "post") {
        globalThis.jQuery("#custom_prompt_post_processing").val(e.target.value).trigger("change");
        s.memo().post = e.target.value;
        save();
        draw();
      } else if (F && e.target.dataset.k) F.choose(e.target);
    });
    listeners.add(draw);
    s.capture();
    draw(1);
    if (typeof then === "function") then();
  }
  const nativeApi = () => {
    if (!openNative("#sys-settings-button", () => {
      s.capture();
      draw();
      tell();
    })) toast("没有找到原版页面。", "warning");
  };
  const sw = (a, on, t) => `<div class="f" role="switch" tabindex="0" aria-checked="${!!on}" data-a="${a}"><div>${t}</div><i class="sw${on ? " on" : ""}"></i></div>`;
  function draw(fresh) {
    if (!page) return;
    const p = page, cur = s.current(), rl = p.$(".rl");
    const html = s.profiles().map((x) => `<div class="st" ${B} data-a="site" data-v="${esc(x.id)}"><u>${first(x.name)}</u><span>${esc(x.name)}</span></div>`).join("");
    if (html !== was) {
      const y2 = rl.scrollTop, one = !was;
      was = html;
      rl.innerHTML = html;
      rl.scrollTop = y2;
      if (one) requestAnimationFrame(() => rl.querySelector(".on")?.scrollIntoView({ block: "nearest" }));
    }
    const lit = F ? F.id : cur?.id;
    rl.querySelectorAll(".st").forEach((e) => {
      e.classList.toggle("on", e.dataset.v === lit);
      e.setAttribute("aria-pressed", e.dataset.v === lit);
    });
    if (F) return;
    const m = s.memo(), on = s.online(), wait = linking(), now = s.model(), why = s.mismatch(), l = s.live(), pa = p.$(".pa"), y = fresh === 1 ? 0 : pa.querySelector(".bd")?.scrollTop || 0;
    if (tab === 1 && m.hideAll) tab = 0;
    if (p.root.activeElement?.id === "q" && fresh !== 1) {
      list();
      return;
    }
    pa.innerHTML = `<div class="hd"><div><b>${esc(cur?.name || (l.chat ? "还没存成站点" : "还没有选站点"))}</b><small><i class="${on && !wait ? "on" : ""}"></i><span>${wait ? "正在连接" : on ? "已连接" : "未连接"}　${esc(cur ? s.host(cur) : s.liveHost())}</span></small></div><u ${B} aria-label="编辑站点" data-a="edit">${v(I.e, 15)}</u></div>${why ? `<p class="n bad">${esc(why)}现在不会发送，请重新选一次站点。</p>` : ""}
<div class="now"><div><small>当前模型</small><b>${esc(now ? m.nick[now] || now : "还没有选")}</b>${m.nick[now] ? `<small>${esc(now)}</small>` : ""}</div><span class="bt" ${B} data-a="test">发送测试</span></div>
<div class="sg">${["常用", "全部", "设置"].map((x, i) => i === 1 && m.hideAll ? "" : `<span class="t${tab === i ? " on" : ""}" ${B} data-a="tab" data-i="${i}" aria-pressed="${tab === i}">${x}${i < 2 ? `<em>${(i ? m.all : m.fav).length || ""}</em>` : ""}</span>`).join("")}${tab ? "" : `<span class="e" ${B} data-a="manage">${managing ? "完成" : "编辑"}</span>`}</div>
${tab === 1 ? `<div class="qb"><label class="q">${v(I.s, 13)}<input id="q" type="search" placeholder="搜索模型" aria-label="搜索模型" value="${esc(query)}"></label></div>` : ""}<div class="bd${fresh === 1 ? " fd" : ""}"></div>`;
    list();
    pa.querySelector(".bd").scrollTop = y;
  }
  function line(m, x, now) {
    const on = x === now, ed = managing && !tab, fav = m.fav.includes(x), gone = !tab && m.all.length && !m.all.includes(x);
    const sub = [m.nick[x] ? x : "", gone ? "列表里暂时没有" : ""].filter(Boolean).join("　"), A = `data-m="${esc(x)}"`;
    return `<div class="m${on && !ed ? " on" : ""}" ${ed ? "" : `${B} data-a="use" ${A} aria-pressed="${on}"`}><div><b>${esc(m.nick[x] || x)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</div>${ed ? `<u aria-label="改昵称" ${B} data-a="nick" ${A}>${v(I.e, 13)}</u><u ${B} aria-label="上移" data-a="up" ${A}>${v(I.u, 13)}</u><u ${B} aria-label="移出常用" data-a="mark" ${A}>${v(I.x, 13)}</u>` : (tab ? `<u ${B} aria-label="${fav ? "移出常用" : "加入常用"}" class="${fav ? "s" : ""}" data-a="mark" ${A}><svg width="14" height="14" viewBox="0 0 24 24"${fav ? ' style="fill:currentColor"' : ""}><path d="${I.k}"/></svg></u>` : "") + `<u class="c">${v(I.c, 11)}</u>`}</div>`;
  }
  function list() {
    const box = page?.$(".pa .bd");
    if (!box || F) return;
    const m = s.memo(), now = s.model();
    if (!tab) {
      const a = !managing && now && !m.fav.includes(now) ? [now, ...m.fav] : m.fav;
      box.innerHTML = a.map((x) => line(m, x, now)).join("") + (m.fav.length ? "" : `<p class="n">${m.hideAll ? "点「编辑」，手动输入模型 ID。" : "在「全部」里点书签，就会加到这里。"}</p>`) + (managing ? `<div class="f" ${B} data-a="manual"><div>手动输入模型 ID</div><span>${v(I.r, 12)}</span></div>` : "");
    } else if (tab === 1) {
      const q = query.trim().toLowerCase(), G = new Map();
      for (const x of m.all) if (!q || (x + " " + (m.nick[x] || "")).toLowerCase().includes(q)) {
        const g = maker(x);
        if (!G.has(g)) G.set(g, []);
        G.get(g).push(x);
      }
      const names = [...MAKERS.map((x) => x[0]), "其他"].filter((g) => G.has(g));
      if (opened === null) opened = names.find((g) => G.get(g).includes(now)) || names[0] || "";
      let left = 300;
      box.innerHTML = names.map((g) => {
        const o = !!q || opened === g, a = G.get(g), show = o ? a.slice(0, Math.max(0, left)) : [];
        left -= show.length;
        return `<div class="g${o ? " o" : ""}" ${B} data-a="group" data-g="${esc(g)}" aria-expanded="${o}">${g}<em>${a.length}</em>${v(I.d, 13)}</div>${show.map((x) => line(m, x, now)).join("")}${o && show.length < a.length ? '<p class="n">太多了，搜索一下能更快找到。</p>' : ""}`;
      }).join("") || `<p class="n">${m.all.length ? "没有找到模型" : "连接以后，这里会列出站点的模型。"}</p>`;
    } else {
      const post = [...document.querySelectorAll("#custom_prompt_post_processing option")], extra = document.getElementById("customize_additional_parameters"), can = extra && s.live().chat && getComputedStyle(extra).display !== "none";
      box.innerHTML = sw("auto", ctx().powerUserSettings.auto_connect, "自动连接") + (post.length ? `<label class="f"><div>提示词后处理</div><span class="se"><b>${esc((post.find((o) => o.selected) || post[0]).textContent.trim())}</b>${v(I.r, 12)}</span><select id="post" aria-label="提示词后处理">${post.map((o) => `<option value="${esc(o.value)}"${o.selected ? " selected" : ""}>${esc(o.textContent.trim())}</option>`).join("")}</select></label>` : "") + (can ? `<div class="f" ${B} data-a="more"><div>附加参数</div><span>${v(I.r, 12)}</span></div>` : "") + sw("hide", s.memo().hideAll, "隐藏「全部」") + `<div class="f" ${B} data-a="native"><div>打开原版 API 页面</div><span>${v(I.r, 12)}</span></div><div class="fo"><span ${B} data-a="link">${s.online() ? "断开连接" : "连接"}</span></div>`;
    }
  }
  const dropped = async () => !F?.dirty || await page.ask("还没有保存", "改过的内容还没有保存，要放弃吗？", "放弃", "继续编辑");
  async function leave() {
    if (!await dropped()) return;
    F = null;
    draw(1);
  }
  async function form(id) {
    if (F && !await dropped()) return;
    const p = page, old = s.profiles().find((x2) => x2.id === id), l = s.live(), fresh = !old;
    const src0 = old ? s.sourceOf(old) : id === "live" && l.src ? l.src : "custom";
    const x = {
      name: old?.name || "",
      src: src0,
      url: old ? old["api-url"] || "" : id === "live" ? l.url : "",
      proxy: old ? old.proxy === "None" ? "" : old.proxy || "" : "",
      key: old ? old["secret-id"] || "" : id === "live" ? s.keys(src0).find((k) => k.active)?.id || "" : ""
    };
    const locked = old && (old["custom-connection"] || old.mode === "tc");
    const pick = (k, t, a, off) => {
      const now = a.find((o) => o[0] === x[k]) || a[0];
      return `<label class="l">${t}<div class="i"><b>${esc(now?.[1] || "")}</b>${v(I.d, 13)}<select data-k="${k}" aria-label="${t}"${off ? " disabled" : ""}>${a.map(([y, n]) => `<option value="${esc(y)}"${y === now?.[0] ? " selected" : ""}>${esc(n)}</option>`).join("")}</select></div></label>`;
    };
    const text = (k, t, o = "") => `<label class="l">${t}<div class="i"><input data-k="${k}" ${o} value="${esc(x[k])}"></div></label>`;
    const body = () => locked ? '<p class="n">这个站点的连接内容请在原版页面修改，这里可以改名字。</p>' : pick("src", "来源", s.sources()) + (x.src === "custom" ? text("url", "地址", 'inputmode="url" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="https://…/v1"') : "") + (s.canProxy(x.src) ? pick("proxy", "反向代理", [["", "不用，直接连官方"], ...s.proxyNames().map((n) => [n, n])]) : "") + (x.src !== "custom" && x.proxy ? "" : pick("key", "密钥", [["", s.keys(x.src).length ? "请选择" : "酒馆里还没有"], ...s.keys(x.src).map((k) => [k.id, k.name])]) + '<p class="n">密钥存在酒馆里，这里只显示名字。</p>');
    F = { id: old?.id || "", dirty: false };
    const paint = () => {
      const y = p.$(".pa .bd")?.scrollTop || 0;
      p.$(".pa").innerHTML = `<div class="hd"><div><b>${fresh ? id === "live" ? "存成站点" : "添加站点" : "编辑站点"}</b></div><u ${B} aria-label="关闭" data-a="shut">${v(I.x, 16)}</u></div><div class="bd">${text("name", "名称", 'maxlength="26" placeholder="给站点起个名字"')}<div id="fb">${body()}</div><p id="er" class="n bad" aria-live="polite"></p><div class="fo">${locked ? `<span ${B} data-a="native">打开原版页面</span>` : x.src !== "custom" && x.proxy ? "" : `<span ${B} data-a="key">管理密钥</span>`}<span class="p" ${B} data-a="ok">保存</span></div>${old ? `<div class="fo rm"><span ${B} data-a="del">删除站点</span></div>` : ""}</div>`;
      p.$(".pa .bd").scrollTop = y;
    };
    const er = (t) => {
      const e = p.$("#er");
      if (e) e.textContent = t;
    }, mine = F;
    Object.assign(F, {
      type(e) {
        const k = e.dataset.k;
        if (k === "name" || k === "url") {
          x[k] = e.value;
          mine.dirty = true;
          er("");
        }
      },
      choose(e) {
        const k = e.dataset.k;
        if (!["src", "proxy", "key"].includes(k)) return;
        x[k] = e.value;
        mine.dirty = true;
        if (k === "src") {
          x.proxy = "";
          x.key = "";
        }
        paint();
      },
      async key() {
        const had = new Set(s.keys(x.src).map((k) => k.id));
        try {
          await s.openKeys(x.src);
        } catch (e) {
          if (e instanceof s.Stop) {
            er(e.message);
            return;
          }
          throw e;
        }
        const all = s.keys(x.src), add = all.find((k) => !had.has(k.id));
        if (add) {
          x.key = add.id;
          mine.dirty = true;
        } else if (x.key && !all.some((k) => k.id === x.key)) {
          x.key = "";
          mine.dirty = true;
        }
        if (page === p && F === mine) paint();
      },
      async del() {
        if (!await p.ask("删除站点", `「${old.name}」会从酒馆的连接配置里删掉。密钥还留在酒馆里。`, "删除")) return;
        s.removeStation(old.id);
        F = null;
        draw(1);
        tell();
      },
      async ok() {
        x.name = x.name.trim();
        x.url = x.url.trim();
        if (!x.name) return er("先起个名字");
        if (!locked && x.src === "custom" && !/^https?:\/\/.+/.test(x.url)) return er("地址要以 https:// 或 http:// 开头");
        if (!locked && x.src === "custom" && !x.key && s.keys("custom").length) return er("请选一把密钥。酒馆里存着别的站的密钥，不选会发错。没有密钥的站，添加时存一把空的就行。");
        if (!locked && x.src !== "custom" && !x.proxy && !x.key && s.keys(x.src).length) return er("请选一把密钥");
        const live = s.current()?.id === id;
        let nid;
        try {
          nid = s.saveStation(old?.id, x);
        } catch (e) {
          if (e instanceof s.Stop) return er(e.message);
          throw e;
        }
        F = null;
        draw(1);
        tell();
        if (fresh || live) await run(p, () => s.switchTo(nid));
      }
    });
    paint();
    p.$(".pa .bd").classList.add("fd");
    draw();
  }
  async function openFormat() {
    if (fpage) {
      fpage.show(true);
      return;
    }
    fpage = await (await import("./format.js")).open({ listeners, tell, onClose: () => {
      fpage = null;
      tell();
    } });
    if (scope.closed) fpage?.close();
  }
  return {
    open,
    openFormat,
    openSide: (p, { native, refresh }) => openSide(p, { app, persona, listeners, run, later, native, refresh, linking, openApi: open, addSite: () => form(), openFormat }),
    onChange: (f) => {
      listeners.add(f);
      return () => listeners.delete(f);
    }
  };
}
