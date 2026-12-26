import { esc } from "../core/ui.js";
import { B, v } from "./side.js";
const DOTS = "<i></i><i></i><i></i>", X = v("M6 6l12 12M18 6L6 18", 12), CK = v("M6 12.5l4 4 8-9", 9), GRIP = v("M5 8h14M5 12h14M5 16h14", 14);
export const arrow = (n) => `<svg width="${n}" height="${n}" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>`;
export const sz = (on, a, x, l, off) => `<span class="sz" role="switch" tabindex="0" aria-checked="${!!on}" aria-label="${esc(l)}" data-a="${a}" ${x}${off ? ' aria-disabled="true"' : ""}></span>`;
export function line(o) {
  const id = `data-id="${esc(o.id)}"`, name = `<b>${esc(o.name)}</b>${o.small || ""}`;
  const row = o.mode === "pick" ? `<div class="yl" ${B} data-a="yck" ${id} aria-pressed="${!!o.picked}"><i class="yo${o.picked ? " on" : ""}">${CK}</i><div class="yn">${name}</div>${o.right ? `<em class="yk">${o.right}</em>` : ""}</div>` : o.mode === "sort" ? `<div class="yl"><div class="yn">${name}</div>${o.right ? `<em class="yk">${o.right}</em>` : ""}<span class="yd" aria-label="拖动排序">${GRIP}</span></div>` : `<div class="yl"><div class="yn"${o.see ? ` ${B} data-a="ysee" ${id} aria-expanded="${!!o.open}"` : ""}>${name}</div><div class="ye">${o.right ? `<em class="yk">${o.right}</em>` : ""}${o.acts?.length ? `<div class="ym" ${B} data-a="ymore" aria-label="更多">${DOTS}</div>` : '<div class="yp"></div>'}${o.can === false ? "" : sz(o.on, o.a, id, o.name, o.off)}</div>${o.acts?.length ? `<div class="ya" inert>${o.acts.map(([a, t]) => `<span class="yt" ${B} data-a="${a}" ${id}>${t}</span>`).join("")}<div class="ym" ${B} data-a="ymore" aria-label="收起">${X}</div></div>` : ""}</div>`;
  return `<div class="yw${o.on ? "" : " yf"}${o.mode ? " y" + o.mode : ""}" ${id}><div><div class="yr${o.open && !o.mode ? " yo1" : ""}">${row}<div class="yv yv2"><div></div></div><div class="yv yv1"><div>${o.open && !o.mode ? o.body : ""}</div></div></div></div></div>`;
}
export function shape(root) {
  for (const b of root.querySelectorAll(".yb")) {
    const a = [...b.querySelectorAll(":scope>.yw:not(.go)")], on = (e) => e && !e.classList.contains("yf");
    a.forEach((e, i) => {
      const t = on(a[i - 1]) ? 0 : 18, z = on(a[i + 1]) ? 0 : 18;
      e.querySelector(".yr").style.borderRadius = `${t}px ${t}px ${z}px ${z}px`;
    });
  }
}
export function set(w, on) {
  w.classList.toggle("yf", !on);
  w.querySelector(".sz")?.setAttribute("aria-checked", !!on);
}
export function slide(root, w) {
  const open = w && !w.classList.contains("yc");
  for (const e of root.querySelectorAll(".yw.yc")) {
    e.classList.remove("yc");
    e.querySelector(".ya").inert = true;
    e.querySelector(".ye").inert = false;
  }
  if (open) {
    w.classList.add("yc");
    w.querySelector(".ya").inert = false;
    w.querySelector(".ye").inert = true;
  }
}
export function unfold(w, on, body) {
  const r = w.querySelector(".yr"), box = w.querySelector(".yv1>div");
  if (on) box.innerHTML = body;
  void box.offsetWidth;
  r.classList.toggle("yo1", on);
  w.querySelector(".yn").setAttribute("aria-expanded", on);
  if (!on) setTimeout(() => {
    if (!r.classList.contains("yo1")) box.innerHTML = "";
  }, 650);
}
export function askIn(w, text, a, b) {
  const box = w.querySelector(".yv2");
  if (text) box.firstElementChild.innerHTML = `<div class="yq"><span>${esc(text)}</span><div class="yt" ${B} data-a="${a[0]}">${a[1]}</div><div class="yt dk" ${B} data-a="${b[0]}">${b[1]}</div></div>`;
  void box.offsetWidth;
  w.querySelector(".yr").classList.toggle("yo2", !!text);
}
export function dragger(pg, stops, done) {
  let d = null;
  const shift = () => {
    const y = d.now - d.y + pg.scrollTop - d.s, mid = d.top[d.i] + d.h / 2 + y;
    d.e.style.transform = `translateY(${y}px)`;
    let to = 0;
    d.all.forEach((x, j) => {
      if (j !== d.i && d.top[j] + d.tall[j] / 2 < mid + (j > d.i ? 0 : 0)) to++;
    });
    d.to = Math.max(d.low, to);
    d.all.forEach((x, j) => {
      if (j === d.i) return;
      const k = j < d.i ? j : j - 1;
      x.style.transform = j < d.i && k >= d.to ? `translateY(${d.h}px)` : j > d.i && k < d.to ? `translateY(${-d.h}px)` : "";
    });
  };
  const roll = () => {
    if (!d) return;
    const b = pg.getBoundingClientRect(), v2 = d.now < b.top + 60 ? -6 : d.now > b.bottom - 90 ? 6 : 0;
    if (v2) {
      pg.scrollTop += v2;
      shift();
    }
    requestAnimationFrame(roll);
  };
  pg.addEventListener("pointerdown", (e) => {
    const g = e.target.closest(".yd");
    if (!g || d) return;
    e.preventDefault();
    const w = g.closest(".yw"), all = stops(), i = all.indexOf(w);
    if (i < 0) return;
    try {
      g.setPointerCapture(e.pointerId);
    } catch {
    }
    const box = all.map((x) => x.getBoundingClientRect());
    d = { e: w, all, i, to: i, y: e.clientY, now: e.clientY, s: pg.scrollTop, h: box[i].height, top: box.map((b) => b.top), tall: box.map((b) => b.height), low: all[0]?.classList.contains("yw") ? 0 : 1 };
    w.classList.add("yy");
    pg.classList.add("ymv");
    roll();
  });
  pg.addEventListener("pointermove", (e) => {
    if (d) {
      d.now = e.clientY;
      shift();
    }
  });
  const end = (ok) => {
    if (!d) return;
    const { e, all, i, to } = d;
    d = null;
    pg.classList.remove("ymv");
    all.forEach((x) => {
      x.style.transform = "";
    });
    e.classList.remove("yy");
    if (ok && to !== i) {
      const rest = all.filter((x) => x !== e);
      done(e, rest[to - 1] || null);
    }
  };
  pg.addEventListener("pointerup", () => end(true));
  pg.addEventListener("pointercancel", () => end(false));
  return () => !!d;
}
