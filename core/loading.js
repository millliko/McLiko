const url = new URL("../styles/loading.css", import.meta.url), MARK = "html.mcliko-ld:not(#mcliko-x)";
const two = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
let uncover = null;
export function loadingPage(own) {
  const node = document.getElementById("preloader");
  if (!node) return;
  const root = document.documentElement;
  let l = null, held = false, ready = false, over = false, starts = [];
  if (own) {
    l = document.createElement("link");
    l.id = "mcliko-loading";
    l.rel = "stylesheet";
    l.href = url.href;
    root.classList.add("mcliko-ld");
    document.head.append(l);
  }
  const moves = () => {
    try {
      return node.getAnimations({ subtree: true });
    } catch {
      return [];
    }
  }, name = (a) => a.animationName + (a.effect?.pseudoElement || "");
  const keep = setInterval(() => {
    if (node.isConnected && !held) starts = moves().map((a) => [name(a), a.startTime]);
  }, 400);
  const end = () => {
    m.disconnect();
    clearInterval(keep);
    node.remove();
    l?.remove();
    root.classList.remove("mcliko-ld", "mcliko-ld-out");
  };
  async function out() {
    if (over) return;
    over = true;
    await Promise.race([two(), new Promise((r) => setTimeout(r, 300))]);
    if (own) root.classList.add("mcliko-ld-out");
    else {
      node.style.transition = "opacity .35s ease";
      node.style.setProperty("opacity", "0", "important");
    }
    node.style.pointerEvents = "none";
    setTimeout(end, 420);
  }
  const m = new MutationObserver(() => {
    if (node.isConnected || held) return;
    held = true;
    document.body.append(node);
    for (const a of moves()) {
      const t = starts.find((x) => x[0] === name(a));
      if (t?.[1] != null) a.startTime = t[1];
    }
    if (ready) out();
    else setTimeout(out, 5e3);
  });
  document.querySelectorAll("dialog:has(#loader)").forEach((d) => d.classList.add("mcliko-ld-box"));
  m.observe(document.body, { childList: true });
  uncover = () => {
    ready = true;
    if (held) out();
  };
}
export const loaded = () => uncover?.();
export async function copyCss() {
  const t = await fetch(url).then((r) => r.ok ? r.text() : "").catch(() => "");
  return async () => {
    if (!t) return false;
    const text = `
/* McLiko 加载页 开始 */
${t.trim().replaceAll(MARK, "html:has(>body>#preloader)")}
/* McLiko 加载页 结束 */
`;
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
    }
    const a = document.createElement("textarea");
    a.value = text;
    a.readOnly = true;
    a.style.cssText = "position:fixed;left:0;top:0;width:1px;height:1px;opacity:0";
    document.body.append(a);
    a.select();
    a.setSelectionRange(0, text.length);
    try {
      return document.execCommand("copy");
    } catch {
      return false;
    } finally {
      a.remove();
    }
  };
}
