import { DREAM_LEVELS } from './dream-levels.js';

// Goals describe the next piece of the main journey. The nearby hint remains
// free to describe a friend, puzzle or optional activity within reach.
/** 根据当前关卡机关进度提炼单行简明旅途目标提示，避免说明书式堆砌。 */
export function getStageObjective(snapshot = {}) {
  const soul = snapshot.form === 'soul';
  if (soul && snapshot.target?.kind === 'lamp') {
    const lamp = snapshot.mode === 'festival' ? '谜灯' : '诗灯';
    return (snapshot.target.index === 1 ? '第二盏' : '第一盏') + lamp + ' · 答对就能点亮';
  }
  const lost = snapshot.lostCase;
  if (lost && (lost.nearBox || ['active', 'solved', 'delivering', 'returning'].includes(lost.phase))) return lost.title;
  const moon = snapshot.moonPlay;
  if (moon?.near && snapshot.target?.kind !== 'npc') return '借月追光 · 第 ' + (moon.variant + 1) + ' 幕 / 3';
  if (snapshot.atBorrowingRing && snapshot.capActivity?.phase === 'active') return '借景 · ' + snapshot.capActivity.targetLabel;
  if (snapshot.atBorrowingRing && !soul && snapshot.capActivity?.phase !== 'complete') return '站稳借景环 · 掀盖让小主角出发';
  if (snapshot.mode === 'festival') return snapshot.objective || '点亮谜灯，找齐这一封来信的礼物';
  if (snapshot.seals >= 2) return soul ? '两盏诗灯已亮 · 回到身体，走进发光的门' : '两盏诗灯已亮 · 向右走进发光的门';
  if (!Number.isFinite(snapshot.bodyX)) return '点亮诗灯 ' + (snapshot.seals || 0) + ' / 2 · 记忆可选';
  const dx = snapshot.lampDx, dy = snapshot.lampDy;
  const horizontal = dx < 0 ? '左' : '右';
  const direction = soul && Number.isFinite(dx) && Number.isFinite(dy)
    ? ((Math.abs(dx) < 54 ? '' : horizontal) + (Math.abs(dy) < 54 ? '' : dy < 0 ? '上' : '下') || horizontal)
    : horizontal;
  if (snapshot.nextLamp === 0 && snapshot.seals === 1) return '向' + direction + '寻找第一盏诗灯 · 记忆可选';
  if (snapshot.chapterIndex !== 0) {
    if (snapshot.chapterIndex === 5 && snapshot.nextLamp === 0) {
      if (snapshot.plateActive) return soul ? '身体留住了门 · 向' + direction + '飞近诗灯' : '踏板已压住 · 掀开头盖骨去点灯';
      return soul ? '回到身体，把阿拾留在发光铜踏板上' : '站稳铜踏板，为拾光打开信门';
    }
    const lamp = snapshot.nextLamp === 1 ? '第二盏诗灯' : '第一盏诗灯';
    return (soul ? '向' + direction + '飞近' : '向' + direction + '寻找') + lamp + ' · 记忆可选';
  }

  const ticket = snapshot.firstTicket;
  if (ticket?.phase === 'held') return '去程票抱好了 · 回到身体，把它送上小火车';
  if (ticket?.phase === 'returning') return '去程票正回到小火车 · 接着向右找诗灯';
  if (snapshot.seals === 1) return soul && snapshot.bodyX < 1050 && horizontal === '右' ? '第一盏诗灯已亮 · 回到身体，向右找下一盏' : '向' + direction + '寻找第二盏诗灯 · 记忆可选';
  const plate = DREAM_LEVELS[0].plates[0];
  if (snapshot.bodyX < plate.x - 25 && ticket?.phase === 'missing') return '向右去铜踏板 · 上方去程票可选收集';
  const pressed = snapshot.plateActive ?? (snapshot.bodyX >= plate.x && snapshot.bodyX <= plate.x + plate.w);
  if (!pressed) {
    if (snapshot.bodyX > plate.x + plate.w) return soul ? '先回到身体，再向左走回铜踏板' : '向左回到铜踏板，再掀开头盖骨';
    return soul ? '回到身体，把阿拾留在发光铜踏板上' : '把阿拾留在发光铜踏板上，再掀开头盖骨';
  }
  return soul ? '身体留在踏板上 · 拾光向' + direction + '飞近第一盏诗灯' : '铜踏板在脚下 · 掀开头盖骨，让拾光去点灯';
}

