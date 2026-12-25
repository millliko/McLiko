import * as choose from "./face.js";
import { ctx, stModule, settings, toast, inChat, writing } from "../core/st.js";
import { esc, icon } from "../core/ui.js";
import { shrink, cssUrl } from "../core/images.js";
import * as me from "../core/personas.js";
import * as bg from "../core/backgrounds.js";
import * as th from "../core/themes.js";
import { v, B } from "./side.js";
const DN = v("M6 9.5l6 6 6-6", 9), GO = v("M9.5 6l6 6-6 6", 9), DOTS = v("M5.5 12h.01M12 12h.01M18.5 12h.01", 15), OK = v("M6 12.5l4 4 8-9", 12), FIND = v("M11 17.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13M16 16l4 4", 12);
const PEN = v("M19.5 12.5V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6.500a2 2 0 0 1 2-2h5.500M9 15l.6-3L18 3.600l2.400 2.400L12 14.400z", 15);
const RAIL = [["人设", "M12 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M5 19.500c.5-3.700 3.500-5.500 7-5.500s6.500 1.800 7 5.500"], ["背景", "M7.500 5h9a3.500 3.500 0 0 1 3.500 3.500v7a3.500 3.500 0 0 1-3.500 3.500h-9A3.500 3.500 0 0 1 4 15.500v-7A3.500 3.500 0 0 1 7.500 5M4.500 16l4-4 3.500 3.500 3-3 4.500 4M15.500 9h.01"], ["美化", "M4 20c3 0 4.500-1 4.500-3a2.500 2.500 0 0 0-5 0M8.500 15L19 4.500M11 17.500L20.500 6"], ["用户设置", "M4 8h9M18 8h2M4 16h2M11 16h9M18 8a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0M11 16a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0"]];
const COLOR = [["main_text_color", "主要文本"], ["italics_text_color", "斜体文本"], ["underline_text_color", "下划线文本"], ["quote_text_color", "引用文本"], ["shadow_color", "阴影颜色"], ["chat_tint_color", "聊天背景"], ["blur_tint_color", "UI 背景"], ["border_color", "UI 边框"], ["user_mes_blur_tint_color", "用户消息"], ["bot_mes_blur_tint_color", "AI 消息"]];
const SHOW = [["timer_enabled", "AI 回复计时器"], ["timestamps_enabled", "聊天时间戳"], ["timestamp_model_icon", "模型图标"], ["mesIDDisplay_enabled", "显示消息楼层"], ["hideChatAvatars_enabled", "隐藏头像"], ["message_token_count_enabled", "显示消息 Token 数"], ["expand_message_actions", "自动展开消息操作菜单"], ["click_to_edit", "单击编辑消息"], ["show_swipe_num_all_messages", "给所有消息分配备选编号"], ["compact_input_area", "紧凑输入区域"], ["reduced_motion", "减少动态效果"], ["fast_ui_mode", "禁用模糊效果"], ["noShadows", "禁用文本阴影"], ["waifuMode", "视觉小说模式"], ["enableZenSliders", "禅意滑块"], ["enableLabMode", "疯狂实验室模式"], ["hotswap_enabled", "角色卡热切换"], ["zoomed_avatar_magnification", "头像悬停放大"], ["bogus_folders", "标签作为文件夹"]];
const PLACE = { "toast-top-left": "左上", "toast-top-center": "顶部居中", "toast-top-right": "右上", "toast-bottom-left": "左下", "toast-bottom-center": "底部居中", "toast-bottom-right": "右下" };
const { el, KEYS } = th;
const S = (t, id) => {
  const e = el(id);
  return e ? `<div class="l${e.checked ? " on" : ""}" role="switch" tabindex="0" aria-checked="${e.checked}" data-a="y-sw" data-id="${id}">${t}<i class="sw"></i></div>` : "";
};
const O = (t, id, names = {}) => {
  const e = el(id);
  if (!e) return "";
  const a = [...e.options].filter((o) => !o.hidden && !o.disabled).map((o) => [o.value, names[o.value] || o.textContent.trim()]);
  return `<label class="l">${t}<span><i>${esc(a.find((o) => o[0] === e.value)?.[1] || "")}</i>${GO}</span><select data-id="${id}" aria-label="${t}">${a.map((o) => `<option value="${esc(o[0])}"${o[0] === e.value ? " selected" : ""}>${esc(o[1])}</option>`).join("")}</select></label>`;
};
const N = (t, id) => {
  const e = el(id);
  return e ? `<label class="l">${t}<input class="nu" type="number" inputmode="numeric" data-id="${id}" min="${e.min}" max="${e.max}" value="${esc(e.value)}"></label>` : "";
};
const R = (t, id, dec) => {
  const e = el(id);
  return e ? `<div class="l">${t}<input type="range" data-id="${id}" min="${e.min}" max="${e.max}" step="${e.step}" value="${esc(e.value)}" aria-label="${t}"${e.disabled ? " disabled" : ""}${dec ? ' data-dec="1"' : ""}><em>${dec ? Number(e.value).toFixed(2) : esc(e.value)}</em></div>` : "";
};
const G = (t, a, id) => !id || el(id) ? `<div class="l" ${B} data-a="y-to" data-to="${a}">${t}<span>${GO}</span></div>` : "";
const shown = (id) => {
  const e = el(id);
  return e && getComputedStyle(e).display !== "none" ? id : "mcliko-none";
};
const rgba = (s) => {
  const m = /rgba?\(([^)]+)\)/.exec(s || ""), n = (m?.[1] || "0,0,0,1").split(/[,/ ]+/).filter(Boolean).map(Number);
  return { hex: "#" + n.slice(0, 3).map((x) => Math.round(x || 0).toString(16).padStart(2, "0")).join(""), a: n[3] ?? 1 };
};
const code = (hex, a) => `rgba(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(", ")}, ${+a})`;
export function mine({ scope, app, native, page }) {
  let node = null, tab = 0, sub = 0, open = false, menu = false, people = [], ed = null, pics = null, busy = false, seq = 0, count = null;
  const $ = (s) => node?.querySelector(s), $$ = (s) => [...node?.querySelectorAll(s) || []];
  const power = () => ctx().powerUserSettings, fail = (e, t) => {
    console.error("[McLiko]", e);
    toast(t, "error");
  };
  const tabs = (a) => `<div class="g">${a.map((x, i) => `<div ${B} data-a="y-sub" data-i="${i}" aria-pressed="${i === sub}"${i === sub ? ' class="on"' : ""}>${x}</div>`).join("")}</div>`;
  const find = (t, x) => `<div class="q">${FIND}<input type="search" placeholder="${t}" aria-label="${t}">${x}</div>`;
  const acts = (a) => `<div class="mu${menu ? " o" : ""}"${menu ? "" : " inert"}>${a.map(([k, t]) => `<div ${B} data-a="y-do" data-k="${k}">${t}</div>`).join("")}</div>`;
  const drop = (t, n) => `<b class="cut" ${B} data-a="y-list" aria-expanded="${open}">${esc(t)}</b><i class="ct" ${B} data-a="y-list" aria-label="全部">${n}${DN}</i>`;
  const more = `<u ${B} data-a="y-menu" aria-label="更多">${DOTS}</u>`;
  const face = (x) => `<img alt="" loading="lazy" decoding="async" src="${esc(me.face(x.id))}">`;
  const cur = () => ({ id: me.now(), name: me.nameOf(me.now()), text: me.desc(me.now()) });
  function person() {
    const x = cur(), at = me.place(), w = me.books(x.id), i = people.findIndex((p) => p.id === x.id);
    if (ed) return `<div class="h"><b>${ed.draft ? "新建人设" : "编辑"}</b><u ${B} data-a="y-drop">取消</u><u class="k" ${B} data-a="y-keep">保存</u></div><div class="ed"><div class="fc" ${B} data-a="y-face" aria-label="更换头像"><i style="background-image:${esc(cssUrl(ed.src))}"></i></div><input maxlength="60" placeholder="名字" aria-label="名字" value="${esc(ed.name)}"><textarea aria-label="描述" placeholder="描述" spellcheck="false">${"\n" + esc(ed.text)}</textarea></div>`;
    return `<div class="h${open ? " o" : ""}">${drop("人设", people.length)}<u ${B} data-a="y-new">新建</u>${more}</div><div class="av">${people.map((p, k) => `<div ${B} data-a="y-me" data-id="${esc(p.id)}" aria-pressed="${k === i}"${k === i ? ' class="on"' : ""}><i>${face(p)}</i><span class="cut">${esc(p.name)}</span></div>`).join("")}</div>
<div class="sc dt"><div class="nm"><b>${esc(x.name)}</b><small>${count?.id === x.id ? count.n : ""}</small><i ${B} data-a="y-edit" aria-label="编辑">${PEN}</i></div><p>${esc(x.text.replaceAll("{{user}}", x.name).trim())}</p><div class="l" ${B} data-a="y-place">插入位置<span><i>${esc((me.places().find((o) => o[0] === at.at) || ["", ""])[1])}</i>${GO}</span></div><div class="l" ${B} data-a="y-books">世界书<span><i>${esc(w.join("、")) || "无"}</i>${GO}</span></div></div>
${acts([["link", "链接"], ["face", "更换头像"], ["copy", "复制"], ["del", "删除"]])}<div class="pk${open ? " o" : ""}"${open ? "" : " inert"}>${find("搜索人设", `<u ${B} data-a="y-order">排序</u>`)}<div class="ls"></div></div>`;
  }
  const pic = (f, on) => `<i ${B} data-a="y-bg" data-f="${esc(f)}" aria-label="${esc(f)}" aria-pressed="${on}"${on ? ' class="on"' : ""}><img alt="" loading="lazy" decoding="async" src="${esc(bg.thumb(f))}"></i>`;
  const ground = () => {
    const c = bg.current();
    return `<div class="h"><b>背景</b><u ${B} data-a="y-order">排序</u><u ${B} data-a="y-add">添加</u></div><div class="sc gd">${(pics || []).map((f) => pic(f, f === c)).join("")}</div>`;
  };
  const title = (k) => k === "mcl" ? "McLiko 默认" : k === "native" ? "酒馆原版" : k.slice(2);
  const all = () => ["mcl", "native", ...th.names().filter((n) => !th.STOCK.includes(n)).map((n) => "t:" + n)];
  const VIEW = [
    () => `<div class="sc">${R("字体比例", KEYS.font_scale, 1) + R("聊天宽度", KEYS.chat_width) + R("模糊强度", KEYS.blur_strength) + R("文本阴影宽度", KEYS.shadow_width) + O("头像样式", KEYS.avatar_style, { 0: "圆形", 1: "矩形", 2: "正方形", 3: "圆角" }) + O("聊天风格", KEYS.chat_display, { 0: "扁平", 1: "气泡", 2: "文档" }) + O("媒体样式", KEYS.media_display, { list: "列表", gallery: "画廊" }) + O("通知", KEYS.toastr_position, PLACE)}</div>`,
    () => `<div class="sc"><div class="co">${COLOR.map(([k, t]) => `<div ${B} data-a="y-color" data-k="${k}"><i><s style="background:${esc(power()[k])}"></s></i>${t}</div>`).join("")}</div></div>`,
    () => `<div class="sc">${SHOW.map(([k, t]) => S(t, KEYS[k])).join("")}</div>`,
    () => '<div class="cs"><pre aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="自定义 CSS"></textarea></div>'
  ];
  function skin() {
    const k = th.wearing(), a = all(), own = k[0] === "t";
    return `<div class="h${open ? " o" : ""}">${drop(title(k), a.length)}${own ? `<u ${B} data-a="y-save">保存</u>` : "<u></u>"}${more}</div><div class="fg">${choose.button()}</div>${tabs(["外观", "颜色", "显示", "自定义 CSS"])}${VIEW[sub]()}${acts([["as", "另存为"], ...own ? [["name", "重命名"]] : [], ["out", "导出"], ...own ? [["gone", "删除"]] : []])}
<div class="pk${open ? " o" : ""}"${open ? "" : " inert"}>${find("搜索美化", `<u ${B} data-a="y-in">导入</u>`)}<div class="ls"></div></div>`;
  }
  const USER = [
    () => N("加载消息数量", "chat_truncation") + O("按 Enter 发送", "send_on_enter", { "-1": "已禁用", 0: "自动（PC）", 1: "已启用" }) + O("示例消息行为", "example_messages_behavior", { normal: "逐渐推出", keep: "始终包含示例", strip: "永不包含示例" }) + S("自动加载上次聊天", "auto-load-chat-checkbox") + S("自动滚动聊天", "auto_scroll_chat_to_bottom") + S("备选回复", "swipes-checkbox") + S("手势", "gestures-checkbox") + S("自动保存消息编辑", "auto_save_msg_edits") + S("删除消息前确认", "confirm_message_delete") + S("平滑流式传输", "smooth_streaming") + S("流式淡入", "stream_fade_in") + S("消息声音", "play_message_sound"),
    () => O("角色列表子标题", "aux_field", { character_version: "角色版本", creator: "创作者" }) + O("导入卡片标签", "tag_import_setting", { 1: "询问", 2: "不导入", 3: "导入全部", 4: "仅导入现有的" }) + S("高级角色搜索", "fuzzy_search_checkbox") + S("角色卡提示词优先", "prefer_character_prompt") + S("首选角色卡指令", "prefer_character_jailbreak") + S("永不调整头像大小", "never_resize_avatars") + S("防剧透模式", "spoiler_free_mode"),
    () => O("语言", "ui_language_select", { "": "默认" }) + G("账户", "account_button", shown("account_button")) + G("清理", "data_maid_button", "data_maid_button") + G("调试菜单", "debug_menu", "debug_menu") + S("自动续写", "auto_continue_enabled") + S("自动生成备选回复", "auto_swipe") + G("全部用户设置", "user")
  ];
  const prefs = () => `<div class="h"><b>用户设置</b></div>${tabs(["聊天", "角色", "系统"])}<div class="sc">${USER[sub]()}</div>`;
  function draw(hold) {
    const pa = $(".pa");
    if (!pa) return;
    const y = hold ? $(".sc")?.scrollTop : 0, x = $(".av")?.scrollLeft, l = open && hold ? [$(".ls")?.scrollTop, $(".q input")?.value] : null;
    pa.innerHTML = [person, ground, skin, prefs][tab]();
    $$(".ra>div").forEach((e, i) => {
      e.classList.toggle("on", i === tab);
      e.setAttribute("aria-pressed", i === tab);
    });
    if ($(".sc")) $(".sc").scrollTop = y || 0;
    if ($(".av")) {
      if (x === void 0) {
        const on = $(".av .on");
        $(".av").scrollLeft = on ? on.offsetLeft - 110 : 0;
      } else $(".av").scrollLeft = x;
    }
    if (open) {
      if (l) $(".q input").value = l[1] || "";
      rows();
      if (l) $(".ls").scrollTop = l[0] || 0;
    }
    if (tab === 2 && sub === 3) editor();
    if (!tab && !ed) tokens();
  }
  function rows() {
    const q = $(".q input")?.value.trim().toLowerCase() || "", box = $(".ls");
    if (!box) return;
    const id = me.now(), k = tab === 2 && th.wearing();
    box.innerHTML = tab ? all().filter((x) => title(x).toLowerCase().includes(q)).map((x) => `<div class="l${x === k ? " on" : ""}" ${B} data-a="y-wear" data-k="${esc(x)}"><span class="cut">${esc(title(x))}</span>${x === k ? OK : ""}</div>`).join("") : people.filter((x) => x.name.toLowerCase().includes(q)).map((x) => `<div class="r${x.id === id ? " on" : ""}" ${B} data-a="y-me" data-id="${esc(x.id)}">${face(x)}<div><b>${esc(x.name)}</b><span>${esc(me.desc(x.id).replaceAll("{{user}}", x.name).slice(0, 60))}</span></div></div>`).join("");
    if (!box.innerHTML) box.innerHTML = '<div class="no">没有找到</div>';
  }
  async function tokens() {
    const x = cur(), my = ++seq;
    if (count?.id === x.id && count.text === x.text) return;
    const { getTokenCountAsync } = await stModule("/scripts/tokenizers.js"), n = x.text ? await getTokenCountAsync(x.text).catch(() => 0) : 0;
    if (my !== seq) return;
    count = { id: x.id, text: x.text, n: n.toLocaleString("en-US") + " tokens" };
    const e = $(".nm small");
    if (e) e.textContent = count.n;
  }
  function editor() {
    const box = $(".cs"), t = $(".cs textarea"), n = $(".cs pre"), m = document.createElement("div");
    let had = [], pad = 0, wide = 0;
    m.className = "mr";
    m.setAttribute("aria-hidden", "true");
    box.prepend(m);
    t.value = power().custom_css || "";
    const side = () => {
      const top = t.scrollTop, end = top + t.clientHeight, k = m.children;
      let a = 0, b = k.length - 1;
      while (a < b) {
        const c = a + b + 1 >> 1;
        if (k[c].offsetTop <= top) a = c;
        else b = c - 1;
      }
      let out = "";
      for (let i = a; i < k.length && k[i].offsetTop < end; i++) out += `<i style="top:${k[i].offsetTop}px">${i + 1}</i>`;
      n.innerHTML = out;
      n.style.transform = `translateY(${-top}px)`;
    };
    const same = () => {
      const off = (x) => {
        m.style.setProperty("--x", x + "px");
        return Math.abs(m.offsetHeight + 110 - t.scrollHeight);
      };
      if (m.offsetHeight + 110 <= t.clientHeight) return;
      const a = off(0), b = a > 1 ? off(3) : 1e9;
      pad = b < a ? 3 : 0;
      m.style.setProperty("--x", pad + "px");
    };
    const lines = () => {
      const now = t.value.split("\n");
      let a = 0, b = 0;
      const min = Math.min(now.length, had.length);
      while (a < min && now[a] === had[a]) a++;
      while (b < min - a && now[now.length - 1 - b] === had[had.length - 1 - b]) b++;
      for (let i = had.length - b - a; i > 0; i--) m.children[a].remove();
      const f = document.createDocumentFragment();
      for (let i = a; i < now.length - b; i++) {
        const d = document.createElement("div");
        d.textContent = now[i] || "​";
        f.append(d);
      }
      m.insertBefore(f, m.children[a] || null);
      had = now;
      side();
    };
    const fit = () => {
      if (!t.isConnected || t.clientWidth === wide) return;
      wide = t.clientWidth;
      same();
      side();
    };
    t.addEventListener("input", lines);
    t.addEventListener("scroll", side, { passive: true });
    t.addEventListener("change", commit);
    lines();
    fit();
    new ResizeObserver(() => {
      fit();
      side();
    }).observe(t);
  }
  function commit() {
    const t = $(".cs textarea");
    if (t) th.setCss(t.value);
  }
  async function load() {
    const n = node, k = tab;
    if (!k) {
      await me.ready();
      const a = await me.roll();
      if (n !== node) return;
      people = a;
    } else if (k === 1) {
      await bg.ready();
      const a = await bg.list();
      if (n !== node) return;
      pics = a;
    }
    if (tab === k) draw(true);
  }
  const again = () => {
    if (node && !ed && !busy) load().catch((e) => console.error("[McLiko]", e));
  };
  let timer = 0;
  const later = () => {
    clearTimeout(timer);
    timer = setTimeout(again, 60);
  };
  me.changes.add(later);
  scope.add(() => {
    me.changes.delete(later);
    clearTimeout(timer);
    commit();
  });
  for (const e of ["PERSONA_CHANGED", "PERSONA_UPDATED", "PERSONA_RENAMED", "PERSONA_CREATED", "PERSONA_DELETED"]) scope.event(e, later);
  th.watch(scope, () => {
    if (tab === 2) later();
  });
  const read = () => {
    if (ed && $(".ed input")) {
      ed.name = $(".ed input").value;
      ed.text = $(".ed textarea").value;
    }
    return ed;
  };
  const dirty = () => read() && (ed.blob || ed.name !== ed.was[0] || ed.text !== ed.was[1]);
  const three = (t, note, yes) => new Promise((res) => {
    let done = 0;
    const end = (x) => {
      if (done) return;
      done = 1;
      page().hideSheet(true);
      res(x);
    };
    page().sheet(t, `${note ? `<p class="note">${esc(note)}</p>` : ""}<div class="btns"><button class="soft" data-a="n">不保存</button><button class="black" data-a="y">${yes}</button></div>`, { n: () => end("no"), y: () => end("yes") }, () => end(""));
  });
  function stopEdit() {
    if (ed?.url) URL.revokeObjectURL(ed.url);
    ed = null;
  }
  async function leave() {
    if (busy) return false;
    commit();
    if (!ed) return true;
    if (dirty()) {
      const r = await three("改的还没有保存", "", "保存");
      if (!r) return false;
      if (r === "yes" && !await store()) return false;
    }
    stopEdit();
    draw(true);
    return true;
  }
  async function store() {
    const x = read(), name = x.name.trim();
    if (busy) return false;
    if (!name) {
      toast("先写一个名字。", "warning");
      return false;
    }
    if (writing()) return false;
    busy = true;
    try {
      if (x.draft) {
        const id = await me.create({ name, text: x.text, blob: x.blob });
        await me.use(id);
      } else {
        if (me.now() !== x.id) await me.use(x.id);
        await me.edit({ name, text: x.text, blob: x.blob });
      }
    } catch (e) {
      fail(e, "没有存成功，写的还在，再点一次「保存」试试。");
      return false;
    } finally {
      busy = false;
    }
    stopEdit();
    await load();
    return true;
  }
  function begin(draft) {
    const x = draft ? { id: "", name: "", text: "" } : cur();
    ed = { ...x, draft, src: draft ? "img/user-default.png" : me.face(x.id), was: [x.name, x.text] };
    open = menu = false;
    draw();
    ed.was = [$(".ed input").value, $(".ed textarea").value];
    if (draft) $(".ed input").focus();
  }
  const file = (accept, many, done) => {
    const i = document.createElement("input");
    i.type = "file";
    i.accept = accept;
    i.multiple = many;
    i.addEventListener("change", () => {
      if (i.files.length) done([...i.files]);
    });
    i.click();
  };
  const blobOf = async (f) => (await fetch("data:image/jpeg;base64," + await shrink(f, 1e3))).blob();
  function chooseFace() {
    file("image/*", false, async ([f]) => {
      let b;
      try {
        b = await blobOf(f);
      } catch (e) {
        return fail(e, "这张图打不开，换一张试试。");
      }
      if (ed) {
        read();
        if (ed.url) URL.revokeObjectURL(ed.url);
        ed.blob = b;
        ed.src = ed.url = URL.createObjectURL(b);
        draw(true);
        return;
      }
      const x = cur();
      try {
        await me.edit({ ...x, blob: b });
        again();
      } catch (e) {
        fail(e, "头像没有存上去，再试一次。");
      }
    });
  }
  const line = (t, on, a, d) => `<button class="ln" data-a="${a}" data-v="${esc(d)}">${esc(t)}${on ? icon("check") : ""}</button>`;
  function links() {
    const html = () => me.LINKS.map(([k, t]) => `<div class="ln"><span>${t}</span><button class="sw" role="switch" data-a="on" data-k="${k}" aria-label="${t}" aria-checked="${me.linked(k)}"${me.canLink(k) ? "" : " disabled"}><i></i></button></div>`).join("");
    const s = page().sheet("链接", html(), { async on(t) {
      await me.link(t.dataset.k, !me.linked(t.dataset.k));
      s.querySelector(".sb").innerHTML = html();
    } });
  }
  function place() {
    const html = () => {
      const a = me.place();
      return me.places().map(([k, t]) => line(t, k === a.at, "at", k)).join("") + (a.at === "4" ? `<label class="ln">深度<input type="number" inputmode="numeric" min="0" max="9999" data-p="depth" value="${esc(a.depth)}"></label><label class="ln">身份<select data-p="role">${["系统", "用户", "助手"].map((t, i) => `<option value="${i}"${String(i) === a.role ? " selected" : ""}>${t}</option>`).join("")}</select></label>` : "");
    };
    const s = page().sheet("插入位置", html(), { at(t) {
      me.setPlace("at", t.dataset.v);
      s.querySelector(".sb").innerHTML = html();
    } });
    s.addEventListener("change", (e) => {
      const k = e.target.dataset.p;
      if (k) me.setPlace(k, e.target.value);
    });
  }
  function order() {
    const a = tab ? bg.sorts() : [["recent", "最近使用"], ["az", "A-Z"], ["za", "Z-A"]], now = tab ? bg.sort() : settings().meSort;
    page().sheet("排序", a.map(([k, t]) => line(t, k === now, "by", k)).join(""), { async by(t) {
      page().hideSheet();
      if (tab) await bg.setSort(t.dataset.v);
      else {
        settings().meSort = t.dataset.v;
        ctx().saveSettingsDebounced();
      }
      await load();
      if ($(".sc")) $(".sc").scrollTop = 0;
    } });
  }
  function ask(name, value, done) {
    const s = page().sheet(name, '<label class="ln"><input aria-label="名字" enterkeyhint="done" autocomplete="off" style="text-align:left"></label><div class="btns"><button class="black" data-a="ok">保存</button></div>', { async ok() {
      const n = i.value.trim();
      if (!n || busy) return;
      busy = true;
      try {
        if (await done(n) !== false) page().hideSheet();
      } finally {
        busy = false;
        again();
      }
    } }), i = s.querySelector("input");
    i.value = value;
    i.focus();
    i.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.isComposing) s.querySelector("[data-a=ok]").click();
    });
  }
  const named = (f) => async (n) => {
    try {
      await f(n);
    } catch (e) {
      if (e.same) toast("已经有这个名字了。", "warning");
      else fail(e, "没有存成功，原来的没有动。");
      return false;
    }
  };
  async function settle(k) {
    commit();
    if (!th.unsaved()) return true;
    const own = k[0] === "t", r = await three(`「${title(k)}」改的还没有保存`, "", own ? "保存" : "另存为");
    if (r === "yes" && !own) ask("另存为", "", named(th.saveAs));
    else if (r === "yes") {
      th.keep();
      await new Promise((x) => setTimeout(x, 500));
    }
    return r === "no" || r === "yes" && own;
  }
  async function wear(k) {
    const now = th.wearing();
    if (k === now) {
      open = false;
      draw(true);
      return;
    }
    if (busy || !await settle(now)) return;
    if (k === "native" && !await page().ask(`换成「${title(k)}」`, "McLiko 的页面会先收起来。要回来，点输入栏左边的「更多」，再点 McLiko。", "换")) return;
    busy = true;
    open = false;
    try {
      await th.use(app, k, { clean: true, lost: () => toast("没有找到酒馆自带的主题，请到原版用户设置里换。", "warning") });
    } catch (e) {
      fail(e, "没有换成功，再试一次。");
    } finally {
      busy = false;
    }
    draw();
  }
  function color(k, name) {
    const c = rgba(power()[k]), s = page().sheet(name, `<label class="ln">颜色<input type="color" value="${c.hex}" style="flex:none;width:44px;height:30px"></label><label class="ln">不透明度<input type="range" min="0" max="1" step="0.01" value="${c.a}" style="flex:none;width:160px;height:46px;appearance:auto;-webkit-appearance:auto;accent-color:#3a3a41"></label>`);
    const [a, b] = s.querySelectorAll("input"), go = () => {
      const x = code(a.value, b.value);
      th.paint(k, x);
      const i = $(`[data-k=${k}] s`);
      if (i) i.style.background = x;
    };
    a.addEventListener("change", go);
    b.addEventListener("change", go);
  }
  const DO = {
    link: links,
    face: chooseFace,
    async copy() {
      if (writing()) return;
      const x = cur();
      busy = true;
      try {
        const id = await me.create({ name: x.name, text: x.text, from: x.id });
        await me.use(id);
      } catch (e) {
        fail(e, "没有复制成功，再试一次。");
      } finally {
        busy = false;
      }
      again();
    },
    async del() {
      const x = cur();
      if (!await page().ask("删除人设", `会删掉「${x.name}」的头像、描述和链接。聊天记录不会删。`, "删除")) return;
      busy = true;
      try {
        await me.remove();
      } catch (e) {
        fail(e, "没有删掉，再试一次。");
      } finally {
        busy = false;
      }
      again();
    },
    as: () => {
      commit();
      ask("另存为", "", named(th.saveAs));
    },
    async name() {
      if (await settle(th.wearing())) {
        const n = th.theme();
        ask("重命名", n, async (to) => to === n ? void 0 : named(th.rename)(to));
      }
    },
    out: () => {
      commit();
      return th.exportOut();
    },
    async gone() {
      const n = th.theme();
      if (!await page().ask("删除美化", `会删掉「${n}」，换成「${th.after()}」。`, "删除")) return;
      try {
        await th.remove();
      } catch (e) {
        fail(e, "没有删掉，再试一次。");
      }
      again();
    }
  };
  return {
    leave,
    again,
    at: () => tab,
    show(n, to) {
      node = n;
      tab = to ?? tab;
      sub = 0;
      open = menu = false;
      count = null;
      n.innerHTML = `<div class="t0">${inChat() ? `<span ${B} data-a="y-back" aria-label="返回">${v("M15 5l-7 7 7 7", 17)}</span>` : ""}<b>わたし</b><small>我的</small></div><div class="y9" lang="zh-CN"><div class="pa"></div><div class="ra">${RAIL.map(([t, d], i) => `<div ${B} data-a="y-tab" data-i="${i}">${v(d, 17)}${t}</div>`).join("")}</div></div>`;
      draw();
      load().catch((e) => fail(e, "没有读到，再点一次试试。"));
      if (n.dataset.y) return;
      n.dataset.y = "1";
      n.addEventListener("input", (e) => {
        const t = e.target;
        if (t.closest(".q")) rows();
        else if (t.type === "range") {
          t.nextElementSibling.textContent = t.dataset.dec ? Number(t.value).toFixed(2) : t.value;
        }
      });
      n.addEventListener("change", (e) => {
        const t = e.target, id = t.dataset.id;
        if (!id) return;
        th.drive(id, t.type === "number" ? String(Math.min(+t.max || 1e9, Math.max(+t.min || 0, +t.value || 0))) : t.value);
        if (t.type === "range") th.drop(id);
        if (t.tagName === "SELECT") t.parentElement.querySelector("span i").textContent = t.selectedOptions[0]?.textContent || "";
        else if (t.type === "number") t.value = el(id).value;
      });
      n.addEventListener("click", (e) => {
        if (menu && !e.target.closest(".mu,[data-a=y-menu]")) {
          menu = false;
          $(".mu")?.classList.remove("o");
          $(".mu")?.setAttribute("inert", "");
        }
      }, true);
    },
    hide() {
      commit();
      stopEdit();
      node = null;
    },
    order: () => node ? [[node.querySelector(".t0"), 0.34], ...$$(".ra>div").reverse().map((e, i) => [e, 0.05 + i * 0.04]), [$(".pa"), 0.1]] : [],
    acts: {
      async "y-tab"(t) {
        const i = +t.dataset.i;
        if (i === tab || !await leave()) return;
        tab = i;
        sub = 0;
        open = menu = false;
        draw();
        await load();
      },
      "y-sub"(t) {
        commit();
        sub = +t.dataset.i;
        open = false;
        draw();
      },
      "y-list"() {
        open = !open;
        if (open && tab === 2) th.look();
        $(".h").classList.toggle("o", open);
        $(".pk").classList.toggle("o", open);
        $(".pk").toggleAttribute("inert", !open);
        if (open) rows();
      },
      "y-menu"() {
        menu = !menu;
        $(".mu").classList.toggle("o", menu);
        $(".mu").toggleAttribute("inert", !menu);
      },
      async "y-do"(t) {
        menu = false;
        $(".mu").classList.remove("o");
        $(".mu").setAttribute("inert", "");
        await DO[t.dataset.k]();
      },
      async "y-me"(t) {
        const id = t.dataset.id;
        if (busy) return;
        if (id === me.now()) {
          if (open) {
            open = false;
            draw(true);
          }
          return;
        }
        if (writing("正在生成，等它写完再换。")) return;
        const wide = open;
        $$("[data-a=y-me]").forEach((e) => e.classList.toggle("on", e.dataset.id === id));
        busy = true;
        try {
          await me.use(id);
        } catch (e) {
          fail(e, "没有换成功，再点一次试试。");
        } finally {
          busy = false;
        }
        open = false;
        if (!node) return;
        if (wide) {
          const a = await me.roll();
          if (!node) return;
          people = a;
          draw();
          if ($(".av")) {
            const on = $(".av .on");
            $(".av").scrollLeft = on ? on.offsetLeft - 110 : 0;
          }
        } else {
          draw();
        }
      },
      "y-new": () => begin(true),
      "y-edit": () => begin(false),
      "y-face": chooseFace,
      "y-keep": store,
      async "y-drop"() {
        if (dirty() && !await page().ask("不保存", "刚才改的不会留下。", "不保存")) return;
        stopEdit();
        draw();
        again();
      },
      "y-place": place,
      async "y-books"() {
        await (await import("./chat-persona.js")).pickBooks(later);
      },
      "y-order": order,
      "y-bg"(t) {
        bg.pick(t.dataset.f);
        $$(".gd i").forEach((e) => {
          const on = e === t;
          e.classList.toggle("on", on);
          e.setAttribute("aria-pressed", on);
        });
      },
      "y-add": () => file("image/*", true, async (f) => {
        try {
          await bg.add(f);
        } catch (e) {
          fail(e, "背景没有传上去，再试一次。");
        }
        await load();
      }),
      face: () => choose.panel(app),
      "y-wear": (t) => wear(t.dataset.k),
      "y-save": () => {
        commit();
        th.keep();
      },
      "y-in": () => el("ui_preset_import_button")?.click(),
      "y-sw"(t) {
        const on = t.getAttribute("aria-checked") !== "true";
        th.drive(t.dataset.id, on);
        const now = !!el(t.dataset.id)?.checked;
        t.classList.toggle("on", now);
        t.setAttribute("aria-checked", now);
      },
      "y-color": (t) => color(t.dataset.k, t.textContent.trim()),
      "y-to"(t) {
        const k = t.dataset.to;
        if (k === "user") native("user", again);
        else el(k)?.click();
      }
    }
  };
}
