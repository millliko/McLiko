import { ctx } from "../core/st.js";
import { esc } from "../core/ui.js";
import * as d from "../core/presets.js";
import { v } from "./world-kit.js";
import { title } from "./preset.js";
const tr = (k, en, zh) => {
  const x = ctx().translate?.(en, k);
  return x && x !== en && x !== k ? x : zh;
};
const opt = (a, now) => a.map(([k, n]) => `<option value="${esc(k)}"${String(k) === String(now) ? " selected" : ""}>${esc(n)}</option>`).join("");
const TAGS = ["自改", "自缝", "自建"];
const TRIG = () => [["normal", "Normal", "正常"], ["continue", "Continue", "继续"], ["impersonate", "Impersonate", "AI 帮答"], ["swipe", "Swipe", "滑动"], ["regenerate", "Regenerate", "重新生成"], ["quiet", "Quiet", "静默"]].map(([k, en, zh]) => [k, tr(en, en, zh)]);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export const tagsHtml = (t) => `<div class="tq">${["", ...TAGS].map((n) => `<button aria-pressed="${t === n}" data-a="tag" data-t="${n}">${n || "无"}</button>`).join("")}<input placeholder="自定义" maxlength="10" aria-label="自定义标记" value="${esc(!t || TAGS.includes(t) ? "" : t)}"></div>`;
export function tagsBind(el) {
  const box = el.querySelector(".tq"), inp = box.querySelector("input"), on = (b) => box.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
  inp.addEventListener("input", () => on(inp.value.trim() ? null : box.firstElementChild));
  return { tag(t) {
    inp.value = "";
    on(t);
  }, read: () => inp.value.trim() || box.querySelector("[aria-pressed=true]")?.dataset.t || "" };
}
export function above(el, onKey) {
  const vv = globalThis.visualViewport;
  if (!vv) return () => {
  };
  const fit = () => {
    const up = vv.height < window.innerHeight - 120;
    el.style.height = up ? vv.height + "px" : "";
    el.style.top = up ? vv.offsetTop + "px" : "";
    el.classList.toggle("kb", up);
    if (up) onKey?.();
  };
  vv.addEventListener("resize", fit);
  vv.addEventListener("scroll", fit);
  return () => {
    vv.removeEventListener("resize", fit);
    vv.removeEventListener("scroll", fit);
  };
}
export function use(V) {
  const { p, acts } = V;
  acts.edit = (t) => V.cats()[V.cat] === "正则" ? V.editRegex(t.dataset.id) : page(t.dataset.id);
  acts.fresh = () => page("");
  function page(id) {
    const now = d.live(), old = id && now.list.find((x2) => x2.id === id);
    if (id && !old) return V.draw();
    const x = old?.p || d.fresh(), can = d.canEdit(x), text = !x.marker, src = d.sourceOf(x.identifier), secs = V.sections(), openSet = V.st().open;
    const at = old ? secs.findIndex((s) => s.items.some((y) => y.id === id)) : Math.max(0, secs.findIndex((s, i) => openSet?.has(s.g + "#" + i)));
    const others = (s) => s.items.filter((y) => y.id !== id), T = TRIG();
    let trig = [...x.injection_trigger || []], forbid = !!x.forbid_overrides;
    const where = (i) => opt([[0, "最前面"], ...others(secs[i]).map((y, k) => [k + 1, `「${title(y.p)}」之后`])], old && i === at ? secs[i].items.findIndex((y) => y.id === id) : others(secs[i]).length);
    const sel = (l, k, o2, c = "") => `<label class="fi ${c}"><span>${l}</span><i class="iw"><select data-k="${k}"${can ? "" : " disabled"}>${o2}</select>${v("down", 11)}</i></label>`;
    const num = (l, k, n) => `<label class="fi dp"><span>${l}</span><input class="iw" type="number" inputmode="numeric" min="0" max="9999" data-k="${k}" value="${esc(n)}"${can ? "" : " disabled"}></label>`;
    const o = V.over("pe", `<div class="a1"><button data-a="xback" aria-label="返回">${v("back", 16)}</button><b class="h4">${old ? "编辑条目" : "新增条目"}</b></div><div class="pb"><div class="rw"><label class="fi"><span>名称</span><input class="iw" data-k="name" value="${esc(x.name || "")}"${can ? "" : " disabled"}></label></div>
<div class="rw">${sel(tr("Role", "Role", "身份"), "role", opt([["system", tr("System", "System", "系统")], ["user", tr("User", "User", "用户")], ["assistant", tr("AI Assistant", "AI Assistant", "AI 助手")]], x.role || "system"))}<div class="fi"><span>${tr("Triggers", "Triggers", "触发器")}</span><button class="iw" data-a="trig"${can ? "" : " disabled"}><b></b>${v("down", 11)}</button></div></div>
<div class="rw">${sel(tr("prompt_manager_position", "Position", "位置"), "pos", opt([[0, tr("prompt_manager_relative", "Relative", "相对")], [1, tr("prompt_manager_in_chat", "In-chat", "聊天中")]], x.injection_position ?? 0))}${num(tr("prompt_manager_depth", "Depth", "深度"), "depth", x.injection_depth ?? 4)}${num(tr("prompt_manager_order", "Order", "排序"), "order", x.injection_order ?? 100)}</div>
<div class="tp"><div class="lq">${tr("Prompt", "Prompt", "提示词")}${d.canForbid(x.identifier) ? `<button class="cb" role="checkbox" data-a="forbid" aria-checked="${forbid}"><i>${v("ok", 9)}</i>${tr("prompt_manager_forbid_overrides", "Forbid Overrides", "禁止覆盖")}</button>` : ""}</div>${text ? '<textarea class="tx" spellcheck="false" aria-label="提示词"></textarea>' : `<div class="tx no2">这一条的内容由酒馆自动填入，这里不能改。${src ? `<br>来源：${esc(src)}` : ""}</div>`}</div>
<div class="rw">${secs.length > 1 ? `<label class="fi"><span>分组</span><i class="iw"><select data-k="sec">${opt(secs.map((s, i) => [i, s.name || "不在分组里"]), at)}</select>${v("down", 11)}</i></label>` : ""}<label class="fi"><span>放在</span><i class="iw"><select data-k="at">${where(at)}</select>${v("down", 11)}</i></label></div>
<div class="rw"><div class="fi"><span>标记</span>${tagsHtml(d.marks()[id] || "")}</div></div></div>
<div class="ft">${old && !x.system_prompt && !x.marker ? '<button data-a="del">删除</button>' : ""}${x.system_prompt && d.original(x.identifier) ? '<button data-a="reset">重置</button>' : ""}<button class="m" data-a="ok">保存</button></div>`, {
      tag: (t) => tags.tag(t),
      forbid(t) {
        forbid = !forbid;
        t.setAttribute("aria-checked", forbid);
      },
      trig() {
        p.sheet(tr("Triggers", "Triggers", "触发器"), `<div class="p4">${T.map(([k, n]) => `<button class="p6${trig.includes(k) ? " on" : ""}" data-a="t" data-k="${k}" aria-pressed="${trig.includes(k)}"><b>${esc(n)}</b><i class="ck${trig.includes(k) ? " on" : ""}">${v("ok", 10)}</i></button>`).join("")}</div><p class="note">一个都不选就是全部。</p><button class="ok" data-a="_hide">完成</button>`, {
          t(b) {
            const k = b.dataset.k, on = !trig.includes(k);
            trig = T.map((y) => y[0]).filter((y) => y === k ? on : trig.includes(y));
            b.classList.toggle("on", on);
            b.setAttribute("aria-pressed", on);
            b.querySelector(".ck").classList.toggle("on", on);
            names();
          }
        });
      },
      reset() {
        const r = d.original(x.identifier);
        g("name").value = r.name;
        g("content").value = r.content;
        if ("forbid_overrides" in r) {
          forbid = r.forbid_overrides;
          o.$("[data-a=forbid]")?.setAttribute("aria-checked", forbid);
        }
      },
      async del() {
        if (!await p.ask("删除条目", `「${title(x)}」会从这套预设里删掉。删之前会自动备份，可以恢复。`, "删除")) return;
        const s = d.snap();
        if (await V.work(() => d.layout(d.live().list.filter((y) => y.id !== id), "删除条目之前", { drop: id }))) {
          d.setMark(id, "");
          s.after = d.mark();
          done();
          V.draw();
          V.say("已删除 1 条", () => d.rollback(s));
        }
      },
      ok: store
    }, async () => same(read(), first) || p.ask("还没有保存", "刚才改的不会留下。", "不保存", "继续编辑"));
    const el = o.el, g = (k) => k === "content" ? o.$("textarea") : o.$(`[data-k=${k}]`), tags = tagsBind(el);
    if (text) g("content").value = x.content || "";
    const names = () => {
      o.$("[data-a=trig] b").textContent = trig.length ? T.filter((y) => trig.includes(y[0])).map((y) => y[1]).join("、") : "全部";
    };
    const depth = () => el.querySelectorAll(".dp").forEach((e) => {
      const off2 = g("pos").value !== "1";
      e.classList.toggle("off", off2);
      e.querySelector("input").disabled = off2 || !can;
    });
    const int = (k, n) => {
      const y = Math.round(+g(k).value);
      return g(k).value !== "" && Number.isFinite(y) ? Math.min(9999, Math.max(0, y)) : n;
    };
    const read = () => ({ name: g("name").value, content: text ? g("content").value : null, role: g("role").value, pos: g("pos").value, depth: g("depth").value, order: g("order").value, trig, forbid, sec: g("sec")?.value, at: g("at").value, tag: tags.read() });
    names();
    depth();
    const first = structuredClone(read());
    const off = above(el, () => {
      const a = g("content");
      if (a && p.root.activeElement === a) o.$(".tp").scrollIntoView({ block: "start" });
    });
    o.gone = off;
    const done = () => o.end();
    el.addEventListener("change", (e) => {
      if (e.target.dataset.k === "pos") depth();
      if (e.target.dataset.k === "sec") g("at").innerHTML = where(+e.target.value);
    });
    async function store() {
      const c = read();
      if (can && !c.name.trim()) {
        g("name").focus();
        return;
      }
      const patch = can ? { name: c.name.trim() === String(x.name || "").trim() ? x.name : c.name.trim(), role: c.role, injection_position: +c.pos, injection_depth: int("depth", x.injection_depth ?? 4), injection_order: int("order", x.injection_order ?? 100), injection_trigger: trig, forbid_overrides: forbid } : {};
      if (text) patch.content = c.content;
      for (const k of Object.keys(patch)) if (old && same(patch[k], x[k] ?? d.F[k] ?? (k === "content" || k === "name" ? "" : void 0))) delete patch[k];
      const si = +(c.sec ?? at), pos = +c.at, moved = !old || si !== at || pos !== secs[at].items.findIndex((y) => y.id === id);
      if (d.current() !== now.name) {
        V.say("预设已经换过了，没有保存");
        return;
      }
      if (!moved) {
        if (Object.keys(patch).length) d.rewrite(id, patch, V.fail);
        d.setMark(id, c.tag);
        done();
        V.draw();
        return;
      }
      const cur = new Map(d.live().list.map((y) => [y.id, y])), fresh = (y) => cur.get(y.id);
      const item = { id: old?.id || x.identifier, p: { ...cur.get(id)?.p || x, ...patch }, on: old ? cur.get(id)?.on ?? old.on : true, g: secs[si].g };
      const next = secs.flatMap((s, i) => {
        const a = others(s).map(fresh).filter(Boolean);
        if (i === si) a.splice(pos, 0, item);
        return a;
      });
      if (!secs[si].name && secs.length === 1) d.settle(next, (y) => y === item);
      if (await V.work(() => d.layout(next, old ? "移动条目之前" : "新增条目之前"))) {
        d.setMark(item.id, c.tag);
        done();
        V.reveal(item.id);
      }
    }
  }
}
