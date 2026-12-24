import { discover } from "./discover.js";
import { quiet, here } from "../core/regex.js";
import { mine } from "./my.js";
import { ctx, settings, save, stModule, who, inChat, toast, generating } from "../core/st.js";
import { esc, icon, LOGO, FLOWER, plain } from "../core/ui.js";
import { Page } from "../core/page.js";
import { wheel, LABELS, JP } from "../core/wheel.js";
import { Scope } from "../core/scope.js";
import { follow } from "../core/cards.js";
import { contacts } from "./contacts.js";
const STEP = 80, FIRST = 3, MORE = 10;
const WEEK = "日月火水木金土";
const day = (m) => m.clone().startOf("day");
const svg = (d, w, s) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" stroke-width="${s}" aria-hidden="true"><path d="${d}"/></svg>`;
const I = {
  down: "M6 9l6 6 6-6",
  pin: "M9 4h6l-1 6 4 4H6l4-4zM12 14v6",
  pen: "M5 19l1-4L16 5l3 3L9 18z",
  del: "M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13",
  plus: "M12 6v12M6 12h12",
  dots: "M6 12h.01M12 12h.01M18 12h.01",
  talk: "M12 4c-5 0-8.5 3-8.5 7 0 2.4 1.2 4.3 3.2 5.6L6 20.5l4.3-2.6c6 .6 10.2-2.7 10.2-6.9 0-4-3.5-7-8.5-7z",
  find: "M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0M15.5 15.5L20 20",
  sort: "M4 7h16M7 12h10M10 17h4",
  write: "M12 4H6Q3 4 3 7v11q0 3 3 3h11q3 0 3-3v-6M10 11l9-9 3 3-9 9-4 1z"
};
const F = `<svg class="f" width="9" height="9" viewBox="0 0 24 24" aria-hidden="true">${FLOWER.map((d) => `<path d="${d}"/>`).join("")}</svg>`;
const B = 'role="button" tabindex="0"';
const pid = (key, file) => key + "/" + file;
async function chatPins() {
  const KEY = "pinnedChats", w = await stModule("/scripts/welcome-screen.js");
  let box = null;
  if (w.initWelcomeScreen) try {
    const src = await (await fetch("/scripts/welcome-screen.js")).text();
    if (src.includes(`pinnedChatsKey = '${KEY}'`) && /function initWelcomeScreen\(\)\s*\{\s*PinnedChatsManager\.init\(\)/.test(src)) box = (await stModule("/scripts/util/AccountStorage.js")).accountStorage || null;
  } catch (e) {
    console.warn("[McLiko] 酒馆的图钉没有连上，先自己记", e);
  }
  function reread() {
    const es = ctx().eventSource, names = ["on", "once", "makeFirst", "makeLast"], had = names.map((n) => Object.getOwnPropertyDescriptor(es, n));
    try {
      for (const n of names) es[n] = () => {
      };
      w.initWelcomeScreen();
    } finally {
      names.forEach((n, i) => {
        delete es[n];
        if (had[i]) Object.defineProperty(es, n, had[i]);
      });
    }
  }
  const nkey = (v) => `${v.group ? "group_" + v.group : ""}${v.avatar ? "char_" + v.avatar : ""}_${v.file_name}`;
  const raw = (key, file) => ({ group: key.startsWith("group:") ? key.slice(6) : "", avatar: key.startsWith("char:") ? key.slice(5) : "", file_name: file + ".jsonl" });
  const list = () => {
    if (!box) return settings().chatPins.map((x) => ({ ...x }));
    let o = {};
    try {
      o = JSON.parse(box.getItem(KEY) || "{}") || {};
    } catch {
    }
    return Object.values(o).filter((v) => v?.file_name).map((v) => ({ key: v.group ? "group:" + v.group : "char:" + v.avatar, file: String(v.file_name).replace(/\.jsonl$/, "") })).reverse();
  };
  function write(a) {
    if (!box) {
      settings().chatPins = a;
      save();
      return;
    }
    box.setItem(KEY, JSON.stringify(Object.fromEntries([...a].reverse().map((x) => raw(x.key, x.file)).map((v) => [nkey(v), v]))));
    reread();
  }
  const same = (x, key, file) => x.key === key && x.file === file;
  const has = (key, file) => list().some((x) => same(x, key, file));
  if (box && settings().chatPins.length) {
    const a = list();
    write([...settings().chatPins.filter((x) => !a.some((y) => same(y, x.key, x.file))), ...a]);
    settings().chatPins = [];
    save();
  }
  return {
    native: !!box,
    list,
    has,
    set(key, file, on) {
      const a = list().filter((x) => !same(x, key, file));
      write(on ? [{ key, file }, ...a] : a);
    },
    move(before, key, old, now) {
      if (before.some((x) => same(x, key, old))) write(before.map((x) => same(x, key, old) ? { key, file: now } : x));
    },
    body: () => list().map((x) => raw(x.key, x.file))
  };
}
export async function start(scope, app) {
  const script = await stModule("/script.js"), persona = await stModule("/scripts/personas.js"), pins = await chatPins();
  let page = null, w = null, filter = 0, expanded = "", max = STEP, items = [], more = false, section = 0, loadSeq = 0, note = "", last = "", loading = false, late = false, stale = false, lastRaw = -1;
  const shown = new Map(), ghosts = new Map();
  scope.add(() => {
    w?.stop();
    page?.close();
  });
  const c = ctx;
  const parse = (v) => {
    const m = c().timestampToMoment?.(v);
    return m?.isValid?.() ? m : null;
  };
  const now = () => parse(Date.now());
  const ago = (m) => m ? Math.max(0, day(now()).diff(day(m), "days")) : 9999;
  function when(m, clock) {
    if (!m) return "";
    const d = ago(m);
    if (!d || clock && d === 1) return m.format("HH:mm");
    if (d === 1) return "昨日";
    if (d < 7) return WEEK[m.day()] + "曜日";
    return m.format(m.year() === now().year() ? "M/D" : "YYYY/M/D");
  }
  const post = (url, body) => fetch(url, { method: "POST", headers: c().getRequestHeaders(), body: JSON.stringify(body), cache: "no-cache" });
  const charOf = (key) => key.startsWith("char:") ? c().characters.find((y) => y.avatar === key.slice(5)) : null;
  const groupOf = (key) => key.startsWith("group:") ? c().groups.find((y) => y.id == key.slice(6)) : null;
  function base(key) {
    const x = c(), ch = charOf(key), g = groupOf(key);
    if (!ch && !g) return null;
    const own2 = g && g.avatar_url && g.avatar_url !== "img/five.png";
    const pics = ch ? [ch.avatar] : own2 ? [] : g.members.slice(0, 2);
    return { key, name: ch ? ch.name : g.name, avatar: ch?.avatar, group: g?.id, people: g?.members.length || 0, pics: own2 ? [g.avatar_url] : pics.map((a) => x.getThumbnailUrl("avatar", a)), seen: (ch || g).date_last_chat, files: [], n: 0 };
  }
  function fileOf(q) {
    const time = parse(q.last_mes), text = /^\[The (chat|message) is empty\]$/.test(q.mes) ? "" : plain(q.mes).slice(0, 220);
    return { file: String(q.file_name || "").replace(/\.jsonl$/, ""), text: text || "暂无正文", count: Number(q.chat_items) || 0, time, at: time?.valueOf() || 0 };
  }
  const tidy = (i) => {
    i.files.sort((a, b) => b.at - a.at);
    i.at = i.files[0]?.at || 0;
  };
  async function load() {
    const my2 = ++loadSeq, asked = pins.body();
    if (!settings().newest) max = 1e6;
    loading = true;
    try {
      const r = await post("/api/chats/recent", { max, pinned: asked });
      if (!r.ok) throw new Error("读取会话失败 " + r.status);
      const got = await r.json(), raw = Array.isArray(got) ? got : [];
      if (my2 !== loadSeq) return;
      const map = new Map();
      for (const q of raw) {
        const key = q.avatar ? "char:" + q.avatar : q.group ? "group:" + q.group : "";
        if (!map.has(key)) {
          const b = key && base(key);
          if (!b) continue;
          map.set(key, b);
        }
        map.get(key).files.push(fileOf(q));
      }
      const lack = max + (pins.native ? asked.length : 0) - raw.length;
      more = lack <= 0 || lack <= 10 && raw.length !== lastRaw;
      lastRaw = raw.length;
      const all = [...map.values()];
      for (const i of all) {
        i.n = i.files.length;
        if (more && i.group) i.n = Math.max(i.n, groupOf(i.key).chats?.length || 0);
        tidy(i);
      }
      if (more) await Promise.race([counts(all, my2), new Promise((res) => setTimeout(res, 900))]);
      const set = new Set(pins.list().map((x) => pid(x.key, x.file)));
      for (const i of all) if (i.n > i.files.length && i.files.every((f) => set.has(pid(i.key, f.file)))) await rest(i);
      ghosts.clear();
      for (const x of pins.list()) {
        const i = map.get(x.key);
        if (i?.files.some((f) => f.file === x.file)) continue;
        const g = i || base(x.key);
        if (g) {
          await rest(g);
          if (!i) ghosts.set(x.key, g);
        }
      }
      const o = map.get(expanded);
      if (o) await rest(o);
      if (my2 !== loadSeq) return;
      items = all.sort((a, b) => b.at - a.at);
      note = "";
    } finally {
      if (my2 === loadSeq) loading = false;
    }
    paint();
    fill();
  }
  async function counts(all, my2) {
    const left = all.filter((i) => i.avatar);
    await Promise.all(Array.from({ length: 8 }, async () => {
      for (let i; (i = left.shift()) && my2 === loadSeq; ) try {
        const n = (await names(i.key)).size;
        if (n > i.n) {
          i.n = n;
          if (items.includes(i)) late = true;
        }
      } catch {
      }
    }));
    if (late && my2 === loadSeq) {
      late = false;
      paint();
    }
  }
  async function names(key) {
    const g = groupOf(key);
    if (g) return new Set(g.chats || []);
    const r = await post("/api/characters/chats", { avatar_url: key.slice(5), simple: true }), d = await r.json();
    if (!r.ok) throw new Error("档名没有读到");
    return new Set(Object.values(d || {}).map((q) => String(q?.file_name || "").replace(/\.jsonl$/, "")).filter(Boolean));
  }
  async function groupFile(id) {
    const r = await post("/api/chats/group/info", { id });
    if (r.ok) {
      const d2 = await r.json();
      return d2.file_name ? { ...fileOf(d2), file: id } : null;
    }
    const g = await post("/api/chats/group/get", { id }), d = g.ok ? await g.json() : null;
    if (!Array.isArray(d) || !d.length) return null;
    const head = d[0].mes === void 0 ? 1 : 0, m = d.at(-1);
    return fileOf({ file_name: id, mes: m.mes || "", last_mes: m.send_date, chat_items: d.length - head });
  }
  async function rest(i) {
    if (i.full || i.n && i.files.length >= i.n) return;
    const have = new Set(i.files.map((f) => f.file));
    if (i.avatar) {
      const r = await post("/api/characters/chats", { avatar_url: i.avatar }), d = await r.json();
      for (const q of Object.values(d || {})) {
        if (!q?.file_name) continue;
        const f = fileOf(q);
        if (!have.has(f.file)) i.files.push(f);
      }
    } else i.files.push(...(await Promise.all((groupOf(i.key)?.chats || []).filter((f) => !have.has(f)).map(groupFile))).filter(Boolean));
    i.full = true;
    i.n = i.files.length;
    tidy(i);
  }
  const item = (key) => items.find((x) => x.key === key) || ghosts.get(key);
  const pinned = (key) => settings().pins.includes(key);
  const pic = (src, cls = "p") => `<img class="${cls}" alt="" loading="lazy" src="${esc(src)}">`;
  const av = (i, a, b) => `<div class="av${i.pics.length > 1 ? " w" : ""}"${a || ""}>${i.pics.map((p) => pic(p)).join("") || '<i class="p"></i>'}${b || ""}</div>`;
  const talk = (f) => f.count ? `第${f.count - 1}話` : "空白";
  const hd = (j, z, n) => `<div class="s">${F}${j}<small>${z}</small><small>${n}</small></div>`;
  const btn = (a, d, t) => `<div ${B} data-a="${a}">${d ? svg(d, 11, 1.6) : ""}<span>${t}</span></div>`;
  function act(i, f) {
    const word = i.group ? "群聊" : "角色", one = i.n < 2, on = pinned(i.key), p = f && pins.has(i.key, f.file);
    const who2 = one ? (on ? "取消" : "置顶") + word : on ? "取消置顶" : "置顶" + word;
    const bar = f ? (one ? btn("pin", I.pin, who2) : "") + btn("pinchat", I.pin, p ? one ? "取消这段" : "取消置顶" : "置顶这段") + btn("ren", I.pen, "改名") + btn("ask", I.del, "删除") : btn("pin", I.pin, who2) + btn("fresh", I.plus, "新对话");
    return `<div class="ac n1" data-a="nop">${bar}</div>${f ? `<div class="ac n2" data-a="nop"><span>要删掉吗</span>${btn("del", I.del, "删除")}${btn("calm", "", "取消")}</div>` : ""}<div class="dt" ${B} data-a="dots" aria-label="更多操作">${svg(I.dots, 15, 2.6)}</div>`;
  }
  const at = (i, f) => `data-k="${esc(i.key)}"${f ? ` data-f="${esc(f.file)}"` : ""}`;
  const fresh = (id) => last === id ? " nw" : "";
  const line = (i, f, top, sec) => `<div class="c1${fresh(pid(i.key, f.file))}${top && settings().pinOpen[pid(i.key, f.file)] ? " see" : ""}" data-a="go" ${at(i, f)} data-row="${esc(pid(i.key, f.file))}"><div class="r tx">${av(i, "", top && i.n > 1 ? `<i class="bd">${svg(I.talk, 10, 2)}</i>` : "")}<div class="bx x" ${at(i, f)}><div class="l" ${B}><b>${esc(i.name)}</b><i class="ct" ${B} data-a="see" aria-label="看三行">${i.group && !(top && i.n > 1) ? i.people + "人" : talk(f)}${svg(I.down, 8, 2.4)}</i><small>${when(f.time, sec === 1)}</small></div><div class="o"><span class="wt">${esc(f.text)}</span>${act(i, f)}</div></div></div></div>`;
  const words = (m) => {
    const d = ago(m);
    return !d ? "さっきまで、話していました。" : d === 1 ? "昨日の続きを、待っています。" : !m ? "続きを、待っています。" : d < 7 ? `${d}日前から、返事を待っています。` : `${d}日ぶりに、話しませんか。`;
  };
  const seg = (i, f, k) => `<div class="d x${k ? "" : " k"}" data-a="go" ${at(i, f)}><div class="l" ${B}><b>${esc(f.file)}</b>${pins.has(i.key, f.file) ? F : ""}<small>${when(f.time)}</small></div><div class="y">${esc(f.text)}</div><div class="o"><span>${talk(f)}</span>${act(i, f)}</div></div>`;
  function segs(i) {
    const n = Math.min(shown.get(i.key) || FIRST, i.files.length), left = i.n - n;
    return i.files.slice(0, n).map((f, k) => seg(i, f, k)).join("") + (left > 0 ? `<div class="mo" ${B} data-a="next">もっと見る<small>还有 ${left} 段</small></div>` : "");
  }
  const many = (i, sec) => `<div class="c1${expanded === i.key ? " op" : ""}" data-row="${esc(i.key)}" data-k="${esc(i.key)}"><div class="r">${av(i, ' data-a="spread"')}<div class="bx x" ${at(i)}><div class="l" data-a="spread" ${B} aria-expanded="${expanded === i.key}"><b>${esc(i.name)}</b><i class="ct">${i.n}${svg(I.down, 8, 2.4)}</i><small>${when(i.files[0].time, sec === 1)}</small></div><div class="o"><span class="j" data-a="spread">${words(i.files[0].time)}</span>${act(i)}</div></div></div><div class="ex"><div>${expanded === i.key ? segs(i) : ""}</div></div></div>`;
  const row = (i, sec) => i.n > 1 ? many(i, sec) : line(i, i.files[0], false, sec);
  function paint() {
    if (!page || section) return;
    if (page.$(".a3") || turning) {
      stale = true;
      return;
    }
    stale = false;
    const pan = page.$("#panel");
    draw();
    if (pan?.redraw) pan.redraw();
  }
  function draw() {
    const list = page.$("#list"), y = list.scrollTop, t = now(), ok = (i) => !filter || filter === 2 === !!i.group;
    const favs = settings().pins.slice().reverse().map((k) => item(k) || base(k)).filter(Boolean);
    const tops = pins.list().map((x) => {
      const i = item(x.key), f = i?.files.find((q) => q.file === x.file);
      return f && ok(i) ? [i, f] : null;
    }).filter(Boolean);
    const parts = [[], [], []];
    for (const i of items) if (ok(i) && i.files.length && !(i.n < 2 && pins.has(i.key, i.files[0].file))) parts[Math.min(2, ago(i.files[0].time))].push(i);
    let secs = ["きょう,今天", "きのう,昨天", "もっと前,更早"].map((s, k) => ({ s: s.split(","), k, a: parts[k] })).filter((x) => x.a.length);
    if (!settings().newest) {
      secs.reverse();
      secs.forEach((x) => x.a.reverse());
    }
    const lastSec = secs.at(-1);
    list.innerHTML = `<div class="t"><b>トーク</b><small>消息</small><small>${t.month() + 1}月${t.date()}日 ${WEEK[t.day()]}曜日</small></div>
<div class="q" ${B} data-a="find">${svg(I.find, 12, 1.8)}さがす　名字、对话</div>
<div id="fv">${favs.length ? hd("お気に入り", "置顶角色", favs.length) + `<div class="n">${favs.map((i) => {
      const m = i.files[0]?.time || (i.seen ? parse(i.seen) : null), on = m && !ago(m);
      return `<div ${B} class="${fresh(i.key)}" data-a="fav" data-k="${esc(i.key)}"><div class="rg${on ? " on" : ""}">${i.pics[0] ? pic(i.pics[0]) : '<i class="p"></i>'}${on ? `<i class="bd">${F}</i>` : ""}</div><div class="nm">${esc(i.name)}</div><small>${when(m)}</small></div>`;
    }).join("")}</div>` : ""}</div>
<div class="g">${["すべて,全部", "ひとり,单人", "グループ,群聊"].map((s, k) => {
      const [j, z] = s.split(",");
      return `<div class="${k === filter ? "on" : ""}" ${B} data-a="tab" data-tab="${k}">${j}<small>${z}</small></div>`;
    }).join("")}<div class="so" ${B} data-a="sort" aria-label="排序">${svg(I.sort, 15, 1.5)}</div></div>
<div id="ls">${tops.length ? `<div class="pk">${hd("ピン留め", "置顶对话", tops.length)}${tops.map(([i, f]) => line(i, f, true)).join("")}</div>` : ""}${secs.map((x) => hd(x.s[0], x.s[1], x.a.length + (more && x === lastSec ? "+" : "")) + x.a.map((i) => row(i, x.k)).join("")).join("")}</div>
<div class="z">${note || (more ? "正在读取" : F + (items.length ? "ここまで 到底了" : "还没有会话，点右上角选一个角色"))}</div>`;
    const n = page.$("#fv .n");
    if (n) n.scrollLeft = favX;
    list.scrollTop = y;
    last = "";
    page.$("#me").src = c().getThumbnailUrl("persona", persona.user_avatar || "");
  }
  let favX = 0;
  function fill() {
    const l = page?.$("#list");
    if (!l || section || turning || !more || loading || note || l.scrollHeight - l.scrollTop - l.clientHeight > 500) return;
    max *= 2;
    load().catch((e) => {
      more = false;
      note = "更早的会话没有读到";
      paint();
      console.error("[McLiko]", e);
    });
  }
  function steady(el, fn) {
    const id = el.closest("[data-row]")?.dataset.row, box = page.$("#panel") || page.$("#list"), find3 = () => id && [...box.querySelectorAll("[data-row]")].filter((x) => x.dataset.row === id).at(-1);
    const a = find3()?.getBoundingClientRect().top;
    fn();
    const b = find3()?.getBoundingClientRect().top;
    if (a !== void 0 && b !== void 0) box.scrollTop += b - a;
  }
  const calm = () => {
    page.$$(".x").forEach((x) => x.classList.remove("a1", "a2", "a3"));
    page.$$(".n3").forEach((x) => x.remove());
    if (stale) paint();
  };
  let turning = null, people = null, own = null, making = null;
  const MSG = `<header class="mk"><div class="h"><div ${B} data-a="menu" aria-label="菜单"><img class="p" id="me" alt="" style="width:26px;height:26px"></div><span>${LOGO}</span><div ${B} data-a="write" aria-label="新对话">${svg(I.write, 16, 1.5)}</div></div></header><div id="list" class="mk"></div>`;
  function fillPage(n, i) {
    n.className = "pg p" + i;
    if (!i) {
      n.innerHTML = MSG;
      draw();
      const list = n.querySelector("#list");
      list.scrollTop = keepY;
      list.addEventListener("scroll", (e) => {
        if (e.target === list) fill();
        else favX = e.target.scrollLeft;
      }, { passive: true, capture: true });
    } else if (i === 1) people.show(n);
    else if (i === 2) find2.show(n);
    else {
      my.show(n, to);
      to = void 0;
    }
  }
  function order(n, i) {
    if (i === 1) return people.order();
    if (i === 2) return find2.order();
    if (i === 3) return my.order();
    const a = [[n.querySelector("header"), 0.36], [n.querySelector(".t"), 0.34], [n.querySelector(".q"), 0.3]];
    const rest2 = [n.querySelector("#fv"), n.querySelector(".g"), ...n.querySelectorAll("#ls>*")], H = n.clientHeight;
    return a.concat(rest2.filter((e) => e && e.getBoundingClientRect().top < H).map((e, k) => [e, Math.max(0.03, 0.27 - k * 0.03)]));
  }
  let keepY = 0, goSeq = 0;
  async function go(i) {
    const my2 = ++goSeq;
    if (!page || i === section) return;
    if (section === 3 && !await my.leave()) {
      if (page) w.reset(3);
      return;
    }
    if (!page || my2 !== goSeq) return;
    page.$("#panel")?.remove();
    turning?.();
    if (i === 1 && !people) {
      const p = page;
      making ??= (own = new Scope(), contacts({ p, scope: own, home: () => p.$(".home"), safe: () => p.$(".sa").offsetHeight, enter, native, names, change, world: () => app.api("world") }));
      try {
        const x = await making;
        if (page !== p) return;
        people = x;
      } catch (e) {
        console.error("[McLiko]", e);
        own?.stop();
        own = making = null;
        toast("通讯录没有打开，先用原版的。", "warning");
        if (page === p) {
          w.reset(section);
          native("people");
        }
        return;
      }
      if (my2 !== goSeq) return;
    }
    const main = page.$(".home"), o = page.$(".pg"), n = document.createElement("div"), from = section;
    if (!from) keepY = page.$("#list").scrollTop;
    section = i;
    o.inert = true;
    main.insertBefore(n, main.querySelector("nav"));
    o.querySelectorAll("[id]").forEach((e) => {
      e.dataset.id = e.id;
      e.removeAttribute("id");
    });
    if (from === 1) people.hide();
    if (from === 2) find2.hide();
    if (from === 3) my.hide();
    fillPage(n, i);
    const end = () => {
      clearTimeout(t);
      turning = null;
      o.remove();
      n.classList.remove("zb", "in");
      n.querySelectorAll(".zs").forEach((e) => {
        e.classList.remove("zs");
        e.style.removeProperty("--w");
      });
      if (!page) return;
      if (!i) load().catch(console.error);
      else if (i === 1) people.settled();
    };
    let t = 0;
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) {
      end();
      return;
    }
    for (const [e, d] of order(n, i)) if (e) {
      e.classList.add("zs");
      e.style.setProperty("--w", d.toFixed(2) + "s");
    }
    n.style.setProperty("--r", Math.ceil(Math.hypot(main.clientWidth, main.clientHeight)) + "px");
    o.classList.add("out");
    n.classList.add("zb", "in");
    turning = end;
    t = setTimeout(end, 1150);
  }
  function find(pick) {
    turning?.();
    const x = c(), people2 = pick ? [...x.characters.map((q) => base("char:" + q.avatar)), ...x.groups.map((g) => base("group:" + g.id))] : null;
    page.$("#panel")?.remove();
    const d = document.createElement("div");
    d.id = "panel";
    d.className = "mk";
    d.innerHTML = `<div class="bar"><button aria-label="返回" data-a="unpanel">${icon("back")}</button>${pick ? "新对话" : "搜索"}</div><div class="q">${svg(I.find, 14, 1.8)}<input type="search" placeholder="${pick ? "搜索角色" : "名字、对话或档名"}"></div><div id="results"></div>`;
    page.$(".home").append(d);
    const input = d.querySelector("input"), out = d.querySelector("#results");
    d.redraw = () => {
      const q = input.value.trim().toLowerCase();
      const html = pick ? people2.filter((p) => p.name.toLowerCase().includes(q)).slice(0, 200).map((i) => `<div class="en" ${B} data-a="fresh" data-k="${esc(i.key)}">${pic(i.pics[0] || "")}<div>${esc(i.name)}</div></div>`).join("") : items.filter((i) => i.files.length && (!q || i.name.toLowerCase().includes(q) || i.files.some((f) => (f.text + f.file).toLowerCase().includes(q)))).map((i) => row(i)).join("");
      out.innerHTML = (pick && !q && script.newAssistantChat ? `<div class="en" ${B} data-a="temp"><i class="p">${svg(I.talk, 16, 1.5)}</i><div>临时聊天<small>不会保存</small></div></div>` : "") + (html || `<div class="z">没有找到${pick ? "角色" : "会话"}</div>`) + (!pick && more ? `<div class="z" ${B} data-a="older">继续找更早的</div>` : "");
    };
    input.oninput = d.redraw;
    d.redraw();
    if (!pick) input.focus();
  }
  const isOpen = (key, file) => who() === key && c().getCurrentChatId() === file;
  async function change(fn) {
    if (opening) return;
    if (generating()) {
      toast("正在生成，等它写完再来。", "warning");
      return;
    }
    opening = true;
    try {
      return await fn();
    } finally {
      opening = false;
      dirty = true;
    }
  }
  const seeMove = (key, old, to2) => {
    const o = settings().pinOpen;
    if (o[pid(key, old)]) {
      delete o[pid(key, old)];
      if (to2) o[pid(key, to2)] = 1;
      save();
    }
  };
  const rename = (key, file, name) => change(async () => {
    const fn = script.renameGroupOrCharacterChat, g = groupOf(key), ch = charOf(key);
    if (!fn || ch && !script.updateRemoteChatName) {
      toast("这个版本的酒馆没有改名功能。", "warning");
      return false;
    }
    const before = await names(key), old = pins.list(), low = name.toLowerCase();
    if (!before.has(file)) {
      toast("这段对话已经不在了。", "warning");
      return true;
    }
    if ([...before].some((x) => x.toLowerCase() === low)) {
      toast("已经有这个名字了，换一个吧。", "warning");
      return false;
    }
    const id = () => c().characters.findIndex((x) => x.avatar === key.slice(5)), was = ch?.chat === file;
    await fn({ characterId: ch ? String(id()) : void 0, groupId: g ? String(g.id) : void 0, oldFileName: file, newFileName: name, loader: false });
    const after = await names(key), to2 = [...after].find((x) => !before.has(x));
    if (!to2 || after.has(file)) {
      toast("没有改成，名字还是原来的。", "error");
      return false;
    }
    if (was) await script.updateRemoteChatName(id(), to2);
    pins.move(old, key, file, to2);
    seeMove(key, file, to2);
    toast("名字改好了。", "success");
    return true;
  });
  const remove = (key, file) => change(async () => {
    const g = groupOf(key), gm = g && await stModule("/scripts/group-chats.js"), fn = g ? gm.deleteGroupChatByName : script.deleteCharacterChatByName;
    if (!fn) {
      toast("这个版本的酒馆没有删除功能。", "warning");
      return;
    }
    if (isOpen(key, file) && !await script.closeCurrentChat?.()) {
      toast("这段对话正开着，先关掉再删。", "warning");
      return;
    }
    let ok = false;
    if (g) {
      const type = c().eventTypes.GROUP_CHAT_DELETED, seen = (f) => {
        if (f === file) ok = true;
      }, k = g.chats.indexOf(file);
      c().eventSource.on(type, seen);
      try {
        await fn(g.id, file);
      } finally {
        c().eventSource.removeListener(type, seen);
        if (!ok && k >= 0 && !g.chats.includes(file)) g.chats.splice(k, 0, file);
      }
    } else {
      await fn(String(c().characters.findIndex((x) => x.avatar === key.slice(5))), file);
      ok = !(await names(key)).has(file);
    }
    if (!ok) {
      toast("没有删掉，对话还在。", "error");
      return;
    }
    if (pins.has(key, file)) pins.set(key, file, false);
    seeMove(key, file);
    toast("删掉了。", "success");
  });
  let dirty = false;
  scope.add(() => {
    if (dirty && document.querySelector("#chat .welcomePanel")) stModule("/scripts/welcome-screen.js").then((m) => m.openWelcomeScreen?.({ force: true })).catch(console.error);
  });
  let opening = false;
  async function enter(key, file, fresh2) {
    if (opening) return;
    opening = true;
    try {
      const x = c();
      if (key.startsWith("char:")) {
        const avatar = key.slice(5), id = x.characters.findIndex((q) => q.avatar === avatar);
        if (id < 0) throw new Error("角色不在了");
        await x.selectCharacterById(id);
        if (who() !== key) return;
        script.setActiveCharacter?.(avatar);
        script.setActiveGroup?.(null);
        save();
      } else {
        const id = key.slice(6), g = await stModule("/scripts/group-chats.js");
        await g.openGroupById(id);
        if (who() !== key) return;
        script.setActiveGroup?.(id);
        script.setActiveCharacter?.(null);
        save();
      }
      if (fresh2) {
        if (c().chat.some((m) => m.is_user)) await script.doNewChat({ deleteCurrentChat: false });
      } else if (file && c().getCurrentChatId() !== file) {
        if (key.startsWith("char:")) await c().openCharacterChat(file);
        else await c().openGroupChat(key.slice(6), file);
      }
      hide();
    } finally {
      opening = false;
    }
  }
  const NATIVE = { people: "#rightNavHolder", world: "#WI-SP-button", ext: "#extensions-settings-button", persona: "#persona-management-button", bg: "#backgrounds-button", user: "#user-settings-button", api: "#sys-settings-button", preset: "#ai-config-button", format: "#advanced-formatting-button" };
  let guard = null;
  function native(k, back) {
    const box = document.querySelector(NATIVE[k]), content = box?.querySelector(".drawer-content");
    if (!content) {
      toast("没有找到原版页面。", "warning");
      return;
    }
    guard?.disconnect();
    page?.show(false);
    if (!content.classList.contains("openDrawer")) setTimeout(() => box.querySelector(".drawer-toggle")?.click(), 0);
    let seen = false;
    guard = new MutationObserver(() => {
      const o = content.classList.contains("openDrawer");
      if (o) seen = true;
      else if (seen) {
        guard.disconnect();
        guard = null;
        if (page) {
          page.show(true);
          if (section === 1) people?.refresh();
          else if (section === 2) find2.again();
          else if (section === 3) my.again();
          else if (!section) load().catch(console.error);
          back?.();
        }
      }
    });
    guard.observe(content, { attributes: true, attributeFilter: ["class"] });
  }
  scope.add(() => guard?.disconnect());
  const find2 = discover({ scope, app, native }), my = mine({ scope, app, native, page: () => page });
  let to;
  async function openMine(tab) {
    to = tab;
    if (page) {
      page.show(true);
      if (section === 3) {
        fillPage(page.$(".pg"), 3);
      } else await go(3);
      return;
    }
    await open(3);
  }
  async function open(at2 = 0) {
    if (page) {
      page.show(true);
      return;
    }
    section = at2;
    expanded = "";
    filter = 0;
    max = STEP;
    lastRaw = -1;
    favX = keepY = 0;
    shown.clear();
    const p = page = await Page.create({ id: "home", css: ["home", "contacts", "card", "side", "discover", "my"], label: "消息", z: 3400, onClose: () => {
      turning = null;
      find2.hide();
      my.hide();
      own?.stop();
      own = people = making = null;
      page = null;
      w?.stop();
      w = null;
    } });
    if (scope.closed) {
      p.close();
      return;
    }
    p.app.innerHTML = '<div class="home"><i class="sa"></i><div class="pg"></div></div>';
    const main = p.$(".home");
    w = wheel(main, (i) => go(i));
    main.addEventListener("keydown", (e) => {
      if (e.target.matches(".n3 input")) {
        if (e.key === "Enter" && !e.isComposing) {
          e.preventDefault();
          e.target.parentNode.querySelector("[data-a=keep]").click();
        }
        return;
      }
      if ((e.key === "Enter" || e.key === " ") && e.target.matches("[role=button]")) {
        e.preventDefault();
        e.target.click();
      }
    });
    p.back = async () => {
      if (section === 1 && people?.back()) return;
      if (section === 3 && !await my.leave()) return;
      if (p.$("#panel")) p.$("#panel").remove();
      else if (inChat()) hide();
    };
    const box = (t) => t.closest(".x");
    p.actions({
      nop() {
      },
      go: (t) => t.querySelector(".a1,.a2,.a3") || t.matches(".a1,.a2,.a3") ? calm() : enter(t.dataset.k, t.dataset.f),
      async fav(t) {
        const key = t.dataset.k, i = item(key) || base(key);
        if (!i.files.length) await rest(i);
        return enter(key, i.files[0]?.file);
      },
      fresh: (t) => enter(t.dataset.k || box(t).dataset.k, null, true),
      see(t) {
        const r = t.closest(".c1"), on = r.classList.toggle("see");
        if (!r.closest(".pk")) return;
        const o = settings().pinOpen, id = pid(r.dataset.k, r.dataset.f);
        if (on) o[id] = 1;
        else delete o[id];
        save();
      },
      async spread(t) {
        const el = t.closest(".c1"), key = el.dataset.k, i = item(key), scroller = p.$("#panel") || p.$("#list");
        calm();
        if (expanded === key) {
          expanded = "";
          el.classList.remove("op");
          return;
        }
        expanded = key;
        shown.delete(key);
        await rest(i);
        if (expanded !== key || !el.isConnected) {
          paint();
          return;
        }
        const top = el.getBoundingClientRect().top;
        p.$$(".c1.op").forEach((x) => {
          if (x.dataset.k === key) return;
          const ex = x.querySelector(".ex");
          ex.style.transition = "none";
          x.classList.remove("op");
          ex.firstElementChild.innerHTML = "";
          ex.offsetHeight;
          ex.style.transition = "";
        });
        scroller.scrollTop += el.getBoundingClientRect().top - top;
        el.querySelector(".ct").firstChild.data = i.n;
        el.querySelector(".ex>div").innerHTML = segs(i);
        el.offsetHeight;
        el.classList.add("op");
      },
      next(t) {
        const el = t.closest(".c1"), i = item(el.dataset.k);
        calm();
        shown.set(i.key, (shown.get(i.key) || FIRST) + MORE);
        el.querySelector(".ex>div").innerHTML = segs(i);
      },
      dots(t) {
        const x = box(t), on = x.matches(".a1,.a2,.a3");
        calm();
        if (!on) x.classList.add("a1");
      },
      ask(t) {
        const x = box(t);
        calm();
        x.classList.add("a2");
      },
      calm,
      pin(t) {
        const k = box(t).dataset.k;
        calm();
        togglePin(k);
        last = k;
        steady(t, paint);
      },
      pinchat(t) {
        const { k, f } = box(t).dataset, on = !pins.has(k, f);
        calm();
        pins.set(k, f, on);
        if (!on) seeMove(k, f);
        dirty = true;
        last = pid(k, f);
        steady(t, paint);
      },
      ren(t) {
        const x = box(t);
        calm();
        const el = document.createElement("div");
        el.className = "ac n3";
        el.dataset.a = "nop";
        el.innerHTML = `<input aria-label="新名字" enterkeyhint="done" autocomplete="off">${btn("keep", "", "保存")}${btn("calm", "", "取消")}`;
        x.querySelector(":scope>.o").append(el);
        x.classList.add("a3");
        const input = el.querySelector("input");
        input.value = x.dataset.f;
        input.focus();
      },
      async keep(t) {
        const x = box(t), { k, f } = x.dataset, name = x.querySelector(".n3 input").value.trim();
        if (!name || name === f) {
          calm();
          return;
        }
        if (await rename(k, f, name)) {
          calm();
          await load();
        }
      },
      async del(t) {
        const { k, f } = box(t).dataset;
        await remove(k, f);
        calm();
        await load();
      },
      tab: (t) => {
        filter = +t.dataset.tab;
        calm();
        draw();
        fill();
      },
      find: () => find(false),
      write: () => find(true),
      unpanel: () => {
        p.$("#panel").remove();
        paint();
      },
      older: () => {
        max *= 2;
        return load();
      },
      temp: () => change(async () => {
        if (who() && !await script.closeCurrentChat?.()) return;
        await script.newAssistantChat({ temporary: true });
        hide();
        document.getElementById("send_textarea")?.focus();
      }),
      sort() {
        const pick = (v) => {
          settings().newest = v;
          save();
          p.hideSheet();
          if (v) {
            max = STEP;
            lastRaw = -1;
          } else if (more) note = "正在读取";
          paint();
          return load();
        };
        p.sheet("会话排序", ["最近优先", "最早优先"].map((s, i) => `<button class="ln" data-a="${i ? "old" : "new"}">${s}${settings().newest === !i ? icon("check") : ""}</button>`).join(""), { new: () => pick(true), old: () => pick(false) });
      },
      ...find2.acts,
      ...my.acts,
      "y-back": () => p.back(),
      async menu() {
        const side = app.api("api");
        if (side) await side.openSide(p, { native, refresh: () => section === 3 ? my.again() : load() });
        else app.openCenter();
      }
    });
    note = "正在读取";
    items = [];
    more = false;
    fillPage(p.$(".pg"), at2);
    if (at2) {
      w.reset(at2);
      return;
    }
    try {
      await load();
    } catch (e) {
      note = "会话没有读到";
      toast("会话列表没有读到，可以去原版页面打开聊天。", "warning");
      console.error("[McLiko]", e);
      if (page === p) paint();
    }
  }
  function togglePin(key) {
    const s = settings().pins, i = s.indexOf(key);
    if (i < 0) s.push(key);
    else s.splice(i, 1);
    save();
  }
  function hide() {
    guard?.disconnect();
    guard = null;
    page?.close();
  }
  follow(scope);
  scope.event("CHAT_CHANGED", () => {
    if (opening || quiet.at && quiet.at === here()) return;
    if (inChat()) hide();
    else open();
  });
  scope.event("PERSONA_CHANGED", () => {
    const m = page?.$("#me");
    if (m) m.src = c().getThumbnailUrl("persona", persona.user_avatar || "");
  });
  if (!inChat()) {
    const auto = c().powerUserSettings.auto_load_chat;
    if (!auto) await open();
    else {
      const t = setTimeout(() => {
        if (!inChat() && !scope.closed) open();
      }, 3e3);
      scope.add(() => clearTimeout(t));
    }
  }
  return { mine: openMine, rename, chatPinned: (k, f) => pins.has(k, f), pinChat: (k, f, on) => pins.set(k, f, on), open, native, togglePin, isPinned: (k) => settings().pins.includes(k), page: () => page };
}
