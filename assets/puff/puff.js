/*!
 * 棉棉 Puff · 角色组件 v0.4
 * 不依赖任何框架。浏览器里用 <script src="puff.js"> 后得到 window.Puff；
 * Node / 打包工具里用 require('./puff.js') 或 import Puff from './puff.js'。
 * 样式在 puff.css，必须一起引入。
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Puff = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ---------- 颜色 ---------- */
  var IND = { acc: '#7B80F0', accD: '#5C61D6', accS: '#E3E4FD', accSD: '#C5C8F7' };
  var APR = { acc: '#FF8F63', accD: '#EA7145', accS: '#FFE4D8', accSD: '#FFC9B3' };
  var GLD = { acc: '#FFC94D', accD: '#E3A92B', accS: '#FFF0C4', accSD: '#F5D688' };
  function mix(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in b) o[k] = b[k]; return o; }

  var THEMES = {
    pink:   mix({ name: '粉色', g1: '#FFF1F6', g2: '#FFC6DA', g3: '#E7A2D2', eye: '#4A0F2A', hiO: 1, stage: '#FFEFF5', glow: 'rgba(255, 198, 218, 0.55)' }, IND),
    white:  mix({ name: '白色', g1: '#FFFFFF', g2: '#F7F4EF', g3: '#D9D8EA', eye: '#2F2B35', hiO: 1, stage: '#EEEBE6', glow: 'rgba(217, 216, 234, 0.6)' }, IND),
    black:  mix({ name: '黑色', g1: '#6E6879', g2: '#3E3946', g3: '#24202B', eye: '#F7EDD2', hiO: 0.35, stage: '#E9E7F0', glow: 'rgba(140, 130, 170, 0.35)' }, GLD),
    blue:   mix({ name: '浅蓝', g1: '#F0FAFF', g2: '#C4E6F8', g3: '#A4C1F0', eye: '#22334B', hiO: 1, stage: '#EAF5FC', glow: 'rgba(164, 193, 240, 0.5)' }, APR),
    green:  mix({ name: '草绿', g1: '#EEFAE2', g2: '#B5E08F', g3: '#86C8A0', eye: '#22331D', hiO: 1, stage: '#EDF7E6', glow: 'rgba(181, 224, 143, 0.5)' }, APR),
    orange: mix({ name: '橙色', g1: '#FFF0DC', g2: '#FFBA78', g3: '#FF9480', eye: '#3A2416', hiO: 1, stage: '#FFF1E4', glow: 'rgba(255, 186, 120, 0.5)' }, IND),
    rose:   mix({ name: '玫红', g1: '#FFB3CF', g2: '#F45C93', g3: '#D3479F', eye: '#3A0F22', hiO: 0.85, stage: '#FFEEF4', glow: 'rgba(244, 92, 147, 0.35)' }, GLD)
  };
  var COLORS = ['pink', 'white', 'black', 'blue', 'green', 'orange', 'rose'];

  /* ---------- 时长与概率 ---------- */
  var DURATIONS = { hop: 920, float: 3650, press: 2650, fog: 5250, tapSquish: 300, squeeze: 300, particle: 2200, comboWindow: 1000, comboReset: 2300 };
  var TAP_WEIGHTS = { hop: 0.4, float: 0.25, press: 0.2, fog: 0.15 };
  var IDLE_WEIGHTS = { hop: 0.55, float: 0.25, press: 0.12, fog: 0.08 };
  var IDLE_INTERVAL = [3000, 7000];
  var MAX_PARTICLES = 40;
  var MAX_PER_TAP = 9;

  var uid = 0;
  function show(b) { return b ? 'inline' : 'none'; }
  function pick(weights) {
    var r = Math.random(), acc = 0, k, last;
    for (k in weights) { acc += weights[k]; last = k; if (r < acc) return k; }
    return last;
  }

  /* ---------- 装饰 ----------
   * 每件装饰占一个位置，同一位置只戴一件：head 头上、face 脸上、back 身后、hold 抱着。
   * set：free 免费；holiday、fairy 是 Plus 装饰，能不能戴由 App 决定，这里只负责画。
   * 画稿在 scripts/crayon-art/wear.js，画的位置由 wear.py 写进 BOX，不要手改。 */
  var ITEMS = {
    hat: ['head', 'free'], glasses: ['face', 'free'], headphones: ['head', 'free'], blanket: ['back', 'free'], laptop: ['hold', 'free'], pillow: ['hold', 'free'],
    santa: ['head', 'holiday'], antlers: ['head', 'holiday'], present: ['hold', 'holiday'], pumpkin: ['hold', 'holiday'], witch: ['head', 'holiday'], hearts: ['face', 'holiday'], bunny: ['head', 'holiday'], party: ['head', 'holiday'],
    wings: ['back', 'fairy'], crown: ['head', 'fairy'], wand: ['hold', 'fairy'], jar: ['hold', 'fairy'], mushroom: ['head', 'fairy'], halo: ['head', 'fairy'], butterfly: ['head', 'fairy'], bow: ['head', 'fairy']
  };
  var SLOTS = ['head', 'face', 'back', 'hold'];
  var BOX = /*boxes*/ {"antlers":{"f":[66,3,128,92]},"blanket":{"b":[-4,93,250,128],"f":[-9,148,258,88]},"bow":{"f":[50,41,97,87]},"bunny":{"f":[85,8,118,92]},"butterfly":{"f":[31,34,189,70]},"crown":{"b":[72,53,116,37],"f":[68,70,126,51]},"glasses":{"f":[38,119,167,63]},"halo":{"b":[80,16,100,25],"f":[55,9,150,56]},"hat":{"f":[76,-1,116,130]},"headphones":{"f":[22,47,205,121]},"hearts":{"f":[38,127,167,48]},"jar":{"f":[70,164,100,86]},"laptop":{"f":[54,152,131,81]},"mushroom":{"f":[60,13,140,108]},"party":{"f":[45,0,173,110]},"pillow":{"f":[50,152,138,88]},"present":{"f":[77,166,86,69]},"pumpkin":{"f":[74,159,92,76]},"santa":{"f":[73,17,145,111]},"wand":{"f":[177,63,78,147]},"wings":{"b":[-23,6,291,209]},"witch":{"f":[51,10,160,118]}} /*end*/;
  // 棉棉的手：抱着的东西由两只手压住（画布坐标，中心点和大小）
  var PAWS = {
    laptop: [[66, 203, 15, 11, 24], [174, 202, 15, 11, -24]], pillow: [[66, 205, 16, 12, 30], [175, 197, 16, 12, -30]],
    pumpkin: [[79, 208, 14, 11, 34], [161, 207, 14, 11, -34]], present: [[82, 211, 14, 11, 30], [158, 210, 14, 11, -30]],
    jar: [[86, 210, 14, 11, 30], [154, 209, 14, 11, -30]], wand: [[192, 188, 14, 12, -20]]
  };

  function normalize(o) {
    o = o || {};
    var out = { color: THEMES[o.color] ? o.color : 'pink' };
    SLOTS.forEach(function (s) { out[s] = ITEMS[o[s]] && ITEMS[o[s]][0] === s ? o[s] : 'none'; });
    // 旧写法 { hat: true, glasses: true, headphones: true, blanket: true } 仍然可用
    if (out.head === 'none') out.head = o.headphones ? 'headphones' : o.hat ? 'hat' : 'none';
    if (out.face === 'none' && o.glasses) out.face = 'glasses';
    if (out.back === 'none' && o.blanket) out.back = 'blanket';
    // bust：只要头和脸，用在标签栏、头像这类小地方
    if (o.bust) { out.hold = 'none'; out.back = 'none'; }
    return out;
  }

  function visibility(o) {
    var asleep = o.hold === 'pillow';
    return { awake: show(!asleep), sleep: show(asleep), squeeze: 'none' };
  }

  /* 蜡笔版（docs/design/crayon-style.md 第 8 节）：身体和每件装饰都是蜡笔画，按前后分层叠起来。
   * pf- 类名是动画挂钩，不能改名。 */
  var ART = 'assets/crayon/puff_';
  function piece(id, side) {
    var b = BOX[id] && BOX[id][side];
    return b ? '<g class="pf-w pf-w-' + id + '"><image href="assets/crayon/w_' + id + '_' + side + '.webp" x="' + b[0] + '" y="' + b[1] + '" width="' + b[2] + '" height="' + b[3] + '"></image></g>' : '';
  }
  // 手是从身体那张画里剪下来的，颜色和颗粒自然一致
  function paws(id, gid, color) {
    return (PAWS[id] || []).map(function (p, i) {
      var k = gid + 'p' + i, t = 'rotate(' + p[4] + ' ' + p[0] + ' ' + p[1] + ')', e = '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="' + p[2] + '" ry="' + p[3] + '" transform="' + t + '"';
      return '<g class="pf-paw"><g transform="translate(1.5 3)" opacity=".2">' + e + ' fill="#5A1238"></ellipse></g><clipPath id="' + k + '">' + e + '></ellipse></clipPath><g clip-path="url(#' + k + ')"><image href="' + ART + color + '.webp" x="' + (p[0] - 100) + '" y="' + (p[1] - 178) + '" width="240" height="240"></image></g>' +
        e + ' fill="none" stroke="#5A1238" stroke-opacity=".26" stroke-width="1.8"></ellipse></g>';
    }).join('');
  }
  function svgBody(c, gid, v, o) {
    return `${piece(o.back, 'b')}${piece(o.head, 'b')}
<image class="pf-art" href="${ART}${o.color}.webp" width="240" height="240"></image>
<ellipse class="pf-patch" cx="120" cy="152" rx="62" ry="42" fill="#FFFFFF"></ellipse>
<g class="pf-g-awake" display="${v.awake}">
<g class="pf-eyes">
<g transform="translate(100 148)"><g class="pf-eye"><ellipse cx="0" cy="0" rx="8" ry="11.5" fill="${c.eye}"></ellipse></g></g>
<g transform="translate(140 146)"><g class="pf-eye"><ellipse cx="0" cy="0" rx="8" ry="11.5" fill="${c.eye}"></ellipse></g></g>
</g>
</g>
<g class="pf-g-squeeze" display="${v.squeeze}">
<path class="pf-ln" stroke="${c.eye}" d="M90,151 Q100,137 110,150"></path>
<path class="pf-ln" stroke="${c.eye}" d="M130,150 Q140,136 150,149"></path>
</g>
<g class="pf-g-sleep" display="${v.sleep}">
<path class="pf-ln" stroke="${c.eye}" d="M90,146 Q100,157 110,147"></path>
<path class="pf-ln" stroke="${c.eye}" d="M130,146 Q140,157 150,145"></path>
<text x="178" y="80" class="pf-z" fill="currentColor">z</text>
<text x="196" y="60" class="pf-z pf-z2" fill="currentColor">z</text>
</g>
${piece(o.face, 'f')}${piece(o.back, 'f')}${piece(o.hold, 'f')}${paws(o.hold, gid, o.color)}${piece(o.head, 'f')}
`;
  }
  function particleSVG(c, gid) {
    return `<svg viewBox="0 0 44 36" aria-hidden="true"><defs><linearGradient id="${gid}c" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" style="stop-color: ${c.g1}"></stop><stop offset="1" style="stop-color: ${c.g2}"></stop></linearGradient></defs><path class="pf-wisp" stroke="${c.g2}" opacity="0.7" d="M8,17 Q3,13 5,8"></path><path class="pf-wisp" stroke="${c.g2}" opacity="0.7" d="M35,12 Q39,8 38,4"></path><path class="pf-wisp" stroke="${c.g2}" opacity="0.6" d="M39,26 Q43,27 43,23"></path><path class="pf-wisp" stroke="${c.g2}" opacity="0.5" d="M16,32 Q14,36 10,35"></path><circle cx="12" cy="22" r="8" fill="url(#${gid}c)"></circle><circle cx="20" cy="15" r="10" fill="url(#${gid}c)"></circle><circle cx="30" cy="17" r="8.5" fill="url(#${gid}c)"></circle><circle cx="34" cy="24" r="6.5" fill="url(#${gid}c)"></circle><circle cx="22" cy="25" r="9" fill="url(#${gid}c)"></circle><ellipse cx="23" cy="29" rx="10" ry="3.5" fill="${c.g3}" opacity="0.3"></ellipse><ellipse cx="17" cy="10.5" rx="4.5" ry="2.4" transform="rotate(-20 17 10.5)" fill="#FFFFFF" opacity="0.65"></ellipse></svg>`;
  }
  var FOG_SVG = `<svg viewBox="0 0 792 752" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<defs>
<radialGradient id="fogG" cx="0.5" cy="0.5" r="0.65"><stop offset="0" class="s-f8"></stop><stop offset="1" class="s-f5"></stop></radialGradient>
<mask id="fogM" maskUnits="userSpaceOnUse" x="0" y="0" width="792" height="752">
<rect x="0" y="0" width="792" height="752" fill="#FFFFFF"></rect>
<path class="pf-wp pf-wp1" pathLength="1" stroke="#000000" d="M328,286 L328,334"></path>
<path class="pf-wp pf-wp2" pathLength="1" stroke="#000000" d="M464,286 L464,334"></path>
<path class="pf-wp pf-wp3" pathLength="1" stroke="#000000" d="M282,406 Q396,512 510,406"></path>
</mask>
</defs>
<rect x="0" y="0" width="792" height="752" fill="url(#fogG)" mask="url(#fogM)"></rect>
</svg>`;

  function star(left, top, size, opacity, color, fromRight, fromBottom) {
    var pos = (fromRight ? 'right:' : 'left:') + left + '%;' + (fromBottom ? 'bottom:' : 'top:') + top + '%;';
    return '<svg class="pf-deco" aria-hidden="true" viewBox="-4 -4 8 8" style="' + pos + 'width:' + size + 'px;height:' + size + 'px;opacity:' + opacity + '"><path d="M0,-3.5 Q0.6,-0.6 3.5,0 Q0.6,0.6 0,3.5 Q-0.6,0.6 -3.5,0 Q-0.6,-0.6 0,-3.5 Z" fill="' + color + '"></path></svg>';
  }
  function decorHTML(c) {
    return '<div class="pf-glow"></div>' +
      star(12, 18, 22, 0.4, c.acc) +
      star(15, 28, 14, 0.4, c.acc, true) +
      '<svg class="pf-deco" aria-hidden="true" viewBox="0 0 40 40" style="right:12%;top:13%;width:40px;height:40px;opacity:.32"><path d="M26,6 A14,14 0 1 0 34,28 A12,12 0 1 1 26,6 Z" fill="' + c.acc + '"></path></svg>' +
      star(19, 23, 12, 0.35, c.acc, false, true);
  }

  var STATIC_STYLE = '<style>' +
    '.pf-ln{fill:none;stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round}' +
    '.pf-spec{fill:none;stroke-width:4.5;stroke-linecap:round}' +
    '.pf-band2{fill:none;stroke-width:2.2;stroke-linecap:round}' +
    '.pf-tube{fill:none;stroke-width:7.5;stroke-linecap:round}.pf-tube2{fill:none;stroke-width:4.5;stroke-linecap:round}' +
    '.pf-ring{fill:none;stroke-width:1.6}.pf-fold{fill:none;stroke-width:2.4;stroke-linecap:round}' +
    '.pf-rib{fill:none;stroke-width:2.2;stroke-linecap:round;opacity:.3}' +
    '.pf-patch{opacity:0}.pf-z{font-family:sans-serif;font-weight:900;font-size:20px;opacity:.8}.pf-z2{font-size:14px}' +
    '.s-w7{stop-color:#FFFFFF;stop-opacity:.8}.s-w5{stop-color:#FFFFFF;stop-opacity:.5}.s-w0{stop-color:#FFFFFF;stop-opacity:0}' +
    '.s-p1{stop-color:#FFFFFF}.s-p2{stop-color:#C4C5D2}.s-p3{stop-color:#E8E8EF}.s-p4{stop-color:#A9AABA}' +
    '.s-a1{stop-color:#F7F8FB}.s-a2{stop-color:#DCDEE6}.s-a3{stop-color:#B3B6C5}.s-d1{stop-color:#E4E6EC}.s-d2{stop-color:#C0C3CF}' +
    '</style>';

  /**
   * 生成一张角色 SVG 字符串（不带动画）。
   * opts: { color, head, face, back, hold, bust: bool, eyes: 'auto'|'squeeze', standalone: bool }，可选的装饰见 ITEMS
   * standalone=true 时自带样式，可以直接存成 .svg 文件或当 <img> 用。
   */
  function renderSVG(opts) {
    var o = normalize(opts);
    var c = THEMES[o.color];
    var gid = 'pf' + (++uid);
    var v = visibility(o);
    if (opts && opts.eyes === 'squeeze') { v.awake = 'none'; v.sleep = 'none'; v.squeeze = 'inline'; }
    var standalone = !!(opts && opts.standalone);
    return '<svg xmlns="http://www.w3.org/2000/svg" class="pf-svg" viewBox="0 0 240 240" ' +
      (standalone ? 'width="240" height="240" role="img" aria-label="棉棉"' : 'aria-hidden="true"') + '>' +
      (standalone ? STATIC_STYLE : '') + svgBody(c, gid, v, o) + '</svg>';
  }

  /** 单个掉落棉花团的 SVG 字符串。 */
  function renderCottonSVG(color, standalone) {
    var c = THEMES[color] || THEMES.pink;
    var s = particleSVG(c, 'pfc' + (++uid));
    if (standalone) s = s.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="44" height="36" ').replace('<defs>', '<style>.pf-wisp{fill:none;stroke-width:1.4;stroke-linecap:round}</style><defs>');
    return s;
  }

  /**
   * 把棉棉挂到一个容器里。
   * options:
   *   color, head, face, back, hold   外观
   *   mode: 'normal' | 'count'                          点击模式
   *   size: 420                                          角色尺寸（px）
   *   autoPlay: true                                     发呆时自动随机做动作
   *   background: true                                   是否画舞台背景（关掉则透明）
   *   onTap(info)        每次点击：{ mode, action } 或 { mode, count, combo, dropped }
   *   onAction(name)     每次开始播放动作
   *   onCount(count, combo)  计数模式下计数变化
   */
  function create(container, options) {
    if (!container) throw new Error('Puff.create: 需要一个容器元素');
    options = options || {};
    var look = normalize(options);
    var mode = options.mode === 'count' ? 'count' : 'normal';
    var size = options.size || 420;
    var autoPlay = options.autoPlay !== false;
    var gid = 'pfi' + (++uid);

    var rootEl = document.createElement('div');
    rootEl.className = 'pf-root' + (options.background === false ? ' pf-no-bg' : '');
    rootEl.style.setProperty('--pf-size', size + 'px');
    rootEl.style.setProperty('--pf-k', String(size / 420));
    rootEl.innerHTML =
      '<div class="pf-bg"></div>' +
      '<button type="button" class="pf-tap"><div class="pf-stage"><div class="pf-shadow"></div><div class="pf-hop"><div class="pf-breathe"></div></div></div></button>' +
      '<div class="pf-particles"></div>' +
      '<div class="pf-glass"></div>' +
      '<div class="pf-fogl" aria-hidden="true">' + FOG_SVG + '</div>';
    container.appendChild(rootEl);

    var el = {
      bg: rootEl.querySelector('.pf-bg'),
      tap: rootEl.querySelector('.pf-tap'),
      shadow: rootEl.querySelector('.pf-shadow'),
      hop: rootEl.querySelector('.pf-hop'),
      breathe: rootEl.querySelector('.pf-breathe'),
      particles: rootEl.querySelector('.pf-particles'),
      glass: rootEl.querySelector('.pf-glass'),
      fog: rootEl.querySelector('.pf-fogl')
    };

    var pool = [];
    for (var i = 0; i < MAX_PARTICLES; i++) {
      var d = document.createElement('div');
      d.className = 'pf-cot off';
      el.particles.appendChild(d);
      pool.push({ el: d, gen: 0 });
    }
    var poolIdx = 0;

    var count = 0, taps = [], tapFlip = false;
    var action = '', tActEnd = 0, tIdle = 0, tSqueeze = 0, tCombo = 0, tSquish = 0, destroyed = false;

    function paint() {
      var c = THEMES[look.color];
      rootEl.style.setProperty('--pf-stage-bg', c.stage);
      rootEl.style.setProperty('--pf-glow', c.glow);
      el.bg.innerHTML = decorHTML(c);
      el.breathe.innerHTML = renderSVG(look);
      rootEl.classList.toggle('pf-wide', look.back !== 'none' || look.hold === 'wand'); // 比身体宽的装饰，整体缩一点，免得碰到屏幕边
      el.breathe.className = 'pf-breathe' + (look.hold === 'pillow' ? ' slow' : '');
      var p = particleSVG(c, gid + 'c');
      pool.forEach(function (s) { s.el.innerHTML = p; });
      var en = document.documentElement.lang === 'en';
      el.tap.setAttribute('aria-label', mode === 'count' ? (en ? 'Tap Puff to color a stroke' : '点一下，计数加一并掉出棉花') : (en ? 'Tap Puff to see a little move' : '点一下，棉棉随机做一个动作'));
    }

    function setActClass(name) {
      [el.hop, el.shadow, el.glass, el.fog, el.bg].forEach(function (n) {
        var base = n === el.hop ? 'pf-hop' : n === el.shadow ? 'pf-shadow' : n === el.glass ? 'pf-glass' : n === el.fog ? 'pf-fogl' : 'pf-bg';
        n.className = base + (name ? ' ' + name : '');
      });
    }

    function play(name) {
      if (destroyed || !DURATIONS[name] || ['hop', 'float', 'press', 'fog'].indexOf(name) < 0) return;
      clearTimeout(tActEnd);
      setActClass('');
      void el.hop.offsetWidth; // 强制重排，让同一个动作可以连续重播
      action = name;
      setActClass(name);
      if (options.onAction) options.onAction(name);
      tActEnd = setTimeout(function () { action = ''; setActClass(''); }, DURATIONS[name]);
    }

    function scheduleIdle() {
      clearTimeout(tIdle);
      var wait = IDLE_INTERVAL[0] + Math.random() * (IDLE_INTERVAL[1] - IDLE_INTERVAL[0]);
      tIdle = setTimeout(function () {
        if (autoPlay && mode === 'normal' && look.hold !== 'pillow' && !action) play(pick(IDLE_WEIGHTS));
        scheduleIdle();
      }, wait);
    }

    function tapCount() {
      var now = Date.now();
      taps = taps.filter(function (t) { return now - t < DURATIONS.comboWindow; });
      taps.push(now);
      var combo = taps.length;
      var n = Math.min(MAX_PER_TAP, 1 + Math.floor(combo * 0.9));
      for (var k = 0; k < n; k++) {
        var slot = pool[poolIdx];
        poolIdx = (poolIdx + 1) % MAX_PARTICLES;
        slot.gen += 1;
        var dir = 1 + Math.floor(Math.random() * 4);
        var x = dir <= 2 ? 110 + Math.random() * 46 : 266 + Math.random() * 46;
        var y = 154 + Math.random() * 120;
        var s = 22 + Math.random() * 16;
        slot.el.style.left = Math.round(x) + 'px';
        slot.el.style.top = Math.round(y) + 'px';
        slot.el.style.width = Math.round(s) + 'px';
        slot.el.style.height = Math.round(s) + 'px';
        slot.el.className = 'pf-cot pf-d' + dir + (slot.gen % 2 ? 'a' : 'b');
      }
      count += 1;
      // 按一下被压扁
      tapFlip = !tapFlip;
      el.hop.className = 'pf-hop ' + (tapFlip ? 'tapa' : 'tapb');
      clearTimeout(tSquish);
      tSquish = setTimeout(function () { el.hop.className = 'pf-hop'; }, DURATIONS.tapSquish);
      // 挤眼
      rootEl.classList.add('is-squeeze');
      clearTimeout(tSqueeze);
      tSqueeze = setTimeout(function () { rootEl.classList.remove('is-squeeze'); }, DURATIONS.squeeze);
      // 连击结束
      clearTimeout(tCombo);
      tCombo = setTimeout(function () {
        pool.forEach(function (sl) { sl.el.className = 'pf-cot off'; });
        taps = [];
        if (options.onCount) options.onCount(count, 0);
      }, DURATIONS.comboReset);
      if (options.onCount) options.onCount(count, combo);
      return { mode: 'count', count: count, combo: combo, dropped: n };
    }

    function onTap() {
      var info;
      if (mode === 'count') info = tapCount();
      else { var a = pick(TAP_WEIGHTS); play(a); info = { mode: 'normal', action: a }; }
      if (options.onTap) options.onTap(info);
    }
    el.tap.addEventListener('click', onTap);

    paint();
    scheduleIdle();

    return {
      el: rootEl,
      /** 播放一个动作：'hop' | 'float' | 'press' | 'fog' */
      play: play,
      /** 模拟一次点击（等同用户点角色） */
      tap: onTap,
      /** 改外观，传哪些改哪些：{ color, head, face, back, hold } */
      set: function (patch) {
        var next = {}, k;
        for (k in look) next[k] = look[k];
        for (k in patch) next[k] = patch[k];
        look = normalize(next);
        paint();
      },
      /** 'normal' 点击随机动作；'count' 点击计数掉棉花 */
      setMode: function (m) {
        mode = m === 'count' ? 'count' : 'normal';
        clearTimeout(tActEnd); action = ''; setActClass('');
        paint();
      },
      setAutoPlay: function (b) { autoPlay = !!b; },
      getState: function () {
        var o = {}, k; for (k in look) o[k] = look[k];
        o.mode = mode; o.count = count; o.asleep = look.hold === 'pillow'; o.action = action;
        return o;
      },
      getCount: function () { return count; },
      resetCount: function () { count = 0; taps = []; if (options.onCount) options.onCount(0, 0); },
      destroy: function () {
        destroyed = true;
        [tActEnd, tIdle, tSqueeze, tCombo, tSquish].forEach(clearTimeout);
        el.tap.removeEventListener('click', onTap);
        if (rootEl.parentNode) rootEl.parentNode.removeChild(rootEl);
      }
    };
  }

  return {
    version: '0.4.0',
    create: create,
    renderSVG: renderSVG,
    renderCottonSVG: renderCottonSVG,
    THEMES: THEMES,
    COLORS: COLORS,
    ITEMS: ITEMS,
    SLOTS: SLOTS,
    normalize: normalize,
    DURATIONS: DURATIONS,
    TAP_WEIGHTS: TAP_WEIGHTS,
    IDLE_WEIGHTS: IDLE_WEIGHTS
  };
});
