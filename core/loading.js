const url = new URL("../styles/loading.css", import.meta.url);
export function loadingPage() {
  if (!document.getElementById("preloader")) return;
  const l = document.createElement("link");
  l.id = "mcliko-loading";
  l.rel = "stylesheet";
  l.href = url.href;
  const off = () => {
    if (document.getElementById("preloader")) return;
    m.disconnect();
    l.remove();
  };
  const m = new MutationObserver(off);
  m.observe(document.body, { childList: true });
  document.head.append(l);
}
export async function copyCss() {
  const t = await fetch(url).then((r) => r.ok ? r.text() : "").catch(() => "");
  return async () => {
    if (!t) return false;
    const text = `
/* McLiko 加载页 开始 */
${t.trim()}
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
