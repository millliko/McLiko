import { ctx, settings, save, stModule, who, inChat, toast } from "../core/st.js";
import { esc, icon, LOGO, plain } from "../core/ui.js";
import { Page } from "../core/page.js";
import { picCss } from "../core/images.js";
import { wheel, LABELS, JP } from "../core/wheel.js";
const STEP = 80;
const day = (m) => m.clone().startOf("day");
export async function start(scope, app) {
  const script = await stModule("/script.js");
  let page = null, w = null, tab = 0, expanded = "", max = STEP, items = [], total = 0, more = false, section = 0, loadSeq = 0, note = "";
  scope.add(() => {
    w?.stop();
    page?.close();
  });
  const c = ctx;
  const parse = (v) => {
    const m = c().timestampToMoment?.(v);
    return m?.isValid?.() ? m : null;
  };
  function when(m) {
    if (!m) return "";
    const now = parse(Date.now()), d = day(now).diff(day(m), "days");
    if (d <= 0) return m.format("HH:mm");
    if (d === 1) return "昨天";
    if (d < 7) return "周" + "日一二三四五六"[m.day()];
    return m.format(m.year() === now.year() ? "MM/DD" : "YYYY/MM/DD");
  }
  function title(f, name) {
    const s = f.file.startsWith(name + " - ") ? f.file.slice(name.length + 3) : f.file;
    const m = /^(?:Branch #\d+ - |Checkpoint #\d+ - )?(\d{4})-(\d{1,2})-(\d{1,2})\s?@/.exec(s);
    const day2 = f.file.startsWith(name + " - ") && m || f.group && /^(\d{4})-(\d{1,2})-(\d{1,2})\s?@/.exec(s);
    return day2 ? `${day2[2].padStart(2, "0")}/${day2[3].padStart(2, "0")}　${f.count} 条` : s;
  }
  async function load() {
    const my = ++loadSeq, x = c();
    const r = await fetch("/api/chats/recent", { method: "POST", headers: x.getRequestHeaders(), body: JSON.stringify({ max }), cache: "no-cache" });
    if (!r.ok) throw new Error("读取会话失败 " + r.status);
    const raw = await r.json();
    if (my !== loadSeq) return;
    const map = new Map();
    for (const q of Array.isArray(raw) ? raw : []) {
      const ch = q.avatar && x.characters.find((y) => y.avatar === q.avatar), g = !ch && q.group && x.groups.find((y) => y.id == q.group);
      if (!ch && !g) continue;
      const key = ch ? "char:" + ch.avatar : "group:" + g.id;
      if (!map.has(key)) map.set(key, { key, name: ch ? ch.name : g.name, avatar: ch?.avatar, group: g?.id, thumb: ch ? x.getThumbnailUrl("avatar", ch.avatar) : g.avatar_url && g.avatar_url !== "img/five.png" ? g.avatar_url : x.getThumbnailUrl("avatar", g.members[0] || ""), files: [], n: g ? g.chats?.length || 0 : 0 });
      const time = parse(q.last_mes);
      map.get(key).files.push({ file: String(q.file_name).replace(/\.jsonl$/, ""), text: plain(q.mes).slice(0, 220) || "暂无正文", count: Number(q.chat_items) || 0, time, at: time?.valueOf() || 0, group: !!g });
    }
    items = [...map.values()];
    for (const i of items) {
      i.files.sort((a, b) => b.at - a.at);
      i.at = i.files[0].at;
      i.n = Math.max(i.n, i.files.length);
      i.partial = raw.length >= max;
    }
    items.sort((a, b) => b.at - a.at);
    total = items.length;
    more = raw.length >= max;
    if (page && !section) draw();
    counts(my);
  }
  async function counts(my) {
    for (const i of items.filter((i2) => i2.partial && i2.avatar)) {
      if (my !== loadSeq || !page) return;
      try {
        const r = await fetch("/api/characters/chats", { method: "POST", headers: c().getRequestHeaders(), body: JSON.stringify({ avatar_url: i.avatar, simple: true }) });
        const d = await r.json();
        i.n = Math.max(i.files.length, Object.keys(d || {}).length);
        i.all = i.n === i.files.length;
      } catch {
      }
    }
    if (my === loadSeq && page && !section && !page.$("#panel")) draw();
  }
  async function rest(i) {
    if (!i.avatar || i.files.length >= i.n) return;
    const r = await fetch("/api/characters/chats", { method: "POST", headers: c().getRequestHeaders(), body: JSON.stringify({ avatar_url: i.avatar }) });
    const d = await r.json(), have = new Set(i.files.map((f) => f.file));
    for (const q of Object.values(d || {})) {
      const file = String(q.file_name || "").replace(/\.jsonl$/, "");
      if (!file || have.has(file)) continue;
      const time = parse(q.last_mes);
      i.files.push({ file, text: plain(q.mes).slice(0, 220) || "暂无正文", count: Number(q.chat_items) || 0, time, at: time?.valueOf() || 0 });
    }
    i.files.sort((a, b) => b.at - a.at);
    i.n = i.files.length;
  }
  const img = (i) => `<img alt="" src="${esc(i.thumb)}">`;
  const pinned = (i) => settings().pins.includes(i.key);
  const branch = (i) => i.n < 2 ? "" : `<button class="branch" data-a="files" data-k="${esc(i.key)}" aria-expanded="${expanded === i.key}" aria-label="历史对话 ${i.n} 个">${icon("fork")}${i.n}${icon("down")}</button>`;
  const details = (i) => expanded !== i.key ? "" : '<div class="detail">' + i.files.map((f, k) => `<button data-a="open" data-k="${esc(i.key)}" data-f="${k}"><span><b>${esc(title(f, i.name))}</b><small>${when(f.time)}</small></span><p>${esc(f.text)}</p></button>`).join("") + "</div>";
  const row = (i) => `<div class="row" data-row="${esc(i.key)}"><button class="person" data-a="open" data-k="${esc(i.key)}" data-f="0">${img(i)}<div><div class="topic"><b>${esc(i.name)}</b>${pinned(i) ? icon("pin") : i.group ? icon("group", "g") : ""}</div>${expanded === i.key ? "" : `<p>${esc(i.files[0].text)}</p>`}</div><time>${when(i.files[0].time)}</time></button>${branch(i)}${details(i)}</div>`;
  function draw() {
    const list = page.$("#list"), y = list.scrollTop, first = items[0];
    const shown = (tab ? items.filter(pinned) : items.slice(1)).slice();
    if (!settings().newest) shown.reverse();
    list.innerHTML = `<div id="hero"><div id="photo" aria-hidden="true"></div><div class="topline">${icon("clock")}つづきから <em>继续</em></div><div id="lead" data-row="${esc(first?.key || "")}">${first ? (tab ? "" : branch(first)) + `<button class="story" data-a="open" data-k="${esc(first.key)}" data-f="0" aria-label="继续最近对话 · ${esc(first.name)}">${img(first)}<div><b>${esc(first.name)}</b><span>${esc(title(first.files[0], first.name))}</span><p>${esc(first.files[0].text)}</p></div>${icon("arrow")}</button>${tab ? "" : details(first)}` : `<button class="story" data-a="write"><div><b>${note || "还没有会话"}</b><p>${note ? "" : "点这里选一个角色开始"}</p></div>${note ? "" : icon("arrow")}</button>`}</div></div>
<div class="tabs">${["トーク", "ピン留め"].map((v, i) => `<button aria-label="${["消息", "置顶"][i]}" data-a="tab" data-tab="${i}" class="${i === tab ? "current" : ""}">${v}${i ? "" : `<sup>${total || ""}</sup>`}</button>`).join("")}<button aria-label="会话排序" data-a="sort">${icon("sort")}</button></div>
<div id="rows">${shown.map(row).join("") || (tab ? '<div class="preview">还没有置顶会话</div>' : "")}</div>${!tab && more ? '<button class="more" data-a="more">更早的会话</button>' : ""}`;
    page.$("#photo").style.backgroundImage = picCss("home");
    list.scrollTop = y;
  }
  function drawSection(i) {
    section = i;
    const links = [[], [], [["世界书", "world"], ["扩展", "ext"]], [["人设", "persona"], ["背景", "bg"], ["用户设置", "user"]]][i];
    page.$("#list").innerHTML = `<h1>${JP[i]}<span>${LABELS[i]}</span></h1>` + links.map(([n, k]) => `<button class="go" data-a="go" data-to="${k}">${n}${icon("right")}</button>`).join("");
    page.$("#list").scrollTop = 0;
  }
  function panel(name, html) {
    page.$("#panel")?.remove();
    const d = document.createElement("div");
    d.id = "panel";
    d.innerHTML = `<div class="bar"><button aria-label="返回" data-a="unpanel">${icon("back")}</button>${esc(name)}</div>${html}`;
    page.$(".home").append(d);
    return d;
  }
  function find(fresh) {
    const x = c(), people = fresh ? [...x.characters.map((q) => ({ key: "char:" + q.avatar, name: q.name, thumb: x.getThumbnailUrl("avatar", q.avatar) })), ...x.groups.map((g) => ({ key: "group:" + g.id, name: g.name, thumb: x.getThumbnailUrl("avatar", g.members[0] || "") }))] : null;
    const d = panel(fresh ? "选择角色" : "搜索会话", `<input type="search" placeholder="${fresh ? "搜索角色" : "名字、对话或档名"}"><div id="results"></div>`);
    const input = d.querySelector("input"), out = d.querySelector("#results");
    input.oninput = () => {
      const q = input.value.trim().toLowerCase();
      out.innerHTML = fresh ? people.filter((p) => p.name.toLowerCase().includes(q)).slice(0, 200).map((p) => `<button class="entry" data-a="fresh" data-k="${esc(p.key)}"><img alt="" loading="lazy" src="${esc(p.thumb)}">${esc(p.name)}</button>`).join("") : items.filter((i) => !q || i.name.toLowerCase().includes(q) || i.files.some((f) => (f.text + f.file).toLowerCase().includes(q))).map(row).join("");
      if (!out.innerHTML) out.innerHTML = `<div class="preview">没有找到${fresh ? "角色" : "会话"}</div>`;
    };
    input.oninput();
    if (!fresh) input.focus();
  }
  let opening = false;
  async function enter(key, file, fresh) {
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
      if (fresh) {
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
          reset();
          load().catch(console.error);
          back?.();
        }
      }
    });
    guard.observe(content, { attributes: true, attributeFilter: ["class"] });
  }
  scope.add(() => guard?.disconnect());
  const reset = () => {
    w?.reset();
    if (section) {
      section = 0;
      draw();
    }
  };
  async function open() {
    if (page) {
      page.show(true);
      return;
    }
    section = 0;
    expanded = "";
    const p = page = await Page.create({ id: "home", css: ["home", "side"], label: "消息", z: 3400, onClose: () => {
      page = null;
      w?.stop();
      w = null;
    } });
    if (scope.closed) {
      p.close();
      return;
    }
    p.app.innerHTML = `<div class="home"><header><div class="tools"><button aria-label="菜单" data-a="menu">${icon("menu")}</button></div>${LOGO}<div class="tools"><button aria-label="搜索" data-a="find">${icon("search")}</button><button aria-label="新对话" data-a="write">${icon("write")}</button></div></header><div id="list"></div></div>`;
    const main = p.$(".home");
    w = wheel(main, (i) => {
      p.$("#panel")?.remove();
      if (i === 1) native("people");
      else if (i) drawSection(i);
      else {
        section = 0;
        draw();
        load().catch(console.error);
      }
    });
    p.back = () => {
      if (p.$("#panel")) p.$("#panel").remove();
      else if (inChat()) hide();
    };
    p.actions({
      open: (t) => {
        const i = items.find((x) => x.key === t.dataset.k);
        return enter(i.key, i.files[+t.dataset.f].file);
      },
      fresh: (t) => enter(t.dataset.k, null, true),
      async files(t) {
        const key = t.dataset.k, i = items.find((x) => x.key === key), at = () => p.$(`[data-row="${CSS.escape(key)}"]`)?.getBoundingClientRect().top || 0;
        const old = at();
        expanded = expanded === key ? "" : key;
        const pan = p.$("#panel");
        if (expanded) await rest(i);
        if (pan) pan.querySelector("input").oninput();
        else {
          draw();
          p.$("#list").scrollTop += at() - old;
        }
      },
      tab: (t) => {
        tab = +t.dataset.tab;
        expanded = "";
        draw();
      },
      find: () => find(false),
      write: () => find(true),
      unpanel: () => {
        p.$("#panel").remove();
        expanded = "";
        draw();
      },
      more: () => {
        max += STEP;
        return load();
      },
      sort() {
        const pick = (v) => {
          settings().newest = v;
          save();
          p.hideSheet();
          draw();
        };
        p.sheet("会话排序", ["最近优先", "最早优先"].map((s, i) => `<button class="ln" data-a="${i ? "old" : "new"}">${s}${settings().newest === !i ? icon("check") : ""}</button>`).join("") + `<button class="ln" data-a="pins">选择置顶会话${icon("right")}</button><button class="ln" data-a="pic">换顶部的图${icon("right")}</button>`, {
          new: () => pick(true),
          old: () => pick(false),
          pins,
          pic: async () => {
            const m = await import("../core/images.js");
            m.choosePic(p, "home", "顶部的图", draw);
          }
        });
      },
      go: (t) => t.dataset.to === "world" && app.api("world") ? app.api("world").open() : native(t.dataset.to),
      async menu() {
        const side = app.api("api");
        if (side) await side.openSide(p, { native, refresh: () => load() });
        else app.openCenter();
      }
    });
    function pins() {
      p.sheet("选择置顶会话", items.map((i) => `<button class="ln" data-a="pin" data-k="${esc(i.key)}">${esc(i.name)}${pinned(i) ? icon("check") : ""}</button>`).join("") || '<p class="note">还没有会话</p>', {
        pin(t) {
          togglePin(t.dataset.k);
          pins();
        }
      }, draw);
    }
    note = "正在读取";
    items = [];
    draw();
    try {
      await load();
    } catch (e) {
      note = "会话没有读到";
      toast("会话列表没有读到，可以去原版页面打开聊天。", "warning");
      console.error("[McLiko]", e);
    }
    note = "";
    if (page === p && !section) draw();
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
  scope.event("CHAT_CHANGED", () => {
    if (opening) return;
    if (inChat()) hide();
    else open();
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
  return { open, native, togglePin, isPinned: (k) => settings().pins.includes(k), page: () => page };
}
