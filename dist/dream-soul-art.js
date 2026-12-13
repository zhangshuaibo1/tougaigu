// 住在阿拾脑洞里的灵光少女“拾光” 2D 画布高对比渲染器。
// 纯表现层：姿态、层级、飞行速度、灵光能量与怀抱信物均由引擎只读传入。
import { drawFirstTicket } from './dream-first-ticket-art.js';
import { drawGreenhouseSeed } from './dream-greenhouse-art.js';
import { hasSoulJoy } from './dream-traveler-face.js';

const TAU = Math.PI * 2;
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const finite = (value, fallback = 0) => Number.isFinite(value) ? value : fallback;
const color = (value, fallback) => /^#[\da-f]{6}$/i.test(value || '') ? value : fallback;
const REQUIRED = ['save', 'restore', 'translate', 'rotate', 'scale', 'beginPath',
  'moveTo', 'lineTo', 'bezierCurveTo', 'quadraticCurveTo', 'closePath', 'ellipse',
  'arc', 'fill', 'stroke', 'fillRect', 'roundRect', 'createLinearGradient', 'createRadialGradient'];

/** gradient：创建指定起止坐标与色标数组的线性渐变对象。 */
function gradient(c, x0, y0, x1, y1, stops) {
  const paint = c.createLinearGradient(x0, y0, x1, y1);
  for (const [at, shade] of stops) paint.addColorStop(at, shade);
  return paint;
}
/** oval：在画布上绘制实心椭圆图元。 */
function oval(c, x, y, rx, ry, paint) {
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU);
  c.fillStyle = paint; c.fill();
}
/** curve：绘制三次贝塞尔平滑描边曲线。 */
function curve(c, points, paint, width = 1) {
  c.beginPath(); c.moveTo(points[0], points[1]); c.bezierCurveTo(...points.slice(2));
  c.strokeStyle = paint; c.lineWidth = width; c.stroke();
}
/** star：绘制四角星芒高光点。 */
function star(c, x, y, radius, paint) {
  c.beginPath(); c.moveTo(x, y - radius);
  c.quadraticCurveTo(x + radius * .2, y - radius * .2, x + radius, y);
  c.quadraticCurveTo(x + radius * .2, y + radius * .2, x, y + radius);
  c.quadraticCurveTo(x - radius * .2, y + radius * .2, x - radius, y);
  c.quadraticCurveTo(x - radius * .2, y - radius * .2, x, y - radius);
  c.closePath(); c.fillStyle = paint; c.fill();
}

/** silhouette：构建随飞行速度轻柔飘动的拾光栗棕长发外轮廓路径。 */
function silhouette(c, tailX, tailY) {
  c.beginPath(); c.moveTo(-15, 4);
  c.bezierCurveTo(-20, -7, -17, -24, -8, -31);
  c.quadraticCurveTo(0, -37, 9, -30);
  c.bezierCurveTo(18, -24, 18, -8, 15, 4);
  c.bezierCurveTo(18, 11, tailX + 7, tailY - 4, tailX + 1, tailY);
  c.bezierCurveTo(tailX - 3, tailY + 2, 8, 17, 4, 12);
  c.bezierCurveTo(0, 9, -5, 15, -10, 12);
  c.bezierCurveTo(-14, 10, -17, 7, -15, 4);
  c.closePath();
}

