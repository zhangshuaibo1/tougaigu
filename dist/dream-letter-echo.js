// A saved reply can be seen again when the head opens. This is presentation,
// never a second delivery, collectible, timer, reward or source of story facts.
const TAU = Math.PI * 2;
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const ease = value => { const q = clamp(value, 0, 1); return q * q * (3 - 2 * q); };
const finite = (value, fallback = 0) => Number.isFinite(value) ? value : fallback;
export const LETTER_ECHO_DURATION = 2.8;
export const LETTER_SCENE_WINDOW = Object.freeze({ x: 172, y: 382 });

/** 规范化温室分岔回信选项（send 或 keep）。 */
export function normalizeLetterChoice(value) {
  return value === 'send' || value === 'keep' ? value : null;
}

/** 创建回信视觉回声状态机实例。 */
export function createLetterEcho(value, reducedMotion = false) {
  const choice = normalizeLetterChoice(value);
  return choice ? { choice, phase: reducedMotion ? 'settled' : 'waiting', elapsed: reducedMotion ? LETTER_ECHO_DURATION : 0 } : null;
}

/** 将回信回声动画直接收敛为结束稳态。 */
export function settleLetterEcho(echo) {
  if (!echo) return;
  echo.phase = 'settled'; echo.elapsed = LETTER_ECHO_DURATION;
}

/** 在游戏主循环中推进回信回声演出计时。 */
export function advanceLetterEcho(echo, dt, context = {}) {
  if (!echo || context.playing !== true || !(dt > 0)) return;
  if (context.reducedMotion === true) { settleLetterEcho(echo); return; }
  if (echo.phase === 'settled') return;
  if (echo.phase === 'waiting') {
    if (context.capPhase !== 'open' || context.capAge < 1.4 || context.capOpen < .85) return;
    echo.phase = 'playing'; echo.elapsed = 0;
  }
  if (context.capPhase === 'returning' || context.capOpen < .55) { settleLetterEcho(echo); return; }
  echo.elapsed = Math.min(LETTER_ECHO_DURATION, echo.elapsed + clamp(finite(dt), 0, .04));
  if (echo.elapsed >= LETTER_ECHO_DURATION - 1e-9) settleLetterEcho(echo);
}

