import { toast } from "../core/st.js";
import { esc } from "../core/ui.js";
import * as bk from "../core/books.js";
import * as st from "../core/stitch.js";
import { v } from "./world-kit.js";
export function use(V) {
  const { p, S, acts } = V, tb = p.$(".tb");
  let on = false, pk = [], mv = true, up = false, busy = false, msg = "", log = null, fresh = { b: "", u: new Set() };
  const has = (b, u) => pk.some((x) => x.b === b && x.u === u), cur = () => V.cur(), inc = () => pk.filter((x) => x.b !== cur());
  V.picking = () => on ? has : null;
  V.isNew = (b, u) => fresh.b === b && fresh.u.has(u);
  V.pickBar = (n) => {
    if (!on) return "";
    const a = V.shown || [];
    return `<div class="fs"><i>点选条目</i></div><button class="wh" data-a="pall">${a.length && a.every((u) => has(n, u)) ? "全不选" : "全选"}</button><button class="wh" data-a="poff">退出</button>`;
  };
  V.moved = (other) => {
    up = false;
    if (other) {
      msg = "";
      log = null;
      fresh = { b: "", u: new Set() };
    }
  };
  V.renamed = (a, b) => {
    for (const x of pk) if (x.b === a) x.b = b;
    msg = "";
    log = null;
    if (fresh.b === a) fresh.b = b;
  };
  V.removed = (n) => {
    pk = pk.filter((x) => x.b !== n);
    msg = "";
    log = null;
  };
  const bar = () => {
    V.book.rebar();
  };
  function redraw() {
    if (cur()) {
      V.book.redo();
      bar();
    }
    tray();
  }
  function tray() {
    const n = pk.length, c = cur();
    V.bd.classList.toggle("ty0", on && n > 0);
    if (on && n) {
      const names = pk.map((x) => esc(x.n)).join("、"), from = [...new Set(pk.map((x) => x.b))].map(esc).join("、");
      if (!c) {
        tb.innerHTML = `<div class="ty lo"><button class="t1" data-a="where"><u>${n}</u><span class="t2"><b>${names}</b></span><u class="go1">${v("next", 10)}</u></button></div>`;
        return;
      }
      const y = tb.querySelector(".t4")?.scrollTop || 0, was = !!tb.querySelector(".ty:not(.lo)");
      tb.innerHTML = `<div class="ty${up ? " op" : ""}${was ? " st" : ""}">${up ? `<div class="t4">${pk.map((x, i) => `<div class="t5"><b>${esc(x.n)}</b><em>${esc(x.b)}</em><button data-a="unpk" data-i="${i}" aria-label="拿掉${esc(x.n)}">${v("x", 7)}</button></div>`).join("")}</div>` : ""}<button class="t1" data-a="tray" aria-expanded="${up}"><u>${n}</u><span class="t2"><b>${names}</b><em>来自${from}</em></span><u>${v("up", 10)}</u></button><div class="t3"><div class="sg">${["复制", "移动"].map((t, i) => `<button data-a="how" data-i="${i}" class="${+mv === i ? "my" : ""}" aria-pressed="${+mv === i}">${t}</button>`).join("")}</div>${inc().length ? `<button class="go" data-a="put"${busy ? " disabled" : ""}><span>${busy ? "正在放" : `放进「${esc(c)}」`}</span></button>` : `<button class="go lt" data-a="where"><span>放进哪一本</span>${v("next", 10)}</button>`}</div></div>`;
      const l = tb.querySelector(".t4");
      if (l) l.scrollTop = y;
    } else tb.innerHTML = msg && !on ? `<div class="to"><span>${esc(msg)}</span>${log?.items.length ? '<button data-a="undo">撤销</button>' : ""}</div>` : "";
  }
  V.tray = tray;
  async function put(how) {
    const target = cur(), list = inc().map(({ b, u }) => ({ b, u })), move = mv;
    if (busy || !target || !list.length) return;
    busy = true;
    tray();
    try {
      log = await st.put(list, target, how, move);
      const n = log.items.length, was = list.length - n;
      on = false;
      pk = [];
      up = false;
      fresh = { b: target, u: new Set(log.items.map((x) => x.n)) };
      msg = n ? `${n} 条已${move ? "移" : "复制"}进来${was ? `，跳过 ${was} 条` : ""}` : "没有放进新条目";
      if (log.stop) toast(log.stop, "warning");
      if (V.alive() && cur() === target) {
        S.view[target].f = 0;
        S.view[target].q = "";
        S.view[target].find = false;
        S.view[target].uid = null;
        busy = false;
        await V.draw();
        if (n) V.bd.scrollTo({ top: 1e7, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
      }
    } catch (e) {
      if (!(e instanceof bk.Oops)) throw e;
      toast(e.message, "error");
    } finally {
      busy = false;
      if (V.alive()) tray();
    }
  }
  const end = () => {
    on = false;
    pk = [];
    up = false;
  };
  Object.assign(acts, {
    async pon() {
      await V.flush();
      S.view[cur()].uid = null;
      S.view[cur()].f = 0;
      on = true;
      mv = true;
      msg = "";
      log = null;
      fresh = { b: "", u: new Set() };
      redraw();
    },
    poff() {
      end();
      redraw();
    },
    ck(t) {
      if (busy) return;
      const b = cur(), u = +t.dataset.i, e = V.book.data().entries[u], y = has(b, u);
      pk = y ? pk.filter((x) => !(x.b === b && x.u === u)) : [...pk, { b, u, n: bk.nameOf(e) }];
      if (!pk.length) up = false;
      t.setAttribute("aria-checked", !y);
      t.querySelector(".ck").classList.toggle("on", !y);
      bar();
      tray();
    },
    pall() {
      if (busy) return;
      const b = cur(), a = V.shown, d = V.book.data();
      pk = a.every((u) => has(b, u)) ? pk.filter((x) => x.b !== b || !a.includes(x.u)) : [...pk, ...a.filter((u) => !has(b, u)).map((u) => ({ b, u, n: bk.nameOf(d.entries[u]) }))];
      if (!pk.length) up = false;
      redraw();
    },
    unpk(t) {
      if (busy) return;
      pk.splice(+t.dataset.i, 1);
      if (!pk.length) up = false;
      redraw();
    },
    tray() {
      up = !up;
      tray();
    },
    how(t) {
      mv = t.dataset.i === "1";
      tray();
    },
    where() {
      const u = V.uses(), one = [...new Set(pk.map((x) => x.b))];
      V.pickBook("放进哪一本", bk.names().filter((n) => n !== cur() && !(one.length === 1 && one[0] === n)), (n) => u.get(n), async (n) => {
        p.hideSheet();
        await V.open(n);
      }, { make: () => V.newBook() });
    },
    async put() {
      const c = cur(), d = await st.dupes(inc(), c);
      if (!V.alive() || cur() !== c) return;
      if (!d.length) return put("both");
      V.pop(`有 ${d.length} 条同名`, `<p class="note" style="white-space:normal">${esc(d.slice(0, 12).join("、"))}${d.length > 12 ? " 等" : ""}</p>${[["both", "两条都留"], ["rep", "换成放进来的"], ["skip", "跳过，保留原来的"]].map(([k, t]) => `<button class="p6" data-a="d" data-k="${k}"><b>${t}</b></button>`).join("")}`, { d(t) {
        p.hideSheet();
        return put(t.dataset.k);
      } });
    },
    async undo() {
      const l = log;
      if (busy || !l) return;
      busy = true;
      await V.flush();
      try {
        await st.undo(l);
        msg = "";
        log = null;
        fresh = { b: "", u: new Set() };
      } catch (e) {
        if (!(e instanceof bk.Oops)) throw e;
        toast(e.message, "error");
      } finally {
        busy = false;
      }
      if (V.alive()) await V.draw();
    }
  });
}
