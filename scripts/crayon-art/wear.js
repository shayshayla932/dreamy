// Draws everything Puff can wear or hold into ./out/*.png, plus boxes.json with where each one sits.
// Units are Puff's own 240x240 box, so a drawing lands in the right place without any offsets.
// Each item may have a layer behind Puff (_b) and one in front (_f).
// Run in a scratch folder with Playwright available: mkdir out && node wear.js [name,name]
// Then: python3 scripts/crayon-art/wear.py <scratch folder> (crops, converts, writes the table in assets/puff/puff-wear.js)
const { chromium } = require("playwright");
const fs = require("fs");

const grain = (id, move, seed, light, dark) => `<filter id="${id}" filterUnits="userSpaceOnUse" x="-60" y="-60" width="360" height="360" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="2" seed="${seed}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${move}" xChannelSelector="G" yChannelSelector="R" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".62" numOctaves="3" seed="${seed + 3}" result="g"/><feColorMatrix in="g" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 7 0 0 0 -3.7" result="w"/><feComposite in="w" in2="d" operator="in" result="w1"/><feComponentTransfer in="w1" result="w2"><feFuncA type="linear" slope="${light}"/></feComponentTransfer><feColorMatrix in="g" values="0 0 0 0 .2 0 0 0 0 .06 0 0 0 0 .22 0 7 0 0 -3.9" result="b"/><feComposite in="b" in2="d" operator="in" result="b1"/><feComponentTransfer in="b1" result="b2"><feFuncA type="linear" slope="${dark}"/></feComponentTransfer><feMerge><feMergeNode in="d"/><feMergeNode in="b2"/><feMergeNode in="w2"/></feMerge></filter>`;
const DEFS = `<defs>${grain("wax", 3.2, 8, 0.3, 0.16)}${grain("line", 1.8, 15, 0.22, 0)}${grain("fuzz", 6, 21, 0.45, 0.14)}<filter id="soft" filterUnits="userSpaceOnUse" x="-60" y="-60" width="360" height="360"><feGaussianBlur stdDeviation="3"/></filter><filter id="edge" filterUnits="userSpaceOnUse" x="-60" y="-60" width="360" height="360"><feGaussianBlur stdDeviation="3.6"/></filter><filter id="glow" filterUnits="userSpaceOnUse" x="-60" y="-60" width="360" height="360"><feGaussianBlur stdDeviation="6"/></filter></defs>`;
const BODY = "M46,208 C2,208 0,150 42,144 C36,104 70,88 88,96 C96,52 160,48 170,98 C200,92 214,122 204,146 C240,154 238,208 196,208 C150,214 92,214 46,208Z";
let n = 0;
// a solid piece: lit from the top left, darker along the bottom right, like Puff
const S = (d, [a, b, c], o = {}) => {
  const i = ++n, f = o.f || "wax";
  return `<defs><linearGradient id="g${i}" x1="${o.x1 ?? 0.15}" y1="0" x2="${o.x2 ?? 0.7}" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient><clipPath id="c${i}"><path d="${d}"/></clipPath></defs><g filter="url(#${f})" opacity="${o.o ?? 1}"><path d="${d}" fill="url(#g${i})"/><g clip-path="url(#c${i})"><path d="${d}" transform="translate(-${o.v ?? 3} -${o.v ?? 3})" fill="none" stroke="${c}" stroke-width="${(o.v ?? 3) * 2.6}" filter="url(#edge)" opacity=".75"/>${o.in || ""}</g></g>`;
};
const L = (d, c, w = 2.6, o = 1, f = "line") => `<g filter="url(#${f})"><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/></g>`;
const F = (d, c, o = 1) => `<g filter="url(#line)"><path d="${d}" fill="${c}" opacity="${o}"/></g>`;
// the shade an item throws on Puff, never outside Puff
const shade = (d, o = 0.3, dx = 2, dy = 6) => `<clipPath id="b${++n}"><path d="${BODY}"/></clipPath><g clip-path="url(#b${n})"><path d="${d}" transform="translate(${dx} ${dy})" fill="#5A1238" opacity="${o}" filter="url(#soft)"/></g>`;
// tufts of Puff that come up over an edge: the item is cut away there, so any body colour shows through
const tufts = (s, list) => `<mask id="t${++n}" maskUnits="userSpaceOnUse" x="-60" y="-60" width="360" height="360"><rect x="-60" y="-60" width="360" height="360" fill="#fff"/><g filter="url(#wax)">${list.map(([x, y, r, q = r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${q}" fill="#000"/>`).join("")}</g></mask><g mask="url(#t${n})">${s}</g>`;
const O = (x, y, r, q = r) => `M${x - r},${y} a${r},${q} 0 1 0 ${2 * r},0 a${r},${q} 0 1 0 ${-2 * r},0Z`;
const heart = (x, y, s) => `M${x},${y + s * 0.95} C${x - s * 1.5},${y - s * 0.1} ${x - s * 1.05},${y - s * 1.15} ${x},${y - s * 0.35} C${x + s * 1.05},${y - s * 1.15} ${x + s * 1.5},${y - s * 0.1} ${x},${y + s * 0.95}Z`;
const star = (x, y, r, k = 0.5, turn = -90, p = 5) => `M${[...Array(p * 2)].map((_, i) => { const a = (turn + (i * 180) / p) * Math.PI / 180, q = i % 2 ? r * k : r; return `${(x + Math.cos(a) * q).toFixed(1)},${(y + Math.sin(a) * q).toFixed(1)}`; }).join(" L")}Z`;
const spark = (x, y, s, c = "#FFD23F") => F(`M${x},${y - s} Q${x + s * 0.12},${y - s * 0.12} ${x + s},${y} Q${x + s * 0.12},${y + s * 0.12} ${x},${y + s} Q${x - s * 0.12},${y + s * 0.12} ${x - s},${y} Q${x - s * 0.12},${y - s * 0.12} ${x},${y - s}Z`, c);
// a ball of wool: short strokes all round
const pom = (x, y, r, [a, b, c]) => { let k = ""; for (let i = 0; i < 46; i++) { const t = i * 2.4, q = r * (0.25 + 0.75 * Math.sqrt(i / 46)); const X = x + Math.cos(t) * q, Y = y + Math.sin(t) * q; k += `M${X.toFixed(1)},${Y.toFixed(1)} l${(Math.cos(t) * 4).toFixed(1)},${(Math.sin(t) * 4).toFixed(1)}`; } return S(O(x, y, r), [a, b, c], { f: "fuzz" }) + L(k, c, 1.5, 0.55); };
const flower = (x, y, r, [a, b, c], mid = "#FFD23F", p = 5, turn = 0) => { let s = ""; for (let i = 0; i < p; i++) { const t = (turn + (i * 360) / p) * Math.PI / 180; const X = x + Math.cos(t) * r * 0.58, Y = y + Math.sin(t) * r * 0.58; s += `<g transform="rotate(${turn + (i * 360) / p} ${X.toFixed(1)} ${Y.toFixed(1)})">${S(O(+X.toFixed(1), +Y.toFixed(1), r * 0.5, r * 0.4), [a, b, c], { v: 1.2 })}</g>`; } return s + S(O(x, y, r * 0.27), ["#FFE88A", mid, "#F0A52B"], { v: 1 }); };
const leaf = (x, y, l, turn, [a, b, c] = ["#A9D672", "#6DB04E", "#3E7D3A"]) => `<g transform="translate(${x} ${y}) rotate(${turn})">${S(`M0,0 C${l * 0.25},${-l * 0.42} ${l * 0.8},${-l * 0.36} ${l},0 C${l * 0.8},${l * 0.36} ${l * 0.25},${l * 0.42} 0,0Z`, [a, b, c], { v: 1.2 })}${L(`M${l * 0.12},0 H${l * 0.8}`, "#E8F6D0", 1.2, 0.7)}</g>`;

const BLUE = ["#7D9BFF", "#3F63EE", "#2341BE"], SKY = ["#D2E2FF", "#A3C0FF", "#6E93EE"], CREAM = ["#FFFFFF", "#FBF4EA", "#DCCDC6"], RED = ["#FF7F6B", "#EE4234", "#B9222C"], GOLD = ["#FFF0A6", "#FFCF3F", "#E79A22"], INK = ["#5C5466", "#352E3D", "#1C1722"], LILAC = ["#E6DBFF", "#BFA6F7", "#8D70DB"], PLUM = ["#8E72DD", "#5C40AE", "#38237A"], PINK = ["#FFD9E7", "#FF9FC2", "#EC5F96"], AMBER = ["#D98A45", "#9A4F22", "#5B2A14"];
const W = {};

/* ---------- free ---------- */
{ // beanie: the dome follows the top curl, the cuff bends round it
  const dome = "M85,92 C78,40 104,22 130,22 C160,22 184,42 175,90 C150,104 108,104 85,92Z";
  const cuff = "M78,84 C76,80 80,76 85,78 C108,92 152,91 175,76 C180,73 184,77 184,82 L186,98 C187,103 184,106 180,108 C152,121 108,122 83,110 C79,108 78,106 78,102Z";
  let rib = ""; for (const x of [92, 104, 117, 130, 143, 156, 168]) rib += `M${130 + (x - 130) * 0.28},27 C${130 + (x - 130) * 0.95},38 ${x},62 ${x},96 `;
  let knit = ""; for (let i = 0; i < 12; i++) { const x = 84.5 + i * 8.3, t = (x - 131) / 50, y = 90 - t * t * 12 - t * 1.2; for (const k of [0, 8, 16]) knit += `M${x - 2.9},${y + k} l2.9,4.2 l2.9,-4.4 `; }
  W.hat = { f: shade(cuff, 0.34) + S(dome, BLUE, { v: 4 }) + L(rib, "#1F39A8", 1.9, 0.5) + L("M100,44 C93,54 91,66 92,76", "#C9D6FF", 4, 0.7) + pom(131, 17, 13.5, ["#FFF6CC", "#FFD968", "#F0AC35"]) + S(cuff, SKY, { v: 3.5 }) + L(knit, "#4C72DE", 1.5, 0.6) };
}
{ // headphones: soft pads press against Puff, the shells sit outside them
  const band = "M46,116 C40,68 80,50 128,50 C176,50 210,66 203,112";
  const cup = (x, y, r) => `<g transform="rotate(${r} ${x} ${y})">${shade(O(x + (x < 120 ? 7 : -7), y, 11, 25), 0.3, 0, 3)}${S(O(x + (x < 120 ? 8 : -8), y, 9.5, 24), INK, { v: 2 })}${S(`M${x + 4},${y - 23} C${x - 12},${y - 26} ${x - 17},${y - 12} ${x - 17},${y} C${x - 17},${y + 12} ${x - 12},${y + 26} ${x + 4},${y + 23} C${x + 9},${y + 12} ${x + 9},${y - 12} ${x + 4},${y - 23}Z`.replace(/^/, ""), RED, { v: 3 })}${S(O(x - 4, y, 6.5, 11), CREAM, { v: 1.2 })}${L(`M${x - 11},${y - 12} q-2,8 -1,16`, "#FFD0C6", 2.4, 0.8)}</g>`;
  const flip = (s) => `<g transform="translate(249 -4) scale(-1 1)">${s}</g>`;
  W.headphones = { f: `<g transform="translate(0 6)"><clipPath id="hb"><path d="${BODY}"/></clipPath><g clip-path="url(#hb)"><path d="M84,62 C104,58 152,58 172,62" transform="translate(1 6)" fill="none" stroke="#5A1238" stroke-width="12" opacity=".3" filter="url(#soft)"/></g>` + L(band, "#A9A0B4", 5, 1, "wax") + L("M66,74 C82,56 106,50 128,50 C152,50 174,55 189,72", "#352E3D", 15, 1, "wax") + L("M70,71 C86,55 108,49 128,49 C150,49 170,53 185,68", "#EE4234", 8, 1, "wax") + L("M80,61 C92,53 108,48 124,47", "#FFB3A6", 2.6, 0.9) + cup(40, 130, 5) + flip(cup(40, 130, 5)) + "</g>" };
}
{ // round tortoiseshell glasses: the arms go back round the cheeks and into the fluff
  const lens = (x, y) => shade(`${O(x, y, 26)} ${O(x, y, 20)}`, 0.24, 2, 4).replace('fill="#5A1238"', 'fill="#5A1238" fill-rule="evenodd"') + `<path d="${O(x, y, 22)}" fill="#fff" opacity=".08"/>` + `<g opacity=".8">${L(`M${x - 16},${y - 4} Q${x - 14},${y - 12} ${x - 7},${y - 15}`, "#FFFFFF", 2.2)}</g>` + L(O(x, y, 22.5), "#4B2110", 6.5, 1, "wax") + L(O(x, y, 22.5), "#A2571F", 3.8) + L(`M${x - 21},${y - 7} A22.5,22.5 0 0 1 ${x - 7},${y - 21.5} M${x + 16},${y + 16} A22.5,22.5 0 0 1 ${x + 3},${y + 22.5}`, "#F2B25E", 3);
  W.glasses = { f: tufts(L("M76,142 C64,136 54,134 42,136", "#4B2110", 6.5, 1, "wax") + L("M74,141 C64,136 56,134 46,135", "#B5682C", 2.4) + L("M163,140 C176,134 188,132 202,135", "#4B2110", 6.5, 1, "wax") + L("M166,138 C178,133 188,131 197,133", "#B5682C", 2.4), [[41, 137, 7], [204, 137, 7]]) + L("M117,143 Q120.5,137 124,142", "#4B2110", 6, 1, "wax") + L("M118,141 Q120.5,138 123,140", "#D98A45", 2) + lens(96.5, 148) + lens(144, 146) };
}
{ // blanket: comes up behind the shoulders, one side folded over the other in front
  const back = "M-2,176 C-8,140 14,104 44,96 C60,120 70,140 120,140 C170,140 184,118 202,94 C232,102 252,140 243,176 C240,206 220,220 120,220 C20,220 2,206 -2,176Z";
  const right = "M243,150 C254,186 244,222 206,226 C166,231 110,230 84,224 C96,214 108,208 122,203 C170,192 214,176 243,150Z";
  const left = "M-3,150 C-14,186 -4,224 34,228 C80,232 128,232 162,224 C158,214 146,206 130,202 C80,196 26,178 -3,150Z";
  const plaid = (r) => `<g transform="rotate(${r} 120 200)" fill="none"><path d="${[...Array(11)].map((_, i) => `M${-40 + i * 32},60 V300`).join("")}" stroke="#2F55E8" stroke-width="11" opacity=".34"/><path d="${[...Array(9)].map((_, i) => `M-60,${130 + i * 26} H300`).join("")}" stroke="#2F55E8" stroke-width="9" opacity=".34"/><path d="${[...Array(11)].map((_, i) => `M${-24 + i * 32},60 V300`).join("")}${[...Array(9)].map((_, i) => `M-60,${143 + i * 26} H300`).join("")}" stroke="#FFFFFF" stroke-width="2.4" opacity=".9"/></g>`;
  const fringe = (pts) => pts.map(([x, y, a]) => L(`M${x},${y} l${Math.cos(a * Math.PI / 180) * 9},${Math.sin(a * Math.PI / 180) * 9}`, "#FFF6E6", 3.2)).join("");
  W.blanket = {
    b: S(back, ["#8FB0F7", "#7698EC", "#4C6BC4"], { in: plaid(0) }) + L("M4,150 C6,126 22,106 44,98 M202,96 C224,104 238,126 240,150", "#FFF6E6", 4.5, 1, "wax"),
    f: shade(right, 0.3, 0, -7) + shade(left, 0.3, 0, -7) + S(right, ["#C9DAFF", "#A3C0FF", "#7296EA"], { in: plaid(-14), v: 4 }) + L("M242,152 C214,177 172,192 124,203", "#FFF6E6", 5, 1, "wax")
      + `<path d="M130,204 C146,208 158,216 162,224 L172,226 C168,212 152,202 134,200Z" fill="#1C2B66" opacity=".3" filter="url(#soft)"/>`
      + S(left, ["#D2E2FF", "#A9C5FF", "#789BEC"], { in: plaid(14), v: 4 }) + L("M-2,152 C26,179 80,197 130,203 C146,207 158,215 162,224", "#FFF6E6", 5, 1, "wax") + fringe([[164, 226, 60], [158, 217, 30], [151, 210, 14], [142, 206, 0]].map(([x, y, a]) => [x + 2, y, a]))
      + L("M22,184 C22,200 28,214 40,222 M56,198 C60,210 68,220 80,226 M222,184 C222,200 214,214 204,221", "#4566C4", 2.4, 0.55),
  };
}
{ // laptop: we see the back of the lid, the screen lights Puff from behind it
  const lid = "M72,174 C72,169 75,167 80,167 H160 C165,167 168,169 168,174 L172,219 H68Z";
  const base = "M60,219 H180 L184,226 C185,230 182,232 178,232 H62 C58,232 55,230 56,226Z";
  W.laptop = { f: `<clipPath id="lb"><path d="${BODY}"/></clipPath><g clip-path="url(#lb)"><path d="M70,176 L62,163 H178 L170,176Z" fill="#FFFDF0" opacity=".75" filter="url(#glow)"/></g>` + S(lid, ["#FFFFFF", "#E9E3F2", "#B9AECB"], { v: 4 }) + L("M76,172 H163", "#FFFFFF", 2.2, 0.9) + S(heart(120, 191, 12.5), RED, { v: 2 }) + L("M111,186 q2,-4 5,-4", "#FFD0C6", 2.2, 0.9) + F(star(150, 208, 6.5, 0.5, -80), "#FFC93A") + F(O(89, 207, 5), "#7D9BFF") + L("M86,207 q3,3 6,0", "#FFFFFF", 1.4) + S(base, ["#D7CEE4", "#A99DBF", "#74688C"], { v: 2 }) + L("M106,222.5 H134", "#6A5E80", 2.6, 0.9) };
}
{ // pillow: soft square, pinched where Puff hugs it
  const p = "M58,178 C54,170 62,165 70,169 C102,178 140,176 170,167 C178,164 186,170 182,178 C176,190 177,206 184,220 C188,229 180,235 171,232 C140,224 104,225 70,233 C61,236 53,230 57,221 C64,206 64,192 58,178Z";
  W.pillow = { f: `<g transform="rotate(-5 120 200)">${shade(p, 0.34, 0, -6)}${S(p, ["#FFFDF0", "#FFF0B8", "#EBC878"], { v: 5 })}${L("M61,176 C58,171 64,168 70,171 C102,180 140,178 170,169 C176,167 182,171 179,178 C173,190 174,206 181,220 C184,227 178,231 171,229 C140,221 104,222 70,230 C63,232 57,227 60,221 C67,206 67,192 61,176Z", "#E79A3C", 2.4, 0.9)}${L("M72,190 q8,4 13,3 M71,208 q8,-2 13,1 M168,188 q-8,4 -13,4 M169,207 q-8,-3 -13,0", "#D3A04E", 2.2, 0.7)}${S("M118,186 C106,189 101,202 107,211 C114,221 129,219 134,209 C121,212 111,200 118,186Z", BLUE, { v: 1.5 })}${F(star(134, 191, 5.5, 0.45), "#F2685C")}${F(star(145, 204, 3.8, 0.45), "#F2685C")}${F(star(96, 197, 3.8, 0.45), "#F2685C")}</g>` };
}

/* ---------- holidays ---------- */
{ // santa hat
  const cone = "M86,92 C84,52 104,22 138,18 C170,16 196,34 204,66 C206,74 198,78 193,72 C186,60 178,54 172,56 C176,68 177,80 175,92 C150,104 108,104 86,92Z";
  const fur = "M76,90 C72,78 82,72 92,78 C112,88 150,87 170,75 C180,70 190,77 187,89 C190,100 184,107 174,110 C150,119 110,120 90,113 C78,111 72,101 76,90Z";
  W.santa = { f: shade(fur, 0.34) + S(cone, RED, { v: 5 }) + L("M118,26 C104,38 98,54 98,70", "#FFB3A6", 4, 0.75) + L("M172,56 C164,48 154,46 146,50 M160,38 C152,38 146,42 142,46", "#8E1420", 2.4, 0.6) + S(fur, CREAM, { f: "fuzz", v: 4 }) + L("M88,92 q4,-5 9,-2 M108,102 q5,-5 10,0 M132,101 q5,-5 10,-1 M154,95 q5,-5 10,-3 M172,90 q3,-4 7,-2", "#C6B4B4", 2, 0.75) + pom(201, 78, 13, CREAM) };
}
{ // antlers with a sprig of holly
  const a = (m) => { const k = "M104,78 C96,62 90,52 90,38 C90,28 96,20 97,10", t = "M92,48 C82,46 74,40 72,28 M91,34 C99,32 105,26 107,18"; return `<g${m ? ' transform="translate(260 0) scale(-1 1)"' : ""}>${L(k, "#6B3A1C", 12, 1, "wax")}${L(t, "#6B3A1C", 9.5, 1, "wax")}${L(k, "#A8683A", 7, 1)}${L(t, "#A8683A", 5.2, 1)}${L("M100,64 C93,54 88,46 88,36 M90,44 C82,42 77,38 75,31", "#DFAE78", 2.2, 0.9)}</g>`; };
  W.antlers = { f: tufts(a() + a(1), [[104, 82, 9, 8], [156, 82, 9, 8]]) + shade(O(129, 74, 30, 11), 0.26) + leaf(127, 74, 30, 196) + leaf(131, 74, 30, -16) + leaf(129, 70, 20, -86) + [[123, 74, 6.5], [135, 74, 6.5], [129, 66, 6]].map(([x, y, r]) => S(O(x, y, r), RED, { v: 1.5 }) + F(O(x - 2, y - 2.5, 1.6), "#FFE1DA")).join("") };
}
{ // witch hat: the brim is a full ring, its far side stays behind the crown
  const brim = "M52,92 C48,80 84,72 130,71 C178,70 212,76 210,88 C208,102 172,114 130,115 C88,116 56,106 52,92Z";
  const crown = "M90,88 C98,66 106,44 122,26 C132,14 150,6 172,14 C178,16 176,23 170,22 C160,21 154,26 154,34 C156,54 164,70 170,86 C148,98 112,98 90,88Z";
  W.witch = { f: shade(brim, 0.36, 0, 8) + S(brim, PLUM, { v: 4 }) + S("M66,90 C64,82 96,78 130,78 C166,77 196,80 196,88 C194,97 164,104 130,105 C96,105 68,100 66,90Z", ["#4B3396", "#3C2682", "#2A1862"], { v: 2 }) + S(crown, PLUM, { v: 5 }) + L("M112,48 C105,60 101,70 98,80", "#C3B0F5", 4, 0.7) + L("M154,36 C146,38 140,42 137,47 M158,52 C150,52 144,56 141,60", "#2A1862", 2.4, 0.6) + S("M94,78 C114,89 146,88 166,76 L171,88 C148,101 110,101 89,90Z", ["#FFB765", "#F98B2C", "#CC5D16"], { v: 2 }) + L("M121,82 h18 v13 h-18Z", "#FFD84D", 4, 1, "wax") + F(star(125, 58, 6, 0.45), "#FFD84D") + F(star(143, 66, 4, 0.45), "#FFD84D") + F("M146,22 a6,6 0 1 0 6,8 a5,5 0 1 1 -6,-8Z", "#FFD84D") };
}
{ // bunny ears
  const up = "M98,84 C86,60 80,22 94,10 C108,2 122,36 120,78Z", dn = "M140,78 C140,52 146,26 162,14 C176,6 190,16 200,34 C206,46 200,56 190,52 C180,48 174,42 168,42 C164,56 164,70 160,84Z";
  W.bunny = { f: tufts(S(up, CREAM, { v: 4 }) + S("M102,76 C95,56 90,30 97,20 C106,20 113,46 112,74Z", PINK, { v: 2 }) + S(dn, CREAM, { v: 4 }) + S("M147,76 C148,56 153,36 162,26 C166,30 166,36 164,42 C158,54 156,66 154,78Z", PINK, { v: 2 }) + L("M166,40 C172,34 182,38 192,48", "#CDB9BC", 2.4, 0.9), [[108, 86, 15, 10], [151, 86, 15, 10]]) + shade(O(166, 80, 14, 10), 0.26) + flower(166, 77, 14, ["#FFF6C9", "#FFE27A", "#F5BC3D"], "#FF8A2A", 5, -90) };
}
{ // heart glasses
  const h = (x, y) => shade(heart(x, y + 1, 21), 0.22, 2, 5) + `<path d="${heart(x, y + 1, 19)}" fill="#FF6E9E" opacity=".26"/>` + L(`M${x - 13},${y - 3} q1,-7 7,-8`, "#FFFFFF", 3, 0.95) + L(heart(x, y + 1, 21), "#9E1A3E", 7.5, 1, "wax") + L(heart(x, y + 1, 21), "#F23D6B", 4.4) + L(`M${x - 22},${y - 5} C${x - 22},${y - 15} ${x - 14},${y - 18} ${x - 7},${y - 15}`, "#FFC2D2", 2.2, 0.95);
  W.hearts = { f: tufts(L("M74,140 C64,136 54,134 42,136 M166,138 C178,134 190,132 202,135", "#9E1A3E", 6.5, 1, "wax") + L("M72,139 C64,136 56,134 46,135 M168,137 C178,133 188,131 198,133", "#F23D6B", 2.4), [[41, 137, 7], [204, 137, 7]]) + L("M114,141 Q120.5,136 127,140", "#9E1A3E", 6, 1, "wax") + h(97, 147) + h(143, 145) };
}
{ // party hat
  const cone = "M98,86 C108,60 120,32 134,14 C146,32 160,58 168,80 C150,95 114,97 98,86Z";
  const band = (t, c) => { const y = 14 + t * 70, w = t * 35; return `<path d="M${134 - w - 4},${y - 2} Q${134},${y + 16 * t + 2} ${134 + w + 4},${y - 6}" stroke="${c}" stroke-width="8" fill="none"/>`; };
  W.party = { f: shade("M94,82 C112,96 152,94 172,78 L172,90 C152,102 112,104 94,92Z", 0.34) + S(cone, ["#FFF0A6", "#FFD23F", "#E79A22"], { v: 4, in: band(0.36, "#EE4234") + band(0.62, "#3F63EE") + band(0.88, "#EE4234") }) + L("M118,48 C113,58 109,68 106,76", "#FFFFFF", 3.2, 0.6) + pom(134, 14, 10, ["#FFD9E7", "#FF8DB5", "#E0457F"]) + S("M94,84 C92,79 97,77 101,80 C118,91 150,89 165,76 C169,73 173,76 172,81 C172,86 168,90 162,92 C142,101 116,102 100,94 C96,92 94,89 94,84Z", ["#FFD9E7", "#FF8DB5", "#E0457F"], { f: "fuzz", v: 2 }) + F("M70,34 l9,4 l-3,5 l-9,-4Z", "#3F63EE") + F("M194,30 l8,-4 l3,5 l-8,4Z", "#EE4234") + F(O(84, 56, 3.5), "#EE4234") + F(O(186, 58, 3.5), "#5FA64A") + L("M206,54 q5,-3 3,-8 q6,1 7,-4", "#FF8DB5", 3) + L("M56,60 q-1,-5 -6,-5 q1,-5 -3,-7", "#5FA64A", 3) };
}
{ // pumpkin with a small light inside
  const p = "M76,206 C70,182 86,170 102,174 C110,168 130,168 138,174 C154,170 170,182 164,206 C162,226 148,234 136,231 C126,235 114,235 104,231 C92,234 78,226 76,206Z";
  const face = "M98,198 L105,187 L112,198Z M128,198 L135,187 L142,198Z M95,207 Q100,211 104,210 L107,214 L112,212 Q120,214 128,212 L133,214 L136,210 Q141,211 145,207 Q140,225 120,226 Q100,225 95,207Z";
  W.pumpkin = { f: `<g transform="translate(120 234) scale(.93) translate(-120 -234)">` + shade(p, 0.34, 0, -6) + S(p, ["#FFC073", "#FB8C2B", "#C9560F"], { v: 5 }) + L("M104,175 C92,188 92,216 104,231 M136,175 C148,188 148,216 136,231 M120,171 V180", "#C0500F", 2.8, 0.7) + L("M88,184 C83,192 83,202 85,210", "#FFE3B8", 3.4, 0.8) + `<path d="${face}" fill="#FFD23F" opacity=".9" filter="url(#soft)"/>` + S(face, ["#FFF6C0", "#FFE066", "#FFC22E"], { v: 0.8 }) + L(face, "#8A3408", 2) + S("M114,174 C115,166 112,161 106,159 L112,154 C122,157 126,165 126,174 C122,177 118,177 114,174Z", ["#A9D672", "#5FA64A", "#35702F"], { v: 1.5 }) + leaf(124, 169, 22, -14) + L("M112,164 C104,160 98,164 99,169 C100,173 105,171 103,168", "#4C913C", 2.4) + "</g>" };
}
{ // a present
  const box = "M80,190 H160 L157,230 C157,233 154,234 151,234 H89 C86,234 83,233 83,230Z", lid = "M75,180 C75,177 77,176 80,176 H160 C163,176 165,177 165,180 V190 C165,193 163,194 160,194 H80 C77,194 75,193 75,190Z";
  const dots = [[92, 204], [104, 218], [94, 226], [146, 203], [136, 217], [149, 225]].map(([x, y]) => `<path d="${O(x, y, 2.6)}" fill="#fff"/>`).join("");
  W.present = { f: `<g transform="translate(120 235) scale(.88) translate(-120 -235)">` + shade(lid, 0.32, 0, -4) + S(box, ["#5FC1A0", "#2E9C7B", "#176B55"], { v: 4, in: dots }) + S("M112,192 H128 V234 H112Z", RED, { v: 1.5 }) + S(lid, ["#7FD3B5", "#3FB08D", "#1F7D63"], { v: 2.5 }) + S("M111,176 H129 V194 H111Z", RED, { v: 1.5 }) + S("M119,176 C104,176 90,170 93,161 C97,152 114,162 120,174Z", RED, { v: 2 }) + S("M121,176 C136,176 150,170 147,161 C143,152 126,162 120,174Z", RED, { v: 2 }) + L("M98,163 q8,1 14,8 M142,163 q-8,1 -14,8", "#8E1420", 2, 0.6) + S(O(120, 173, 6.5, 5.5), RED, { v: 1.2 }) + L("M80,180.5 H106", "#D8F5EA", 2.2, 0.8) + "</g>" };
}

/* ---------- fairy ---------- */
{ // wings: two pairs, light shows through them
  const upper = "M100,134 C84,142 40,132 14,104 C-10,78 -26,40 -10,20 C4,2 40,12 66,40 C90,66 108,104 100,134Z", lower = "M98,142 C74,132 26,134 4,152 C-18,170 -18,200 2,210 C22,220 40,204 56,196 C80,184 96,164 98,142Z";
  const w = S(lower, ["#FFE3F0", "#F9B4D6", "#B49AF2"], { v: 5, o: 0.96, in: `<path d="${O(8, 182, 20, 16)}" fill="#FFF3C9" opacity=".7" filter="url(#soft)"/>` }) + S(upper, ["#F6EEFF", "#CDB6FC", "#93B8FF"], { v: 6, o: 0.96, in: `<path d="${O(16, 52, 28, 30)}" fill="#FFC9E2" opacity=".75" filter="url(#soft)"/>` })
    + L("M98,128 C76,96 44,56 10,32 M84,108 C60,92 28,80 0,72 M70,90 C62,68 50,46 38,34 M92,122 C70,116 40,112 22,104 M94,146 C64,146 30,156 8,176 M70,150 C52,158 38,176 34,194", "#FFFFFF", 2.6, 0.95)
    + L(upper, "#7F62D0", 2.6, 0.8) + L(lower, "#B25FA6", 2.4, 0.7) + [[-4, 34, 4.5], [2, 52, 3.6], [12, 22, 3.6], [10, 68, 3], [-4, 182, 4], [6, 198, 3.2]].map(([x, y, r]) => F(O(x, y, r), "#FFFFFF", 0.95)).join("");
  W.wings = { b: w + `<g transform="translate(244 -3) scale(-1 1)">${w}</g>` + spark(66, 18, 7) + spark(192, 14, 6) + spark(262, 122, 5, "#FF9FC2") + spark(-18, 118, 5, "#FF9FC2") };
}
{ // flower crown: runs all the way round the top curl
  const fl = [["#FFFFFF", "#FFF3E6", "#F1C9B8"], ["#FFE59A", "#FFCB45", "#EE9A25"], LILAC, ["#FFB3A6", "#F56E5C", "#C93A35"], ["#C9DAFF", "#8FB0FF", "#5B7FE6"]];
  W.crown = { b: L("M80,86 C86,72 172,69 180,82", "#4C913C", 5, 1, "wax") + leaf(92, 70, 16, -120) + leaf(168, 68, 16, -60) + flower(84, 76, 11, fl[1], "#F0833A", 5, 10) + flower(176, 73, 11, fl[4], "#FFD23F", 5, -20),
    f: shade("M76,84 C100,106 160,106 184,80 L184,96 C160,116 100,116 76,98Z", 0.3) + L("M80,86 C98,106 160,106 180,82", "#3E7D3A", 6, 1, "wax") + L("M81,85 C99,104 159,104 179,81", "#8CC152", 2.4) + leaf(84, 90, 20, 138) + leaf(97, 98, 18, 82) + leaf(118, 103, 17, 108) + leaf(146, 103, 17, 70) + leaf(164, 98, 18, 100) + leaf(177, 88, 20, 40) + leaf(113, 95, 15, -120) + leaf(149, 94, 15, -60) + flower(83, 87, 12, fl[2], "#FFD23F", 5, 20) + flower(177, 84, 12, fl[3], "#FFD23F", 5, -30) + flower(103, 97, 14.5, fl[3], "#FFD23F", 5, -80) + flower(158, 95, 14.5, fl[2], "#FFD23F", 5, 40) + flower(131, 99, 17, fl[0], "#FFC22E", 6, 15) + F(O(116, 90, 2.6), "#FFFFFF") + F(O(146, 89, 2.6), "#FFFFFF") + F(O(92, 82, 2.4), "#FFFFFF") };
}
{ // a ring of stars above Puff
  W.halo = { b: L("M84,38 C84,24 176,20 177,35", "#E79A22", 5, 1, "wax") + L("M85,36 C86,24 175,20 176,34", "#FFE27A", 2.2) + S(star(108, 25, 7), GOLD, { v: 1 }) + S(star(152, 23, 7), GOLD, { v: 1 }),
    f: `<path d="M84,38 C84,54 177,52 177,35" fill="none" stroke="#FFE27A" stroke-width="12" opacity=".55" filter="url(#glow)"/>` + L("M84,38 C84,54 177,52 177,35", "#E79A22", 5.5, 1, "wax") + L("M85,38 C86,52 175,50 176,36", "#FFF0A6", 2.4) + S(star(87, 41, 10, 0.5, -100), GOLD, { v: 1.5 }) + S(star(174, 38, 10, 0.5, -80), GOLD, { v: 1.5 }) + S(star(130, 47, 15, 0.52), GOLD, { v: 2.5 }) + L("M124,43 l4,-5", "#FFFFFF", 2.6, 0.95) + spark(62, 24, 6, "#FFD23F") + spark(199, 52, 6, "#FFD23F") + spark(196, 14, 4.5, "#FF9FC2") };
}
{ // mushroom cap: the pale underside shows below the rim
  const cap = "M62,82 C56,40 92,14 132,14 C174,14 204,42 198,80 C196,90 186,92 176,90 C148,84 112,85 86,92 C74,95 64,92 62,82Z";
  const under = "M72,88 C96,78 164,77 190,86 C184,102 160,110 130,110 C100,110 78,103 72,88Z";
  let gills = ""; for (let i = 0; i <= 14; i++) { const x = 80 + i * 7.2; gills += `M${130 + (x - 130) * 0.72},84 L${x},${108 - Math.pow((x - 130) / 50, 2) * 14} `; }
  const dot = (x, y, r, q, t) => `<g transform="rotate(${t} ${x} ${y})">${S(O(x, y, r, q), CREAM, { v: 1.5 })}</g>`;
  W.mushroom = { f: shade(under, 0.36, 0, 7) + S(under, ["#FFF7E6", "#F6E2C4", "#D3AE88"], { v: 2 }) + L(gills, "#BC9468", 1.7, 0.7) + S(cap, RED, { v: 6 }) + L("M80,56 C86,40 98,30 112,26", "#FFC2B6", 4.5, 0.75) + dot(126, 40, 14, 11, -4) + dot(92, 66, 9, 10, 18) + dot(164, 48, 9.5, 10.5, 30) + dot(140, 72, 10, 8, 0) + dot(181, 72, 6, 9, 18) + dot(112, 76, 5, 4.5, 0) + dot(74, 80, 4, 5.5, 10) };
}
{ // star wand, held up on the right
  W.wand = { f: L("M186,206 L216,118", "#6B3A1C", 8, 1, "wax") + L("M186,206 L216,118", "#C98A4B", 4.4) + L("M189,190 l7,3 M193,178 l7,3 M197,166 l7,3 M201,154 l7,3", "#FF9FC2", 3.6) + `<path d="${star(220, 104, 30, 0.55)}" fill="#FFE88A" opacity=".7" filter="url(#glow)"/>` + S(star(220, 104, 26, 0.55, -78), GOLD, { v: 3.5 }) + L("M209,98 l7,-9", "#FFFFFF", 3.6, 0.95) + L("M214,126 C204,130 202,142 208,148 M219,127 C228,132 230,144 224,152", "#FF7FAE", 4.2, 1, "wax") + spark(184, 84, 6) + spark(247, 76, 7) + spark(243, 136, 5, "#FF9FC2") + F(O(194, 104, 2.6), "#FFD23F") + F(O(232, 66, 2.6), "#FF9FC2") };
}
{ // jar of fireflies
  const jar = "M88,186 C88,180 92,177 97,176 V172 H143 V176 C148,177 152,180 152,186 V222 C152,230 147,234 139,234 H101 C93,234 88,230 88,222Z";
  const lights = [[106, 194], [131, 188], [120, 206], [139, 212], [102, 216]];
  W.jar = { f: `<g transform="translate(120 235) scale(.9) translate(-120 -235)"><ellipse cx="120" cy="204" rx="46" ry="38" fill="#FFF0A0" opacity=".75" filter="url(#glow)"/>` + S(jar, ["#F3FBFF", "#CFE8F6", "#8FB9DD"], { v: 4, o: 0.9 }) + leaf(100, 231, 24, -70) + leaf(110, 232, 20, -104) + leaf(140, 231, 22, -106) + leaf(131, 232, 17, -72) + lights.map(([x, y]) => `<path d="${O(x, y, 9)}" fill="#FFE04A" opacity=".85" filter="url(#soft)"/>` + F(O(x, y, 3.6), "#FFFBE0") + L(`M${x + 3},${y - 4} q4,-3 5,0 M${x - 3},${y - 4} q-4,-3 -5,0`, "#FFFFFF", 1.7)).join("") + L("M95,188 C94,198 94,208 95,216", "#FFFFFF", 4, 0.95) + L(jar, "#6E97BE", 2.4, 0.8) + S("M92,162 C92,159 94,158 97,158 H143 C146,158 148,159 148,162 V171 C148,174 146,175 143,175 H97 C94,175 92,174 92,171Z", GOLD, { v: 2 }) + L("M97,164 H142 M98,169.5 H143", "#B8741A", 1.7, 0.7) + L("M96,179 C108,183 134,183 145,178", "#E0457F", 3.6, 1, "wax") + S("M144,179 C152,171 160,174 157,181 C154,187 148,184 144,179Z", ["#FFB3CF", "#F2608F", "#C12F66"], { v: 1 }) + S("M144,180 C150,184 158,190 153,194 C147,197 143,189 144,180Z", ["#FFB3CF", "#F2608F", "#C12F66"], { v: 1 }) + "</g>" };
}
{ // a butterfly resting on the curl, two more nearby
  const fly = (x, y, k, t, a, b, ink) => { const u = "M0,2 C-6,-16 -24,-26 -30,-16 C-34,-6 -20,6 0,6Z", d = "M0,5 C-14,4 -24,10 -20,18 C-15,25 -3,16 0,8Z", half = S(d, b, { v: 1.5 }) + S(u, a, { v: 2 }) + L("M-4,0 C-12,-8 -20,-13 -26,-13 M-5,3 C-14,1 -20,-2 -25,-4", "#FFFFFF", 1.6, 0.9) + L(u + d, ink, 1.8, 0.85); return `<g transform="translate(${x} ${y}) rotate(${t}) scale(${k})">${half}<g transform="scale(-1 1)">${half}</g>${L("M0,-5 V13", "#3A2A4A", 4, 1, "wax")}${L("M-1,-6 q-3,-8 -8,-9 M1,-6 q3,-8 8,-9", "#3A2A4A", 1.7)}</g>`; };
  W.butterfly = { f: shade(O(106, 82, 28, 12), 0.26) + fly(104, 66, 1.15, -16, ["#B9D2FF", "#7D9BFF", "#4A63E0"], LILAC, "#2F3FA8") + fly(198, 62, 0.620, 24, ["#FFE59A", "#FFCB45", "#EE9A25"], ["#FFD0B0", "#FF9A5C", "#DE6A2E"], "#A8560F") + fly(50, 60, 0.520, -30, PINK, ["#FFE3F0", "#F9B4D6", "#C77BD0"], "#A83A70") + F(O(182, 82, 1.6), "#FFD23F") + F(O(174, 88, 1.3), "#FFD23F") + F(O(66, 76, 1.5), "#FF9FC2") };
}
{ // satin bow on the side of the top curl
  const l = "M100,76 C88,54 64,46 56,56 C50,66 54,92 64,98 C76,102 92,92 100,80Z", r = "M102,75 C106,50 126,34 138,42 C148,50 142,76 130,84 C120,90 108,86 102,80Z";
  W.bow = { f: `<g transform="translate(-2 2)">${shade(l + r, 0.32, 2, 6)}${S("M98,82 C92,96 84,108 74,114 L86,117 L92,126 C102,114 108,98 105,84Z", LILAC, { v: 3 })}${S("M103,82 C110,94 120,102 130,104 L122,111 L122,121 C108,114 98,100 98,86Z", LILAC, { v: 3 })}${S(l, LILAC, { v: 4 })}${S(r, LILAC, { v: 4 })}${L("M96,78 C86,72 76,70 68,74 M95,82 C86,82 78,84 72,89 M106,74 C112,64 120,56 130,54 M108,78 C116,74 124,70 130,68", "#7656C9", 2.4, 0.65)}${L("M62,60 C66,56 74,56 80,60 M112,52 C117,46 124,43 130,44", "#FFFFFF", 3.2, 0.85)}${S("M92,72 C96,66 108,64 112,70 C115,78 112,88 106,90 C98,92 90,86 92,72Z", GOLD, { v: 2.5 })}${L("M97,73 q4,-3 8,-2", "#FFFFFF", 2.2, 0.9)}</g>` };
}
module.exports = { W, S, L, F, O, star, spark, heart, leaf, flower, DEFS, BODY };

if (require.main === module) (async () => {
  const only = process.argv[2] && process.argv[2].split(",");
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 320, height: 320 }, deviceScaleFactor: 3 })).newPage();
  for (const k in W) for (const side of ["b", "f"]) {
    if (!W[k][side] || (only && !only.includes(k))) continue;
    await p.setContent(`<body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="-40 -40 320 320" style="display:block">${DEFS}${W[k][side]}</svg>`);
    await p.screenshot({ path: `out/${k}_${side}.png`, omitBackground: true, clip: { x: 0, y: 0, width: 320, height: 320 }, timeout: 90000 });
  }
  await b.close();
})();
