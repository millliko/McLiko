import { ctx, settings, save, toast } from "./core/st.js";
import { Scope } from "./core/scope.js";
import { closeAll, sheetOnly } from "./core/page.js";
import { closeStage } from "./core/stage.js";
import { esc } from "./core/ui.js";
import { loadingPage, loaded } from "./core/loading.js";
import * as faces from "./core/faces.js";
import * as full from "./core/full.js";
const DEF = {
  chat: { name: "聊天页", note: "顶栏、正文、输入栏" },
  world: { name: "世界书", note: "从聊天顶栏的小书进入" },
  home: { name: "消息首页", note: "代替欢迎页，带角落滚轮" },
  api: { name: "侧栏和 API", note: "在消息首页左上角" },
  preset: { name: "生成预设", note: "从侧栏进入" }
};
const running = {};
const failed = new Set();
const listeners = new Set();
export const app = {
  DEF,
  isOn: (id) => !!running[id],
  failed: (id) => failed.has(id),
  api: (id) => running[id]?.api,
  set,
  setBlock,
  restoreAll,
  refresh,
  onChange(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  openCenter,
  askFace
};
const themeName = () => ctx().powerUserSettings.theme || "";
const themeCss = faces.css;
async function start(id) {
  if (running[id]) return;
  const scope = new Scope();
  running[id] = { scope };
  try {
    const mod = await import(`./blocks/${id}.js`);
    if (scope.closed) return;
    running[id].api = await mod.start(scope, app);
    failed.delete(id);
  } catch (e) {
    console.error(`[McLiko] ${DEF[id].name}没有启动`, e);
    scope.stop();
    if (running[id]?.scope === scope) delete running[id];
    failed.add(id);
    toast(`「${DEF[id].name}」没有启动成功，这一块已保持原版。`, "warning");
  }
}
function stop(id) {
  const r = running[id];
  if (!r) return;
  delete running[id];
  r.scope.stop();
}
function muteTheme(on) {
  const el = document.getElementById("custom-style");
  if (!el) return;
  if (on) el.media = "not all";
  else if (el.media === "not all") el.removeAttribute("media");
}
let glue = null;
async function extras(on) {
  if (!on) {
    glue?.stop();
    glue = null;
    return;
  }
  if (glue) return;
  const scope = glue = new Scope();
  try {
    const [a, b] = await Promise.all([import("./blocks/face.js"), import("./core/links.js")]);
    if (!scope.closed) {
      a.mountNative(app, scope);
      b.links(app, scope);
      full.start(scope);
    }
  } catch (e) {
    console.error("[McLiko]", e);
  }
}
let queue = Promise.resolve();
function refresh() {
  queue = queue.then(async () => {
    const s = settings(), f = faces.get();
    const want = Object.keys(DEF).filter((id) => s.enabled && f[id]);
    for (const id of Object.keys(DEF)) if (!want.includes(id)) stop(id);
    muteTheme(want.includes("chat") && !!themeCss());
    for (const id of want) await start(id);
    await extras(s.enabled);
    if (s.enabled) full.apply();
    for (const f2 of listeners) try {
      f2();
    } catch (e) {
      console.error("[McLiko]", e);
    }
  });
  return queue;
}
async function set(on) {
  settings().enabled = on;
  save();
  await refresh();
  if (on) import("./core/pairs.js").then((m) => m.wake()).catch((e) => console.error("[McLiko]", e));
}
async function setBlock(id, on) {
  faces.put({ [id]: on });
  failed.delete(id);
  await refresh();
}
async function restoreAll() {
  settings().enabled = false;
  save();
  await refresh();
  await import("./core/scripts.js").then((m) => m.halt()).catch((e) => console.error("[McLiko]", e));
  await import("./core/pairs.js").then((m) => m.halt()).catch((e) => console.error("[McLiko]", e));
  closeStage(true);
  closeAll();
  toast("已恢复原版界面。想再打开，从扩展里的 McLiko 进入。");
}
async function askFace() {
  if (!settings().enabled || !themeCss() || faces.known()) return null;
  const m = await import("./blocks/face.js");
  return m.ask(app);
}
async function openCenter(tab) {
  try {
    const m = await import("./blocks/center.js");
    await m.open(app, tab);
  } catch (e) {
    console.error("[McLiko]", e);
    toast("McLiko 没有打开，刷新酒馆再试一次。", "error");
  }
}
function mountEntry() {
  if (!document.getElementById("mcliko_settings")) {
    const box = document.createElement("div");
    box.id = "mcliko_settings";
    box.className = "extension_container";
    box.innerHTML = `<div class="inline-drawer"><div class="inline-drawer-toggle inline-drawer-header"><b>McLiko</b><div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div></div><div class="inline-drawer-content">
<label class="checkbox_label"><input type="checkbox" data-mcl="all"><span>使用 McLiko 界面</span></label>
<div class="mcl-set-list">${Object.entries(DEF).map(([id, d]) => `<label class="checkbox_label"><input type="checkbox" data-mcl="${id}"><span>${d.name}<small>${d.note}</small></span></label>`).join("")}</div>
<div class="flex-container"><div class="menu_button menu_button_icon" data-mcl-go="open">打开 McLiko</div><div class="menu_button menu_button_icon" data-mcl-go="restore">全部恢复原版</div></div></div></div>`;
    const sync = () => box.querySelectorAll("[data-mcl]").forEach((i) => {
      const id = i.dataset.mcl, s = settings();
      i.checked = id === "all" ? s.enabled : faces.get()[id];
      if (id !== "all") i.disabled = !s.enabled;
    });
    box.addEventListener("change", (e) => {
      const id = e.target.dataset.mcl;
      if (id) id === "all" ? set(e.target.checked) : setBlock(id, e.target.checked);
    });
    box.addEventListener("click", (e) => {
      const g = e.target.closest("[data-mcl-go]")?.dataset.mclGo;
      if (g === "open") openCenter();
      if (g === "restore") restoreAll();
    });
    (document.getElementById("extensions_settings2") || document.getElementById("extensions_settings"))?.append(box);
    app.onChange(sync);
    sync();
  }
  if (!document.getElementById("mcliko_wand")) {
    const b = document.createElement("div");
    b.id = "mcliko_wand";
    b.className = "extension_container";
    b.innerHTML = '<div class="list-group-item flex-container flexGap5 interactable" tabindex="0"><div class="extensionsMenuExtensionButton mcl-wand"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 9.5c-2.6-2.6-2.600-7 0-7s2.600 4.400 0 7zM14.400 11.200c.9-3.600 5.100-5 5.900-2.500s-3.400 3.900-5.900 2.500zM13.500 14c3.700-.2 6.300 3.300 4.200 4.900s-4.700-1.900-4.200-4.900zM10.500 14c.5 3-2.100 6.500-4.200 4.900S6.800 13.800 10.500 14zM9.600 11.200c-2.500 1.400-6.700 0-5.900-2.500s5-1.100 5.900 2.500z"/></svg></div><span>McLiko</span></div>';
    b.firstElementChild.addEventListener("click", () => openCenter());
    document.getElementById("extensionsMenu")?.append(b);
  }
}
let ready = false;
async function boot() {
  if (ready) return;
  ready = true;
  settings();
  mountEntry();
  let last = themeName() + themeCss().length;
  const bg = await import("./core/looks-bg.js").catch((e) => console.warn("[McLiko]", e));
  const changed = async () => {
    const now = themeName() + themeCss().length;
    if (now === last) return;
    last = now;
    await bg?.follow().catch((e) => console.warn("[McLiko]", e));
    await refresh();
  };
  ctx().eventSource.on(ctx().eventTypes.SETTINGS_UPDATED, changed);
  document.addEventListener("change", (e) => {
    if (e.target?.id !== "themes" || !e.isTrusted) return;
    setTimeout(async () => {
      if (await askFace()) await refresh();
    }, 350);
  }, true);
  try {
    await refresh();
  } finally {
    loaded();
  }
  import("./core/scripts.js").then((m) => m.boot(app)).catch((e) => console.error("[McLiko]", e));
  import("./core/pairs.js").then((m) => m.boot(app)).catch((e) => console.error("[McLiko]", e));
  setTimeout(() => import("./blocks/update.js").then((m) => m.daily()).catch((e) => console.warn("[McLiko]", e)), 4e3);
}
const c = ctx();
try {
  if (c.extensionSettings.mcliko?.enabled) {
    const f = faces.get();
    if (f.load || f.home || f.chat) loadingPage(f.load);
  }
} catch (e) {
  console.warn("[McLiko] 加载页", e);
}
c.eventSource.on(c.eventTypes.APP_READY, () => {
  boot().catch((e) => {
    console.error("[McLiko]", e);
    loaded();
  });
});
