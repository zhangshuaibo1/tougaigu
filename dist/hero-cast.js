// 每侧按 [肩关节前后转角、手臂向外展开角] 配置，单位为弧度。
// 拉弓时前推左臂、回收右臂，双铳同时平举，持盾手前探，持杖手则高举。
const CAST_STANCES = {
  bone:      { left: [-.42, .84], right: [-1.56, .67], twist: .13, lift: 2.2, marks: 8 },
  witch:     { left: [-1.65, .77], right: [-1.28, .60], twist: -.16, lift: 4.3, marks: 6 },
  rogue:     { left: [-1.04, 1.07], right: [-1.72, .47], twist: .46, lift: 2.6, marks: 12 },
  paladin:   { left: [-1.31, .35], right: [-1.93, .89], twist: -.32, lift: 1.3, marks: 4 },
  corsair:   { left: [-1.22, .62], right: [-1.22, .62], twist: .02, lift: 1.8, marks: 6 },
  archon:    { left: [-.21, .67], right: [-2.04, .74], twist: .24, lift: 3.0, marks: 5 },
  seraph:    { left: [-1.82, 1.03], right: [-1.82, 1.03], twist: 0, lift: 4.5, marks: 6 },
  sovereign: { left: [-1.48, .51], right: [-1.07, .95], twist: -.21, lift: 3.8, marks: 2 },
  xiyin:     { left: [-.70, 1.10], right: [-1.68, .68], twist: .26, lift: 4.0, marks: 6 },
  linxue:    { left: [-1.46, .47], right: [-.64, .81], twist: .53, lift: 1.5, marks: 6 },
  miaoxing:  { left: [-1.04, .54], right: [-1.52, .74], twist: -.33, lift: 4.4, marks: 4 },
  yaohua:    { left: [-1.02, 1.12], right: [-1.88, .84], twist: .16, lift: 3.4, marks: 10 },
};

// marks 仅决定特效数量。攻击范围和命中判定由战斗引擎独立管理。
export function castStance(id) {
  return Object.hasOwn(CAST_STANCES, id) ? CAST_STANCES[id] : CAST_STANCES.bone;
}

// 战场与展台共用蓄力、出手和回落曲线。真正的放招时刻与表现分开计算。
export function castStrength(progress) {
  if (!(progress > 0 && progress < 1)) return 0;
  const phase = progress < .32 ? progress / .32 : (1 - progress) / .68;
  return phase * phase * (3 - 2 * phase);
}
