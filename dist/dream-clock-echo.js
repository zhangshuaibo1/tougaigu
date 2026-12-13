// A remembered reply becomes a tiny visible scene, not another reward or
// delivery. Only the game's existing update advances this bounded performance.
const TAU = Math.PI * 2;
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const finite = (n, fallback = 0) => Number.isFinite(n) ? n : fallback;
const ease = n => { const q = clamp(n, 0, 1); return q * q * (3 - 2 * q); };
export const CLOCK_ECHO_DURATION = 2.8;
export const normalizeClockChoice = value => value === 'release' || value === 'hold' ? value : null;

/** 创建怀表回信视觉回声状态机实例。 */
export function createClockEcho(value, reducedMotion = false) {
  const choice = normalizeClockChoice(value);
  return choice ? { choice, phase: reducedMotion ? 'settled' : 'waiting', elapsed: reducedMotion ? CLOCK_ECHO_DURATION : 0 } : null;
}
/** 将怀表回声状态直接收敛为结束稳态。 */
export function settleClockEcho(echo) {
  if (!echo) return;
  echo.phase = 'settled'; echo.elapsed = CLOCK_ECHO_DURATION;
}
/** 在游戏主循环中推进怀表回声演出计时。 */
export function advanceClockEcho(echo, dt, context = {}) {
  if (!echo || context.playing !== true || !Number.isFinite(dt) || dt <= 0) return;
  if (context.reducedMotion === true) { settleClockEcho(echo); return; }
  if (echo.phase === 'settled') return;
  if (echo.phase === 'waiting') {
    if (context.capPhase !== 'open' || !Number.isFinite(context.capAge) || context.capAge < 1.4 ||
        !Number.isFinite(context.capOpen) || context.capOpen < .85) return;
    echo.phase = 'playing'; echo.elapsed = 0;
  }
  if (context.capPhase === 'returning' || context.capOpen < .55) { settleClockEcho(echo); return; }
  echo.elapsed = Math.min(CLOCK_ECHO_DURATION, echo.elapsed + clamp(dt, 0, .04));
  if (echo.elapsed >= CLOCK_ECHO_DURATION - 1e-9) settleClockEcho(echo);
}
/** 提取怀表回声当前只读快照供渲染层使用。 */
export function getClockEchoSnapshot(echo) {
  return echo ? { choice: echo.choice, phase: echo.phase, elapsed: echo.elapsed } : null;
}

