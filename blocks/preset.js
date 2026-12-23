import { ctx, save, toast } from "../core/st.js";
import { esc, icon, DOTS } from "../core/ui.js";
import { Page, openNative } from "../core/page.js";
import { picCss, choosePic } from "../core/images.js";
import * as d from "../core/presets.js";
const svg = (p) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
const TUNE = svg("M3 6h5m4 0h9M3 17h11m4 0h3M8 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0M14 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0");
const ROLES = [["system", "系统"], ["user", "用户"], ["assistant", "助手"]];
const role = (r) => ROLES.find((x) => x[0] === (r || "system"))?.[1] || r;
const place = (p) => p.injection_position === 1 ? `聊天中深度 ${p.injection_depth ?? 4}` : "按列表顺序";
const opt = (a, v) => a.map(([k, n]) => `<option value="${esc(k)}"${String(k) === String(v) ? " selected" : ""}>${esc(n)}</option>`).join("");
const pad = (n) => String(n).padStart(2, "0");
const vname = (v) => v ? "v" + v : "";
const title = (p) => String(p.name || "").trim() || "未命名";
const when = (t) => {
  const x = new Date(t);
  return `${x.getMonth() + 1}月${x.getDate()}日 ${pad(x.getHours())}:${pad(x.getMinutes())}`;
};
const failed = () => toast("这次改动没有存进预设文件，请检查网络后再试。", "error");
const TAGS = ["", "自改", "自缝", "自建"];
const tagsHtml = (t) => `<span class="lab">个人标记</span><div id="tags">${TAGS.map((n) => `<button aria-pressed="${t === n}" data-a="tag" data-t="${n}">${n || "无"}</button>`).join("")}<input placeholder="自定义" maxlength="10" value="${esc(TAGS.includes(t) ? "" : t)}"></div>`;
function tagsBind(el) {
  const box = el.querySelector("#tags"), inp = box.querySelector("input"), on = (b) => box.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
  inp.addEventListener("input", () => on(inp.value.trim() ? null : box.firstElementChild));
  return { tag(t) {
    inp.value = "";
    on(t.getAttribute("aria-pressed") === "true" ? box.firstElementChild : t);
  }, read: () => inp.value.trim() || box.querySelector("[aria-pressed=true]")?.dataset.t || "" };
}
const pickFile = (p, ok) => {
  const i = document.createElement("input");
  i.type = "file";
  i.accept = ".json,.settings,application/json";
  i.hidden = true;
  i.addEventListener("change", async () => {
    const f = i.files[0];
    i.remove();
    if (!f) return;
    try {
      await ok(await d.parse(f), f.name.replace(/\.(json|settings)$/i, ""));
    } catch (e) {
      if (!(e instanceof d.Stop)) throw e;
      toast(e.message, "warning");
    }
  });
  p.app.append(i);
  i.click();
};
export async function start(scope) {
  await d.ready();
  let page = null, over = null;
  scope.add(() => {
    d.flush();
    page?.close();
  });
  let state = "", fade;
  const showState = () => {
    const el = page?.$("#saved");
    if (el) {
      el.textContent = state === "bad" ? "没有保存成功" : "已保存";
      el.className = state;
    }
  };
  d.onSaved((ok) => {
    clearTimeout(fade);
    state = ok ? "ok" : "bad";
    showState();
    if (ok) fade = setTimeout(() => {
      state = "";
      showState();
    }, 3500);
  });
  scope.add(() => {
    clearTimeout(fade);
    d.onSaved(null);
  });
  const later = () => {
    if (page && !over && !page.layer) draw();
  };
  scope.event("OAI_PRESET_CHANGED_AFTER", later);
  scope.event("PRESET_RENAMED", (e) => {
    if (e?.apiId === "openai") d.renamed(e.oldName, e.newName);
  });
  scope.event("OAI_PRESET_IMPORT_READY", (e) => {
    if (e?.data?.prompts && e.presetName) return d.setBase(e.presetName, e.data, d.versionIn(e.presetName)).catch((x) => console.warn("[McLiko] 原文件没有留成", x));
  });
  let opened = new Set(), query = "", finding = false, busy = false;
  const key = (s, i) => s.g + "#" + i;
  async function open() {
    if (page) {
      page.show(true);
      draw();
      return;
    }
    opened = new Set();
    query = "";
    finding = false;
    d.session();
    const p = page = await Page.create({ id: "preset", css: ["api", "preset"], label: "生成预设", onClose: () => {
      page = null;
      over = null;
      d.flush();
    } });
    if (scope.closed) {
      p.close();
      return;
    }
    p.app.innerHTML = `<div class="pg"><div id="top"><button data-a="back" aria-label="返回">${icon("back")}</button><b>生成预设</b><button data-a="more" aria-label="更多">${DOTS}</button></div><main></main></div>`;
    p.back = () => over ? over.back() : p.close();
    p.actions({
      back: () => p.close(),
      more,
      names,
      params,
      edit: (t) => edit(t.dataset.id),
      add: () => edit(""),
      copy: () => stitch(),
      update,
      find() {
        finding = !finding;
        query = "";
        draw();
        if (finding) p.$("#q")?.focus();
      },
      fold(t) {
        const k = t.dataset.k;
        if (query) {
          query = "";
          finding = false;
          opened.add(k);
          draw();
          return;
        }
        if (!opened.delete(k)) opened.add(k);
        list();
      },
      sw(t) {
        const on = t.getAttribute("aria-checked") !== "true";
        d.toggle(t.dataset.id, on, failed);
        t.setAttribute("aria-checked", on);
        t.closest(".pEntry").classList.toggle("off", !on);
        count();
      }
    }, p.$(".pg"));
    p.app.addEventListener("input", (e) => {
      if (e.target.id === "q") {
        query = e.target.value;
        list();
      }
    });
    const { list: l, src } = d.live(), secs = d.sections(l, (g) => d.groupName(src, g));
    if (secs.length === 1) opened.add(key(secs[0], 0));
    draw();
  }
  const view = () => {
    const { list: l, src } = d.live();
    return d.sections(l, (g) => d.groupName(src, g));
  };
  const small = () => {
    const [t, tp] = d.params();
    return `${t.name} ${t.v}　·　${tp.name} ${tp.v}`;
  };
  function draw() {
    if (!page) return;
    const p = page, top = p.$(".pg").scrollTop, name = d.current(), all = d.names();
    p.$("main").innerHTML = `<div class="skyline pSky"><div class="status">プリセット<span>${pad(all.indexOf(name) + 1)} / ${pad(all.length)}</span></div><button class="pName" data-a="names" aria-label="切换预设"><strong class="cut">${esc(name)}</strong>${icon("down")}<small>${esc(vname(d.memo(name).ver))}</small></button></div>
<div class="pTools"><button data-a="copy">${icon("merge")}从其他预设添加</button><button data-a="update">${icon("refresh")}更新当前预设</button></div>
<button class="pParam" data-a="params">${TUNE}生成参数<small>${esc(small())}</small>${icon("right")}</button>
<div class="pHead"><b>提示词</b><small>プロンプト</small><span id="saved" aria-live="polite"></span><button aria-label="搜索" data-a="find">${icon("search")}</button><button aria-label="新增条目" data-a="add">${icon("plus")}</button></div>
${finding ? `<input type="search" id="q" placeholder="搜索名称或正文" value="${esc(query)}">` : ""}<div id="rows"></div>`;
    p.$(".skyline").style.setProperty("--pic", picCss("preset:" + name));
    showState();
    list();
    p.$(".pg").scrollTop = top;
  }
  function list() {
    const pg = page.$(".pg"), top = pg.scrollTop;
    const q = query.trim().toLowerCase(), tags = d.marks();
    page.$("#rows").innerHTML = view().map((s, i, all) => {
      const k = key(s, i), show = !s.name || opened.has(k) || !!q;
      const items = s.items.filter((x) => !q || (title(x.p) + " " + (x.p.content || "")).toLowerCase().includes(q));
      if (q && !items.length) return "";
      const rows = show ? items.map((x) => `<div class="pEntry${x.on ? "" : " off"}"><div class="pCaption"><span class="cut">${esc(title(x.p))}</span>${tags[x.id] ? `<em class="cut">${esc(tags[x.id])}</em>` : ""}</div><button aria-label="编辑 ${esc(title(x.p))}" data-a="edit" data-id="${esc(x.id)}">${icon("pen")}</button>${d.canToggle(x.p) ? `<button class="sw" role="switch" aria-checked="${x.on}" aria-label="启用 ${esc(title(x.p))}" data-a="sw" data-id="${esc(x.id)}"><i></i></button>` : '<span class="sw"></span>'}</div>`).join("") : "";
      return `<div class="pBlock">${s.name ? `<button class="pGroup" aria-expanded="${show}" data-a="fold" data-k="${esc(k)}">${icon(show ? "down" : "right")}<span class="cut">${esc(s.name)}</span><small></small></button>` : all.length > 1 ? '<div class="pLoose">不在分组里</div>' : ""}${rows}</div>`;
    }).join("") || '<p class="empty">没有找到相关条目</p>';
    count();
    pg.scrollTop = top;
  }
  function count() {
    const by = new Map(view().map((s, i) => [key(s, i), s]));
    page.$$(".pGroup").forEach((b) => {
      const s = by.get(b.dataset.k);
      if (s) b.querySelector("small").textContent = `${s.items.filter((x) => x.on).length} / ${s.items.length}`;
    });
  }
  const reveal = (id) => {
    const secs = view(), i = secs.findIndex((s) => s.items.some((x) => x.id === id));
    if (i >= 0) opened.add(key(secs[i], i));
    draw();
    page?.$(`[data-id="${CSS.escape(id)}"]`)?.closest(".pEntry").scrollIntoView({ block: "center" });
  };
  async function work(job) {
    if (busy) return false;
    busy = true;
    try {
      await job();
      return true;
    } catch (e) {
      if (e instanceof d.Stop) toast(e.message, "warning");
      else {
        console.error("[McLiko]", e);
        toast("没有写入，预设还是原来的样子。", "error");
      }
      return false;
    } finally {
      busy = false;
    }
  }
  function names() {
    const cur = d.current(), p = page;
    const el = p.sheet("切换预设", `<input type="search" placeholder="搜索预设"><div class="scroll"></div>`, { async go(t) {
      p.hideSheet();
      const n = t.dataset.n;
      if (n === cur) return;
      await d.flush();
      opened = new Set();
      await d.select(n);
    } });
    const fill = () => {
      const q = el.querySelector("input").value.trim().toLowerCase();
      el.querySelector(".scroll").innerHTML = d.names().filter((n) => n.toLowerCase().includes(q)).map((n) => `<button class="ln" data-a="go" data-n="${esc(n)}"><span class="cut">${esc(n)}</span>${n === cur ? icon("check") : ""}</button>`).join("") || '<p class="empty">没有找到预设</p>';
    };
    el.querySelector("input").oninput = fill;
    fill();
  }
  function params() {
    const p = page, el = p.sheet("生成参数", d.params().map((x) => `<div class="param"><div><span>${x.name}</span><input type="number" inputmode="decimal" data-k="${x.k}" min="${x.min}" max="${x.max}" step="${x.step}" value="${x.v}" aria-label="${x.name}"></div><input type="range" data-k="${x.k}" min="${x.min}" max="${x.max}" step="${x.step}" value="${x.v}" aria-label="${x.name}"></div>`).join("") + '<div class="btns"><button class="black" data-a="ok">完成</button></div>', { ok: () => p.hideSheet() }, () => draw());
    el.addEventListener("input", (e) => {
      if (e.target.type === "range") e.target.closest(".param").querySelector("[type=number]").value = e.target.value;
    });
    el.addEventListener("change", (e) => {
      const t = e.target;
      if (!t.dataset.k || t.value === "" || !Number.isFinite(+t.value)) return;
      const v = Math.min(+t.max, Math.max(+t.min, +t.value));
      d.setParam(t.dataset.k, v, failed);
      t.closest(".param").querySelectorAll("input").forEach((x) => {
        x.value = v;
      });
    });
  }
  function edit(id) {
    const p = page, now = d.live(), old = now.list.find((x2) => x2.id === id), x = old?.p || d.fresh(), fixed = !!x.marker;
    const secs = view(), at = old ? secs.findIndex((s) => s.items.includes(old) || s.items.some((y) => y.id === id)) : Math.max(0, secs.findIndex((s, i) => opened.has(key(s, i))));
    const others = (s) => s.items.filter((y) => y.id !== id);
    const posOpts = (i) => opt([[0, "放在最前"], ...others(secs[i]).map((y, k) => [k + 1, `在「${title(y.p)}」之后`])], old && i === at ? secs[i].items.findIndex((y) => y.id === id) : others(secs[i]).length);
    const el = p.sheet(old ? "编辑条目" : "新增条目", `<label class="ln">名称<input data-k="name" placeholder="条目名称" value="${esc(x.name || "")}"${fixed ? " disabled" : ""}></label>
${fixed ? '<p class="note" style="margin-top:12px">这一条的内容由酒馆自动填入，这里可以改位置和标记。</p>' : `<span class="lab">提示词正文</span><textarea data-k="content">${esc(x.content || "")}</textarea><label class="ln">角色<select data-k="role">${opt(ROLES, x.role || "system")}</select></label><label class="ln">插入位置<select data-k="pos">${opt([[0, "按列表顺序"], [1, "聊天中指定深度"]], x.injection_position ?? 0)}</select></label><label class="ln" id="dp"${x.injection_position === 1 ? "" : " hidden"}>深度<input data-k="depth" type="number" inputmode="numeric" min="0" value="${x.injection_depth ?? 4}"></label>`}
${tagsHtml(d.marks()[id] || "")}
<span class="lab">放在哪里</span>${secs.length > 1 ? `<label class="ln">分组<select data-k="sec">${opt(secs.map((s, i) => [i, s.name || "不在分组里"]), at)}</select></label>` : ""}<label class="ln">位置<select data-k="at">${posOpts(at)}</select></label>
<div class="btns">${old && !x.system_prompt && !fixed ? '<button class="soft" data-a="del">删除</button>' : ""}<button class="black" data-a="ok">保存</button></div>`, {
      tag: (t) => tags.tag(t),
      async del() {
        if (!await p.ask("删除条目", `「${title(x)}」会从这套预设里删掉。删之前会自动备份，可以从右上角恢复。`, "删除")) return;
        if (await work(() => d.layout(d.live().list.filter((y) => y.id !== id), "删除条目之前", { drop: id }))) {
          d.setMark(id, "");
          draw();
        }
      },
      async ok() {
        const g = (k) => el.querySelector(`[data-k=${k}]`)?.value;
        if (!fixed && !g("name").trim()) {
          el.querySelector("[data-k=name]").focus();
          return;
        }
        const patch = fixed ? {} : { name: g("name").trim(), content: g("content"), role: g("role"), injection_position: +g("pos") };
        if (patch.injection_position === 1) patch.injection_depth = Math.max(0, Math.round(+g("depth") || 0));
        const si = +(g("sec") ?? at), pos = +g("at"), tag = tags.read(), moved = !old || si !== at || pos !== secs[at].items.findIndex((y) => y.id === id);
        p.hideSheet();
        if (!moved) {
          if (Object.keys(patch).some((k) => patch[k] !== (x[k] ?? d.F[k] ?? ""))) d.rewrite(id, patch, failed);
          d.setMark(id, tag);
          draw();
          return;
        }
        const item = { id: old?.id || x.identifier, p: { ...x, ...patch }, on: old ? old.on : true, g: secs[si].g };
        const next = secs.flatMap((s, i) => {
          const a = others(s).slice();
          if (i === si) a.splice(pos, 0, item);
          return a;
        });
        if (!secs[si].name && secs.length === 1) d.settle(next, (y) => y === item);
        if (await work(() => d.layout(next, old ? "移动条目之前" : "新增条目之前"))) {
          d.setMark(item.id, tag);
          reveal(item.id);
        }
      }
    });
    const tags = tagsBind(el);
    el.addEventListener("change", (e) => {
      if (e.target.dataset.k === "pos") el.querySelector("#dp").hidden = e.target.value !== "1";
      if (e.target.dataset.k === "sec") el.querySelector("[data-k=at]").innerHTML = posOpts(+e.target.value);
    });
  }
  function more() {
    const p = page, m = d.memo(), name = d.current();
    p.sheet("更多", `<span class="lab">预设备份</span>${m.backups.map((b, i) => `<button class="ln" data-a="back1" data-i="${i}"><span class="two"><span>${when(b.at)}</span><small>${esc([vname(b.ver), b.why].filter(Boolean).join("　"))}</small></span>${icon("right")}</button>`).join("") || '<p class="note">改动之前会在这里留一份备份。</p>'}
<span class="lab">其他</span><button class="ln" data-a="imp">导入预设${icon("right")}</button><button class="ln" data-a="exp">导出这套预设${icon("right")}</button><button class="ln" data-a="native">打开原版预设页${icon("right")}</button><button class="ln" data-a="pic">换顶部的图${icon("right")}</button>`, {
      back1(t) {
        const b = m.backups[+t.dataset.i];
        p.sheet("恢复这份备份", `<p class="note">${when(b.at)}　${esc([vname(b.ver), b.why].filter(Boolean).join("　"))}<br>现在的内容也会先备份一份，站点和密钥不变。</p><div class="btns"><button class="soft" data-a="n">取消</button><button class="black" data-a="y">确认恢复</button></div>`, {
          n: () => more(),
          async y() {
            p.hideSheet();
            if (await work(() => d.restore(b))) {
              toast("已经恢复。", "success");
              draw();
            }
          }
        });
      },
      imp() {
        p.hideSheet();
        document.getElementById("import_oai_preset")?.click();
      },
      async exp() {
        p.hideSheet();
        await d.flush();
        document.getElementById("export_oai_preset")?.click();
      },
      native,
      pic: () => choosePic(p, "preset:" + name, "顶部的图", draw)
    });
  }
  async function native() {
    await d.flush();
    if (!openNative("#ai-config-button", draw)) toast("没有找到原版页面。", "warning");
  }
  function stitch(move) {
    const p = page, stamp = d.mark(), name = d.current(), L = d.live();
    const dest = move ? move.list : L.list, nameOf = move ? move.nameOf : (g) => d.groupName(L.src, g);
    const root = document.createElement("div"), prev = over;
    root.className = "over";
    root.id = "stitch";
    p.app.append(root);
    let stage = !!move, src = "", fileName = "", pool = [], secs = [], chosen = new Set(), bag = [], sel = new Set(), layout = [], undo = [], slot = "", size = 1, expanded = new Set([0]), shown = new Set(), q = "";
    const $ = (s) => root.querySelector(s), pending = () => {
      const a = new Set(layout.flatMap((s) => s.items.filter((x) => typeof x === "number")));
      return bag.filter((i) => !a.has(i));
    };
    const end = () => {
      root.remove();
      over = prev;
      if (move) move.end();
      else draw();
    };
    function load(preset, label, fname) {
      src = label;
      fileName = fname || "";
      pool = [];
      chosen.clear();
      expanded = new Set([0]);
      q = "";
      const r = d.read(preset), add = (a) => a.filter((x) => !x.p.marker && typeof x.p.content === "string").map((x) => pool.push({ p: { ...x.p, name: title(x.p) }, on: x.on, tag: "" }) - 1);
      secs = d.sections(r.list, (g) => d.groupName(preset, g)).map((s) => [s.name || "提示词", add(s.items)]);
      secs.push(["没放进列表的", add(r.rest)]);
      secs = secs.filter((s) => s[1].length);
    }
    const layouts = () => d.sections(dest.map((x) => ({ ...x })), nameOf).map((s) => ({ g: s.g, name: s.name, items: s.items }));
    function frame() {
      root.innerHTML = `<div class="jTop"><button data-a="back" aria-label="返回">${icon("back")}</button><b>${stage ? "选择插入位置" : "从其他预设添加"}</b><small>${stage ? "02" : "01"} / 02</small></div><div class="jScroll"><div><div class="skyline jHero"><div class="status">${stage ? "追加先　放入" : "読み込み　来源"}<span class="cut">${stage ? esc((move ? "重新放置" : fileName || src) + "　→　" + name) : "放入　" + esc(name)}</span></div><div class="jName">${stage ? `<strong class="cut">${esc(name)}</strong>` : `<button data-a="sources"><strong class="cut">${esc(fileName || src || "选择来源")}</strong>${icon("down")}</button><button data-a="file">${icon("file")}本地 JSON</button>`}</div></div>
${stage ? '<div class="jTip"></div>' : `<div class="jFind">${icon("search")}<input type="search" id="jq" placeholder="搜索名称或正文"></div>`}<div id="jList"></div></div></div><div id="dock"></div>`;
      $(".skyline").style.setProperty("--pic", picCss("preset:" + (stage ? name : fileName || src)));
      drawList();
      dock();
    }
    function drawList() {
      const k = q.trim().toLowerCase();
      $("#jList").innerHTML = (stage ? layout.map((s, g) => {
        const open2 = !s.name || shown.has(g);
        const row = (i) => slot === g + "-" + i ? `<button id="jInsert" data-a="insert" data-g="${g}" data-i="${i}"${sel.size ? "" : " disabled"}>${icon("plus")}${sel.size ? `在这里插入 ${sel.size} 条` : "请先选择待添加条目"}</button>` : "";
        return `<section><button class="jGroup" data-a="fold" data-g="${g}">${s.name ? icon(open2 ? "down" : "right") : ""}<span class="cut">${esc(s.name || (layout.length > 1 ? "不在分组里" : "提示词"))}</span><small>${s.items.length}</small></button>${open2 ? `<button class="jStart" data-a="slot" data-g="${g}" data-i="0">${s.name ? "放在组首" : "放在最前"}</button>${row(0)}${s.items.map((x, i) => {
          const added = typeof x === "number", e = added ? pool[x] : x;
          return `<div class="jItem${added ? " new" : ""}${slot === g + "-" + (i + 1) ? " here" : ""}"${added ? ` data-n="${x}"` : ""}><button data-a="slot" data-g="${g}" data-i="${i + 1}"><span>${esc(title(e.p))}</span>${added ? "<em>待保存</em>" : ""}</button>${added ? `<button aria-label="编辑" data-a="edit" data-i="${x}">${icon("pen")}</button><button aria-label="放回" data-a="take" data-i="${x}">${icon("turn")}</button>` : ""}</div>${row(i + 1)}`;
        }).join("")}` : ""}</section>`;
      }) : secs.map(([n, ids], g) => {
        const a = ids.filter((i) => !k || (title(pool[i].p) + " " + pool[i].p.content).toLowerCase().includes(k)), open2 = k || expanded.has(g);
        if (!a.length) return "";
        return `<section><div class="jLine"><button class="jGroup" data-a="fold" data-g="${g}">${icon(open2 ? "down" : "right")}<span class="cut">${esc(n)}</span><small>${a.length}</small></button><button class="jAll" data-a="all" data-ids="${a}">${a.every((i) => chosen.has(i)) ? "取消全选" : "全选"}</button></div>${open2 ? a.map((i) => `<div class="jLine jPick"><button class="jCheck" aria-label="选择 ${esc(title(pool[i].p))}" aria-pressed="${chosen.has(i)}" data-a="toggle" data-i="${i}">${icon("check")}</button><button class="jPreview" data-a="toggle" data-i="${i}"><span>${esc(title(pool[i].p))}</span><small>${esc(pool[i].p.content.replace(/\s+/g, " ").trim().slice(0, 95)) || "空白条目"}</small></button><button aria-label="编辑正文" data-a="edit" data-i="${i}">${icon("pen")}</button></div>`).join("") : ""}</section>`;
      })).join("") || `<p class="empty">${stage || pool.length ? "没有找到条目" : "先选一套预设，或者选一个本地 JSON"}</p>`;
    }
    function dock() {
      const el = $("#dock");
      if (!stage) {
        el.className = "";
        el.innerHTML = `<div class="jLine jFoot"><span>已选 <b>${pad(chosen.size)}</b> 条</span><button class="jBlack" data-a="next"${chosen.size ? "" : " disabled"}>下一步 ${icon("right")}</button></div>`;
        return;
      }
      const a = pending(), y = $(".jChips")?.scrollTop || 0;
      $(".jTip").textContent = a.length ? "选好下方条目，再点列表中的任一条，插在它后面。" : "全部放好啦。点弯箭头可单独放回，完成后保存。";
      el.className = "size" + size;
      el.innerHTML = `<div id="grip"><i></i><button data-a="resize" aria-label="展开或收起待添加区域">待添加 <b>${pad(a.length)}</b>${icon(size ? "down" : "up")}</button><button data-a="undo"${undo.length ? "" : " disabled"}>${icon("turn")} 撤回</button>${a.length ? `<button data-a="all" data-ids="${a}">${sel.size === a.length ? "取消全选" : "全选"}</button>` : ""}</div>
${size && a.length ? `<div class="jChips">${a.map((i) => `<button aria-pressed="${sel.has(i)}" data-a="toggle" data-i="${i}">${sel.has(i) ? icon("check") : ""}<span>${esc(title(pool[i].p))}</span></button>`).join("")}</div>` : ""}
${size || !a.length ? `<div class="jLine jFoot"><button data-a="cancel">取消</button><small>已放置　${bag.length - a.length} / ${bag.length}</small><button class="jBlack" data-a="finish"${a.length ? " disabled" : ""}>完成 ${icon("check")}</button></div>` : ""}`;
      if ($(".jChips")) $(".jChips").scrollTop = y;
      const grip = $("#grip");
      let y0 = 0;
      grip.addEventListener("touchstart", (e) => {
        y0 = e.touches[0].clientY;
      }, { passive: true });
      grip.addEventListener("touchend", (e) => {
        const m = e.changedTouches[0].clientY - y0;
        if (Math.abs(m) > 20) {
          size = Math.max(0, Math.min(2, size + (m < 0 ? 1 : -1)));
          dock();
        }
      }, { passive: true });
    }
    const keep = () => undo.push({ layout: layout.map((s) => ({ ...s, items: s.items.slice() })), sel: new Set(sel) });
    const refresh = () => {
      const el = $(".jScroll"), y = el.scrollTop;
      drawList();
      dock();
      el.scrollTop = y;
      $("#jInsert")?.scrollIntoView({ block: "nearest" });
    };
    const begin = () => {
      stage = true;
      bag = [...chosen].sort((a, b) => a - b);
      sel = new Set(bag);
      layout = layouts();
      undo = [];
      size = 1;
      slot = "";
      shown = new Set(layout.length > 1 ? [0] : []);
      frame();
    };
    const leave = async (t, fn) => {
      if (pending().length < bag.length && !await p.ask(t, "这次放置的位置会被清空，原预设保持不变。", "确认", "继续放置")) return;
      fn();
    };
    const back = () => {
      if (move || !stage) return stage ? leave("取消重新放置？", end) : end();
      return leave("返回重新选择？", () => {
        stage = false;
        slot = "";
        frame();
      });
    };
    async function finish() {
      if (pending().length) return;
      const added = layout.flatMap((s) => s.items.filter((x) => typeof x === "number")).map((i) => pool[i].p);
      if (!move) {
        const c = d.clashes(added, dest.map((x) => x.p));
        if (c.length && !await p.ask("有同名的变量", `「${c.slice(0, 6).join("」「")}」在原预设里也有。两条都开着的话，排在后面的会盖掉前面的。`, "照样添加", "再看看")) return;
      }
      const ids = [], out = layout.flatMap((s) => s.items.map((x) => {
        if (typeof x !== "number") return { ...x };
        const e = pool[x], np = move ? e.p : d.fresh(e.p), id = np.identifier;
        ids.push([id, e.tag]);
        return { ...move ? e.item : {}, id, p: np, on: e.on, g: s.g };
      }));
      if (!d.sections(out, nameOf).some((s) => s.name)) d.settle(out, (x) => ids.some((y) => y[0] === x.id));
      if (move) {
        move.accept(out);
        end();
        return;
      }
      if (d.mark() !== stamp) {
        toast("这期间预设在别处改过了，没有写入。请重新来一次。", "warning");
        return;
      }
      if (!await work(() => d.layout(out, "添加条目之前"))) return;
      for (const [id, t] of ids) if (t) d.setMark(id, t);
      end();
      reveal(ids[0][0]);
    }
    p.actions({
      back,
      cancel: () => leave(move ? "取消重新放置？" : "取消这次添加？", end),
      finish,
      sources() {
        p.sheet("选择来源", d.names().filter((n) => n !== name).map((n) => `<button class="ln" data-a="go" data-n="${esc(n)}"><span class="cut">${esc(n)}</span>${n === src && !fileName ? icon("check") : ""}</button>`).join("") || '<p class="empty">没有别的预设，可以选本地 JSON</p>', { go(t) {
          p.hideSheet();
          load(d.file(t.dataset.n), t.dataset.n);
          frame();
        } });
      },
      file: () => pickFile(p, (j, n) => {
        load(j, "", n);
        frame();
      }),
      fold(t) {
        const g = +t.dataset.g, s = stage ? shown : expanded;
        if (q && !stage) {
          q = "";
          $("#jq").value = "";
          s.add(g);
        } else if (!s.delete(g)) s.add(g);
        drawList();
      },
      toggle(t) {
        const i = +t.dataset.i, s = stage ? sel : chosen;
        if (!s.delete(i)) s.add(i);
        refresh();
      },
      all(t) {
        const a = t.dataset.ids.split(",").map(Number), s = stage ? sel : chosen, on = !a.every((i) => s.has(i));
        a.forEach((i) => on ? s.add(i) : s.delete(i));
        refresh();
      },
      async next() {
        const rest = pool.map((x, i) => i).filter((i) => !chosen.has(i)), need = d.partners([...chosen].map((i) => pool[i].p), rest.map((i) => pool[i].p), dest.map((x) => x.p));
        if (need.length) {
          const ids = rest.filter((i) => need.includes(pool[i].p)), names2 = ids.slice(0, 8).map((i) => title(pool[i].p)).join("、");
          if (await p.ask(`还有 ${ids.length} 个配套条目，要一起带走吗？`, names2 + (ids.length > 8 ? " 等" : ""), "一起带走", "不用")) ids.forEach((i) => chosen.add(i));
        }
        begin();
      },
      slot(t) {
        const k = t.dataset.g + "-" + t.dataset.i;
        slot = slot === k ? "" : k;
        if (!sel.size && pending().length) size = 1;
        refresh();
      },
      insert(t) {
        if (!sel.size) return;
        keep();
        const add = bag.filter((i) => sel.has(i));
        layout[+t.dataset.g].items.splice(+t.dataset.i, 0, ...add);
        slot = "";
        sel.clear();
        refresh();
        $(`[data-n="${add[0]}"]`)?.scrollIntoView({ block: "nearest" });
      },
      take(t) {
        const i = +t.dataset.i;
        keep();
        layout.forEach((s) => {
          s.items = s.items.filter((x) => x !== i);
        });
        sel = new Set([i]);
        size = 1;
        slot = "";
        refresh();
      },
      undo() {
        if (!undo.length) return;
        ({ layout, sel } = undo.pop());
        slot = "";
        size = 1;
        refresh();
      },
      resize() {
        size = size ? 0 : 1;
        dock();
      },
      edit(t) {
        const i = +t.dataset.i, e = pool[i];
        const el = p.sheet(stage ? "编辑待添加条目" : "条目预览", `<label class="ln">名称<input data-k="name" value="${esc(e.p.name)}"></label><span class="lab">提示词正文</span><textarea>${esc(e.p.content)}</textarea><p class="note">${role(e.p.role)}　·　${place(e.p)}　·　仅修改副本</p>${tagsHtml(e.tag)}<div class="btns"><button class="black" data-a="ok">${stage || chosen.has(i) ? "保存修改" : "选中这条"}</button></div>`, {
          tag: (b) => tags.tag(b),
          ok() {
            const n = el.querySelector("[data-k=name]").value.trim();
            if (!n) return;
            e.p = { ...e.p, name: n, content: el.querySelector("textarea").value };
            e.tag = tags.read();
            if (!stage) chosen.add(i);
            p.hideSheet();
            refresh();
          }
        });
        const tags = tagsBind(el);
      }
    }, root);
    root.addEventListener("input", (e) => {
      if (e.target.id === "jq") {
        q = e.target.value;
        drawList();
      }
    });
    over = { back };
    if (move) {
      pool = move.loose.map((x) => ({ p: x.p, on: x.on, tag: "", item: x }));
      chosen = new Set(pool.keys());
      begin();
    } else {
      const n = d.names().find((x) => x !== name);
      if (n) load(d.file(n), n);
      frame();
    }
  }
  async function update() {
    const p = page, name = d.current();
    await d.flush();
    let next = null, nextName = "", old = await d.base(name), has = !!old, oldName = "", el;
    const body = () => `<p class="note">选作者发的新版文件。你开着和关着的条目都不会变，改过的地方会先问你。</p><button class="ln" data-a="next">作者新版<small>${esc(nextName || "选择 JSON")}</small></button><button class="ln" data-a="old"><span class="two"><span>作者旧版原文件</span></span><small>${has && !oldName ? "已经留着" : esc(oldName || "可以不选")}</small></button>${old ? "" : '<p class="note" style="margin-top:10px">有旧版原文件，就能分清哪些是你改的。没有的话，不一样的地方会一条一条问你。</p>'}<label class="ln">新版本号<input data-k="ver" maxlength="16" placeholder="可以不填" value="${esc(d.versionIn(nextName))}"></label><div class="btns"><button class="black" data-a="go"${next ? "" : " disabled"}>开始对比</button></div>`;
    const re = () => {
      if (p.layer === el) el.querySelector(".sb").innerHTML = body();
    };
    el = p.sheet("更新当前预设", body(), {
      next: () => pickFile(p, (j, n) => {
        next = j;
        nextName = n;
        re();
      }),
      old: () => pickFile(p, (j, n) => {
        old = j;
        oldName = n;
        re();
      }),
      go() {
        const ver = el.querySelector("[data-k=ver]").value.trim();
        p.hideSheet();
        review(d.plan(next, old), ver);
      }
    });
  }
  function review(pl, ver) {
    const p = page, name = d.current(), was = d.memo().ver, root = document.createElement("div");
    root.className = "over";
    root.id = "review";
    p.app.append(root);
    const ch = {};
    let positioned = null;
    const left = () => pl.tasks.filter((t) => !ch[t.id]).length;
    const res = () => {
      const r = d.merge(pl, ch);
      return positioned ? { ...r, list: positioned, loose: [] } : r;
    };
    const state2 = (x) => x.on ? "开启" : "关闭";
    const end = () => {
      root.remove();
      over = null;
      draw();
    };
    const back = async () => {
      if (Object.keys(ch).length && !await p.ask("先不更新？", "刚才的选择不会保留，预设保持不变。", "离开", "继续")) return;
      end();
    };
    const LAB = { mine: "用我的", author: "用新版", edit: "已合并", keep: "保留", remove: "不要" };
    const tname = (t) => t.kind === "ext" ? t.name : title(t.x.p);
    const why = (t) => ({ del: "作者已删除，你想留下吗？", lost: "新版里没有这条，你想留下吗？", gone: "你以前删掉了这条，要加回来吗？", ext: "你和新版里的不一样" })[t.kind] || `${t.known ? "你和作者都改了" : "你的和新版不一样："}${t.fields.map((f) => d.FNAME[f]).join("、")}`;
    const sum = (n, v, html) => `<details><summary>${n}<small>${v}</small></summary><div class="uInfo">${html}</div></details>`;
    const all = (a) => a.map((x) => esc(title(x.p))).join("、") || "无";
    function paint() {
      const y = root.querySelector(".jScroll")?.scrollTop || 0, n = left(), loose = res().loose, need = !n && loose.length;
      root.innerHTML = `<div class="jTop"><button data-a="back" aria-label="返回">${icon("back")}</button><b>更新预设</b><small></small></div><div class="jScroll"><div><div class="skyline uHero"><div class="status">アップデート</div><div class="versions"><strong class="cut">${esc(name)}</strong><span>${esc(was || "现在")}</span>${icon("arrow")}<b>${esc(ver || "新版")}</b></div></div>
<div class="uSafe">${icon("shield")}已有条目的开关沿用你的设置</div><div class="uHead">需要你决定 <small>確認</small><em>${pl.tasks.length - n} / ${pl.tasks.length}</em></div>
${pl.tasks.map((t, i) => `<button class="uRow" data-a="task" data-i="${i}"><i class="uType">${icon(ch[t.id] ? "check" : t.kind === "gone" ? "plus" : t.kind === "del" || t.kind === "lost" ? "minus" : "pen")}</i><span>${esc(tname(t))}<small>${esc(why(t))}</small></span><em>${ch[t.id] ? LAB[ch[t.id].type] : t.kind === "both" ? "对照" : "选择"}</em>${icon("right")}</button>`).join("") || '<p class="note" style="margin-top:12px">没有冲突</p>'}
${need ? `<button class="uRow" data-a="move"><i class="uType">${icon("arrow")}</i><span>${all(loose)}<small>原来相邻的条目已移除，请重新放置</small></span>${icon("right")}</button>` : ""}
<div class="uHead">自动处理 <small>変更点</small></div>
${sum("沿用我的开关", pl.existing.length + " 条", pl.existing.map(({ x, a }) => `<div>${esc(title(a.p))}　${state2(x)}${a.on !== x.on ? "　·　作者默认" + state2(a) : ""}</div>`).join(""))}
${sum("保留个人内容", pl.extra.length + pl.mineOnly.length + " 条", `个人添加　${all(pl.extra)}<br>仅自己修改　${all(pl.mineOnly)}<br>个人标记跟着保留的条目走。`)}
${sum("跟随作者更新", `新增 ${pl.added.length}　修改 ${pl.follow.length}`, [...pl.added.map((x) => [x, "新增 · " + state2(x)]), ...pl.follow.map((x) => [x, "修改"])].map(([x, s]) => `<div class="uList"><b>${esc(title(x.p))}</b>　${s}
${esc((x.p.content || "").slice(0, 600))}</div>`).join("") || "无")}
${sum("生成参数与排序", "跟随新版", pl.params.map((x) => `${x.name}　${esc(x.a)} → ${esc(x.b)}`).join("<br>") + "<br>站点和密钥不变。<br>个人条目尽量跟随原来相邻的条目。")}
</div></div><div class="uBottom"><div class="note">更新前自动备份</div><button class="jBlack" data-a="next">${n ? "继续处理" : need ? "重新放置" : "预览结果"} ${icon("right")}</button></div>`;
      root.querySelector(".skyline").style.setProperty("--pic", picCss("preset:" + name));
      root.querySelector(".jScroll").scrollTop = y;
    }
    const choose = (t, type, body) => {
      ch[t.id] = { type, body };
      positioned = null;
      p.hideSheet();
      paint();
    };
    function task(i) {
      const t = pl.tasks[i];
      const btns = (a, b, la, lb) => `<div class="btns"><button class="soft" data-a="a">${la}</button><button class="black" data-a="b">${lb}</button></div>`;
      const acts = (a, b) => ({ a: () => choose(t, a), b: () => choose(t, b) });
      if (t.kind === "ext") {
        p.sheet(t.name, `<p class="note">这部分是整份一起换的，不能逐条合并。</p>${btns(0, 0, "用我的", "用新版")}`, acts("mine", "author"));
        return;
      }
      if (t.kind !== "both") {
        p.sheet(tname(t), `<p class="note">${{ del: "作者在新版中移除了这条。保留后仍可使用。", lost: "可能是你自己加的，也可能是作者移除的。", gone: "加回来的话，开关按作者默认，现在是" + state2(t.x) + "。" }[t.kind]}</p><div class="pBody">${esc(t.x.p.content || "（没有正文）")}</div>${btns(0, 0, t.kind === "gone" ? "不加" : "不要了", t.kind === "gone" ? "加回来" : "保留这条")}`, acts("remove", "keep"));
        return;
      }
      const show = (x) => t.fields.map((f) => {
        const v = x.p[f] ?? d.F[f] ?? "";
        return f === "content" ? esc(v) || "（空）" : `${d.FNAME[f]}：${esc(f === "role" ? role(v) : f === "injection_position" ? v === 1 ? "聊天中指定深度" : "按列表顺序" : typeof v === "boolean" ? v ? "是" : "否" : v)}`;
      }).join("\n");
      p.sheet(tname(t), `<p class="note">无论选择哪一版，开关都保持${state2(t.x)}。</p><span class="lab">我的</span><div class="uText">${show(t.x)}</div><span class="lab">作者新版</span><div class="uText">${show(t.a)}</div>${btns(0, 0, "用我的", "用新版")}${t.fields.includes("content") ? '<button class="uMerge" data-a="m">自己合并</button>' : ""}`, {
        ...acts("mine", "author"),
        m() {
          const el = p.sheet("合并正文", `<span class="lab">作者新版</span><div class="pBody">${esc(t.a.p.content || "")}</div><span class="lab">从我的正文开始编辑</span><textarea>${esc(ch[t.id]?.body ?? t.x.p.content ?? "")}</textarea>${btns(0, 0, "返回对照", "使用合并结果")}`, { a: () => task(i), b: () => choose(t, "edit", el.querySelector("textarea").value) });
        }
      });
    }
    const move = () => {
      const r = res();
      root.hidden = true;
      stitch({ list: r.list, loose: r.loose, nameOf: r.nameOf, accept: (a) => {
        positioned = a;
      }, end() {
        root.hidden = false;
        over = { back };
        paint();
      } });
    };
    p.actions({
      back,
      move,
      task: (t) => task(+t.dataset.i),
      next() {
        if (left()) return task(pl.tasks.findIndex((t) => !ch[t.id]));
        const r = res();
        if (r.loose.length) return move();
        const tag = d.marks();
        p.sheet("更新后的样子", `<p class="note">点名称可以看最终正文。确认后在原位置更新，列表里还是一套。</p><p class="note">${pl.params.map((x) => `${x.name} ${esc(x.b)}`).join("　")}</p>${d.sections(r.list, r.nameOf).map((s, i, a) => `<div class="uHead">${esc(s.name || (a.length > 1 ? "不在分组里" : "提示词"))}<em>${s.items.filter((x) => x.on).length} / ${s.items.length}</em></div>${s.items.map((x) => `<details><summary><span class="cut">${esc(title(x.p))}</span><small>${esc(x.x && tag[x.x.id] || "")}　${state2(x)}</small></summary><div class="uText">${esc(x.p.content || "（没有正文）")}</div></details>`).join("")}`).join("")}<div class="btns"><button class="black" data-a="ok">备份并更新</button></div>`, {
          async ok() {
            p.hideSheet();
            if (await work(() => d.apply(pl, r, ver))) {
              end();
              toast("已经更新。旧版在右上角的备份里，随时可以恢复。", "success");
            }
          }
        });
      }
    }, root);
    over = { back };
    paint();
  }
  return { open };
}
