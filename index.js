import { ctx, settings, save, toast } from "./core/st.js";
import { Scope } from "./core/scope.js";
import { closeAll, sheetOnly } from "./core/page.js";
import { esc } from "./core/ui.js";
import { loadingPage } from "./core/loading.js";
const DEF = {
  chat: { name: "聊天页", note: "顶栏、正文、输入栏", visual: true },
  world: { name: "世界书", note: "从聊天顶栏的小书进入" },
  home: { name: "消息首页", note: "代替欢迎页，带角落滚轮", visual: true },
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
  dormant,
  set,
  setBlock,
  restoreAll,
  refresh,
  onChange(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  openCenter
};
const themeName = () => ctx().powerUserSettings.theme || "";
const themeCss = () => ctx().powerUserSettings.custom_css_enabled === false ? "" : (ctx().powerUserSettings.custom_css || "").trim();
function dormant() {
  return !!themeCss() && settings().coexist[themeName()] !== "mcliko";
}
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
let queue = Promise.resolve();
function refresh() {
  queue = queue.then(async () => {
    const s = settings(), sleep = dormant();
    const want = Object.keys(DEF).filter((id) => s.enabled && s.blocks[id] && !(DEF[id].visual && sleep));
    const visual = want.some((id) => DEF[id].visual);
    for (const id of Object.keys(DEF)) if (!want.includes(id)) stop(id);
    muteTheme(visual && !!themeCss());
    for (const id of want) await start(id);
    for (const f of listeners) try {
      f();
    } catch (e) {
      console.error("[McLiko]", e);
    }
  });
  return queue;
}
async function set(on) {
  settings().enabled = on;
  save();
  if (on) await askTheme();
  await refresh();
}
async function setBlock(id, on) {
  settings().blocks[id] = on;
  failed.delete(id);
  save();
  await refresh();
}
async function restoreAll() {
  settings().enabled = false;
  save();
  await refresh();
  closeAll();
  toast("已恢复原版界面。想再打开，从扩展里的 McLiko 进入。");
}
let asking = false;
async function askTheme() {
  const s = settings(), name = themeName();
  if (!s.enabled || !themeCss() || s.coexist[name] || asking) return;
  asking = true;
  await new Promise(async (res) => {
    const pick = (v) => (t, e, p) => {
      s.coexist[name] = v;
      save();
      p.close();
      res();
    };
    await sheetOnly(
      "theme",
      "现在用哪个界面？",
      `<p class="note">你正在使用美化「${esc(name || "自定义 CSS")}」，它和 McLiko 会改同样的地方。选一次就会记住，之后可以在 McLiko 的「界面」里改。</p><button class="ln" data-a="theme">继续用这套美化<small>McLiko 的界面先休息</small></button><button class="ln" data-a="mcl">用 McLiko 界面<small>美化的设置不会被改动</small></button>`,
      { theme: pick("theme"), mcl: pick("mcliko") },
      () => {
        s.coexist[name] ??= "theme";
        save();
        res();
      }
    );
  });
  asking = false;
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
      i.checked = id === "all" ? s.enabled : s.blocks[id];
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
  ctx().eventSource.on(ctx().eventTypes.SETTINGS_UPDATED, async () => {
    const now = themeName() + themeCss().length;
    if (now === last) return;
    last = now;
    await askTheme();
    await refresh();
  });
  await askTheme();
  await refresh();
  setTimeout(() => import("./blocks/update.js").then((m) => m.daily()).catch((e) => console.warn("[McLiko]", e)), 4e3);
}
const c = ctx();
try {
  if (c.extensionSettings.mcliko?.enabled) loadingPage();
} catch (e) {
  console.warn("[McLiko] 加载页", e);
}
c.eventSource.on(c.eventTypes.APP_READY, () => {
  boot();
});
