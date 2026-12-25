import { settings, toast, generating } from "../core/st.js";
import { esc } from "../core/ui.js";
import { slideIn, openBar } from "../core/page.js";
import { openStage, closeStage } from "../core/stage.js";
import * as ext from "../core/extensions.js";
import * as presets from "../core/presets.js";
import * as sites from "../core/stations.js";
import * as fmt from "../core/formats.js";
import * as lore from "../core/lore.js";
import * as rx from "../core/regex.js";
import { v, B, first } from "./side.js";
const SLIDERS = "M4 8h8.5M17.5 8H20M4 16h2M11 16h9M17.5 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0M11 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0";
const RAIL = [["设置", SLIDERS], ["扩展", "M9 5.5a2.5 2.5 0 0 1 5 0V7h4v4h1.5a2.5 2.5 0 0 1 0 5H18v4H5v-4.5h1a2.2 2.2 0 0 0 0-4.5H5V7h4z"], ["内置", "M6.3 4.500h2.400a1.800 1.800 0 0 1 1.800 1.800v2.400a1.800 1.800 0 0 1-1.800 1.800H6.300a1.800 1.800 0 0 1-1.800-1.800V6.300a1.800 1.800 0 0 1 1.800-1.800zM15.300 4.500h2.400a1.800 1.800 0 0 1 1.800 1.800v2.400a1.800 1.800 0 0 1-1.800 1.800h-2.400a1.800 1.800 0 0 1-1.800-1.800V6.300a1.800 1.800 0 0 1 1.800-1.800zM6.300 13.500h2.400a1.800 1.800 0 0 1 1.800 1.800v2.400a1.800 1.800 0 0 1-1.800 1.800H6.300a1.800 1.800 0 0 1-1.800-1.800v-2.400a1.800 1.800 0 0 1 1.800-1.800zM15.300 13.500h2.400a1.800 1.800 0 0 1 1.800 1.800v2.400a1.800 1.800 0 0 1-1.800 1.800h-2.400a1.800 1.800 0 0 1-1.800-1.800v-2.400a1.800 1.800 0 0 1 1.800-1.800z"], ["管理", "M4.5 7h9M4.5 12h9M4.5 17h9M17.5 7h2M17.5 12h2M17.5 17h2"]];
const PAGES = [["预设", SLIDERS], ["API", "M9 4v4M15 4v4M6 8h12v3.5a6 6 0 0 1-12 0zM12 17.5V21"], ["世界书", "M12 6.5C10 5.2 7 5 3.5 5v13c3.500 0 6.500.2 8.500 1.500 2-1.300 5-1.500 8.500-1.500V5C17 5 14 5.200 12 6.500zM12 6.500v13"], ["正则", "M7 5c-2.700 4-2.700 10 0 14M17 5c2.700 4 2.700 10 0 14M12.800 8v6M10.200 9.500l5.200 3M15.400 9.500l-5.200 3M9.500 17h.01"], ["高级格式化", "M5 19l7-14 7 14M7.500 14h9"]];
const GO = v("M9.5 6l6 6-6 6", 10), MAG = v("M17 11a6 6 0 1 1-12 0 6 6 0 0 1 12 0M16 16l4 4", 12);
export function discover({ scope, app, native, page }) {
  let node = null, data = null, regex = null, tab = 0, q = "", open = "", stale = false, vals = ["", "", "", "", ""];
  const busy = new Set(), $ = (s) => node?.querySelector(s), pa = () => $(".pa.o");
  const news = () => data.news.map((e) => `<div class="bx r"><div><b>${esc(e.name)}${/[\x21-\x7e]$/.test(e.name) ? " " : ""}有新版本</b><div class="s">${e.own && settings().update.next?.version ? `${esc(e.version)} → ${esc(settings().update.next.version)}` : esc(e.version)}</div></div><span class="wb sp${busy.has(e.id) ? " w" : ""}" ${B} data-a="d-up" data-id="${esc(e.id)}">${busy.has(e.id) ? "更新中" : "更新"}</span></div>`).join("");
  const line = (e, more, cls = "", act = "") => `<div class="e${cls}"${act}><u>${first(e.name)}</u><div><b>${esc(e.name)}</b><em>${[e.author, e.version].filter(Boolean).map(esc).join("　")}</em></div>${more}</div>`;
  function row(e) {
    const o = open === e.id, act = ` ${B} data-a="d-open" data-id="${esc(e.id)}" aria-expanded="${o}"`;
    return `<section>${line(e, `<i class="sw${e.on ? " on" : ""}" role="switch" tabindex="0" aria-checked="${e.on}" aria-label="${esc(e.name)}" data-a="d-sw" data-id="${esc(e.id)}"></i>`, e.on ? "" : " f", e.third ? act : "")}${e.third ? `<div class="fo${o ? " o" : ""}"><div><div><span ${B} data-a="d-up" data-id="${esc(e.id)}">${busy.has(e.id) ? "更新中" : "更新"}</span><span ${B} data-a="d-del" data-id="${esc(e.id)}">删除</span></div></div></div>` : ""}</section>`;
  }
  const VIEW = [
    () => PAGES.map(([t, d], i) => `<div class="e en" ${B} data-a="d-page" data-i="${i}"><u>${v(d, 15)}</u><div><b>${t}</b><em>${esc(vals[i])}</em></div>${GO}</div>`).join(""),
    () => data ? news() + (data.third.map((e) => line(e, GO, "", ` ${B} data-a="d-set" data-k="${e.key}"`)).join("") || '<div class="no">没有扩展</div>') : "",
    () => data ? `<div class="gg">${data.inner.map((e) => `<div class="${e.on ? "" : "f"}"${e.el ? ` ${B} data-a="d-set" data-k="${esc(e.key)}"` : ""}><span>${esc(e.name)}</span></div>`).join("")}</div>` : "",
    () => {
      if (!data) return "";
      const hit = data.list.filter((e) => e.name.toLowerCase().includes(q)), a = hit.filter((e) => e.third), b = hit.filter((e) => !e.third);
      return (q ? "" : news()) + a.map(row).join("") + (b.length ? `<div class="t m"><b>酒馆内置</b><small>${b.length}</small></div>${b.map(row).join("")}` : "") + (hit.length ? "" : '<div class="no">没有找到</div>') + `<div class="t m"><span class="na" ${B} data-a="d-native">原版管理</span></div>`;
    }
  ];
  const count = [() => "", () => data?.third.length ?? "", () => data?.inner.length ?? "", () => data?.list.length ?? ""];
  function paint(i = tab) {
    const l = $(`.pa[data-w="${i}"] .li0`);
    if (!l) return;
    l.innerHTML = VIEW[i]();
    const n = $(`.pa[data-w="${i}"] .t small`);
    if (n) n.textContent = count[i]();
  }
  const all = () => {
    for (let i = 0; i < 4; i++) paint(i);
  };
  async function read() {
    const n = node;
    ext.read().then((d) => {
      if (n === node) {
        data = d;
        all();
      }
    }).catch((e) => {
      console.error("[McLiko]", e);
      toast("扩展名单没有读到。", "warning");
    });
    const put = (i, f) => Promise.resolve().then(f).then((x) => {
      if (n !== node || vals[i] === x) return;
      vals[i] = x || "";
      const e = $(`[data-a=d-page][data-i="${i}"] em`);
      if (e) e.textContent = vals[i];
    }).catch((e) => console.warn("[McLiko]", e));
    put(0, () => presets.current());
    put(1, async () => {
      await sites.ready();
      return sites.online() ? [sites.liveHost(), sites.nick(sites.model())].filter(Boolean).join("　") : "未连接";
    });
    put(2, async () => {
      await lore.ready();
      return `全局 ${lore.active().length}　共 ${lore.names().length} 本`;
    });
    put(3, async () => await rx.ready() ? `已开 ${rx.list(0).filter((x) => !x.disabled).length}` : "");
    put(4, async () => {
      await fmt.ready();
      return fmt.live().name;
    });
  }
  const again = () => {
    if (node) read();
  };
  ext.watch(scope, again);
  const find = (id) => data?.list.find((e) => e.id === id);
  const stage = (o, title) => {
    if (!openStage({ drawer: "#extensions-settings-button", title, only: o, light: true, onClose: again })) native("ext", again);
  };
  async function openRegex() {
    if (regex) return;
    regex = {};
    try {
      regex = await (await import("./regex.js")).open({ native: () => {
        const b = document.getElementById("regex_container");
        b ? stage({ el: b, box: b }, "正则") : native("ext", again);
      }, onClose: () => {
        regex = null;
        again();
      } });
    } catch (e) {
      regex = null;
      throw e;
    }
    if (scope.closed) regex?.close();
  }
  scope.add(() => {
    regex?.close?.();
    closeStage(true);
  });
  const to = (id, k) => () => app.api(id)?.open ? app.api(id).open() : native(k, again);
  const WAY = [to("preset", "preset"), to("api", "api"), to("world", "world"), openRegex, () => app.api("api")?.openFormat ? app.api("api").openFormat() : native("format", again)];
  async function leave() {
    if (!stale) return true;
    if (generating()) {
      toast("正在生成，等它结束再离开。", "warning");
      return false;
    }
    stale = false;
    toast("正在刷新酒馆。");
    await ext.reload();
    return false;
  }
  function turn(i) {
    tab = i;
    node.querySelectorAll(".pa").forEach((x) => x.classList.toggle("o", +x.dataset.w === i));
    node.querySelectorAll(".ra>div").forEach((x) => {
      const on = +x.dataset.i === i;
      x.classList.toggle("on", on);
      x.setAttribute("aria-pressed", on);
    });
    $(".bl").style.transform = `translateY(${i * 58}px)`;
    pop(false);
    if (i === 3) ext.check().catch((e) => console.warn("[McLiko]", e));
  }
  function pop(on) {
    $(".po")?.classList.toggle("o", on);
    $(".ve")?.classList.toggle("o", on);
  }
  async function update(id) {
    if (busy.has(id)) return;
    busy.add(id);
    all();
    try {
      const r = await ext.update(id), e = find(id);
      toast(r === "new" ? `${e?.name || ""} 已更新，刷新酒馆后生效。` : `${e?.name || ""} 已经是最新的。`, "success");
    } catch (e) {
      console.error("[McLiko]", e);
      toast("没有更新成功，原来的还在。", "error");
    } finally {
      busy.delete(id);
      again();
      all();
    }
  }
  return {
    show(n) {
      node = n;
      q = "";
      open = "";
      const HEAD = [["设置", ""], ["扩展", ""], ["酒馆内置", ""], ["管理", `<span ${B} data-a="d-all">全部更新</span><span class="p" ${B} data-a="d-install">安装</span>`]];
      n.innerHTML = `<div class="t0"><b>みつける</b><small>发现</small></div><div class="d7" lang="zh-CN">${HEAD.map(([t, m], i) => `<div class="pa w${i === tab ? " o" : ""}" data-w="${i}"><div class="t"><b>${t}</b><small></small>${m}</div>${i === 3 ? `<label class="sr">${MAG}<input placeholder="搜索扩展" aria-label="搜索扩展" autocapitalize="off" autocorrect="off"></label>` : ""}<div class="li0"></div></div>`).join("")}<div class="ra"><i class="bl"></i>${RAIL.map(([t, d], i) => `<div ${B} data-a="d-go" data-i="${i}">${v(d, 17)}${t}</div>`).join("")}</div><div class="ve" data-a="d-off"></div><div class="po"><div class="sr"><input placeholder="Git 链接" aria-label="Git 链接" type="url" autocapitalize="off" autocorrect="off" spellcheck="false"></div><div class="bt"><span ${B} data-a="d-off">取消</span><span class="k" ${B} data-a="d-put">安装</span></div></div></div>`;
      n.querySelector(".pa .sr input").addEventListener("input", (e) => {
        q = e.target.value.trim().toLowerCase();
        paint(3);
      });
      turn(tab);
      all();
      read();
    },
    hide() {
      node = null;
    },
    leave,
    order: () => node ? [[$(".t0"), 0.34], ...[...node.querySelectorAll(".ra>div")].reverse().map((e, i) => [e, 0.05 + i * 0.04]), [$(".bl"), 0.1], [pa(), 0.1]] : [],
    again,
    acts: {
      async "d-go"(t) {
        const i = +t.dataset.i;
        if (i === tab || tab === 3 && !await leave()) return;
        turn(i);
      },
      async "d-page"(t) {
        slideIn();
        await WAY[+t.dataset.i]();
      },
      "d-set"(t) {
        const e = [...data.third, ...data.inner].find((x) => x.key === t.dataset.k);
        if (e?.bar?.isConnected) openBar(e.bar, e.name, again);
        else if (e?.el?.isConnected) stage({ el: e.el, box: e.box }, e.name);
      },
      "d-open"(t) {
        const id = t.dataset.id;
        open = open === id ? "" : id;
        for (const s of node.querySelectorAll('.pa[data-w="3"] section')) {
          const h = s.querySelector("[data-a=d-open]"), on = h?.dataset.id === open;
          h?.setAttribute("aria-expanded", on);
          s.querySelector(".fo")?.classList.toggle("o", on);
        }
      },
      async "d-sw"(t) {
        const e = find(t.dataset.id);
        if (!e || busy.has(e.id)) return;
        busy.add(e.id);
        try {
          await ext.toggle(e.id, !e.on);
          e.on = !e.on;
          stale = true;
          t.classList.toggle("on", e.on);
          t.setAttribute("aria-checked", e.on);
          t.closest(".e").classList.toggle("f", !e.on);
        } finally {
          busy.delete(e.id);
        }
      },
      async "d-up"(t) {
        if (find(t.dataset.id)?.own) {
          await (await import("./update.js")).open({ onChange: again });
          return;
        }
        await update(t.dataset.id);
      },
      async "d-all"() {
        await ext.check();
        const L = data.list.filter((e) => e.id in settings().newer && !e.own);
        if (!L.length) {
          toast("都是最新的。");
          return;
        }
        for (const e of L) await update(e.id);
      },
      async "d-del"(t) {
        const e = find(t.dataset.id);
        if (e && await page().ask("删除扩展", `会删掉「${e.name}」，删完酒馆会刷新。`, "删除")) await ext.remove(e.id);
      },
      "d-native"() {
        document.getElementById("extensions_details")?.click();
      },
      "d-install"() {
        pop(true);
      },
      "d-off"() {
        pop(false);
        $(".po input").blur();
      },
      async "d-put"() {
        const i = $(".po input"), url = i.value.trim();
        if (!/^https?:\/\/\S+$/.test(url)) {
          toast("先贴一个 Git 链接。", "warning");
          return;
        }
        pop(false);
        i.blur();
        if (await ext.install(url) !== false) {
          i.value = "";
          again();
        }
      }
    }
  };
}
