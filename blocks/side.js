import { ctx, settings } from "../core/st.js";
import { esc, LOGO } from "../core/ui.js";
import * as s from "../core/stations.js";
import * as presets from "../core/presets.js";
import * as fmt from "../core/formats.js";
export const v = (d, w = 13) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
export const B = 'role="button" tabindex="0"';
const R = "M9.5 6l6 6-6 6", DN = "M6 9.5l6 6 6-6", CK = "M6 12.5l4 4 8-9";
export const first = (n) => esc([...String(n || "").trim()][0] || "站");
export function recents() {
  const all = presets.names(), cur = presets.current(), had = new Set(all);
  return [...new Set([cur, ...settings().presetUse.used || [], ...all.slice(0, 5)])].filter((n) => had.has(n)).slice(0, 5);
}
export function openSide(p, o) {
  if (p.$(".sk")) return;
  const { app, persona, listeners, run, later, native, linking } = o;
  const box = document.createElement("div");
  box.className = "sk";
  box.lang = "zh-CN";
  box.innerHTML = `<div class="cv" data-a="fold" role="button" aria-label="收起侧栏"></div><div class="sd"><div class="me"><img class="ph" alt=""><div><b></b><small>当前人设</small></div><span ${B} data-a="who">换人设</span></div><div class="sc"><div class="bx"><div class="tt">API 连接<em><i></i><span></span></em><span class="gl" ${B} data-a="api">管理</span></div><div class="rw"></div><div class="mo"></div></div><div class="bx"><div class="tt">生成预设<span class="gl" ${B} data-a="preset">管理</span></div><div class="pn" ${B} data-a="more" aria-expanded="false"></div><div class="fo"><div></div></div></div><div class="li" ${B} data-a="format">高级格式化<em><span></span>${v(R, 12)}</em></div></div><div class="ft" ${B} data-a="mcl" aria-label="打开控制中心">${LOGO}<em>控制中心${v(R, 12)}</em></div></div>`;
  p.app.append(box);
  const $ = (q) => box.querySelector(q), sd = $(".sd"), home = p.$(".home");
  let more = false, sites = "", busy = false;
  function from() {
    const a = p.$("#me").getBoundingClientRect(), b = sd.getBoundingClientRect(), i = $(".me .ph"), x = a.left - b.left, y = a.top - b.top;
    sd.style.setProperty("--from", `inset(${y}px ${b.width - x - a.width}px ${b.height - y - a.height}px ${x}px round ${a.width / 2}px)`);
    sd.style.setProperty("--face", `translate(${x - i.offsetLeft}px,${y - i.offsetTop}px) scale(${a.width / i.offsetWidth})`);
  }
  function sync() {
    const c = ctx(), cur = s.current(), now = s.model(), m = s.memo(), on = s.online(), wait = linking();
    const face = c.getThumbnailUrl("persona", persona.user_avatar || ""), img = $(".me .ph");
    if (img.getAttribute("src") !== face) img.src = face;
    const me = p.$("#me");
    if (me && me.getAttribute("src") !== face) me.src = face;
    $(".me b").textContent = c.name1;
    $(".tt em i").className = on && !wait ? "" : "w";
    $(".tt em span").textContent = wait ? "正在连接" : on ? "已连接" : "未连接";
    const rw = $(".rw"), html = s.profiles().map((x) => `<div class="st${x.id === cur?.id ? " on" : ""}" ${B} data-a="site" data-v="${esc(x.id)}" aria-pressed="${x.id === cur?.id}"><u>${first(x.name)}</u><span>${esc(x.name)}</span></div>`).join("") || `<div class="st" ${B} data-a="add"><u>${v("M12 5v14M5 12h14", 14)}</u><span>添加站点</span></div>`;
    if (html !== sites) {
      const x = rw.scrollLeft, fresh = !sites;
      sites = html;
      rw.innerHTML = html;
      rw.scrollLeft = x;
      const e = rw.querySelector(".on");
      if (fresh && e) rw.scrollLeft = e.offsetLeft - rw.offsetLeft - 60;
    }
    const list = now && !m.fav.includes(now) ? [now, ...m.fav] : m.fav;
    $(".mo").innerHTML = list.map((x) => `<div class="m${x === now ? " on" : ""}" ${B} data-a="model" data-v="${esc(x)}" aria-pressed="${x === now}"><div><b>${esc(m.nick[x] || x)}</b>${m.nick[x] ? `<small>${esc(x)}</small>` : ""}</div><u>${v(CK, 10)}</u></div>`).join("") || `<div class="m" ${B} data-a="api"><div><b>添加常用模型</b></div></div>`;
    const l = presets.live(), var_ = (n) => presets.isVar(n) ? "变量预设" : "文字预设";
    $(".pn").innerHTML = `<div><b>${esc(l.name)}</b><small>${var_(l.name)}　已开 ${l.list.filter((x) => x.on && presets.groupOn(x.g)).length} 条</small></div>${v(DN)}`;
    $(".pn").classList.toggle("o", more);
    $(".pn").setAttribute("aria-expanded", more);
    $(".fo").classList.toggle("o", more);
    $(".fo").inert = !more;
    $(".fo>div").innerHTML = recents().filter((n) => n !== l.name).map((n) => `<div class="o1" ${B} data-a="use" data-v="${esc(n)}"><span>${esc(n)}</span></div>`).join("") + `<div class="o1 al" ${B} data-a="all"><span>全部预设</span></div>`;
    const f = fmt.live();
    $(".li em span").textContent = "推理 " + (f.name || (f.prefix ? "自定义" : "未选择"));
  }
  function fold() {
    if (!box.classList.contains("op")) return;
    from();
    box.classList.remove("op");
    home.inert = false;
    listeners.delete(sync);
    p.back = back;
    setTimeout(() => box.remove(), matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 760);
    o.refresh?.();
  }
  const back = p.back;
  p.back = fold;
  const old = p.onClose;
  p.onClose = () => {
    listeners.delete(sync);
    old?.();
  };
  const page = (id, sel, f) => {
    const x = app.api(id);
    if (x?.open) return x.open(f);
    native(sel, sync);
  };
  p.actions({
    fold,
    api: () => o.openApi(),
    add: () => o.openApi(() => o.addSite()),
    format: () => o.openFormat(),
    mcl: () => app.openCenter(),
    preset: () => page("preset", "preset"),
    all: () => page("preset", "preset", true),
    async who() {
      if (!app.api("chat")) {
        native("persona", sync);
        return;
      }
      await (await import("./chat-persona.js")).openPersona({ changed: sync, relore() {
      }, gone: sync });
    },
    more() {
      more = !more;
      sync();
      if (more) setTimeout(() => $(".fo")?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }), 520);
    },
    site: (t) => t.dataset.v !== s.current()?.id || !s.online() ? run(p, () => s.switchTo(t.dataset.v)) : void 0,
    model: (t) => run(p, () => s.setModel(t.dataset.v)),
    async use(t) {
      if (busy) return;
      busy = true;
      try {
        await presets.flush();
        await presets.select(t.dataset.v);
        more = false;
      } finally {
        busy = false;
        later();
        sync();
      }
    }
  }, box);
  let x0 = 0, y0 = 0;
  box.addEventListener("touchstart", (e) => {
    x0 = e.touches[0].clientX;
    y0 = e.touches[0].clientY;
  }, { passive: true });
  box.addEventListener("touchend", (e) => {
    const t = e.changedTouches[0];
    if (!e.target.closest(".rw") && x0 - t.clientX > 65 && Math.abs(y0 - t.clientY) < 50) fold();
  }, { passive: true });
  listeners.add(sync);
  s.capture();
  sync();
  home.inert = true;
  from();
  void sd.offsetWidth;
  box.classList.add("op");
}
