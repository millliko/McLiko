import { esc } from "../core/ui.js";
const P = { back: "M14.5 5.5L8 12l6.5 6.5", search: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5L20 20", plus: "M12 5v14M5 12h14", x: "M7 7l10 10M17 7L7 17", dots: "M5.5 12h.01M12 12h.01M18.5 12h.01", down: "M6 9l6 6 6-6", up: "M6 15l6-6 6 6", next: "M9 6l6 6-6 6", ok: "M5 12.5l4.5 4.5L19 7.5", undo: "M8 5L4 9l4 4M4 9h10a5 5 0 0 1 0 10h-3", redo: "M16 5l4 4-4 4M20 9H10a5 5 0 0 0 0 10h3", full: "M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7" };
export const v = (k, w) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[k]}"/></svg>`;
export const sw = (on, a, i, l) => `<button class="sw" role="switch" aria-checked="${!!on}" data-a="${a}" data-i="${esc(i)}" aria-label="${esc(l)}"></button>`;
export const row = (n, a, tag, on) => `<button class="p6${on ? " on" : ""}" data-a="${a}" data-n="${esc(n)}"${on === void 0 ? "" : ` aria-pressed="${!!on}"`}><b>${esc(n)}</b>${on ? `<u>${v("ok", 10)}</u>` : on === void 0 ? `<em>${esc(tag)}</em>` : ""}</button>`;
export const find = (t) => `<div class="p3"><u>${v("search", 13)}</u><input type="search" placeholder="${t}" aria-label="${t}" autocomplete="off"></div>`;
