import { ctx, inChat } from "../core/st.js";
import { esc } from "../core/ui.js";
import * as bk from "../core/books.js";
import * as me from "../core/personas.js";
import * as picks from "../core/picks.js";
import { v, find } from "./world-kit.js";
export function use(V) {
  const { p, S, acts } = V, E = "/picks";
  const ch = () => {
    const c = ctx();
    return inChat() && !c.groupId ? c.characters[c.characterId] : null;
  };
  const main = () => {
    const n = ch()?.data?.extensions?.world;
    return bk.has(n) ? n : "";
  };
  const more = () => ch() ? bk.extras(ch().avatar).filter((n) => n !== main()) : [];
  const who = () => S.t === "c" ? ["char", ch()?.avatar] : ["me", S.u];
  const mine = () => picks.of(...who());
  async function lines() {
    const g = new Map();
    for (const [b, u] of mine()) g.set(b, [...g.get(b) || [], u]);
    const out = await Promise.all([...g].map(async ([b, us]) => {
      const d = bk.has(b) ? await bk.read(b).catch(() => null) : null;
      return `<div class="e1"><div class="e2"><span>${esc(b)}</span><i>${bk.has(b) ? us.length + " 条" : "找不到了"}</i></div>${us.map((u) => {
        const e = d?.entries[u], t = e ? bk.nameOf(e) : bk.has(b) && !d ? "没有读到" : "找不到了";
        return `<div class="e3${e ? "" : " gone"}"><b>${esc(t)}</b><button class="xx" data-a="unpick" data-b="${esc(b)}" data-i="${u}" aria-label="拿掉${esc(t)}">${v("x", 7)}</button></div>`;
      }).join("")}</div>`;
    }));
    return out.join("");
  }
  const char = {
    cur: () => S.cv === E || !ch() ? "" : S.cv,
    owns: (n) => !!ch() && (n === main() || more().includes(n)),
    async html() {
      const c = ch();
      if (!c) return { html: `<div class="n1"><b>${ctx().groupId && inChat() ? "群聊" : "char世界书"}</b></div><div class="g1"><div class="c0">${ctx().groupId && inChat() ? "群聊的这一页还没做，先打开单个角色的聊天来看。" : "未打开聊天"}</div></div>` };
      const m = main(), l = more(), n = mine().length;
      if (S.ca !== c.avatar) {
        S.ca = c.avatar;
        if (!char.owns(S.cv)) S.cv = "";
      }
      if (!(S.cv === E && n) && S.cv !== m && !l.includes(S.cv)) S.cv = m || "";
      const at = S.cv, tag = (x, on, h, a = "cv") => `<button class="${on ? "my" : ""}" data-a="${a}" data-n="${esc(x)}">${h}</button>`;
      const top = `<div class="n1"><b>${esc(c.name)}</b><em>当前</em></div><div class="m1">${tag("", at === m, m ? `<span>${esc(m)}</span>` : "<span>未绑定</span>")}${l.map((b2) => `<span class="m2${at === b2 ? " my" : ""}">${tag(b2, false, `<span>${esc(b2)}</span>`)}${at === b2 ? `<button class="mx" data-a="unextra" data-n="${esc(b2)}" aria-label="解除绑定${esc(b2)}">${v("x", 7)}</button>` : ""}</span>`).join("")}${n ? tag(E, at === E, `<span>单独条目</span><em>${n}</em>`) : ""}<button class="mp" data-a="more1" aria-label="添加">${v("plus", 10)}</button></div>`;
      const after = () => {
        const a = p.$(".m1 .my"), b2 = p.$(".m1");
        if (a) b2.scrollLeft = a.offsetLeft + a.offsetWidth + 20 > b2.clientWidth ? a.offsetLeft + a.offsetWidth + 20 - b2.clientWidth : 0;
      };
      if (at === E) return { html: `${top}<div style="height:15px"></div>${await lines()}`, after };
      if (!at) return { html: `${top}<div class="g1" style="margin-top:15px"><button class="a2" data-a="main"><u>${v("search", 13)}</u><b>给这张角色卡选一本自带的</b><em>${bk.names().length} 本${v("down", 8)}</em></button></div>`, after };
      const b = await V.book.body(at);
      return { html: () => top + b.html(), after() {
        b.after?.();
        after();
      } };
    }
  };
  const user = {
    async html() {
      const all = Object.keys(ctx().powerUserSettings.personas || {}), now = me.now();
      if (!S.u || S.un !== now || !all.includes(S.u) && S.u !== now) {
        S.u = now;
        S.un = now;
      }
      const b = me.books(S.u), l = await lines();
      return {
        html: `<div class="n1"><b data-a="faces" role="button">${esc(me.nameOf(S.u))}</b><button data-a="faces" aria-label="看别的人设">${v("down", 9)}</button>${S.u === now ? "<em>当前</em>" : ""}</div>
<div class="g1">${V.head("整本", "まるごと", V.add("bindbook"))}${b.length ? `<div class="cg">${b.map((n) => V.tile(n, "unbind", "解除绑定")).join("")}</div>` : '<div class="c0">未绑定</div>'}</div>
<div class="g1">${V.head("单独条目", "ひとつずつ", V.add("picking"))}${l ? "" : '<div class="c0">未绑定</div>'}</div>${l}`,
        after: V.counts
      };
    }
  };
  async function tickIn(b) {
    const w = who(), d = await bk.read(b);
    if (!d) return;
    const es = Object.values(d.entries).sort((x, y) => (x.displayIndex ?? x.uid) - (y.displayIndex ?? y.uid)), now = new Set(picks.of(...w).filter((x) => x[0] === b).map((x) => x[1]));
    const html = (q) => es.filter((e) => !q || [e.comment, (e.key || []).join("、"), e.content].some((t) => String(t || "").toLowerCase().includes(q))).map((e) => `<button class="p6" data-a="t" data-i="${e.uid}" role="checkbox" aria-checked="${now.has(e.uid)}"><div class="ck${now.has(e.uid) ? " on" : ""}">${v("ok", 11)}</div><b>${esc(bk.nameOf(e))}</b>${e.disable ? "<em>书里关着</em>" : ""}</button>`).join("") || `<div class="p5">${es.length ? "没有找到" : "还没有条目"}</div>`;
    const el = V.pop(b, `${find("搜索条目")}<div class="p4">${html("")}</div><button class="ok" data-a="done">完成</button>`, {
      t(t) {
        const u = +t.dataset.i, on = !now.has(u);
        on ? now.add(u) : now.delete(u);
        t.setAttribute("aria-checked", on);
        t.querySelector(".ck").classList.toggle("on", on);
      },
      async done() {
        for (const e of es) picks.set(...w, b, e.uid, now.has(e.uid));
        if (S.t === "c") {
          if (V.flush) await V.flush();
          S.cv = mine().length ? E : "";
        }
        p.hideSheet();
        await V.draw(S.t === "c" ? { top: 0, x: 0 } : {});
      }
    }, { cls: "ls", back: () => acts.picking() });
    el.addEventListener("input", (e) => {
      el.querySelector(".p4").innerHTML = html(e.target.value.trim().toLowerCase());
    });
  }
  const go = async (n) => {
    await V.flush();
    if (S.cv !== n) V.moved?.(true);
    S.cv = n;
    await V.draw({ top: 0, x: 0 });
  };
  Object.assign(acts, {
    cv: (t) => go(t.dataset.n || main()),
    async unextra(t) {
      const c = ch();
      await V.flush();
      bk.setExtras(c.avatar, bk.extras(c.avatar).filter((n) => n !== t.dataset.n));
      await go(main());
    },
    more1: () => V.pop(`给${ch().name}添加`, `<button class="p6" data-a="b"><b>整本世界书</b></button><button class="p6" data-a="e"><b>单独条目</b></button>`, { b: () => acts.bindbook(), e: () => acts.picking() }),
    main: () => V.pickBook("选自带的世界书", bk.names(), null, async (n) => {
      const c = ch();
      p.hideSheet();
      await V.tell(bk.bindMain(c.avatar, n));
      S.cv = n;
      await V.draw({ top: 0, x: 0 });
    }),
    bindbook() {
      const c = S.t === "c" ? ch() : null, id = S.u, u = V.uses(), have = c ? [main(), ...more()] : me.books(id);
      V.pickBook("选择整本世界书", bk.names().filter((n) => !have.includes(n)), (n) => u.get(n), async (n) => {
        p.hideSheet();
        if (c) {
          bk.setExtras(c.avatar, [...bk.extras(c.avatar), n]);
          return go(n);
        }
        await me.setBooks([...me.books(id), n], id);
        await V.draw();
      });
    },
    async unbind(t) {
      await me.setBooks(me.books(S.u).filter((n) => n !== t.dataset.n), S.u);
      await V.draw();
    },
    picking() {
      const g = new Map();
      for (const [b] of mine()) g.set(b, (g.get(b) || 0) + 1);
      V.pickBook("从哪一本挑", bk.names(), (n) => g.has(n) ? `已挑 ${g.get(n)}` : "", tickIn);
    },
    async unpick(t) {
      picks.set(...who(), t.dataset.b, +t.dataset.i, false);
      if (S.t === "c" && !mine().length) return go(main());
      await V.draw();
    },
    async faces() {
      const l = await me.list();
      V.pop("人设", `<div class="p4">${l.map((x) => `<button class="p6${x.id === S.u ? " on" : ""}" data-a="f" data-n="${esc(x.id)}"><b>${esc(x.name)}</b><em>${x.id === me.now() ? "当前" : ""}</em></button>`).join("")}</div>`, { async f(t) {
        S.u = t.dataset.n;
        p.hideSheet();
        await V.draw({ top: 0, x: 0 });
      } });
    }
  });
  return { c: char, u: user };
}