/** 提取回信回声当前只读快照供渲染层消费。 */
export function getLetterEchoSnapshot(echo) {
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
function oval(c, x, y, rx, ry, color) {
  path(c, p => p.ellipse(x, y, rx, ry, 0, 0, TAU), color);
}
/** 绘制圆角矩形图元。 */
function box(c, x, y, w, h, fill, stroke = null, radius = 2) {
  path(c, p => p.roundRect(x, y, w, h, radius), fill, stroke);
}

/** 绘制雪白信封与绯红火漆蜡印。 */
function envelope(c, x, y, scale = 1, turn = 0) {
  c.save(); c.translate(x, y); c.rotate(turn); c.scale(scale, scale);
  box(c, -15, -9, 30, 19, '#fffaf0', '#c89b62');
  path(c, p => { p.moveTo(-14, 9); p.lineTo(-1, -1); p.lineTo(14, 9); }, '#f7e0b6');
  line(c, [[-14, -8], [0, 2], [14, -8]], '#b88b54', 1.1);
  line(c, [[-12, -7], [0, 1], [12, -7]], '#fffdf8', .65);
  oval(c, 0, 2, 3, 3, '#ff3860'); oval(c, -.6, 1.2, 1.1, 1, '#ff98b0');
  box(c, 8, -6, 4, 5, '#78aff2', '#bce0ff', .5);
  line(c, [[-11, 6], [-7, 6]], '#c29868', .7); c.restore();
}

/** 绘制深海皇室蓝黄铜小窗与开合百叶扇。 */
function windowFrame(c, choice, t = 0) {
  box(c, -21, -28, 42, 56, '#09163e73', null, 7);
  box(c, -19, -30, 38, 54, '#0e2056', '#ffd86b', 6);
  const light = c.createLinearGradient(0, -27, 0, 21);
  light.addColorStop(0, choice === 'keep' ? '#ffd86b66' : '#a8dcff59');
  light.addColorStop(1, '#78aff21c');
  box(c, -15, -26, 30, 46, light, '#8ec8ff', 4);
  const spread = choice === 'send' ? 11 : 5;
  for (const side of [-1, 1]) {
    path(c, p => {
      p.moveTo(side * 18, -26); p.lineTo(side * (18 + spread), -22);
      p.lineTo(side * (18 + spread), 18); p.lineTo(side * 18, 21); p.closePath();
    }, '#2448a4', '#9ec8ff');
    line(c, [[side * 20, -17], [side * (17 + spread), -15]], '#cce4ff', .7);
    line(c, [[side * 20, 10], [side * (17 + spread), 8]], '#142a68', .7);
    oval(c, side * 19, -19, 1.3, 1.3, '#ffd86b');
  }
  box(c, -23, 20, 46, 5, '#d8af6c', '#ffe6a8', 1);
  line(c, [[-16, -26], [-16, 16]], '#fff4cc73', .8);
  for (const side of [-1, 1]) oval(c, side * 16, 18, 1.1, 1.1, '#ffd86b');
  if (choice === 'send') {
    for (const [offset, alpha] of [[0, 'b8'], [8, '73']]) {
      const sway = Math.sin(t * 1.7 + offset) * 2;
      path(c, p => { p.moveTo(-12, -4 + offset); p.bezierCurveTo(-3, -10 + offset, 8, 3 + offset + sway, 18, -5 + offset); }, null, '#a8dcff' + alpha, 1.3);
    }
    line(c, [[-8, -15], [-3, -18], [1, -15], [6, -18], [11, -15]], '#fffaf0', 1.1);
  } else {
    line(c, [[0, -26], [0, 15]], '#ffd86b', 1);
    line(c, [[-14, -6], [14, -6]], '#ffd86b', 1);
    box(c, -14, 11, 28, 5, '#b88652', '#ffe0a2', 1);
  }
}

/** 在帽盒微缩舞台左侧绘制回信纪念小窗。 */
export function drawLetterMiniature(c, echo, t = 0) {
  const choice = normalizeLetterChoice(echo?.choice);
  if (!c || !choice) return;
  c.save(); c.translate(-35, -23); c.scale(.57, .57);
  windowFrame(c, choice, finite(t));
  if (choice === 'keep') envelope(c, 0, 7, .72, -.08);
  c.restore();
}

/** 在关卡入口墙面绘制常驻回信纪念窗。 */
export function drawLetterSceneWindow(c, choice, t = 0) {
  choice = normalizeLetterChoice(choice);
  if (!c || !choice) return;
  c.save(); c.translate(LETTER_SCENE_WINDOW.x, LETTER_SCENE_WINDOW.y); c.scale(.98, .98); c.globalAlpha *= .82;
  const glow = c.createRadialGradient(0, 0, 2, 0, 0, 55);
  glow.addColorStop(0, choice === 'keep' ? '#ffd86b24' : '#a8dcff26'); glow.addColorStop(1, '#a8dcff00');
  c.fillStyle = glow; c.fillRect(-55, -55, 110, 110);
  windowFrame(c, choice, finite(t));
  if (choice === 'keep') {
    line(c, [[8, 16], [8, 4]], '#e6be74', 1.5); oval(c, 8, 3, 4, 6, '#ffd86b');
    oval(c, 7, 2, 1.5, 3, '#fffaf0');
  }
  c.restore();
}

/** 绘制掀盖瞬间的回信飞舞或窗台留存视觉回声。 */
export function drawLetterEcho(c, echo, presentation = {}) {
  const choice = normalizeLetterChoice(echo?.choice);
  if (!c || !choice || echo.phase !== 'playing') return;
  const opening = presentation.opening;
  if (!opening || !Number.isFinite(opening.x) || !Number.isFinite(opening.y)) return;
  const p = clamp(finite(echo.elapsed) / LETTER_ECHO_DURATION, 0, 1);
  const face = presentation.face === -1 ? -1 : 1;
  const camera = finite(presentation.camera), width = Math.max(160, finite(presentation.width, 1100));
  const wallWindow = LETTER_SCENE_WINDOW.x > camera + 40 && LETTER_SCENE_WINDOW.x < camera + width - 40
    && Math.hypot(opening.x - LETTER_SCENE_WINDOW.x, opening.y - LETTER_SCENE_WINDOW.y) < 220;
  const x = wallWindow ? LETTER_SCENE_WINDOW.x : clamp(opening.x + face * 68, camera + 45, camera + width - 45);
  const y = wallWindow ? LETTER_SCENE_WINDOW.y : opening.y - 90;
  const alpha = ease(p / .13) * (1 - ease((p - .8) / .2));
  c.save(); c.globalAlpha *= alpha;
  const glow = c.createRadialGradient(x, y, 3, x, y, 56);
  glow.addColorStop(0, '#a8dcff2b'); glow.addColorStop(1, '#a8dcff00');
  c.fillStyle = glow; c.fillRect(x - 56, y - 56, 112, 112);
  if (!wallWindow) {
    path(c, p => { p.moveTo(opening.x - 6, opening.y); p.lineTo(x - 25, y + 23); p.lineTo(x + 25, y + 23); p.lineTo(opening.x + 6, opening.y); p.closePath(); }, '#a8dcff12');
    c.save(); c.translate(x, y); windowFrame(c, choice, echo.elapsed); c.restore();
  }
  let q, lx, ly, angle, scale;
  if (choice === 'send') {
    q = ease(p / .75);
    const u = 1 - q;
    lx = u * u * opening.x + 2 * u * q * (x - face * 35) + q * q * (x + face * 30);
    ly = u * u * opening.y + 2 * u * q * (y - 35) + q * q * (y - 19);
    angle = face * (.18 + Math.sin(p * TAU * 1.6) * .16); scale = 1 - .4 * ease((p - .55) / .4);
    line(c, [[opening.x, opening.y - 4], [opening.x + face * 9, opening.y - 18]], '#a8dcff66', 1);
    c.globalAlpha *= 1 - ease((p - .68) / .25);
  } else {
    q = ease(p / .45);
    const home = ease((p - .6) / .32);
    lx = (opening.x + (x - opening.x) * q) * (1 - home) + (opening.x - face * 12) * home;
    ly = (opening.y + (y + 7 - opening.y) * q - Math.sin(q * Math.PI) * 20) * (1 - home) + (opening.y - 8) * home;
    angle = -.08 + Math.sin(p * Math.PI) * .12; scale = 1 - .72 * home;
  }
  envelope(c, lx, ly, scale, angle); c.restore();
}
