import { h, esc } from "../core/ui.js";
export function zoom(p, from, list, at) {
  const b = from.getBoundingClientRect(), still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const el = h(`<div class="zm"><style>.zm{position:absolute;inset:0;z-index:30;background:#fff;display:flex;overflow:auto hidden;scroll-snap-type:x mandatory;scrollbar-width:none;cursor:pointer}.zm div{flex:0 0 100%;display:grid;place-items:center;scroll-snap-align:center;padding:max(14px,env(safe-area-inset-top)) 14px max(14px,env(safe-area-inset-bottom));box-sizing:border-box;min-height:0;height:100%}.zm img{display:block;max-width:100%;max-height:100%;min-height:0;border-radius:22px;box-shadow:0 0 0 .5px #d2d2d8}</style>${list.map((s, i) => `<div><img src="${esc(s)}" alt="预览 ${i + 1}"></div>`).join("")}</div>`);
  p.app.append(el);
  el.scrollLeft = at * el.clientWidth;
  const w = p.app.clientWidth, H = p.app.clientHeight, small = `inset(${b.top}px ${Math.max(0, w - b.right)}px ${Math.max(0, H - b.bottom)}px ${Math.max(0, b.left)}px round 15px)`, way = still ? [{ opacity: 0 }, { opacity: 1 }] : [{ clipPath: small, opacity: 0.6 }, { clipPath: "inset(0px 0px 0px 0px round 0px)", opacity: 1 }], o = { duration: still ? 200 : 520, easing: "cubic-bezier(.3,.75,.2,1)" };
  el.animate(way, o);
  let gone = false;
  el.addEventListener("click", (e) => {
    e.stopPropagation();
    if (gone) return;
    gone = true;
    el.animate([...way].reverse(), { ...o, fill: "forwards" }).onfinish = () => el.remove();
  });
}
