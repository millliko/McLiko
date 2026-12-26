import { esc } from "../core/ui.js";
import { toast } from "../core/st.js";
import { Page } from "../core/page.js";
import * as r from "../core/regex.js";
import { keys } from "./chat-panel.js";
import { v, B } from "./side.js";
const BK = v("M15 5l-7 7 7 7", 16), DN = v("M6 9.5l6 6 6-6", 10), CK = v("M6 12.5l4 4 8-9", 9);
const MODE = ["直接改原文", "只改显示", "只改发给 AI 的", "显示和发送都改"], MACRO = ["不替换", "替换（原始）", "替换（转义）"];
const mode = (x) => (x.markdownOnly ? 1 : 0) + (x.promptOnly ? 2 : 0);
const spots = (x) => r.WHERE.filter(([n]) => x.placement?.includes?.(n)).map((w) => w[1]).join("、") || "没有选作用范围";
const sw = (on, a, label, extra = "") => `<i class="sw${on ? " on" : ""}" role="switch" tabindex="0" aria-checked="${!!on}" aria-label="${esc(label)}" data-a="${a}" ${extra}></i>`;
const nameOf = (x) => x.scriptName || "未命名";
export async function open({ native, onClose, only } = {}) {
  if (!await r.ready()) {
    native?.();
    return null;
  }
  let k = 0, q = "", open2 = new Set(), combo = false, pick = null, form = null, gone = false, busy = false, drag = null, rows = [];
  const scopeOff = [];
  const p = await Page.create({ id: "regex", css: ["regex"], label: "正则", onClose() {
    gone = true;
    r.quiet.at = "";
    scopeOff.forEach((f) => f());
    r.finish();
    onClose?.();
  } });
  r.quiet.at = r.here();
  p.app.innerHTML = `<div class="rg" lang="zh-CN"><div class="tp"></div><div class="pg sc"></div><div class="bb" hidden></div><div class="mn" inert>${[["pick", "选择和排序"], ["debug", "调试工具"]].map(([a, t]) => `<div ${B} data-a="${a}">${t}</div>`).join("")}</div><div class="el" inert></div><input type="file" accept=".json,application/json" multiple hidden></div>`;
  keys(p);
  const $ = (s) => p.$(s), pg = $(".pg"), el = $(".el"), file = $("input[type=file]");
  const no = () => r.locked(k);
  const want = new Map(), shown = (x) => want.has(x) ? want.get(x) : !x.disabled;
  const tally = () => {
    const e = pg.querySelector(".bdy .t small");
    if (e && !pick) e.textContent = `已开 ${rows.filter(shown).length}`;
  };
  const top = () => {
    $(".tp").innerHTML = `<span ${B} data-a="back" aria-label="返回">${BK}</span>${r.KINDS.map(([, n], i) => `<div ${B} data-a="tab" data-i="${i}" aria-pressed="${i === k}"${i === k ? ' class="on"' : ""}>${n}<small>${r.list(i).length}</small></div>`).join("")}<span class="mo" ${B} data-a="menu" aria-label="更多">${`<svg viewBox="0 0 24 24" style="stroke-width:2.6"><path d="M5 12h.01M12 12h.01M19 12h.01"/></svg>`}</span>`;
  };
  const line = (x, i) => {
    const o = open2.has(x), name = nameOf(x);
    if (pick) return `<div class="r${!shown(x) ? " f" : ""}" ${B} data-a="ck" data-i="${i}" aria-pressed="${pick.has(x)}"><i class="ck${pick.has(x) ? " on" : ""}">${CK}</i><div><b>${esc(name)}</b><em>${spots(x)}　${MODE[mode(x)]}</em></div>${q ? "" : `<span class="dg" data-a="nop" aria-label="拖动排序">${v("M5 8h14M5 12h14M5 16h14", 14)}</span>`}</div>`;
    return `<div class="r${!shown(x) ? " f" : ""}${o ? " o" : ""}" ${B} data-a="see" data-i="${i}" aria-expanded="${o}"><div><b>${esc(name)}</b><em>${spots(x)}　${MODE[mode(x)]}</em></div>${DN}${sw(shown(x), "sw", name, `data-i="${i}"${no() ? ' aria-disabled="true"' : ""}`)}</div><div class="fo${o ? " o" : ""}"${o ? "" : " inert"}><div>${o ? inside(x, i) : ""}</div></div>`;
  };
  const code = (t, none) => t ? `<code>${esc(t)}</code>` : `<code class="e">${none}</code>`;
  const inside = (x, i) => `<div class="gb in"><div class="cd"><small>查找</small>${code(x.findRegex, "空")}</div><div class="cd"><small>替换为</small>${code(x.replaceString, "空")}</div><div class="ac">${(no() ? [["out", "导出"]] : [["edit", "编辑"], ["move", "移动"], ["out", "导出"], ["del", "删除"]]).map(([a, t]) => `<span ${B} data-a="${a}" data-i="${i}">${t}</span>`).join("")}</div></div>`;
  function head() {
    if (k) {
      const o = r.owner(k);
      return o.why ? "" : `<div class="gb ow"><div><small>${k > 1 ? "当前角色" : "当前预设"}</small><b>${esc(o.name)}</b></div>${no() ? "" : `<em>允许使用</em>${sw(r.allowed(k), "allow", "允许使用")}`}</div>${no() ? '<div class="tip">这套预设的正则还由 SPreset 存了一份，开关请到 SPreset 里改</div>' : ""}`;
    }
    const C = r.combos(), on = C.find((x) => x.on);
    return `<div class="gb"><div class="se"><u>${v("M11 4.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13M16 16l4 4", 11)}</u><input type="search" placeholder="搜索正则" aria-label="搜索正则" autocomplete="off" value="${esc(q)}"><span ${B} data-a="combo" aria-expanded="${combo}"${combo ? ' class="o"' : ""}>开关组合${on ? `　<b>${esc(on.name)}</b>` : ""}${DN}</span></div><div class="fo${combo ? " o" : ""}"${combo ? "" : " inert"}><div>${C.length ? `<div class="cb">${C.map((x) => `<span ${B} data-a="use" data-v="${esc(x.id)}" aria-pressed="${x.on}"${x.on ? ' class="on"' : ""}>${esc(x.name)}</span>`).join("")}</div>` : ""}<div class="cb op"><span ${B} data-a="act" data-v="create">存为新的</span>${C.length ? [["update", "更新"], ["apply", "重新应用"], ["delete", "删除"]].map(([a, t]) => `<span ${B} data-a="act" data-v="${a}">${t}</span>`).join("") : ""}</div></div></div></div>`;
  }
  const seen = () => rows.map((x, i) => [x, i]).filter(([x]) => !q || k || nameOf(x).toLowerCase().includes(q.toLowerCase()));
  const body = () => {
    const w = r.owner(k).why, L = seen();
    if (w) return `<div class="no">${w}</div>`;
    return `<div class="t"><b>${pick ? `已选择 ${pick.size}` : r.KINDS[k][1] + "正则"}</b><small>${pick ? "" : `已开 ${rows.filter(shown).length}`}</small>${pick ? `<span ${B} data-a="all">${pick.size && L.every(([x]) => pick.has(x)) ? "全不选" : "全选"}</span><span class="p" ${B} data-a="done">完成</span>` : no() ? "" : `<span ${B} data-a="import">导入</span><span class="p" ${B} data-a="add">新建</span>`}</div><div class="rows">${L.map(([x, i]) => line(x, i)).join("") || `<div class="no">${q && !k ? "没有找到" : "没有正则"}</div>`}</div>`;
  };
  function draw(fresh) {
    if (gone || drag) return;
    rows = r.owner(k).why ? [] : r.list(k);
    for (const s of [open2, pick]) if (s) {
      for (const x of s) if (!rows.includes(x)) s.delete(x);
    }
    const y = fresh ? 0 : pg.scrollTop, typing = p.root.activeElement?.matches?.(".se input");
    top();
    $(".rg").classList.toggle("pk", !!pick);
    if (typing) {
      const b = pg.querySelector(".bdy");
      b.innerHTML = body();
    } else pg.innerHTML = `<div class="hdd">${head()}</div><div class="bdy">${body()}</div>`;
    const bb = $(".bb");
    bb.hidden = !pick;
    if (pick) bb.innerHTML = `<div>${(no() ? [["bout", "导出"]] : [["on", "启用"], ["off", "停用"], ["bmove", "移动"], ["bout", "导出"], ["bdel", "删除"]]).map(([a, t]) => `<span ${B} data-a="${a}"${pick.size ? "" : ' aria-disabled="true"'}>${t}</span>`).join("")}</div>`;
    pg.scrollTop = y;
  }
  const at = (t) => rows[+t.dataset.i];
  async function run(fn) {
    if (busy) return false;
    busy = true;
    try {
      await fn();
      return true;
    } catch (e) {
      if (e instanceof r.Stop) toast(e.message, "warning");
      else {
        console.error("[McLiko]", e);
        toast("没有存好，请再试一次。", "error");
      }
      return false;
    } finally {
      busy = false;
      draw();
    }
  }
  const shut = () => {
    const m = $(".mn");
    m.classList.remove("o");
    m.inert = true;
  };
  const say = (L) => L.length === 1 ? `「${nameOf(L[0])}」` : ` ${L.length} 条正则`;
  async function del(L) {
    if (L.length && await p.ask("删除正则", `要删除${say(L)}吗？删掉后不能恢复。`, "删除")) return run(async () => {
      await r.drop(k, L);
    });
  }
  function moveTo(L) {
    if (!L.length) return;
    const to = [0, 1, 2].filter((i) => i !== k && !r.owner(i).why && !r.locked(i));
    let go = to[0];
    const el2 = p.sheet(`移动${say(L)}`.trim(), `<div class="wh">${to.map((i) => `<button data-a="to" data-i="${i}">移到${r.KINDS[i][1]}${r.owner(i).name ? `　${esc(r.owner(i).name)}` : ""}<i></i></button>`).join("")}</div><div class="btns"><button class="soft" data-a="n">取消</button><button class="black" data-a="y"${to.length ? "" : " disabled"}>移动</button></div>`, {
      to(t) {
        go = +t.dataset.i;
        mark();
      },
      n: () => p.hideSheet(),
      y() {
        p.hideSheet();
        return run(async () => {
          await r.move(k, L, go);
          if (pick) pick.clear();
        });
      }
    });
    const mark = () => el2.querySelectorAll(".wh button").forEach((b) => {
      const on = +b.dataset.i === go;
      b.setAttribute("aria-pressed", on);
      b.style.background = on ? "#f4f4f6" : "";
      b.lastElementChild.innerHTML = on ? '<svg class="i" style="width:15px" viewBox="0 0 24 24"><path d="M6 12.5l4 4 8-9"/></svg>' : "";
    });
    mark();
  }
  file.addEventListener("change", async () => {
    const files = [...file.files];
    file.value = "";
    if (!files.length) return;
    const { good, bad } = await r.parse(files);
    if (gone) return;
    if (bad.length) toast(`没有读懂：${bad.join("、")}`, "warning");
    if (!good.length) return;
    const to = [0, 1, 2].filter((i) => !r.owner(i).why && !r.locked(i));
    p.sheet(`导入 ${good.length} 条正则`, `<div class="wh">${to.map((i) => `<button data-a="to" data-i="${i}">导入到${r.KINDS[i][1]}${r.owner(i).name ? `　${esc(r.owner(i).name)}` : ""}</button>`).join("")}</div>`, { to(t) {
      const i = +t.dataset.i;
      p.hideSheet();
      return run(async () => {
        await r.add(i, good);
        k = i;
        q = "";
        open2.clear();
        toast(`导入了 ${good.length} 条`, "success");
      });
    } });
  });
  const chip = (a, on, t, d = "") => `<span ${B} data-a="${a}" aria-pressed="${on}" ${d}${on ? ' class="on"' : ""}>${t}</span>`;
  const val = (c) => el.querySelector("." + c).value;
  const num = (c) => {
    const n = parseInt(val(c), 10);
    return Number.isNaN(n) ? null : n;
  };
  const got = () => ({
    scriptName: val("q0"),
    findRegex: val("q1"),
    replaceString: val("q2"),
    trimStrings: val("q5").split("\n").filter((x) => x.length),
    placement: [...el.querySelectorAll("[data-a=wh].on")].map((x) => +x.dataset.v),
    markdownOnly: el.querySelector("[data-v=md]").classList.contains("on"),
    promptOnly: el.querySelector("[data-v=pr]").classList.contains("on"),
    runOnEdit: el.querySelector("[data-a=roe]").classList.contains("on"),
    substituteRegex: +val("q8"),
    minDepth: num("q6"),
    maxDepth: num("q7")
  });
  let tid = 0;
  function hint() {
    const x = got();
    el.querySelector(".nt").hidden = x.markdownOnly || x.promptOnly;
    el.querySelector(".wi").textContent = x.placement.includes(5) && !x.promptOnly ? "世界书要选上「只改发给 AI 的」才会生效" : "";
    el.querySelector(".dp").textContent = x.minDepth !== null && x.maxDepth !== null && x.maxDepth < x.minDepth ? "最大深度比最小深度小，不会生效" : "";
    el.querySelector(".mc").firstChild.data = MACRO[x.substituteRegex] || MACRO[0];
    const n = x.trimStrings.length;
    el.querySelector(".tr em").textContent = n ? n + " 条" : "没有";
  }
  const grow = (t) => {
    t.style.height = "auto";
    t.style.height = Math.min(260, Math.max(t.scrollHeight, 44)) + "px";
  };
  function calc() {
    clearTimeout(tid);
    tid = setTimeout(async () => {
      const raw = val("q3"), z = form, a = await r.test(got(), raw).catch((e) => {
        console.error("[McLiko]", e);
        return { bad: "查找的内容写错了" };
      });
      if (!a || gone || form !== z) return;
      const o = el.querySelector(".q4");
      o.value = a.bad ? "" : a.out;
      el.querySelector(".te .er").textContent = a.bad || "";
      grow(o);
    }, 450);
  }
  function edit(x, from) {
    const a = from.getBoundingClientRect(), z = $(".rg").getBoundingClientRect(), n = x || { scriptName: "", findRegex: "", replaceString: "", placement: [1], markdownOnly: true, runOnEdit: true };
    form = { x, k };
    el.style.setProperty("--a", Math.max(0, a.top - z.top) + "px");
    el.style.setProperty("--c", Math.max(0, z.bottom - a.bottom) + "px");
    const ta = (c, t) => `<textarea class="${c}" rows="1" aria-label="${t}" spellcheck="false" autocapitalize="off" autocorrect="off"></textarea>`;
    el.innerHTML = `<div class="hd"><span ${B} data-a="leave" aria-label="返回">${BK}</span>${x ? "编辑正则" : "新建正则"}</div><div class="ed sc"><div class="lb">名称</div><input class="q0" aria-label="名称" autocomplete="off"><div class="lb">查找</div>${ta("q1", "查找")}<div class="lb">替换为</div>${ta("q2", "替换为")}<div class="lb">测试</div><div class="gb te">${ta("q3", "测试原文")}<small>结果</small><textarea class="q4" rows="1" readonly aria-label="测试结果"></textarea><div class="er" role="status"></div></div>
<div class="lb">作用范围</div><div class="ch">${r.WHERE.map(([i, t]) => chip("wh", n.placement?.includes?.(i), t, `data-v="${i}"`)).join("")}</div><div class="er wi"></div><div class="lb">改哪里</div><div class="ch md">${chip("md", n.markdownOnly, "只改显示", 'data-v="md"')}${chip("md", n.promptOnly, "只改发给 AI 的", 'data-v="pr"')}</div><div class="nt">两个都不选，会直接改聊天原文，改了不能恢复</div>
<div class="lb">深度</div><div class="h2"><input class="q6" type="number" inputmode="numeric" min="-1" max="9999" placeholder="最小　不限" aria-label="最小深度"><input class="q7" type="number" inputmode="numeric" min="0" max="9999" placeholder="最大　不限" aria-label="最大深度"></div><div class="er dp"></div>
<div class="lb">其他</div><div class="gb"><div class="li">在编辑时运行${sw(n.runOnEdit, "roe", "在编辑时运行")}</div><div class="li tr" ${B} data-a="trim" aria-expanded="false">修剪掉<em class="sp"></em>${DN}</div><div class="fo" inert><div>${ta("q5", "修剪掉")}</div></div><label class="li">查找里的宏<em class="sp mc">不替换</em>${DN}<select class="q8" aria-label="查找里的宏">${MACRO.map((t, i) => `<option value="${i}">${t}</option>`).join("")}</select></label></div></div><div class="bt">${x ? `<span ${B} data-a="edel">删除</span>` : `<span ${B} data-a="leave">取消</span>`}<span class="p" ${B} data-a="save">保存</span></div>`;
    [["q0", n.scriptName], ["q1", n.findRegex], ["q2", n.replaceString], ["q5", (n.trimStrings || []).join("\n")], ["q6", n.minDepth ?? ""], ["q7", n.maxDepth ?? ""], ["q8", String(+n.substituteRegex || 0)]].forEach(([c, t]) => {
      el.querySelector("." + c).value = t ?? "";
    });
    hint();
    form.was = JSON.stringify(got());
    el.querySelectorAll("textarea").forEach(grow);
    void el.offsetWidth;
    el.classList.add("o");
    el.inert = false;
    pg.inert = $(".tp").inert = true;
  }
  function fold() {
    clearTimeout(tid);
    form = null;
    if (only) {
      p.close();
      return;
    }
    el.classList.remove("o");
    el.inert = true;
    pg.inert = $(".tp").inert = false;
    draw();
    setTimeout(() => {
      if (!form) el.innerHTML = "";
    }, 760);
  }
  async function leave() {
    if (busy || !form) return;
    if (JSON.stringify(got()) !== form.was && !await p.ask("还没有保存", "要放弃这次的修改吗？", "放弃", "继续编辑")) return;
    fold();
  }
  async function store() {
    const x = got(), f = form;
    if (!x.scriptName.trim()) {
      toast("还没有写名称。", "warning");
      el.querySelector(".q0").focus();
      return;
    }
    if (f.x) x.placement.push(...(f.x.placement || []).filter((n) => !r.WHERE.some((w) => w[0] === n)));
    if (!x.findRegex) toast("没有写查找的内容，存了也不会生效。", "warning");
    else if (!x.placement.length) toast("没有选作用范围，存了也不会生效。", "warning");
    if (f.k !== k) return;
    if (await run(() => r.put(k, f.x, x))) fold();
  }
  p.back = () => {
    if (form) return leave();
    if ($(".mn.o")) return shut();
    if (pick) {
      pick = null;
      draw();
      return;
    }
    p.close();
  };
  p.app.addEventListener("click", (e) => {
    if (!e.target.closest("[data-a=menu]")) shut();
  }, true);
  p.actions({
    nop() {
    },
    back: () => p.back(),
    leave,
    tab(t) {
      const i = +t.dataset.i;
      if (i === k) return;
      k = i;
      q = "";
      open2.clear();
      pick = pick && new Set();
      combo = false;
      draw(1);
    },
    menu() {
      const m = $(".mn"), on = m.classList.toggle("o");
      m.inert = !on;
    },
    pick() {
      shut();
      if (r.owner(k).why) return;
      pick = new Set();
      open2.clear();
      draw();
    },
    debug() {
      shut();
      document.getElementById("open_regex_debugger")?.click();
    },
    done() {
      pick = null;
      draw();
    },
    ck(t) {
      const x = at(t);
      if (!pick.delete(x)) pick.add(x);
      draw();
    },
    all() {
      const L = seen().map((z) => z[0]);
      if (L.every((x) => pick.has(x))) pick.clear();
      else L.forEach((x) => pick.add(x));
      draw();
    },
    see(t) {
      const x = at(t), on = !open2.delete(x) && !!open2.add(x), f = t.nextElementSibling;
      if (on) f.firstElementChild.innerHTML = inside(x, +t.dataset.i);
      void f.offsetWidth;
      t.classList.toggle("o", on);
      t.setAttribute("aria-expanded", on);
      f.classList.toggle("o", on);
      f.inert = !on;
      if (!on) setTimeout(() => {
        if (!open2.has(x) && f.isConnected) f.firstElementChild.innerHTML = "";
      }, 600);
    },
    async sw(t) {
      if (no() || busy) return;
      const x = at(t), on = !shown(x);
      want.set(x, on);
      t.classList.toggle("on", on);
      t.setAttribute("aria-checked", on);
      t.closest(".r").classList.toggle("f", !on);
      tally();
      try {
        await r.toggle(k, [x], on);
      } catch (e) {
        if (e instanceof r.Stop) toast(e.message, "warning");
        else {
          console.error("[McLiko]", e);
          toast("没有存好，请再试一次。", "error");
        }
        want.delete(x);
        draw();
        return;
      }
      if (want.get(x) === on) want.delete(x);
      if (!want.size && !busy) draw();
    },
    allow(t) {
      if (busy) return;
      const on = !r.allowed(k);
      try {
        r.allow(k, on);
      } catch (e) {
        toast(e.message, "warning");
        return;
      }
      t.classList.toggle("on", on);
      t.setAttribute("aria-checked", on);
    },
    edit(t) {
      edit(at(t), t.closest(".in"));
    },
    add(t) {
      edit(null, t.closest(".t"));
    },
    move(t) {
      moveTo([at(t)]);
    },
    out(t) {
      r.exportOut([at(t)]);
    },
    del(t) {
      return del([at(t)]);
    },
    import() {
      file.click();
    },
    combo(t) {
      combo = !combo;
      t.classList.toggle("o", combo);
      t.setAttribute("aria-expanded", combo);
      const f = t.closest(".gb").querySelector(".fo");
      f.classList.toggle("o", combo);
      f.inert = !combo;
    },
    async use(t) {
      if (await fine()) return run(() => r.combo("use", t.dataset.v));
    },
    async act(t) {
      const a = t.dataset.v;
      if (a !== "apply" || await fine()) return run(() => r.combo(a));
    },
    on: () => pick.size && run(() => r.toggle(k, [...pick], true)),
    off: () => pick.size && run(() => r.toggle(k, [...pick], false)),
    bmove: () => moveTo([...pick]),
    bout: () => pick.size && r.exportOut(rows.filter((x) => pick.has(x))),
    bdel: () => del(rows.filter((x) => pick.has(x))),
    wh(t) {
      t.setAttribute("aria-pressed", t.classList.toggle("on"));
      hint();
    },
    md(t) {
      t.setAttribute("aria-pressed", t.classList.toggle("on"));
      hint();
    },
    roe(t) {
      t.setAttribute("aria-checked", t.classList.toggle("on"));
    },
    trim(t) {
      const on = t.classList.toggle("o"), f = t.nextElementSibling;
      t.setAttribute("aria-expanded", on);
      f.classList.toggle("o", on);
      f.inert = !on;
      grow(f.querySelector("textarea"));
    },
    save: store,
    async edel() {
      const f = form;
      if (!f?.x || !await p.ask("删除正则", `要删除「${nameOf(f.x)}」吗？删掉后不能恢复。`, "删除")) return;
      if (await run(() => r.drop(k, [f.x]))) fold();
    }
  });
  const fine = async () => !(r.locked(1) && r.list(1).length) || p.ask("换开关组合", "这套预设的正则由 SPreset 管着，换组合也会改到它们的开关。", "继续");
  p.app.addEventListener("input", (e) => {
    const t = e.target;
    if (t.matches(".se input")) {
      q = t.value.trim();
      draw();
      return;
    }
    if (!form) return;
    if (t.tagName === "TEXTAREA") grow(t);
    hint();
    if (!t.matches(".q0,.q6,.q7")) calc();
  });
  pg.addEventListener("pointerdown", (e) => {
    const h = e.target.closest(".dg");
    if (!h || !pick || busy || no()) return;
    e.preventDefault();
    const row = h.closest(".r"), all = [...pg.querySelectorAll(".rows>.r")], i = all.indexOf(row);
    try {
      h.setPointerCapture(e.pointerId);
    } catch {
    }
    drag = { h, row, all, i, to: i, y: e.clientY, s: pg.scrollTop, step: row.offsetHeight, now: e.clientY };
    row.classList.add("mv");
    all.forEach((x) => x !== row && x.classList.add("sh"));
    roll();
  });
  const shift = () => {
    const d = drag, dy = d.now - d.y + pg.scrollTop - d.s;
    d.to = Math.max(0, Math.min(d.all.length - 1, d.i + Math.round(dy / d.step)));
    d.row.style.transform = `translateY(${dy}px)`;
    d.all.forEach((x, j) => {
      if (x !== d.row) x.style.transform = j > d.i && j <= d.to ? `translateY(${-d.step}px)` : j < d.i && j >= d.to ? `translateY(${d.step}px)` : "";
    });
  };
  function roll() {
    if (!drag) return;
    const b = pg.getBoundingClientRect(), n = drag.now, v2 = n < b.top + 60 ? -6 : n > b.bottom - 130 ? 6 : 0;
    if (v2) {
      pg.scrollTop += v2;
      shift();
    }
    requestAnimationFrame(roll);
  }
  pg.addEventListener("pointermove", (e) => {
    if (drag) {
      drag.now = e.clientY;
      shift();
    }
  });
  const drop = (ok) => {
    if (!drag) return;
    const { i, to } = drag;
    drag = null;
    if (!ok || i === to) {
      draw();
      return;
    }
    const L = rows.slice();
    L.splice(to, 0, L.splice(i, 1)[0]);
    return run(() => r.order(k, L));
  };
  pg.addEventListener("pointerup", () => drop(true));
  pg.addEventListener("pointercancel", () => drop(false));
  let soon = 0;
  const kick = () => {
    clearTimeout(soon);
    soon = setTimeout(() => {
      if (!busy && !form) draw();
    }, 120);
  }, seeIt = new MutationObserver(kick), heard = [];
  for (const id of ["saved_regex_scripts", "saved_preset_scripts", "saved_scoped_scripts", "regex_presets"]) {
    const n = document.getElementById(id);
    if (n) {
      seeIt.observe(n, { childList: true, subtree: true });
      n.addEventListener("change", kick);
      heard.push(n);
    }
  }
  scopeOff.push(() => {
    seeIt.disconnect();
    heard.forEach((n) => n.removeEventListener("change", kick));
    clearTimeout(soon);
    clearTimeout(tid);
  });
  if (only) k = 1;
  draw(1);
  if (only) {
    const x = rows.find((y) => y.id === only);
    if (x && !no()) edit(x, $(".tp"));
    else only = "";
  }
  return p;
}
