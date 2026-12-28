// TOUGAIGU: original game content and browser-local progression.
// Storage is deliberately local. These scores are not a global leaderboard.
import { composeWalletWrite, PAYMENT_ORDER_NO, projectWallet, rememberWalletWrite } from './paid-delivery.js';
export const SAVE_KEY = 'tougaigu.save.v1';
const WALLET_LIMIT = 100_000_000;
const SURVIVOR_WALLET = [['bones', null, WALLET_LIMIT]];
const IMPORT_LIMIT = 256_000;
const MODES = new Set(['standard', 'endless', 'daily']);

export const CHARACTERS = [
  { id: 'bone', name: '小骨', title: '皇冠骨王骑士', tier: '初始', element: 'impact', attackSkill: '王权碎骨震击', description: '头戴黄金王冠、身披绯红银甲挥舞鎏金战锤的骷髅骑士，重击震退群敌。', color: '#ffd878', unlockCost: 0, health: 110, attack: 20, speed: 185, talent: '结实骨架 · 碎骨震退', skillName: '旋风骨锤', skillDesc: '环身挥出 8 枚穿透金骨飞锤并震退近身怪潮', shortDescription: '初始 · 重锤震击', role: '新手坦克', playstyle: '贴身震退' },
  { id: 'witch', name: '骨巫', title: '星穹冰晶魔导', tier: '凡阶', element: 'frost', attackSkill: '极寒冰晶魔弹', description: '身披星图深蓝斗篷、手持六棱冰晶法杖的少年魔导，冰系飞弹寒霜冻缓敌群。', color: '#ff85b8', unlockCost: 180, health: 85, attack: 17, speed: 180, talent: '守护星环 · 寒霜减速', skillName: '极寒冰星阵', skillDesc: '绽放冰星法阵冻结敌群、清空近身弹幕并齐射冰星', shortDescription: '凡阶 · 冰霜控场', role: '远程控场', playstyle: '减速冻结' },
  { id: 'rogue', name: '夜骨', title: '暗月双刃影忍', tier: '灵阶', element: 'wind_nature', attackSkill: '疾风双月旋刃', description: '身披暗紫兜帽斗篷、双持流光新月弯刀的疾风影忍，破风高暴连斩。', color: '#ff9f68', unlockCost: 320, health: 90, attack: 17, speed: 215, talent: '迅捷冲刺 · 疾风高暴', skillName: '幻影千刃舞', skillDesc: '瞬闪无敌并向四周齐射 12 枚穿透高暴星刃', shortDescription: '灵阶 · 疾风双刃', role: '机动刺客', playstyle: '冲刺暴击' },
  { id: 'paladin', name: '圣铠骨骑', title: '曜阳圣盾骑士', tier: '精锐', element: 'impact', attackSkill: '圣阳十字重击', description: '身披白金羽翼重铠、执烈阳鸢盾与黄金圣剑的圣堂骑士，护盾减伤重击破阵。', color: '#ffe28a', unlockCost: 580, health: 150, attack: 27, speed: 205, talent: '圣光重铠 · 护盾震击', skillName: '圣域天罚锤', skillDesc: '圣锤震碎大范围敌群，回复生命并凝结星辉圣盾', shortDescription: '精锐 · 重铠圣盾', role: '护盾先锋', playstyle: '格挡反击' },
  { id: 'corsair', name: '狂鲨船长', title: '炎龙火铳船长', tier: '史诗', element: 'flame', attackSkill: '炎龙火铳爆弹', description: '头戴金边三角船长帽、手持咆哮炎龙火铳的红袍海盗王，开局双发烈焰爆燃弹。', color: '#ff7664', unlockCost: 980, health: 138, attack: 34, speed: 226, talent: '双铳齐射 · 烈焰灼烧', skillName: '皇家舰炮轰炸', skillDesc: '呼叫 6 发黄金舰炮覆盖轰炸敌阵并磁吸周围金星', shortDescription: '史诗 · 炎铳灼烧', role: '范围炮手', playstyle: '爆炸清场' },
  { id: 'archon', name: '雷霆天尊', title: '紫霄御雷神尊', tier: '传说', element: 'thunder', attackSkill: '紫霄连锁神雷', description: '银发紫金仙袍、周身悬浮六柄紫电神枪的御雷仙尊，命中触发雷电连锁感电。', color: '#ffc854', unlockCost: 1680, health: 156, attack: 42, speed: 242, talent: '九霄雷体 · 连锁感电', skillName: '九霄万雷引', skillDesc: '引落 10 道九霄神雷连环劈击并进入狂飙攻速', shortDescription: '传说 · 万雷感电', role: '链式法师', playstyle: '连锁感电' },
  { id: 'seraph', name: '炽翼星皇', title: '六翼圣焰女武神', tier: '神话', element: 'flame', attackSkill: '六翼圣焰裁决', description: '展开六片璀璨圣羽、挥舞烈焰圣裁巨剑的神话女武神，圣焰持续灼烧与自愈。', color: '#fff098', unlockCost: 2680, health: 182, attack: 52, speed: 258, talent: '炽天圣环 · 圣焰灼烧', skillName: '炽天六翼圣裁', skillDesc: '六翼清扫全屏弹幕，释放 16 道圣裁剑波并大幅回血', shortDescription: '神话 · 六翼圣焰', role: '全屏裁决', playstyle: '灼烧续航' },
  { id: 'sovereign', name: '银河星帝', title: '群星环轨大帝', tier: '至尊', element: 'ki_beam', attackSkill: '银河贯天星束', description: '头戴星冕皇冠、周身环绕黄金行星星轨的银河大帝，发射超新星贯天能量光束。', color: '#ffd452', unlockCost: 4280, health: 218, attack: 64, speed: 276, talent: '行星浮游炮 · 贯天光束', skillName: '万象双龙灭世', skillDesc: '双龙轰出全屏超新星、清弹幕并磁吸全场全部金星', shortDescription: '至尊 · 贯天光波', role: '终局主炮', playstyle: '贯穿聚星' },
  { id: 'xiyin', name: '冬鲸娘·汐音', title: '蔚海雪鲸神姬', tier: '神姬', supreme: true, element: 'water', attackSkill: '蔚海雪鲸水炮', description: '头戴深蓝雪花绒帽与呆毛、轻摆分叉蓝鲸尾的冬装女仆神姬，释放深海潮汐水浪溅射伤害。', color: '#ff9a76', unlockCost: 5280, health: 236, attack: 70, speed: 282, talent: '蔚海鲸歌 · 水系潮汐', skillName: '雪鲸沧海潮汐', skillDesc: '召唤雪鲸大海啸击退并潮汐减速群敌、清弹幕并齐射 16 枚深海雪鲸水弹', shortDescription: '神姬 · 水系潮汐', role: '潮汐指挥', playstyle: '控场吸星' },
  { id: 'linxue', name: '灵鹿姬·凛雪', title: '霜林冰角仙姬', tier: '仙姬', supreme: true, element: 'frost', attackSkill: '霜鹿极光冰箭', description: '头生冰蓝晶莹鹿角、身披薄荷雪花绒领短装的森灵仙姬，冰系极光箭凝结六棱霜花破冰增伤。', color: '#ffd27d', unlockCost: 6280, health: 252, attack: 76, speed: 290, talent: '霜林鹿鸣 · 极寒破冰', skillName: '霜鹿极光箭雨', skillDesc: '冰角绽放森灵极光，回复生命凝盾并齐射 18 支极寒冰晶鹿箭', shortDescription: '仙姬 · 冰系极光', role: '霜域守望', playstyle: '冻结增伤' },
  { id: 'miaoxing', name: '灵猫娘·喵星', title: '九喵异瞳星神', tier: '星神', supreme: true, element: 'thunder', attackSkill: '异瞳虹彩星雷', description: '拥有粉金异色双瞳、紫粉渐变猫耳猫尾与虹彩四芒星发饰的九喵本尊星神，三连虹雷弹跳跃连锁感电。', color: '#ff8598', unlockCost: 7580, health: 268, attack: 84, speed: 298, talent: '异瞳星愿 · 连锁星雷', skillName: '九喵虹星狂欢', skillDesc: '粉金异瞳引爆虹星雷暴超新星，清屏吸星并连落 14 道喵爪神雷', shortDescription: '星神 · 雷系虹星', role: '虹雷舞者', playstyle: '跳跃连锁' },
  { id: 'yaohua', name: '金葵姬·曜华', title: '炽阳丝绒女帝', tier: '神帝', supreme: true, element: 'flame', attackSkill: '金葵日冕圣焰', description: '长发如落日流金、佩戴金葵花饰并身着酒红丝绒冬礼裙的炽阳女帝，三连金葵火轮点燃日冕烈焰持续灼烧。', color: '#ff884d', unlockCost: 8880, health: 290, attack: 92, speed: 305, talent: '金葵日冕 · 圣焰灼烧', skillName: '金葵炽阳盛典', skillDesc: '盛开巨型金葵日冕清扫全屏弹幕，大幅回血并轰出 20 道曜金圣焰葵火枪', shortDescription: '神帝 · 火系日冕', role: '日冕女帝', playstyle: '持续爆燃' },
];

export const UPGRADES = [
  { id: 'damage', name: '硬骨头', description: '白骨飞弹伤害提高 20%。再硬一点，就能打穿黑夜。', type: 'power', max: 5, icon: 'bone', color: '#ffc452' },
  { id: 'haste', name: '手速超度', description: '攻击速度提高 15%。让怪物少等一会儿。', type: 'power', max: 5, icon: 'bolt', color: '#ffc452' },
  { id: 'speed', name: '脚底抹油', description: '移动速度提高 8%。留得青骨在，不怕星海宽。', type: 'survival', max: 5, icon: 'wind', color: '#64f0c8' },
  { id: 'vitality', name: '加一根肋骨', description: '最大生命提高 22，并立即恢复 22 点生命。', type: 'survival', max: 5, icon: 'heart', color: '#64f0c8' },
  { id: 'regen', name: '骨头也会长', description: '每秒恢复 0.18 点生命。慢慢来，还能再活一会。', type: 'survival', max: 5, icon: 'sprout', color: '#64f0c8' },
  { id: 'magnet', name: '招魂磁铁', description: '拾取范围增加 30。星火会自己找上门。', type: 'survival', max: 5, icon: 'magnet', color: '#64f0c8' },
  { id: 'multishot', name: '一骨三连', description: '每次攻击多发射一枚白骨飞弹。多一根，多一份安心。', type: 'weapon', max: 3, icon: 'arrows', color: '#7ed8ff' },
  { id: 'pierce', name: '穿骨而过', description: '飞弹可以额外穿透一个敌人。前排也挡不住。', type: 'weapon', max: 3, icon: 'arrow', color: '#7ed8ff' },
  { id: 'crit', name: '会心一骨', description: '暴击率增加 8 个百分点。偶尔，狠狠地幸运一下。', type: 'power', max: 5, icon: 'spark', color: '#ffc452' },
  { id: 'orbit', name: '灵魂环绕', description: '增加一颗环绕你的护身星灵，触碰敌人时造成伤害。', type: 'weapon', max: 4, icon: 'orbit', color: '#7ed8ff' },
  { id: 'lightning', name: '天打雷劈', description: '定期释放连锁闪电。升级提高伤害，并电到更多敌人。', type: 'weapon', max: 4, icon: 'lightning', color: '#7ed8ff' },
  { id: 'blast', name: '原地散架', description: '击败敌人时有概率引发爆炸。升级扩大威力与范围。', type: 'weapon', max: 4, icon: 'burst', color: '#7ed8ff' },
  { id: 'freeze', name: '冷到骨子里', description: '白骨飞弹使敌人减速。升级提高减速效果与持续时间。', type: 'weapon', max: 4, icon: 'snow', color: '#7ed8ff' },
  { id: 'vampirism', name: '借点阳寿', description: '每击败一个敌人，恢复 0.15 点生命。以战养骨。', type: 'survival', max: 5, icon: 'drop', color: '#64f0c8' },
  { id: 'shield', name: '祖传锅盖', description: '获得能抵挡一次伤害的护盾。升级缩短护盾恢复时间。', type: 'survival', max: 4, icon: 'shield', color: '#64f0c8' },
  { id: 'luck', name: '星运高照', description: '获得的经验提高 8%，恢复道具更容易出现。', type: 'power', max: 5, icon: 'clover', color: '#ffc452' },
  { id: 'range', name: '长骨远虑', description: '飞弹射程提高 12%。把麻烦解决在远处。', type: 'power', max: 5, icon: 'target', color: '#ffc452' },
  { id: 'size', name: '大骨熬汤', description: '飞弹体积增加 15%。这么大一根，总能打中。', type: 'power', max: 5, icon: 'expand', color: '#ffc452' },
];

export const SYNERGIES = [
  { id: 'soul-ring', evoKey: 'orbit', name: '灵魂星环', description: '更多星火绕着你转。', requirements: { orbit: 4, speed: 3 }, color: '#7ed8ff' },
  { id: 'thunder', evoKey: 'lightning', name: '雷霆共鸣', description: '让星海听见你的心跳。', requirements: { lightning: 4, haste: 3 }, color: '#64f0c8' },
  { id: 'bone-storm', evoKey: 'bone', name: '白骨风暴', description: '把白骨飞弹变成一场风暴。', requirements: { damage: 5, multishot: 3 }, color: '#ffc452' },
  { id: 'frost-nova', evoKey: 'frost', name: '极寒星爆', description: '击败减速目标必触发大范围冰星连环超新星。', requirements: { freeze: 4, blast: 4 }, color: '#9eefff' },
  { id: 'star-lance', evoKey: 'lance', name: '破晓贯星枪', description: '每第 3 轮齐射额外轰出贯穿全屏的曜金螺旋贯星神枪，暴击威能跃升。', requirements: { pierce: 3, crit: 4 }, color: '#ffd86b' },
  { id: 'solar-aegis', evoKey: 'aegis', name: '炽阳圣盾域', description: '周期性与格挡时绽放净界圣环波，震退灼烧近身魔群并清空普通敌弹。', requirements: { shield: 4, vitality: 4 }, color: '#64f0c8' },
  { id: 'crimson-lotus', evoKey: 'crimson', name: '涅槃红莲域', description: '脚下盛开六瓣涅槃红莲，周期性降下汲魂红莲星火并以战养血。', requirements: { vampirism: 4, regen: 4 }, color: '#ff6b9d' },
  { id: 'galaxy-vortex', evoKey: 'galaxy', name: '星河引力涡', description: '在敌群中心撕开黑洞引力涡，持续聚怪减速并在坍缩时爆发吸星冲击。', requirements: { range: 4, size: 4 }, color: '#b892ff' },
];

export const META_UPGRADES = [
  { id: 'damage', name: '骨质强化', description: '每级提高 4% 初始伤害。', baseCost: 40, max: 5, color: '#ffc452', icon: 'bone' },
  { id: 'vitality', name: '厚实骨架', description: '每级增加 8 点初始生命。', baseCost: 40, max: 5, color: '#64f0c8', icon: 'heart' },
  { id: 'haste', name: '灵巧关节', description: '每级提高 3% 初始攻击速度。', baseCost: 50, max: 5, color: '#ffc452', icon: 'bolt' },
  { id: 'magnet', name: '招魂体质', description: '每级增加 10 点初始拾取范围。', baseCost: 35, max: 5, color: '#7ed8ff', icon: 'magnet' },
  { id: 'luck', name: '星辉眷顾', description: '每级提高 2% 经验获取。', baseCost: 60, max: 5, color: '#64f0c8', icon: 'clover' },
];

export const ACHIEVEMENTS = [
  { id: 'first_run', name: '第一次散架', description: '完成第一场至少 15 秒的冒险。', reward: 30, icon: 'flag' },
  { id: 'kill100', name: '墓园清洁工', description: '累计击败 100 个敌人。', reward: 35, icon: 'spark' },
  { id: 'kill1000', name: '今晚不太平', description: '累计击败 1,000 个敌人。', reward: 100, icon: 'moon' },
  { id: 'boss1', name: '大块头也散架', description: '击败你的第一个首领。', reward: 60, icon: 'crown' },
  { id: 'level10', name: '骨骼惊奇', description: '在一场冒险中达到 10 级。', reward: 50, icon: 'bolt' },
  { id: 'survive180', name: '夜还很长', description: '在墓园坚持至少 3 分钟。', reward: 50, icon: 'clock' },
  { id: 'win', name: '等到天亮', description: '完成一次墓园突围或每日挑战。', reward: 120, icon: 'sun' },
  { id: 'allheroes', name: '一家人，骨骨齐齐', description: '解锁全部 12 位角色。', reward: 80, icon: 'group' },
];

export const ENEMIES = [
  { id: 'ghost', name: '小骷髅兵', title: '红眼呆萌骷髅', minLevel: 1, element: 'impact', attackSkill: '白骨短棒重击', description: '披着绯红破风小斗篷、高举白骨大棒追击的瓷白小骷髅，近身造成物理敲击震荡！', tip: '留意脚下红色危险圈，绕着星盘外圈放风筝。', color: '#ff5c77' },
  { id: 'bat', name: '飞翼炸弹', title: '炽翼引信圆弹', minLevel: 1, element: 'flame', attackSkill: '引信爆炎火冲', description: '扇动炽橙恶魔翼、头顶引信冒着烈焰火花的深红炸弹恶魔，撞击引燃火焰灼烧！', tip: '保持移动，必要时空格冲刺穿出火焰炸弹包围。', color: '#ff7b38' },
  { id: 'pikamouse', name: '雷灯萤', title: '放电航标虫', minLevel: 1, element: 'thunder', attackSkill: '雷灯脉冲', description: '半透明鞘翅裹着青金灯囊，沿航道折飞，放出令目标短暂感电的电荷弹。', tip: '腹灯亮起时横移，避开瞄准你当前位置的雷弹。', color: '#b7ee75' },
  { id: 'snowking', name: '霜铃水母', title: '冰隙拾声者', minLevel: 1, element: 'frost', attackSkill: '霜铃冰球', description: '浅青冰铃下悬着细长触丝，感到逼近便后撤，留下能冻缓行者的冰球。', tip: '冰球沿直线飞来，保持侧向移动就能避开冻缓。', color: '#7adff2' },
  { id: 'tmallcat', name: '墨彩飞蛾', title: '夜印拾粉者', minLevel: 1, element: 'whimsy_burst', attackSkill: '墨粉爆团', description: '深靛蛾翼遍布玫红墨纹，蓄力时折拢双翼，甩出会炸响的墨粉团。', tip: '墨翼亮起时离开正前方，避开紧接着飞来的墨粉团。', color: '#ec8cc3' },
  { id: 'jddog', name: '驿星梭', title: '驳港信号梭', minLevel: 1, element: 'impact', attackSkill: '星梭直冲', description: '棱尖青梭以尾鳍发出闸门信号，短暂锁向后沿直线猛冲。', tip: '梭头对准你时侧移，等它冲过后再回身。', color: '#57cdeb' },
  { id: 'strawpirate', name: '弹簧寄居蟹', title: '回收栈簧钳蟹', minLevel: 1, element: 'impact', attackSkill: '簧钳弹击', description: '它把一枚旧缓冲筒当成壳，压实弹簧大钳后，弹出高速直线冲击。', tip: '钳簧收紧时往两侧走，避开正面的弹击。', color: '#ea9870' },
  { id: 'ggbondpig', name: '糖晶蜗牛', title: '蓄晶缓行者', minLevel: 1, element: 'whimsy_burst', attackSkill: '回旋晶屑', description: '棱面糖晶在蜗牛的螺壳上缓慢长大。它甩出弧行晶片，近身时还会震开碎晶。', tip: '留出一段距离，再横移绕过弯来的晶片。', color: '#f08ac9' },
  { id: 'totorospirit', name: '风帆鳐', title: '帷风滑翔鳐', minLevel: 1, element: 'wind_nature', attackSkill: '帆涡风团', description: '青绿帆翼在气潮中起落，鳐鳍合压时会抛出带击退的旋涡风团。', tip: '翼缘泛光时侧移，让带击退的风团从身旁掠过。', color: '#60ddb9' },
  { id: 'sootsprite', name: '砂糖海星', title: '盐湾晶砂海星', minLevel: 1, element: 'whimsy_burst', attackSkill: '砂糖星弹', description: '五瓣蜜色软体在礁边跳跃，把体表结出的细颗粒压成一枚星状投射物。', tip: '横移避开单发星弹，成群时用范围攻击清出通路。', color: '#f4cf86' },
  { id: 'slime', name: '海胆地雷', title: '发条八刺水雷', minLevel: 2, element: 'whimsy_burst', attackSkill: '发条蒸汽尖刺爆', description: '镶嵌蒸汽压力表与黄铜齿轮的琥珀橙八刺机械水雷，近身迸发高压尖刺冲击！', tip: '持续远程火力压制，千万别贴上它的橙光警示尖刺圈。', color: '#ff9642' },
  { id: 'squirturtle', name: '泡泡壶鱼', title: '循环管路鼓腹鱼', minLevel: 2, element: 'water', attackSkill: '双泡水弹', description: '吹胀的圆壶腹带着瓷纹，鱼嘴连续喷出两路水泡，命中会湿身推退。', tip: '认清左右分开的泡弹，从中间或外侧通过。', color: '#53d4ed' },
  { id: 'foxspirit', name: '夜纱蝶', title: '夜航回声蝶', minLevel: 2, element: 'psychic_shadow', attackSkill: '夜翼牵引', description: '深紫月翼裹着细纱，扇出会沿回声微微转向的暗影弹。', tip: '绕大弧线移动，转向弹贴近时用冲刺拉开。', color: '#d4a5ff' },
  { id: 'reindeerdoc', name: '潮汐花螺', title: '水门珊瑚花螺', minLevel: 2, element: 'water', attackSkill: '潮花双泡', description: '陶红锥螺从壳口张开环形珊瑚花，斜向吐出两枚透亮潮泡。', tip: '沿两枚斜射潮泡之间靠近，或绕向外侧。', color: '#ffa387' },
  { id: 'mage', name: '掷弹骨巫', title: '紫袍星咒骨巫', minLevel: 3, element: 'psychic_shadow', attackSkill: '紫电星咒暗影弹', description: '身披星图紫巫袍的骷髅魔导，掌心悬浮紫雷符文魔弹远远抛投造成暗影侵蚀伤害！', tip: '紧盯飞来的紫电符文魔弹，横向走位躲避。', color: '#c864ff' },
  { id: 'charger', name: '火药桶怪', title: '烈焰角魔火药战车', minLevel: 3, element: 'flame', attackSkill: '熔火火药桶冲撞', description: '羊角骷髅盾开道、满载点燃火药桶与喷火排气管怒吼狂飙的重型烈焰战车，冲撞附带爆炎灼烧！', tip: '看到脚下尖刺红圈亮起时立刻向垂直侧面冲刺闪避。', color: '#ff4757' },
  { id: 'monkeyking', name: '引雷铜蜂', title: '高塔导流蜂', minLevel: 3, element: 'thunder', attackSkill: '击地引雷', description: '环腹铜蜂缩翼蓄力，沿轴猛冲，散出近身雷环再射一枚雷弹。', tip: '看到蜂体收翼就侧闪，给冲刺终点的雷环留出距离。', color: '#f4c85d' },
  { id: 'leafninja', name: '旋光纸鸢', title: '折光巡流鸢', minLevel: 3, element: 'ki_beam', attackSkill: '折翼风旋', description: '斜角折纸翼会随侧风合拢，压出直线飞行的高速风旋，命中会推退。', tip: '看见翼尖收拢就斜向离开风旋的直线路径。', color: '#61dbe0' },
  { id: 'sentinel', name: '星铠重盾卫', title: '鎏金塔盾铁卫', minLevel: 4, element: 'impact', attackSkill: '圣十字塔盾震地', description: 'Lv.4 皇家蓝重铠骷髅圣卫，左执鎏金十字巨塔盾减免正面弹幕，右挥钉头重锤顿地震波！', tip: '利用穿透、连锁雷电或绕向侧后破盾，避开金色顿盾震波圈。', color: '#52b8ff' },
  { id: 'superqiang', name: '陨铁拳蟹', title: '深湾陨矿蟹', minLevel: 4, element: 'impact', attackSkill: '陨甲冲撞', description: '宽背岩甲堆着深蓝碎铁，前钳合拢压地后沿目标方向快速冲撞。', tip: '矿钳泛光时向侧翼闪避，等冲撞过去再靠近。', color: '#8796ef' },
  { id: 'charwyvern', name: '熔灯蝠', title: '热隙提炉蝠', minLevel: 5, element: 'flame', attackSkill: '三扇熔火', description: '细骨焰翼带着铜橙灯腹，盘旋时将三枚熔火同时洒向前方，点燃中弹者。', tip: '三枚火弹扇形展开，先看清邻弹间隙再穿过。', color: '#ff965f' },
  { id: 'nofaceghost', name: '暮纱水母', title: '薄暮码头帘灵', minLevel: 5, element: 'psychic_shadow', attackSkill: '薄暮三棱', description: '烟紫薄纱垂过暗银伞缘，蓄势时放慢漂移，向前展开三枚暮色棱刺。', tip: '贴着扇面的斜向间隙穿行，避开三枚棱刺。', color: '#a98df5' },
  { id: 'gengarghost', name: '幽光海葵', title: '裂隙荧触葵', minLevel: 6, element: 'psychic_shadow', attackSkill: '闪隙暗泡', description: '弯曲的亮紫触手包着暗核，距离适合时会侧移换位，再按新角度射出暗泡。', tip: '看到它换位就重看弹道，持续侧向移动。', color: '#c486f9' },
  { id: 'calciferflame', name: '炉心蜗牛', title: '暖轨炉壳蜗牛', minLevel: 6, element: 'flame', attackSkill: '双芯余烬', description: '厚壁橙铜螺壳透出蓝芯炉火，蜗牛折线穿行时向前射出双发余烬。', tip: '避开两颗并行余烬，沿更宽的一侧绕行。', color: '#ffae67' },
  { id: 'wraith', name: '裂空星镰灵', title: '双月折跃镰卫', minLevel: 7, element: 'psychic_shadow', attackSkill: '虚空折跃双镰斩', description: 'Lv.7 悬浮暗紫残雾中的黑袍死神剑灵，双持紫焰巨镰锁定猎物高速空间折跃斩击！', tip: '看到双柄紫焰巨镰亮起蓄力时横向冲刺，保持中距火力压制。', color: '#e854b8' },
  { id: 'saiyangoku', name: '曜金日晷', title: '曦线校时器', minLevel: 7, element: 'ki_beam', attackSkill: '日晷聚光', description: '斜针悬在刻度金盘上，停转时把日光聚成一枚沿直线飞驰的高能光弹。', tip: '刻针亮起时提前向侧方冲刺，避开高速光弹。', color: '#ffd265' },
  { id: 'ultrahero', name: '双棱灯塔', title: '浮廊航标塔', minLevel: 8, element: 'ki_beam', attackSkill: '双棱射束', description: '两根浮动的银蓝棱柱围住中央灯芯，棱顶对齐时折出高速直射光束。', tip: '两束顶灯同时变亮时离开灯塔正前方。', color: '#cdeaff' },
  { id: 'bullking', name: '鼓风鲸', title: '风井导流鲸', minLevel: 9, element: 'wind_nature', attackSkill: '双弧涡刃', description: '宽肩鲸背有隆起的通风井，蓄足气流时射出向两侧拐弯的涡刃。', tip: '涡刃从中线向外转，认清中轴空隙再向前穿过。', color: '#66d9b3' },
  { id: 'prism', name: '棱镜星核兽', title: '浑天三棱晶灵', minLevel: 10, element: 'ki_beam', attackSkill: '浑天三棱翡翠激光', description: 'Lv.10 远古黄金符文三环浑天仪环抱悬浮翡翠晶核，蓄力折射齐射三道贯星翡翠激光！', tip: '趁三环符文轨合拢发光时穿过扇形激光缝隙，集火击碎翡翠晶核。', color: '#5ce8c2' },
  { id: 'baltanclaw', name: '冰钳蟹', title: '浮冰横移蟹', minLevel: 11, element: 'frost', attackSkill: '折跃冰波', description: '平扁冰甲四周伸出蓝白巨钳，横向换位后同时放出两枚冻缓冰波。', tip: '见到旧位置的冰环就保持侧移，从新落点重新判断射线。', color: '#76aff7' },
  { id: 'valkyrie', name: '星焰羽刃姬', title: '炽翼回旋女武神', minLevel: 12, element: 'wind_nature', attackSkill: '四翼炽羽风暴剑波', description: 'Lv.12 展开四片绯金烈羽的玫瑰金铠女武神，凌空双剑挥出左右弧形炽羽风暴刃！', tip: '观察绯金四翼扬起轨迹，切入两道弧形羽刃中轴盲区集火。', color: '#ff68a8' },
  { id: 'psychicmew', name: '镜蝶', title: '测向镜翅蝶', minLevel: 13, element: 'psychic_shadow', attackSkill: '四向镜闪', description: '四片银紫反光翼围着核眼，蓄力完成后一口气从四个斜角放出牵引光片。', tip: '四束光片只走斜角，站到镜蝶的正横向或正纵向。', color: '#cebcff' },
  { id: 'dragonkoron', name: '星轨鳗', title: '轨尺潜航鳗', minLevel: 14, element: 'ki_beam', attackSkill: '星轨三束', description: '分节青绿长身沿潮线游弋，扁头额光在蓄满后射出三枚星轨光矢。', tip: '三枚光矢从扇面分开，避开中路后再斜穿夹角。', color: '#67d9bb' },
  { id: 'colossus', name: '星岩巨像兵', title: '三盾引力铁巨像', minLevel: 15, element: 'impact', attackSkill: '三盾紫晶引力震爆', description: 'Lv.15 蒸汽齿轮黑曜重装机甲巨像，周身悬浮三面紫晶能量护盾并轰出重型引力震地冲击波！', tip: '高频弹幕逐层击碎三面紫晶护盾，切勿在紫晶引力震波圈内久留。', color: '#a68cff' },
  { id: 'leviathan', name: '虚空星鲲灵', title: '暗潮极光游鲲', minLevel: 18, element: 'water', attackSkill: '极光星渊暗潮水涡', description: 'Lv.18 遨游星渊的极光星空巨鲲，双翼胸鳍流转星河，吐出三颗追踪暗潮漩涡水泡造成深海潮汐牵引减速！', tip: '用冲刺或环身星轮引爆追踪暗潮水泡，趁星鲲回旋换向时全力集火。', color: '#38e8ff' },
  { id: 'boss', name: '炸弹骨王', title: '无尽星渊魔王', minLevel: 1, element: 'flame', attackSkill: '星渊魔王劫火弹幕', description: '头戴黄金王冠、执骷髅魔杖与烈焰魔剑的无尽星渊大魔王，周身环绕恶魔火骷髅释放多阶螺旋劫火与四大血脉领域！', tip: '紧盯蓄力红圈与二阶狂暴绝技预警，击破即可赢取真·星神遗物赐福。', color: '#ffbe4d' },
];

const charIds = new Set(CHARACTERS.map((item) => item.id));
const upgradeIds = UPGRADES.map((item) => item.id);
const upgradeIdSet = new Set(upgradeIds);
const achievementIds = new Set(ACHIEVEMENTS.map((item) => item.id));
const metaById = new Map(META_UPGRADES.map((item) => [item.id, item]));
const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const number = (value, fallback = 0, maximum = WALLET_LIMIT, minimum = 0) =>
  typeof value === 'number' && Number.isFinite(value) ? Math.max(minimum, Math.min(maximum, value)) : fallback;
const integer = (value, fallback = 0, maximum = WALLET_LIMIT, minimum = 0) => Math.floor(number(value, fallback, maximum, minimum));
const objectField = (object, key) => isRecord(object) && own(object, key) && isRecord(object[key]) ? object[key] : {};
const arrayField = (object, key) => isRecord(object) && own(object, key) && Array.isArray(object[key]) ? object[key] : [];

export const AUTO_UPGRADE_PRESETS = Object.freeze({
  synergy: Object.freeze({
    id: 'synergy',
    name: '超武共鸣流',
    priority: Object.freeze(['multishot', 'damage', 'orbit', 'lightning', 'haste', 'freeze', 'blast', 'shield', 'crit', 'pierce', 'magnet', 'vitality', 'speed', 'vampirism', 'regen', 'range', 'size', 'luck']),
  }),
  offense: Object.freeze({
    id: 'offense',
    name: '极限输出流',
    priority: Object.freeze(['multishot', 'damage', 'haste', 'crit', 'pierce', 'lightning', 'orbit', 'blast', 'range', 'size', 'freeze', 'magnet', 'speed', 'shield', 'vampirism', 'vitality', 'luck', 'regen']),
  }),
  survival: Object.freeze({
    id: 'survival',
    name: '不死续航流',
    priority: Object.freeze(['shield', 'vitality', 'vampirism', 'regen', 'magnet', 'speed', 'freeze', 'orbit', 'multishot', 'damage', 'haste', 'lightning', 'blast', 'crit', 'pierce', 'luck', 'range', 'size']),
  }),
});

/** 创建互不共享可变数组的默认自动升级策略配置。 */
export function createDefaultAutoUpgrade() {
  return {
    enabled: false,
    preset: 'synergy',
    synergyFirst: true,
    priority: [...AUTO_UPGRADE_PRESETS.synergy.priority],
    excluded: [],
  };
}

/** 校验并清洗自动升级策略，确保 18 项异能拥有完整确定性优先级且排除项不锁死全部选项。 */
export function sanitizeAutoUpgrade(raw) {
  const base = createDefaultAutoUpgrade();
  if (!isRecord(raw)) return base;
  base.enabled = raw.enabled === true;
  base.synergyFirst = typeof raw.synergyFirst === 'boolean' ? raw.synergyFirst : true;
  const presetKey = typeof raw.preset === 'string' && (own(AUTO_UPGRADE_PRESETS, raw.preset) || raw.preset === 'custom')
    ? raw.preset
    : 'synergy';
  base.preset = presetKey;
  const fallbackOrder = own(AUTO_UPGRADE_PRESETS, presetKey)
    ? AUTO_UPGRADE_PRESETS[presetKey].priority
    : AUTO_UPGRADE_PRESETS.synergy.priority;
  const seen = new Set();
  const nextPriority = [];
  for (const id of arrayField(raw, 'priority')) {
    if (typeof id === 'string' && upgradeIdSet.has(id) && !seen.has(id)) {
      seen.add(id);
      nextPriority.push(id);
    }
  }
  for (const id of fallbackOrder) {
    if (!seen.has(id)) {
      seen.add(id);
      nextPriority.push(id);
    }
  }
  for (const id of upgradeIds) {
    if (!seen.has(id)) {
      seen.add(id);
      nextPriority.push(id);
    }
  }
  base.priority = nextPriority;
  const maxExcluded = Math.max(0, upgradeIds.length - 3);
  base.excluded = [...new Set(arrayField(raw, 'excluded').filter((id) => typeof id === 'string' && upgradeIdSet.has(id)))].slice(0, maxExcluded);
  return base;
}

/** 根据玩家设定的超武共鸣开关、双超武合璧互补权重、排除列表与自定义优先级顺序，在三选一候选项中静默选出最优异能。 */
export function pickAutoUpgradeChoice(choices, currentUpgrades = {}, autoConfig = null) {
  if (!Array.isArray(choices)) return null;
  const validChoices = choices.filter((id) => typeof id === 'string' && upgradeIdSet.has(id));
  if (!validChoices.length) return null;
  const cfg = sanitizeAutoUpgrade(autoConfig);
  const excludedSet = new Set(cfg.excluded);
  const pool = validChoices.filter((id) => !excludedSet.has(id));
  const candidates = pool.length > 0 ? pool : validChoices;
  const cur = isRecord(currentUpgrades) ? currentUpgrades : {};

  const evoReady = new Set();
  const evoStarted = new Set();
  if (cfg.synergyFirst) {
    for (const syn of SYNERGIES) {
      const entries = Object.entries(syn.requirements);
      if (entries.every(([k, lvl]) => integer(cur[k], 0, 10) >= lvl)) evoReady.add(syn.evoKey);
      else if (entries.some(([k]) => integer(cur[k], 0, 10) > 0)) evoStarted.add(syn.evoKey);
    }
  }

  let bestId = candidates[0];
  let bestScore = -Infinity;
  for (const id of candidates) {
    let score = 0;
    if (cfg.synergyFirst) {
      const curLvl = integer(cur[id], 0, 10);
      const nextLvl = curLvl + 1;
      for (const syn of SYNERGIES) {
        if (!own(syn.requirements, id)) continue;
        const reqLvl = syn.requirements[id];
        if (curLvl >= reqLvl) continue;
        const partners = Object.entries(syn.requirements).filter(([k]) => k !== id);
        const partnersReady = partners.every(([k, lvl]) => integer(cur[k], 0, 10) >= lvl);
        const partnersStarted = partners.some(([k]) => integer(cur[k], 0, 10) > 0);
        let baseSyn = 280;
        if (partnersReady && nextLvl >= reqLvl) baseSyn = 3000;
        else if (partnersReady || (partnersStarted && nextLvl >= reqLvl)) baseSyn = 1600;
        else if (partnersStarted) baseSyn = 900;

        let duetBonus = 0;
        for (const duet of HYPER_WEAPON_DUETS) {
          if (!duet.pair.includes(syn.evoKey)) continue;
          const otherEvo = duet.pair[0] === syn.evoKey ? duet.pair[1] : duet.pair[0];
          if (evoReady.has(otherEvo)) {
            duetBonus = Math.max(duetBonus, 650);
          } else if (evoStarted.has(otherEvo) && (partnersStarted || curLvl > 0)) {
            duetBonus = Math.max(duetBonus, 180);
          }
        }
        score = Math.max(score, baseSyn + duetBonus);
      }
    }
    const idx = cfg.priority.indexOf(id);
    const rankScore = (upgradeIds.length - (idx >= 0 ? idx : upgradeIds.length)) * 10;
    const total = score + rankScore;
    if (total > bestScore) {
      bestScore = total;
      bestId = id;
    }
  }
  return bestId;
}

/** createDefaultSave：创建并初始化模块实例或结构化数据对象。 */
export function createDefaultSave() {
  return {
    version: 1,
    bones: 0,
    serverGrantedBones: 0,
    selectedCharacter: 'bone',
    unlockedCharacters: ['bone'],
    meta: { damage: 0, vitality: 0, haste: 0, magnet: 0, luck: 0 },
    stats: { runs: 0, kills: 0, bosses: 0, bestScore: 0, bestTime: 0, wins: 0, maxLevel: 1 },
    achievements: [],
    history: [],
    dailyBests: {},
    settings: { sound: true, reducedMotion: false, quality: 'auto', autoUpgrade: createDefaultAutoUpgrade() },
  };
}

/** validDailyKey：封装当前模块的子流程逻辑并维护边界安全。 */
function validDailyKey(key) {
  if (typeof key !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(key)) return false;
  const date = new Date(`${key}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === key;
}

/** sanitizeHistory：封装当前模块的子流程逻辑并维护边界安全。 */
function sanitizeHistory(item) {
  if (!isRecord(item) || !MODES.has(item.mode) || !charIds.has(item.characterId)) return null;
  const timestamp = typeof item.at === 'string' ? new Date(item.at) : null;
  if (!timestamp || !Number.isFinite(timestamp.getTime())) return null;
  return {
    id: typeof item.id === 'string' ? item.id.slice(0, 128) : '',
    at: timestamp.toISOString(), mode: item.mode, characterId: item.characterId,
    time: number(item.time, 0, 86_400), kills: integer(item.kills, 0, 1_000_000),
    level: integer(item.level, 1, 500, 1), score: integer(item.score, 0, 1_000_000_000),
    bosses: integer(item.bosses, 0, 10_000), won: item.won === true,
    seed: integer(item.seed, 0, 0xffffffff), earned: integer(item.earned, 0, 100_000),
  };
}

/** Return a fresh, whitelisted v1 save. Invalid containers/versions throw. */
/** 校验并返回白名单化的《快乐biubiubiu》v1 存档对象；遇到非法结构时抛出异常。 */
export function validateSave(raw) {
  if (!isRecord(raw) || !own(raw, 'version') || raw.version !== 1) {
    throw new Error('这不是可读取的快乐biubiubiu存档，或存档版本暂不支持。');
  }
  const save = createDefaultSave();
  save.bones = integer(own(raw, 'bones') ? raw.bones : 0);
  save.serverGrantedBones = integer(own(raw, 'serverGrantedBones') ? raw.serverGrantedBones : 0);
  if (typeof raw.lastPaymentOrder === 'string' && PAYMENT_ORDER_NO.test(raw.lastPaymentOrder)) {
    save.lastPaymentOrder = raw.lastPaymentOrder;
    save.paymentRevision = integer(raw.paymentRevision);
    save.purchasedBoneCredit = integer(raw.purchasedBoneCredit, 0, Number.MAX_SAFE_INTEGER);
  }
  save.unlockedCharacters = ['bone', ...new Set(arrayField(raw, 'unlockedCharacters').filter((id) => charIds.has(id) && id !== 'bone'))];
  save.selectedCharacter = save.unlockedCharacters.includes(raw.selectedCharacter) ? raw.selectedCharacter : 'bone';
  const meta = objectField(raw, 'meta');
  for (const item of META_UPGRADES) save.meta[item.id] = integer(own(meta, item.id) ? meta[item.id] : 0, 0, item.max);
  const stats = objectField(raw, 'stats');
  const ceilings = { runs: 10_000_000, kills: 1_000_000_000, bosses: 10_000_000, bestScore: 1_000_000_000, bestTime: 86_400, wins: 10_000_000, maxLevel: 500 };
  for (const key of Object.keys(save.stats)) {
    save.stats[key] = integer(own(stats, key) ? stats[key] : save.stats[key], save.stats[key], ceilings[key], key === 'maxLevel' ? 1 : 0);
  }
  save.stats.wins = Math.min(save.stats.wins, save.stats.runs);
  save.achievements = [...new Set(arrayField(raw, 'achievements').filter((id) => achievementIds.has(id)))];
  save.history = arrayField(raw, 'history').slice(0, 20).map(sanitizeHistory).filter(Boolean);
  const daily = objectField(raw, 'dailyBests');
  for (const key of Object.keys(daily).filter(validDailyKey).sort().slice(-30)) {
    const item = daily[key];
    if (!isRecord(item)) continue;
    save.dailyBests[key] = {
      score: integer(item.score, 0, 1_000_000_000), time: number(item.time, 0, 86_400),
      kills: integer(item.kills, 0, 1_000_000), level: integer(item.level, 1, 500, 1),
      seed: integer(item.seed, 0, 0xffffffff),
    };
  }
  const settings = objectField(raw, 'settings');
  save.settings.sound = typeof settings.sound === 'boolean' ? settings.sound : true;
  save.settings.reducedMotion = typeof settings.reducedMotion === 'boolean' ? settings.reducedMotion : false;
  save.settings.quality = ['auto', 'balanced', 'high'].includes(settings.quality) ? settings.quality : 'auto';
  save.settings.autoUpgrade = sanitizeAutoUpgrade(settings.autoUpgrade);
  return save;
}

/** 无损高水位合并两份存档（用于游客本地进度与云端账号首次登录合并，不丢失角色、成就、最高战绩与设置）。 */
export function mergeSaves(primaryRaw, secondaryRaw) {
  const a = isRecord(primaryRaw) ? validateSave({ version: 1, ...primaryRaw }) : createDefaultSave();
  const b = isRecord(secondaryRaw) ? validateSave({ version: 1, ...secondaryRaw }) : createDefaultSave();
  const merged = createDefaultSave();
  const grantA = a.serverGrantedBones || 0;
  const grantB = b.serverGrantedBones || 0;
  merged.serverGrantedBones = Math.max(grantA, grantB);
  const deltaToA = Math.max(0, grantB - grantA);
  const deltaToB = Math.max(0, grantA - grantB);
  merged.bones = Math.min(WALLET_LIMIT, Math.max(a.bones + deltaToA, b.bones + deltaToB));
  if ((b.paymentRevision || 0) >= (a.paymentRevision || 0) && b.lastPaymentOrder) {
    merged.lastPaymentOrder = b.lastPaymentOrder;
    merged.paymentRevision = b.paymentRevision;
    merged.purchasedBoneCredit = Math.max(a.purchasedBoneCredit || 0, b.purchasedBoneCredit || 0);
  } else if (a.lastPaymentOrder) {
    merged.lastPaymentOrder = a.lastPaymentOrder;
    merged.paymentRevision = a.paymentRevision;
    merged.purchasedBoneCredit = Math.max(a.purchasedBoneCredit || 0, b.purchasedBoneCredit || 0);
  }
  merged.unlockedCharacters = ['bone', ...new Set([...a.unlockedCharacters, ...b.unlockedCharacters].filter((id) => id !== 'bone'))];
  merged.selectedCharacter = merged.unlockedCharacters.includes(b.selectedCharacter) && b.selectedCharacter !== 'bone'
    ? b.selectedCharacter
    : (merged.unlockedCharacters.includes(a.selectedCharacter) ? a.selectedCharacter : 'bone');
  for (const item of META_UPGRADES) {
    merged.meta[item.id] = Math.max(a.meta[item.id] || 0, b.meta[item.id] || 0);
  }
  for (const key of Object.keys(merged.stats)) {
    merged.stats[key] = Math.max(a.stats[key] || 0, b.stats[key] || 0);
  }
  merged.stats.wins = Math.min(merged.stats.wins, merged.stats.runs);
  merged.achievements = [...new Set([...a.achievements, ...b.achievements])];

  const seenRuns = new Set();
  const combinedHistory = [];
  for (const entry of [...b.history, ...a.history]) {
    const key = entry.id || `${entry.at}:${entry.mode}:${entry.score}`;
    if (seenRuns.has(key)) continue;
    seenRuns.add(key);
    combinedHistory.push(entry);
  }
  combinedHistory.sort((x, y) => Date.parse(y.at) - Date.parse(x.at));
  merged.history = combinedHistory.slice(0, 20);

  for (const dayKey of [...new Set([...Object.keys(a.dailyBests), ...Object.keys(b.dailyBests)])].sort().slice(-30)) {
    const da = a.dailyBests[dayKey];
    const db = b.dailyBests[dayKey];
    merged.dailyBests[dayKey] = (!da || (db && db.score > da.score)) ? { ...db } : { ...da };
  }
  merged.settings = {
    sound: b.settings.sound,
    reducedMotion: b.settings.reducedMotion,
    autoUpgrade: sanitizeAutoUpgrade(b.settings.autoUpgrade?.enabled || b.settings.autoUpgrade?.preset !== 'synergy'
      ? b.settings.autoUpgrade
      : a.settings.autoUpgrade),
  };
  return validateSave(merged);
}

/** browserStorage：封装当前模块的子流程逻辑并维护边界安全。 */
function browserStorage() {
  try { return globalThis.localStorage || null; } catch { return null; }
}

// 读取游戏进度与独立付款权益合成的骨片余额。
export function loadSave(storage) {
  try {
    const source = storage === undefined ? browserStorage() : storage;
    const text = source?.getItem(SAVE_KEY);
    const raw = text && text.length <= IMPORT_LIMIT ? JSON.parse(text) : null;
    return projectWallet(raw ? validateSave(raw) : createDefaultSave(), raw, source, SURVIVOR_WALLET);
  } catch {
    return createDefaultSave();
  }
}

// 写入本局对骨片的净增减，保留较早或同时交付的付款权益。
export function persistSave(save, storage) {
  try {
    const target = storage === undefined ? browserStorage() : storage;
    if (!target || typeof target.setItem !== 'function') return false;
    const latest = JSON.parse(target.getItem(SAVE_KEY) ?? 'null');
    // 旧进度以正式存档校验后的骨片为起点，空白档从零开始。
    const normalizeLatest = raw => raw === null ? createDefaultSave() : validateSave(raw);
    const next = composeWalletWrite(save, validateSave(save), latest, normalizeLatest, target, SURVIVOR_WALLET);
    target.setItem(SAVE_KEY, JSON.stringify(next));
    rememberWalletWrite(save, next, SURVIVOR_WALLET);
    return true;
  } catch {
    return false;
  }
}

/** metaCost：封装当前模块的子流程逻辑并维护边界安全。 */
export function metaCost(id, level) {
  const item = metaById.get(id);
  if (!item) return Infinity;
  const current = integer(level, 0, item.max);
  if (current >= item.max) return Infinity;
  return Math.ceil(item.baseCost * (1.65 ** current) / 5) * 5;
}

/** buyMeta：封装当前模块的子流程逻辑并维护边界安全。 */
export function buyMeta(save, id) {
  const item = metaById.get(id);
  if (!item || !save || !isRecord(save.meta)) return { ok: false, reason: '找不到这项强化。' };
  const level = integer(save.meta[id], 0, item.max);
  if (level >= item.max) return { ok: false, reason: '这项强化已经满级。' };
  const cost = metaCost(id, level);
  if (!Number.isFinite(save.bones) || save.bones < cost) return { ok: false, reason: `还需要 ${Math.max(0, cost - integer(save.bones))} 骨片。` };
  save.bones = integer(save.bones) - cost;
  save.meta[id] = level + 1;
  return { ok: true, cost, level: level + 1 };
}

/** achievementReached：封装当前模块的子流程逻辑并维护边界安全。 */
function achievementReached(save, id) {
  const s = save.stats;
  switch (id) {
    case 'first_run': return s.runs >= 1;
    case 'kill100': return s.kills >= 100;
    case 'kill1000': return s.kills >= 1000;
    case 'boss1': return s.bosses >= 1;
    case 'level10': return s.maxLevel >= 10;
    case 'survive180': return s.bestTime >= 180;
    case 'win': return s.wins >= 1;
    case 'allheroes': return CHARACTERS.every((hero) => save.unlockedCharacters.includes(hero.id));
    default: return false;
  }
}

/** awardAchievements：封装当前模块的子流程逻辑并维护边界安全。 */
function awardAchievements(save) {
  const unlocked = ACHIEVEMENTS.filter((item) => !save.achievements.includes(item.id) && achievementReached(save, item.id));
  const earned = unlocked.reduce((total, item) => total + item.reward, 0);
  save.achievements.push(...unlocked.map((item) => item.id));
  save.bones = Math.min(WALLET_LIMIT, save.bones + earned);
  return { earned, unlockedAchievements: unlocked.map((item) => item.id) };
}

/** unlockCharacter：记录玩家交互事件并幂等推进存档进度状态。 */
export function unlockCharacter(save, id) {
  const hero = CHARACTERS.find((item) => item.id === id);
  if (!hero || !save || !Array.isArray(save.unlockedCharacters)) return { ok: false, reason: '还没有发现这位伙伴。' };
  if (save.unlockedCharacters.includes(id)) return { ok: false, reason: '这位伙伴已经加入队伍。' };
  if (!Number.isFinite(save.bones) || save.bones < hero.unlockCost) return { ok: false, reason: `还需要 ${Math.max(0, hero.unlockCost - integer(save.bones))} 骨片。` };
  save.bones = integer(save.bones) - hero.unlockCost;
  save.unlockedCharacters.push(id);
  return { ok: true, cost: hero.unlockCost, ...awardAchievements(save) };
}

/** getDailyKey：根据查询条件与状态安全解析并返回目标数据。 */
export function getDailyKey(date = new Date()) {
  const value = date instanceof Date ? date : new Date(date);
  if (!Number.isFinite(value.getTime())) throw new Error('每日挑战日期无效。');
  return value.toISOString().slice(0, 10);
}

/** getDailySeed：根据查询条件与状态安全解析并返回目标数据。 */
export function getDailySeed(date = new Date()) {
  const text = `tougaigu:daily:v1:${getDailyKey(date)}`;
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
  return hash >>> 0;
}

/** recordRun：记录玩家交互事件并幂等推进存档进度状态。 */
export function recordRun(save, result) {
  if (!isRecord(result) || !MODES.has(result.mode) || !charIds.has(result.characterId)) {
    return { earned: 0, unlockedAchievements: [], qualified: false, reason: '本局数据无效。' };
  }
  const suppliedId = typeof result.runId === 'string' ? result.runId.slice(0, 128) : typeof result.id === 'string' ? result.id.slice(0, 128) : '';
  if (suppliedId && save.history.some((run) => run.id === suppliedId)) {
    return { earned: 0, unlockedAchievements: [], qualified: false, reason: '本局已经结算。' };
  }
  const time = number(result.time, 0, 86_400);
  const kills = integer(result.kills, 0, 1_000_000);
  const bosses = integer(result.bosses, 0, 10_000);
  const level = integer(result.level, 1, 500, 1);
  const score = integer(result.score, 0, 1_000_000_000);
  const seed = integer(result.seed, 0, 0xffffffff);
  const won = result.won === true && result.mode !== 'endless' && time >= 300 && bosses >= 1;
  const qualified = time >= 15;
  const now = new Date();
  let earned = 0;
  let unlockedAchievements = [];
  if (qualified) {
    const bonusBones = result.mode === 'daily' ? 0 : integer(result.bonusBones, 0, 2000);
    const reward = Math.min(10_000, Math.floor(time / 4) + Math.floor(kills / 6) + bosses * 30 + (won ? 100 : 0) + bonusBones);
    const previousWallet = save.bones;
    save.bones = Math.min(WALLET_LIMIT, save.bones + reward);
    earned = save.bones - previousWallet;
    save.stats.runs = Math.min(10_000_000, save.stats.runs + 1);
    save.stats.kills = Math.min(1_000_000_000, save.stats.kills + kills);
    save.stats.bosses = Math.min(10_000_000, save.stats.bosses + bosses);
    save.stats.bestScore = Math.max(save.stats.bestScore, score);
    save.stats.bestTime = Math.max(save.stats.bestTime, time);
    save.stats.maxLevel = Math.max(save.stats.maxLevel, level);
    if (won) save.stats.wins = Math.min(10_000_000, save.stats.wins + 1);
    const beforeAchievementWallet = save.bones;
    const awarded = awardAchievements(save);
    earned += save.bones - beforeAchievementWallet;
    unlockedAchievements = awarded.unlockedAchievements;
    if (result.mode === 'daily') {
      const day = validDailyKey(result.dailyKey) ? result.dailyKey : getDailyKey(now);
      const previous = save.dailyBests[day];
      if (!previous || score > previous.score || (score === previous.score && time > previous.time)) {
        save.dailyBests[day] = { score, time, kills, level, seed };
      }
      const keep = new Set(Object.keys(save.dailyBests).filter(validDailyKey).sort().slice(-30));
      for (const key of Object.keys(save.dailyBests)) if (!keep.has(key)) delete save.dailyBests[key];
    }
  }
  save.history.unshift({
    id: suppliedId, at: now.toISOString(), mode: result.mode, characterId: result.characterId,
    time, kills, level, score, bosses, won, seed, earned,
  });
  save.history.length = Math.min(save.history.length, 20);
  return { earned, unlockedAchievements, qualified, reason: qualified ? undefined : '坚持满 15 秒即可获得本局成长奖励。' };
}

/** exportSave：校验并持久化当前进度数据到本地存储或导出结构。 */
export function exportSave(save) {
  return JSON.stringify(validateSave(save), null, 2);
}

/** importSave：封装当前模块的子流程逻辑并维护边界安全。 */
export function importSave(text) {
  if (typeof text !== 'string' || text.length > IMPORT_LIMIT) throw new Error('存档文件过大或格式不正确。');
  let parsed;
  try { parsed = JSON.parse(text); } catch { throw new Error('无法读取这个文件，请选择之前导出的 JSON 存档。'); }
  return validateSave(parsed);
}

export const HERO_QUOTES = Object.freeze({
  bone: Object.freeze({
    role: '星盘守夜人 · 第拾号骨冠骑士',
    motto: '“王冠歪一点没关系，只要骨头还硬着，今晚就没有一颗流星会掉进黑暗里！”',
    dawnLine: '骨冠萌主扶正了发亮的金色小皇冠：天亮啦，九喵，我们把整片星盘都守住了！',
    retryLine: '骨冠萌主拍了拍披风上的星尘：散架只是中场休息，下一局一定敲翻那座炸弹骨王！',
  }),
  witch: Object.freeze({
    role: '星云司辰 · 极光魔导学徒',
    motto: '“魔导书第柒页写着：当孤星害怕黑夜时，就替它连成一整条银河吧。”',
    dawnLine: '星芒小巫合上悬浮的星光魔导书：晨星已经升起，今夜收集的星火足够照亮归途了。',
    retryLine: '星芒小巫轻轻转动法杖上的月牙：星轨只差半圈就对齐了，再试一次吧。',
  }),
  rogue: Object.freeze({
    role: '彗尾信使 · 黎明邮局星际快件员',
    motto: '“只要跑得比引信火花更快，就没有送不到的破晓加急信！”',
    dawnLine: '夜影萌兔抖了抖飞翼脚环上的晨露：准点抵达破晓！这封星海来信一秒都没晚点。',
    retryLine: '夜影萌兔系紧了脚踝上的疾风羽翼：刚刚只是热身冲刺，下一趟直接穿云破雾！',
  }),
  paladin: Object.freeze({
    role: '圣殿铁卫 · 誓约金盾骑士',
    motto: '“圣盾立于身前，重锤镇守长夜——任何火药风暴都休想越过雷池半步！”',
    dawnLine: '圣铠骨骑将太阳鸢盾顿入石庭：破晓钟声已响，今夜防线固若金汤！',
    retryLine: '圣铠骨骑拂去金甲上的硝烟：护盾尚有余温，重整战锤再冲一次！',
  }),
  corsair: Object.freeze({
    role: '星海霸主 · 狂鲨号皇家舰长',
    motto: '“双铳上膛，舰炮齐鸣！这片星海的每一枚金币和晨光都归本船长接管！”',
    dawnLine: '狂鲨船长潇洒压低金边三角帽：满载骨片与晨光返航，这趟远征大获全胜！',
    retryLine: '狂鲨船长吹散双铳枪口的青烟：不过是一场逆风浪，校准炮位再来一局！',
  }),
  archon: Object.freeze({
    role: '九霄灵骨 · 雷霆司命天尊',
    motto: '“八鼓齐震，万雷听令——黑夜越沉，九霄雷光便越是耀眼！”',
    dawnLine: '雷霆天尊收起背后轰鸣的八阵雷鼓：云开雾散，万道雷光已为黎明开道！',
    retryLine: '雷霆天尊指尖跃动金色电弧：雷云正在重新积蓄，下一击定叫暗潮灰飞烟灭！',
  }),
  seraph: Object.freeze({
    role: '六翼圣骸 · 炽天日冕星皇',
    motto: '“六翼所覆皆为净土，圣火长明之处，永夜亦将化作拂晓！”',
    dawnLine: '炽翼星皇舒展六片流金羽翼：晨曦与圣火交相辉映，整座圣域已迎来新生！',
    retryLine: '炽翼星皇头顶三重光轮再度亮起：圣焰永不熄灭，展开羽翼再赴天穹！',
  }),
  sovereign: Object.freeze({
    role: '万象龙骸 · 银河至尊星帝',
    motto: '“双龙巡天，万星朝宗——朕所在之处，便是照彻诸天的破晓帝座！”',
    dawnLine: '银河星帝双肩龙炮昂首长吟：万象归序，诸天星域尽沐破晓金辉！',
    retryLine: '银河星帝轻叩龙首帝杖：星轨重列，双龙浮游炮已再度充能完毕！',
  }),
  xiyin: Object.freeze({
    role: '蔚海雪鲸神姬 · 九喵冬装领航女仆',
    motto: '“雪花绒帽戴稳啦，小蓝鲸尾拍一拍浪花，再汹涌的跨次元怪潮都会乖乖化作冰晶星砂！”',
    dawnLine: '冬鲸娘·汐音轻抚围裙上的小蓝鲸刺绣微笑致意：沧海潮平，破晓的第一缕暖阳已经洒在海面啦！',
    retryLine: '冬鲸娘·汐音扶正头顶晃动的呆毛与绒球睡帽：潮汐正在重新涨起，下一浪一定把它们全部冲走！',
  }),
  linxue: Object.freeze({
    role: '霜林冰角仙姬 · 极光森灵守护者',
    motto: '“冰晶鹿角映着极光，薄荷风雪吹过之处，迷路的星辰都会找到回家的林径。”',
    dawnLine: '灵鹿姬·凛雪头顶冰角折射出清澈晨辉：霜林初晴，漫天晨露都在为你奏响凯旋风铃！',
    retryLine: '灵鹿姬·凛雪轻理胸前红丝绒雪花领结：森灵护盾已经重聚，深呼吸再踏雪出击吧！',
  }),
  miaoxing: Object.freeze({
    role: '九喵异瞳星神 · 虹彩星愿化身',
    motto: '“左眼藏着玫瑰星云，右眼盛着破晓金阳——喵呜！今晚整片银河都是本喵的游乐场！”',
    dawnLine: '灵猫娘·喵星开心地晃着紫粉渐变大猫尾：喵哈哈！虹星满载大获全胜，快把金星都收进小礼袋！',
    retryLine: '灵猫娘·喵星拍了拍头顶迷你冬青圣诞帽：本喵的九条星命才热身呢，下一局用异瞳神雷轰翻全场！',
  }),
  yaohua: Object.freeze({
    role: '炽阳丝绒女帝 · 破晓金葵主宰',
    motto: '“金葵向阳而生，酒红丝绒所至皆为盛夏暖昼——任何永夜寒潮都休想令群星黯淡半分！”',
    dawnLine: '金葵姬·曜华撩起如瀑流金橙发优雅颔首：炽阳升座，万千金葵已在破晓星盘尽数盛放！',
    retryLine: '金葵姬·曜华轻抚鬓边金葵黑缎流苏：日冕炉火愈燃愈炽，下一轮齐射定叫群魔俯首！',
  }),
});

export const STAR_CHRONICLES = Object.freeze([
  Object.freeze({
    id: 'first_awakening',
    chapter: '纪事 · 壹',
    title: '永夜星盘与未寄出的梦',
    unlockHint: '初始解锁',
    check: () => true,
    body: '每当《黎明邮局》的夜班邮差合上眼皮，那些没来得及在天亮前投递的勇敢念头，就会升上高空化作无边无际的永夜星盘。小骨与伙伴们守在这里，不让焦躁的嘀嗒炸弹惊扰任何一封正在赶路的信。',
  }),
  Object.freeze({
    id: 'meteor_whisper',
    chapter: '纪事 · 贰',
    title: '九喵星航员的巡航日志',
    unlockHint: '完成 1 次星海出击',
    check: (s) => (s?.stats?.runs || 0) >= 1,
    body: '戴着虹彩宇航头盔的九喵原本是苔灯站台值夜班的小橘白猫。自从背上双喷口小星盘，它就负责在流星礼匣坠落时第一时间摇铃提醒，替每一次闪避鼓掌。',
  }),
  Object.freeze({
    id: 'shrine_resonance',
    chapter: '纪事 · 叁',
    title: '三座星界圣坛的回音',
    unlockHint: '累计击败 100 名敌人或单局升至 Lv.6',
    check: (s) => (s?.stats?.kills || 0) >= 100 || (s?.stats?.maxLevel || 0) >= 6,
    body: '漂浮在深空里的星怒、星泉与聚星圣坛，其实是旧日观星师留下的共鸣灯座。当方尖碑与水晶尖塔亮起同心波纹时，连远方的脉冲星灯塔都会替旅人校准航向。',
  }),
  Object.freeze({
    id: 'overlord_crown',
    chapter: '纪事 · 肆',
    title: '炸弹骨王的停摆怀表',
    unlockHint: '累计击败 1 名星海首领',
    check: (s) => (s?.stats?.bosses || 0) >= 1,
    body: '盘踞星盘深处的炸弹骨王并非天生暴躁——它的王冠里卡着一枚不肯走到天亮的旧发条。每次击败它，散落的金色骨片都会化作骨骼工坊里温暖而坚定的底气。',
  }),
  Object.freeze({
    id: 'trinity_pact',
    chapter: '纪事 · 伍',
    title: '骨冠、星巫与夜兔的三重星约',
    unlockHint: '唤醒至少 2 位星海同伴',
    check: (s) => (s?.unlockedCharacters?.length || 0) >= 2,
    body: '骨冠萌主守住阵脚，星芒小巫点亮星轨，夜影萌兔掠过彗尾。三位性格迥异的小家伙在猎户旋臂下击掌约定：不管黑夜派出多少波风暴，总有人替黎明把门留着。',
  }),
  Object.freeze({
    id: 'dawn_post_horizon',
    chapter: '纪事 · 陆',
    title: '破晓地平线 · 给明天的回信',
    unlockHint: '坚持满 3 分钟或达成 1 次破晓通关',
    check: (s) => (s?.stats?.wins || 0) >= 1 || (s?.stats?.bestTime || 0) >= 180,
    body: '当第五分钟的第一缕晨光穿透沃尔夫-拉叶星云泡，星盘尽头会隐约传来黎明邮局铜顶的白鸽振翅声。原来你在星海里多撑住的每一秒，都化作了阿拾与拾光脚下稳稳发亮的星桥。',
  }),
]);

export const CHRONICLE_EPILOGUE_SEALS = Object.freeze({
  first_awakening: '纪事回响：永夜星盘从不吞没微光，它只是把每一封未寄出的心愿托举到更高的天穹。',
  meteor_whisper: '纪事回响：九喵头盔里折射的每一道虹彩，都是苔灯站台写给深空航路的平安附言。',
  shrine_resonance: '纪事回响：当三座星界圣坛同频轻鸣，失散在旋臂暗流里的勇气便有了重逢的坐标。',
  overlord_crown: '纪事回响：停摆的旧怀表终会在黎明前松开齿轮，把紧绷的长夜归还给温柔的晨风。',
  trinity_pact: '纪事回响：王冠守望、星轨引路、疾风送信——三重星约亮起之处，黑夜便不再漫长。',
  dawn_post_horizon: '纪事回响：星海尽头与黎明邮局原是同一扇门的两面，推开门就是你亲手迎来的明天。',
});

export const CHRONICLE_POSTBOX_LETTERS = Object.freeze({
  first_awakening: '邮局附信 · 拾光：「阿拾在苔灯站台替你点亮了一盏热茶灯，只要星盘上的金星还在闪烁，我们就一直能收到你的平安讯号。」',
  meteor_whisper: '邮局附信 · 苔球猫与九喵：「喵呜！九喵把你在流星礼匣里拆出的彩带寄回花房啦，连破晓之花的花瓣都沾上了星云糖霜。」',
  shrine_resonance: '邮局附信 · 剧团借月人：「星界圣坛升起光柱的时候，露天剧场的借月铜镜也映出了同一道极光——原来你就是今夜最耀眼的领衔主角。」',
  overlord_crown: '邮局附信 · 钟表匠归先生：「你击碎骨王冠冕震落的那枚旧齿轮，正好补齐了钟楼停摆怀表的最后一拍，长夜终于开始向清晨走动了。」',
  trinity_pact: '邮局附信 · 蓝页馆长：「我在鲸落书库新添了一卷《三重星约录》，把小骨、星巫与夜兔并肩守夜的足迹装订在最明亮的星图页。」',
  dawn_post_horizon: '邮局附信 · 小满：「黎明邮局的铜顶白鸽已经衔起那枚手绘太阳邮票，等你跨过破晓地平线，我们就把明天的第一封信交到你手心。」',
});

/** getUnlockedChronicles：根据查询条件与状态安全解析并返回目标数据。 */
export function getUnlockedChronicles(save) {
  return STAR_CHRONICLES.map(entry => ({
    id: entry.id,
    chapter: entry.chapter,
    title: entry.title,
    unlockHint: entry.unlockHint,
    unlocked: Boolean(entry.check(save)),
    body: entry.body,
    seal: CHRONICLE_EPILOGUE_SEALS[entry.id] || '',
    postscript: CHRONICLE_POSTBOX_LETTERS[entry.id] || '',
  }));
}

export const WAVE_TITLES = Object.freeze([
  '星盘初醒',
  '碎石星带躁动',
  '猎户旋臂起风',
  '脉冲灯塔低鸣',
  '彗尾流火漫天',
  '星渊暗潮涌动',
  '超新星余烬翻涌',
  '双星引力交叠',
  '永夜风暴合围',
  '破晓前最深黑夜',
]);

const INFINITE_WAVE_EPOCHS = Object.freeze([
  '破晓彼岸新篇',
  '银心裂隙远征',
  '超新星冕狂潮',
  '万象神域巡天',
  '星渊煌龙苏醒',
  '永恒黎明圣歌',
]);
const INFINITE_WAVE_PHENOMENA = Object.freeze([
  '极光跃迁门开启',
  '重盾星卫列阵',
  '双月星镰掠影',
  '浑天棱镜齐鸣',
  '王冠精英巡猎',
  '星陨圣匣降临',
  '双螺旋星岚翻涌',
  '诸天星轨共鸣',
]);

/** getWaveAnnouncement：解析无限波次标题，前 10 波呈现破晓序章，第 11 波起持续演化无尽深空新纪元。 */
export function getWaveAnnouncement(wave) {
  const w = Math.max(1, Math.floor(Number(wave) || 1));
  if (w <= WAVE_TITLES.length) {
    return `第 ${w} 波 · ${WAVE_TITLES[w - 1]}`;
  }
  const over = w - WAVE_TITLES.length - 1;
  const epoch = INFINITE_WAVE_EPOCHS[Math.floor(over / 3) % INFINITE_WAVE_EPOCHS.length];
  const phenom = INFINITE_WAVE_PHENOMENA[over % INFINITE_WAVE_PHENOMENA.length];
  return `第 ${w} 波 · ${epoch}：${phenom}`;
}

export const SYNERGY_LORE = Object.freeze({
  'soul-ring': '星海铭文：“把孤单转成星环，靠近黑夜的人就不会被黑夜吞没。”',
  thunder: '星海铭文：“脉冲星每一次闪烁，都是守夜人替黎明敲响的节拍。”',
  'bone-storm': '星海铭文：“哪怕只剩一把旧骨棒，只要肯迎风挥出，也能吹散漫天阴霾。”',
  'frost-nova': '星海铭文：“把最冷的寒夜凝成冰晶花瓣，绽放时便是照亮星渊的超新星。”',
  'star-lance': '星海铭文：“当锋芒与信念对准同一颗启明星，一枪便能洞穿重重永夜。”',
  'solar-aegis': '星海铭文：“真正的坚盾从不只是退守，而是替身后万家灯火荡开整片风浪。”',
  'crimson-lotus': '星海铭文：“在暗潮中心盛放的红莲，每一瓣都燃着不肯熄灭的生命余温。”',
  'galaxy-vortex': '星海铭文：“将辽阔射程折成微型星璇，连最狂躁的怪潮也会被温柔揽入引力掌心。”',
});

export const ENEMY_LORE = Object.freeze({
  ghost: '星渊生态：原本是迷失在陨石带的旧信封守卫，听见星火声就会好奇地成群咔哒追来。',
  bat: '星渊生态：由夜间焦躁的倒计时凝成的插翅小圆弹，引信冒火花只是因为它太着急赶路。',
  slime: '星渊生态：漂流在彗尾尘埃里的警示浮标水雷，一受惊吓就会原地蹦跳亮起红黄尖刺。',
  mage: '星渊生态：自封为星盘烟花师的尖帽骨巫，总爱把点燃的圆炸弹当成礼花往外抛。',
  charger: '星渊生态：装满暴脾气星尘的红黄火药桶战车，冲锋前脚下必定先亮起一圈红光打招呼。',
  sentinel: '星渊生态：驻守高阶星域的鎏金塔盾重卫，巨盾镶嵌脉冲星核，顿盾蓄力时会震开一圈金色星环。',
  wraith: '星渊生态：游弋于暗分子云与深空裂隙的双镰剑灵，擅长化作紫晶残影折跃突袭粗心的旅人。',
  prism: '星渊生态：远古观星台遗落的浑天三棱星核兽，三道黄铜赤道环高速旋转并折射三角星芒弹幕。',
  valkyrie: '星渊生态：浴超新星余烬而生的鎏金羽刃女武神，每次振翼都会洒下两道绚丽而危险的回旋炽羽刃。',
  colossus: '星渊生态：由昴宿寒晶与远古陨铁锻造的发条巨像，三枚环身星岩盾片如同移动的深空堡垒。',
  leviathan: '星渊生态：在马头暗云潮汐间自在巡游的极光星鲲，摆尾之间便会吐出晶莹闪烁的暗潮引力星泡。',
  pikamouse: '星渊生态：以旧航标漏出的静电为食，常成群在接驳桥下补电。',
  snowking: '星渊生态：栖在冷库外壁的负温潮层，伞下那颗霜珠会记下货轨的颤动。',
  tmallcat: '星渊生态：夜印铺关灯后，它会钻进滚筒清走干掉的墨粉，翼面因此积有几层旧航图。',
  jddog: '星渊生态：成双停在空置的信号槽，会把旧调度哨声一站站送过断掉的轨道。',
  squirturtle: '星渊生态：随循环水管迁徙，常把吃剩的矿釉沉在腹皮上，留下水位刻线。',
  foxspirit: '星渊生态：尾随无灯货艇的音波飞行，翅缘能截下一段段回声并短暂保存。',
  monkeyking: '星渊生态：以避雷塔导流槽为巢，蜂针预先吸收溢出电量，护巢时一次释放。',
  leafninja: '星渊生态：常在高处的轨索间试探哪股风更稳，翼面折痕会积累不同的夜光尘。',
  charwyvern: '星渊生态：依附废炉下的暖气流，翅脉自带一道耐热琥珀层，足以飞过排风道。',
  gengarghost: '星渊生态：常在积水的气闸附近扎根，受惊便收紧触手，沿相邻阴影迅速换一个落脚点。',
  bullking: '星渊生态：把冬季回流的湿风吞入腹中，再用背上的风井送回风力站。',
  psychicmew: '星渊生态：挂在观测镜背面觅食，鳞膜擅长复刻从不同象限照入的光线。',
  strawpirate: '星渊生态：沿回收栈捡废钢簧，壳口朝上睡觉，以免夜潮里积进太多砂子。',
  reindeerdoc: '星渊生态：伏在花池水门记录涨落，水质稳定时珊瑚花才敢展开。',
  ggbondpig: '星渊生态：在补给仓凉架上舔星蜜，饱食后把多余糖分沉进螺壳，凝成芬芳的粗晶。',
  superqiang: '星渊生态：只在含磁陨铁坡上脱壳，丢弃旧钳时常会带走一丛矿石屑。',
  totorospirit: '星渊生态：绒帷带的岩缝是它的育幼场，成鳐用鳍面感知来自不同泊位的气压。',
  sootsprite: '星渊生态：小群跟着潮线轮流翻起石屑，五瓣角端常粘着不同颜色的晶砂。',
  nofaceghost: '星渊生态：每晚随暮潮上浮，透明伞边会在停泊灯的反射里织起半张帘。',
  calciferflame: '星渊生态：冬季贴在排暖轨上蓄热，冷下来就沿温差折返，壳内炉窗始终朝亮处。',
  saiyangoku: '星渊生态：会在岸壁投下不断移动的针影，守夜人以前借其中最长的一道校准换班差。',
  dragonkoron: '星渊生态：以冷却轨缝里的电藻为食，体侧每一道白色游线都能从迷雾里辨认近旁岔道。',
  ultrahero: '星渊生态：来自失去地基的流动栈道，分开的两根棱柱用同一颗潮汐核维持浮力。',
  baltanclaw: '星渊生态：生活在薄冰与开水交界处，脱壳后用带倒角的钳尖把断冰压成两边。',
  boss: '三阶王座档案：自「提灯守墓人」「腐败骑士」「永夜骨王」一路蜕变至无尽星章「星渊煌龙骨帝」与「破晓神罚天尊」，每击破一尊皆会开启新星章并赐下星界圣物。',
});

export const UPGRADE_WHISPERS = Object.freeze({
  damage: '星火淬炼骨锋，让每一击都更有分量。',
  haste: '把发条拧紧半圈，星光比黑夜更快出手。',
  speed: '踩着彗尾滑行，风追不上轻盈的脚步。',
  vitality: '多添一截暖骨，长夜再冷也站得稳。',
  regen: '星露悄然渗进骨缝，呼吸间慢慢回暖。',
  magnet: '向深空张开引力怀抱，散落的金星都会归来。',
  multishot: '一念化作群星齐发，替前方铺开扇形光路。',
  pierce: '锋芒穿透重重迷雾，直抵后排隐患。',
  crit: '在星轨交汇的一瞬，敲出最耀眼的火花。',
  orbit: '唤醒忠诚的小星灵，在身畔织起旋转防线。',
  lightning: '借脉冲星的电弧，在怪群间跳跃传讯。',
  blast: '让退场的黑影化作礼花，替你震退四周追兵。',
  freeze: '吹一缕极夜寒风，让躁动的引信放慢脚步。',
  vampirism: '从击碎的暗影里拾回微光，以战养骨。',
  shield: '凝结薄如蝉翼的星辉穹顶，替你挡下致命一击。',
  luck: '被流星眷顾的旅人，总能遇见更丰盛的馈赠。',
  range: '把星光投向更远的暗处，未雨绸缪。',
  size: '灌注满溢的星尘，化作浩荡飞驰的巨型光弹。',
});

/** getUpgradeSynergyHint：根据查询条件与状态安全解析并返回目标数据。 */
export function getUpgradeSynergyHint(upgradeId, currentUpgrades = {}) {
  for (const syn of SYNERGIES) {
    if (!Object.prototype.hasOwnProperty.call(syn.requirements, upgradeId)) continue;
    const allMetAlready = Object.entries(syn.requirements).every(([reqId, reqLv]) => (currentUpgrades[reqId] || 0) >= reqLv);
    if (allMetAlready) continue;
    const nextLevels = { ...currentUpgrades, [upgradeId]: (currentUpgrades[upgradeId] || 0) + 1 };
    const readyOnPick = Object.entries(syn.requirements).every(([reqId, reqLv]) => (nextLevels[reqId] || 0) >= reqLv);
    if (readyOnPick) {
      return { ready: true, text: `ϟ 选此项立即觉醒「${syn.name}」` };
    }
    const partnerEntry = Object.entries(syn.requirements).find(([reqId]) => reqId !== upgradeId);
    const partnerName = partnerEntry ? UPGRADES.find(u => u.id === partnerEntry[0])?.name : '';
    return {
      ready: false,
      text: partnerName ? `✦ 可与「${partnerName}」共鸣进化「${syn.name}」` : `✦ 神装「${syn.name}」核心组件`,
    };
  }
  return null;
}

export const META_LORE = Object.freeze({
  damage: '工坊匠语：用陨星余温反复锻打骨纹，出击自带三分破夜锐气。',
  vitality: '工坊匠语：取千年星珊瑚镶入胸骨，风浪再急也能稳稳站住。',
  haste: '工坊匠语：给每处关节滴入流光星油，抬手间快如流星掠影。',
  magnet: '工坊匠语：将微缩脉冲核嵌进掌心，散落四方的星火皆向你靠拢。',
  luck: '工坊匠语：挂上九喵亲手系好的祈愿金铃，转角常遇流星馈赠。',
});

export const DAILY_STAR_ALMANAC = Object.freeze([
  Object.freeze({ omen: '猎户顺风 · 宜轻装绕星', constellation: '值守星官：猎户座', motto: '星盘东南微风渐起，借冲刺拉出弧线，金星自会连成坦途。' }),
  Object.freeze({ omen: '天鹅流萤 · 宜聚火破阵', constellation: '值守星官：天鹅座', motto: '双星引力今日交汇，早早点亮环绕与穿透，怪潮再密亦有归路。' }),
  Object.freeze({ omen: '昴宿清辉 · 宜寻访圣坛', constellation: '值守星官：仙后座', motto: '蓝宝石星雾澄澈如镜，留意降临的星界圣坛，十秒狂飙可定乾坤。' }),
  Object.freeze({ omen: '琴座弦鸣 · 宜电弧连星', constellation: '值守星官：天琴座', motto: '脉冲灯塔节拍清亮，连锁闪电与攻速今日尤为合拍。' }),
  Object.freeze({ omen: '北冕凝霜 · 宜寒星止步', constellation: '值守星官：北冕座', motto: '极夜寒流掠过外环，给飞弹染上霜色，躁动的火药桶便追不上你。' }),
  Object.freeze({ omen: '船帆远影 · 宜稳扎待晓', constellation: '值守星官：南十字座', motto: '长夜虽深但星桥稳固，收好每一枚甜心与礼匣，第五分钟必见晨光。' }),
  Object.freeze({ omen: '双子映月 · 宜重拳开路', constellation: '值守星官：双子座', motto: '流星群今日格外活跃，多重飞弹配会心火花，可一举敲开重围。' }),
]);

/** getDailyAlmanac：根据查询条件与状态安全解析并返回目标数据。 */
export function getDailyAlmanac(dailyKey = getDailyKey()) {
  const seed = getDailySeed(new Date(`${validDailyKey(dailyKey) ? dailyKey : getDailyKey()}T00:00:00.000Z`));
  const entry = DAILY_STAR_ALMANAC[Math.abs(seed) % DAILY_STAR_ALMANAC.length];
  return {
    dailyKey: validDailyKey(dailyKey) ? dailyKey : getDailyKey(),
    omen: entry.omen,
    constellation: entry.constellation,
    motto: entry.motto,
  };
}

export const ACHIEVEMENT_EPIGRAPHS = Object.freeze({
  first_run: '星盘铭记：勇敢迈出第一步的人，连散落的骨片都会替他鼓掌。',
  kill100: '星盘铭记：扫净百颗躁动火星，今夜的流星邮路终于畅通无阻。',
  kill1000: '星盘铭记：千重暗潮皆成往事，你的名字已写进猎户旋臂的守夜歌谣。',
  boss1: '星盘铭记：再庞大的停摆王冠，也挡不住一颗执意走向黎明的心。',
  level10: '星盘铭记：十重星光淬骨成章，连深空脉冲星都在与你同频呼吸。',
  survive180: '星盘铭记：三分钟的漫长黑夜已经熬过大半，天边隐约浮现晨星。',
  win: '星盘铭记：第一缕破晓金光穿过星海，黎明邮局的白鸽正为你振翅庆贺！',
  allheroes: '星盘铭记：骨冠、星巫与夜兔终于重逢，往后的长夜再也不必独自守望。',
});

/** buildRunStorySummary：根据本局推进的无限星章、波次、首领讨伐数与超武共鸣生成叙事战记摘要。 */
export function buildRunStorySummary(result = {}, characterId = 'bone') {
  const hero = CHARACTERS.find(c => c.id === characterId) || CHARACTERS[0];
  const sec = Math.max(0, Math.floor(Number(result.time) || 0));
  const wave = 1 + Math.floor(sec / 30);
  const chapter = Math.max(1, Math.floor(Number(result.chapter) || (1 + Math.floor(sec / 90))));
  const bosses = Math.max(0, Math.floor(Number(result.bosses) || 0));
  const lvl = Math.max(1, Math.floor(Number(result.level) || 1));
  const lead = getWaveAnnouncement(wave);
  const evoNames = Array.isArray(result.evolutions)
    ? result.evolutions.map(id => EVOLUTION_EPIGRAPHS[id]?.name).filter(Boolean)
    : [];
  const evoClause = evoNames.length > 0 ? `，觉醒「${evoNames.join(' · ')}」超武共鸣` : '';
  const chapterClause = chapter > 3 ? ` · 远征第 ${chapter} 星章` : '';
  if (result.won) {
    return `星海战记：${hero.name}一路闯至「${lead}」${chapterClause}，升至 Lv.${lvl}${bosses > 0 ? ` 并击退 ${bosses} 尊星渊首领` : ''}${evoClause}，成功将整座永夜星盘护送至破晓晨光并开拓无尽新篇。`;
  }
  if (sec < 15) {
    return `星海战记：${hero.name}刚踏入「${lead}」试探风向。站稳脚跟坚持满 15 秒，九喵就能替你把散落的骨片带回工坊。`;
  }
  return `星海战记：${hero.name}今夜抵达「${lead}」${chapterClause}（Lv.${lvl}）${bosses > 0 ? `，途中正面击溃 ${bosses} 尊首领` : ''}${evoClause}。带回的星火与骨片，已化作下一局迎向黎明的底气。`;
}

export const HERO_AFFINITIES = Object.freeze({
  bone: Object.freeze({
    synergyId: 'storm',
    synergyName: '白骨风暴',
    badge: '本命共鸣 · 白骨风暴（硬骨头 Lv.5 + 一骨三连 Lv.3）',
  }),
  witch: Object.freeze({
    synergyId: 'supernova',
    synergyName: '极寒星爆',
    badge: '本命共鸣 · 极寒星爆（冷到骨子里 Lv.4 + 原地散架 Lv.4）',
  }),
  rogue: Object.freeze({
    synergyId: 'eclipse',
    synergyName: '灵魂星环',
    badge: '本命共鸣 · 灵魂星环（灵魂环绕 Lv.4 + 脚底抹油 Lv.3）',
  }),
  paladin: Object.freeze({
    synergyId: 'eclipse',
    synergyName: '灵魂星环',
    badge: '本命共鸣 · 灵魂星环（自带圣盾减伤 + 环身圣卫防线）',
  }),
  corsair: Object.freeze({
    synergyId: 'storm',
    synergyName: '白骨风暴',
    badge: '本命共鸣 · 白骨风暴（开局双发火铳 + 皇家舰炮覆盖）',
  }),
  archon: Object.freeze({
    synergyId: 'thunder',
    synergyName: '雷霆共鸣',
    badge: '本命共鸣 · 雷霆共鸣（开局连锁天雷 + 手速超度 Lv.3）',
  }),
  seraph: Object.freeze({
    synergyId: 'supernova',
    synergyName: '极寒星爆',
    badge: '本命共鸣 · 炽天圣环（常驻灼烧自愈 + 六翼清屏圣裁）',
  }),
  sovereign: Object.freeze({
    synergyId: 'storm',
    synergyName: '白骨风暴',
    badge: '本命共鸣 · 万象龙骸（双龙自动锁敌炮 + 开局双发穿透）',
  }),
  xiyin: Object.freeze({
    synergyId: 'supernova',
    synergyName: '极寒星爆',
    badge: '本命共鸣 · 蔚海雪鲸（开局双发冰环 + 极寒星爆超新星）',
  }),
  linxue: Object.freeze({
    synergyId: 'lance',
    synergyName: '破晓贯星枪',
    badge: '本命共鸣 · 霜林鹿鸣（双层圣盾高暴 + 破晓贯星神箭）',
  }),
  miaoxing: Object.freeze({
    synergyId: 'thunder',
    synergyName: '雷霆共鸣',
    badge: '本命共鸣 · 异瞳虹星（开局三连星雷 + 九喵虹彩狂欢）',
  }),
  yaohua: Object.freeze({
    synergyId: 'crimson',
    synergyName: '涅槃红莲域',
    badge: '本命共鸣 · 金葵日冕（三连穿透圣焰 + 炽阳不灭盛典）',
  }),
});

/** getArenaPauseWhisper：根据查询条件与状态安全解析并返回目标数据。 */
export function getArenaPauseWhisper(hud = null, characterId = 'bone') {
  const hero = CHARACTERS.find(c => c.id === characterId) || CHARACTERS[0];
  if (hud?.boss?.name) {
    return `九喵正替${hero.name}盯紧「${hud.boss.name}」的蓄力红圈——深呼吸，留好空格冲刺再战！`;
  }
  const wave = Math.max(1, Math.floor(Number(hud?.wave) || 1));
  const lvl = Math.max(1, Math.floor(Number(hud?.level) || 1));
  if ((hud?.frenzyTimer || 0) > 0.05) {
    return `第 ${wave} 波 · Lv.${lvl} —— 星怒圣坛正为${hero.name}注入日冕火力，重返星海即可尽情横扫暗潮！`;
  }
  if ((hud?.combo || 0) >= 10) {
    return `第 ${wave} 波 · Lv.${lvl} —— ${hero.name}已打出 ${hud.combo} 连斩高光节奏，九喵正摇着尾巴为你助威！`;
  }
  return `第 ${wave} 波 · Lv.${lvl} —— 九喵宇航星宠正悬浮在${hero.name}肩头守望星盘，喘口气再冲向黎明。`;
}

export const ASTRAL_WONDERS_LORE = Object.freeze([
  Object.freeze({
    id: 'frenzy',
    name: '星怒圣坛',
    symbol: 'ϟ',
    effect: '攻速与移速飙升 · 环身日冕耀斑',
    lore: '封存着超新星余烬的古老星盘座，驻足点亮后可引动日冕级狂飙火力。',
  }),
  Object.freeze({
    id: 'radiance',
    name: '辉光圣坛',
    symbol: '♥',
    effect: '恢复生命与护盾 · 绽放治愈星环',
    lore: '黎明邮局留在深空驿道上的暖灯座，替疲惫的守夜人抚平裂痕。',
  }),
  Object.freeze({
    id: 'wealth',
    name: '星财圣坛',
    symbol: '✦',
    effect: '磁吸全场金星 · 额外骨片馈赠',
    lore: '九喵船长最偏爱的聚星罗盘，能把四散漂流的星尘尽数拢回掌心。',
  }),
  Object.freeze({
    id: 'meteor_pod',
    name: '流星奇遇礼匣',
    symbol: '◈',
    effect: '击破掉落稀有金星、爱心与连斩助力',
    lore: '顺着英仙座流星雨坠入战场的丝带礼匣，里面总藏着雪中送炭的惊喜。',
  }),
]);

export const BOSS_STAGE_LORE = Object.freeze([
  Object.freeze({ stage: 1, name: '提灯守墓人', timeLabel: '01:30 降临', note: '提着生锈炸弹铁笼巡视星渊边缘，蓄力甩灯前脚下会亮起警示红环。' }),
  Object.freeze({ stage: 2, name: '腐败骑士', timeLabel: '03:00 降临', note: '披挂双月战戟与暗红圆盾的重甲旧卫，擅长压迫走位与连发火药弹。' }),
  Object.freeze({ stage: 3, name: '永夜骨王', timeLabel: '05:00 决战', note: '头顶蚀日双镰星环与五芒晶冠的终局领主，击败它即可迎接破晓晨光！' }),
]);

/** getStarMewCompanionNote：根据查询条件与状态安全解析并返回目标数据。 */
export function getStarMewCompanionNote(result = {}, mode = 'standard') {
  if (mode === 'daily') {
    return '每日试炼固定同一起跑线——凭真本事刷新今日星榜吧！';
  }
  const kills = Math.max(0, Math.floor(Number(result.kills) || 0));
  if (result.won) {
    return `九喵战报：喵呜！推进器满载凯旋，本局共协同清扫 ${kills} 个危险目标，黎明邮路全线畅通！`;
  }
  if (kills >= 60) {
    return `九喵战报：九喵的小星炮都打热啦（协同击退 ${kills} 敌），去工坊升一级强化，下一局准能破晓！`;
  }
  return '九喵战报：九喵已经替你把散落的金星与骨片收进宇航袋，随时准备再次升空！';
}

export const MODE_STAR_PROLOGUES = Object.freeze({
  standard: '星图序章：跨越五分钟破晓里程碑点亮晨光勋章后航程绝不终止——只要守夜人未倒下，无尽星章、新首领与新圣物将一路延展。',
  endless: '星图序章：深入八大星域与高危暗云禁域，角色不倒即可无限突破星章，迎战王冠精英与飞升神罚首领。',
  daily: '星图序章：全宇宙冒险者共享同一张今日无限星图，不设时间终点，凭实力刷新今日最深星章纪录。',
});

export const EVOLUTION_EPIGRAPHS = Object.freeze({
  orbit: Object.freeze({ name: '月蚀星轮', epigraph: '超武铭文：六枚新月骨轮与风翼共鸣成黄金星环，任何靠近的暗潮都将被温柔切开。' }),
  lightning: Object.freeze({ name: '雷霆永动', epigraph: '超武铭文：深空脉冲化作永不停歇的跳跃电弧，替守夜人照亮整片猎户旋臂。' }),
  bone: Object.freeze({ name: '白骨风暴', epigraph: '超武铭文：漫天旋舞的流金骨镰卷起破晓星风，在永夜深处辟出通往黎明的航道。' }),
  frost: Object.freeze({ name: '极寒星爆', epigraph: '超武铭文：绝对零度的六棱冰晶在敌阵中央绽放超新星，让喧嚣火药瞬间凝成静谧霜花。' }),
  lance: Object.freeze({ name: '破晓贯星枪', epigraph: '超武铭文：螺旋曜金神枪挟会心星芒破空贯阵，纵有千重铁甲亦一击洞穿。' }),
  aegis: Object.freeze({ name: '炽阳圣盾域', epigraph: '超武铭文：四瓣鎏金翡翠圣盾随脉搏震荡净界光波，将漫天冷箭尽数化为飞灰。' }),
  crimson: Object.freeze({ name: '涅槃红莲域', epigraph: '超武铭文：六瓣绯金红莲于星盘绽放，汲取暗影余烬源源不断反哺守夜心火。' }),
  galaxy: Object.freeze({ name: '星河引力涡', epigraph: '超武铭文：微缩黑洞吸积盘牵引八方敌影聚拢坍缩，在寂静之后绽开聚星新星。' }),
});

/** getWorkshopMasteryWhisper：根据查询条件与状态安全解析并返回目标数据。 */
export function getWorkshopMasteryWhisper(meta = {}) {
  const total = META_UPGRADES.reduce((sum, item) => sum + Math.max(0, Math.min(item.max, Math.floor(Number(meta?.[item.id]) || 0))), 0);
  const maxTotal = META_UPGRADES.reduce((sum, item) => sum + item.max, 0);
  if (total >= maxTotal) {
    return `匠艺阶位：破晓宗师（${total}/${maxTotal}） · 工坊星炉已臻圆满，小骨与伙伴正以全盛星辉迎战永夜！`;
  }
  if (total >= 15) {
    return `匠艺阶位：星海大匠（${total}/${maxTotal}） · 淬骨炉火纯青，圣坛与超武共鸣愈发得心应手。`;
  }
  if (total >= 6) {
    return `匠艺阶位：守夜巧匠（${total}/${maxTotal}） · 散落的骨片已化作坚实星甲，离五分钟黎明越来越近。`;
  }
  if (total >= 1) {
    return `匠艺阶位：初燃星炉（${total}/${maxTotal}） · 第一缕星火已注入骨纹，每次远征都会留下新的底气。`;
  }
  return `匠艺阶位：待燃星炉（0/${maxTotal}） · 收集星渊骨片点亮工坊，永久强化将跨越每一场长夜。`;
}

export const WORLD_EVENTS_LORE = Object.freeze([
  Object.freeze({
    id: 'runic_obelisk',
    name: '符文方尖碑',
    symbol: '▲',
    effect: '驻足占领充能 · 爆发清场并奖励 +15 骨片',
  }),
  Object.freeze({
    id: 'treasure_goblin',
    name: '黄金盗宝骨灵',
    symbol: '♛',
    effect: '限时追猎 · 击破爆出 +20 骨片并刷新觉醒战技',
  }),
  Object.freeze({
    id: 'world_biomes',
    name: '深空八大星域',
    symbol: '❖',
    effect: '航行猎户星云/仙女星流/玫瑰遗迹/礁湖星渊/船底星帷/昴宿星团/面纱星云/马头暗云享星域增益',
  }),
]);

export const HERO_STAR_VOWS = Object.freeze({
  bone: '守夜誓言：哪怕王冠在风雪里蒙尘，小骨也要替每一位迷路旅人守住通往黎明的星桥。',
  witch: '守夜誓言：星盘上的每一颗寒霜脉冲，都是骨巫为漫长黑夜谱写的安眠摇篮曲。',
  rogue: '守夜誓言：只要夜骨的兔耳还能听见风声，就没有一封破晓加急信会被暗潮拦下。',
  paladin: '守夜誓言：圣铠不碎、金盾不退，誓约铁卫愿作黎明前最坚实的一道城墙。',
  corsair: '守夜誓言：双铳所指即是航向，狂鲨船长必率舰炮轰开最浓重的永夜迷雾。',
  archon: '守夜誓言：九霄雷鼓昼夜长鸣，以万道天雷替人间劈开第一缕破晓晨光。',
  seraph: '守夜誓言：六翼圣焰焚尽阴霾，日冕光轮将护佑每一颗不肯屈服的星火。',
  sovereign: '守夜誓言：双龙巡疆、万象归心，银河星帝必令诸天暗潮臣服于破晓之下。',
  xiyin: '守夜誓言：蔚海鲸歌伴着冬雪轻吟，汐音会用温柔而澎湃的潮汐护送每一颗晨星平安靠岸。',
  linxue: '守夜誓言：冰晶鹿角映照破晓林海，凛雪愿化作永夜中最澄澈的一束极光替旅人引路。',
  miaoxing: '守夜誓言：粉金异瞳锁定每一处暗影，喵星将以漫天虹彩星愿把长夜点亮成盛大庆典！',
  yaohua: '守夜誓言：金葵盛放之处永无寒冬，曜华必以炽阳日冕照彻诸天星海直至黎明降临。',
});

/** getHeroStarVow：根据查询条件与状态安全解析并返回目标数据。 */
export function getHeroStarVow(heroId = 'bone') {
  return HERO_STAR_VOWS[heroId] || HERO_STAR_VOWS.bone;
}

export const ENEMY_COUNTER_TACTICS = Object.freeze({
  ghost: '破阵要诀：成群聚拢时最适合触发骨爆回响与环身骨轮，顺着弧线绕圈即可成片收割金星。',
  bat: '破阵要诀：飞翼引信速度极快但韧性偏脆，优先提升攻速或连锁闪电即可在近身前引爆。',
  pikamouse: '破阵要诀：它在放电前仍会拐弯。等光圈亮起，横向走一小段再回头攻击。',
  snowking: '破阵要诀：霜铃习惯退开后出弹。保持横移，别一头追进刚射出的冰球。',
  tmallcat: '破阵要诀：墨粉团直飞且体积较大。用短促侧步闪开，别横穿同批蛾群的出弹线。',
  jddog: '破阵要诀：等待蓄力接近结束再横向跨出冲锋线，过早折返会回到它的锁定路线上。',
  slime: '破阵要诀：水雷外壳厚重却移速缓慢，利用寒霜脉冲控场拉扯，切忌扎进密集雷区。',
  squirturtle: '破阵要诀：两枚泡弹从出水口分开，越远间隙越大。横移时留意另一枚泡弹。',
  foxspirit: '破阵要诀：夜翼弹轻微追向你。先沿一侧拉开，等弹头经过再向蝶身切入。',
  mage: '破阵要诀：投弹前头顶火药球会明显蓄力膨胀，横向冲刺即可轻松避开落点红圈。',
  charger: '破阵要诀：车头亮起蓄力震颤红环时正处于直线锁定，垂直侧滑一步便能让它扑空。',
  monkeyking: '破阵要诀：冲锋后近身区域仍会受伤，横闪要走够距离，再避开最后的雷弹。',
  leafninja: '破阵要诀：折翼后的风旋射速快。保持斜向运动，逐步绕向它的侧翼火力空隙。',
  sentinel: '破阵要诀：正面鎏金巨盾能削减直击伤害，配合连锁天雷、环身星轮或绕侧齐射可迅速击溃盾防。',
  charwyvern: '破阵要诀：扇面的中路也有一枚火弹。斜切到相邻两发之间，别站在它的正前方。',
  gengarghost: '破阵要诀：它会在中段距离突然偏移，暗泡瞄准的是换位后的角度。别沿原来的预判线撤退。',
  wraith: '破阵要诀：双月紫晶星镰泛起寒芒时即将折跃突刺，留一次冲刺横向拉开即可反手收割。',
  bullking: '破阵要诀：两个风刃向外转弯，迎面优先走中轴，避免追到外侧弧线上。',
  prism: '破阵要诀：浑天三环合拢时会呈三角扇面发射星芒弹，贴近斜角盲区持续输出即可打碎晶核。',
  valkyrie: '破阵要诀：双道炽羽星刃弹呈左右夹角回旋飞出，迎面微移切入中轴空隙即可无伤反击。',
  psychicmew: '破阵要诀：它的四向弹按场地固定斜角射出。看镜蝶当前位置选一条正轴，相邻弹之间最宽。',
  strawpirate: '破阵要诀：它抬钳后会减慢脚步。借这段时间绕向侧后，别沿放出的直线重击撤退。',
  reindeerdoc: '破阵要诀：两束潮泡在中轴两侧分开，准备转向时先看清剩下的一发。',
  ggbondpig: '破阵要诀：晶片会在飞行中转弯，蓄力结束时还可能迸出近身震圈。绕远半步更稳。',
  superqiang: '破阵要诀：它蓄力时会缓行瞄准。等临近冲起再侧闪，冲完之后最适合回身。',
  totorospirit: '破阵要诀：它仍会在蓄力时滑近，先改向避开出弹处，再追着尾翼间隙输出。',
  sootsprite: '破阵要诀：它们常从斜向齐射。别跟着单只绕圈，用穿透弹或范围攻击打散小群。',
  nofaceghost: '破阵要诀：眼前同时有中路和两侧棱刺。留到扇面散开再走夹角，避免贴脸穿弹。',
  calciferflame: '破阵要诀：看双发余烬之间是否已经拉开距离。持续绕走比沿蜗牛的折线路径追击安全。',
  saiyangoku: '破阵要诀：它收速蓄光后才射击。看到针影拉直就移开眼前的轴线，避免等出弹再反应。',
  dragonkoron: '破阵要诀：星轨光矢中路最准，等两侧展开便可以错开中轴，从光束间隙输出。',
  ultrahero: '破阵要诀：两棱收光后只向目标方向发一次射束。提前横向绕过去，避免沿光束反向逃跑。',
  baltanclaw: '破阵要诀：冰环留在原位，弹却从横移后的两钳发出。等方向明确后再从两束之间绕过。',
  colossus: '破阵要诀：先以高射速或穿透飞弹剥离其三枚环身星岩护盾，再趁引力震波间隙爆发输出。',
  leviathan: '破阵要诀：虚空星鲲吐出的暗潮星泡飞行较慢但带微弱追踪，大弧度环绕走位即可甩开星泡集火本体。',
  boss: '破阵要诀：紧盯脚下蓄力警示光环并拾取战场星界圣物，保留冲刺无敌帧穿出螺旋弹幕封锁。',
});

/** getEnemyCounterTactic：根据查询条件与状态安全解析并返回目标数据。 */
export function getEnemyCounterTactic(enemyId) {
  if (!enemyId) return '';
  return ENEMY_COUNTER_TACTICS[enemyId] || '';
}

export const UPGRADE_MASTERY_SEALS = Object.freeze({
  damage: '圆满铭刻：五重淬骨锋芒毕露，每一发白骨飞弹都带着破晓裂石之力。',
  haste: '圆满铭刻：疾风连发毫无间隙，漫天星弹如骤雨般倾泻而出。',
  speed: '圆满铭刻：流星疾步踏空而行，任何暗潮合围都追不上你的残影。',
  vitality: '圆满铭刻：五重星甲护住心火，再汹涌的永夜波次也能稳稳站住。',
  regen: '圆满铭刻：生生不息的春芽灵气顺着骨纹流转，持久拉锯愈战愈勇。',
  magnet: '圆满铭刻：广域星磁横扫全场，散落远方的金星与骨片尽数归怀。',
  multishot: '圆满铭刻：三连齐射铺满扇面，每一次抬手都是成片清场的星幕。',
  pierce: '圆满铭刻：锋锐骨矢贯穿首尾，层层叠叠的骷髅阵线形同虚设。',
  crit: '圆满铭刻：星芒会心字字珠玑，暴击金光足以瞬间瓦解重甲强敌。',
  orbit: '圆满铭刻：四枚护身星轮圆满成阵，贴身禁区已化作密不透风的光环。',
  lightning: '圆满铭刻：四重天雷连环跃迁，电弧所至之处火药怪潮尽数瓦解。',
  blast: '圆满铭刻：连锁星爆层层接力，倒下的每一只怪物都会点燃整片雷区。',
  freeze: '圆满铭刻：彻骨寒霜凝滞全场，躁动的冲锋大军只能在冰雾中寸步难行。',
  vampirism: '圆满铭刻：以战养骨炉火长明，密集怪潮反而成了源源不断的续航甘泉。',
  shield: '圆满铭刻：极速重聚的星辰护盾周而复始，替你稳稳挡下致命冷箭。',
  luck: '圆满铭刻：吉星高照福泽满盈，升级节奏与奇遇掉落全面迈入巅峰。',
  range: '圆满铭刻：超远射程横跨半座星盘，危险尚未靠近便已化作漫天金星。',
  size: '圆满铭刻：巨型星骨飞弹呼啸推进，宽阔弹道让沿途强敌无处可逃。',
});

/** getUpgradeMasterySeal：根据查询条件与状态安全解析并返回目标数据。 */
export function getUpgradeMasterySeal(upgradeId) {
  if (!upgradeId) return '';
  return UPGRADE_MASTERY_SEALS[upgradeId] || '';
}

export const RUN_RANK_TITLES = Object.freeze({
  dawn_commander: '破晓统帅',
  abyss_hunter: '星渊猎手',
  night_vanguard: '守夜先锋',
  star_voyager: '初航行者',
});

/** getRunRankTitle：根据查询条件与状态安全解析并返回目标数据。 */
export function getRunRankTitle(run = {}) {
  if (run?.won) return RUN_RANK_TITLES.dawn_commander;
  const sec = Number(run?.time) || 0;
  const kills = Number(run?.kills) || 0;
  if (sec >= 180 || kills >= 120) return RUN_RANK_TITLES.abyss_hunter;
  if (sec >= 60 || kills >= 35) return RUN_RANK_TITLES.night_vanguard;
  return RUN_RANK_TITLES.star_voyager;
}

export const ASTRAL_WONDER_VERSES = Object.freeze({
  frenzy: '圣坛祝词：愿超新星不灭的余温化作疾风，替守夜人劈开最浓重的暗潮。',
  radiance: '圣坛祝词：愿黎明驿道上的每一缕柔光，都能稳稳接住疲惫却未退半步的旅人。',
  wealth: '圣坛祝词：愿流散在猎户旋臂的每一粒金星，都循着心跳声回到你的行囊。',
  meteor_pod: '圣坛祝词：愿划过夜空的每一封流星来信，都在拆开丝带那刻带来恰逢其时的惊喜。',
});

/** getAstralWonderVerse：根据查询条件与状态安全解析并返回目标数据。 */
export function getAstralWonderVerse(wonderId) {
  if (!wonderId) return '';
  return ASTRAL_WONDER_VERSES[wonderId] || '';
}

export const WAVE_OMEN_EPIGRAPHS = Object.freeze([
  '潮汐预兆：第一缕星风拂过盘面，迷途的小骷髅刚从陨石影子里探出头。',
  '潮汐预兆：碎石星带传来细碎碰撞声，插翅小圆弹正点亮焦躁的引信。',
  '潮汐预兆：猎户旋臂吹来微凉暗流，走位时留意留出回身拉扯的余地。',
  '潮汐预兆：远方脉冲灯塔闪过红芒，第一尊守夜首领正在星渊深处苏醒。',
  '潮汐预兆：彗尾流火横掠星盘，善用圣坛与超武共鸣把包围圈撕开缺口。',
  '潮汐预兆：星渊暗潮层层叠起，火药桶战车的蓄力红圈在夜色里格外醒目。',
  '潮汐预兆：超新星余烬翻涌升温，保持连斩节奏即可让金星如雨坠落。',
  '潮汐预兆：双星引力交叠牵引，环身星轮与寒霜星爆将成为最稳的护城河。',
  '潮汐预兆：永夜风暴四面合围，握紧冲刺无敌帧穿过最密集的弹幕缝隙。',
  '潮汐预兆：破晓前最深的一刻已经来临——再撑片刻，黎明邮局的白鸽便会振翅。',
]);

/** getWaveOmenEpigraph：返回当前波次的潮汐预兆题记，第 11 波起动态生成无限星章天象预兆。 */
export function getWaveOmenEpigraph(wave) {
  const w = Math.max(1, Math.floor(Number(wave) || 1));
  if (w <= WAVE_OMEN_EPIGRAPHS.length) return WAVE_OMEN_EPIGRAPHS[w - 1];
  const chapter = 1 + Math.floor((w - 1) / 3);
  const omens = [
    `潮汐预兆：第 ${chapter} 星章天幕裂开极光星门，重盾铁卫与双月镰灵正随深空暗潮列阵逼近。`,
    `潮汐预兆：远古浑天棱镜在第 ${chapter} 星章高空共鸣，拾取坠落的星界圣物即可逆转密集弹幕。`,
    `潮汐预兆：王冠精英与飞升首领的威压笼罩第 ${chapter} 星章，你的武器与星冕正绽放更高阶辉光。`,
  ];
  return omens[(w - 11) % omens.length];
}

export const MODE_TACTICAL_CADENCES = Object.freeze({
  standard: '巡航节拍：跨越 5 分钟破晓授勋后无缝驶入无限星章，角色不倒即可持续解锁新剧情、新魔物与新圣物。',
  endless: '巡航节拍：狂暴星潮倍速演进且不设终点，八大星域阶梯险境考验超武与圣物极限联动。',
  daily: '巡航节拍：全球同种子的无限星章公平试炼，纯粹凭走位与构筑冲击最高深空纪录。',
});

/** getModeTacticalCadence：根据查询条件与状态安全解析并返回目标数据。 */
export function getModeTacticalCadence(modeId) {
  if (!modeId) return '';
  return MODE_TACTICAL_CADENCES[modeId] || '';
}

export const DAWN_POST_DISPATCHES = Object.freeze({
  victory: '黎明电报：铜顶邮局已收到破晓信号，阿拾与拾光脚下的星桥今晨格外明亮！',
  boss_slayer: '黎明电报：首领冠冕里的旧发条已被你震松一格，整座站台的夜风都轻快了起来。',
  evolution_awakened: '黎明电报：深空超武共鸣的光谱已记入观星台，下一趟巡航定能走得更远。',
  steadfast: '黎明电报：你在星潮里稳住的每一秒，都化作了苔灯站台檐角不灭的暖光。',
  early_scout: '黎明电报：初探星盘的风向记录已归档，稍作休整后再随九喵出航吧。',
});

/** getDawnPostDispatch：根据查询条件与状态安全解析并返回目标数据。 */
export function getDawnPostDispatch(result = {}) {
  if (result?.won) return DAWN_POST_DISPATCHES.victory;
  if ((result?.bosses || 0) >= 1) return DAWN_POST_DISPATCHES.boss_slayer;
  if (Array.isArray(result?.evolutions) && result.evolutions.length > 0) return DAWN_POST_DISPATCHES.evolution_awakened;
  if ((result?.time || 0) >= 60 || (result?.kills || 0) >= 35) return DAWN_POST_DISPATCHES.steadfast;
  return DAWN_POST_DISPATCHES.early_scout;
}

export const TACTICAL_RELIC_INSCRIPTIONS = Object.freeze({
  revive_ankh: '圣物铭文：刻有破晓翼徽的鎏金魂章，绝境中替守夜人重燃满格星火。',
  star_magnet: '圣物铭文：九喵调校的超维引力线圈，轻按即把漫天金星拢入怀中。',
  cosmic_nova: '圣物铭文：浓缩一缕超新星余晖的玻璃星弹，绽放时令漫天暗潮瞬间寂静。',
  aegis_tonic: '圣物铭文：调入黎明甘露的翡翠护盾饮，饮下即张开两瓣晶莹星盾。',
});

/** getTacticalRelicInscription：根据查询条件与状态安全解析并返回目标数据。 */
export function getTacticalRelicInscription(itemId) {
  if (!itemId) return '';
  return TACTICAL_RELIC_INSCRIPTIONS[itemId] || '';
}

export const CAREER_STARFARER_RANKS = Object.freeze([
  Object.freeze({
    id: 'dawn_grandmaster',
    title: '永夜破晓宗师',
    epitaph: '星航勋阶：数度穿越最深黑夜迎来晨光，整座星盘都传唱着你的守夜传说。',
  }),
  Object.freeze({
    id: 'abyss_warden',
    title: '星渊镇守使',
    epitaph: '星航勋阶：曾正面击退盘踞星渊的首领风暴，星轨灯塔为你长明。',
  }),
  Object.freeze({
    id: 'orion_navigator',
    title: '猎户巡航员',
    epitaph: '星航勋阶：已在碎石星带与彗尾流火间熟稔航向，渐入连斩佳境。',
  }),
  Object.freeze({
    id: 'stargazer_novice',
    title: '初醒观星徒',
    epitaph: '星航勋阶：刚踏上永夜星盘的新晋守夜人，每一颗金星都是新的起点。',
  }),
]);

/** getCareerStarfarerRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getCareerStarfarerRank(stats = {}) {
  const wins = Number(stats?.wins) || 0;
  const bosses = Number(stats?.bosses) || 0;
  const kills = Number(stats?.kills) || 0;
  const runs = Number(stats?.runs) || 0;
  if (wins >= 2 || (wins >= 1 && kills >= 500)) return CAREER_STARFARER_RANKS[0];
  if (wins >= 1 || bosses >= 2 || kills >= 250) return CAREER_STARFARER_RANKS[1];
  if (runs >= 2 || kills >= 50) return CAREER_STARFARER_RANKS[2];
  return CAREER_STARFARER_RANKS[3];
}

export const ENEMY_STAR_TROPHY_NOTES = Object.freeze({
  ghost: '星猎铭记：游荡小骷髅散落时总会吐出一缕暖黄星尘，像是把迷路的夜灯还给了星盘。',
  bat: '星猎铭记：双翼小炸弹引信熄灭的刹那，焦糖色火花会在太空里绽成一朵小小的烟花。',
  slime: '星猎铭记：重装星雷退散后会留下晶莹的引力涟漪，提醒守夜人保持轻盈的步伐。',
  mage: '星猎铭记：紫袍骨巫垂下星杖时，奥术弹幕便化作温顺的萤星重归银河。',
  charger: '星猎铭记：冲锋骨骑刹住脚步的瞬间，狂暴的彗尾也会安静地折成一道银弧。',
  sentinel: '星猎铭记：星铠重盾卫放下鎏金巨盾的刹那，盾面十字星纹会化作守护航道的温暖灯标。',
  wraith: '星猎铭记：裂空星镰灵收起双月晶刃后，凌厉折跃残影会消散成一串柔和的紫罗兰星雾。',
  prism: '星猎铭记：棱镜星核兽停转三环星轨时，核心翡翠晶石会折射出七彩极光洒满星盘。',
  valkyrie: '星猎铭记：星焰羽刃姬敛起流金双翼致意，散落的炽羽化作了温暖航路的玫瑰色星火。',
  colossus: '星猎铭记：星岩巨像兵停下胸口轰鸣的发条炉芯，三枚星岩护盾安稳落成深空驿站的踏脚石。',
  leviathan: '星猎铭记：虚空星鲲灵轻摆极光尾鳍潜入银河深处，留下一串清澈如海风的湛蓝星晶。',
  pikamouse: '星猎铭记：一枚失去电荷的透明灯鳞落在桥边，细看还能辨出航标的刻度。',
  snowking: '星猎铭记：退潮后留下了一截能在掌心发清音的空心霜管。',
  tmallcat: '星猎铭记：脱落的翼粉印出半截无人认领的航线，装订进了港务地图。',
  jddog: '星猎铭记：停下来的梭体吐出一张窄纸条，上面只记着最后一次安全到站的时间。',
  squirturtle: '星猎铭记：褪下的矿釉呈壶形，摇一摇能听见最后一口余水。',
  foxspirit: '星猎铭记：脱落的纱鳞依稀重复锈船的三声鸣笛。',
  monkeyking: '星猎铭记：废蜂针被安在避雷塔上，还能偶尔接走雨后的余电。',
  leafninja: '星猎铭记：一片脱落的薄折页带着回程轨的灯号，可为夜航人辨认方向。',
  charwyvern: '星猎铭记：冷却炉台上掉下一片翅脉，到了傍晚仍留着微暖。',
  gengarghost: '星猎铭记：旧落点多了一片无声亮斑，可以在暮雾里留作路标。',
  bullking: '星猎铭记：它留下的旧风鳞随手拨动就会低鸣，校风员用它判断隧道里的压力差。',
  psychicmew: '星猎铭记：翼镜留下两面完整切片，熟练校准后能同时观测两段过境星光。',
  strawpirate: '星猎铭记：磨平的旧钢簧躺在空壳里，旁边刻着它搬过的货栈门牌。',
  reindeerdoc: '星猎铭记：空壳保存了一节石化珊瑚，纹路里标着一整年的潮高。',
  ggbondpig: '星猎铭记：最大的破碎晶面留着一串足印，沿足印能找到它曾藏食的药草架。',
  superqiang: '星猎铭记：一块落地的旧甲仍带磁性，挂在驳船板上能吸住遗失的螺钉。',
  totorospirit: '星猎铭记：一缕脱落的帆脉卡住礁边的小梭，后来被织手收入首批新帆。',
  sootsprite: '星猎铭记：扫过湿沙还能看见五瓣印记，一列印记沿岸拐了两个细弯。',
  nofaceghost: '星猎铭记：伞缘掉落的一段纱线挂在锚链上，潮涨潮落时会自己反卷。',
  calciferflame: '星猎铭记：一片旧炉窗在煤灰里完整冷却，还记得炉腔最亮时的蓝色。',
  saiyangoku: '星猎铭记：一段断刻度凝成温黄金箔，背面留下了没有人能读懂的第十三格时差。',
  dragonkoron: '星猎铭记：轨缝里意外留下一段鳗甲。灯照进去时它显示旧航图上漏记的一处回流湾。',
  ultrahero: '星猎铭记：灯座上残余的一颗磨砂光粒被镶回了新栈桥的起点。',
  baltanclaw: '星猎铭记：被它裁下的一对冰棱落进温水后，还能维持一整夜的规整切面。',
  boss: '星猎铭记：炸弹骨王卸下三重王冠后，整片深空都会亮起通往黎明邮局与无尽星海的航标。',
});

/** getEnemyStarTrophyNote：根据查询条件与状态安全解析并返回目标数据。 */
export function getEnemyStarTrophyNote(enemyId, stats = {}) {
  if (!enemyId || !ENEMY_STAR_TROPHY_NOTES[enemyId]) return '';
  if (enemyId === 'boss') {
    return (Number(stats?.bosses) || 0) >= 1 ? ENEMY_STAR_TROPHY_NOTES.boss : '';
  }
  return (Number(stats?.kills) || 0) >= 25 ? ENEMY_STAR_TROPHY_NOTES[enemyId] : '';
}

export const META_MASTERY_SEALS = Object.freeze({
  damage: '满级铭刻：锋锐白骨已淬入破晓星辉，每一次投掷都带着切开永夜的锋芒。',
  vitality: '满级铭刻：胸膛里的守夜灯火稳如磐石，漫长星潮也无法轻易吹熄。',
  haste: '满级铭刻：指节与星轨节拍完全同频，弹幕如流星雨般连绵不绝。',
  magnet: '满级铭刻：温柔引力场环绕周身，散落深空的每一缕微光都会主动奔向你。',
  luck: '满级铭刻：四叶星草在披风上长明，幸运与奇迹总在转角处悄然降临。',
});

/** getMetaMasterySeal：根据查询条件与状态安全解析并返回目标数据。 */
export function getMetaMasterySeal(metaId, level = 0) {
  if (!metaId || !META_MASTERY_SEALS[metaId]) return '';
  const def = META_UPGRADES.find(m => m.id === metaId);
  if (!def || Number(level) < def.max) return '';
  return META_MASTERY_SEALS[metaId];
}

export const COMBO_STREAK_EPITHETS = Object.freeze([
  Object.freeze({ min: 50, title: '银河无双剑舞', note: '连斩星评：五十连斩如流星暴雨横扫深空，漫天骨潮未近身便化作璀璨星尘。' }),
  Object.freeze({ min: 30, title: '破晓星芒疾风', note: '连斩星评：三十连斩气势如虹，整座永夜星盘都随着你的步伐共振闪耀。' }),
  Object.freeze({ min: 15, title: '猎户巡天连星', note: '连斩星评：十五连斩精准利落，散落的星火已在身后串成明亮航迹。' }),
  Object.freeze({ min: 5, title: '初绽守夜锋芒', note: '连斩星评：连击节拍渐入佳境，轻盈走位正把黑夜一寸寸推开。' }),
]);

/** getComboStreakEpithet：根据查询条件与状态安全解析并返回目标数据。 */
export function getComboStreakEpithet(maxCombo = 0) {
  const c = Math.floor(Number(maxCombo) || 0);
  for (const tier of COMBO_STREAK_EPITHETS) {
    if (c >= tier.min) return tier;
  }
  return null;
}

export const SYNERGY_CONSTELLATION_EPIGRAPHS = Object.freeze({
  'soul-ring': '星盘共鸣：双子伴星轨 · 环身星灵与疾风步调合拍，筑起永不熄灭的护身光环。',
  thunder: '星盘共鸣：天鹰雷霆座 · 急促脉搏引动连环电弧，令漫天暗影在刹那间化为白昼。',
  'bone-storm': '星盘共鸣：猎户飞刃阵 · 满阶锋骨化作漫天旋风，替守夜人劈开最拥挤的星渊。',
  'frost-nova': '星盘共鸣：天鹅冰晶冕 · 霜寒与爆裂交织成连环冰新星，让汹涌怪潮凝成静谧冰花。',
  'star-lance': '星盘共鸣：人马贯星矢 · 极致穿透与会心金芒合铸螺旋神枪，洞穿整列重甲防线。',
  'solar-aegis': '星盘共鸣：仙女净界盾 · 磐石体魄与圣盾共鸣，化作荡清弹幕的炽阳领域。',
  'crimson-lotus': '星盘共鸣：凤凰涅槃莲 · 汲魂与再生交融成不灭红莲，愈战愈盛生生不息。',
  'galaxy-vortex': '星盘共鸣：仙后漩涡冕 · 广域射程与巨化星弹坍缩成引力星璇，聚拢群敌一举涤荡。',
});

/** getSynergyConstellationEpigraph：根据查询条件与状态安全解析并返回目标数据。 */
export function getSynergyConstellationEpigraph(synergyId) {
  if (!synergyId) return '';
  return SYNERGY_CONSTELLATION_EPIGRAPHS[synergyId] || '';
}

export const PANTHEON_ACHIEVEMENT_HALLS = Object.freeze([
  Object.freeze({ id: 'pantheon', title: '破晓万象圣殿', inscription: '成就殿堂：群星试炼全数镌入永恒碑廊，整座深空星盘都在传唱你的守夜传奇。' }),
  Object.freeze({ id: 'gallery', title: '群星铭刻长廊', inscription: '成就殿堂：多枚星海勋章已在穹顶连成星座，黎明邮局的钟声愈发清亮。' }),
  Object.freeze({ id: 'alcove', title: '微光陈列室', inscription: '成就殿堂：首枚破夜勋章已安放于天鹅绒展台，远航的星轨自此有了回响。' }),
  Object.freeze({ id: 'niche', title: '守夜启程龛', inscription: '成就殿堂：陈列龛中的星灯静候点亮，去深空星潮里赢取第一枚守夜勋章吧。' }),
]);

/** getPantheonAchievementHall：根据查询条件与状态安全解析并返回目标数据。 */
export function getPantheonAchievementHall(unlockedCount = 0, totalCount = ACHIEVEMENTS.length) {
  const unlocked = Math.max(0, Math.floor(Number(unlockedCount) || 0));
  const total = Math.max(1, Math.floor(Number(totalCount) || ACHIEVEMENTS.length || 1));
  if (unlocked >= total) return PANTHEON_ACHIEVEMENT_HALLS[0];
  if (unlocked >= Math.ceil(total * 0.5)) return PANTHEON_ACHIEVEMENT_HALLS[1];
  if (unlocked >= 1) return PANTHEON_ACHIEVEMENT_HALLS[2];
  return PANTHEON_ACHIEVEMENT_HALLS[3];
}

export const CHRONICLE_ARCHIVIST_RANKS = Object.freeze([
  Object.freeze({ id: 'grand', rank: '永夜司辰总史官', motto: '星史司辰：永夜星盘全卷秘史皆已校勘成册，深空与黎明邮局的往事圆满合一。' }),
  Object.freeze({ id: 'chronicler', rank: '群星编年执笔人', motto: '星史司辰：过半星海残卷已重见天日，失落的航道坐标正逐页拼合。' }),
  Object.freeze({ id: 'scribe', rank: '微光拾遗书记', motto: '星史司辰：首篇永夜纪事已录入星盘档案，尘封的星海回音开始苏醒。' }),
  Object.freeze({ id: 'apprentice', rank: '初航观星学徒', motto: '星史司辰：星史卷轴尚待展读，在深空星潮中突破里程碑即可解锁秘史。' }),
]);

/** getChronicleArchivistRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getChronicleArchivistRank(unlockedCount = 0, totalCount = 6) {
  const unlocked = Math.max(0, Math.floor(Number(unlockedCount) || 0));
  const total = Math.max(1, Math.floor(Number(totalCount) || 6));
  if (unlocked >= total) return CHRONICLE_ARCHIVIST_RANKS[0];
  if (unlocked >= Math.ceil(total * 0.5)) return CHRONICLE_ARCHIVIST_RANKS[1];
  if (unlocked >= 1) return CHRONICLE_ARCHIVIST_RANKS[2];
  return CHRONICLE_ARCHIVIST_RANKS[3];
}

export const WORKSHOP_ARTIFICER_RANKS = Object.freeze([
  Object.freeze({ id: 'grandmaster', rank: '天工开物星海大匠宗', motto: '工坊勋阶：全部永久星炉天赋皆已淬炼圆满，每一枚骨片都化作了护佑远航的不灭星辉。' }),
  Object.freeze({ id: 'master', rank: '群星淬火秘银匠师', motto: '工坊勋阶：过半星炉铭文已被炉火唤醒，出发前的每一次锻打都让夜路更从容。' }),
  Object.freeze({ id: 'smith', rank: '微光锻骨司炉官', motto: '工坊勋阶：第一缕星炉火种已注入永久天赋，星海远航的底气自此生根。' }),
  Object.freeze({ id: 'apprentice', rank: '初入星炉见习匠徒', motto: '工坊勋阶：星海工坊的铁砧静候鸣响，带回骨片即可在此淬炼永久守护之力。' }),
]);

/** getWorkshopArtificerRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getWorkshopArtificerRank(meta = {}) {
  const totalMax = META_UPGRADES.reduce((sum, item) => sum + (Number(item.max) || 0), 0);
  const allocated = META_UPGRADES.reduce((sum, item) => {
    const lvl = Math.max(0, Math.min(Number(item.max) || 0, Math.floor(Number(meta?.[item.id]) || 0)));
    return sum + lvl;
  }, 0);
  if (totalMax > 0 && allocated >= totalMax) return WORKSHOP_ARTIFICER_RANKS[0];
  if (totalMax > 0 && allocated >= Math.ceil(totalMax * 0.5)) return WORKSHOP_ARTIFICER_RANKS[1];
  if (allocated >= 1) return WORKSHOP_ARTIFICER_RANKS[2];
  return WORKSHOP_ARTIFICER_RANKS[3];
}

export const BESTIARY_WARDEN_RANKS = Object.freeze([
  Object.freeze({ id: 'warden', rank: '破晓镇渊大狩魔官', motto: '猎魔勋阶：千军暗影与多阶骨王皆已在星盘伏首，深空航道的每一寸怪潮习性尽在掌握。' }),
  Object.freeze({ id: 'marshal', rank: '百战巡星猎魔统领', motto: '猎魔勋阶：强敌破绽与炸弹轨迹已熟稔于心，汹涌夜潮再难阻挡你的脚步。' }),
  Object.freeze({ id: 'watchman', rank: '识破暗影巡夜卫', motto: '猎魔勋阶：首份星渊敌影档案已完成勘验，巡夜人开始读懂黑夜的节奏。' }),
  Object.freeze({ id: 'scout', rank: '初窥怪潮见习哨兵', motto: '猎魔勋阶：怪物图鉴尚待实战批注，迎击深空怪潮即可累积猎魔心得。' }),
]);

/** getBestiaryWardenRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getBestiaryWardenRank(stats = {}) {
  const kills = Math.max(0, Math.floor(Number(stats?.kills) || 0));
  const bosses = Math.max(0, Math.floor(Number(stats?.bosses) || 0));
  if (bosses >= 3 && kills >= 1000) return BESTIARY_WARDEN_RANKS[0];
  if (bosses >= 1 || kills >= 300) return BESTIARY_WARDEN_RANKS[1];
  if (kills >= 1) return BESTIARY_WARDEN_RANKS[2];
  return BESTIARY_WARDEN_RANKS[3];
}

export const DAILY_ASTROLOGER_RANKS = Object.freeze([
  Object.freeze({ id: 'chief', rank: '紫微司天首席观星官', motto: '星历司天：多日星盘试炼皆创高分佳绩，岁差流转与群星轨迹已尽收眼底。' }),
  Object.freeze({ id: 'master', rank: '璇玑测轨掌历师', motto: '星历司天：已在多轮每日固定星盘中校准航向，同一片星空下尽显真章。' }),
  Object.freeze({ id: 'observer', rank: '微光记星巡历人', motto: '星历司天：首份每日试炼星历已镌刻留档，明天的固定种子正等候再战。' }),
  Object.freeze({ id: 'novice', rank: '初登星台候日生', motto: '星历司天：每日试炼采用全员同一起跑线种子，随时可登台书写今日最高纪录。' }),
]);

/** getDailyAstrologerRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getDailyAstrologerRank(dailyBests = {}) {
  const entries = dailyBests && typeof dailyBests === 'object' ? Object.values(dailyBests) : [];
  const days = entries.length;
  const maxScore = entries.reduce((best, item) => Math.max(best, Number(item?.score) || 0), 0);
  if (days >= 5 || maxScore >= 5000) return DAILY_ASTROLOGER_RANKS[0];
  if (days >= 2 || maxScore >= 2000) return DAILY_ASTROLOGER_RANKS[1];
  if (days >= 1) return DAILY_ASTROLOGER_RANKS[2];
  return DAILY_ASTROLOGER_RANKS[3];
}

export const ENDLESS_VOYAGER_RANKS = Object.freeze([
  Object.freeze({ id: 'polar', rank: '破晓极昼永恒领航官', motto: '远航勋阶：单局深空续航突破十分钟极昼阈值，星潮风浪皆为你让开航道。' }),
  Object.freeze({ id: 'captain', rank: '深空巡天破浪舰长', motto: '远航勋阶：已稳稳跨越五分钟星海突围航程，无尽星渊正向你敞开大门。' }),
  Object.freeze({ id: 'navigator', rank: '越夜穿云远航手', motto: '远航勋阶：已在深空怪潮中站稳脚跟，每一次走位都在刷新远航航标。' }),
  Object.freeze({ id: 'cadet', rank: '初离港湾观潮生', motto: '远航勋阶：星盘航程刚刚启锚，在星海突围与无尽星潮中不断延长生存纪录吧。' }),
]);

/** getEndlessVoyagerRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getEndlessVoyagerRank(bestTime = 0) {
  const sec = Math.max(0, Number(bestTime) || 0);
  if (sec >= 600) return ENDLESS_VOYAGER_RANKS[0];
  if (sec >= 300) return ENDLESS_VOYAGER_RANKS[1];
  if (sec >= 60) return ENDLESS_VOYAGER_RANKS[2];
  return ENDLESS_VOYAGER_RANKS[3];
}

export const HERO_FELLOWSHIP_RANKS = Object.freeze([
  Object.freeze({ id: 'trinity', rank: '三星齐聚破晓守夜团', motto: '星盟勋阶：小骨、星月女巫与夜影游侠全员集结，深空星盘的每一条航线皆可自由驰骋。' }),
  Object.freeze({ id: 'duo', rank: '双星并肩巡夜盟', motto: '星盟勋阶：两位守夜英雄已在星台轮值待命，第三颗守夜星辰正静候唤醒。' }),
  Object.freeze({ id: 'solo', rank: '孤星执炬启程者', motto: '星盟勋阶：首位守夜英雄已整装待发，收集骨片即可唤醒更多同行战友。' }),
  Object.freeze({ id: 'vigil', rank: '候星待醒守望生', motto: '星盟勋阶：星台静候守夜英雄集结，即刻踏入深空开启第一场突围吧。' }),
]);

/** getHeroFellowshipRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getHeroFellowshipRank(unlockedCount = 1, totalCount = CHARACTERS.length) {
  const count = Math.max(0, Math.floor(Number(unlockedCount) || 0));
  const total = Math.max(1, Math.floor(Number(totalCount) || CHARACTERS.length || 3));
  if (count >= total) return HERO_FELLOWSHIP_RANKS[0];
  if (count >= 2) return HERO_FELLOWSHIP_RANKS[1];
  if (count >= 1) return HERO_FELLOWSHIP_RANKS[2];
  return HERO_FELLOWSHIP_RANKS[3];
}

export const BONE_TREASURY_RANKS = Object.freeze([
  Object.freeze({ id: 'sovereign', rank: '星渊万骨大司库', motto: '司库勋阶：深空骨片宝库充盈如银河星沙，足以随心锻造任何星舰秘武与守夜圣契。' }),
  Object.freeze({ id: 'chancellor', rank: '巡天丰饶掌库官', motto: '司库勋阶：星舰金库已积蓄可观骨片储备，工坊高阶强化正待逐一点亮。' }),
  Object.freeze({ id: 'steward', rank: '拾骨聚星司储员', motto: '司库勋阶：首批深空战利骨片已妥善入库，再闯几轮怪潮即可兑付新秘技。' }),
  Object.freeze({ id: 'gleaner', rank: '初攒微骨巡夜生', motto: '司库勋阶：骨片行囊刚刚开启，在星海突围与成就里程碑中即可丰盈库藏。' }),
]);

/** getBoneTreasuryRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getBoneTreasuryRank(bones = 0) {
  const amount = Math.max(0, Math.floor(Number(bones) || 0));
  if (amount >= 1500) return BONE_TREASURY_RANKS[0];
  if (amount >= 500) return BONE_TREASURY_RANKS[1];
  if (amount >= 100) return BONE_TREASURY_RANKS[2];
  return BONE_TREASURY_RANKS[3];
}

export const ARSENAL_ASCENDANT_RANKS = Object.freeze([
  Object.freeze({ id: 'overlord', rank: '双曜超武大司械', motto: '司械勋阶：单局贯通多重超武共鸣与高阶星轨，深空武库已在你手中臻至化境。' }),
  Object.freeze({ id: 'awakened', rank: '超武觉醒掌械官', motto: '司械勋阶：成功唤醒超武星环或突破十级阈值，秘武共鸣正撕开永夜怪潮。' }),
  Object.freeze({ id: 'tuner', rank: '铸骨调律司械员', motto: '司械勋阶：已初步构建局内骨技组合，凑齐对应配方即可唤醒超武形态。' }),
  Object.freeze({ id: 'initiate', rank: '初佩骨刃见习生', motto: '司械勋阶：收集金星提升等级并搭配共鸣秘技，即可解锁四大超武终极形态。' }),
]);

/** getArsenalAscendantRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getArsenalAscendantRank(evolutionsCount = 0, runLevel = 1) {
  const evos = Math.max(0, Math.floor(Number(evolutionsCount) || 0));
  const lvl = Math.max(1, Math.floor(Number(runLevel) || 1));
  if (evos >= 2 || (evos >= 1 && lvl >= 15)) return ARSENAL_ASCENDANT_RANKS[0];
  if (evos >= 1 || lvl >= 10) return ARSENAL_ASCENDANT_RANKS[1];
  if (lvl >= 4) return ARSENAL_ASCENDANT_RANKS[2];
  return ARSENAL_ASCENDANT_RANKS[3];
}

export const SCORE_SOVEREIGN_RANKS = Object.freeze([
  Object.freeze({ id: 'apex', rank: '太微天榜大司勋', motto: '星榜勋阶：最高战绩突破一万五千分天榜极境，你的名字已镌刻在深空群星之巅。' }),
  Object.freeze({ id: 'radiant', rank: '璇玑耀榜掌勋官', motto: '星榜勋阶：最高得分稳居六千分高阶星列，连斩与超武节奏已炉火纯青。' }),
  Object.freeze({ id: 'rising', rank: '破夜登榜司录员', motto: '星榜勋阶：已在永夜星盘留下亮眼积分纪录，保持高连斩可令得分倍增。' }),
  Object.freeze({ id: 'challenger', rank: '初试锋芒候榜生', motto: '星榜勋阶：星榜高分纪录虚位以待，串联连斩与祭坛狂飙即可冲击更高星阶。' }),
]);

/** getScoreSovereignRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getScoreSovereignRank(bestScore = 0) {
  const score = Math.max(0, Math.floor(Number(bestScore) || 0));
  if (score >= 15000) return SCORE_SOVEREIGN_RANKS[0];
  if (score >= 6000) return SCORE_SOVEREIGN_RANKS[1];
  if (score >= 1500) return SCORE_SOVEREIGN_RANKS[2];
  return SCORE_SOVEREIGN_RANKS[3];
}

export const CENTENNIAL_STAR_PANTHEON_RANKS = Object.freeze([
  Object.freeze({ id: 'supreme', rank: '百版星渊万神大统帅', motto: '百版总冕：全英雄、全成就与工坊满阶秘技尽数登顶，你已是永夜星海不朽的破晓传奇！' }),
  Object.freeze({ id: 'marshal', rank: '百版巡天耀世星帅', motto: '百版总冕：星舰战力与荣誉殿堂已过半圆满，深空万神总冕正向你闪耀。' }),
  Object.freeze({ id: 'vanguard', rank: '百版破夜先锋星将', motto: '百版总冕：已在英雄集结、工坊锻造与成就征途中崭露锋芒，继续向深空进发吧。' }),
  Object.freeze({ id: 'novice', rank: '百版初航守夜新星', motto: '百版总冕：星渊万神殿的大门已然敞开，解锁英雄、强化工坊与达成成就即可晋升总冕。' }),
]);

/** getCentennialStarPantheonRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getCentennialStarPantheonRank(save = {}) {
  const heroes = Array.isArray(save?.unlockedCharacters) ? save.unlockedCharacters.length : 0;
  const achs = Array.isArray(save?.achievements) ? save.achievements.length : 0;
  const metaMax = META_UPGRADES.reduce((sum, item) => sum + (Number(item.max) || 0), 0);
  const metaLvl = META_UPGRADES.reduce((sum, item) => sum + Math.max(0, Math.min(Number(item.max) || 0, Math.floor(Number(save?.meta?.[item.id]) || 0))), 0);
  const points = heroes + achs + metaLvl;
  if (heroes >= CHARACTERS.length && achs >= ACHIEVEMENTS.length && metaMax > 0 && metaLvl >= metaMax) return CENTENNIAL_STAR_PANTHEON_RANKS[0];
  if (points >= 18) return CENTENNIAL_STAR_PANTHEON_RANKS[1];
  if (points >= 5) return CENTENNIAL_STAR_PANTHEON_RANKS[2];
  return CENTENNIAL_STAR_PANTHEON_RANKS[3];
}

export const EXPEDITION_VANGUARD_RANKS = Object.freeze([
  Object.freeze({ id: 'commander', rank: '百战破晓远征统帅', motto: '远征勋阶：二十轮深空出征且成功迎来破晓，永夜星盘的每一道航标都铭记你的足迹。' }),
  Object.freeze({ id: 'veteran', rank: '星海突围老练先驱', motto: '远征勋阶：历经多轮怪潮淬炼或已突破黎明防线，深空航线愈发游刃有余。' }),
  Object.freeze({ id: 'ranger', rank: '快乐biubiubiu巡夜队员', motto: '远征勋阶：已多次重返永夜星盘，每一局带回的骨片都在让下次出征更强。' }),
  Object.freeze({ id: 'rookie', rank: '初踏星盘守夜新锐', motto: '远征勋阶：深空远征刚刚拉响号角，每一次出航都会积累宝贵的实战历练。' }),
]);

/** getExpeditionVanguardRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getExpeditionVanguardRank(runs = 0, hasWon = false) {
  const count = Math.max(0, Math.floor(Number(runs) || 0));
  const won = Boolean(hasWon);
  if (count >= 20 && won) return EXPEDITION_VANGUARD_RANKS[0];
  if (count >= 8 || won) return EXPEDITION_VANGUARD_RANKS[1];
  if (count >= 2) return EXPEDITION_VANGUARD_RANKS[2];
  return EXPEDITION_VANGUARD_RANKS[3];
}

export const SLAYER_LEGEND_RANKS = Object.freeze([
  Object.freeze({ id: 'godslayer', rank: '星渊万军破阵神将', motto: '司讨勋阶：累计击溃两千五百名深空敌影，漫天怪潮在你的锋芒下如晨雾消散。' }),
  Object.freeze({ id: 'champion', rank: '巡天千斩荡魔统领', motto: '司讨勋阶：累计斩获突破八百大关，骨弹与雷霆所至皆成坦途。' }),
  Object.freeze({ id: 'striker', rank: '破夜百斩先锋卫', motto: '司讨勋阶：已在永夜星盘清扫逾百敌影，战技节奏正愈发凌厉。' }),
  Object.freeze({ id: 'recruit', rank: '初试骨锋清道生', motto: '司讨勋阶：讨伐计数刚刚开启，迎击一波波深空怪潮即可晋升司讨官阶。' }),
]);

/** getSlayerLegendRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getSlayerLegendRank(totalKills = 0) {
  const kills = Math.max(0, Math.floor(Number(totalKills) || 0));
  if (kills >= 2500) return SLAYER_LEGEND_RANKS[0];
  if (kills >= 800) return SLAYER_LEGEND_RANKS[1];
  if (kills >= 150) return SLAYER_LEGEND_RANKS[2];
  return SLAYER_LEGEND_RANKS[3];
}

export const SYNERGY_SCHOLAR_RANKS = Object.freeze([
  Object.freeze({
    id: 'synergy-grandmaster',
    rank: '四象超武大宗师',
    motto: '共鸣勋阶：月蚀星轮、雷霆永动、碎骨弹幕与极寒星爆的星轨律令已融会贯通，举手投足皆可引动四象超武天象。',
  }),
  Object.freeze({
    id: 'synergy-conductor',
    rank: '星轨共鸣掌律官',
    motto: '共鸣勋阶：已亲手唤醒超武进化的璀璨回路，主副秘技在永夜星海中彼此呼应、化作破阵锋芒。',
  }),
  Object.freeze({
    id: 'synergy-adept',
    rank: '秘技调谐司律员',
    motto: '共鸣勋阶：已踏入星海战阵参悟秘技搭配，凑齐四象进化配方即可在升级瞬间觉醒超武形态。',
  }),
  Object.freeze({
    id: 'synergy-initiate',
    rank: '初窥共鸣见习生',
    motto: '共鸣勋阶：四道超武星图正静候点亮，在冒险中升级核心秘技与辅助词条即可触发华丽进化。',
  }),
]);

/** getSynergyScholarRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getSynergyScholarRank(save = {}) {
  const ach = Array.isArray(save?.achievements) ? save.achievements : [];
  const hasSynergy = ach.includes('synergy');
  const hasWin = ach.includes('win');
  const runs = Math.max(0, Math.floor(Number(save?.stats?.runs) || 0));
  const metaTotal = Object.values(save?.meta || {}).reduce((sum, v) => sum + Math.max(0, Math.floor(Number(v) || 0)), 0);
  if (hasSynergy && (hasWin || runs >= 5 || metaTotal >= 12)) return SYNERGY_SCHOLAR_RANKS[0];
  if (hasSynergy || metaTotal >= 8) return SYNERGY_SCHOLAR_RANKS[1];
  if (runs >= 1 || metaTotal >= 1) return SYNERGY_SCHOLAR_RANKS[2];
  return SYNERGY_SCHOLAR_RANKS[3];
}

export const ASTRAL_WONDER_SEEKER_RANKS = Object.freeze([
  Object.freeze({
    id: 'wonder-sovereign',
    rank: '巡天圣坛奇遇宗师',
    motto: '奇遇勋阶：狂热、圣辉与丰饶圣坛的浑天律动及流星奇遇礼匣尽归掌控，深空星象处处皆是你的赐福坐标。',
  }),
  Object.freeze({
    id: 'wonder-hierophant',
    rank: '星匣祝祷司仪官',
    motto: '奇遇勋阶：已多次在永夜星海中叩响星穹圣坛、拆封天降流星礼匣，善借天象奇遇逆转战局。',
  }),
  Object.freeze({
    id: 'wonder-wayfarer',
    rank: '寻星叩坛远航客',
    motto: '奇遇勋阶：已在星海征途中邂逅圣坛光环与流星礼匣，站入浑天仪法阵即可唤醒强力星辉祝祷。',
  }),
  Object.freeze({
    id: 'wonder-novice',
    rank: '初瞻星坛见习生',
    motto: '奇遇勋阶：星穹圣坛与流星奇遇礼匣正散落在深空航道，启程探索即可收获治愈、狂热与丰饶馈赠。',
  }),
]);

/** getAstralWonderSeekerRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getAstralWonderSeekerRank(save = {}) {
  const ach = Array.isArray(save?.achievements) ? save.achievements : [];
  const runs = Math.max(0, Math.floor(Number(save?.stats?.runs) || 0));
  const bestTime = Math.max(0, Number(save?.stats?.bestTime) || 0);
  if ((ach.includes('win') && runs >= 5) || bestTime >= 600 || runs >= 12) return ASTRAL_WONDER_SEEKER_RANKS[0];
  if (runs >= 4 || bestTime >= 240) return ASTRAL_WONDER_SEEKER_RANKS[1];
  if (runs >= 1 || bestTime >= 60) return ASTRAL_WONDER_SEEKER_RANKS[2];
  return ASTRAL_WONDER_SEEKER_RANKS[3];
}

export const TACTICAL_QUARTERMASTER_RANKS = Object.freeze([
  Object.freeze({
    id: 'quartermaster-sovereign',
    rank: '星令皇家总军需官',
    motto: '军需勋阶：九喵皇家星令与战术遗物储备充盈，复活圣章、星灵蜜露与超导磁极随时护航深空远征。',
  }),
  Object.freeze({
    id: 'quartermaster-marshal',
    rank: '巡天战备掌印使',
    motto: '军需勋阶：战术补给仓已整备就绪，危急时刻善用快捷键即可瞬间重整护盾或吸附漫天星芒。',
  }),
  Object.freeze({
    id: 'quartermaster-steward',
    rank: '星港补给司务员',
    motto: '军需勋阶：已建立初具规模的星际战术补给，在冒险途中灵活调配道具可大幅提升容错。',
  }),
  Object.freeze({
    id: 'quartermaster-cadet',
    rank: '轻装待发新锐卫',
    motto: '军需勋阶：战术行囊轻装待发，可在星港商城补充复活章与蜜露，亦可凭纯熟走位直面永夜星潮。',
  }),
]);

/** getTacticalQuartermasterRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getTacticalQuartermasterRank({ items = {}, starPassActive = false, runs = 0 } = {}) {
  const totalItems = Object.values(items || {}).reduce((sum, v) => sum + Math.max(0, Math.floor(Number(v) || 0)), 0);
  const runCount = Math.max(0, Math.floor(Number(runs) || 0));
  if ((starPassActive && totalItems >= 3) || totalItems >= 8) return TACTICAL_QUARTERMASTER_RANKS[0];
  if (starPassActive || totalItems >= 4) return TACTICAL_QUARTERMASTER_RANKS[1];
  if (totalItems >= 1 || runCount >= 1) return TACTICAL_QUARTERMASTER_RANKS[2];
  return TACTICAL_QUARTERMASTER_RANKS[3];
}

export const NEMESIS_HUNTER_RANKS = Object.freeze([
  Object.freeze({
    id: 'nemesis-marshall',
    rank: '三阶骨王破灭统帅',
    motto: '猎魔勋阶：已正面击溃永夜骨王并涤荡上千星渊魔物，提灯守墓人、腐败骑士与五大魔群皆难挡你的星锋。',
  }),
  Object.freeze({
    id: 'nemesis-slayer',
    rank: '永夜斩首狩魔官',
    motto: '猎魔勋阶：已深谙三阶段领主与五大怪物的蓄力破绽，在星渊围城中进退自如、精准斩首。',
  }),
  Object.freeze({
    id: 'nemesis-ranger',
    rank: '星渊巡猎突击卫',
    motto: '猎魔勋阶：已与骷髅法师、海胆水雷与硝基冲锋车正面交锋，熟悉红色预警圈即可从容反击。',
  }),
  Object.freeze({
    id: 'nemesis-scout',
    rank: '初探墓园见习猎手',
    motto: '猎魔勋阶：星渊六相魔物图鉴已展开，留意领主阶段切换与蓄力红圈即可稳步突破重围。',
  }),
]);

/** getNemesisHunterRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getNemesisHunterRank(save = {}) {
  const ach = Array.isArray(save?.achievements) ? save.achievements : [];
  const hasWin = ach.includes('win');
  const kills = Math.max(0, Math.floor(Number(save?.stats?.kills) || 0));
  const bestTime = Math.max(0, Number(save?.stats?.bestTime) || 0);
  if (hasWin && kills >= 1000) return NEMESIS_HUNTER_RANKS[0];
  if (hasWin || bestTime >= 540 || kills >= 600) return NEMESIS_HUNTER_RANKS[1];
  if (kills >= 100 || bestTime >= 180) return NEMESIS_HUNTER_RANKS[2];
  return NEMESIS_HUNTER_RANKS[3];
}

export const FRENZY_STREAK_RANKS = Object.freeze([
  Object.freeze({
    id: 'frenzy-warlord',
    rank: '百连破军星怒战神',
    motto: '狂澜勋阶：烈阳星怒光环与狂暴连斩横扫星渊，疾风骤雨般的火力压制令整片夜空为之震颤。',
  }),
  Object.freeze({
    id: 'frenzy-vanguard',
    rank: '疾电连斩破阵统领',
    motto: '狂澜勋阶：连斩节拍行云流水，高燃光环金铃齐鸣，于万军丛中杀出璀璨星轨。',
  }),
  Object.freeze({
    id: 'frenzy-striker',
    rank: '锋芒连击突袭卫',
    motto: '狂澜勋阶：已打出连贯清场节奏，借助狂热圣坛与走位聚怪可进一步冲击更高连斩纪录。',
  }),
  Object.freeze({
    id: 'frenzy-spark',
    rank: '蓄势待发整备生',
    motto: '狂澜勋阶：稳扎稳打积蓄星芒火力，保持不间断击败满十连即可唤醒烈阳连斩金铃光环。',
  }),
]);

/** getFrenzyStreakRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getFrenzyStreakRank({ maxCombo = 0, kills = 0 } = {}) {
  const combo = Math.max(0, Math.floor(Number(maxCombo) || 0));
  const totalKills = Math.max(0, Math.floor(Number(kills) || 0));
  if (combo >= 80 || totalKills >= 320) return FRENZY_STREAK_RANKS[0];
  if (combo >= 35 || totalKills >= 160) return FRENZY_STREAK_RANKS[1];
  if (combo >= 10 || totalKills >= 45) return FRENZY_STREAK_RANKS[2];
  return FRENZY_STREAK_RANKS[3];
}

export const UPGRADE_ORACLE_RANKS = Object.freeze([
  Object.freeze({
    id: 'oracle-grandmaster',
    rank: '星盘满阶司命大宗师',
    motto: '司命勋阶：多重超武星轨已同时轰鸣运转，每一次升级抉择都在将星渊战阵推向巅峰形态。',
  }),
  Object.freeze({
    id: 'oracle-archon',
    rank: '超武觉醒掌星官',
    motto: '司命勋阶：核心秘技已迈入超武觉醒或高阶共鸣，继续补齐暴击、极速与范围词条即可主宰战局。',
  }),
  Object.freeze({
    id: 'oracle-adept',
    rank: '星轨筑基司仪员',
    motto: '司命勋阶：攻防星轨初具雏形，留意带有超武共鸣提示的秘技卡片即可提前锁定进化路线。',
  }),
  Object.freeze({
    id: 'oracle-novice',
    rank: '初启星盘见习生',
    motto: '司命勋阶：第一缕星芒已注入星盘，任选顺手的异能武器与生存强化，逐步构筑你的专属流派。',
  }),
]);

/** getUpgradeOracleRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getUpgradeOracleRank({ level = 1, evolutionsCount = 0, activeUpgradeCount = 0 } = {}) {
  const lvl = Math.max(1, Math.floor(Number(level) || 1));
  const evos = Math.max(0, Math.floor(Number(evolutionsCount) || 0));
  const ups = Math.max(0, Math.floor(Number(activeUpgradeCount) || 0));
  if (evos >= 2 || lvl >= 14) return UPGRADE_ORACLE_RANKS[0];
  if (evos >= 1 || lvl >= 8) return UPGRADE_ORACLE_RANKS[1];
  if (lvl >= 3 || ups >= 2) return UPGRADE_ORACLE_RANKS[2];
  return UPGRADE_ORACLE_RANKS[3];
}

export const STAR_MEW_BOND_RANKS = Object.freeze([
  Object.freeze({
    id: 'mew-royal-admiral',
    rank: '九喵皇家星航大宗师',
    motto: '星宠勋阶：九喵已佩上宇航通讯金铃与领航王冠，与你并肩穿越无数超新星风暴直至黎明破晓。',
  }),
  Object.freeze({
    id: 'mew-wing-navigator',
    rank: '双翼巡星领航官',
    motto: '星宠勋阶：喷气星爪弹幕与英雄火力默契交织，深空巡航中的每一次圣坛狂热都有九喵振翼喝彩。',
  }),
  Object.freeze({
    id: 'mew-paw-escort',
    rank: '星爪护航同行客',
    motto: '星宠勋阶：九喵宇航舱面罩泛起柔光，紧贴你的侧翼自动发射追踪星爪，替你分担怪潮压力。',
  }),
  Object.freeze({
    id: 'mew-cabin-novice',
    rank: '初遇星宠见习生',
    motto: '星宠勋阶：九喵刚系好宇航领结准备随船出征，开启星海突围或无尽星潮即可召唤它伴飞助战。',
  }),
]);

/** getStarMewBondRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getStarMewBondRank({ runs = 0, bestTime = 0, hasStarPass = false, won = false } = {}) {
  const totalRuns = Math.max(0, Math.floor(Number(runs) || 0));
  const bt = Math.max(0, Number(bestTime) || 0);
  if ((won && (hasStarPass || totalRuns >= 8 || bt >= 360)) || (hasStarPass && bt >= 300)) return STAR_MEW_BOND_RANKS[0];
  if (won || hasStarPass || bt >= 210 || totalRuns >= 5) return STAR_MEW_BOND_RANKS[1];
  if (totalRuns >= 1 || bt >= 45) return STAR_MEW_BOND_RANKS[2];
  return STAR_MEW_BOND_RANKS[3];
}

export const TACTICAL_RELIC_ORIGIN_TALES = Object.freeze({
  revive_ankh: '来历秘闻：由黎明邮局铜钟余金与凤凰星云羽屑共铸，专为不愿在破晓前倒下的守夜人留住最后一口暖息。',
  star_magnet: '来历秘闻：九喵拆下旧导航仪的马蹄星磁芯改装而成，轻轻一按便能让散落旋臂的金色星尘乘风归巢。',
  cosmic_nova: '来历秘闻：星巫将蟹状超新星的一滴初生曙光封入琉璃星瓶，碎裂瞬间如万灯齐明、荡平周遭暗潮。',
  aegis_tonic: '来历秘闻：取第二章温室破晓花晨露与星海薄荷调配的圣盾甘露，饮下后周身会绽开四瓣翡翠护身花盾。',
});

/** getTacticalRelicOriginTale：根据查询条件与状态安全解析并返回目标数据。 */
export function getTacticalRelicOriginTale(itemId) {
  if (!itemId) return '';
  return TACTICAL_RELIC_ORIGIN_TALES[itemId] || '';
}

export const RELIC_ALCHEMIST_RANKS = Object.freeze([
  Object.freeze({
    id: 'alchemist-sovereign',
    rank: '星匣炼金司宝大宗师',
    motto: '炼宝勋阶：工坊永久星纹与战术圣物尽皆炉火纯青，举手投足间皆可化星尘为破晓奇珍。',
  }),
  Object.freeze({
    id: 'alchemist-master',
    rank: '秘匣调律掌宝官',
    motto: '炼宝勋阶：多项永久强化与战术秘宝已融会贯通，面对三阶段骨王亦能从容调遣星匣之力。',
  }),
  Object.freeze({
    id: 'alchemist-adept',
    rank: '携珍巡夜试宝客',
    motto: '炼宝勋阶：已在工坊点亮首批永久星纹，善用战术栏中的星磁、圣盾与星爆即可逆转危局。',
  }),
  Object.freeze({
    id: 'alchemist-novice',
    rank: '初启星匣见习生',
    motto: '炼宝勋阶：星海工坊的炼金炉火刚刚升起，带回骨片即可锻造永久属性并解锁战术圣物秘闻。',
  }),
]);

/** getRelicAlchemistRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getRelicAlchemistRank({ metaTotalLevels = 0, achievementsCount = 0, bestScore = 0 } = {}) {
  const m = Math.max(0, Math.floor(Number(metaTotalLevels) || 0));
  const a = Math.max(0, Math.floor(Number(achievementsCount) || 0));
  const sc = Math.max(0, Number(bestScore) || 0);
  if (m >= 16 || (m >= 10 && a >= 6) || sc >= 15000) return RELIC_ALCHEMIST_RANKS[0];
  if (m >= 8 || a >= 4 || sc >= 6000) return RELIC_ALCHEMIST_RANKS[1];
  if (m >= 2 || a >= 1 || sc >= 1200) return RELIC_ALCHEMIST_RANKS[2];
  return RELIC_ALCHEMIST_RANKS[3];
}

export const ENEMY_DAWN_ORIGIN_STORIES = Object.freeze({
  ghost: '睡前身世：原本是苔灯站台误点时刻表上飘落的粉笔圈，每逢深夜就在星海里迷迷糊糊找人问路，被星光轻轻拍醒后会化作一缕暖白星尘。',
  bat: '睡前身世：除夕烟花匣里没来得及升空的小爆竹，长出一对涂鸦小蝠翼在彗尾间乱窜，只要听见清脆铃声就会害羞地放慢脚步。',
  slime: '睡前身世：鲸落书库墨水瓶里滚出来的一滴星空果冻，圆滚滚的肚子里裹着没写完的标点符号，蹦跳时还会溅起微甜的果味星沫。',
  mage: '睡前身世：借月剧场后台走丢的发条木偶司仪，披着旧丝绒幕布练习抛接彩球，最佩服能看穿它弹道节拍的灵巧舞伴。',
  charger: '睡前身世：钟楼停摆那天溜出来的急脾气发条闹钟，总以为再不冲快一点就会错过明早的日出，绕开它的直线冲锋就能让它喘口气。',
  sentinel: '睡前身世：原本是黎明邮局金库大门上的黄铜门环卫兵，总把路过的流星当成没登记的访客，敲响它的盾牌就像按响了早安门铃。',
  wraith: '睡前身世：裁缝铺遗落在夜风里的两弯银月剪刀影，在星云间飞快穿梭只是想把凌乱的夜幕裁成整齐的晨曦窗帘。',
  prism: '睡前身世：老天文台穹顶下那盏爱转圈的八音盒三棱镜，每逢高阶星潮就会唱着歌把星光拆成彩色糖果抛向四周。',
  valkyrie: '睡前身世：借月剧场芭蕾八音盒顶端的金翼领舞偶，每逢深空星风起舞就会旋出两片闪亮的羽毛书签。',
  colossus: '睡前身世：海崖防波堤旁帮老船长搬运石锚的发条石像鬼，怀里揣着三块舍不得放下的幸运鹅卵星石。',
  leviathan: '睡前身世：鲸落图书馆穹顶画卷里游出来的发光小纸鲸，喜欢吹出圆滚滚的蓝色星泡泡和夜航人捉迷藏。',
  pikamouse: '睡前身世：第一只雷灯萤从引航员忘在窗台上的试电灯里钻出来，学会了用腹光答复夜班铃。',
  snowking: '睡前身世：旧冷库的管道结了第一场霜，一枚会响的冰泡脱离管壁，长成了冰铃。',
  tmallcat: '睡前身世：夜印铺的一页湿航图被风揭起，向窗外一折，便长出两片墨翅。',
  jddog: '睡前身世：一束退役道岔的校准光撞进废铜管，次日清晨自己滑进了收发轨。',
  squirturtle: '睡前身世：废弃的量水壶没有被打碎，暖潮涌进壶嘴，长成了一尾会吐泡的小鱼。',
  foxspirit: '睡前身世：戏棚打烊时余音穿过一片挂起的暗纱，风停以后出现了会扇动的半月轮廓。',
  monkeyking: '睡前身世：原来是塔顶的一根校准针，春雷打过后钻出一对薄铜翼。',
  leafninja: '睡前身世：旧气象室裁下的试风纸恰好吹进两股相反的气流，纸角在风中自己折成了翅。',
  charwyvern: '睡前身世：旧检修梯上挂的提灯裂了缝，两缕热风钻过灯框，长成一对薄翅。',
  gengarghost: '睡前身世：旧复式气闸第一次照进弱紫探灯时，地面的反光收拢成许多触手。',
  bullking: '睡前身世：歇班的鼓风井盖漏了半宿余风。守夜人照过去时，井盖已经长成巨鲸的背。',
  psychicmew: '睡前身世：校镜师忘了把四面废镜收回仓库，四道晨光一聚，便带着镜片飞出了窗。',
  strawpirate: '睡前身世：港务员卸下一只弹簧垫留在礁石上，第二天一早废壳便在石缝间横着跑。',
  reindeerdoc: '睡前身世：水门脱落的一截珊瑚搭上一枚陶锥空壳，涨潮时带着壳向上攀了四寸。',
  ggbondpig: '睡前身世：一滴渗进星砂的枫蜜长出细长触须，捡了最初那粒方糖当壳。',
  superqiang: '睡前身世：一片陨铁坠进干船坞的螃蟹洞，卷潮来时，洞口探出了两只石棱钳。',
  totorospirit: '睡前身世：第一张会自己鼓风的旧帆在灰雨里丢了绳结，向上一跃，沿着热流滑进菜市。',
  sootsprite: '睡前身世：制盐盘里有片糖霜迟迟不化，到第二天翻过盘沿，原来长了五只软足。',
  nofaceghost: '睡前身世：无人的小码头留着一条没收起的测潮纱，雾涨之后，那条纱已经游到了别的泊位。',
  calciferflame: '睡前身世：没人再给旧暖轨添燃石，一点没散尽的蓝火却和扣着的铜盆一同爬走了。',
  saiyangoku: '睡前身世：屋顶的玄铜日晷第一次照到极昼时，一圈刻度脱离台座，浮在山壁投下针影。',
  dragonkoron: '睡前身世：最早的轨道工从回流沟里捞起一段弯尺，刻度在手里一游，就从窗下滑回了水。',
  ultrahero: '睡前身世：落潮后留下两枚并排亮起的标位棱镜，它们拆下底座就浮上了雾面。',
  baltanclaw: '睡前身世：夜里一块走失的浮冰卡住了左岸水门。天一亮，两个冰角扣住了门框开始横走。',
  boss: '睡前身世：汇聚整片长夜未拆焦虑与旧钟摆重锤的守夜骨王，三顶王冠下其实藏着一颗盼望有人替它敲响破晓晨钟的柔软旧芯。',
});

/** getEnemyDawnOriginStory：根据查询条件与状态安全解析并返回目标数据。 */
export function getEnemyDawnOriginStory(enemyId) {
  if (!enemyId) return '';
  return ENEMY_DAWN_ORIGIN_STORIES[enemyId] || '';
}

export const STAR_LORE_CHRONICLER_RANKS = Object.freeze([
  Object.freeze({
    id: 'star-lore-grandmaster',
    rank: '寰宇星史修撰大宗师',
    motto: '星史勋阶：六卷星海纪事、三位同伴誓约与全图鉴睡前身世尽数收齐，永夜星盘与黎明邮局的双重历史已由你合卷成书。',
  }),
  Object.freeze({
    id: 'star-lore-historiographer',
    rank: '星盘掌故编修官',
    motto: '星史勋阶：半数以上的星海纪事与邮局附信已被点亮，暗潮怪物的来历与克制之道皆了然于胸。',
  }),
  Object.freeze({
    id: 'star-lore-seeker',
    rank: '寻星问迹采风客',
    motto: '星史勋阶：已在手账中翻开首批星海纪事与怪物身世，继续深入猎户旋臂即可解锁更多跨界附信。',
  }),
  Object.freeze({
    id: 'star-lore-novice',
    rank: '初翻星卷见习生',
    motto: '星史勋阶：星海编年史的第一页正泛着微光，完成首局冒险或唤醒新同伴即可陆续揭晓深空往事。',
  }),
]);

/** getStarLoreChroniclerRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getStarLoreChroniclerRank({ unlockedChronicles = 0, achievementsCount = 0, unlockedHeroes = 1, wins = 0 } = {}) {
  const ch = Math.max(0, Math.floor(Number(unlockedChronicles) || 0));
  const ac = Math.max(0, Math.floor(Number(achievementsCount) || 0));
  const hr = Math.max(1, Math.floor(Number(unlockedHeroes) || 1));
  const wn = Math.max(0, Math.floor(Number(wins) || 0));
  if (ch >= 6 && (wn >= 1 || ac >= 6) && hr >= 3) return STAR_LORE_CHRONICLER_RANKS[0];
  if (ch >= 4 || ac >= 4 || hr >= 2) return STAR_LORE_CHRONICLER_RANKS[1];
  if (ch >= 2 || ac >= 1) return STAR_LORE_CHRONICLER_RANKS[2];
  return STAR_LORE_CHRONICLER_RANKS[3];
}

export const HERO_NIGHT_WATCH_DIARIES = Object.freeze({
  bone: Object.freeze({
    vigil: '守夜手记 · 小骨：「我把金色小皇冠擦得锃亮，今晚要是哪颗流星迷了路，一眼就能认出我的落脚点。」',
    dawn: '守夜手记 · 小骨（已见破晓）：「原来第五分钟的天边真的会泛起橘子糖色！下次还要带九喵一起接住第一束晨光。」',
  }),
  witch: Object.freeze({
    vigil: '守夜手记 · 星巫：「悬浮魔导书夹着第二章花房寄来的干花书签，每念完一页咒文，星云就会安静一分。」',
    dawn: '守夜手记 · 星巫（已见破晓）：「极光散去时，我把今夜收集的星轨抄进了黎明回信，连最冷的彗尾都变暖了。」',
  }),
  rogue: Object.freeze({
    vigil: '守夜手记 · 夜兔：「双刃护手上的疾风铃一响，连最急躁的发条闹钟怪都追不上我的残影。」',
    dawn: '守夜手记 · 夜兔（已见破晓）：「穿过整片暗潮替黎明邮局送达了加急晨报，兔耳上的薄荷结还沾着银河的晨露呢！」',
  }),
});

/** getHeroNightWatchDiary：根据查询条件与状态安全解析并返回目标数据。 */
export function getHeroNightWatchDiary(heroId = 'bone', save = null) {
  const entry = HERO_NIGHT_WATCH_DIARIES[heroId] || HERO_NIGHT_WATCH_DIARIES.bone;
  const reachedDawn = Boolean((save?.stats?.wins || 0) >= 1 || save?.achievements?.includes?.('win'));
  return reachedDawn ? entry.dawn : entry.vigil;
}

export const NIGHT_WATCH_SENTINEL_RANKS = Object.freeze([
  Object.freeze({
    id: 'sentinel-sovereign',
    rank: '永夜三冠守望大统领',
    motto: '守夜勋阶：小骨、星巫与夜兔三位守夜同伴尽皆觉醒并见证破晓，整座星海防线固若金汤。',
  }),
  Object.freeze({
    id: 'sentinel-commander',
    rank: '星垣秉烛巡夜官',
    motto: '守夜勋阶：已唤醒多位同伴并数次击退暗潮首领，守夜手记里写满了并肩作战的默契。',
  }),
  Object.freeze({
    id: 'sentinel-warden',
    rank: '执灯列阵守更卫',
    motto: '守夜勋阶：已踏出守夜巡航的坚实一步，积攒骨片即可唤醒星巫与夜兔共守长夜。',
  }),
  Object.freeze({
    id: 'sentinel-novice',
    rank: '初披星氅守夜生',
    motto: '守夜勋阶：金色小皇冠与太空绒靴已穿戴整齐，推开星盘大门即可写下第一页守夜手记。',
  }),
]);

/** getNightWatchSentinelRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getNightWatchSentinelRank({ unlockedHeroes = 1, runs = 0, wins = 0, bosses = 0 } = {}) {
  const hr = Math.max(1, Math.floor(Number(unlockedHeroes) || 1));
  const rn = Math.max(0, Math.floor(Number(runs) || 0));
  const wn = Math.max(0, Math.floor(Number(wins) || 0));
  const bs = Math.max(0, Math.floor(Number(bosses) || 0));
  if (hr >= 3 && (wn >= 1 || bs >= 2)) return NIGHT_WATCH_SENTINEL_RANKS[0];
  if (hr >= 2 || wn >= 1 || bs >= 1 || rn >= 5) return NIGHT_WATCH_SENTINEL_RANKS[1];
  if (rn >= 1) return NIGHT_WATCH_SENTINEL_RANKS[2];
  return NIGHT_WATCH_SENTINEL_RANKS[3];
}

export const ASTRAL_WONDER_FIELD_NOTES = Object.freeze({
  frenzy: '勘星手记：「小骨把皇冠贴在星怒圣坛边听过——里面封存着半人马座三合星跃迁时的鼓点，一踩上去连投骨都会唱起快板。」',
  radiance: '勘星手记：「星巫认出辉光圣坛底座刻着黎明邮局花房的叶脉纹，温热的薄荷星雾一漫开，再冷的暗夜擦伤也会慢慢愈合。」',
  wealth: '勘星手记：「九喵每次路过星财圣坛都会开心摇晃尾尖星铃，四散在星云暗角里的金星立刻排着队跳进宇航小背包。」',
  meteor_pod: '勘星手记：「夜兔说流星奇遇礼匣系着月光剧场的同款金丝带，敲开匣盖时蹦出的草莓爱心还带着刚出炉的甜香。」',
});

/** getAstralWonderFieldNote：根据查询条件与状态安全解析并返回目标数据。 */
export function getAstralWonderFieldNote(wonderId = '') {
  return ASTRAL_WONDER_FIELD_NOTES[wonderId] || '';
}

export const COSMIC_CARTOGRAPHER_RANKS = Object.freeze([
  Object.freeze({
    id: 'cartographer-grandmaster',
    rank: '四象星域测绘大宗师',
    motto: '测绘勋阶：已踏遍深空脉冲双星与球状星团并见证破晓，整幅永夜星海航图尽收卷中。',
  }),
  Object.freeze({
    id: 'cartographer-navigator',
    rank: '双垣航标司星官',
    motto: '测绘勋阶：已在多轮远征中点亮数处深空圣坛与星史坐标，距离绘完终极星图仅一步之遥。',
  }),
  Object.freeze({
    id: 'cartographer-surveyor',
    rank: '巡星掌灯绘图师',
    motto: '测绘勋阶：已在星海航道标定首批圣坛与流星礼匣航标，继续深入长夜可补齐高阶星域记录。',
  }),
  Object.freeze({
    id: 'cartographer-apprentice',
    rank: '初展星卷见习生',
    motto: '测绘勋阶：空白羊皮星卷已在工坊铺展，出航点亮圣坛与敲开流星礼匣即可记下第一笔勘星坐标。',
  }),
]);

/** getCosmicCartographerRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getCosmicCartographerRank({ runs = 0, bestTime = 0, unlockedChronicles = 0, wins = 0 } = {}) {
  const rn = Math.max(0, Math.floor(Number(runs) || 0));
  const bt = Math.max(0, Number(bestTime) || 0);
  const ch = Math.max(0, Math.floor(Number(unlockedChronicles) || 0));
  const wn = Math.max(0, Math.floor(Number(wins) || 0));
  if (wn >= 1 && ch >= 5 && bt >= 300) return COSMIC_CARTOGRAPHER_RANKS[0];
  if (ch >= 3 || bt >= 180 || rn >= 5) return COSMIC_CARTOGRAPHER_RANKS[1];
  if (rn >= 1 || bt >= 60) return COSMIC_CARTOGRAPHER_RANKS[2];
  return COSMIC_CARTOGRAPHER_RANKS[3];
}

export const BOSS_STAGE_REDEMPTION_EPILOGUES = Object.freeze({
  1: '赎星终章 · 提灯守墓人：「铁笼散去火药烟尘后，守墓人重新提起了雾港站台的暖黄引路灯，在星渊渡口替迷途旅人照亮归航船板。」',
  2: '赎星终章 · 腐败骑士：「卸下沉重暗红甲胄的旧卫拾起了一枚海崖风铃，把双月战戟插在星桥边化作了守望晨风的航标旗杆。」',
  3: '赎星终章 · 永夜骨王：「五芒晶冠上的停摆裂痕被第一缕破晓金光抚平，曾经挽留黑夜的领主终于微笑着替黎明邮局敲响了报晓钟。」',
});

/** getBossStageRedemptionEpilogue：根据查询条件与状态安全解析并返回目标数据。 */
export function getBossStageRedemptionEpilogue(stage = 1, save = null) {
  const st = Math.max(1, Math.min(3, Math.floor(Number(stage) || 1)));
  const redeemed = Boolean((save?.stats?.bosses || 0) >= 1 || (save?.stats?.wins || 0) >= 1);
  if (!redeemed) return '';
  return BOSS_STAGE_REDEMPTION_EPILOGUES[st] || '';
}

export const DAWN_REDEEMER_RANKS = Object.freeze([
  Object.freeze({
    id: 'redeemer-sovereign',
    rank: '三王归晓赎星大宗师',
    motto: '赎星勋阶：提灯守墓人、腐败骑士与永夜骨王皆在晨光中卸下执念，整片星渊化作通往明天的安宁航道。',
  }),
  Object.freeze({
    id: 'redeemer-paladin',
    rank: '双冠破夜涤尘官',
    motto: '赎星勋阶：已多次击碎首领暗潮铁冠并点亮赎星终章，距离迎来永夜骨王的圆满晨钟近在咫尺。',
  }),
  Object.freeze({
    id: 'redeemer-vanguard',
    rank: '初碎铁笼引光卫',
    motto: '赎星勋阶：已成功化解暗夜首领的试炼，可在怪物图鉴中品读三阶领主的赎星终章。',
  }),
  Object.freeze({
    id: 'redeemer-watchman',
    rank: '执炬候阵巡星生',
    motto: '赎星勋阶：每逢 01:30、03:00 与 05:00 首领降临，击败任意阶段领主即可在图鉴解锁赎星终章。',
  }),
]);

/** getDawnRedeemerRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getDawnRedeemerRank({ bosses = 0, wins = 0, kills = 0 } = {}) {
  const bs = Math.max(0, Math.floor(Number(bosses) || 0));
  const wn = Math.max(0, Math.floor(Number(wins) || 0));
  const kl = Math.max(0, Math.floor(Number(kills) || 0));
  if (wn >= 1 && bs >= 3) return DAWN_REDEEMER_RANKS[0];
  if (bs >= 2 || wn >= 1) return DAWN_REDEEMER_RANKS[1];
  if (bs >= 1 || kl >= 150) return DAWN_REDEEMER_RANKS[2];
  return DAWN_REDEEMER_RANKS[3];
}

export const SYNERGY_AWAKENING_CHRONICLES = Object.freeze({
  'soul-ring': '觉醒纪事：「星巫把拾光寄来的羽毛书签系上环身星轨，四枚守护星灵顿时长出炽天双翼，化作永不熄灭的月蚀金轮。」',
  thunder: '觉醒纪事：「小骨在脉冲双星航道高举投骨引落第一道金雷，从此每一次脉搏跳动都会唤来贯穿天幕的雷霆天柱。」',
  'bone-storm': '觉醒纪事：「九喵把宇航背包里的备用骨片一口气抛向星风漩涡，漫天回旋的新月骨镰瞬间织成了密不透风的黄金风暴。」',
  'frost-nova': '觉醒纪事：「夜兔踏过冰火山卫星喷流时带回六棱霜晶，每当寒霜凝结的敌影碎裂，整片深空都会绽放璀璨冰星超新星。」',
  'star-lance': '觉醒纪事：「狂鲨船长将天狼星棱晶嵌入枪尖，每三轮齐射便有一柄曜金螺旋长枪撕裂长夜直抵彼岸。」',
  'solar-aegis': '觉醒纪事：「圣铠骨骑把黎明铜钟的余韵封入鸢盾，圣环荡开之时漫天火药弹皆化作温暖晨风。」',
  'crimson-lotus': '觉醒纪事：「炽翼星皇将温室破晓花种撒入星盘，六瓣红莲随心跳盛放，在激战中绽出永不枯竭的生机。」',
  'galaxy-vortex': '觉醒纪事：「银河星帝轻旋帝杖在敌阵中央点亮紫金星璇，四散的魔潮与金星皆循引力归于一处。」',
});

/** getSynergyAwakeningChronicle：根据查询条件与状态安全解析并返回目标数据。 */
export function getSynergyAwakeningChronicle(synergyId = '') {
  return SYNERGY_AWAKENING_CHRONICLES[synergyId] || '';
}

export const SUPERWEAPON_MAESTRO_RANKS = Object.freeze([
  Object.freeze({
    id: 'maestro-grandmaster',
    rank: '四象超武星律大宗师',
    motto: '超武勋阶：月蚀星轮、雷霆共鸣、白骨风暴与极寒星爆尽皆融会贯通，星海战局尽在指尖星律之中。',
  }),
  Object.freeze({
    id: 'maestro-conductor',
    rank: '双极共鸣铸星官',
    motto: '超武勋阶：已熟练驾驭高阶技能协同与工坊永久强化，距离谱写四象满编超武交响仅一步之遥。',
  }),
  Object.freeze({
    id: 'maestro-harmonist',
    rank: '初窥奥义调律者',
    motto: '超武勋阶：已在单局升级中触及超武共鸣门槛，凑齐对应主被动等级即可唤醒超武终极形态。',
  }),
  Object.freeze({
    id: 'maestro-apprentice',
    rank: '研读星谱学徒生',
    motto: '超武勋阶：工坊四组超武配方星谱已展开，在战局中集齐对应技能组合即可触发华丽超武进化。',
  }),
]);

/** getSuperweaponMaestroRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getSuperweaponMaestroRank({ maxLevel = 1, wins = 0, bosses = 0, metaTotalLevels = 0 } = {}) {
  const lv = Math.max(1, Math.floor(Number(maxLevel) || 1));
  const wn = Math.max(0, Math.floor(Number(wins) || 0));
  const bs = Math.max(0, Math.floor(Number(bosses) || 0));
  const mt = Math.max(0, Math.floor(Number(metaTotalLevels) || 0));
  if (wn >= 1 && lv >= 12 && mt >= 8) return SUPERWEAPON_MAESTRO_RANKS[0];
  if (lv >= 10 || bs >= 2 || mt >= 5) return SUPERWEAPON_MAESTRO_RANKS[1];
  if (lv >= 5 || mt >= 2) return SUPERWEAPON_MAESTRO_RANKS[2];
  return SUPERWEAPON_MAESTRO_RANKS[3];
}

export const ACHIEVEMENT_CORONATION_TOASTS = Object.freeze({
  first_run: '授勋贺词：「九喵替你把第一枚出航星章别在披风领口——敢在长夜迈出第一步的人，就已经赢了一半！」',
  kill100: '授勋贺词：「雾港站台的清扫铜铃为你连响三声，整条星海驿道都变得敞亮干净。」',
  kill1000: '授勋贺词：「千敌散尽后的猎户旋臂星尘如雪，连蓝页都把你的战绩抄进了星海头版！」',
  boss1: '授勋贺词：「第一顶暗潮王冠化作漫天金星，黎明邮局的钟摆为你多添了一道凯旋回音。」',
  level10: '授勋贺词：「十重星辉在脚下绽放成满编星阵，星巫忍不住为你鼓掌喝彩！」',
  survive180: '授勋贺词：「熬过最深的三分钟子夜寒潮，天际线已经能望见黎明邮局的暖黄天窗。」',
  win: '授勋贺词：「五分钟永夜终于迎来橘金破晓！阿拾与拾光在星桥彼端收到了你护送的晨光。」',
  allheroes: '授勋贺词：「小骨、星巫与夜兔在篝火旁碰杯同庆，三位守夜同伴自此再也不怕长夜漫漫！」',
});

/** getAchievementCoronationToast：根据查询条件与状态安全解析并返回目标数据。 */
export function getAchievementCoronationToast(achievementId = '') {
  return ACHIEVEMENT_CORONATION_TOASTS[achievementId] || '';
}

export const STAR_LAUREATE_HALL_RANKS = Object.freeze([
  Object.freeze({
    id: 'laureate-sovereign',
    rank: '八冠满堂星殿桂冠王',
    motto: '桂冠勋阶：八项星海传奇成就与授勋贺词全数镌刻入殿，整座万神星廊为你彻夜长明。',
  }),
  Object.freeze({
    id: 'laureate-chancellor',
    rank: '六勋耀夜司勋官',
    motto: '桂冠勋阶：多枚高阶成就桂冠已收入囊中，再接再厉即可点亮全部八席星殿贺词。',
  }),
  Object.freeze({
    id: 'laureate-knight',
    rank: '三章初镌授勋卫',
    motto: '桂冠勋阶：星殿石碑已刻下你的首批功勋，每达成一项成就都能获赠骨片与专属授勋贺词。',
  }),
  Object.freeze({
    id: 'laureate-aspirant',
    rank: '仰望星廊候勋生',
    motto: '桂冠勋阶：万神星廊的八座桂冠灯台正待点亮，完成任意冒险里程碑即可领取骨片与授勋贺词。',
  }),
]);

/** getStarLaureateHallRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getStarLaureateHallRank({ achievementsCount = 0, wins = 0, bestScore = 0 } = {}) {
  const ac = Math.max(0, Math.floor(Number(achievementsCount) || 0));
  const wn = Math.max(0, Math.floor(Number(wins) || 0));
  const sc = Math.max(0, Math.floor(Number(bestScore) || 0));
  if (ac >= 8) return STAR_LAUREATE_HALL_RANKS[0];
  if (ac >= 5 || (ac >= 4 && wn >= 1)) return STAR_LAUREATE_HALL_RANKS[1];
  if (ac >= 2 || sc >= 1500) return STAR_LAUREATE_HALL_RANKS[2];
  return STAR_LAUREATE_HALL_RANKS[3];
}

export const WORKSHOP_CRAFT_CHRONICLES = Object.freeze({
  damage: '匠造轶事：「小骨把流星炉膛烧到金橘色，替每一枚备用骨片都淬上了半人马座的恒星余温。」',
  vitality: '匠造轶事：「星巫往护身内衬里织进了玻璃花房寄来的春藤柔丝，撞上冲击波时就像跌进软绵绵的云朵里。」',
  haste: '匠造轶事：「夜兔给护腕轴承滴了两滴海崖钟楼的特调星油，抬手挥刃时连风声都快了半拍。」',
  magnet: '匠造轶事：「九喵把最心爱的小鱼干磁铁嵌进罗盘底座，再偏僻角落里的金星也会乖乖滚回脚边。」',
  luck: '匠造轶事：「苔球偷偷在幸运符背面按了一枚四叶草绿印，每次升级翻牌都更容易遇见心仪星技。」',
});

/** getWorkshopCraftChronicle：根据查询条件与状态安全解析并返回目标数据。 */
export function getWorkshopCraftChronicle(metaId = '') {
  return WORKSHOP_CRAFT_CHRONICLES[metaId] || '';
}

export const STARFORGE_GRANDMASTER_RANKS = Object.freeze([
  Object.freeze({
    id: 'starforge-grandmaster',
    rank: '五艺满阶铸星大匠师',
    motto: '铸星勋阶：工坊五项永久强化炉火纯青，每一局出航都披挂着满阶星辉底蕴。',
  }),
  Object.freeze({
    id: 'starforge-warden',
    rank: '炉火纯青司锻官',
    motto: '铸星勋阶：多项核心永久强化已成型，继续收集骨片即可将五门星艺尽数推至满阶。',
  }),
  Object.freeze({
    id: 'starforge-artisan',
    rank: '初燃星炉学徒匠',
    motto: '铸星勋阶：星海工坊的锻炉已升起暖火，每次点亮强化槽位都在为破晓积累实力。',
  }),
  Object.freeze({
    id: 'starforge-novice',
    rank: '候火备锤见习生',
    motto: '铸星勋阶：五座星艺锻台已在工坊列阵，带回冒险骨片即可开启永久属性强化。',
  }),
]);

/** getStarforgeGrandmasterRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getStarforgeGrandmasterRank({ metaTotalLevels = 0, bones = 0, wins = 0 } = {}) {
  const mt = Math.max(0, Math.floor(Number(metaTotalLevels) || 0));
  const bn = Math.max(0, Math.floor(Number(bones) || 0));
  const wn = Math.max(0, Math.floor(Number(wins) || 0));
  if (mt >= 20 || (mt >= 15 && wn >= 1)) return STARFORGE_GRANDMASTER_RANKS[0];
  if (mt >= 10 || (mt >= 6 && bn >= 200)) return STARFORGE_GRANDMASTER_RANKS[1];
  if (mt >= 2 || bn >= 80) return STARFORGE_GRANDMASTER_RANKS[2];
  return STARFORGE_GRANDMASTER_RANKS[3];
}

export const CHRONICLE_KEEPER_MARGINALIA = Object.freeze({
  first_awakening: '司书眉批：「蓝页在星历扉页注道：每一封尚未拆封的梦，都会在猎户臂外缘结成一颗温热晨星。」',
  meteor_whisper: '司书眉批：「九喵在页脚按了一枚沾着星尘的小梅花爪印，旁边画着三盒系好金丝带的流星礼匣。」',
  shrine_resonance: '司书眉批：「归先生比对星盘刻度后写下：三座圣坛的共鸣频率，恰好与海崖灯塔的晨钟同拍。」',
  overlord_crown: '司书眉批：「小骨在卷边添了一笔：停摆王冠松开的那一秒，连炸弹骨王都听见了黎明火车的远笛。」',
  trinity_pact: '司书眉批：「星巫与夜兔把三色丝带编成书签夹在此页，背面写着：有伙伴并肩的夜空从不寒冷。」',
  dawn_post_horizon: '司书眉批：「拾光在终卷天头画下一轮微笑的小太阳——星海尽头与黎明邮局，原本就是同一扇门。」',
});

/** getChronicleKeeperMarginalia：根据查询条件与状态安全解析并返回目标数据。 */
export function getChronicleKeeperMarginalia(chronicleId = '') {
  return CHRONICLE_KEEPER_MARGINALIA[chronicleId] || '';
}

export const STAR_SCRIPTORIUM_RANKS = Object.freeze([
  Object.freeze({
    id: 'scriptorium-grand-archivist',
    rank: '六卷星史总纂大司书',
    motto: '修卷勋阶：六篇星海纪事与司书眉批尽数展卷，永夜星盘与黎明邮局的前世今生一览无遗。',
  }),
  Object.freeze({
    id: 'scriptorium-chronicler',
    rank: '四纪掌卷星史官',
    motto: '修卷勋阶：过半星海纪事已收录入册，推进首领与同伴里程碑即可补齐整部星史长卷。',
  }),
  Object.freeze({
    id: 'scriptorium-scribe',
    rank: '双篇录星执简人',
    motto: '修卷勋阶：星海纪事册已点亮多篇往事，每解锁一卷都能品读伙伴们留下的司书眉批。',
  }),
  Object.freeze({
    id: 'scriptorium-novice',
    rank: '初展星简候史生',
    motto: '修卷勋阶：首卷《永夜星盘与未寄出的梦》已为你翻开，出航探索即可陆续解锁六卷星海秘史。',
  }),
]);

/** getStarScriptoriumRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getStarScriptoriumRank({ unlockedChronicles = 0, runs = 0, wins = 0, bosses = 0 } = {}) {
  const uc = Math.max(0, Math.floor(Number(unlockedChronicles) || 0));
  const rn = Math.max(0, Math.floor(Number(runs) || 0));
  const wn = Math.max(0, Math.floor(Number(wins) || 0));
  const bs = Math.max(0, Math.floor(Number(bosses) || 0));
  if (uc >= 6 && (wn >= 1 || bs >= 1)) return STAR_SCRIPTORIUM_RANKS[0];
  if (uc >= 4 || bs >= 1) return STAR_SCRIPTORIUM_RANKS[1];
  if (uc >= 2 || rn >= 1) return STAR_SCRIPTORIUM_RANKS[2];
  return STAR_SCRIPTORIUM_RANKS[3];
}

export const ENEMY_PEACE_EPILOGUES = Object.freeze({
  ghost: '破晓归宿：「第一缕晨光洒下时，小骷髅把头顶的迎春幼苗种回了苔灯站台花坛，安心趴在长椅边晒太阳。」',
  bat: '破晓归宿：「卸下引信的小翼炸弹变成了月光剧场的舞台追光球，每晚替谢幕演员洒下不烫手的金粉。」',
  slime: '破晓归宿：「海胆星雷收起尖刺化作温室天窗下的储露水晶球，替归先生自动浇灌每一盆晨曦花苞。」',
  mage: '破晓归宿：「摘下兜帽的星咒骨师回到鲸落图书馆当夜班校书员，用星辉魔杖替蓝页整理散落的书签。」',
  charger: '破晓归宿：「不再横冲直撞的重装炸弹当上了黎明邮局的包裹推车员，再沉的越冬礼匣也能稳稳送上山坡。」',
  sentinel: '破晓归宿：「星铠重盾卫把鎏金塔盾横架在溪流上化作稳稳的晨光小桥，护送早起送信的邮差跨过露水草坡。」',
  wraith: '破晓归宿：「裂空星镰灵收起双刃当上了花房修枝园丁，三两下就把藤蔓修剪成了迎风微笑的新月拱门。」',
  prism: '破晓归宿：「棱镜星核兽悬在黎明邮局大厅中央当彩虹吊灯，每天清晨都在地板上投出暖洋洋的七色晨曦。」',
  valkyrie: '破晓归宿：「星焰羽刃姬立在黎明邮局铜屋顶当镀金风向标，迎着晨风替每一只启程信鸽指引顺风航线。」',
  colossus: '破晓归宿：「星岩巨像兵蹲在海崖码头当上了稳当的系缆石桩，任凭海浪拍打也稳稳拉住归港小船。」',
  leviathan: '破晓归宿：「虚空星鲲灵游回鲸落书库的高窗外伴读，每逢孩子们翻开童话书就吐出一串七彩泡泡。」',
  pikamouse: '破晓归宿：「它们被安置在黎明邮局的檐下，一到交班就替发报机充电。」',
  snowking: '破晓归宿：「它迁到了花舱的水槽下，为夜间的苗床保留一层薄凉。」',
  tmallcat: '破晓归宿：「它照看印刷坊的晾纸廊，每晚在手写航图边上扑出一行淡粉脚印。」',
  jddog: '破晓归宿：「它沿黎明邮局的空中线送首班信，回站后在光槽里停到日落。」',
  squirturtle: '破晓归宿：「它在育苗室的喷泉试水，清晨先为第一排穗苗吹去叶上的浮尘。」',
  foxspirit: '破晓归宿：「借月剧场开演前，它用旧回声给后台演员报场。」',
  monkeyking: '破晓归宿：「铜蜂回塔疏导雨季积电，小蜂能把闪光一路送往断电的栈桥。」',
  leafninja: '破晓归宿：「它每天飞过水闸与钟楼，用折光在窗上画出一圈当天的风向。」',
  charwyvern: '破晓归宿：「它沿工坊屋梁巡飞，暖过最先解冻的水管才回到暗处歇息。」',
  gengarghost: '破晓归宿：「它被转移到港边的反光石墙，回港时触手尖的微光会随脚步亮起。」',
  bullking: '破晓归宿：「它给锻造铺送来平稳的炉风，天气闷热时也绕集市吹散潮雾。」',
  psychicmew: '破晓归宿：「它停在观星台夜班桌前，为每组新来的观众折出想找的星点。」',
  strawpirate: '破晓归宿：「它找到一截报废的停靠梁，白天替回港的渡艇缓冲靠泊。」',
  reindeerdoc: '破晓归宿：「它负责报花圃的浇水时刻，赤色花蕊一开，下一道水闸就应放水。」',
  ggbondpig: '破晓归宿：「它帮糖匠在窗台挑选晶种，夕照会透过壳面，在桌上投下粉红斑点。」',
  superqiang: '破晓归宿：「它把废矿从靠岸灯下移开，再将平整的一面嵌进海崖矮墙。」',
  totorospirit: '破晓归宿：「它在跨港索道上试风，翅尖压低时渡船便知道该等一班。」',
  sootsprite: '破晓归宿：「它们在花舱育苗区清走多余的糖砂，土上总能找到一排小星印。」',
  nofaceghost: '破晓归宿：「它把薄纱铺在桥下当夜间反光帘，让低飞的驿梭顺利辨清桥孔。」',
  calciferflame: '破晓归宿：「花房的育种台分给它一条暖轨，晚上负责让几盘怕冷的种子发芽。」',
  saiyangoku: '破晓归宿：「它在港口天台给晨钟校时，冬夜照不到太阳也能储够一班船的引光。」',
  dragonkoron: '破晓归宿：「它绕行跨港索道，把夜间误入水面的浮标一枚枚推回泊位。」',
  ultrahero: '破晓归宿：「它在潮汐交界的双航道中间守灯，给两边归队的驿梭留出安全距离。」',
  baltanclaw: '破晓归宿：「它在冷舱外修齐碎浮冰，做成避风沟，让补给车过桥时挡住风雪。」',
  boss: '破晓归宿：「停摆怀表重新滴答作响后，炸弹骨王坐在海崖钟楼顶层泡起了热麦茶，替每一班早安列车报时。」',
});

/** getEnemyPeaceEpilogue：根据查询条件与状态安全解析并返回目标数据。 */
export function getEnemyPeaceEpilogue(enemyId = '', save = null) {
  if (!enemyId || !ENEMY_PEACE_EPILOGUES[enemyId]) return '';
  if (save && (Number(save?.stats?.wins) || 0) < 1 && (Number(save?.stats?.kills) || 0) < 100) return '';
  return ENEMY_PEACE_EPILOGUES[enemyId];
}

export const DAWN_PEACEKEEPER_RANKS = Object.freeze([
  Object.freeze({
    id: 'peacekeeper-grand-marshal',
    rank: '六族化敌为友破晓元帅',
    motto: '安魂勋阶：六类躁动夜影皆在晨光中觅得温柔归宿，永夜星盘彻底化作安宁祥和的破晓航道。',
  }),
  Object.freeze({
    id: 'peacekeeper-warden',
    rank: '四境安魂星海巡守',
    motto: '安魂勋阶：大批焦躁怪潮已被星光抚平，怪物图鉴中已解锁各族破晓归宿后记。',
  }),
  Object.freeze({
    id: 'peacekeeper-guardian',
    rank: '初平躁影护航卫士',
    motto: '安魂勋阶：已在星盘前线稳住阵脚，累计击败满百或达成一次破晓即可解锁怪物破晓归宿志。',
  }),
  Object.freeze({
    id: 'peacekeeper-cadet',
    rank: '执灯巡夜见习哨兵',
    motto: '安魂勋阶：永夜星盘上的躁动骷髅与炸弹正待安抚，出航守护未寄出的梦即可提升安魂勋阶。',
  }),
]);

/** getDawnPeacekeeperRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getDawnPeacekeeperRank({ kills = 0, wins = 0, bosses = 0 } = {}) {
  const kl = Math.max(0, Math.floor(Number(kills) || 0));
  const wn = Math.max(0, Math.floor(Number(wins) || 0));
  const bs = Math.max(0, Math.floor(Number(bosses) || 0));
  if (wn >= 1 && bs >= 3 && kl >= 500) return DAWN_PEACEKEEPER_RANKS[0];
  if (wn >= 1 || kl >= 250 || bs >= 2) return DAWN_PEACEKEEPER_RANKS[1];
  if (kl >= 50 || bs >= 1) return DAWN_PEACEKEEPER_RANKS[2];
  return DAWN_PEACEKEEPER_RANKS[3];
}

export const MODE_JUBILEE_EPIGRAPHS = Object.freeze({
  standard: '百廿航志：「五分钟星海守夜，替黎明邮局挡住最后一波焦躁流星。」',
  endless: '百廿航志：「深空星潮无远弗届，每一次刷新生存纪录都在拓展星盘边疆。」',
  daily: '百廿航志：「全宇宙共享同一枚星历种子，小骨与你在今日星轨公平竞技。」',
});

/** getModeJubileeEpigraph：根据查询条件与状态安全解析并返回目标数据。 */
export function getModeJubileeEpigraph(modeId = 'standard') {
  return MODE_JUBILEE_EPIGRAPHS[modeId] || '';
}

export const SHRINE_BLESSING_INSCRIPTIONS = Object.freeze({
  frenzy: '圣坛铭文：「星怒方尖碑刻着猎户座战歌，踏入光环的勇者将沐浴日冕攻速狂飙。」',
  radiance: '圣坛铭文：「星泉圣坛流淌着温室寄来的晨露甘霖，温柔抚平每一道擦伤。」',
  wealth: '圣坛铭文：「聚星圣坛连通九喵的星盘罗盘，四面八方的金星皆向你奔涌而来。」',
});

/** getShrineBlessingInscription：根据查询条件与状态安全解析并返回目标数据。 */
export function getShrineBlessingInscription(kind = 'frenzy') {
  return SHRINE_BLESSING_INSCRIPTIONS[kind] || '';
}

export const JUBILEE_STAR_ADMIRAL_RANKS = Object.freeze([
  Object.freeze({
    id: 'jubilee-star-admiral',
    rank: '百廿星纪破晓大统帅',
    motto: '百廿星勋：三位同伴、八项成就、工坊锻造与破晓通关交相辉映，百廿版本的浩瀚星海为你奏响凯歌！',
  }),
  Object.freeze({
    id: 'jubilee-fleet-commander',
    rank: '百廿银河巡航统领',
    motto: '百廿星勋：已在星海多次率队突围并点亮多项核心荣誉，距离百廿大统帅仅一步之遥。',
  }),
  Object.freeze({
    id: 'jubilee-vanguard-captain',
    rank: '百廿星盘执炬先锋',
    motto: '百廿星勋：星海航志已记录下你的勇敢航迹，继续收集骨片与成就即可晋升百廿星勋。',
  }),
  Object.freeze({
    id: 'jubilee-starlight-ensign',
    rank: '百廿启航见习星卫',
    motto: '百廿星勋：百廿庆典的深空星盘已点亮航标，选择模式出击即可开启你的传奇星纪。',
  }),
]);

/** getJubileeStarAdmiralRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getJubileeStarAdmiralRank({ achievementsCount = 0, unlockedHeroes = 1, metaTotalLevels = 0, wins = 0 } = {}) {
  const ac = Math.max(0, Math.floor(Number(achievementsCount) || 0));
  const uh = Math.max(1, Math.floor(Number(unlockedHeroes) || 1));
  const mt = Math.max(0, Math.floor(Number(metaTotalLevels) || 0));
  const wn = Math.max(0, Math.floor(Number(wins) || 0));
  if (ac >= 8 && uh >= 3 && wn >= 1) return JUBILEE_STAR_ADMIRAL_RANKS[0];
  if (ac >= 5 || wn >= 1 || mt >= 10) return JUBILEE_STAR_ADMIRAL_RANKS[1];
  if (ac >= 2 || uh >= 2 || mt >= 2) return JUBILEE_STAR_ADMIRAL_RANKS[2];
  return JUBILEE_STAR_ADMIRAL_RANKS[3];
}

export const UPGRADE_CONSTELLATION_NOTES = Object.freeze({
  damage: '星辰秘注：对应猎户座参宿四火核，每一击都裹挟着恒星炉膛的滚烫骨力。',
  haste: '星辰秘注：对应天鹰座牛郎疾风轨，抬手之间便能织出密不透风的流光弹幕。',
  speed: '星辰秘注：对应飞马座翼宿星风，脚下星环轻旋即可优雅掠过重重包围。',
  vitality: '星辰秘注：对应巨蟹座蜂巢暖星团，替远航的小身板稳稳添上一层温润护甲。',
  regen: '星辰秘注：对应宝瓶座甘霖星流，呼吸吐纳间源源不断修补受损骨纹。',
  magnet: '星辰秘注：对应北极星罗盘磁极，散落深空的金星听见召唤便会自动归航。',
  multishot: '星辰秘注：对应双子座并蒂双星，每次挥杖都会唤出并肩同行的伴飞星弹。',
  pierce: '星辰秘注：对应天箭座破云星矢，锋芒所向可一气贯穿整列焦躁怪潮。',
  crit: '星辰秘注：对应天狼星耀斑闪烁，关键时刻必能迸发一锤定音的璀璨金芒。',
  orbit: '星辰秘注：对应土星卡西尼牧羊星环，飞翼星灵将昼夜不息环绕守护你的身侧。',
  lightning: '星辰秘注：对应木星极光雷暴带，引动天穹等离子光柱瞬间涤荡群敌。',
  blast: '星辰秘注：对应蟹状星云超新星余晖，击退强敌时绽放出绚烂的连锁星火。',
  freeze: '星辰秘注：对应海王星冰晶环带，凛冽寒霜可令横冲直撞的炸弹怪放慢脚步。',
  vampirism: '星辰秘注：对应凤凰座涅槃星云，在激烈突围中将战意转化为生生不息的活力。',
  shield: '星辰秘注：对应仙女座守护星冕，凝结透明冰蓝圣盾替你稳稳挡下致命冲击。',
  luck: '星辰秘注：对应昴宿七姊妹吉星，每次升级翻牌都更容易邂逅心仪的超武契机。',
  range: '星辰秘注：对应半人马座远航灯塔，让守护火力跨越更辽阔的星盘疆域。',
  size: '星辰秘注：对应大犬座巨星日冕，充盈星辉令每枚飞弹都化作威势十足的满月。',
});

/** getUpgradeConstellationNote：根据查询条件与状态安全解析并返回目标数据。 */
export function getUpgradeConstellationNote(upgradeId = '') {
  return UPGRADE_CONSTELLATION_NOTES[upgradeId] || '';
}

export const CONSTELLATION_WEAVER_RANKS = Object.freeze([
  Object.freeze({
    id: 'weaver-grand-astrologer',
    rank: '十八星技万象大星师',
    motto: '织星勋阶：十八门星辰秘技与超武星轨融会贯通，举手投足皆成浩瀚星图。',
  }),
  Object.freeze({
    id: 'weaver-star-arbiter',
    rank: '十阶贯星司命官',
    motto: '织星勋阶：已在单局升至高阶并点亮多条星座共鸣，升级翻牌时可细读各技星辰秘注。',
  }),
  Object.freeze({
    id: 'weaver-constellation-adept',
    rank: '五芒初聚织星人',
    motto: '织星勋阶：已熟悉多种武器与生存星技搭配，凑齐协同条件即可唤醒四大进化超武。',
  }),
  Object.freeze({
    id: 'weaver-stargazer-novice',
    rank: '仰观星图见习生',
    motto: '织星勋阶：拾取金色经验星晶升级时，每张星技卡都会为你揭示对应的星座秘注。',
  }),
]);

/** getConstellationWeaverRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getConstellationWeaverRank({ maxLevel = 1, wins = 0, runs = 0, achievementsCount = 0 } = {}) {
  const ml = Math.max(1, Math.floor(Number(maxLevel) || 1));
  const wn = Math.max(0, Math.floor(Number(wins) || 0));
  const rn = Math.max(0, Math.floor(Number(runs) || 0));
  const ac = Math.max(0, Math.floor(Number(achievementsCount) || 0));
  if (ml >= 12 && wn >= 1 && ac >= 6) return CONSTELLATION_WEAVER_RANKS[0];
  if (ml >= 8 || wn >= 1 || ac >= 4) return CONSTELLATION_WEAVER_RANKS[1];
  if (ml >= 4 || rn >= 2) return CONSTELLATION_WEAVER_RANKS[2];
  return CONSTELLATION_WEAVER_RANKS[3];
}

export const DAILY_WEEKDAY_CONSTELLATIONS = Object.freeze({
  0: '七曜星宿：日曜金乌宿当值——炽金日冕照彻深空星盘，今日试炼宜稳守走位节奏、借超武星环一举荡平骨潮。',
  1: '七曜星宿：月曜玉兔宿当值——清辉银弧萦绕陨石航道，今日试炼宜巧用无敌冲刺穿梭弹幕，静候流星礼匣降临。',
  2: '七曜星宿：火曜荧惑宿当值——赤焰星风鼓荡猎户旋臂，今日试炼宜优先淬炼暴击与投射物威能，速破首领护盾。',
  3: '七曜星宿：水曜辰星宿当值——极光寒流掠过冰晶彗尾，今日试炼宜搭配霜冻与连锁闪电控场，化险境为通途。',
  4: '七曜星宿：木曜岁星宿当值——苍翠星云滋养九喵星锚，今日试炼宜广纳经验星晶提前升阶，构筑不灭续航星阵。',
  5: '七曜星宿：金曜太白宿当值——启明晨星高悬破晓天幕，今日试炼宜精准卡位点亮星海圣坛，赢取狂热双倍高分。',
  6: '七曜星宿：土曜镇星宿当值——卡西尼金环稳镇引力漩涡，今日试炼宜步步为营积攒护盾与再生，决胜三阶骨王。',
});

/** getDailyWeekdayConstellation：根据查询条件与状态安全解析并返回目标数据。 */
export function getDailyWeekdayConstellation(dailyKey = '') {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dailyKey || '').trim());
  if (!match) return DAILY_WEEKDAY_CONSTELLATIONS[0];
  const utcDay = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))).getUTCDay();
  return DAILY_WEEKDAY_CONSTELLATIONS[utcDay] || DAILY_WEEKDAY_CONSTELLATIONS[0];
}

export const CELESTIAL_ARBITER_RANKS = Object.freeze([
  Object.freeze({
    id: 'arbiter-grand-sovereign',
    rank: '七曜巡天大司辰',
    motto: '司辰勋阶：历经多日固定种子星试并屡创高分捷报，七曜星宿的潮汐律动皆在你掌心推演之中。',
  }),
  Object.freeze({
    id: 'arbiter-quadrant-judge',
    rank: '四象执星试炼官',
    motto: '司辰勋阶：已在每日试炼与深空突围中斩获亮眼纪录，每天零点更新的七曜星盘都在静候你刷新榜首。',
  }),
  Object.freeze({
    id: 'arbiter-twin-star-seeker',
    rank: '双曜叩关巡星客',
    motto: '司辰勋阶：已踏足每日固定种子试炼场，在无永久加成的纯粹星盘中磨砺真正的走位锋芒。',
  }),
  Object.freeze({
    id: 'arbiter-novice-watcher',
    rank: '初踏星坛观象生',
    motto: '司辰勋阶：备战页可随时切换每日试炼，体验当日七曜星宿当值星盘并留下你的今日最高分。',
  }),
]);

/** getCelestialArbiterRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getCelestialArbiterRank({ dailyCount = 0, bestDailyScore = 0, runs = 0, wins = 0 } = {}) {
  const dc = Math.max(0, Math.floor(Number(dailyCount) || 0));
  const bs = Math.max(0, Math.floor(Number(bestDailyScore) || 0));
  const rn = Math.max(0, Math.floor(Number(runs) || 0));
  const wn = Math.max(0, Math.floor(Number(wins) || 0));
  if ((dc >= 5 && bs >= 1800) || (dc >= 3 && wn >= 2 && bs >= 1200)) return CELESTIAL_ARBITER_RANKS[0];
  if (dc >= 2 || bs >= 900 || wn >= 1) return CELESTIAL_ARBITER_RANKS[1];
  if (dc >= 1 || rn >= 2) return CELESTIAL_ARBITER_RANKS[2];
  return CELESTIAL_ARBITER_RANKS[3];
}

export const WAVE_MILESTONE_DISPATCHES = Object.freeze({
  1: '星潮战报：第一波启明星雨初落，巡逻小骷髅刚刚苏醒，正是拾取经验星晶点亮核心星技的黄金窗口。',
  2: '星潮战报：第二波插翅圆炸弹掠过陨石带，保持环绕走位即可将散落星晶尽数收入囊中。',
  3: '星潮战报：第三波提灯守墓人率领前哨骨潮逼近，留意地面蓄力红圈并用冲刺无敌帧稳稳破阵。',
  4: '星潮战报：第四波尖刺海胆雷编队合围，建议构筑环绕星刃或霜冻星环撑起近身安全屏障。',
  5: '星潮战报：第五波星海圣坛光柱频现，立于光圈充能即可唤醒星怒狂飙与遍地星晶雨。',
  6: '星潮战报：第六波腐败骑士挥舞战戟降临，高阶穿透与连锁闪电可迅速瓦解其重甲护卫。',
  7: '星潮战报：第七波双尾彗星划破深空，流星礼匣携满阶进化契机坠入星盘中央。',
  8: '星潮战报：第八波 TNT 火药桶与星骨巫师交织齐射，借超武星轨反制弹幕即可连斩破百。',
  9: '星潮战报：第九波破晓前最浓重的永夜星雾翻涌，稳住护盾与再生迎接最终决战。',
  10: '星潮战报：第十波永夜骨王张开深渊双翼亲临星盘，跨越此关即向黎明邮局发回破晓捷报！',
});

/** getWaveMilestoneDispatch：解析波次里程碑战报，第 11 波起输出无限星章远征动态战报。 */
export function getWaveMilestoneDispatch(wave = 1) {
  const raw = Math.max(1, Math.floor(Number(wave) || 1));
  if (raw <= 10) return WAVE_MILESTONE_DISPATCHES[raw] || WAVE_MILESTONE_DISPATCHES[1];
  const chapter = 1 + Math.floor((raw - 1) / 3);
  return `星潮战报：第 ${raw} 波（第 ${chapter} 星章）深空裂隙全面洞开，王冠精英、高阶棱镜星核与飞升首领携星界圣物同场降临！`;
}

export const STAR_WAVE_COMMANDER_RANKS = Object.freeze([
  Object.freeze({
    id: 'wave-commander-supreme',
    rank: '十波破晓星舰大统帅',
    motto: '统帅勋阶：正面击穿十波永夜星潮与三阶炸弹骨王，深空航道每一波星潮战报皆冠以你的破晓军功。',
  }),
  Object.freeze({
    id: 'wave-commander-vanguard',
    rank: '六波镇海先锋官',
    motto: '统帅勋阶：已深入中高波次星潮并多次重创首领，凑齐超武配方即可一举突破第十波迎回黎明。',
  }),
  Object.freeze({
    id: 'wave-commander-ensign',
    rank: '三波迎潮巡航尉',
    motto: '统帅勋阶：已稳步度过前哨骨潮考验，结算战报将为你记录每次推进的最高波次纪事。',
  }),
  Object.freeze({
    id: 'wave-commander-cadet',
    rank: '初入星潮新锐兵',
    motto: '统帅勋阶：每推进 30 秒将迈入新一波星潮，坚持越久解锁的星潮战报越恢弘。',
  }),
]);

/** getStarWaveCommanderRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getStarWaveCommanderRank({ bestTime = 0, bosses = 0, wins = 0, runs = 0 } = {}) {
  const bt = Math.max(0, Number(bestTime) || 0);
  const bs = Math.max(0, Math.floor(Number(bosses) || 0));
  const wn = Math.max(0, Math.floor(Number(wins) || 0));
  const rn = Math.max(0, Math.floor(Number(runs) || 0));
  if (wn >= 1 && (bt >= 300 || bs >= 3)) return STAR_WAVE_COMMANDER_RANKS[0];
  if (bt >= 180 || bs >= 1 || wn >= 1) return STAR_WAVE_COMMANDER_RANKS[1];
  if (bt >= 60 || rn >= 2) return STAR_WAVE_COMMANDER_RANKS[2];
  return STAR_WAVE_COMMANDER_RANKS[3];
}

// v126.0.0: Astral Sanctuary Chants, Hero Evolution Ballads & 4-Tier Sanctuary Hierophant Ranks
export const ASTRAL_SANCTUARY_CHANTS = Object.freeze({
  frenzy: '圣域回响：四柱星怒圣坛的黄金钟磬齐鸣，双月圣托将星冕热流注入你的每一次挥杖与疾跑。',
  radiance: '圣域回响：圣辉圣坛升起暖粉晨曦光柱，翼护星心抚平创伤并将周遭暗潮化作温柔涟漪。',
  wealth: '圣域回响：聚星圣坛旋开湛蓝引力罗盘，散落深空的金色星芒与骨片皆循着钟声汇聚而来。',
  meteor_pod: '圣域回响：系着双月丝带的流星礼匣自天外轻落，敲开漆金匣盖即有漫天星礼与祝福跃出。',
});

/** getAstralSanctuaryChant：根据查询条件与状态安全解析并返回目标数据。 */
export function getAstralSanctuaryChant(wonderId) {
  return ASTRAL_SANCTUARY_CHANTS[String(wonderId || '')] || '';
}

export const HERO_EVOLUTION_BALLADS = Object.freeze({
  bone: '破晓战歌：小骨轻叩星冕权杖护钟，骨片与金星在披风金环间共鸣成守护黎明的骑士圆舞曲。',
  witch: '破晓战歌：骨巫摇响帽檐双星风铃，新月法杖引动极寒与奥术星环，在静谧深空织就破晓诗篇。',
  rogue: '破晓战歌：夜骨扬起缀铃星芒长巾，双刃划破夜幕留下一串流光残影，替远航旅人劈开晨曦航道。',
});

/** getHeroEvolutionBallad：根据查询条件与状态安全解析并返回目标数据。 */
export function getHeroEvolutionBallad(heroId, evolutions = []) {
  const base = HERO_EVOLUTION_BALLADS[String(heroId || '')] || HERO_EVOLUTION_BALLADS.bone;
  const evoCount = Array.isArray(evolutions) ? evolutions.length : 0;
  if (evoCount >= 2) return `${base}（本局已奏响 ${evoCount} 重超武交响）`;
  if (evoCount === 1) return `${base}（本局已觉醒超武终章共鸣）`;
  return base;
}

export const SANCTUARY_HIEROPHANT_RANKS = Object.freeze([
  Object.freeze({
    id: 'hierophant-dawn-archon',
    rank: '星穹圣坛大司祭',
    motto: '圣坛司祭：历尽深空突围并迎来破晓凯旋，三座星海圣坛与流星礼匣皆为你奏响最高礼赞。',
  }),
  Object.freeze({
    id: 'hierophant-astral-cantor',
    rank: '双月圣域咏星官',
    motto: '圣坛司祭：多次在星潮中点亮圣坛与流星礼匣，狂飙连斩与圣辉祝福已成为你的破阵羽翼。',
  }),
  Object.freeze({
    id: 'hierophant-lantern-acolyte',
    rank: '寻坛聆钟见习官',
    motto: '圣坛司祭：已踏上深空圣坛巡礼之路，靠近发光星盘圣坛驻足充能即可唤醒强力星海赐福。',
  }),
  Object.freeze({
    id: 'hierophant-star-pilgrim',
    rank: '初访圣域巡星客',
    motto: '圣坛司祭：战场上会随机降临星怒、圣辉、聚星圣坛与流星礼匣，善用圣域赐福可轻松逆转战局。',
  }),
]);

/** getSanctuaryHierophantRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getSanctuaryHierophantRank({ runs = 0, bestTime = 0, wins = 0, maxCombo = 0 } = {}) {
  const rn = Math.max(0, Math.floor(Number(runs) || 0));
  const bt = Math.max(0, Number(bestTime) || 0);
  const wn = Math.max(0, Math.floor(Number(wins) || 0));
  const mc = Math.max(0, Math.floor(Number(maxCombo) || 0));
  if (wn >= 1 && (bt >= 300 || mc >= 25)) return SANCTUARY_HIEROPHANT_RANKS[0];
  if (bt >= 150 || mc >= 15 || wn >= 1) return SANCTUARY_HIEROPHANT_RANKS[1];
  if (rn >= 1 || bt >= 30) return SANCTUARY_HIEROPHANT_RANKS[2];
  return SANCTUARY_HIEROPHANT_RANKS[3];
}

// v127.0.0: High-Contrast Starlight Regalia Chronicles, Wave Beacon Benedictions & 4-Tier Starlight Vanguard Ranks
export const HERO_CREST_CHRONICLES = Object.freeze({
  bone: '晨曦战袍志：黎明邮局特意为小骨织就这件暖金太阳披风与星辉光盘，哪怕置身最幽邃的猎户座深空，同伴与九喵也能一眼认出你闪亮的身影。',
  witch: '樱星礼帽志：骨巫将第二章花房寄来的晨樱星砂染入大星帽与流光披肩，明艳樱粉在靛蓝宇宙中宛如盛放的破晓春星。',
  rogue: '蜜橘疾风志：夜骨的兔耳兜帽浸染了破晓第一缕蜜橘朝霞，疾跑与冲刺时留下的暖金星步让暗潮再难遮蔽航标。',
});

/** getHeroCrestChronicle：根据查询条件与状态安全解析并返回目标数据。 */
export function getHeroCrestChronicle(heroId = 'bone') {
  return HERO_CREST_CHRONICLES[String(heroId || '')] || HERO_CREST_CHRONICLES.bone;
}

export const WAVE_BEACON_BENEDICTIONS = Object.freeze([
  '航标祝祷：第一盏晨金脚环已在星盘点亮，顺着明晰的暖金星步稳扎稳打吧。',
  '航标祝祷：陨石带浮起暖光航标，鲜明赤红预警让每一颗飞翼炸弹都无所遁形。',
  '航标祝祷：提灯守墓人的绯红大氅在深空中清晰显影，留好冲刺即可从容破局。',
  '航标祝祷：海胆星雷亮起醒目金红警示环，拉开距离便能稳稳收割经验星晶。',
  '航标祝祷：星穹圣坛升起贯通天顶的暖金光柱，踏入法阵即可沐浴破晓狂飙。',
  '航标祝祷：腐败骑士披挂绯红重甲现身，你的暖芒披风在弹幕中依旧熠熠夺目。',
  '航标祝祷：流星奇遇礼匣拖着暖金尾迹坠落，拆开丝带即可收获满怀星礼。',
  '航标祝祷：火药桶与掷弹骨巫齐聚外环，借脚下双环聚光灯精准穿梭包围。',
  '航标祝祷：黎明前最浓的夜色已被你的晨曦战袍照亮，稳住护盾迎接终章。',
  '航标祝祷：十波星潮尽头晨光初现，带着耀眼星冕一举敲响破晓凯歌！',
]);

/** getWaveBeaconBenediction：根据查询条件与状态安全解析并返回目标数据。 */
export function getWaveBeaconBenediction(wave = 1) {
  const idx = Math.max(0, Math.min(WAVE_BEACON_BENEDICTIONS.length - 1, Math.floor(Number(wave) || 1) - 1));
  return WAVE_BEACON_BENEDICTIONS[idx];
}

export const STARLIGHT_VANGUARD_RANKS = Object.freeze([
  Object.freeze({
    id: 'vanguard-dawn-luminary',
    rank: '破晓明彩领航大统帅',
    motto: '明彩勋阶：三位暖芒星海同伴尽数集结并跨越十波永夜，你的晨曦战袍已成为整片深空最醒目的破晓灯塔。',
  }),
  Object.freeze({
    id: 'vanguard-beacon-captain',
    rank: '晨曦星环破阵统领',
    motto: '明彩勋阶：身披高辨识暖芒战袍屡破强敌首领，无论星渊如何幽暗，你的聚光航标始终清晰耀眼。',
  }),
  Object.freeze({
    id: 'vanguard-radiant-scout',
    rank: '暖芒踏星巡航卫',
    motto: '明彩勋阶：脚下晨金聚光盘与星步流光已点亮深空航线，在怪潮中进退分明、游刃有余。',
  }),
  Object.freeze({
    id: 'vanguard-sunrise-cadet',
    rank: '初披朝霞守夜生',
    motto: '明彩勋阶：小骨、骨巫与夜骨皆已换上高对比晨曦暖彩新装，在深邃宇宙背景中一眼清晰可辨。',
  }),
]);

/** getStarlightVanguardRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getStarlightVanguardRank({ unlockedHeroes = 1, wins = 0, bosses = 0, runs = 0 } = {}) {
  const uh = Math.max(1, Math.floor(Number(unlockedHeroes) || 1));
  const wn = Math.max(0, Math.floor(Number(wins) || 0));
  const bs = Math.max(0, Math.floor(Number(bosses) || 0));
  const rn = Math.max(0, Math.floor(Number(runs) || 0));
  if (uh >= 3 && wn >= 1 && bs >= 2) return STARLIGHT_VANGUARD_RANKS[0];
  if (wn >= 1 || bs >= 1 || uh >= 2) return STARLIGHT_VANGUARD_RANKS[1];
  if (rn >= 1) return STARLIGHT_VANGUARD_RANKS[2];
  return STARLIGHT_VANGUARD_RANKS[3];
}

// v128.0.0: Anti-Camouflage Solar-Halo Silhouette Mantras, Shrine Radiance Odes & Champion Ranks
export const HERO_SILHOUETTE_MANTRAS = Object.freeze({
  bone: '净界轮廓箴言：深空苍蓝越静谧，小骨脚下的暗绒隔影盘与晨曦暖金王冠便越灼目，哪怕千骑围拢也绝不与冷色星海混同半分。',
  witch: '净界轮廓箴言：冷银星河退居天幕深处，骨巫的晴空玫瑰尖帽与暖金铃环在暗绒底座衬托下宛若破夜炬火，一举一动皆清晰夺目。',
  rogue: '净界轮廓箴言：冰蓝巨行星与深海星旋静悬远方，夜骨的一袭落日绯红披风与曜金冲刺脉冲如流星裁破夜幕，锋芒分毫毕现。',
  paladin: '净界轮廓箴言：圣铠骨骑的鎏金圣十字重铠与太阳鸢盾在暗绒隔影盘上熠熠生辉，重盾战环如破晓金城般清晰稳固。',
  corsair: '净界轮廓箴言：狂鲨船长的绯红大氅与金边三角帽迎着深空冷风猎猎飞扬，双铳火光在星盘中央格外醒目。',
  archon: '净界轮廓箴言：雷霆天尊背后的八阵金雷神鼓与飞仙流绶在夜色中自成日冕，万雷环绕令主角身姿一眼锁定。',
  seraph: '净界轮廓箴言：炽翼星皇展开六片鎏金圣羽与三重日冕光轮，灿金圣焰将周遭幽暗星潮彻底照亮。',
  sovereign: '净界轮廓箴言：银河星帝头顶金龙帝冠、双肩游龙星炮金芒流转，帝座光环在万军怪潮中威仪赫赫。',
  xiyin: '净界轮廓箴言：冬鲸娘·汐音的纯白荷叶女仆围裙、红丝绒领结与灵动蓝鲸尾在暖金星环映衬下清丽夺目。',
  linxue: '净界轮廓箴言：灵鹿姬·凛雪的冰晶鹿角与薄荷白绒冬装在暖阳底环托举下纤毫毕现，森灵仙姿一眼倾心。',
  miaoxing: '净界轮廓箴言：灵猫娘·喵星的绯红雪花斗篷、紫粉渐变猫耳与虹彩四芒星在深空星盘上绽放最闪耀的偶像光彩。',
  yaohua: '净界轮廓箴言：金葵姬·曜华如瀑流金橙发与酒红丝绒金葵礼裙在夜幕中炽烈如阳，尽显破晓女帝华贵气场。',
});

/** getHeroSilhouetteMantra：根据查询条件与状态安全解析并返回目标数据。 */
export function getHeroSilhouetteMantra(heroId = 'bone') {
  return HERO_SILHOUETTE_MANTRAS[heroId] || HERO_SILHOUETTE_MANTRAS.bone;
}

export const SHRINE_RADIANCE_ODES = Object.freeze({
  radiance: '圣坛辉光颂 · 净界晴芒：翠玉圣坛自冷蓝深空升起暖白光柱，驱散周遭迷雾并唤醒守夜者的生命温度。',
  wealth: '圣坛辉光颂 · 星轨丰饶：澄蓝星盘托起灿金铭环，将散落天际的晨星碎芒尽数牵引至守夜者掌心。',
  frenzy: '圣坛辉光颂 · 破晓战意：琥珀曜火自祭坛核心喷薄而出，令每一次挥击都绽开高对比日曜脉冲环。',
});

/** getShrineRadianceOde：根据查询条件与状态安全解析并返回目标数据。 */
export function getShrineRadianceOde(kind = 'radiance') {
  return SHRINE_RADIANCE_ODES[kind] || SHRINE_RADIANCE_ODES.radiance;
}

export const SOLAR_HALO_CHAMPION_RANKS = Object.freeze([
  Object.freeze({
    id: 'solar-halo-sovereign',
    rank: '曜冕净界破夜尊',
    motto: '净界勋阶：深空苍蓝星海与暖曜金冠彻底分明，你已凭暗绒金环与日曜脉冲统治每一场怪潮突围。',
  }),
  Object.freeze({
    id: 'solar-halo-marshal',
    rank: '金轮断影统御使',
    motto: '净界勋阶：冷暖互补星域让英雄轮廓毫厘毕现，每一次冲刺与挥击都在宇宙舞台绽开金色战环。',
  }),
  Object.freeze({
    id: 'solar-halo-vanguard',
    rank: '暖橘巡星突围官',
    motto: '净界勋阶：脚下暗绒隔影盘与象牙金环常驻护航，纵使星云流转也一眼锁定主角身姿。',
  }),
  Object.freeze({
    id: 'solar-halo-sentinel',
    rank: '初燃日曜守夜卫',
    motto: '净界勋阶：宇宙远景已化作纯净冷蓝天幕，守夜英雄披挂暖曜金芒清晰登场。',
  }),
]);

/** getSolarHaloChampionRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getSolarHaloChampionRank({ unlockedHeroes = 1, wins = 0, bosses = 0, maxCombo = 0 } = {}) {
  const uh = Math.max(1, Math.floor(Number(unlockedHeroes) || 1));
  const wn = Math.max(0, Math.floor(Number(wins) || 0));
  const bs = Math.max(0, Math.floor(Number(bosses) || 0));
  const mc = Math.max(0, Math.floor(Number(maxCombo) || 0));
  if (uh >= 3 && wn >= 1 && (bs >= 2 || mc >= 80)) return SOLAR_HALO_CHAMPION_RANKS[0];
  if (wn >= 1 || bs >= 1 || mc >= 40) return SOLAR_HALO_CHAMPION_RANKS[1];
  if (uh >= 2 || mc >= 15) return SOLAR_HALO_CHAMPION_RANKS[2];
  return SOLAR_HALO_CHAMPION_RANKS[3];
}

// v129.0.0: StarMew Expedition Diaries, Meteor Pod Surprise Tales & Astral Companion Sovereign Ranks
export const STARMEW_EXPEDITION_DIARIES = Object.freeze({
  bone: '星喵随行手札 · 守卫篇：我把小金铃擦得锃亮，紧跟在小骨的暖金圣冠旁；每次它冲破骨潮，我的小邮包都会抖落一串为你加油的晨星。',
  witch: '星喵随行手札 · 星咏篇：骨巫姐姐帽尖的月牙与我项圈上的星坠同一频率叮当作响，我们在冷蓝星海里画出一道道粉金交织的温暖光弧。',
  rogue: '星喵随行手札 · 疾影篇：夜骨冲刺带起的金色音爆环好快呀！我把胡须迎着星风翘起，替它在深空侧翼盯紧每一颗掉落的流星礼盒。',
});

/** getStarMewExpeditionDiary：根据查询条件与状态安全解析并返回目标数据。 */
export function getStarMewExpeditionDiary(heroId = 'bone', royal = false) {
  const base = STARMEW_EXPEDITION_DIARIES[heroId] || STARMEW_EXPEDITION_DIARIES.bone;
  return royal ? `${base}（皇冠星喵加注：今日头顶金冕正满功率闪耀！）` : base;
}

export const METEOR_POD_SURPRISE_TALES = Object.freeze([
  '流星礼舱奇谭 · 壹：舱盖弹开的瞬间，一封盖着猎户座火漆的暖金谢礼化作漫天经验星砂落入掌心。',
  '流星礼舱奇谭 · 贰：礼盒丝带解开时传出八音盒般的清脆铃音，据说是远方星港工匠为守夜人预留的补给。',
  '流星礼舱奇谭 · 叁：舱内垫着蓬松云绒，裹着一枚尚带恒星余温的草莓翼心，瞬间抚平激战疲惫。',
  '流星礼舱奇谭 · 肆：随礼舱一同坠落的微型星盘在地面投下暗绒金环，为下一轮突围指明安全航道。',
  '流星礼舱奇谭 · 伍：星喵在礼盒旁欢快转圈，从夹层里叼出一枚刻着“再活一局，破晓必至”的纪念金币。',
  '流星礼舱奇谭 · 陆：礼舱尾羽化作双螺旋金粉汇入武器核心，让整片冷蓝星域都听见了黎明的回响。',
]);

/** getMeteorPodSurpriseTale：根据查询条件与状态安全解析并返回目标数据。 */
export function getMeteorPodSurpriseTale(index = 0) {
  const idx = Math.abs(Math.floor(Number(index) || 0)) % METEOR_POD_SURPRISE_TALES.length;
  return METEOR_POD_SURPRISE_TALES[idx];
}

export const ASTRAL_COMPANION_SOVEREIGN_RANKS = Object.freeze([
  Object.freeze({
    id: 'astral-companion-sovereign',
    rank: '星宠同心破晓王',
    motto: '灵伴勋阶：你与星喵的金铃信使邮包已在深空并肩凯旋，双影暖芒所至之处再无孤单夜航。',
  }),
  Object.freeze({
    id: 'astral-companion-envoy',
    rank: '金铃巡天协战使',
    motto: '灵伴勋阶：星喵脚踏暗绒金圈紧随左右，每一次升级欢跃与星弹齐射都默契无间。',
  }),
  Object.freeze({
    id: 'astral-companion-escort',
    rank: '暖爪踏星护航官',
    motto: '灵伴勋阶：星喵已系好珊瑚金铃与迷你星邮包，在冷蓝宇宙背景中与主角交相辉映。',
  }),
  Object.freeze({
    id: 'astral-companion-novice',
    rank: '初结星铃同行生',
    motto: '灵伴勋阶：圆润暖白星喵正摇着星坠尾巴在起点等候，随时准备陪你开启新一局突围。',
  }),
]);

/** getAstralCompanionSovereignRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getAstralCompanionSovereignRank({ runs = 0, wins = 0, bosses = 0, hasStarPass = false } = {}) {
  const rn = Math.max(0, Math.floor(Number(runs) || 0));
  const wn = Math.max(0, Math.floor(Number(wins) || 0));
  const bs = Math.max(0, Math.floor(Number(bosses) || 0));
  if (wn >= 1 && (bs >= 2 || hasStarPass)) return ASTRAL_COMPANION_SOVEREIGN_RANKS[0];
  if (wn >= 1 || bs >= 1 || (rn >= 3 && hasStarPass)) return ASTRAL_COMPANION_SOVEREIGN_RANKS[1];
  if (rn >= 1 || hasStarPass) return ASTRAL_COMPANION_SOVEREIGN_RANKS[2];
  return ASTRAL_COMPANION_SOVEREIGN_RANKS[3];
}

// v130.0.0: Hero Crown Regalia Ballads, Origin Astrolabe Chronicles & Astral Sovereign Crown Ranks
export const HERO_CROWN_REGALIA_BALLADS = Object.freeze({
  bone: '百卅礼冠颂 · 曜星圣额：小骨王冠正前镶上了第 130 枚破晓太阳晶星，在狂热战意激发时环绕周身的日曜星冕如昼日凌空。',
  witch: '百卅礼冠颂 · 璇玑魔女：骨巫转台与战场星环同步焕亮，每次拾取经验倍增棱镜都会在身侧旋起冷暖辉映的双星法阵。',
  rogue: '百卅礼冠颂 · 金肩疾影：夜骨双肩新佩黄铜追风肩章与晨星徽钉，纵横原点星盘时如一道赤金闪电划破苍蓝天幕。',
});

/** getHeroCrownRegaliaBallad：根据查询条件与状态安全解析并返回目标数据。 */
export function getHeroCrownRegaliaBallad(heroId = 'bone') {
  return HERO_CROWN_REGALIA_BALLADS[heroId] || HERO_CROWN_REGALIA_BALLADS.bone;
}

export const ORIGIN_ASTROLABE_CHRONICLES = Object.freeze({
  standard: '原点星盘铭记 · 星海突围：世界坐标（0, 0）脚下的冷蓝星盘罗盘静静旋转，为五分钟破晓守卫战标定永不迷航的中心灯塔。',
  endless: '原点星盘铭记 · 无尽星潮：无论走位远航至第几重深空扇区，原点罗盘的冰青刻度始终见证着你不断刷新的生存极限。',
  daily: '原点星盘铭记 · 每日试炼：今日同一枚星盘刻度向所有挑战者敞开，唯凭走位与连击星冕镌刻最高荣光。',
});

/** getOriginAstrolabeChronicle：根据查询条件与状态安全解析并返回目标数据。 */
export function getOriginAstrolabeChronicle(mode = 'standard') {
  return ORIGIN_ASTROLABE_CHRONICLES[mode] || ORIGIN_ASTROLABE_CHRONICLES.standard;
}

export const ASTRAL_SOVEREIGN_CROWN_RANKS = Object.freeze([
  Object.freeze({
    id: 'astral-crown-emperor',
    rank: '百卅曜冕星海尊',
    motto: '百卅勋阶：三英雄礼冠肩徽、狂热太阳星冕与冷蓝原点星盘交相辉映，你已在第 130 卷星海史诗中加冕封神。',
  }),
  Object.freeze({
    id: 'astral-crown-marshal',
    rank: '金徽破浪巡天帅',
    motto: '百卅勋阶：连击星冕与倍增星轨环绕周身，哪怕置身汹涌怪潮亦如灯塔般清晰夺目。',
  }),
  Object.freeze({
    id: 'astral-crown-captain',
    rank: '星盘执炬突围使',
    motto: '百卅勋阶：脚踏原点罗盘与暗绒金环，每一颗稀有经验星与翼心都在深空中熠熠生辉。',
  }),
  Object.freeze({
    id: 'astral-crown-guard',
    rank: '初佩金徽守夜官',
    motto: '百卅勋阶：守夜英雄已佩戴百卅纪念晨星礼徽，随时准备在澄澈苍蓝星海中突围凯旋。',
  }),
]);

/** getAstralSovereignCrownRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getAstralSovereignCrownRank({ unlockedHeroes = 1, wins = 0, bosses = 0, maxCombo = 0, runs = 0 } = {}) {
  const uh = Math.max(1, Math.floor(Number(unlockedHeroes) || 1));
  const wn = Math.max(0, Math.floor(Number(wins) || 0));
  const bs = Math.max(0, Math.floor(Number(bosses) || 0));
  const mc = Math.max(0, Math.floor(Number(maxCombo) || 0));
  const rn = Math.max(0, Math.floor(Number(runs) || 0));
  if (uh >= 3 && wn >= 1 && (bs >= 2 || mc >= 90)) return ASTRAL_SOVEREIGN_CROWN_RANKS[0];
  if (wn >= 1 || bs >= 1 || mc >= 45) return ASTRAL_SOVEREIGN_CROWN_RANKS[1];
  if (uh >= 2 || rn >= 1 || mc >= 15) return ASTRAL_SOVEREIGN_CROWN_RANKS[2];
  return ASTRAL_SOVEREIGN_CROWN_RANKS[3];
}

// v131.0.0: Star-Orbit Arsenal Hymns, Bestiary Pedestal Notes & Celestial Navigator Ranks
export const STAR_ORBIT_ARSENAL_HYMNS = Object.freeze({
  bone: '星轨秘武颂 · 圣冠飞星：小骨与星喵发射的每颗星弹都拖曳着暖金尾芒，在冷蓝原点四方星针的指引下织成密不透风的守护天网。',
  witch: '星轨秘武颂 · 双翼星扣：骨巫帽檐新增暖金双翼星扣，施法时环绕周身的秘法星轮与星喵心形飞弹同频共鸣，光华夺目。',
  rogue: '星轨秘武颂 · 破风双星：夜骨踏过原点四方冰青罗盘针，高速星刃与星喵追击弹交错成金白流星雨，瞬息肃清夜幕强敌。',
});

/** getStarOrbitArsenalHymn：根据查询条件与状态安全解析并返回目标数据。 */
export function getStarOrbitArsenalHymn(heroId = 'bone') {
  return STAR_ORBIT_ARSENAL_HYMNS[heroId] || STAR_ORBIT_ARSENAL_HYMNS.bone;
}

export const BESTIARY_PEDESTAL_NOTES = Object.freeze({
  ghost: '图鉴转台志 · 游魂：暗曜底座衬托出半透明幽影轮廓，走位拉扯即可轻松化解包抄。',
  bat: '图鉴转台志 · 星蝠：高速扑翼在绯红底座上格外醒目，优先用范围星环拦截群袭。',
  skeleton: '图鉴转台志 · 骨兵：阵列推进节奏分明，利用穿透飞弹可一举贯穿整列。',
  mage: '图鉴转台志 · 星术骷髅：蓄力时脚下泛起绯红预警光圈，横向微移即可避开弹道。',
  charger: '图鉴转台志 · 蛮骨冲锋者：冲刺前绯红底环急促闪烁，借冲刺无敌帧反身收割最为畅快。',
  bomber: '图鉴转台志 · 爆裂骨球：引信微光在冷蓝天幕下一目了然，保持距离引爆还可顺势清场。',
  shield: '图鉴转台志 · 重盾骨卫：正面骨盾厚重，配合环绕秘武与闪电链从侧翼瓦解防线。',
  boss: '图鉴转台志 · 炸弹骨王：三阶段王冠与巨型绯红预警环威压十足，紧盯蓄力光圈即可无伤周旋。',
});

const EXTENDED_BESTIARY_PEDESTAL_NOTES = Object.freeze({
  slime: '图鉴转台志 · 海胆地雷：黄铜发条箍配八向红黄警示刺，保持中距火力即可安全排雷。',
  sentinel: '图鉴转台志 · 星铠重盾卫：鎏金星十字巨盾正面减伤，绕侧或借闪电链与穿透即可瓦解盾墙。',
  wraith: '图鉴转台志 · 裂空星镰灵：双月紫晶星镰折跃突袭前会绽放寒芒，侧向冲刺即可完美闪避。',
  prism: '图鉴转台志 · 棱镜星核兽：三环浑天星轨包裹翡翠晶核，穿插扇形星芒弹道缝隙集火核心。',
  valkyrie: '图鉴转台志 · 星焰羽刃姬：流金四羽振翼升空齐射双弧刃，贴中轴切入即可避开回旋羽锋。',
  colossus: '图鉴转台志 · 星岩巨像兵：三枚环身星岩盾片可逐层击碎，留意脚下紫金引力脉冲圈。',
  leviathan: '图鉴转台志 · 虚空星鲲灵：双翼极光星鲲游弋吐出暗潮星泡，环形拉扯即可轻松化解追踪。',
  pikamouse: '图鉴转台志 · 雷灯萤：认准三节青金腹灯和两片短鞘翼。',
  snowking: '图鉴转台志 · 霜铃水母：浅蓝六边伞沿和冰白触丝随浮游缓慢舒张。',
  tmallcat: '图鉴转台志 · 墨彩飞蛾：三角宽翼布有墨斑，翼背从深靛过渡到玫红。',
  jddog: '图鉴转台志 · 驿星梭：扁菱形金属舟有一对宽尾鳍，沿中轴布着蓝白信号窗。',
  squirturtle: '图鉴转台志 · 泡泡壶鱼：圆瓷釉腹有白色水位纹，正面圆嘴与侧鳍很容易区分。',
  foxspirit: '图鉴转台志 · 夜纱蝶：上翅像两弯深紫月牙，翼下纱尾会随飞行轻摆。',
  monkeyking: '图鉴转台志 · 引雷铜蜂：铜环锁住节状腹甲，细蜂针与青色半透明翼在外侧反光。',
  leafninja: '图鉴转台志 · 旋光纸鸢：对角剪裁的青白翼面带深色折线，尾部悬一段短缎穗。',
  charwyvern: '图鉴转台志 · 熔灯蝠：铜红翼膜沿骨线向外分叉，腹下垂一颗橙黄炉灯。',
  gengarghost: '图鉴转台志 · 幽光海葵：灯盘呈环状，长短不齐的荧紫触手外开，中央留着深色暗核。',
  bullking: '图鉴转台志 · 鼓风鲸：鼓形背井突出在阔体鲸肩上，尾鳍短宽且有一道亮缘。',
  psychicmew: '图鉴转台志 · 镜蝶：每侧上下两片镜翼构成菱状轮廓，中缝能看见银紫背光。',
  strawpirate: '图鉴转台志 · 弹簧寄居蟹：珊瑚色大钳从暖铜卷簧伸出，贝壳盖住半边甲身。',
  reindeerdoc: '图鉴转台志 · 潮汐花螺：陶红锥壳保有白色螺纹，壳口的米白珊瑚瓣向外张开。',
  ggbondpig: '图鉴转台志 · 糖晶蜗牛：粉晶螺壳带几块伸出的切面，壳下露出短钝触须。',
  superqiang: '图鉴转台志 · 陨铁拳蟹：深蓝重甲呈横向六边体，两只陨铁钳表面留着发白的矿缝。',
  totorospirit: '图鉴转台志 · 风帆鳐：宽三角帆翼带白青筋络，尾线细而向下弯。',
  sootsprite: '图鉴转台志 · 砂糖海星：五条圆钝软臂呈蜜色，臂尖点着几粒浅粉细晶。',
  nofaceghost: '图鉴转台志 · 暮纱水母：暗银伞骨接四道烟紫长纱，伞缘反射时可见圆形空腔。',
  calciferflame: '图鉴转台志 · 炉心蜗牛：厚铜色卷壳有三道铆接缝，圆炉窗露出明亮蓝芯。',
  saiyangoku: '图鉴转台志 · 曜金日晷：圆盘上有发光刻度，一枚斜着伸出的金针高于盘面。',
  dragonkoron: '图鉴转台志 · 星轨鳗：长体由青玉般的扁节相连，头背只有一道额光和两列白刻线。',
  ultrahero: '图鉴转台志 · 双棱灯塔：等高不同的银蓝棱柱由一个光桥连接，底部悬空。',
  baltanclaw: '图鉴转台志 · 冰钳蟹：钻蓝宽甲有浅色切面，前侧冰钳开口呈不对称的楔形。',
});

/** getBestiaryPedestalNote：返回怪物图鉴暗曜转台战术注记，覆盖基础与高阶觉醒魔物。 */
export function getBestiaryPedestalNote(enemyId = 'ghost') {
  return BESTIARY_PEDESTAL_NOTES[enemyId] || EXTENDED_BESTIARY_PEDESTAL_NOTES[enemyId] || BESTIARY_PEDESTAL_NOTES.ghost;
}

export const CELESTIAL_NAVIGATOR_RANKS = Object.freeze([
  Object.freeze({
    id: 'celestial-navigator-grandmaster',
    rank: '璇玑星轨大领航',
    motto: '领航勋阶：原点四方星针、秘武流光与八大图鉴暗曜转台尽数洞悉，整片星海皆在你的罗盘掌控之中。',
  }),
  Object.freeze({
    id: 'celestial-navigator-commander',
    rank: '金翼执盘破阵使',
    motto: '领航勋阶：英雄礼扣与星喵追星飞弹交相呼应，每一次走位转向都精准切入怪潮破绽。',
  }),
  Object.freeze({
    id: 'celestial-navigator-scout',
    rank: '四方罗盘巡星官',
    motto: '领航勋阶：世界中心四向冰青星针清晰标定航向，令快节奏突围进退自如。',
  }),
  Object.freeze({
    id: 'celestial-navigator-cadet',
    rank: '初识星针守夜生',
    motto: '领航勋阶：原点星盘四方刻度与全图鉴暗曜底座已就绪，助你从容洞察每一类来袭强敌。',
  }),
]);

/** getCelestialNavigatorRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getCelestialNavigatorRank({ unlockedHeroes = 1, wins = 0, bosses = 0, kills = 0, runs = 0 } = {}) {
  const uh = Math.max(1, Math.floor(Number(unlockedHeroes) || 1));
  const wn = Math.max(0, Math.floor(Number(wins) || 0));
  const bs = Math.max(0, Math.floor(Number(bosses) || 0));
  const kl = Math.max(0, Math.floor(Number(kills) || 0));
  const rn = Math.max(0, Math.floor(Number(runs) || 0));
  if (uh >= 3 && wn >= 1 && (bs >= 2 || kl >= 500)) return CELESTIAL_NAVIGATOR_RANKS[0];
  if (wn >= 1 || bs >= 1 || kl >= 200) return CELESTIAL_NAVIGATOR_RANKS[1];
  if (rn >= 1 || kl >= 30) return CELESTIAL_NAVIGATOR_RANKS[2];
  return CELESTIAL_NAVIGATOR_RANKS[3];
}

// v132.0.0: Thunder-Arc Ballads, Boss Duel Ring Decrees & Storm-Starlight Marshal Ranks
export const THUNDER_ARC_BALLADS = Object.freeze({
  bone: '星弧雷鸣曲 · 金带圣卫：小骨束紧星金腰扣与前额圣星，每道落雷都在怪潮脚下炸开暖白星盘，在冷蓝宇宙间声势惊天。',
  witch: '星弧雷鸣曲 · 星电咏叹：骨巫金翼帽扣与腰间晨星遥相呼应，连锁星弧在敌阵间跳跃成璀璨金银琴弦。',
  rogue: '星弧雷鸣曲 · 绯环破阵：当炸弹骨王展开绯红决战星圈，夜骨束紧金星腰带穿梭雷光，于毫厘之间一击定乾坤。',
});

/** getThunderArcBallad：根据查询条件与状态安全解析并返回目标数据。 */
export function getThunderArcBallad(heroId = 'bone') {
  return THUNDER_ARC_BALLADS[heroId] || THUNDER_ARC_BALLADS.bone;
}

export const BOSS_DUEL_RING_DECREES = Object.freeze({
  1: '决战星圈敕令 · 初临：暗曜衬底托起绯红决战外环，标定炸弹骨王第一重试炼疆界。',
  2: '决战星圈敕令 · 狂澜：绯红星环随骨王怒火加速流转，唯有借冲刺与雷弧方能撕裂重围。',
  3: '决战星圈敕令 · 破晓：终极决战星圈与英雄暖金光环正面对撞，击败骨王即可迎来星海晨曦！',
});

/** getBossDuelRingDecree：根据查询条件与状态安全解析并返回目标数据。 */
export function getBossDuelRingDecree(stage = 1) {
  const st = Math.max(1, Math.min(3, Math.floor(Number(stage) || 1)));
  return BOSS_DUEL_RING_DECREES[st];
}

export const STORM_STARLIGHT_MARSHAL_RANKS = Object.freeze([
  Object.freeze({
    id: 'storm-marshal-supreme',
    rank: '雷弧耀世大元帅',
    motto: '雷鸣勋阶：英雄星金腰扣、落雷星盘波纹与首领绯红决战圈尽收眼底，你已执掌深空最强雷霆攻势。',
  }),
  Object.freeze({
    id: 'storm-marshal-commander',
    rank: '金带破军统御官',
    motto: '雷鸣勋阶：稀有金星与雷弧星爆在暗绒底垫映衬下颗颗分明，助你在首领决战圈内从容制胜。',
  }),
  Object.freeze({
    id: 'storm-marshal-vanguard',
    rank: '星环决战突击使',
    motto: '雷鸣勋阶：腰间晨星徽扣熠熠闪耀，每一次闪电链轰鸣都荡清前方星路。',
  }),
  Object.freeze({
    id: 'storm-marshal-guard',
    rank: '初束金带守夜卫',
    motto: '雷鸣勋阶：三英雄皆已束好星金腰带与晨星腰扣，精神抖擞迎战每一波星潮。',
  }),
]);

/** getStormStarlightMarshalRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getStormStarlightMarshalRank({ unlockedHeroes = 1, wins = 0, bosses = 0, maxCombo = 0, kills = 0 } = {}) {
  const uh = Math.max(1, Math.floor(Number(unlockedHeroes) || 1));
  const wn = Math.max(0, Math.floor(Number(wins) || 0));
  const bs = Math.max(0, Math.floor(Number(bosses) || 0));
  const mc = Math.max(0, Math.floor(Number(maxCombo) || 0));
  const kl = Math.max(0, Math.floor(Number(kills) || 0));
  if (uh >= 3 && wn >= 1 && (bs >= 2 || mc >= 90)) return STORM_STARLIGHT_MARSHAL_RANKS[0];
  if (wn >= 1 || bs >= 1 || kl >= 220) return STORM_STARLIGHT_MARSHAL_RANKS[1];
  if (uh >= 2 || mc >= 20 || kl >= 35) return STORM_STARLIGHT_MARSHAL_RANKS[2];
  return STORM_STARLIGHT_MARSHAL_RANKS[3];
}

// v360.0.0: 八大星域差异化怪物生态与阶梯险度、八大英雄精雕武库、四大战场星界圣物、无限星章飞升首领与动态剧情编年史
export const BIOME_MONSTER_PROFILES = Object.freeze({
  sanctuary: Object.freeze({
    id: 'sanctuary',
    tier: 1,
    tierLabel: 'Ⅰ阶 · 初醒净界',
    lineage: '创世云港巡游群',
    hpMul: 1.0,
    dmgMul: 1.0,
    spdMul: 1.0,
    xpMul: 1.0,
    eliteBonus: 0,
    crestColor: '#ffd878',
    traitId: 'starlight',
    traitName: '云港初潮',
    traitDesc: '弹簧寄居蟹、雷灯萤与霜铃水母最常见，适合在短波次间积累升级',
    preferredSpecies: Object.freeze(['strawpirate', 'ggbondpig', 'totorospirit', 'sootsprite', 'pikamouse', 'snowking', 'tmallcat', 'jddog']),
  }),
  observatory: Object.freeze({
    id: 'observatory',
    tier: 2,
    tierLabel: 'Ⅱ阶 · 银心外环',
    lineage: '银心浮标巡守群',
    hpMul: 1.15,
    dmgMul: 1.1,
    spdMul: 1.05,
    xpMul: 1.15,
    eliteBonus: 0.04,
    crestColor: '#7ed8ff',
    traitId: 'aegis',
    traitName: '银心星幕',
    traitDesc: '银心精怪韧性较高，双棱灯塔和旋光纸鸢会发射高速直线弹',
    preferredSpecies: Object.freeze(['ultrahero', 'baltanclaw', 'psychicmew', 'jddog', 'leafninja', 'mage', 'sentinel', 'prism']),
  }),
  emerald: Object.freeze({
    id: 'emerald',
    tier: 2,
    tierLabel: 'Ⅱ阶 · 极光灵域',
    lineage: '极光气帷洄游群',
    hpMul: 1.18,
    dmgMul: 1.1,
    spdMul: 1.06,
    xpMul: 1.18,
    eliteBonus: 0.05,
    crestColor: '#64f0c8',
    traitId: 'regen',
    traitName: '极光灵脉',
    traitDesc: '沐浴极光时缓慢自愈，小心风帆鳐的涡弹与夜纱蝶的追踪弹',
    preferredSpecies: Object.freeze(['totorospirit', 'sootsprite', 'reindeerdoc', 'foxspirit', 'pikamouse', 'leafninja', 'prism', 'valkyrie']),
  }),
  harbor: Object.freeze({
    id: 'harbor',
    tier: 2,
    tierLabel: 'Ⅱ阶 · 暗尘漩涡',
    lineage: '礁湖暗潮洄游群',
    hpMul: 1.2,
    dmgMul: 1.14,
    spdMul: 1.1,
    xpMul: 1.2,
    eliteBonus: 0.06,
    crestColor: '#6ee0ff',
    traitId: 'surge',
    traitName: '暗潮冲浪',
    traitDesc: '弹簧寄居蟹从近处出击，潮汐花螺和泡泡壶鱼用斜射水弹封路',
    preferredSpecies: Object.freeze(['strawpirate', 'reindeerdoc', 'squirturtle', 'baltanclaw', 'snowking', 'leviathan', 'wraith']),
  }),
  frost: Object.freeze({
    id: 'frost',
    tier: 3,
    tierLabel: 'Ⅲ阶 · 凛冬晶域',
    lineage: '昴宿冰隙栖息群',
    hpMul: 1.3,
    dmgMul: 1.2,
    spdMul: 1.08,
    xpMul: 1.28,
    eliteBonus: 0.08,
    crestColor: '#9eefff',
    traitId: 'frost_armor',
    traitName: '凛霜晶甲',
    traitDesc: '霜铃水母常后退射出冻缓冰球，双棱灯塔在寒晶巨像身后出弹',
    preferredSpecies: Object.freeze(['reindeerdoc', 'snowking', 'ultrahero', 'squirturtle', 'sentinel', 'colossus', 'prism']),
  }),
  market: Object.freeze({
    id: 'market',
    tier: 3,
    tierLabel: 'Ⅲ阶 · 遗迹星墟',
    lineage: '遗迹回收栈聚居群',
    hpMul: 1.34,
    dmgMul: 1.24,
    spdMul: 1.14,
    xpMul: 1.32,
    eliteBonus: 0.09,
    crestColor: '#ffc452',
    traitId: 'clockwork',
    traitName: '栈道过载',
    traitDesc: '陨铁拳蟹直冲，墨彩飞蛾和暮纱水母在旧栈道间集群出弹',
    preferredSpecies: Object.freeze(['ggbondpig', 'superqiang', 'nofaceghost', 'tmallcat', 'monkeyking', 'foxspirit', 'charger', 'valkyrie']),
  }),
  forge: Object.freeze({
    id: 'forge',
    tier: 4,
    tierLabel: 'Ⅳ阶 · 炽焰深渊',
    lineage: '面纱热井巡游群',
    hpMul: 1.46,
    dmgMul: 1.32,
    spdMul: 1.18,
    xpMul: 1.42,
    eliteBonus: 0.12,
    crestColor: '#ff7b38',
    traitId: 'ember_rage',
    traitName: '热井升流',
    traitDesc: '炉心蜗牛与熔灯蝠的火弹会灼烧，曜金日晷与星轨鳗擅长远程压制',
    preferredSpecies: Object.freeze(['calciferflame', 'saiyangoku', 'dragonkoron', 'charwyvern', 'bullking', 'monkeyking', 'valkyrie']),
  }),
  necropolis: Object.freeze({
    id: 'necropolis',
    tier: 4,
    tierLabel: 'Ⅳ阶 · 永夜王庭',
    lineage: '暗分子潮隙迁行群',
    hpMul: 1.56,
    dmgMul: 1.38,
    spdMul: 1.2,
    xpMul: 1.5,
    eliteBonus: 0.15,
    crestColor: '#e854b8',
    traitId: 'void_blink',
    traitName: '潮隙折跃',
    traitDesc: '冰钳蟹与幽光海葵会换位出弹，镜蝶从四个斜角封路，此域星晶收益最高',
    preferredSpecies: Object.freeze(['nofaceghost', 'baltanclaw', 'dragonkoron', 'saiyangoku', 'ultrahero', 'gengarghost', 'psychicmew', 'leviathan']),
  }),
});

/** getBiomeMonsterProfile：按星域 ID 返回对应的怪物军团血脉、阶梯险度倍率与生态词条配置。 */
export function getBiomeMonsterProfile(biomeId = 'sanctuary') {
  return BIOME_MONSTER_PROFILES[biomeId] || BIOME_MONSTER_PROFILES.sanctuary;
}

export const BIOME_SCENIC_WONDERS = Object.freeze({
  sanctuary: Object.freeze({ id: 'sanctuary', name: '创世浑天星锚', x: 0, y: -165, color: '#ffd878', accent: '#7ad4ff', motif: 'anchor', summary: '原点双翼日冕星钟与悬浮八角罗盘星，指引守夜航线', storyHook: '创世浑天星锚的黄金钟摆正与你的脉搏同频回响' }),
  observatory: Object.freeze({ id: 'observatory', name: '银心折光星晷', x: 0, y: -560, color: '#92c8ff', accent: '#ffe494', motif: 'sundial', summary: '三拱哥特星门环抱旋转发条星轮，折射仙女星流', storyHook: '银心折光星晷校准了北天星轨，战技灵力奔涌提速' }),
  market: Object.freeze({ id: 'market', name: '玫瑰发条天钟', x: 560, y: 0, color: '#ffc266', accent: '#ff7ea8', motif: 'clocktower', summary: '双层黄金齿轮天钟与新月摆锤，催动超新星攻速节拍', storyHook: '玫瑰发条天钟敲响超新星快板，漫天飞弹愈发急促' }),
  harbor: Object.freeze({ id: 'harbor', name: '礁湖脉冲灯塔', x: 0, y: 560, color: '#6ee2ff', accent: '#ffe694', motif: 'lighthouse', summary: '螺旋星带灯柱托举双翼引航星灯，照破暗尘漩涡', storyHook: '礁湖脉冲灯塔扫开暗尘迷雾，冲刺残影如流风踏浪' }),
  emerald: Object.freeze({ id: 'emerald', name: '极光生命圣树', x: 640, y: -640, color: '#5ce8d8', accent: '#fff4b8', motif: 'lifetree', summary: '双螺旋极光羽冠与翠玉星铃交织，洒下治愈星露', storyHook: '极光生命圣树的翠玉风铃轻晃，温润星露抚平战伤' }),
  frost: Object.freeze({ id: 'frost', name: '昴宿七曜冰冠', x: -640, y: -640, color: '#9eeeff', accent: '#ffd878', motif: 'icecrown', summary: '七枚环绕冰晶钟罩与新月霜翼，凝结凛冬寒雾', storyHook: '昴宿七曜冰冠折射湛蓝霜芒，令追击的魔群寸步难行' }),
  forge: Object.freeze({ id: 'forge', name: '超新星锻铁星炉', x: 640, y: 640, color: '#ffad48', accent: '#fff098', motif: 'starforge', summary: '琥珀日冕熔炉与旋转锻星锤翼，淬炼会心锋芒', storyHook: '超新星锻铁星炉喷薄赤金星火，主武锋芒灼热倍增' }),
  necropolis: Object.freeze({ id: 'necropolis', name: '永夜双月王座', x: -640, y: 640, color: '#d896ff', accent: '#38e8ff', motif: 'throne', summary: '暗紫哥特双拱门拱卫双月紫晶悬星，镇守暗云王庭', storyHook: '永夜双月王座升起幽紫极光，高危禁域伴随最丰厚星晶' }),
});

/** getBiomeScenicWonder：按星域 ID 返回该星域的 3D/2D 标志性悬浮场景奇观配置。 */
export function getBiomeScenicWonder(biomeId = 'sanctuary') {
  return BIOME_SCENIC_WONDERS[biomeId] || BIOME_SCENIC_WONDERS.sanctuary;
}

export const CHAPTER_CELESTIAL_PHENOMENA = Object.freeze([
  Object.freeze({
    id: 'meteor_shower',
    name: '破晓流星火雨',
    color: '#ffd468',
    accent: '#ff8c42',
    duration: 14,
    effect: '天降金色流星火雨轰击敌群并坠落高阶金星',
    dispatch: '天象奇观「破晓流星火雨」划破天穹，金焰流星正协同轰击怪潮！',
  }),
  Object.freeze({
    id: 'aurora_tide',
    name: '极光治愈星潮',
    color: '#64f0c8',
    accent: '#9ef6ff',
    duration: 14,
    effect: '翡翠极光笼罩星盘，持续恢复生命并扩展拾取磁极',
    dispatch: '天象奇观「极光治愈星潮」漫过星桥，温润极光正源源不断修补星躯！',
  }),
  Object.freeze({
    id: 'chrono_eclipse',
    name: '双月时空日珥',
    color: '#7ee8ff',
    accent: '#d896ff',
    duration: 14,
    effect: '双月日珥迟滞全场敌弹 35%，英雄暴击率提升 15%',
    dispatch: '天象奇观「双月时空日珥」高悬深空，敌方弹幕凝滞且会心星芒暴涨！',
  }),
  Object.freeze({
    id: 'supernova_crest',
    name: '超新星冕脉冲',
    color: '#ff86c8',
    accent: '#ffe694',
    duration: 14,
    effect: '日冕脉冲点燃武器流光，攻速与伤害同步提升 18%',
    dispatch: '天象奇观「超新星冕脉冲」激荡八荒，主武器与战技迸发日冕级威能！',
  }),
]);

/** getCelestialPhenomenon：按天象 ID 或无限星章序号返回对应的深空动态天象配置。 */
export function getCelestialPhenomenon(keyOrIndex = 0) {
  if (typeof keyOrIndex === 'string') {
    return CHAPTER_CELESTIAL_PHENOMENA.find((p) => p.id === keyOrIndex) || CHAPTER_CELESTIAL_PHENOMENA[0];
  }
  const idx = Math.abs(Math.floor(Number(keyOrIndex) || 0)) % CHAPTER_CELESTIAL_PHENOMENA.length;
  return CHAPTER_CELESTIAL_PHENOMENA[idx];
}

export const HERO_ARSENAL_PROFILES = Object.freeze({
  bone: Object.freeze({ weaponName: '皇家翼骨权杖', projectileLabel: '金翼星骨锤', accentColor: '#ffd878', coreColor: '#fffaf0', trailColor: '#ffb84d' }),
  witch: Object.freeze({ weaponName: '极光新月魔杖', projectileLabel: '六芒冰星棱弹', accentColor: '#ff85b8', coreColor: '#9ef5e2', trailColor: '#7ed8ff' }),
  rogue: Object.freeze({ weaponName: '疾风双月晶刃', projectileLabel: '破空新月飞刃', accentColor: '#96f0ff', coreColor: '#ffffff', trailColor: '#ff9f68' }),
  paladin: Object.freeze({ weaponName: '誓约太阳圣锤', projectileLabel: '鎏金圣十字锤', accentColor: '#ffe28a', coreColor: '#fffdf2', trailColor: '#64f0c8' }),
  corsair: Object.freeze({ weaponName: '狂鲨双星火铳', projectileLabel: '金箍皇家炮弹', accentColor: '#ff7664', coreColor: '#ffd468', trailColor: '#ff9642' }),
  archon: Object.freeze({ weaponName: '九霄雷鼓天戟', projectileLabel: '双月紫电雷戟', accentColor: '#ffc854', coreColor: '#8cecff', trailColor: '#7ed8ff' }),
  seraph: Object.freeze({ weaponName: '炽天六翼圣剑', projectileLabel: '日冕羽翼光剑', accentColor: '#fff098', coreColor: '#ffffff', trailColor: '#ff85b8' }),
  sovereign: Object.freeze({ weaponName: '万象双龙帝杖', projectileLabel: '破晓金龙星枪', accentColor: '#ffd452', coreColor: '#9ef6ff', trailColor: '#ffe27a' }),
  xiyin: Object.freeze({ weaponName: '蔚海雪鲸金铃杖', projectileLabel: '冰晶蓝鲸潮汐弹', accentColor: '#56b4ff', coreColor: '#f0fbff', trailColor: '#ff9a76' }),
  linxue: Object.freeze({ weaponName: '霜林冰角翡翠弓', projectileLabel: '森灵极光冰鹿箭', accentColor: '#64f0c8', coreColor: '#ffffff', trailColor: '#ffd27d' }),
  miaoxing: Object.freeze({ weaponName: '九喵虹星祈愿球', projectileLabel: '异瞳虹彩四芒星', accentColor: '#c77dff', coreColor: '#ffe27a', trailColor: '#ff8598' }),
  yaohua: Object.freeze({ weaponName: '炽阳金葵皇权杖', projectileLabel: '曜金向阳烈焰轮', accentColor: '#ffb703', coreColor: '#fff6d6', trailColor: '#e63946' }),
});

/** getHeroArsenalProfile：返回指定英雄的专属精雕主武器名称、飞弹制式与光效配色。 */
export function getHeroArsenalProfile(heroId = 'bone') {
  return HERO_ARSENAL_PROFILES[heroId] || HERO_ARSENAL_PROFILES.bone;
}

export const HERO_SKILL_AWAKENINGS = Object.freeze({
  bone: Object.freeze({
    heroId: 'bone',
    baseName: '旋风骨锤',
    awakenedName: '王权破晓圣锤阵',
    shortLabel: '神技',
    color: '#ffe27a',
    summary: '震退清弹扩至 215px，环身齐射 14 枚 4 穿透金翼风暴圣锤',
  }),
  witch: Object.freeze({
    heroId: 'witch',
    baseName: '极寒冰星阵',
    awakenedName: '永冬极光星穹阵',
    shortLabel: '神技',
    color: '#7efce8',
    summary: '4.8 秒深冻清弹 + 14 枚冰星弹，并在原地凝结 2.4 秒极寒引力星涡',
  }),
  rogue: Object.freeze({
    heroId: 'rogue',
    baseName: '幻影千刃舞',
    awakenedName: '彗尾月影万刃杀',
    shortLabel: '神技',
    color: '#88f4ff',
    summary: '1.35 秒无敌疾射 18 枚月影星刃，并向强敌追射 2 柄 12 穿透破晓贯星枪',
  }),
  paladin: Object.freeze({
    heroId: 'paladin',
    baseName: '圣域天罚锤',
    awakenedName: '曜阳誓约不朽城',
    shortLabel: '神技',
    color: '#ffe898',
    summary: '恢复 28% 最大生命、凝结 2 层圣盾并额外爆发炽阳净界圣环波',
  }),
  corsair: Object.freeze({
    heroId: 'corsair',
    baseName: '皇家舰炮轰炸',
    awakenedName: '黄金无敌舰队齐射',
    shortLabel: '神技',
    color: '#ffb84d',
    summary: '升级为 10 发重型黄金舰炮齐射、全屏吸星并额外震落 3 颗稀有金星',
  }),
  archon: Object.freeze({
    heroId: 'archon',
    baseName: '九霄万雷引',
    awakenedName: '太虚紫霄神雷劫',
    shortLabel: '神技',
    color: '#d896ff',
    summary: '引落 14 道紫霄神雷轰击强敌，并免费唤醒 5 秒九霄雷鼓护驾',
  }),
  seraph: Object.freeze({
    heroId: 'seraph',
    baseName: '炽天六翼圣裁',
    awakenedName: '破晓十二翼创世歌',
    shortLabel: '神技',
    color: '#fff4a8',
    summary: '全屏净弹恢复 32% 生命、齐射 20 道圣裁光剑并绽放汲魂红莲脉搏',
  }),
  sovereign: Object.freeze({
    heroId: 'sovereign',
    baseName: '万象双龙灭世',
    awakenedName: '诸天万龙归宗引',
    shortLabel: '神技',
    color: '#ffd452',
    summary: '全屏超新星伤害提升 30%、齐射 20 枚帝星神枪并唤醒 6 秒双金龙护驾',
  }),
  xiyin: Object.freeze({
    heroId: 'xiyin',
    baseName: '雪鲸沧海潮汐',
    awakenedName: '冥海神鲸永冬涡',
    shortLabel: '神技',
    color: '#76d4ff',
    summary: '深冻全屏清弹并恢复 26% 生命、齐射 20 枚穿浪雪鲸弹并展开极寒引力涡',
  }),
  linxue: Object.freeze({
    heroId: 'linxue',
    baseName: '霜鹿极光箭雨',
    awakenedName: '森罗冰角万箭圣域',
    shortLabel: '神技',
    color: '#7efce8',
    summary: '恢复 32% 生命、凝结 2 层圣盾，齐射 22 支极光冰鹿神箭并爆发净界圣环',
  }),
  miaoxing: Object.freeze({
    heroId: 'miaoxing',
    baseName: '九喵虹星狂欢',
    awakenedName: '异瞳创世九喵星神祭',
    shortLabel: '神技',
    color: '#ff9ebb',
    summary: '全屏虹星超新星清弹吸星、劈落 18 道异瞳神雷并唤醒 6 秒九霄雷鼓护驾',
  }),
  yaohua: Object.freeze({
    heroId: 'yaohua',
    baseName: '金葵炽阳盛典',
    awakenedName: '破晓金葵神帝耀世冕',
    shortLabel: '神技',
    color: '#ffd166',
    summary: '全屏日冕清弹恢复 35% 生命、轰出 24 道金葵曜阳神枪并唤醒 6 秒双金龙护驾',
  }),
});

/** getHeroSkillAwakening：返回指定英雄在觉醒任一超武或达到 Lv.12+ 后的神圣主动奥义配置。 */
export function getHeroSkillAwakening(heroId = 'bone') {
  return HERO_SKILL_AWAKENINGS[heroId] || HERO_SKILL_AWAKENINGS.bone;
}

export const ASTRAL_FIELD_RELICS = Object.freeze([
  Object.freeze({
    id: 'star_blade',
    name: '星陨圣剑匣',
    color: '#ffd468',
    accent: '#fff6d8',
    duration: 12,
    summary: '齐射 12 柄环身破晓星剑，12 秒内武器伤害提升 35% 且穿透 +1',
    lore: '封存猎户座剑鞘星芒的鎏金圣匣，开启瞬间万剑齐鸣。',
  }),
  Object.freeze({
    id: 'chrono_hourglass',
    name: '时空星沙漏',
    color: '#7ee8ff',
    accent: '#e4fbff',
    duration: 4.5,
    summary: '全场魔物深层时空凝滞 4.5 秒，并立即刷新觉醒战技与冲刺冷却',
    lore: '归先生留在深空驿道的黄铜星沙漏，翻转之间令万千引信屏息。',
  }),
  Object.freeze({
    id: 'aurora_plume',
    name: '极光灵羽',
    color: '#64f0c8',
    accent: '#e2fff6',
    duration: 12,
    summary: '12 秒内移速提升 28%、暴击率提升 22%，并环绕极光羽翼护体',
    lore: '黎明信使掠过船底星帷时飘落的流光圣羽，踏风而行百邪不侵。',
  }),
  Object.freeze({
    id: 'nova_chalice',
    name: '超新星圣杯',
    color: '#ff86c8',
    accent: '#ffe8f5',
    duration: 0,
    summary: '立即恢复 35% 最大生命、凝结 2 层星辉圣盾并爆发清弹超新星',
    lore: '盛满玫瑰星云晨露的黄金圣爵，饮下即绽放净界曙光。',
  }),
  Object.freeze({
    id: 'thunder_drum',
    name: '九霄雷鼓匣',
    color: '#b892ff',
    accent: '#ffe898',
    duration: 12,
    summary: '召唤 4 面环身紫金雷鼓持续 12 秒，自动轰击周围强敌并麻痹减速',
    lore: '镌刻九霄云雷阵纹的紫金战鼓，鼓槌起落间万雷护主。',
  }),
  Object.freeze({
    id: 'dragon_seal',
    name: '万象龙魂玺',
    color: '#ff9f43',
    accent: '#9ef6ff',
    duration: 12,
    summary: '双金龙盘旋护驾 12 秒，自动吐息追踪龙焰并提供 20% 伤害减免',
    lore: '镇守银河帝座的赤金龙玺，解封之时双龙吟啸涤荡群魔。',
  }),
]);

/** getAstralFieldRelic：按圣物 ID 查询战场星界圣物的完整属性与图鉴说明。 */
export function getAstralFieldRelic(relicId = 'star_blade') {
  return ASTRAL_FIELD_RELICS.find((r) => r.id === relicId) || ASTRAL_FIELD_RELICS[0];
}

export const ASTRAL_RELIC_RESONANCES = Object.freeze([
  Object.freeze({
    id: 'imperial_armory',
    name: '天剑龙皇脉',
    color: '#ffd468',
    accent: '#ff9f43',
    relicIds: Object.freeze(['star_blade', 'dragon_seal']),
    pairLabel: '星陨圣剑匣 + 万象龙魂玺',
    tier1Chapter: 4,
    tier1Name: '龙剑同辉',
    tier1Short: '龙剑Ⅰ阶',
    tier1Summary: '第 4+ 星章激活：主武伤害 +18%、穿透 +1，圣剑与龙魂持续时间延至 16 秒',
    tier2Chapter: 5,
    tier2Charges: 3,
    tier2Name: '破晓天帝神兵印',
    tier2Short: '天帝神兵Ⅱ阶',
    tier2Summary: '第 5+ 星章满 3 点：主武伤害升至 +32%，每 2.6 秒自动追射 2 道赤金帝龙剑气',
  }),
  Object.freeze({
    id: 'chrono_tempest',
    name: '雷霆时律脉',
    color: '#7ee8ff',
    accent: '#b892ff',
    relicIds: Object.freeze(['chrono_hourglass', 'thunder_drum']),
    pairLabel: '时空星沙漏 + 九霄雷鼓匣',
    tier1Chapter: 4,
    tier1Name: '时雷交响',
    tier1Short: '时雷Ⅰ阶',
    tier1Summary: '第 4+ 星章激活：战技与冲刺冷却提速 22%，击杀减冷却升至 0.42 秒，雷鼓延至 16 秒',
    tier2Chapter: 5,
    tier2Charges: 3,
    tier2Name: '太虚永劫神雷钟',
    tier2Short: '太虚神钟Ⅱ阶',
    tier2Summary: '第 5+ 星章满 3 点：攻速提升 18%，每 3.2 秒敲响神雷钟劈落 4 道时空麻痹紫电',
  }),
  Object.freeze({
    id: 'aurora_sanctuary',
    name: '极光圣爵脉',
    color: '#64f0c8',
    accent: '#ff86c8',
    relicIds: Object.freeze(['aurora_plume', 'nova_chalice']),
    pairLabel: '极光灵羽 + 超新星圣杯',
    tier1Chapter: 4,
    tier1Name: '羽爵圣咏',
    tier1Short: '羽爵Ⅰ阶',
    tier1Summary: '第 4+ 星章激活：移速 +14%、暴击率 +12%、常驻 12% 减伤，灵羽延至 16 秒',
    tier2Chapter: 6,
    tier2Charges: 3,
    tier2Name: '创世涅槃不朽冕',
    tier2Short: '涅槃圣冕Ⅱ阶',
    tier2Summary: '第 6+ 星章满 3 点：减伤升至 20%，每 5.5 秒绽放创世甘露回血清弹并周期凝盾',
  }),
]);

export const ASTRAL_PANTHEON_APEX = Object.freeze({
  id: 'genesis_pantheon',
  name: '诸天星神万象冕',
  shortTag: '万神终极星冕',
  color: '#ffe278',
  accent: '#9ef6ff',
  minChapter: 6,
  requirementLabel: '第 6+ 星章 · 三大遗物共鸣脉全部点亮',
  summary: '全伤害额外乘算 ×1.24、暴击倍率 +0.35，并展开诸天星神三环万象神冕',
});

/** evaluateRelicResonanceTree：根据本局圣物收集账本与当前星章（第 4+ 高阶星章专属）计算三大星神遗物共鸣脉与万神终极星冕状态。 */
export function evaluateRelicResonanceTree(relicVault = {}, chapter = 1) {
  const ch = Math.max(1, Math.floor(Number(chapter) || 1));
  const vault = relicVault || {};
  const branches = {
    imperial_armory: 0,
    chrono_tempest: 0,
    aurora_sanctuary: 0,
  };
  const charges = {
    imperial_armory: 0,
    chrono_tempest: 0,
    aurora_sanctuary: 0,
  };
  const activeNodes = [];

  for (const spec of ASTRAL_RELIC_RESONANCES) {
    const [aId, bId] = spec.relicIds;
    const countA = Math.max(0, Number(vault[aId]) || 0);
    const countB = Math.max(0, Number(vault[bId]) || 0);
    const branchCharges = countA + countB;
    charges[spec.id] = branchCharges;
    let tier = 0;
    if (ch >= (spec.tier1Chapter || 4) && countA >= 1 && countB >= 1) {
      tier = ch >= spec.tier2Chapter && branchCharges >= spec.tier2Charges ? 2 : 1;
    }
    branches[spec.id] = tier;
    if (tier > 0) {
      activeNodes.push({
        id: spec.id,
        name: spec.name,
        tier,
        tierName: tier === 2 ? spec.tier2Name : spec.tier1Name,
        shortTag: tier === 2 ? spec.tier2Short : spec.tier1Short,
        color: spec.color,
        accent: spec.accent,
        summary: tier === 2 ? spec.tier2Summary : spec.tier1Summary,
      });
    }
  }

  const pantheon = ch >= ASTRAL_PANTHEON_APEX.minChapter
    && branches.imperial_armory >= 1
    && branches.chrono_tempest >= 1
    && branches.aurora_sanctuary >= 1;

  if (pantheon) {
    activeNodes.unshift({
      id: ASTRAL_PANTHEON_APEX.id,
      name: ASTRAL_PANTHEON_APEX.name,
      tier: 3,
      tierName: ASTRAL_PANTHEON_APEX.name,
      shortTag: ASTRAL_PANTHEON_APEX.shortTag,
      color: ASTRAL_PANTHEON_APEX.color,
      accent: ASTRAL_PANTHEON_APEX.accent,
      summary: ASTRAL_PANTHEON_APEX.summary,
    });
  }

  const totalTier = branches.imperial_armory
    + branches.chrono_tempest
    + branches.aurora_sanctuary
    + (pantheon ? 2 : 0);

  return {
    chapter: ch,
    branches,
    charges,
    pantheon,
    totalTier,
    activeNodes,
  };
}

export const ASTRAL_COVENANT_TRIALS = Object.freeze([
  Object.freeze({
    id: 'crimson_hunt',
    name: '血月猎魂契约',
    shortTag: '血月猎魂',
    color: '#ff5e78',
    accent: '#ffd468',
    duration: 14,
    riskText: '14 秒试炼期内魔潮刷新提速 35% 且敌群移速 +16%',
    rewardText: '圆满后永久提升全武器伤害 +16%（可叠 3 层）、获 +18 骨片并降临 1 枚星界圣物',
  }),
  Object.freeze({
    id: 'eclipse_aegis',
    name: '蚀日坚守契约',
    shortTag: '蚀日坚守',
    color: '#ffd452',
    accent: '#64f0c8',
    duration: 14,
    riskText: '14 秒试炼期内立即召唤 3 名王冠精锐且周期降下蚀日烈焰圈',
    rewardText: '圆满后永久提升最大生命 +26、恢复 30% 生命、凝结 2 层圣盾并令三大遗物共鸣脉各 +1 点',
  }),
  Object.freeze({
    id: 'void_singularity',
    name: '虚空奇点契约',
    shortTag: '虚空奇点',
    color: '#b892ff',
    accent: '#7ee8ff',
    duration: 14,
    riskText: '14 秒试炼期内敌方飞弹航速提升 18%',
    rewardText: '圆满后永久提升暴击率 +8% 与攻速 +12%（可叠 3 层），并引爆清屏超新星吸纳全屏金星',
  }),
]);

/** getAstralCovenantTrial：按契约 ID 返回第 4+ 高阶星章深空奇遇星门契约的风险试炼与永久祝福配置。 */
export function getAstralCovenantTrial(covenantId = 'crimson_hunt') {
  return ASTRAL_COVENANT_TRIALS.find((c) => c.id === covenantId) || ASTRAL_COVENANT_TRIALS[0];
}

export const INFINITE_BOSS_LINEAGES = Object.freeze([
  Object.freeze({
    id: 'dragon_emperor',
    name: '星渊煌龙骨帝',
    title: '曜金龙冕深渊帝君',
    color: '#ff9f43',
    accent: '#ffe694',
    mechanicId: 'dragon_pillars',
    mechanicName: '煌龙裂界火柱',
    counterTip: '留意脚下三座赤金龙纹预警阵，趁炎柱喷发前穿出三角阵眼并躲避四溅龙焰。',
    note: '召唤三座煌龙裂界火柱封锁走位，并驾驭双环螺旋龙息弹幕的远古龙骸帝君。',
  }),
  Object.freeze({
    id: 'nova_arbiter',
    name: '超新星裁决者',
    title: '浑天日冕审判统领',
    color: '#52b8ff',
    accent: '#d6f5ff',
    mechanicId: 'arbiter_cross',
    mechanicName: '十字裁决星芒阵',
    counterTip: '四向冰蓝瞄准线亮起后将化作顺时针旋转的十字星束，顺向绕圈或冲刺过线即可无伤破阵。',
    note: '背负三道浑天裁决星轮，展开旋转十字裁决光束封锁星盘的审判统领。',
  }),
  Object.freeze({
    id: 'void_sovereign',
    name: '万象虚空主宰',
    title: '暗云双镰裂界魔王',
    color: '#e854b8',
    accent: '#ffd6f5',
    mechanicId: 'void_rift',
    mechanicName: '蚀月折跃裂隙',
    counterTip: '远离暗紫虚空裂隙引力中心，提防主宰折跃现身瞬间挥出的八向回旋紫晶镰刃。',
    note: '撕开暗紫虚空引力裂隙牵引猎物，随后折跃突袭并齐射回旋镰刃的裂界魔王。',
  }),
  Object.freeze({
    id: 'dawn_celestial',
    name: '破晓神罚天尊',
    title: '六翼蚀日终焉圣骸',
    color: '#5ce8c2',
    accent: '#fff4b8',
    mechanicId: 'celestial_orbs',
    mechanicName: '神罚护法星核阵',
    counterTip: '优先击碎环绕天尊的 3 枚护法日冕星核，全部击破即可剥离减伤护幕并触发天尊破防易伤！',
    note: '召唤 3 枚可击破的护法日冕星核结成减伤神幕，立于无尽星渊顶点的六翼天尊。',
  }),
]);

/** getInfiniteBossProfile：根据无限首领阶数（1..∞）返回首领名号、配色、专属技能机制与破阵要诀。 */
export function getInfiniteBossProfile(stage = 1) {
  const st = Math.max(1, Math.floor(Number(stage) || 1));
  if (st === 1) {
    return { stage: 1, lineageId: 'crypt_warden', name: '提灯守墓人', title: '雾港铁笼巡夜领主', color: '#ff5c77', accent: '#ffd468', mechanicId: 'radial_lantern', mechanicName: '铁笼星火环', counterTip: '观察脚下红色蓄力圈，趁环形炸弹扩散间隙斜向穿插。' };
  }
  if (st === 2) {
    return { stage: 2, lineageId: 'blight_knight', name: '腐败骑士', title: '双月重戟旧卫统领', color: '#ff4757', accent: '#ffe28a', mechanicId: 'halberd_volley', mechanicName: '重戟火药齐射', counterTip: '保持中远距离环绕拉扯，用冲刺无敌帧越过密集弹幕。' };
  }
  if (st === 3) {
    return { stage: 3, lineageId: 'night_king', name: '永夜骨王', title: '蚀日五芒终局魔王', color: '#ffbe4d', accent: '#fff0a8', mechanicId: 'eclipse_crown', mechanicName: '永夜蚀日弹幕', counterTip: '紧盯五芒晶冠蓄力红光，击破它即可点亮破晓勋章并开启无尽星门！' };
  }
  const cycle = INFINITE_BOSS_LINEAGES[(st - 4) % INFINITE_BOSS_LINEAGES.length];
  const tierRoman = st - 3;
  return {
    stage: st,
    lineageId: cycle.id,
    name: tierRoman > 4 ? `${cycle.name}·第${tierRoman}冕` : cycle.name,
    title: cycle.title,
    color: cycle.color,
    accent: cycle.accent,
    mechanicId: cycle.mechanicId,
    mechanicName: cycle.mechanicName,
    counterTip: cycle.counterTip,
    note: cycle.note,
  };
}

const INFINITE_CHAPTER_CHRONICLES = Object.freeze([
  Object.freeze({ title: '第 1 星章 · 猎户微光启航', line: '黎明邮局点亮原点罗盘，未寄出的梦化作满天晨星伴你启程。' }),
  Object.freeze({ title: '第 2 星章 · 银心塔盾列阵', line: '远方星桥浮现鎏金重盾卫与圣坛光柱，侧翼拉扯正是破阵良机。' }),
  Object.freeze({ title: '第 3 星章 · 双月裂空暗潮', line: '暗分子云吹来凛冽星风，双月星镰灵自虚空折跃试探你的锋芒。' }),
  Object.freeze({ title: '第 4 星章 · 破晓彼岸新纪元', line: '第一缕破晓金光已送达邮局！深空星门全面洞开，浑天棱镜与星界圣物正等待真正的远征者。' }),
  Object.freeze({ title: '第 5 星章 · 炽翼与寒晶交响', line: '星焰羽刃姬与昴宿寒晶巨像陆续苏醒，天象奇观在天幕洒下璀璨星辉。' }),
  Object.freeze({ title: '第 6 星章 · 超新星炉膛狂歌', line: '面纱星云的炽热余烬点燃战意，九霄雷鼓与龙魂圣玺在星渊回响。' }),
  Object.freeze({ title: '第 7 星章 · 虚空星鲲巡游记', line: '极光星鲲自马头暗云深处浮现，八大星域奇观地标齐齐点亮远航灯火。' }),
  Object.freeze({ title: '第 8 星章 · 永恒黎明无尽航路', line: '阿拾与拾光的信鸽飞越群星之巅——只要守夜人未曾倒下，传奇便永无止境！' }),
]);

/** getInfiniteStageNarrative：结合无限星章、当前星域地标、活跃天象与出战英雄生成持续演进的新剧情播报。 */
export function getInfiniteStageNarrative(chapter = 1, biomeId = 'sanctuary', characterId = 'bone', phenomenonId = '') {
  const ch = Math.max(1, Math.floor(Number(chapter) || 1));
  const hero = CHARACTERS.find((c) => c.id === characterId) || CHARACTERS[0];
  const biomeProfile = getBiomeMonsterProfile(biomeId);
  const wonder = getBiomeScenicWonder(biomeId);
  const phenom = phenomenonId ? getCelestialPhenomenon(phenomenonId) : null;
  const phenomClause = phenom ? `天幕正逢「${phenom.name}」，` : '';
  if (ch <= INFINITE_CHAPTER_CHRONICLES.length) {
    const base = INFINITE_CHAPTER_CHRONICLES[ch - 1];
    return {
      chapter: ch,
      wonderName: wonder.name,
      title: base.title,
      line: `${hero.name}行至「${wonder.name}」（${biomeProfile.tierLabel}）——${phenomClause}${base.line}`,
    };
  }
  const themes = ['星河圣歌', '极昼远征', '万象破界', '天穹巡礼', '神话再临', '星海不朽', '星鲲破浪', '天钟长鸣'];
  const actions = [
    `${phenomClause}${wonder.storyHook}，坠落的六大星界圣物愈发璀璨。`,
    `${hero.name}的神装星冕已与「${wonder.name}」完全同频，哪怕羽刃姬与星岩巨像倾巢而出亦难挡锋芒。`,
    `黎明邮局收到了来自第 ${ch} 星章的远航捷报，${wonder.name}正向未知的深空彼岸投射晨光！`,
    `${phenomClause}「${biomeProfile.lineage}」唤醒了远古虚空星鲲与王冠精英，高险度星潮化作漫天金色星雨。`,
  ];
  const theme = themes[(ch - 1) % themes.length];
  const line = actions[(ch - 1) % actions.length];
  return {
    chapter: ch,
    wonderName: wonder.name,
    title: `第 ${ch} 星章 · ${theme}（${biomeProfile.tierLabel}）`,
    line,
  };
}

/** getInfiniteBossNarrative：为第 1..∞ 阶首领降临或击破生成专属剧情演出台词。 */
export function getInfiniteBossNarrative(stage = 1, event = 'spawn') {
  const profile = getInfiniteBossProfile(stage);
  if (event === 'defeat') {
    if (profile.stage === 3) {
      return `破晓里程碑达成！「${profile.name}」冠冕碎裂化作晨光，无尽星门已为你敞开——冒险继续！`;
    }
    return `第 ${profile.stage} 阶首领「${profile.name}」伏首，星界圣物与跃迁极光已降临战场！`;
  }
  if (profile.stage >= 4 && profile.mechanicName) {
    return `第 ${profile.stage} 阶首领「${profile.name}」携专属绝技「${profile.mechanicName}」降临——${profile.counterTip}`;
  }
  return `第 ${profile.stage} 阶首领「${profile.name}」（${profile.title}）撕裂星幕降临，小心蓄力红圈！`;
}

export const ELEMENT_DAMAGE_PROFILES = Object.freeze({
  thunder: Object.freeze({ id: 'thunder', icon: 'ϟ', name: '雷电伤害', shortTag: 'ϟ 雷电感电', color: '#ffd93b', ringColor: '#fef08a', effectDesc: '触发跳跃电弧并施加感电微麻痹' }),
  water: Object.freeze({ id: 'water', icon: '◈', name: '水系伤害', shortTag: '◈ 潮汐水系', color: '#2ec4f1', ringColor: '#bae6fd', effectDesc: '激起潮汐水浪溅射并施加湿身缓速与推浪' }),
  frost: Object.freeze({ id: 'frost', icon: '❖', name: '冰霜伤害', shortTag: '❖ 极寒冰霜', color: '#7ee8ff', ringColor: '#e0f2fe', effectDesc: '凝结六棱霜晶并施加寒霜冻缓' }),
  flame: Object.freeze({ id: 'flame', icon: '✹', name: '烈焰伤害', shortTag: '✹ 烈焰灼烧', color: '#ff6b2b', ringColor: '#fed7aa', effectDesc: '引燃高温火苗造成持续灼烧伤害' }),
  ki_beam: Object.freeze({ id: 'ki_beam', icon: '◎', name: '气功光波', shortTag: '◎ 气功光束', color: '#38bdf8', ringColor: '#e0f2fe', effectDesc: '高能压缩气功或十字光线破空冲击震退' }),
  wind_nature: Object.freeze({ id: 'wind_nature', icon: '≋', name: '疾风森灵', shortTag: '≋ 旋风森灵', color: '#34d399', ringColor: '#bbf7d0', effectDesc: '卷起翠叶飓风刃造成旋风吹拂位移' }),
  psychic_shadow: Object.freeze({ id: 'psychic_shadow', icon: '◉', name: '超能暗影', shortTag: '◉ 超能暗影', color: '#c77dff', ringColor: '#f3e8ff', effectDesc: '释放精神强念或幽冥暗影造成念力牵引' }),
  impact: Object.freeze({ id: 'impact', icon: '⬡', name: '武装重击', shortTag: '⬡ 武装重击', color: '#fb7185', ringColor: '#fecdd3', effectDesc: '重拳或巨锤猛击震出物理冲击波' }),
  whimsy_burst: Object.freeze({ id: 'whimsy_burst', icon: '✦', name: '奇趣爆弹', shortTag: '✦ 彩星爆弹', color: '#ff66a3', ringColor: '#fbcfe8', effectDesc: '绽放十字彩星礼花与回旋糖弹冲击' }),
});

const heroByIdMap = new Map(CHARACTERS.map((h) => [h.id, h]));
const enemyByIdMap = new Map(ENEMIES.map((e) => [e.id, e]));

/** getElementDamageProfile：根据元素类型 ID 返回对应的元素伤害视觉配色、几何徽记与状态机制配置。 */
export function getElementDamageProfile(elementId = 'impact') {
  return ELEMENT_DAMAGE_PROFILES[elementId] || ELEMENT_DAMAGE_PROFILES.impact;
}

/** getHeroElementProfile：返回指定英雄绑定的元素伤害档案与专属技能招式名。 */
export function getHeroElementProfile(heroId = 'bone') {
  const hero = heroByIdMap.get(heroId) || CHARACTERS[0];
  const base = getElementDamageProfile(hero?.element || 'impact');
  return { ...base, attackSkill: hero?.attackSkill || hero?.skillName || base.name };
}

/** getEnemyElementProfile：返回指定怪物绑定的元素伤害档案与招牌攻击招式名。 */
export function getEnemyElementProfile(enemyId = 'ghost') {
  const enemy = enemyByIdMap.get(enemyId) || ENEMIES[0];
  const base = getElementDamageProfile(enemy?.element || 'impact');
  return { ...base, attackSkill: enemy?.attackSkill || base.name };
}

export const ELEMENTAL_SYMPHONY_REACTIONS = Object.freeze([
  Object.freeze({
    id: 'electro_surge',
    name: '感电雷潮',
    formulaLabel: '潮汐水系 + 雷电感电',
    glyph: 'ϟ',
    color: '#67e8f9',
    accent: '#fde047',
    radius: 155,
    damageMul: 0.58,
    summary: '湿身与雷电交汇引爆跨步电浆潮，向周围最多 4 名敌人跳跃传导 58% 连锁雷水伤害并延长麻痹。',
  }),
  Object.freeze({
    id: 'melt_vapor',
    name: '融星汽爆',
    formulaLabel: '烈焰灼烧 + 极寒冰霜 / 潮汐水系',
    glyph: '✹',
    color: '#ff9254',
    accent: '#7ee8ff',
    radius: 115,
    damageMul: 0.65,
    summary: '高温烈焰与冰水碰撞瞬间汽化爆破，追加 65% 融星高额伤害并炸开蒸汽环清空近处普通敌弹。',
  }),
  Object.freeze({
    id: 'shatter_prism',
    name: '破冰碎晶',
    formulaLabel: '极寒冰霜 + 武装重击 / 气功光波',
    glyph: '❖',
    color: '#9eefff',
    accent: '#fda4af',
    radius: 120,
    damageMul: 0.52,
    summary: '寒霜脆化目标遭重锤或气功轰击触发破冰，追加 52% 破冰暴伤并向四周迸射 6 枚穿透冰棱飞针。',
  }),
  Object.freeze({
    id: 'firestorm_cyclone',
    name: '烈焰风漩',
    formulaLabel: '烈焰灼烧 + 疾风森灵',
    glyph: '≋',
    color: '#ff7849',
    accent: '#34d399',
    radius: 130,
    damageMul: 0.46,
    summary: '旋风卷入火种化作扩散火旋风，将灼烧印记扩散至周围群敌并附加气旋震退。',
  }),
  Object.freeze({
    id: 'overload_plasma',
    name: '超载爆轰',
    formulaLabel: '烈焰灼烧 + 雷电感电 / 奇趣爆弹',
    glyph: '✦',
    color: '#fb7185',
    accent: '#ffd93b',
    radius: 125,
    damageMul: 0.55,
    summary: '雷火激撞触发超载等离子爆破，对范围敌群造成 55% 高热爆伤与强力击退。',
  }),
  Object.freeze({
    id: 'astral_collapse',
    name: '星渊坍缩',
    formulaLabel: '超能暗影 + 任一元素附着',
    glyph: '◉',
    color: '#c77dff',
    accent: '#7dd3fc',
    radius: 135,
    damageMul: 0.48,
    summary: '引力奇点引爆目标元素印记，将周围敌群聚拢坍缩并施加 3.2 秒 +22% 破甲易伤。',
  }),
]);

const reactionByIdMap = new Map(ELEMENTAL_SYMPHONY_REACTIONS.map((item) => [item.id, item]));

/** getElementalSymphonyReaction：按反应 ID 获取元素交响复合反应配置。 */
export function getElementalSymphonyReaction(reactionId = 'electro_surge') {
  return reactionByIdMap.get(reactionId) || ELEMENTAL_SYMPHONY_REACTIONS[0];
}

/** resolveElementalReaction：根据目标当前身上的元素附着计时与新命中的元素类型，判定触发的跨系元素复合反应。 */
export function resolveElementalReaction(target = {}, incomingElement = '') {
  if (!target || !incomingElement) return null;
  const hasWater = (target.drenchedTimer || 0) > 0.05;
  const hasFrost = (target.chillTimer || 0) > 0.05 || (target.slow || 0) > 0.25;
  const hasThunder = (target.shockTimer || 0) > 0.05;
  const hasFlame = (target.burnTimer || 0) > 0.05;
  const hasAnyAura = hasWater || hasFrost || hasThunder || hasFlame;

  if (incomingElement === 'psychic_shadow' && hasAnyAura) return reactionByIdMap.get('astral_collapse');
  if ((incomingElement === 'thunder' && hasWater) || (incomingElement === 'water' && hasThunder)) {
    return reactionByIdMap.get('electro_surge');
  }
  if ((incomingElement === 'flame' && (hasFrost || hasWater)) || ((incomingElement === 'frost' || incomingElement === 'water') && hasFlame)) {
    return reactionByIdMap.get('melt_vapor');
  }
  if ((incomingElement === 'impact' || incomingElement === 'ki_beam') && hasFrost) {
    return reactionByIdMap.get('shatter_prism');
  }
  if ((incomingElement === 'wind_nature' && hasFlame) || (incomingElement === 'flame' && (target.windMarkTimer || 0) > 0.05)) {
    return reactionByIdMap.get('firestorm_cyclone');
  }
  if ((incomingElement === 'thunder' || incomingElement === 'whimsy_burst') && hasFlame) {
    return reactionByIdMap.get('overload_plasma');
  }
  if (incomingElement === 'flame' && hasThunder) {
    return reactionByIdMap.get('overload_plasma');
  }
  return null;
}

export const HYPER_WEAPON_DUETS = Object.freeze([
  Object.freeze({
    id: 'tempest_judgment',
    name: '天雷破晓圣裁',
    shortTag: '天雷破晓',
    pair: Object.freeze(['lightning', 'lance']),
    pairLabel: '雷霆共鸣 + 破晓贯星枪',
    glyph: 'ϟ',
    color: '#ffe066',
    accent: '#7ee8ff',
    cooldown: 3.0,
    summary: '全武器暴击伤害 +24%，每 3.0 秒自动锁定强敌轰落天雷贯星圣枪并炸裂 4 道交叉感电电弧。',
  }),
  Object.freeze({
    id: 'frostfire_eclipse',
    name: '冰火涅槃星冕',
    shortTag: '冰火涅槃',
    pair: Object.freeze(['frost', 'crimson']),
    pairLabel: '极寒星爆 + 涅槃红莲域',
    glyph: '✹',
    color: '#ff7aa2',
    accent: '#8ef8ff',
    cooldown: 2.2,
    summary: '红莲脉搏同时施加极寒与烈焰印记并引爆融星汽爆，每次触发元素交响反应额外恢复 1.2 点生命。',
  }),
  Object.freeze({
    id: 'celestial_bastion',
    name: '曜阳星环壁垒',
    shortTag: '曜阳壁垒',
    pair: Object.freeze(['orbit', 'aegis']),
    pairLabel: '灵魂星环 + 炽阳圣盾域',
    glyph: '⬡',
    color: '#64f0c8',
    accent: '#ffd86b',
    cooldown: 3.4,
    summary: '护身星灵转速提升 45% 并附加烈阳灼烧，圣盾上限提升至 6 层，净界圣环波冷却缩短 25%。',
  }),
  Object.freeze({
    id: 'abyssal_maelstrom',
    name: '归墟万刃星涡',
    shortTag: '归墟星涡',
    pair: Object.freeze(['bone', 'galaxy']),
    pairLabel: '白骨风暴 + 星河引力涡',
    glyph: '◉',
    color: '#c084fc',
    accent: '#ffd452',
    cooldown: 3.8,
    summary: '黑洞引力涡范围扩大 28%，持续向四周旋射 8 枚穿透风暴飞刃并在坍缩时触发星渊破甲坍缩。',
  }),
]);

/** evaluateHyperWeaponDuets：根据本局已觉醒的八曜超武集合判定已激活的双超武合璧终极形态。 */
export function evaluateHyperWeaponDuets(evolutions) {
  const hasEvo = (key) => Boolean(evolutions && (typeof evolutions.has === 'function' ? evolutions.has(key) : evolutions[key]));
  const active = [];
  const activeMap = {};
  for (const duet of HYPER_WEAPON_DUETS) {
    if (duet.pair.every((k) => hasEvo(k))) {
      active.push(duet);
      activeMap[duet.id] = true;
    }
  }
  return { count: active.length, active, activeMap };
}

export const BOSS_ELEMENTAL_WARDS = Object.freeze({
  dragon_pillars: Object.freeze({
    id: 'flame_ward',
    mechanicId: 'dragon_pillars',
    name: '炽炎龙鳞护幕',
    shortTag: '炎鳞护幕',
    glyph: '✹',
    color: '#ff7849',
    accent: '#ffd86b',
    weakElements: Object.freeze(['water', 'frost']),
    weakLabel: '弱水系 / 冰霜与元素交响',
    summary: '抵消 35% 直击生命伤害；水系、冰霜造成 1.85 倍破幕，元素交响反应造成 2.6 倍碎幕并引爆 4 秒易伤。',
  }),
  arbiter_cross: Object.freeze({
    id: 'thunder_ward',
    mechanicId: 'arbiter_cross',
    name: '雷裁天轮护幕',
    shortTag: '雷轮护幕',
    glyph: 'ϟ',
    color: '#52b8ff',
    accent: '#fde047',
    weakElements: Object.freeze(['flame', 'wind_nature']),
    weakLabel: '弱烈焰 / 疾风与元素交响',
    summary: '抵消 35% 直击生命伤害；烈焰、疾风造成 1.85 倍破幕，元素交响反应造成 2.6 倍碎幕并引爆 4 秒易伤。',
  }),
  void_rift: Object.freeze({
    id: 'void_ward',
    mechanicId: 'void_rift',
    name: '暗影虚空护幕',
    shortTag: '虚空护幕',
    glyph: '◉',
    color: '#c77dff',
    accent: '#7ee8ff',
    weakElements: Object.freeze(['ki_beam', 'thunder']),
    weakLabel: '弱气功 / 雷电与元素交响',
    summary: '抵消 35% 直击生命伤害；气功、雷电造成 1.85 倍破幕，元素交响反应造成 2.6 倍碎幕并引爆 4 秒易伤。',
  }),
  celestial_orbs: Object.freeze({
    id: 'frost_ward',
    mechanicId: 'celestial_orbs',
    name: '极寒星晶护幕',
    shortTag: '星晶护幕',
    glyph: '❖',
    color: '#7ee8ff',
    accent: '#fda4af',
    weakElements: Object.freeze(['flame', 'impact']),
    weakLabel: '弱烈焰 / 重击与元素交响',
    summary: '抵消 35% 直击生命伤害；烈焰、重击造成 1.85 倍破幕，元素交响反应造成 2.6 倍碎幕并引爆 4 秒易伤。',
  }),
});

/** getBossElementalWard：返回第 8+ 阶神话飞升首领按血脉绝技绑定的元素逆鳞护幕配置。 */
export function getBossElementalWard(mechanicId = 'dragon_pillars', stage = 1) {
  if ((Number(stage) || 1) < 8) return null;
  return BOSS_ELEMENTAL_WARDS[mechanicId] || BOSS_ELEMENTAL_WARDS.dragon_pillars;
}

export const ELEMENTAL_RESONANCE_NEXUSES = Object.freeze([
  Object.freeze({
    id: 'tidal_nexus',
    element: 'water',
    name: '潮汐沧澜星阵',
    shortTag: '沧澜附魔',
    glyph: '◈',
    color: '#38bdf8',
    accent: '#bae6fd',
    duration: 12,
    summary: '踏入即释放沧澜推浪，并赋予全武器 12 秒潮汐水系双附魔，高频触发感电雷潮与融星汽爆。',
  }),
  Object.freeze({
    id: 'frost_nexus',
    element: 'frost',
    name: '极寒霜晶星阵',
    shortTag: '霜晶附魔',
    glyph: '❖',
    color: '#7ee8ff',
    accent: '#e0f2fe',
    duration: 12,
    summary: '踏入即冻结近身魔群，并赋予全武器 12 秒极寒冰霜双附魔，高频触发破冰碎晶与融星汽爆。',
  }),
  Object.freeze({
    id: 'thunder_nexus',
    element: 'thunder',
    name: '紫霄惊雷星阵',
    shortTag: '惊雷附魔',
    glyph: 'ϟ',
    color: '#ffd93b',
    accent: '#fef08a',
    duration: 12,
    summary: '踏入即降落感电落雷，并赋予全武器 12 秒紫霄雷电双附魔，高频触发感电雷潮与超载爆轰。',
  }),
  Object.freeze({
    id: 'solar_nexus',
    element: 'flame',
    name: '炽阳圣焰星阵',
    shortTag: '圣焰附魔',
    glyph: '✹',
    color: '#ff6b2b',
    accent: '#fed7aa',
    duration: 12,
    summary: '踏入即绽放日冕火环，并赋予全武器 12 秒炽阳烈焰双附魔，高频触发融星汽爆、烈焰风漩与超载爆轰。',
  }),
]);

/** getElementalResonanceNexus：按星阵 ID 或元素 ID 获取对应的四象元素共鸣星阵配置。 */
export function getElementalResonanceNexus(idOrElement = 'tidal_nexus') {
  return ELEMENTAL_RESONANCE_NEXUSES.find((n) => n.id === idOrElement || n.element === idOrElement) || ELEMENTAL_RESONANCE_NEXUSES[0];
}

export const QUAD_HYPER_APOTHEOSIS = Object.freeze({
  id: 'quad_hyper_apotheosis',
  name: '创世四曜神王冕',
  shortTag: '四曜神王冕',
  requirementLabel: '觉醒 4 件超武或 2 组双超武合璧',
  glyph: '♛',
  color: '#ffe278',
  accent: '#9ef6ff',
  damageMul: 1.28,
  cooldown: 4.0,
  summary: '全武器与元素反应伤害 ×1.28，元素反应内置冷却缩减至 0.24 秒，每 4.0 秒自动释放 12 道破界四象神芒。',
});

/** evaluateQuadHyperApotheosis：判定本局是否已达成四曜创世神装大满贯（4 件超武或 2 组双超武合璧）。 */
export function evaluateQuadHyperApotheosis(evolutions, hyperDuets) {
  const evoCount = evolutions ? (typeof evolutions.size === 'number' ? evolutions.size : Object.keys(evolutions).length) : 0;
  const duetCount = hyperDuets ? (typeof hyperDuets.size === 'number' ? hyperDuets.size : Object.keys(hyperDuets).length) : 0;
  return Boolean(evoCount >= 4 || duetCount >= 2);
}

export const ASTRAL_FAMILIAR_SPIRITS = Object.freeze([
  Object.freeze({
    id: 'whale_spirit',
    name: '沧澜小雪鲸',
    shortTag: '沧澜雪鲸',
    motif: 'whale',
    glyph: '◈',
    color: '#67e8f9',
    accent: '#fde047',
    heroLabel: '冬鲸娘·汐音（Lv.1 初醒） / 骨巫 · 夜骨（Lv.6 觉醒）',
    summary: '悬停右翼齐射互补元素追猎星弹（雷 / 火），自动引爆感电雷潮、融星汽爆与烈焰风漩；Lv.14 或双超武合璧后晋升二阶双连齐射。',
  }),
  Object.freeze({
    id: 'antler_spirit',
    name: '霜角冰灵鹿',
    shortTag: '霜角灵鹿',
    motif: 'antler',
    glyph: '❖',
    color: '#8ef8ff',
    accent: '#ff9254',
    heroLabel: '灵鹿姬·凛雪（Lv.1 初醒） / 小骨 · 圣铠骨骑（Lv.6 觉醒）',
    summary: '悬停右翼齐射互补元素追猎星弹（火 / 冰），自动引爆融星汽爆与破冰碎晶并高效削减首领逆鳞护幕；Lv.14 或合璧后晋升二阶双连齐射。',
  }),
  Object.freeze({
    id: 'starcat_spirit',
    name: '异瞳九喵灵',
    shortTag: '异瞳喵灵',
    motif: 'starcat',
    glyph: 'ϟ',
    color: '#ff9ebb',
    accent: '#38bdf8',
    heroLabel: '灵猫娘·喵星（Lv.1 初醒） / 狂鲨船长 · 炽翼星皇（Lv.6 觉醒）',
    summary: '悬停右翼齐射互补元素追猎星弹（水 / 雷），自动引爆感电雷潮、超载爆轰与融星汽爆；Lv.14 或合璧后晋升二阶双连齐射。',
  }),
  Object.freeze({
    id: 'sunflower_spirit',
    name: '曜金日冕灵',
    shortTag: '曜金日冕',
    motif: 'sunflower',
    glyph: '✹',
    color: '#ffd166',
    accent: '#9eefff',
    heroLabel: '金葵姬·曜华（Lv.1 初醒） / 雷霆天尊 · 银河星帝（Lv.6 觉醒）',
    summary: '悬停右翼齐射互补元素追猎星弹（冰 / 水），自动引爆融星汽爆、感电雷潮与破冰碎晶；Lv.14 或合璧后晋升二阶双连齐射。',
  }),
]);

export const HERO_FAMILIAR_BINDINGS = Object.freeze({
  xiyin: Object.freeze({ spiritId: 'whale_spirit', awakenLevel: 1, assistElement: 'thunder', reactionId: 'electro_surge', reactionName: '感电雷潮' }),
  witch: Object.freeze({ spiritId: 'whale_spirit', awakenLevel: 6, assistElement: 'flame', reactionId: 'melt_vapor', reactionName: '融星汽爆' }),
  rogue: Object.freeze({ spiritId: 'whale_spirit', awakenLevel: 6, assistElement: 'flame', reactionId: 'firestorm_cyclone', reactionName: '烈焰风漩' }),
  linxue: Object.freeze({ spiritId: 'antler_spirit', awakenLevel: 1, assistElement: 'flame', reactionId: 'melt_vapor', reactionName: '融星汽爆' }),
  bone: Object.freeze({ spiritId: 'antler_spirit', awakenLevel: 6, assistElement: 'frost', reactionId: 'shatter_prism', reactionName: '破冰碎晶' }),
  paladin: Object.freeze({ spiritId: 'antler_spirit', awakenLevel: 6, assistElement: 'frost', reactionId: 'shatter_prism', reactionName: '破冰碎晶' }),
  miaoxing: Object.freeze({ spiritId: 'starcat_spirit', awakenLevel: 1, assistElement: 'water', reactionId: 'electro_surge', reactionName: '感电雷潮' }),
  corsair: Object.freeze({ spiritId: 'starcat_spirit', awakenLevel: 6, assistElement: 'thunder', reactionId: 'overload_plasma', reactionName: '超载爆轰' }),
  seraph: Object.freeze({ spiritId: 'starcat_spirit', awakenLevel: 6, assistElement: 'water', reactionId: 'melt_vapor', reactionName: '融星汽爆' }),
  yaohua: Object.freeze({ spiritId: 'sunflower_spirit', awakenLevel: 1, assistElement: 'frost', reactionId: 'melt_vapor', reactionName: '融星汽爆' }),
  archon: Object.freeze({ spiritId: 'sunflower_spirit', awakenLevel: 6, assistElement: 'water', reactionId: 'electro_surge', reactionName: '感电雷潮' }),
  sovereign: Object.freeze({ spiritId: 'sunflower_spirit', awakenLevel: 6, assistElement: 'frost', reactionId: 'shatter_prism', reactionName: '破冰碎晶' }),
});

/** getHeroFamiliarSpirit：获取指定英雄绑定的 3D 本命星灵、初醒等级与互补触发元素配置。 */
export function getHeroFamiliarSpirit(heroId = 'bone') {
  const binding = HERO_FAMILIAR_BINDINGS[heroId] || HERO_FAMILIAR_BINDINGS.bone;
  const spirit = ASTRAL_FAMILIAR_SPIRITS.find((s) => s.id === binding.spiritId) || ASTRAL_FAMILIAR_SPIRITS[0];
  const elemProfile = ELEMENT_DAMAGE_PROFILES[binding.assistElement] || ELEMENT_DAMAGE_PROFILES.frost;
  const unison = FAMILIAR_UNISON_ULTIMATES.find((u) => u.spiritId === spirit.id) || FAMILIAR_UNISON_ULTIMATES[0];
  return {
    ...spirit,
    heroId: HERO_FAMILIAR_BINDINGS[heroId] ? heroId : 'bone',
    awakenLevel: binding.awakenLevel,
    assistElement: binding.assistElement,
    assistElementName: elemProfile.name,
    reactionId: binding.reactionId,
    reactionName: binding.reactionName,
    unisonId: unison.id,
    unisonName: unison.name,
    unisonShortTag: unison.shortTag,
    unisonSummary: unison.summary,
  };
}

export const FAMILIAR_UNISON_ULTIMATES = Object.freeze([
  Object.freeze({
    id: 'whale_maelstrom',
    spiritId: 'whale_spirit',
    motif: 'whale',
    name: '沧澜雪鲸潮汐涡',
    shortTag: '雪鲸潮汐涡',
    glyph: '◈',
    color: '#67e8f9',
    accent: '#fde047',
    radius: 235,
    summary: '释放 [F] 战技时同步掀起潮汐雷漩，清空近身普通敌弹、牵引周围敌群并施加湿身与感电双附着引爆连锁反应。',
  }),
  Object.freeze({
    id: 'antler_prism_rain',
    spiritId: 'antler_spirit',
    motif: 'antler',
    name: '霜角极光破界阵',
    shortTag: '霜角破界阵',
    glyph: '❖',
    color: '#8ef8ff',
    accent: '#ff9254',
    radius: 245,
    summary: '释放 [F] 战技时同步齐射 8 道冰火棱镜贯星枪（二阶神化扩至 12 道），引爆融星与破冰反应并对首领与冠冕护幕造成 2.2 倍削减。',
  }),
  Object.freeze({
    id: 'starcat_nova_arc',
    spiritId: 'starcat_spirit',
    motif: 'starcat',
    name: '九喵异瞳星雷阵',
    shortTag: '异瞳星雷阵',
    glyph: 'ϟ',
    color: '#ff9ebb',
    accent: '#38bdf8',
    radius: 260,
    summary: '释放 [F] 战技时同步跃动 6 道水雷异瞳星弧（二阶神化扩至 9 道并凝结 +1 层圣盾），高频传导感电雷潮与超载爆轰。',
  }),
  Object.freeze({
    id: 'sunflower_corona_ring',
    spiritId: 'sunflower_spirit',
    motif: 'sunflower',
    name: '曜金日冕圣炎轮',
    shortTag: '日冕圣炎轮',
    glyph: '✹',
    color: '#ffd166',
    accent: '#9eefff',
    radius: 250,
    summary: '释放 [F] 战技时同步绽放冰火日冕圣环，回复 10% 最大生命（二阶神化升至 15%）、灼烧冻缓群敌并凝出 2 颗稀有金星。',
  }),
]);

/** getFamiliarUnisonUltimate：按本命星灵 ID 或形态标识获取对应的 [F] 星灵合击奥义配置。 */
export function getFamiliarUnisonUltimate(spiritIdOrMotif = 'whale_spirit') {
  return FAMILIAR_UNISON_ULTIMATES.find((u) => u.spiritId === spiritIdOrMotif || u.motif === spiritIdOrMotif || u.id === spiritIdOrMotif) || FAMILIAR_UNISON_ULTIMATES[0];
}

export const ELEMENTAL_CHAMPION_AFFIXES = Object.freeze([
  Object.freeze({
    id: 'tidal_sovereign',
    name: '沧澜潮汐冠冕',
    shortTag: '沧澜冠冕',
    element: 'water',
    glyph: '◈',
    color: '#38bdf8',
    accent: '#fde047',
    weakElements: Object.freeze(['thunder', 'frost']),
    weakLabel: '弱雷电 / 冰霜',
    preferredSpecies: Object.freeze(['squirturtle', 'reindeerdoc', 'baltanclaw', 'leviathan']),
    summary: '第 3+ 星章披覆潮汐棱镜护幕（减伤 30%），雷电、冰霜或跨系反应可倍速碎幕；讨伐获 +8 骨片、缩减 3 秒战技冷却并爆发清场波。',
  }),
  Object.freeze({
    id: 'glacial_sovereign',
    name: '凛冬霜晶冠冕',
    shortTag: '凛冬冠冕',
    element: 'frost',
    glyph: '❖',
    color: '#7ef9ff',
    accent: '#fb7185',
    weakElements: Object.freeze(['flame', 'impact']),
    weakLabel: '弱烈焰 / 重击',
    preferredSpecies: Object.freeze(['snowking', 'prism', 'wraith', 'nofaceghost']),
    summary: '第 3+ 星章披覆极寒霜晶护幕（减伤 30%），烈焰、重击或跨系反应可倍速碎幕；讨伐获 +8 骨片、缩减 3 秒战技冷却并迸射破冰波。',
  }),
  Object.freeze({
    id: 'thunder_sovereign',
    name: '紫霄雷鸣冠冕',
    shortTag: '紫霄冠冕',
    element: 'thunder',
    glyph: 'ϟ',
    color: '#facc15',
    accent: '#c084fc',
    weakElements: Object.freeze(['flame', 'wind']),
    weakLabel: '弱烈焰 / 疾风',
    preferredSpecies: Object.freeze(['pikamouse', 'monkeyking', 'ultrahero', 'saiyangoku']),
    summary: '第 3+ 星章披覆紫霄雷鸣护幕（减伤 30%），烈焰、疾风或跨系反应可倍速碎幕；讨伐获 +8 骨片、缩减 3 秒战技冷却并轰落超载波。',
  }),
  Object.freeze({
    id: 'solar_sovereign',
    name: '炽阳烈焰冠冕',
    shortTag: '炽阳冠冕',
    element: 'flame',
    glyph: '✹',
    color: '#fb923c',
    accent: '#67e8f9',
    weakElements: Object.freeze(['water', 'frost']),
    weakLabel: '弱潮汐 / 冰霜',
    preferredSpecies: Object.freeze(['charwyvern', 'calciferflame', 'bullking', 'valkyrie']),
    summary: '第 3+ 星章披覆炽阳圣焰护幕（减伤 30%），潮汐、冰霜或跨系反应可倍速碎幕；讨伐获 +8 骨片、缩减 3 秒战技冷却并炸开净弹环。',
  }),
]);

/** getElementalChampionAffix：按词缀 ID 或元素 ID 获取对应的四象元素冠冕精英配置。 */
export function getElementalChampionAffix(idOrElement = 'tidal_sovereign') {
  return ELEMENTAL_CHAMPION_AFFIXES.find((a) => a.id === idOrElement || a.element === idOrElement) || ELEMENTAL_CHAMPION_AFFIXES[0];
}

export const ASTRAL_DASH_WAKES = Object.freeze([
  Object.freeze({
    id: 'water_wake',
    element: 'water',
    name: '沧澜潮汐星痕',
    shortTag: '潮汐星痕',
    glyph: '≋',
    color: '#38bdf8',
    accent: '#bae6fd',
    motif: 'wave',
    summary: '冲刺路径留下 2.2 秒潮汐星痕，周期冲刷途经敌群并施加湿身缓速；极星闪避擦弹立即返还 45% 冲刺冷却与 1.5 秒战技冷却。',
  }),
  Object.freeze({
    id: 'frost_wake',
    element: 'frost',
    name: '极寒霜晶星痕',
    shortTag: '霜晶星痕',
    glyph: '❖',
    color: '#7ef9ff',
    accent: '#e0f2fe',
    motif: 'spire',
    summary: '冲刺路径凝结 2.2 秒六棱霜晶星痕，周期冻缓途经敌群并累积冰霜附着；极星闪避同步追射 3 枚互补元素星闪飞刃。',
  }),
  Object.freeze({
    id: 'thunder_wake',
    element: 'thunder',
    name: '紫霄惊雷星痕',
    shortTag: '惊雷星痕',
    glyph: 'ϟ',
    color: '#facc15',
    accent: '#c084fc',
    motif: 'star',
    summary: '冲刺路径跃动 2.2 秒高压紫雷星痕，周期麻痹感电途经敌群；极星闪避赋予 2.5 秒极星洞察（暴击率 +24%、射速 +20%）。',
  }),
  Object.freeze({
    id: 'flame_wake',
    element: 'flame',
    name: '炽阳圣焰星痕',
    shortTag: '圣焰星痕',
    glyph: '✹',
    color: '#fb923c',
    accent: '#fde047',
    motif: 'wing',
    summary: '冲刺路径燃起 2.2 秒炽阳流火星痕，周期点燃途经敌群并联动水冰引爆融星汽爆；极星闪避直接吞噬擦过普通敌弹。',
  }),
  Object.freeze({
    id: 'ki_beam_wake',
    element: 'ki_beam',
    name: '破晓光棱星痕',
    shortTag: '光棱星痕',
    glyph: '✦',
    color: '#fde047',
    accent: '#7ee8ff',
    motif: 'star',
    summary: '冲刺路径留下 2.2 秒破晓气功星痕，对冰封敌群直接引爆破冰碎晶并对护幕造成穿透削减。',
  }),
  Object.freeze({
    id: 'wind_nature_wake',
    element: 'wind_nature',
    name: '疾风森羽星痕',
    shortTag: '疾风星痕',
    glyph: '↗',
    color: '#4ade80',
    accent: '#a7f3d0',
    motif: 'wing',
    summary: '冲刺路径卷起 2.2 秒森灵风旋星痕，推开近身追兵并联动灼烧敌群扩散烈焰风漩。',
  }),
  Object.freeze({
    id: 'psychic_shadow_wake',
    element: 'psychic_shadow',
    name: '星渊幻影星痕',
    shortTag: '星渊星痕',
    glyph: '◎',
    color: '#c084fc',
    accent: '#f472b6',
    motif: 'wave',
    summary: '冲刺路径留下 2.2 秒暗影念力星痕，对任意元素附着敌群引爆星渊坍缩并施加破甲易伤。',
  }),
  Object.freeze({
    id: 'impact_wake',
    element: 'impact',
    name: '曜金裂地星痕',
    shortTag: '曜金星痕',
    glyph: '⬡',
    color: '#fbbf24',
    accent: '#fef08a',
    motif: 'spire',
    summary: '冲刺路径震起 2.2 秒曜金武装星痕，震退途经敌群并联动冰霜附着高频引爆破冰碎晶。',
  }),
  Object.freeze({
    id: 'whimsy_burst_wake',
    element: 'whimsy_burst',
    name: '虹星琉璃星痕',
    shortTag: '虹星星痕',
    glyph: '✧',
    color: '#f472b6',
    accent: '#fde047',
    motif: 'star',
    summary: '冲刺路径绽放 2.2 秒虹星琉璃星痕，周期迸发彩星震波并联动灼烧敌群引爆超载爆轰。',
  }),
]);

/** getHeroDashWake：根据英雄固有九系元素获取对应的 [SPACE] 3D 冲刺星痕配置。 */
export function getHeroDashWake(heroId = 'bone') {
  const elem = getHeroElementProfile(heroId);
  return ASTRAL_DASH_WAKES.find((w) => w.element === elem.id) || ASTRAL_DASH_WAKES[7];
}

export const ELEMENTAL_GRAND_CONVERGENCE = Object.freeze({
  id: 'tri_symphony_convergence',
  name: '万象三律交响劫',
  shortTag: '万象三律冕',
  requirementLabel: '单局触发 3 种不同元素交响反应（其后每 12 次反应重奏）',
  glyph: '♛',
  color: '#7ef9ff',
  accent: '#ffe278',
  reactionDamageMul: 1.18,
  pickupBonus: 25,
  radius: 280,
  summary: '单局点亮 3 种跨系元素交响反应即刻觉醒（此后每累计 12 次反应重奏一次）：释放 280px 破界棱镜新星清空普通敌弹、以 3.0 倍削减重创首领与冠冕护幕、吸附周围金星，并永久提升 +18% 元素反应伤害与 +25 拾取范围。',
});

/** evaluateGrandConvergence：判定当前已触发的元素交响反应谱系种类是否满足万象三律交响劫觉醒条件。 */
export function evaluateGrandConvergence(reactionsById) {
  if (!isRecord(reactionsById)) return { distinctCount: 0, ready: false };
  const distinctCount = Object.keys(reactionsById).filter((k) => Number(reactionsById[k]) > 0).length;
  return { distinctCount, ready: distinctCount >= 3 };
}

export const BIOME_GUARDIAN_TURRETS = Object.freeze([
  Object.freeze({
    id: 'sanctuary_turret',
    biomeId: 'sanctuary',
    name: '圣域破晓光棱塔',
    shortTag: '破晓光棱塔',
    element: 'ki_beam',
    glyph: '▲',
    color: '#fde047',
    accent: '#7ee8ff',
    duration: 20,
    summary: '占领圣域符文方尖碑后化为 20 秒破晓光棱哨塔，优先锁定披覆护幕的首领与冠冕精英发射双穿透光棱弹（1.75 倍碎幕）。',
  }),
  Object.freeze({
    id: 'frost_turret',
    biomeId: 'frost',
    name: '凛冬极寒霜晶塔',
    shortTag: '极寒霜晶塔',
    element: 'frost',
    glyph: '❖',
    color: '#7ef9ff',
    accent: '#e0f2fe',
    duration: 20,
    summary: '占领凛冬星域方尖碑后化为 20 秒极寒霜晶哨塔，周期齐射六棱冰晶炮冻缓强敌并联动火/重击引爆融星与破冰。',
  }),
  Object.freeze({
    id: 'forge_turret',
    biomeId: 'forge',
    name: '熔炉炽阳炎炮塔',
    shortTag: '炽阳炎炮塔',
    element: 'flame',
    glyph: '✹',
    color: '#fb923c',
    accent: '#fde047',
    duration: 20,
    summary: '占领星铁熔炉方尖碑后化为 20 秒炽阳炎炮哨塔，周期轰出高热熔岩弹点燃群敌并重创冰霜与雷裁护幕。',
  }),
  Object.freeze({
    id: 'emerald_turret',
    biomeId: 'emerald',
    name: '翡翠疾风森灵塔',
    shortTag: '疾风森灵塔',
    element: 'wind_nature',
    glyph: '↗',
    color: '#4ade80',
    accent: '#a7f3d0',
    duration: 20,
    summary: '占领翡翠星林方尖碑后化为 20 秒疾风森灵哨塔，周期发射旋风翠羽弹扩散烈焰风漩并削减雷鸣护幕。',
  }),
  Object.freeze({
    id: 'harbor_turret',
    biomeId: 'harbor',
    name: '星港沧澜潮汐塔',
    shortTag: '沧澜潮汐塔',
    element: 'water',
    glyph: '≋',
    color: '#38bdf8',
    accent: '#bae6fd',
    duration: 20,
    summary: '占领深空星港方尖碑后化为 20 秒沧澜潮汐哨塔，周期倾泻高压潮汐炮施加湿身并联动雷火引爆感电与融星。',
  }),
  Object.freeze({
    id: 'observatory_turret',
    biomeId: 'observatory',
    name: '观星紫霄雷鸣塔',
    shortTag: '紫霄雷鸣塔',
    element: 'thunder',
    glyph: 'ϟ',
    color: '#facc15',
    accent: '#c084fc',
    duration: 20,
    summary: '占领天穹观星台方尖碑后化为 20 秒紫霄雷鸣哨塔，周期劈射紫雷轨炮感电强敌并引爆感电雷潮与超载爆轰。',
  }),
  Object.freeze({
    id: 'necropolis_turret',
    biomeId: 'necropolis',
    name: '冥城星渊冥火塔',
    shortTag: '星渊冥火塔',
    element: 'psychic_shadow',
    glyph: '◎',
    color: '#c084fc',
    accent: '#f472b6',
    duration: 20,
    summary: '占领白骨冥城方尖碑后化为 20 秒星渊冥火哨塔，周期发射念力暗影炮对元素附着强敌引爆星渊坍缩破甲。',
  }),
  Object.freeze({
    id: 'market_turret',
    biomeId: 'market',
    name: '星集虹星琉璃塔',
    shortTag: '虹星琉璃塔',
    element: 'whimsy_burst',
    glyph: '✧',
    color: '#f472b6',
    accent: '#fde047',
    duration: 20,
    summary: '占领流星灯市方尖碑后化为 20 秒虹星琉璃哨塔，周期轰射彩星爆裂弹联动烈焰引爆超载等离子爆破。',
  }),
]);

/** getBiomeGuardianTurret：按星域 ID 或哨塔 ID 获取占领符文方尖碑后觉醒的 3D 守护星灵哨塔配置。 */
export function getBiomeGuardianTurret(biomeIdOrTurretId = 'sanctuary') {
  return BIOME_GUARDIAN_TURRETS.find((t) => t.biomeId === biomeIdOrTurretId || t.id === biomeIdOrTurretId) || BIOME_GUARDIAN_TURRETS[0];
}

export const ASTRAL_COMBO_TIERS = Object.freeze([
  Object.freeze({
    id: 'combo_tier_1',
    tier: 1,
    minCombo: 15,
    name: '星芒初鸣',
    shortTag: '星律Ⅰ阶',
    glyph: '✦',
    color: '#7ee8ff',
    accent: '#bae6fd',
    fireRateMul: 1.10,
    speedMul: 1.05,
    critBonus: 0,
    reactionMul: 1.0,
    summary: '连斩达 15 击进入星律Ⅰ阶：主武器射速 +10%，移速 +5%。',
  }),
  Object.freeze({
    id: 'combo_tier_2',
    tier: 2,
    minCombo: 35,
    name: '流光破阵',
    shortTag: '星律Ⅱ阶',
    glyph: '✧',
    color: '#64f0c8',
    accent: '#a7f3d0',
    fireRateMul: 1.18,
    speedMul: 1.09,
    critBonus: 0.08,
    reactionMul: 1.0,
    summary: '连斩达 35 击进入星律Ⅱ阶：主武器射速 +18%，移速 +9%，暴击率 +8%。',
  }),
  Object.freeze({
    id: 'combo_tier_3',
    tier: 3,
    minCombo: 65,
    name: '天璇裂界',
    shortTag: '星律Ⅲ阶',
    glyph: 'ϟ',
    color: '#ffd166',
    accent: '#fef08a',
    fireRateMul: 1.26,
    speedMul: 1.13,
    critBonus: 0.15,
    reactionMul: 1.08,
    summary: '连斩达 65 击进入星律Ⅲ阶：射速 +26%，暴击率 +15%，元素反应伤害 +8%，每 15 连斩自动炸开互补元素星爆环（1.8 倍破幕）。',
  }),
  Object.freeze({
    id: 'combo_tier_4',
    tier: 4,
    minCombo: 100,
    name: '诸星无双冕',
    shortTag: '星律Ⅳ阶',
    glyph: '♛',
    color: '#ff85a1',
    accent: '#ffe278',
    fireRateMul: 1.34,
    speedMul: 1.16,
    critBonus: 0.22,
    reactionMul: 1.16,
    summary: '连斩达 100 击登顶诸星无双冕：射速 +34%，移速 +16%，暴击率 +22%，元素反应伤害 +16%，持续触发连斩星爆环。',
  }),
]);

/** evaluateComboTempoTier：根据当前连斩计数返回激活的最高星律连斩阶配置（未达 15 连斩返回 null）。 */
export function evaluateComboTempoTier(combo = 0) {
  const n = Math.max(0, Math.floor(Number(combo) || 0));
  for (let i = ASTRAL_COMBO_TIERS.length - 1; i >= 0; i--) {
    if (n >= ASTRAL_COMBO_TIERS[i].minCombo) return ASTRAL_COMBO_TIERS[i];
  }
  return null;
}

export const ASTRAL_EXPEDITION_MILESTONES = Object.freeze([
  Object.freeze({
    id: 'wayfarer_3',
    tier: 1,
    requiredBiomes: 3,
    name: '三域巡星使',
    shortTag: '巡星三域',
    glyph: '◈',
    color: '#7ee8ff',
    accent: '#fde047',
    speedMul: 1.08,
    damageMul: 1.0,
    pickupBonus: 20,
    summary: '单局踏足 3 座不同星域（每首次踏足新星域奖励 +8 骨片、回复 10% 最大生命并缩减 2 秒战技冷却）：本局永久移速 +8%，拾取范围 +20。',
  }),
  Object.freeze({
    id: 'wayfarer_5',
    tier: 2,
    requiredBiomes: 5,
    name: '五域踏星侯',
    shortTag: '巡星五域',
    glyph: '❖',
    color: '#64f0c8',
    accent: '#ffd166',
    speedMul: 1.11,
    damageMul: 1.12,
    pickupBonus: 32,
    summary: '单局踏足 5 座不同星域：本局永久全武器伤害 +12%、移速 +11%、凝结 +1 层圣盾并立即召唤一座四象共鸣星阵。',
  }),
  Object.freeze({
    id: 'wayfarer_8',
    tier: 3,
    requiredBiomes: 8,
    name: '八荒巡天帝冕',
    shortTag: '八荒帝冕',
    glyph: '♛',
    color: '#ffe278',
    accent: '#7ef9ff',
    speedMul: 1.15,
    damageMul: 1.24,
    pickupBonus: 48,
    summary: '单局踏遍全部 8 座星域达成大满贯：额外获 +25 骨片、凝结 +2 层圣盾，本局永久全武器与元素反应伤害 +24%、拾取范围 +48。',
  }),
]);

/** evaluateExpeditionMilestone：根据已探索星域集合或数量返回当前达成的最高八荒巡星里程碑。 */
export function evaluateExpeditionMilestone(visitedBiomes) {
  const count = typeof visitedBiomes === 'number'
    ? visitedBiomes
    : (visitedBiomes && typeof visitedBiomes.size === 'number' ? visitedBiomes.size : (Array.isArray(visitedBiomes) ? visitedBiomes.length : 1));
  for (let i = ASTRAL_EXPEDITION_MILESTONES.length - 1; i >= 0; i--) {
    if (count >= ASTRAL_EXPEDITION_MILESTONES[i].requiredBiomes) return ASTRAL_EXPEDITION_MILESTONES[i];
  }
  return null;
}

export const ASTRAL_SHRINE_BLESSINGS = Object.freeze([
  Object.freeze({
    id: 'frenzy',
    name: '星怒战印 · 紫霄雷刻',
    shortTag: '星怒战印',
    element: 'thunder',
    glyph: 'ϟ',
    color: '#ffb84d',
    accent: '#fde047',
    fireRateMul: 1.06,
    critBonus: 0.05,
    summary: '激活星怒圣坛除 10 秒攻速翻倍外，瞬发 185px 雷耀净弹破盾波（1.8x 削盾），并本局永久烙印射速 +6%、暴击率 +5%。',
  }),
  Object.freeze({
    id: 'radiance',
    name: '星泉圣印 · 破晓曜刻',
    shortTag: '星泉圣印',
    element: 'ki_beam',
    glyph: '❖',
    color: '#6ef2c5',
    accent: '#bae6fd',
    maxHpBonus: 22,
    pickupBonus: 18,
    summary: '激活星泉圣坛除回复生命与凝结圣盾外，瞬发 185px 曜光易伤破盾波（1.8x 削盾），并本局永久提升生命上限 +22、拾取范围 +18。',
  }),
  Object.freeze({
    id: 'wealth',
    name: '聚星天印 · 沧澜星刻',
    shortTag: '聚星天印',
    element: 'water',
    glyph: '✦',
    color: '#7ad8ff',
    accent: '#ffe278',
    speedMul: 1.06,
    reactionMul: 1.10,
    summary: '激活聚星圣坛除全屏吸星与金星喷涌外，瞬发 185px 沧澜潮汐破盾波（1.8x 削盾），并本局永久提升移速 +6%、元素反应伤害 +10%。',
  }),
]);

/** getShrineElementalBlessing：按圣坛类型（frenzy / radiance / wealth）获取对应的永久圣印与破盾脉波配置。 */
export function getShrineElementalBlessing(kind = 'frenzy') {
  return ASTRAL_SHRINE_BLESSINGS.find((b) => b.id === kind) || ASTRAL_SHRINE_BLESSINGS[0];
}

export const ASTRAL_SHRINE_TRINITY = Object.freeze({
  id: 'shrine_trinity_crown',
  name: '三星圣坛共鸣 · 曜星三圣冕',
  shortTag: '曜星三圣冕',
  glyph: '♛',
  color: '#ffe278',
  accent: '#7ef9ff',
  requiredKinds: 3,
  damageMul: 1.16,
  reactionMul: 1.16,
  fireRateMul: 1.12,
  bonusBones: 20,
  aegisBonus: 2,
  satelliteInterval: 1.6,
  summary: '单局集齐星怒、星泉、聚星全部 3 类圣坛圣印后觉醒：立获 +20 骨片、+2 层圣盾并刷新 [F] 战技，本局永久全伤害与反应伤害 +16%、射速 +12%，并唤醒 3 枚环轨 3D 三圣棱晶卫星每 1.6 秒轮射三系破盾星枪。',
});

export const CHAMPION_TROPHY_SIGILS = Object.freeze([
  Object.freeze({
    id: 'tidal_sovereign',
    name: '沧澜战利魂印',
    shortTag: '沧澜魂印',
    element: 'water',
    glyph: '◈',
    color: '#38bdf8',
    accent: '#bae6fd',
    cooldownRateMul: 1.12,
    pickupBonus: 16,
    summary: '讨伐沧澜潮汐冠冕统领夺取：3D 潮汐魂印常驻环身，本局永久提升 [F] 战技与 [SPACE] 冲刺冷却恢复速率 +12%、拾取范围 +16。',
  }),
  Object.freeze({
    id: 'glacial_sovereign',
    name: '凛冬战利魂印',
    shortTag: '凛冬魂印',
    element: 'frost',
    glyph: '❖',
    color: '#7ef9ff',
    accent: '#fb7185',
    maxHpBonus: 20,
    chillDamageMul: 1.12,
    summary: '讨伐凛冬霜晶冠冕统领夺取：3D 霜晶魂印常驻环身，本局永久提升生命上限 +20，且对缓速、冰缓或带护幕强敌伤害 +12%。',
  }),
  Object.freeze({
    id: 'thunder_sovereign',
    name: '紫霄战利魂印',
    shortTag: '紫霄魂印',
    element: 'thunder',
    glyph: 'ϟ',
    color: '#facc15',
    accent: '#c084fc',
    fireRateMul: 1.10,
    critBonus: 0.08,
    summary: '讨伐紫霄雷鸣冠冕统领夺取：3D 紫雷魂印常驻环身，本局永久提升全武器射速 +10%、暴击率 +8%。',
  }),
  Object.freeze({
    id: 'solar_sovereign',
    name: '炽阳战利魂印',
    shortTag: '炽阳魂印',
    element: 'flame',
    glyph: '✹',
    color: '#fb923c',
    accent: '#fde047',
    damageMul: 1.12,
    reactionMul: 1.12,
    summary: '讨伐炽阳烈焰冠冕统领夺取：3D 圣焰魂印常驻环身，本局永久提升全武器伤害 +12% 与元素反应伤害 +12%。',
  }),
]);

/** getChampionTrophySigil：按冠冕统领词缀 ID 或元素获取对应的战利魂印配置。 */
export function getChampionTrophySigil(affixId = 'tidal_sovereign') {
  return CHAMPION_TROPHY_SIGILS.find((s) => s.id === affixId || s.element === affixId) || CHAMPION_TROPHY_SIGILS[0];
}

export const CHAMPION_GRAND_REGALIA = Object.freeze({
  id: 'four_crown_regalia',
  name: '四象冠冕统御 · 诸王魂冕',
  shortTag: '四象统御',
  glyph: '♛',
  color: '#fde047',
  accent: '#fb923c',
  requiredSigils: 4,
  damageMul: 1.15,
  bonusBones: 24,
  aegisBonus: 2,
  summary: '单局讨伐集齐沧澜、凛冬、紫霄、炽阳全部 4 枚冠冕战利魂印后觉醒：立获 +24 骨片与 +2 层圣盾，本局永久全伤害与元素反应伤害额外乘算 +15%。',
});

