import { toast } from "../core/st.js";
import { esc } from "../core/ui.js";
import * as d from "../core/presets.js";
import { v } from "./world-kit.js";
import { title } from "./preset.js";
import { pickFile } from "./preset-stitch.js";
const ROLE = { system: "系统", user: "用户", assistant: "AI 助手" };
const SIDE = { both: [["mine", "保留我的"], ["author", "使用新版"]], cut: [["keep", "保留"], ["remove", "删除"]], back: [["remove", "不加"], ["keep", "加回来"]] };
const side = (t) => t.kind === "gone" ? SIDE.back : t.kind === "del" || t.kind === "lost" || t.sub === "gone" ? SIDE.cut : SIDE.both;
export function use(V) {
  const { p, acts } = V;
  acts.update = async () => {
    await d.flush();
    const name = d.current();
    let old = await d.base(name), next = null, file = "", ver = "", pl = null, ch = {}, seen = "", more = "", done = false, busy = false;
    const o = V.over("up", `<div class="a1"><button data-a="xback" aria-label="返回">${v("back", 16)}</button><b class="h4">更新预设</b><button data-a="umenu" aria-label="更多">${v("dots", 15)}</button></div><div class="pb"></div><div class="fo"></div>`, {
      umenu: () => p.sheet("更多", `<div class="p4"><button class="p6" data-a="o"><b>补充旧版文件</b><em>${old ? "已有" : ""}</em></button><button class="p6" data-a="b"><b>预设备份</b><em></em></button></div><p class="note">旧版文件是作者上一版的原文件。有了它，就能分清哪些是你改的，需要确认的会少很多。</p>`, { o: () => pickFile(p, (j) => {
        old = j;
        p.hideSheet();
        again();
      }), b: () => {
        p.hideSheet();
        V.backups();
      } }),
      file: () => pickFile(p, (j, n) => {
        next = j;
        file = n;
        ver = d.versionIn(n);
        done = false;
        ch = {};
        seen = more = "";
        again();
      }),
      see(t) {
        seen = seen === t.dataset.i ? "" : t.dataset.i;
        draw();
      },
      more(t) {
        more = more === t.dataset.k ? "" : t.dataset.k;
        draw();
      },
      side(t) {
        ch[t.dataset.i] = { type: t.dataset.v };
        draw();
      },
      every(t) {
        for (const x of pl.tasks) ch[x.id] = { type: side(x)[+t.dataset.k][0] };
        draw();
      },
      async go(t) {
        if (busy) return;
        busy = true;
        t.disabled = true;
        try {
          if (d.current() !== name) {
            toast("预设已经换过了，请回去重新打开。", "warning");
            return;
          }
          if (await V.work(() => d.apply(pl, d.merge(pl, ch), ver))) {
            done = true;
            V.fresh = null;
            V.stale();
            V.tabs();
            V.draw();
            draw(0);
          } else again();
        } finally {
          busy = false;
          if (t.isConnected) t.disabled = false;
        }
      },
      async revert(t) {
        const b = d.memo(name).backups.find((x) => x.why === "更新之前");
        if (!b || busy) return;
        busy = true;
        t.disabled = true;
        try {
          if (await V.work(() => d.restore(b))) {
            V.stale();
            V.tabs();
            V.draw();
            o.end();
            V.say("已恢复旧版");
          }
        } finally {
          busy = false;
          if (t.isConnected) t.disabled = false;
        }
      }
    });
    const pb = o.$(".pb");
    function again() {
      if (!next) {
        draw();
        return;
      }
      pl = d.plan(next, old);
      const was = ch;
      ch = {};
      for (const t of pl.tasks) ch[t.id] = was[t.id] || { type: side(t)[0][0] };
      draw();
    }
    const label = (t) => t.name || title(t.x.p);
    const why = (t) => t.kind === "rx" || t.kind === "js" ? `${t.kind === "rx" ? "正则" : "脚本"}　${t.sub === "gone" ? t.known ? "作者已删除" : "新版里没有" : t.known ? "你和作者都修改过" : "和新版不一样"}` : { del: "作者已删除", lost: "新版里没有", gone: "你以前删掉的", ext: "和新版不一样" }[t.kind] || (t.known ? "你和作者都修改过" : "和新版不一样");
    const say = (f, x) => {
      const y = x[f] ?? d.F[f] ?? "";
      return f === "content" ? y || "（空）" : `${d.FNAME[f]}：${f === "role" ? ROLE[y] || y : f === "injection_position" ? y === 1 ? "聊天中" : "相对" : Array.isArray(y) ? y.join("、") || "全部" : typeof y === "boolean" ? y ? "是" : "否" : y}`;
    };
    const text = (t) => {
      const one = (x) => t.kind === "rx" ? `查找：${x.findRegex || ""}
替换为：${x.replaceString || "（空）"}` : t.kind === "js" ? x.content || "（空）" : t.kind === "both" ? t.fields.map((f) => say(f, x.p)).join("\n") : x.p.content || "（没有内容）";
      if (t.kind === "ext") return [["", "这部分只能整份保留或整份换新"]];
      return t.kind === "both" || t.sub === "both" ? [["我的", one(t.x)], ["新版", one(t.a)]] : [["内容", one(t.x)]];
    };
    const line = (k, l, n, items) => items ? `<button class="u6" data-a="more" data-k="${k}" aria-expanded="${more === k}">${l}<em>${n}</em>${items.length ? v("down", 9) : ""}</button>${more === k && items.length ? `<div class="u7">${items.map((x) => `<p>${esc(x)}</p>`).join("")}</div>` : ""}` : `<div class="u6">${l}<em>${n}</em></div>`;
    function draw(top) {
      const y = top ?? pb.scrollTop, T = pl?.tasks || [], m = d.memo(name);
      pb.innerHTML = `<div class="c1"><div class="c3"><em>当前预设</em><b>${esc(name)}</b><i>${esc(m.ver || "")}</i></div>${done ? "" : `<div class="c3"><em>新版文件</em>${next ? `<b>${esc(file)}</b>` : ""}<button class="go3${next ? " wh" : ""}" data-a="file">${next ? "更换" : "选择文件"}</button></div>`}</div>${done || !pl ? "" : `
${T.length ? `<div class="gh"><b>需要确认</b><em>${T.length}</em></div>${pl.known ? "" : `<div class="u1"><div class="u2"><div class="u3"><b>全部</b><em>选完还能单独改</em></div><div class="u4">${["全部保留我的", "全部使用新版"].map((n, k) => `<button data-a="every" data-k="${k}" class="${T.every((t) => ch[t.id].type === side(t)[k][0]) ? "on" : ""}">${n}</button>`).join("")}</div></div></div>`}` : ""}${T.map((t) => `<div class="u1${seen === t.id ? " op" : ""}"><div class="u2"><button class="u3" data-a="see" data-i="${esc(t.id)}" aria-expanded="${seen === t.id}"><b>${esc(label(t))}</b><em>${why(t)}</em></button><div class="u4">${side(t).map(([k, n]) => `<button data-a="side" data-i="${esc(t.id)}" data-v="${k}" class="${ch[t.id].type === k ? "on" : ""}" aria-pressed="${ch[t.id].type === k}">${n}</button>`).join("")}</div></div>${seen === t.id ? text(t).map(([a, b]) => `<div class="u5">${a ? `<em>${a}</em>` : ""}${esc(b)}</div>`).join("") : ""}</div>`).join("")}
<div class="gh" style="margin-top:15px"><b>自动更新</b></div>${line("add", "新增条目", pl.added.length, pl.added.map((x) => title(x.p)))}${line("fol", "修改条目", pl.follow.length, pl.follow.map((x) => title(x.p)))}${line("", "条目开关", "保持不变")}${line("ext", "自己添加的条目", "全部保留", pl.extra.map((x) => title(x.p)))}${line("par", "生成参数", "使用新版", pl.params.filter((x) => x.a !== x.b).map((x) => `${x.name}　${x.a} → ${x.b}`))}${[["RX", "正则"], ["JS", "脚本"]].map(([k, l]) => pl[k].rows.length ? line(k, l, pl[k].added.length + pl[k].changed.length ? `新增 ${pl[k].added.length}　修改 ${pl[k].changed.length}` : "没有变化", [...pl[k].added.map((n) => `新增　${n}${k === "JS" ? "（先关着）" : ""}`), ...pl[k].changed.map((n) => `修改　${n}`)]) : "").join("")}`}`;
      o.$(".fo").innerHTML = done ? `<div class="f3"><div class="f4"><em>${ver ? "已更新到 " + esc(ver) : "已更新"}</em><button class="lt" data-a="revert">恢复旧版</button></div></div>` : pl ? '<div class="f3"><div class="f4"><em>更新前自动备份</em><button data-a="go">更新</button></div></div>' : "";
      pb.scrollTop = y;
    }
    draw(0);
  };
}
