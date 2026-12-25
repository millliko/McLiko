import { ctx, toast } from "../core/st.js";
import { esc, h } from "../core/ui.js";
import * as bk from "../core/books.js";
import * as chats from "../core/chats.js";
const v = (d, s = 17, w) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24"${w ? ` style="stroke-width:${w}"` : ""} aria-hidden="true"><path d="${d}"/></svg>`;
const B = 'role="button" tabindex="0"';
const I = { x: "M6 6l12 12M18 6L6 18", talk: "M12 4c-5 0-8.500 3-8.500 7 0 2.400 1.200 4.300 3.200 5.600L6 20.500l4.300-2.600c6 .6 10.200-2.700 10.200-6.900 0-4-3.500-7-8.500-7z", pen: "M4 20l1-4L16.500 4.500a2.100 2.100 0 0 1 3 3L8 19zM14.500 6.500l3 3", mark: "M6.500 4h11v16L12 15.800 6.500 20z", dots: "M5 12h.01M12 12h.01M19 12h.01", go: "M9.500 6l6 6-6 6", back: "M15 5l-7 7 7 7", next: "M9 5l7 7-7 7", down: "M6 9.500l6 6 6-6" };
const ADV = ["personality", "scenario", "mes_example", "system_prompt", "post_history_instructions", "depth_prompt", "talkativeness", "creator", "creator_notes", "character_version", "tags"];
const ROLES = [["system", "系统"], ["user", "用户"], ["assistant", "助手"]];
const MORE = [["copy", "复制角色"], ["export", "导出"], ["rename", "重命名"], ["swap", "替换或更新"], ["image", "换图"], ["persona", "转为人设"], ["remove", "删除"], ["more", "返回"]];
const calm = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
const HI = 544;
export function card(o) {
  const { cards, p } = o;
  let el = null, C = null, key = "", was = null, now = null, tab = 0, gi = 0, asked = 0, wait = null, tokT = 0, saving = false, edit = false, hold = false, watch = null, opened = new Set();
  const $ = (s) => C?.querySelector(s), me = () => cards.find(key), dirty = () => !!was && cards.changed(was, tidy(now)).length > 0;
  const tidy = (n) => n && { ...n, alternate_greetings: n.alternate_greetings.filter((x, i) => x.trim() || i < was.alternate_greetings.length && was.alternate_greetings[i] === x) };
  const token = async (s) => {
    try {
      return await ctx().getTokenCountAsync(s);
    } catch {
      return 0;
    }
  };
  const size = (n) => n.toLocaleString("en-US") + " token";
  function place() {
    if (!C) return;
    const H = p.app.clientHeight, vv = window.visualViewport, safe2 = o.safe();
    const key2 = edit && vv && vv.height < window.innerHeight - 120, top = key2 ? Math.max(8, vv.offsetTop + 8) : Math.max(safe2 + 8, Math.round((H - HI) / 2)), tall = key2 ? vv.height - 16 - Math.max(0, safe2 - vv.offsetTop) : Math.min(HI, H - top - 10);
    C.style.top = (key2 ? Math.max(top, vv.offsetTop + 8, safe2 + 4) : top) + "px";
    C.style.height = Math.max(220, tall) + "px";
  }
  const vars = (node, r) => {
    const c = C.getBoundingClientRect();
    node.style.setProperty("--a", r.top - c.top + "px");
    node.style.setProperty("--b", c.right - r.right + "px");
    node.style.setProperty("--c", c.bottom - r.bottom + "px");
    node.style.setProperty("--e", r.left - c.left + "px");
  };
  async function open(k, from) {
    if (el) return;
    const c = cards.find(k);
    if (!c) return;
    key = k;
    was = now = null;
    edit = false;
    const seen = Number(c.date_last_chat) || 0, n = o.count(k)?.n, d = o.when(seen);
    el = h(`<div class="kd"><div class="ve" data-a="k-close"></div><div class="cd" role="dialog" aria-label="${esc(c.name)}"><div class="cv"><img alt="" src="${esc(cards.thumb(k))}"><img alt="" class="f0" src="${esc(cards.pic(k))}"></div><div class="cb"><div class="nm"><b></b><small></small></div><div class="go"><span class="p" ${B} data-a="k-go">${seen ? "继续聊天" : "开始聊天"}</span><span ${B} data-a="k-fresh">新对话</span></div><div class="ac"><div ${B} data-a="k-list"><u>${v(I.talk)}</u>聊天记录</div><div ${B} data-a="k-edit"><u>${v(I.pen)}</u>编辑</div><div ${B} data-a="k-fav"><u>${v(I.mark)}</u><span></span></div><div ${B} data-a="k-more"><u>${v(I.dots, 17, 2.6)}</u>更多</div></div><div class="ds" ${B} data-a="k-edit" aria-label="编辑描述"><h4>描述<em></em><u class="ar">${v(I.pen, 11)}</u></h4><p></p></div><div class="tw"><div ${B} data-a="k-greet"><b>开场白<em></em></b><small></small><u class="ar">${v(I.go, 11)}</u></div><div ${B} data-a="k-book"><b>世界书<em></em></b><small></small><u class="ar">${v(I.go, 11)}</u></div></div></div><u class="cx" ${B} data-a="k-close" aria-label="关闭">${v(I.x, 14)}</u><div class="mo" inert>${MORE.map((x) => `<div ${B} data-a="k-${x[0]}"${x[0] === "more" ? ' class="bk"' : x[0] === "remove" ? ' class="rm"' : ""}>${x[1]}</div>`).join("")}</div><div class="el" inert><div class="hd"><u ${B} data-a="k-back" aria-label="返回名片">${v(I.back, 16)}</u><b></b><span ${B} data-a="k-save">保存</span></div><div class="tb"></div><div class="bx"></div></div></div></div>`);
    C = el.querySelector(".cd");
    o.home().append(el);
    place();
    vars(C, from.getBoundingClientRect());
    const big = $(".f0");
    big.decode?.().then(() => big.classList.add("ok")).catch(() => {
    });
    for (const i of el.querySelectorAll(".cv img")) i.onerror = () => {
      i.style.visibility = "hidden";
    };
    head();
    void C.offsetWidth;
    el.classList.add("op1");
    window.visualViewport?.addEventListener("resize", place);
    window.visualViewport?.addEventListener("scroll", place);
    window.addEventListener("resize", place);
    if (seen && n === void 0) o.names("char:" + k).then((x) => {
      if (el && key === k) num(x.size);
    }).catch(() => {
    });
    load();
    bk.ready().then(books).catch(() => {
    });
    function num(x) {
      const s = $(".nm small");
      if (s) s.textContent = `${x} 段对话　最近 ${d}`;
    }
    $(".nm small").textContent = !seen ? "还没聊过" : n === void 0 ? `最近 ${d}` : `${n} 段对话　最近 ${d}`;
  }
  function head() {
    const c = me();
    if (!c || !C) return;
    $(".nm b").textContent = c.name;
    $(".hd b").textContent = c.name;
    const f = $("[data-a=k-fav]"), on = cards.isFav(c);
    f.classList.toggle("on", on);
    f.setAttribute("aria-pressed", on);
    f.querySelector("span").textContent = on ? "已收藏" : "收藏";
  }
  function load() {
    const my = ++asked, k = key;
    $(".ds p").textContent = "正在读取";
    return wait = cards.read(k).then((x) => {
      if (my !== asked || !C) return;
      was = x.now;
      now = structuredClone(was);
      face();
    }, (e) => {
      console.error("[McLiko]", e);
      if (my === asked && C) $(".ds p").textContent = "没有读到这张卡，关掉再点一次试试";
    });
  }
  async function face() {
    if (!C || !was) return;
    const my = asked, c = me(), g = [was.first_mes, ...was.alternate_greetings].filter((x) => x.trim());
    $(".ds p").textContent = was.description.trim().slice(0, 600) || "还没有写描述";
    const a = C.querySelectorAll(".tw em"), b = C.querySelectorAll(".tw small");
    a[0].textContent = g.length ? g.length + " 个" : "";
    b[0].textContent = g[0]?.replace(/<[^>]*>/g, " ").replace(/[*_`#]/g, "").replace(/{{char}}/gi, c?.name || "").replace(/{{user}}/gi, ctx().name1).replace(/\s+/g, " ").trim().slice(0, 60) || "还没有写";
    const n = await token(was.description);
    if (my === asked && C) $(".ds em").textContent = size(n);
  }
  const bound = () => {
    const m = me()?.data?.extensions?.world;
    return [...new Set([m, ...bk.extras(key)].filter(Boolean))];
  };
  function books() {
    if (!C) return;
    const a = bound();
    C.querySelectorAll(".tw em")[1].textContent = a.length ? a.length + " 本" : "";
    C.querySelectorAll(".tw small")[1].textContent = a.join("、") || "未绑定";
  }
  const text = (k, s) => `<textarea data-k="${k}" aria-label="${cards.LABEL[k] || "开场白"}" spellcheck="false" autocapitalize="off">
${esc(s)}</textarea>`;
  const greet = (i) => i ? now.alternate_greetings[i - 1] : now.first_mes;
  const brief = (k) => {
    const x = now[k];
    if (k === "talkativeness") return Math.round(x * 100) + "%";
    const s = k === "depth_prompt" ? x.prompt : k === "tags" ? x.join("、") : x;
    return s.replace(/\s+/g, " ").trim().slice(0, 40) || "未填写";
  };
  function field(k) {
    if (k === "depth_prompt") {
      const d = now[k];
      return text(k, d.prompt) + `<div class="mr"><label>深度<input type="number" inputmode="numeric" min="0" max="999" data-k="depth" value="${d.depth}"></label><label>身份<select data-k="role">${ROLES.map(([a, b]) => `<option value="${a}"${a === d.role ? " selected" : ""}>${b}</option>`).join("")}</select>${v(I.down, 11)}</label></div>`;
    }
    if (k === "talkativeness") return `<div class="rg"><i>少</i><input type="range" min="0" max="1" step="0.05" data-k="talkativeness" value="${now[k]}" aria-label="发言频率"><i>多</i></div>`;
    return text(k, k === "tags" ? now.tags.join("、") : now[k]);
  }
  function paint() {
    $(".tb").innerHTML = ["描述", "开场白", "高级"].map((x, i) => `<span ${B} data-a="k-tab" data-i="${i}" class="${i === tab ? "on" : ""}">${x}</span>`).join("") + "<em></em>";
    $(".bx").innerHTML = `<div class="fd${tab === 2 ? " ro" : ""}">` + [
      () => text("description", now.description),
      () => text("greet", greet(gi)) + `<div class="bt"><u ${B} aria-label="上一个" data-a="k-turn" data-i="-1">${v(I.back, 13)}</u><b>${gi + 1} / ${now.alternate_greetings.length + 1}</b><u ${B} aria-label="下一个" data-a="k-turn" data-i="1">${v(I.next, 13)}</u>${gi ? `<span ${B} data-a="k-drop">删除</span>` : ""}<span ${B} data-a="k-new">新增</span></div>`,
      () => ADV.map((k) => `<div class="ln${opened.has(k) ? " o" : ""}" ${B} data-a="k-line" data-f="${k}" aria-expanded="${opened.has(k)}">${cards.LABEL[k]}<small>${esc(brief(k))}</small>${v(I.down, 12)}</div><div class="fo${opened.has(k) ? " o" : ""}"${opened.has(k) ? "" : " inert"}><div>${field(k)}</div></div>`).join("")
    ][tab]() + "</div>";
    tok();
    state();
  }
  const state = () => {
    const on = dirty() && !saving;
    el?.classList.toggle("ch", on);
    $("[data-a=k-save]")?.setAttribute("aria-disabled", !on);
  };
  function tok() {
    clearTimeout(tokT);
    if (tab === 2) return;
    const e = $(".tb em");
    tokT = setTimeout(async () => {
      if (!now) return;
      const n = await token(tab ? greet(gi) : now.description);
      if (e?.isConnected) e.textContent = size(n);
    }, 260);
  }
  async function start(t, from) {
    if (!now) await wait;
    if (!now || !C) {
      if (C) toast("这张卡没有读到，先不能编辑。", "warning");
      return;
    }
    tab = t;
    gi = 0;
    opened = new Set();
    if (!dirty()) now = structuredClone(was);
    paint();
    vars($(".el"), from.getBoundingClientRect());
    void C.offsetWidth;
    edit = true;
    el.classList.add("op");
    $(".el").inert = false;
    $(".cb").inert = true;
  }
  function leave() {
    edit = false;
    el.classList.remove("op");
    $(".el").inert = true;
    $(".cb").inert = false;
    p.root.activeElement?.blur?.();
    place();
    face();
  }
  async function save(force) {
    if (saving || !dirty()) return !dirty();
    saving = true;
    state();
    const b = $("[data-a=k-save]");
    b.textContent = "正在保存";
    const to = tidy(structuredClone(now));
    try {
      const r = await cards.store(key, was, to, force);
      was = r.now;
      const late = Object.keys(cards.LABEL).filter((k) => JSON.stringify(tidy(now)[k]) !== JSON.stringify(to[k])), keep = now;
      now = structuredClone(was);
      for (const k of late) now[k] = keep[k];
      o.forget(key);
      toast("保存好了。", "success");
      if (gi > now.alternate_greetings.length) gi = now.alternate_greetings.length;
      if (C && tab === 1 && !late.length) paint();
      return true;
    } catch (e) {
      if (e.keys) {
        saving = false;
        const ok = await p.ask("别处也改过了", `打开编辑以后，「${e.keys.map((k) => cards.LABEL[k]).join("、")}」在别处也改过。用这里写的盖过去吗？`, "用这里的", "先不存");
        return ok ? save(true) : false;
      }
      console.error("[McLiko]", e);
      toast((e instanceof cards.Oops ? e.message : "没有存上。") + "写的字还在，可以再试一次。", "error");
      return false;
    } finally {
      saving = false;
      if (C) {
        b.textContent = "保存";
        state();
      }
    }
  }
  function safe() {
    if (!dirty()) return Promise.resolve(true);
    return new Promise((res) => {
      const end = (x) => {
        p.hideSheet(true);
        res(x);
      };
      p.sheet("还没有保存", '<p class="note">改过的内容还没有保存。</p><div class="btns"><button class="soft" data-a="n">不保存</button><button class="black" data-a="y">保存</button></div>', { n: () => {
        now = structuredClone(was);
        state();
        end(true);
      }, y: async () => {
        p.hideSheet(true);
        res(await save());
      } }, () => res(false));
    });
  }
  async function close() {
    if (!el || saving || !await safe()) return false;
    if (!el) return true;
    const e = el;
    asked++;
    el = C = null;
    was = now = null;
    edit = false;
    clearTimeout(tokT);
    watch?.disconnect();
    watch = null;
    p.root.activeElement?.blur?.();
    window.visualViewport?.removeEventListener("resize", place);
    window.visualViewport?.removeEventListener("scroll", place);
    window.removeEventListener("resize", place);
    e.classList.remove("op1", "op");
    e.inert = true;
    setTimeout(() => e.remove(), calm() ? 0 : 760);
    return true;
  }
  function input(e) {
    const x = e.target, k = x.dataset.k;
    if (!now || !k) return;
    if (k === "greet") {
      if (gi) now.alternate_greetings[gi - 1] = x.value;
      else now.first_mes = x.value;
    } else if (k === "depth_prompt") now.depth_prompt.prompt = x.value;
    else if (k === "depth") {
      const n = parseInt(x.value, 10);
      if (n >= 0) now.depth_prompt.depth = n;
    } else if (k === "role") now.depth_prompt.role = x.value;
    else if (k === "talkativeness") now[k] = Number(x.value);
    else if (k === "tags") now.tags = x.value.split(/[、,，\n]/).map((s) => s.trim()).filter(Boolean);
    else now[k] = x.value;
    const l = x.closest(".fo")?.previousElementSibling;
    if (l) l.querySelector("small").textContent = brief(l.dataset.f);
    tok();
    state();
  }
  for (const n of ["input", "change"]) o.home().addEventListener(n, input);
  const more = (on) => {
    const m = $(".mo");
    if (m) {
      m.classList.toggle("o", on);
      m.inert = !on;
    }
  };
  const file = (accept, fn) => {
    const f = document.createElement("input");
    f.type = "file";
    f.accept = accept;
    f.onchange = () => {
      if (f.files[0]) fn(f.files[0]).catch(fail);
    };
    f.click();
  };
  const fail = (e) => {
    console.error("[McLiko]", e);
    toast(e instanceof cards.Oops || e instanceof bk.Oops ? e.message : "这一步没有成功，原来的内容没有动。", "error");
  };
  const tryit = async (fn) => {
    try {
      return await fn();
    } catch (e) {
      fail(e);
    }
  };
  function again() {
    if (!C) return;
    const k = key, a = C.querySelectorAll(".cv img");
    a.forEach((i) => {
      i.style.visibility = "";
    });
    a[0].src = cards.thumb(k);
    a[1].src = cards.pic(k);
    head();
    books();
    load();
    o.touch();
  }
  const name = me;
  function bindSheet() {
    const L = bk.names().slice().sort(cards.byName), row = (q) => L.filter((n) => n.toLowerCase().includes(q)).slice(0, 200).map((n) => `<button class="ln" data-a="b" data-n="${esc(n)}"><span class="cut">${esc(n)}</span></button>`).join("") || '<p class="note">没有找到世界书</p>';
    const s = p.sheet("绑定世界书", `<div class="ln"><input type="search" placeholder="搜索世界书" aria-label="搜索世界书" style="text-align:left;text-align-last:left"></div><div class="r">${row("")}</div>`, { b: async (t) => {
      p.hideSheet();
      await tryit(async () => {
        await bk.run(() => bk.bindMain(key, t.dataset.n));
        books();
        o.touch();
        toast("绑好了。", "success");
      });
    } });
    s.querySelector("input").addEventListener("input", (e) => {
      s.querySelector(".r").innerHTML = row(e.target.value.trim().toLowerCase());
    });
  }
  const go = async (f, fresh) => {
    const k = "char:" + key;
    if (!o.stuck?.(k, f, fresh) && await close()) await o.enter(k, f, fresh);
  };
  const steps = {
    "k-close": close,
    "k-go": () => go(),
    "k-fresh": () => go(null, true),
    "k-edit": () => start(0, $(".ds")),
    "k-greet": (t) => start(1, t),
    async "k-back"() {
      if (!saving && await safe()) leave();
    },
    "k-save": () => save(),
    "k-tab": (t) => {
      tab = +t.dataset.i;
      paint();
    },
    "k-turn": (t) => {
      const n = now.alternate_greetings.length + 1;
      gi = (gi + +t.dataset.i + n) % n;
      paint();
    },
    "k-new": () => {
      now.alternate_greetings.push("");
      gi = now.alternate_greetings.length;
      paint();
      $(".bx textarea").focus();
    },
    async "k-drop"() {
      if (greet(gi).trim() && !await p.ask("删除这个开场白", `要删掉第 ${gi + 1} 个开场白吗？点「保存」以后才会真的删掉。`, "删除")) return;
      if (!C) return;
      now.alternate_greetings.splice(gi - 1, 1);
      gi--;
      paint();
    },
    "k-line": (t) => {
      const k = t.dataset.f, on = !t.classList.contains("o"), f = t.nextElementSibling;
      t.classList.toggle("o", on);
      t.setAttribute("aria-expanded", on);
      f.classList.toggle("o", on);
      f.inert = !on;
      on ? opened.add(k) : opened.delete(k);
      if (on) setTimeout(() => f.isConnected && f.scrollIntoView({ block: "nearest", behavior: calm() ? "auto" : "smooth" }), 520);
    },
    async "k-fav"(t) {
      if (t.dataset.w) return;
      t.dataset.w = 1;
      const on = !cards.isFav(me());
      try {
        await cards.setFav(key, on);
      } catch (e) {
        fail(e);
      } finally {
        delete t.dataset.w;
        head();
        o.touch();
      }
    },
    async "k-list"() {
      const k = "char:" + key, name2 = me().name;
      p.sheet("聊天记录", '<p class="note">正在读取</p>', {});
      const a = await chats.list(k).catch(() => null);
      if (!C || !p.layer) return;
      p.sheet("聊天记录", a?.length ? a.map((f) => `<button class="ln" data-a="f" data-f="${esc(f.file)}"><span class="two"><span class="cut">${esc(f.file)}</span><small>${f.count ? `第${f.count - 1}話` : "空白"}　${esc(chats.date(f.at))}</small></span></button>`).join("") : `<p class="note">${a ? `还没有和 ${esc(name2)} 聊过。` : "没有读到，关掉再点一次试试。"}</p>`, { f: (t) => {
        p.hideSheet();
        return go(t.dataset.f);
      } });
    },
    "k-book"() {
      const a = bound(), w = o.world(), n = a.find(bk.has);
      if (!a.length || !n) {
        bindSheet();
        return;
      }
      if (!w) {
        o.native("world");
        return;
      }
      return Promise.resolve(w.open(n)).then(() => {
        const host = document.querySelector(".mcl-host[data-page=world]");
        if (!host) return;
        watch?.disconnect();
        watch = new MutationObserver(() => {
          if (!host.isConnected) {
            watch?.disconnect();
            watch = null;
            books();
          }
        });
        watch.observe(document.body, { childList: true });
      });
    },
    "k-more": () => more(!$(".mo").classList.contains("o")),
    async "k-copy"() {
      const c = name();
      if (!await p.ask("复制角色", `会多出一张和「${c.name}」一样的卡，聊天记录不复制。`, "复制")) return;
      await tryit(async () => {
        await o.change(() => cards.duplicate(key));
        toast("复制好了。", "success");
        more(false);
        o.touch();
      });
    },
    "k-export": () => {
      p.sheet("导出", [["png", "图片卡（PNG）"], ["json", "文字卡（JSON）"]].map((x) => `<button class="ln" data-a="f" data-f="${x[0]}">${x[1]}</button>`).join(""), { f: (t) => {
        p.hideSheet();
        return tryit(() => cards.exportCard(key, t.dataset.f));
      } });
    },
    "k-rename"() {
      const c = name(), s = p.sheet("重命名", `<div class="ln"><input aria-label="新名字" enterkeyhint="done" autocomplete="off" style="text-align:left;text-align-last:left"></div><div class="btns"><button class="black" data-a="y">改名</button></div>`, { y: async () => {
        const n = s.querySelector("input").value.trim();
        if (!n || n === c.name) {
          p.hideSheet();
          return;
        }
        p.hideSheet();
        await tryit(async () => {
          hold = true;
          let to;
          try {
            to = await o.change(() => cards.rename(key, n));
            if (to) {
              o.forget(key);
              key = to;
            }
          } finally {
            hold = false;
          }
          if (!to) return;
          more(false);
          toast("名字改好了。", "success");
          again();
        });
      } });
      const i = s.querySelector("input");
      i.value = c.name;
      i.focus();
    },
    "k-swap"() {
      p.sheet("替换或更新", `<p class="note">用新的卡换掉「${esc(name().name)}」。聊天记录、群聊里的位置都留着，这张卡上自己改过的内容会没有。想留底就先导出一份。</p><button class="ln" data-a="f">从文件</button><button class="ln" data-a="u">从链接</button>`, {
        f: () => {
          p.hideSheet();
          file(".json,.png,.yaml,.yml,.charx,.byaf", (x) => swap(x));
        },
        u: async () => {
          p.hideSheet();
          const c = ctx(), u = await c.callGenericPopup?.("角色卡的链接", c.POPUP_TYPE.INPUT, "");
          if (u) await tryit(() => swap(String(u).trim()));
        }
      });
    },
    "k-image": () => file("image/*", async (x) => {
      if (await cards.setPic(key, x)) {
        toast("图换好了。", "success");
        more(false);
        again();
      }
    }),
    async "k-persona"() {
      await tryit(async () => {
        if (await cards.toPersona(key)) more(false);
      });
    },
    async "k-remove"() {
      const c = name(), k = key, n = Number(c.date_last_chat) ? (await o.names("char:" + k).catch(() => new Set())).size : 0;
      let all = false;
      p.sheet("删除角色", `<p class="note">会删掉「${esc(c.name)}」这张角色卡，${n ? `聊天记录有 ${n} 段，默认留着` : "没有聊天记录"}。删掉以后找不回来。${bound().length ? "绑着的世界书不会删。" : ""}</p>${n ? `<button class="ln" data-a="t" role="switch" aria-checked="false"><span>连同 ${n} 段聊天记录一起删</span><span class="sw" aria-checked="false" style="display:flex;align-items:center"><i></i></span></button>` : ""}<div class="btns"><button class="soft" data-a="n">取消</button><button class="black" data-a="y">删除</button></div>`, {
        n: () => p.hideSheet(),
        t: (t) => {
          all = !all;
          t.setAttribute("aria-checked", all);
          t.querySelector(".sw").setAttribute("aria-checked", all);
        },
        y: async () => {
          p.hideSheet();
          await tryit(async () => {
            const ok = await o.change(async () => {
              await cards.remove(k, all);
              return true;
            });
            if (!ok) return;
            now = was;
            toast("删掉了。", "success");
            await close();
            o.touch();
          });
        }
      });
    }
  };
  async function swap(x) {
    let ok;
    hold = true;
    try {
      ok = await o.change(async () => [await cards.replace(key, x)]);
    } finally {
      hold = false;
    }
    if (!ok) return;
    o.forget(key);
    toast(ok[0] ? "换好了。" : "卡的内容没有变化。", ok[0] ? "success" : "info");
    more(false);
    again();
  }
  return {
    open,
    steps,
    sync: () => {
      if (hold) return;
      if (el && !me()) {
        now = was;
        close();
      } else {
        head();
        books();
      }
    },
    busy: () => dirty(),
    isOpen: () => !!el,
    back() {
      if (!el) return false;
      if (edit) steps["k-back"]();
      else if ($(".mo").classList.contains("o")) more(false);
      else close();
      return true;
    }
  };
}
