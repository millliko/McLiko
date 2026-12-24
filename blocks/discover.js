import { esc } from "../core/ui.js";
import { settings, toast } from "../core/st.js";
import { growFrom } from "../core/page.js";
import * as ext from "../core/extensions.js";
import { v, B, first } from "./side.js";
const RAIL = [["扩展", "M9 5.5a2.5 2.5 0 0 1 5 0V7h4v4h1.5a2.5 2.5 0 0 1 0 5H18v4H5v-4.5h1a2.2 2.2 0 0 0 0-4.5H5V7h4z"], ["预设", "M4 8h8.5M17.5 8H20M4 16h2M11 16h9M17.5 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0M11 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0"], ["API", "M9 4v4M15 4v4M6 8h12v3.5a6 6 0 0 1-12 0zM12 17.5V21"], ["世界书", "M12 6.5C10 5.2 7 5 3.5 5v13c3.5 0 6.5.2 8.500 1.5 2-1.300 5-1.500 8.500-1.500V5C17 5 14 5.200 12 6.500zM12 6.500v13"], ["正则", "M7 5c-2.700 4-2.700 10 0 14M17 5c2.700 4 2.700 10 0 14M12.800 8v6M10.200 9.500l5.200 3M15.400 9.500l-5.200 3M9.500 17h.01"], ["格式化", "M5 19l7-14 7 14M7.500 14h9"]];
const DN = v("M6 9.5l6 6 6-6", 10);
export function discover({ scope, app, native, blocked }) {
  let node = null, data = null, regex = null;
  const pa = () => node?.querySelector(".pa");
  function html() {
    if (!data) return "";
    const next = settings().update.next, own = (e) => decodeURIComponent(new URL("..", import.meta.url).pathname).replace(/\/$/, "").endsWith("/" + e.id);
    const vers = (e) => own(e) && next?.version ? `${esc(e.version)} → ${esc(next.version)}` : esc(e.version);
    return data.news.map((e) => `<div class="bx r"><div><b>${esc(e.name)}${/[\x21-\x7e]$/.test(e.name) ? " " : ""}有新版本</b><div class="s">${vers(e)}</div></div><span class="wb sp" ${B} data-a="d-up" data-id="${esc(e.id)}"${own(e) ? ' data-own="1"' : ""}>更新</span></div>`).join("") + data.third.map((e) => `<div class="e${e.on ? "" : " f"}"${e.set ? ` ${B} data-a="d-set" data-id="${esc(e.id)}"` : ""}><u>${first(e.name)}</u><div><b>${esc(e.name)}</b><em>${e.on ? [e.author, e.version].filter(Boolean).map(esc).join("　") : "未启用"}</em></div>${e.set ? DN : ""}</div>`).join("") + `<div class="t m"><b>酒馆内置</b><small>${data.inner.length}</small></div><div class="gg">${data.inner.map((e) => `<div class="${e.on ? "" : "f"}"${e.set ? ` ${B} data-a="d-set" data-id="${esc(e.id)}"` : ""}><span>${esc(e.name)}</span></div>`).join("")}</div>`;
  }
  const paint = () => {
    const l = node?.querySelector(".li0");
    if (l) l.innerHTML = html();
  };
  async function load() {
    const n = node;
    const d = await ext.read();
    if (n !== node) return;
    data = d;
    paint();
  }
  const again = () => {
    if (node) load().catch((e) => console.error("[McLiko]", e));
  };
  ext.watch(scope, again);
  async function openRegex() {
    if (regex) return;
    regex = {};
    try {
      regex = await (await import("./regex.js")).open({ native: () => stop("regex_container"), onClose: () => {
        regex = null;
      } });
    } catch (e) {
      regex = null;
      throw e;
    }
    if (scope.closed) regex?.close();
  }
  scope.add(() => regex?.close?.());
  function stop(el) {
    const at = typeof el === "string" ? document.getElementById(el) : el;
    native("ext", again);
    if (at) setTimeout(() => {
      if (at.isConnected) ext.reveal(at);
    }, 420);
  }
  const GO = [null, () => app.api("preset")?.open ? app.api("preset").open() : native("preset"), () => app.api("api")?.open ? app.api("api").open() : native("api"), () => app.api("world")?.open ? app.api("world").open() : native("world"), openRegex, () => app.api("api")?.openFormat ? app.api("api").openFormat() : native("format")];
  return {
    show(n) {
      node = n;
      n.innerHTML = `<div class="t0"><b>みつける</b><small>发现</small></div><div class="d7" lang="zh-CN"><div class="pa"><div class="t"><b>扩展</b><small>かくちょう</small><span ${B} data-a="d-manage">管理</span><span class="p" ${B} data-a="d-install">安装</span></div><div class="li0">${html()}</div></div><div class="ra">${RAIL.map(([t, d], i) => `<div ${B} data-a="d-go" data-i="${i}" aria-pressed="${!i}"${i ? "" : ' class="on"'}>${v(d, 17)}${t}</div>`).join("")}</div></div>`;
      load().catch((e) => {
        console.error("[McLiko]", e);
        toast("扩展名单没有读到。", "warning");
      });
    },
    hide() {
      node = null;
    },
    order: () => node ? [[node.querySelector(".t0"), 0.34], ...[...node.querySelectorAll(".ra>div")].reverse().map((e, i) => [e, 0.05 + i * 0.04]), [pa(), 0.1]] : [],
    again,
    acts: {
      async "d-go"(t) {
        const f = GO[+t.dataset.i];
        if (!f || blocked?.()) return;
        growFrom(t);
        await f();
      },
      "d-manage"() {
        document.getElementById("extensions_details")?.click();
      },
      "d-install"() {
        document.getElementById("third_party_extension_button")?.click();
      },
      "d-set"(t) {
        const e = [...data.third, ...data.inner].find((x) => x.id === t.dataset.id);
        if (e) stop(e.el);
      },
      async "d-up"(t) {
        if (t.dataset.own) {
          await (await import("./update.js")).open({ onChange: again });
          return;
        }
        if (!await ext.update(t.dataset.id)) toast("没有找到它，请在「管理」里更新。", "warning");
      }
    }
  };
}
