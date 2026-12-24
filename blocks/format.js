import { ctx, toast } from "../core/st.js";
import { esc } from "../core/ui.js";
import { Page } from "../core/page.js";
import * as presets from "../core/presets.js";
import * as fmt from "../core/formats.js";
import { keys } from "./chat-panel.js";
import { v, B, recents } from "./side.js";
const DN = v("M6 9.5l6 6 6-6"), DOTS = `<svg width="15" height="15" viewBox="0 0 24 24" style="stroke-width:2.6"><path d="M5 12h.01M12 12h.01M19 12h.01"/></svg>`;
const { el } = fmt;
const S = (t, id, x = "") => {
  const e = el(id);
  return e ? `<div class="f${e.checked ? " on" : ""}" role="switch" tabindex="0" aria-checked="${e.checked}" data-a="sw" data-n="${id}"><div>${t}</div>${x}<i class="sw"></i></div>` : "";
};
const T = (t, id, cls = "s", ph = "") => {
  const e = el(id);
  return e ? `<textarea class="tx ${cls}" data-n="${id}" aria-label="${esc(t)}" placeholder="${esc(ph)}" rows="1" spellcheck="false" autocapitalize="off" autocorrect="off">${"\n" + esc(e.value)}</textarea>` : "";
};
const P = (t) => `<p>${t}</p>`;
const O = (t, id, names = {}) => {
  const e = el(id);
  if (!e) return "";
  const a = [...e.options].map((o) => [o.value, names[o.value] || o.textContent.trim() || "未选择"]);
  return `<label class="se"><b>${esc(a.find((o) => o[0] === e.value)?.[1] || "未选择")}</b>${DN}<select data-n="${id}" aria-label="${esc(t)}">${a.map((o) => `<option value="${esc(o[0])}"${o[0] === e.value ? " selected" : ""}>${esc(o[1])}</option>`).join("")}</select></label>`;
};
const N = (t, id) => {
  const e = el(id);
  return e ? `<label class="se"><input type="number" inputmode="numeric" data-n="${id}" aria-label="${esc(t)}" min="${e.min}" max="${e.max}" value="${esc(e.value)}"></label>` : "";
};
const pt = (t, id, cls) => el(id) ? P(t) + T(t, id, cls) : "";
const OPS = [["new", "另存为"], ["rename", "重命名"], ["restore", "恢复"], ["delete", "删除"]];
export async function open({ listeners, tell, onClose }) {
  let tab = 0, choose = false, menu = "", busy = false;
  const shown = new Set();
  const p = await Page.create({ id: "format", css: ["format"], label: "高级格式化", onClose });
  p.app.innerHTML = `<div class="rz" lang="zh-CN"><div class="hd"><u ${B} aria-label="返回" data-a="back">${v("M15 5l-7 7 7 7", 17)}</u><b>高级格式化</b><span ${B} data-a="save">保存模板</span></div><div class="sg"><i></i>${["推理", "常规", "文本补全"].map((t, i) => `<span ${B} data-a="tab" data-i="${i}">${t}</span>`).join("")}</div><div class="bd"><div class="pg"></div></div></div>`;
  keys(p);
  p.back = () => p.close();
  const $ = (s) => p.$(s), bd = $(".bd"), pg = $(".pg");
  const ops = (api, first) => `<div class="mn${menu === api ? " o" : ""}"${menu === api ? "" : " inert"}><div>${(first ? [["update", "保存"], ...OPS] : OPS).map(([k, t]) => `<span ${B} data-a="op" data-k="${k}" data-p="${api}">${t}</span>`).join("")}</div></div>`;
  const dots = (api) => `<u ${B} aria-label="模板操作" data-a="menu" data-p="${api}">${DOTS}</u>`;
  const model = (api, id) => `<p class="pt">模板${dots(api)}</p>${O("模板", id)}${ops(api, true)}`;
  const group = (t, k, html) => `<div class="gp${shown.has(k) ? " o" : ""}" ${B} data-a="gp" data-k="${k}" aria-expanded="${shown.has(k)}">${t}${DN}</div><div class="fo${shown.has(k) ? " o" : ""}"${shown.has(k) ? "" : " inert"}><div><div class="g2">${html}</div></div></div>`;
  const VIEW = [
    () => {
      const cur = presets.current(), fw = fmt.following(), l = fmt.live(), names = fmt.templates(), n = Number(el("reasoning_max_additions")?.value) || 0;
      const of = (x) => x === cur || !fw ? l.name || "自定义" : fmt.recall(x) ? fmt.recall(x).name || "自定义" : "沿用现在的";
      const part = (k, t, gap) => `<div class="fd"${gap ? ' style="margin-top:6px"' : ""}><label for="rz_${k}">${t}</label><textarea id="rz_${k}" data-r="${k}" rows="1" spellcheck="false" autocapitalize="off" autocorrect="off">${"\n" + esc(l[k])}</textarea><em></em></div>`;
      return `<div class="pb"><div class="p1${choose ? " o" : ""}" ${B} data-a="presets" aria-expanded="${choose}"><div><small>当前预设</small><b>${esc(cur)}</b></div>${DN}</div><div class="fo${choose ? " o" : ""}"${choose ? "" : " inert"}><div>${recents().map((x) => `<div class="o1${x === cur ? " on" : ""}" ${B} data-a="use" data-v="${esc(x)}"><span>${esc(x)}</span><em>${esc(of(x))}</em></div>`).join("")}</div></div>
<div class="p2${fw ? " on" : ""}" role="switch" tabindex="0" aria-checked="${fw}" data-a="follow"><div>格式跟随预设<small>换预设时，自动换成它用的格式</small></div><i class="sw"></i></div></div>
<div class="au1">${S("自动解析", "reasoning_auto_parse")}</div><div class="lb" style="margin-top:0">模板${dots("reasoning")}</div><div class="cs">${names.map((x) => `<span ${B} data-a="tpl" data-v="${esc(x)}" class="${x === l.name ? "on" : ""}" aria-pressed="${x === l.name}">${esc(x)}</span>`).join("")}</div>${ops("reasoning")}
<div class="ms">${part("prefix", "前缀")}<div class="tk"><i>思考</i>她今天好像有点累，先不追问，陪她安静坐一会儿。</div>${part("suffix", "后缀")}${part("separator", "分隔符", 1)}<div class="tk z"><i>正文</i>他把灯调暗了一点，在她旁边坐下来。</div></div>
<div class="lb">显示</div>${S("自动展开", "reasoning_auto_expand")}${S("显示隐藏内容<small>只显示用时</small>", "reasoning_show_hidden")}${S("添加到提示词", "reasoning_add_to_prompts", `<span class="np" data-a="nop"><u ${B} aria-label="减少" data-a="step" data-v="-1">${v("M5 12h14", 11)}</u><input id="rz_max" type="number" inputmode="numeric" min="0" max="999" value="${n}" aria-label="最大值"><u ${B} aria-label="增加" data-a="step" data-v="1">${v("M12 5v14M5 12h14", 11)}</u></span>`)}`;
    },
    () => S("折叠连续的换行符", "collapse-newlines-checkbox") + S("修剪空格", "trim_spaces") + S("修剪不完整的句子", "trim_sentences_checkbox") + '<div class="lb">以…开始回复</div>' + T("以…开始回复", "start_reply_with", "") + S("在聊天中显示回复前缀", "chat-show-reply-prefix-checkbox") + '<div class="lb">自定义停止字符串</div>' + T("自定义停止字符串", "custom_stopping_strings", "", '["文字一", "文字二"]') + S("替换自定义停止字符串中的宏", "custom_stopping_strings_macro") + '<div class="lb">非 Markdown 字符串</div>' + T("非 Markdown 字符串", "markdown_escape_strings", "s", "用逗号隔开，中间不留空格"),
    () => {
      const deep = el("context_story_string_position")?.value === "1";
      return (ctx().mainApi === "openai" ? '<div class="no">现在用的是聊天补全，这一栏不起作用</div>' : "") + group("上下文模板", "c", model("context", "context_presets") + pt("故事字符串", "context_story_string", "") + (el("context_story_string_position") ? P("位置") + O("位置", "context_story_string_position", { 0: "默认（上下文顶部）", 1: "聊天的特定深度" }) : "") + (deep ? P("深度") + N("深度", "context_story_string_depth") + P("身份") + O("身份", "context_story_string_role", { 0: "系统", 1: "用户", 2: "助手" }) : "") + pt("示例分隔符", "context_example_separator") + pt("聊天开始", "context_chat_start") + S("始终将角色名称添加到提示词", "always-force-name2-checkbox") + S("每次请求只生成一行", "single_line") + S("分隔符作为终止字符串", "context_use_stop_strings") + S("名称作为终止字符串", "context_names_as_stop_strings") + S("从模型自带模板读取", "context_derived")) + group("格式指引模板", "i", S("启用", "instruct_enabled") + model("instruct", "instruct_presets") + pt("激活正则表达式", "instruct_activation_regex") + S("用换行符包裹序列", "instruct_wrap") + S("替换序列中的宏", "instruct_macro") + S("将序列用作终止字符串", "instruct_sequences_as_stop_strings") + S("跳过示例对话格式化", "instruct_skip_examples") + P("包括名称") + O("包括名称", "instruct_names_behavior", { none: "永不", force: "群聊和历史用户设定", always: "总是" }) + S("绑定到上下文模板", "instruct_bind_to_context") + S("从模型自带模板读取", "instruct_derived")) + group("格式指引序列", "s", [["故事字符串前缀", "story_string_prefix"], ["故事字符串后缀", "story_string_suffix"], ["用户消息前缀", "input_sequence"], ["用户消息后缀", "input_suffix"], ["助手消息前缀", "output_sequence"], ["助手消息后缀", "output_suffix"], ["系统消息前缀", "system_sequence"], ["系统消息后缀", "system_suffix"]].map((x) => pt(x[0], "instruct_" + x[1])).join("") + S("系统与用户相同", "instruct_system_same_as_user") + [["首条助手前缀", "first_output_sequence"], ["末条助手前缀", "last_output_sequence"], ["首条用户前缀", "first_input_sequence"], ["末条用户前缀", "last_input_sequence"], ["系统指令前缀", "last_system_sequence"], ["停止序列", "stop_sequence"], ["用户填充消息", "user_alignment_message"]].map((x) => pt(x[0], "instruct_" + x[1])).join("")) + group("系统提示词", "y", S("启用", "sysprompt_enabled") + model("sysprompt", "sysprompt_select") + pt("提示词内容", "sysprompt_content", "") + pt("历史后置指令", "sysprompt_post_history", "")) + group("分词器", "t", P("分词器") + O("分词器", "tokenizer", { 99: "自动选择（推荐）", 0: "不用，只估算" }) + P("Token 填充") + N("Token 填充", "token_padding") + S("将模型与模板绑定", "bind_model_templates")) + `<div class="tw"><span ${B} data-a="master" data-k="import">全局导入</span><span ${B} data-a="master" data-k="export">全局导出</span></div>`;
    }
  ];
  function fit() {
    for (const e of p.$$(".fd textarea")) {
      const nl = (e.value.match(/\n/g) || []).length;
      e.nextElementSibling.textContent = nl ? nl + " 个换行" : "";
    }
    for (const e of p.$$(".fd textarea")) {
      e.style.height = "15px";
      const h = e.scrollHeight;
      e.style.height = Math.min(h, 150) + "px";
      e.style.margin = h > 16 ? "12px 0" : "0";
    }
    for (const e of p.$$(".tx")) tall(e);
    $(".hd span").classList.toggle("on", fmt.changed());
  }
  function tall(e) {
    const y = e.classList.contains("s") ? 38 : 58;
    e.style.height = y + "px";
    const h = e.scrollHeight;
    if (h > y) e.style.height = Math.min(h, 240) + "px";
  }
  function draw(fresh) {
    const y = fresh === 1 ? 0 : bd.scrollTop, x = $(".cs")?.scrollLeft;
    p.$$(".sg span").forEach((e, i) => {
      e.classList.toggle("on", i === tab);
      e.setAttribute("aria-pressed", i === tab);
    });
    $(".sg i").style.transform = `translateX(${tab * 100}%)`;
    $(".hd span").style.visibility = tab ? "hidden" : "";
    pg.className = "pg";
    pg.innerHTML = VIEW[tab]();
    if (fresh === 1) {
      void pg.offsetWidth;
      pg.className = "pg fresh";
    }
    fit();
    bd.scrollTop = y;
    const cs = $(".cs");
    if (cs) {
      if (x === void 0 || fresh === 2) {
        const on = cs.querySelector(".on");
        cs.scrollLeft = on ? on.offsetLeft - 110 : 0;
      } else cs.scrollLeft = x;
    }
  }
  const redraw = (f) => {
    const a = p.root.activeElement;
    if (f !== 1 && a?.matches("textarea,input")) fit();
    else draw(f);
  };
  const native = (sel, after) => {
    const b = document.querySelector(sel);
    if (!b) {
      toast("这个版本的酒馆没有这一项。", "warning");
      return;
    }
    b.click();
    fmt.settle(() => {
      after?.();
      if (!p.gone) draw(2);
    });
  };
  const set = () => {
    fmt.remember();
    tell();
  };
  p.actions({
    nop() {
    },
    back: () => p.close(),
    tab(t) {
      if (tab === +t.dataset.i) return;
      tab = +t.dataset.i;
      menu = "";
      draw(1);
    },
    save() {
      if (fmt.changed()) native('[data-preset-manager-update="reasoning"]');
    },
    presets() {
      choose = !choose;
      const e = $(".pb .p1");
      e.classList.toggle("o", choose);
      e.setAttribute("aria-expanded", choose);
      const f = $(".pb .fo");
      f.classList.toggle("o", choose);
      f.inert = !choose;
    },
    async use(t) {
      if (busy) return;
      busy = true;
      try {
        await presets.flush();
        await presets.select(t.dataset.v);
        choose = false;
      } finally {
        busy = false;
        draw(2);
        tell();
      }
    },
    follow() {
      fmt.setFollow(!fmt.following());
      draw();
      tell();
    },
    tpl(t) {
      fmt.setTemplate(t.dataset.v);
      set();
      draw();
    },
    menu(t) {
      const k = t.dataset.p;
      menu = menu === k ? "" : k;
      p.$$(".mn").forEach((e) => {
        const on = !!e.querySelector(`[data-p="${menu}"]`);
        e.classList.toggle("o", on);
        e.inert = !on;
      });
    },
    op(t) {
      const { k, p: api } = t.dataset;
      menu = "";
      native(`[data-preset-manager-${k}="${api}"]`);
    },
    sw(t) {
      const e = el(t.dataset.n);
      if (!e) return;
      e.click();
      t.classList.toggle("on", e.checked);
      t.setAttribute("aria-checked", e.checked);
      if (/instruct_|sysprompt_|context_|bind_/.test(t.dataset.n)) setTimeout(() => {
        if (page()) redraw();
      }, 120);
    },
    step(t) {
      count(Number($("#rz_max").value) + Number(t.dataset.v));
    },
    gp(t) {
      const k = t.dataset.k, on = !shown.delete(k) && !!shown.add(k), f = t.nextElementSibling;
      t.classList.toggle("o", on);
      t.setAttribute("aria-expanded", on);
      f.classList.toggle("o", on);
      f.inert = !on;
      if (on) f.querySelectorAll(".tx").forEach(tall);
    },
    master: (t) => native("#af_master_" + t.dataset.k)
  });
  const page = () => !p.gone;
  function count(n) {
    const e = $("#rz_max");
    n = Math.max(0, Math.min(999, Math.round(n) || 0));
    e.value = n;
    fmt.setPart("max_additions", n);
  }
  let typed;
  p.app.addEventListener("input", (e) => {
    const t = e.target, { r, n } = t.dataset;
    if (r) {
      fmt.setPart(r, t.value);
      fit();
      clearTimeout(typed);
      typed = setTimeout(set, 400);
    } else if (n && t.tagName !== "SELECT") {
      const x = el(n);
      x.value = t.value;
      x.dispatchEvent(new Event("input", { bubbles: true }));
      if (t.matches(".tx")) tall(t);
    }
  });
  p.app.addEventListener("change", (e) => {
    const t = e.target, n = t.dataset.n;
    if (t.id === "rz_max") {
      count(t.value);
      return;
    }
    if (!n) return;
    if (t.tagName === "SELECT") {
      fmt.put(el(n), t.value);
      setTimeout(() => {
        if (page()) draw();
      }, 150);
    } else el(n).dispatchEvent(new Event("change", { bubbles: true }));
  });
  const end = p.onClose;
  p.onClose = () => {
    p.gone = true;
    listeners.delete(redraw);
    if (typed) {
      clearTimeout(typed);
      fmt.remember();
    }
    end();
  };
  listeners.add(redraw);
  draw(1);
  return p;
}
