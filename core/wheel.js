const ICONS = [
  '<path d="M12 3C5 3 1.7 7 1.7 11.3c0 3.1 1.6 5.4 4.3 7L5 21.6l5.6-2.1c7.5.6 11.7-3.5 11.7-8.2C22.3 6.7 18.3 3 12 3Z"/><g class="dots" stroke="none" fill="currentColor"><circle cx="8" cy="11.5" r="1.05"/><circle cx="12" cy="11.5" r="1.05"/><circle cx="16" cy="11.5" r="1.05"/></g>',
  '<rect x="4" y="2.5" width="16.7" height="19" rx="4"/><path d="M2 8h3M2 16h3"/><g class="inside" fill="none"><circle cx="12.5" cy="9" r="2.3"/><path d="M8.5 16.5c.3-4 7.7-4 8 0"/></g>',
  '<path d="M12 2.3c3.1-3.3 7.8.6 5.6 4.4 5.8-1.3 7.2 6.2 1.4 7.4 4 4.1-1.7 9.5-5.6 5.2-2.1 5.4-9.2 2.4-7.1-2.9-5.6 1-7.1-6.4-1.4-7.5C.8 5 6.6-.6 10.5 3.6Z"/><circle class="inside" cx="12" cy="12" r="2.3"/>',
  '<circle cx="12" cy="7" r="4.1"/><path d="M3.8 19C4.8 11.3 19.2 11.3 20.2 19c.4 3.3-16.8 3.3-16.4 0Z"/>'
];
export const LABELS = ["消息", "通讯录", "发现", "我的"], JP = ["トーク", "連絡先", "みつける", "マイ"];
const rad = Math.PI / 180, mod = (x) => (x % 4 + 4) % 4, clamp = (v) => Math.max(0, Math.min(1, v));
export function wheel(main, onPick) {
  const nav = document.createElement("nav");
  nav.className = "wheel";
  nav.setAttribute("aria-label", "角落导航");
  nav.innerHTML = '<svg class="disc" width="186" height="186"><circle cx="186" cy="186" stroke="#ddd" fill="none"/><path stroke="#222"/><circle r="2.5"/></svg><div class="caption"></div>';
  main.append(nav);
  const cap = nav.querySelector(".caption"), [arc, dot] = nav.querySelectorAll("circle"), line = nav.querySelector("path");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let t = 0, pos = 0, chosen = 0, frame, timer, gesture;
  const buttons = ICONS.map((ic, i) => {
    const b = document.createElement("button");
    b.innerHTML = `<svg viewBox="0 0 24 24">${ic}</svg>`;
    nav.append(b);
    b.onclick = (e) => {
      if (!e.detail) tap(i);
    };
    return b;
  });
  function paint() {
    const r = 30 + 72 * t, R = 58 + 74 * t, d = 186 - r / Math.SQRT2, index = mod(Math.round(pos));
    nav.style.clipPath = "circle(" + (84 + 100 * t) + "px at 100% 100%)";
    nav.style.background = `radial-gradient(circle at 100% 100%,#fff ${54 + 100 * t}px,rgba(255,255,255,0) ${84 + 100 * t}px)`;
    arc.setAttribute("r", r);
    dot.setAttribute("cx", d);
    dot.setAttribute("cy", d);
    const from = d - (4 + 2 * t), to = d - (8 + 3 * t);
    line.setAttribute("d", `M${from} ${from}L${to} ${to}`);
    cap.style.opacity = clamp(2 * t - 1);
    cap.innerHTML = JP[index] + "<span>" + LABELS[index] + "</span>";
    buttons.forEach((b, i) => {
      const delta = mod(i - pos + 2) - 2, a = (45 + delta * 26) * rad, v = clamp((1.73 - Math.abs(delta)) * 2.2) * (i === index ? 1 : clamp(1.7 * t - 0.5));
      b.style.transform = "translate(" + (186 - R * Math.cos(a)) + "px," + (186 - R * Math.sin(a)) + "px) scale(" + (0.72 + 0.28 * v) + ")";
      b.style.opacity = v;
      b.disabled = v < 0.25;
      b.className = i === index ? "on" : "";
      b.setAttribute("aria-label", LABELS[i] + (t < 0.5 ? "，展开导航" : ""));
      b.setAttribute("aria-pressed", i === index);
    });
  }
  function stop() {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
  }
  function move(end, target, delay = false) {
    stop();
    const start = performance.now(), from = t, p = pos;
    function step(now) {
      const u = reduced.matches ? 1 : clamp((now - start) / (end ? 370 : 320)), k = end ? 1 + (u - 1) ** 2 * (2.25 * u - 1) : u * u * (3 - 2 * u);
      t = from + (end - from) * k;
      pos = p + (target - p) * k;
      paint();
      if (u < 1) frame = requestAnimationFrame(step);
      else if (delay) timer = setTimeout(() => move(0, chosen), 550);
    }
    step(start);
  }
  function commit(n) {
    chosen = n;
    move(1, n, true);
    onPick(mod(n));
  }
  function tap(i) {
    if (t < 0.5) move(1, chosen);
    else if (i < 0 || i === mod(chosen)) move(0, chosen);
    else commit(chosen + mod(i - chosen + 2) - 2);
  }
  function point(e) {
    const q = nav.getBoundingClientRect(), x = q.right - e.clientX, y = q.bottom - e.clientY;
    return { a: Math.atan2(y, x) / rad, r: Math.hypot(x, y) };
  }
  nav.onpointerdown = (e) => {
    if (gesture) return;
    stop();
    try {
      nav.setPointerCapture(e.pointerId);
    } catch {
    }
    gesture = { id: e.pointerId, ...point(e), t, pos, i: buttons.indexOf(e.target.closest("button")), x: e.clientX, y: e.clientY };
  };
  nav.onpointermove = (e) => {
    const g = gesture;
    if (!g || g.id !== e.pointerId) return;
    const q = point(e);
    if (!g.mode && Math.hypot(e.clientX - g.x, e.clientY - g.y) > 6) g.mode = g.t < 0.5 || q.r < g.r - 5 && Math.abs(g.a - q.a) < 4 ? "pull" : "spin";
    if (g.mode === "pull") t = clamp(g.t + (q.r - g.r) / 74);
    if (g.mode === "spin" && q.r > 24) pos = g.pos + Math.max(-3, Math.min(3, (g.a - q.a) / 26));
    paint();
  };
  nav.onpointerup = (e) => {
    const g = gesture;
    if (!g || g.id !== e.pointerId) return;
    gesture = null;
    if (!g.mode) tap(g.i);
    else if (g.mode === "pull") move(t > 0.42 ? 1 : 0, chosen);
    else commit(Math.round(pos));
  };
  nav.onpointercancel = () => {
    gesture = null;
    move(0, chosen);
  };
  main.addEventListener("pointerdown", (e) => {
    if (t && !nav.contains(e.target)) move(0, chosen);
  });
  move(0, 0);
  return { reset(i = 0) {
    stop();
    chosen = i;
    t = 0;
    pos = i;
    paint();
  }, stop };
}
