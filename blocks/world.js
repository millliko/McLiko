import { ctx, settings, save, stModule, inChat, toast } from "../core/st.js";
import { esc, icon } from "../core/ui.js";
import { Page } from "../core/page.js";
import { picCss, choosePic } from "../core/images.js";
const YN = [["null", "跟随全局"], ["true", "是"], ["false", "否"]];
const POS = [[0, "角色定义前"], [1, "角色定义后"], [5, "示例消息前"], [6, "示例消息后"], [2, "作者注释前"], [3, "作者注释后"], [4, "按深度插入"], [7, "锚点（手动调用）"]];
const KIND = [[0, "常驻"], [1, "关键词"], [2, "向量化"]];
const MORE = [
  ["次要关键词", [["keysecondary", "次要关键词", "k"], ["selectiveLogic", "配合方式", "s", [[0, "含任意一个"], [3, "全部都含"], [1, "没有全部含"], [2, "一个都不含"]]]]],
  ["触发节奏", [["sticky", "持续几条消息", "n"], ["cooldown", "冷却几条消息", "n"], ["delay", "满几条消息后才生效", "n"]]],
  ["扫描", [["scanDepth", "扫描最近几条（空=跟随全局）", "n"], ["caseSensitive", "区分大小写", "s", YN], ["matchWholeWords", "匹配整个词", "s", YN]]],
  ["同组只选一条", [["group", "组名", "t"], ["groupWeight", "被选中的权重", "n"], ["useGroupScoring", "按匹配数打分", "s", YN], ["groupOverride", "组内优先", "c"]]],
  ["连锁触发", [["excludeRecursion", "不被其他条目触发", "c"], ["preventRecursion", "不再触发其他条目", "c"], ["delayUntilRecursion", "只在连锁时触发", "c"]]],
  ["也从这些内容里找关键词", [["matchPersonaDescription", "我的人设", "c"], ["matchCharacterDescription", "角色描述", "c"], ["matchCharacterPersonality", "角色性格", "c"], ["matchCharacterDepthPrompt", "角色备注", "c"], ["matchScenario", "场景", "c"], ["matchCreatorNotes", "作者备注", "c"]]],
  ["其他", [["ignoreBudget", "不受字数预算限制", "c"], ["automationId", "自动化 ID", "t"]]]
];
const num = (v) => Number(v) || 0, zh = (a, b) => String(a.comment || "").localeCompare(String(b.comment || ""), "zh");
const SORT = [["优先级", (a, b) => a.disable - b.disable || b.order - a.order], ["自定义", (a, b) => num(a.displayIndex) - num(b.displayIndex)], ["标题 A-Z", zh], ["标题 Z-A", (a, b) => zh(b, a)], ["字数少到多", (a, b) => (a.content || "").length - (b.content || "").length], ["字数多到少", (a, b) => (b.content || "").length - (a.content || "").length], ["深度小到大", (a, b) => a.depth - b.depth], ["深度大到小", (a, b) => b.depth - a.depth], ["顺序小到大", (a, b) => a.order - b.order], ["顺序大到小", (a, b) => b.order - a.order], ["创建早到晚", (a, b) => a.uid - b.uid], ["创建晚到早", (a, b) => b.uid - a.uid], ["概率小到大", (a, b) => a.probability - b.probability], ["概率大到小", (a, b) => b.probability - a.probability]];
const kind = (x) => x.constant ? 0 : x.vectorized ? 2 : 1;
const NK = "没有关键词", sub = (x) => x.constant ? "常驻" : x.vectorized ? "向量化" : (x.key || []).join("、") || NK;
const title = (x) => x.comment || (x.key || []).join("、") || "未命名条目";
export async function start(scope) {
  const wi = await stModule("/scripts/world-info.js");
  if (!wi.loadWorldInfo && !ctx().loadWorldInfo) throw new Error("这个版本没有世界书接口");
  let page = null;
  scope.add(() => page?.close());
  const names = () => ctx().getWorldInfoNames?.() ?? [...wi.world_names || []];
  function books() {
    const c = ctx(), out = new Map(), add = (n, src) => {
      if (n && names().includes(n) && !out.has(n)) out.set(n, src);
    };
    if (inChat()) {
      const g = c.groupId && c.groups.find((x) => x.id == c.groupId);
      const chars = g ? c.characters.filter((x) => g.members.includes(x.avatar)) : [c.characters[c.characterId]].filter(Boolean);
      for (const ch of chars) add(ch.data?.extensions?.world, "角色书");
      for (const ch of chars) {
        const file = ch.avatar.replace(/\.[^/.]+$/, "");
        for (const n of wi.world_info?.charLore?.find((e) => e.name === file)?.extraBooks || []) add(n, "角色附加书");
      }
      add(c.chatMetadata?.[wi.METADATA_KEY || "world_info"], "聊天专属书");
    }
    add(c.powerUserSettings.persona_description_lorebook, "人设绑定书");
    for (const n of wi.selected_world_info || []) add(n, "全局书");
    for (const n of names()) add(n, "未使用");
    return [...out].map(([name, src]) => ({ name, src, global: (wi.selected_world_info || []).includes(name) }));
  }
  async function open(name) {
    if (page) return;
    const p = page = await Page.create({ id: "world", css: ["world"], label: "世界书", onClose: () => {
      page = null;
      document.removeEventListener("visibilitychange", hidden);
      flush();
    } });
    const $ = (i) => p.$("#" + i), hidden = () => {
      if (document.hidden) flush();
    };
    document.addEventListener("visibilitychange", hidden);
    let list = books(), cur = Math.max(0, list.findIndex((b) => b.name === name)), data = null, openUid = null, more = false, sort = 0, seq = 0;
    const B = () => list[cur], entries = () => Object.values(data?.entries || {});
    const tpl = wi.newWorldInfoEntryTemplate || {};
    p.app.innerHTML = `<div class="pg"><main><div class="r bar"><button data-a="back" aria-label="返回">${icon("back")}</button>世界书</div>
<div class="sky" id="sky"><div class="r cap"><span>ワールドブック</span><span class="mono" id="cnt" aria-live="polite"></span></div><button class="nm" data-a="books" id="bb" aria-expanded="false" aria-label="换一本世界书"><strong class="cut" id="ti"></strong><span style="display:flex">${icon("down")}</span><small id="su"></small></button></div>
<div class="fold" id="bf"><div><div id="bl"></div><div class="r lk"><button data-a="pic">换封面图</button><button data-a="native">打开原版页面</button></div></div></div>
<div class="r sec"><b>条目</b><small>エントリー</small><button class="ic" data-a="find" aria-label="搜索">${icon("search")}</button><button class="ic" data-a="add" aria-label="新增条目" style="margin-right:-11px">${icon("plus")}</button></div>
<div class="fold" id="sf"><div><div class="r fbx"><span style="display:flex">${icon("search")}</span><input id="q" type="search" aria-label="搜索条目" placeholder="搜索条目"><select id="so" aria-label="排序">${SORT.map((x, i) => `<option value="${i}">${x[0]}</option>`).join("")}</select></div></div></div>
<div id="ls"></div></main></div>`;
    const fold = (id, v) => {
      $(id).classList.toggle("o", v);
      if (id === "bf") $("bb").setAttribute("aria-expanded", v);
    };
    const count = () => {
      const a = entries(), on = a.filter((x) => !x.disable).length;
      $("cnt").textContent = B() ? `${on} / ${a.length}` : "";
      $("cnt").setAttribute("aria-label", `开启 ${on} 条，共 ${a.length} 条`);
    };
    function head() {
      $("ti").textContent = B()?.name || "还没有世界书";
      $("su").textContent = B()?.src || "";
      count();
      $("sky").style.setProperty("--pic", picCss("world:" + (B()?.name || "")));
      $("bl").innerHTML = list.map((b, i) => `<div class="r bk"><i data-i="${i}"></i><button class="n" data-a="go" data-i="${i}"><span class="cut${i === cur ? " on" : ""}">${esc(b.name)}</span><small>${b.src}${i === cur ? "，正在看" : ""}</small></button><button class="gl${b.global ? " y" : ""}" data-a="glob" data-i="${i}">${b.global ? "取消全局" : "设为全局"}</button></div>`).join("");
      p.$$(".bk>i").forEach((i) => {
        i.style.background = picCss("world:" + list[+i.dataset.i].name);
        i.style.backgroundSize = "cover";
        i.style.backgroundPosition = "center";
      });
    }
    const has = (x, k) => k in x || k in tpl;
    const fld = (x, [k, l, t, o]) => t === "c" ? `<label><span>${l}</span><input type="checkbox" data-k="${k}" data-t="c"${x[k] ? " checked" : ""}></label>` : t === "s" ? `<label><span>${l}</span><select data-k="${k}" data-t="s">${o.map((v) => `<option value="${v[0]}"${String(x[k] ?? null) === String(v[0]) ? " selected" : ""}>${v[1]}</option>`).join("")}</select></label>` : `<label><span>${l}</span><input data-k="${k}" data-t="${t}"${t === "n" ? ' type="number" min="0" placeholder="不设"' : t === "k" ? ' placeholder="用逗号隔开"' : ""} value="${esc(t === "k" ? (x[k] || []).join("、") : x[k])}"></label>`;
    const positions = POS.filter(([v]) => v !== 7 || wi.world_info_position?.outlet !== void 0);
    const form = (x) => `<div class="fm" id="fm" data-u="${x.uid}">${fld(x, ["comment", "名称", "t"])}<label class="bd"><span>正文</span><textarea data-k="content" data-t="raw">${esc(x.content)}</textarea></label>${fld({ _: kind(x) }, ["_", "触发方式", "s", KIND])}<div id="kk"${kind(x) === 1 ? "" : " hidden"}>${fld(x, ["key", "关键词", "k"])}</div>${fld(x, ["position", "插入位置", "s", positions])}<div id="dp"${x.position === 4 ? "" : " hidden"}>${fld(x, ["depth", "深度", "n"])}${fld(x, ["role", "身份", "s", [[0, "系统"], [1, "用户"], [2, "角色"]]])}</div><div id="ol"${x.position === 7 ? "" : " hidden"}>${fld(x, ["outletName", "锚点名称", "t"])}</div>${fld(x, ["order", "顺序", "n"])}${fld(x, ["probability", "触发概率 %", "n"])}<button class="mo" data-a="more" aria-expanded="${more}">更多设置${icon("down")}</button><div class="fold${more ? " o" : ""}" id="mf"><div>${MORE.map(([g, f]) => [g, f.filter((a) => has(x, a[0]))]).filter((g) => g[1].length).map((g) => `<p class="gt">${g[0]}</p>${g[1].map((a) => fld(x, a)).join("")}`).join("")}<button class="mo" data-a="native">限定角色等，去原版页面设置${icon("right")}</button></div></div><div class="r ft"><button class="de" data-a="del" data-i="${x.uid}">删除</button><p id="er" aria-live="polite"></p></div></div>`;
    function rows() {
      const q = $("q").value.trim().toLowerCase();
      const a = entries().filter((x) => [x.comment, (x.key || []).join("、"), x.content].some((t) => String(t || "").toLowerCase().includes(q))).sort(SORT[sort][1]);
      $("ls").innerHTML = a.map((x) => `<div class="it ${x.disable ? "off" : ""}" id="r${x.uid}"><div class="r"><button class="t" data-a="open" data-i="${x.uid}" aria-expanded="${openUid === x.uid}"><span class="hn"><span class="cut">${esc(title(x))}</span><em${sub(x) === NK ? ' class="w"' : ""}>${esc(sub(x))}</em></span><small class="cut">${esc((x.content || "").slice(0, 120)) || "还没写正文"}</small></button><button class="sw" role="switch" aria-checked="${!x.disable}" aria-label="启用${esc(title(x))}" data-a="tog" data-i="${x.uid}"><i></i></button></div>${openUid === x.uid ? form(x) : ""}</div>`).join("") || `<p class="no">${data ? "没有找到条目" : B() ? "正在读取" : "还没有世界书"}</p>`;
    }
    async function load() {
      const my = ++seq;
      data = null;
      openUid = null;
      head();
      rows();
      const d = B() && await ctx().loadWorldInfo(B().name);
      if (my !== seq || page !== p) return;
      data = d ? structuredClone(d) : { entries: {} };
      head();
      rows();
    }
    let chain = Promise.resolve();
    function change(fn) {
      const name2 = B().name;
      const job = chain.then(async () => {
        const d = await ctx().loadWorldInfo(name2);
        if (!d?.entries) throw new Error("没有读到这本世界书");
        const r = fn(d);
        await ctx().saveWorldInfo(name2, d, true);
        ctx().reloadWorldInfoEditor?.(name2);
        if (B()?.name === name2) data = structuredClone(d);
        return r;
      });
      chain = job.catch(() => {
      });
      return job;
    }
    const ORIG = { key: "keys", keysecondary: "secondary_keys", comment: "comment", content: "content", constant: "constant", order: "insertion_order" };
    function mirror(d, uid, k, v) {
      if (!d.originalData || !wi.setWIOriginalDataValue) return;
      if (k === "disable") {
        wi.setWIOriginalDataValue(d, uid, "enabled", !v);
        return;
      }
      const path = ORIG[k] || wi.originalWIDataKeyMap?.[k];
      if (path) wi.setWIOriginalDataValue(d, uid, path, v);
    }
    function patch(uid, o) {
      return change((d) => {
        const e = d.entries[uid];
        if (!e) throw new Error("这条已经不在了");
        for (const [k, v] of Object.entries(o)) {
          if (JSON.stringify(e[k]) === JSON.stringify(v)) continue;
          e[k] = v;
          mirror(d, uid, k, v);
        }
      });
    }
    let dirty = false, timer;
    const say = (t, bad) => {
      const el = $("er");
      if (el) {
        el.textContent = t;
        el.className = bad ? "bad" : "";
      }
    };
    function later() {
      dirty = true;
      clearTimeout(timer);
      timer = setTimeout(flush, 700);
    }
    function flush() {
      clearTimeout(timer);
      const fm = $("fm"), uid = +fm?.dataset.u, old = data?.entries[uid];
      if (!dirty || !fm || !old) return Promise.resolve();
      dirty = false;
      const o = {};
      let why = "";
      for (const n of fm.querySelectorAll("[data-k]")) {
        const v = n.dataset.t === "raw" ? n.value : n.value.trim();
        o[n.dataset.k] = { c: () => n.checked, n: () => v === "" ? null : Math.max(0, Math.round(+v)), k: () => (old[n.dataset.k] || []).join("、") === v ? old[n.dataset.k] || [] : v.split(/[、,，]/).map((w) => w.trim()).filter(Boolean), t: () => v, raw: () => v, s: () => v === "null" ? null : v === "true" ? true : v === "false" ? false : +v }[n.dataset.t]();
      }
      if (!o.comment && old.comment) {
        delete o.comment;
        why = "名称空着，先留原来的";
      }
      if (o.probability === null || o.probability > 100) {
        delete o.probability;
        why = "概率填 0 到 100";
      }
      const k = o._;
      delete o._;
      o.order ??= 100;
      o.depth ??= 4;
      if ("groupWeight" in o) o.groupWeight ??= 100;
      if ("delayUntilRecursion" in o && !!old.delayUntilRecursion === o.delayUntilRecursion) delete o.delayUntilRecursion;
      for (const f of Object.keys(o)) if (!(f in old) && (o[f] === null || o[f] === "" || o[f] === false)) delete o[f];
      if (k !== kind(old)) Object.assign(o, { constant: k === 0, vectorized: k === 2 });
      for (const f of Object.keys(o)) if (JSON.stringify(o[f]) === JSON.stringify(old[f])) delete o[f];
      if (!Object.keys(o).length) {
        say(why, true);
        return Promise.resolve();
      }
      const now = { ...old, ...o }, row = $("r" + uid);
      data.entries[uid] = now;
      if (row) {
        row.querySelector(".hn .cut").textContent = title(now);
        const em = row.querySelector(".hn em");
        em.textContent = sub(now);
        em.className = sub(now) === NK ? "w" : "";
        row.querySelector(".t small").textContent = (now.content || "").slice(0, 120) || "还没写正文";
      }
      return patch(uid, o).then(() => {
        if (+$("fm")?.dataset.u === uid && !dirty) say(why || "已保存", !!why);
      }, (e) => {
        console.error("[McLiko]", e);
        say("没有保存成功", true);
        toast("世界书没有保存成功，刚才的改动还没写进去。", "error");
      });
    }
    p.back = () => p.close();
    p.actions({
      back: () => p.close(),
      books() {
        fold("sf", false);
        fold("bf", !$("bf").classList.contains("o"));
      },
      find() {
        flush();
        const o = !$("sf").classList.contains("o");
        fold("bf", false);
        fold("sf", o);
        if (o) $("q").focus();
        else {
          $("q").value = "";
          rows();
        }
      },
      async go(t) {
        flush();
        cur = +t.dataset.i;
        $("q").value = "";
        fold("bf", false);
        await load();
      },
      pic() {
        if (B()) choosePic(p, "world:" + B().name, "换封面图", head);
      },
      async native() {
        const n = B()?.name, done = flush();
        p.close();
        await done;
        if (n && wi.openWorldInfoEditor) wi.openWorldInfoEditor(n);
        else document.querySelector("#WI-SP-button .drawer-toggle")?.click();
      },
      glob(t) {
        const b = list[+t.dataset.i], sel = document.getElementById("world_info");
        const o = [...sel?.options || []].find((x) => x.textContent === b.name);
        if (!o) {
          toast("没有找到这本书，去原版页面看看。", "warning");
          return;
        }
        o.selected = !b.global;
        globalThis.jQuery(sel).trigger("change");
        const n = B().name;
        list = books();
        cur = Math.max(0, list.findIndex((x) => x.name === n));
        head();
      },
      async tog(t) {
        const uid = +t.dataset.i, e = data.entries[uid], off = !e.disable;
        e.disable = off;
        t.setAttribute("aria-checked", !off);
        t.closest(".it").classList.toggle("off", off);
        count();
        try {
          await patch(uid, { disable: off });
        } catch (err) {
          e.disable = !off;
          rows();
          count();
          throw err;
        }
      },
      open(t) {
        flush();
        const uid = +t.dataset.i;
        openUid = openUid === uid ? null : uid;
        more = false;
        rows();
      },
      more(t) {
        more = !more;
        t.setAttribute("aria-expanded", more);
        fold("mf", more);
      },
      async add() {
        if (!B()) return;
        flush();
        const uid = await change((d) => {
          const e = wi.createWorldInfoEntry(B().name, d);
          e.comment = "新条目";
          e.addMemo = true;
          return e.uid;
        });
        $("q").value = "";
        fold("bf", false);
        openUid = uid;
        more = false;
        head();
        rows();
        $("r" + uid)?.scrollIntoView({ block: "center", behavior: "smooth" });
      },
      async del(t) {
        if (!t.dataset.y) {
          t.dataset.y = 1;
          t.textContent = "再点一次删除";
          t.style.color = "#a33";
          return;
        }
        const uid = +t.dataset.i;
        dirty = false;
        clearTimeout(timer);
        await change((d) => {
          delete d.entries[uid];
          wi.deleteWIOriginalDataValue?.(d, uid);
        });
        openUid = null;
        head();
        rows();
      }
    });
    p.app.addEventListener("change", (e) => {
      const k = e.target.dataset.k;
      if (k) later();
      if (e.target.id === "so") {
        flush();
        sort = +e.target.value;
        openUid = null;
        rows();
      }
      if (k === "position") {
        $("dp").hidden = e.target.value !== "4";
        $("ol").hidden = e.target.value !== "7";
      }
      if (k === "_") $("kk").hidden = e.target.value !== "1";
    });
    p.app.addEventListener("input", (e) => {
      if (e.target.id === "q") {
        flush();
        openUid = null;
        rows();
      } else if (e.target.closest("#fm")) later();
    });
    await load();
  }
  return { open };
}
