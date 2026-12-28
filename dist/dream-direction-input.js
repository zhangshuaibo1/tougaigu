const DIRECTIONS = new Set(['left', 'right', 'up', 'down']);

// 盘心留出松手区。两个轴独立判定，拇指顺着角落滑动即可斜飞。
// 横屏是单排按钮，按住左右键向上或下滑动时保留已按下的水平分量。
export function padDirections(rect, x, y, start) {
  if (!rect || ![rect.left, rect.top, rect.width, rect.height, x, y].every(Number.isFinite)
      || rect.width <= 0 || rect.height <= 0) return [];
  const dx = x - rect.left - rect.width / 2;
  const dy = y - rect.top - rect.height / 2;
  if (rect.width > rect.height * 2) {
    if (Math.abs(dy) <= rect.height * .59) {
      const slot = Math.max(0, Math.min(3, Math.floor((x - rect.left) / rect.width * 4)));
      return [['left'], ['up'], ['down'], ['right']][slot];
    }
    const horizontal = dx < -rect.width * .23 ? 'left' : dx > rect.width * .23 ? 'right' :
      (start === 'left' || start === 'right' ? start : null);
    const vertical = dy < 0 ? 'up' : 'down';
    return horizontal ? [horizontal, vertical] : [vertical];
  }
  const distance = Math.hypot(dx, dy);
  if (distance < Math.min(rect.width, rect.height) * .14) return [];
  const axes = [];
  if (Math.abs(dx) > distance * .39) axes.push(dx > 0 ? 'right' : 'left');
  if (Math.abs(dy) > distance * .39) axes.push(dy > 0 ? 'down' : 'up');
  return axes;
}

// Pointer holds and semantic button activations share a direction set. A
// short activation lets Enter, Space and assistive technology use the same
// native buttons without leaving a direction latched after focus moves.
/** 创建防焦点粘连的多源方向输入控制器，统一管理键盘与屏幕方向键脉冲。 */
export function createDirectionInput({ available = () => true, onChange = () => {}, onUp = () => {}, setTimer = setTimeout, clearTimer = clearTimeout, pulseMs = 180 } = {}) {
  const pointers = new Map(), pulses = new Map();
  function stopPulse(direction) {
    const pulse = pulses.get(direction);
    if (pulse) clearTimer(pulse.timer);
    pulses.delete(direction);
  }
  /** directions：封装当前模块的子流程逻辑并维护边界安全。 */
  function directions() {
    const active = new Set(pulses.keys());
    for (const axes of pointers.values()) for (const axis of axes) active.add(axis);
    return active;
  }
  function updatePointer(pointerId, axes) {
    if (!available() || !Array.isArray(axes) || axes.some(axis => !DIRECTIONS.has(axis))) return false;
    const previous = pointers.get(pointerId);
    if (previous?.length === axes.length && previous.every((axis, i) => axis === axes[i])) return true;
    for (const axis of axes) stopPulse(axis);
    pointers.set(pointerId, axes.slice());
    if (axes.includes('up') && !previous?.includes('up')) onUp();
    onChange();
    return true;
  }
  return {
    directions,
    pressPointer(pointerId, direction) {
      return updatePointer(pointerId, [direction]);
    },
    movePointer(pointerId, axes) {
      // 暂停、换章或失去捕获后的旧手势不能重建输入。
      return pointers.has(pointerId) && updatePointer(pointerId, axes);
    },
    releasePointer(pointerId) {
      if (!pointers.delete(pointerId)) return false;
      onChange();
      return true;
    },
    activate(direction, event) {
      // A pointer's synthetic click follows pointerup. Replaying it here
      // would move the character once more after the player let go.
      if (!available() || !DIRECTIONS.has(direction) || event?.detail !== 0 || event.pointerType) return false;
      stopPulse(direction);
      const pulse = {};
      pulses.set(direction, pulse);
      pulse.timer = setTimer(() => {
        if (pulses.get(direction) !== pulse) return;
        pulses.delete(direction);
        onChange();
      }, pulseMs);
      if (direction === 'up') onUp();
      onChange();
      return true;
    },
    reset() {
      for (const direction of pulses.keys()) stopPulse(direction);
      pointers.clear();
      onChange();
    },
  };
}
