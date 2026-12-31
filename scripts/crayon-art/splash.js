// Draws the launch screens and the Google Play banner. node scripts/crayon-art/splash.js   (needs playwright and the web fonts)
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..", ".."), res = "android/app/src/main/res/";
const pic = (f) => "data:image/webp;base64," + fs.readFileSync(path.join(root, "assets/crayon", f + ".webp")).toString("base64");
const puff = (size, css = "") => `<svg viewBox="0 0 240 240" style="position:absolute;width:${size}px;height:${size}px;${css}"><image href="${pic("puff_pink")}" width="240" height="240"/><ellipse cx="98" cy="147" rx="8.5" ry="12.500" fill="#3A0F22"/><ellipse cx="142" cy="145" rx="8.500" ry="12.500" fill="#3A0F22"/></svg>`;
// a phone shows only the middle of the square, so the scene keeps its own width there and is mirrored outwards
const square = (scene) => `<div style="position:absolute;inset:0;overflow:hidden">${[[-326, -1], [454, 1], [1234, -1]].map(([x, s]) => `<img src="${pic(scene)}" style="position:absolute;left:${x}px;top:0;width:780px;height:1688px;transform:scaleX(${s})">`).join("")}
  <i style="position:absolute;left:649px;top:1284px;width:390px;height:34px;border-radius:50%;background:#17141c;opacity:.28;filter:blur(7px)"></i>${puff(480, "left:604px;top:884px")}</div>`;
const banner = (font, a, b, size) => `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,400..800&family=Noto+Sans+SC:wght@500;900&display=block">
  <div style="position:absolute;inset:0;background:url(${pic("wd_day_wide")}) 50% 0/cover;color:#17141c;font-family:'Bricolage Grotesque','Noto Sans SC'">
  <div style="position:absolute;left:56px;top:62px;font:800 ${size}px/.96 ${font};font-stretch:75%;letter-spacing:${size > 80 ? "-.03em" : 0}">${a}</div>
  <div style="position:absolute;left:58px;bottom:56px;padding:13px 20px;background:#fff;font:600 24px/1.2 ${font};transform:rotate(-1.200deg);box-shadow:0 12px 20px -14px rgba(20,30,20,.7)">${b}</div>
  <i style="position:absolute;left:632px;top:424px;width:300px;height:24px;border-radius:50%;background:#17141c;opacity:.28;filter:blur(6px)"></i>${puff(380, "left:592px;top:100px")}</div>`;
const jobs = [
  // Android fits this 288 dp picture into a circle two thirds as wide, so Puff stays inside that circle
  [1152, 1152, puff(660, "left:246px;top:226px"), res + "drawable-xxxhdpi/splash_puff.png"],
  [1688, 1688, square("sc_morning"), "scripts/ios-splash/splash.jpg"],
  [1688, 1688, square("sc_night"), "scripts/ios-splash/splash-dark.jpg"],
  [1024, 500, banner("'Bricolage Grotesque'", "Say it.<br>Color it.<br>Believe it.", "One kind line a day, with Puff", 88), "docs/store/feature-graphic-en.png"],
  [1024, 500, banner("'Noto Sans SC'", "说出来<br>涂满它<br>相信它", "每天一句温柔的话，和棉棉一起涂满", 74), "docs/store/feature-graphic-zh.png"],
];
(async () => {
  const b = await chromium.launch();
  for (const [width, height, html, file] of jobs) {
    const p = await b.newPage({ viewport: { width, height }, ignoreHTTPSErrors: true });
    await p.setContent(`<body style="margin:0;background:transparent">${html}`);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(500);
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    await p.screenshot({ path: path.join(root, file), ...(file.endsWith(".jpg") ? { type: "jpeg", quality: 86 } : { omitBackground: true }) });
    await p.close();
  }
  await b.close();
})();
