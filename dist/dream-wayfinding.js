import { CAP_ACTIVITY_ANCHOR, CAP_ACTIVITY_SWITCH_RADIUS } from './dream-cap-activity-engine.js';
import { LOST_BOX_ANCHOR } from './dream-lost-engine.js';
import { MOON_PLAY_CONFIG } from './dream-moon-play.js';
import { getTheatreGuidance } from './dream-theatre-guidance.js';

// 地图只显示本场已安装的玩法。站位和是否抵达始终沿用各机关的判定。
export function dreamStops(game) {
  if (!game?.body || game.destroyed || game.state === 'complete') return [];
  const stops = [];
  if (game.capActivity) stops.push({ id: 'borrow', label: '借景环', anchor: CAP_ACTIVITY_ANCHOR });
  if (game.lostCase) {
    const locked = !game.isLostCaseUnlocked();
    stops.push({ id: 'lost', label: '失物匣', anchor: LOST_BOX_ANCHOR, locked });
  }
  if (game.moonPlay) stops.push({ id: 'moon', label: '借月追光', anchor: MOON_PLAY_CONFIG.anchor });
  return stops;
}

export function dreamDirections(game, stop) {
  if (!stop || stop.locked || !game?.body || game.destroyed) return null;
  const activity = stop.id === 'borrow' ? game.capActivity : stop.id === 'moon' ? game.moonPlay :
    stop.id === 'lost' && game.isLostCaseUnlocked() ? game.lostCase : null;
  if (!activity) return null;
  if (stop.id === 'moon' && game.form === 'body') {
    const crossing = getTheatreGuidance(game);
    // 登船、等待和乘坐时，不能继续催玩家向右走出平台边缘。
    if (crossing) {
      const wait = game.body.y > game.movers.find(m=>m.id===crossing.moverId).y + 3 ? '先跳上踏台' : '等舞台靠岸';
      const step = {wait, board:'向右登台', ride:'随台过河', alight:'向右上岸'}[crossing.stage];
      return {arrived:false,text:stop.label + ' · ' + step};
    }
  }
  if (activity.bodyInRange(game.body)) {
    if (Math.abs(game.body.vx) > 8) return { arrived: false, text: stop.label + ' · 松开方向键' };
    return { arrived: true, text: '已到' + stop.label };
  }
  const dx = stop.anchor.x - game.body.x;
  const turn = Math.abs(dx) < 18 ? '落回地面' : dx < 0 ? '向左走' : '向右走';
  const action = game.form === 'soul' ? '先回到身体' : turn;
  return { arrived: false, text: stop.label + ' · ' + action };
}

// 仅触屏方向输入在接近当前交互点时细调步幅，保留原方向，不接管按键或直接改写坐标。
export function touchApproach(game, stop, snapshot) {
  // 风廊同时施加横向和竖向速度。若在灯边降速，单指交替按方向时会抵不过逆风。
  if (game?.form === 'soul') {
    if (snapshot?.inWind || snapshot?.target?.kind === 'hazard') return 1;
    if (snapshot?.capActivity?.nearbySwitchId) return .22;
    if (snapshot?.target?.kind === 'lamp' || snapshot?.moonPlay?.canTurn) return .36;
    if (snapshot?.lostCase?.selectedTarget) return .24;
    // 高速飞行松手后还会滑过约 43 个世界单位。进入小目标前逐步减速，避免图标
    // 刚变成「交还失物」就滑出判定范围。仍可向任意方向离开，不吸附到目标中心。
    const soul = game.soul;
    if (!soul) return 1;
    let gap = Infinity;
    if (snapshot?.capActivity?.phase === 'active') {
      const nodes = game.capActivity.nodes;
      for (const node of [nodes.a,nodes.b]) {
        gap = Math.min(gap, Math.hypot(soul.x-node.x,soul.y-node.y) - CAP_ACTIVITY_SWITCH_RADIUS);
      }
      return Math.min(1, .22 + Math.max(0,gap) / 88);
    } else if (snapshot?.lostCase?.phase === 'active') {
      const {object,claimants} = game.lostCase.layout;
      for (const node of [object,...claimants]) {
        gap = Math.min(gap, Math.hypot(soul.x-node.x,soul.y-node.y) - node.r);
      }
    }
    return Math.min(1,.24 + Math.max(0,gap)/66);
  }
  if (!game?.body?.grounded) return 1;
  if (stop) return Math.abs(stop.anchor.x - game.body.x) < 62 ? .32 : 1;
  if (snapshot?.plateActive && snapshot.nextLamp === 0) return .48;
  return 1;
}