/** humanShiguang：以雪白象牙风衣、绯红围巾与香槟金发夹绘制拾光全身形象。 */
function humanShiguang(c, tailX, tailY, spirit, vx, vy, returning, peeking, reduced) {
  const hair = gradient(c, -18, -34, 22, 30, [
    [0, '#7a503e'], [.28, '#56382e'], [.66, '#3c2620'], [1, '#2a1c18'],
  ]);
  silhouette(c, tailX, tailY); c.fillStyle = hair; c.fill();
  c.strokeStyle = '#2a1c18'; c.lineWidth = 1.15; c.stroke();
  curve(c, [-12, -18, -18, -5, -13, 9, tailX - 2, tailY - 3], '#b48362b8', 1.15);
  curve(c, [10, -17, 17, -3, 13, 10, 8 + tailX * .18, 25], '#b4836277', 1.05);
  curve(c, [-8, -28, -3, -32, 3, -31, 7, -26], '#d89f7288', 1.2);

  const lean = reduced ? 0 : clamp(vx / 340, -1, 1) * .08;
  const reach = returning ? .55 : peeking ? -.12 : clamp(Math.abs(vx) / 340, 0, 1) * .3;
  c.save(); c.rotate(lean);
  // 暖白连裤袜与绯红玛丽珍小皮鞋，在夜色背景下清晰醒目。
  curve(c, [-4, 17, -6, 23, -7 + reach * 2, 30, -8 + reach * 2, 34], '#54342c', 4.1);
  curve(c, [4, 17, 6, 23, 7 - reach * 2, 30, 8 - reach * 2, 34], '#54342c', 4.1);
  curve(c, [-4, 18, -6, 24, -7 + reach * 2, 30, -8 + reach * 2, 33], '#fff6e8', 2.25);
  curve(c, [4, 18, 6, 24, 7 - reach * 2, 30, 8 - reach * 2, 33], '#fff6e8', 2.25);
  oval(c, -9 + reach * 2, 34, 4.5, 2.2, '#d9244b');
  oval(c, 9 - reach * 2, 34, 4.5, 2.2, '#d9244b');

  // 雪白衣袖随飞行轻轻舒展，归位时向怀中收拢。
  const armSweep = reduced ? 0 : clamp(vy / 340, -1, 1) * 2.2;
  curve(c, [-8, -5, -15, -4 - reach * 5, -18 - reach * 2, 3 + armSweep, -15, 10 + armSweep], '#dfc8ac', 5.2);
  curve(c, [8, -5, 15, -4 - reach * 5, 18 + reach * 2, 3 + armSweep, 15, 10 + armSweep], '#dfc8ac', 5.2);
  curve(c, [-8, -5, -15, -4 - reach * 5, -18 - reach * 2, 3 + armSweep, -15, 9 + armSweep], '#fffaf0', 3.1);
  curve(c, [8, -5, 15, -4 - reach * 5, 18 + reach * 2, 3 + armSweep, 15, 9 + armSweep], '#fffaf0', 3.1);
  oval(c, -15, 10 + armSweep, 2.4, 2.7, '#f5d2bc');
  oval(c, 15, 10 + armSweep, 2.4, 2.7, '#f5d2bc');

  // 雪白象牙金边大衣与香槟金纽扣。
  c.beginPath(); c.moveTo(-9, -8); c.quadraticCurveTo(-13, -4, -11, 7);
  c.lineTo(-9, 22); c.quadraticCurveTo(0, 25, 9, 22);
  c.lineTo(11, 7); c.quadraticCurveTo(13, -4, 9, -8);
  c.quadraticCurveTo(0, -12, -9, -8); c.closePath();
  c.fillStyle = gradient(c, -12, -9, 12, 23, [
    [0, '#ffffff'], [.38, '#fffaf0'], [.75, '#f8ead2'], [1, '#dfc6a2'],
  ]); c.fill(); c.strokeStyle = '#c8a478'; c.lineWidth = .85; c.stroke();
  curve(c, [-8, -5, -5, -1, -2, 1, 0, 5], '#ffffff', 1.1);
  curve(c, [8, -5, 5, -1, 2, 1, 0, 5], '#dfb98c', 1.05);
  curve(c, [-8, 17, -3, 19, 3, 19, 8, 17], '#fff8e6b8', .8);
  curve(c, [0, 5, -.5, 10, .5, 16, 0, 21], '#d2ae82a8', .8);
  for (const y of [9, 14]) oval(c, 1.7, y, .7, .7, '#ffd86b');

  c.beginPath(); c.roundRect(-3.2, -13, 6.4, 9, 2); c.fillStyle = '#efc8b2'; c.fill();
  oval(c, -11, -7, 2.2, 3, '#e6b8a0'); oval(c, 11, -7, 2.2, 3, '#e6b8a0');
  const skin = gradient(c, -11, -21, 11, 8, [
    [0, '#ffeadd'], [.42, '#f6d2be'], [1, '#e2ab96'],
  ]);
  oval(c, 0, -8, 10.7, 13.4, skin);
  curve(c, [-9, -13, -10, -5, -7, 2, -3, 4], '#fff6e4a8', .9);
  c.beginPath(); c.moveTo(-11, -23); c.quadraticCurveTo(-17, -9, -13, 8);
  c.quadraticCurveTo(-11, 14, -8, 17); c.quadraticCurveTo(-10, 3, -9, -5);
  c.closePath(); c.fillStyle = hair; c.fill();
  c.beginPath(); c.moveTo(11, -23); c.quadraticCurveTo(17, -8, 13, 8);
  c.quadraticCurveTo(11, 14, 8, 17); c.quadraticCurveTo(10, 3, 9, -5);
  c.closePath(); c.fillStyle = hair; c.fill();
  curve(c, [-14, -15, -16, -7, -13, 7, -10, 13], '#bd8b6b82', .72);
  curve(c, [12, -17, 15, -8, 13, 6, 10, 13], '#926b5b9c', .86);

  // 鲜明绯红围巾与随风轻扬的针脚尾带。
  c.beginPath(); c.moveTo(-8, -5); c.quadraticCurveTo(0, -1, 8, -5);
  c.lineTo(7, 1); c.quadraticCurveTo(0, 5, -7, 1); c.closePath();
  c.fillStyle = gradient(c, -8, -5, 8, 2, [[0, '#ff5c7c'], [.48, '#ff2e55'], [1, '#c8183c']]); c.fill();
  curve(c, [-6, -2, -3, 0, 2, 1, 6, -2], '#ffc2cc', .75);
  c.beginPath(); c.moveTo(-7, -2); c.bezierCurveTo(-15, -1, -22, -5 + tailY * .08, -29 - tailX * .25, -3 + tailX * .08);
  c.lineTo(-27 - tailX * .25, 2 + tailX * .08); c.bezierCurveTo(-18, 3, -12, 4, -6, 2);
  c.closePath(); c.fillStyle = gradient(c, -28, -5, -7, 3, [[0, '#ff6884'], [.5, '#ff2e55'], [1, '#b81638']]); c.fill();
  curve(c, [-25 - tailX * .2, -2 + tailX * .06, -19, -1, -13, 1, -8, 0], '#ffc8d0c4', .7);
  curve(c, [-27 - tailX * .25, 1 + tailX * .08, -20, 2, -15, 2, -9, 1], '#7c354899', .65);
  curve(c, [-4, -1, 0, 1, 4, 1, 6, -1], '#ed9893b0', .6);

  // 香槟金发夹点亮额侧轮廓。
  oval(c, -8.5, -20.2, 2.1, 1.3, '#ffd86b');
  oval(c, -8.5, -20.2, .8, .65, '#fffdf0');
  c.restore();
  oval(c, 8.4, -27.4, 1.1, .65, spirit + '9a');
}

