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
      visualize: "Visualize", visSub: "10 min, eyes closed", writeFirst: "Write your first line",
      hint0: "Tap Puff to\ncolor a stroke", hintN: (n) => `${n} of ${STROKES}\nstrokes today`, hintAll: "All colored in\nfor today",
      openLine: "Change today’s line",
      of: `of ${STROKES} strokes`, extra: "strokes, all colored in", left: "left",
      p0: "Say it, then tap", p1: "One line, one stroke", p2: "Look, it’s getting light", p3: "Almost there", p4: "All colored in. Stay if you like",
      v0: "Picture it already done", breatheIn: "Breathe in", breatheOut: "Breathe out", nextLine: "Next line", sheet: (n) => `Coloring page, ${n} of ${STROKES} strokes`,
      leave: "Leave practice", done: "All\ncolored in", donePart: "Nicely\ncolored", doneVis: "You were\nalready there", doneSub: (n) => (n === 1 ? "Once, and Puff heard it." : `${n} times, and\nPuff heard every one.`), doneSubVis: "Quiet time, kept.\nSaid it aloud? Count it.", keep: "Keep today’s sticker", toJournal: "Write a line in your journal",
      daysTitle: (n) => (n === 1 ? "1 day\ncolored in" : `${n} days\ncolored in`), daysZero: "Your first day\nis still blank",
      journaled: "Journaled", days: "Days", settings: "Settings",
      said: (n) => (n === 1 ? "Said 1 time" : `Said ${n} times`), visualized: "Visualized", coloredIn: "Colored in", wrote: "You wrote in your journal", blankDay: "This one stayed blank", todayBlank: "Today is still blank", future: "Not here yet",
      practice: "Practice this today", use: "Use today", using: "Today’s line", nowToday: "That’s today’s line now",
      ask: "The sky on my walk home", askLabel: "Write one good thing from today", askSave: "Give it to Puff", prompts: ["A good meal", "A kind word"],
      prev: "Previous line", next: "Next line", emptyTag: "No line here yet.\nWrite the first one.", writeOne: "Write a line", forget: "Remove this line", yourStory: "Your story",
      ownTitle: "In your words", ownHint: "Say it like it’s already true", ownSave: "Add it to my lines", storySave: "Save my story", ownEmpty: "I am…", pickArt: "Choose a drawing", arts: { flower: "Flower", heart: "Heart", path: "Path", orange: "Orange", moon: "Moon", door: "Door", rainbow: "Rainbow", sea: "Sea" },
      starters: ["I am already enough as I am", "I am loved without trying", "Tonight I will sleep deeply", "My body feels light and strong", "I know where I am going", "The right work is finding me", "Good people find their way to me"],
      outfit: "Dress Puff", wear: { none: "Just Puff", hat: "Beanie", glasses: "Glasses", headphones: "Music" },
      calendar: "Calendar", stickers: "Stickers", recap: "Recap", stats: "Stats", openDay: "Open this day",
      gotStickers: (n) => (n === 1 ? "1 sticker\nso far" : `${n} stickers\nso far`), notYet: "not earned yet",
      recapTitle: (m) => `${m},\nall together`, share: "Share this month", shareText: (m, d, r) => `${m} with Puff: ${d} days colored in, ${r} repetitions.`, shared: "Copied, ready to paste", rDays: "days", rReps: "repetitions", rNotes: "journal lines", mostSaid: "The line you said most", lineNow: "The line you are on",
      back: "Back to calendar", prevDay: "Previous day", nextDay: "Next day", timesSaid: (n) => (n === 1 ? "time said" : "times said"), dayBlank: "A blank page.\nThat’s fine too.",
    },
    zh: {
      emptyLine: "今天想听见哪句话？",
      repetition: "机械 A", repSub: "33 笔，10 分钟", again: "再涂一遍",
      visualize: "视觉化", visSub: "10 分钟，闭上眼睛", writeFirst: "写下第一句",
      hint0: "点一下棉棉\n涂上一笔", hintN: (n) => `今天涂了 ${n} 笔\n一共 ${STROKES} 笔`, hintAll: "今天的画\n涂满啦",
      openLine: "换一句今天的话",
      of: `/ ${STROKES} 笔`, extra: "笔，已经涂满", left: "剩余",
      p0: "说一遍，点一下画纸", p1: "每说一遍，就涂一笔", p2: "看，天慢慢亮了", p3: "快涂满了", p4: "涂满啦，想待多久都可以",
      v0: "想象它已经实现", breatheIn: "吸气", breatheOut: "呼气", nextLine: "下一句", sheet: (n) => `涂色画，${STROKES} 笔中的第 ${n} 笔`,
      leave: "离开练习", done: "全部\n涂满了", donePart: "涂得\n真好看", doneVis: "你已经\n去过那里了", doneSub: (n) => `你说了 ${n} 遍\n棉棉每一遍都听见了`, doneSubVis: "这段安静已经收好\n说出声了？可以记上", keep: "收下今天的贴纸", toJournal: "去日记里写一句",
      daysTitle: (n) => `涂满了\n${n} 天`, daysZero: "第一天\n还是空白的",
      journaled: "写过日记", days: "足迹", settings: "设置",
      said: (n) => `说了 ${n} 遍`, visualized: "做了视觉化", coloredIn: "涂满啦", wrote: "写了日记", blankDay: "这一天留白", todayBlank: "今天还是空白的", future: "还没到这一天",
      practice: "今天就练这句", use: "今天用", using: "今天的句子", nowToday: "已经换成今天的句子",
      ask: "回家路上的天空", askLabel: "写一件今天的好事", askSave: "交给棉棉", prompts: ["一顿好吃的", "一句暖心话"],
      prev: "上一句", next: "下一句", emptyTag: "这里还没有句子\n来写第一句吧", writeOne: "写一句", forget: "移除这一句", yourStory: "你的故事",
      ownTitle: "用你自己的话", ownHint: "就像它已经发生了一样", ownSave: "加入我的句子", storySave: "保存我的故事", ownEmpty: "我……", pickArt: "选一张画", arts: { flower: "花", heart: "爱心", path: "小路", orange: "橙子", moon: "月亮", door: "门", rainbow: "彩虹", sea: "海" },
      starters: ["我本来的样子，就已经足够好", "我不用努力，也被爱着", "今晚我会睡得很沉", "我的身体轻盈又有力", "我知道自己要去哪里", "适合我的工作正在找到我", "好的人会自然走近我"],
      outfit: "打扮棉棉", wear: { none: "只要棉棉", hat: "帽子", glasses: "眼镜", headphones: "耳机" },
      calendar: "日历", stickers: "贴纸", recap: "回顾", stats: "统计", openDay: "打开这一天",
      gotStickers: (n) => `已经有\n${n} 张贴纸`, notYet: "还没得到",
      recapTitle: (m) => `${m}\n都在这里`, share: "分享这个月", shareText: (m, d, r) => `${m}和棉棉一起：涂满 ${d} 天，说了 ${r} 遍。`, shared: "已复制，可以粘贴了", rDays: "天", rReps: "遍", rNotes: "条日记", mostSaid: "这个月说得最多的一句", lineNow: "现在在练的一句",
      back: "回到日历", prevDay: "前一天", nextDay: "后一天", timesSaid: () => "遍", dayBlank: "这一页留白\n也没关系",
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
  Object.assign(ICON, {
    right: "M9.5 5.5 16 12l-6.500 6.500", arrow: "M5 12h14M13 6l6 6-6 6", down: "M12 5.500v13M6.5 13 12 18.500 17.5 13",
    share: "M12 15V4M7.5 8 12 3.500 16.5 8M5 13v6.500h14V13", plus: "M12 5v14M5 12h14",
  });
  const icon = (d) => `<svg class="cr-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"></path></svg>`;

  /* ---------- which drawing belongs to a line ---------- */
  const PAPER = { flower: "#FFC1D6", door: "#FFD94F", heart: "#FFB3A8", moon: "#C3AEF5", orange: "#FFC08A", path: "#BFE3A8", rainbow: "#A6D2FF", sea: "#A6D2FF" };
  const WAX = { flower: "#FF8DB5", door: "#F2713B", heart: "#F2413B", moon: "#5B4FD0", orange: "#FF9A3D", path: "#5FA64A", rainbow: "#2F55E8", sea: "#2F7FE8" };
  const LINE_ART_KEY = "puff-line-art-v1"; // drawings the person picked by hand, by line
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
    const own = read(LINE_ART_KEY, {})[s];
    if (PAPER[own]) return own;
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
  const store = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch {} };
  const DAY_LINE_KEY = "puff-day-line-v1", LINES_KEY = "puff-lines-v1", EARLY_KEY = "puff-early-v1";
  function rememberLine(line) {
    const lines = read(DAY_LINE_KEY, {});
    if (line && lines[today()] !== line) { lines[today()] = line; store(DAY_LINE_KEY, lines); }
    if (new Date().getHours() < 9 && !read(EARLY_KEY, 0)) store(EARLY_KEY, 1);
  }
  function rememberArt(art) {
    const map = read(DAY_ART_KEY, {});
    if (map[today()] === art) return;
    map[today()] = art;
    try { localStorage.setItem(DAY_ART_KEY, JSON.stringify(map)); } catch {}
  }
  // Days from before drawings were remembered get a steady pick from their date.
  const artOn = (day) => read(DAY_ART_KEY, {})[day] || ALL_ART[hash(day) % ALL_ART.length];
  const stickerOn = (day) => { const a = artOn(day); return IMG(`st_${a === "sea" ? "bird" : a}`); };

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
    const tint = tip.querySelector("path");
    let art = "", shown = -1;
    return {
      set(nextArt, n, label) {
        if (nextArt !== art) {
          art = nextArt;
          svg.querySelector(".cr-line-art").setAttribute("href", IMG(`line_${art}`));
          svg.querySelector(".cr-full-art").setAttribute("href", IMG(`art_${art}`));
        }
        if (tint) tint.setAttribute("fill", WAX[art]);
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
    el.style.setProperty("transition", "none", "important"); // reduced-motion rules leave a tiny transition that spoils the measuring
    let size = max;
    el.style.fontSize = `${size}px`;
    while (size > min && (el.scrollHeight > maxHeight + 2 || el.scrollWidth > el.clientWidth + 1)) {
      size -= 2;
      el.style.fontSize = `${size}px`;
    }
  }

  /* ---------- a crayon scribbles over one screen and uncovers the next ---------- */
  // the scribble is kept for the first run, where every page has a color of its own
  const WIPE = { home: "#8CC152", practice: "#3D3590", affirm: "#2F55E8", write: "#FFC1D6", diary: "#8DB2FF", days: "#8CC152", stickers: "#FFD84D", recap: "#FF9EC3", day: "#FFD84D", chat: "#B7A2F6", me: "#A9D8FF" };
  let wiping = false, wipeRun = null;
  function wipe(to, swap) {
    if (wiping) return;
    if (still() || document.hidden || !Element.prototype.animate) { swap(); return; }
    let svg = $("#cr-wipe");
    if (!svg) {
      document.body.insertAdjacentHTML("beforeend", '<svg id="cr-wipe" viewBox="0 0 390 844" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M-60,60 L450,-40 L-60,240 L450,120 L-60,420 L450,300 L-60,600 L450,480 L-60,780 L450,660 L-60,940 L450,840"></path></svg>');
      svg = $("#cr-wipe");
    }
    wiping = true;
    if (wipeRun) { const old = wipeRun; wipeRun = null; old.cancel(); }
    const path = svg.firstElementChild;
    path.style.stroke = to[0] === "#" ? to : WIPE[to] || WIPE.home;
    svg.style.visibility = "visible";
    let done = false;
    const land = () => { if (done) return; done = true; try { swap(); } finally { wiping = false; } };
    const run = wipeRun = path.animate([{ strokeDashoffset: 1.05, easing: "cubic-bezier(.4,.1,.5,1)" }, { strokeDashoffset: 0, offset: 0.42 }, { strokeDashoffset: 0, offset: 0.52, easing: "cubic-bezier(.4,0,.3,1)" }, { strokeDashoffset: -1.05 }], { duration: 700 });
    setTimeout(land, 310);
    run.onfinish = run.oncancel = () => { if (run !== wipeRun) return; land(); wipeRun = null; svg.style.visibility = "hidden"; };
  }
  /* ---------- moving between screens ----------
     tab: slides a little toward the tab you tapped. push / pop: a page comes in from
     the right and leaves the same way. up / down: practice opens out of the sheet on
     the line. Puff and the sheet are the same thing on both screens, so they travel. */
  const shown = (el) => (el && el.getClientRects().length && getComputedStyle(el).visibility !== "hidden" ? el : null);
  function actors() {
    const running = ["running", "summary"].includes(document.body.dataset.cr), onday = $("#cr-onday:not([hidden])"), me = $("#page-user-center:not([hidden])");
    const puff = running ? $(".pingu-stage .pingu-wrap") : onday ? $(".cr-onday-puff", onday) : me ? $(".cr-me-puff") : $("#page-profile:not([hidden]), #page-faq:not([hidden]), #page-auth:not([hidden]), .page-affirm-edit:not([hidden])") ? null : $("#screen").classList.contains("is-home") ? $(".pingu-stage .pingu-wrap") : $(".cr-puff-in");
    const sheet = running ? prac?.paper : onday ? $(".cr-polaroid", onday) : $("#screen").classList.contains("calendar-open") ? $("#cal-grid .cr-on img") : $("#page-affirm-history:not([hidden])") ? [...document.querySelectorAll("#cr-deck .cr-line-card")].find((x) => !x.inert) : $("#screen").classList.contains("is-home") ? $(".cr-today .cr-sheet") : null;
    return { puff: shown(puff), sheet: shown(sheet) };
  }
  let moving = null;
  const root = document.documentElement;
  function move(way, swap) {
    if (still() || document.hidden) { swap(); return; }
    if (!document.startViewTransition) {
      swap();
      const x = { push: 40, pop: -40, next: 24, prev: -24 }[way] || 0, y = { up: 40, down: -24 }[way] || 0;
      $("#screen")?.animate?.([{ opacity: 0.2, transform: `translate(${x}px,${y}px)` }, { opacity: 1, transform: "none" }], { duration: 260, easing: "cubic-bezier(.2,.8,.2,1)" });
      return;
    }
    moving?.skipTransition();
    const named = [];
    const name = (cast) => { named.splice(0).forEach((el) => el.style.removeProperty("view-transition-name")); Object.entries(cast).forEach(([k, el]) => { if (el) { el.style.setProperty("view-transition-name", `cr-${k}`); named.push(el); } }); };
    const travels = way === "up" || way === "down" || (["push", "pop"].includes(way) && $("#screen").classList.contains("calendar-open"));
    const cast = () => { const a = actors(); if (!travels) delete a.sheet; return a; };
    if (way !== "fade") name(cast());
    root.dataset.go = way;
    const vt = moving = document.startViewTransition(async () => {
      swap();
      await new Promise((r) => setTimeout(r, 40)); // pages finish drawing themselves just after they open
      if (way !== "fade") name(cast());
    });
    vt.ready.catch(() => {});
    vt.finished.finally(() => { named.forEach((el) => el.style.removeProperty("view-transition-name")); if (moving === vt) { moving = null; delete root.dataset.go; } });
  }
  // Buttons keep their own handlers: the tap is held for a frame so both screens can be photographed.
  const TABS = ["icon-home", "icon-affirm", "icon-chat", "icon-diary", "cr-days"];
  const PUSH = "#icon-settings, .cr-gear, #goto-edit, #goto-profile, #goto-auth, #goto-faq";
  const POP = ".app-page .page-round-back:not(#diary-cancel)";
  function wireMoves() {
    let passing = false;
    document.addEventListener("pointerdown", () => moving?.skipTransition(), true); // never make a finger wait for a transition
    const tabNow = () => { const s = $("#screen"); return s.classList.contains("calendar-open") ? 4 : !$("#page-diary")?.hidden ? 3 : !$("#page-affirm-history")?.hidden ? 1 : 0; };
    document.addEventListener("click", (e) => {
      if (passing || !e.isTrusted) return;
      let b = e.target.closest?.("button");
      if (e.target === root) { // tapped while the last move was still playing: the page under the finger is the real target
        b = document.elementFromPoint(e.clientX, e.clientY)?.closest("button");
        if (b && !b.closest("#icon-rail") && !b.matches(`${PUSH}, ${POP}`)) { e.stopImmediatePropagation(); b.click(); return; }
      }
      if (!b) return;
      let way = "";
      const at = b.closest("#icon-rail") ? TABS.indexOf(b.id) : -1;
      if (at >= 0) {
        if (b.id === "icon-chat" || (b.classList.contains("is-active") && (b.id === "cr-days" || !$("#screen").classList.contains("calendar-open")))) return;
        way = at > tabNow() ? "next" : "prev";
      } else if (b.matches(PUSH)) way = "push";
      else if (b.matches(POP)) way = "pop";
      if (!way) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      move(way, () => { passing = true; try { b.click(); } finally { passing = false; } });
    }, true);
    // drag in from the left edge to go back
    let x0 = null, y0 = 0, back = null;
    document.addEventListener("touchstart", (e) => {
      const p = e.touches[0];
      x0 = null;
      if (e.touches.length > 1 || p.clientX > 26 || $(".cr-bs")) return;
      const page = $("#cr-onday:not([hidden])") || $("#screen .app-page:not([hidden]):has(.page-round-back)");
      back = page && shown($(".cr-onday-back, .page-round-back", page));
      if (back) { x0 = p.clientX; y0 = p.clientY; }
    }, { passive: true });
    document.addEventListener("touchmove", (e) => {
      if (x0 === null) return;
      const dx = e.touches[0].clientX - x0, dy = Math.abs(e.touches[0].clientY - y0);
      if (dy > 30 && dy > dx) { x0 = null; back.style.translate = ""; return; }
      back.style.translate = `${Math.max(0, Math.min(26, dx * 0.35))}px`;
      back.classList.toggle("is-pulled", dx > 70);
    }, { passive: true });
    const end = (e) => {
      if (x0 === null) return;
      const go = e.type === "touchend" && back.classList.contains("is-pulled"), b = back;
      x0 = null;
      b.classList.remove("is-pulled");
      b.style.translate = "";
      if (!go) return;
      if (b.matches(".cr-onday-back")) b.click(); else move("pop", () => b.click());
    };
    document.addEventListener("touchend", end, { passive: true });
    document.addEventListener("touchcancel", end, { passive: true });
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
        <svg class="cr-rope" viewBox="0 0 390 60" preserveAspectRatio="none" aria-hidden="true"><path d="M-6,18 C90,44 250,44 396,10" vector-effect="non-scaling-stroke"></path></svg>
        <div class="cr-swing cr-yesterday" aria-hidden="true"><div class="cr-sheet"><img alt=""></div><i class="cr-peg"></i></div>
        <div class="cr-swing cr-today"><div class="cr-sheet"><div class="cr-canvas"></div></div><i class="cr-peg"></i><i class="cr-peg"></i></div>
        <p class="cr-hand cr-home-hint" aria-live="polite"></p>
      </div>
      <div class="cr-actions">
        ${["robotic", "visual"].map((k) => `<button type="button" class="cr-act cr-press" data-kind="${k}"><span class="cr-act-copy"><b></b><small></small></span><i class="cr-act-ic">${icon(k === "visual" ? ICON.eye : ICON.crayon)}${icon(ICON.arrow)}</i></button>`).join("")}
      </div>`;
    stage.prepend(el);
    home = { el, line: $(".cr-line-btn", el), sheet: makeSheet($(".cr-canvas", el)), yimg: $(".cr-yesterday img", el), hint: $(".cr-home-hint", el), acts: [...el.querySelectorAll(".cr-act")], pick: "robotic" };
    home.line.addEventListener("click", () => $("#icon-affirm")?.click());
    // one ritual is open at a time: the first tap opens it, the next one starts it
    home.acts.forEach((b) => b.addEventListener("click", () => {
      const k = b.dataset.kind;
      if (home.pick !== k) { home.pick = k; renderHome(); return; }
      if (k === "visual") move("up", () => app()?.startRitual?.("visual"));
      else if (currentLine()) move("up", () => app()?.startRitual?.("robotic"));
      else app()?.writeLine?.("robotic");
    }));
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
    home.acts.forEach((b) => {
      const vis = b.dataset.kind === "visual", on = home.pick === b.dataset.kind;
      b.classList.toggle("is-open", on);
      const name = vis ? c("visualize") : !line ? c("writeFirst") : n >= STROKES ? c("again") : c("repetition");
      const sub = vis ? c("visSub") : line ? c("repSub") : "";
      $("b", b).textContent = name;
      $("small", b).textContent = sub;
      b.setAttribute("aria-label", on && sub ? `${name}. ${sub}` : name);
      b.setAttribute("aria-expanded", String(on));
    });
    fitHome();
  }
  function fitHome() {
    if (!home || !home.el.offsetParent) return;
    const h = window.innerHeight;
    fit(home.line, h < 700 ? 50 : 62, 28, Math.max(92, h * 0.146));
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
      <svg class="cr-doodle cr-wx cr-done-marks" viewBox="0 0 390 844" preserveAspectRatio="xMidYMin meet" aria-hidden="true"><path pathLength="1" stroke="#F2413B" stroke-width="8" d="M30,250 L50,272"></path><path pathLength="1" stroke="#F2413B" stroke-width="8" d="M14,344 L42,346"></path><path pathLength="1" stroke="#F2413B" stroke-width="8" d="M28,436 L50,420"></path><path pathLength="1" stroke="#2F55E8" stroke-width="8" d="M364,262 L346,282"></path><path pathLength="1" stroke="#2F55E8" stroke-width="8" d="M380,350 L352,350"></path><path pathLength="1" stroke="#2F55E8" stroke-width="8" d="M368,440 L346,424"></path></svg>
      <p class="cr-breath" aria-hidden="true"></p><h1 class="cr-done-title"></h1><p class="cr-done-sub"></p>
      <div class="cr-paper"><div class="cr-tape" aria-hidden="true"></div><div class="cr-canvas"></div><div class="cr-caption"></div></div>
      <p class="cr-hand cr-prac-hint" aria-live="polite"></p>`;
    dock.prepend(el);
    prac = { el, sheet: makeSheet($(".cr-canvas", el)), paper: $(".cr-paper", el), cap: $(".cr-caption", el), dawn: $(".cr-bg-dawn", el), hint: $(".cr-prac-hint", el), breath: $(".cr-breath", el), title: $(".cr-done-title", el), sub: $(".cr-done-sub", el), leave: $(".cr-leave", el) };
    prac.leave.addEventListener("click", () => move("down", () => app()?.cancelRitual?.()));
    // finished page: keep the sticker, or keep it and go straight to the journal
    const keep = $("#summary-confirm");
    if (keep) {
      keep.removeAttribute("data-i18n");
      const more = document.createElement("button");
      more.type = "button";
      more.className = "cr-to-journal cr-press";
      more.addEventListener("click", () => { keep.click(); $("#icon-diary")?.click(); });
      keep.after(more);
      prac.keep = keep; prac.more = more;
    }
    // tap the page for one stroke, or hold it to keep going at a speaking pace
    let timer = 0;
    const stop = () => { clearInterval(timer); timer = 0; };
    prac.paper.tabIndex = 0;
    prac.paper.setAttribute("role", "button");
    prac.paper.addEventListener("pointerdown", (e) => {
      if (document.body.dataset.cr === "running" && kind() === "visual") { nextScene(); return; }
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
      if (document.body.dataset.cr !== "running") return;
      if (kind() === "visual") nextScene(); else app()?.tap?.();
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
      prac.sub.innerHTML = br(vis ? c("doneSubVis") : c("doneSub", s));
      if (prac.keep) { prac.keep.textContent = c("keep"); prac.more.textContent = c("toJournal"); }
    }
    if (vis && st === "running") paintScene();
    const art = vis ? "sea" : artFor(line);
    prac.sheet.set(art, strokes);
    prac.paper.setAttribute("aria-label", vis && st === "running" ? `${prac.script || ""} ${c("nextLine")}` : c("sheet", Math.min(strokes, STROKES)));
    const t = Math.max(0, Math.min(1, (strokes / STROKES - 0.25) / 0.65));
    prac.dawn.style.opacity = String(t * t * (3 - 2 * t));
    prac.el.closest("#task-dock").classList.toggle("is-full", st === "running" && !vis && n >= STROKES);
    const unit = $("#ritual-tap-counter .task-timer-unit");
    if (unit) unit.textContent = n >= STROKES ? c("extra") : c("of");
    const hint = vis ? c("v0") : n === 0 ? c("p0") : n < 10 ? c("p1") : n < 24 ? c("p2") : n < STROKES ? c("p3") : c("p4");
    if (prac.hint.textContent !== hint) prac.hint.textContent = hint;
    prac.leave.setAttribute("aria-label", c("leave"));
    if (n > 0 && !vis) { rememberArt(art); rememberLine(line); }
  }
  /* Visualize: the script is read one line per breath. Everything follows the
     app's own countdown, so pausing the timer pauses the breathing and the lines too. */
  const BREATH = 10;
  function readScript() {
    const box = document.createElement("div");
    box.innerHTML = $("#ritual-session-body")?.innerHTML || "";
    const blocks = [...box.querySelectorAll("p, li, h1, h2, h3, h4")].filter((x) => !x.querySelector("p, li"));
    const text = (blocks.length ? blocks.map((x) => x.textContent) : [box.textContent]).map((x) => x.replace(/\s+/g, " ").trim()).filter(Boolean);
    prac.script = text.join(" ");
    const cut = (t) => t.match(/[^.!?。！？]+[.!?。！？]*["”’」]*/g) || [t];
    const short = (t) => (t.length > 90 ? t.match(/.{1,80}(?:[,;:，；：—]\s*|\s|$)|.{1,80}/g) : [t]);
    prac.scenes = text.flatMap(cut).flatMap(short).map((t) => t.trim()).filter((t) => /[\p{L}\p{N}]/u.test(t));
    prac.skip = 0; prac.scene = -1;
  }
  function paintScene() {
    if (!prac.scenes?.length) return;
    const gone = Math.max(0, 600 - secondsLeft());
    prac.breath.textContent = c(gone % BREATH < 4 ? "breatheIn" : "breatheOut");
    prac.el.classList.toggle("is-out", gone % BREATH >= 4);
    const i = (Math.floor(gone / BREATH) + prac.skip) % prac.scenes.length;
    if (i === prac.scene) return;
    prac.scene = i;
    prac.cap.textContent = prac.scenes[i];
    fit(prac.cap, 34, 15, prac.cap.clientHeight);
    prac.cap.classList.remove("is-new"); void prac.cap.offsetWidth; prac.cap.classList.add("is-new");
  }
  function nextScene() { if (prac.scenes?.length > 1) { prac.skip += 1; paintScene(); } }
  function secondsLeft() {
    const [m, s] = String($("#ritual-session-timer")?.textContent || "10:00").split(":").map(Number);
    return (m || 0) * 60 + (s || 0);
  }
  function enterPractice() {
    const vis = kind() === "visual";
    if (vis && document.body.dataset.cr === "running") readScript();
    prac.cap.textContent = vis ? c("v0") : currentLine() || c("emptyLine");
    prac.cap.style.fontSize = "";
    paintPractice();
    if (!vis || document.body.dataset.cr === "summary") requestAnimationFrame(() => fit(prac.cap, 36, 16, prac.cap.clientHeight));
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
        else { $("#task-dock")?.classList.remove("is-full"); if (home) home.pick = "robotic"; renderHome(); }
        last = st;
      }
    };
    new MutationObserver(sync).observe(bar, { attributes: true, attributeFilter: ["data-state", "data-kind", "hidden"] });
    const watch = (id) => { const n = $(id); if (n) new MutationObserver(paintPractice).observe(n, { childList: true, characterData: true, subtree: true }); };
    ["#ritual-tap-count", "#summary-count", "#ritual-session-timer"].forEach(watch);
    // the pause button is only an icon, so its state is mirrored on the body
    const pause = $("#ritual-session-cancel");
    const paused = () => document.body.classList.toggle("cr-paused", pause.textContent === app()?.t?.("sessionResume"));
    if (pause) new MutationObserver(paused).observe(pause, { childList: true, characterData: true, subtree: true });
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
    const draw = (id, d) => { const svg = $(`${id} .rail-svg`); if (svg) svg.innerHTML = `<path d="${d}"></path>`; };
    draw("#icon-affirm", "M6.5 3.500h11A1.5 1.5 0 0 1 19 5v14a1.5 1.5 0 0 1-1.5 1.500h-11A1.5 1.5 0 0 1 5 19V5a1.5 1.5 0 0 1 1.5-1.500M12 15.500c-4.500-3-3.500-6.500-1.300-6.500.8 0 1.300.7 1.300 1.200 0-.5.5-1.200 1.300-1.200 2.200 0 3.200 3.500-1.300 6.500");
    draw("#icon-diary", "M4.5 19.500l1-4.500L16 4.500a2 2 0 0 1 3 3L9 18zM13.500 7l3 3");
    items.querySelectorAll(".rail-btn").forEach((x) => x.insertAdjacentHTML("beforeend", '<svg class="cr-under" viewBox="0 0 44 10" aria-hidden="true"><path pathLength="1" d="M3,6 C12,2 18,8 25,5 S36,3 41,6"></path></svg>'));
    const chat = $("#icon-chat");
    chat?.insertAdjacentHTML("afterbegin", '<svg class="cr-puff-out" viewBox="0 0 88 66" aria-hidden="true"><path d="M20,60 C2,60 0,38 16,35 C12,18 28,12 34,18 C38,2 62,4 61,20 C76,16 82,30 75,37 C92,42 86,60 70,60 Z"></path><path class="cr-eyes" d="M37,37 v4 M53,37 v4"></path></svg><span class="cr-puff-in" aria-hidden="true"></span>');
    const gear = document.createElement("button");
    gear.type = "button";
    // the bar at the top gets a floor once something slides under it
    document.addEventListener("scroll", (e) => { const page = e.target.closest?.(".app-page, .cr-onday"); if (page && e.target.matches(".page-body, .app-page, .cr-onday, .auth-sheet")) page.classList.toggle("cr-scrolled", e.target.scrollTop > (page.id === "page-user-center" ? window.innerHeight * 0.26 : 6)); }, { passive: true, capture: true });
    gear.className = "cr-round cr-press cr-gear";
    gear.innerHTML = icon(ICON.settings);
    gear.addEventListener("click", () => app()?.openUserCenter?.());
    $("#calendar-drawer .cal-drawer-head .page-spacer")?.replaceWith(gear);
    const share = document.createElement("button");
    share.type = "button";
    share.className = "cr-round cr-press cr-share";
    share.innerHTML = icon(ICON.share);
    share.addEventListener("click", shareMonth);
    gear.after(share);
    const screen = $("#screen");
    const sync = () => {
      const on = screen.classList.contains("calendar-open");
      b.classList.toggle("is-active", on);
      if (!on && $("#cr-onday")) $("#cr-onday").hidden = true;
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
    ["stickers", "recap"].forEach((v) => { const x = $(`#cr-tab-${v}`); if (x) x.textContent = c(v); });
    $(".cr-share")?.setAttribute("aria-label", c("share"));
    if (b) { $(".rail-label", b).textContent = c("days"); b.setAttribute("aria-label", c("days")); }
    $(".cr-gear")?.setAttribute("aria-label", c("settings"));
  }
  function look(l) {
    const host = $(".cr-puff-in");
    if (host && window.Puff) host.innerHTML = window.Puff.renderSVG({ ...l, hold: "none", blanket: false });
    window.PuffMe?.dress(l);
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
    drawer().dataset.view = $("#tab-stats-inline").classList.contains("active") ? "stats" : "calendar";
    document.querySelectorAll("#calendar-drawer .cr-tab").forEach((x) => x.classList.remove("active"));
    decorateCalendar();
  }
  const RING = '<svg class="cr-ring" viewBox="0 0 48 48" aria-hidden="true"><path pathLength="1" d="M30,3 C10,1 2,14 4,27 C7,45 30,49 40,37 C50,23 42,5 22,4"></path></svg>';
  function decorateCalendar() {
    const grid = $("#cal-grid");
    if (!grid || !app()) return;
    const cells = [...grid.querySelectorAll(".cal-cell[data-day]")];
    if (!cells.length) return;
    const now = today();
    const month = new Date(`${cells[0].dataset.day}T12:00:00`), head = $("#cal-title");
    if (head) head.textContent = month.toLocaleDateString(lang() === "en" ? "en-US" : "zh-CN", { month: "long", ...(month.getFullYear() === new Date().getFullYear() ? {} : { year: "numeric" }) });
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
      $("#calendar-view .cal-title")?.insertAdjacentHTML("afterend", `<span class="cr-legend"></span>`);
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
    box.innerHTML = `<span class="cr-day-n">${d.getDate()}</span><span class="cr-day-copy"><b>${esc(d.toLocaleDateString(lang() === "en" ? "en-US" : "zh-CN", { weekday: "long" }))}</b><span>${esc(day > today() ? c("future") : did && notes.length ? `${bits || c("said", n)}${lang() === "en" ? ". " : "，"}${c("wrote")}` : did ? bits || c("said", n) : notes.length ? c("wrote") : day === today() ? c("todayBlank") : c("blankDay"))}</span></span><button type="button" class="cr-sq cr-press" aria-label="${esc(c("openDay"))}">${icon(ICON.arrow)}</button>`;
    $(".cr-sq", box).addEventListener("click", () => move("push", () => openDay(day)));
    if (!quiet && !still()) { box.classList.remove("cr-pop"); void box.offsetWidth; box.classList.add("cr-pop"); }
  }

  /* ---------- days: sticker book, month recap, one day ---------- */
  const drawer = () => $("#calendar-drawer");
  const allDays = () => { const st = state(); return [...new Set([...Object.keys(st.days || {}), ...Object.keys(st.ritualDays || {})])].filter(practiced).sort(); };
  const diaryAll = () => { const raw = read("affirm-pingu-diary-v1", []); return (Array.isArray(raw) ? raw : raw.entries || []).filter((e) => e?.createdAt); };
  function buildTabs() {
    const tabs = $("#calendar-drawer .cal-tabs");
    if (!tabs || $("#cr-tab-stickers")) return;
    ["stickers", "recap"].forEach((v) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tab cr-tab";
      b.id = `cr-tab-${v}`;
      b.addEventListener("click", () => { if (drawer().dataset.view !== v) showView(v); });
      $("#tab-stats-inline").before(b);
    });
    $("#calendar-drawer .panel-body").insertAdjacentHTML("beforeend", '<div id="cr-book" class="cr-view"></div><div id="cr-recap" class="cr-view"></div>');
    // the app switches Calendar and Stats itself; this only follows along
    const mine = () => document.querySelectorAll("#calendar-drawer .cr-tab").forEach((x) => x.classList.remove("active"));
    $("#tab-calendar").addEventListener("click", () => { mine(); renderDays(); });
    $("#tab-stats-inline").addEventListener("click", () => { mine(); renderDays(); drawer().dataset.view = "stats"; });
  }
  function showView(v) {
    $("#tab-calendar").click();
    drawer().dataset.view = v;
    document.querySelectorAll("#calendar-drawer .cal-tabs .tab").forEach((x) => x.classList.toggle("active", x.id === `cr-tab-${v}`));
    $("#calendar-drawer .panel-body").scrollTop = 0;
    if (v === "stickers") renderBook(); else renderRecap();
  }
  function bestStreak(days) {
    let best = 0, run = 0, prev = null;
    days.forEach((k) => {
      const d = new Date(`${k}T12:00:00`);
      run = prev && Math.round((d - prev) / 864e5) === 1 ? run + 1 : 1;
      best = Math.max(best, run);
      prev = d;
    });
    return best;
  }
  // [sticker, English name, English how, Chinese name, Chinese how, is it earned]
  function book() {
    const days = allDays(), notes = diaryAll(), run = bestStreak(days);
    const drew = new Set(days.map(artOn));
    const own = new Set([...read(LINES_KEY, []), currentLine()].filter((x) => x && !COPY.en.starters.includes(x) && !COPY.zh.starters.includes(x)));
    const perMonth = {};
    notes.forEach((e) => { const k = keyOf(new Date(e.createdAt)).slice(0, 7); perMonth[k] = (perMonth[k] || 0) + 1; });
    const chats = (app()?.getAi?.().messages || []).some((m) => m.role === "user");
    const year = days.length && new Date() - new Date(`${days[0]}T12:00:00`) > 364 * 864e5;
    return [
      ["flower", "Daisy", "Color in a line about being enough", "小雏菊", "涂满一句关于自我价值的话", drew.has("flower")],
      ["star", "First star", "Say your line 33 times in one day", "第一颗星", "一天说满 33 遍", days.some((d) => countOn(d) >= STROKES)],
      ["heart", "Big heart", "Color in a line about love", "大大的心", "涂满一句关于爱的话", drew.has("heart")],
      ["letter", "First letter", "Write your first journal line", "第一封信", "写下第一条日记", notes.length > 0],
      ["moon", "Sleepy moon", "Color in a line about calm or sleep", "困困的月亮", "涂满一句关于平静或睡眠的话", drew.has("moon")],
      ["leaf", "Seven leaf", "Practice seven days in a row", "七日叶", "连续练习七天", run >= 7],
      ["orange", "Sweet orange", "Color in a line about your body", "甜橙", "涂满一句关于身体的话", drew.has("orange")],
      ["bird", "Hello bird", "Have your first chat with Puff", "打招呼的小鸟", "和棉棉聊一次天", chats],
      ["path", "Little flag", "Color in a line about where you are going", "小旗子", "涂满一句关于方向的话", drew.has("path")],
      ["mug", "Early mug", "Practice before nine in the morning", "早安杯", "早上九点前练习一次", !!read(EARLY_KEY, 0)],
      ["door", "Open door", "Color in a line about work or money", "打开的门", "涂满一句关于工作或金钱的话", drew.has("door")],
      ["crayons", "Own words", "Write a line of your own", "自己的话", "写一句属于自己的话", own.size > 0],
      ["rainbow", "Rainbow", "Practice fourteen days in a row", "彩虹", "连续练习十四天", run >= 14],
      ["balloon", "Red balloon", "Practice thirty days in a row", "红气球", "连续练习三十天", run >= 30],
      ["house", "Little house", "Journal ten times in one month", "小房子", "一个月写满十条日记", Object.values(perMonth).some((n) => n >= 10)],
      ["cake", "Birthday cake", "Spend one year with Puff", "生日蛋糕", "和棉棉在一起满一年", !!year],
    ].map((b) => ({ id: b[0], name: lang() === "en" ? b[1] : b[3], how: lang() === "en" ? b[2] : b[4], got: b[5] }));
  }
  let stuck = "";
  function renderBook() {
    const list = book(), host = $("#cr-book"), n = list.filter((b) => b.got).length;
    $("#calendar-drawer .cal-drawer-title").innerHTML = br(c("gotStickers", n));
    if (!list.some((b) => b.id === stuck)) stuck = (list.find((b) => b.got) || list[0]).id;
    host.innerHTML = `<div class="cr-binder"><div class="cr-holes" aria-hidden="true"></div><div class="cr-stickers">${list.map((b, i) => `<button type="button" data-id="${b.id}" class="${b.got ? "" : "is-off"}" style="--r:${((i * 37) % 19) - 9}deg;--i:${i}" aria-label="${esc(b.got ? b.name : `${b.name}, ${c("notYet")}`)}"><img alt="" src="${IMG(`st_${b.id}`)}"></button>`).join("")}</div></div><div class="cr-pick" aria-live="polite"></div>`;
    const pick = (id) => {
      stuck = id;
      const b = list.find((x) => x.id === id);
      host.querySelectorAll(".cr-stickers button").forEach((x) => { x.classList.toggle("is-on", x.dataset.id === id); x.setAttribute("aria-pressed", String(x.dataset.id === id)); });
      $(".cr-pick", host).innerHTML = `<img alt="" class="${b.got ? "" : "is-off"}" src="${IMG(`st_${b.id}`)}"><span><b>${esc(b.name)}</b><span>${esc(b.how)}</span></span>`;
    };
    host.querySelectorAll(".cr-stickers button").forEach((x) => x.addEventListener("click", () => pick(x.dataset.id)));
    pick(stuck);
  }
  function renderRecap() {
    const host = $("#cr-recap"), days = allDays(), now = new Date();
    let m = today().slice(0, 7);
    if (!days.some((d) => d.startsWith(m))) { const p = new Date(now.getFullYear(), now.getMonth() - 1, 1); const pk = keyOf(p).slice(0, 7); if (days.some((d) => d.startsWith(pk))) m = pk; }
    const name = new Date(`${m}-15T12:00:00`).toLocaleDateString(lang() === "en" ? "en-US" : "zh-CN", { month: "long" });
    const mine = days.filter((d) => d.startsWith(m));
    const reps = mine.reduce((a, d) => a + countOn(d), 0);
    const notes = diaryAll().filter((e) => keyOf(new Date(e.createdAt)).startsWith(m)).length;
    const said = {}, lines = read(DAY_LINE_KEY, {});
    mine.forEach((d) => { if (lines[d]) said[lines[d]] = (said[lines[d]] || 0) + countOn(d); });
    const most = Object.entries(said).sort((a, b) => b[1] - a[1])[0]?.[0];
    const arts = [];
    [...mine].reverse().forEach((d) => { const a = artOn(d); if (!arts.includes(a)) arts.push(a); });
    ALL_ART.forEach((a) => { if (arts.length < 6 && !arts.includes(a)) arts.push(`-${a}`); });
    $("#calendar-drawer .cal-drawer-title").innerHTML = br(c("recapTitle", name));
    const fmt = (n) => n.toLocaleString("en-US");
    host.innerHTML = `<div class="cr-month"><i class="cr-tape cr-tape-l"></i><i class="cr-tape cr-tape-r"></i>
      <div class="cr-mosaic" aria-hidden="true">${arts.slice(0, 6).map((a, i) => `<img alt="" style="--i:${i}" src="${IMG(a[0] === "-" ? `line_${a.slice(1)}` : `art_${a}`)}">`).join("")}</div>
      <div class="cr-sums">${[[mine.length, "rDays"], [reps, "rReps"], [notes, "rNotes"]].map(([n, k]) => `<span><b>${fmt(n)}</b><span>${esc(c(k))}</span></span>`).join("")}</div>
      <div class="cr-most"><span>${esc(c(most ? "mostSaid" : "lineNow"))}</span><b>${esc(most || currentLine() || c("emptyLine"))}</b><svg class="cr-wx" viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M4,12 C40,2 70,18 110,9 S180,4 220,11 S270,8 296,5"></path></svg></div></div>`;
    host.dataset.share = c("shareText", name, mine.length, fmt(reps));
  }
  async function shareMonth() {
    const text = $("#cr-recap").dataset.share || "";
    try {
      if (navigator.share) await navigator.share({ text });
      else { await navigator.clipboard.writeText(text); app()?.toast?.(c("shared")); }
    } catch {}
  }
  const DAY_BG = { flower: "#FFD0E0", door: "#FFE07A", heart: "#CDEBB4", moon: "#D5C6FA", orange: "#FFD9A8", path: "#CDEBB4", rainbow: "#BFE0FF", sea: "#BFE0FF" };
  function openDay(day) {
    let page = $("#cr-onday");
    if (!page) {
      page = document.createElement("section");
      page.id = "cr-onday";
      page.className = "cr-onday";
      $("#screen").appendChild(page);
    }
    const d = new Date(`${day}T12:00:00`), n = countOn(day), did = practiced(day), notes = diaryOn(day), art = artOn(day), loc = lang() === "en" ? "en-US" : "zh-CN";
    const line = read(DAY_LINE_KEY, {})[day] || (day === today() ? currentLine() : "");
    const said = did ? line || c(n ? "coloredIn" : "visualized") : c("dayBlank");
    page.style.setProperty("--bg", did ? DAY_BG[art] : "#E6E0EE");
    page.innerHTML = `<div class="cr-gr" aria-hidden="true"></div>
      <svg class="cr-doodle cr-wx" viewBox="0 0 390 844" preserveAspectRatio="xMidYMin meet" aria-hidden="true"><path pathLength="1" stroke="#1F47E6" stroke-width="6" d="M306,98 L322,52 L342,96 L300,68 L348,64 Z"></path><path pathLength="1" stroke="#F2413B" stroke-width="7" d="M300,452 C330,430 336,484 356,452 S376,440 384,458"></path></svg>
      <div class="cr-bar"><button type="button" class="cr-round cr-press cr-onday-back" aria-label="${esc(c("back"))}">${icon(ICON.left)}</button>
      <div class="cr-onday-nav"><button type="button" class="cr-press" aria-label="${esc(c("prevDay"))}">${icon(ICON.left)}</button><button type="button" class="cr-press" aria-label="${esc(c("nextDay"))}" ${day >= today() ? "disabled" : ""}>${icon(ICON.right)}</button></div></div>
      <h1>${esc(d.toLocaleDateString(loc, { weekday: "long" }))}<br>${esc(d.toLocaleDateString(loc, { month: "long", day: "numeric" }))}</h1>
      <div class="cr-onday-body"><div class="cr-onday-row"><div class="cr-polaroid"><i class="cr-tape"></i><img alt="" src="${IMG(`${did ? "art" : "line"}_${art}`)}"><b>${br(said)}</b></div>
      ${n ? `<div class="cr-times"><b>${n}</b><span>${esc(c("timesSaid", n))}</span></div>` : ""}</div>
      <div class="cr-onday-notes">${notes.map((e) => `<p class="cr-sticky cr-hand"><i class="cr-tape"></i>${esc(e.text)}</p>`).join("")}</div></div>
      <div class="cr-onday-puff" aria-hidden="true">${window.Puff ? window.Puff.renderSVG({ ...(app()?.getPuffLook?.() || {}), hold: "none", blanket: false, ...(did ? { eyes: "squeeze" } : {}) }) : ""}</div>`;
    page.hidden = false;
    const step = (by) => { const x = new Date(d); x.setDate(x.getDate() + by); openDay(keyOf(x)); page.classList.add(by < 0 ? "is-prev" : "is-next"); };
    page.classList.remove("is-prev", "is-next");
    $(".cr-onday-back", page).addEventListener("click", () => move("pop", () => { page.hidden = true; const cell = $(`#cal-grid [data-day="${day}"]`); if (cell) { pickDay(day, true); cell.focus({ preventScroll: true }); } }));
    const [a, b] = page.querySelectorAll(".cr-onday-nav button");
    a.addEventListener("click", () => step(-1));
    b.addEventListener("click", () => step(1));
    fit($(".cr-polaroid b", page), 26, 14, 58);
    if (!page.contains(document.activeElement)) $(".cr-onday-back", page).focus({ preventScroll: true });
  }

  /* ---------- affirm ---------- */
  const TAG_ST = { all: "crayons", money: "door", career: "path", love: "heart", relations: "bird", health: "orange", self: "flower", growth: "leaf", study: "crayons", family: "house", calm: "moon", peace: "moon", home: "house", travel: "balloon", __add__: "" };
  const DOODLE = (color, w, d) => `<svg class="cr-doodle cr-wx" viewBox="0 0 390 844" preserveAspectRatio="xMidYMin meet" aria-hidden="true"><path class="cr-slow" pathLength="1" stroke="${color}" stroke-width="${w}" d="${d}"></path></svg>`;
  function myLines() {
    const line = currentLine();
    const mine = read(LINES_KEY, []);
    if (line && mine[0] !== line) { const next = [line, ...mine.filter((x) => x !== line)].slice(0, 40); store(LINES_KEY, next); return next; }
    return mine;
  }
  let deckAt = 0, deckKey = "";
  function deckLines() {
    const old = (state().affirmHistory || []).map((h) => String(h.text || "").trim()).filter((x) => x && x.length <= 80);
    const all = [...new Set([...myLines(), ...old, ...c("starters")])];
    const tag = $("#history-tag-bar .is-active")?.dataset.tag || "all";
    if (tag === "all") return all;
    const hist = state().affirmHistory || [];
    return all.filter((x) => (app()?.tagsFor?.(x) || []).includes(tag) || hist.some((h) => h.text === x && (h.tags || []).includes(tag)));
  }
  function renderDeck() {
    const body = $("#page-affirm-history .affirm-body");
    if (!body) return;
    let box = $("#cr-deck");
    if (!box) {
      box = document.createElement("section");
      box.id = "cr-deck";
      box.innerHTML = `${DOODLE("#2F55E8", 15, "M-20,330 C60,200 130,190 104,290 C76,400 20,470 60,470 C130,466 200,170 262,196 C318,222 90,560 150,590 C220,620 330,230 380,260 C430,290 220,640 280,660 C330,672 390,520 420,450")}<div class="cr-cards"></div><div class="cr-deck-nav"><button type="button" class="cr-out cr-press">${icon(ICON.left)}</button><button type="button" class="cr-go cr-press"></button><button type="button" class="cr-out cr-press">${icon(ICON.right)}</button></div>`;
      body.prepend($(".history-tag-scroll-wrap", body), $("#history-tag-add-form"), box);
      const [prev, go, next] = box.querySelectorAll(".cr-deck-nav button");
      prev.addEventListener("click", () => turn(-1));
      next.addEventListener("click", () => turn(1));
      go.addEventListener("click", () => {
        const text = deckLines()[deckAt];
        if (!text) { app()?.writeLine?.("robotic"); return; }
        move("up", () => {
          if (text !== currentLine()) { app()?.setRobotic?.(text); deckAt = 0; }
          app()?.goHome?.();
          app()?.startRitual?.("robotic");
        });
      });
      swipeDeck($(".cr-cards", box));
    }
    const [prev, go, next] = box.querySelectorAll(".cr-deck-nav button");
    prev.setAttribute("aria-label", c("prev"));
    next.setAttribute("aria-label", c("next"));
    const lines = deckLines(), key = lines.join("|") + lang();
    if (key !== deckKey) { deckKey = key; deckAt = 0; $(".cr-cards", box).innerHTML = lines.length ? lines.map(cardHTML).join("") : `<div class="cr-line-card cr-blank-card" data-i="0">${icon(ICON.plus)}<b>${br(c("emptyTag"))}</b></div>`; }
    go.textContent = c(lines.length ? "practice" : "writeOne");
    prev.disabled = next.disabled = lines.length < 2;
    layDeck();
  }
  function cardHTML(text, i) {
    const art = artFor(text), tag = (app()?.tagsFor?.(text) || [])[0], label = $(`#history-tag-bar [data-tag="${CSS.escape(tag || "-")}"]`)?.textContent || "";
    const now = text === currentLine();
    const mine = !now && read(LINES_KEY, []).includes(text);
    return `<div class="cr-line-card" data-i="${i}" style="--paper:${PAPER[art]}"><div class="cr-gr" aria-hidden="true"></div><img alt="" draggable="false" src="${IMG(`art_${art}`)}"><span class="cr-line-tag">${esc(now ? c("using") : label)}</span><b>${esc(text)}</b>${mine ? `<button type="button" class="cr-forget" aria-label="${esc(c("forget"))}">${icon(ICON.close)}</button>` : ""}</div>`;
  }
  function layDeck() {
    const cards = [...document.querySelectorAll("#cr-deck .cr-line-card")], n = cards.length;
    cards.forEach((el, i) => {
      const d = (i - deckAt + n) % n, out = n > 3 && d === n - 1;
      el.style.zIndex = out ? 40 : 20 - Math.min(d, 19);
      el.style.opacity = out || d > 2 ? 0 : 1;
      el.style.transform = out ? "translateX(-440px) rotate(-26deg)" : `rotate(${[-2, 4, -6, 3][d] || 0}deg) scale(${1 - Math.min(d, 3) * 0.03})`;
      el.setAttribute("aria-hidden", String(d !== 0));
      el.inert = d !== 0;
      if (d < 3) { const b = $("b", el); if (b && !b.dataset.fit && b.clientWidth) { b.dataset.fit = 1; fit(b, 43, 16, Math.max(48, el.clientHeight - b.offsetTop - 12)); } }
    });
  }
  function turn(by) {
    const n = document.querySelectorAll("#cr-deck .cr-line-card").length;
    if (n < 2) return;
    deckAt = (deckAt + by + n) % n;
    layDeck();
  }
  function swipeDeck(host) {
    let el = null, x0 = 0, y0 = 0, dx = 0, on = false;
    host.addEventListener("pointerdown", (e) => {
      const card = e.target.closest(".cr-line-card");
      if (!card || Number(card.dataset.i) !== deckAt || e.target.closest("button")) return;
      el = card; x0 = e.clientX; y0 = e.clientY; dx = 0; on = false;
    });
    host.addEventListener("pointermove", (e) => {
      if (!el) return;
      dx = e.clientX - x0;
      if (!on) {
        if (Math.abs(dx) < 8) return;
        if (Math.abs(e.clientY - y0) > Math.abs(dx)) { el = null; return; }
        on = true;
        try { el.setPointerCapture(e.pointerId); } catch {}
      }
      el.style.transition = "none";
      el.style.transform = `translateX(${dx}px) rotate(${dx / 16 - 2}deg)`;
    });
    const up = () => {
      if (!el) return;
      el.style.transition = "";
      const far = on && Math.abs(dx) > 60;
      el = null;
      if (far) turn(dx < 0 ? 1 : -1); else layDeck();
    };
    host.addEventListener("pointerup", up);
    host.addEventListener("pointercancel", up);
    host.addEventListener("click", (e) => {
      if (e.target.closest(".cr-blank-card")) { app()?.writeLine?.("robotic"); return; }
      const x = e.target.closest(".cr-forget");
      if (!x) return;
      const text = deckLines()[deckAt];
      store(LINES_KEY, read(LINES_KEY, []).filter((l) => l !== text));
      deckKey = "";
      renderDeck();
    });
  }
  function decorateAffirm() {
    const page = $("#page-affirm-history");
    if (!page || page.hidden) return;
    page.querySelectorAll("#history-tag-bar .history-tag-chip").forEach((b) => {
      if ($("img", b) || b.dataset.tag === "__add__") return;
      $("i", b)?.remove();
      b.insertAdjacentHTML("afterbegin", `<img alt="" src="${IMG(`st_${TAG_ST[b.dataset.tag] || "star"}`)}">`);
      b.setAttribute("aria-pressed", String(b.classList.contains("is-active")));
    });
    renderDeck();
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
  const PICKS = ["rainbow", "sea", "heart", "flower", "path", "moon", "orange", "door"];
  function buildCompose() {
    const page = $("#page-affirm-edit"), card = $(".edit-compose-card"), input = $("#affirm-input");
    if (!page || !card || !input || $(".cr-own", page)) return;
    page.insertAdjacentHTML("afterbegin", DOODLE("#FFC1D6", 22, "M-20,300 C60,200 60,460 130,470 C200,480 250,150 320,190 C390,230 240,480 420,430"));
    card.insertAdjacentHTML("beforebegin", `<div class="cr-own"><div class="cr-own-puff" aria-hidden="true"></div><div class="cr-own-card"><div class="cr-gr" aria-hidden="true"></div><img alt=""><b></b></div></div><div class="cr-draws" role="group">${PICKS.map((a) => `<button type="button" class="cr-press" data-art="${a}"><img alt="" src="${IMG(`art_${a}`)}"></button>`).join("")}</div>`);
    card.insertAdjacentHTML("afterend", '<p class="cr-hand cr-own-hint"></p>');
    $(".page-header", page).appendChild($(".edit-kind-tabs", page));
    const own = $(".cr-own-card", page), save = $("#save-affirm"), tab = $("#edit-kind-robotic");
    let chosen = "";
    const paint = () => {
      const text = input.value.trim(), art = chosen || (text ? artFor(text) : "rainbow");
      $("img", own).src = IMG(`${text || chosen ? "art" : "line"}_${art}`);
      own.style.setProperty("--paper", PAPER[art]);
      const b = $("b", own);
      b.textContent = text || c("ownEmpty");
      b.classList.toggle("is-empty", !text);
      if (own.offsetParent) fit(b, 36, 15, Math.max(40, own.clientHeight - b.offsetTop - 10));
      page.querySelectorAll(".cr-draws button").forEach((x) => { x.setAttribute("aria-pressed", String(x.dataset.art === art)); x.setAttribute("aria-label", c("arts")[x.dataset.art]); });
      input.classList.toggle("is-long", input.value.length > 70);
    };
    const kindOf = () => {
      page.dataset.kind = tab.classList.contains("is-active") ? "robotic" : "story";
      const title = $(".edit-title-pill", page);
      title.removeAttribute("data-i18n");
      title.textContent = c(page.dataset.kind === "robotic" ? "ownTitle" : "yourStory");
      save.removeAttribute("data-i18n");
      save.textContent = c(page.dataset.kind === "robotic" ? "ownSave" : "storySave");
      $(".cr-own-hint", page).textContent = c("ownHint");
      $(".cr-draws", page).setAttribute("aria-label", c("pickArt"));
      paint();
    };
    input.addEventListener("input", paint);
    page.querySelectorAll(".cr-draws button").forEach((b) => b.addEventListener("click", () => { chosen = b.dataset.art; paint(); }));
    save.addEventListener("click", () => {
      const text = input.value.trim();
      if (!text || page.dataset.kind !== "robotic") return;
      myLines();
      if (chosen) { const map = read(LINE_ART_KEY, {}); map[text] = chosen; store(LINE_ART_KEY, map); deckKey = ""; }
    }, true);
    new MutationObserver(kindOf).observe(tab, { attributes: true, attributeFilter: ["class"] });
    new MutationObserver(() => {
      if (page.hidden) return;
      chosen = "";
      $(".cr-own-puff", page).innerHTML = window.Puff ? window.Puff.renderSVG({ ...(app()?.getPuffLook?.() || {}), hold: "none", blanket: false }) : "";
      kindOf();
      $(".edit-body", page).scrollTop = 0;
    }).observe(page, { attributes: true, attributeFilter: ["hidden"] });
    kindOf();
  }

  /* ---------- journal ---------- */
  let asker = null;
  function buildAsk() {
    const el = document.createElement("div");
    el.className = "cr-ask";
    el.innerHTML = `<span class="cr-tape" aria-hidden="true"></span><textarea rows="2" maxlength="2000"></textarea><div class="cr-ask-row"><button type="button" class="cr-prompt cr-press"></button><button type="button" class="cr-prompt cr-press"></button><button type="button" class="cr-ask-save cr-press">${icon(ICON.down)}</button></div>`;
    const field = $("textarea", el), save = $(".cr-ask-save", el);
    const grow = () => { field.style.height = "72px"; field.style.height = `${Math.min(216, Math.max(72, Math.ceil(field.scrollHeight / 36) * 36))}px`; save.disabled = !field.value.trim(); };
    field.addEventListener("input", grow);
    el.querySelectorAll(".cr-prompt").forEach((b) => b.addEventListener("click", () => {
      const cur = field.value.trim();
      field.value = `${cur ? `${cur}\n` : ""}${b.textContent}${lang() === "en" ? ": " : "："}`;
      grow();
      field.focus();
      field.setSelectionRange(field.value.length, field.value.length);
    }));
    // saving goes through the page the app already has, so entries are kept one way only
    save.addEventListener("click", () => {
      const input = $("#diary-input"), keep = $("#diary-save");
      if (!field.value.trim() || !input || !keep) return;
      input.value = field.value;
      field.value = "";
      grow();
      field.blur();
      keep.click();
    });
    return el;
  }
  function paintAsk() {
    const field = $("textarea", asker), save = $(".cr-ask-save", asker);
    field.placeholder = c("ask");
    field.setAttribute("aria-label", c("askLabel"));
    save.setAttribute("aria-label", c("askSave"));
    save.disabled = !field.value.trim();
    asker.querySelectorAll(".cr-prompt").forEach((b, i) => { b.textContent = c("prompts")[i]; });
  }
  function buildJournal() {
    const page = $("#page-diary"), sheet = $("#diary-sheet"), input = $("#diary-input");
    if (!page || !sheet || $(".cr-window", page)) return;
    page.insertAdjacentHTML("afterbegin", '<div class="cr-window cr-fd" aria-hidden="true"></div>');
    $(".diary-compose-actions", sheet).insertAdjacentHTML("beforebegin", '<div class="cr-sheet-prompts"><button type="button" class="cr-prompt cr-press"></button><button type="button" class="cr-prompt cr-press"></button></div>');
    sheet.insertAdjacentHTML("beforeend", '<div class="cr-sheet-puff" aria-hidden="true"></div>');
    const prompts = [...sheet.querySelectorAll(".cr-prompt")];
    prompts.forEach((b) => b.addEventListener("click", () => {
      const cur = input.value.trim();
      input.value = `${cur ? `${cur}\n` : ""}${b.textContent}${lang() === "en" ? ": " : "："}`;
      input.focus();
    }));
    new MutationObserver(() => {
      if (sheet.hidden) return;
      prompts.forEach((b, i) => { b.textContent = c("prompts")[i]; });
      $(".cr-sheet-puff", sheet).innerHTML = window.Puff ? window.Puff.renderSVG({ ...(app()?.getPuffLook?.() || {}), hold: "none", blanket: false }) : "";
    }).observe(sheet, { attributes: true, attributeFilter: ["hidden"] });
  }
  function decorateDiary() {
    const list = $("#diary-list");
    if (!list) return;
    if (!asker) asker = buildAsk();
    list.prepend(asker);
    paintAsk();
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
    wireMoves();
    buildCompose();
    buildJournal();
    buildTabs();
    window.PuffMe?.build();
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

  window.PuffCrayon = { wipe, move, fit, sheet: makeSheet, home: renderHome, look, calendar: decorateCalendar, affirm: decorateAffirm, diary: decorateDiary, artFor, artOn, img: IMG, stickerToday: () => stickerOn(today()) };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
