import { castStrength } from './hero-cast.js';

// 图鉴按钮与过滤共用这份九系分组；分组只影响浏览，不改变敌人的元素判定。
export const BESTIARY_GROUPS = Object.freeze([
  { id: 'hydro_cryo', name: '潮汐与霜晶', elements: ['water', 'frost'] },
  { id: 'pyro_electro', name: '圣焰与惊雷', elements: ['flame', 'thunder'] },
  { id: 'aero_radiant', name: '森风与光束', elements: ['wind_nature', 'ki_beam'] },
  { id: 'umbra_impact', name: '暗影与重击', elements: ['psychic_shadow', 'impact'] },
  { id: 'whimsy', name: '奇趣爆弹', elements: ['whimsy_burst'] },
].map(group => Object.freeze({ ...group, elements: Object.freeze(group.elements) })));

// 同一 WebGL 缓冲区还供战场使用。一个动画帧至多提交一幅肖像，
// 先响应直接操作，再补齐即将显示的卡片，避免逐张同步读回阻塞菜单。
export function createPortraitLoop({ paint, reduced, schedule = requestAnimationFrame, cancel = cancelAnimationFrame }) {
  const visible = new Set();
  const pending = new Set();
  let frame = 0;
  let running = false;
  let detail = null;
  let hover = null;
  let urgent = null;
  let lastFocus = -Infinity;
  let lastWasFocus = false;
  let lastIdle = -Infinity;

  function wake() {
    if (!frame && running && visible.size && (urgent || pending.size || !reduced())) frame = schedule(tick);
  }

  function tick(now) {
    frame = 0;
    if (!running) return;
    const focus = hover || detail;
    let target = urgent;
    urgent = null;
    const still = reduced();
    // 在低帧率设备上也给刚进入视野的其他模型留下上传机会。
    const needsPeer = lastWasFocus && (pending.size || (visible.size > 1 && now - lastIdle > 180));
    if (!target && !still && focus && !needsPeer && now - lastFocus >= 40) target = focus;
    if (!target && pending.size) target = pending.values().next().value;
    if (!target && !still && now - lastIdle >= 88) {
      // 将已绘制的卡片放到队尾，避免偏爱最先进入视口的几张。
      for (const el of visible) {
        if (el !== focus) { target = el; break; }
      }
    }
    if (target) {
      pending.delete(target);
      lastWasFocus = target === focus;
      if (lastWasFocus) lastFocus = now;
      else {
        lastIdle = now;
        visible.delete(target);
        visible.add(target);
      }
      paint(target, now, still);
    }
    wake();
  }

  return {
    enable(value) {
      running = Boolean(value);
      if (!running && frame) { cancel(frame); frame = 0; }
      wake();
    },
    setVisible(el, value) {
      if (value) {
        if (!visible.has(el)) pending.add(el);
        visible.add(el);
        if (el.dataset.turntable) detail = el;
      } else {
        visible.delete(el);
        pending.delete(el);
        if (el === hover) hover = null;
        if (el === detail) detail = null;
        if (el === urgent) urgent = null;
      }
      wake();
    },
    hover(el) {
      hover = visible.has(el) ? el : null;
      wake();
    },
    redraw(el) {
      if (!el) {
        for (const node of visible) pending.add(node);
      } else if (visible.has(el)) {
        pending.add(el);
        urgent = el;
      }
      wake();
    },
    reset() {
      if (frame) cancel(frame);
      frame = 0;
      running = false;
      detail = hover = urgent = null;
      lastFocus = lastIdle = -Infinity;
      lastWasFocus = false;
      visible.clear();
      pending.clear();
    },
  };
}

// 动作的力度先蓄再收，特效的时间只向前。减少动态时保留一个定格的施法姿势。
export function previewPose(elapsed, reduced) {
  if (!Number.isFinite(elapsed) || elapsed < 0 || elapsed >= 1100) return { burst: 0, progress: 1 };
  const progress = reduced ? .44 : elapsed / 1100;
  return { burst: castStrength(progress), progress };
}
