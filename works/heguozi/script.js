export default function(mcl) {
  const { window, eventOn, tavern_events } = mcl;
  (function() {
    "use strict";
    const DEBUG = false;
    const P = window.parent && window.parent.document ? window.parent : window;
    const D = P.document;
    if (P.__wgDestroy) {
      try {
        P.__wgDestroy();
      } catch (e) {
      }
    }
    const KEY = "wg_gacha_v1";
    const cleanups = [];
    const $ = (s, r) => (r || D).querySelector(s);
    const $$ = (s, r) => Array.from((r || D).querySelectorAll(s));
    const html = D.documentElement;
    const themeOn = () => {
      try {
        return !!P.getComputedStyle(html).getPropertyValue("--wi-img-band").trim();
      } catch (e) {
        return false;
      }
    };
    let ACTIVE = themeOn();
    const DEF = {
      got: {},
      draws: 0,
      tickets: 0,
      pity: false,
      chats: {},
      last: null,
      complete: false,
      used: {},
      s: { rain: "on", pet: 55, rn: 35, dn: "auto", frost: 1, fs: 55, tx: 1, gl: 1, fm: "on", fc: 45, fsp: 45, keep: 0, bg: 1, dim: 40, ft: "auto" }
    };
    let S;
    try {
      S = JSON.parse(P.localStorage.getItem(KEY));
    } catch (e) {
      S = null;
    }
    S = Object.assign({}, DEF, S || {});
    S.s = Object.assign({}, DEF.s, S.s || {});
    S.got = S.got || {};
    S.chats = S.chats || {};
    let CL = 0, IND = null, TS = false;
    const save = () => {
      try {
        P.localStorage.setItem(KEY, JSON.stringify(S));
      } catch (e) {
      }
    };
    const LC = "#8ba5e2";
    function part(d, fill, o) {
      o = o || {};
      let s = "";
      if (fill) s += '<path d="' + d + '" fill="' + fill + '" filter="url(#@1)" transform="translate(.8 .6)"/>';
      (o.dots || []).forEach((c) => {
        s += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '" fill="' + c[3] + '" filter="url(#@1)" transform="translate(.8 .6)"/>';
      });
      s += '<path d="' + d + '" fill="none" filter="url(#@2)"/>';
      (o.lines || []).forEach((l) => {
        s += '<path d="' + l + '" fill="none" filter="url(#@2)"/>';
      });
      return s;
    }
    const wrap = (x, w) => '<g stroke="' + LC + '" stroke-width="' + (w || 1.7) + '" stroke-linecap="round" stroke-linejoin="round">' + x + "</g>";
    const R = (a, x) => '<g transform="rotate(' + a + ' 32 32)">' + x + "</g>";
    const ci = (x, y, r, f, l) => part("M" + (x - r) + " " + y + " a" + r + " " + r + " 0 1 0 " + 2 * r + " 0 a" + r + " " + r + " 0 1 0 " + -2 * r + " 0Z", f, { lines: l });
    const bl = (cy, c) => part("M22.5 " + cy + " a9.5 9.5 0 1 0 19 0 a9.5 9.5 0 1 0 -19 0Z", c, { lines: ["M26.5 " + (cy - 3) + " Q27.5 " + (cy - 5.5) + " 30 " + (cy - 6)] });
    function spk(cx2, cy, r, f) {
      const p = [];
      for (let k = 0; k < 16; k++) {
        const a = k * Math.PI / 8, rr = k % 2 ? r * 0.7 : r;
        p.push((cx2 + Math.cos(a) * rr).toFixed(1) + " " + (cy + Math.sin(a) * rr).toFixed(1));
      }
      return part("M" + p.join("L") + "Z", f);
    }
    const dango = () => wrap(part("M32 5 L32 20", null) + part("M32 44 L32 59", null) + bl(46, "#cfeac8") + bl(32, "#fffdf6") + bl(18, "#f9cfd9"));
    const daifuku = () => wrap(part("M11 45 Q11 21 32 21 Q53 21 53 45 Q53 52 32 52 Q11 52 11 45Z", "#fffdf8", { lines: ["M17 34 Q18 27 25 25"] }) + part("M32 45 C22 37 22 29 27.5 29 C30 29 31.5 30.5 32 32.5 C32.5 30.5 34 29 36.5 29 C42 29 42 37 32 45Z", "#f7c3cd", { lines: ["M30 40 l.01 0", "M35 38 l.01 0", "M33 34 l.01 0"] }));
    const dora = () => wrap(part("M11 40 Q11 32 32 32 Q53 32 53 40 Q53 49 32 49 Q11 49 11 40Z", "#f0cba0") + part("M12 36 Q32 42 52 36 Q52 41 32 44.5 Q12 41 12 36Z", "#e2bcc0") + part("M11 33 Q11 15 32 15 Q53 15 53 33 Q53 39 32 39 Q11 39 11 33Z", "#f3d2a8", { lines: ["M17 27 Q18 21 24 18.5"] }) + part("M26 26 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0Z", "#f8e3c4"));
    const taiyaki = () => wrap(part("M9 34 C9 23 21 18 33 19 C42 20 48 26 50 32 L58 25 L57 37 L58 47 L50 40 C47 45 41 49 32 49 C19 49 9 45 9 34Z", "#f4d2a6", { lines: ["M17 29 l.01 0", "M24 24 Q21 33 24 42", "M31 28 Q34 31 31 34", "M31 38 Q34 41 31 44", "M39 30 Q42 33 39 36", "M39 40 Q42 43 39 46"] }));
    const kashiwa = () => wrap(part("M5 37 Q9 22 19 25 Q21 15 32 17 Q43 15 45 25 Q55 22 59 37 Q55 51 45 49 Q43 55 32 53 Q21 55 19 49 Q9 51 5 37Z", "#cbe6c4", { lines: ["M9 37 L55 37", "M20 37 L15 31 M28 37 L25 29 M36 37 L39 29 M44 37 L49 31"] }) + part("M12 40 Q13 23 32 23 Q51 23 52 40 Q32 47 12 40Z", "#fffdf8", { lines: ["M19 33 Q22 27 28 26"], dots: [[24, 38, 2, "#f9d4dc"], [32, 40, 2, "#f9d4dc"], [40, 38, 2, "#f9d4dc"]] }));
    const kingyo = () => wrap(part("M12 32 a20 20 0 1 0 40 0 a20 20 0 1 0 -40 0Z", "#dff0fb", { lines: ["M18 22 Q20 17 25 15"] }) + part("M38 33 Q46 24 49 27 Q46 33 49 39 Q46 41 38 33Z", "#f9c9a6") + part("M20 33 Q22 26 31 26 Q40 28 39 34 Q36 41 28 40 Q20 40 20 33Z", "#f7b88f", { lines: ["M24 31 l.01 0", "M30 28 Q33 33 30 38"] }) + part("M20 20 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0", null) + part("M44 19 a1.6 1.6 0 1 0 3.2 0 a1.6 1.6 0 1 0 -3.2 0", null));
    const usagi = () => wrap(part("M21 30 Q15 8 22 7 Q30 9 29 28Z", "#fffdf8", { dots: [[24, 18, 2.4, "#f9d4dc"]] }) + part("M43 30 Q49 8 42 7 Q34 9 35 28Z", "#fffdf8", { dots: [[40, 18, 2.4, "#f9d4dc"]] }) + part("M11 46 Q11 26 32 26 Q53 26 53 46 Q53 53 32 53 Q11 53 11 46Z", "#fffdf8", { dots: [[23, 39, 1.7, "#e98a9a"], [41, 39, 1.7, "#e98a9a"], [18, 44, 2.6, "#f9d4dc"], [46, 44, 2.6, "#f9d4dc"]], lines: ["M30 42 Q32 44 34 42"] }));
    const kiku = () => {
      let s = "";
      for (let i = 0; i < 12; i++) s += R(i * 30, part("M32 32 C27 24 28 12 32 8 C36 12 37 24 32 32Z", i % 2 ? "#fdeab8" : "#fff3d0"));
      for (let i = 0; i < 8; i++) s += R(i * 45 + 15, part("M32 32 C29 27 29 21 32 18 C35 21 35 27 32 32Z", "#fffaea"));
      return wrap(s + part("M28 32 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0Z", "#f7d98e"));
    };
    const tsukimi = () => {
      const b = (x, y) => part("M" + (x - 5.6) + " " + y + " a5.6 5.6 0 1 0 11.2 0 a5.6 5.6 0 1 0 -11.2 0Z", "#fffdf6", { lines: ["M" + (x - 3) + " " + (y - 2) + " Q" + (x - 2) + " " + (y - 3.6) + " " + x + " " + (y - 3.8)] });
      return wrap(part("M14 53 L50 53 L45 46 L19 46Z", "#efe2cf") + b(21, 41) + b(32, 41) + b(43, 41) + b(26.5, 31) + b(37.5, 31) + b(32, 21));
    };
    const kinton = () => wrap(part("M32 9 C45 18 54 32 50 43 C46 54 18 54 14 43 C10 32 19 18 32 9Z", "#ecd2a0", { lines: ["M32 16 l-3 5", "M38 20 l3 4", "M26 25 l-4 4", "M34 27 l2 5", "M44 32 l3 3", "M22 36 l-4 3", "M30 38 l-1 5", "M39 40 l4 2", "M26 46 l-2 3", "M36 47 l1 4"] }));
    const warabi = () => {
      const c = (x, y) => part("M" + x + " " + y + " L" + (x + 14) + " " + y + " L" + (x + 14) + " " + (y + 14) + " L" + x + " " + (y + 14) + "Z", "#f3e7c6", { dots: [[x + 4, y + 4, 1.1, "#e0cc98"], [x + 10, y + 8, 1.1, "#e0cc98"], [x + 5, y + 11, 1, "#e0cc98"]] });
      return wrap(part("M5 47 Q32 36 59 47 Q32 59 5 47Z", "#cfe8c9", { lines: ["M9 47 Q32 46 55 47"] }) + c(23, 16) + c(12, 31) + c(35, 31));
    };
    const sensu = () => wrap(part("M32 55 L7 21 Q32 4 57 21Z", "#fbe3e6", { lines: ["M32 55 L16 15", "M32 55 L25 10", "M32 55 L39 10", "M32 55 L48 15", "M10 26 Q32 12 54 26"] }));
    const konpeito = () => wrap(spk(33, 18, 9, "#cfeac8") + spk(21, 38, 12, "#f9cfd9") + spk(43, 36, 10.5, "#e3dcf5") + spk(32, 50, 6, "#fff3c8"));
    const uiro = () => wrap(part("M8 30 L20 21 L56 21 L44 30Z", "#fbe6ea") + part("M44 30 L56 21 L56 38 L44 47Z", "#eadbd4") + part("M8 30 L44 30 L44 38 L8 38Z", "#f9d4dc", { dots: [[14, 34, 1, "#c9a0a6"], [26, 34, 1, "#c9a0a6"], [37, 34, 1, "#c9a0a6"]] }) + part("M8 38 L44 38 L44 47 L8 47Z", "#fffdf8", { dots: [[18, 43, 1, "#d9c9b8"], [31, 43, 1, "#d9c9b8"]] }));
    const kaki = () => wrap(part("M32 21 L32 12", null) + part("M9 37 Q9 22 32 23 Q55 22 55 37 Q55 51 32 51 Q9 51 9 37Z", "#f9c9a0", { lines: ["M16 31 Q18 26 24 25"] }) + part("M32 23 C26 16 20 19 22 24Z", "#cbe6c4") + part("M32 23 C38 16 44 19 42 24Z", "#cbe6c4") + part("M32 24 C28 29 24 28 24 26 L32 24Z", "#cbe6c4") + part("M32 24 C36 29 40 28 40 26 L32 24Z", "#cbe6c4"));
    const anmitsu = () => wrap(part("M26 52 L26 58 L38 58 L38 52", null) + part("M9 28 L55 28 Q53 52 32 52 Q11 52 9 28Z", "#e9f3fb", { lines: ["M14 33 Q16 42 22 46"] }) + part("M13 28 L23 28 L23 38 L13 38Z", "#f4f9fc") + part("M24 17 L33 17 L33 26 L24 26Z", "#f4f9fc") + part("M22 30 Q34 20 46 28 Q46 32 34 33 Q22 34 22 30Z", "#d9b4b8") + part("M37 26 a5.5 5.5 0 1 0 11 0 a5.5 5.5 0 1 0 -11 0Z", "#f4a8b4", { lines: ["M42 21 Q42 14 47 12"] }) + part("M44 36 Q51 33 54 38 Q48 42 44 36Z", "#f9d6a0"));
    const kStar = (x, y, r) => '<path d="M' + x + " " + (y - r) + " Q" + x + " " + y + " " + (x + r) + " " + y + " Q" + x + " " + y + " " + x + " " + (y + r) + " Q" + x + " " + y + " " + (x - r) + " " + y + " Q" + x + " " + y + " " + x + " " + (y - r) + 'Z" fill="#f7d98e" stroke="#e8c36a" stroke-width="1.2" stroke-linejoin="round"/>';
    const GOLD = [[44, 108, 1.8], [118, 102, 1.8], [110, 124, 1.6], [56, 128, 1.6], [128, 84, 1.5], [36, 90, 1.5]].map((p) => [p[0], p[1], p[2], "#f7d98e"]);
    const kFlake = (x, y, s, a) => '<path transform="rotate(' + a + " " + x + " " + y + ')" d="M' + (x - s) + " " + (y - s * 0.3) + " L" + (x - s * 0.2) + " " + (y - s) + " L" + (x + s) + " " + (y - s * 0.5) + " L" + (x + s * 0.7) + " " + (y + s * 0.6) + " L" + (x - s * 0.3) + " " + (y + s) + 'Z" fill="#f9dd92" stroke="#e8c36a" stroke-width="1" stroke-linejoin="round"/>';
    const kPetal = (x, y, a) => '<g transform="translate(' + x + " " + y + ") rotate(" + a + ')">' + part("M-6 0 Q-3 -8 0 -3.5 Q3 -8 6 0 Q3.5 7 0 5 Q-3.5 7 -6 0Z", "#f9cfd9") + "</g>";
    const goldDaifuku = () => {
      return wrap(
        part("M24 124 Q24 112 86 112 Q146 112 146 124 Q146 142 86 144 Q24 142 24 124Z", "#f7d98e") + part("M32 123 Q32 116 86 116 Q138 116 138 123 Q138 132 86 133 Q32 132 32 123Z", "#fff1c4") + '<g transform="translate(14 17) scale(.8)">' + part("M20 114 Q14 70 68 60 Q130 56 142 106 Q142 138 84 139 Q24 138 20 114Z", "#fffdf8", { lines: ["M32 96 Q34 78 52 68"] }) + '<g transform="translate(16 -8) rotate(9 80 80)">' + part("M52 80 Q80 68 108 80 Q104 94 80 96 Q56 94 52 80Z", "#f9d4dc") + part("M62 84 Q60 68 80 66 Q100 68 98 84 Q80 92 62 84Z", "#f7bcc6", { dots: [[72, 78, 1.2, "#fff"], [86, 76, 1.2, "#fff"], [80, 84, 1.2, "#fff"], [92, 82, 1.2, "#fff"]] }) + part("M80 68 C75 60 68 62 70 68Z", "#cbe6c4") + part("M80 68 C85 60 92 62 90 68Z", "#cbe6c4") + part("M50 84 Q80 100 110 84 Q112 98 80 102 Q48 98 50 84Z", "#fffdf8") + kFlake(92, 72, 3.6, 20) + "</g>" + kFlake(34, 100, 8, 10) + kFlake(48, 118, 5.5, -25) + kFlake(30, 120, 4, 40) + kFlake(126, 84, 5, -20) + kFlake(112, 124, 3.2, 15) + "</g>",
        2.2
      ) + kPetal(38, 128, -15) + kPetal(120, 66, 40) + kPetal(16, 112, 70) + kStar(28, 40, 11) + kStar(130, 30, 14) + kStar(150, 84, 6) + kStar(100, 12, 5) + kStar(10, 72, 6);
    };
    const sakuramochi = () => wrap(
      part("M9 42 Q9 22 32 22 Q55 22 55 42 Q55 50 32 50 Q9 50 9 42Z", "#f9c9d6", { lines: ["M16 34 Q18 28 24 26", "M30 30 l.01 0", "M38 33 l.01 0", "M44 30 l.01 0", "M25 38 l.01 0", "M35 40 l.01 0"] }) + part("M13 44 Q32 60 51 44 Q47 56 32 57 Q17 56 13 44Z", "#c3e2bb", { lines: ["M32 47 L32 56", "M25 46 L27 53", "M39 46 L37 53"] })
    );
    const ohagi = () => wrap(
      part("M9 38 Q9 17 32 17 Q55 17 55 38 Q55 53 32 53 Q9 53 9 38Z", "#d9c9ea", { dots: [[19, 31, 1.5, "#fffdf6"], [44, 29, 1.5, "#fffdf6"], [17, 42, 1.5, "#fffdf6"], [47, 42, 1.5, "#fffdf6"], [32, 47, 1.5, "#fffdf6"]], lines: ["M15 28 Q17 22 23 20"] }) + part("M22 34 Q22 26 32 26 Q42 26 42 34 Q42 40 32 40 Q22 40 22 34Z", "#fffdf8", { lines: ["M27 31 l3 1", "M33 30 l3 1", "M28 36 l3 -1", "M34 35 l3 -1"] })
    );
    const mizumanju = () => wrap(
      part("M9 46 Q9 19 32 19 Q55 19 55 46 Q55 52 32 52 Q9 52 9 46Z", "#e1f1fb", { lines: ["M15 36 Q16 27 24 23", "M46 40 Q48 34 46 30"] }) + ci(32, 39, 6.5, "#f5c8d4", ["M28 37 Q29 35 31 35"]) + part("M6 55 Q32 61 58 55", null) + ci(47, 25, 1.6, "#ffffff") + ci(51, 31, 1.2, "#ffffff")
    );
    const youkan = () => wrap(
      part("M8 31 L48 31 L48 48 Q48 50 46 50 L10 50 Q8 50 8 48Z", "#cfe3c6", { lines: ["M20 31 L20 50", "M33 31 L33 50"] }) + part("M8 31 L17 21 L56 21 L48 31Z", "#e6f1dd") + part("M48 31 L56 21 L56 39 L48 50Z", "#b8d2ae") + ci(14, 41, 1.6, "#e5dcf3") + ci(27, 38, 1.6, "#e5dcf3") + ci(40, 42, 1.6, "#e5dcf3")
    );
    const floret = (x, y, r, f) => {
      const k = r * 0.56;
      return part("M" + (x - k * 2) + " " + y + " a" + k + " " + k + " 0 1 0 " + k * 2 + " 0 a" + k + " " + k + " 0 1 0 " + -k * 2 + " 0Z M" + x + " " + (y - k) + " a" + k + " " + k + " 0 1 0 " + k * 2 + " 0 a" + k + " " + k + " 0 1 0 " + -k * 2 + " 0Z M" + (x + k * 0) + " " + (y + k) + " a" + k + " " + k + " 0 1 0 " + k * 2 + " 0 a" + k + " " + k + " 0 1 0 " + -k * 2 + " 0Z", f);
    };
    const ajisai = () => wrap(
      part("M4 55 Q14 45 27 52 Q22 61 4 55Z", "#c6e4bf", { lines: ["M7 55 Q15 52 24 54"] }) + part("M60 55 Q50 45 37 52 Q42 61 60 55Z", "#c6e4bf", { lines: ["M57 55 Q49 52 40 54"] }) + floret(32, 17, 9, "#d9ccf1") + floret(20, 27, 9, "#c8d8f6") + floret(44, 27, 9, "#f6cfe1") + floret(13, 39, 9, "#f6cfe1") + floret(32, 37, 9, "#c8d8f6") + floret(51, 39, 9, "#d9ccf1") + floret(22, 47, 7, "#d9ccf1") + floret(42, 47, 7, "#f6cfe1")
    );
    const senbei = () => wrap(
      part("M13 19 Q13 13 19 13 L45 13 Q51 13 51 19 L51 45 Q51 51 45 51 L19 51 Q13 51 13 45Z", "#f4dcae", { dots: [[22, 21, 1.4, "#e6bf86"], [42, 20, 1.4, "#e6bf86"], [20, 44, 1.4, "#e6bf86"], [43, 45, 1.4, "#e6bf86"], [32, 18, 1.2, "#e6bf86"]], lines: ["M18 20 Q20 17 24 16"] }) + part("M11 27 L53 27 L53 38 L11 38Z", "#b4cdb7", { lines: ["M17 31 L47 31", "M17 34 L40 34"] })
    );
    const oshiruko = () => wrap(
      part("M22 12 Q18 8 22 4", null) + part("M33 12 Q29 8 33 4", null) + part("M44 12 Q40 8 44 4", null) + part("M24 56 L40 56 L38 60 L26 60Z", "#f6dfe3") + part("M7 31 L57 31 Q57 54 32 56 Q7 54 7 31Z", "#f6dfe3", { dots: [[18, 44, 1.5, "#ffffff"], [32, 48, 1.5, "#ffffff"], [46, 44, 1.5, "#ffffff"]] }) + part("M7 31 Q32 38 57 31 Q32 24 7 31Z", "#e9c3d0") + part("M22 31 Q22 21 32 21 Q42 21 42 31 Q32 35 22 31Z", "#fffdf8", { lines: ["M27 26 Q28 24 31 24"] })
    );
    const kurimanju = () => wrap(
      part("M10 43 Q8 28 24 18 Q31 11 37 16 Q56 26 54 43 Q52 53 32 53 Q12 53 10 43Z", "#f0d3a6", { lines: ["M14 40 Q16 33 21 30"] }) + part("M24 20 Q31 13 37 18 Q45 23 49 32 Q32 36 15 32 Q17 25 24 20Z", "#e3bd8d", { dots: [[26, 24, 1.3, "#fff6e0"], [34, 22, 1.3, "#fff6e0"], [41, 27, 1.3, "#fff6e0"], [22, 30, 1.3, "#fff6e0"], [31, 29, 1.3, "#fff6e0"], [38, 32, 1.3, "#fff6e0"]] })
    );
    const hishimochi = () => {
      const L = (y, a, b) => part("M8 " + y + " L32 " + (y - 8) + " L56 " + y + " L32 " + (y + 8) + "Z", a, { lines: ["M32 " + (y - 3) + " l.01 0"] }) + part("M8 " + y + " L32 " + (y + 8) + " L56 " + y + " L56 " + (y + 5) + " L32 " + (y + 13) + " L8 " + (y + 5) + "Z", b);
      return wrap(L(44, "#d4ebcc", "#b9dbb0") + L(32, "#fffdf8", "#ece6dc") + L(20, "#f9c9d6", "#efb3c4"));
    };
    const chimaki = () => wrap(
      part("M32 8 L54 50 Q32 58 10 50Z", "#cfe7c6", { lines: ["M32 14 L24 46", "M32 14 L40 46", "M32 14 L32 48"] }) + part("M32 8 Q27 2 22 5 Q26 10 32 8Z", "#b9dbb0") + part("M18 35 Q32 43 46 35 L49 41 Q32 50 15 41Z", "#f9d6c0", { lines: ["M25 40 L24 46", "M39 40 L40 46"] })
    );
    const koinobori = () => wrap(
      part("M50 32 L61 20 Q58 32 61 44Z", "#f7e6a8", { lines: ["M52 32 L58 32"] }) + part("M8 32 Q10 19 28 18 Q42 18 52 30 L52 34 Q42 46 28 46 Q10 45 8 32Z", "#f9c9d6", { lines: ["M24 24 q5 4 0 8", "M32 24 q5 4 0 8", "M40 26 q4 4 0 8", "M28 34 q5 4 0 8", "M36 36 q4 3 0 7"] }) + part("M8 25 Q3 32 8 39", null) + ci(17, 27, 3.2, "#ffffff") + ci(17.5, 27.5, 1.1, LC) + part("M30 8 Q29 13 30 18", null) + part("M24 8 Q30 6 36 8", null)
    );
    const kintsuba = () => wrap(
      part("M12 18 Q12 12 18 12 L46 12 Q52 12 52 18 L52 46 Q52 52 46 52 L18 52 Q12 52 12 46Z", "#dccfee", { lines: ["M16 17 Q16 15 19 15"] }) + ci(22, 24, 3.4, "#b9a6d8", ["M20 23 q1 -1.5 3 -1.5"]) + ci(36, 22, 3.4, "#b9a6d8") + ci(29, 33, 3.4, "#b9a6d8") + ci(43, 32, 3.4, "#b9a6d8") + ci(21, 43, 3.4, "#b9a6d8") + ci(35, 44, 3.4, "#b9a6d8") + ci(46, 45, 2.6, "#b9a6d8") + ci(46, 21, 2.6, "#b9a6d8")
    );
    const hoozuki = () => wrap(
      part("M32 14 Q31 10 32 6", null) + part("M32 8 Q38 2 44 6 Q38 11 32 8Z", "#c6e4bf", { lines: ["M35 7 L41 6"] }) + part("M32 14 Q12 22 14 40 Q16 52 32 57 Q48 52 50 40 Q52 22 32 14Z", "#f9cfae", { lines: ["M32 16 Q23 36 32 55", "M32 16 Q41 36 32 55", "M30 17 Q16 30 24 51", "M34 17 Q48 30 40 51"] }) + ci(32, 54, 4.2, "#f5a99b")
    );
    const karinto = () => wrap(
      part("M6 22 Q6 14 14 15 L40 21 Q48 23 46 30 Q44 36 36 34 L12 29 Q6 28 6 22Z", "#ead2a8", { dots: [[16, 21, 1.1, "#fffdf6"], [26, 24, 1.1, "#fffdf6"], [35, 27, 1.1, "#fffdf6"]], lines: ["M10 19 Q13 17 17 18"] }) + part("M24 38 Q24 31 32 32 L52 36 Q60 38 58 45 Q56 51 48 49 L30 45 Q24 44 24 38Z", "#e3c496", { dots: [[34, 38, 1.1, "#fffdf6"], [43, 42, 1.1, "#fffdf6"], [51, 44, 1.1, "#fffdf6"]] }) + part("M6 46 Q6 40 13 41 L22 43 Q28 45 26 51 Q23 55 16 54 L11 52 Q6 51 6 46Z", "#f0dcb8", { dots: [[13, 46, 1, "#fffdf6"], [19, 49, 1, "#fffdf6"]] })
    );
    const suama = () => wrap(
      part("M8 34 Q8 22 22 22 L42 22 Q56 22 56 34 Q56 46 42 46 L22 46 Q8 46 8 34Z", "#f9d4dc", { lines: ["M16 28 Q19 25 24 25"] }) + part("M8 34 Q8 22 15 22 Q21 28 21 34 Q21 40 15 46 Q8 46 8 34Z", "#fffdf8") + part("M26 30 l.01 0 M36 36 l.01 0 M44 29 l.01 0 M47 38 l.01 0", null)
    );
    const hiyoko = () => wrap(
      part("M30 14 Q27 8 32 7", null) + part("M34 14 Q36 9 40 10", null) + part("M10 38 Q10 14 32 14 Q54 14 54 38 Q54 54 32 54 Q10 54 10 38Z", "#fbe9a0", { lines: ["M16 24 Q19 19 25 17"] }) + part("M10 38 Q3 36 5 44 Q9 47 14 44Z", "#f6dc84") + part("M54 38 Q61 36 59 44 Q55 47 50 44Z", "#f6dc84") + part("M28 33 L36 33 L32 40Z", "#f6b98f") + ci(22, 30, 1.7, LC) + ci(42, 30, 1.7, LC) + ci(16, 37, 3, "#f9cfd6") + ci(48, 37, 3, "#f9cfd6") + part("M26 54 Q25 56 26 58", null) + part("M38 54 Q37 56 38 58", null)
    );
    const kabocha = () => wrap(
      part("M32 22 Q31 14 35 10", null) + part("M44 15 q4 -4 7 0 q2 4 -3 5", null) + part("M6 38 Q6 24 20 23 Q26 19 32 23 Q38 19 44 23 Q58 24 58 38 Q58 54 44 54 Q38 57 32 54 Q26 57 20 54 Q6 54 6 38Z", "#f8dba8", { lines: ["M24 25 Q18 39 24 53", "M40 25 Q46 39 40 53", "M32 24 L32 54", "M13 33 Q14 29 18 28"] }) + part("M29 23 Q32 17 35 23", "#c6e4bf")
    );
    const suika = () => wrap(
      part("M5 21 Q32 68 59 21Z", "#bfe2b6") + part("M9 21 Q32 61 55 21Z", "#fffdf8") + part("M12 21 Q32 57 52 21Z", "#f9bfc9", { dots: [[21, 29, 1.7, "#7e93d4"], [32, 38, 1.7, "#7e93d4"], [43, 29, 1.7, "#7e93d4"], [31, 27, 1.7, "#7e93d4"], [37, 45, 1.5, "#7e93d4"]], lines: ["M16 24 Q20 28 26 25"] })
    );
    const furin = () => wrap(
      part("M32 12 Q31 8 32 5", null) + ci(32, 4.5, 1.6, "#fffdf8") + part("M12 32 Q12 11 32 11 Q52 11 52 32Z", "#dff0fb", { lines: ["M17 25 Q19 17 26 14", "M42 16 Q46 20 47 25"] }) + part("M10 32 Q32 34 54 32", null) + part("M32 32 Q33 37 32 42", null) + ci(32, 43.5, 2.2, "#f9d4dc") + part("M25 47 L39 47 L39 61 L25 61Z", "#f9d9e0", { lines: ["M29 51 L35 51", "M29 55 L35 55"] }) + part("M32 45 Q31 46 32 47", null)
    );
    const daruma = () => wrap(
      part("M10 40 Q10 10 32 10 Q54 10 54 40 Q54 56 32 56 Q10 56 10 40Z", "#f7bfc8", { lines: ["M15 24 Q17 18 23 14"] }) + part("M19 27 Q19 19 32 19 Q45 19 45 27 Q46 41 32 45 Q18 41 19 27Z", "#fffdf8") + ci(26.5, 29, 2.4, "#ffffff") + ci(37.5, 29, 2.4, LC) + part("M22 22 Q26 19 30 22", null) + part("M34 22 Q38 19 42 22", null) + part("M26 38 Q32 42 38 38", null) + part("M24 50 Q32 52 40 50", null)
    );
    const neko = () => wrap(
      part("M10 40 Q10 23 19 20 L17 7 L28 16 Q32 15 36 16 L47 7 L45 20 Q54 23 54 40 Q54 54 32 54 Q10 54 10 40Z", "#fffdf8", { lines: ["M15 28 Q17 24 20 23"] }) + part("M40 18 L45 11 L45 20 Q50 22 52 28 Q46 30 40 26Z", "#f9d9b8") + ci(23, 33, 1.7, LC) + ci(41, 33, 1.7, LC) + part("M30 37 L34 37 L32 39.5Z", "#f6b0be") + part("M32 39.5 Q29 43 26 41", null) + part("M32 39.5 Q35 43 38 41", null) + part("M10 38 L19 40", null) + part("M10 44 L19 43", null) + part("M54 38 L45 40", null) + part("M54 44 L45 43", null) + ci(16, 42, 3, "#f9cfd6") + ci(48, 42, 3, "#f9cfd6")
    );
    const katatsumuri = () => wrap(
      part("M5 55 Q5 46 14 46 L42 46 Q50 46 52 40 Q53 33 58 35 Q61 41 59 48 Q58 56 50 56 L10 56 Q5 56 5 55Z", "#fbe9d6") + part("M26 18 Q10 20 12 36 Q14 46 28 46 Q42 46 42 31 Q40 18 26 18Z", "#dccfee", { lines: ["M27 30 Q31 27 34 30 Q35 36 28 37 Q21 36 21 30 Q23 22 31 23 Q38 24 37 34"] }) + part("M55 36 L52 27", null) + part("M59 37 L61 29", null) + ci(52, 26, 1.7, "#f9d4dc") + ci(61, 28, 1.7, "#f9d4dc") + ci(56, 41, 1.1, LC)
    );
    const mikazuki = () => wrap(
      part("M42 7 Q15 10 14 34 Q14 56 42 58 Q26 48 26 33 Q26 18 42 7Z", "#fbe9a0", { dots: [[22, 40, 1.2, "#fffdf6"], [20, 28, 1.2, "#fffdf6"], [28, 51, 1.2, "#fffdf6"]], lines: ["M19 24 Q22 17 29 13"] }) + spk(47, 22, 6, "#fff3c8") + spk(50, 42, 4, "#fff3c8") + ci(38, 33, 1.3, "#fff3c8")
    );
    const chochin = () => wrap(
      part("M32 12 Q31 8 32 5", null) + part("M16 17 Q7 31 16 46 L48 46 Q57 31 48 17Z", "#f9cfd6", { lines: ["M12 24 Q32 29 52 24", "M10 31 Q32 36 54 31", "M12 38 Q32 43 52 38", "M17 20 Q14 26 15 30"] }) + part("M20 11 L44 11 L48 17 L16 17Z", "#cbc3e8") + part("M16 46 L48 46 L44 51 L20 51Z", "#cbc3e8") + part("M32 51 Q31 55 32 59", null) + ci(32, 60, 1.6, "#f9cfd6")
    );
    const bekkoame = () => wrap(
      part("M36 44 L50 60", null) + part("M10 26 Q10 8 28 8 Q46 8 46 26 Q46 44 28 44 Q10 44 10 26Z", "#f6d79a", { lines: ["M16 20 Q18 14 24 12"] }) + spk(28, 26, 10, "#fbe9b8") + ci(28, 26, 2.4, "#fffdf6") + ci(42, 36, 1.2, "#fffdf6")
    );
    const uguisumochi = () => wrap(
      part("M4 38 Q10 21 32 21 Q54 21 60 38 Q52 52 32 52 Q12 52 4 38Z", "#d6eabe", { dots: [[18, 32, 1.4, "#f6ecc0"], [30, 28, 1.4, "#f6ecc0"], [44, 31, 1.4, "#f6ecc0"], [26, 42, 1.4, "#f6ecc0"], [40, 42, 1.4, "#f6ecc0"], [50, 39, 1.4, "#f6ecc0"]], lines: ["M12 36 Q32 30 52 36"] })
    );
    const kuzumochi = () => {
      const c = (x, y) => part("M" + x + " " + (y + 4) + " Q" + x + " " + y + " " + (x + 4) + " " + y + " L" + (x + 14) + " " + y + " Q" + (x + 18) + " " + y + " " + (x + 18) + " " + (y + 4) + " L" + (x + 18) + " " + (y + 16) + " Q" + (x + 18) + " " + (y + 20) + " " + (x + 14) + " " + (y + 20) + " L" + (x + 4) + " " + (y + 20) + " Q" + x + " " + (y + 20) + " " + x + " " + (y + 16) + "Z", "#e6f1fa", { dots: [[x + 5, y + 6, 1.3, "#efdcae"], [x + 12, y + 11, 1.3, "#efdcae"], [x + 6, y + 15, 1.3, "#efdcae"]], lines: ["M" + (x + 4) + " " + (y + 4) + " q1 -1 3 -1"] });
      return wrap(c(23, 10) + c(7, 33) + c(37, 33));
    };
    const hinaarare = () => wrap(
      ci(20, 33, 5.5, "#f9c9d6") + ci(32, 29, 5.5, "#d6ecc6") + ci(44, 33, 5.5, "#fffdf8") + ci(26, 24, 5, "#f8e9a8") + ci(38, 25, 5, "#f9c9d6") + part("M8 38 L56 38 Q54 56 32 57 Q10 56 8 38Z", "#e3dcf5", { lines: ["M14 44 Q32 48 50 44"] })
    );
    const kakigori = () => wrap(
      part("M14 38 Q12 14 32 14 Q52 14 50 38Z", "#fffdf8", { dots: [[24, 26, 1.1, "#e1f1fb"], [36, 22, 1.1, "#e1f1fb"], [40, 30, 1.1, "#e1f1fb"]] }) + part("M14 38 Q15 31 19 33 Q22 41 27 33 Q32 28 36 34 Q41 40 45 33 Q49 31 50 38Z", "#f9bccb") + part("M17 38 L47 38 L43 58 Q32 61 21 58Z", "#e1f1fb", { lines: ["M25 44 L27 54"] }) + part("M48 8 L40 22", null) + part("M45 5 Q51 5 50 10 Q45 11 45 5Z", "#f9d4dc")
    );
    const monaka = () => wrap(
      part("M8 36 Q8 51 32 51 Q56 51 56 36Z", "#f0d6a8", { lines: ["M16 44 Q32 49 48 44"] }) + part("M9 32 Q32 39 55 32 L56 36 Q32 43 8 36Z", "#cdbbe3", { dots: [[18, 36, 1.3, "#e6dcf3"], [32, 39, 1.3, "#e6dcf3"], [46, 36, 1.3, "#e6dcf3"]] }) + part("M8 33 Q8 15 32 15 Q56 15 56 33 Q32 38 8 33Z", "#f3dcb4", { lines: ["M24 20 Q32 18 40 20", "M18 26 Q32 23 46 26", "M32 17 Q30 24 32 31"] })
    );
    const daigakuimo = () => wrap(
      part("M8 44 Q6 34 14 31 Q24 28 28 36 Q32 46 24 52 Q12 54 8 44Z", "#f3d28f", { dots: [[15, 38, 1, "#fffdf6"], [21, 43, 1, "#fffdf6"]], lines: ["M12 36 Q14 33 18 32"] }) + part("M30 34 Q28 22 38 19 Q49 17 53 26 Q56 36 46 41 Q34 42 30 34Z", "#ecc578", { dots: [[38, 27, 1, "#fffdf6"], [46, 32, 1, "#fffdf6"], [41, 36, 1, "#fffdf6"]], lines: ["M35 26 Q37 22 42 21"] }) + part("M26 52 Q26 43 36 42 Q48 41 52 48 Q52 57 40 58 Q28 59 26 52Z", "#f6dc9e", { dots: [[34, 49, 1, "#fffdf6"], [44, 52, 1, "#fffdf6"]] })
    );
    const kagamimochi = () => wrap(
      part("M12 53 L52 53 L47 59 L17 59Z", "#f9d4dc") + part("M8 52 Q8 36 32 36 Q56 36 56 52Z", "#fffdf8", { lines: ["M14 46 Q17 41 23 39"] }) + part("M17 38 Q17 26 32 26 Q47 26 47 38Z", "#fffdf8", { lines: ["M22 33 Q24 30 28 29"] }) + ci(32, 19, 7.5, "#f9d2a0", ["M27 16 Q28 13 31 12"]) + part("M32 11 Q36 5 41 8 Q37 12 32 11Z", "#c6e4bf")
    );
    const ume = () => {
      let s = "";
      for (let k = 0; k < 5; k++) {
        const a = (k * 72 - 90) * Math.PI / 180;
        s += ci((32 + Math.cos(a) * 14).toFixed(1), (33 + Math.sin(a) * 14).toFixed(1), 9.5, "#f9c9d6");
      }
      return wrap(s + ci(32, 33, 5.2, "#f8e9a8", ["M29 31 q1 -2 3 -2"]) + part("M32 33 l.01 0 M28 36 l.01 0 M36 36 l.01 0 M28 30 l.01 0 M36 30 l.01 0", null));
    };
    const tsubaki = () => {
      let s = part("M4 50 Q4 36 20 38 Q20 52 4 50Z", "#bfe0b6", { lines: ["M7 49 Q12 44 18 41"] }) + part("M60 50 Q60 36 44 38 Q44 52 60 50Z", "#bfe0b6", { lines: ["M57 49 Q52 44 46 41"] });
      for (let k = 0; k < 5; k++) {
        const a = (k * 72 - 90) * Math.PI / 180;
        s += ci((32 + Math.cos(a) * 12).toFixed(1), (30 + Math.sin(a) * 12).toFixed(1), 11, "#f6b4c2");
      }
      for (let k = 0; k < 5; k++) {
        const a = (k * 72 - 54) * Math.PI / 180;
        s += ci((32 + Math.cos(a) * 6).toFixed(1), (30 + Math.sin(a) * 6).toFixed(1), 7, "#fbd0d9");
      }
      return wrap(s + ci(32, 30, 4.2, "#f8e3a0") + part("M29 28 l.01 0 M35 28 l.01 0 M32 34 l.01 0 M28 32 l.01 0 M36 32 l.01 0", null));
    };
    const fuji = () => {
      const cc = ["#d9ccf1", "#c8d8f6", "#e6d4f5"];
      let s = part("M32 3 Q30 7 32 11", null) + part("M31 6 Q41 2 49 7 Q40 10 31 6Z", "#c6e4bf") + part("M31 8 Q21 5 14 10 Q23 13 31 8Z", "#c6e4bf");
      const rows = [[3, 14], [4, 21], [3, 28], [3, 35], [2, 42], [1, 49]];
      rows.forEach((r, i) => {
        for (let k = 0; k < r[0]; k++) s += ci((32 + (k - (r[0] - 1) / 2) * 9).toFixed(1), r[1] + 3 + k % 2 * 1.5, 4.4, cc[(i + k) % 3], ["M" + (30.4 + (k - (r[0] - 1) / 2) * 9).toFixed(1) + " " + (r[1] + 1.5) + " q1 -1 2.6 -1"]);
      });
      return wrap(s);
    };
    const momiji = () => wrap(
      part("M32 5 L37 18 L50 12 L46 27 L58 29 L48 39 L53 51 L38 47 L33 57 L32 61 L31 57 L26 47 L11 51 L16 39 L6 29 L18 27 L14 12 L27 18Z", "#f9c9b3", { lines: ["M32 56 Q31 40 32 14", "M32 42 Q24 38 17 30", "M32 42 Q40 38 47 30", "M32 50 Q24 47 17 46", "M32 50 Q40 47 47 46"] }) + part("M32 57 Q31 60 32 63", null)
    );
    const icho = () => wrap(
      part("M32 55 Q31 58 32 61", null) + part("M32 55 Q9 38 8 16 Q19 6 28 13 Q32 17 36 13 Q45 6 56 16 Q55 38 32 55Z", "#f8e9a0", { lines: ["M32 53 Q25 36 19 18", "M32 53 Q32 36 32 20", "M32 53 Q39 36 45 18", "M32 53 Q27 40 12 25", "M32 53 Q37 40 52 25"] })
    );
    const asagao = () => {
      const p = [];
      for (let k = 0; k < 10; k++) {
        const a = (k * 36 - 90) * Math.PI / 180, r = k % 2 ? 6.5 : 15;
        p.push((32 + Math.cos(a) * r).toFixed(1) + " " + (32 + Math.sin(a) * r).toFixed(1));
      }
      return wrap(part("M32 8 Q46 8 54 20 Q58 34 48 47 Q32 58 16 47 Q6 34 10 20 Q18 8 32 8Z", "#c8d8f6", { lines: ["M14 22 Q17 15 23 12"] }) + part("M" + p.join("L") + "Z", "#e9f0ff") + ci(32, 32, 3.6, "#fffdf8"));
    };
    const matsubokkuri = () => wrap(
      part("M32 9 Q30 4 35 2", null) + part("M32 8 Q48 14 50 34 Q48 54 32 58 Q16 54 14 34 Q16 14 32 8Z", "#e8d1a8", { dots: [[24, 20, 1.1, "#fffdf6"], [42, 40, 1.1, "#fffdf6"]], lines: ["M16 24 Q24 30 32 24 Q40 30 48 24", "M15 33 Q24 39 32 33 Q40 39 49 33", "M16 42 Q24 48 32 42 Q40 48 48 42", "M21 51 Q26 56 32 51 Q38 56 43 51"] })
    );
    const yukiusagi = () => wrap(
      part("M21 27 Q11 10 19 5 Q29 9 26 27Z", "#c6e4bf", { lines: ["M21 23 Q19 14 21 9"] }) + part("M43 27 Q53 10 45 5 Q35 9 38 27Z", "#c6e4bf", { lines: ["M43 23 Q45 14 43 9"] }) + part("M9 45 Q9 24 32 24 Q55 24 55 45 Q55 55 32 55 Q9 55 9 45Z", "#fffdf8", { lines: ["M15 38 Q17 31 23 29"] }) + ci(23, 41, 2.3, "#f4a3b0") + ci(41, 41, 2.3, "#f4a3b0") + part("M30 46 Q32 48 34 46", null) + spk(8, 14, 4, "#e1f1fb") + spk(57, 22, 3.2, "#e1f1fb")
    );
    const tokoroten = () => wrap(
      part("M14 35 Q16 17 32 17 Q48 17 50 35Z", "#e9f5ee", { lines: ["M20 33 Q21 25 27 22", "M27 33 Q28 25 34 21", "M35 33 Q36 25 42 22", "M42 33 Q42 27 46 25"] }) + part("M8 34 L56 34 Q54 53 32 54 Q10 53 8 34Z", "#e1f1fb", { lines: ["M15 41 Q32 46 49 41"] }) + ci(46, 20, 2.2, "#f8e3a0") + ci(22, 20, 1.3, "#fffdf6") + ci(36, 14, 1.3, "#fffdf6")
    );
    const hoshizorakan = () => wrap(
      part("M32 3 Q31 6 32 9", null) + part("M17 9 L47 9 Q49 9 49 11 L49 57 Q49 59 47 59 L17 59 Q15 59 15 57 L15 11 Q15 9 17 9Z", "#cdd6f6", { lines: ["M20 14 Q20 12 22 12"] }) + spk(32, 22, 7, "#fff3c8") + spk(25, 40, 4.5, "#fbe9a0") + spk(39, 47, 5.5, "#fff3c8") + ci(37, 32, 1.2, "#fffdf6") + ci(24, 28, 1.2, "#fffdf6") + ci(31, 52, 1.2, "#fffdf6")
    );
    const temari = () => wrap(
      part("M50 46 Q58 50 54 58", null) + ci(32, 32, 21, "#f9cfd6", ["M17 20 Q21 14 28 12"]) + part("M16 20 Q32 36 49 22", null) + part("M15 39 Q32 24 49 40", null) + part("M23 13 Q35 32 26 52", null) + part("M42 13 Q30 32 40 52", null) + floret(32, 32, 9, "#fffdf8")
    );
    const chitoseame = () => wrap(
      part("M20 26 L20 8 Q20 4 23.5 4 Q27 4 27 8 L27 26Z", "#f9bccb", { lines: ["M21 14 Q23 12 26 14", "M21 21 Q23 19 26 21"] }) + part("M29 26 L29 6 Q29 2 32.5 2 Q36 2 36 6 L36 26Z", "#fffdf8", { lines: ["M30 12 Q32 10 35 12", "M30 19 Q32 17 35 19"] }) + part("M38 26 L38 9 Q38 5 41.5 5 Q45 5 45 9 L45 26Z", "#f9bccb", { lines: ["M39 15 Q41 13 44 15", "M39 22 Q41 20 44 22"] }) + part("M13 25 L51 25 L47 59 Q32 62 17 59Z", "#fbe3a6", { lines: ["M19 30 Q17 36 18 40"] }) + part("M32 34 Q24 36 26 43 Q32 40 38 43 Q40 36 32 34Z", "#f9bccb") + ci(32, 50, 3.2, "#c8d8f6")
    );
    const SWEETS = [
      { n: "だんご", f: dango, s: "三个一串的糯米团子", t: "米粉揉成的小圆团，软糯又有嚼劲，是赏花时的常客。粉、白、绿三种颜色，常见的说法是分别代表春、冬、夏。" },
      { n: "だいふく", f: daifuku, s: "软糯糯的白色大福", t: "薄薄的年糕皮里包着红豆馅，咬下去软得像云。最早叫“腹太饼”，吃一个就很饱，后来改成了吉利的“大福”。" },
      { n: "どらやき", f: dora, s: "两片小饼夹红豆的点心", t: "两片圆圆的饼皮像铜锣，所以叫铜锣烧。哆啦A梦最爱吃的就是它。" },
      { n: "たいやき", f: taiyaki, s: "鲷鱼形状的烤饼", t: "鲷鱼的日语发音和“可喜可贺”很像，所以做成了鱼的样子。有人从头开始吃，有人从尾巴开始。" },
      { n: "かしわもち", f: kashiwa, s: "用槲叶包着的年糕", t: "端午节的应季点心。槲树要等新芽长出来旧叶才会掉，所以寓意家族代代相传。叶子是用来包的，不吃。" },
      { n: "きんぎょ", f: kingyo, s: "金鱼造型的夏日点心", t: "夏天的和菓子很喜欢做成金鱼。透明的寒天里游着一条小鱼，光是看着就觉得凉快。" },
      { n: "うさぎまんじゅう", f: usagi, s: "兔子形状的小馒头", t: "白白圆圆的，配上红红的小眼睛。中秋赏月时常做，因为传说月亮里有兔子在捣年糕。" },
      { n: "きく", f: kiku, s: "菊花形状的练切", t: "菊花是秋天的花，也是重阳节（9月9日）的代表，传说能延年益寿。每一片花瓣都是用小剪刀一下一下剪出来的。" },
      { n: "つきみだんご", f: tsukimi, s: "中秋赏月用的白团子", t: "十五夜要供上圆圆的白团子，一般是十五个，堆成小山，旁边再插几枝芒草。" },
      { n: "きんとん", f: kinton, s: "毛茸茸的豆沙小球", t: "用很细的豆沙丝一根根粘出来的。新年御节里的栗金团金灿灿的，寓意财运。" },
      { n: "わらびもち", f: warabi, s: "入口即化的蕨粉年糕", t: "原本是用蕨根的淀粉做的，滑滑凉凉，裹上黄豆粉吃。夏天吃最舒服。" },
      { n: "らくがん", f: sensu, s: "扇形的干点心", t: "米粉和砂糖压进木模里做成的，常出现在茶席上。一入口就化开了。" },
      { n: "こんぺいとう", f: konpeito, s: "长着小尖角的糖粒", t: "十六世纪由葡萄牙人带来，名字也是从葡萄牙语来的。要花很多天一点点裹糖浆，才会长出小角。" },
      { n: "ういろう", f: uiro, s: "软弹的蒸米糕", t: "用米粉和砂糖蒸出来的，像果冻，又比果冻更有嚼劲。名古屋和山口一带特别有名。" },
      { n: "かき", f: kaki, s: "圆滚滚的柿子", t: "秋天的果实。日本有句老话：柿子红了，医生的脸就绿了，意思是吃了它就不用看病。" },
      { n: "あんみつ", f: anmitsu, s: "寒天配红豆的甜点", t: "透明的寒天块加上红豆、水果和糯米团，最后淋上黑糖蜜。是和菓子店里最常见的夏日甜品。" },
      { n: "さくらもち", f: sakuramochi, s: "樱叶包裹的粉色糯米饼", t: "樱叶是盐渍过的，可以连叶子一起吃，咸咸甜甜的。春天才有的限定款。" },
      { n: "おはぎ", f: ohagi, s: "裹着红豆泥的糯米团", t: "春天做的叫牡丹饼，秋天做的叫萩饼，其实是同一种点心。春分、秋分前后，家里会做来供奉祖先。" },
      { n: "みずまんじゅう", f: mizumanju, s: "透明凉凉的水馒头", t: "用葛粉做成透明的外皮，隐约能看到里面的豆沙馅。夏天要泡在冰水里，吃起来滑溜溜的。" },
      { n: "ようかん", f: youkan, s: "方方正正的红豆羊羹", t: "红豆和寒天煮好后凝固切块。最早其实是一道羊肉汤，传到日本后才慢慢变成了甜点。" },
      { n: "あじさい", f: ajisai, s: "绣球花造型的练切", t: "梅雨季的代表点心，一朵朵小花挤在一起。绣球花的颜色会变，所以花语里有“善变”的意思。" },
      { n: "せんべい", f: senbei, s: "烤得脆脆的米饼", t: "用米烤出来的，酱油味最经典。一口咬下去“咔嚓”一声，是配茶的好搭档。" },
      { n: "おしるこ", f: oshiruko, s: "热乎乎的红豆年糕汤", t: "红豆煮成甜汤，里面放一块烤软的年糕。冬天喝一碗，从胃里暖到手指尖。" },
      { n: "くりまんじゅう", f: kurimanju, s: "栗子形状的小馒头", t: "秋天的点心，做成栗子的样子，外皮刷了蛋液烤得金黄，里面是栗子馅。" },
      { n: "ひしもち", f: hishimochi, s: "三色叠起来的菱形年糕", t: "女儿节（3月3日）摆在人偶前的点心。粉、白、绿分别是桃花、残雪和新芽，合起来就是春天来了。" },
      { n: "ちまき", f: chimaki, s: "竹叶包成三角形的粽子", t: "端午节的点心，据说能驱邪保平安。解开绳子、慢慢剥开叶子，最有仪式感。" },
      { n: "こいのぼり", f: koinobori, s: "鲤鱼形状的端午点心", t: "端午节要挂的鲤鱼旗。鲤鱼能逆流而上，所以是祝孩子出人头地的吉祥物。" },
      { n: "きんつば", f: kintsuba, s: "方方正正的红豆烤糕", t: "用很薄的面皮把整块红豆馅包起来烤，所以咬下去几乎全是红豆。名字来自刀上的护手“鍔”，最早其实是圆形的。" },
      { n: "ほおずき", f: hoozuki, s: "橘色灯笼形的酸浆果", t: "夏天浅草寺有酸浆市，据说那天参拜，功德抵得上四万六千天。小灯笼一样的外壳里，藏着红红的果子。" },
      { n: "かりんとう", f: karinto, s: "黑糖裹着的炸面棍", t: "面团炸得脆脆的，再裹上黑糖浆，是很平民的老式零食。一根接一根，停不下来。" },
      { n: "すあま", f: suama, s: "粉粉的圆筒年糕", t: "用米粉和砂糖蒸出来的，几乎不加馅，吃起来就是软软的甜味。粉色的那种常出现在喜庆的日子里。" },
      { n: "ひよこ", f: hiyoko, s: "小鸡造型的馒头", t: "黄黄圆圆的小鸡，是东京和福冈一带很出名的伴手礼。小小一只，实在下不去口。" },
      { n: "かぼちゃまんじゅう", f: kabocha, s: "南瓜形状的小馒头", t: "冬至那天要吃南瓜，据说吃了整个冬天都不会感冒。南瓜馅的甜是那种暖烘烘的甜。" },
      { n: "すいかようかん", f: suika, s: "西瓜形状的清凉羊羹", t: "专门做给人消暑的夏日点心，上面的小黑点是黑豆。放冰箱冰一下最好吃。" },
      { n: "ふうりんかん", f: furin, s: "风铃形状的透明寒天", t: "像玻璃一样透亮，看着就觉得凉快。夏天挂风铃是用耳朵消暑，吃它就是用嘴巴消暑。" },
      { n: "だるまもなか", f: daruma, s: "达摩形状的最中", t: "脆脆的糯米皮里夹着红豆馅。达摩是用来许愿的，先点上一只眼睛，愿望实现了再点另一只，所以这只还空着。" },
      { n: "ねこねりきり", f: neko, s: "猫咪形状的练切", t: "练切是用白豆沙和糯米粉揉成的，师傅会照着季节捏成各种小动物。猫咪脸总是很受欢迎。" },
      { n: "かたつむりねりきり", f: katatsumuri, s: "蜗牛形状的练切", t: "梅雨季才有的点心，师傅用豆沙捏出圆圆的壳和两根小触角。下雨天配一杯热茶，慢吞吞地吃正合适。" },
      { n: "みかづき", f: mikazuki, s: "月牙形状的馒头", t: "三日月指的是农历初三的月亮，细细弯弯的。旁边的小星星是糖粒。" },
      { n: "ちょうちんもなか", f: chochin, s: "提灯形状的最中", t: "夏天的祭典和盂兰盆节会挂提灯，晚上亮起来特别热闹。最中的皮是薄薄的糯米脆片，咬下去会“咔”一声。" },
      { n: "べっこうあめ", f: bekkoame, s: "琥珀色的黑糖糖片", t: "祭典摊位上会卖的，把砂糖慢慢熬成琥珀色，凝固前插上小棍子。糖里常有星星、花朵的图案。" },
      { n: "うぐいすもち", f: uguisumochi, s: "黄绿色的莺饼", t: "早春才有的点心，把软软的年糕对折成小鸟的样子，撒上黄豆粉。颜色像黄莺的羽毛，所以叫这个名字。" },
      { n: "くずもち", f: kuzumochi, s: "凉凉的葛粉饼", t: "半透明、颤巍巍的，蘸黄豆粉和黑蜜吃。关东和关西的做法还不一样，关西的是用葛粉做的。" },
      { n: "ひなあられ", f: hinaarare, s: "女儿节的彩色米花", t: "3月3日女儿节的零食，粉、白、绿、黄四种颜色代表四季。关东是甜的，关西是咸口的。" },
      { n: "かきごおり", f: kakigori, s: "淋着糖浆的刨冰", t: "夏天的祭典少不了它，吃完舌头会变成糖浆的颜色。一口气吃太快，还会被冰得头疼。" },
      { n: "もなか", f: monaka, s: "糯米脆皮夹红豆馅", t: "薄薄的糯米皮脆脆的，里面夹着红豆馅。据说名字来自一首和歌里的“十五夜的月亮”。" },
      { n: "だいがくいも", f: daigakuimo, s: "裹蜜糖的拔丝红薯", t: "油炸过的红薯块裹上蜜糖，再撒一把黑芝麻。据说是大学生很爱吃，所以叫“大学芋”。" },
      { n: "かがみもち", f: kagamimochi, s: "新年供奉的镜饼", t: "两层圆圆的年糕叠起来，顶上放一个橙子，寓意代代相传。1月11日会把它敲开来吃掉，叫开镜。" },
      { n: "うめ", f: ume, s: "梅花形状的练切", t: "梅花在寒冬里就开了，所以是春天要来的信号。粉粉的五个花瓣，中间一点黄蕊。" },
      { n: "つばき", f: tsubaki, s: "山茶花形状的练切", t: "冬天到早春开的花，花瓣一层层包起来，掉下来的时候是整朵一起掉。茶席上很常见。" },
      { n: "ふじ", f: fuji, s: "紫藤花形状的练切", t: "春末夏初的花，一串串从架子上垂下来。点心里的藤花是一颗一颗捏出来的。" },
      { n: "もみじ", f: momiji, s: "枫叶形状的练切", t: "秋天要专门去山里看红叶，叫“红叶狩”。做成点心，就能把红叶带回家。" },
      { n: "いちょう", f: icho, s: "银杏叶形状的练切", t: "秋天会变成金黄色，落了一地的时候像铺了黄地毯。点心里的叶子捏成小扇子的样子。" },
      { n: "あさがお", f: asagao, s: "牵牛花形状的练切", t: "夏天清晨才开的花，到中午就合上了。所以这是夏天早晨的点心。" },
      { n: "まつぼっくり", f: matsubokkuri, s: "松果形状的练切", t: "秋天掉在地上的松果，一层一层的鳞片。做成点心，要用小剪刀一片片剪出来。" },
      { n: "ゆきうさぎ", f: yukiusagi, s: "雪兔形状的点心", t: "下雪天用雪堆出来的小兔子，用南天竹的叶子做耳朵、红果子做眼睛。点心版也是学着这个样子做的。" },
      { n: "ところてん", f: tokoroten, s: "细细的寒天条", t: "用石花菜煮成的，从模具里挤成一条一条的。夏天蘸醋和芥末吃，凉凉的。" },
      { n: "ほしぞらかん", f: hoshizorakan, s: "星空形状的寒天", t: "七夕的点心，透明的蓝紫色里嵌着金色小星星。把愿望写在纸条上挂起来，再吃一块星空。" },
      { n: "てまりねりきり", f: temari, s: "手鞠球形状的练切", t: "手鞠是用彩线缠出来的小球，新年的时候女孩子会玩。点心里的花纹都是一条一条画上去的。" },
      { n: "ちとせあめ", f: chitoseame, s: "七五三的千岁糖", t: "11月15日的七五三，孩子们会拿着长长的红白糖棒。“千岁”是祝愿长长久久的意思，所以糖做得又细又长。" }
    ];
    const HID = { n: "きんのだいふく", f: goldDaifuku, vb: 160, s: "贴满金箔的草莓大福", t: "传说中很难遇到的稀有点心。能吃到它的人，今天一定会有好事发生。" };
    const TOTAL = SWEETS.length;
    const DEFS = '<defs><filter id="a1" x="-8%" y="-8%" width="116%" height="116%"><feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="2" seed="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" xChannelSelector="R" yChannelSelector="G"/></filter><filter id="a2" x="-8%" y="-8%" width="116%" height="116%"><feTurbulence type="fractalNoise" baseFrequency=".085" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" xChannelSelector="R" yChannelSelector="G"/></filter></defs>';
    const IMC = {};
    function imgOf(i) {
      if (IMC[i]) return IMC[i];
      const sw2 = i === "h" ? HID : SWEETS[i], vb = sw2.vb || 64, px = vb === 160 ? 240 : 112;
      const inner = sw2.f().replace(/@1/g, "a1").replace(/@2/g, "a2");
      return IMC[i] = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + vb + " " + vb + '" width="' + px + '" height="' + px + '">' + DEFS + inner + "</svg>");
    }
    const BRK = { "かしわもち": "かしわ|もち", "うさぎまんじゅう": "うさぎ|まんじゅう", "つきみだんご": "つきみ|だんご", "わらびもち": "わらび|もち", "こんぺいとう": "こんぺい|とう", "さくらもち": "さくら|もち", "みずまんじゅう": "みず|まんじゅう", "くりまんじゅう": "くり|まんじゅう", "こいのぼり": "こい|のぼり", "かりんとう": "かりん|とう", "かぼちゃまんじゅう": "かぼちゃ|まんじゅう", "すいかようかん": "すいか|ようかん", "ふうりんかん": "ふうりん|かん", "だるまもなか": "だるま|もなか", "ねこねりきり": "ねこ|ねりきり", "かたつむりねりきり": "かたつむり|ねりきり", "ちょうちんもなか": "ちょうちん|もなか", "べっこうあめ": "べっこう|あめ", "うぐいすもち": "うぐいす|もち", "ひなあられ": "ひな|あられ", "かきごおり": "かき|ごおり", "だいがくいも": "だいがく|いも", "かがみもち": "かがみ|もち", "まつぼっくり": "まつ|ぼっくり", "ゆきうさぎ": "ゆき|うさぎ", "ところてん": "ところ|てん", "ほしぞらかん": "ほしぞら|かん", "てまりねりきり": "てまり|ねりきり", "ちとせあめ": "ちとせ|あめ", "きんのだいふく": "きんの|だいふく" };
    function svgOf(i, px) {
      const sw2 = i === "h" ? HID : SWEETS[i], vb = sw2.vb || 64;
      return '<svg class="ls" viewBox="0 0 ' + vb + " " + vb + '" width="' + px + '" height="' + px + '" style="overflow:visible"><g>' + sw2.f().replace(/@1/g, "wg-a1").replace(/@2/g, "wg-a2") + "</g></svg>";
    }
    function cardHTML(i, flag) {
      const x = infoOf(i), nm = x.n, long = nm.length > 4, txt = long ? (BRK[nm] || nm).replace("|", "\n") : nm;
      const no = i === "h" ? "ひみつの おかし" : "No. " + String(i + 1).padStart(3, "0") + " / " + String(TOTAL).padStart(3, "0");
      const tag = flag === "new" ? '<span class="nw">NEW</span>' : flag === "dup" ? '<span class="nw dp">かぶった…</span>' : "<span></span>";
      return '<div class="rs"><div class="rw2"><div class="ds"><span class="sp" style="left:10px;top:22px"></span><span class="sp" style="right:10px;top:15px;transform:rotate(90deg)"></span><span class="sp" style="right:22px;bottom:14px;width:6px;height:6px"></span>' + svgOf(i, i === "h" ? 142 : 126) + '</div><div class="rt">' + tag + '<div><div class="no">' + no + '</div><div class="vt' + (long ? " lg" : "") + '">' + txt + '</div></div></div></div><div class="sb">' + x.s + '</div><div class="it">' + x.t + "</div></div>";
    }
    let boilT = 0, boilK = 0;
    const B1 = [2, 5, 9, 13], B2 = [7, 3, 11, 4];
    function boilCheck() {
      if (boilT) return;
      boilT = setInterval(() => {
        if (!ACTIVE || !pn.classList.contains("on") || !pn.querySelector(".rs .ls")) {
          clearInterval(boilT);
          boilT = 0;
          return;
        }
        boilK = (boilK + 1) % 4;
        const a = $("#wg-a1 feTurbulence"), b = $("#wg-a2 feTurbulence");
        if (a) a.setAttribute("seed", B1[boilK]);
        if (b) b.setAttribute("seed", B2[boilK]);
      }, 170);
    }
    cleanups.push(() => {
      clearInterval(boilT);
      boilT = 0;
    });
    const infoOf = (i) => i === "h" ? HID : SWEETS[i];
    const nameOf = (i) => (i === "h" ? HID : SWEETS[i]).n;
    const machineSVG = () => {
      const cc = ["#f9cfd9", "#cfeac8", "#fff3c8", "#e3dcf5", "#d7ecfb", "#f9d9b8", "#fffdf6"];
      let g = "";
      [[78, 52], [100, 44], [122, 54], [68, 78], [92, 74], [116, 80], [134, 76], [84, 98], [108, 100]].forEach((p, i) => {
        g += ci(p[0], p[1], 11, cc[i % 7], ["M" + (p[0] - 6) + " " + (p[1] - 4) + " Q" + (p[0] - 5) + " " + (p[1] - 8) + " " + (p[0] - 1) + " " + (p[1] - 9)]);
      });
      const s = '<svg id="wg-mc" viewBox="0 0 200 232" style="width:262px;cursor:pointer;overflow:visible"><g id="wg-mg">' + wrap(ci(100, 76, 58, "#e8f1fa", ["M64 48 Q70 36 84 30"]) + g + part("M42 124 Q42 118 56 118 L144 118 Q158 118 158 124 L158 208 Q158 222 144 222 L56 222 Q42 222 42 208Z", "#f4d9df") + ci(54, 130, 3, "#fff") + ci(146, 130, 3, "#fff") + ci(54, 210, 3, "#fff") + ci(146, 210, 3, "#fff") + ci(100, 160, 26, "#fffdf8", []) + '<g id="wg-dl">' + part("M100 160 L100 140", null) + ci(100, 140, 6, "#f4b6c4") + "</g>" + part("M76 188 L124 188 L124 214 L76 214Z", "#e3dcf0"), 1.9) + '<g id="wg-cp" style="opacity:0">' + wrap(ci(100, 201, 9, "#f9cfd9"), 1.9) + "</g></g></svg>";
      return s.replace(/@1/g, "wg-a1").replace(/@2/g, "wg-a2");
    };
    const NOT = ":not(#_a):not(#_b):not(#_c):not(#_d):not(#_e):not(#_f):not(#_g):not(#_h)";
    const BLUR = "-webkit-backdrop-filter:blur(var(--wg-b)) saturate(1.15) !important;backdrop-filter:blur(var(--wg-b)) saturate(1.15) !important";
    const GL = ["#chat .mes:nth-last-child(-n+12)", "#form_sheld #nonQRFormItems", "#form_sheld #send_form::after", ".drawer-content", "#options", "#extensionsMenu", ".welcomePanel", ".popup"];
    const frostBlur = "html.wg-frost.wg-gl " + GL.map((s) => {
      const m = s.match(/^(.*?)(::after)?$/);
      return m[1] + NOT + (m[2] || "");
    }).join(", html.wg-frost.wg-gl ") + "{" + BLUR + "}";
    const CSS = `html.wg-fn.wg-frost{color-scheme:dark;--k0:rgba(193,211,225,calc(var(--wg-a)*1.36));--k1:rgba(255,255,255,calc(var(--wg-a)*1.15));--k2:rgba(211,219,199,calc(var(--wg-a)*1.74));--k4:rgba(195,210,223,calc(var(--wg-a)*1.74));--k5:rgba(209,223,195,calc(var(--wg-a)*1.36));--k8:rgba(255,255,255,calc(var(--wg-a)*1.15));--k9:rgba(255,255,255,calc(var(--wg-a)*1.12));--k10:rgba(201,217,201,calc(var(--wg-a)*1.74));--k11:rgba(197,229,189,calc(var(--wg-a)*1.36));--k12:rgba(208,219,199,calc(var(--wg-a)*1.36));--k16:rgba(212,217,201,calc(var(--wg-a)*1.74));--k19:rgba(227,198,191,calc(var(--wg-a)*1.36));--k20:rgba(208,192,227,calc(var(--wg-a)*1.36));--k22:rgba(201,217,201,calc(var(--wg-a)*1.36));--k23:rgba(211,217,201,calc(var(--wg-a)*1.36));--k25:rgba(212,218,200,calc(var(--wg-a)*1.74));--k26:rgba(212,219,199,calc(var(--wg-a)*1.78));--k27:rgba(214,225,193,calc(var(--wg-a)*1.78));--k32:rgba(208,221,198,calc(var(--wg-a)*1.74));--k33:rgba(200,227,191,calc(var(--wg-a)*1.36));--k34:rgba(207,219,200,calc(var(--wg-a)*1.36));--k35:rgba(209,221,197,calc(var(--wg-a)*1.74));--k36:rgba(211,225,193,calc(var(--wg-a)*2.63));--k37:rgba(212,225,193,calc(var(--wg-a)*1.78));--k39:rgba(214,225,193,calc(var(--wg-a)*2.63));--k40:rgba(212,221,197,calc(var(--wg-a)*1.36));--k41:rgba(210,219,200,calc(var(--wg-a)*1.74));--k44:rgba(237,226,182,calc(var(--wg-a)*2.63));--k46:rgba(202,222,196,calc(var(--wg-a)*1.36));--k47:rgba(202,222,196,calc(var(--wg-a)*1.74));--k48:rgba(209,223,195,calc(var(--wg-a)*2.63));--k49:rgba(209,221,197,calc(var(--wg-a)*1.36));--k50:rgba(214,223,195,calc(var(--wg-a)*1.78));--k51:rgba(204,221,197,calc(var(--wg-a)*1.36));--k52:rgba(191,211,228,calc(var(--wg-a)*1.36));--k53:rgba(230,194,188,calc(var(--wg-a)*1.36));--k54:rgba(237,226,182,calc(var(--wg-a)*1.36));--k55:rgba(209,224,194,calc(var(--wg-a)*1.36));--k56:rgba(210,219,200,calc(var(--wg-a)*1.36));--k57:rgba(237,192,182,calc(var(--wg-a)*1.36));--k58:rgba(224,224,195,calc(var(--wg-a)*1.78));--k59:rgba(201,224,194,calc(var(--wg-a)*1.36));--k60:rgba(225,219,193,calc(var(--wg-a)*1.36))}
html.wg-fn.wg-frost.wg-tx{--k3:rgba(238,243,252,.94);--k6:#f6f8fd;--k7:rgba(238,243,252,.94);--k13:#f6f8fd;--k14:#f6f8fd;--k15:#f6f8fd;--k17:#f6f8fd;--k18:#f6f8fd;--k21:#f6f8fd;--k24:#f6f8fd;--k28:#f6f8fd;--k29:#f6f8fd;--k30:#f6f8fd;--k31:rgba(238,243,252,.94);--k38:#f6f8fd;--k42:#f6f8fd;--k43:#f6f8fd;--k45:#f6f8fd;--wm-body:#e9eef8;--wu-body:#e9eef8;--wg-ic-color:rgba(226,234,246,.82)}
html.wg-fd.wg-frost{color-scheme:light;--k0:rgba(229,234,238,var(--wg-d));--k1:rgba(255,255,255,var(--wg-d));--k2:rgba(236,238,233,var(--wg-d));--k4:rgba(213,220,226,var(--wg-d));--k5:rgba(233,237,229,var(--wg-d));--k8:rgba(255,255,255,var(--wg-d));--k9:rgba(255,255,255,var(--wg-d));--k10:rgba(218,225,218,var(--wg-d));--k11:rgba(201,220,196,var(--wg-d));--k12:rgba(228,232,225,var(--wg-d));--k16:rgba(227,229,223,var(--wg-d));--k19:rgba(238,230,228,var(--wg-d));--k20:rgba(230,225,236,var(--wg-d));--k22:rgba(218,225,218,var(--wg-d));--k23:rgba(213,216,208,var(--wg-d));--k25:rgba(230,232,226,var(--wg-d));--k26:rgba(244,245,242,var(--wg-d));--k27:rgba(248,249,246,var(--wg-d));--k32:rgba(217,223,212,var(--wg-d));--k33:rgba(191,211,184,var(--wg-d));--k34:rgba(213,219,209,var(--wg-d));--k35:rgba(223,228,218,var(--wg-d));--k36:rgba(238,241,234,var(--wg-d));--k37:rgba(243,245,240,var(--wg-d));--k39:rgba(241,243,237,var(--wg-d));--k40:rgba(230,233,225,var(--wg-d));--k41:rgba(227,230,223,var(--wg-d));--k44:rgba(244,239,217,var(--wg-d));--k46:rgba(201,214,197,var(--wg-d));--k47:rgba(201,214,197,var(--wg-d));--k48:rgba(238,241,235,var(--wg-d));--k49:rgba(223,228,218,var(--wg-d));--k50:rgba(247,248,245,var(--wg-d));--k51:rgba(221,228,218,var(--wg-d));--k52:rgba(203,214,223,var(--wg-d));--k53:rgba(228,211,208,var(--wg-d));--k54:rgba(232,223,184,var(--wg-d));--k55:rgba(234,238,230,var(--wg-d));--k56:rgba(227,230,223,var(--wg-d));--k57:rgba(238,220,216,var(--wg-d));--k58:rgba(244,244,239,var(--wg-d));--k59:rgba(207,220,203,var(--wg-d));--k60:rgba(216,212,196,var(--wg-d))}
html.wg-fd.wg-frost.wg-tx{--k3:#514e4a;--k6:#393735;--k7:#55524c;--k13:#3b3f39;--k14:#434a41;--k15:#4a4744;--k17:#44423f;--k18:#3e3a42;--k21:#3c423d;--k24:#443c3b;--k28:#393e43;--k29:#32362f;--k30:#40443c;--k31:#4e5449;--k38:#2f332c;--k42:#423d48;--k43:#4e4340;--k45:#4d4938;--wm-body:#3d3a36;--wu-body:#394034;--wg-ic-color:#59635a}
html.wg-frost.wg-fn body #chat .mes:not([is_user="true"]):not(.is_user):not([is_system="true"]):not(#_a):not(#_b):not(#_c):not(#_d):not(#_e):not(#_f):not(#_g)::before{background-image:url("data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%20362%20328'%3E%3Crect%20x='13.0'%20y='124.5'%20width='79.5'%20height='37'%20rx='12'%20fill='%23F4F5F2' fill-opacity='.3'/%3E%3Crect%20x='98.5'%20y='124.5'%20width='79.5'%20height='37'%20rx='12'%20fill='%23E5EAEE' fill-opacity='.3'/%3E%3Crect%20x='184.0'%20y='124.5'%20width='79.5'%20height='37'%20rx='12'%20fill='%23EEE6E4' fill-opacity='.3'/%3E%3Crect%20x='269.5'%20y='124.5'%20width='79.5'%20height='37'%20rx='12'%20fill='%23E6E1EC' fill-opacity='.3'/%3E%3Cg%20transform='translate(257.5%2028)%20scale(0.72)'%20fill='none'%20stroke='%23B0ACA5'%20stroke-width='1.6'%20stroke-linecap='round'%20stroke-linejoin='round'%3E%3Cpath%20d='M10%205a2%202%200%201%201%204%200a7%207%200%200%201%204%206v3a4%204%200%200%200%202%203h-16a4%204%200%200%200%202%20-3v-3a7%207%200%200%201%204%20-6'/%3E%3Cpath%20d='M9%2017v1a3%203%200%200%200%206%200v-1'/%3E%3C/g%3E%3Crect%20x='15'%20y='270.25'%20width='332'%20height='0.5'%20fill='%23ECEEE9' fill-opacity='.3'/%3E%3C/svg%3E") !important}
html.wg-frost.wg-fn body #chat .mes:not([is_user="true"]):not(.is_user):not([is_system="true"]):not(#_a):not(#_b):not(#_c):not(#_d):not(#_e):not(#_f):not(#_g)::after{background-image:url("data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%20362%20147'%3E%3Crect%20x='15'%20y='35.75'%20width='332'%20height='0.5'%20fill='%23ECEEE9' fill-opacity='.3'/%3E%3Crect%20x='57.25'%20y='74.25'%20width='247.5'%20height='21.5'%20rx='10.75'%20fill='none'%20stroke='%23E3E5DF'%20stroke-width='0.5'/%3E%3Crect%20x='197'%20y='79'%20width='0.5'%20height='12'%20fill='%23E3E5DF' fill-opacity='.3'/%3E%3Crect%20x='253'%20y='79'%20width='0.5'%20height='12'%20fill='%23E3E5DF' fill-opacity='.3'/%3E%3Crect%20x='13'%20y='104'%20width='336'%20height='32'%20rx='16'%20fill='%23F4F5F2' fill-opacity='.3'/%3E%3C/svg%3E") !important}
html.wg-frost.wg-fn body #chat .mes[is_user="true"]:not([is_system="true"]):not(#_a):not(#_b):not(#_c):not(#_d):not(#_e):not(#_f):not(#_g)::before{background-image:url("data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%20362%20196'%3E%3Crect%20x='12'%20y='102'%20width='84'%20height='36'%20rx='13'%20fill='%23f3f5f0' fill-opacity='.3'/%3E%3Crect%20x='102'%20y='102'%20width='84'%20height='36'%20rx='13'%20fill='%23f3f5f0' fill-opacity='.3'/%3E%3Crect%20x='192'%20y='102'%20width='158'%20height='36'%20rx='13'%20fill='%23f3f5f0' fill-opacity='.3'/%3E%3Crect%20x='12'%20y='148'%20width='338'%20height='38'%20rx='14'%20fill='%23f3f5f0' fill-opacity='.3'/%3E%3C/svg%3E") !important}
html.wg-frost.wg-fn body #chat .mes[is_user="true"]:not([is_system="true"]):not(#_a):not(#_b):not(#_c):not(#_d):not(#_e):not(#_f):not(#_g)::after{background-image:url("data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%20362%2046'%3E%3Crect%20x='210'%20y='11'%20width='62'%20height='24'%20rx='12'%20fill='%23fff' fill-opacity='.3'%20stroke='%23DADFD5'%20stroke-width='.5'/%3E%3Crect%20x='278'%20y='11'%20width='72'%20height='24'%20rx='12'%20fill='%23fff' fill-opacity='.3'%20stroke='%23DADFD5'%20stroke-width='.5'/%3E%3C/svg%3E") !important}
html.wg-frost.wg-fd body #chat .mes:not([is_user="true"]):not(.is_user):not([is_system="true"]):not(#_a):not(#_b):not(#_c):not(#_d):not(#_e):not(#_f):not(#_g)::before{background-image:url("data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%20362%20328'%3E%3Crect%20x='13.0'%20y='124.5'%20width='79.5'%20height='37'%20rx='12'%20fill='%23F4F5F2' fill-opacity='.72'/%3E%3Crect%20x='98.5'%20y='124.5'%20width='79.5'%20height='37'%20rx='12'%20fill='%23E5EAEE' fill-opacity='.72'/%3E%3Crect%20x='184.0'%20y='124.5'%20width='79.5'%20height='37'%20rx='12'%20fill='%23EEE6E4' fill-opacity='.72'/%3E%3Crect%20x='269.5'%20y='124.5'%20width='79.5'%20height='37'%20rx='12'%20fill='%23E6E1EC' fill-opacity='.72'/%3E%3Cg%20transform='translate(257.5%2028)%20scale(0.72)'%20fill='none'%20stroke='%23B0ACA5'%20stroke-width='1.6'%20stroke-linecap='round'%20stroke-linejoin='round'%3E%3Cpath%20d='M10%205a2%202%200%201%201%204%200a7%207%200%200%201%204%206v3a4%204%200%200%200%202%203h-16a4%204%200%200%200%202%20-3v-3a7%207%200%200%201%204%20-6'/%3E%3Cpath%20d='M9%2017v1a3%203%200%200%200%206%200v-1'/%3E%3C/g%3E%3Crect%20x='15'%20y='270.25'%20width='332'%20height='0.5'%20fill='%23ECEEE9' fill-opacity='.72'/%3E%3C/svg%3E") !important}
html.wg-frost.wg-fd body #chat .mes:not([is_user="true"]):not(.is_user):not([is_system="true"]):not(#_a):not(#_b):not(#_c):not(#_d):not(#_e):not(#_f):not(#_g)::after{background-image:url("data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%20362%20147'%3E%3Crect%20x='15'%20y='35.75'%20width='332'%20height='0.5'%20fill='%23ECEEE9' fill-opacity='.72'/%3E%3Crect%20x='57.25'%20y='74.25'%20width='247.5'%20height='21.5'%20rx='10.75'%20fill='none'%20stroke='%23E3E5DF'%20stroke-width='0.5'/%3E%3Crect%20x='197'%20y='79'%20width='0.5'%20height='12'%20fill='%23E3E5DF' fill-opacity='.72'/%3E%3Crect%20x='253'%20y='79'%20width='0.5'%20height='12'%20fill='%23E3E5DF' fill-opacity='.72'/%3E%3Crect%20x='13'%20y='104'%20width='336'%20height='32'%20rx='16'%20fill='%23F4F5F2' fill-opacity='.72'/%3E%3C/svg%3E") !important}
html.wg-frost.wg-fd body #chat .mes[is_user="true"]:not([is_system="true"]):not(#_a):not(#_b):not(#_c):not(#_d):not(#_e):not(#_f):not(#_g)::before{background-image:url("data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%20362%20196'%3E%3Crect%20x='12'%20y='102'%20width='84'%20height='36'%20rx='13'%20fill='%23f3f5f0' fill-opacity='.72'/%3E%3Crect%20x='102'%20y='102'%20width='84'%20height='36'%20rx='13'%20fill='%23f3f5f0' fill-opacity='.72'/%3E%3Crect%20x='192'%20y='102'%20width='158'%20height='36'%20rx='13'%20fill='%23f3f5f0' fill-opacity='.72'/%3E%3Crect%20x='12'%20y='148'%20width='338'%20height='38'%20rx='14'%20fill='%23f3f5f0' fill-opacity='.72'/%3E%3C/svg%3E") !important}
html.wg-frost.wg-fd body #chat .mes[is_user="true"]:not([is_system="true"]):not(#_a):not(#_b):not(#_c):not(#_d):not(#_e):not(#_f):not(#_g)::after{background-image:url("data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%20362%2046'%3E%3Crect%20x='210'%20y='11'%20width='62'%20height='24'%20rx='12'%20fill='%23fff' fill-opacity='.72'%20stroke='%23DADFD5'%20stroke-width='.5'/%3E%3Crect%20x='278'%20y='11'%20width='72'%20height='24'%20rx='12'%20fill='%23fff' fill-opacity='.72'%20stroke='%23DADFD5'%20stroke-width='.5'/%3E%3C/svg%3E") !important}
html.wg-on{--wi-t-band:"おやつの じかん"}
html.wg-frost.wg-fn{--wg-page:#14161b;--kpage:#14161b}
html.wg-frost.wg-fd{--wg-page:#f3f5f2;--kpage:#f3f5f2}
${frostBlur}
#wg-bg{position:fixed;left:-80px;width:calc(100vw + 160px);top:-320px;height:calc(100vh + 700px);z-index:-1;pointer-events:none;display:none}
html.wg-frost.wg-fn.wg-hasbg, html.wg-frost.wg-fd.wg-hasbg{--wg-page:transparent;--kpage:transparent}
html.wg-frost #wg-bg{display:block}
html.wg-frost.wg-fn #form_sheld #send_form${NOT}::after{background:rgba(28,31,39,.66) !important;color:#ffffff !important}
html.wg-frost.wg-fd #form_sheld #send_form${NOT}::after{background:rgba(255,255,255,.72) !important;color:#66705f !important}
html.wg-frost.wg-fn.wg-tx #chat .mes${NOT}, html.wg-frost.wg-fn.wg-tx #top-settings-holder${NOT}{text-shadow:0 1px 5px rgba(10,12,20,.38)}
html.wg-frost.wg-fd.wg-tx #chat .mes${NOT}, html.wg-frost.wg-fd.wg-tx #top-settings-holder${NOT}{text-shadow:0 1px 5px rgba(255,255,255,.45)}
html.wg-frost.wg-fn #chat .mes .mes_buttons > :is(.mes_edit, .extraMesButtonsHint)${NOT}{background-color:rgba(255,255,255,.2) !important}
html.wg-frost.wg-fn #wg-bg{background:radial-gradient(circle at 18% 12%,rgba(243,200,214,.30),transparent 46%),radial-gradient(circle at 86% 58%,rgba(190,205,235,.24),transparent 52%),linear-gradient(170deg,#232733,#14161b 72%)}
html.wg-frost.wg-fd #wg-bg{background:radial-gradient(circle at 20% 10%,rgba(243,214,222,.75),transparent 50%),radial-gradient(circle at 85% 60%,rgba(214,226,240,.75),transparent 55%),linear-gradient(170deg,#fbf9f8,#f1f4f2)}
html.wg-frost.wg-hasbg.wg-fn #wg-bg{background:linear-gradient(rgba(20,22,27,var(--wg-dim)),rgba(20,22,27,var(--wg-dim))),var(--wg-bgimg) center/cover no-repeat}
html.wg-frost.wg-hasbg.wg-fd #wg-bg{background:linear-gradient(rgba(243,245,242,var(--wg-dim)),rgba(243,245,242,var(--wg-dim))),var(--wg-bgimg) center/cover no-repeat}
html.wg-frost.wg-gl #top-settings-holder${NOT}::before{-webkit-backdrop-filter:blur(var(--wg-b)) saturate(1.15) !important;backdrop-filter:blur(var(--wg-b)) saturate(1.15) !important}
#wg-fx{position:fixed;left:-80px;width:calc(100vw + 160px);top:-320px;height:calc(100vh + 700px);z-index:2500;pointer-events:none;opacity:0;transition:opacity 1.2s}
#wg-fl{position:fixed;left:-80px;width:calc(100vw + 160px);top:-320px;height:calc(100vh + 700px);z-index:2500;pointer-events:none;overflow:hidden;opacity:0;transition:opacity 1.2s}
.wg-fw{position:absolute;bottom:-60px;opacity:0;animation:wg-rise var(--d) linear var(--l) infinite}
.wg-fw img{display:block;width:100%;animation:wg-sw var(--s) ease-in-out infinite;filter:saturate(.9)}
@keyframes wg-rise{0%{transform:translateY(0);opacity:0}12%{opacity:.8}88%{opacity:.8}100%{transform:translateY(calc(-100vh - 120px));opacity:0}}
@keyframes wg-sw{0%,100%{transform:translateX(-12px) rotate(-8deg)}50%{transform:translateX(12px) rotate(8deg)}}
#wg-hit{position:absolute;left:calc(var(--wi-m,1px)*10);top:calc(var(--wi-m,1px)*9);width:calc(var(--wi-m,1px)*84);height:calc(var(--wi-m,1px)*16);z-index:3;border-radius:999px;cursor:pointer;-webkit-tap-highlight-color:transparent;background:transparent}
#wg-hit .wg-dot{display:none;position:absolute;right:-1px;top:-3px;width:9px;height:9px;border-radius:5px;background:#f2b7c4;border:1.5px solid #fff}
html.wg-tk #wg-hit .wg-dot{display:block}
#wg-fb{position:fixed;right:10px;bottom:120px;width:34px;height:34px;border-radius:17px;z-index:5;background:rgba(228,232,225,.7);border:1px solid #fff;display:flex;align-items:center;justify-content:center;cursor:pointer}
#wg-fb img{width:22px}
#wg-fb .wg-dot{display:none;position:absolute;right:-1px;top:-1px;width:9px;height:9px;border-radius:5px;background:#f2b7c4;border:1.5px solid #fff}
html.wg-tk #wg-fb .wg-dot{display:block}
#wg-pn{position:fixed;inset:0;z-index:99998;display:none;align-items:center;justify-content:center;background:rgba(20,22,27,.28);-webkit-tap-highlight-color:transparent}
#wg-pn.on{display:flex}
#wg-pn .cd{position:relative;box-sizing:border-box;width:min(92vw,372px);height:min(560px,84vh);display:flex;flex-direction:column;overflow:hidden;border-radius:24px;padding:14px;font:400 12px/1.6 -apple-system,BlinkMacSystemFont,"SF Pro Text","Hiragino Sans","PingFang SC",sans-serif;color:var(--pi);background:var(--pb);border:1px solid var(--pl);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px)}
#wg-pn.lt{--pb:rgba(247,249,246,.96);--pl:#e3e6df;--pi:#66705f;--ps:#85907d;--pf:#a5ae9e;--pc:#dae1da;--pw:#ffffff;--pg:#eef1ec;--pr:#b46a7b}
#wg-pn.dk{--pb:rgba(28,31,39,.9);--pl:rgba(255,255,255,.13);--pi:#f1f5fb;--ps:rgba(222,230,242,.82);--pf:rgba(200,212,230,.62);--pc:rgba(255,255,255,.18);--pw:rgba(255,255,255,.09);--pg:rgba(255,255,255,.08);--pr:#f0b7c6}
#wg-pn .x{position:absolute;right:12px;top:12px;width:24px;height:24px;border-radius:12px;background:var(--pg);display:flex;align-items:center;justify-content:center;cursor:pointer;color:var(--ps);font-size:14px;line-height:1}
#wg-pn .bd{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;margin-right:-6px;padding-right:6px}
#wg-pn .bd::-webkit-scrollbar{width:3px}
#wg-pn .bd::-webkit-scrollbar-thumb{background:var(--pc);border-radius:2px}
#wg-pn .bd::-webkit-scrollbar-track{background:transparent}
#wg-pn .tb{flex:none;display:flex;gap:6px;flex-wrap:wrap;margin:0 30px 10px 0}
#wg-pn .tb span{font-size:12px;padding:4px 11px;border-radius:14px;background:var(--pw);border:1px solid var(--pl);color:var(--ps);cursor:pointer}
#wg-pn .tb span.on{background:var(--pc);border-color:transparent;color:var(--pi)}
#wg-pn .tb span.nw{color:var(--pr)}
#wg-pn .rw{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 2px;border-bottom:1px solid var(--pg)}
#wg-pn .rw small{display:block;font-size:11px;color:var(--pf)}
#wg-pn .sg{display:flex;border-radius:14px;background:var(--pg);padding:2px;flex-shrink:0}
#wg-pn .sg span{font-size:11px;padding:3px 9px;border-radius:12px;color:var(--ps);cursor:pointer;white-space:nowrap}
#wg-pn .sg span.on{background:var(--pw);color:var(--pi)}
#wg-pn input[type=range]{width:116px;accent-color:#a9bba3}
#wg-pn .sw{width:34px;height:20px;border-radius:10px;background:var(--pc);position:relative;cursor:pointer;flex-shrink:0;opacity:.7}
#wg-pn .sw i{position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:8px;background:#fff;transition:.2s}
#wg-pn .sw.on{background:#a9bba3;opacity:1}#wg-pn .sw.on i{left:16px}
#wg-pn .btn{font-size:12px;padding:6px 16px;border-radius:16px;border:1px solid var(--pl);background:var(--pw);color:var(--pi);cursor:pointer;display:inline-block}
#wg-pn .jp{font-size:12px;letter-spacing:.2em;color:#b9a3ab;text-align:center}
#wg-pn .ct{text-align:center;color:var(--ps);margin:2px 0 4px}
#wg-pn .ct b{font-weight:600;color:var(--pi)}
#wg-pn .rs{margin:6px auto 4px;width:100%;max-width:310px;border-radius:24px;background:var(--pw);border:1px solid var(--pl);padding:16px 16px 14px;box-sizing:border-box;color:var(--pi)}
#wg-pn .rs.em{min-height:84px;display:flex;align-items:center;justify-content:center}
#wg-pn .rs .rw2{display:flex;gap:12px;align-items:stretch}
#wg-pn .rs .ds{position:relative;width:150px;height:150px;flex:none;border-radius:50%;background:rgba(139,165,226,.14);display:flex;align-items:center;justify-content:center}
#wg-pn .rs .ds:before{content:"";position:absolute;inset:9px;border-radius:50%;background:rgba(246,221,227,.62)}
#wg-pn.dk .rs .ds:before{background:rgba(246,221,227,.12)}
#wg-pn .rs .ds svg{position:relative}
#wg-pn .rs .sp{position:absolute;width:8px;height:8px;background:#f4c9d6;border-radius:50% 0 50% 0}
#wg-pn .rs .rt{flex:1;display:flex;flex-direction:column;align-items:flex-end;justify-content:space-between;min-width:0}
#wg-pn .rs .no{font-size:10.5px;color:var(--pf);letter-spacing:.1em;margin-bottom:6px;text-align:right}
#wg-pn .rs .vt{writing-mode:vertical-rl;font-size:24px;letter-spacing:.14em;font-weight:500;color:var(--pi);margin-left:auto;line-height:1.25;white-space:pre}
#wg-pn .rs .vt.lg{font-size:21px;letter-spacing:.12em}
#wg-pn .rs .nw{font-size:9.5px;letter-spacing:.1em;padding:1px 8px;border-radius:9px;background:rgba(246,221,227,.95);color:#b46a7b;font-weight:600}
#wg-pn .rs .nw.dp{background:var(--pg);color:var(--ps);font-weight:400;letter-spacing:.04em}
#wg-pn .rs .sb{font-size:12.5px;color:var(--ps);margin-top:12px}
#wg-pn .rs .it{font-size:13px;line-height:1.7;color:var(--ps);margin-top:8px;padding:10px 12px;background:var(--pg);border-radius:14px}
#wg-pn.on{animation:wg-fi .3s ease both}
#wg-pn.on .cd{animation:wg-pp .55s cubic-bezier(.2,1.2,.35,1) both}
#wg-pn.off{animation:wg-fo .26s ease both;pointer-events:none}
#wg-pn.off .cd{animation:wg-pd .26s ease both}
@keyframes wg-pp{0%{opacity:0;transform:translateY(26px) scale(.94)}60%{opacity:1;transform:translateY(-3px) scale(1.01)}100%{opacity:1;transform:none}}
#wg-pn .tb{position:relative}
#wg-pn .tb span{position:relative;z-index:1;transition:color .3s}
#wg-pn .tb span.on{background:transparent;border-color:transparent}
#wg-pn .tb .ind{position:absolute;z-index:0;border-radius:14px;background:var(--pc);pointer-events:none;transition:left .4s cubic-bezier(.3,.9,.3,1),top .4s cubic-bezier(.3,.9,.3,1),width .4s cubic-bezier(.3,.9,.3,1),height .4s}
#wg-pn .bd.ti{animation:wg-up .45s cubic-bezier(.2,.9,.3,1) .05s both}
#wg-pn .bd.to{opacity:0;transform:translateY(-6px);transition:opacity .13s ease,transform .13s ease}
#wg-pn .gd.tn .f{animation:wg-pop2 .5s cubic-bezier(.2,1.2,.4,1) both;animation-delay:calc(var(--i)*55ms)}
#wg-pn .dm.rsv{animation:wg-fi .35s ease both;cursor:pointer}
#wg-pn .dm.rsv.out{animation:wg-fo .28s ease both}
#wg-pn .dm.rsv .rs{animation:wg-rp .7s cubic-bezier(.2,.9,.3,1.15) .05s both}
#wg-pn .dm.rsv.out .rs{animation:wg-pd .26s ease both}
#wg-pn .dm.rsv .ds svg{animation:wg-pop2 .6s cubic-bezier(.2,1.2,.4,1) .3s both}
#wg-pn .dm.rsv .rt,#wg-pn .dm.rsv .sb,#wg-pn .dm.rsv .it{animation:wg-up .5s ease .38s both}
#wg-pn .dm .bp{position:absolute;left:50%;top:50%;width:9px;height:9px;margin:-4px;background:#f4c9d6;border-radius:50% 0 50% 0;opacity:0;animation:wg-burst 1.1s ease-out both;pointer-events:none}
@keyframes wg-fi{from{opacity:0}to{opacity:1}}
@keyframes wg-fo{to{opacity:0}}
@keyframes wg-rp{0%{opacity:0;transform:translateY(34px) scale(.82);filter:blur(5px)}60%{opacity:1;transform:translateY(-4px) scale(1.03);filter:blur(0)}100%{opacity:1;transform:none;filter:blur(0)}}
@keyframes wg-pd{to{opacity:0;transform:translateY(14px) scale(.94)}}
@keyframes wg-pop2{0%{opacity:0;transform:scale(.4) rotate(-14deg)}100%{opacity:1;transform:none}}
@keyframes wg-up{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes wg-burst{0%{opacity:0;transform:translate(0,0) rotate(0) scale(.4)}25%{opacity:.95}100%{opacity:0;transform:translate(var(--x),var(--y)) rotate(var(--r)) scale(1)}}
#wg-pn .tg{font-size:11px;padding:2px 9px;border-radius:10px;display:inline-block}
#wg-pn .dm{position:absolute;inset:0;z-index:5;display:flex;align-items:center;justify-content:center;background:rgba(20,22,27,.34);-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px)}
#wg-pn .dm .rs{width:min(88vw,320px);margin:0;background:#fff;box-shadow:0 8px 28px rgba(20,22,27,.18)}
#wg-pn.dk .dm .rs{background:#2a2f39}
#wg-pn .rd{position:absolute;right:12px;bottom:12px;width:24px;height:24px;border-radius:12px;background:var(--pg);display:flex;align-items:center;justify-content:center;color:var(--pf);cursor:pointer}
#wg-pn .rdi{width:100%;height:40px;border-radius:20px;border:1px solid var(--pl);background:var(--pg);color:var(--pi);text-align:center;font-size:16px;letter-spacing:.12em;outline:none;box-sizing:border-box;-webkit-appearance:none}
#wg-pn .gd div.f{position:relative}
#wg-pn .nb{position:absolute;top:-4px;right:-3px;font-size:8px;letter-spacing:.08em;padding:1px 5px;border-radius:8px;background:rgba(246,221,227,.97);color:#b46a7b;font-weight:600}
#wg-pn .gd{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-top:8px}
#wg-pn .gd div{aspect-ratio:1;border-radius:14px;background:var(--pg);display:flex;align-items:center;justify-content:center;font-size:11px;color:var(--pf)}
#wg-pn .gd div.f{background:var(--pw);border:1px solid var(--pl);cursor:pointer}
#wg-pn .gd div.g{background:linear-gradient(135deg,rgba(247,217,142,.28),rgba(249,207,217,.28));border:1px solid rgba(232,195,106,.55)}
#wg-pn .gd img{width:82%}
#wg-pn .cn{border-radius:16px;background:var(--pw);border:1px solid var(--pl);padding:9px 12px;min-width:0}
#wg-pn .cn small{display:block;font-size:11px;color:var(--pf)}
#wg-pn .cn b{font-weight:500;font-size:18px;color:var(--pi)}
#wg-pn .cn i{font-style:normal;font-size:11px;color:var(--pf);margin-left:3px}
#wg-pn .g2{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#wg-pn .w2{grid-column:1/3}
#wg-pn .br{display:flex;height:8px;border-radius:4px;overflow:hidden;margin-top:8px;background:var(--pg)}
#wg-pn .br div:first-child{background:#c9d6c5}#wg-pn .br div:last-child{background:#e8d6dc}
#wg-pn .lg{display:flex;justify-content:space-between;font-size:11px;color:var(--ps);margin-top:5px}
#wg-pn .sp{display:flex;align-items:flex-end;gap:4px;height:46px;margin-top:8px}
#wg-pn .sp i{flex:1;border-radius:4px 4px 2px 2px;background:var(--pc)}
#wg-pn .sp i.p{background:#e8d6dc}
#wg-pn.dk .sp i.p{background:rgba(240,183,198,.55)}
#wg-pn.dk .br div:last-child{background:rgba(240,183,198,.6)}
#wg-pn.dk .br div:first-child{background:rgba(201,214,197,.6)}
@keyframes wg-spin{to{transform:rotate(360deg)}}
@keyframes wg-cd{0%{transform:translateY(-26px) scale(.5);opacity:0}30%{opacity:1}70%{transform:translateY(2px) scale(1)}100%{transform:translateY(0) scale(1);opacity:1}}
@keyframes wg-rk{0%,100%{transform:rotate(0)}25%{transform:rotate(-1.6deg)}75%{transform:rotate(1.6deg)}}
.wg-spin{animation:wg-spin .7s ease-in-out;transform-box:fill-box;transform-origin:center}
.wg-rk{animation:wg-rk .35s ease-in-out 2;transform-origin:50% 100%}
.wg-cdd{animation:wg-cd .5s ease-out forwards;transform-box:fill-box;transform-origin:center}
#wg-ce{position:fixed;inset:0;z-index:99999;display:none;align-items:center;justify-content:center;background:rgba(20,22,27,.45);overflow:hidden}
#wg-ce.on{display:flex}
#wg-ce .bx{position:relative;z-index:2;text-align:center;padding:22px 26px 18px;border-radius:26px;background:rgba(255,250,246,.94);border:1px solid #f1e4dc;animation:wg-pop .7s ease-out;font:400 12px/1.7 -apple-system,"Hiragino Sans","PingFang SC",sans-serif;color:#85907d}
#wg-ce .bx img{width:150px;display:block;margin:0 auto;animation:wg-bob 2.4s ease-in-out infinite}
#wg-ce .bx h4{margin:6px 0 2px;font-weight:400;font-size:15px;letter-spacing:.2em;color:#b9a3ab}
#wg-ce .ft{position:absolute;top:-60px;animation:wg-fall var(--d) linear var(--l) forwards}
@keyframes wg-pop{0%{transform:scale(.4);opacity:0}60%{transform:scale(1.06);opacity:1}100%{transform:scale(1)}}
@keyframes wg-bob{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-8px) rotate(2deg)}}
@keyframes wg-fall{0%{transform:translateY(0) rotate(0)}100%{transform:translateY(calc(100vh + 140px)) rotate(var(--r))}}`;
    const styleEl = D.createElement("style");
    styleEl.id = "wg-style";
    styleEl.textContent = CSS;
    D.head.appendChild(styleEl);
    const root = D.createElement("div");
    root.id = "wg-root";
    root.innerHTML = '<svg width="0" height="0" style="position:absolute">' + DEFS.replace(/id="a1"/, 'id="wg-a1"').replace(/id="a2"/, 'id="wg-a2"') + '</svg><div id="wg-bg"></div><canvas id="wg-fx"></canvas><div id="wg-fl"></div><div id="wg-pn"><div class="cd"></div></div><div id="wg-ce"></div>';
    D.body.appendChild(root);
    const cv = $("#wg-fx"), cx = cv.getContext("2d"), fl = $("#wg-fl"), pn = $("#wg-pn"), cd = $(".cd", pn), ce = $("#wg-ce");
    function fitAll() {
      ["#wg-pn", "#wg-ce"].forEach((sel) => {
        const el = $(sel, root);
        if (!el || getComputedStyle(el).display === "none") return;
        const W = P.innerWidth, H = P.innerHeight;
        el.style.transform = "";
        el.style.left = "0px";
        el.style.top = "0px";
        el.style.right = "auto";
        el.style.bottom = "auto";
        el.style.width = W + "px";
        el.style.height = H + "px";
        const r = el.getBoundingClientRect();
        if (!r.width) return;
        const k = r.width / W || 1;
        if (Math.abs(r.left) > 400 || Math.abs(r.top) > 400 || k < 0.5 || k > 2) {
          el.style.transform = "";
          return;
        }
        if (Math.abs(r.left) > 0.5 || Math.abs(r.top) > 0.5 || Math.abs(k - 1) > 5e-3) {
          el.style.transformOrigin = "0 0";
          el.style.transform = "translate(" + -r.left / k + "px," + -r.top / k + "px) scale(" + 1 / k + ")";
        }
      });
    }
    P.addEventListener("resize", fitAll);
    P.addEventListener("orientationchange", fitAll);
    cleanups.push(() => {
      P.removeEventListener("resize", fitAll);
      P.removeEventListener("orientationchange", fitAll);
    });
    const mq = P.matchMedia ? P.matchMedia("(prefers-color-scheme: dark)") : null;
    const isDark = () => S.s.dn === "night" || S.s.dn === "auto" && mq && mq.matches;
    let gen = false, genTail = false, genTimer = 0, lastImg = "";
    function syncBg() {
      let img = "";
      ["#bg_custom", "#bg1"].forEach((sel) => {
        if (img) return;
        const el = D.querySelector(sel);
        if (!el) return;
        let v = el.style && el.style.backgroundImage;
        if (!v || v === "none") {
          const m = (el.getAttribute("style") || "").match(/background(?:-image)?\s*:[^;]*?(url\((?:"[^"]*"|'[^']*'|[^)]*)\))/i);
          v = m ? m[1] : "";
        }
        if (v && v !== "none") img = v;
      });
      if (img !== lastImg) {
        lastImg = img;
        if (img) html.style.setProperty("--wg-bgimg", img);
        else html.style.removeProperty("--wg-bgimg");
      }
      const has = !!(ACTIVE && S.s.frost && S.s.bg && img);
      html.classList.toggle("wg-hasbg", has);
      FX.am = has ? 1.35 : 1;
      if (has) clearTop();
      else restoreTop();
    }
    const topFixed = [];
    function clearTop() {
      const W = P.innerWidth;
      [[W * 0.5, 3], [W * 0.1, 3], [W * 0.9, 3], [W * 0.5, 30], [W * 0.02, 60]].forEach((pt) => {
        (D.elementsFromPoint(pt[0], pt[1]) || []).forEach((el) => {
          if (!el || el === html || el === D.body || root.contains(el) || /^bg/.test(el.id) || el.closest("#bg1, #bg_custom, #bg_load, .drawer-content, .popup, #chat, #form_sheld")) return;
          const cs = getComputedStyle(el), m = cs.backgroundColor.match(/rgba?\(([^)]+)\)/);
          if (!m) return;
          const p = m[1].split(",").map(Number), al = p.length > 3 ? p[3] : 1;
          if (al < 0.05) return;
          const r = el.getBoundingClientRect();
          if (r.width < W * 0.9 || r.top > 8) return;
          if (topFixed.some((t) => t[0] === el)) return;
          topFixed.push([el, el.style.getPropertyValue("background-color"), el.style.getPropertyPriority("background-color")]);
          el.style.setProperty("background-color", "transparent", "important");
          el.style.setProperty("background-image", "none", "important");
        });
      });
    }
    function restoreTop() {
      while (topFixed.length) {
        const t = topFixed.pop();
        t[0].style.removeProperty("background-image");
        if (t[1]) t[0].style.setProperty("background-color", t[1], t[2]);
        else t[0].style.removeProperty("background-color");
      }
    }
    cleanups.push(restoreTop);
    function applyMode() {
      html.classList.toggle("wg-on", ACTIVE);
      if (!ACTIVE) {
        ["wg-frost", "wg-fn", "wg-fd", "wg-tx", "wg-gl"].forEach((c) => html.classList.remove(c));
        html.classList.remove("wg-hasbg");
        refreshVis();
        return;
      }
      const dk = isDark(), s = S.s.fs / 100;
      html.classList.toggle("wg-frost", !!S.s.frost);
      const fl2 = S.s.ft === "lt" ? true : S.s.ft === "dk" ? false : dk;
      html.classList.toggle("wg-fn", fl2);
      html.classList.toggle("wg-fd", !fl2);
      html.classList.toggle("wg-tx", !!S.s.tx);
      html.classList.toggle("wg-gl", !!S.s.gl);
      html.style.setProperty("--wg-b", (5 + 19 * s).toFixed(1) + "px");
      html.style.setProperty("--wg-a", (0.06 + 0.12 * s).toFixed(3));
      html.style.setProperty("--wg-dim", (S.s.dim / 100 * 0.9).toFixed(3));
      html.style.setProperty("--wg-d", (0.45 + 0.3 * s).toFixed(3));
      syncBg();
      pn.className = (pn.classList.contains("on") ? "on " : "") + (pn.classList.contains("off") ? "off " : "") + (dk ? "dk" : "lt");
      buildSprites();
      refreshVis();
    }
    if (mq && mq.addEventListener) {
      mq.addEventListener("change", applyMode);
      cleanups.push(() => mq.removeEventListener("change", applyMode));
    }
    const effRain = () => S.complete && !S.s.keep ? "off" : S.s.rain;
    const effFloat = () => S.complete ? S.s.fm : "off";
    const vis = (m) => !ACTIVE ? 0 : m === "on" ? 1 : m === "gen" ? gen || genTail ? 1 : 0 : 0;
    const FX = { am: 1, W: 0, H: 0, dpr: 1, petals: [], rain: [], spr: [], run: false, last: 0 };
    function petalPath(r) {
      const p = new Path2D();
      p.moveTo(0, r * 0.75);
      p.bezierCurveTo(-r * 0.2, r * 1.05, -r * 0.95, r * 0.6, -r * 0.8, -r * 0.1);
      p.bezierCurveTo(-r * 0.7, -r * 0.7, -r * 0.15, -r * 0.95, 0, -r);
      p.bezierCurveTo(r * 0.15, -r * 0.95, r * 0.7, -r * 0.7, r * 0.8, -r * 0.1);
      p.bezierCurveTo(r * 0.95, r * 0.6, r * 0.2, r * 1.05, 0, r * 0.75);
      return p;
    }
    function buildSprites() {
      const dk = isDark();
      const cols = dk ? [["#fbe3ec", "#e4c2e2"], ["#f6d6e3", "#d6c1ea"], ["#fdeef3", "#ecd6f1"]] : [["#f7d2de", "#e8b4ca"], ["#f4c8d7", "#dbb6da"], ["#faddE7", "#ebc7d9"]];
      FX.spr = [];
      cols.forEach((c, k) => {
        [false, true].forEach((soft) => {
          const S0 = 64, o = D.createElement("canvas");
          o.width = o.height = S0;
          const g = o.getContext("2d"), r = 20;
          const gr = g.createLinearGradient(0, r * 0.8, 0, -r);
          gr.addColorStop(0, c[1]);
          gr.addColorStop(1, c[0]);
          if (soft) {
            g.shadowColor = c[0];
            g.shadowBlur = 9;
            g.shadowOffsetX = S0 * 2;
            g.translate(S0 / 2 - S0 * 2, S0 / 2);
            g.fillStyle = c[0];
            g.fill(petalPath(r));
          } else {
            g.translate(S0 / 2, S0 / 2);
            g.fillStyle = gr;
            g.fill(petalPath(r));
          }
          FX.spr.push(o);
        });
      });
    }
    function fxSize() {
      FX.dpr = Math.min(2, P.devicePixelRatio || 1);
      FX.W = cv.width = Math.round((cv.clientWidth || P.innerWidth) * FX.dpr);
      FX.H = cv.height = Math.round((cv.clientHeight || P.innerHeight) * FX.dpr);
    }
    function fxInit() {
      fxSize();
      const dpr = FX.dpr, np = Math.round(10 + S.s.pet * 0.5), nr = Math.round(S.s.rn * 0.7);
      FX.petals = [];
      for (let i = 0; i < np; i++) FX.petals.push(newPetal(true));
      FX.rain = [];
      for (let i = 0; i < nr; i++) FX.rain.push({ x: Math.random() * FX.W, y: Math.random() * FX.H, l: (14 + Math.random() * 22) * dpr, v: (6 + Math.random() * 5) * dpr });
    }
    function newPetal(init) {
      const dpr = FX.dpr, soft = Math.random() < 0.35, sz = (soft ? 7 + Math.random() * 7 : 4 + Math.random() * 6) * dpr;
      return { x: Math.random() * FX.W, y: init ? Math.random() * FX.H : -20 * dpr, s: sz, v: (0.35 + Math.random() * 0.6) * dpr * (soft ? 0.8 : 1), w: Math.random() * 6, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.03, a: isDark() ? 0.3 + Math.random() * 0.3 : 0.2 + Math.random() * 0.22, spr: Math.floor(Math.random() * 3) * 2 + (soft ? 1 : 0) };
    }
    function fxFrame(t) {
      if (!FX.run) return;
      const dt = Math.min(2.2, (t - FX.last) / 16.67 || 1);
      FX.last = t;
      cx.clearRect(0, 0, FX.W, FX.H);
      if (FX.rain.length) {
        cx.lineWidth = FX.dpr;
        cx.strokeStyle = isDark() ? "rgba(190,205,225,.14)" : "rgba(133,144,125,.15)";
        cx.beginPath();
        FX.rain.forEach((r) => {
          r.y += r.v * dt;
          r.x -= r.v * 0.18 * dt;
          if (r.y > FX.H + 30) {
            r.y = -30;
            r.x = Math.random() * FX.W * 1.1;
          }
          cx.moveTo(r.x, r.y);
          cx.lineTo(r.x + r.l * 0.18, r.y - r.l);
        });
        cx.stroke();
      }
      FX.petals.forEach((p, i) => {
        p.y += p.v * dt;
        p.w += 0.03 * dt;
        p.r += p.vr * dt;
        p.x += (Math.sin(p.w) * 0.6 - 0.12) * FX.dpr * dt;
        if (p.y > FX.H + 20 || p.x < -30 || p.x > FX.W + 30) FX.petals[i] = newPetal(false);
        cx.save();
        cx.translate(p.x, p.y);
        cx.rotate(p.r);
        cx.scale(1, 0.5 + 0.5 * Math.abs(Math.cos(p.w)));
        cx.globalAlpha = Math.min(1, p.a * FX.am);
        cx.drawImage(FX.spr[p.spr], -p.s, -p.s, p.s * 2, p.s * 2);
        cx.restore();
      });
      P.requestAnimationFrame(fxFrame);
    }
    function fxStart() {
      if (FX.run) return;
      FX.run = true;
      FX.last = performance.now();
      P.requestAnimationFrame(fxFrame);
    }
    function fxStop() {
      FX.run = false;
    }
    const rndSw = () => Math.random() < 0.03 && S.got && S.got.h ? "h" : Math.floor(Math.random() * TOTAL);
    function buildFloat() {
      fl.innerHTML = "";
      if (!S.complete) return;
      const n = Math.min(16, Math.round(5 + S.s.fc * 0.12));
      let h = "";
      for (let i = 0; i < n; i++) {
        const id = rndSw(), sz = 30 + Math.round(Math.random() * 16), d = (30 - S.s.fsp * 0.18 + Math.random() * 8).toFixed(1);
        h += '<div class="wg-fw" style="left:' + (3 + Math.random() * 88).toFixed(1) + "%;width:" + sz + "px;--d:" + d + "s;--l:-" + (Math.random() * d).toFixed(1) + 's"><img src="' + imgOf(id) + '" style="--s:' + (3 + Math.random() * 2.5).toFixed(1) + 's" draggable="false"></div>';
      }
      fl.innerHTML = h;
    }
    fl.addEventListener("animationiteration", (e) => {
      if (e.animationName !== "wg-rise") return;
      const im = e.target.querySelector && e.target.querySelector("img");
      if (!im) return;
      im.src = imgOf(rndSw());
      e.target.style.left = (3 + Math.random() * 88).toFixed(1) + "%";
    });
    function refreshVis() {
      const vr = vis(effRain()), vf = vis(effFloat());
      cv.style.opacity = vr ? 1 : 0;
      fl.style.opacity = vf ? 1 : 0;
      if (vr || vf) {
        if (vr) {
          if (!FX.petals.length || FX.W !== Math.round((cv.clientWidth || P.innerWidth) * Math.min(2, P.devicePixelRatio || 1))) fxInit();
          fxStart();
        }
      }
      if (!vr) {
        fxStop();
        cx.clearRect(0, 0, FX.W, FX.H);
      }
      fl.style.display = !ACTIVE || effFloat() === "off" ? "none" : "block";
    }
    P.addEventListener("resize", () => {
      if (FX.run) fxInit();
    });
    cleanups.push(() => {
      fxStop();
    });
    const ctxOf = () => {
      try {
        return P.SillyTavern.getContext();
      } catch (e) {
        return null;
      }
    };
    const chatArr = () => {
      const c = ctxOf();
      return c && c.chat || [];
    };
    function syncFloors() {
      const c = ctxOf();
      if (!c) return;
      const n = (c.chat || []).length, id = String(c.chatId || c.characterId || "x");
      if (S.chats[id] === void 0) S.chats[id] = n;
      else if (n > S.chats[id]) {
        const add = Math.floor(n / 5) - Math.floor(S.chats[id] / 5);
        if (add > 0) S.tickets += add;
        S.chats[id] = n;
      }
      save();
      html.classList.toggle("wg-tk", S.tickets > 0 && ACTIVE);
      if (ACTIVE && pn.classList.contains("on") && (tab === 2 || tab === 4) && !busy && !ten && !pn.querySelector(".dm.rsv")) render();
    }
    const floorsNow = () => {
      const c = ctxOf();
      if (!c) return 0;
      const n = (c.chat || []).length, id = String(c.chatId || c.characterId || "x");
      return Math.max(n, S.chats[id] || 0);
    };
    const gotCount = () => Object.keys(S.got).filter((k) => k !== "h").length;
    function doDraw() {
      const all = gotCount() >= TOTAL;
      let nw;
      if (all) nw = false;
      else if (S.pity) nw = true;
      else nw = Math.random() < 0.5;
      let i;
      if (nw) {
        const r = [];
        for (let k = 0; k < TOTAL; k++) if (!S.got[k]) r.push(k);
        i = r[Math.floor(Math.random() * r.length)];
      } else {
        const o = Object.keys(S.got).filter((k) => k !== "h");
        i = o.length ? +o[Math.floor(Math.random() * o.length)] : 0;
      }
      return { i, n: nw };
    }
    let busy = false;
    const cyrb = (s) => {
      let h1 = 3735928559, h2 = 1103547991;
      for (let i = 0, c; i < s.length; i++) {
        c = s.charCodeAt(i);
        h1 = Math.imul(h1 ^ c, 2654435761);
        h2 = Math.imul(h2 ^ c, 1597334677);
      }
      h1 = Math.imul(h1 ^ h1 >>> 16, 2246822507) ^ Math.imul(h2 ^ h2 >>> 13, 3266489909);
      h2 = Math.imul(h2 ^ h2 >>> 16, 2246822507) ^ Math.imul(h1 ^ h1 >>> 13, 3266489909);
      return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
    };
    const CODES = { "63gc8na2ew": { id: "b", n: 10 }, "qlvg6c2i0w": { id: "f", n: 188 } };
    const redeem = (raw) => {
      const k = cyrb("wg|" + String(raw).toUpperCase().replace(/[^A-Z0-9]/g, "")), c = CODES[k];
      if (!c) return { ok: false, m: "兑换码不对哦" };
      if (S.used[c.id]) return { ok: false, m: "这个码已经用过了" };
      S.used[c.id] = 1;
      S.tickets += c.n;
      save();
      html.classList.toggle("wg-tk", S.tickets > 0 && ACTIVE);
      return { ok: true, n: c.n };
    };
    let ten = null;
    function tenDraw() {
      if (busy || S.tickets < 10) return;
      busy = true;
      S.tickets -= 10;
      save();
      html.classList.toggle("wg-tk", S.tickets > 0);
      const mg = $("#wg-mg"), dl = $("#wg-dl"), cp = $("#wg-cp");
      if (dl && mg && cp) {
        dl.classList.remove("wg-spin");
        void dl.getBoundingClientRect();
        dl.classList.add("wg-spin");
        mg.classList.remove("wg-rk");
        void mg.getBoundingClientRect();
        mg.classList.add("wg-rk");
        setTimeout(() => {
          cp.style.opacity = 1;
          cp.classList.add("wg-cdd");
        }, 550);
      }
      setTimeout(() => {
        const list = [];
        for (let k = 0; k < 10; k++) {
          const r = doDraw();
          if (r.n) S.got[r.i] = 1;
          S.pity = !r.n;
          S.draws++;
          S.last = r;
          list.push(r);
        }
        save();
        busy = false;
        ten = list;
        const done = gotCount() >= TOTAL && !S.complete;
        render();
        if (done) celebrate();
      }, 1300);
    }
    const tenHTML = () => {
      const nn = ten.filter((r) => r.n).length;
      return '<div class="jp" style="margin-top:6px">十 連</div><div class="ct" style="margin:4px 0 10px">' + (nn ? '这一次有 <b style="color:var(--pr)">' + nn + "</b> 个新点心" : "这一次都是熟面孔") + '</div><div class="gd tn" style="margin-top:2px">' + ten.map((r, k) => '<div class="f" style="--i:' + k + '" data-n="' + r.i + '"><img src="' + imgOf(r.i) + '">' + (r.n ? '<span class="nb">NEW</span>' : "") + "</div>").join("") + '</div><div style="text-align:center;margin-top:16px">' + (S.tickets >= 10 ? '<span class="btn" data-ten="1" style="padding:7px 24px;margin-right:8px">再来十连</span>' : "") + '<span class="btn" data-ten-ok="1" style="padding:7px 24px">收下</span></div><div class="ct" style="margin-top:10px">剩余 <b>' + S.tickets + "</b> 次</div>";
    };
    const RD_ICON = '<div class="rd" data-rd="1"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4Z"/><path d="M14 7v10" stroke-dasharray="2 2.4"/></svg></div>';
    function openRedeem() {
      const dm = D.createElement("div");
      dm.className = "dm rdm";
      dm.innerHTML = '<div class="rs rdc" style="text-align:center"><div style="font-size:15px;font-weight:500;margin-bottom:10px">兑换码</div><input class="rdi" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="输入兑换码"><div class="rdm2" style="min-height:18px;margin-top:8px;color:var(--pr);font-size:12px"></div><div style="margin-top:6px"><span class="btn" data-rdgo="1" style="padding:7px 26px">兑换</span></div></div>';
      pn.appendChild(dm);
    }
    function showResult(r) {
      pn.querySelectorAll(".dm:not(.rdm)").forEach((e) => e.remove());
      const dm = D.createElement("div");
      dm.className = "dm rsv";
      let bp = "";
      for (let k = 0; k < 10; k++) {
        const a = k / 10 * 6.283 + Math.random() * 0.5, d = 120 + Math.random() * 70;
        bp += '<i class="bp" style="--x:' + (Math.cos(a) * d).toFixed(0) + "px;--y:" + (Math.sin(a) * d * 0.9).toFixed(0) + "px;--r:" + (Math.random() * 360).toFixed(0) + "deg;animation-delay:" + (0.12 + Math.random() * 0.1).toFixed(2) + 's"></i>';
      }
      dm.innerHTML = cardHTML(r.i, r.n ? "new" : "dup") + bp;
      pn.appendChild(dm);
      boilCheck();
    }
    function draw() {
      if (busy || S.tickets < 1) return;
      busy = true;
      S.tickets--;
      save();
      html.classList.toggle("wg-tk", S.tickets > 0);
      const res = doDraw(), mg = $("#wg-mg"), dl = $("#wg-dl"), cp = $("#wg-cp");
      dl.classList.remove("wg-spin");
      void dl.getBoundingClientRect();
      dl.classList.add("wg-spin");
      mg.classList.remove("wg-rk");
      void mg.getBoundingClientRect();
      mg.classList.add("wg-rk");
      setTimeout(() => {
        cp.style.opacity = 1;
        cp.classList.add("wg-cdd");
      }, 550);
      setTimeout(() => {
        if (res.n) S.got[res.i] = 1;
        S.pity = !res.n;
        S.draws++;
        S.last = res;
        save();
        busy = false;
        const done = gotCount() >= TOTAL && !S.complete;
        render();
        if (!done) showResult(res);
        if (done) celebrate();
      }, 1300);
    }
    function celebrate() {
      S.complete = true;
      S.got.h = 1;
      save();
      let h = '<div class="bx"><img src="' + imgOf("h") + '"><h4>コ ン プ リ ー ト</h4><div>きんのだいふくを てにいれた！</div><div style="margin-top:6px;color:#a5ae9e;font-size:11px">点一下继续</div></div>';
      const ids = [];
      for (let i = 0; i < TOTAL; i++) ids.push(i, i);
      ids.forEach((id, k) => {
        h += '<img class="ft" src="' + imgOf(id) + '" style="left:' + (Math.random() * 92).toFixed(1) + "%;width:" + (34 + Math.random() * 16).toFixed(0) + "px;--d:" + (3.2 + Math.random() * 2.2).toFixed(1) + "s;--l:" + (k * 0.14).toFixed(2) + "s;--r:" + Math.round(Math.random() * 300 - 150) + 'deg">';
      });
      ce.innerHTML = h;
      ce.classList.add("on");
      fitAll();
      const close = () => {
        ce.classList.remove("on");
        ce.innerHTML = "";
        ce.removeEventListener("click", close);
        buildFloat();
        refreshVis();
        if (pn.classList.contains("on")) {
          tab = 5;
          render();
        }
      };
      ce.addEventListener("click", close);
    }
    let tab = 2;
    const seg = (id, o, i) => '<div class="sg" data-id="' + id + '">' + o.map((x, k) => '<span data-k="' + k + '"' + (k === i ? ' class="on"' : "") + ">" + x + "</span>").join("") + "</div>";
    const sw = (id, v) => '<div class="sw' + (v ? " on" : "") + '" data-sw="' + id + '"><i></i></div>';
    const sl = (id, v) => '<input type="range" min="0" max="100" value="' + v + '" data-sl="' + id + '">';
    const row = (t, s, c) => '<div class="rw"><div>' + t + (s ? "<small>" + s + "</small>" : "") + "</div>" + c + "</div>";
    const MODES = ["on", "off", "gen"], MN = ["常驻", "关闭", "仅生成时"];
    function statsHTML() {
      const c = chatArr();
      let u = 0, a = 0, tot = 0, mx = 0;
      const lens = [];
      c.forEach((m) => {
        const t = String(m.mes || "").replace(/<[^>]*>/g, "").length;
        tot += t;
        if (t > mx) mx = t;
        if (m.is_user) u++;
        else a++;
        lens.push([t, !!m.is_user]);
      });
      const n = c.length, avg = n ? Math.round(tot / n) : 0, rem = 5 - floorsNow() % 5, last = lens.slice(-20), top = Math.max.apply(null, last.map((x) => x[0]).concat([1]));
      const f = (x) => x.toLocaleString ? x.toLocaleString() : x;
      return '<div class="jp" style="margin-bottom:8px">き ろ く</div><div class="g2"><div class="cn"><small>总楼层</small><b>' + f(n) + '</b><i>层</i></div><div class="cn"><small>总字数</small><b>' + f(tot) + '</b><i>字</i></div><div class="cn w2"><small>我 / 角色</small><div class="br"><div style="width:' + (n ? u / n * 100 : 50) + '%"></div><div style="width:' + (n ? a / n * 100 : 50) + '%"></div></div><div class="lg"><span>我　' + u + " 层</span><span>角色　" + a + ' 层</span></div></div><div class="cn"><small>平均每层</small><b>' + f(avg) + '</b><i>字</i></div><div class="cn"><small>最长一层</small><b>' + f(mx) + '</b><i>字</i></div><div class="cn w2"><small>最近 20 层的字数</small><div class="sp">' + last.map((x) => '<i class="' + (x[1] ? "p" : "") + '" style="height:' + Math.max(10, Math.round(x[0] / top * 100)) + '%"></i>').join("") + '</div></div><div class="cn"><small>累计抽取</small><b>' + S.draws + '</b><i>次</i></div><div class="cn"><small>已收集</small><b>' + (gotCount() + (S.got.h ? 1 : 0)) + "</b><i>/ " + (TOTAL + 1) + '</i></div><div class="cn w2"><small>下次抽取</small><b>还差 ' + rem + "</b><i>层</i></div></div>";
    }
    function placeInd(el) {
      const on = el || cd.querySelector(".tb span.on"), ind = cd.querySelector(".tb .ind");
      if (!on || !ind) return;
      const n = { l: on.offsetLeft, t: on.offsetTop, w: on.offsetWidth, h: on.offsetHeight };
      const set = (o) => {
        ind.style.left = o.l + "px";
        ind.style.top = o.t + "px";
        ind.style.width = o.w + "px";
        ind.style.height = o.h + "px";
      };
      if (IND) {
        ind.style.transition = "none";
        set(IND);
        void ind.offsetWidth;
        ind.style.transition = "";
      }
      set(n);
      IND = n;
    }
    function render() {
      {
        const d = pn.querySelector(".dm:not(.rdm)");
        if (d) d.remove();
      }
      const TB = [[0, "设置"], [2, "扭蛋"], [3, "图鉴"], [4, "统计"]];
      if (S.complete) TB.push([5, "点心飘"]);
      if (tab === 1 || !TB.some((x) => x[0] === tab)) tab = 2;
      const frostRows = () => row("磨砂", "", seg("frost", ["开", "关"], S.s.frost ? 0 : 1)) + row("字色与玻璃", "", seg("ft", ["跟随昼夜", "亮字", "暗字"], ["auto", "lt", "dk"].indexOf(S.s.ft))) + row("磨砂强度", "", sl("fs", S.s.fs)) + row("透出背景图", "", sw("bg", S.s.bg)) + row("背景遮罩", "", sl("dim", S.s.dim)) + row("文字适配磨砂", "", sw("tx", S.s.tx)) + row("玻璃标签与输入栏", "", sw("gl", S.s.gl));
      let h = '<div class="x" data-x="1">×</div><div class="tb"><i class="ind"></i>' + TB.map((x) => '<span data-t="' + x[0] + '" class="' + (x[0] === tab ? "on " : "") + (x[0] === 5 ? "nw" : "") + '">' + x[1] + "</span>").join("") + '</div><div class="bd' + (TS ? " ti" : "") + '">';
      if (tab === 0) {
        h += (S.complete && !S.s.keep ? '<div class="rw" style="color:var(--ps)">已集齐，樱花雨已被点心飘取代</div>' : "") + row("显示方式", "", seg("rain", MN, MODES.indexOf(S.s.rain))) + row("花瓣数量", "", sl("pet", S.s.pet)) + row("雨丝数量", "", sl("rn", S.s.rn)) + row("昼夜", "", seg("dn", ["自动", "白天", "夜晚"], ["auto", "day", "night"].indexOf(S.s.dn))) + '<div class="jp" style="margin:14px 0 2px">す り ガ ラ ス</div>' + frostRows();
      } else if (tab === 1) {
        h += frostRows();
      } else if (tab === 2) {
        const tk = S.tickets, rem = 5 - floorsNow() % 5, l = S.last;
        if (ten) h += tenHTML();
        else h += '<div class="jp" style="margin-top:2px">ガ チ ャ</div><div class="ct">' + (tk > 0 ? "抽取机会 <b>" + tk + "</b> 次，点转盘来抽" : "还差 <b>" + rem + "</b> 层可以抽一次") + '</div><div style="text-align:center">' + machineSVG() + "</div>" + (tk >= 10 ? '<div style="text-align:center;margin:6px 0 10px"><span class="btn" data-ten="1" style="padding:7px 30px">十连抽</span></div>' : "") + '<div class="ct" style="min-height:18px;color:var(--pr)">' + (S.pity ? "下一次必出新款" : "") + "</div>" + (DEBUG ? '<div style="text-align:center"><span class="btn" data-dbg="tk">+1 抽取券（测试用）</span></div>' : "");
        h += RD_ICON;
      } else if (tab === 3) {
        let g = "";
        for (let i = 0; i < TOTAL; i++) g += S.got[i] ? '<div class="f" data-n="' + i + '"><img src="' + imgOf(i) + '"></div>' : "<div>?</div>";
        g += S.got.h ? '<div class="f g" data-n="h"><img src="' + imgOf("h") + '"></div>' : '<div class="g">？</div>';
        h += '<div style="display:flex;justify-content:space-between"><span>' + gotCount() + " / " + TOTAL + '</span><span></span></div><div class="gd">' + g + "</div>" + (DEBUG ? '<div style="text-align:center;margin-top:10px"><span class="btn" data-dbg="last">留最后一款（测试用）</span></div>' : "");
      } else if (tab === 4) h += statsHTML();
      else if (tab === 5) h += row("显示方式", "", seg("fm", MN, MODES.indexOf(S.s.fm))) + row("点心数量", "", sl("fc", S.s.fc)) + row("飘动速度", "", sl("fsp", S.s.fsp)) + row("同时保留樱花雨", "", sw("keep", S.s.keep));
      h += "</div>";
      cd.innerHTML = h;
      boilCheck();
      TS = false;
      placeInd();
    }
    function openPanel(t) {
      if (typeof t === "number") tab = t;
      syncFloors();
      clearTimeout(CL);
      pn.classList.remove("off");
      IND = null;
      pn.classList.add("on");
      TS = true;
      applyMode();
      render();
      fitAll();
    }
    const onKey = (e) => {
      if (e.key === "Escape") closePanel();
    };
    P.addEventListener("keydown", onKey);
    cleanups.push(() => P.removeEventListener("keydown", onKey));
    function closePanel() {
      if (!pn.classList.contains("on") || pn.classList.contains("off")) return;
      pn.classList.add("off");
      clearTimeout(CL);
      CL = setTimeout(() => {
        pn.classList.remove("on", "off");
        IND = null;
        applyMode();
      }, 270);
    }
    pn.addEventListener("click", (e) => {
      const t = e.target;
      if (t === pn || t.closest("[data-x]")) {
        closePanel();
        return;
      }
      if (t.dataset.t) {
        const nt = +t.dataset.t;
        if (nt === tab && !ten) return;
        tab = nt;
        ten = null;
        const bd0 = cd.querySelector(".bd");
        cd.querySelectorAll(".tb span").forEach((x) => x.classList.toggle("on", x === t));
        placeInd(t);
        if (bd0) {
          bd0.classList.add("to");
          setTimeout(() => {
            TS = true;
            render();
          }, 130);
        } else {
          TS = true;
          render();
        }
        return;
      }
      const sgp = t.closest(".sg");
      if (sgp && t.dataset.k !== void 0) {
        const id = sgp.dataset.id, k = +t.dataset.k;
        if (id === "rain") S.s.rain = MODES[k];
        if (id === "fm") S.s.fm = MODES[k];
        if (id === "dn") S.s.dn = ["auto", "day", "night"][k];
        if (id === "frost") S.s.frost = k === 0 ? 1 : 0;
        if (id === "ft") S.s.ft = ["auto", "lt", "dk"][k];
        save();
        applyMode();
        render();
        return;
      }
      const swp = t.closest(".sw");
      if (swp) {
        const id = swp.dataset.sw;
        S.s[id] = S.s[id] ? 0 : 1;
        save();
        applyMode();
        render();
        if (id === "keep") refreshVis();
        return;
      }
      const rdm = pn.querySelector(".rdm");
      if (rdm) {
        if (t.dataset.rdgo) {
          const inp = rdm.querySelector(".rdi"), r = redeem(inp.value), m = rdm.querySelector(".rdm2");
          if (!r.ok) {
            m.textContent = r.m;
            return;
          }
          rdm.querySelector(".rdc").innerHTML = '<div style="font-size:15px;font-weight:500;margin-bottom:6px">兑换成功</div><div style="font-size:26px;color:var(--pr);font-weight:500;line-height:1.3">+ ' + r.n + '<span style="font-size:13px;margin-left:4px;color:var(--ps)">次抽取</span></div><div style="margin-top:12px"><span class="btn" data-rdx="1" style="padding:7px 26px">去抽取</span></div>';
          return;
        }
        if (t.dataset.rdx || t === rdm) {
          rdm.remove();
          tab = 2;
          ten = null;
          render();
          return;
        }
        return;
      }
      if (t.closest("[data-rd]")) {
        openRedeem();
        return;
      }
      if (t.dataset.ten) {
        tenDraw();
        return;
      }
      if (t.dataset.tenOk) {
        ten = null;
        render();
        return;
      }
      if (t.closest("#wg-mc")) {
        draw();
        return;
      }
      if (t.dataset.dbg === "tk") {
        S.tickets++;
        save();
        html.classList.add("wg-tk");
        render();
        return;
      }
      if (t.dataset.dbg === "last") {
        for (let k = 0; k < TOTAL - 1; k++) S.got[k] = 1;
        delete S.got[TOTAL - 1];
        S.complete = false;
        delete S.got.h;
        save();
        render();
        return;
      }
      const dm0 = pn.querySelector(".dm");
      if (dm0) {
        if (dm0.classList.contains("rsv")) {
          if (!dm0.classList.contains("out")) {
            dm0.classList.add("out");
            setTimeout(() => dm0.remove(), 280);
          }
        } else dm0.remove();
        return;
      }
      const f = t.closest(".gd .f");
      if (f) {
        const x = infoOf(f.dataset.n === "h" ? "h" : +f.dataset.n), id = f.dataset.n === "h" ? "h" : +f.dataset.n, dm = D.createElement("div");
        dm.className = "dm rsv";
        dm.innerHTML = cardHTML(id, "");
        pn.appendChild(dm);
        boilCheck();
      }
    });
    pn.addEventListener("input", (e) => {
      const t = e.target;
      if (!t.dataset.sl) return;
      S.s[t.dataset.sl] = +t.value;
      save();
      if (t.dataset.sl === "fs" || t.dataset.sl === "dim") applyMode();
      else if (t.dataset.sl === "pet" || t.dataset.sl === "rn") fxInit();
      else buildFloat();
    });
    function ensureEntry() {
      if (!ACTIVE) {
        const h0 = $("#wg-hit");
        if (h0) h0.remove();
        const b0 = $("#wg-fb");
        if (b0) b0.remove();
        return;
      }
      const f = $("#send_form");
      const fb = $("#wg-fb");
      if (f) {
        if (fb) fb.remove();
        if (!$("#wg-hit", f)) {
          const h = D.createElement("div");
          h.id = "wg-hit";
          h.innerHTML = '<i class="wg-dot"></i>';
          h.addEventListener("click", (e) => {
            e.stopPropagation();
            e.preventDefault();
            openPanel();
          });
          f.appendChild(h);
        }
      } else if (!fb) {
        const b = D.createElement("div");
        b.id = "wg-fb";
        b.innerHTML = '<img src="' + imgOf(0) + '"><i class="wg-dot"></i>';
        b.addEventListener("click", () => openPanel());
        D.body.appendChild(b);
      }
    }
    const tapHit = (e) => {
      if (!ACTIVE || pn.classList.contains("on")) return;
      const h = $("#wg-hit") || $("#wg-fb");
      if (!h) return;
      const r = h.getBoundingClientRect();
      if (r.width < 2) return;
      const x = e.clientX, y = e.clientY, pad = 6;
      if (x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad) {
        e.stopPropagation();
        e.preventDefault();
        openPanel();
      }
    };
    D.addEventListener("click", tapHit, true);
    cleanups.push(() => D.removeEventListener("click", tapHit, true));
    const c0 = ctxOf();
    if (c0 && c0.eventSource) {
      const ET = c0.eventTypes || c0.event_types || {}, es = c0.eventSource, hs = [];
      const on = (ev, fn) => {
        if (ev) {
          es.on(ev, fn);
          hs.push([ev, fn]);
        }
      };
      const chat = () => syncFloors();
      [ET.MESSAGE_RECEIVED, ET.MESSAGE_SENT, ET.CHARACTER_MESSAGE_RENDERED, ET.USER_MESSAGE_RENDERED, ET.CHAT_CHANGED, ET.MESSAGE_DELETED].forEach((ev) => on(ev, chat));
      on(ET.GENERATION_STARTED, () => {
        gen = true;
        clearTimeout(genTimer);
        genTail = false;
        refreshVis();
      });
      const end = () => {
        gen = false;
        genTail = true;
        clearTimeout(genTimer);
        genTimer = setTimeout(() => {
          genTail = false;
          refreshVis();
        }, 4e3);
      };
      on(ET.GENERATION_ENDED, end);
      on(ET.GENERATION_STOPPED, end);
      cleanups.push(() => hs.forEach((h) => {
        try {
          es.removeListener(h[0], h[1]);
        } catch (e) {
        }
      }));
    }
    const tm = setInterval(ensureEntry, 1500);
    cleanups.push(() => clearInterval(tm));
    const myFrame = window.frameElement || null;
    function tick() {
      if (myFrame && !myFrame.isConnected || P.__wgDestroy && P.__wgDestroy !== destroy) {
        destroy();
        return;
      }
      fitAll();
      const on = themeOn();
      if (on === ACTIVE) {
        if (ACTIVE) syncBg();
        return;
      }
      ACTIVE = on;
      root.style.display = on ? "" : "none";
      styleEl.media = on ? "" : "not all";
      if (!on) {
        pn.classList.remove("on");
        ce.classList.remove("on");
        html.classList.remove("wg-tk");
      } else html.classList.toggle("wg-tk", S.tickets > 0);
      applyMode();
      ensureEntry();
    }
    const wd = P.setInterval(tick, 1e3);
    cleanups.push(() => P.clearInterval(wd));
    function destroy() {
      const mine = P.__wgDestroy === destroy;
      cleanups.forEach((f) => {
        try {
          f();
        } catch (e) {
        }
      });
      try {
        root.remove();
        styleEl.remove();
      } catch (e) {
      }
      if (!mine) return;
      ["#wg-hit", "#wg-fb"].forEach((s) => {
        const e = $(s);
        if (e) e.remove();
      });
      ["wg-on", "wg-hasbg", "wg-frost", "wg-fn", "wg-fd", "wg-tx", "wg-gl", "wg-tk"].forEach((c) => html.classList.remove(c));
      ["--wg-b", "--wg-a", "--wg-d", "--wg-dim", "--wg-bgimg"].forEach((v) => html.style.removeProperty(v));
      delete P.__wgDestroy;
    }
    P.__wgDestroy = destroy;
    window.addEventListener("pagehide", () => {
      try {
        destroy();
      } catch (e) {
      }
    });
    root.style.display = ACTIVE ? "" : "none";
    styleEl.media = ACTIVE ? "" : "not all";
    buildSprites();
    fxInit();
    buildFloat();
    applyMode();
    ensureEntry();
    syncFloors();
    fitAll();
  })();
}
