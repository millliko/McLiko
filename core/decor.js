import { settings, stModule } from "./st.js";
import { FLOWER } from "./ui.js";
import { cssUrl } from "./images.js";
export const PETAL = FLOWER[0];
export const v = (w, s, p) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" stroke-width="${s}" aria-hidden="true">${p.split("|").map((d) => `<path d="${d}"/>`).join("")}</svg>`;
export const bloom = (w, n = 5) => `<svg class="mcliko-f" width="${w}" height="${w}" viewBox="0 0 24 24" aria-hidden="true">${FLOWER.map((d, i) => `<path${i < n ? ' class="o"' : ""} d="${d}"/>`).join("")}</svg>`;
export const petal = (w, drop) => `<svg class="mcliko-f" width="${w}" height="${+(w * 1.46).toFixed(2)}" viewBox="9.4 2.1 5.2 7.6" aria-hidden="true"><path${drop ? ' transform="rotate(180 12 5.9)"' : ""} d="${PETAL}"/></svg>`;
export const I = {
  back: "M14.5 5.5L8 12l6.5 6.5",
  down: "M6 9l6 6 6-6",
  left: "M14 6l-6 6 6 6",
  right: "M10 6l6 6-6 6",
  two: "M4 9h16M11 15h9",
  book: "M12 6.5C10 5 7 4.5 3.5 4.8v13C7 17.5 10 18 12 19.500c2-1.500 5-2 8.500-1.700v-13C17 4.500 14 5 12 6.500zm0 0v13",
  pen: "M4 20h16M6.5 15.5l1-3.500L16 3.500l2.800 2.800-8.600 8.500z",
  opt: "M4 7h16M4 12h11M4 17h16",
  plus: "M12 5v14M5 12h14",
  note: "M19 13V6.500a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h6zM19 13h-4a2 2 0 0 0-2 2v4.500M9 9h6M9 12.500h3",
  find: "M10.5 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.500 15.500L20 20",
  out: "M14 4h6v6M20 4l-8 8M10 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-4",
  close: "M6 6l12 12M18 6L6 18"
};
const FL = FLOWER.join("");
const PARTS = {
  f: [
    [FL, 0.42, "translate(308 -8) rotate(20 34 34) scale(3.617) translate(-2.6 -1.6)", 1],
    [FL, 1, "translate(243 13) rotate(-10 30.5 30.5) scale(3.2447) translate(-2.6 -1.6)"],
    [FL, 0.9, "translate(308 42) rotate(30 15.5 15.5) scale(1.6489) translate(-2.6 -1.6)"],
    ...[[222, 6, 62, 3.35, 4.89, 1.2885, 0.8], [201, 33, -38, 4.8, 7.01, 1.8462, 0.95], [223, 61, 24, 3, 4.38, 1.1538, 0.85], [181, 62, 78, 3.7, 5.4, 1.4231, 0.6]].map(([x, y, r, a, b, s, o]) => [PETAL, o, `translate(${x} ${y}) rotate(${r} ${a} ${b}) scale(${s}) translate(-9.4 -2.1)`])
  ],
  d: [[104, 38, 2.2115, 1], [128, 32, 1.1538, 0.7], [124, 60, 1.6346, 0.9], [92, 66, 1.0577, 0.6], [40, 76, 2.5, 1], [28, 104, 1.1538, 0.65], [168, 90, 2.0192, 1], [208, 72, 1.1538, 0.65], [114, 103, 1.1538, 0.7]].map(([x, y, s, o]) => [PETAL, o, `translate(${x} ${y}) scale(${s}) rotate(180 2.6 3.8) translate(-9.4 -2.1)`])
};
export const BOX = { f: { x: 176, y: -14, w: 208, h: 96 }, d: { x: 20, y: 24, w: 202, h: 96 } };
const uri = (s) => `url("data:image/svg+xml,${encodeURIComponent(s).replace(/'/g, "%27").replace(/\(/g, "%28").replace(/\)/g, "%29")}")`;
const draw = (k, attr) => {
  const b = BOX[k];
  return `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${b.x} ${b.y} ${b.w} ${b.h}'><filter id='b'><feGaussianBlur stdDeviation='.25'/></filter>${PARTS[k].map(([d, o, t, blur]) => `<path d='${d}' opacity='${o}' transform='${t}'${attr || (blur ? " filter='url(#b)'" : "")}/>`).join("")}</svg>`;
};
const edge = (k, c) => uri(draw(k, ` fill='none' stroke='${c}' stroke-opacity='${k === "f" ? 0.22 : 0.42}' stroke-width='.55' vector-effect='non-scaling-stroke'`));
export const SHAPES = {
  "--mcliko-mf": uri(draw("f")),
  "--mcliko-md": uri(draw("d")),
  "--mcliko-ef": edge("f", "#5a6673"),
  "--mcliko-ed": edge("d", "#5a6673"),
  "--mcliko-efw": edge("f", "#636368"),
  "--mcliko-edw": edge("d", "#636368"),
  "--mcliko-m5": uri(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='2.6 1.6 18.8 18.8'>${FLOWER.map((d) => `<path d='${d}'/>`).join("")}</svg>`),
  "--mcliko-m1": uri(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='9.4 2.1 5.2 7.6'><path d='${PETAL}'/></svg>`)
};
export const shapeCss = () => Object.entries(SHAPES).map(([k, x]) => `${k}:${x}`).join(";");
export function place(kind, u, at = {}) {
  const b = BOX[kind], z = Math.max(1, Number(at.z) || 1), wide = (Number(at.r) || 1) >= b.w / b.h;
  const n = (x) => +(100 * Math.min(1, Math.max(0, x ?? 0.5))).toFixed(2) + "%";
  return { image: cssUrl(u), size: at.r ? wide ? `auto ${+(z * 100).toFixed(2)}%` : `${+(z * 100).toFixed(2)}% auto` : "cover", pos: `${n(at.x)} ${n(at.y)}` };
}
const K = 8;
function soften(d, w, h, r) {
  const a = new Float32Array(d), b = new Float32Array(d.length), n = r * 2 + 1, lim = (x, m) => x < 0 ? 0 : x >= m ? m - 1 : x;
  for (let k = 0; k < 3; k++) for (const [s, t, len, rows, step, line] of [[a, b, w, h, 4, w * 4], [b, a, h, w, w * 4, 4]])
    for (let y = 0; y < rows; y++) for (let c = 0; c < 3; c++) {
      const o = y * line + c;
      let sum = 0;
      for (let i = -r; i <= r; i++) sum += s[o + lim(i, len) * step];
      for (let x = 0; x < len; x++) {
        t[o + x * step] = sum / n;
        sum += s[o + lim(x + r + 1, len) * step] - s[o + lim(x - r, len) * step];
      }
    }
  return a;
}
const picture = async (src) => {
  const i = new Image();
  i.crossOrigin = "anonymous";
  i.src = src;
  await i.decode();
  return i;
};
function cover(g, img, x, y, w, h) {
  const k = Math.max(w / img.naturalWidth, h / img.naturalHeight), sw = w / k, sh = h / k;
  g.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, x, y, w, h);
}
async function fog(bg, faces, W, H) {
  const w = Math.ceil(W / K), h = Math.ceil(H / K), cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const g = cv.getContext("2d", { willReadFrequently: true });
  g.fillStyle = "#f7f8fa";
  g.fillRect(0, 0, w, h);
  let own = false;
  if (bg) try {
    cover(g, await picture(bg), 0, 0, w, h);
    g.getImageData(0, 0, 1, 1);
    own = true;
  } catch {
    cv.width = w;
    g.fillStyle = "#f7f8fa";
    g.fillRect(0, 0, w, h);
  }
  if (!own) {
    const pic = await Promise.all(faces.map((s) => s ? picture(s).catch(() => null) : null)), u = 1 / K;
    for (const [i, x, y, a2, b, o] of [[0, -0.15, -50 * u, 0.85, 190 * u, 0.3], [1, 0.5, -50 * u, 0.7, 190 * u, 0.3], [0, 0.3, h * 0.42, 0.9, h * 0.22, 0.13], [0, -0.1, h * 0.82, 0.7, h * 0.3, 0.22], [1, 0.45, h * 0.82, 0.7, h * 0.3, 0.24]]) if (pic[i]) {
      g.globalAlpha = o;
      cover(g, pic[i], x * w, y, a2 * w, b);
    }
    g.globalAlpha = 1;
  }
  let im;
  try {
    im = g.getImageData(0, 0, w, h);
  } catch {
    return null;
  }
  const a = soften(im.data, w, h, 3), avg = [0, 0, 0];
  for (let i = 0; i < a.length; i += 4) {
    const l = a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11;
    for (let c = 0; c < 3; c++) {
      im.data[i + c] = l + (a[i + c] - l) * 0.9;
      avg[c] += im.data[i + c];
    }
  }
  g.putImageData(im, 0, 0);
  const m = avg.map((x) => x / (w * h)), light = (m[0] * 0.3 + m[1] * 0.59 + m[2] * 0.11) / 255;
  const veil = own ? 0.7 + 0.14 * Math.min(1, Math.max(0, (0.55 - light) / 0.3)) : 0;
  return { url: cv.toDataURL("image/png"), veil, base: `rgb(${m.map((x, i) => Math.round(x * (1 - veil) + [247, 248, 250][i] * veil)).join(",")})` };
}
export function mist(scope, faces) {
  const box = document.createElement("div");
  box.id = "mcliko-mist";
  box.setAttribute("aria-hidden", "true");
  box.innerHTML = '<div class="mcliko-fog"><i></i><i></i><b></b></div>';
  document.body.append(scope.el(box));
  const [A, B] = box.querySelectorAll("i"), veil = box.querySelector("b"), bg1 = document.getElementById("bg1");
  let last = "", seq = 0, front = A, timer;
  const find = () => {
    for (const s of ["#bg_custom", "#bg1"]) {
      const e = document.querySelector(s), m = e && /url\((["']?)(.*?)\1\)/.exec(e.style.backgroundImage || getComputedStyle(e).backgroundImage);
      if (m && !/__transparent/.test(m[2])) return m[2];
    }
    return "";
  };
  async function paint() {
    const W = window.innerWidth, H = Math.max(window.innerHeight, W < 700 ? screen.height : 0);
    box.style.width = W + "px";
    box.style.height = H + "px";
    if (!document.body.classList.contains("mcliko-chat") || settings().skin === "white") return;
    const bg = find(), f = faces(), key = [bg, bg ? "" : f.join(), W, H].join("|");
    if (key === last) return;
    const my = ++seq, r = await fog(bg, f, W, H).catch(() => null);
    if (my !== seq || scope.closed || !r) return;
    last = key;
    const back = front === A ? B : A;
    back.style.backgroundImage = `url(${r.url})`;
    back.style.opacity = 1;
    front.style.opacity = 0;
    front = back;
    veil.style.backgroundColor = `rgba(247,248,250,${r.veil.toFixed(3)})`;
    const st = document.documentElement.style;
    st.setProperty("--mcliko-base", r.base);
    st.setProperty("--mcliko-fog", `url(${r.url})`);
    st.setProperty("--mcliko-veil", veil.style.backgroundColor);
  }
  const later = () => {
    clearTimeout(timer);
    timer = setTimeout(() => paint().catch((e) => console.warn("[McLiko]", e)), 120);
  };
  scope.observe(bg1, { attributes: true, attributeFilter: ["style", "class"] }, later);
  scope.on(window, "resize", later);
  scope.add(() => {
    clearTimeout(timer);
    for (const k of ["base", "fog", "veil"]) document.documentElement.style.removeProperty("--mcliko-" + k);
  });
  return later;
}
