import { settings, save, toast } from "../core/st.js";
import { esc } from "../core/ui.js";
import { shrink, keep } from "../core/images.js";
import { v, I, BOX, place } from "../core/decor.js";
import { rise } from "./chat-panel.js";
const B = 'role="button" tabindex="0"', cap = (x, a, b) => Math.min(b, Math.max(a, x));
const MOVE = "M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3";
export async function changePic(kind, key, done) {
  const s = settings(), cur = s.images[key] || "", word = kind === "f" ? "花" : "雨滴";
  const p = await rise("picture", word + "的图片", `<div class="ht"><div><div class="hn">${word}的图片</div><div class="hj">${kind === "f" ? "用在角色消息" : "用在用户消息"}</div></div></div><div class="hl pm"><div class="pl" ${B} data-a="file">从相册选一张</div><label class="pl">图片链接<input inputmode="url" placeholder="https://" value="${esc(/^https?:/.test(cur) ? cur : "")}"><span ${B} data-a="url">使用</span></label>${cur ? `<div class="pl" ${B} data-a="move">调整位置</div><div class="pl dim" ${B} data-a="reset">恢复默认</div>` : ""}<input type="file" accept="image/*" hidden></div>`, { z: 3600 });
  const file = p.$("input[type=file]"), url = p.$(".pl input");
  const go = async (u, at, data) => {
    let img;
    try {
      img = await size(u);
    } catch {
      toast(data ? "这张图打不开，换一张试试。" : "这个链接打不开图片，检查一下再试。", "warning");
      return false;
    }
    p.hide();
    await adjust(kind, u, img, at, async (crop) => {
      s.images[key] = data ? await keep(data) : u;
      s.crops[key] = crop;
      save();
      done();
    });
    return true;
  };
  p.actions({
    hide: () => p.hide(),
    file: () => file.click(),
    move: () => go(cur, s.crops[key] || { x: 0.5, y: 0.5, z: 1 }),
    url: () => {
      const u = url.value.trim();
      if (/^https?:\/\//.test(u)) return go(u);
      url.focus();
    },
    reset() {
      delete s.images[key];
      delete s.crops[key];
      save();
      p.hide();
      done();
    }
  });
  file.addEventListener("change", async () => {
    const f = file.files[0];
    if (!f) return;
    file.value = "";
    try {
      const d = await shrink(f);
      await go("data:image/jpeg;base64," + d, null, d);
    } catch (e) {
      console.error("[McLiko]", e);
      toast("这张图打不开，换一张试试。", "error");
    }
  });
}
const size = (u) => new Promise((ok, no) => {
  const i = new Image();
  i.onload = () => i.naturalWidth ? ok(i.naturalWidth / i.naturalHeight) : no(new Error());
  i.onerror = no;
  i.src = u;
});
async function adjust(kind, u, r, at, commit) {
  const START = { x: 0.5, y: 0.5, z: 1.55 }, s = { ...START, ...at, r }, b = BOX[kind], MAX = 3.2, f = kind === "f";
  const p = await rise("adjust", "调整位置", `<div class="j1"><div ${B} data-a="hide">取消</div><div>调整位置<small>${f ? "花" : "雫"}に、透かす</small></div><div ${B} data-a="ok">完成</div></div>
<div class="jw"><div class="j2"><div class="j3"></div><div class="j4"></div><b></b></div><div class="jh">${v(13, 1.8, MOVE)}<span>拖动图片，选${f ? "花" : "雨滴"}里透出的风景</span></div></div>
<div class="j5">缩小<div class="j6" role="slider" tabindex="0" aria-label="放大缩小" aria-valuemin="0" aria-valuemax="100"><i></i></div>放大</div>
<div class="j7"><span>聊天里<br>的样子</span><div class="j8"><i></i><b></b></div><div class="j9" ${B} data-a="mid">回到中间</div></div>`, { z: 3700, cls: "aj " + (f ? "fl" : "dr"), top: 60 });
  const st = p.$(".j2"), sl = p.$(".j6"), back = p.$(".j3"), front = p.$(".j4"), mini = p.$(".j8 i");
  let W = 0, H = 0, w = 0, h = 0;
  const big = () => {
    const wide = r >= w / h, bw = wide ? h * s.z * r : w * s.z;
    return [bw, bw / r];
  };
  function draw() {
    W = st.clientWidth;
    H = st.clientHeight;
    w = Math.min(322, W - 24);
    h = w * b.h / b.w;
    s.x = cap(s.x, 0, 1);
    s.y = cap(s.y, 0, 1);
    const [bw, bh] = big(), X = (W - w) / 2 + (w - bw) * s.x, Y = (H - h) / 2 + (h - bh) * s.y;
    for (const e of [back, front]) {
      e.style.backgroundSize = `${bw}px ${bh}px`;
      e.style.backgroundPosition = `${X}px ${Y}px`;
    }
    st.style.setProperty("--sw", `${w}px ${h}px`);
    const a = place(kind, u, s);
    mini.style.backgroundSize = a.size;
    mini.style.backgroundPosition = a.pos;
    const k = (s.z - 1) / (MAX - 1);
    p.$(".j6 i").style.left = `calc(9px + ${k.toFixed(4)} * (100% - 18px))`;
    sl.setAttribute("aria-valuenow", Math.round(k * 100));
  }
  function zoom(z) {
    const [a, c2] = big(), mx = ((a - w) * s.x + w / 2) / a, my = ((c2 - h) * s.y + h / 2) / c2;
    s.z = cap(z, 1, MAX);
    const [d, e] = big();
    s.x = d - w > 0.5 ? (mx * d - w / 2) / (d - w) : 0.5;
    s.y = e - h > 0.5 ? (my * e - h / 2) / (e - h) : 0.5;
    draw();
  }
  const im = place(kind, u, s).image;
  for (const e of [back, front, mini]) e.style.backgroundImage = im;
  const on = new Map();
  let gap = 0, z0 = 1;
  const far = () => {
    const [m, n] = [...on.values()];
    return Math.hypot(m[0] - n[0], m[1] - n[1]) || 1;
  };
  st.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    on.set(e.pointerId, [e.clientX, e.clientY]);
    st.setPointerCapture(e.pointerId);
    if (on.size === 2) {
      gap = far();
      z0 = s.z;
    }
  });
  st.addEventListener("pointermove", (e) => {
    const q = on.get(e.pointerId);
    if (!q) return;
    const dx = e.clientX - q[0], dy = e.clientY - q[1];
    on.set(e.pointerId, [e.clientX, e.clientY]);
    p.$(".jh").classList.add("jx");
    if (on.size === 2) {
      zoom(z0 * far() / gap);
      return;
    }
    if (on.size > 2) return;
    const [bw, bh] = big();
    if (bw - w > 0.5) s.x -= dx / (bw - w);
    if (bh - h > 0.5) s.y -= dy / (bh - h);
    draw();
  });
  for (const n of ["pointerup", "pointercancel"]) st.addEventListener(n, (e) => on.delete(e.pointerId));
  let held = false;
  const slide = (e) => {
    const q = sl.getBoundingClientRect();
    zoom(1 + cap((e.clientX - q.left - 9) / (q.width - 18), 0, 1) * (MAX - 1));
  };
  sl.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    held = true;
    sl.setPointerCapture(e.pointerId);
    slide(e);
  });
  sl.addEventListener("pointermove", (e) => {
    if (held) slide(e);
  });
  for (const n of ["pointerup", "pointercancel"]) sl.addEventListener(n, () => {
    held = false;
  });
  sl.addEventListener("keydown", (e) => {
    const d = { ArrowLeft: -0.1, ArrowRight: 0.1 }[e.key];
    if (d) {
      e.preventDefault();
      zoom(s.z + d);
    }
  });
  let busy = false;
  p.actions({
    hide: () => p.hide(),
    mid() {
      Object.assign(s, START);
      draw();
    },
    async ok() {
      if (busy) return;
      busy = true;
      const n = (x) => +x.toFixed(4);
      try {
        await commit({ x: n(s.x), y: n(s.y), z: n(s.z), r: n(r) });
        p.hide();
      } catch (e) {
        console.error("[McLiko]", e);
        toast("没有存成功，再点一次「完成」试试。", "error");
        busy = false;
      }
    }
  });
  const re = () => draw();
  window.addEventListener("resize", re);
  const c = p.onClose;
  p.onClose = () => {
    window.removeEventListener("resize", re);
    c?.();
  };
  draw();
}
