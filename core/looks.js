import { ctx, settings, save } from "./st.js";
const WORK = `onmessage=e=>{const{n,find,texts,rep,trims}=e.data,out=[];let r;try{const m=find.match(/(\\/?)(.+)\\1([a-z]*)/i);r=m[3]&&!/^(?!.*?(.).*?\\1)[gmixXsuUAJ]+$/.test(m[3])?RegExp(find):new RegExp(m[2],m[3])}catch{postMessage({n,out:null});return}
for(let i=0;i<texts.length;i++){r.lastIndex=0;const a=r.exec(texts[i]);if(!a||!a[0].trim())continue;const o={i,at:a.index,len:a[0].length};if(rep!==undefined){o.html=rep.replace(/{{match}}/gi,'$0').replace(/\\$(\\d+)|\\$<([^>]+)>/g,(_,d,g)=>{let v=d?a[+d]:a.groups&&a.groups[g];if(!v)return'';for(const t of trims||[])v=v.split(t).join('');return v});out.push(o);break}out.push(o)}postMessage({n,out})}`;
let w = null, url = "", seq = 0, chain = Promise.resolve();
export function rest() {
  w?.terminate();
  w = null;
  if (url) URL.revokeObjectURL(url);
  url = "";
}
const run = (msg, ms) => chain = chain.then(() => new Promise((res) => {
  if (!w) {
    url ||= URL.createObjectURL(new Blob([WORK], { type: "text/javascript" }));
    w = new Worker(url);
  }
  const n = ++seq, t = setTimeout(() => {
    rest();
    res(null);
  }, ms);
  w.onmessage = (e) => {
    if (e.data.n !== n) return;
    clearTimeout(t);
    res(e.data.out);
  };
  w.onerror = () => {
    clearTimeout(t);
    rest();
    res(null);
  };
  w.postMessage({ ...msg, n });
}));
const finder = (x) => {
  let f = String(x.findRegex || "");
  if (Number(x.substituteRegex)) try {
    f = ctx().substituteParams(f);
  } catch {
  }
  return f;
};
export const pretty = (x) => (x.markdownOnly || !x.promptOnly) && /<[a-z][^>]*>/i.test(x.replaceString || "");
export const kind = (x) => x.markdownOnly && !x.promptOnly ? "只改显示" : x.promptOnly && !x.markdownOnly ? "只改发给 AI 的" : "显示和发给 AI 的都改";
const replies = () => (ctx().chat || []).filter((m) => m && !m.is_user && !m.is_system && m.mes).slice(-5).reverse().map((m) => String(m.mes));
const cache = new Map();
const size = (a) => a.reduce((n, t) => (n * 31 + String(t || "").length) % 2147483647, a.length);
async function guess(name, entries, list) {
  const E = entries.filter((p) => typeof p.content === "string" && p.content && !/SPreset配置/.test(p.name || "")), X = list.filter(pretty), R = replies();
  const sig = [size(E.map((p) => p.content)), size(X.map((x) => x.findRegex + x.replaceString)), size(R), E.length, X.map((x) => x.id)].join(), old = cache.get(name);
  if (old?.sig === sig) return old.job;
  const job = (async () => {
    const out = {}, texts = E.map((p) => p.content), at = {};
    for (const x of X) {
      const a = await run({ find: finder(x), texts }, 1200);
      if (!a?.length) continue;
      if (a.length > 5 && a.length > E.length / 2) continue;
      out[x.id] = E[a.reduce((m, o) => o.len > m.len ? o : m).i].identifier;
    }
    const left = X.filter((x) => !out[x.id]);
    if (left.length && R.length) {
      for (const x of X) {
        const a = await run({ find: finder(x), texts: R }, 800);
        if (a?.length) at[x.id] = a;
      }
      const meet = (a, b) => (a || []).some((p) => (b || []).some((q) => p.i === q.i && p.at < q.at + q.len && q.at < p.at + p.len));
      for (const x of left) {
        const y = at[x.id] && X.find((y2) => y2 !== x && meet(at[x.id], at[y2.id]));
        if (!y) continue;
        out[x.id] = out[y.id] || (out[y.id] = "r:" + y.id);
      }
    }
    return out;
  })();
  cache.set(name, { sig, job });
  job.catch(() => cache.delete(name));
  return job;
}
const memo = (name) => {
  const s = settings().looks[name] ??= {};
  s.move ??= {};
  s.use ??= {};
  return s;
};
export function move(name, ids, key) {
  const m = memo(name).move;
  for (const id of ids) m[id] = key;
  save();
}
export function keepUse(name, key, id) {
  memo(name).use[key] = id;
  save();
}
export const lastUse = (name, key) => settings().looks[name]?.use?.[key];
export async function groups(name, entries, list, own = true) {
  const auto = await guess(name, entries.map((x) => x.p), list), M = own ? settings().looks[name]?.move || {} : {}, out = new Map(), by = new Map(entries.map((x) => [x.id, x]));
  for (const x of list) {
    let k = x.id in M ? M[x.id] : auto[x.id] ? auto[x.id].startsWith("r:") ? auto[x.id] : "e:" + auto[x.id] : "";
    if (k.startsWith("e:") && !by.has(k.slice(2))) k = "";
    if (!k) continue;
    if (!out.has(k)) {
      const e = by.get(k.slice(2));
      out.set(k, { key: k, entry: e || null, name: e ? String(e.p.name || "").trim() || "未命名" : k.startsWith("n:") ? k.slice(2) : list.find((y) => y.id === k.slice(2))?.scriptName || "未命名", rx: [] });
    }
    out.get(k).rx.push(x);
  }
  const pos = new Map(entries.map((x, i) => [x.id, i]));
  return [...out.values()].sort((a, b) => (a.entry ? pos.get(a.entry.id) : 1e6) - (b.entry ? pos.get(b.entry.id) : 1e6));
}
export async function sample(x, content = []) {
  const texts = [...replies(), ...content.filter(Boolean)], a = await run({ find: finder(x), texts, rep: String(x.replaceString || ""), trims: x.trimStrings || [] }, 1200);
  if (!a?.length) return null;
  let t = a[0].html;
  try {
    t = ctx().substituteParams(t);
  } catch {
  }
  return t.replace(/^\s*```[a-z]*\s*\n?|\n?```\s*$/gi, "");
}
const CSP = "default-src 'none'; img-src data: blob: https: http:; media-src 'none'; font-src data: https: http:; style-src 'unsafe-inline' https: http:";
export function frame(box, html) {
  const say = (t) => {
    box.innerHTML = `<p class="vn">${t}</p>`;
  };
  if (html === null) return say("看不出变化");
  const script = /<script\b|\son[a-z]+\s*=/i.test(html), f = document.createElement("iframe");
  f.setAttribute("sandbox", "allow-same-origin");
  f.setAttribute("tabindex", "-1");
  f.title = "效果";
  f.srcdoc = `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${CSP}"><meta name="viewport" content="width=device-width,initial-scale=1"><style>html{overflow-x:hidden}body{margin:0;padding:1px;font:400 11px/1.8 -apple-system,"PingFang SC","Hiragino Sans","Noto Sans CJK SC",sans-serif;color:#4a4b52;overflow-wrap:anywhere;${/<[a-z]/i.test(html) ? "" : "white-space:pre-wrap"}}img{max-width:100%}@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}</style>${html.replace(/<script\b[\s\S]*?(<\/script>|$)/gi, "")}`;
  f.onload = () => {
    const b = f.contentDocument?.body;
    if (!b) return;
    const bare = !b.innerText.trim() && !b.querySelector("img,svg,hr");
    if (bare) return say(script ? "要在聊天里看" : "看不出变化");
    const fit = () => {
      if (f.isConnected) f.style.height = Math.min(460, Math.max(24, f.contentDocument.documentElement.scrollHeight)) + "px";
    };
    f.style.height = "0";
    fit();
    new ResizeObserver(fit).observe(b);
    b.addEventListener("toggle", () => {
      f.style.height = "0";
      fit();
    }, true);
    b.addEventListener("click", (e) => {
      if (e.target.closest("a")) e.preventDefault();
    });
    if (script) box.insertAdjacentHTML("beforeend", '<p class="vn">有的效果要在聊天里看</p>');
  };
  box.replaceChildren(f);
}
