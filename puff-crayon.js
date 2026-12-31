/* =========================================================================
   Crayon look — scenes, coloring sheets, stickers and the tab bar.
   Rules live in docs/design/crayon-style.md. This file only draws: every
   count, timer and save still belongs to app.js, reached through PuffApp.
   ========================================================================= */
(function () {
  "use strict";

  const STROKES = 33;
  const IMG = (n) => `assets/crayon/${n}.webp`;
  const DAY_ART_KEY = "puff-day-art-v1";
  const $ = (s, r = document) => r.querySelector(s);
  const app = () => window.PuffApp;
  const lang = () => (app()?.getLocale?.() === "zh" ? "zh" : "en");
  const still = () => !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  const COPY = {
    en: {
      emptyLine: "What do you want to hear today?",
      repetition: "Repetition", repSub: "33 strokes, 10 min", again: "Color it again",
      visualize: "Visualize", writeFirst: "Write your first line",
      hint0: "Tap Puff to\ncolor a stroke", hintN: (n) => `${n} of ${STROKES}\nstrokes today`, hintAll: "All colored in\nfor today",
      openLine: "Change today’s line",
      of: `of ${STROKES} strokes`, extra: "strokes, all colored in", left: "left",
      p0: "Say it, then tap the page", p1: "One line, one stroke", p2: "Look, it’s getting light", p3: "Almost there", p4: "All colored in. Stay if you like",
      v0: "Close your eyes and be there", sheet: (n) => `Coloring page, ${n} of ${STROKES} strokes`,
      leave: "Leave practice", done: "All\ncolored in", donePart: "Nicely\ncolored", doneVis: "You were\nalready there", doneSub: "Is this how many times you said it?",
      daysTitle: (n) => (n === 1 ? "1 day\ncolored in" : `${n} days\ncolored in`), daysZero: "Your first day\nis still blank",
      journaled: "Circled means you journaled", days: "Days", settings: "Settings",
      said: (n) => (n === 1 ? "Said 1 time" : `Said ${n} times`), visualized: "Visualized", wrote: "You wrote in your journal", blankDay: "This one stayed blank", todayBlank: "Today is still blank", future: "Not here yet",
      practice: "Practice this today", use: "Use today", using: "Today’s line", nowToday: "That’s today’s line now",
      ask: "The sky on my walk home…", askLabel: "Write one good thing from today",
    },
    zh: {
      emptyLine: "今天想听见哪句话？",
      repetition: "机械 A", repSub: "33 笔，10 分钟", again: "再涂一遍",
      visualize: "视觉化", writeFirst: "写下第一句",
      hint0: "点一下棉棉\n涂上一笔", hintN: (n) => `今天涂了 ${n} 笔\n一共 ${STROKES} 笔`, hintAll: "今天的画\n涂满啦",
      openLine: "换一句今天的话",
      of: `/ ${STROKES} 笔`, extra: "笔，已经涂满", left: "剩余",
      p0: "说一遍，点一下画纸", p1: "每说一遍，就涂一笔", p2: "看，天慢慢亮了", p3: "快涂满了", p4: "涂满啦，想待多久都可以",
      v0: "闭上眼睛，你已经在那里了", sheet: (n) => `涂色画，${STROKES} 笔中的第 ${n} 笔`,
      leave: "离开练习", done: "全部\n涂满了", donePart: "涂得\n真好看", doneVis: "你已经\n去过那里了", doneSub: "这是你说过的次数吗？",
      daysTitle: (n) => `涂满了\n${n} 天`, daysZero: "第一天\n还是空白的",
      journaled: "画圈的日子写过日记", days: "足迹", settings: "设置",
      said: (n) => `说了 ${n} 遍`, visualized: "做了视觉化", wrote: "写了日记", blankDay: "这一天留白", todayBlank: "今天还是空白的", future: "还没到这一天",
      practice: "今天就练这句", use: "今天用", using: "今天的句子", nowToday: "已经换成今天的句子",
      ask: "回家路上的天空……", askLabel: "写一件今天的好事",
    },
  };
  const c = (k, ...a) => { const v = COPY[lang()][k]; return typeof v === "function" ? v(...a) : v; };
  const br = (s) => esc(s).replace(/\n/g, "<br>");

  const ICON = {
    left: "M14.5 5.5 8 12l6.5 6.5", close: "M6.5 6.5l11 11M17.5 6.5l-11 11",
    settings: "M4.5 8.5h8.5M18 8.5h1.5M4.5 15.500H6M11 15.500h8.500M15.5 6a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5M8.5 13a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5",
    crayon: "M5 19l1.2-4.800L16.5 4a2 2 0 0 1 2.8 0l.7.700a2 2 0 0 1 0 2.800L9.8 17.800zM14.5 6l3.5 3.500M6.2 14.200l3.6 3.6",
    eye: "M3.5 12.500C6 8.5 9 6.5 12 6.500s6 2 8.5 6M12 6.500V4M6.8 8.2 5.4 6.300M17.2 8.200l1.4-1.900M4.5 16.500c2.2 1.5 4.7 2.2 7.5 2.200s5.3-.7 7.5-2.2",
  };
  const icon = (d) => `<svg class="cr-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"></path></svg>`;

  /* ---------- which drawing belongs to a line ---------- */
  const PAPER = { flower: "#FFC1D6", door: "#FFD94F", heart: "#FFB3A8", moon: "#C3AEF5", orange: "#FFC08A", path: "#BFE3A8", rainbow: "#A6D2FF", sea: "#A6D2FF" };
  const RULES = [
    [/sleep|calm|rest|peace|quiet|breath|relax|睡|安静|平静|放松|安心/i, "moon"],
    [/health|body|strong|energy|light on|heal|健康|身体|有力|轻盈/i, "orange"],
    [/enough|worth|proud|beautiful|confiden|myself|足够|值得|自信|自己|美/i, "flower"],
    [/\bway\b|path|going|direction|future|dream|decide|方向|未来|梦想|目标/i, "path"],
    [/\bsea\b|ocean|travel|beach|海|旅行/i, "sea"],
  ];
  const TAG_ART = { money: "door", career: "door", love: "heart", relations: "rainbow" };
  const ALL_ART = ["flower", "heart", "path", "orange", "moon", "door"];
  const STICKERS = ["flower", "heart", "moon", "orange", "path", "door", "rainbow", "star", "mug", "leaf", "house", "balloon", "cake", "bird", "bell", "letter"];
  const hash = (s) => { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.codePointAt(0)) >>> 0; return h; };
  function artFor(text) {
    const s = String(text || "").trim();
    if (!s) return "flower";
    const tags = app()?.tagsFor?.(s) || [];
    if (tags.includes("love")) return "heart";
    for (const [re, art] of RULES) if (re.test(s)) return art;
    for (const id of tags) if (TAG_ART[id]) return TAG_ART[id];
    return ["rainbow", "sea", "path", "flower"][hash(s) % 4];
  }

  /* ---------- days ---------- */
  function read(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch { return fallback; } }
  const keyOf = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const today = () => keyOf(new Date());
  const state = () => app()?.getState?.() || read("affirm-pingu-data-v3", {});
  const countOn = (day) => Number(state().days?.[day]) || 0;
  const ritualOn = (day) => state().ritualDays?.[day] || {};
  const practiced = (day) => countOn(day) > 0 || !!ritualOn(day).robotic || !!ritualOn(day).visual;
  function diaryOn(day) {
    const raw = read("affirm-pingu-diary-v1", []);
    return (Array.isArray(raw) ? raw : raw.entries || []).filter((e) => e?.createdAt && keyOf(new Date(e.createdAt)) === day);
  }
  function rememberArt(art) {
    const map = read(DAY_ART_KEY, {});
    if (map[today()] === art) return;
    map[today()] = art;
    try { localStorage.setItem(DAY_ART_KEY, JSON.stringify(map)); } catch {}
  }
  // Days from before drawings were remembered get a steady pick from their date.
  const artOn = (day) => read(DAY_ART_KEY, {})[day] || ALL_ART[hash(day) % ALL_ART.length];
  const stickerOn = (day) => { const a = read(DAY_ART_KEY, {})[day]; return IMG(`st_${a ? (a === "sea" ? "bird" : a) : STICKERS[hash(day) % STICKERS.length]}`); };

  /* ---------- coloring sheet: a line drawing revealed by 33 strokes ---------- */
  const PT = Array.from({ length: STROKES + 1 }, (_, i) => {
    const s = (600 * i) / STROKES;
    return (i % 2 ? (s <= 300 ? [s, 0] : [300, s - 300]) : (s <= 300 ? [0, s] : [s - 300, 300])).map((v) => Math.round(8 + v * 0.947));
  });
  let uid = 0;
  function makeSheet(host) {
    const id = `cr-mask-${++uid}`;
    host.innerHTML = `<svg class="cr-draw" viewBox="0 0 300 300" role="img"><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="300" height="300"><g fill="none" stroke="#fff" stroke-width="26" stroke-linecap="round">${PT.slice(1).map((p, i) => `<path pathLength="1" d="M${PT[i]} L${p}"></path>`).join("")}</g></mask><image class="cr-line-art" width="300" height="300"></image><g mask="url(#${id})"><image class="cr-full-art" width="300" height="300"></image></g><g class="cr-tip"><g transform="rotate(-38)"><path d="M0,0 L20,-12 H116 V12 H20 Z" fill="#FFD23F" stroke="#17141C" stroke-width="3.5" stroke-linejoin="round"></path><path d="M44,-12 V12 M51,-12 V12 M103,-12 V12" stroke="#17141C" stroke-width="3.5"></path></g></g></svg>`;
    const svg = host.firstElementChild;
    const g = svg.querySelector("mask g");
    const segs = [...g.children];
    const tip = svg.querySelector(".cr-tip");
    let art = "", shown = -1;
    return {
      set(nextArt, n, label) {
        if (nextArt !== art) {
          art = nextArt;
          svg.querySelector(".cr-line-art").setAttribute("href", IMG(`line_${art}`));
          svg.querySelector(".cr-full-art").setAttribute("href", IMG(`art_${art}`));
        }
        svg.setAttribute("aria-label", label || c("sheet", Math.min(n, STROKES)));
        const m = Math.max(0, Math.min(STROKES, n));
        if (m === shown) return;
        shown = m;
        segs.forEach((p, i) => p.classList.toggle("on", i < m));
        // the last stroke fills any slivers the zigzag left white
        g.setAttribute("stroke-width", m >= STROKES ? "62" : "26");
        const at = PT[m];
        tip.style.transform = `translate(${at[0]}px,${at[1]}px)`;
        tip.style.opacity = m > 0 && m < STROKES ? "1" : "0";
      },
    };
  }

  /* ---------- text that always fits its box ---------- */
  function fit(el, max, min, maxHeight) {
    if (!el || !el.clientWidth) return;
    let size = max;
    el.style.fontSize = `${size}px`;
    while (size > min && (el.scrollHeight > maxHeight + 2 || el.scrollWidth > el.clientWidth + 1)) {
      size -= 2;
      el.style.fontSize = `${size}px`;
    }
  }

  /* ---------- home ---------- */
  let home = null;
  function buildHome() {
    const stage = $("#stage");
    if (!stage || home) return;
    const el = document.createElement("section");
    el.className = "cr-home";
    el.id = "cr-home";
    el.innerHTML = `
      <h1 class="cr-home-line"><button type="button" class="cr-line-btn"></button></h1>
      <div class="cr-scene">
        <div class="cr-garden cr-fd" aria-hidden="true"></div>
        <svg class="cr-rope" viewBox="0 0 390 60" preserveAspectRatio="none" aria-hidden="true"><path d="M-6,14 C90,44 250,44 396,8"></path></svg>
        <div class="cr-swing cr-yesterday" aria-hidden="true"><div class="cr-sheet"><img alt=""></div><i class="cr-peg"></i></div>
        <div class="cr-swing cr-today"><div class="cr-sheet"><div class="cr-canvas"></div></div><i class="cr-peg"></i><i class="cr-peg"></i></div>
        <p class="cr-hand cr-home-hint" aria-live="polite"></p>
      </div>
      <div class="cr-actions">
        <button type="button" class="cr-act cr-act-main cr-press"><span><b></b><small></small></span>${icon(ICON.crayon)}</button>
        <button type="button" class="cr-act cr-act-side cr-press">${icon(ICON.eye)}<b></b></button>
      </div>`;
    stage.prepend(el);
    home = { el, line: $(".cr-line-btn", el), sheet: makeSheet($(".cr-canvas", el)), yimg: $(".cr-yesterday img", el), hint: $(".cr-home-hint", el), main: $(".cr-act-main", el), side: $(".cr-act-side", el) };
    home.line.addEventListener("click", () => $("#icon-affirm")?.click());
    home.main.addEventListener("click", () => {
      if (currentLine()) app()?.startRitual?.("robotic");
      else app()?.writeLine?.("robotic");
    });
    home.side.addEventListener("click", () => app()?.startRitual?.("visual"));
  }
  const currentLine = () => String(state().roboticAffirmation || "").trim();
  function renderHome() {
    if (!home || !app()) return;
    const line = currentLine();
    const n = countOn(today());
    const text = line || c("emptyLine");
    if (home.line.textContent !== text) home.line.textContent = text;
    home.line.setAttribute("aria-label", `${text}. ${c("openLine")}`);
    home.sheet.set(artFor(line), n);
    const y = new Date(); y.setDate(y.getDate() - 1);
    const yk = keyOf(y);
    const src = IMG(`${practiced(yk) ? "art" : "line"}_${artOn(yk)}`);
    if (home.yimg.getAttribute("src") !== src) home.yimg.src = src;
    home.hint.innerHTML = br(n <= 0 ? c("hint0") : n < STROKES ? c("hintN", n) : c("hintAll"));
    $("b", home.main).textContent = !line ? c("writeFirst") : n >= STROKES ? c("again") : c("repetition");
    $("small", home.main).textContent = line ? c("repSub") : "";
    $("b", home.side).textContent = c("visualize");
    home.side.setAttribute("aria-label", c("visualize"));
    fitHome();
  }
  function fitHome() {
    if (!home || !home.el.offsetParent) return;
    const h = window.innerHeight;
    fit(home.line, h < 700 ? 48 : 62, 26, Math.max(84, h * 0.155));
  }

  /* ---------- practice: night turns into dawn while the page fills ---------- */
  let prac = null;
  function buildPractice() {
    const dock = $("#task-dock");
    if (!dock || prac) return;
    const el = document.createElement("div");
    el.className = "cr-practice";
    el.innerHTML = `
      <div class="cr-bg cr-bg-night" aria-hidden="true"></div><div class="cr-bg cr-bg-dawn" aria-hidden="true"></div><div class="cr-bg cr-bg-morning" aria-hidden="true"></div>
      <button type="button" class="cr-round cr-leave cr-press">${icon(ICON.close)}</button>
      <h1 class="cr-done-title"></h1>
      <div class="cr-paper"><div class="cr-tape" aria-hidden="true"></div><div class="cr-canvas"></div><div class="cr-caption"></div></div>
      <p class="cr-hand cr-prac-hint" aria-live="polite"></p>`;
    dock.prepend(el);
    prac = { el, sheet: makeSheet($(".cr-canvas", el)), paper: $(".cr-paper", el), cap: $(".cr-caption", el), dawn: $(".cr-bg-dawn", el), hint: $(".cr-prac-hint", el), title: $(".cr-done-title", el), leave: $(".cr-leave", el) };
    prac.leave.addEventListener("click", () => app()?.cancelRitual?.());
    // tap the page for one stroke, or hold it to keep going at a speaking pace
    let timer = 0;
    const stop = () => { clearInterval(timer); timer = 0; };
    prac.paper.tabIndex = 0;
    prac.paper.setAttribute("role", "button");
    prac.paper.addEventListener("pointerdown", (e) => {
      if (document.body.dataset.cr !== "running" || kind() !== "robotic" || (e.pointerType === "mouse" && e.button)) return;
      app()?.tap?.();
      stop();
      timer = setInterval(() => app()?.tap?.(), 1200);
    });
    ["pointerup", "pointercancel", "pointerleave"].forEach((t) => prac.paper.addEventListener(t, stop));
    window.addEventListener("blur", stop);
    prac.paper.addEventListener("contextmenu", (e) => e.preventDefault());
    prac.paper.addEventListener("keydown", (e) => {
      if (e.key !== " " && e.key !== "Enter") return;
      e.preventDefault();
      if (kind() === "robotic" && document.body.dataset.cr === "running") app()?.tap?.();
    });
    prac.stop = stop;
  }
  const kind = () => $("#ritual-bar")?.dataset.kind || "robotic";
  function paintPractice() {
    const st = document.body.dataset.cr;
    if (!prac || (st !== "running" && st !== "summary")) return;
    const vis = kind() === "visual";
    prac.el.classList.toggle("is-visual", vis);
    const line = currentLine();
    const n = Number($("#ritual-tap-count")?.textContent) || 0;
    let strokes = n;
    if (vis) strokes = Math.round(STROKES * (1 - secondsLeft() / 600));
    if (st === "summary") {
      const s = Number($("#summary-count")?.textContent) || 0;
      strokes = vis ? STROKES : s;
      prac.title.innerHTML = br(vis ? c("doneVis") : s >= STROKES ? c("done") : c("donePart"));
    }
    const art = vis ? "sea" : artFor(line);
    prac.sheet.set(art, strokes);
    prac.paper.setAttribute("aria-label", c("sheet", Math.min(strokes, STROKES)));
    const t = Math.max(0, Math.min(1, (strokes / STROKES - 0.25) / 0.65));
    prac.dawn.style.opacity = String(t * t * (3 - 2 * t));
    prac.el.closest("#task-dock").classList.toggle("is-full", st === "running" && !vis && n >= STROKES);
    const unit = $("#ritual-tap-counter .task-timer-unit");
    if (unit) unit.textContent = n >= STROKES ? c("extra") : c("of");
    const hint = vis ? c("v0") : n === 0 ? c("p0") : n < 10 ? c("p1") : n < 24 ? c("p2") : n < STROKES ? c("p3") : c("p4");
    if (prac.hint.textContent !== hint) prac.hint.textContent = hint;
    prac.leave.setAttribute("aria-label", c("leave"));
    if (n > 0 && !vis) rememberArt(art);
  }
  function secondsLeft() {
    const [m, s] = String($("#ritual-session-timer")?.textContent || "10:00").split(":").map(Number);
    return (m || 0) * 60 + (s || 0);
  }
  function enterPractice() {
    prac.cap.innerHTML = kind() === "visual" ? $("#ritual-session-body")?.innerHTML || "" : esc(currentLine() || c("emptyLine"));
    prac.cap.style.fontSize = "";
    prac.cap.scrollTop = 0;
    paintPractice();
    if (kind() !== "visual") requestAnimationFrame(() => fit(prac.cap, 36, 16, prac.cap.clientHeight));
  }
  function watchRitual() {
    const bar = $("#ritual-bar");
    if (!bar) return;
    let last = "";
    const sync = () => {
      const st = bar.hidden ? "collapsed" : bar.dataset.state;
      document.body.dataset.cr = st;
      if (st !== last) {
        prac?.stop();
        if (st === "running" || st === "summary") enterPractice();
        else { $("#task-dock")?.classList.remove("is-full"); renderHome(); }
        last = st;
      }
    };
    new MutationObserver(sync).observe(bar, { attributes: true, attributeFilter: ["data-state", "data-kind", "hidden"] });
    const watch = (id) => { const n = $(id); if (n) new MutationObserver(paintPractice).observe(n, { childList: true, characterData: true, subtree: true }); };
    ["#ritual-tap-count", "#summary-count", "#ritual-session-timer"].forEach(watch);
    sync();
  }

  /* ---------- tab bar ---------- */
  function buildNav() {
    const items = $("#rail-items");
    if (!items || $("#cr-days")) return;
    const b = document.createElement("button");
    b.type = "button";
    b.id = "cr-days";
    b.className = "rail-btn";
    b.innerHTML = `<svg class="rail-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 5.500h13A1.5 1.5 0 0 1 20 7v11.500A1.5 1.5 0 0 1 18.5 20h-13A1.5 1.5 0 0 1 4 18.500V7a1.5 1.5 0 0 1 1.5-1.500M8 3.500V7M16 3.500V7M4 10.500h16"></path></svg><span class="rail-label"></span>`;
    b.addEventListener("click", () => { if (!$("#screen").classList.contains("calendar-open")) $("#icon-calendar")?.click(); });
    items.appendChild(b);
    items.querySelectorAll(".rail-btn").forEach((x) => x.insertAdjacentHTML("beforeend", '<svg class="cr-under" viewBox="0 0 44 10" aria-hidden="true"><path pathLength="1" d="M3,6 C12,2 18,8 25,5 S36,3 41,6"></path></svg>'));
    const chat = $("#icon-chat");
    chat?.insertAdjacentHTML("afterbegin", '<svg class="cr-puff-out" viewBox="0 0 88 66" aria-hidden="true"><path d="M20,60 C2,60 0,38 16,35 C12,18 28,12 34,18 C38,2 62,4 61,20 C76,16 82,30 75,37 C92,42 86,60 70,60 Z"></path><path class="cr-eyes" d="M37,37 v4 M53,37 v4"></path></svg><span class="cr-puff-in" aria-hidden="true"></span>');
    const gear = document.createElement("button");
    gear.type = "button";
    const me = $("#page-user-center"), meBody = $(".user-center-body");
    meBody?.addEventListener("scroll", () => me.classList.toggle("cr-scrolled", meBody.scrollTop > 60), { passive: true });
    gear.className = "cr-round cr-press cr-gear";
    gear.innerHTML = icon(ICON.settings);
    gear.addEventListener("click", () => app()?.openUserCenter?.());
    $("#calendar-drawer .cal-drawer-head .page-spacer")?.replaceWith(gear);
    const screen = $("#screen");
    const sync = () => {
      const on = screen.classList.contains("calendar-open");
      b.classList.toggle("is-active", on);
      if (on) { b.setAttribute("aria-current", "page"); renderDays(); } else b.removeAttribute("aria-current");
    };
    let was = null;
    new MutationObserver(() => {
      const on = screen.classList.contains("calendar-open"), h = screen.classList.contains("is-home");
      const now = `${on}${h}`;
      if (now === was) return;
      was = now;
      sync();
      if (h) renderHome();
    }).observe(screen, { attributes: true, attributeFilter: ["class"] });
    sync();
  }
  function relabel() {
    const b = $("#cr-days");
    if (b) { $(".rail-label", b).textContent = c("days"); b.setAttribute("aria-label", c("days")); }
    $(".cr-gear")?.setAttribute("aria-label", c("settings"));
  }
  function look(l) {
    const host = $(".cr-puff-in");
    if (host && window.Puff) host.innerHTML = window.Puff.renderSVG({ ...l, hold: "none", blanket: false });
  }

  /* ---------- days ---------- */
  let picked = "";
  function renderDays() {
    const title = $("#calendar-drawer .cal-drawer-title");
    if (!title || !app()) return;
    const st = state();
    const all = new Set([...Object.keys(st.days || {}), ...Object.keys(st.ritualDays || {})].filter(practiced));
    title.removeAttribute("data-i18n");
    title.innerHTML = br(all.size ? c("daysTitle", all.size) : c("daysZero"));
    decorateCalendar();
  }
  const RING = '<svg class="cr-ring" viewBox="0 0 48 48" aria-hidden="true"><path pathLength="1" d="M30,3 C10,1 2,14 4,27 C7,45 30,49 40,37 C50,23 42,5 22,4"></path></svg>';
  function decorateCalendar() {
    const grid = $("#cal-grid");
    if (!grid || !app()) return;
    const cells = [...grid.querySelectorAll(".cal-cell[data-day]")];
    if (!cells.length) return;
    const now = today();
    const journal = new Set((() => { const raw = read("affirm-pingu-diary-v1", []); return (Array.isArray(raw) ? raw : raw.entries || []).filter((e) => e?.createdAt).map((e) => keyOf(new Date(e.createdAt))); })());
    cells.forEach((cell) => {
      const day = cell.dataset.day;
      cell.querySelectorAll(".cr-st,.cr-ring").forEach((x) => x.remove());
      const did = practiced(day);
      if (did) cell.insertAdjacentHTML("afterbegin", `<img class="cr-st" alt="" src="${stickerOn(day)}" style="--r:${(hash(day) % 17) - 8}deg">`);
      if (journal.has(day)) cell.insertAdjacentHTML("beforeend", RING);
      cell.classList.toggle("cr-future", day > now);
      cell.setAttribute("role", "button");
      cell.tabIndex = day > now ? -1 : 0;
      cell.onclick = () => { if (day <= now) pickDay(day); };
      cell.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); cell.onclick(); } };
    });
    if (!$("#cr-day")) {
      $("#calendar-view")?.insertAdjacentHTML("beforeend", `<p class="cr-legend"></p>`);
      $("#calendar-below")?.insertAdjacentHTML("afterbegin", '<section class="cr-day" id="cr-day" aria-live="polite"></section>');
    }
    $(".cr-legend").textContent = c("journaled");
    const inView = cells.some((x) => x.dataset.day === picked);
    const latest = cells.filter((x) => x.dataset.day <= now && practiced(x.dataset.day)).pop();
    pickDay(inView ? picked : cells.some((x) => x.dataset.day === now) ? now : latest?.dataset.day || cells[0].dataset.day, true);
  }
  function pickDay(day, quiet) {
    picked = day;
    document.querySelectorAll("#cal-grid .cal-cell").forEach((x) => {
      x.classList.toggle("cr-on", x.dataset.day === day);
      if (x.dataset.day) x.setAttribute("aria-pressed", String(x.dataset.day === day));
    });
    const box = $("#cr-day");
    if (!box) return;
    const d = new Date(`${day}T12:00:00`);
    const n = countOn(day);
    const did = practiced(day);
    const bits = [n ? c("said", n) : "", ritualOn(day).visual ? c("visualized") : ""].filter(Boolean).join(lang() === "en" ? ". " : "，");
    const notes = diaryOn(day);
    box.innerHTML = `<span class="cr-day-n">${d.getDate()}</span><span class="cr-day-copy"><b>${esc(d.toLocaleDateString(lang() === "en" ? "en-US" : "zh-CN", { weekday: "long" }))}</b><span>${esc(day > today() ? c("future") : did ? bits || c("said", n) : notes.length ? c("wrote") : day === today() ? c("todayBlank") : c("blankDay"))}</span></span>${did ? `<img alt="" src="${stickerOn(day)}">` : ""}${notes.map((e) => `<p class="cr-note cr-hand">${esc(e.text)}</p>`).join("")}`;
    if (!quiet && !still()) { box.classList.remove("cr-pop"); void box.offsetWidth; box.classList.add("cr-pop"); }
  }

  /* ---------- affirm ---------- */
  function decorateAffirm() {
    const page = $("#page-affirm-history");
    if (!page) return;
    const cards = [["#history-robotic", "robotic"], ["#history-current", "story"]];
    cards.forEach(([sel, k]) => {
      const text = $(sel);
      const card = text?.closest(".story-card");
      if (!card) return;
      card.classList.add("cr-card", `cr-card-${k}`);
      const value = text.querySelector("button") ? "" : text.textContent.trim();
      const art = k === "story" && value ? (artFor(value) === artFor(currentLine()) ? "sea" : artFor(value)) : artFor(value);
      card.style.setProperty("--paper", PAPER[art]);
      let img = $(".cr-card-art", card);
      if (!img) {
        card.insertAdjacentHTML("afterbegin", '<img class="cr-card-art" alt="">');
        img = $(".cr-card-art", card);
      }
      img.src = IMG(`${value ? "art" : "line"}_${art}`);
      if (k === "robotic") {
        let go = $(".cr-go", card);
        if (!go) {
          go = document.createElement("button");
          go.type = "button";
          go.className = "cr-go cr-press";
          go.addEventListener("click", () => { app()?.goHome?.(); app()?.startRitual?.("robotic"); });
          card.appendChild(go);
        }
        go.textContent = c("practice");
        go.hidden = !value;
      }
      if (value) fit(text, k === "robotic" ? 40 : 24, 15, k === "robotic" ? 126 : 150);
      else text.style.fontSize = "";
    });
    const line = currentLine();
    page.querySelectorAll(".history-swipe-item").forEach((li) => {
      const content = $(".history-card-content", li);
      const text = $(".snippet", li)?.textContent.trim();
      if (!content || !text || $(".cr-thumb", content)) return;
      content.insertAdjacentHTML("afterbegin", `<img class="cr-thumb" alt="" src="${IMG(`art_${artFor(text)}`)}">`);
      const use = document.createElement("button");
      use.type = "button";
      use.className = "cr-use";
      const on = text === line;
      use.textContent = c(on ? "using" : "use");
      use.disabled = on;
      use.addEventListener("pointerdown", (e) => e.stopPropagation());
      use.addEventListener("click", (e) => {
        e.stopPropagation();
        app()?.setRobotic?.(text);
        app()?.toast?.(c("nowToday"));
        page.querySelector(".page-body")?.scrollTo({ top: 0, behavior: still() ? "auto" : "smooth" });
      });
      content.appendChild(use);
    });
  }
  function buildCompose() {
    const card = $(".edit-compose-card");
    const input = $("#affirm-input");
    if (!card || !input || $(".cr-compose-art", card)) return;
    card.insertAdjacentHTML("afterbegin", '<img class="cr-compose-art" alt="">');
    const paint = () => {
      const art = artFor(input.value);
      $(".cr-compose-art", card).src = IMG(`${input.value.trim() ? "art" : "line"}_${art}`);
      card.style.setProperty("--paper", PAPER[art]);
      input.classList.toggle("is-long", input.value.length > 70);
    };
    input.addEventListener("input", paint);
    const page = $("#page-affirm-edit");
    new MutationObserver(() => { if (!page.hidden) paint(); }).observe(page, { attributes: true, attributeFilter: ["hidden"] });
    paint();
  }

  /* ---------- journal ---------- */
  function decorateDiary() {
    const list = $("#diary-list");
    if (!list) return;
    if (!$(".cr-ask", list) && !$(".diary-empty", list)) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "cr-ask cr-press";
      b.setAttribute("aria-label", c("askLabel"));
      b.innerHTML = `<span class="cr-tape" aria-hidden="true"></span><span>${esc(c("ask"))}</span>`;
      b.addEventListener("click", () => $("#diary-add")?.click());
      list.prepend(b);
    }
    list.querySelectorAll(".diary-card").forEach((card) => {
      const text = $(".diary-card-text", card)?.textContent || "";
      const pick = [[/moon|night|sky|star|月|夜|星/i, "moon"], [/coffee|tea|lunch|dinner|咖啡|茶|饭/i, "mug"], [/mom|dad|family|home|妈|爸|家/i, "house"], [/friend|love|laugh|hug|朋友|爱|笑/i, "heart"], [/work|colleague|coworker|email|工作|同事/i, "star"], [/birthday|cake|party|生日|蛋糕/i, "cake"], [/walk|tree|park|rain|散步|树|雨/i, "leaf"], [/letter|message|信|消息/i, "letter"]].find(([re]) => re.test(text));
      const st = pick ? pick[1] : STICKERS[hash(card.dataset.id + text) % STICKERS.length];
      if (!$(".cr-st", card)) card.insertAdjacentHTML("beforeend", `<img class="cr-st" alt="" src="${IMG(`st_${st}`)}">`);
    });
  }

  /* ---------- boot ---------- */
  function refresh() { relabel(); renderHome(); }
  function boot() {
    document.body.classList.add("cr");
    buildHome();
    buildPractice();
    buildNav();
    buildCompose();
    watchRitual();
    look(app()?.getPuffLook?.() || {});
    refresh();
    decorateCalendar();
    document.fonts?.ready?.then(fitHome);
    let t = 0;
    window.addEventListener("resize", () => { clearTimeout(t); t = setTimeout(() => { fitHome(); if (document.body.dataset.cr === "running" && kind() !== "visual") fit(prac.cap, 36, 16, prac.cap.clientHeight); }, 120); });
    new MutationObserver(() => { refresh(); if ($("#screen").classList.contains("calendar-open")) renderDays(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    document.addEventListener("visibilitychange", () => { if (!document.hidden) renderHome(); });
  }

  window.PuffCrayon = { home: renderHome, look, calendar: decorateCalendar, affirm: decorateAffirm, diary: decorateDiary, artFor, img: IMG, stickerToday: () => stickerOn(today()) };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
