import { ctx, settings, save, toast } from "../core/st.js";
import { esc, h, plain, FLOWER, icon } from "../core/ui.js";
import * as cards from "../core/cards.js";
import { card } from "./contact-card.js";
export const v = (d, s = 15, w) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24"${w ? ` style="stroke-width:${w}"` : ""} aria-hidden="true"><path d="${d}"/></svg>`;
export const B = 'role="button" tabindex="0"';
const FL = `<svg class="fw" width="9" height="9" viewBox="0 0 24 24" aria-hidden="true"><path d="${FLOWER.join("")}"/></svg>`;
const DOWN = "M6 9.5l6 6 6-6", BACK = "M15 5l-7 7 7 7";
const LIST = "M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01", GRID = "M6.5 4H9q1.500 0 1.500 1.500V9q0 1.500-1.500 1.500H5.500Q4 10.500 4 9V5.500Q4 4 5.500 4zM15 4h3.500Q20 4 20 5.500V9q0 1.500-1.500 1.500H15q-1.500 0-1.500-1.500V5.500Q13.500 4 15 4zM5.500 13.500H9q1.500 0 1.500 1.500v3.500Q10.500 20 9 20H5.500Q4 20 4 18.500V15q0-1.500 1.500-1.500zM15 13.500h3.500q1.500 0 1.500 1.500v3.500q0 1.500-1.500 1.500H15q-1.500 0-1.500-1.500V15q0-1.500 1.500-1.500z";
const ADD = [["new", "新建角色", "M10 11a3.800 3.800 0 1 0 0-7.600 3.800 3.800 0 0 0 0 7.600M3.500 20c.4-4 3-6 6.500-6 1.500 0 2.800.4 3.900 1M18 14v6M15 17h6"], ["file", "从文件导入", "M12 4v11M7.500 10.500L12 15l4.500-4.500M5 20h14"], ["url", "从链接导入", "M10 14l4-4M8.500 11L6 13.500a3.500 3.500 0 0 0 5 5L13.500 16M15.500 13l2.500-2.500a3.500 3.500 0 0 0-5-5L10.500 8"], ["group", "新建群聊", "M9 11a3.300 3.300 0 1 0 0-6.600A3.300 3.300 0 0 0 9 11M3 19c.3-3.600 2.700-5.400 6-5.400s5.700 1.800 6 5.400M16 5a3 3 0 0 1 0 5.700M17.500 14c2.100.6 3.300 2.300 3.500 5"]];
const calm = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
const GAP = 9, PITCH = 156, ROW = 53, HEAD = 32, TAIL = 6, BGAP = 9;
const day0 = (m) => m.clone().startOf("day");
export function when(at) {
  const m = at ? ctx().timestampToMoment?.(Number(at) || at) : null;
  if (!m?.isValid?.()) return "";
  const n = ctx().timestampToMoment(Date.now()), d = day0(n).diff(day0(m), "days");
  return d <= 0 ? "今天" : d === 1 ? "昨天" : m.format(m.year() === n.year() ? "MM/DD" : "YY/MM/DD");
}
export async function contacts(o) {
  await cards.ready();
  const S = { f: 0, tag: null, q: "", top: 0, tagTop: 0, more: false }, counts = new Map(), lines = new Map(), full = new Map(), done = new Map(), dice = new Map();
  let pane = null, box = null, ls = null, busy = false, people = [], rows = [], marks = [], live = new Map(), dirty = false, timer = 0, raf = 0, lastTop = 0, idle = 0, held = null, menuEl = null, seq = 0;
  const $ = (s) => pane?.querySelector(s);
  const pu = () => ctx().powerUserSettings, grid = () => settings().cardGrid;
  const sorter = () => {
    const s = document.getElementById("character_sort_order"), all = [...s?.options || []].filter((x) => x.dataset.field !== "search");
    return { s, all, now: all.find((x) => x.dataset.field === pu().sort_field && x.dataset.order === pu().sort_order) || all[0] };
  };
  const named = () => pu().sort_field === "name" && pu().sort_order !== "random";
  function sort(a) {
    const f = pu().sort_field || "name", dir = pu().sort_order === "desc" ? -1 : 1;
    if (pu().sort_order === "random") {
      const n = (c) => {
        const k = c.avatar || "g" + c.id;
        if (!dice.has(k)) dice.set(k, Math.random());
        return dice.get(k);
      };
      return a.sort((x, y) => n(x) - n(y));
    }
    const nm = (x, y) => {
      const p = cards.letter(x.name), q = cards.letter(y.name);
      return p === q ? cards.byName(x.name, y.name) : p === "#" ? 1 : q === "#" ? -1 : p < q ? -1 : 1;
    };
    if (f === "name") return a.sort((x, y) => dir * nm(x, y));
    const val = new Map(a.map((c) => [c, f === "fav" ? +cards.isFav(c) : f === "create_date" ? ctx().timestampToMoment(c.create_date)?.valueOf() || 0 : Number(c[f]) || 0]));
    return a.sort((x, y) => dir * (val.get(x) - val.get(y)) || nm(x, y));
  }
  const groups = () => ctx().groups;
  const tagName = () => cards.tagList().find((t) => t.id === S.tag);
  function pick() {
    const q = S.q.toLowerCase();
    let a = cards.all().filter((c) => c.avatar);
    if (S.f === 1) a = a.filter(cards.isFav);
    if (S.f === 3 && S.tag !== null) {
      const t = tagName();
      a = t ? t.who.slice() : [];
    }
    if (q) a = a.filter((c) => [c.name, c.data?.creator, ...Array.isArray(c.data?.tags) ? c.data.tags : [], ...cards.tagsOf(c.avatar).map((t) => t.name)].join("\n").toLowerCase().includes(q));
    return sort([...a]);
  }
  const seen = (c) => Number(c.date_last_chat) || 0;
  const word = (c) => !seen(c) ? "未聊" : counts.get(c.avatar)?.at === seen(c) ? counts.get(c.avatar).n + " 段" : "";
  function line(c) {
    const t = c.shallow ? lines.get(c.avatar) : c.description;
    if (t === void 0) return "";
    return plain(String(t).slice(0, 900).replace(/{{char}}/gi, c.name).replace(/{{user}}/gi, ctx().name1)).slice(0, 60) || "没有描述";
  }
  function fullPic(a, w) {
    const k = a + "|" + cards.picVer(a) + "|" + w;
    if (full.has(k)) {
      const c = full.get(k);
      full.delete(k);
      full.set(k, c);
      return c;
    }
    const job = (async () => {
      const i = new Image();
      i.src = cards.pic(a);
      await i.decode();
      const d = Math.min(3, devicePixelRatio || 1), cw = Math.round(w * d), ch = Math.round(134 * d), z = Math.max(cw / i.naturalWidth, ch / i.naturalHeight), sw = cw / z, sh = ch / z;
      const c = document.createElement("canvas");
      c.width = cw;
      c.height = ch;
      const g = c.getContext("2d");
      g.imageSmoothingQuality = "high";
      g.drawImage(i, (i.naturalWidth - sw) / 2, (i.naturalHeight - sh) * 0.15, sw, sh, 0, 0, cw, ch);
      i.src = "";
      return c;
    })();
    full.set(k, job);
    job.then((c) => done.set(k, c), () => full.delete(k));
    while (full.size > 80) {
      const x = full.keys().next().value;
      full.delete(x);
      done.delete(x);
    }
    return job;
  }
  async function each(list, n, fn) {
    const my = seq;
    await Promise.all(Array.from({ length: n }, async () => {
      for (let x; (x = list.shift()) && my === seq && pane && !busy; ) try {
        await fn(x);
      } catch {
      }
    }));
  }
  function fetchNear() {
    clearTimeout(idle);
    if (busy) return;
    idle = setTimeout(() => {
      if (!pane || busy) return;
      const y0 = box.scrollTop - 200, y1 = box.scrollTop + box.clientHeight + 200, top = ls.offsetTop, at = [...live.values()].filter((x) => x.c && x.y + top < y1 && x.y + top + x.hh > y0);
      for (const x of at) face(x);
      seq++;
      each(at.filter((x) => seen(x.c) && counts.get(x.c.avatar)?.at !== seen(x.c)), 4, async (x) => {
        const a = x.c.avatar, t = seen(x.c), n = (await o.names("char:" + a)).size;
        counts.set(a, { at: t, n });
        const e = x.el.querySelector(".ct");
        if (e) e.textContent = word(x.c);
      });
      if (grid()) each([...at], 2, async (x) => {
        const im = x.el.querySelector(".im");
        if (!im || im.querySelector("canvas")) return;
        const c = await fullPic(x.c.avatar, Math.round(x.w));
        if (!x.el.isConnected || im.querySelector("canvas")) return;
        im.append(c);
      });
      else each(at.filter((x) => x.c.shallow && !lines.has(x.c.avatar)), 3, async (x) => {
        lines.set(x.c.avatar, (await cards.read(x.c.avatar)).now.description.slice(0, 900));
        const e = x.el.querySelector("small");
        if (e) e.textContent = line(x.c);
      });
    }, 140);
  }
  const face = (x) => {
    const i = x.el.querySelector("img[data-s]");
    if (i) {
      i.src = i.dataset.s;
      delete i.dataset.s;
    }
  };
  const cols = () => {
    const w = box.clientWidth;
    return w < 520 ? 3 : Math.floor(w / 130);
  };
  function lay() {
    rows = [];
    marks = [];
    const nm = named();
    let y = 3;
    if (grid()) {
      const n = cols(), w = (ls.clientWidth - 3 - GAP * (n - 1)) / n;
      let k = "";
      people.forEach((c, i) => {
        const r = Math.floor(i / n), l = cards.letter(c.name);
        if (nm && l !== k) {
          k = l;
          marks.push([l, y + r * PITCH]);
        }
        rows.push({ id: c.avatar, c, y: y + r * PITCH, x: 3 + i % n * (w + GAP), w, hh: 140 });
      });
      y += Math.ceil(people.length / n) * PITCH;
    } else {
      y = 0;
      for (let i = 0; i < people.length; ) {
        let j = i;
        const l = nm ? cards.letter(people[i].name) : "";
        while (j < people.length && (!nm || cards.letter(people[j].name) === l)) j++;
        const top = nm ? HEAD : TAIL, hh = top + (j - i) * ROW + TAIL;
        if (nm) marks.push([l, y]);
        rows.push({ id: "b:" + (l || i), l, n: j - i, y, hh, block: true });
        for (let k = i; k < j; k++) rows.push({ id: people[k].avatar, c: people[k], y: y + top + (k - i) * ROW, hh: ROW });
        y += hh + BGAP;
        i = j;
      }
    }
    ls.style.height = y + "px";
  }
  function make(r) {
    if (r.block) return h(`<div class="bk" style="top:${r.y}px;height:${r.hh}px">${r.l ? `<h4>${FL}${r.l}<em>${r.n}</em></h4>` : ""}</div>`);
    const c = r.c, a = `${B} data-a="c-card" data-k="${esc(c.avatar)}"`, img = `<div class="im"><img class="ph" alt="" draggable="false" data-s="${esc(cards.thumb(c.avatar))}"></div>`, d = when(seen(c));
    if (grid()) {
      const el = h(`<div class="q1" ${a} style="top:${r.y}px;left:${r.x}px;width:${r.w}px">${img}<b>${d === "今天" ? "<i></i>" : ""}<span>${esc(c.name)}</span>${cards.isFav(c) ? FL : ""}</b><small><span class="ct">${word(c)}</span><em>${d}</em></small></div>`), pic = done.get(c.avatar + "|" + cards.picVer(c.avatar) + "|" + Math.round(r.w));
      if (pic) el.querySelector(".im").append(pic);
      return el;
    }
    return h(`<div class="q2" ${a} style="top:${r.y}px">${img}<div><b><span>${esc(c.name)}</span>${cards.isFav(c) ? FL : ""}<em><span class="ct">${word(c)}</span>${d ? "　" + d : ""}</em></b><small>${esc(line(c))}</small></div></div>`);
  }
  function draw() {
    raf = 0;
    if (!pane || !rows.length || special()) return;
    const st = box.scrollTop - ls.offsetTop, H = box.clientHeight || 700, y0 = st - H * 0.8, y1 = st + H * 1.8, want = new Set(), fast = Math.abs(box.scrollTop - lastTop) > 90;
    lastTop = box.scrollTop;
    const add = document.createDocumentFragment();
    for (const r of rows) {
      if (r.y + r.hh < y0) continue;
      if (!r.block && r.y > y1) break;
      if (r.y > y1) continue;
      want.add(r.id);
      if (live.has(r.id)) continue;
      r.el = make(r);
      if (r.block) ls.prepend(r.el);
      else add.append(r.el);
      live.set(r.id, r);
      if (!fast && r.c) face(r);
    }
    for (const [id, r] of live) if (!want.has(id)) {
      r.el.remove();
      live.delete(id);
    }
    ls.append(add);
    letters();
    fetchNear();
  }
  function letters() {
    const ix = $(".ix");
    if (!ix.children.length) return;
    if (held && Math.abs(box.scrollTop - held[1]) > 4 && !held[2]) held = null;
    const st = Math.max(0, box.scrollTop - ls.offsetTop + (grid() ? 60 : 20));
    let k = held?.[0];
    if (!k) {
      if (grid()) k = cards.letter(people[Math.min(people.length - 1, Math.floor(st / PITCH) * cols())].name);
      else for (const m of marks) if (m[1] <= st || !k) k = m[0];
    }
    for (const e of ix.children) e.classList.toggle("on", e.dataset.l === k);
  }
  const special = () => S.f === 2 || S.f === 3 && S.tag === null && !S.q;
  function groupHtml() {
    const q = S.q.toLowerCase(), c = ctx(), a = sort(groups().filter((g) => !q || g.name.toLowerCase().includes(q)));
    return '<div class="gs">' + a.map((g) => {
      const own = g.avatar_url && g.avatar_url !== "img/five.png", p = own ? [g.avatar_url] : g.members.slice(0, 2).map(cards.thumb);
      return `<div class="r w" ${B} data-a="c-group" data-k="${esc(g.id)}"><u>${p.map((s) => `<img class="ph" alt="" loading="lazy" src="${esc(s)}">`).join("") || '<i class="ph"></i>'}</u><b>${esc(g.name)}</b><small>${g.members.length} 人</small></div>`;
    }).join("") + "</div>" + (a.length ? "" : `<div class="no">${q ? "没有找到群聊" : "还没有群聊"}</div>`);
  }
  function tagHtml() {
    const a = cards.tagList(), big = a.filter((t) => t.who.length > 2), few = a.filter((t) => t.who.length < 3), open = S.more || !big.length;
    if (!a.length) return '<div class="no">还没有角色用上标签</div>';
    return `<div class="al">${big.map((t) => `<div ${B} data-a="c-tag" data-k="${esc(t.id)}"><b>${esc(t.name)}</b><small>${t.who.length} 人</small><p>${t.who.slice(0, 3).map((c) => `<img class="ph" alt="" loading="lazy" src="${esc(cards.thumb(c.avatar))}">`).join("")}</p></div>`).join("")}</div>${few.length ? `<div class="ot${open ? " op" : ""}" ${B} data-a="c-other" aria-expanded="${open}">其他标签<em>${few.length}</em>${v(DOWN, 12)}</div><div class="oc${open ? " op" : ""}"><div>${few.map((t) => `<span ${B} data-a="c-tag" data-k="${esc(t.id)}">${esc(t.name)}</span>`).join("")}</div></div>` : ""}`;
  }
  function bar() {
    const all = cards.all().filter((c) => c.avatar), so = $(".so"), t = S.f === 3 && S.tag !== null ? tagName() : null;
    so.innerHTML = S.f === 3 ? `<div class="bh" ${B} data-a="c-back" aria-label="${S.tag !== null ? "返回标签" : "返回全部"}">${v(BACK, 14)}<b>${S.tag !== null ? esc(t?.name || "标签") : "标签"}</b>${t ? `<small>${t.who.length} 人</small>` : ""}</div>` : ["全部", "收藏", "群聊"].map((n, i) => `<span ${B} data-a="c-tab" data-k="${i}" class="${i === S.f ? "on" : ""}">${n}<em>${[all.length, all.filter(cards.isFav).length, groups().length][i]}</em></span>`).join("") + `<u ${B} class="od" data-a="c-sort">${esc(sorter().now?.textContent.trim() || "排序")}${v(DOWN, 11)}</u>${S.f < 2 ? `<u ${B} class="vw" aria-label="切换大图和列表" data-a="c-view">${v(grid() ? LIST : GRID, grid() ? 16 : 15)}</u>` : ""}`;
  }
  function paint(keep) {
    if (!pane) return;
    const y = keep ? box.scrollTop : 0;
    seq++;
    held = null;
    bar();
    for (const r of live.values()) r.el.remove();
    live = new Map();
    rows = [];
    marks = [];
    ls.innerHTML = "";
    ls.style.height = "";
    ls.className = "ls" + (special() ? "" : grid() ? " g" : " l");
    if (special()) ls.innerHTML = S.f === 2 ? groupHtml() : tagHtml();
    else {
      people = pick();
      if (people.length) lay();
      else ls.innerHTML = `<div class="no">${S.q ? "没有找到角色" : S.f === 1 ? "还没有收藏的角色" : S.f === 3 ? "这个标签里没有角色" : "还没有角色，点右上角的加号"}</div>`;
    }
    const ix = $(".ix"), show = !special() && marks.length > 1;
    ix.innerHTML = show ? marks.map((m) => `<span data-l="${m[0]}">${m[0]}</span>`).join("") : "";
    if (show) {
      const room = pane.clientHeight - box.offsetTop - 45 - 125;
      ix.style.setProperty("--lh", Math.max(9, Math.min(16, room / marks.length)) + "px");
    }
    box.scrollTop = y;
    lastTop = box.scrollTop;
    draw();
  }
  function touch() {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!pane) return;
      if (busy || ls.classList.contains("hh")) {
        dirty = true;
        return;
      }
      paint(true);
      view?.sync();
    }, 120);
  }
  for (const e of ["CHARACTER_PAGE_LOADED", "CHARACTER_EDITED", "CHARACTER_DELETED", "CHARACTER_RENAMED", "CHARACTER_DUPLICATED", "GROUP_UPDATED"]) o.scope.event(e, touch);
  function closeMenu() {
    const m = menuEl;
    if (!m) return;
    menuEl = null;
    m.classList.remove("o");
    m.inert = true;
    setTimeout(() => m.remove(), calm() ? 0 : 660);
  }
  function menu(cls, html) {
    if (menuEl) {
      closeMenu();
      return;
    }
    menuEl = h(`<div class="tl mw"><div class="ve" data-a="c-shut" aria-label="关闭"></div><div class="mn ${cls}">${html}</div></div>`);
    o.home().append(menuEl);
    void menuEl.offsetWidth;
    menuEl.classList.add("o");
  }
  const press = (sel, ms = 60) => setTimeout(() => document.querySelector(sel)?.click(), ms);
  const view = card({ ...o, cards, when, touch, count: (a) => counts.get(a), forget: (a) => {
    counts.delete(a);
    lines.delete(a);
  } });
  const steps = {
    "c-card": (t) => {
      closeMenu();
      return view.open(t.dataset.k, t.querySelector(".im"));
    },
    "c-group": (t) => o.enter("group:" + t.dataset.k),
    "c-tab": (t) => {
      S.f = +t.dataset.k;
      paint();
    },
    "c-back": () => {
      if (S.tag !== null) {
        S.tag = null;
        paint();
        box.scrollTop = S.tagTop;
      } else {
        S.f = 0;
        paint();
      }
    },
    "c-tag": (t) => {
      S.tagTop = box.scrollTop;
      S.tag = t.dataset.k;
      S.f = 3;
      paint();
    },
    "c-other": (t) => {
      const on = !t.classList.contains("op");
      S.more = on;
      t.classList.toggle("op", on);
      t.setAttribute("aria-expanded", on);
      t.nextElementSibling.classList.toggle("op", on);
    },
    "c-view": () => {
      ls.classList.add("hh");
      setTimeout(() => {
        settings().cardGrid = !grid();
        save();
        dirty = false;
        paint();
        if (!calm()) ls.animate([{ opacity: 0 }, { opacity: 1 }], 300);
      }, calm() ? 0 : 300);
    },
    "c-sort": () => {
      const { s, all, now } = sorter();
      o.p.sheet("排序", all.map((x, i) => `<button class="ln" data-a="k" data-i="${i}">${esc(x.textContent.trim())}${x === now ? icon("check") : ""}</button>`).join(""), { k: (t) => {
        const x = all[+t.dataset.i];
        o.p.hideSheet();
        dice.clear();
        x.selected = true;
        globalThis.jQuery(s).trigger("change");
        paint();
      } });
    },
    "c-add": () => menu("ad", ADD.map((a) => `<div ${B} data-a="c-do" data-k="${a[0]}">${v(a[2], 16)}${a[1]}</div>`).join("")),
    "c-more": () => menu("mo", `<div ${B} data-a="c-tags">${v("M4 5.500V11l9 9 7-7-9-9H5.500Q4 4 4 5.500zM8.200 8.200h.01", 16)}标签<em>${cards.tagList().length || ""}</em></div><div ${B} data-a="c-bulk">${v("M4 7l2 2 3-4M12 7h8M4 16l2 2 3-4M12 16h8", 16)}批量管理</div>`),
    "c-shut": closeMenu,
    "c-tags": () => {
      closeMenu();
      S.f = 3;
      S.tag = null;
      S.q = "";
      $(".sr input").value = "";
      paint();
    },
    "c-bulk": () => {
      closeMenu();
      o.native("people");
      press("#rm_button_characters", 40);
      setTimeout(() => {
        if (!document.querySelector("#rm_print_characters_block.bulk_select")) document.getElementById("bulkEditButton")?.click();
      }, 320);
    },
    "c-do": (t) => {
      const k = t.dataset.k;
      closeMenu();
      if (k === "file") {
        const f = document.getElementById("character_import_file");
        if (f) f.click();
        else toast("没有找到原版的导入。", "warning");
        return;
      }
      if (k === "url") {
        document.getElementById("external_import_button")?.click();
        return;
      }
      o.native("people");
      press(k === "new" ? "#rm_button_create" : "#rm_button_group_chats");
    }
  };
  function jump(l, smooth) {
    const m = marks.find((x) => x[0] === l);
    if (!m) return;
    const y = Math.max(0, m[1] + ls.offsetTop - 9);
    const to = Math.min(y, box.scrollHeight - box.clientHeight), soft = smooth && !calm() && Math.abs(to - box.scrollTop) < 2600;
    held = [l, to, soft];
    if (soft) setTimeout(() => {
      if (held?.[0] === l) held[2] = false;
    }, 900);
    box.scrollTo({ top: to, behavior: soft ? "smooth" : "auto" });
    letters();
  }
  function mount(el) {
    pane = el;
    el.classList.add("tl");
    S.q = "";
    busy = true;
    el.innerHTML = `<div class="t1"><b>連絡先</b><small>通讯录</small><u ${B} aria-label="更多" data-a="c-more">${v("M5 12h.01M12 12h.01M19 12h.01", 18, 2.6)}</u><u ${B} aria-label="添加" data-a="c-add">${v("M12 5v14M5 12h14", 18)}</u></div><label class="sr">${v("M17 17l4 4M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16", 13)}<input type="search" enterkeyhint="search" autocomplete="off" placeholder="さがす　角色、作者、标签" aria-label="搜索角色"></label><div class="wp"><div class="so"></div><div class="bd"><div class="ls"></div></div><div class="ix" aria-hidden="true"></div></div>`;
    box = $(".bd");
    ls = $(".ls");
    box.addEventListener("scroll", () => {
      raf ||= requestAnimationFrame(draw);
    }, { passive: true });
    let t = 0;
    $(".sr input").addEventListener("input", (e) => {
      const q = e.target.value.trim();
      clearTimeout(t);
      t = setTimeout(() => {
        S.q = q;
        paint();
      }, 120);
    });
    const ix = $(".ix");
    let on = null, first = true;
    const at = (e) => {
      const n = [...ix.children];
      if (!n.length) return;
      const a = ix.getBoundingClientRect(), i = Math.max(0, Math.min(n.length - 1, Math.floor((e.clientY - a.top) / a.height * n.length))), l = n[i].dataset.l;
      if (l !== on) {
        on = l;
        jump(l, first);
        first = false;
      }
    };
    ix.addEventListener("pointerdown", (e) => {
      on = null;
      first = true;
      try {
        ix.setPointerCapture(e.pointerId);
      } catch {
      }
      at(e);
    });
    ix.addEventListener("pointermove", (e) => {
      if (on !== null) at(e);
    });
    for (const n of ["pointerup", "pointercancel"]) ix.addEventListener(n, () => {
      on = null;
    });
  }
  o.p.actions({ ...steps, ...view.steps }, o.home());
  let wide = 0;
  const sized = () => {
    if (pane && !busy && box.clientWidth !== wide) {
      wide = box.clientWidth;
      paint(true);
    }
  };
  window.addEventListener("resize", sized);
  o.scope.add(() => window.removeEventListener("resize", sized));
  return {
    show(el) {
      mount(el);
      paint();
      box.scrollTop = S.top;
      lastTop = box.scrollTop;
      draw();
      wide = box.clientWidth;
    },
    order() {
      const n = grid() ? cols() : 1, a = [[$(".t1"), 0.34], [$(".sr"), 0.3], [$(".so"), 0.27], [$(".ix"), 0.1]], y1 = box.scrollTop + box.clientHeight - ls.offsetTop, y0 = box.scrollTop - ls.offsetTop;
      const cells = special() ? [...ls.querySelectorAll(".r,.al>div,.ot")].map((el, i) => [el, Math.max(0.04, 0.27 - i * 0.03)]) : [...live.values()].filter((r) => r.y < y1 && r.y + r.hh > y0).map((r) => {
        const up = Math.min(5, Math.max(0, (y1 - r.y - r.hh) / (grid() ? PITCH : ROW * 2))), left = grid() ? n - 1 - Math.round((r.x - 3) / (r.w + GAP)) : 0;
        return [r.el, Math.min(0.3, 0.06 + up * 0.05 + left * 0.05)];
      });
      return a.concat(cells);
    },
    settled() {
      busy = false;
      if (dirty) {
        dirty = false;
        paint(true);
      } else fetchNear();
    },
    refresh: () => paint(true),
    hide() {
      if (box) S.top = special() ? 0 : box.scrollTop;
      clearTimeout(idle);
      clearTimeout(timer);
      closeMenu();
      pane = null;
      seq++;
      live = new Map();
      full.clear();
      done.clear();
      if (S.f === 3) {
        S.f = 0;
        S.tag = null;
        S.top = 0;
      }
    },
    back: () => menuEl ? (closeMenu(), true) : view.back()
  };
}
