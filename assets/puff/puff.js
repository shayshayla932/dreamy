/*!
 * 棉棉 Puff · 角色组件 v0.3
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

  function normalize(o) {
    o = o || {};
    var hold = o.hold === 'laptop' || o.hold === 'pillow' ? o.hold : 'none';
    return {
      color: THEMES[o.color] ? o.color : 'pink',
      hat: !!o.hat, glasses: !!o.glasses, headphones: !!o.headphones, blanket: !!o.blanket,
      hold: hold
    };
  }

  function visibility(o) {
    var asleep = o.hold === 'pillow';
    return {
      hat: show(o.hat), glasses: show(o.glasses), headphones: show(o.headphones),
      laptop: show(o.hold === 'laptop'), pillow: show(asleep), blanket: show(o.blanket),
      hands: show(o.hold !== 'none'),
      awake: show(!asleep), sleep: show(asleep), squeeze: 'none'
    };
  }

  /* 蜡笔版（docs/design/crayon-style.md 第 8 节）：身体是一张蜡笔画，配件全部平涂。
   * pf- 类名是动画挂钩，不能改名。 */
  var ART = 'assets/crayon/puff_';
  var FILL = {
    pink: '#FFABC8', white: '#F6F1EC', black: '#47404F', blue: '#B5DCF9', green: '#AEDC82', orange: '#FFB86C', rose: '#F2558F'
  };
  function star4(x, y, s, fill) {
    return '<path transform="translate(' + x + ' ' + y + ') scale(' + s + ')" d="M0,-3.5 L1,-1 L3.5,0 L1,1 L0,3.5 L-1,1 L-3.5,0 L-1,-1 Z" fill="' + fill + '"></path>';
  }
  function svgBody(c, gid, v, color) {
    var body = FILL[color];
    var paw = 'M48,176 C50,196 62,206 78,205 C88,204 92,196 88,190 C84,184 74,186 66,180 C60,176 56,170 52,168 Z';
    var paw2 = 'M192,176 C190,196 178,206 162,205 C152,204 148,196 152,190 C156,184 166,186 174,180 C180,176 184,170 188,168 Z';
    return `
<image class="pf-art" href="${ART}${color}.webp" width="240" height="240"></image>
<ellipse class="pf-patch" cx="120" cy="152" rx="62" ry="42" fill="#FFFFFF"></ellipse>
<g class="pf-g-awake" display="${v.awake}">
<g class="pf-eyes">
<g transform="translate(100 148)"><g class="pf-eye"><ellipse cx="0" cy="0" rx="8" ry="11.5" fill="${c.eye}"></ellipse></g></g>
<g transform="translate(140 146)"><g class="pf-eye"><ellipse cx="0" cy="0" rx="8" ry="11.5" fill="${c.eye}"></ellipse></g></g>
</g>
</g>
<g class="pf-g-squeeze" display="${v.squeeze}">
<path class="pf-ln" stroke="${c.eye}" d="M91,139 L107,148 L91,157"></path>
<path class="pf-ln" stroke="${c.eye}" d="M149,137 L133,146 L149,155"></path>
</g>
<g class="pf-g-sleep" display="${v.sleep}">
<path class="pf-ln" stroke="${c.eye}" d="M90,146 Q100,157 110,147"></path>
<path class="pf-ln" stroke="${c.eye}" d="M130,146 Q140,157 150,145"></path>
<text x="178" y="80" class="pf-z" fill="currentColor">z</text>
<text x="196" y="60" class="pf-z pf-z2" fill="currentColor">z</text>
</g>
<g class="pf-g-glasses" display="${v.glasses}" fill="none" stroke="#17141C" stroke-width="5" stroke-linecap="round">
<circle cx="98" cy="148" r="21" fill="#FFFFFF" fill-opacity=".22"></circle><circle cx="142" cy="146" r="21" fill="#FFFFFF" fill-opacity=".22"></circle><path d="M119,144 Q121,141 122,144 M77,143 L62,137 M163,141 L178,135"></path>
</g>
<g class="pf-g-blanket" display="${v.blanket}">
<path d="M46,116 Q30,126 24,156 Q18,192 28,224 Q80,234 126,226 Q104,204 88,186 Q64,160 46,116 Z" fill="#8DB2FF"></path>
<path d="M194,116 Q210,126 216,156 Q222,192 212,224 Q162,234 114,226 Q136,204 152,186 Q176,160 194,116 Z" fill="#8DB2FF"></path>
<path class="pf-fold" stroke="#2F55E8" d="M40,138 Q32,182 46,220 M58,158 Q62,194 86,222 M200,138 Q208,182 194,220 M182,158 Q178,194 154,222"></path>
<path class="pf-fold" stroke="#FFFFFF" d="M50,124 Q68,162 92,186 M190,124 Q172,162 148,186"></path>
${star4(186, 200, 2, '#FFD23F')}${star4(60, 204, 1.7, '#FFD23F')}
</g>
<g class="pf-g-laptop" display="${v.laptop}">
<path d="M70,164 Q70,158 76,158 H164 Q170,158 170,164 V210 H70 Z" fill="#17141C"></path>
<path d="M76,164 H164 V206 H76 Z" fill="#EDEAF2"></path>
<path d="M54,208 H186 L190,224 Q190,227 186,227 H54 Q50,227 50,224 Z" fill="#17141C"></path>
<path class="pf-band2" stroke="#8D8796" d="M104,217 H136"></path>
<path d="M120,199 C104,188 107,176 114,176 C118,176 120,179 120,182 C120,179 122,176 126,176 C133,176 136,188 120,199 Z" fill="#F2413B"></path>
</g>
<g class="pf-g-pillow" display="${v.pillow}">
<g transform="rotate(-7 120 196)">
<path d="M66,176 Q120,160 174,176 Q182,198 174,222 Q120,234 66,222 Q58,198 66,176 Z" fill="#FFF3B8"></path>
<path class="pf-fold" stroke="#FFD23F" d="M74,184 Q120,172 166,184 M74,214 Q120,226 166,214"></path>
<path d="M126,186 A12,12 0 1 0 132,206 A10,10 0 1 1 126,186 Z" fill="#2F55E8"></path>${star4(148, 190, 1.8, '#F2413B')}
</g>
</g>
<g class="pf-g-hands" display="${v.hands}">
<path d="${paw}" fill="${body}"></path><path d="${paw2}" fill="${body}"></path>
<path class="pf-fold" stroke="#17141C" stroke-opacity=".28" d="M50,178 C52,194 62,204 78,203 M190,178 C188,194 178,204 162,203"></path>
</g>
<g class="pf-g-hat" display="${v.hat}">
<circle cx="131" cy="30" r="14" fill="#FFD23F"></circle>
<path d="M86,88 C84,28 176,26 176,86 Z" fill="#2F55E8"></path>
<path class="pf-rib" stroke="#FFFFFF" d="M112,46 Q106,62 107,76 M132,41 V74 M152,46 Q158,62 157,76"></path>
<path d="M80,78 C104,68 158,66 182,76 L184,94 C158,84 104,86 82,97 Z" fill="#8DB2FF"></path>
</g>
<g class="pf-g-headphones" display="${v.headphones}">
<path class="pf-tube" stroke="#17141C" d="M38,134 C34,82 70,42 122,42 C172,42 210,80 206,130"></path>
<ellipse cx="38" cy="150" rx="15" ry="24" fill="#F2413B"></ellipse><ellipse cx="206" cy="146" rx="15" ry="24" fill="#F2413B"></ellipse>
<path class="pf-band2" stroke="#FFFFFF" d="M32,138 Q30,148 33,160 M200,134 Q198,144 201,156"></path>
</g>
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
   * opts: { color, hat, glasses, headphones, blanket, hold: 'none'|'laptop'|'pillow', eyes: 'auto'|'squeeze', standalone: bool }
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
      (standalone ? STATIC_STYLE : '') + svgBody(c, gid, v, o.color) + '</svg>';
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
   *   color, hat, glasses, headphones, blanket, hold   外观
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
      el.breathe.className = 'pf-breathe' + (look.hold === 'pillow' ? ' slow' : '');
      var p = particleSVG(c, gid + 'c');
      pool.forEach(function (s) { s.el.innerHTML = p; });
      el.tap.setAttribute('aria-label', mode === 'count' ? '点一下，计数加一并掉出棉花' : '点一下，棉棉随机做一个动作');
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
      /** 改外观，传哪些改哪些：{ color, hat, glasses, headphones, blanket, hold } */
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
    version: '0.3.0',
    create: create,
    renderSVG: renderSVG,
    renderCottonSVG: renderCottonSVG,
    THEMES: THEMES,
    COLORS: COLORS,
    DURATIONS: DURATIONS,
    TAP_WEIGHTS: TAP_WEIGHTS,
    IDLE_WEIGHTS: IDLE_WEIGHTS
  };
});
