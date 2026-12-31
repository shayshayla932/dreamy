/* =========================================================================
   Me — one page to dress Puff and change every small setting in place.
   Rule: a choice with a few answers is made on its row; a page of its own is
   only for things you read or write. The real switches still belong to app.js
   and puff-redesign.js; this page presses them.
   ========================================================================= */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const app = () => window.PuffApp;
  const ui = () => window.PuffUI || {};
  const cr = () => window.PuffCrayon || {};
  const lang = () => (app()?.getLocale?.() === "zh" ? "zh" : "en");
  const still = () => !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (x) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[x]);
  const COPY = {
    en: {
      crayons: "Puff's color", colors: { pink: "Pink", white: "White", black: "Black", blue: "Blue", green: "Green", orange: "Orange", rose: "Rose" },
      wearing: "What Puff wears", wear: { hat: "Beanie", glasses: "Glasses", headphones: "Music", blanket: "Blanket", laptop: "Laptop", pillow: "Pillow" }, dice: "Surprise",
      streak: (n) => (n === 1 ? "1-day streak" : `${n}-day streak`), days: (n) => (n === 1 ? "1 day colored in" : `${n} days colored in`),
      everyday: "Every day", reminder: "Reminder", time: "Reminder time", blocked: "Turn on notifications for Puff in your phone's settings", webRemind: "Saved. Reminders ring in the phone app.",
      sky: "Sky", skies: { auto: "Same as phone", day: "Day", night: "Night" }, language: "Language",
      phone: "On your phone", appIcon: "App icon", icons: { default: "Default", squeeze: "Squeeze", line: "Line" }, iconDone: "Icon changed", iconWeb: "Icons change in the installed Android app",
      bg: "Background", bgHome: "Home", bgChat: "Chat", bgPick: "Choose a photo", bgBack: "Use the drawing again",
      more: "You and Puff", profileN: (n) => (n ? `What Puff knows about you, ${n} of 6` : "Tell Puff what you want"),
      account: "Account & data", signedOut: "Your pages are only on this phone", signIn: "Sign in", privacy: "How your data is kept",
      close: "Close",
    },
    zh: {
      crayons: "棉棉的颜色", colors: { pink: "粉色", white: "白色", black: "黑色", blue: "浅蓝", green: "草绿", orange: "橙色", rose: "玫红" },
      wearing: "棉棉的穿戴", wear: { hat: "帽子", glasses: "眼镜", headphones: "耳机", blanket: "毯子", laptop: "电脑", pillow: "抱枕" }, dice: "随机",
      streak: (n) => `连续 ${n} 天`, days: (n) => `涂过 ${n} 天`,
      everyday: "每一天", reminder: "每日提醒", time: "提醒时间", blocked: "请在手机设置里允许棉棉发送通知", webRemind: "已保存，提醒会在手机 App 里响",
      sky: "天色", skies: { auto: "跟随手机", day: "白天", night: "夜晚" }, language: "语言",
      phone: "在你的手机上", appIcon: "应用图标", icons: { default: "默认", squeeze: "捏捏", line: "一笔" }, iconDone: "图标已更换", iconWeb: "安装 Android App 后可以更换图标",
      bg: "背景", bgHome: "首页", bgChat: "聊天", bgPick: "选一张照片", bgBack: "换回插画",
      more: "你和棉棉", profileN: (n) => (n ? `棉棉眼里的你，填了 ${n} / 6` : "告诉棉棉你想要什么"),
      account: "账号与数据", signedOut: "内容只存在这台手机上", signIn: "登录", privacy: "数据怎么保存",
      close: "关闭",
    },
  };
  const c = (k, v) => { const x = COPY[lang()][k]; return typeof x === "function" ? x(v) : x; };
  const HOLD = { laptop: 1, pillow: 1 };
  const WAX = { pink: "#ffabc8", white: "#f6f1ec", black: "#47404f", blue: "#9fd0f6", green: "#a2d672", orange: "#ffab55", rose: "#f0568f" };
  const G = {
    auto: "M8 3.500h8a1.500 1.500 0 0 1 1.500 1.500v14a1.500 1.500 0 0 1-1.500 1.500H8A1.500 1.500 0 0 1 6.500 19V5A1.500 1.500 0 0 1 8 3.500M10.500 17.500h3",
    day: "M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8M12 2.800v1.700M12 19.500v1.700M2.800 12h1.700M19.500 12h1.700M5.500 5.500l1.200 1.200M17.300 17.300l1.200 1.200M18.500 5.500l-1.200 1.200M6.700 17.300l-1.200 1.200",
    night: "M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10",
    right: "M9.500 5.500 16 12l-6.500 6.500", dice: "M7 4.500h10A2.500 2.500 0 0 1 19.500 7v10a2.500 2.500 0 0 1-2.500 2.500H7A2.500 2.500 0 0 1 4.500 17V7A2.500 2.500 0 0 1 7 4.500M9 9h.01M15 15h.01M12 12h.01M15 9h.01M9 15h.01",
  };
  const ic = (d) => `<svg class="cr-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"></path></svg>`;
  const st = (n) => `<img class="me-st" alt="" src="assets/crayon/st_${n}.webp">`;
  const crayon = (k) => `<svg viewBox="0 0 34 78" aria-hidden="true"><path d="M8,26 L14,8 Q17,3 20,8 L26,26 Z" fill="${WAX[k]}"></path><path d="M4,26 H30 V84 H4 Z" fill="${WAX[k]}"></path><path d="M4,34 H30 M4,42 H30" stroke="#17141c" stroke-opacity=".28" stroke-width="3"></path></svg>`;

  /* ---------- a sheet of paper that comes up from the bottom, for a short read or a small choice ---------- */
  let sheetNow = null;
  function sheet(title, content) {
    sheetNow?.close(true);
    const from = document.activeElement;
    const el = document.createElement("div");
    el.className = "cr-bs";
    el.innerHTML = `<div class="cr-bs-panel" role="dialog" aria-modal="true" tabindex="-1"><div class="cr-bs-head"><h2></h2><button type="button" class="cr-round cr-press" aria-label="${esc(c("close"))}">${ic("M6.500 6.500l11 11M17.500 6.500l-11 11")}</button></div><div class="cr-bs-body"></div></div>`;
    const panel = $(".cr-bs-panel", el), head = $(".cr-bs-head", el), body = $(".cr-bs-body", el);
    $("h2", el).textContent = title;
    panel.setAttribute("aria-label", title);
    body.append(content);
    document.body.appendChild(el);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("is-in")));
    panel.focus({ preventScroll: true });
    const close = (now) => {
      if (sheetNow !== me) return;
      sheetNow = null;
      document.removeEventListener("keydown", key);
      panel.style.transform = "";
      el.classList.remove("is-in", "is-drag");
      setTimeout(() => el.remove(), now === true || still() ? 0 : 320);
      if (from?.isConnected) from.focus({ preventScroll: true });
    };
    const key = (e) => {
      if (e.key === "Escape") { close(); return; }
      if (e.key !== "Tab") return;
      const all = $$("button, a[href], input", panel).filter((x) => x.offsetParent);
      const edge = e.shiftKey ? all[0] : all[all.length - 1];
      if (document.activeElement === edge || document.activeElement === panel) { e.preventDefault(); (e.shiftKey ? all[all.length - 1] : all[0])?.focus(); }
    };
    document.addEventListener("keydown", key);
    el.addEventListener("click", (e) => { if (e.target === el) close(); });
    $("button", head).addEventListener("click", close);
    let y0 = null, t0 = 0;
    head.addEventListener("pointerdown", (e) => { if (e.target.closest("button")) return; y0 = e.clientY; t0 = e.timeStamp; head.setPointerCapture(e.pointerId); el.classList.add("is-drag"); });
    head.addEventListener("pointermove", (e) => { if (y0 !== null) panel.style.transform = `translateY(${Math.max(0, e.clientY - y0)}px)`; });
    const drop = (e) => {
      if (y0 === null) return;
      const d = e.clientY - y0, fast = d / Math.max(1, e.timeStamp - t0) > 0.5;
      y0 = null;
      el.classList.remove("is-drag");
      panel.style.transform = "";
      if (e.type === "pointerup" && (d > 110 || (fast && d > 24))) close();
    };
    head.addEventListener("pointerup", drop);
    head.addEventListener("pointercancel", drop);
    const me = { close, el };
    sheetNow = me;
    return me;
  }

  /* ---------- dressing Puff ---------- */
  const look = () => app()?.getPuffLook?.() || {};
  const press = (sel) => $(`#pingu-preset-grid ${sel}`)?.click();
  function hop() {
    if (still()) return;
    $(".cr-me-puff")?.animate?.([{ transform: "none" }, { transform: "scale(1.09,.88)", offset: 0.22 }, { transform: "translateY(-16px) scale(.96,1.06)", offset: 0.5 }, { transform: "scale(1.04,.95)", offset: 0.78 }, { transform: "none" }], { duration: 560, easing: "ease-out" });
  }
  function dress(l = look()) {
    const host = $(".cr-me-puff"), box = $("#me");
    if (!host || !window.Puff) return;
    host.innerHTML = window.Puff.renderSVG(l);
    if (!box || !box.childElementCount) return;
    $$("[data-wax]", box).forEach((b) => { const on = b.dataset.wax === l.color; b.setAttribute("aria-checked", String(on)); b.tabIndex = on ? 0 : -1; });
    $$("[data-put]", box).forEach((b) => {
      const k = b.dataset.put, on = HOLD[k] ? l.hold === k : !!l[k];
      b.setAttribute("aria-pressed", String(on));
      if (b.dataset.of !== l.color) { b.dataset.of = l.color; $(".me-mini", b).innerHTML = window.Puff.renderSVG({ color: l.color, hat: k === "hat", glasses: k === "glasses", headphones: k === "headphones", blanket: k === "blanket", hold: HOLD[k] ? k : "none" }); }
    });
  }

  /* ---------- the page ---------- */
  const row = (art, title, right, sub = "", id = "") => `<div class="me-row"${id ? ` id="${id}"` : ""}>${st(art)}<span class="me-copy"><b>${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</span>${right}</div>`;
  const link = (go, art, title, sub, end = "") => `<button type="button" class="me-row" data-go-to="${go}">${st(art)}<span class="me-copy"><b>${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</span>${end || ic(G.right)}</button>`;
  const seg = (name, items, on, label) => `<span class="me-seg" role="radiogroup" aria-label="${esc(label)}">${items.map(([v, inner, aria]) => `<button type="button" role="radio" data-${name}="${v}" aria-checked="${v === on}" tabindex="${v === on ? 0 : -1}"${aria ? ` aria-label="${esc(aria)}"` : ""}>${inner}</button>`).join("")}</span>`;
  const pad = (n) => String(n).padStart(2, "0");
  const thumb = (which) => {
    return `<button type="button" class="me-thumb cr-press" data-bg="${which}"><i></i><span>${esc(c(which === "home" ? "bgHome" : "bgChat"))}</span></button>`;
  };
  function render() {
    const box = $("#me");
    if (!box) return;
    const r = ui().reminder?.get?.() || { on: false, hour: 8, minute: 0 };
    const signed = !!app()?.hasSession?.();
    const prof = Object.values(app()?.getAi?.()?.coachProfile || {}).filter((x) => String(x || "").trim()).length;
    box.innerHTML = `
      <section class="me-closet"><i class="cr-tape" aria-hidden="true"></i>
        <div class="me-wax" role="radiogroup" aria-label="${esc(c("crayons"))}">${Object.keys(WAX).map((k) => `<button type="button" role="radio" data-wax="${k}" aria-label="${esc(c("colors")[k])}">${crayon(k)}</button>`).join("")}</div>
        <div class="me-wear" role="group" aria-label="${esc(c("wearing"))}">${Object.keys(c("wear")).map((k) => `<button type="button" class="cr-press" data-put="${k}"><span class="me-mini" aria-hidden="true"></span><span>${esc(c("wear")[k])}</span></button>`).join("")}<button type="button" class="cr-press me-dice"><span class="me-mini" aria-hidden="true">${ic(G.dice)}</span><span>${esc(c("dice"))}</span></button></div>
      </section>
      <h2>${esc(c("everyday"))}</h2>
      <section class="me-group">
        ${row("bell", c("reminder"), `<input type="time" class="me-time" aria-label="${esc(c("time"))}" value="${pad(r.hour)}:${pad(r.minute)}"${r.on ? "" : " hidden"}><button type="button" class="me-switch" role="switch" aria-checked="${!!r.on}" aria-label="${esc(c("reminder"))}"><i></i></button>`)}
        ${row("moon", c("sky"), seg("sky-is", ["auto", "day", "night"].map((k) => [k, ic(G[k]), c("skies")[k]]), ui().skyMode?.() || "auto", c("sky")))}
        ${row("bird", c("language"), seg("tongue", [["en", "English", ""], ["zh", "中文", ""]], lang(), c("language")))}
      </section>
      <h2>${esc(c("phone"))}</h2>
      <section class="me-group">
        ${row("door", c("appIcon"), `<span class="me-icons" role="radiogroup" aria-label="${esc(c("appIcon"))}">${["default", "squeeze", "line"].map((k) => { const on = $(`[data-app-icon="${k}"]`)?.getAttribute("aria-checked") === "true"; return `<button type="button" role="radio" class="cr-press" data-icon-is="${k}" aria-checked="${on}" tabindex="${on ? 0 : -1}" aria-label="${esc(c("icons")[k])}"><img alt="" src="assets/app-icons/preview-${k}.png"></button>`; }).join("")}</span>`)}
        ${row("rainbow", c("bg"), `<span class="me-thumbs">${thumb("home")}${thumb("chat")}</span>`, "", "me-bg")}
        ${window.PuffWidget?.row() || ""}
      </section>
      <div class="me-plus"></div>
      <h2>${esc(c("more"))}</h2>
      <section class="me-group">
        ${link("profile", "flower", app()?.t?.("profileTitle") || "", c("profileN", prof))}
        ${link("auth", "house", c("account"), signed ? ui().syncText?.() || "" : c("signedOut"), signed ? "" : `<span class="me-pill">${esc(c("signIn"))}</span>`)}
        ${link("faq", "letter", app()?.t?.("faq") || "", "")}
        ${link("privacy", "leaf", c("privacy"), "")}
      </section>`;
    paintThumbs();
    const top = $(".user-center-head h1"), who = $("#user-center-name")?.textContent || "";
    if (top) { top.removeAttribute("data-i18n"); top.textContent = lang() === "en" ? `${who} and Puff` : `${who}和棉棉`; }
    const n = window.PuffUI?.activity?.() || { streak: 0, days: 0 };
    const sub = $(".me-sub");
    if (sub) sub.textContent = [n.streak ? c("streak", n.streak) : "", n.days ? c("days", n.days) : ""].filter(Boolean).join(lang() === "en" ? " · " : "，");
    dress();
    movePlus();
  }
  // the plus card belongs to puff-redesign.js, which redraws it; it only gets a place here
  function movePlus() {
    const slot = $(".me-plus"), card = $("#pz-uc-extra .pz-plus-card");
    if (slot && card) slot.replaceChildren(card);
  }
  function paintThumbs() {
    ["home", "chat"].forEach((k) => {
      const b = $(`#me [data-bg="${k}"]`), own = app()?.getTheme?.()?.[`${k}Custom`];
      if (!b) return;
      b.classList.toggle("is-own", !!own);
      $("i", b).style.backgroundImage = own ? $(`#${k}-bg-preview`)?.style.backgroundImage || "" : "";
    });
  }
  function choose(group, b, attr) { $$(`[${attr}]`, group).forEach((x) => { x.setAttribute("aria-checked", String(x === b)); x.tabIndex = x === b ? 0 : -1; }); }
  async function setReminder(on) {
    const t = $("#me .me-time"), [h, m] = (t.value || "08:00").split(":").map(Number);
    $("#me .me-switch").setAttribute("aria-checked", String(on));
    t.hidden = !on;
    if (!on) { ui().reminder?.off?.(); return; }
    const ok = await ui().reminder?.set?.(h, m);
    if (ok) return;
    if (!ui().reminder?.native?.()) { app()?.toast?.(c("webRemind")); return; }
    ui().reminder.off();
    $("#me .me-switch")?.setAttribute("aria-checked", "false");
    if ($("#me .me-time")) $("#me .me-time").hidden = true;
    app()?.toast?.(c("blocked"));
  }
  function pickBg(which) {
    const pick = () => $(`#${which}-bg-preview`)?.click();
    if (!app()?.getTheme?.()?.[`${which}Custom`]) { pick(); return; }
    const box = document.createElement("div");
    box.className = "me-choices";
    box.innerHTML = `<button type="button" class="cr-press">${esc(c("bgPick"))}</button><button type="button" class="cr-press">${esc(c("bgBack"))}</button>`;
    const s = sheet(`${c("bg")}${lang() === "en" ? ": " : "："}${c(which === "home" ? "bgHome" : "bgChat")}`, box);
    const [a, b] = $$("button", box);
    a.onclick = () => { pick(); s.close(); };
    b.onclick = () => { $(`#${which}-bg-reset`)?.click(); s.close(); paintThumbs(); };
  }
  function readPrivacy() {
    const box = document.createElement("div");
    box.className = "me-read";
    const from = $("#privacy-security-block");
    [$(".privacy-lead", from), ...$$(".privacy-article", from)].forEach((x) => x && box.append(x.cloneNode(true)));
    sheet(c("privacy"), box);
  }
  function build() {
    const page = $("#page-user-center"), body = $(".user-center-body"), card = $(".user-center-profile-card");
    if (!page || !body || !card || $("#me")) return;
    body.insertAdjacentHTML("afterbegin", '<div class="cr-me-scene"><div class="cr-garden cr-fd" aria-hidden="true"></div><div class="cr-me-puff" aria-hidden="true"></div></div>');
    $(".user-center-profile-copy", card).insertAdjacentHTML("beforeend", '<p class="me-sub"></p>');
    card.insertAdjacentHTML("afterend", '<div id="me"></div>');
    // signing in is optional, so that page needs a way out too
    const hero = $("#page-auth");
    if (hero && !$(".cr-auth-back", hero)) {
      hero.insertAdjacentHTML("afterbegin", '<button type="button" class="page-round-back cr-auth-back"></button>');
      const b = $(".cr-auth-back", hero), say = () => b.setAttribute("aria-label", app()?.t?.("back") || "Back");
      say();
      b.addEventListener("click", () => $("#back-from-auth")?.click());
      new MutationObserver(say).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    }
    const box = $("#me");
    box.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      const d = b.dataset;
      if (d.wax) { press(`[data-puff-color="${d.wax}"]`); dress(); hop(); }
      else if (d.put) { press(HOLD[d.put] ? `[data-puff-hold="${look().hold === d.put ? "none" : d.put}"]` : `[data-puff-accessory="${d.put}"]`); dress(); hop(); }
      else if (b.matches(".me-dice")) { $("#puff-randomize")?.click(); dress(); hop(); }
      else if (b.matches(".me-switch")) setReminder(b.getAttribute("aria-checked") !== "true");
      else if (d.skyIs) { choose(b.parentNode, b, "data-sky-is"); ui().setSkyMode?.(d.skyIs); }
      else if (d.tongue) { if (d.tongue !== lang()) { const again = `[data-tongue="${d.tongue}"]`; cr().move("fade", () => { $(`#locale-${d.tongue}`)?.click(); render(); $(`#me ${again}`)?.focus({ preventScroll: true }); }); } }
      else if (d.iconIs) { $(`[data-app-icon="${d.iconIs}"]`)?.click(); choose(b.parentNode, b, "data-icon-is"); app()?.toast?.(c(window.AffirmNative?.setAppIcon ? "iconDone" : "iconWeb")); }
      else if (d.bg) pickBg(d.bg);
      else if (d.goTo === "privacy") readPrivacy();
      else if (d.goTo) cr().move("push", () => $(`#goto-${d.goTo}`)?.click());
    });
    box.addEventListener("change", (e) => { if (e.target.matches(".me-time")) setReminder(true); });
    // arrow keys inside each row of choices
    box.addEventListener("keydown", (e) => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], g = e.target.closest('[role="radiogroup"]');
      if (!step || !g) return;
      e.preventDefault();
      const all = $$('[role="radio"]', g), to = all[(all.indexOf(e.target) + step + all.length) % all.length];
      to.focus(); to.click();
    });
    ["home", "chat"].forEach((k) => { const p = $(`#${k}-bg-preview`); if (p) new MutationObserver(paintThumbs).observe(p, { attributes: true, attributeFilter: ["style"] }); });
    new MutationObserver(() => { if (!page.hidden) { body.scrollTop = 0; render(); } }).observe(page, { attributes: true, attributeFilter: ["hidden"] });
    const extra = new MutationObserver(movePlus);
    const seek = () => { const x = $("#pz-uc-extra"); if (x) extra.observe(x, { childList: true }); return !!x; };
    if (!seek()) { const wait = new MutationObserver(() => { if (seek()) { wait.disconnect(); movePlus(); } }); wait.observe(body, { childList: true }); }
  }
  window.PuffMe = { build, dress, sheet };
})();
