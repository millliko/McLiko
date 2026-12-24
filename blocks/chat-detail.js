import { ctx, settings, save, who, whoName, generating, toast, stModule } from "../core/st.js";
import { esc, h } from "../core/ui.js";
import { Page, openNative } from "../core/page.js";
import { v, I, bloom, petal, place } from "../core/decor.js";
import * as chats from "../core/chats.js";
import * as lore from "../core/lore.js";
import { rise, tint, keys } from "./chat-panel.js";
import { changePic } from "./chat-image.js";
const B = 'role="button" tabindex="0"', pen = v(11, 1.8, I.pen), go = v(8, 1.8, "M9 6l6 6-6 6"), dn = v(9, 1.8, I.down);
const H = (t, j, x = "") => `<div class="th"><b>${t}</b><em>${j}</em>${x}</div>`;
const KIND = [["char", "角色"], ["persona", "人设"], ["chat", "聊天"], ["global", "全局"]];
const TABS = ["描述", "开场白", "正则", "世界书"], n1 = (n) => Number(n).toLocaleString("en-US");
const WHO = { 1: "用户的消息", 2: "他的消息", 3: "斜杠命令", 5: "世界书", 6: "思考" };
const PIC = "M6 4.5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2zM4 16l4.5-4.5 4 4 2.5-2.5 5 5M15.5 9h.01";
export async function openDetail(app, o, at) {
  const c0 = ctx(), key = who(), solo = key.startsWith("char:"), home = app.api("home");
  if (!key) return;
  const char = () => solo ? ctx().characters[ctx().characterId] : null, file = () => ctx().getCurrentChatId();
  await lore.ready();
  const regex = solo ? await stModule("/scripts/extensions/regex/engine.js").catch(() => null) : null;
  const off = [], on = (e, f) => {
    const t = c0.eventTypes[e];
    if (t) {
      c0.eventSource.on(t, f);
      off.push(() => c0.eventSource.removeListener(t, f));
    }
  };
  const p = await Page.create({ id: "detail", css: ["chat", "detail"], label: "聊天详情", z: 3400, onClose: () => {
    off.forEach((f) => f());
    o.gone?.();
  } });
  p.app.classList.add("dt");
  tint(p);
  keys(p);
  p.back = () => p.close();
  p.app.innerHTML = `<div class="t1"><div ${B} data-a="back" aria-label="返回">${v(17, 1.8, I.back)}</div><b>聊天详情</b><em>トーク詳細</em><div ${B} data-a="dots" aria-label="导出">${v(16, 2.2, "M5.5 12h.01M12 12h.01M18.5 12h.01")}</div></div><div class="ds"><div class="dw">
<div class="t2" data-s="head"></div>${solo ? `<section data-s="card">${H("人设", "プロフィール", `<div ${B} data-a="native">${pen}编辑</div>`)}<div class="tt" role="tablist">${TABS.map((t, i) => `<div role="tab" tabindex="0" data-a="tab" data-i="${i}">${t}</div>`).join("")}<span></span></div><label class="hf" hidden><input type="search" placeholder="搜索" aria-label="搜索"></label><div class="tb"></div><div class="tm" ${B} data-a="more"></div></section>` : ""}
<section data-s="chat"></section><section data-s="lore"></section><section data-s="others"></section><section data-s="bind"></section><section data-s="pics"></section></div></div>`;
  const S = (n) => p.$(`[data-s=${n}]`), alive = () => p.host.isConnected && who() === key;
  let editSig = false, editName = false;
  function head() {
    const c = ctx(), a = solo ? c.getThumbnailUrl("avatar", char().avatar) : c.groups.find((g) => g.id == c.groupId)?.avatar_url || "img/five.png", w = c.chat.reduce((n, m) => n + (m.mes || "").replace(/\s/g, "").length, 0);
    S("head").innerHTML = `<img alt="" src="${esc(a)}"><div class="t0"><div class="t3 cut">${esc(whoName())}</div>${editSig ? `<label class="t4">${bloom(8)}<input id="si" maxlength="50" placeholder="${o.hi}" value="${esc(settings().signatures[key] || "")}" aria-label="签名"><span ${B} data-a="sigok">好</span></label>` : `<div class="t4" ${B} data-a="sig" aria-label="改签名">${bloom(8)}<span class="cut">${esc(settings().signatures[key] || o.hi)}</span>${pen}</div>`}</div><div class="t5"><b>${n1(c.chat.length)}</b> 話<br>${w >= 1e4 ? `<b>${(w / 1e4).toFixed(1)}</b> 万字` : `<b>${n1(w)}</b> 字`}</div>`;
  }
  const sigDone = () => {
    if (!editSig) return;
    const t = p.$("#si").value.trim(), s = settings().signatures;
    if (t) s[key] = t;
    else delete s[key];
    save();
    editSig = false;
    head();
    o.redraw();
  };
  let tab = 0, wide = false, greet = 0, find = "", openRow = "", tseq = 0;
  const tb = p.$(".tb"), tm = p.$(".tm"), name = (t) => String(t || "").replace(/\{\{char\}\}|<BOT>|<CHAR>/gi, char().name).replace(/\{\{user\}\}|<USER>/gi, ctx().name1);
  const row = (r) => `<div class="te${r.on ? "" : " to"}${openRow === r.id ? " op" : ""}" data-id="${esc(r.id)}">${r.ic}<div ${B} data-a="row"><div class="tn"><span class="cut">${esc(r.name)}</span><em>${r.tag || ""}</em></div><div class="tk">${esc(r.sub)}</div><div class="tc">${esc(openRow === r.id ? r.full : r.text)}</div></div><div class="tx" role="switch" tabindex="0" aria-checked="${r.on}" aria-label="${esc(r.name)}" data-a="sw"></div></div>`;
  const cell = (s) => String(s || "").replace(/\s*\n\s*/g, " ").slice(0, 160), ARROWS = v(14, 1.8, "M4 8h13M13 4l4 4-4 4M20 16H7M11 12l-4 4 4 4");
  const scripts = () => char()?.data?.extensions?.regex_scripts || [];
  let books = [], allowed = true;
  async function rowsOf() {
    if (tab === 2) {
      allowed = !regex?.isScopedScriptsAllowed || regex.isScopedScriptsAllowed(char());
      return [{ rows: scripts().map((s, i) => {
        const a = s.placement || [], both = a.includes(1) && a.includes(2), to = s.replaceString || "空";
        return { id: "r" + i, i, ic: ARROWS, on: !s.disabled, name: s.scriptName || "未命名正则", sub: (both ? ["全部消息"] : a.map((x) => WHO[x]).filter(Boolean)).join("、") + "　" + (s.markdownOnly ? s.promptOnly ? "只改显示和发送" : "只改显示" : s.promptOnly ? "只改发给模型的" : "直接改原文"), text: `${cell(s.findRegex)}　→　${cell(to)}`, full: `${s.findRegex}
→
${to}` };
      }) }];
    }
    const used = new Set((lore.lastUsed() || []).map((x) => x[0] + "/" + x[1]));
    return Promise.all(books.map(async (b) => ({ name: books.length > 1 ? b : "", rows: (await lore.read(b).catch(() => [])).sort((x, y) => (x.displayIndex ?? x.uid) - (y.displayIndex ?? y.uid)).map((e) => ({ id: b + "/" + e.uid, b, u: e.uid, ic: bloom(14, e.constant ? 5 : 1), on: !e.disable, name: lore.nameOf(e), tag: used.has(b + "/" + e.uid) ? "上一话用到" : "", used: used.has(b + "/" + e.uid), sub: e.constant ? "常驻" : (e.key || []).join("　") || "没有关键词", text: cell(e.content), full: e.content || "", body: e.content || "" })) })));
  }
  let data = [];
  const tally = () => {
    const a = data.flatMap((d) => d.rows);
    p.$(".tt span").textContent = a.length ? `启用 ${a.filter((r) => r.on).length} / ${a.length}` : "";
  };
  const foot = () => {
    tm.innerHTML = (wide ? "收起" : "看全部") + dn;
    tm.style.visibility = wide || tb.scrollHeight > tb.clientHeight + 2 ? "" : "hidden";
  };
  function list() {
    const q = find.toLowerCase(), many = data.reduce((n, d) => n + d.rows.length, 0);
    p.$(".hf").hidden = !(wide && tab > 1 && many > 8);
    let left = wide ? 1e4 : 6;
    const html = data.map((d) => {
      const a = d.rows.filter((r) => !q || (r.name + r.sub + r.full).toLowerCase().includes(q)).slice(0, left);
      left -= a.length;
      return a.length ? (d.name ? `<div class="hq"><b class="cut">${esc(d.name)}</b></div>` : "") + a.map(row).join("") : "";
    }).join("");
    tb.innerHTML = (tab === 2 && many && !allowed ? `<div class="ta">原版里还没有允许这张卡的正则，现在都不生效<span ${B} data-a="allow">允许</span></div>` : "") + (html || `<div class="no">${q ? "没有找到" : tab === 2 ? "这张卡没有自带正则" : "这个角色没有绑世界书"}</div>`);
    tally();
    foot();
    if (tab === 3) weigh(++tseq);
  }
  async function weigh(my) {
    for (const r of data.flatMap((d) => d.rows)) {
      const e = [...tb.querySelectorAll(".te")].find((x) => x.dataset.id === r.id);
      if (!e || !r.body) continue;
      r.tk ??= await ctx().getTokenCountAsync(r.body);
      if (my !== tseq || !alive()) return;
      const m = e.querySelector(".tn em"), t = [n1(r.tk) + " tokens", r.used ? "上一话用到" : ""].filter(Boolean).join(" · ");
      if (m) m.textContent = t;
      r.tag = t;
    }
  }
  async function card() {
    if (!solo) return;
    const my = ++tseq, d = char().data || {}, span = p.$(".tt span");
    p.$$(".tt [role=tab]").forEach((e, i) => {
      e.classList.toggle("on", i === tab);
      e.setAttribute("aria-selected", i === tab);
    });
    S("card").classList.toggle("tw", wide);
    if (tab > 1) {
      if (tab === 3) books = lore.ofChar();
      const a = await rowsOf();
      if (my !== tseq) return;
      for (const x of a) for (const r of x.rows) {
        const o2 = data.flatMap((q) => q.rows).find((q) => q.id === r.id && q.body === r.body);
        if (o2?.tk) r.tk = o2.tk;
      }
      data = a;
      list();
      return;
    }
    p.$(".hf").hidden = true;
    data = [];
    if (tab === 0) {
      const t = [d.description ?? char().description, d.personality, d.scenario].map((x) => String(x || "").trim()).filter(Boolean).join("\n\n");
      tb.innerHTML = t ? `<div class="tp">${esc(name(t))}</div>` : '<div class="no">没有写描述</div>';
      span.textContent = "";
      foot();
      if (t) {
        const k = await ctx().getTokenCountAsync(t);
        if (my === tseq) span.textContent = n1(k) + " tokens";
      }
    } else {
      const a = [d.first_mes ?? char().first_mes, ...d.alternate_greetings || []].filter((x) => String(x || "").trim());
      greet = Math.min(greet, Math.max(0, a.length - 1));
      tb.innerHTML = a.length ? `<div class="tp">${esc(name(a[greet]))}</div>` : '<div class="no">没有写开场白</div>';
      span.innerHTML = a.length > 1 ? `<i ${B} data-a="g" data-d="-1" aria-label="上一个">${v(10, 1.8, I.left)}</i>${greet + 1} / ${a.length}<i ${B} data-a="g" data-d="1" aria-label="下一个">${v(10, 1.8, I.right)}</i>` : "";
      foot();
    }
  }
  const turn = (d) => {
    const n = 1 + (char().data?.alternate_greetings || []).filter((x) => String(x || "").trim()).length;
    greet = (greet + d + n) % n;
    tb.scrollTop = 0;
    return card();
  };
  let x0 = null;
  tb?.addEventListener("touchstart", (e) => {
    x0 = [e.touches[0].clientX, e.touches[0].clientY];
  }, { passive: true });
  tb?.addEventListener("touchend", (e) => {
    const t = e.changedTouches[0], dx = t.clientX - x0[0];
    if (tab === 1 && Math.abs(dx) > 50 && Math.abs(dx) > 2 * Math.abs(t.clientY - x0[1])) turn(dx < 0 ? 1 : -1);
  }, { passive: true });
  async function flip(t) {
    const id = t.closest(".te").dataset.id, r = data.flatMap((d) => d.rows).find((x) => x.id === id);
    if (!r) return;
    if (tab === 2 && generating()) {
      toast("正在生成，等它写完再改正则。", "warning");
      return;
    }
    const show = () => {
      t.setAttribute("aria-checked", r.on);
      t.closest(".te").classList.toggle("to", !r.on);
      tally();
    };
    r.on = !r.on;
    show();
    try {
      if (tab === 3) await lore.setOff(r.b, r.u, !r.on);
      else await regexOn(r.i, r.on);
    } catch (e) {
      r.on = !r.on;
      show();
      throw e;
    }
    if (tab === 3) world();
  }
  async function regexOn(i, yes) {
    const s = scripts()[i], box = s.id && document.querySelector(`#saved_scoped_scripts [id="${CSS.escape(s.id)}"] .disable_regex`);
    if (box) {
      if (box.checked === yes) {
        box.checked = !yes;
        box.dispatchEvent(new Event("input", { bubbles: true }));
      }
      allowed = true;
      return;
    }
    s.disabled = !yes;
    await regex.saveScriptsByType(scripts(), regex.SCRIPT_TYPES.SCOPED);
    regex.allowScopedScripts?.(char());
    await ctx().reloadCurrentChat();
  }
  function chat() {
    const c = ctx(), a = chats.moment(c.chat[0]?.send_date), z = chats.moment(c.chat.at(-1)?.send_date), pin = home?.chatPinned(key, file());
    S("chat").innerHTML = H("这段聊天", "このトーク") + `<div class="tr">${editName ? `<input id="cn" value="${esc(file())}" aria-label="聊天名"><span ${B} data-a="nameok">保存</span><span class="dim" ${B} data-a="nameno">取消</span>` : `<b class="cut">${esc(file())}</b>${home ? `<div ${B} data-a="name" aria-label="改名">${v(11, 1.8, I.pen)}</div><div class="tq${pin ? "" : " tf"}" role="switch" tabindex="0" aria-checked="${!!pin}" data-a="pin">${bloom(11, pin ? 5 : 0)}置顶</div>` : ""}`}</div><div class="tu">${a ? `${a.year() === (new Date()).getFullYear() ? "" : a.year() + "年"}${a.month() + 1}月${a.date()}日开始` : ""}${z ? "　　" + chats.since(z) : ""}</div>`;
  }
  let wseq = 0;
  async function world() {
    const my = ++wseq, bs = lore.active(), used = lore.lastUsed(), all2 = await Promise.all(bs.map(async (b) => ({ ...b, es: await lore.read(b.name).catch(() => []) })));
    if (my !== wseq || !alive()) return;
    const of = (b) => (used || []).filter((x) => x[0] === b.name).map((x) => b.es.find((e) => e.uid == x[1])).filter(Boolean);
    const tk = {}, num = {};
    let sum = 0, cnt = 0;
    for (const [w, u, k] of used || []) {
      const b = all2.find((x) => x.name === w), e = (b ? b.es : await lore.read(w).catch(() => [])).find((x) => x.uid == u), kind = b?.kind || k;
      if (!e) continue;
      const t = await ctx().getTokenCountAsync(e.content || "");
      if (my !== wseq || !alive()) return;
      tk[kind] = (tk[kind] || 0) + t;
      num[kind] = (num[kind] || 0) + 1;
      sum += t;
      cnt++;
    }
    const ks = KIND.filter(([k]) => num[k]);
    S("lore").innerHTML = H("世界书", "ワールドブック", `<div ${B} data-a="books">启用 ${bs.length} 本${go}</div>`) + (used ? `<div class="w2">上一话用到<b>${cnt}</b>条<span>约 ${n1(sum)} tokens</span></div>${cnt ? `<div class="w3">${ks.map(([k]) => `<i class="${k}" style="flex:${Math.max(tk[k], sum / 60)}"></i>`).join("")}</div><div class="w4">${ks.map(([k, n]) => `<i class="${k}">${n} ${num[k]}</i>`).join("")}</div>` : ""}` : "") + KIND.map(([k, n]) => {
      const a = all2.filter((b) => b.kind === k);
      return a.length ? `<div class="w5 ${k}"><div class="w6">${n}</div><div class="w7">${a.map((b) => {
        const live = b.es.filter((e) => !e.disable), u = of(b);
        return `<div class="w8" ${B} data-a="book" data-n="${esc(b.name)}"><div class="w9"><span class="cut">${esc(b.name)}</span>${go}</div><div class="wa"><i>${bloom(10)}常驻 ${live.filter((e) => e.constant).length}</i><i>${bloom(10, 1)}关键词 ${live.filter((e) => !e.constant).length}</i></div><div class="wb">${used ? `<em>上一话</em>${esc(u.map(lore.nameOf).join("、")) || "没有用到"}` : ""}</div></div>`;
      }).join("")}</div></div>` : "";
    }).join("") + (bs.length ? "" : '<div class="tu">这段聊天没有启用世界书</div>');
  }
  let rest = null, more = false;
  function others() {
    const a = rest || [];
    S("others").innerHTML = H("其他聊天", "ほかのトーク", `<div ${B} data-a="fresh">新建</div>`) + `<div class="ol">${(more ? a : a.slice(0, 2)).map((f) => `<div class="te" ${B} data-a="goto" data-f="${esc(f.file)}">${v(14, 1.8, "M12 4c-5 0-8.5 3-8.5 7 0 2.4 1.2 4.3 3.2 5.6L6 20.5l4.3-2.6c6 .6 10.2-2.7 10.2-6.9 0-4-3.5-7-8.5-7z")}<div><div class="tn"><span class="cut">${esc(f.file)}</span><em>${f.count ? `第${f.count - 1}話` : ""}</em></div><div class="tc">${esc(f.text) || "暂无正文"}</div></div><div class="tg">${chats.day(f.at)}</div></div>`).join("") || (rest ? '<div class="no">没有别的聊天</div>' : '<div class="no">正在读取</div>')}</div>` + (a.length > 2 ? `<div class="tm${more ? " up" : ""}" ${B} data-a="all">${more ? "收起" : `看全部 ${a.length} 段`}${dn}</div>` : "");
  }
  const pull = async () => {
    try {
      const a = await chats.list(key);
      if (!alive()) return;
      rest = a.filter((f) => f.file !== file());
      others();
    } catch (e) {
      console.warn("[McLiko]", e);
      rest = [];
      others();
    }
  };
  const pm = () => ctx().getPresetManager?.("openai");
  let models = [];
  async function bind() {
    const b = settings().binds[key] || {}, api = await import("../core/stations.js").catch(() => null);
    try {
      await api?.ready();
      models = api ? api.modelChoices() : [];
    } catch {
      models = [];
    }
    if (!alive()) return;
    let lit = "";
    if (b.preset) try {
      const d = await import("../core/presets.js"), q = pm().getCompletionPresetByName(b.preset);
      if (q) lit = `启用 ${d.read(q).list.filter((x) => x.on).length} 条`;
    } catch {
    }
    const m = models.find((x) => x.id === b.model), [mn, ms] = m ? m.name.split(" · ") : [];
    const box = (k, t, x, s) => `<div ${B} data-a="bind" data-k="${k}"><em>${t}</em><b class="cut${x ? "" : " un"}">${esc(x || "未绑定")}</b><small class="cut">${esc(s)}</small></div>`;
    S("bind").innerHTML = H("角色绑定", "いつもの設定") + `<div class="tv">${box("preset", "预设", b.preset, b.preset ? lit : "跟随当前预设")}${box("model", "模型", b.model && (mn || b.model.split("|").slice(1).join("|")), b.model ? m ? ms || "" : "不在常用模型里" : "跟随当前模型")}</div>`;
  }
  async function choose(k) {
    const cur = settings().binds[key]?.[k] || "", a = k === "preset" ? (pm()?.getAllPresets?.() || []).map((n) => [n, n]) : models.map((m) => [m.id, m.name]);
    if (cur && !a.some((x) => x[0] === cur)) a.unshift([cur, cur.split("|").pop()]);
    const q = await rise("bind", k === "preset" ? "预设" : "模型", `<div class="ht"><div><div class="hn">${k === "preset" ? "预设" : "模型"}</div><div class="hj">进这个${solo ? "角色" : "群聊"}的聊天时自动换上</div></div></div><div class="hl">${[["", "未绑定"], ...a].map(([i, n]) => `<div class="hr pk${i === cur ? " on" : ""}" ${B} data-a="use" data-i="${esc(i)}"><p>${esc(n)}</p>${i === cur ? "<small>正在用</small>" : ""}</div>`).join("")}${k === "model" && !models.length ? '<div class="no">先在 API 页给站点选几个常用模型</div>' : ""}</div>`, { z: 3600, max: 460 });
    q.actions({ hide: () => q.hide(), async use(t) {
      q.hide();
      await o.bind(key, k, t.dataset.i);
      bind();
    } });
  }
  const picKey = (f) => f ? "chat:" + key : "user:" + o.me();
  function pics() {
    const one = (f) => {
      const u = settings().images[picKey(f)], a = u && place("f", u);
      return `<div class="u3"><div class="u4 ${f ? "fl" : "dr"}"${a ? ` style="--p:${esc(a.image)}"` : ""}><i></i><i></i></div><div><div class="u5">${f ? "花" : "雨滴"}的图片</div><div class="u6">用在${f ? "角色" : "用户"}消息</div><div class="u7" ${B} data-a="pic" data-f="${f ? 1 : ""}">${v(11, 1.8, PIC)}更换图片</div></div></div>`;
    };
    S("pics").innerHTML = H("装饰图片", "かざりの写真") + `<div class="tv">${solo ? one(true) : ""}${one(false)}</div>`;
  }
  const saveName = async () => {
    const n = p.$("#cn").value.trim(), was = file();
    if (!n || n === was) {
      editName = false;
      chat();
      return;
    }
    if (await home.rename(key, was, n)) {
      const l = settings().lastLore;
      if (l?.key === key && l.file === was && file() !== was) {
        l.file = file();
        save();
      }
      editName = false;
      chat();
      pull();
    }
  };
  const leave = async (fn) => {
    if (await fn()) p.close();
  };
  p.actions({
    back: () => p.close(),
    async dots() {
      const q = await rise("export", "导出这段聊天", `<div class="ht"><div><div class="hn">导出这段聊天</div><div class="hj">書きだし</div></div></div><div class="hl"><div class="pl" ${B} data-a="x" data-f="jsonl">完整记录<small>可以再导入酒馆</small></div><div class="pl" ${B} data-a="x" data-f="txt">纯文字<small>只留对话</small></div></div>`, { z: 3600 });
      q.actions({ hide: () => q.hide(), async x(t) {
        if (generating()) {
          toast("正在生成，等它写完再导出。", "warning");
          return;
        }
        q.hide();
        await chats.dump(t.dataset.f);
      } });
    },
    sig() {
      editSig = true;
      head();
      p.$("#si").focus();
    },
    sigok: sigDone,
    native() {
      ctx().characterId !== void 0 && o.script.select_selected_character?.(ctx().characterId);
      if (!openNative("#rightNavHolder", () => {
        if (alive()) all();
        else p.close();
      })) toast("没有找到原版页面。", "warning");
    },
    tab(t) {
      tab = +t.dataset.i;
      wide = false;
      openRow = find = p.$(".hf input").value = "";
      return card();
    },
    more() {
      wide = !wide;
      if (!wide) {
        openRow = find = p.$(".hf input").value = "";
        const y = S("card").getBoundingClientRect().top - 60;
        if (y < 0) p.$(".ds").scrollTop += y;
      }
      return card();
    },
    g: (t) => turn(+t.dataset.d),
    row(t) {
      const id = t.closest(".te").dataset.id;
      openRow = openRow === id ? "" : id;
      if (openRow && !wide) {
        wide = true;
        return card();
      }
      list();
    },
    sw: flip,
    async allow() {
      if (generating()) {
        toast("正在生成，等它写完再来。", "warning");
        return;
      }
      regex.allowScopedScripts(char());
      const b = document.getElementById("regex_scoped_toggle");
      if (b) b.checked = true;
      await ctx().reloadCurrentChat();
      await card();
    },
    name() {
      editName = true;
      chat();
      p.$("#cn").focus();
    },
    nameok: saveName,
    nameno() {
      editName = false;
      chat();
    },
    pin(t) {
      const x = t.getAttribute("aria-checked") !== "true";
      home.pinChat(key, file(), x);
      chat();
    },
    books() {
      const w = app.api("world");
      if (w) return w.open();
      openNative("#WI-SP-button");
    },
    book(t) {
      const w = app.api("world");
      if (w) return w.open(t.dataset.n);
      openNative("#WI-SP-button");
    },
    goto: (t) => leave(() => chats.open(t.dataset.f)),
    fresh: () => leave(chats.fresh),
    all() {
      more = !more;
      others();
    },
    bind: (t) => choose(t.dataset.k),
    pic: (t) => changePic(t.dataset.f ? "f" : "d", picKey(!!t.dataset.f), () => {
      o.redraw();
      if (alive()) pics();
    })
  });
  p.app.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || e.isComposing) return;
    if (e.target.id === "si") sigDone();
    if (e.target.id === "cn") saveName();
  });
  p.app.addEventListener("focusout", (e) => {
    if (e.target.id === "si") sigDone();
  });
  p.$(".hf input")?.addEventListener("input", (e) => {
    find = e.target.value.trim();
    list();
  });
  p.app.addEventListener("pointerdown", (e) => {
    if (e.target.closest("[data-a=nameok],[data-a=sigok]")) e.preventDefault();
  });
  function all() {
    if (!editSig) head();
    if (!editName) chat();
    pics();
    return Promise.all([card(), world(), bind()]);
  }
  let timer;
  const soon = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (alive() && !editName) {
        card();
        world();
      }
    }, 300);
  };
  off.push(() => clearTimeout(timer));
  for (const e of ["WORLDINFO_UPDATED", "WORLDINFO_SETTINGS_UPDATED"]) on(e, soon);
  on("CHAT_CHANGED", () => {
    if (alive()) {
      if (!editName) {
        chat();
        soon();
      }
    } else p.close();
  });
  others();
  let moved = false;
  p.$(".ds").addEventListener("touchstart", () => {
    moved = true;
  }, { passive: true });
  const full = Promise.all([all(), pull()]);
  if (at) full.then(() => {
    if (alive() && !moved) S(at).scrollIntoView();
  });
  return p;
}
