import { ctx } from "./st.js";
const W = globalThis, D = document, KEY = "mcliko_music_v1", EPK = "mcliko_music_from";
const read = (k, d) => {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? d;
  } catch (e) {
    return d;
  }
};
const users = new Set();
const emit = (n, ...a) => {
  for (const u of users) for (const f of u.on[n] || []) try {
    f(...a);
  } catch (e) {
    console.error("[McLiko]", e);
  }
};
const fresh = () => ({ srv: "netease", lists: [{ id: "def", name: "我的歌", items: [] }], cl: "def", idx: 0, mode: "all", vol: 0.85 });
const C = { mu: fresh(), tn: null };
let saveT = 0;
function load() {
  C.mu = fresh();
  C.tn = null;
  const o = read(KEY, null);
  if (!o?.mu) return;
  const lists = (Array.isArray(o.mu.lists) ? o.mu.lists : []).filter((l) => l?.id && Array.isArray(l.items)).map((l) => ({ ...l, name: String(l.name || "歌单"), items: l.items.filter((s) => s && (s.p && s.id || s.link)) }));
  Object.assign(C.mu, o.mu, { lists: lists.length ? lists : C.mu.lists });
  C.tn = o.tn || null;
  if (!C.mu.lists.some((l) => l.id === C.mu.cl)) {
    C.mu.cl = C.mu.lists[0].id;
    C.mu.idx = 0;
  }
}
function saveNow() {
  clearTimeout(saveT);
  saveT = 0;
  try {
    localStorage.setItem(KEY, JSON.stringify(C));
  } catch (e) {
    emit("tip", "歌单没有存上，浏览器空间不够");
  }
}
const save = () => {
  if (!saveT) saveT = setTimeout(saveNow, 400);
};
const flush = () => {
  if (saveT) saveNow();
}, hide = () => {
  if (D.hidden) flush();
};
const tip = (m) => emit("tip", m), log = (...a) => console.warn("[McLiko]", ...a), SN = {}, PN = { v: 2 };
const pnLists = () => emit("lists"), pnRender = pnLists, tnPaint = () => emit("tonight"), nwPaint = () => emit("timer"), snowMood = () => {
}, lyrBye = () => {
};
const listName = () => (C.mu.lists.find((l) => l.id === C.mu.cl) || {}).name || "";
const lyReset = () => emit("lyrics"), lyLine = () => emit("line");
let sung = null;
function stSync(changed) {
  emit("state", !!changed);
  try {
    const ms = W.navigator.mediaSession;
    if (ms) ms.playbackState = PS.st === "playing" ? "playing" : hasSong() ? "paused" : "none";
  } catch (e) {
  }
  const p = isPlaying();
  if (p !== sung) {
    sung = p;
    try {
      W.__stKeepAlive?.sync?.(p);
    } catch (e) {
    }
  }
}
function posTick() {
  const a = deck(), L = LY.lines, cur = a && hasSong() && a.getAttribute("src") ? a.currentTime : 0;
  let li = -1;
  for (let i = 0; i < L.length && L[i].t <= cur + 0.09; i++) li = i;
  if (li !== LY.li) {
    LY.li = li;
    lyLine();
  }
  emit("pos");
}
const EP = [
  "https://api.qijieya.cn/meting/",
  "https://api.i-meto.com/meting/api"
];
const PF = { netease: ["NetEase", "网易云"], tencent: ["QQ Music", "QQ音乐"] };
const pfName = (p) => PF[p] ? PF[p][0] + " " + PF[p][1] : "";
const HOLD = 15 * 6e4, KEEP = 30 * 6e4, GLIDE = 2200;
const PS = { cutAt: null, cutFinal: false, st: "idle", song: null, loose: false, decks: [], on: 0, cand: [], ci: 0, tok: 0, dog: 0, lt: 0, last: -1, heard: 0, met: false, hung: false, bag: [], warm: null, xf: null, canFade: false, nw: null, nwT: 0, nwk: 1 };
const SQ = { q: "", res: null, busy: false, n: 0, imp: false };
const LY = { lines: [], li: -1, fi: -1 };
const BAD = new Map(), RC = new Map(), LRC = new Map();
let lead = 0;
const songKey = (s) => !s ? "" : s.p ? s.p + ":" + s.id : s.link || "";
const curList = () => (C.mu.lists.find((l) => l.id === C.mu.cl) || C.mu.lists[0]).items;
const nowSong = () => PS.song || curList()[C.mu.idx] || null;
const hasSong = () => PS.st !== "idle" && !!PS.song;
const isPlaying = () => PS.st === "playing" || PS.st === "loading";
const isBad = (s) => {
  const t = BAD.get(songKey(s));
  return !!t && Date.now() - t < HOLD;
};
const findSong = (s) => curList().findIndex((x) => songKey(x) === songKey(s));
const slim = (s) => {
  const o = { title: s.title || "未命名", artist: s.artist || "", cover: s.cover || "" };
  if (s.p) {
    o.p = s.p;
    o.id = String(s.id);
  } else o.link = s.link;
  if (s.w) o.w = s.w;
  if (s.cut) o.cut = 1;
  return o;
};
const vol = () => Math.max(0, Math.min(1, +C.mu.vol || 0.85));
const gain = () => vol() * PS.nwk;
const loopOn = () => C.mu.mode === "one" && !(PS.nw && PS.nw.mode === "song");
function songOf(raw) {
  const s = String(raw || "").trim();
  if (s.length >= 3 && !/[^0-9]/.test(s)) return { p: "netease", id: s };
  let u;
  try {
    u = new URL(s.replace("/#/", "/"));
  } catch (e) {
    return null;
  }
  const h = u.hostname, seg = u.pathname.split("/").filter(Boolean), q = (k) => u.searchParams.get(k) || "";
  const after = (w) => {
    const i = seg.indexOf(w);
    return i >= 0 ? seg[i + 1] || "" : "";
  };
  if (/(^|\.)163\.com$/.test(h)) {
    if (seg.includes("playlist")) {
      const id = q("id") || after("playlist");
      return /^\d{3,}$/.test(id) ? { p: "netease", list: id } : null;
    }
    if (seg.includes("song")) {
      const id = q("id") || after("song");
      return /^\d{3,}$/.test(id) ? { p: "netease", id } : null;
    }
    return null;
  }
  if (/(^|\.)qq\.com$/.test(h)) {
    const pl = q("disstid") || (/taoge/.test(u.pathname) ? q("id") : "") || after("playlist");
    if (/^\d{5,}$/.test(pl)) return { p: "tencent", list: pl };
    const mid = q("songmid") || after("songDetail") || after("song").replace(/\.html$/, "");
    return /^\w{10,}$/.test(mid) ? { p: "tencent", id: mid } : null;
  }
  return null;
}
const isShortLink = (u) => {
  try {
    const x = new URL(u), h = x.hostname;
    return /^(163cn\.(tv|link)|url\.cn)$/.test(h) || h.endsWith("y.qq.com") && x.pathname.includes("fcgi-bin/u") || h === "y.music.163.com" && !/\/(song|playlist)/.test(x.pathname);
  } catch (e) {
    return false;
  }
};
async function unshort(u) {
  const scan = (text) => {
    for (const m of String(text).match(/https?:\/\/[^\s"'<>\\]+/g) || []) {
      const r = songOf(m.replace(/&amp;/g, "&"));
      if (r) return r;
    }
    return null;
  };
  const tries = [() => W.fetch(u, BARE), () => W.fetch(W.location.origin + "/proxy/" + u)];
  for (const go of tries) {
    try {
      const r = await go();
      const hit = songOf(r.url) || scan(await r.text());
      if (hit) return hit;
    } catch (e) {
    }
  }
  return null;
}
const ask = (base, p, type, id) => base + "?server=" + p + "&type=" + type + "&id=" + encodeURIComponent(id);
const BARE = Object.freeze({ referrerPolicy: "no-referrer", credentials: "omit" });
const pull = async (u) => {
  const r = await W.fetch(u, BARE);
  if (!r.ok) throw new Error(r.status);
  return r.json();
};
function card(x, p) {
  if (!x || typeof x !== "object") return null;
  let id = "";
  try {
    id = new URL(String(x.url || x.lrc || x.pic || "")).searchParams.get("id") || "";
  } catch (e) {
  }
  if (!id || id === "undefined") return null;
  const who = x.artist ?? x.author ?? "", name = String(x.name ?? x.title ?? "").trim();
  return { p, id, title: name || "未命名", artist: Array.isArray(who) ? who.filter(Boolean).join(" / ") : String(who), cover: x.pic ? String(x.pic) : "", lrcAt: x.lrc ? String(x.lrc) : "" };
}
const cards = (d, p) => (Array.isArray(d) ? d : d && typeof d === "object" && d.name ? [d] : []).map((x) => card(x, p)).filter(Boolean);
async function race(p, type, id) {
  try {
    return await Promise.any(EP.map(async (ep) => {
      const L = cards(await pull(ask(ep, p, type, id)), p);
      if (!L.length) throw new Error("empty");
      return L;
    }));
  } catch (e) {
    return null;
  }
}
async function gather(p, type, id) {
  const got = await Promise.allSettled(EP.map((ep) => pull(ask(ep, p, type, id))));
  const seen = new Set(), out = [];
  let reached = false;
  got.forEach((g) => {
    if (g.status !== "fulfilled") return;
    reached = true;
    cards(g.value, p).forEach((c) => {
      if (!seen.has(c.id)) {
        seen.add(c.id);
        out.push(c);
      }
    });
  });
  return reached ? out : null;
}
function streams(s) {
  if (!s.p) return [{ i: -1, u: s.link }];
  const r = RC.get(songKey(s)), first = r && Date.now() - r.at < KEEP ? r.i : lead;
  return [first, ...EP.map((_, i) => i).filter((i) => i !== first)].map((i) => ({ i, u: ask(EP[i], s.p, "url", s.id) }));
}
function tryCand(a, auto, keep) {
  const tok = PS.tok, c = PS.cand[PS.ci];
  const go = () => {
    if (!auto) return;
    a.play().catch((e) => {
      if (e && e.name === "NotAllowedError" && tok === PS.tok) {
        PS.st = "paused";
        stSync();
        tip("再点一下播放");
      }
    });
    dogArm();
  };
  if (!c?.u) {
    if (auto) nextCand();
    return;
  }
  if (c.u.startsWith("idb:")) {
    fromBox(a, c.u, go, tok);
    return;
  }
  if (!keep) {
    a.src = c.u;
    boxFree();
  }
  go();
}
function cutHop(a) {
  if (!(a.duration > 0 && a.duration <= 62) || PS.cutFinal || !PS.song.p || PS.ci + 1 >= PS.cand.length) return false;
  if (PS.cutAt == null) PS.cutAt = PS.ci;
  nextCand();
  return true;
}
function readLrc(text) {
  let s = String(text || "");
  if (/^\s*[{[]/.test(s)) {
    try {
      const j = JSON.parse(s);
      s = j.lyric || j.lrc && j.lrc.lyric || (typeof j.lrc === "string" ? j.lrc : "") || "";
    } catch (e) {
    }
  }
  let shift = 0;
  const out = [];
  for (const raw of s.split("\n")) {
    let rest = raw.trim();
    const at = [];
    while (rest[0] === "[") {
      const end = rest.indexOf("]");
      if (end < 0) break;
      const tag = rest.slice(1, end);
      rest = rest.slice(end + 1);
      if (/^offset:/i.test(tag)) {
        shift = (parseInt(tag.slice(7), 10) || 0) / 1e3;
        continue;
      }
      const part = tag.split(":");
      if (part.length < 2 || !/^\d+$/.test(part[0])) continue;
      const t = +part[0] * 60 + parseFloat(part[1] + (part[2] ? "." + part[2] : ""));
      if (Number.isFinite(t)) at.push(t);
    }
    rest = rest.trim();
    if (rest) at.forEach((t) => out.push({ t, x: rest }));
  }
  if (shift) for (const l of out) l.t -= shift;
  out.sort((p, q) => p.t - q.t);
  return out;
}
function lyricsFor(s) {
  const k = songKey(s);
  if (LRC.has(k)) return LRC.get(k);
  const job = !s.p ? Promise.resolve([]) : Promise.any([s.lrcAt, ...EP.map((ep) => ask(ep, s.p, "lrc", s.id))].filter(Boolean).map(async (u) => {
    const r = await W.fetch(u, BARE);
    const L = readLrc(await r.text());
    if (!L.length) throw new Error("none");
    return L;
  })).catch(() => []);
  if (LRC.size >= 60) for (const old of LRC.keys()) {
    LRC.delete(old);
    break;
  }
  LRC.set(k, job);
  return job;
}
function lyArm() {
  clearTimeout(PS.lt);
  const a = deck();
  if (!a || PS.st !== "playing" || !LY.lines.length) return;
  const now = a.currentTime;
  let wait2 = Infinity;
  for (const l of LY.lines) {
    const d1 = l.t - 0.09 - now, d2 = l.t - 0.75 - now;
    if (d2 > 1e-3) {
      wait2 = Math.min(wait2, d2);
      break;
    }
    if (d1 > 1e-3) wait2 = Math.min(wait2, d1);
  }
  if (wait2 < Infinity) PS.lt = setTimeout(() => {
    posTick();
    lyArm();
  }, Math.max(16, wait2 * 1e3 / (a.playbackRate || 1) + 8));
}
const deck = () => PS.decks[PS.on] || null;
const mediaKeys = {
  play() {
    if (!isPlaying()) toggle();
  },
  pause() {
    if (isPlaying()) toggle();
  },
  previoustrack() {
    skip(-1);
  },
  nexttrack() {
    skip(1);
  },
  seekto(detail) {
    const active = deck();
    if (active?.duration > 0 && detail?.seekTime != null) active.currentTime = detail.seekTime;
  }
};
function bindMedia(session, enabled) {
  if (!session) return;
  for (const key of Object.keys(mediaKeys)) {
    try {
      session.setActionHandler(key, enabled ? mediaKeys[key] : null);
    } catch {
    }
  }
}
function mkDeck() {
  const a = new W.Audio();
  a.preload = "auto";
  const events = {
    playing: () => onPlaying(a),
    pause: () => {
      if (a !== deck() || PS.xf && PS.xf.out === a || a.ended) return;
      if (PS.st === "playing") {
        PS.st = "paused";
        PS.hung = true;
        clearTimeout(PS.lt);
        stSync();
      }
    },
    timeupdate: () => onTime(a),
    seeked: () => {
      if (a === deck()) {
        PS.last = a.currentTime;
        posTick();
        lyArm();
      }
    },
    loadedmetadata: () => {
      if (a !== deck() || !PS.song) return;
      if (!cutHop(a)) markCut(!!PS.song.p && a.duration > 0 && a.duration <= 62);
    },
    error: () => {
      if (a === deck() && a.getAttribute("src") && PS.song) nextCand();
    },
    ended: () => {
      if (a !== deck()) return;
      if (PS.nw && PS.nw.mode === "song") {
        nwFinish();
        return;
      }
      skip(1, true);
    }
  };
  for (const key of Object.keys(events)) a.addEventListener(key, events[key]);
  return a;
}
function decks() {
  if (PS.decks.length) return PS.decks;
  const a = mkDeck();
  a.volume = 0.5;
  PS.canFade = Math.abs(a.volume - 0.5) < 0.01;
  a.volume = vol();
  PS.decks = PS.canFade ? [a, mkDeck()] : [a];
  const ms = W.navigator && W.navigator.mediaSession;
  bindMedia(ms, true);
  return PS.decks;
}
function onPlaying(a) {
  if (a !== deck()) return;
  clearTimeout(PS.dog);
  PS.st = "playing";
  PS.hung = false;
  if (!PS.nw) PS.nwk = 1;
  if (!PS.xf) a.volume = gain();
  if (a.duration > 0 && cutHop(a)) return;
  const c = PS.cand[PS.ci], full = !PS.song.p || !(a.duration > 0 && a.duration <= 62);
  if (c && c.i >= 0 && full) {
    lead = c.i;
    RC.set(songKey(PS.song), { i: c.i, at: Date.now() });
  }
  if (BAD.delete(songKey(PS.song)) && PN.v === 2) pnLists();
  if (a.duration > 0) markCut(!full);
  const j = peekNext();
  if (j >= 0) lyricsFor(curList()[j]);
  posTick();
  lyArm();
  lyLine();
  stSync();
}
function onTime(a) {
  if (a !== deck()) return;
  const t = a.currentTime, d = t - PS.last;
  PS.last = t;
  if (PS.st === "playing" && d > 0 && d < 1.5) {
    PS.heard += d;
    tally(d);
    if (!PS.met && PS.heard >= 30) {
      PS.met = true;
      remember();
    }
  }
  posTick();
  if (!PS.canFade || PS.loose || loopOn() || C.mu.mode === "one" || PS.st !== "playing" || !(a.duration > 40) || PS.nw && PS.nw.mode === "song") return;
  const left = a.duration - t;
  if (left < 25 && !PS.warm) {
    const j = peekNext();
    if (j >= 0) {
      const s = curList()[j], b = PS.decks[1 - PS.on], c = streams(s)[0];
      if (c.u && !c.u.startsWith("idb:")) {
        b.volume = 0;
        b.src = c.u;
        b.load();
        PS.warm = { k: songKey(s), u: c.u };
      } else PS.warm = { k: "" };
      lyricsFor(s);
    }
  }
  if (left < GLIDE / 1e3 + 0.1 && !PS.xf && !D.hidden) {
    const j = pickNext(1);
    if (j >= 0) cue(curList()[j], { i: j, glide: true });
  }
}
function cue(s, { i = -1, loose = false, auto = true, glide = false } = {}) {
  decks();
  const old = deck(), tok = ++PS.tok;
  if (loose) PS.loose = true;
  else {
    PS.loose = false;
    C.mu.idx = i;
    save();
  }
  PS.song = s;
  PS.cand = streams(s);
  PS.ci = 0;
  PS.cutAt = null;
  PS.cutFinal = false;
  PS.last = -1;
  PS.heard = 0;
  PS.met = false;
  LY.lines = [];
  LY.li = LY.fi = -1;
  clearTimeout(PS.lt);
  lyricsFor(s).then((L) => {
    if (tok !== PS.tok) return;
    LY.lines = L;
    LY.li = LY.fi = -1;
    lyReset();
    posTick();
    lyArm();
  });
  const fade = glide && PS.decks.length > 1 && old && !old.paused;
  if (fade) PS.on = 1 - PS.on;
  else {
    xfEnd();
    PS.decks.forEach((d, n) => {
      if (n !== PS.on) try {
        d.pause();
      } catch (e) {
      }
    });
  }
  const a = deck(), warm = PS.warm;
  PS.warm = null;
  const keep = !!(warm && warm.k === songKey(s) && warm.u && PS.cand[0].u === warm.u);
  a.loop = loopOn();
  if (fade) {
    a.volume = 0;
    xfStart(old, a);
  } else a.volume = gain();
  SN.gust = 2.4;
  PS.st = auto ? "loading" : "paused";
  tryCand(a, auto, keep);
  meta();
  stSync(true);
}
function dogArm() {
  clearTimeout(PS.dog);
  const tok = PS.tok, ci = PS.ci;
  PS.dog = setTimeout(() => {
    const a = deck();
    if (tok === PS.tok && ci === PS.ci && PS.st === "loading" && a && a.readyState < 3) nextCand();
  }, 1e4);
}
function nextCand() {
  const a = deck(), tok = PS.tok;
  if (++PS.ci < PS.cand.length) {
    tryCand(a, true);
    return;
  }
  if (PS.cutAt != null) {
    PS.ci = PS.cutAt;
    PS.cutAt = null;
    PS.cutFinal = true;
    tryCand(a, true);
    return;
  }
  clearTimeout(PS.dog);
  BAD.set(songKey(PS.song), Date.now());
  if (PN.v === 2) pnLists();
  const L = curList();
  if (PS.loose || !L.length || L.every(isBad)) {
    PS.st = "failed";
    stSync();
    tip(PS.loose ? "「" + PS.song.title + "」暂时放不了" : "这张歌单现在都放不了，晚点再试");
    return;
  }
  setTimeout(() => {
    if (tok === PS.tok) skip(1, true);
  }, 600);
}
function xfStart(out, inn) {
  xfEnd();
  const t0 = performance.now();
  const x = PS.xf = { out, inn, t: 0 };
  x.t = setInterval(() => {
    const k = Math.min(1, (performance.now() - t0) / GLIDE), g = gain();
    try {
      inn.volume = g * Math.sin(k * Math.PI / 2);
      out.volume = g * Math.cos(k * Math.PI / 2);
    } catch (e) {
    }
    if (k >= 1) xfEnd();
  }, 40);
}
function xfEnd() {
  const x = PS.xf;
  if (!x) return;
  clearInterval(x.t);
  PS.xf = null;
  try {
    x.out.pause();
    x.out.removeAttribute("src");
    x.out.load();
    x.out.volume = gain();
  } catch (e) {
  }
  const a = deck();
  if (a) a.volume = gain();
}
function deal(n) {
  const b = [...Array(n).keys()].filter((j) => j !== C.mu.idx);
  for (let k = b.length - 1; k > 0; k--) {
    const r = Math.floor(Math.random() * (k + 1));
    [b[k], b[r]] = [b[r], b[k]];
  }
  return b;
}
function walk(dir, take) {
  const L = curList(), n = L.length;
  if (!n) return -1;
  if (C.mu.mode === "shuffle" && n > 1 && dir > 0) {
    for (let g = 0; g < n * 2; g++) {
      if (!PS.bag.length) PS.bag = deal(n);
      const j = PS.bag[0];
      if (j < n && !isBad(L[j])) {
        if (take) PS.bag.shift();
        return j;
      }
      PS.bag.shift();
    }
    return -1;
  }
  const base = PS.loose && dir > 0 ? C.mu.idx - 1 : C.mu.idx;
  for (let s = 1; s <= n; s++) {
    const j = ((base + dir * s) % n + n) % n;
    if (!isBad(L[j])) return j;
  }
  return -1;
}
const peekNext = () => walk(1, false), pickNext = (dir) => walk(dir, true);
function skip(dir, keep) {
  const a = deck();
  const restart = dir < 0 && PS.st === "playing" && a?.currentTime > 3;
  if (restart) {
    a.currentTime = 0;
    return;
  }
  const j = pickNext(dir);
  if (j < 0) {
    if (curList().length) {
      PS.st = "failed";
      stSync();
      tip("这张歌单现在都放不了，晚点再试");
    }
    return;
  }
  cue(curList()[j], { i: j, auto: keep ?? (isPlaying() || PS.st === "idle") });
}
function playAt(i) {
  const s = curList()[i];
  if (!s) return;
  BAD.delete(songKey(s));
  cue(s, { i });
}
function playLoose(s) {
  BAD.delete(songKey(s));
  cue(s, { loose: true });
}
function toggle() {
  const a = deck();
  if (isPlaying()) {
    a && a.pause();
    PS.st = "paused";
    PS.hung = true;
    clearTimeout(PS.lt);
    stSync();
    return;
  }
  if (PS.st === "paused" && a && a.getAttribute("src")) {
    a.volume = gain();
    a.play().catch(() => tip("再点一下播放"));
    return;
  }
  if (PS.st === "failed" && PS.loose && PS.song) {
    playLoose(PS.song);
    return;
  }
  const L = curList();
  if (!L.length) {
    tip("歌单还是空的，先去搜几首歌");
    return;
  }
  playAt(Math.max(0, Math.min(C.mu.idx, L.length - 1)));
}
function seekTo(f) {
  const a = deck();
  if (!a || !(a.duration > 0)) return;
  a.currentTime = Math.max(0, Math.min(1, f)) * a.duration;
  PS.last = a.currentTime;
  posTick();
  lyArm();
}
function setMode(m) {
  C.mu.mode = m;
  PS.bag = [];
  save();
  PS.decks.forEach((d) => {
    d.loop = loopOn();
  });
}
function markCut(cut) {
  const k = songKey(PS.song);
  let hit = false;
  C.mu.lists.forEach((l) => l.items.forEach((s) => {
    if (songKey(s) === k && !!s.cut !== cut) {
      if (cut) s.cut = 1;
      else delete s.cut;
      hit = true;
    }
  }));
  if (hit) {
    save();
    if (PN.v === 2) pnLists();
  }
}
function meta() {
  const ms = W.navigator && W.navigator.mediaSession, s = PS.song;
  if (!ms || !s || !W.MediaMetadata) return;
  try {
    ms.metadata = new W.MediaMetadata({ title: s.title, artist: s.artist || "", album: "McLiko", artwork: s.cover ? [{ src: s.cover }] : [] });
  } catch (e) {
  }
}
function engineStop() {
  clearTimeout(PS.dog);
  clearTimeout(PS.lt);
  clearInterval(PS.nwT);
  xfEnd();
  PS.decks.forEach((a) => {
    try {
      a.pause();
      a.removeAttribute("src");
      a.load();
    } catch (e) {
    }
  });
  Object.assign(PS, { decks: [], on: 0, st: "idle", song: null, loose: false, warm: null, nw: null, nwk: 1, hung: false });
  const session = W.navigator?.mediaSession;
  bindMedia(session, false);
  if (session) try {
    session.metadata = null;
  } catch {
  }
}
function remember() {
  const c = ctx();
  if (!c || !PS.song) return;
  let who = "";
  try {
    if (c.groupId) who = ((c.groups || []).find((g) => g.id === c.groupId) || {}).name || "";
    else if (c.characterId != null && c.characterId !== "") who = c.characters && c.characters[c.characterId] && c.characters[c.characterId].name || "";
  } catch (e) {
  }
  if (!who || !c.getCurrentChatId || !c.getCurrentChatId()) return;
  const k = songKey(PS.song);
  let hit = false;
  C.mu.lists.forEach((l) => l.items.forEach((s) => {
    if (songKey(s) === k) {
      s.w = [who, ...(s.w || []).filter((x) => x !== who)].slice(0, 3);
      hit = true;
    }
  }));
  if (hit) {
    save();
    if (PN.v === 2) pnLists();
  }
}
const today = () => {
  const d = new Date();
  return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
};
const tonight = () => C.tn && C.tn.d === today() ? Math.floor(C.tn.s / 60) : 0;
function tally(dt) {
  if (!C.tn || C.tn.d !== today()) C.tn = { d: today(), s: 0 };
  const m0 = Math.floor(C.tn.s / 60);
  C.tn.s += dt;
  if (Math.floor(C.tn.s / 60) !== m0) {
    save();
    tnPaint();
  }
}
const NWS = [0, 15, 30, 60, "song"];
function nwCycle() {
  const at = PS.nw ? NWS.indexOf(PS.nw.mode) : 0, m = NWS[(at + 1) % NWS.length];
  clearInterval(PS.nwT);
  PS.nw = m ? { mode: m, end: m === "song" ? 0 : Date.now() + m * 6e4 } : null;
  PS.nwk = 1;
  const a = deck();
  if (a && !PS.xf) a.volume = gain();
  if (PS.nw) PS.nwT = setInterval(nwTick, 1e3);
  PS.decks.forEach((d) => {
    d.loop = loopOn();
  });
  snowMood();
  nwPaint();
}
function nwLeft() {
  if (!PS.nw) return Infinity;
  if (PS.nw.mode === "song") {
    const a = deck();
    return a && a.duration > 0 && PS.st === "playing" ? a.duration - a.currentTime : Infinity;
  }
  return (PS.nw.end - Date.now()) / 1e3;
}
function nwTick() {
  const r = nwLeft();
  if (r <= 0) {
    nwFinish();
    return;
  }
  const k = r < 20 ? Math.max(0, r / 20) : 1;
  if (k !== PS.nwk) {
    PS.nwk = k;
    const a = deck();
    if (a && !PS.xf) a.volume = gain();
    snowMood();
  }
  nwPaint();
}
function nwFinish() {
  clearInterval(PS.nwT);
  PS.nw = null;
  PS.nwk = 0;
  snowMood();
  const a = deck();
  if (a && !a.paused) a.pause();
  if (PS.song) {
    PS.st = "paused";
    PS.hung = true;
  }
  if (a) a.volume = vol();
  PS.decks.forEach((d) => {
    d.loop = loopOn();
  });
  clearTimeout(PS.lt);
  stSync();
  nwPaint();
  lyrBye();
  setTimeout(() => {
    if (!PS.nw) {
      PS.nwk = 1;
      snowMood();
    }
  }, 2600);
}
function songAdd(s) {
  let i = findSong(s);
  if (i < 0) {
    curList().push(slim(s));
    i = curList().length - 1;
    save();
    tip("加进「" + listName() + "」了");
  }
  return i;
}
async function addFromText(raw) {
  const url = String(raw).split(/[\s，。、（）()<>"'「」]+/).find((w) => /^https?:\/\//i.test(w)) || String(raw).trim();
  if (!url) return;
  let hit = songOf(url);
  if (!hit && isShortLink(url)) {
    tip("正在解析分享链接…");
    hit = await unshort(url);
    if (!hit) {
      tip("短链接解析不了：用浏览器打开，把地址栏里的完整链接贴进来");
      return;
    }
  }
  if (!hit) {
    if (/^https?:\/\/[^?#]+\.(mp3|m4a|flac|ogg|wav|aac)([?#]|$)/i.test(url)) {
      songAdd({ title: decodeURIComponent(url.split(/[?#]/)[0].split("/").pop()), artist: "", link: url });
      pnRender();
      return;
    }
    tip("这个链接认不出来");
    return;
  }
  if (hit.list) return importList(hit.p, hit.list);
  tip("正在读取这首歌…");
  const got = await race(hit.p, "song", hit.id);
  songAdd(got ? got[0] : { p: hit.p, id: hit.id, title: PF[hit.p][1] + " #" + hit.id, artist: "" });
  pnRender();
}
async function importList(p, pid) {
  if (SQ.imp) {
    tip("上一个歌单还在导入");
    return;
  }
  SQ.imp = true;
  tip("正在读取歌单…");
  try {
    const songs = await race(p, "playlist", pid);
    if (!songs) {
      tip("没读到：可能是私密歌单，或者接口暂时连不上");
      return;
    }
    C.mu.lists.push({ id: "l" + Date.now().toString(36), name: "歌单 " + C.mu.lists.length, srv: p, pid, cover: songs[0].cover || "", items: songs.map(slim) });
    save();
    tip("导入了 " + songs.length + " 首");
    pnRender();
  } finally {
    SQ.imp = false;
  }
}
function useList(id) {
  if (id === C.mu.cl) return;
  if (hasSong()) PS.loose = true;
  C.mu.cl = id;
  C.mu.idx = 0;
  PS.bag = [];
  save();
}
function dropList(id) {
  if (C.mu.lists.length < 2) {
    tip("至少要留一个歌单");
    return;
  }
  const k = C.mu.lists.findIndex((l) => l.id === id);
  if (k < 0) return;
  if (id === C.mu.cl) {
    if (hasSong()) PS.loose = true;
    C.mu.cl = C.mu.lists[k ? 0 : 1].id;
    C.mu.idx = 0;
    PS.bag = [];
  }
  C.mu.lists.splice(k, 1);
  save();
  pnRender();
}
const EP0 = [...EP];
export function setFrom(list) {
  const l = (Array.isArray(list) ? list : []).filter((u) => {
    try {
      return new URL(u).protocol === "https:" || new URL(u).hostname === "localhost";
    } catch (e) {
      return false;
    }
  });
  if (JSON.stringify(l) === JSON.stringify(read(EPK, []))) return;
  try {
    l.length ? localStorage.setItem(EPK, JSON.stringify(l)) : localStorage.removeItem(EPK);
  } catch (e) {
  }
  useFrom(l);
}
function useFrom(l) {
  EP.splice(0, EP.length, ...l.length ? l : EP0);
  lead = 0;
  RC.clear();
  BAD.clear();
  LRC.clear();
}
const box = {
  db: null,
  open() {
    return this.db ||= new Promise((ok, no) => {
      const r = indexedDB.open("mcliko-music", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("files");
      r.onsuccess = () => ok(r.result);
      r.onerror = () => {
        this.db = null;
        no(r.error);
      };
    });
  },
  async run(mode, fn) {
    const d = await this.open();
    return new Promise((ok, no) => {
      const t = d.transaction("files", mode), q = fn(t.objectStore("files"));
      t.oncomplete = () => ok(q.result);
      t.onerror = t.onabort = () => no(t.error);
    });
  }
};
let boxUrl = "";
const boxFree = () => {
  if (boxUrl) {
    URL.revokeObjectURL(boxUrl);
    boxUrl = "";
  }
};
async function fromBox(a, link, go, tok) {
  try {
    a.pause();
    a.removeAttribute("src");
    a.load();
  } catch (e) {
  }
  boxFree();
  const b = await box.run("readonly", (s) => s.get(link.slice(4))).catch(() => null);
  if (tok !== PS.tok) return;
  if (!b) {
    tip("「" + PS.song.title + "」不在这台设备上了");
    nextCand();
    return;
  }
  boxUrl = URL.createObjectURL(b);
  a.src = boxUrl;
  go();
}
const nameOf = (f) => {
  const b = f.name.replace(/\.[a-z0-9]{2,5}$/i, "").trim(), m = b.match(/^(.+?)\s+[-–—]\s+(.+)$/);
  return m ? { artist: m[1].trim(), title: m[2].trim() } : { artist: "", title: b || "未命名" };
};
async function addFiles(files) {
  const L = [...files].filter((f) => /^audio\//.test(f.type) || /\.(mp3|m4a|flac|ogg|wav|aac)$/i.test(f.name));
  let n = 0;
  if (!L.length) {
    tip("没认出音乐文件");
    return 0;
  }
  const to = curList();
  for (const f of L) {
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    try {
      await box.run("readwrite", (s) => s.put(f, id));
      to.push(slim({ ...nameOf(f), link: "idb:" + id }));
      n++;
    } catch (e) {
      log(e);
    }
  }
  save();
  pnLists();
  tip(n ? "加了 " + n + " 首" : "存不进去，浏览器空间不够");
  return n;
}
const listOf = (id) => C.mu.lists.find((l) => l.id === id);
function newList(name) {
  const l = { id: "l" + Date.now().toString(36) + Math.random().toString(36).slice(2, 4), name: String(name || "").trim().slice(0, 16) || "歌单 " + (C.mu.lists.length + 1), items: [] };
  C.mu.lists.push(l);
  save();
  return l;
}
function renameList(id, name) {
  const l = listOf(id), n = String(name || "").trim().slice(0, 16);
  if (l && n) {
    l.name = n;
    save();
    emit("state");
  }
}
const orphan = (s) => {
  if (s?.link?.startsWith("idb:") && !C.mu.lists.some((l) => l.items.some((x) => x.link === s.link))) box.run("readwrite", (t) => t.delete(s.link.slice(4))).catch(() => {
  });
};
function removeAt(i) {
  const L = curList(), [s] = L.splice(i, 1);
  if (!s) return;
  if (i === C.mu.idx && hasSong()) PS.loose = true;
  if (i < C.mu.idx || C.mu.idx >= L.length) C.mu.idx = Math.max(0, C.mu.idx - 1);
  PS.bag = [];
  orphan(s);
  save();
  pnLists();
}
function moveBy(i, d) {
  const L = curList(), j = i + d;
  if (j < 0 || j >= L.length) return;
  [L[i], L[j]] = [L[j], L[i]];
  if (C.mu.idx === i) C.mu.idx = j;
  else if (C.mu.idx === j) C.mu.idx = i;
  PS.bag = [];
  save();
  pnLists();
}
function delList(id) {
  const old = listOf(id)?.items || [];
  dropList(id);
  if (!listOf(id)) old.forEach(orphan);
}
function addTo(id, s) {
  const l = listOf(id);
  if (!l) return;
  const k = songKey(s);
  if (l.items.some((x) => songKey(x) === k)) {
    tip("「" + l.name + "」里已经有了");
    return;
  }
  l.items.push(slim(s));
  PS.bag = [];
  save();
  pnLists();
  tip("加进「" + l.name + "」了");
}
async function search(w, srv = C.mu.srv) {
  let got = null;
  for (const p of [srv, ...Object.keys(PF).filter((x) => x !== srv)]) {
    const r = await gather(p, "search", w);
    if (r) got = r;
    if (r?.length) return { from: p, songs: r };
  }
  return { from: srv, songs: got };
}
const norm = (s) => String(s || "").toLowerCase().replace(/[\s·・'’"“”()（）\[\]【】-]+/g, "");
async function playName(title, artist) {
  title = String(title || "").trim();
  artist = String(artist || "").trim();
  if (!title) return;
  decks();
  const a = deck();
  if (!a.getAttribute("src")) a.load();
  const t = norm(title), w = norm(artist.split(/[\/、,，&]/)[0]), pick = (L) => {
    let i2 = L.findIndex((s2) => norm(s2.title) === t && (!w || norm(s2.artist).includes(w)));
    if (i2 < 0) i2 = L.findIndex((s2) => norm(s2.title) === t);
    return i2;
  };
  const i = pick(curList());
  if (i >= 0) {
    playAt(i);
    tip("正在播放「" + title + "」");
    return;
  }
  tip("正在找「" + title + "」…");
  const tok = PS.tok, { songs } = await search(title + (artist ? " " + artist : ""));
  if (tok !== PS.tok) return;
  if (!songs?.length) {
    tip(songs ? "没找到「" + title + "」" : "接口连不上，晚点再试");
    return;
  }
  const s = songs[Math.max(0, pick(songs))];
  playLoose(s);
  tip("正在播放「" + s.title + "」");
}
const arts = new Map(), wait = [];
let busy = 0;
const small = (u) => /\.music\.126\.net\//.test(u) && !u.includes("param=") ? u + (u.includes("?") ? "&" : "?") + "param=320y320" : u;
async function shrink(u) {
  const r = await fetch(small(u), BARE);
  if (!r.ok) throw new Error(r.status);
  const b = await r.blob(), im = await createImageBitmap(b, { resizeWidth: 320, resizeQuality: "medium" }).catch(() => createImageBitmap(b));
  const c = D.createElement("canvas"), k = 320 / Math.min(im.width, im.height);
  c.width = c.height = 320;
  c.getContext("2d").drawImage(im, (320 - im.width * k) / 2, (320 - im.height * k) / 2, im.width * k, im.height * k);
  im.close();
  const out = await new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.86));
  c.width = c.height = 0;
  return URL.createObjectURL(out);
}
function pump() {
  while (busy < 2 && wait.length) {
    const [u, ok] = wait.pop();
    busy++;
    shrink(u).catch(() => small(u)).then((x) => {
      busy--;
      ok(x);
      pump();
    });
  }
}
function art(u) {
  if (!u || !/^https?:/.test(u)) return Promise.resolve("");
  if (arts.has(u)) return arts.get(u);
  const p = new Promise((ok) => wait.push([u, ok]));
  arts.set(u, p);
  pump();
  if (arts.size > 400) {
    const [k, v] = arts.entries().next().value;
    arts.delete(k);
    v.then((x) => x.startsWith("blob:") && URL.revokeObjectURL(x));
  }
  return p;
}
export const shelf = {
  raw() {
    if (users.size) saveNow();
    return localStorage.getItem(KEY);
  },
  has: (id) => box.run("readonly", (s) => s.getKey(id)).then((k) => k !== void 0),
  put: (id, b) => box.run("readwrite", (s) => s.put(b, id)),
  drop: (id) => box.run("readwrite", (s) => s.delete(id)),
  merge(lists) {
    if (!users.size) load();
    let n = 0;
    for (const l of lists) {
      let to = C.mu.lists.find((x) => x.name === l.name);
      if (!to) {
        to = C.mu.lists.length === 1 && !C.mu.lists[0].items.length ? Object.assign(C.mu.lists[0], { name: l.name }) : { id: "l" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: l.name, items: [] };
        if (!C.mu.lists.includes(to)) C.mu.lists.push(to);
        for (const k of ["srv", "pid", "cover"]) if (l[k]) to[k] = l[k];
      }
      const have = new Map(to.items.map((s) => [songKey(s), s]));
      for (const s of l.items) {
        const k = songKey(s), old = have.get(k);
        if (old) {
          if (s.w) old.w = [...new Set([...old.w || [], ...s.w])].slice(0, 3);
          if (!old.cover && s.cover) old.cover = s.cover;
          continue;
        }
        const o = slim(s);
        to.items.push(o);
        have.set(k, o);
        n++;
      }
    }
    PS.bag = [];
    saveNow();
    pnLists();
    return n;
  },
  back(raw) {
    if (users.size) engineStop();
    clearTimeout(saveT);
    saveT = 0;
    if (raw === null) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, raw);
    load();
    pnLists();
  }
};
const api = {
  C,
  PS,
  LY,
  PF,
  decks,
  deck,
  curList,
  listName,
  nowSong,
  hasSong,
  isPlaying,
  isBad,
  songKey,
  slim,
  pfName,
  peekNext,
  tonight,
  nwLeft,
  nwCycle,
  playAt,
  playLoose,
  playName,
  toggle,
  skip,
  seekTo,
  setMode,
  songAdd,
  addFromText,
  addFiles,
  useList,
  newList,
  renameList,
  delList,
  removeAt,
  moveBy,
  addTo,
  search,
  art,
  save
};
export const player = api;
export function music() {
  const u = { on: {} };
  if (!users.size) {
    load();
    useFrom(read(EPK, []));
    W.addEventListener("pagehide", flush);
    D.addEventListener("visibilitychange", hide);
  }
  users.add(u);
  return {
    ...api,
    on(n, f) {
      (u.on[n] ||= new Set()).add(f);
      return () => u.on[n].delete(f);
    },
    release() {
      if (!users.delete(u) || users.size) return;
      engineStop();
      boxFree();
      flush();
      W.removeEventListener("pagehide", flush);
      D.removeEventListener("visibilitychange", hide);
      sung = null;
      for (const p of arts.values()) p.then((x) => x.startsWith("blob:") && URL.revokeObjectURL(x));
      arts.clear();
      wait.length = 0;
      LRC.clear();
    }
  };
}
