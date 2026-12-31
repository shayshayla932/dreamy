// Draws the one App icon: out/icon.png (1024, full square), out/icon_bg.png and out/icon_fg.png (Android layers).
// Run in the same scratch folder as wear.js: node icon.js ; then python3 scripts/crayon-art/icon.py <folder>
const { chromium } = require("playwright");
const fs = require("fs");
const art0 = require("./wear.js"), { S, L, F, O } = art0;
const DEFS = art0.DEFS.replaceAll(`x="-60" y="-60" width="360" height="360"`, `x="-170" y="-170" width="580" height="580"`);
const root = process.argv[2] || require("path").join(__dirname, "..", "..");
const art = "data:image/webp;base64," + fs.readFileSync(root + "/assets/crayon/puff_pink.webp").toString("base64");
const sweep = [...Array(56)].map((_, i) => `M-160,${-200 + i * 13 + Math.sin(i) * 3} L400,${-357 + i * 13 + Math.cos(i * 1.7) * 4}`).join(" ");
const bg = S("M-160,-160H400V400H-160Z", ["#7595FB", "#4C72F0", "#2D50DC"], { v: 0.1, in: `<path d="${sweep}" stroke="#A9BDFF" stroke-width="4" opacity=".42"/>` })
  + S(O(206, 40, 46), ["#FFEFA0", "#FFD23F", "#F3A829"], { v: 4 })
  + S("M-160,214 C-60,220 20,192 80,196 C150,202 220,188 280,198 C340,206 380,200 400,200 V400 H-160Z", ["#A9D672", "#7CBF52", "#4F9A3E"], { v: 3 }) + L("M8,214 l3,-9 l4,9 M214,212 l3,-9 l5,8", "#3E7D3A", 2.6, 0.8);
// Puff, a little larger than life; eyes drawn bigger so they still read at 24 pixels
const puff = (k, y) => `<g transform="translate(120 ${y}) scale(${k}) translate(-120 -137)"><ellipse cx="120" cy="210" rx="96" ry="9" fill="#1C4A22" opacity=".35" filter="url(#soft)"/><image href="${art}" width="240" height="240"/>${F(O(98, 147, 10.5, 15), "#3A0F22")}${F(O(142, 145, 10.5, 15), "#3A0F22")}</g>`;
const jobs = { icon: bg + puff(0.94, 134), icon_bg: `<g transform="translate(120 120) scale(.68) translate(-120 -120)">${bg}</g>`, icon_fg: puff(0.62, 129) };
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 240, height: 240 }, deviceScaleFactor: 1024 / 240 })).newPage();
  for (const k in jobs) { await p.setContent(`<body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240" style="display:block">${DEFS}${jobs[k]}</svg>`); await p.waitForTimeout(300); await p.screenshot({ path: `out/${k}.png`, omitBackground: true }); }
  await b.close();
})();