/** 绘制通用路径并执行填充或描边。 */
function path(c, draw, fill, stroke = null, width = 1) {
  c.beginPath(); draw(c);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
}
/** 绘制折线顶点序列。 */
function line(c, points, color, width = 1) {
  path(c, p => points.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)), null, color, width);
}
/** 绘制椭圆图元。 */
function oval(c, x, y, rx, ry, fill, stroke = null, width = 1) {
  path(c, p => p.ellipse(x, y, rx, ry, 0, 0, TAU), fill, stroke, width);
}
/** 绘制圆角矩形图元。 */
function box(c, x, y, w, h, fill, stroke = null, radius = 2) {
  path(c, p => p.roundRect(x, y, w, h, radius), fill, stroke);
}
/** 创建线性渐变材质。 */
function material(c, x, y, w, h, stops) {
  const g = c.createLinearGradient(x, y, x + w, y + h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

/** 绘制折纸星光小鲸剪影。 */
function paperWhale(c, x, y, scale = 1, angle = 0) {
  c.save(); c.translate(x, y); c.rotate(angle); c.scale(scale, scale);
  path(c, p => {
    p.moveTo(-20, 0); p.quadraticCurveTo(-19, -12, -8, -12); p.lineTo(7, -10);
    p.lineTo(17, -1); p.lineTo(25, -9); p.lineTo(24, 1); p.lineTo(29, 8);
    p.lineTo(15, 4); p.quadraticCurveTo(6, 15, -8, 10); p.quadraticCurveTo(-17, 8, -20, 0); p.closePath();
  }, material(c, -18, -12, 38, 25, [[0, '#f0f7ff'], [.38, '#9ed0ff'], [1, '#5894ea']]), '#244ca4', .85);
  path(c, p => { p.moveTo(-17, 3); p.lineTo(5, 0); p.lineTo(16, 4); p.quadraticCurveTo(5, 12, -8, 9); p.closePath(); }, '#fffaf0');
  line(c, [[-7, -10], [5, 0], [1, 8]], '#386cc2a0', .75);
  path(c, p => { p.moveTo(2, 1); p.lineTo(10, 7); p.lineTo(0, 7); p.closePath(); }, '#82b8ff', '#2854a8', .65);
  line(c, [[17, -1], [24, 1], [24, 6]], '#386cc2', .7);
  oval(c, -12, -2, 1.5, 1.9, '#0c1c4c'); oval(c, -11.6, -2.5, .45, .6, '#fffaf0');
  c.restore();
}

/** 绘制深海皇室蓝表盘的黄铜怀表。 */
function copperClock(c, x, y, scale = 1, time = 0) {
  c.save(); c.translate(x, y); c.scale(scale, scale);
  oval(c, 0, -29, 5.4, 6, '#e6bf72', '#fff0c2'); oval(c, 0, -29, 3.1, 3.7, '#0e2054');
  const brass = material(c, -24, -26, 50, 52, [[0, '#ffe49c'], [.25, '#c49254'], [.51, '#ffd86b'], [.8, '#a87c4a'], [1, '#244496']]);
  oval(c, 0, 0, 25, 27, brass, '#142a68', 1.2);
  oval(c, 0, 0, 21, 23, '#0e2058', '#ffe09c', .85);
  oval(c, 0, 0, 18, 20, material(c, -15, -20, 30, 40, [[0, '#1e3c8c'], [.55, '#11245e'], [1, '#183278']]));
  for (let i = 0; i < 12; i++) {
    const a = i * TAU / 12;
    line(c, [[Math.sin(a) * 16, -Math.cos(a) * 18], [Math.sin(a) * (i % 3 ? 18 : 19), -Math.cos(a) * (i % 3 ? 20 : 21)]], '#fff6df', i % 3 ? .8 : 1.2);
  }
  const hand = finite(time) * .16;
  line(c, [[Math.sin(hand) * 12, -Math.cos(hand) * 15], [0, 0], [9, 5]], '#fffaf0', 1.7);
  oval(c, 0, 0, 2.4, 2.4, '#ffd86b'); oval(c, -.4, -.6, .8, .8, '#fffdf8');
  path(c, p => { p.moveTo(-12, -14); p.quadraticCurveTo(-18, -6, -16, 2); }, null, '#a8dcff73', 1.2);
  c.restore();
}

/** 绘制留白书页上的阅读灯暖窗。 */
function readingWindow(c, x, y, scale = 1) {
  c.save(); c.translate(x, y); c.scale(scale, scale);
  path(c, p => { p.moveTo(-25, -30); p.lineTo(15, -30); p.lineTo(25, -20); p.lineTo(25, 28); p.lineTo(-25, 28); p.closePath(); },
    material(c, -25, -30, 50, 60, [[0, '#fffaf0'], [.6, '#f6dfb2'], [1, '#d4ab74']]), '#2448a4', 1);
  path(c, p => { p.moveTo(15, -30); p.lineTo(15, -20); p.lineTo(25, -20); }, '#fffdf8', '#d4b07e', .7);
  box(c, -17, -21, 33, 36, '#122868', '#d8ae70', 5);
  box(c, -13, -17, 25, 28, material(c, -12, -17, 25, 28, [[0, '#a8dcff66'], [1, '#ffd86b66']]), '#8ec8ff', 3);
  path(c, p => { p.moveTo(-17, -20); p.lineTo(-23, -16); p.lineTo(-23, 12); p.lineTo(-17, 15); p.closePath(); }, '#5c9ce6', '#bce0ff', .7);
  path(c, p => { p.moveTo(16, -20); p.lineTo(21, -16); p.lineTo(21, 12); p.lineTo(16, 15); p.closePath(); }, '#4a88dc', '#bce0ff', .7);
  line(c, [[-18, 16], [19, 16]], '#ffe6a8', 2.3);
  line(c, [[-17, 22], [11, 22]], '#b89468', .7);
  line(c, [[6, 10], [6, 1]], '#f5cf80', 1.4); oval(c, 6, -1, 4, 5, '#ffd86b');
  oval(c, 5.6, -2, 1.5, 2.6, '#fffaf0'); oval(c, 6, 10, 4.5, 1.2, '#d8ac6c');
  line(c, [[-7, -15], [-7, 11]], '#ffe8b088', .8);
  c.restore();
}

/** 在帽盒微缩舞台绘制第五章怀表或留白书窗缩影。 */
export function drawClockMiniature(c, echo, time = 0) {
  const choice = normalizeClockChoice(echo?.choice);
  if (!c || !choice) return;
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  if (choice === 'release') {
    copperClock(c, -4, -16, 1, time);
    paperWhale(c, 31, -31, .5, -.2);
    path(c, p => { p.moveTo(10, -8); p.quadraticCurveTo(35, -7, 39, -21); }, null, '#a8dcffa6', .9);
  } else {
    readingWindow(c, 0, -14, 1);
    paperWhale(c, -1, -14, .38, .02);
  }
  c.restore();
}

/** 绘制掀盖瞬间的怀表钟鸣或书窗守灯视觉回声。 */
export function drawClockEcho(c, echo, presentation = {}) {
  const choice = normalizeClockChoice(echo?.choice), opening = presentation.opening;
  if (!c || !choice || echo.phase !== 'playing' || !opening ||
      !Number.isFinite(opening.x) || !Number.isFinite(opening.y)) return;
  const p = clamp(finite(echo.elapsed) / CLOCK_ECHO_DURATION, 0, 1);
  const camera = finite(presentation.camera), width = Math.max(160, finite(presentation.width, 1100));
  const face = presentation.face === -1 ? -1 : 1;
  const x = clamp(opening.x + face * 72, camera + 43, camera + width - 43), y = opening.y - 94;
  const alpha = ease(p / .13) * (1 - ease((p - .8) / .2));
  c.save(); c.globalAlpha *= alpha; c.lineJoin = 'round'; c.lineCap = 'round';
  const glow = c.createRadialGradient(x, y, 3, x, y, 57);
  glow.addColorStop(0, choice === 'release' ? '#a8dcff2e' : '#ffd86b33'); glow.addColorStop(1, '#a8dcff00');
  c.fillStyle = glow; c.fillRect(x - 57, y - 57, 114, 114);
  path(c, q => { q.moveTo(opening.x - 6, opening.y); q.lineTo(x - 22, y + 29); q.lineTo(x + 22, y + 29); q.lineTo(opening.x + 6, opening.y); q.closePath(); }, '#a8dcff12');
  if (choice === 'release') {
    copperClock(c, x, y, .87, echo.elapsed * 2);
    const q = ease(p / .72), u = 1 - q;
    const wx = u * u * opening.x + 2 * u * q * (x - face * 40) + q * q * (x + face * 24);
    const wy = u * u * opening.y + 2 * u * q * (y - 39) + q * q * (y - 28);
    c.save(); c.globalAlpha *= 1 - ease((p - .63) / .3);
    paperWhale(c, wx, wy, .78 - .3 * q, -face * (.15 + Math.sin(p * Math.PI) * .2)); c.restore();
    const ring = ease((p - .35) / .55);
    c.save(); c.globalAlpha *= Math.sin(ring * Math.PI) * .55;
    oval(c, x, y, 25 + ring * 16, 27 + ring * 17, null, '#ffe498', .95); c.restore();
  } else {
    const rise = ease(p / .36), home = ease((p - .59) / .33);
    const px = (opening.x + (x - opening.x) * rise) * (1 - home) + (opening.x - face * 9) * home;
    const py = (opening.y + (y - opening.y) * rise) * (1 - home) + (opening.y - 8) * home;
    readingWindow(c, px, py, .86 - .59 * home);
    paperWhale(c, px - 2, py - 3, .34 - .2 * home, 0);
  }
  c.restore();
}
