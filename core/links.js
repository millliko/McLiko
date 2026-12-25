import { growFrom } from "./page.js";
const WAYS = { "ai-config-button": ["preset", (a) => a.open()], "sys-settings-button": ["api", (a) => a.open()], "WI-SP-button": ["world", (a) => a.open()], "rightNavHolder": ["home", (a) => a.contacts()] };
export function links(app, scope) {
  const hit = (e) => {
    if (!e.isTrusted || !e.target.closest) return;
    const t = e.target.closest("#top-settings-holder .drawer-toggle"), box = t?.closest(".drawer"), w = WAYS[box?.id], api = w && app.api(w[0]);
    if (!api || box.querySelector(".drawer-content.openDrawer")) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    growFrom(t.querySelector(".drawer-icon") || t, 14);
    Promise.resolve(w[1](api)).catch((x) => console.error("[McLiko]", x));
  };
  scope.on(window, "click", hit, true);
}
