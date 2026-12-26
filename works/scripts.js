export const BASE = "https://raw.githubusercontent.com/millliko/mcliko/scripts/";
export const SCRIPTS = [
  { id: "theater", name: "小剧场", jp: "小劇場", kind: "阅读", mark: "sst.settings.v2", keep: (k) => k.startsWith("sst."), wipe(c) {
    const x = c.extensionSettings;
    if (Array.isArray(x.regex)) x.regex = x.regex.filter((r) => !String(r?.scriptName).startsWith("[SST] "));
    if (c.chatMetadata?.sst_marks) {
      delete c.chatMetadata.sst_marks;
      c.saveMetadata?.();
    }
    c.saveSettingsDebounced();
  } },
  { id: "danmaku", lock: true, name: "弹幕", jp: "だんまく", kind: "氛围", mark: "dmk_v1", keep: (k) => k === "dmk_v1" },
  { id: "phone", name: "凉凉机", jp: "ひんやりフォン", kind: "手机", mark: "xsj_phone_v2", keep: (k) => /^(xsj_|llj_)/.test(k), wipe() {
    indexedDB.deleteDatabase("llj-music");
    indexedDB.deleteDatabase("llj-bg");
  } },
  { id: "rewrite", lock: true, name: "自动重写", jp: "かきなおし", kind: "写作", mark: "arw_settings", keep: (k) => k === "arw_mcl" },
  { id: "keepalive", name: "KEEP ALIVE", tab: "保活", jp: "おやすみ", kind: "工具", mark: "stKeepAlive_v2", keep: (k) => k === "stKeepAlive_v2" },
  { id: "uu", lock: true, name: "奇迹UU", jp: "みらくるUU", kind: "衣橱", keep: () => false, wipe(c) {
    delete c.extensionSettings.mcl_uu;
    c.saveSettingsDebounced();
  } }
];