/** soulFace：绘制拾光的眉毛、暖棕眼眸、腮红与灵动神情。 */
function soulFace(c, { time, vx, vy, sleepy, returning, peeking, joyful }) {
  const lookX = clamp(vx / 250, -1.2, 1.2), lookY = clamp(vy / 340, -1, 1) * .45;
  const blink = 1 - .84 * clamp((Math.sin(time * 1.42 + 1) - .975) / .025, 0, 1);
  const eyelid = sleepy ? .42 : blink;
  for (const x of [-6, 7]) {
    const rise = returning ? -1.2 : joyful ? -.7 : sleepy ? .7 : 0;
    curve(c, [x - 3.4, -13.9 + rise, x - 1.5, -15.2 + rise,
      x + 1.1, -15.4 + rise, x + 3.4, -13.8 + rise], '#6b4b41', .95);
  }
  const eye = gradient(c, -4, -11, 7, -.5, [[0, '#3e2620'], [.65, '#5c423c'], [1, '#7c5848']]);
  for (const x of [-6, 7]) {
    if (returning) {
      const rise = sleepy ? 2.3 : 3.8, y = sleepy ? -4.9 : -4.4;
      curve(c, [x - 3, y, x - 1.3, y - rise, x + 1.3, y - rise, x + 3, y], '#64382c', 1.7);
      curve(c, [x - 2.1, y + 1.2, x - .8, y + 1.5, x + .8, y + 1.5, x + 2.1, y + .8], '#ffc4d070', .65);
    } else if (joyful && eyelid > .3) {
      c.beginPath(); c.moveTo(x - 4.3, -3.5);
      c.bezierCurveTo(x - 4.6, -9.6, x + 4.6, -9.6, x + 4.3, -3.5);
      c.bezierCurveTo(x + 2.3, -6.7, x - 2.3, -6.7, x - 4.3, -3.5);
      c.closePath(); c.fillStyle = eye; c.fill();
    } else {
      oval(c, x, -6, 4, 5 * eyelid, eye);
      if (eyelid > .3) {
        oval(c, x + 1 + lookX, -7 + lookY, 1.1, sleepy ? .65 : 1.4, '#fff9e4');
        if (!sleepy) oval(c, x - 1.2, -3.8, .55, .6, '#ffd8a8b0');
      }
      if (sleepy) curve(c, [x - 2.8, -9.1, x - 1, -8.1, x + .6, -8.3, x + 2.8, -9.3], '#c8968c99', .8);
    }
  }
  curve(c, [.1, -1.1, -.4, .1, .2, 1.2, 1.4, 1.5], '#b98578', .72);
  oval(c, 1.3, 1.6, 1.05, .55, '#e9b5a0');
  for (const x of [-7.2, 7.7]) {
    const blush = c.createRadialGradient(x, 1.5, 0, x, 1.5, 2.6);
    blush.addColorStop(0, '#f1c1a885'); blush.addColorStop(1, '#f1c1a800');
    oval(c, x, 1.5, 2.5, 1.6, blush);
  }
  if (returning) {
    curve(c, [-3.6, 2.5, -1.3, sleepy ? 6 : 7.2, 3.5, sleepy ? 6 : 7.2, 5.4, 2.5], '#8c3b4a', 1.25);
    curve(c, [-1.3, 6.2, .2, 6.9, 2, 6.8, 3.1, 6.1], '#fff2f5b0', .65);
  } else if (sleepy || peeking) {
    oval(c, 1, sleepy ? 4 : 3, sleepy ? 2.3 : 2, sleepy ? 3 : 2.6, '#8c3b4a');
    oval(c, 1.2, sleepy ? 5.1 : 4, .9, .6, '#ffc8d2b8');
  } else if (joyful) {
    c.beginPath(); c.moveTo(-4.9, 1.8); c.quadraticCurveTo(1, 4.2, 6.7, 1.8);
    c.bezierCurveTo(6.6, 8.3, -4.9, 8.3, -4.9, 1.8); c.closePath();
    c.fillStyle = '#7a3442'; c.fill();
    oval(c, 1, 5.2, 2.6, 1, '#ff9eb0');
  } else {
    curve(c, [-3, 3, -.8, 7.5, 2.8, 7.5, 5, 3], '#8c3b4a', 1.15);
  }
}

