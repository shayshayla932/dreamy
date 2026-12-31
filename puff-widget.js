/* =========================================================================
   Home-screen widgets: tells the phone what to draw and offers to add them.
   The drawing itself is native (android/.../PuffWidgetArt.java and
   ios-widget/PuffWidgetArt.swift). In a browser this file does nothing.
   ========================================================================= */
(function () {
  "use strict";
  const app = () => window.PuffApp;
  const lang = () => (app()?.getLocale?.() === "zh" ? "zh" : "en");
  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch { return fallback; } };
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (x) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[x]);
  const keyOf = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const COPY = {
    en: {
      row: "Widgets", rowSub: "Puff on your home screen", title: "Puff on your home screen",
      checkin: "Check in", checkinSub: "Puff waits for you, with your streak and your week",
      line: "Today’s line", lineSub: "Your affirmation, colored in as you practice",
      add: "Add", how: { android: "Touch and hold an empty spot on your home screen, tap Widgets, then find Puff.", ios: "Touch and hold an empty spot on your home screen, tap Edit, then Add Widget, and find Puff." },
    },
    zh: {
      row: "桌面小组件", rowSub: "把棉棉放到手机桌面", title: "把棉棉放到桌面",
      checkin: "今天涂了吗", checkinSub: "棉棉在桌面等你，还能看到连续天数和这一周",
      line: "今天的句子", lineSub: "你的肯定语，练习时一笔笔涂上颜色",
      add: "添加", how: { android: "长按桌面空白处，点“小组件”，找到 Puff。", ios: "长按桌面空白处，点“编辑”，再点“添加小组件”，找到 Puff。" },
    },
  };
  const c = (k) => COPY[lang()][k];

  /* ---------- the phone's side: a synchronous object on Android, a plugin on iOS ---------- */
  function phone() {
    const N = window.AffirmNative;
    if (N && typeof N.syncWidgetState === "function") {
      return {
        kind: "android",
        state: (json) => N.syncWidgetState(json),
        puff: async (face, png) => N.saveWidgetPuff(face, png),
        canPin: () => !!N.canPinWidget(),
        pin: (k) => N.pinWidget(k),
      };
    }
    const P = window.Capacitor?.Plugins?.PuffWidget;
    if (P && window.Capacitor?.getPlatform?.() === "ios") {
      return {
        kind: "ios",
        state: (json) => P.syncState({ json }),
        puff: async (face, png) => (await P.savePuff({ face, png })).ok,
        canPin: () => false,
        pin: () => false,
      };
    }
    return null;
  }

  /* ---------- what the widgets need to know ---------- */
  function snapshot() {
    const cr = window.PuffCrayon || {};
    const st = app()?.getState?.() || {};
    const look = app()?.getPuffLook?.() || {};
    const act = window.PuffUI?.activity?.() || { streak: 0, days: 0, set: new Set() };
    const artOf = (t) => cr.artFor?.(t) || "flower";
    const line = String(st.roboticAffirmation || st.affirmation || "").trim().slice(0, 160);
    const days = {};
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const k = keyOf(d);
      if (act.set.has(k)) days[k] = cr.artOn?.(k) || "flower";
    }
    const today = keyOf(new Date());
    const rit = st.ritualDays?.[today] || {};
    const seen = new Set([line, ""]);
    const lines = [];
    const saved = [...read("puff-lines-v1", []), ...(st.affirmHistory || [])];
    for (const x of saved) {
      const t = String(typeof x === "string" ? x : x?.text || "").trim();
      if (seen.has(t) || t.length > 160 || lines.length >= 12) continue;
      seen.add(t);
      lines.push({ t, a: artOf(t) });
    }
    return {
      lang: lang(), line, art: artOf(line), streak: act.streak,
      last: [...act.set].filter((k) => k <= today).sort().pop() || "",
      full: rit.robotic || rit.visual || Number(st.days?.[today]) >= 33 ? today : "",
      count: Number(st.days?.[today]) || 0, today,
      days, lines,
      wide: look.back === "wings" || look.hold === "wand", // these reach past Puff's body
    };
  }

  /* ---------- Puff as dressed right now, one picture per face ---------- */
  const asData = async (url) => {
    const blob = await (await fetch(url)).blob();
    return new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(blob); });
  };
  async function portrait(look, face) {
    const box = document.createElement("div");
    box.innerHTML = window.Puff.renderSVG({ ...look, hold: look.hold === "pillow" ? "none" : look.hold, eyes: face === "happy" ? "squeeze" : "auto", standalone: true });
    const svg = box.firstElementChild;
    if (face === "asleep") {
      svg.querySelector(".pf-g-awake")?.setAttribute("display", "none");
      svg.querySelector(".pf-g-sleep")?.setAttribute("display", "inline");
    }
    svg.setAttribute("viewBox", "-40 -40 320 320"); // room for wings; the native side knows this margin
    svg.querySelectorAll(".pf-z").forEach((z) => z.remove());
    for (const im of svg.querySelectorAll("image")) im.setAttribute("href", await asData(im.getAttribute("href")));
    const img = new Image();
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 720;
    canvas.getContext("2d").drawImage(img, 0, 0, 720, 720);
    return canvas.toDataURL("image/png").split(",")[1];
  }

  let sentState = "", sentLook = "", busy = false;
  async function sync() {
    const to = phone();
    if (!to || !app() || busy) return;
    busy = true;
    try {
      const look = app().getPuffLook?.();
      const lookKey = look && window.Puff ? window.Puff.renderSVG(look).replace(/pf\d+/g, "") : "";
      let dressed = false;
      if (lookKey && lookKey !== sentLook) {
        try {
          let ok = true;
          for (const face of ["awake", "happy", "asleep"]) ok = (await to.puff(face, await portrait(look, face))) && ok;
          if (ok) { sentLook = lookKey; dressed = true; }
        } catch {} // the widget keeps the last Puff it was given
      }
      const json = JSON.stringify(snapshot());
      if (dressed || json !== sentState) { await to.state(json); sentState = json; }
    } catch {} finally { busy = false; }
  }
  let timer = 0;
  const soon = () => { clearTimeout(timer); timer = setTimeout(sync, 1200); };

  /* ---------- a row on the Me page, and the sheet it opens ---------- */
  function row() {
    if (!phone()) return "";
    return `<button type="button" class="me-row" data-puff-widgets><img class="me-st" alt="" src="assets/crayon/st_star.webp"><span class="me-copy"><b>${esc(c("row"))}</b><small>${esc(c("rowSub"))}</small></span><svg class="cr-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9.500 5.500 16 12l-6.500 6.500"></path></svg></button>`;
  }
  function open() {
    const to = phone();
    const pin = !!to?.canPin();
    const box = document.createElement("div");
    box.className = "pw-list";
    box.innerHTML = ["checkin", "line"].map((k) => `
      <section class="pw-item">
        <img alt="" src="assets/widgets/preview_${k}.webp" width="344" height="172">
        <div><span class="me-copy"><b>${esc(c(k))}</b><small>${esc(c(`${k}Sub`))}</small></span>${pin ? `<button type="button" class="cr-press pw-add" data-pin="${k}" aria-label="${esc(`${c("add")}${lang() === "en" ? ": " : "："}${c(k)}`)}">${esc(c("add"))}</button>` : ""}</div>
      </section>`).join("") + (pin ? "" : `<p class="pw-how">${esc(c("how")[to?.kind || "android"])}</p>`);
    const s = window.PuffMe.sheet(c("title"), box);
    box.addEventListener("click", (e) => {
      const b = e.target.closest("[data-pin]");
      if (!b) return;
      if (to.pin(b.dataset.pin)) { s.close(); return; }
      if (!box.querySelector(".pw-how")) box.insertAdjacentHTML("beforeend", `<p class="pw-how">${esc(c("how").android)}</p>`);
    });
  }
  document.addEventListener("click", (e) => { if (e.target.closest?.("[data-puff-widgets]")) open(); else soon(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) { clearTimeout(timer); sync(); } });
  window.addEventListener("load", soon);

  window.PuffWidget = { sync, row, open, snapshot };
})();
