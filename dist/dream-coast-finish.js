// Materials for the actual fifth-chapter geometry. No visual clock can freeze
// a hazard: the frozen cue reads the simulation's existing countdown only.
const TAU = Math.PI * 2;
const finite = Number.isFinite;

/** 绘制多点连续折线。 */
function line(c, points, color, width = 1) {
  c.beginPath(); points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
  c.strokeStyle = color; c.lineWidth = width; c.stroke();
}
/** 绘制实心圆盘。 */
function disc(c, x, y, r, color) {
  c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = color; c.fill();
}
/** 创建线性渐变填充。 */
function gradient(c, x1, y1, x2, y2, stops) {
  const g = c.createLinearGradient(x1, y1, x2, y2);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

/** 绘制第五章《钟摆海岸》高对比皇家蓝花岗岩与暖金路缘平台。 */
export function drawCoastPlatform(c, p, { camera = 0, viewWidth = Infinity } = {}) {
  if (!c || typeof c.save !== 'function' || !p || ![p.x, p.y, p.w, p.h, camera].every(finite) ||
      p.w <= 0 || p.h <= 0 || !finite(p.x + p.w) ||
      ((!finite(viewWidth) && viewWidth !== Infinity) || viewWidth <= 0) ||
      (p.kind && !['ground', 'stone'].includes(p.kind))) return false;
  if (p.x + p.w < camera - 80 || p.x > camera + viewWidth + 80) return true;
  let saved = false, drawn = false;
  try {
    c.save(); saved = true; c.beginPath(); c.rect(p.x, p.y, p.w, p.h); c.clip();
    c.fillStyle = gradient(c, 0, p.y, 0, p.y + Math.min(p.h, 95),
      [[0, '#ffd88c'], [.12, '#4a7ae0'], [.46, '#1e3c8c'], [1, '#0c1a48']]);
    c.fillRect(p.x, p.y, p.w, p.h);
    const left = Math.max(p.x, camera - 80), right = Math.min(p.x + p.w, camera + viewWidth + 80);
    for (let row = 0; row < Math.min(5, Math.ceil(p.h / 25)); row++) {
      const y = p.y + row * 25, shift = row % 2 ? 42 : 0;
      const start = p.x + Math.floor((left - p.x - shift) / 84) * 84 + shift;
      for (let x = start, count = 0; x < right && count < 90; x += 84, count++) {
        const tone = Math.sin(x * .31 + row * 4) > 0;
        c.fillStyle = tone ? '#ffe6ac1f' : '#08143a24'; c.fillRect(x + 1, y + 2, 82, 22);
        line(c, [[x, y + 2], [x + 1, y + 24], [x + 83, y + 24]], '#0a184488', .9);
        line(c, [[x + 4, y + 3], [x + 75, y + 3]], '#ffe8b836', .8);
        line(c, [[x + 23, y + 9], [x + 29, y + 13], [x + 34, y + 12]], '#0e205845', .7);
        c.fillStyle = '#ffe8b82e'; c.fillRect(x + 56, y + 8, 3, 1);
      }
    }
    // The crisp warm-ivory landing edge is exactly at p.y, inside the physical rectangle.
    c.fillStyle = '#fffaf0'; c.fillRect(p.x, p.y, p.w, Math.min(1, p.h));
    c.fillStyle = '#ffd86b'; c.fillRect(p.x, p.y + 1, p.w, Math.min(2, Math.max(0, p.h - 1)));
    if (p.h <= 24) {
      c.fillStyle = '#122662'; c.fillRect(p.x, p.y + p.h - 3, p.w, 3);
      for (const x of [p.x + 7, p.x + p.w - 11]) {
        c.fillStyle = '#d49e58'; c.fillRect(x, p.y + 4, 4, Math.max(1, p.h - 8));
        c.fillStyle = '#fff2c6'; c.fillRect(x, p.y + 5, 3, 1);
      }
    }
    drawn = true;
  } catch { drawn = false; } finally { if (saved) try { c.restore(); } catch { drawn = false; } }
  return drawn;
}

/** 提取海岸巨型钟摆的只读几何与静止倒计时视图。 */
export function getCoastPendulumView(h) {
  if (h?.kind !== 'pendulum' || ![h.x, h.y, h.px, h.py, h.r].every(finite) || h.r < 12) return null;
  return Object.freeze({ x: h.x, y: h.y, px: h.px, py: h.py, radius: h.r,
    angle: finite(h.angle) ? h.angle : 0, frozen: finite(h.frozen) && h.frozen > 0 ? h.frozen : 0 });
}

/** 绘制第五章高对比黄铜怀表钟摆与冰蓝静止结晶提示。 */
export function drawCoastPendulum(c, hazard, { camera = 0, viewWidth = Infinity } = {}) {
  const h = getCoastPendulumView(hazard);
  if (!h || !c || typeof c.save !== 'function') return false;
  if (Math.max(h.x, h.px) + h.radius + 32 < camera || Math.min(h.x, h.px) - h.radius - 32 > camera + viewWidth) return true;
  const frozen = h.frozen > 0, edge = frozen ? '#cceaff' : '#ffd86b';
  let saved = false, drawn = false;
  try {
    c.save(); saved = true; c.lineCap = 'round'; c.lineJoin = 'round';
    // A visible heavy suspension is attached to the real pivot and bob.
    line(c, [[h.x, h.y], [h.px, h.py]], '#0c1c4c', 6);
    line(c, [[h.x, h.y], [h.px, h.py]], frozen ? '#8ec8ff' : '#d8a458', 3.6);
    line(c, [[h.x + 1, h.y], [h.px + 1, h.py]], '#fff4cca8', .85);
    disc(c, h.x, h.y, 12, '#102258');
    disc(c, h.x, h.y, 9, gradient(c, h.x - 8, h.y - 8, h.x + 9, h.y + 9,
      [[0, '#ffe89c'], [.4, '#c48e48'], [.65, '#ffd86b'], [1, '#24469c']]));
    disc(c, h.x, h.y, 4, '#162e74'); disc(c, h.x - 1, h.y - 1, 1.4, '#fffaf0');
    c.translate(h.px, h.py); c.rotate(-h.angle);
    const r = h.radius;
    const halo = c.createRadialGradient(0, 0, r - 3, 0, 0, r + 25);
    halo.addColorStop(0, frozen ? '#8ec8ff36' : '#ff4d682e'); halo.addColorStop(1, '#8ec8ff00');
    disc(c, 0, 0, r + 25, halo);
    // All solid metal stays in the engine's original dangerous disc radius.
    disc(c, 0, 0, r, '#0e1f52');
    disc(c, 0, 0, r - 1.1, gradient(c, -r, -r, r, r,
      frozen ? [[0, '#cce8ff'], [.3, '#78b8ff'], [.52, '#fffaf0'], [.73, '#4a88e0'], [1, '#1d3884']] :
        [[0, '#ffe8a4'], [.25, '#d4884c'], [.47, '#fff2bc'], [.7, '#c84264'], [1, '#1e3a88']]));
    disc(c, 0, 0, r - 5, '#122660'); disc(c, 0, 0, r - 7,
      gradient(c, -r / 2, -r, r / 2, r, [[0, '#5a96eb'], [.38, '#1e3c8c'], [1, '#0d1d4e']]));
    c.beginPath(); c.arc(0, 0, r - 3.5, 0, TAU); c.strokeStyle = edge; c.lineWidth = .8; c.stroke();
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12, outer = r - 9, inner = outer - (i % 3 ? 2.5 : 5);
      line(c, [[Math.sin(a) * inner, -Math.cos(a) * inner], [Math.sin(a) * outer, -Math.cos(a) * outer]], edge, i % 3 ? .8 : 1.5);
    }
    line(c, [[-1, -(r - 14)], [0, 0], [9, 6]], '#091438', 3.8);
    line(c, [[-1, -(r - 14)], [0, 0], [9, 6]], '#fffaf0', 1.6);
    disc(c, 0, 0, 3.3, '#ffd86b'); disc(c, -.7, -.7, 1.1, '#fffdf8');
    c.beginPath(); c.arc(-1, -1, r - 11, Math.PI * 1.04, Math.PI * 1.39);
    c.strokeStyle = '#fffaf070'; c.lineWidth = 1.3; c.stroke();
    for (const a of [-.75, .75, 2.4, 3.9]) {
      const x = Math.sin(a) * (r - 3.5), y = -Math.cos(a) * (r - 3.5);
      disc(c, x, y, 1.3, '#162e74'); disc(c, x - .25, y - .35, .55, '#ffe8a8');
    }
    c.rotate(h.angle);
    if (frozen) {
      // Four crystalline marks and a truthful countdown clearly mean safe now.
      for (const [x, y] of [[-r - 8, -5], [r + 8, 5], [0, -r - 9], [0, r + 9]]) {
        line(c, [[x - 3, y], [x + 3, y]], '#fffaf0', 1);
        line(c, [[x, y - 4], [x, y + 4]], '#fffaf0', 1);
      }
      c.font = '11px system-ui, -apple-system, BlinkMacSystemFont, "Noto Sans SC", "Source Han Sans SC", sans-serif'; c.textAlign = 'center';
      c.fillStyle = '#0c1c4ce6'; c.fillRect(-34, r + 17, 68, 17);
      c.fillStyle = '#fffaf0'; c.fillText(`静止 ${h.frozen.toFixed(1)}s`, 0, r + 29);
    }
    drawn = true;
  } catch { drawn = false; } finally { if (saved) try { c.restore(); } catch { drawn = false; } }
  return drawn;
}