// 灵魂形态下 Q 和空格都会调用 pulse，沿用引擎的目标优先级，只显示一个操作。
function soulAction(snapshot) {
  if (snapshot.target?.kind === 'lamp') return ['解谜', 'key', '解谜，与诗灯共鸣'];
  if (snapshot.target?.kind === 'hazard') return ['定住危险', 'clock'];
  if (snapshot.moonPlay?.near && snapshot.moonPlay.canTurn) return ['转月镜', 'moon'];
  const bell = snapshot.capActivity?.nearbySwitchId;
  if (bell) return ['转导向铃', 'bell', '转导向铃 ' + bell.toUpperCase()];
  const lost = snapshot.lostCase;
  if (lost?.selectedTarget === 'object') return ['翻看物证', 'search'];
  if (lost?.selectedTarget === 'claimant' && lost.seenClues >= lost.totalClues) return ['交还失物', 'letter'];
  return ['回声脉冲', 'spark', '发出回声脉冲'];
}

export function getStageActions(snapshot = {}) {
  if (snapshot.form === 'soul') {
    const [action, icon, actionDescription = action] = soulAction(snapshot);
    return { toggle: '回到身体', action, icon, actionDescription, interact: action, interactDescription: actionDescription };
  }
  const { target, moonPlay, capActivity, lostCase } = snapshot;
  let interact = '互动';
  if (target?.kind === 'npc') interact = '交谈';
  else if (moonPlay?.near && moonPlay.canAdvance) interact = '换一幕';
  else if (capActivity?.canReplay) interact = '再借一景';
  else if (lostCase?.canOpen) interact = lostCase.replay ? '再认领'
    : lostCase.nextCase ? '下一件失物' : lostCase.opened ? '查看物证' : '打开失物匣';
  const interactDescription = target?.kind === 'npc' ? '与' + target.name + '交谈' : interact;
  return { toggle: '掀开头盖骨', action: '跳跃', actionDescription: '跳跃', icon: 'arrow', interact, interactDescription };
}

// Use the last actual input source, never viewport width, to name controls.
/** 按当前激活的输入设备格式化简洁直观的按键或触屏操作提示文案。 */
export function formatControlHint(text, source = 'keyboard', actions = getStageActions()) {
  if (source === 'keyboard') return String(text || '');
  const button = label => '「' + label + '」';
  const both = actions.action === actions.interact ? button(actions.action) : button(actions.action) + ' / ' + button(actions.interact);
  return String(text || '')
    // 教程可能描述切换形态后的下一步，优先使用句中明确的动作，不能把「解谜」提示成「跳跃」。
    .replace(/按\s*空格\s*(解谜|定住危险|跳跃)/g, (_, verb) => '点' + button(verb))
    .replace(/E[：:]\s*掀开头盖骨/g, button('掀开头盖骨'))
    .replace(/E\s*掀盖/g, button('掀开头盖骨'))
    .replace(/E\s*归位/g, button('回到身体'))
    .replace(/(按\s*)?E\b\s*(掀开头盖骨|回到身体)/g, (_, press, verb) =>
      (press ? '点' : '') + button(verb))
    .replace(/(?:按\s*)?Q\s*换一幕/g, button('换一幕'))
    .replace(/\s*Q[：:]?\s*再借一景/g, button('再借一景'))
    .replace(/Q[：:]\s*打开下一件失物/g, button('下一件失物'))
    .replace(/Q[：:]\s*再认领一次/g, button('再认领'))
    .replace(/Q\s*查看下一件/g, button('下一件失物'))
    .replace(/Q[：:]\s*打开失物匣/g, button('打开失物匣'))
    .replace(/WASD\s*\/\s*方向键|WASD|方向键/g, '方向按钮')
    .replace(/(?:空格\s*\/\s*Q|Q\s*\/\s*空格)\s*转月镜/g, button('转月镜'))
    .replace(/空格\s*\/\s*Q[：:]\s*转动导向铃/g, button('转导向铃'))
    .replace(/空格\s*\/\s*Q[：:]\s*与诗灯共鸣/g, '点' + button('解谜') + '，需要时可查看提示')
    .replace(/空格\s*\/\s*Q[：:]\s*定住附近的危险/g, button('定住危险') + '后，回到身体趁机通过')
    .replace(/空格\s*\/\s*Q|Q\s*\/\s*空格/g, both)
    .replace(/按\s*E\b/g, '点' + button(actions.toggle))
    .replace(/按\s*Q\b/g, '点' + button(actions.interact))
    .replace(/按\s*(?:空格|SPACE)/g, '点' + button(actions.action))
    .replace(/\bE\b/g, button(actions.toggle))
    .replace(/\bQ\b/g, button(actions.interact))
    .replace(/空格|\bSPACE\b/g, button(actions.action));
}
