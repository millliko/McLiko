import { ctx, stModule, toast, inChat, writing } from "../core/st.js";
import { esc } from "../core/ui.js";
import { openNative } from "../core/page.js";
import { v, I, PETAL } from "../core/decor.js";
import { cssUrl, shrink } from "../core/images.js";
import * as me from "../core/personas.js";
import * as lore from "../core/lore.js";
import { rise } from "./chat-panel.js";
const B = 'role="button" tabindex="0"', wait = (ms) => new Promise((r) => setTimeout(r, ms));
const DROPS = [[76, 18, 11, 0.95], [98, 42, 6, 0.5], [66, 62, 8, 0.75]].map(([x, y, w, o]) => `<div class="zr" style="right:${x}px;top:${y}px;width:${w}px;height:${(w * 1.46).toFixed(1)}px;opacity:${o}"></div>`).join("");
const BLANK = { id: "", name: "", text: "", books: [] };
export async function pickBooks(changed) {
  await lore.ready();
  const id = me.now(), s = await rise("persona-books", "绑定的世界书", `<div class="ht"><div><div class="hn">绑定的世界书</div><div class="hj">${esc(me.nameOf(id))}</div></div></div><label class="hf"><input type="search" placeholder="搜索世界书" aria-label="搜索世界书"></label><div class="hl"></div>`, { z: 3600, max: 460 });
  const all = lore.names(), start = me.books(id).filter((n) => all.includes(n)), order = [...start, ...all.filter((n) => !start.includes(n)).sort((a, b) => a.localeCompare(b, "zh"))], input = s.$(".hf input");
  const tag = (n, on) => on[0] === n ? "原版也看得到" : "";
  const paint = () => {
    const k = input.value.trim().toLowerCase(), on = me.books(id);
    s.$(".hl").innerHTML = order.filter((n) => n.toLowerCase().includes(k)).map((n) => `<div class="hr${on.includes(n) ? "" : " no"}"><p>${esc(n)}</p><small>${tag(n, on)}</small><div class="hw" role="switch" tabindex="0" aria-checked="${on.includes(n)}" aria-label="${esc(n)}" data-a="sw" data-n="${esc(n)}"><i></i></div></div>`).join("") || `<div class="no">${k ? "没有找到" : "还没有世界书"}</div>`;
  };
  input.addEventListener("input", paint);
  s.actions({
    hide: () => s.hide(),
    async sw(t) {
      if (me.now() !== id) return s.hide();
      const n = t.dataset.n, had = me.books(id), on = !had.includes(n), next = on ? [...had, n] : had.filter((x) => x !== n);
      t.setAttribute("aria-checked", on);
      t.closest(".hr").classList.toggle("no", !on);
      await me.setBooks(next);
      for (const e of s.$$(".hw")) e.previousElementSibling.textContent = tag(e.dataset.n, next);
      changed();
    }
  });
  paint();
}
export async function openPersona({ changed, relore, gone }) {
  await me.ready();
  const { getTokenCountAsync } = await stModule("/scripts/tokenizers.js");
  const top = () => Math.ceil(document.getElementById("mcliko-top")?.getBoundingClientRect().bottom || 80) + 10;
  const p = await rise("persona", "换人设", `<div class="z1"><b>人设</b>わたしのこと<div ${B} data-a="manage">管理</div></div>
<div class="z2">${DROPS}<div class="zv" style="right:21px;top:24px;font-size:13px;letter-spacing:4px">雫のわたし</div><div class="zv zk" style="right:41px;top:28px;font-size:8px;letter-spacing:.8px">この雨のなかの、ひとり</div>
<div class="za" data-a="face"><i>${v(14, 1.6, "M4 7.5h4l1.5-2.5h5L16 7.5h4v11.500H4zM12 16a3.200 3.200 0 1 0 0-6.400 3.200 3.200 0 0 0 0 6.400z")}</i></div>
<div class="zn"><span class="cut"></span><input maxlength="60" placeholder="名字" aria-label="名字"><div ${B} data-a="edit" aria-label="编辑">${v(12, 1.8, "M4 20h16M6.5 15.5l1-3.5L16 3.5l2.8 2.8-8.6 8.5z")}</div></div><div class="zs"><i></i><i></i></div>
<div class="zt" data-a="more"></div><div class="zm" ${B} data-a="more"></div><div class="zq"></div><div class="zb"></div>
<div class="zp" role="switch" tabindex="0" data-a="pin"><svg width="7" height="10.5" viewBox="9 1.8 6 8.4"><path transform="rotate(180 12 6)" d="${PETAL}"/></svg><span class="cut"></span></div></div>
<div class="z3" ${B} data-a="grid" aria-expanded="false">ほかのわたし<i></i><span><u></u>${v(9, 2, I.down)}</span></div><label class="zf">${v(12, 1.8, I.find)}<input type="search" placeholder="搜索人设" aria-label="搜索人设"></label><div class="z4"></div><input type="file" accept="image/*" hidden>`, { css: ["persona"], cls: "zd", top: top(), onClose: () => gone() });
  const q = (s) => p.$(s), box = q(".zd"), C = box.classList, text = q(".zt"), name = q(".zn input"), strip = q(".z4"), find = q(".zf input"), file = q("input[type=file]");
  let all = [], ed = null, after = null, seq = 0;
  const cur = () => ed?.draft || { id: me.now(), name: me.nameOf(me.now()), text: me.desc(me.now()), books: me.books(me.now()) };
  const read = () => text.innerText.replace(/\u00a0/g, " ");
  function paint(src) {
    box.style.setProperty("--a", cssUrl(src));
  }
  async function draw() {
    const x = cur(), my = ++seq;
    paint(x.src || me.face(x.id));
    q(".zn span").textContent = x.name;
    C.remove("zw");
    text.textContent = ed ? x.text : x.text.replaceAll("{{user}}", x.name).trim() || "还没有写描述";
    text.classList.toggle("nil", !ed && !x.text.trim());
    text.scrollTop = 0;
    const w = ed?.draft ? "" : me.lastWith(x.id);
    q(".zs i+i").textContent = ed?.draft ? "新的人设" : w ? "上次跟" + w : "还没用过";
    books(x);
    state();
    fit();
    const n = x.text ? await getTokenCountAsync(x.text).catch(() => 0) : 0;
    if (my === seq) q(".zs i").textContent = n.toLocaleString("en-US") + " tokens";
  }
  function books(x) {
    const can = !ed?.draft, tap = can ? ` ${B} data-a="books"` : "";
    q(".zb").innerHTML = v(11, 1.8, I.book) + (x.books.map((n) => `<i class="cut"${tap}>${esc(n)}</i>`).join("") || (can ? "" : '<i class="nil">没有绑定世界书</i>')) + (can ? `<i class="zz"${tap} aria-label="添加世界书">${v(10, 1.8, I.plus)}</i>` : "");
  }
  function state() {
    const e = q(".zp"), on = me.pinned(), mine = on && on === me.now();
    e.hidden = !inChat() || !!ed?.draft;
    e.setAttribute("aria-checked", !!mine);
    q(".zp span").textContent = mine ? `已固定在「${ctx().getCurrentChatId()}」` : on ? `这段固定的是「${me.nameOf(on)}」` : "未固定";
  }
  function fit() {
    const m = q(".zm"), open = C.contains("zw");
    m.style.visibility = open || text.scrollHeight > 42 ? "" : "hidden";
    m.innerHTML = (open ? "收起" : "看全部") + v(9, 2, I.down);
    m.setAttribute("aria-expanded", open);
  }
  const tile = (x, on) => `<div class="z5${on ? " zy" : ""}" ${B} data-a="pick" data-i="${esc(x.id)}" aria-label="${esc(x.name)}"><div><img alt="" loading="lazy" decoding="async" src="${esc(me.face(x.id))}"></div><p class="cut">${esc(x.name)}</p></div>`;
  function tiles() {
    const s = find.value.trim().toLowerCase(), a = s ? all.filter((x) => x.name.toLowerCase().includes(s)) : all, id = me.now();
    q(".z3 u").textContent = all.length;
    C.toggle("zl", all.length > 6);
    strip.innerHTML = a.map((x) => tile(x, x.id === id)).join("") + `<div class="z5 new" ${B} data-a="add"><div>${v(13, 1.8, I.plus)}</div><p>新建</p></div>`;
  }
  const mark = () => {
    for (const e of p.$$("[data-i]")) e.classList.toggle("zy", !ed?.draft && e.dataset.i === me.now());
  };
  function grid(on) {
    C.toggle("zg", on);
    q(".z3").setAttribute("aria-expanded", on);
    if (!on && find.value) {
      find.value = "";
      tiles();
    }
    strip.scrollTop = strip.scrollLeft = 0;
  }
  const ROW = `<div ${B} data-a="drop">取消</div><div ${B} data-a="save">保存</div>`, ASK = `<span>改的还没有保存</span><div ${B} data-a="drop">不要了</div><div ${B} data-a="save">保存</div>`;
  const row = (ask) => {
    q(".zq").innerHTML = ask ? ASK : ROW;
  };
  function begin(draft) {
    ed = { draft };
    const x = cur();
    draw();
    C.add("ze");
    row();
    name.value = x.name;
    text.setAttribute("contenteditable", "plaintext-only");
    if (text.contentEditable !== "plaintext-only") text.contentEditable = "true";
    text.setAttribute("role", "textbox");
    text.setAttribute("aria-label", "描述");
    text.setAttribute("aria-multiline", "true");
    ed.name = x.name;
    ed.text = read();
    mark();
    (draft ? name : text).focus();
    if (draft) name.select();
  }
  function end() {
    if (ed?.src) URL.revokeObjectURL(ed.src);
    ed = after = null;
    C.remove("ze");
    for (const k of ["contenteditable", "role", "aria-label", "aria-multiline"]) text.removeAttribute(k);
    p.root.activeElement?.blur();
    mark();
  }
  const dirty = () => ed && (ed.blob || ed.draft?.from || name.value !== ed.name || read() !== ed.text);
  function guard(next) {
    if (ed?.busy) return;
    if (!ed) return next();
    if (!dirty()) {
      end();
      draw();
      return next();
    }
    after = next;
    row(true);
    q(".zq").scrollIntoView({ block: "nearest" });
  }
  async function store() {
    if (!ed || ed.busy) return;
    const n = name.value.trim(), t = read() === ed.text ? cur().text : read().replace(/\n$/, ""), next = after;
    if (!n) {
      toast("先写一个名字。", "warning");
      name.focus();
      return;
    }
    if (ed.draft && writing()) return;
    ed.busy = true;
    try {
      const d = ed.draft;
      if (d) {
        const id = await me.create({ name: n, text: t, blob: ed.blob, from: d.from });
        await me.use(id);
      } else await me.edit({ name: n, text: t, blob: ed.blob });
    } catch (e) {
      console.error("[McLiko]", e);
      toast("没有存成功，写的还在，再点一次「保存」试试。", "error");
      ed.busy = false;
      return;
    }
    end();
    changed();
    if (p.gone) return;
    await reload();
    draw();
    next?.();
  }
  const reload = async () => {
    all = await me.list();
    tiles();
  };
  let turn = 0;
  async function pick(id) {
    if (id === me.now()) {
      grid(false);
      return;
    }
    if (writing("正在生成，等它写完再换。")) return;
    const my = ++turn, wide = C.contains("zg");
    for (const e of p.$$("[data-i]")) e.classList.toggle("zy", e.dataset.i === id);
    C.add("zo");
    const i = new Image();
    i.src = me.face(id);
    try {
      await Promise.all([me.use(id), wait(350), Promise.race([i.decode().catch(() => {
      }), wait(900)])]);
    } catch (e) {
      console.error("[McLiko]", e);
      toast("没有换成功，再点一次试试。", "error");
    }
    changed();
    if (my !== turn || p.gone) return;
    if (wide) {
      grid(false);
      await reload();
    }
    mark();
    draw();
    C.remove("zo");
  }
  async function add() {
    const n = me.nameOf(me.now()), s = await rise("persona-new", "新建人设", `<div class="ht"><div><div class="hn">新建人设</div><div class="hj">あたらしい、わたし</div></div></div><div class="hl pm"><div class="pl" ${B} data-a="blank">空白</div><div class="pl" ${B} data-a="copy"><p class="cut">复制「${esc(n)}」</p></div></div>`, { z: 3600 });
    const go = (d) => {
      s.hide();
      grid(false);
      begin(d);
    };
    s.actions({ hide: () => s.hide(), blank: () => go({ ...BLANK, src: "img/user-default.png" }), copy: () => {
      const id = me.now();
      go({ ...cur(), id: "", from: id, src: me.face(id), name: n + " 2" });
    } });
  }
  const hide = p.hide;
  p.hide = p.back = () => guard(hide);
  p.actions({
    hide: () => p.hide(),
    edit: () => begin(),
    save: store,
    drop() {
      if (ed?.busy) return;
      const next = after;
      end();
      draw();
      next?.();
    },
    more() {
      if (ed) return;
      if (!C.contains("zw") && text.scrollHeight <= 42) return;
      C.toggle("zw");
      text.scrollTop = 0;
      fit();
    },
    face: () => {
      if (ed) file.click();
    },
    pick: (t) => guard(() => pick(t.dataset.i)),
    add: () => guard(add),
    grid: () => grid(!C.contains("zg")),
    async pin() {
      const on = me.pinned() !== me.now();
      await me.pin(on);
      state();
    },
    books: () => pickBooks(() => {
      books(cur());
      relore();
    }),
    manage: () => guard(() => {
      p.close();
      openNative("#persona-management-button", changed);
    })
  });
  for (const e of [name, text]) e.addEventListener("input", () => {
    if (after) {
      after = null;
      row();
    }
  });
  find.addEventListener("input", tiles);
  file.addEventListener("change", async () => {
    const f = file.files[0];
    file.value = "";
    if (!f || !ed) return;
    try {
      const b = await (await fetch("data:image/jpeg;base64," + await shrink(f, 1e3))).blob();
      if (!ed) return;
      if (ed.src) URL.revokeObjectURL(ed.src);
      ed.blob = b;
      ed.src = URL.createObjectURL(b);
      paint(ed.src);
    } catch (e) {
      console.error("[McLiko]", e);
      toast("这张图打不开，换一张试试。", "error");
    }
  });
  draw();
  await reload();
  return p;
}
