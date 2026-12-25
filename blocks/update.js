import { ctx, settings, save, toast, stModule, generating, writing } from "../core/st.js";
import { esc } from "../core/ui.js";
import { Page } from "../core/page.js";
const NAME = decodeURIComponent(new URL("..", import.meta.url).pathname.split("/").filter(Boolean).pop());
const api = async (path) => {
  const m = await stModule("/scripts/extensions.js");
  const r = await fetch("/api/extensions/" + path, { method: "POST", headers: ctx().getRequestHeaders(), body: JSON.stringify({ extensionName: NAME, global: m.extensionTypes?.["third-party/" + NAME] === "global" }) });
  if (!r.ok) throw Object.assign(new Error("扩展接口 " + r.status), { status: r.status });
  return r.json();
};
const read = (url, o) => fetch(url, o).then((r) => r.ok ? r.json() : null).catch(() => null);
const pack = (m) => ({ version: String(m?.version || ""), date: String(m?.date || ""), notes: (Array.isArray(m?.notes) ? m.notes : []).map(String).slice(0, 100) });
const mine = async () => pack(await read(new URL("../manifest.json", import.meta.url), { cache: "no-cache" }));
async function remote(url) {
  const m = /github\.com[/:]([\w.-]+)\/([\w.-]+?)(?:\.git)?\/?$/.exec(url || "");
  if (!m) return null;
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), 6e3);
  try {
    return await read(`https://raw.githubusercontent.com/${m[1]}/${m[2]}/HEAD/manifest.json`, { signal: stop.signal, cache: "no-cache", credentials: "omit", referrerPolicy: "no-referrer" });
  } finally {
    clearTimeout(t);
  }
}
export const pending = () => settings().update.next;
let done = false;
async function look() {
  const s = settings().update, v = await api("version");
  if (v.isUpToDate !== false) s.next = null;
  else {
    const n = await remote(v.remoteUrl), id = n?.version || "after-" + v.currentCommitHash;
    if (n || !s.next) s.next = { id, ...pack(n) };
  }
  s.day = (new Date()).toDateString();
  save();
  return s.next;
}
function paint(cd) {
  const cv = cd.querySelector("canvas"), H = cd.offsetHeight, k = 3, g = cv.getContext("2d");
  cv.width = 296 * k;
  cv.height = H * k;
  cv.style.height = H + "px";
  g.scale(k, k);
  const f = (d, c) => {
    g.fillStyle = c;
    g.fill(new Path2D(d));
  };
  const flower = (x, y, s, c) => {
    g.fillStyle = c;
    for (let i = 0; i < 5; i++) {
      g.save();
      g.translate(x, y);
      g.scale(s, s);
      g.rotate((i * 72 + 8) * Math.PI / 180);
      g.beginPath();
      g.ellipse(0, -5.4, 3.6, 4.8, 0, 0, 7);
      g.fill();
      g.restore();
    }
  };
  f(`M0 104Q0 91.5 10.5 84.7L133 6Q148 -3.5 163 6L285.5 84.7Q296 91.5 296 104V${H - 30}A30 30 0 0 1 266 ${H}H30A30 30 0 0 1 0 ${H - 30}Z`, "#fff");
  g.save();
  g.clip(new Path2D("M9 101Q9 96.5 13 93.8L138 13.2Q148 7 158 13.2L283 93.8Q287 96.5 287 101V140H9Z"));
  f("M0 0H296V150H0Z", "#26272b");
  for (let j = 0; j < 9; j++) for (let i = -10; i < 11; i++) flower(148 + i * 17 + j % 2 * 8.5, 21.5 + j * 13, 0.33, "#818184");
  g.restore();
  f("M85 60Q85 53 92 53H204Q211 53 211 60V150H85Z", "#fff");
  flower(148, 72, 0.74, "#26272b");
  f("M8.5 95Q11 93 14.5 94.5L134 146Q148 152 162 146L281.5 94.5Q285 93 287.5 95V160H8.5Z", "#fff");
  g.strokeStyle = "#dcdce1";
  g.lineWidth = 0.9;
  g.stroke(new Path2D("M85 125L134 146Q148 152 162 146L211 125"));
}
const row = (t) => {
  const i = t.indexOf("：");
  return i > 0 ? `<div><b>${esc(t.slice(0, i).trim())}</b><span>${esc(t.slice(i + 1).trim())}</span></div>` : `<div><span>${esc(t)}</span></div>`;
};
const TEXT = { next: ["发现新版本", "立即更新", "以后再说"], busy: ["发现新版本", "正在更新", ""], done: ["更新完成", "刷新酒馆", "稍后刷新"], same: ["已是最新版本", "检查更新", "关闭"], fail: ["没有更新成功", "重新更新", "以后再说"] };
let card = null;
export async function open({ auto = false, onChange } = {}) {
  if (card) return;
  card = {};
  try {
    let set = function(k, reason = "") {
      st = k;
      why = reason;
      const n = k === "same" ? own : pending() || own, T = TEXT[k];
      p.$(".pv").textContent = n.version;
      p.$(".tt").textContent = T[0];
      p.$(".vr").textContent = k === "fail" ? "现在的版本照常能用" : ["millliko", n.date].filter(Boolean).join("　");
      const list = why ? [why] : n.notes.length ? n.notes : k === "same" ? [] : ["作者放了新的版本。"], key = JSON.stringify(list);
      if (key !== shown) {
        shown = key;
        p.$(".ls").innerHTML = list.map(row).join("");
        p.$(".ls").scrollTop = 0;
      }
      a.textContent = T[1];
      a.classList.toggle("w", k === "busy");
      a.disabled = k === "busy";
      b.textContent = T[2] || "　";
      b.style.visibility = T[2] ? "" : "hidden";
      fit();
    };
    const own = await mine(), s = settings().update;
    if (s.next?.version && s.next.version === own.version) {
      s.next = null;
      save();
    }
    const p = card = await Page.create({ id: "sheet:update", css: ["update"], label: "更新", clear: true, z: 3600, onClose: () => {
      window.removeEventListener("resize", fit);
      card = null;
      onChange?.();
    } });
    p.app.innerHTML = '<div class="sd" data-a="later"></div><div class="cd"><canvas class="bg" aria-hidden="true"></canvas><div class="pv"></div><div class="in"><div class="tt" role="status"></div><div class="vr"></div><div class="bx"><div class="ls" tabindex="0"></div><i class="sc" hidden></i></div><button class="a" data-a="go"></button><button class="b" data-a="later"></button></div></div>';
    let st = "", why = "", shown = "";
    const cd = p.$(".cd"), a = p.$(".a"), b = p.$(".b");
    const ls = p.$(".ls"), sc = p.$(".sc");
    const bar = () => {
      const h = ls.clientHeight, all = ls.scrollHeight, over = all - h > 1;
      sc.hidden = !over;
      if (!over) return;
      const n = Math.max(28, h * h / all);
      sc.style.height = n + "px";
      sc.style.transform = `translateY(${Math.min(1, Math.max(0, ls.scrollTop / (all - h))) * (h - n)}px)`;
    };
    ls.addEventListener("scroll", bar, { passive: true });
    const fit = () => {
      p.$(".bx").style.height = Math.max(72, Math.min(182, p.host.offsetHeight - 400)) + "px";
      paint(cd);
      bar();
    };
    async function check(byHand) {
      const was = st;
      if (byHand) {
        a.disabled = true;
        a.textContent = "正在检查";
      }
      let ok = true;
      try {
        await look();
      } catch {
        ok = false;
      }
      if (card !== p || st !== was) return;
      onChange?.();
      if (ok) set(pending() ? "next" : "same");
      if (byHand && st === "same") {
        a.disabled = false;
        a.textContent = ok ? "没有更新的版本" : "没有连上，请稍后再试";
      }
    }
    async function upgrade() {
      if (generating()) {
        toast("正在生成，等这条写完再更新。", "warning");
        return;
      }
      set("busy");
      try {
        await api("update");
        done = true;
        const n = pending();
        if (n) Object.assign(own, n);
        set("done");
        settings().update.next = null;
        save();
        onChange?.();
      } catch (e) {
        console.error("[McLiko]", e);
        set("fail", e.status === 403 ? "这个扩展是给所有人安装的，要管理员才能更新。" : e.status ? "酒馆没有更新成功。可以去「管理扩展程序」再试。" : "没有连上酒馆，请看看网络再试。");
      }
    }
    p.actions({
      go() {
        if (st === "done") {
          if (!writing()) location.reload();
        } else if (st === "same") return check(true);
        else if (st !== "busy") return upgrade();
      },
      later() {
        if (st !== "busy") p.close();
      }
    });
    p.back = () => {
      if (st !== "busy") p.close();
    };
    window.addEventListener("resize", fit);
    set(done ? "done" : pending() ? "next" : "same");
    if (!matchMedia("(prefers-reduced-motion:reduce)").matches) cd.animate([{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }], { duration: 700, easing: "cubic-bezier(.25,.8,.25,1)", fill: "backwards" });
    if (!auto && !done) check(false);
  } catch (e) {
    if (!card?.close) card = null;
    throw e;
  }
}
export async function daily() {
  const s = settings().update;
  if (s.day === (new Date()).toDateString()) return;
  let n = null;
  try {
    n = await look();
  } catch {
    return;
  }
  if (!n || s.seen === n.id || !settings().enabled || generating() || document.querySelector('.mcl-host[data-page^="sheet:"]')) return;
  s.seen = n.id;
  save();
  await open({ auto: true });
}
