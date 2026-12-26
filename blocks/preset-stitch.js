import { ctx, toast } from "../core/st.js";
import { esc } from "../core/ui.js";
import * as d from "../core/presets.js";
import * as lk from "../core/looks.js";
import { v, find } from "./world-kit.js";
import { title, tag, sw } from "./preset.js";
import { tagsHtml, tagsBind } from "./preset-edit.js";
export function pickFile(p, ok) {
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
}
export function use(V) {
  const { p, acts } = V;
  acts.stitch = () => {
    const name = d.current(), L = d.live(), dest = L.list, nameOf = (g) => d.groupName(L.src, g), shape = () => JSON.stringify([d.current(), d.live().list.map((x) => [x.id, x.g])]), stamp = shape(), two = d.doubled();
    let step = 1, src = null, label = "", fileName = "", secs = [], q = "", chosen = new Set(), text = true;
    let pool = [], bag = [], sel = new Set(), layout = [], undo = [], at = "", open = new Set();
    const o = V.over("st", `<div class="a1"><button data-a="xback" aria-label="返回">${v("back", 16)}</button><b class="h4"></b><span class="h5"></span></div><div class="pb"></div><div class="fo"></div>`, {
      src() {
        const all = d.names().filter((n) => n !== name), rows = (k) => all.filter((n) => n.toLowerCase().includes(k)).map((n) => `<button class="p6" data-a="go" data-n="${esc(n)}"><b>${esc(n)}</b>${n === label && !fileName ? `<u>${v("ok", 10)}</u>` : ""}</button>`).join("") || '<div class="p5">没有找到</div>';
        const el = p.sheet("来源预设", `${find("搜索预设的名字")}<div class="p4">${rows("")}</div><button class="p6 nw" data-a="file"><b>本地 JSON 文件</b></button>`, { go(t) {
          p.hideSheet();
          load(d.file(t.dataset.n), t.dataset.n);
        }, file: () => pickFile(p, (j, n) => {
          p.hideSheet();
          load(j, n, n);
        }) });
        el.querySelector(".sb").classList.add("ls");
        el.querySelector("input").addEventListener("input", (e) => {
          el.querySelector(".p4").innerHTML = rows(e.target.value.trim().toLowerCase());
        });
      },
      ck(t) {
        const i = +t.dataset.i;
        if (!chosen.delete(i)) chosen.add(i);
        draw();
      },
      all(t) {
        const a = secs[+t.dataset.g].ids.filter(hit), on = !a.every((i) => chosen.has(i));
        a.forEach((i) => on ? chosen.add(i) : chosen.delete(i));
        draw();
      },
      fold(t) {
        const g = +t.dataset.g;
        if (!open.delete(g)) open.add(g);
        draw();
      },
      rsee(t) {
        pool[+t.dataset.i].see = +t.dataset.j;
        draw();
      },
      rtake(t) {
        const e = pool[+t.dataset.i], id = e.look.rx[e.see].id;
        if (!e.take.delete(id)) e.take.add(id);
        draw();
      },
      rall(t) {
        const e = pool[+t.dataset.i], x = e.look.rx;
        e.take = new Set(e.take.size === x.length ? [] : x.map((y) => y.id));
        draw();
      },
      text(t) {
        text = !text;
        t.setAttribute("aria-checked", text);
        draw();
      },
      async next() {
        const rest = pool.map((x, i) => i).filter((i) => !chosen.has(i)), need = d.partners([...chosen].map((i) => pool[i].p), rest.map((i) => pool[i].p), dest.map((x) => x.p));
        const conv2 = turn();
        if (need.length) {
          const real = d.partners([...chosen].filter((i) => !(text && conv2.has(i))).map((i) => pool[i].p), rest.map((i) => pool[i].p), dest.map((x) => x.p)), ids = rest.filter((i) => real.includes(pool[i].p));
          if (ids.length && await p.ask("还有配套的条目", `有 ${ids.length} 条和选中的共用变量：${ids.slice(0, 8).map((i) => title(pool[i].p)).join("、")}${ids.length > 8 ? " 等" : ""}`, "一起选上", "不用")) ids.forEach((i) => chosen.add(i));
        }
        begin();
      },
      at(t) {
        const k = t.dataset.k;
        at = at === k || !sel.size ? "" : k;
        draw();
      },
      put(t) {
        if (!sel.size) return;
        keep();
        const [g, i] = t.dataset.k.split(",").map(Number);
        layout[g].items.splice(i + 1, 0, ...bag.filter((x) => sel.has(x)));
        sel = new Set();
        at = "";
        draw();
      },
      chip(t) {
        const i = +t.dataset.i;
        if (!sel.delete(i)) sel.add(i);
        if (!sel.size) at = "";
        draw();
      },
      every() {
        const a = left();
        sel = new Set(sel.size === a.length ? [] : a);
        draw();
      },
      undo2() {
        const u = undo.pop();
        if (!u) return;
        ({ layout, sel } = u);
        at = "";
        draw();
      },
      async cancel() {
        if (await sure("取消缝合")) o.end();
      },
      mod() {
        modify([...sel][0]);
      },
      finish
    }, async () => {
      if (step === 1) return true;
      if (await sure("返回重新选择")) {
        step = 1;
        at = "";
        draw(0);
      }
      return false;
    });
    const $ = o.$, pb = $(".pb"), hit = (i) => !q || (title(pool[i].p) + " " + pool[i].p.content).toLowerCase().includes(q);
    const left = () => {
      const a = new Set(layout.flatMap((s) => s.items.filter((x) => typeof x === "number")));
      return bag.filter((i) => !a.has(i));
    };
    const keep = () => undo.push({ layout: layout.map((s) => ({ ...s, items: s.items.slice() })), sel: new Set(sel) });
    const sure = async (t) => left().length === bag.length || p.ask(t, "已经插入的位置会清空，预设保持不变。", "确认", "继续");
    async function load(preset, l, f) {
      src = preset;
      label = l;
      fileName = f || "";
      pool = [];
      chosen = new Set();
      q = "";
      const r = d.read(preset), add = (a) => a.filter((x) => !x.p.marker && typeof x.p.content === "string").map((x) => pool.push({ id: x.id, p: { ...x.p, name: title(x.p) }, on: x.on, tag: "", see: 0 }) - 1);
      secs = d.sections(r.list, (g2) => d.groupName(preset, g2)).map((s) => ({ name: s.name || "条目", ids: add(s.items) }));
      secs.push({ name: "没放进列表的", ids: add(r.rest) });
      secs = secs.filter((s) => s.ids.length);
      open = new Set(secs.keys());
      if (pool.length > 80) open = new Set([0]);
      draw(0);
      if (!d.canRegex() || two) return;
      const g = await lk.groups(f ? "file:" + f : l, [...r.list, ...r.rest], d.regexOf(preset), !f).catch(() => []);
      if (src !== preset || !V.alive()) return;
      for (const x of g) {
        const e = x.entry && pool.find((y) => y.id === x.entry.id);
        if (e) {
          e.look = x;
          e.take = new Set(x.rx.map((y) => y.id));
          e.see = Math.max(0, x.rx.findIndex((y) => !y.disabled));
        }
      }
      if (step === 1) draw();
    }
    function turn() {
      const m = new Map();
      for (const i of chosen) {
        const n = d.onlyVars(pool[i].p);
        if (!n || d.reads([...dest.map((x) => x.p), ...[...chosen].filter((j) => j !== i).map((j) => pool[j].p)], n)) continue;
        m.set(i, d.toText(pool[i].p));
      }
      return m;
    }
    const pick = (i) => {
      const e = pool[i], on = chosen.has(i), x = e.look?.rx, n = e.take?.size;
      return `<div class="r6"><button class="n1x" data-a="ck" data-i="${i}" aria-pressed="${on}"><i class="ck${on ? " on" : ""}">${v("ok", 11)}</i><b>${esc(e.p.name)}</b>${x ? `<em>${on ? `美化已选 ${n} / ${x.length}` : `${x.length} 款美化`}</em>` : ""}</button>${x && on ? `<button data-a="rall" data-i="${i}">${n === x.length ? "取消全选" : "全选"}</button>` : ""}</div>${on && conv?.has(i) && text && conv.get(i) === null ? '<div class="cant">这一条转不了，会按原样插入</div>' : ""}${x && on ? `<div class="v1 im"><div class="v2" data-i="${i}"></div><div class="v3">${x.map((y, j) => `<button class="${j === e.see ? "on" : ""}${e.take.has(y.id) ? " got" : ""}" data-a="rsee" data-i="${i}" data-j="${j}" aria-pressed="${j === e.see}">${e.take.has(y.id) ? v("ok", 9) : ""}<span>${esc(y.scriptName || "美化" + (j + 1))}</span></button>`).join("")}<label>导入${sw(e.take.has(x[e.see].id), "rtake", `data-i="${i}"`, "导入这一款")}</label></div></div>` : ""}`;
    };
    let conv = null;
    function draw(top) {
      const y = top ?? pb.scrollTop, fo = $(".fo");
      $(".h4").textContent = step === 1 ? "选择条目" : "选择插入位置";
      $(".h5").textContent = step + " / 2";
      if (step === 1) {
        conv = turn();
        pb.innerHTML = `<div class="c1"><button class="c3" data-a="src"><em>来源预设</em><b>${esc(label || "选择")}</b>${v("down", 11)}</button><div class="c3"><em>插入到</em><b>${esc(name)}</b>${tag(name)}</div></div>${pool.length ? `<div class="xf">${find("搜索条目")}</div>` : ""}<div class="li"></div>`;
        const li = $(".li"), fill = () => {
          li.innerHTML = secs.map((s, g) => {
            const a = s.ids.filter(hit);
            if (!a.length) return "";
            const op = !!q || open.has(g);
            return `<div class="gh"><button class="n1x" data-a="fold" data-g="${g}" aria-expanded="${op}"><b>${esc(s.name)}</b><em>${a.length}</em><span class="cv">${v("down", 10)}</span></button><button data-a="all" data-g="${g}">${a.every((i) => chosen.has(i)) ? "取消全选" : "全选"}</button></div>${op ? a.map(pick).join("") : ""}`;
          }).join("") || `<div class="no">${pool.length ? "没有找到" : "先选一套预设，或者本地 JSON 文件"}</div>`;
          li.querySelectorAll(".v2").forEach((b) => {
            const e = pool[+b.dataset.i];
            lk.sample(e.look.rx[e.see], [e.p.content]).then((h) => {
              if (b.isConnected) lk.frame(b, h.html);
            });
          });
        };
        fill();
        const inp = pb.querySelector("input");
        if (inp) {
          inp.value = q;
          inp.addEventListener("input", () => {
            q = inp.value.trim().toLowerCase();
            fill();
          });
        }
        fo.innerHTML = `<div class="f3">${conv.size ? `<div class="f6">变量条目转为普通文字${sw(text, "text", "", "变量条目转为普通文字")}</div>` : ""}<div class="f4"><em>已选择 ${chosen.size} 条</em><button data-a="next"${chosen.size ? "" : " disabled"}>下一步</button></div></div>`;
      } else {
        const a = left(), ins = (k) => at === k && sel.size ? `<button class="put" data-a="put" data-k="${k}">${v("plus", 11)}在这里插入 ${sel.size} 条</button>` : "";
        pb.innerHTML = `<div style="height:8px;flex:none"></div>${layout.map((s, g) => {
          const op = open.has(g);
          return `<div class="gh"><button class="n1x" data-a="fold" data-g="${g}" aria-expanded="${op}"><b>${esc(s.name || (layout.length > 1 ? "不在分组里" : "条目"))}</b><span class="cv">${v("down", 10)}</span></button><button data-a="at" data-k="${g},-1">${s.name ? "插入到组首" : "插入到最前"}</button></div>${ins(g + ",-1")}${op ? s.items.map((x, i) => {
            const add = typeof x === "number";
            return `<div class="r6${add ? " nw2" : ""}${at === g + "," + i ? " at" : ""}"><button class="n1x" data-a="at" data-k="${g},${i}"><b>${esc(title(add ? pool[x].p : x.p))}</b>${add ? '<em class="tg v">新</em>' : ""}</button></div>${ins(g + "," + i)}`;
          }).join("") : ""}`;
        }).join("")}`;
        fo.innerHTML = `<div class="f3"><div class="f5"><b>待添加 ${a.length}</b>${a.length ? `<button data-a="mod"${sel.size === 1 ? "" : " disabled"}>编辑</button>` : ""}<button data-a="undo2"${undo.length ? "" : " disabled"}>撤回</button>${a.length ? `<button data-a="every">${sel.size === a.length ? "取消全选" : "全选"}</button>` : ""}</div>${a.length ? `<div class="c5">${a.map((i) => `<button class="${sel.has(i) ? "on" : ""}" data-a="chip" data-i="${i}" aria-pressed="${sel.has(i)}">${esc(pool[i].p.name)}</button>`).join("")}</div>` : '<div style="height:10px"></div>'}<div class="f4"><button class="lt" data-a="cancel">取消</button><em class="mid">已插入 ${bag.length - a.length} / ${bag.length}</em><button data-a="finish"${a.length ? " disabled" : ""}>完成</button></div></div>`;
      }
      pb.scrollTop = y;
    }
    function begin() {
      const m = turn();
      bag = [...chosen].sort((a, b) => a - b);
      for (const i of bag) {
        const e = pool[i];
        e.p = { ...e.p, content: e.raw ?? e.p.content };
        delete e.raw;
        if (text && m.get(i)) {
          e.raw = e.p.content;
          e.p.content = m.get(i);
        }
      }
      step = 2;
      sel = new Set(bag);
      undo = [];
      at = "";
      layout = d.sections(dest.map((x) => ({ ...x })), nameOf);
      open = new Set(dest.length > 80 && layout.length > 1 ? [0] : layout.keys());
      draw(0);
    }
    function modify(i) {
      const e = pool[i];
      if (!e) return;
      const el = p.sheet("编辑待添加条目", `<input class="in" data-k="name" aria-label="名称" value="${esc(e.p.name)}"><textarea class="ed" aria-label="提示词" spellcheck="false"></textarea><p class="note">只改要插入的这一份，来源不变。</p>${tagsHtml(e.tag)}<button class="ok" data-a="save">保存</button>`, { tag: (t) => tags.tag(t), save() {
        const n = el.querySelector("[data-k=name]").value.trim();
        if (!n) return;
        e.p = { ...e.p, name: n, content: el.querySelector("textarea").value };
        delete e.raw;
        e.tag = tags.read();
        p.hideSheet();
        draw();
      } });
      const tags = tagsBind(el);
      el.querySelector("textarea").value = e.p.content;
    }
    async function finish() {
      if (left().length) return;
      const added = layout.flatMap((s) => s.items.filter((x) => typeof x === "number")), c = d.clashes(added.map((i) => pool[i].p), dest.map((x) => x.p));
      if (c.length && !await p.ask("有同名的变量", `「${c.slice(0, 6).join("」「")}」在当前预设里也有。两条都开着的话，排在后面的会盖掉前面的。`, "照样插入", "再看看")) return;
      if (shape() !== stamp) {
        toast("这期间预设在别处改过了，没有写入。请重新来一次。", "warning");
        return;
      }
      const rx = [], move = [], ids = [];
      const cur = new Map(d.live().list.map((x) => [x.id, x]));
      const out = layout.flatMap((s) => s.items.map((x) => {
        if (typeof x !== "number") return cur.get(x.id) || x;
        const e = pool[x], np = d.fresh(e.p), id = np.identifier;
        ids.push([id, e.tag]);
        const T = (e.look?.rx || []).filter((y) => e.take.has(y.id) && !d.hasSame(y)), star = T.find((y) => !y.disabled) || T[0], got = [];
        for (const y of T) {
          const n = ctx().uuidv4();
          rx.push({ ...structuredClone(y), id: n, disabled: y !== star });
          got.push(n);
        }
        if (got.length) move.push([got, "e:" + id]);
        return { id, p: np, on: e.on, g: s.g };
      }));
      if (rx.length && !d.allowed() && d.regexes().length + rx.length) {
        if (await p.ask("正则总开关是关的", "这套预设自带的正则现在都不生效，要打开总开关吗？", "打开", "先不开")) d.allow(true);
      }
      if (!d.sections(out, nameOf).some((s) => s.name)) d.settle(out, (x) => ids.some((y) => y[0] === x.id));
      const was = d.snap();
      if (!await V.work(() => d.layout(out, "缝合条目之前", { regex: rx }))) return;
      for (const [id, t] of ids) if (t) d.setMark(id, t);
      for (const [a, k] of move) lk.move(name, a, k);
      if (rx.length) V.stale();
      was.after = d.mark();
      o.end();
      V.fresh = new Set(ids.map((x) => x[0]));
      V.tabs();
      V.reveal(ids[0][0]);
      V.say(`已缝合 ${ids.length} 条`, async () => {
        await d.rollback(was);
        if (rx.length) V.stale();
      });
    }
    const first = d.names().find((n) => n !== name), last = (globalThis.SillyTavern.getContext().extensionSettings.mcliko.presetUse?.used || []).find((n) => n !== name && d.names().includes(n));
    if (last || first) load(d.file(last || first), last || first);
    else draw(0);
  };
}
