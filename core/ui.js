export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
export const h = (html) => {
  const t = document.createElement("template");
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
};
export const FLOWER = ["M12 9.5c-2.6-2.6-2.6-7 0-7s2.6 4.4 0 7z", "M14.4 11.2c.9-3.6 5.1-5 5.9-2.5s-3.4 3.9-5.9 2.5z", "M13.5 14c3.7-.2 6.3 3.3 4.2 4.9s-4.7-1.9-4.2-4.9z", "M10.5 14c.5 3-2.1 6.5-4.2 4.9S6.8 13.8 10.5 14z", "M9.6 11.2c-2.5 1.4-6.7 0-5.9-2.5s5-1.1 5.9 2.5z"];
export const flower = (size, w = 1.3) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke-width="${w}" aria-hidden="true">${FLOWER.map((d) => `<path d="${d}"/>`).join("")}</svg>`;
const P = {
  back: "M15 5l-7 7 7 7",
  next: "M9 5l7 7-7 7",
  down: "M5 9l7 7 7-7",
  right: "M9 6l6 6-6 6",
  check: "M5 12l5 5 9-10",
  book: "M12 7Q8.5 4.5 3 6v12.5q5.5-1.500 9 1 3.500-2.500 9-1V6q-5.500-1.500-9 1v12.500",
  think: "M5 5h14a2 2 0 012 2v8a2 2 0 01-2 2h-7l-4 3.500V17H5a2 2 0 01-2-2V7a2 2 0 012-2z",
  edit: "M4 9.500h16M4 15h9",
  search: "M17 10.500a6.500 6.500 0 1 1-13 0 6.500 6.500 0 0 1 13 0M15.500 15.500L20 20",
  plus: "M12 5v14M5 12h14",
  pen: "M4 16L17 3l4 4L8 20l-5 1zM14 6l4 4",
  close: "M6 6l12 12M18 6L6 18",
  merge: "M4 4v5q0 4 4 4h9M13 9l4 4-4 4M20 3v18",
  refresh: "M4 10a8 8 0 0 1 14-4l2 3m0-5v5h-5M20 14A8 8 0 0 1 6 18l-2-3m0 5v-5h5",
  file: "M14 3H5v18h14V8zM14 3v6h5M9 15h6m-3-3v6",
  turn: "M9 5l-6 6 6 6M4 11h10q6 0 6 7",
  up: "M6 15l6-6 6 6",
  minus: "M5 12h14",
  shield: "M12 2L4 5v6q0 7 8 11 8-4 8-11V5zM8 11l3 3 5-5",
  arrow: "M3 12h18m-6-6 6 6-6 6",
  menu: "M3 7h18M3 16h12",
  write: "M12 4H6Q3 4 3 7v11q0 3 3 3h11q3 0 3-3v-6M10 11l9-9 3 3-9 9-4 1z",
  clock: "M3 10A9 9 0 1 1 5 18M3 5v5h5M12 7v6l4 2",
  sort: "M3 7h18M3 17h18M8 4v6m9 4v6",
  pin: "M7 3h10l-1 8 3 4H5l3-4zM12 15v7",
  fork: "M6 3v18M6 16q12 0 12-10M16 5a2 2 0 1 0 4 0 2 2 0 1 0-4 0",
  group: "M2 19q0-6 7-6t7 6M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M16 5q6 2 1 6m1 3q4 1 4 5"
};
export const icon = (name, cls = "") => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[name]}"/></svg>`;
export const DOTS = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true" style="stroke-width:2.6"><path d="M5 12h.01M12 12h.01M19 12h.01"/></svg>';
export const LOGO = '<svg class="logo" width="77" height="32" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 77 32" role="img" aria-label="McLiko"><g stroke-width="2.52"><path d="M3 23V12m0 4.5c0-6.5 9-6.7 9 .1V23m0-6.5c0-6.5 9-6.7 9 .1V23M34.4 13.4a5.8 5.8 0 1 0 0 8.1M39.3 5.5v17.4M45 12.9V23M51 5.5V23m0-4.3 8-6.5m-5 4.2 5.6 6.6"/><circle cx="68.4" cy="17.5" r="5.7"/></g><g fill="currentColor" stroke="none" transform="translate(45 6.8) rotate(-12)"><path d="M-1.45-1.9C-1.4-5 2-4.2 1.54-1.73 4.55-2.5 4.5 1.1 2 1.06 3.4 3.8.2 4.6 0 2.45-1.35 4.67-4 2.61-2.25.89-5 0-3.54-2.9-1.45-1.9"/><circle r=".88" fill="white"/></g></svg>';
const D = ["〇", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
export const kanji = (n) => n < 10 ? D[n] : (n >= 20 ? D[Math.floor(n / 10)] : "") + "十" + (n % 10 ? D[n % 10] : "");
export const chapter = (n) => `第${n < 100 ? kanji(n) : n}話`;
export function plain(s) {
  let t = String(s || "").replace(/<!--[\s\S]*?-->/g, " ").replace(/```[\s\S]*?(```|$)/g, " ").replace(/<(think|thinking|reasoning|style|script|details|pre|table|select|svg|summary|statusbar|status|UpdateVariable)\b[\s\S]*?<\/\1>/gi, " ").replace(/【状态栏开始】[\s\S]*?【状态栏结束】/g, " ").replace(/<[^>]*>/g, " ");
  return t.replace(/[*_~`#>]+/g, "").replace(/\s+/g, " ").trim();
}
