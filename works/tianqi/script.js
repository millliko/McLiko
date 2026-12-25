export default function(mcl) {
  const { window, eventOn, tavern_events } = mcl;
  (function() {
    var P = window.parent && window.parent.document ? window.parent : window;
    var D = P.document;
    var R = D.documentElement;
    var KEY = "wx_settings_v1";
    var DEF = { night: false, glass: "off", glt: 0.6, glb: 10, speed: 0.6, rain: "gen", style: "drops", color: "gray", qcolor: "default", qa: 0.35, keepPlug: true, ripple: true, density: 1, progress: true, clock: true, motion: true };
    var NIGHT_KEEP = "";
    var NIGHT_CORE = "#top-bar,#top-settings-holder,#sheld,#bg1,#bg_custom,#loader,#toast-container,dialog,.popup,#shadow_popup,#movingDivs,#right-nav-panel,#left-nav-panel,#character_popper,#form_sheld,#expression-wrapper,#visual-novel-wrapper,.zoomed_avatar,#background_menu,#wx-rain,#wx-bg,#wx-progress,#wx-back,#wx-card,#wx-dock,#wx-style,script,style,link,noscript,.drawer-content,#world_info,.mes,#chat";
    var NIGHT_AUTO = '#chat .mes_text img, #chat .mes_text video, #chat .mes_text canvas, #chat .mes_text iframe, #chat .mes_text svg, #chat .mes_text picture, #chat .mes_text [style*="background"], #chat .mes_text [style*="gradient"], #chat .mes_text [style*="url("], #chat .mes_text [class*="widget"], #chat .mes_text [class*="card"], #chat .mes_text [class*="status"], .mes_media_wrapper img, .mes_media_wrapper video, .mes .avatar img, #expression-wrapper img, #expression-holder img, .mes_img_container img, [data-wx-keep]';
    if (P.__wx && P.__wx.destroy) {
      try {
        P.__wx.destroy();
      } catch (e) {
      }
    }
    var S = {};
    try {
      S = JSON.parse(P.localStorage.getItem(KEY) || "{}");
    } catch (e) {
      S = {};
    }
    for (var k in DEF) if (S[k] === void 0) S[k] = DEF[k];
    function save() {
      try {
        P.localStorage.setItem(KEY, JSON.stringify(S));
      } catch (e) {
      }
    }
    var timers = [], cleanups = [];
    function el(tag, id, html) {
      var e = D.createElement(tag);
      if (id) e.id = id;
      if (html) e.innerHTML = html;
      return e;
    }
    var css = '#wx-progress{position:fixed;z-index:20;height:2px;border-radius:2px;background:#f0f0f0;pointer-events:none;opacity:0;transition:opacity .3s ease}#wx-progress.on{opacity:1}#wx-progress b{display:block;height:2px;border-radius:2px;background:#111;width:0;transition:width .15s linear}#wx-back{position:fixed;left:0;top:0;right:0;bottom:0;z-index:100000;background:transparent;display:none;cursor:pointer;-webkit-tap-highlight-color:transparent}#wx-back.on{display:block}#wx-card{position:fixed;z-index:100001;left:14px;right:14px;max-width:340px;margin:0 auto;background:#fff;border:1px solid #e6e6e6;border-radius:22px;padding:12px 16px 4px;box-shadow:none;font-family:-apple-system,"PingFang TC",sans-serif;color:#222;opacity:0;transform:translateY(-6px);pointer-events:none;transition:opacity .25s ease,transform .25s ease}#wx-card.on{opacity:1;transform:translateY(0);pointer-events:auto}#wx-card .x{width:22px;height:22px;border-radius:50%;background:#f3f3f3;position:relative;cursor:pointer;flex:none}#wx-card .x::before,#wx-card .x::after{content:"";position:absolute;left:6px;top:10px;width:10px;height:1.5px;border-radius:1px;background:#888;transform:rotate(45deg)}#wx-card .x::after{transform:rotate(-45deg)}#wx-card .hd{display:flex;justify-content:space-between;align-items:center;margin-bottom:2px}#wx-card .mono{font:10px ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.14em;color:#aaa}#wx-card .row{display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-top:1px dotted #e8e8e8;transition:opacity .2s ease}#wx-card .row.first{border-top:0}#wx-card .row.dim{opacity:.35;pointer-events:none}#wx-card .l{display:flex;flex-direction:column;gap:2px}#wx-card .l b{font-weight:400;font-size:13px;letter-spacing:.04em;color:#222}#wx-card .l small{display:none}#wx-card .ar{position:absolute;top:-5px;width:9px;height:9px;margin-left:-5px;background:#fff;border-left:1px solid #e6e6e6;border-top:1px solid #e6e6e6;transform:rotate(45deg);pointer-events:none}#wx-dock{position:fixed;z-index:100002;left:50%;display:flex;gap:6px;background:#fff;border:1px solid #e6e6e6;border-radius:26px;padding:6px;opacity:0;transform:translate(-50%,-6px);pointer-events:none;transition:opacity .25s ease,transform .25s ease}#wx-dock.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}#wx-dock .db{width:36px;height:36px;border-radius:50%;background:#f3f3f3;color:#777;display:flex;align-items:center;justify-content:center;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background .2s,color .2s,transform .15s}#wx-dock .db:active{transform:scale(.9)}#wx-dock .db.on{background:#111;color:#fff}#wx-dock svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}html[data-wx-glass] #wx-card,html[data-wx-glass] #wx-dock{background:rgba(255,255,255,.97) !important;-webkit-backdrop-filter:blur(26px) saturate(1.3);backdrop-filter:blur(26px) saturate(1.3)}html[data-wx-glass] #wx-card .ar{background:transparent}#wx-card .l small{font:9px ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.12em;color:#aaa}#wx-card .sl{position:relative;width:118px;height:26px;flex:none;touch-action:none;cursor:pointer;-webkit-tap-highlight-color:transparent}#wx-card .sl .tr{position:absolute;left:0;right:0;top:12px;height:2px;border-radius:1px;background:#e8e8e8}#wx-card .sl .fl{position:absolute;left:0;top:12px;height:2px;border-radius:1px;background:#111}#wx-card .sl .th{position:absolute;top:7px;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:#fff;border:1.5px solid #111;box-sizing:border-box}#wx-card .spv{font:10px ui-monospace,Menlo,monospace;letter-spacing:.08em;color:#888;min-width:42px;text-align:right}#wx-card .sw{width:30px;height:16px;border-radius:8px;background:#e2e2e2;position:relative;cursor:pointer;transition:background .2s;flex:none}#wx-card .sw::after{content:"";position:absolute;left:2px;top:2px;width:12px;height:12px;border-radius:50%;background:#fff;transition:left .2s}#wx-card .sw.on{background:#111}#wx-card .sw.on::after{left:16px}#wx-card .pal.q{flex-wrap:nowrap;gap:5px;max-width:none}#wx-card .pal.q span{width:17px;height:17px;position:relative;flex:none}#wx-card .qc{width:26px !important;height:26px !important;min-height:0 !important;padding:0 !important;border:0 !important;background:none !important;border-radius:50% !important;-webkit-appearance:none;appearance:none;cursor:pointer;flex:none}#wx-card .qc::-webkit-color-swatch-wrapper{padding:0}#wx-card .qc::-webkit-color-swatch{border:1px solid #dcdcdc;border-radius:50%}#wx-card .qc::-moz-color-swatch{border:1px solid #dcdcdc;border-radius:50%}#wx-card .qh{width:84px !important;height:26px !important;min-height:0 !important;padding:0 !important;margin:0 !important;border:1px solid #e8e8e8 !important;border-radius:13px !important;background:#fafafa !important;box-shadow:none !important;font:11px ui-monospace,Menlo,monospace !important;letter-spacing:.06em;text-align:center;color:#222 !important;outline:0 !important;box-sizing:border-box !important}#wx-card .pal{display:flex;flex-wrap:wrap;gap:7px;justify-content:flex-end;max-width:206px}#wx-card .pal span{width:18px;height:18px;border-radius:50%;cursor:pointer;box-sizing:border-box;box-shadow:inset 0 0 0 1px rgba(0,0,0,.06)}#wx-card .pal span.on{box-shadow:0 0 0 2px #fff,0 0 0 3px #111}#wx-card .seg{display:flex;background:#f3f3f3;border-radius:11px;padding:2px;gap:2px;flex:none}#wx-card .seg span{font-size:11px;padding:4px 9px;border-radius:9px;color:#888;cursor:pointer;letter-spacing:.04em;white-space:nowrap}#wx-card .seg span.on{background:#fff;color:#111;box-shadow:0 0 0 1px #e8e8e8}html[data-wx-night="1"] #wx-progress{background:#e8e8e8}html[data-wx-night="1"]{filter:invert(1) hue-rotate(180deg) contrast(.88)}html[data-wx-night="1"] :is(img,video,canvas,iframe,picture,' + NIGHT_AUTO + (NIGHT_KEEP ? "," + NIGHT_KEEP : "") + "):not(:is(" + NIGHT_AUTO + (NIGHT_KEEP ? "," + NIGHT_KEEP : "") + ",img,video,canvas,iframe,picture) *):not(body > :not(" + NIGHT_CORE + ') *){filter:contrast(1.136) invert(1) hue-rotate(180deg)}html[data-wx-night="1"] body > :not(' + NIGHT_CORE + "){filter:contrast(1.136) invert(1) hue-rotate(180deg)}";
    css += 'html[data-wx-glass="frost"]{--wx-gt:rgba(255,255,255,.5);--wx-gp:rgba(255,255,255,.68);--wx-gd:rgba(255,255,255,.78);--wx-gi:rgba(255,255,255,.5);--wx-gb:blur(14px) saturate(1.25);--wx-ge:rgba(255,255,255,.75);--wx-gs:none;--wx-bgf:blur(22px) saturate(1.1);--wx-veil:rgba(255,255,255,.5);--wx-mo:.86}html[data-wx-glass="liquid"]{--wx-gt:rgba(255,255,255,.26);--wx-gp:rgba(255,255,255,.5);--wx-gd:rgba(255,255,255,.66);--wx-gi:rgba(255,255,255,.4);--wx-gb:blur(22px) saturate(1.9);--wx-ge:rgba(255,255,255,.9);--wx-gs:inset 0 1px 0 rgba(255,255,255,.95),inset 0 -1px 0 rgba(255,255,255,.35),0 4px 18px rgba(0,0,0,.04);--wx-bgf:blur(16px) saturate(1.35);--wx-veil:rgba(255,255,255,.26);--wx-mo:.8}html[data-wx-glass][data-wx-night="1"]{--wx-veil:rgba(0,0,0,.5)}#wx-bg{display:none}html[data-wx-glass] #wx-bg{display:block;filter:var(--wx-bgf);box-shadow:inset 0 0 0 4000px var(--wx-veil)}html[data-wx-glass][data-wx-night="1"] #wx-bg{filter:var(--wx-bgf) invert(1) hue-rotate(180deg)}html[data-wx-glass]:not(#_x),html[data-wx-glass] body:not(#_x),html[data-wx-glass] body #sheld:not(#_x),html[data-wx-glass] body #chat:not(#_x),html[data-wx-glass] body #chat .mes:not(#_x),html[data-wx-glass] body #form_sheld:not(#_x),html[data-wx-glass] body #top-settings-holder:not(#_x){background:transparent !important;background-image:none !important}html[data-wx-glass] body #top-bar:not(#_x){background:transparent !important;box-shadow:none !important;border:0 !important}html[data-wx-glass] body #top-settings-holder:not(#_x){background:var(--wx-gt) !important;-webkit-backdrop-filter:var(--wx-gb) !important;backdrop-filter:var(--wx-gb) !important;border-radius:0 0 22px 22px !important;box-shadow:none !important}html[data-wx-glass] body #chat .mes .mes_text:not(#_x) q:not(#_y):not(#_w){background:rgba(255,255,255,.4) !important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.55) !important}html[data-wx-glass] body #form_sheld #options_button:not(#_x),html[data-wx-glass] body #form_sheld #extensionsMenuButton:not(#_x),html[data-wx-glass] body #form_sheld #quick-reply-rocket-button:not(#_x){background-color:rgba(255,255,255,.45) !important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.7) !important}html[data-wx-glass] body #chat .mes:not(#_x) .swipes-counter:not(#_y){background:rgba(255,255,255,.4) !important;border-radius:9px !important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.6) !important;-webkit-backdrop-filter:var(--wx-gb);backdrop-filter:var(--wx-gb)}html[data-wx-glass] body #chat .mes:not(#_x) .swipe_left:not(#_y){background-color:rgba(255,255,255,.45) !important;border-color:rgba(255,255,255,.7) !important;-webkit-backdrop-filter:var(--wx-gb);backdrop-filter:var(--wx-gb)}html[data-wx-glass] body #chat .mes:not(#_x) .swipe_right:not(#_y){background-color:rgba(34,36,44,.7) !important;border-color:rgba(255,255,255,.25) !important;-webkit-backdrop-filter:var(--wx-gb);backdrop-filter:var(--wx-gb)}html[data-wx-glass] body .drawer-content .completion_prompt_manager_prompt:not(#_x):not(#_y):not(#_z),html[data-wx-glass] body .drawer-content .world_entry:not(#_x):not(#_y):not(#_z){background:var(--wx-gt) !important;border-color:rgba(255,255,255,.7) !important}html[data-wx-glass] body .drawer-content .completion_prompt_manager_prompt_disabled:not(#_x):not(#_y):not(#_z){background:rgba(255,255,255,.18) !important}html[data-wx-glass] body .drawer-content .inline-drawer-header:not(#_x):not(#_y):not(#_z),html[data-wx-glass] body .drawer-content .inline-drawer-toggle:not(#_x):not(#_y):not(#_z),html[data-wx-glass] body .drawer-content .menu_button:not(#_x):not(#_y):not(#_z),html[data-wx-glass] body .drawer-content .inline-drawer-icon:not(#_x):not(#_y):not(#_z),html[data-wx-glass] body .drawer-content .world_entry .inline-drawer-icon:not(#_x):not(#_y):not(#_z),html[data-wx-glass] body :is(#persona-management-block,#right-nav-panel) .paginationjs-pages ul li a:not(#_x):not(#_y):not(#_z){background:var(--wx-gi) !important}html[data-wx-glass] body .drawer-content .text_pole:not(#_x):not(#_y):not(#_z),html[data-wx-glass] body .drawer-content input[type="text"]:not(#_x):not(#_y):not(#_z),html[data-wx-glass] body .drawer-content input[type="number"]:not(#_x):not(#_y):not(#_z),html[data-wx-glass] body .drawer-content select:not(#_x):not(#_y):not(#_z),html[data-wx-glass] body .drawer-content textarea:not(#_x):not(#_y):not(#_z),html[data-wx-glass] body .drawer-content .world_entry textarea:not(#_x):not(#_y):not(#_z),html[data-wx-glass] body .drawer-content .range-block-counter input:not(#_x):not(#_y):not(#_z),html[data-wx-glass] body #user-settings-block select:not(#_x):not(#_y):not(#_z),html[data-wx-glass] body #user-settings-block .text_pole:not(#_x):not(#_y):not(#_z),html[data-wx-glass] body #user-settings-block input[type="text"]:not(#_x):not(#_y):not(#_z),html[data-wx-glass] body #user-settings-block input[type="number"]:not(#_x):not(#_y):not(#_z){background-color:var(--wx-gi) !important;border-color:rgba(255,255,255,.7) !important}html[data-wx-glass] body .welcomePanel:not(#_x):not(#_y):not(#_z){background:var(--wx-gd) !important;-webkit-backdrop-filter:var(--wx-gb);backdrop-filter:var(--wx-gb)}html[data-wx-glass] body .welcomeRecent .recentChatList .recentChat:not(#_x):not(#_y):not(#_z){background:var(--wx-gt) !important;border-color:rgba(255,255,255,.7) !important}html[data-wx-glass] body .welcomeRecent .recentChatList .recentChat .chatActions button:not(#_x):not(#_y):not(#_z){background:var(--wx-gi) !important}html[data-wx-glass] body #toast-container:not(#_x) > .toast:not(#_y):not(#_z):not(#_w){background:var(--wx-gd) !important;-webkit-backdrop-filter:var(--wx-gb) !important;backdrop-filter:var(--wx-gb) !important;border-color:rgba(255,255,255,.75) !important}html[data-wx-glass] body #form_sheld #send_but:not(#_x),html[data-wx-glass] body #form_sheld #mes_stop:not(#_x){background-color:rgba(34,36,44,.7) !important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.25) !important;-webkit-backdrop-filter:var(--wx-gb) !important;backdrop-filter:var(--wx-gb) !important}html[data-wx-glass] body #form_sheld #nonQRFormItems:not(#_x){background:var(--wx-gt) !important;-webkit-backdrop-filter:var(--wx-gb) !important;backdrop-filter:var(--wx-gb) !important;border:1px solid var(--wx-ge) !important;box-shadow:var(--wx-gs) !important}html[data-wx-glass] body .drawer-content:not(#_x){background:var(--wx-gd) !important;opacity:1 !important;-webkit-backdrop-filter:blur(26px) saturate(1.3) !important;backdrop-filter:blur(26px) saturate(1.3) !important}html[data-wx-glass] body #chat .mes:not(#_x)::before,html[data-wx-glass] body #chat .mes:not(#_x)::after{opacity:var(--wx-mo) !important}';
    var style = el("style", "wx-style");
    style.textContent = css;
    D.head.appendChild(style);
    var CORE_SEL = NIGHT_CORE + ",#wx-rain,#wx-bg";
    function scanKeep() {
      if (!S.night || !S.keepPlug) return;
      var w = P.innerWidth, h = P.innerHeight, els = [];
      try {
        els = D.elementsFromPoint(w / 2, h / 2).concat(D.elementsFromPoint(w / 2, h * 0.25));
      } catch (e2) {
        return;
      }
      for (var i = 0; i < els.length && i < 80; i++) {
        var e = els[i];
        if (!e || e === D.body || e === R || e.hasAttribute("data-wx-keep")) continue;
        try {
          if (e.matches(CORE_SEL) || e.closest("dialog,.popup,.drawer-content")) continue;
        } catch (x) {
          continue;
        }
        var cs = P.getComputedStyle(e);
        if (cs.position === "fixed" && e.offsetWidth >= w * 0.8 && e.offsetHeight >= h * 0.8) e.setAttribute("data-wx-keep", "1");
      }
    }
    function clearKeep() {
      [].forEach.call(D.querySelectorAll("[data-wx-keep]"), function(n) {
        n.removeAttribute("data-wx-keep");
      });
    }
    timers.push(setInterval(scanKeep, 700));
    function applyNight() {
      R.setAttribute("data-wx-night", S.night ? "1" : "0");
      scanKeep();
      try {
        applyGlassVars();
      } catch (e) {
      }
      try {
        applyRainColor();
      } catch (e) {
      }
    }
    function applyMotion() {
      R.setAttribute("data-wx-motion", S.motion ? "on" : "off");
    }
    function pad(n) {
      return (n < 10 ? "0" : "") + n;
    }
    function tick() {
      var d = new Date();
      var base = "WEATHER REPORT";
      try {
        var tv = P.getComputedStyle(R).getPropertyValue("--wx-t-bar").trim();
        if (tv) base = tv.replace(/^["']|["']$/g, "");
      } catch (e) {
      }
      var txt = S.clock ? base + " · " + pad(d.getHours()) + ":" + pad(d.getMinutes()) : base;
      R.style.setProperty("--wx-cap", '"' + txt.replace(/"/g, "") + '"');
    }
    tick();
    timers.push(setInterval(tick, 1e4));
    function imp(node, props) {
      for (var p in props) node.style.setProperty(p, props[p], "important");
    }
    style.textContent += '@keyframes wxFall{0%{transform:translate3d(0,-30px,0);opacity:0}10%{opacity:.85}88%{opacity:.35}100%{transform:translate3d(0,var(--wx-h,900px),0);opacity:0}}@keyframes wxFallT{0%{transform:translate3d(0,-30px,0) rotate(5deg);opacity:0}10%{opacity:.8}88%{opacity:.3}100%{transform:translate3d(var(--wx-dx,-80px),var(--wx-h,900px),0) rotate(5deg);opacity:0}}#wx-rain i{position:absolute;top:0;display:block;animation-timing-function:linear;animation-iteration-count:infinite;will-change:transform,opacity;backface-visibility:hidden}#wx-rain i.d{width:5px;height:8px;border-radius:50% 50% 50% 50%/68% 68% 32% 32%;background:rgb(var(--wx-rc,150,150,150))}#wx-rain i.t{width:1.2px;height:22px;border-radius:1px;background:linear-gradient(to bottom,rgba(var(--wx-rc,150,150,150),0),rgb(var(--wx-rc,150,150,150)));transform-origin:50% 100%}html[data-wx-q] body #chat .mes .mes_text:not(#_x) q:not(#_y):not(#_w):not(#_v){background:var(--wx-q) !important;box-shadow:none !important}@keyframes wxRip{0%{transform:scale(.12);opacity:0}12%{opacity:.85}100%{transform:scale(1.25);opacity:0}}#wx-rain b{position:absolute;display:block;width:46px;height:16px;margin:-8px 0 0 -23px;border-radius:50%;border:1px solid rgba(var(--wx-rc,150,150,150),.7);box-sizing:border-box;opacity:0;pointer-events:none;animation:wxRip 1.8s ease-out forwards}#wx-rain b::after{content:"";position:absolute;left:22%;top:22%;right:22%;bottom:22%;border-radius:50%;border:1px solid rgba(var(--wx-rc,150,150,150),.5)}#wx-rain.off i{animation-play-state:paused}';
    var rain = D.createElement("div");
    rain.id = "wx-rain";
    D.body.appendChild(rain);
    imp(rain, { position: "fixed", left: "0", top: "0", overflow: "hidden", "z-index": "9000", "pointer-events": "none", margin: "0", padding: "0", border: "0", display: "block" });
    rain.style.opacity = "0";
    rain.style.transition = "opacity .6s ease";
    rain.classList.add("off");
    var RW = 0, RH = 0, drops = [], wantRain = false, pauseT = 0;
    function applySpeed() {
      var sp = S.speed || 0.6;
      try {
        rain.getAnimations({ subtree: true }).forEach(function(a) {
          a.playbackRate = sp;
        });
      } catch (e) {
        drops.forEach(function(d) {
          d.e.style.animationDuration = d.du / sp + "s";
        });
      }
    }
    var PAL = { gray: "150,150,150", blue: "140,185,235", sky: "150,205,225", mint: "140,208,185", lilac: "185,165,230", pink: "238,165,190", peach: "240,185,150", butter: "232,205,125" };
    var PALN = [["gray", "灰"], ["blue", "水藍"], ["sky", "淡青"], ["mint", "薄荷"], ["lilac", "藕紫"], ["pink", "櫻粉"], ["peach", "蜜桃"], ["butter", "奶黃"]];
    var QH = [["pink", "#eea5be"], ["peach", "#f0b996"], ["butter", "#e8cd7d"], ["mint", "#8cd0b9"], ["sky", "#96cde1"], ["blue", "#8cb9eb"], ["lilac", "#b9a5e6"], ["gray", "#969696"]];
    function normHex(v) {
      v = String(v || "").trim().toLowerCase();
      if (v.charAt(0) !== "#") v = "#" + v;
      if (/^#[0-9a-f]{3}$/.test(v)) v = "#" + v.charAt(1) + v.charAt(1) + v.charAt(2) + v.charAt(2) + v.charAt(3) + v.charAt(3);
      return /^#[0-9a-f]{6}$/.test(v) ? v : null;
    }
    function qHex() {
      var c = S.qcolor;
      for (var i = 0; i < QH.length; i++) if (QH[i][0] === c) return QH[i][1];
      return normHex(c);
    }
    function applyQ() {
      var c = S.qcolor;
      if (c === "none") {
        R.setAttribute("data-wx-q", "1");
        R.style.setProperty("--wx-q", "rgba(0,0,0,0)");
        return;
      }
      var h = qHex();
      if (!h) {
        R.removeAttribute("data-wx-q");
        R.style.removeProperty("--wx-q");
        return;
      }
      var r = parseInt(h.substr(1, 2), 16), g = parseInt(h.substr(3, 2), 16), b = parseInt(h.substr(5, 2), 16);
      R.setAttribute("data-wx-q", "1");
      R.style.setProperty("--wx-q", "rgba(" + r + "," + g + "," + b + "," + (S.qa || 0.35) + ")");
    }
    function applyRainColor() {
      var c = PAL[S.color] || PAL.gray;
      if (S.color === "gray" && S.night) c = "120,120,120";
      rain.style.setProperty("--wx-rc", c);
    }
    function spawnRipple() {
      if (!S.ripple || !wantRain || !RW || D.hidden) return;
      if (rain.querySelectorAll("b").length > 14) return;
      var b = D.createElement("b"), sz = 30 + Math.random() * 40;
      b.style.width = sz + "px";
      b.style.height = sz * 0.36 + "px";
      b.style.marginLeft = -sz / 2 + "px";
      b.style.marginTop = -sz * 0.18 + "px";
      b.style.left = Math.random() * (RW - 20) + 10 + "px";
      b.style.top = RH * (0.3 + Math.random() * 0.65) + "px";
      b.style.animationDuration = Math.min(4, 1.8 / Math.max(0.2, S.speed || 0.6) * 0.6) + "s";
      b.addEventListener("animationend", function() {
        if (b.parentNode) b.parentNode.removeChild(b);
      });
      rain.appendChild(b);
    }
    timers.push(setInterval(function() {
      var p = Math.min(0.9, 0.3 * (0.6 + 0.5 * S.density) * ((S.speed || 0.6) / 0.6));
      if (Math.random() < p) spawnRipple();
    }, 220));
    function buildRain() {
      applyRainColor();
      applyQ();
      RW = P.innerWidth;
      RH = P.innerHeight;
      imp(rain, { width: RW + "px", height: RH + "px" });
      rain.innerHTML = "";
      drops = [];
      var threads = S.style === "threads";
      var base = threads ? [14, 26, 44] : [9, 18, 32];
      var n = base[S.density] || base[1];
      var dmin = threads ? 1.1 : 2.6, dmax = threads ? 2 : 4.2;
      for (var i = 0; i < n; i++) {
        var e = D.createElement("i"), du = dmin + Math.random() * (dmax - dmin);
        e.className = threads ? "t" : "d";
        e.style.left = Math.random() * (RW + 40) - 20 + "px";
        e.style.setProperty("--wx-h", Math.round(RH * 1.12 + 30) + "px");
        e.style.setProperty("--wx-dx", Math.round(-RH * 0.1) + "px");
        e.style.animationName = threads ? "wxFallT" : "wxFall";
        e.style.animationDuration = du + "s";
        e.style.animationDelay = -Math.random() * du + "s";
        rain.appendChild(e);
        drops.push({ e, du });
      }
      applySpeed();
      syncRain();
    }
    function rainInfo() {
      try {
        var an = rain.getAnimations({ subtree: true }), r = rain.getBoundingClientRect();
        return an.length + "anim " + (an[0] ? an[0].playState + " x" + an[0].playbackRate : "-") + " " + Math.round(r.width) + "x" + Math.round(r.height) + "@" + Math.round(r.left) + "," + Math.round(r.top);
      } catch (e) {
        return "noWAAPI";
      }
    }
    function isGenerating() {
      if (D.body.getAttribute("data-generating") === "true") return true;
      var stop = D.getElementById("mes_stop");
      if (stop) {
        var cs = P.getComputedStyle(stop);
        if (cs.display !== "none" && cs.visibility !== "hidden") return true;
      }
      return false;
    }
    var cardOpen = false;
    function syncRain() {
      R.setAttribute("data-wx-rain", S.motion && S.rain !== "off" ? "1" : "0");
      var want = false;
      if (S.motion && S.rain !== "off") {
        if (S.rain === "always") want = true;
        else if (isGenerating() || cardOpen) want = true;
      }
      if (want === wantRain && P.innerWidth === RW) return;
      wantRain = want;
      rain.style.opacity = want ? "1" : "0";
      clearTimeout(pauseT);
      if (want) rain.classList.remove("off");
      else pauseT = setTimeout(function() {
        if (!wantRain) rain.classList.add("off");
      }, 700);
    }
    buildRain();
    timers.push(setInterval(syncRain, 500));
    var bgEl = el("div", "wx-bg");
    D.body.appendChild(bgEl);
    imp(bgEl, { position: "fixed", left: "0", top: "0", "z-index": "-1", "pointer-events": "none", margin: "0", padding: "0", border: "0", "background-size": "cover", "background-position": "center", "background-repeat": "no-repeat", transform: "scale(1.12)", "background-color": "#eceef2" });
    var bgState = "none";
    function sizeBg() {
      imp(bgEl, { width: P.innerWidth + "px", height: P.innerHeight + "px" });
    }
    function readBg() {
      var c = D.getElementById("bg_custom"), b = D.getElementById("bg1"), v = "";
      [c, b].forEach(function(n) {
        if (!v && n && n.style && n.style.backgroundImage && n.style.backgroundImage !== "none") v = n.style.backgroundImage;
      });
      return v;
    }
    function syncBg() {
      if (S.glass === "off") return;
      var v = readBg();
      bgState = v ? "img" : "none";
      if (v) bgEl.style.setProperty("background-image", v, "important");
      else bgEl.style.setProperty("background-image", "linear-gradient(160deg,#f6f6f8,#e4e6ec)", "important");
    }
    function progColors() {
      var g = S.glass !== "off";
      if (typeof prog === "undefined" || !prog || !progFill) return;
      imp(prog, { background: g ? "rgba(255,255,255,.55)" : "#ececec" });
      imp(progFill, { background: g ? "rgba(70,74,90,.5)" : "#111" });
    }
    function applyGlassVars() {
      var st = R.style;
      if (S.glass === "off") {
        ["--wx-veil", "--wx-gt", "--wx-gp", "--wx-gd", "--wx-gi", "--wx-bgf", "--wx-mo"].forEach(function(k2) {
          st.removeProperty(k2);
        });
        return;
      }
      var t = Number(S.glt), sc = S.glass === "liquid" ? 0.7 : 1, vA = 0.62 * (1 - t) * sc;
      st.setProperty("--wx-veil", (S.night ? "rgba(0,0,0," : "rgba(255,255,255,") + vA.toFixed(3) + ")");
      st.setProperty("--wx-gt", "rgba(255,255,255," + ((0.8 * (1 - t) + 0.06) * sc).toFixed(3) + ")");
      st.setProperty("--wx-gp", "rgba(255,255,255," + Math.min(0.95, (0.9 * (1 - t) + 0.18) * sc + (S.glass === "liquid" ? 0.1 : 0)).toFixed(3) + ")");
      var gtv = (0.8 * (1 - t) + 0.06) * sc;
      st.setProperty("--wx-gd", "rgba(255,255,255," + Math.min(0.97, 0.98 - 0.1 * t - (S.glass === "liquid" ? 0.03 : 0)).toFixed(3) + ")");
      st.setProperty("--wx-gi", "rgba(255,255,255," + Math.min(0.9, gtv + 0.12).toFixed(3) + ")");
      st.setProperty("--wx-bgf", "blur(" + Math.round(S.glb) + "px) saturate(" + (S.glass === "liquid" ? 1.35 : 1.1) + ")");
      st.setProperty("--wx-mo", (0.97 - 0.25 * t).toFixed(2));
    }
    function applyGlass() {
      if (S.glass === "off") R.removeAttribute("data-wx-glass");
      else R.setAttribute("data-wx-glass", S.glass);
      sizeBg();
      syncBg();
      progColors();
      applyGlassVars();
    }
    P.addEventListener("resize", sizeBg);
    timers.push(setInterval(syncBg, 1500));
    var prog = el("div", "wx-progress", "<b></b>");
    D.body.appendChild(prog);
    var progFill = prog.firstChild;
    imp(prog, { position: "fixed", "z-index": "9001", height: "2px", "border-radius": "2px", background: "#ececec", "pointer-events": "none", display: "block", margin: "0", padding: "0" });
    prog.style.opacity = "0";
    prog.style.transition = "opacity .3s ease";
    imp(progFill, { display: "block", height: "2px", "border-radius": "2px", background: "#111", margin: "0", padding: "0" });
    progFill.style.width = "0%";
    progFill.style.transition = "width .15s linear";
    function holder() {
      return D.getElementById("top-settings-holder");
    }
    function tuPx() {
      return Math.min(1913e-6 * P.innerWidth, 0.95);
    }
    function placeProg() {
      var h = holder();
      if (!h) return;
      var r = h.getBoundingClientRect();
      var pad2 = 25 * tuPx();
      prog.style.setProperty("left", r.left + pad2 + "px", "important");
      prog.style.setProperty("width", r.width - pad2 * 2 + "px", "important");
      prog.style.setProperty("top", r.bottom - 1 + "px", "important");
    }
    function updProg() {
      var c = D.getElementById("chat");
      if (!c) return;
      var max = c.scrollHeight - c.clientHeight;
      var f = max > 0 ? Math.max(0, Math.min(1, c.scrollTop / max)) : 0;
      progFill.style.width = f * 100 + "%";
      var h = holder();
      var drawerOpen = h && h.querySelector(".openIcon");
      prog.style.opacity = S.progress && !drawerOpen ? "1" : "0";
      placeProg();
    }
    var chatEl = D.getElementById("chat");
    if (chatEl) chatEl.addEventListener("scroll", updProg, { passive: true });
    P.addEventListener("resize", updProg);
    P.addEventListener("resize", buildRain);
    timers.push(setInterval(updProg, 700));
    updProg();
    var back = el("div", "wx-back");
    D.body.appendChild(back);
    var card = el("div", "wx-card");
    D.body.appendChild(card);
    function seg(id, opts, cur) {
      var h = '<div class="seg" data-k="' + id + '">';
      for (var i = 0; i < opts.length; i++) h += '<span data-v="' + opts[i][0] + '"' + (String(opts[i][0]) === String(cur) ? ' class="on"' : "") + ">" + opts[i][1] + "</span>";
      return h + "</div>";
    }
    function swatches(cur) {
      var h = '<div class="pal" data-k="color">';
      for (var i = 0; i < PALN.length; i++) h += '<span data-v="' + PALN[i][0] + '" title="' + PALN[i][1] + '" class="' + (PALN[i][0] === cur ? "on" : "") + '" style="background:rgb(' + PAL[PALN[i][0]] + ')"></span>';
      return h + "</div>";
    }
    function qswatches(cur) {
      var ch = qHex(), h = '<div class="pal q" data-k="qcolor">';
      h += '<span data-v="default" title="預設" class="' + (cur === "default" ? "on" : "") + '" style="background:#ececec"></span>';
      h += '<span data-v="none" title="無" class="' + (cur === "none" ? "on" : "") + '" style="background:#fff;box-shadow:inset 0 0 0 1px #ddd"><b style="position:absolute;left:3px;right:3px;top:50%;height:1px;background:#bbb;transform:rotate(-45deg)"></b></span>';
      for (var i = 0; i < QH.length; i++) h += '<span data-v="' + QH[i][1] + '" title="' + QH[i][0] + '" class="' + (ch === QH[i][1] && cur !== "none" ? "on" : "") + '" style="background:' + QH[i][1] + '"></span>';
      return h + "</div>";
    }
    function sw(id, on) {
      return '<div class="sw' + (on ? " on" : "") + '" data-k="' + id + '"></div>';
    }
    function row(first, cls, cn, en, ctrl) {
      return '<div class="row' + (first ? " first" : "") + (cls ? " " + cls : "") + '" data-row="' + cn + '"><div class="l"><b>' + cn + "</b><small>" + en + "</small></div>" + ctrl + "</div>";
    }
    var FMT = { speed: function(v) {
      return v.toFixed(2) + "x";
    }, glt: function(v) {
      return Math.round(v * 100) + "%";
    }, glb: function(v) {
      return Math.round(v) + "px";
    }, qa: function(v) {
      return Math.round(v * 100) + "%";
    } };
    function slider(id, min, max, step, val) {
      var f = (val - min) / (max - min) * 100;
      return '<div style="display:flex;align-items:center;gap:10px"><div class="sl" data-k="' + id + '" data-min="' + min + '" data-max="' + max + '" data-step="' + step + '"><i class="tr"></i><i class="fl" style="width:' + f + '%"></i><i class="th" style="left:' + f + '%"></i></div><span class="spv" data-v="' + id + '">' + FMT[id](Number(val)) + "</span></div>";
    }
    var TAB = "rain";
    var TABS = [
      ["look", "LOOK", '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'],
      ["rain", "RAIN", '<path d="M12 3.5c3.5 4 6 6.8 6 10a6 6 0 0 1-12 0c0-3.2 2.5-6 6-10z"/>'],
      ["glass", "GLASS", '<path d="M12 4l8 4-8 4-8-4 8-4z"/><path d="M4 12l8 4 8-4"/><path d="M4 16l8 4 8-4"/>'],
      ["more", "MORE", '<path d="M5 8h9M18 8h1M5 16h1M10 16h9"/><circle cx="16" cy="8" r="2"/><circle cx="8" cy="16" r="2"/>']
    ];
    var dock = el("div", "wx-dock");
    D.body.appendChild(dock);
    cleanups.push(function() {
      if (dock.parentNode) dock.parentNode.removeChild(dock);
    });
    dock.innerHTML = TABS.map(function(t) {
      return '<span class="db" data-t="' + t[0] + '"><svg viewBox="0 0 24 24">' + t[2] + "</svg></span>";
    }).join("");
    function updDock() {
      var on = card.classList.contains("on");
      [].forEach.call(dock.querySelectorAll(".db"), function(b) {
        b.classList.toggle("on", on && b.getAttribute("data-t") === TAB);
      });
    }
    function posCard() {
      var d = dock.getBoundingClientRect();
      card.style.top = d.bottom + 12 + "px";
      var mh = Math.max(160, P.innerHeight - d.bottom - 30);
      card.style.maxHeight = mh + "px";
      card.style.overflowY = card.scrollHeight > mh ? "auto" : "visible";
      var b = dock.querySelector('.db[data-t="' + TAB + '"]'), cr = card.getBoundingClientRect();
      var ar = card.querySelector(".ar");
      if (b && ar) {
        var br = b.getBoundingClientRect();
        ar.style.left = br.left + br.width / 2 - cr.left - 1 + "px";
      }
    }
    function renderCard() {
      var off = S.rain === "off" || !S.motion, h = "", t = TAB, sub = "";
      if (t === "look") {
        h = row(true, "", "日夜模式", "DAY / NIGHT", seg("night", [["0", "白天"], ["1", "夜晚"]], S.night ? "1" : "0")) + row(false, "", "引號底色", "QUOTE", qswatches(S.qcolor)) + row(false, "", "自訂顏色", "CUSTOM", '<div style="display:flex;gap:8px;align-items:center"><input type="color" class="qc" value="' + (qHex() || "#eea5be") + '"><input type="text" class="qh" value="' + (qHex() || "") + '" placeholder="#EEA5BE" maxlength="7" spellcheck="false" autocapitalize="off" autocorrect="off"></div>') + row(false, S.qcolor === "default" || S.qcolor === "none" ? "dim" : "", "底色濃淡", "OPACITY", slider("qa", 0.1, 1, 0.05, S.qa));
      } else if (t === "rain") {
        sub = S.speed.toFixed(2) + "x";
        h = row(true, S.motion ? "" : "dim", "下雨", "RAIN", seg("rain", [["off", "關"], ["gen", "生成時"], ["always", "常駐"]], S.rain)) + row(false, off ? "dim" : "", "雨的樣子", "STYLE", seg("style", [["drops", "小雨滴"], ["threads", "細雨絲"]], S.style)) + row(false, off ? "dim" : "", "雨滴顏色", "COLOR", swatches(S.color)) + row(false, off ? "dim" : "", "落地漣漪", "RIPPLE", sw("ripple", S.ripple)) + row(false, off ? "dim" : "", "雨的速度", "SPEED", slider("speed", 0.2, 1.6, 0.05, S.speed)) + row(false, off ? "dim" : "", "雨的疏密", "DENSITY", seg("density", [["0", "更疏"], ["1", "適中"], ["2", "更密"]], S.density));
      } else if (t === "glass") {
        sub = S.glass === "off" ? "OFF" : S.glass.toUpperCase();
        h = row(true, "", "玻璃質感", "GLASS", seg("glass", [["off", "關"], ["frost", "毛玻璃"], ["liquid", "液態"]], S.glass)) + row(false, S.glass === "off" ? "dim" : "", "玻璃透明度", "TRANSPARENCY", slider("glt", 0, 1, 0.05, S.glt)) + row(false, S.glass === "off" ? "dim" : "", "背景模糊", "BLUR", slider("glb", 0, 30, 1, S.glb));
      } else {
        h = row(true, "", "閱讀進度線", "PROGRESS LINE", sw("progress", S.progress)) + row(false, "", "頂欄時間", "CLOCK", sw("clock", S.clock)) + row(false, "", "全部動畫", "MOTION", sw("motion", S.motion)) + row(false, "", "夜晚時插件保持原色", "KEEP PLUGINS", sw("keepPlug", S.keepPlug)) + '<div class="mono" style="padding:8px 0 6px;border-top:1px dotted #e8e8e8;word-break:break-all;line-height:1.6">RAIN ' + (wantRain ? "ON" : "IDLE") + " · " + drops.length + " · " + RW + "x" + RH + " · G:" + S.glass + "/" + bgState + " · " + rainInfo() + "</div>";
      }
      card.innerHTML = '<i class="ar"></i><div class="hd"><span class="mono">' + t.toUpperCase() + '</span><span class="mono">' + sub + "</span></div>" + h;
      posCard();
      updDock();
    }
    function openCard() {
      var h = holder();
      var r = h ? h.getBoundingClientRect() : { bottom: 70 };
      dock.style.top = r.bottom + 8 + "px";
      cardOpen = true;
      openedAt = Date.now();
      syncRain();
      back.classList.add("on");
      dock.classList.add("on");
      renderCard();
      card.classList.add("on");
      updDock();
      posCard();
    }
    function closeCard() {
      cardOpen = false;
      back.classList.remove("on");
      card.classList.remove("on");
      dock.classList.remove("on");
      updDock();
      syncRain();
    }
    dock.addEventListener("click", function(e) {
      var b = e.target.closest ? e.target.closest(".db") : null;
      if (!b) return;
      var t = b.getAttribute("data-t");
      if (TAB === t && card.classList.contains("on")) {
        card.classList.remove("on");
        updDock();
        return;
      }
      TAB = t;
      renderCard();
      card.classList.add("on");
      updDock();
      posCard();
    });
    var openedAt = 0;
    function backClose(e) {
      if (Date.now() - openedAt < 600) return;
      if (e && e.cancelable && e.type === "touchend") {
        try {
          e.preventDefault();
        } catch (x) {
        }
      }
      closeCard();
    }
    back.addEventListener("click", backClose);
    back.addEventListener("pointerup", backClose);
    back.addEventListener("touchend", backClose);
    var onKey = function(e) {
      if (e.key === "Escape") closeCard();
    };
    D.addEventListener("keydown", onKey);
    cleanups.push(function() {
      D.removeEventListener("keydown", onKey);
    });
    card.addEventListener("input", function(e) {
      var t = e.target;
      if (!t || !t.classList) return;
      if (t.classList.contains("qc")) {
        S.qcolor = t.value;
        applyQ();
        var qh = card.querySelector(".qh");
        if (qh) qh.value = t.value;
        save();
        [].forEach.call(card.querySelectorAll(".pal.q span"), function(x) {
          x.classList.remove("on");
        });
        var d = card.querySelector(".row.dim");
        [].forEach.call(card.querySelectorAll(".row"), function(r) {
          if (r.getAttribute("data-row") === "底色濃淡") r.classList.remove("dim");
        });
      }
    });
    card.addEventListener("change", function(e) {
      var t = e.target;
      if (!t || !t.classList || !t.classList.contains("qh")) return;
      var h = normHex(t.value);
      if (h) {
        S.qcolor = h;
        applyQ();
        save();
        renderCard();
      } else {
        t.value = qHex() || "";
      }
    });
    var dragSl = null;
    function slVal(sl, x) {
      var r = sl.getBoundingClientRect(), min = +sl.getAttribute("data-min"), max = +sl.getAttribute("data-max"), st = +sl.getAttribute("data-step");
      var f = Math.max(0, Math.min(1, (x - r.left) / r.width)), v = Math.round((min + f * (max - min)) / st) * st;
      return Math.max(min, Math.min(max, v));
    }
    function slSet(sl, v) {
      var k2 = sl.getAttribute("data-k"), min = +sl.getAttribute("data-min"), max = +sl.getAttribute("data-max"), f = (v - min) / (max - min) * 100;
      sl.querySelector(".fl").style.width = f + "%";
      sl.querySelector(".th").style.left = f + "%";
      var lab = card.querySelector('.spv[data-v="' + k2 + '"]');
      if (lab) lab.textContent = FMT[k2](v);
      S[k2] = v;
      if (k2 === "speed") applySpeed();
      else if (k2 === "qa") applyQ();
      else applyGlassVars();
    }
    card.addEventListener("pointerdown", function(e) {
      var sl = e.target.closest ? e.target.closest(".sl") : null;
      if (!sl) return;
      dragSl = sl;
      try {
        sl.setPointerCapture(e.pointerId);
      } catch (x) {
      }
      e.preventDefault();
      slSet(sl, slVal(sl, e.clientX));
    });
    card.addEventListener("pointermove", function(e) {
      if (dragSl) {
        e.preventDefault();
        slSet(dragSl, slVal(dragSl, e.clientX));
      }
    });
    var endDrag = function() {
      if (dragSl) {
        dragSl = null;
        save();
      }
    };
    card.addEventListener("pointerup", endDrag);
    card.addEventListener("pointercancel", endDrag);
    card.addEventListener("click", function(e) {
      var t = e.target;
      if (t.closest && t.closest(".x")) {
        closeCard();
        return;
      }
      if (t.closest && t.closest(".qc, .qh")) return;
      var pc = t.closest ? t.closest(".pal span") : null;
      if (pc) {
        var pk = pc.parentNode.getAttribute("data-k");
        S[pk] = pc.getAttribute("data-v");
        if (pk === "qcolor") applyQ();
        else applyRainColor();
        save();
        renderCard();
        return;
      }
      var s = t.closest ? t.closest(".seg span") : null;
      if (s) {
        var k2 = s.parentNode.getAttribute("data-k"), v = s.getAttribute("data-v");
        if (k2 === "night") {
          S.night = v === "1";
          applyNight();
        } else if (k2 === "glass") {
          S.glass = v;
          applyGlass();
        } else if (k2 === "rain") {
          S.rain = v;
          syncRain();
        } else if (k2 === "style") {
          S.style = v;
          buildRain();
        } else if (k2 === "density") {
          S.density = parseInt(v, 10);
          buildRain();
        }
        save();
        renderCard();
        return;
      }
      var w = t.closest ? t.closest(".sw") : null;
      if (w) {
        var kk = w.getAttribute("data-k");
        S[kk] = !S[kk];
        if (kk === "motion") {
          applyMotion();
          syncRain();
        }
        if (kk === "clock") tick();
        if (kk === "progress") updProg();
        if (kk === "keepPlug") {
          if (S.keepPlug) scanKeep();
          else clearKeep();
        }
        save();
        renderCard();
      }
    });
    var downX = 0, downY = 0, lastTap = 0;
    function pt(e) {
      var t = e.changedTouches && e.changedTouches[0] || e.touches && e.touches[0];
      return t ? { x: t.clientX, y: t.clientY } : { x: e.clientX, y: e.clientY };
    }
    function onDown(e) {
      var p = pt(e);
      downX = p.x;
      downY = p.y;
    }
    function onUp(e) {
      var now = Date.now();
      if (now - lastTap < 450) return;
      var h = holder();
      if (!h || e.target !== h) return;
      var p = pt(e);
      if (e.type !== "click" && (Math.abs(p.x - downX) > 10 || Math.abs(p.y - downY) > 10)) return;
      if (cardOpen) {
        lastTap = now;
        closeCard();
        return;
      }
      if (h.querySelector(".openIcon")) return;
      var r = h.getBoundingClientRect(), tu = tuPx();
      var y = p.y - r.top;
      if (y < 6 * tu || y > 38 * tu) return;
      lastTap = now;
      if (e.cancelable && e.type !== "pointerup") {
        try {
          e.preventDefault();
        } catch (x) {
        }
      }
      var W = r.width - 50 * tu;
      var moonX = r.left + 25 * tu + 328.5 / 473 * W;
      if (Math.abs(p.x - moonX) < 18 * tu) {
        S.night = !S.night;
        applyNight();
        save();
        if (cardOpen) renderCard();
      } else openCard();
    }
    function bindHolder() {
      var h = holder();
      if (!h) return false;
      h.style.cursor = "pointer";
      var EV = [["pointerdown", onDown], ["pointerup", onUp], ["touchstart", onDown], ["touchend", onUp], ["click", onUp]];
      EV.forEach(function(x) {
        h.addEventListener(x[0], x[1]);
      });
      cleanups.push(function() {
        EV.forEach(function(x) {
          h.removeEventListener(x[0], x[1]);
        });
        h.style.cursor = "";
      });
      return true;
    }
    if (!bindHolder()) {
      var tr = setInterval(function() {
        if (bindHolder()) clearInterval(tr);
      }, 800);
      timers.push(tr);
    }
    applyNight();
    applyMotion();
    applyGlass();
    syncRain();
    var me = P.__wx = {
      destroy: function() {
        try {
          if (wd) P.clearInterval(wd);
          window.removeEventListener("pagehide", selfDestruct);
          window.removeEventListener("unload", selfDestruct);
        } catch (e) {
        }
        try {
          unheal();
        } catch (e) {
        }
        timers.forEach(clearInterval);
        cleanups.forEach(function(f) {
          try {
            f();
          } catch (e) {
          }
        });
        [rain, bgEl, prog, back, card, dock, style].forEach(function(n) {
          if (n && n.parentNode) n.parentNode.removeChild(n);
        });
        if (chatEl) chatEl.removeEventListener("scroll", updProg);
        P.removeEventListener("resize", updProg);
        P.removeEventListener("resize", buildRain);
        P.removeEventListener("resize", sizeBg);
        R.removeAttribute("data-wx-glass");
        ["--wx-veil", "--wx-gt", "--wx-gp", "--wx-gd", "--wx-gi", "--wx-bgf", "--wx-mo"].forEach(function(k2) {
          R.style.removeProperty(k2);
        });
        R.removeAttribute("data-wx-q");
        R.style.removeProperty("--wx-q");
        R.style.removeProperty("--wx-cap");
        R.removeAttribute("data-wx-night");
        R.removeAttribute("data-wx-rain");
        R.removeAttribute("data-wx-motion");
        [].forEach.call(D.querySelectorAll("#wx-rain,#wx-bg,#wx-progress,#wx-back,#wx-card,#wx-dock,#wx-style"), function(n) {
          if (n.parentNode) n.parentNode.removeChild(n);
        });
        try {
          clearKeep();
        } catch (e) {
        }
      }
    };
    var wd = null;
    function selfDestruct() {
      if (P.__wx === me) {
        try {
          me.destroy();
        } catch (e) {
        }
        P.__wx = null;
      }
    }
    try {
      window.addEventListener("pagehide", selfDestruct);
      window.addEventListener("unload", selfDestruct);
    } catch (e) {
    }
    if (false) {
      wd = P.setInterval(function() {
        var fe = null;
        try {
          fe = window.frameElement;
        } catch (e) {
        }
        if (!fe || !D.contains(fe)) {
          P.clearInterval(wd);
          selfDestruct();
        }
      }, 800);
    }
  })();
}