/** drawRefinedSoul：在世界层或脑洞内层绘制高对比拾光灵魂形象与随身携带信物。 */
export function drawRefinedSoul(c, game, presentedSoul, t = 0) {
  const s = presentedSoul;
  if (!c || !REQUIRED.every(name => typeof c[name] === 'function') || !game || !s
      || !Number.isFinite(s.x) || !Number.isFinite(s.y)) return false;
  const size = s.scale ?? 1, alpha = s.alpha ?? 1;
  if (!Number.isFinite(size) || size < 0 || size > 20 || !Number.isFinite(alpha)
      || ![s.x - 60 * size, s.x + 60 * size, s.y - 60 * size, s.y + 60 * size].every(Number.isFinite)) return false;
  if (!size || alpha <= 0) return true;

  const reduced = game.options?.reducedMotion === true, time = reduced ? 0 : finite(t);
  const spirit = color(game.level?.theme?.spirit, '#a8d4ff'), light = color(game.level?.theme?.light, '#efd198');
  const vx = finite(s.vx), vy = finite(s.vy), maxEnergy = Math.max(.001, finite(game.maxEnergy, 100));
  const energy = finite(game.energy, maxEnergy), sleepy = energy < 25;
  const returning = s.pose === 'return', peeking = s.pose === 'peek';
  const bob = reduced || s.layer === 'inside' ? 0 : Math.sin(time * 3) * 2;
  const tilt = reduced ? 0 : clamp(vx / 340, -1, 1) * .14;
  const tailX = -clamp(vx, -400, 400) * .055;
  const tailY = clamp((sleepy ? 23 : 29) - clamp(vy / 340, -1, 1) * 2 + Math.sin(time * 4) * 1.2, 20, 30.7);

  c.save();
  try {
    c.globalAlpha *= clamp(alpha, 0, 1); c.lineCap = 'round'; c.lineJoin = 'round';
    if (typeof c.setLineDash === 'function') c.setLineDash([]);
    const glow = c.createRadialGradient(s.x, s.y, Math.min(1, 58 * size), s.x, s.y, 58 * size);
    glow.addColorStop(0, spirit + '26'); glow.addColorStop(.48, spirit + '0e'); glow.addColorStop(1, spirit + '00');
    c.fillStyle = glow; c.fillRect(s.x - 60 * size, s.y - 60 * size, 120 * size, 120 * size);

    c.save();
    try {
      c.translate(s.x, s.y + bob * size); c.rotate(tilt); c.scale(size, size);
      humanShiguang(c, tailX, tailY, spirit, vx, vy, returning, peeking, reduced);
      soulFace(c, { time, vx, vy, sleepy, returning, peeking, joyful: hasSoulJoy(game, s), light });
      if (finite(game.emoteTime) > 0) {
        star(c, -23, -12, 3, light + 'bb'); star(c, 23, -18, 2.5, light + 'bb');
      }
      if (['held', 'returning'].includes(game.firstTicket?.phase))
        drawFirstTicket(c, { x: 0, y: 13, scale: .55, held: true }, time, reduced);
      if (['held', 'returning'].includes(game.greenhousePlant?.phase))
        drawGreenhouseSeed(c, { x: 0, y: 13, scale: .65, held: true }, time, reduced);
    } finally { c.restore(); }

    if (sleepy && !returning) {
      c.strokeStyle = '#ff9c7a99'; c.lineWidth = 2; c.beginPath();
      c.arc(s.x, s.y, 30 * size, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(energy / maxEnergy, 0, 1)); c.stroke();
    }
    return true;
  } catch { return false; }
  finally { c.restore(); }
}
