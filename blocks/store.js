import { esc } from "../core/ui.js";
import * as lib from "../core/scripts.js";
import { LOOKS } from "../works/looks.js";
import * as pairs from "../core/pairs.js";
const v = (d, n = 24, w = "") => `<svg ${w} viewBox="0 0 ${n} ${n}" aria-hidden="true">${d}</svg>`, rc = (x, y, w, h, r, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`, ci = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const dots = (w, h, s, f) => {
  let o = "";
  for (let y = 0, k = 0; y < h; y += s, k++) for (let x = k % 2 ? s : s / 2; x < w + s; x += s * 1.5) o += ci(x, y, 1.1, f);
  return o;
};
const ICON = {
  theater: rc(0, 0, 48, 48, 0, "#efeff1") + rc(11, 8, 26, 34, 3, "#fff") + rc(15, 13, 9, 1.6, 0.8, "#b9b9bf") + rc(15, 17.5, 17, 2.6, 1.3, "#1b1b1d") + [24, 28, 32].map((y, k) => rc(15, y, [18, 18, 9][k], 1.3, 0.6, "#c4c4ca")).join("") + rc(25.4, 30.8, 1.3, 4, 0.6, "#1b1b1d"),
  phone: rc(0, 0, 48, 48, 0, "#d5d6da") + dots(48, 48, 6, "#e9e9ec") + rc(14, 6, 20, 36, 5.5, "#fff") + rc(20.5, 8.6, 7, 1.8, 0.9, "#1b1b1d") + rc(17, 16, 10, 4.6, 2.3, "#e4e4e8") + rc(20, 23, 11, 4.6, 2.3, "#1b1b1d") + rc(17, 30, 8, 4.6, 2.3, "#e4e4e8"),
  keepalive: rc(0, 0, 48, 48, 0, "#151517") + '<path d="M28.5 12.5a11.5 11.5 0 1 0 7.4 16.6A9.6 9.6 0 0 1 28.5 12.5z" fill="#f4f4f5"/>' + ci(35.5, 15.5, 1.3, "#f4f4f5")
};
const CARD = {
  theater: `<div class="st" style="background:#f7f7f8;padding:30px 30px 0"><small style="letter-spacing:1px">CH. 04 —— 古代</small><p style="font-size:18px;margin:6px 0 16px;letter-spacing:.5px">大雪落满长安街</p><p style="font-size:12.5px;line-height:2;color:#46464c">雪是后半夜停的。他推开门，檐下那盏灯还亮着，灯底下压了一张字条，墨被雪气洇开了半边。</p><p style="font-size:12.5px;line-height:2;color:#46464c">他看了很久，把字条折好，收进袖<span style="display:inline-block;width:1.5px;height:14px;background:#1b1b1d;vertical-align:-2px;margin-left:2px"></span></p><div class="bar">${v('<path d="M5 5h4v14H5zM10.5 5h4v14h-4zM16.5 6l3-.6 1.5 13-3 .6z"/>')}${v('<path d="M4 6h10M4 12h16M4 18h7"/>')}<span>Reading</span>${v('<path d="M5 19l1-4L16 5l3 3L9 18z"/>')}${v('<path d="M4 8h9m5 0h2M4 16h3m5 0h8"/><circle cx="15.5" cy="8" r="2.2"/><circle cx="9.5" cy="16" r="2.2"/>')}</div></div>`,
  phone: `<div class="st" style="background:#d5d6da"><svg class="dt0" width="100%" height="300">${dots(340, 300, 13, "#e4e5e8")}</svg><div class="ph"><div style="position:absolute;left:14px;top:18px;font-size:11px;color:#55555b">12月24日 周四</div><div style="position:absolute;right:14px;top:14px;display:flex">${["#8f9097", "#b4b5bc", "#6d6e75"].map((c) => `<span style="width:22px;height:22px;border-radius:50%;background:${c};margin-left:-7px;border:1.5px solid #eee;overflow:hidden">${v(ci(11, 8, 4, "#f1f1f3") + '<path d="M3 22a8 8 0 0 1 16 0z" fill="#f1f1f3"/>', 22, 'width="19" height="19" class="pp"')}</span>`).join("")}</div>${[["left", 58, "到家没"], ["left", 90, "外面下雪了"], ["right", 126, "看见了"], ["right", 158, "你抬头"], ["left", 194, "…你在楼下？"]].map(([d, y, t]) => `<div class="bb${d === "right" ? " m" : ""}" style="${d}:12px;top:${y}px">${t}</div>`).join("")}<div style="position:absolute;left:12px;right:12px;top:238px;height:32px;border-radius:16px;background:rgba(255,255,255,.8)"></div></div></div>`,
  keepalive: '<div class="st" style="background:#151517;color:#f4f4f5;padding:26px 24px"><div style="letter-spacing:3px;font-size:11px">KEEP ALIVE</div><div style="font-size:52px;font-weight:200;letter-spacing:-1px;margin-top:56px;line-height:1">7:12:40</div><div class="bt2"></div><div style="display:flex;margin-top:62px;font-size:11px;color:#8d8d93"><div>Audio<br><span style="color:#f4f4f5">Running</span></div><i></i><div>Worker<br><span style="color:#f4f4f5">Beat 25914</span></div><i></i><div>Since<br><span style="color:#f4f4f5">11:02</span></div></div></div>'
};
export function store({ app, p, el, over, shut, dt, seal }) {
  const shutUp = (s) => s.lock && !lib.pack(s.id), test = (s) => s.lock ? '<span class="tg">测试中</span>' : "";
  const icon = (s) => shutUp(s) ? `<span class="wr">${seal}</span>` : v(ICON[s.id] || lib.pack(s.id).icon, 48);
  const card = (s) => shutUp(s) ? `<div class="st wr"><span>${seal}</span></div>` : CARD[s.id] || lib.pack(s.id).card;
  const word = (id) => {
    const s = lib.one(id);
    return import("./word.js").then((m) => m.ask(p, { name: s.name, disc: "", seal, open: (w) => lib.unlock(id, w), done: () => ({ html: `<div class="cz">${card(s)}</div>`, go: () => {
      if (lib.rec(id)) lib.get(id);
    } }) }));
  };
  let at = 0, drawn = false;
  const offs = [lib.onChange(() => sync()), pairs.onChange(() => part())];
  const btn = (s) => {
    const b = lib.isBusy(s.id), r = lib.rec(s.id), bad = lib.isWrong(s.id), lk = !b && lib.locked(s.id), t = b || (lk ? r ? "更新" : "口令" : bad && !(r && lib.running(s.id)) ? "重试" : !r ? "获取" : lib.newer(s.id) ? "更新" : "打开");
    if (lk && !(r && !lib.newer(s.id))) return `<button class="gt${!r ? " k" : ""}" data-a="s-word" data-id="${s.id}">${t}</button>`;
    return `<button class="gt${!r ? " k" : ""}" data-a="${t === "打开" || t === "重试" && r && !lib.newer(s.id) ? "s-open" : "s-get"}" data-id="${s.id}"${b ? " disabled" : ""}>${t}</button>`;
  };
  const sub = (s) => lib.isWrong(s.id) && !lib.isBusy(s.id) ? lib.rec(s.id) && !lib.newer(s.id) ? "没有打开" : "下载失败" : s.kind;
  const cell = (s, e) => `<div class="r"><button class="ic" data-a="s-see" data-id="${s.id}" aria-label="${esc(s.name)}">${icon(s)}</button><button class="w" data-a="s-see" data-id="${s.id}"><b>${esc(s.name)}${test(s)}</b><small>${esc(sub(s))}</small></button>${e}</div>`;
  const sw = (s) => `<button class="tg2${lib.rec(s.id)?.on ? " on" : ""}" role="switch" aria-checked="${!!lib.rec(s.id)?.on}" aria-label="${esc(s.name)}" data-a="s-sw" data-id="${s.id}"></button>`;
  function view() {
    const all = lib.all(), have = all.filter((s) => lib.rec(s.id)), box = el(), x = box.querySelector(".sv")?.scrollLeft || 0;
    box.innerHTML = `<div class="tt"><span lang="ja">スクリプト</span><small>脚本</small></div><div class="sg" role="tablist">${["商店", "已添加"].map((t, i) => `<button role="tab" data-a="s-tab" data-i="${i}" aria-selected="${i === at}">${t}${i && have.length ? `<small>${have.length}</small>` : ""}</button>`).join("")}</div>` + (at ? have.map((s) => cell(s, (lib.newer(s.id) ? btn(s) : "") + sw(s))).join("") || '<div class="no">还没有脚本</div>' : `<div class="sv">${all.map((s) => `<div><button class="cd2" data-a="s-see" data-id="${s.id}" data-c="1" aria-label="${esc(s.name)}">${card(s)}</button>${cell(s, btn(s))}</div>`).join("")}</div><div class="h">全部</div>${all.map((s) => cell(s, btn(s))).join("")}`);
    const sv = box.querySelector(".sv");
    if (sv) sv.scrollLeft = x;
    drawn = true;
  }
  const detail = (s) => {
    const n = lib.info(s.id), r = lib.rec(s.id);
    return `<button class="cd2" data-a="shut" aria-label="收起">${card(s)}</button><div class="if">${cell(s, btn(s))}${n ? `<div class="li">版本<i></i><small>${esc(r && lib.newer(s.id) ? `${r.v} → ${n.v}` : r?.v || n.v)}</small></div><div class="li">更新日期<i></i><small>${esc(n.day || "")}</small></div><div class="h2">更新内容</div><p>${esc(n.log || "")}</p>` : ""}${r ? `<button class="rm" data-a="s-rm" data-id="${s.id}">移除</button>` : ""}</div>`;
  };
  const partOf = (e) => {
    const s = e.with && lib.one(e.with), n = pairs.one(e.id);
    if (!s && !n) return '<div class="no">没有脚本</div>';
    return `<div class="pr" data-id="${e.id}">${s ? cell(s, btn(s)) : `<div class="r"><div class="w"><b>配套脚本</b><small>${pairs.state(n)}</small></div><button class="tg2${pairs.off(n) ? "" : " on"}" role="switch" aria-checked="${!pairs.off(n)}" aria-label="配套脚本" data-a="s-pr" data-id="${n.id}"></button></div>`}</div>`;
  };
  const part = () => {
    const x = dt()?.querySelector(".pr");
    if (!x) return;
    const t = document.createElement("template");
    t.innerHTML = partOf(LOOKS.find((l) => l.id === x.dataset.id));
    x.replaceWith(t.content);
  };
  const seen = () => dt().classList.contains("script") && dt().dataset.id;
  function sync() {
    if (drawn) view();
    part();
    const id = seen();
    if (id && !dt().inert) {
      const f = dt().querySelector(".if");
      if (f) {
        const t = document.createElement("template");
        t.innerHTML = detail(lib.one(id));
        f.replaceWith(t.content.querySelector(".if"));
      }
    }
  }
  const leave = (id) => {
    shut();
    p.hideSheet(true);
    return lib.open(id);
  };
  return {
    latest: () => {
      const s = lib.all()[0];
      return s && { id: s.id, name: s.name, jp: s.jp, icon: icon(s) };
    },
    partOf,
    show() {
      view();
      lib.check().catch(() => {
      });
    },
    hide() {
      offs.forEach((f) => f());
    },
    sync,
    acts: {
      "s-word": (t) => word(t.dataset.id),
      "s-tab": (t) => {
        at = +t.dataset.i;
        view();
      },
      "s-get": (t) => lib.get(t.dataset.id),
      "s-open": (t) => leave(t.dataset.id),
      "s-sw": (t) => lib.toggle(t.dataset.id, !lib.rec(t.dataset.id)?.on),
      "s-pr": (t) => pairs.set(t.dataset.id, pairs.off(pairs.one(t.dataset.id))),
      "s-see": (t) => {
        if (shutUp(lib.one(t.dataset.id))) return word(t.dataset.id);
        over(t.dataset.c ? t : t.closest(".r")?.querySelector(".ic") || t.querySelector(".thumb") || t, "script", detail(lib.one(t.dataset.id)));
        dt().dataset.id = t.dataset.id;
        lib.check().catch(() => {
        });
      },
      "s-rm": (t) => {
        const s = lib.one(t.dataset.id);
        p.sheet(`移除「${s.name}」`, '<div class="btns"><button class="soft" data-a="b">内容一起删除</button><button class="black" data-a="a">移除</button></div>', {
          a() {
            p.hideSheet(true);
            return lib.remove(s.id);
          },
          async b() {
            if (await p.ask(`删除「${s.name}」的内容`, "删掉以后找不回来。", "删除")) await lib.remove(s.id, true);
          }
        });
      }
    }
  };
}
