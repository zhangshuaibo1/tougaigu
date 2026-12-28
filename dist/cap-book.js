import { CAP_SCENES, getCapScene } from './dream-cap-story.js';
import { drawCapMiniature } from './dream-cap-art.js';
import { getJourneyFacts, getGreenhouseStage } from './dream-journey.js';
import { CHAPTERS, getLostOwnerThankYouLetter, getBorrowedSceneAudienceCheer, getLostCaseClaimantWhisper, getCapMusicboxWindupEcho, getLostEncoreReplayEcho, getCapThoughtTouchWhisper, getCapRouteVariantTouchChime, getMoonPlayActWhisper, getFestivalGiftSlotCurio, getPlatformStepstoneProverb, getSpiritTetherChapterSonnet, getCapCuratorRank, getCapDramaturgeRank, getCapTroupeRank, getLanternKeeperPoetRank, getSoulConfidantRank, getLostOwnerGratitudeRank, getBorrowedStageLaureateRank, getMemoryArchivistRank, getCapOpeningHingeWhisper, getShiguangSpiritSatchelWhisper, getAshiRucksackTagWhisper, getMusicboxKeyLullabyVerse, getExitWayfinderStepstoneVerse, getWindWeathervaneZenithChime, getStoryMemoryBookmarkNote, getMovingPlatformFerryChant, getTurntableShowcaseCenturyOde, getPressurePlateFootstepChime, getCheckpointEavesChimeVerse, getExitSconceLanternBenediction, getPoemLanternEaveSonnet, getNpcSanctuaryLampCanticle, getTravelerSternLanternChant, getPlatformNewelLanternProverb, getBorrowedStageBannerBallad, getPostmasterBroochFellowshipVow, getPanoramicScrollVistaOde, getWishingCometThresholdBallad, getStarlakeSundialSpurCanticle, getHorizonFlockTiaraSonnet, getSkybridgeMilestoneChimeLyric, getFloatingIsletWristwatchOde, getWishingLanternNewelChant, getStarSkiffFeatherClipBallad, getAuroraVeilEarclipCanticle, getPostalBalloonTasselSonnet, getBicentennialDawnAstrolabeAnthem, getStarfallCascadeAnkletLyric, getObservatoryWeathervaneLyric, getCarillonGirdleSong } from './dream-story.js';
import { getFestival } from './dream-festivals.js';
import { getCapActivity } from './dream-cap-activities.js';
import { CAP_ACTIVITY_VARIANTS } from './cap-activity-progress.js';
import { getLostCase, getLostCaseVariant, LOST_CASE_TOTALS } from './dream-lost-cases.js';
import { getLostEncore } from './dream-lost-encores.js';
import { drawLostEncore } from './dream-lost-encore-art.js';
import { CAP_SAVE_KEY, loadCapSave, persistCapSave, validateCapSave, mergeCapSaves, getCapRecord, getCapStats, recordCapEvent } from './cap-progress.js';
import { createDioramaRenderer, buildShowcaseViewProj, parseHexColor } from './webgl-3d-core.js';
import { draw3DAshi, draw3DShiguang, draw3DCompanionCat, draw3DCapDiorama, draw3DCapBookPlinthFrontispiece, draw3DCapBookCornerFinialEmblem } from './dream-3d-characters.js';
import { getOutfitPalette } from './dream-festival-art.js';

/** 对动态文本执行 HTML 实体转义，防止属性与模板注入。 */
const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
/** 根据场景配置解析所属章节或节庆标题。 */
const titleFor = scene => scene.festivalId ? getFestival(scene.festivalId)?.title : CHAPTERS[scene.chapterIndex]?.title;
/** 根据场景配置返回卡片缩略插画资源路径。 */
const pictureFor = scene => scene.festivalId ? './assets/festival-item-' + scene.festivalId + '.svg' : './assets/portrait-hero-open.svg';

// Poetic postal margin notes enriching each miniature's story without altering save contracts.
const SCENE_NOTES = Object.freeze({
  'story-0': '绒绒把生锈的检票钳擦亮了——原来第一声“你好”，就是出发的全票。',
  'story-1': '归先生没有催花开，只把温室天窗推开一寸，让风自己来写下半句。',
  'story-2': '纸月亮背面的折痕里，藏着小满留给最后一排观众的一束追光。',
  'story-3': '蓝页轻轻托起昨日的书页，把装不下的心事变成一片可以呼吸的海。',
  'story-4': '海岸的钟摆慢下那半拍，不是停滞，而是替胆小的脚步留出助跑。',
  'story-5': '铜顶邮局的门栓松开了——明天不必锁在头顶，它可以被亲手寄出。',
  halloween: '南瓜灯把吓人的鬼脸换成了暖黄门牌，连害羞的影子都领到了薄荷糖。',
  thanksgiving: '栗栗把长桌又拼长了一截：还没说出口的那句谢谢，永远有热汤等它入座。',
  christmas: '雪铃失物所今晚不打烊，每一份走散的善意都挂着回家的门牌。',
  newyear: '零点的纸烟花只照亮“再试一次”，把旧年的遗憾温柔折进新日历。',
  spring: '小年换上了软绒鼓槌，第一声春雷敲得轻轻的，刚好叫醒屋檐下的红灯笼。',
  lantern: '兔灯把长耳朵支在窗沿，替晚归的人把月光一盏一盏牵回巷口。',
  valentine: '半颗心的邮戳不催回信，把“我在听”三个字折进带羽毛的风里。',
  dragonboat: '五彩绳系稳了船舷，慢半拍的念头也能在鼓点里坐稳自己的位置。',
  qixi: '喜鹊衔来银星作桥墩，再远的距离也留着一条能随时回望的小路。',
  midautumn: '桂花月饼印着小小的站台与桥，把团圆分给远方，月亮依然圆满。',
});

export const STAGE_ENCORE_NOTES = Object.freeze({
  'story-0': '幕后谢幕：站台小火车的发条终于转满一圈，三个晚点的念头都坐上了靠窗软座。',
  'story-1': '幕后谢幕：倒流的露珠顺着光轨落进盆土，头顶小花盆替春天留好了第一缕暖风。',
  'story-2': '幕后谢幕：纸月亮向台下轻轻鞠躬，哪怕忘词的夜晚也收获了最温柔的掌声。',
  'story-3': '幕后谢幕：深海书架间的三盏航标都已点亮，蓝页替你的勇气盖上了永久借阅章。',
  'story-4': '幕后谢幕：潮汐与钟摆重新合拍，停泊在海湾的小船终于扬起了迎向晨光的帆。',
  'story-5': '幕后谢幕：黎明邮局的分拣轨道亮起金光，每一封写给明天的信都找到了归途。',
  halloween: '幕后谢幕：三盏南瓜灯排成笑脸，把夜路照成了糖果味的游园会。',
  thanksgiving: '幕后谢幕：长桌上的暖汤冒着白气，所有没来得及说的感谢都稳稳落座。',
  christmas: '幕后谢幕：雪铃叮当响过三声，走散的礼物盒都在壁炉旁重逢。',
  newyear: '幕后谢幕：零点钟声化作漫天金星，新日历的第一页写满了期待。',
  spring: '幕后谢幕：红灯笼顺着春风一路点亮，把团圆的暖意送到每扇窗前。',
  lantern: '幕后谢幕：小兔花灯提着汤圆甜香，替晚归的人照亮了整条花街。',
  valentine: '幕后谢幕：带羽翼的信封稳稳降落，心意不必张扬也自有回音。',
  dragonboat: '幕后谢幕：艾草清香伴着龙舟鼓点，把一整夏的安康系上船头。',
  qixi: '幕后谢幕：银汉星桥在头顶合拢，思念终于跨过夜空轻轻相拥。',
  midautumn: '幕后谢幕：桂花香漫过小剧场，远近的月光在这一刻拼成圆满。',
});

export const STAGE_PROP_CURIOS = Object.freeze({
  'story-0': '舞台道具志：黄铜蒸汽小火车配有可转动的六辐车轮与镂空车票检票槽。',
  'story-1': '舞台道具志：陶土小花盆内嵌微缩露水导管，每集齐一盏谜灯便抽出一片新叶。',
  'story-2': '舞台道具志：丝绒拱门下悬着一枚可调角度的黄铜月光折镜，能把台词照进幕布深处。',
  'story-3': '舞台道具志：蓝页小鲸背驮双开羊皮书页，书脊系着朱红金星丝绸书签穗。',
  'story-4': '舞台道具志：潮汐怀表内置咬合擒纵小齿轮，表针随海岸风向轻轻回摆。',
  'story-5': '舞台道具志：破晓邮亭屋脊立着红漆火漆章信封与微缩铜顶日冕光轮。',
  halloween: '舞台道具志：三瓣拼合的暖橙南瓜灯帽斜扣紫呢巫师尖顶，内藏不烫手的琥珀烛芯。',
  thanksgiving: '舞台道具志：胡桃木长桌铺着暖米色桌旗，烤盅与麦穗罐皆由整块香樟木旋制。',
  christmas: '舞台道具志：成对黄铜雪铃挂在松枝缎带结下，轻晃展台便似能听见清脆回音。',
  newyear: '舞台道具志：鎏金烟花底座托起三朵立体五角星芒，定格在零点绽放的最高处。',
  spring: '舞台道具志：朱漆迎春小鼓镶着金边鼓钉，两侧瑞兽小角透出融融暖光。',
  lantern: '舞台道具志：糯白玉兔花灯竖着粉耳，肚里藏着一盏桂花蜜香的小灯芯。',
  valentine: '舞台道具志：玫瑰粉立体桃心插着成对云白羽翼，象征不说出口也轻盈抵达的心意。',
  dragonboat: '舞台道具志：青竹龙舟配齐小箬笠与彩丝香囊，船底刻着顺水安康的水波纹。',
  qixi: '舞台道具志：鹊桥拱石上方缠绕天青流光丝带，两端金星隔河相望。',
  midautumn: '舞台道具志：雕花团圆月饼礼台映着半轮暖月，桂影落在釉面瓷盘边缘。',
});

/** getStagePropCurio：根据查询条件与状态安全解析并返回目标数据。 */
export function getStagePropCurio(sceneId) {
  if (!sceneId) return '';
  return STAGE_PROP_CURIOS[sceneId] || '';
}

export const BORROWED_SCENE_DIRECTOR_CUES = Object.freeze({
  'story-0': '导戏手记：先送最靠近检票灯的第一缕光，再在月台岔口轻按空格切换轨道。',
  'story-1': '导戏手记：顺着温室藤蔓的暖风分流，让三滴晨露依次落进待醒的花床。',
  'story-2': '导戏手记：借追光灯交汇的半拍停顿拨动道岔，纸月亮便会稳稳接住台词。',
  'story-3': '导戏手记：沿着蓝页翻开的书脊航标引路，别让念头在暗礁书架前绕远。',
  'story-4': '导戏手记：听准潮汐钟摆的回拍再扳动岔路，三盏港湾航灯便能一气点亮。',
  'story-5': '导戏手记：把最远那扇天窗留到压轴投递，整座黎明邮局会一同亮起晨光。',
  halloween: '导戏手记：绕开南瓜帽投下的顽皮影子，先把糖果灯火送到游园小径尽头。',
  thanksgiving: '导戏手记：沿着长桌烛台由近及远传菜，每一道暖意都不会在途中变凉。',
  christmas: '导戏手记：趁雪铃轻响的间隙切换分岔，让三只礼物袜同时挂满星光。',
  newyear: '导戏手记：顺着倒计时指针的方向引光，零点礼花会在最高处准时盛放。',
  spring: '导戏手记：先点亮檐角迎春红灯，再把团圆暖风一路引向正堂窗棂。',
  lantern: '导戏手记：跟着小兔花灯轻快的步点拨转灯巷，花街三处谜牌便会次第生辉。',
  valentine: '导戏手记：让两道心意光轨在中途温柔交会，信封羽翼自会稳稳落向掌心。',
  dragonboat: '导戏手记：借鼓点顺流推舟，先夺近岸彩标再直取江心龙旗。',
  qixi: '导戏手记：在银汉中流轻扳星桥岔口，让散落的星辉一气连成鹊桥。',
  midautumn: '导戏手记：循桂影由浅入深铺开月色，三处团圆席位便能同享清辉。',
});

/** getBorrowedSceneCue：根据查询条件与状态安全解析并返回目标数据。 */
export function getBorrowedSceneCue(sceneId) {
  if (!sceneId) return '';
  return BORROWED_SCENE_DIRECTOR_CUES[sceneId] || '';
}

export const LOST_CASE_REUNION_NOTES = Object.freeze({
  'lost-station-01': '结案后记：那张差点被风吹跑的回程票重新夹进衣袋，雾灯站台今晚没有一个人掉队。',
  'lost-halloween-01': '结案后记：糖罐旁的三张便签各归其主，连最怕黑的小客人也笑着带走了薄荷糖。',
  'lost-valentine-01': '结案后记：迟到的感谢信终于递到对的人掌心，邮戳上的半颗心拼成了完整的暖意。',
  'lost-greenhouse-01': '结案后记：两层小窗里的种子都认出了自己的花盆，春雨落下来时每一粒都在发芽。',
  'lost-library-01': '结案后记：藏在书签里的四拍旋律重新响起，鲸落书库的旧书页替重逢轻轻伴奏。',
  'lost-thanksgiving-01': '结案后记：长桌正中间的木椅终于等到了主人，暖汤端上桌时全屋灯火正亮。',
});

export const LOST_CASE_INSPECTOR_LEADS = Object.freeze({
  'lost-station-01': '寻物手札：比对车票齿孔与检票时刻，留意哪位旅人正望着末班车的方向。',
  'lost-halloween-01': '寻物手札：顺着糖纸折痕与礼帽颜色交叉核对，顽皮的小线索不会说谎。',
  'lost-valentine-01': '寻物手札：细看封蜡缺口与信纸墨迹，心意总藏在最认真对齐的半枚印章里。',
  'lost-greenhouse-01': '寻物手札：对照湿度标签与向阳窗格，每粒种子都记着自己发芽的温度。',
  'lost-library-01': '寻物手札：倾听书签孔洞排出的节拍高低，蓝页会替对上旋律的读者翻开扉页。',
  'lost-thanksgiving-01': '寻物手札：观察餐巾绣纹与邻座汤匙朝向，留座的人早已摆好了最顺手的温度。',
});

/** getLostCaseLead：根据查询条件与状态安全解析并返回目标数据。 */
export function getLostCaseLead(caseId) {
  if (!caseId) return '';
  return LOST_CASE_INSPECTOR_LEADS[caseId] || '';
}

let capTurntableRenderer = null;
/** getCapTurntableRenderer：根据查询条件与状态安全解析并返回目标数据。 */
function getCapTurntableRenderer() {
  if (capTurntableRenderer && !capTurntableRenderer.isLost()) return capTurntableRenderer;
  capTurntableRenderer = createDioramaRenderer(null, {ringPlane:'xy'});
  return capTurntableRenderer;
}

/** getCapBookMiniature：根据查询条件与状态安全解析并返回目标数据。 */
export function getCapBookMiniature(scene, records = {}) {
  const facts = getJourneyFacts(records);
  const miniature = { ...scene, firstTicket: scene.id === 'story-0' && facts.hasTicket };
  if (scene.id === 'story-1') {
    const stage = getGreenhouseStage({ seedPlanted: facts.hasSeed, seals: facts.greenhouseSeals });
    miniature.greenhouse = { pot: facts.hasTicket ? 'ticket' : 'clay', stage, fromStage: stage, progress: 1 };
    if (records.letterChoice === 'send' || records.letterChoice === 'keep') {
      miniature.letterEcho = { choice: records.letterChoice, phase: 'settled' };
    }
  } else if (scene.id === 'story-4' && (records.clockChoice === 'release' || records.clockChoice === 'hold')) {
    miniature.clockEcho = { choice: records.clockChoice, phase: 'settled' };
  } else if (scene.id === 'story-5' && records.postCompleted === true) {
    miniature.postDelivery = { phase: 'settled' };
  }
  return miniature;
}

/** WebGL 不可用时的 2D 脑洞展台回退绘制：呈现雪绒白绯红邮差阿拾与微缩舞台。 */
function drawNatural2DFallback(ctx, scene, miniature, time, reducedMotion) {
  const glow = ctx.createRadialGradient(150, 113, 8, 150, 113, 118);
  glow.addColorStop(0, '#ffe8a442');
  glow.addColorStop(1, (scene.color || '#a8d4ff') + '00');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 300, 248);

  ctx.save();
  ctx.translate(150, 192);
  ctx.fillStyle = '#fffbf2';
  ctx.beginPath();
  ctx.roundRect(-42, 16, 84, 42, 18);
  ctx.fill();
  ctx.fillStyle = '#ff2e55';
  ctx.beginPath();
  ctx.roundRect(-30, 12, 60, 11, 5.5);
  ctx.fill();
  ctx.fillStyle = '#ffe8d4';
  ctx.beginPath();
  ctx.arc(0, -8, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd866';
  ctx.beginPath();
  ctx.arc(0, -16, 36, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6e4430';
  for (const x of [-12, 12]) {
    ctx.beginPath();
    ctx.arc(x, -6, 3.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#a25458';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 4, 6, 0.15, Math.PI - 0.15);
  ctx.stroke();
  ctx.strokeStyle = '#ffd86b';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.ellipse(0, -40, 44, 9, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(150, 102);
  ctx.scale(1.15, 1.15);
  drawCapMiniature(ctx, miniature, reducedMotion ? 0 : time);
  ctx.restore();
}

/** createCapBook：创建并初始化模块实例或结构化数据对象。 */
export function createCapBook({ allow3D = () => true, onOpen, onClose, onReadLetter, onSummary, onNotice, getActivityRecord, getActivityStats, onPlayActivity, getLostRecord, getLostStats, onPlayLost, getStoryState } = {}) {
  let save = loadCapSave(), selected = 'story-0', reducedMotion = false, animation = null, lastDraw = 0, elapsed = 0, storageWarned = false;
  let turned = false;
  let userYaw = 0.36, dragPointer = null, dragStartX = 0, dragStartYaw = 0, encoreReplayRaf = null;

  const dialog = document.createElement('dialog');
  dialog.id = 'cap-book-dialog';
  dialog.className = 'dream-dialog cap-book-dialog';
  dialog.setAttribute('aria-labelledby', 'cap-book-title');
  dialog.innerHTML = '<button class="dream-dialog-close" data-cap-close aria-label="关闭脑洞画册">×</button><div class="dialog-eyebrow" data-cap-book-kicker="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听展台百八十颂与司匣总勋阶">阿拾的脑内小剧场</div><h2 id="cap-book-title" data-cap-book-heading="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听望柱引跳箴言与司匣总勋阶">脑洞画册</h2><div class="cap-book-stats" id="cap-book-stats"></div><div class="cap-book-feature" id="cap-book-feature"></div><div class="cap-book-section-title"><h3 data-cap-grid-sub="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听踏板留门谣与剧作编修勋阶">一路打开的脑洞</h3><span data-cap-grid-count="0" data-gcount-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听观星两百二咏与帽兜司匣总勋阶">6 幕旅途 · 10 封节日来信</span></div><div class="cap-book-grid" id="cap-book-grid"></div>';
  document.body.append(dialog);
  const $ = selector => dialog.querySelector(selector);

  /** 向外同步当前脑洞画册收集统计摘要。 */
  function report() { onSummary?.(getCapStats(save)); }
  /** 持久化脑洞画册存档并在存储受限时给出一次性温和提示。 */
  function commit() { if (!persistCapSave(save) && !storageWarned) { storageWarned = true; onNotice?.('脑洞还在。浏览器暂时无法保存，请在设置里导出旅途存档。'); } }
  /** 停止失物重逢微缩缩略图的单次重播动画循环。 */
  function stopEncoreReplay() { if (encoreReplayRaf !== null && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(encoreReplayRaf); encoreReplayRaf = null; }
  /** 停止画册 3D 转盘动画帧循环并重置时间戳。 */
  function stopAnimation() { if (animation !== null) cancelAnimationFrame(animation); animation = null; lastDraw = 0; }

  /** draw3DTurntable：执行当前视图或图元节点的纯表现层绘制渲染。 */
  function draw3DTurntable(ctx, dpr, scene, miniature, time) {
    const r = allow3D() && getCapTurntableRenderer();
    if (!r) return false;
    const pw = Math.round(300 * dpr), ph = Math.round(248 * dpr);
    r.resize(pw, ph);
    buildShowcaseViewProj(r.viewProj, r.eyePos, {
      aspect: pw / ph,
      fovY: 0.62,
      eye: [0, 72, 228],
      target: [0, 52, 0],
    });

    const primaryRgb = parseHexColor(scene.color, [0.66, 0.83, 1.0]);
    const accentRgb = parseHexColor(scene.accent, [0.98, 0.85, 0.48]);
    r.clearLights();
    r.addPointLight(0, 78, 28, 175, primaryRgb, 0.95);
    r.addPointLight(42, 65, 58, 165, accentRgb, 0.72);

    if (!r.beginFrame({
      keyDir: [-0.34, 0.68, 0.64],
      keyColor: [1.02, 0.94, 0.84],
      skyAmb: [0.44, 0.50, 0.62],
      groundAmb: [0.24, 0.20, 0.28],
      rimColor: primaryRgb,
    })) return false;

    const t = reducedMotion ? 0 : time;
    const orbitYaw = userYaw + (reducedMotion || dragPointer !== null ? 0 : Math.sin(t * 0.55) * 0.28);
    const s = r.stack;

    // 1. Sculpted 3D Collector's Music-Box Astrolabe Turntable Plinth + Winding Key & Crystal Finials
    r.drawShadow(0, -0.5, 0, 44, 28, 0.44);
    s.push().translate(0, -3.2, 0);
    s.push().scale(56, 6.2, 56);
    r.draw('cylinder', '#152864', { roughness: 0.40, rim: 0.52, rimColor: '#9ec8ff' });
    s.pop();
    s.push().translate(0, 3.0, 0).rotateX(Math.PI * .5).scale(58, 58, 2.4);
    r.draw('torus', '#ffd86b', { roughness: 0.18, emissive: 0.44, rim: 0.68 });
    s.pop();
    s.push().translate(0, 3.6, 0).rotateX(Math.PI * 0.5).rotateZ(reducedMotion ? 0.2 : t * 0.45).scale(50, 50, 1.6);
    r.draw('ringedDisc', primaryRgb, { alpha: 0.34, emissive: 0.82, aniso: 0.96, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(59, -0.5, 8).rotateZ(reducedMotion ? 0.3 : t * 1.2).scale(6.5, 6.5, 1.8);
    r.draw('gear3d', '#ecd092', { roughness: 0.20, emissive: 0.28 });
    s.pop();
    s.push().translate(0, 1.2, 57.8);
    draw3DCapBookPlinthFrontispiece(r, miniature?.id || scene?.id || 'story-0', t, reducedMotion);
    s.pop();
    for (let k = 0; k < 4; k++) {
      const ka = (k / 4) * Math.PI * 2 + orbitYaw * 0.5;
      const kx = Math.cos(ka) * 49, kz = Math.sin(ka) * 49;
      s.push().translate(kx, 5.8, kz).scale(2.4, 6.2, 2.4);
      r.draw('crystalSpire', accentRgb, { roughness: 0.14, emissive: 0.56, aniso: 0.92 });
      s.pop();
      s.push().translate(kx, 10.6, kz);
      draw3DCapBookCornerFinialEmblem(r, miniature?.id || scene?.id || 'story-0', k, t, reducedMotion);
      s.pop();
    }
    s.pop();

    // 2. 3D Stereoscopic Ashi standing on turntable with open Imagination Portal
    const outfitId = scene.festivalId || null;
    const dress = getOutfitPalette(outfitId);
    draw3DAshi(r, {
      body: { x: -14, y: 0, face: 1 },
      presentation: {
        scaleY: 1,
        hop: reducedMotion ? 0 : Math.sin(t * 1.8) * 0.8,
        tilt: -0.04,
        grip: 0.85,
        clasp: 0.2,
        arms: {
          left: { wrist: { x: -4, y: -56 } },
          right: { wrist: { x: 14, y: -22 } },
        },
      },
      motion: {
        speed: 0,
        phase: 0,
        rise: 0,
        fall: 0,
        landing: 0,
        hem: 0.5,
        satchelAngle: -0.14,
        scarfLift: 1.5,
        scarfWave: reducedMotion ? 0 : Math.sin(t * 2.4) * 2,
        legs: [
          { foot: { x: -7, y: 0, angle: 0 } },
          { foot: { x: 7, y: 0, angle: 0 } },
        ],
      },
      faceView: {
        kind: !reducedMotion && Math.sin(t * 1.2) < -0.82 ? 'joy' : 'neutral',
        attentive: true,
        blink: !reducedMotion && t % 4.8 > 4.68 ? .12 : 1,
        lookX: 0.6,
        lookY: -1.4,
        light: scene.accent || '#ffe4a8',
      },
      dress,
      outfit: outfitId,
      capScene: null, // Draw showcase-scale 3D diorama prominently above!
      capOpen: 1,
      time: t,
      reducedMotion,
      yaw: orbitYaw,
      featherCharges: 0,
      opacity: 1,
      stageKey: miniature?.id || scene?.id || 'story-0',
    });

    // 3. Large Prominent 3D Miniature World hovering above Ashi's open portal!
    if (typeof r.drawHalo === 'function') {
      r.drawHalo(2, 82, -6, 46, 46, scene.color || '#a8d4ff', 0.36);
    }
    s.push().translate(-8, 86, 4).scale(0.84);
    draw3DCapDiorama(r, miniature, 1, t, reducedMotion, {
      standalone: true,
      spinOffset: orbitYaw + (reducedMotion ? 0 : t * 0.45),
    });
    s.pop();

    // 3b. 3D 随行邮差小猫橘球蹲坐在展台右侧仰望脑洞微缩剧场
    draw3DCompanionCat(r, {
      x: 28,
      y: 0,
      bob: reducedMotion ? 0 : Math.sin(t * 2.1) * 0.4,
      tailBend: reducedMotion ? 0 : Math.sin(t * 2.8) * 1.6,
      earLift: 0.6,
      lookX: -0.4,
      lookY: -0.8,
      blink: 1,
      attention: 0.85,
      happy: !reducedMotion && Math.sin(t * 1.65) > 0.72,
      time: t,
      stageKey: miniature?.id || scene?.id || 'story-0',
    }, -1, .52 + orbitYaw * .45);

    // 4. 3D Companion Girl Shiguang floating warmly beside the miniature!
    draw3DShiguang(r, {
      soul: {
        x: 40,
        y: -62,
        vx: -18,
        vy: reducedMotion ? 0 : Math.cos(t * 2.2) * 18,
        scale: 0.66,
        alpha: 1,
        pose: 'free',
        layer: 'world',
      },
      game: {
        energy: 100,
        emoteTime: 1,
        level: { theme: { spirit: scene.color || '#a8d4ff', light: scene.accent || '#ffe29e' } },
      },
      time: t,
      reducedMotion,
      joyful: !reducedMotion && (Math.cos(t * 1.45) < -0.71),
      yaw: -0.68 + orbitYaw * 0.52,
      stageKey: miniature?.id || scene?.id || 'story-0',
    });

    ctx.clearRect(0, 0, 300, 248);
    const glow = ctx.createRadialGradient(150, 96, 8, 150, 108, 122);
    glow.addColorStop(0, (scene.color || '#a8d4ff') + '36');
    glow.addColorStop(1, (scene.color || '#a8d4ff') + '00');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 300, 248);
    ctx.drawImage(r.canvas, 0, 0, 300, 248);
    return true;
  }

  /** draw：执行当前视图或图元节点的纯表现层绘制渲染。 */
  function draw(time = 0) {
    const scene = CAP_SCENES.find(item => item.id === selected) || CAP_SCENES[0];
    const canvas = $('#cap-book-canvas');
    if (!canvas || !getCapRecord(save, scene.id)?.opens) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.round(300 * dpr), height = Math.round(248 * dpr);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, 300, 248);
    const miniature = getCapBookMiniature(scene, {
      stationRecord: getCapRecord(save, 'story-0'),
      greenhouseRecord: getCapRecord(save, 'story-1'),
      ...(getStoryState?.() || {}),
    });
    const stereo = !canvas.dataset.flat && draw3DTurntable(ctx, dpr, scene, miniature, time);
    if (!stereo) {
      if (!canvas.dataset.flat) {
        canvas.dataset.flat = '1';
        canvas.setAttribute('aria-label', scene.title + ' · 微缩剧场');
        canvas.tabIndex = -1;
        const button = $('[data-cap-windup]');
        if (button) button.textContent = '聆听画册寄语';
      }
      drawNatural2DFallback(ctx, scene, miniature, time, reducedMotion);
    }
  }

  /** animate：封装当前模块的子流程逻辑并维护边界安全。 */
  function animate(time) {
    if (!dialog.open || reducedMotion) { stopAnimation(); if (dialog.open) draw(0); return; }
    if (!lastDraw || time - lastDraw >= 33) {
      elapsed += lastDraw ? Math.min(0.1, (time - lastDraw) / 1000) : 0;
      lastDraw = time;
      draw(elapsed);
    }
    animation = requestAnimationFrame(animate);
  }
  /** runAnimation：封装当前模块的子流程逻辑并维护边界安全。 */
  function runAnimation() {
    stopAnimation();
    if (!dialog.open || !$('#cap-book-canvas')) return;
    draw(elapsed);
    if (!reducedMotion) animation = requestAnimationFrame(animate);
  }

  /** 生成当前场景借景小戏进度卡片 HTML 片段。 */
  function activityMarkup(scene, opened) {
    const activity = getCapActivity(scene), record = getActivityRecord?.(scene.id) || { completedSteps: [], completedVariants: [], best: {}, pending: null };
    const complete = record.completedVariants.includes(0);
    const directorCue = opened ? getBorrowedSceneCue(scene.id) : '';
    const encoreNote = complete ? (STAGE_ENCORE_NOTES[scene.id] || '') : '';
    const audienceCheer = getBorrowedSceneAudienceCheer(scene.id, complete);
    const primaryActivityNote = complete ? (audienceCheer || encoreNote) : directorCue;
    return '<section class="cap-book-activity"><div class="cap-book-activity-title"><span data-cap-activity-glyph="' + escape(scene.id) + '" data-act-glyph-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听星湖百九二咏与脑洞剧团勋阶">✧</span><div><small data-cap-activity-kicker="' + escape(scene.id) + '" data-act-kicker-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听星门壁灯祝词与借景桂冠勋阶">借景小戏</small><h4 data-cap-activity-title="' + escape(scene.id) + '" data-act-title-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听守灯百八五颂与脑洞剧团勋阶">' + escape(activity.title) + '</h4></div><b data-cap-activity-badge="' + escape(scene.id) + '" data-act-badge-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触查看脑洞剧团勋阶与风标晴音诗">' + (complete ? '已搭好' : record.completedSteps.length + ' / 3 处') + '</b></div><div class="cap-activity-destinations" data-cap-dest-row="' + escape(scene.id) + '" data-dest-row-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听长卷百九十颂与脑洞剧团勋阶">' + activity.destinations.map((destination, index) => '<span class="' + (record.completedSteps.includes(index) ? 'done' : '') + '"><i>' + (record.completedSteps.includes(index) ? '✦' : '○') + '</i>' + escape(destination.label) + '</span>').join('') + '</div><div class="cap-activity-variants">' + CAP_ACTIVITY_VARIANTS.map((label, index) => {
      const completed = record.completedVariants.includes(index), best = record.best[index];
      const pending = record.pending?.variant === index ? record.pending : null;
      const routeAttrs = completed ? ' data-cap-route="' + escape(scene.id) + ':' + index + '" data-route-step="0" tabindex="0" role="button" title="轻触聆听借景星轨清音与舞台谢幕寄语"' : ' data-cap-pending-route="' + escape(scene.id) + ':' + index + '" data-proute-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听浮岛百九五歌与借景桂冠勋阶"';
      return '<span class="' + (completed ? 'done' : '') + '"' + routeAttrs + '><b>' + (completed ? '✓ ' : '') + label + '</b><small>' + (pending ? '待续 · ' + pending.completedSteps.length + ' / 3 处' : best ? best.switches + ' 次转向 · ' + Math.ceil(best.seconds) + ' 秒' : completed ? '已收好路线' : '待点亮') + '</small></span>';
    }).join('') + '</div>' + (primaryActivityNote ? '<em class="cap-encore-note" data-cap-activity-encore="' + escape(scene.id) + '" data-act-enc-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听书签边注与剧场喝彩">✦ ' + escape(primaryActivityNote) + '</em>' : '') + (opened ? '<button class="dream-secondary" data-cap-play="' + scene.id + '">前往借景舞台 <span>↗</span></button>' : '') + '</section>';
  }

  /** lostState：封装当前模块的子流程逻辑并维护边界安全。 */
  function lostState(scene, opened) {
    const item = getLostCase(scene.id);
    if (!item) return null;
    const record = getLostRecord?.(item.id), solved = Array.isArray(record?.solvedVariants) ? record.solvedVariants : [];
    const groups = item.variants.map((_, index) => {
      const variant = getLostCaseVariant(item.id, index), seen = record?.seenClues?.[index];
      const count = Array.isArray(seen) ? new Set(seen.filter(value => Number.isInteger(value) && value >= 0 && value < variant.clues.length)).size : 0;
      return { variant, solved: solved.includes(index), seen: count };
    });
    const unlocked = getActivityRecord?.(scene.id)?.completedVariants?.includes(0)
      || groups.some(group => group.solved || group.seen > 0);
    return { item, groups, unlocked: Boolean(unlocked), canPlay: opened && Boolean(unlocked) };
  }

  /** lostMarkup：封装当前模块的子流程逻辑并维护边界安全。 */
  function lostMarkup(scene, opened) {
    const state = lostState(scene, opened);
    if (!state) return '';
    const solved = state.groups.filter(group => group.solved).length;
    const leadNote = state.unlocked ? getLostCaseLead(state.item.id) : '';
    const reunionNote = solved >= 2 ? (LOST_CASE_REUNION_NOTES[state.item.id] || '') : '';
    const thankYouLetter = getLostOwnerThankYouLetter(state.item.id, solved);
    const summaryLostNote = solved >= 2 ? (reunionNote || thankYouLetter) : (thankYouLetter || leadNote);
    return '<section class="cap-book-lost"><div class="cap-lost-title"><span data-cap-lost-glyph="' + escape(scene.id) + '" data-lost-glyph-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听云雁百九三辞与物归原主谢忱勋阶">✉</span><div><small data-cap-lost-kicker="' + escape(scene.id) + '" data-lost-kicker-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听诗灯檐铃小令与物归原主谢忱勋阶">失物招领</small><h4 data-cap-lost-title="' + escape(scene.id) + '" data-lost-title-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听尾灯巡游谣与物归原主谢忱勋阶">' + escape(state.item.title) + '</h4></div><b data-cap-lost-badge="' + escape(scene.id) + '" data-lost-badge-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触查看物归原主谢忱勋阶与风标晴音诗">回执 ' + solved + '/2</b></div><div class="cap-lost-receipts">' + state.groups.map((group, index) => {
      const encore = group.solved ? getLostEncore(state.item.id, index) : null;
      const receiptAttrs = group.solved ? ' data-lost-receipt="' + escape(state.item.id) + ':' + index + '" data-receipt-step="0" tabindex="0" title="轻触聆听失主道谢私语与重逢来信"' : ' data-cap-pending-receipt="' + escape(scene.id) + ':' + index + '" data-preceipt-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听天灯百九六曲与物归原主谢忱勋阶"';
      const picture = encore ? '<canvas class="cap-lost-thumbnail" data-lost-encore="' + index + '" data-lost-case-id="' + escape(state.item.id) + '" data-encore-step="0" tabindex="0" title="点击重播物归原主微缩剧场并查看探案手记" width="280" height="180" role="img" aria-label="物归原主：' + escape(encore.caption) + '"></canvas>' : '';
      return '<article class="cap-lost-receipt' + (group.solved ? ' done' : '') + '"' + receiptAttrs + '><small>第 ' + (index + 1) + ' 组物证</small>' + picture + '<p>' + (group.solved ? escape(group.variant.receipt) : '物证 ' + group.seen + ' / 2') + '</p></article>';
    }).join('') + '</div>' + (summaryLostNote ? '<p class="cap-encore-note" data-cap-lost-encore="' + escape(state.item.id) + ':' + escape(scene.id) + '" data-lost-enc-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听书签边注与物归原主回响">✧ ' + escape(summaryLostNote) + '</p>' : '') + (state.canPlay ? '<button class="dream-secondary" data-cap-lost="' + escape(scene.id) + '">去认领失物 <span>↗</span></button>' : !state.unlocked ? '<p data-cap-lost-lock-note="' + escape(scene.id) + '" data-llock-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听星纱百九八颂与物归原主谢忱勋阶">完成本幕借景小戏后开启</p>' : '<p data-cap-lost-await-open="' + escape(scene.id) + '" data-laopen-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听星琴两百三歌与物归原主谢忱勋阶">在这一幕掀开头盖骨即可去认领失物</p>') + '</section>';
  }

  /** 在指定物证缩略画布上按给定进度时间秒数绘制物归原主重逢微缩画面。 */
  function paintLostThumbnailAt(scene, opened, index, seconds = 3, settleReduced = true) {
    const state = lostState(scene, opened);
    const group = state?.groups?.[index];
    if (!state || !group?.solved) return false;
    const config = getLostEncore(state.item.id, index), canvas = $('[data-lost-encore="' + index + '"]');
    if (!config || !canvas) return false;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== 140 * dpr || canvas.height !== 90 * dpr) {
      canvas.width = 140 * dpr; canvas.height = 90 * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, 140, 90);
    const owner = group.variant.claimants.find(person => person.id === group.variant.answer);
    const clampedSec = Math.max(0.72, Math.min(3, seconds));
    drawLostEncore(ctx, { ...config, elapsed: clampedSec, duration: 3, progress: clampedSec / 3, stage: clampedSec >= 3 ? 'settled' : 'playing', settled: clampedSec >= 3, anchor: { x: 70, y: 43 }, bounds: { left: 18, right: 122, top: 15, bottom: 75 }, recipient: owner ? { diagram: owner.diagram } : null }, settleReduced);
    return true;
  }

  /** drawLostThumbnails：执行当前视图所有已结案物证缩略画布的静态初态渲染。 */
  function drawLostThumbnails(scene, opened) {
    stopEncoreReplay();
    const state = lostState(scene, opened);
    if (!state) return;
    state.groups.forEach((group, index) => {
      if (group.solved) paintLostThumbnailAt(scene, opened, index, 3, true);
    });
  }

  /** 触发单张物归原主缩略图的重播动画并交替播报重逢回响与探案手记。 */
  function replayLostThumbnail(index, caseId, el = null) {
    const echoStep = el ? (Number(el.dataset.encoreStep || '0') % 2) : 0;
    if (el) el.dataset.encoreStep = String((echoStep + 1) % 2);
    const primary = getLostEncoreReplayEcho(caseId, index);
    const lead = getLostCaseLead(caseId);
    const echo = echoStep === 1 ? (lead || primary) : (primary || lead);
    if (echo) onNotice?.(echo);
    const scene = CAP_SCENES.find(item => item.id === selected) || CAP_SCENES[0];
    const opened = getCapRecord(save, scene.id)?.opens > 0;
    stopEncoreReplay();
    if (reducedMotion || typeof requestAnimationFrame !== 'function') {
      paintLostThumbnailAt(scene, opened, index, 3, true);
      return;
    }
    let startTs = 0;
    const step = ts => {
      if (!dialog.open) { stopEncoreReplay(); return; }
      if (!startTs) startTs = ts;
      const sec = 0.72 + Math.min(2.28, (ts - startTs) / 1000);
      if (!paintLostThumbnailAt(scene, opened, index, sec, false)) { stopEncoreReplay(); return; }
      if (sec < 3) encoreReplayRaf = requestAnimationFrame(step);
      else encoreReplayRaf = null;
    };
    encoreReplayRaf = requestAnimationFrame(step);
  }

  /** render：执行当前视图或图元节点的纯表现层绘制渲染。 */
  function render() {
    const stats = getCapStats(save), scene = CAP_SCENES.find(item => item.id === selected) || CAP_SCENES[0], record = getCapRecord(save, scene.id), opened = record.opens > 0;
    $('#cap-book-stats').innerHTML = [[stats.opens, '次掀盖', 'opens'], [stats.opened + ' / 16', '个脑洞', 'opened'], [stats.memories + ' / 48', '个念头', 'thoughts']].map(([value, label, key]) => '<span data-cap-stat="' + key + '" data-cap-stat-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听司匣勋阶箴言与阿拾行囊私语"><b>' + value + '</b>' + label + '</span>').join('');
    const festival = getFestival(scene.festivalId);
    const note = SCENE_NOTES[scene.id] || '';
    const moonActsMarkup = opened && scene.id === 'story-2'
      ? '<section class="cap-book-moon-acts"><span class="cap-moon-acts-label" data-moon-header="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听守灯诗家勋阶与摆渡云台谣">☾ 借月折镜留影</span><div class="cap-moon-acts-pills">' + [['给空窗借月', '窗 · 风铃 · 纸鸟'], ['送晚风上场', '纸船 · 风筝 · 星星'], ['等一盏归灯', '灯笼 · 屋檐 · 月鱼']].map(([actTitle, actProps], mIdx) => '<button type="button" class="cap-moon-act-pill" data-moon-act="' + mIdx + '" data-moon-step="0"><b>' + actTitle + '</b><small>' + actProps + '</small></button>').join('') + '</div></section>'
      : '';
    $('#cap-book-feature').style.setProperty('--cap-accent', scene.color || '#a8d4ff');
    $('#cap-book-feature').innerHTML = '<div class="cap-book-window ' + (opened ? 'is-3d' : 'unopened') + '">' + (opened ? '<canvas id="cap-book-canvas" tabindex="0" role="img" data-cap-turntable="' + escape(scene.id) + '" data-turntable-step="0" width="300" height="248" aria-label="' + escape(scene.title) + '：可左右拖拽或按左右方向键旋转的3D立体小剧场"></canvas><button type="button" class="cap-3d-turntable-hint" data-cap-windup="' + escape(scene.id) + '" data-windup-step="0" aria-label="轻旋八音盒发条聆听摇篮曲与道具志">↻ 360° · 发条</button>' : '<img src="./assets/portrait-hero-curious.svg" width="196" height="196" alt="等着掀盖的阿拾" data-cap-curious-hero="' + escape(scene.id) + '" data-curious-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听双百两百颂与司匣总勋阶"><span data-cap-await-badge="' + escape(scene.id) + '" data-await-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听星帆百九七谣与司匣总勋阶">待开启</span>') + '</div><div class="cap-book-copy"><small data-cap-eyebrow="' + escape(scene.id) + '" data-cap-eye-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听摆渡云台谣与知心密友勋阶">' + escape(titleFor(scene)) + '</small><h3 data-cap-scene-title="' + escape(scene.id) + '" data-scene-title-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听借景立幡迎客曲与借景桂冠勋阶">' + escape(scene.title) + '</h3><p data-cap-scene-tagline="' + escape(scene.id) + '" data-tagline-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听三旅伴同心领章誓词与知心密友勋阶">' + escape(scene.tagline) + '</p>' + (opened && note ? '<p class="cap-curator-note" data-cap-curator="' + escape(scene.id) + '" data-curator-step="0" tabindex="0" role="button" title="轻触聆听心魂丝线诗行与观众喝彩"><span>邮差手记</span>' + escape(note) + '</p>' : '') + '<div class="cap-book-lines"' + (opened ? ' data-cap-opening-lines="' + escape(scene.id) + '" data-opening-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听星彗百九一谣与司匣典藏勋阶"' : ' data-cap-unopened-lines="' + escape(scene.id) + '" data-uopen-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听气球百九九辞与司匣总勋阶"') + '>' + (opened ? scene.opening.map(line => '<p><b>' + (line.speaker === 'light' ? '拾光' : '阿拾') + '</b>' + escape(line.text) + '</p>').join('') : '<p>在这一幕按 <kbd>E</kbd> 掀开头盖骨，让拾光出来看看。</p>') + '</div><div class="cap-book-actions"><button class="dream-secondary" data-cap-close>回到游戏</button>' + (opened ? '<button class="dream-text-link" data-cap-letter="' + scene.id + '">读这一幕的来信 ↗</button>' : '') + '</div></div><div class="cap-thoughts"><div class="cap-thoughts-title"><b data-cap-thoughts-head="' + escape(scene.id) + '" data-thoughts-head-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听屋檐风铃谣与拾忆典藏勋阶">带回脑袋的念头</b><span data-cap-thought-count="' + escape(scene.id) + '" data-thought-count-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触查看拾忆典藏勋阶与发条摇篮曲">' + record.memories.length + ' / 3</span></div>' + [0, 1, 2].map(index => {
      const found = record.memories.includes(index);
      const title = festival ? festival.gifts[index] : scene.id === 'story-0' && index === 0 ? '去程票 · 小火车的第一位乘客' : scene.id === 'story-1' && index === 1 ? '温室种子 · 给明天留一个座位' : '记忆 ' + (index + 1);
      const prose = festival ? scene.memories[index].text : CHAPTERS[scene.chapterIndex].memories[index];
      const thoughtAttrs = found ? ' data-cap-thought="' + escape(scene.id) + ':' + index + '" data-thought-step="0" tabindex="0" role="button" title="轻触重温这缕脑洞微光与拾级箴言"' : ' data-cap-unfound-thought="' + escape(scene.id) + ':' + index + '" data-unfound-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听星桥百九四吟与拾忆典藏勋阶"';
      return '<article class="cap-thought ' + (found ? 'found' : '') + '"' + thoughtAttrs + '><i>' + (found ? '✦' : '·') + '</i><div><small>' + escape(title) + '</small><p>' + (found ? escape(prose) : '还藏在这一幕里，等拾光把它带回来。') + '</p></div></article>';
    }).join('') + '</div>';
    if (moonActsMarkup) $('#cap-book-feature').insertAdjacentHTML('beforeend', moonActsMarkup);
    $('#cap-book-feature').insertAdjacentHTML('beforeend', activityMarkup(scene, opened));
    $('#cap-book-feature').insertAdjacentHTML('beforeend', lostMarkup(scene, opened));
    drawLostThumbnails(scene, opened);
    const activityStats = getActivityStats?.(), lostStats = getLostStats?.();
    const receipts = Number.isInteger(lostStats?.variants) ? Math.max(0, Math.min(LOST_CASE_TOTALS.variants, lostStats.variants)) : 0;
    const ledgerSpan = $('.cap-book-section-title>span');
    ledgerSpan.textContent = (activityStats ? '借景 ' + activityStats.completed + '/16 · 路线 ' + activityStats.variants + '/48' : '6 幕旅途 · 10 封节日来信') + (lostStats ? ' · 回执 ' + receipts + '/' + LOST_CASE_TOTALS.variants : '');
    ledgerSpan.dataset.capLedger = '0';
    ledgerSpan.tabIndex = 0;
    ledgerSpan.setAttribute('role', 'button');
    ledgerSpan.style.cursor = 'pointer';
    ledgerSpan.title = '轻触查看借景桂冠勋阶与引路星阶诗行';
    $('#cap-book-grid').innerHTML = CAP_SCENES.map(item => {
      const value = getCapRecord(save, item.id), discovered = value.opens > 0;
      const activityComplete = getActivityRecord?.(item.id)?.completedVariants?.includes(0);
      return '<button class="cap-book-card ' + (discovered ? 'discovered' : '') + (item.id === selected ? ' selected' : '') + '" data-cap-scene="' + item.id + '" aria-pressed="' + (item.id === selected) + '"><img src="' + pictureFor(item) + '" alt="" width="52" height="52" loading="lazy"><span><small>' + escape(titleFor(item)) + '</small><b>' + escape(item.title) + '</b><em>' + (discovered ? value.memories.length + '/3 念头 · ' + value.seals.length + '/2 谜灯' : '等你掀开') + (activityComplete ? ' · 借景 ✓' : '') + '</em></span></button>';
    }).join('');
    runAnimation();
  }

  // Interactive 360° pointer-drag rotation on #cap-book-canvas
  dialog.addEventListener('pointerdown', event => {
    const canvas = event.target.closest?.('#cap-book-canvas');
    if (!canvas || canvas.dataset.flat || event.button !== 0 || dragPointer !== null) return;
    turned = false;
    dragPointer = event.pointerId;
    dragStartX = event.clientX;
    dragStartYaw = userYaw;
    canvas.setPointerCapture?.(event.pointerId);
  });
  dialog.addEventListener('pointermove', event => {
    if (dragPointer === null || event.pointerId !== dragPointer) return;
    turned ||= Math.abs(event.clientX - dragStartX) > 5;
    userYaw = dragStartYaw + (event.clientX - dragStartX) * 0.016;
    draw(elapsed);
  });
  /** 结束展台拖拽指针捕获状态。 */
  const endDrag = event => {
    if (dragPointer !== null && (!event || event.pointerId === dragPointer)) dragPointer = null;
  };
  dialog.addEventListener('pointerup', endDrag);
  dialog.addEventListener('pointercancel', endDrag);
  dialog.addEventListener('lostpointercapture', endDrag);
  dialog.addEventListener('dblclick', event => {
    if (event.target.closest?.('#cap-book-canvas')) { userYaw = 0.36; draw(elapsed); }
  });

  dialog.addEventListener('click', event => {
    if (event.target.closest('[data-cap-close]')) { dialog.close(); return; }
    const capStatEl = event.target.closest('[data-cap-stat]');
    if (capStatEl) {
      const step = Number(capStatEl.dataset.capStatStep || '0') % 2;
      capStatEl.dataset.capStatStep = String((step + 1) % 2);
      const stats = getCapStats(save), actStats = getActivityStats?.();
      const kind = capStatEl.dataset.capStat;
      let primary = '', alt = '';
      if (kind === 'opens') {
        const rObj = getCapDramaturgeRank({ openedCaps: stats.opened, capMemories: stats.memories, completedActivities: actStats?.completed || 0 });
        primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
        alt = getCapOpeningHingeWhisper(selected);
      } else if (kind === 'opened') {
        const rObj = getCapCuratorRank(stats.opened);
        primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
        alt = getAshiRucksackTagWhisper(selected);
      } else {
        primary = getAshiRucksackTagWhisper(selected);
        alt = getShiguangSpiritSatchelWhisper(selected);
      }
      const line = step === 1 ? (alt || primary) : (primary || alt);
      if (line) onNotice?.(line);
      return;
    }
    const windup = event.target.closest('[data-cap-windup]');
    if (windup) {
      userYaw += Math.PI * 0.5;
      draw(elapsed);
      const sid = windup.dataset.capWindup;
      const step = Number(windup.dataset.windupStep || 0) % 3;
      windup.dataset.windupStep = String((step + 1) % 3);
      const line = step === 2
        ? (getMusicboxKeyLullabyVerse(sid) || getCapMusicboxWindupEcho(sid))
        : step === 1
          ? (getStagePropCurio(sid) || getCapMusicboxWindupEcho(sid))
          : (getCapMusicboxWindupEcho(sid) || getStagePropCurio(sid));
      if (line) onNotice?.(line);
      return;
    }
    const ledgerEl = event.target.closest('[data-cap-ledger]');
    if (ledgerEl) {
      const step = Number(ledgerEl.dataset.capLedger || '0') % 2;
      ledgerEl.dataset.capLedger = String((step + 1) % 2);
      const stats = getCapStats(save), actStats = getActivityStats?.();
      const rObj = getBorrowedStageLaureateRank({ completedActivities: actStats?.completed || 0, activityVariants: actStats?.variants || 0, openedCaps: stats.opened });
      const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
      const stepVerse = getExitWayfinderStepstoneVerse(selected);
      const line = step === 1 ? (stepVerse || primary) : (primary || stepVerse);
      if (line) onNotice?.(line);
      return;
    }
    const thoughtCountEl = event.target.closest('[data-cap-thought-count]');
    if (thoughtCountEl) {
      const step = Number(thoughtCountEl.dataset.thoughtCountStep || '0') % 2;
      thoughtCountEl.dataset.thoughtCountStep = String((step + 1) % 2);
      const stats = getCapStats(save);
      const rObj = getMemoryArchivistRank(stats.memories, 48);
      const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
      const lullaby = getMusicboxKeyLullabyVerse(thoughtCountEl.dataset.capThoughtCount || selected);
      const line = step === 1 ? (lullaby || primary) : (primary || lullaby);
      if (line) onNotice?.(line);
      return;
    }
    const actBadgeEl = event.target.closest('[data-cap-activity-badge]');
    if (actBadgeEl) {
      const step = Number(actBadgeEl.dataset.actBadgeStep || '0') % 2;
      actBadgeEl.dataset.actBadgeStep = String((step + 1) % 2);
      const actStats = getActivityStats?.() || { completed: 0, variants: 0 };
      const rObj = getCapTroupeRank(actStats);
      const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
      const chime = getWindWeathervaneZenithChime(actBadgeEl.dataset.capActivityBadge || selected);
      const line = step === 1 ? (chime || primary) : (primary || chime);
      if (line) onNotice?.(line);
      return;
    }
    const lostBadgeEl = event.target.closest('[data-cap-lost-badge]');
    if (lostBadgeEl) {
      const step = Number(lostBadgeEl.dataset.lostBadgeStep || '0') % 2;
      lostBadgeEl.dataset.lostBadgeStep = String((step + 1) % 2);
      const lStats = getLostStats?.() || { completed: 0, variants: 0 };
      const rObj = getLostOwnerGratitudeRank({ solvedCases: lStats.completed || 0, variants: lStats.variants || 0, completedChapters: 0 });
      const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
      const chime = getWindWeathervaneZenithChime(lostBadgeEl.dataset.capLostBadge || selected);
      const line = step === 1 ? (chime || primary) : (primary || chime);
      if (line) onNotice?.(line);
      return;
    }
    const actEncoreEl = event.target.closest('[data-cap-activity-encore]');
    if (actEncoreEl) {
      const sid = actEncoreEl.dataset.capActivityEncore || selected;
      const step = Number(actEncoreEl.dataset.actEncStep || '0') % 2;
      actEncoreEl.dataset.actEncStep = String((step + 1) % 2);
      const bookmark = getStoryMemoryBookmarkNote(sid);
      const cheer = getBorrowedSceneAudienceCheer(sid, true);
      const line = step === 1 ? (cheer || bookmark) : (bookmark || cheer);
      if (line) onNotice?.(line);
      return;
    }
    const lostEncoreEl = event.target.closest('[data-cap-lost-encore]');
    if (lostEncoreEl) {
      const [cid, sid] = String(lostEncoreEl.dataset.capLostEncore || '').split(':');
      const step = Number(lostEncoreEl.dataset.lostEncStep || '0') % 2;
      lostEncoreEl.dataset.lostEncStep = String((step + 1) % 2);
      const bookmark = getStoryMemoryBookmarkNote(sid || selected);
      const replay = getLostEncoreReplayEcho(cid, 0);
      const line = step === 1 ? (replay || bookmark) : (bookmark || replay);
      if (line) onNotice?.(line);
      return;
    }
    const capEyeEl = event.target.closest('[data-cap-eyebrow]');
    if (capEyeEl) {
      const sid = capEyeEl.dataset.capEyebrow || selected;
      const step = Number(capEyeEl.dataset.capEyeStep || '0') % 2;
      capEyeEl.dataset.capEyeStep = String((step + 1) % 2);
      const lStats = getLostStats?.() || { completed: 0 };
      const stState = getStoryState?.() || {};
      const replies = Number(Boolean(stState.letterChoice)) + Number(Boolean(stState.clockChoice));
      const rObj = getSoulConfidantRank({ unlockedBonds: Math.min(6, getCapStats(save).opened), repliedChoices: replies, solvedLost: lStats.completed || 0 });
      const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
      const chant = getMovingPlatformFerryChant(sid);
      const line = step === 1 ? (primary || chant) : (chant || primary);
      if (line) onNotice?.(line);
      return;
    }
    const moonHeadEl = event.target.closest('[data-moon-header]');
    if (moonHeadEl) {
      const step = Number(moonHeadEl.dataset.moonHeader || '0') % 2;
      moonHeadEl.dataset.moonHeader = String((step + 1) % 2);
      const stats = getCapStats(save);
      const rObj = getLanternKeeperPoetRank({ solvedRiddles: Math.min(12, stats.opened), completedChapters: Math.min(6, stats.opened), memories: stats.memories });
      const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
      const chant = getMovingPlatformFerryChant('story-2');
      const line = step === 1 ? (chant || primary) : (primary || chant);
      if (line) onNotice?.(line);
      return;
    }
    const capBookKickerEl = event.target.closest('[data-cap-book-kicker]');
    if (capBookKickerEl) {
      const step = Number(capBookKickerEl.dataset.capBookKicker || '0') % 2;
      capBookKickerEl.dataset.capBookKicker = String((step + 1) % 2);
      const ode = getTurntableShowcaseCenturyOde(selected);
      const rObj = getCapCuratorRank(getCapStats(save).opened, 16);
      const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
      const line = step === 1 ? (primary || ode) : (ode || primary);
      if (line) onNotice?.(line);
      return;
    }
    const capGridSubEl = event.target.closest('[data-cap-grid-sub]');
    if (capGridSubEl) {
      const step = Number(capGridSubEl.dataset.capGridSub || '0') % 2;
      capGridSubEl.dataset.capGridSub = String((step + 1) % 2);
      const chime = getPressurePlateFootstepChime(selected);
      const stats = getCapStats(save);
      const actStats = getActivityStats?.() || null;
      const rObj = getCapDramaturgeRank({ openedCaps: stats.opened, capMemories: stats.memories, completedActivities: actStats?.completed || 0 });
      const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
      const line = step === 1 ? (primary || chime) : (chime || primary);
      if (line) onNotice?.(line);
      return;
    }
    const thoughtsHeadEl = event.target.closest('[data-cap-thoughts-head]');
    if (thoughtsHeadEl) {
      const sid = thoughtsHeadEl.dataset.capThoughtsHead || selected;
      const step = Number(thoughtsHeadEl.dataset.thoughtsHeadStep || '0') % 2;
      thoughtsHeadEl.dataset.thoughtsHeadStep = String((step + 1) % 2);
      const verse = getCheckpointEavesChimeVerse(sid);
      const stats = getCapStats(save);
      const rObj = getMemoryArchivistRank(stats.memories, 48);
      const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
      const line = step === 1 ? (primary || verse) : (verse || primary);
      if (line) onNotice?.(line);
      return;
    }
    const actKickerEl = event.target.closest('[data-cap-activity-kicker]');
    if (actKickerEl) {
      const sid = actKickerEl.dataset.capActivityKicker || selected;
      const step = Number(actKickerEl.dataset.actKickerStep || '0') % 2;
      actKickerEl.dataset.actKickerStep = String((step + 1) % 2);
      const benediction = getExitSconceLanternBenediction(sid);
      const stats = getCapStats(save), actStats = getActivityStats?.();
      const rObj = getBorrowedStageLaureateRank({ completedActivities: actStats?.completed || 0, activityVariants: actStats?.variants || 0, openedCaps: stats.opened });
      const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
      const line = step === 1 ? (primary || benediction) : (benediction || primary);
      if (line) onNotice?.(line);
      return;
    }
    const lostKickerEl = event.target.closest('[data-cap-lost-kicker]');
    if (lostKickerEl) {
      const sid = lostKickerEl.dataset.capLostKicker || selected;
      const step = Number(lostKickerEl.dataset.lostKickerStep || '0') % 2;
      lostKickerEl.dataset.lostKickerStep = String((step + 1) % 2);
      const sonnet = getPoemLanternEaveSonnet(sid);
      const lStats = getLostStats?.() || { completed: 0, variants: 0 };
      const rObj = getLostOwnerGratitudeRank({ solvedCases: lStats.completed || 0, variants: lStats.variants || 0, completedChapters: 0 });
      const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
      const line = step === 1 ? (primary || sonnet) : (sonnet || primary);
      if (line) onNotice?.(line);
      return;
    }
    const actTitleEl = event.target.closest('[data-cap-activity-title]');
    if (actTitleEl) {
      const sid = actTitleEl.dataset.capActivityTitle || selected;
      const step = Number(actTitleEl.dataset.actTitleStep || '0') % 2;
      actTitleEl.dataset.actTitleStep = String((step + 1) % 2);
      const canticle = getNpcSanctuaryLampCanticle(sid);
      const actStats = getActivityStats?.() || { completed: 0, variants: 0 };
      const rObj = getCapTroupeRank(actStats);
      const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
      const line = step === 1 ? (primary || canticle) : (canticle || primary);
      if (line) onNotice?.(line);
      return;
    }
    const lostTitleEl = event.target.closest('[data-cap-lost-title]');
    if (lostTitleEl) {
      const sid = lostTitleEl.dataset.capLostTitle || selected;
      const step = Number(lostTitleEl.dataset.lostTitleStep || '0') % 2;
      lostTitleEl.dataset.lostTitleStep = String((step + 1) % 2);
      const chant = getTravelerSternLanternChant(sid);
      const lStats = getLostStats?.() || { completed: 0, variants: 0 };
      const rObj = getLostOwnerGratitudeRank({ solvedCases: lStats.completed || 0, variants: lStats.variants || 0, completedChapters: 0 });
      const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
      const line = step === 1 ? (primary || chant) : (chant || primary);
      if (line) onNotice?.(line);
      return;
    }
    const capHeadingEl = event.target.closest('[data-cap-book-heading]');
    if (capHeadingEl) {
      const step = Number(capHeadingEl.dataset.capBookHeading || '0') % 2;
      capHeadingEl.dataset.capBookHeading = String((step + 1) % 2);
      const proverb = getPlatformNewelLanternProverb(selected);
      const rObj = getCapCuratorRank(getCapStats(save).opened, 16);
      const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
      const line = step === 1 ? (primary || proverb) : (proverb || primary);
      if (line) onNotice?.(line);
      return;
    }
    const sceneTitleEl = event.target.closest('[data-cap-scene-title]');
    if (sceneTitleEl) {
      const sid = sceneTitleEl.dataset.capSceneTitle || selected;
      const step = Number(sceneTitleEl.dataset.sceneTitleStep || '0') % 2;
      sceneTitleEl.dataset.sceneTitleStep = String((step + 1) % 2);
      const ballad = getBorrowedStageBannerBallad(sid);
      const stats = getCapStats(save), actStats = getActivityStats?.();
      const rObj = getBorrowedStageLaureateRank({ completedActivities: actStats?.completed || 0, activityVariants: actStats?.variants || 0, openedCaps: stats.opened });
      const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
      const line = step === 1 ? (primary || ballad) : (ballad || primary);
      if (line) onNotice?.(line);
      return;
    }
    const sceneTaglineEl = event.target.closest('[data-cap-scene-tagline]');
    if (sceneTaglineEl) {
      const sid = sceneTaglineEl.dataset.capSceneTagline || selected;
      const step = Number(sceneTaglineEl.dataset.taglineStep || '0') % 2;
      sceneTaglineEl.dataset.taglineStep = String((step + 1) % 2);
      const vow = getPostmasterBroochFellowshipVow(sid);
      const lStats = getLostStats?.() || { completed: 0 };
      const rObj = getSoulConfidantRank({ unlockedBonds: Math.min(6, getCapStats(save).opened), repliedChoices: 0, solvedLost: lStats.completed || 0 });
      const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
      const line = step === 1 ? (primary || vow) : (vow || primary);
      if (line) onNotice?.(line);
      return;
    }
    const destRowEl = event.target.closest('[data-cap-dest-row]');
    if (destRowEl) {
      const sid = destRowEl.dataset.capDestRow || selected;
      const step = Number(destRowEl.dataset.destRowStep || '0') % 2;
      destRowEl.dataset.destRowStep = String((step + 1) % 2);
      const ode = getPanoramicScrollVistaOde(sid);
      const actStats = getActivityStats?.() || { completed: 0, variants: 0 };
      const rObj = getCapTroupeRank(actStats);
      const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
      const line = step === 1 ? (primary || ode) : (ode || primary);
      if (line) onNotice?.(line);
      return;
    }
    const openLinesEl = event.target.closest('[data-cap-opening-lines]');
    if (openLinesEl) {
      const sid = openLinesEl.dataset.capOpeningLines || selected;
      const step = Number(openLinesEl.dataset.openingStep || '0') % 2;
      openLinesEl.dataset.openingStep = String((step + 1) % 2);
      const ballad = getWishingCometThresholdBallad(sid);
      const stats = getCapStats(save);
      const rObj = getCapCuratorRank(stats.opened);
      const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
      const line = step === 1 ? (primary || ballad) : (ballad || primary);
      if (line) onNotice?.(line);
      return;
    }
    const actGlyphEl = event.target.closest('[data-cap-activity-glyph]');
    if (actGlyphEl) {
      const sid = actGlyphEl.dataset.capActivityGlyph || selected;
      const step = Number(actGlyphEl.dataset.actGlyphStep || '0') % 2;
      actGlyphEl.dataset.actGlyphStep = String((step + 1) % 2);
      const canticle = getStarlakeSundialSpurCanticle(sid);
      const actStats = getActivityStats?.() || { completed: 0, variants: 0 };
      const rObj = getCapTroupeRank(actStats);
      const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
      const line = step === 1 ? (primary || canticle) : (canticle || primary);
      if (line) onNotice?.(line);
      return;
    }
    const lostGlyphEl = event.target.closest('[data-cap-lost-glyph]');
    if (lostGlyphEl) {
      const sid = lostGlyphEl.dataset.capLostGlyph || selected;
      const step = Number(lostGlyphEl.dataset.lostGlyphStep || '0') % 2;
      lostGlyphEl.dataset.lostGlyphStep = String((step + 1) % 2);
      const sonnet = getHorizonFlockTiaraSonnet(sid);
      const lStats = getLostStats?.() || { completed: 0, variants: 0 };
      const rObj = getLostOwnerGratitudeRank({ solvedCases: lStats.completed || 0, variants: lStats.variants || 0, completedChapters: 0 });
      const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
      const line = step === 1 ? (primary || sonnet) : (sonnet || primary);
      if (line) onNotice?.(line);
      return;
    }
    const unfoundThoughtEl = event.target.closest('[data-cap-unfound-thought]');
    if (unfoundThoughtEl) {
      const raw = String(unfoundThoughtEl.dataset.capUnfoundThought || '');
      const sid = raw.split(':')[0] || selected;
      const step = Number(unfoundThoughtEl.dataset.unfoundStep || '0') % 2;
      unfoundThoughtEl.dataset.unfoundStep = String((step + 1) % 2);
      const lyric = getSkybridgeMilestoneChimeLyric(sid);
      const stats = getCapStats(save);
      const rObj = getMemoryArchivistRank(stats.memories, 48);
      const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
      const line = step === 1 ? (primary || lyric) : (lyric || primary);
      if (line) onNotice?.(line);
      return;
    }
    const pendingRouteEl = event.target.closest('[data-cap-pending-route]');
    if (pendingRouteEl) {
      const raw = String(pendingRouteEl.dataset.capPendingRoute || '');
      const sid = raw.split(':')[0] || selected;
      const step = Number(pendingRouteEl.dataset.prouteStep || '0') % 2;
      pendingRouteEl.dataset.prouteStep = String((step + 1) % 2);
      const ode = getFloatingIsletWristwatchOde(sid);
      const aStats = getActivityStats?.() || { completed: 0, variants: 0 };
      const rObj = getBorrowedStageLaureateRank({ completedStages: aStats.completed || 0, variants: aStats.variants || 0 });
      const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
      const line = step === 1 ? (primary || ode) : (ode || primary);
      if (line) onNotice?.(line);
      return;
    }
    const pendingReceiptEl = event.target.closest('[data-cap-pending-receipt]');
    if (pendingReceiptEl) {
      const raw = String(pendingReceiptEl.dataset.capPendingReceipt || '');
      const sid = raw.split(':')[0] || selected;
      const step = Number(pendingReceiptEl.dataset.preceiptStep || '0') % 2;
      pendingReceiptEl.dataset.preceiptStep = String((step + 1) % 2);
      const chant = getWishingLanternNewelChant(sid);
      const lStats = getLostStats?.() || { completed: 0, variants: 0 };
      const rObj = getLostOwnerGratitudeRank({ solvedCases: lStats.completed || 0, variants: lStats.variants || 0, completedChapters: 0 });
      const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
      const line = step === 1 ? (primary || chant) : (chant || primary);
      if (line) onNotice?.(line);
      return;
    }
    const awaitBadgeEl = event.target.closest('[data-cap-await-badge]');
    if (awaitBadgeEl) {
      const sid = awaitBadgeEl.dataset.capAwaitBadge || selected;
      const step = Number(awaitBadgeEl.dataset.awaitStep || '0') % 2;
      awaitBadgeEl.dataset.awaitStep = String((step + 1) % 2);
      const ballad = getStarSkiffFeatherClipBallad(sid);
      const stats = getCapStats(save);
      const rObj = getCapCuratorRank({ opened: stats.opened, opens: stats.opens, memories: stats.memories });
      const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
      const line = step === 1 ? (primary || ballad) : (ballad || primary);
      if (line) onNotice?.(line);
      return;
    }
    const lostLockEl = event.target.closest('[data-cap-lost-lock-note]');
    if (lostLockEl) {
      const sid = lostLockEl.dataset.capLostLockNote || selected;
      const step = Number(lostLockEl.dataset.llockStep || '0') % 2;
      lostLockEl.dataset.llockStep = String((step + 1) % 2);
      const canticle = getAuroraVeilEarclipCanticle(sid);
      const lStats = getLostStats?.() || { completed: 0, variants: 0 };
      const rObj = getLostOwnerGratitudeRank({ solvedCases: lStats.completed || 0, variants: lStats.variants || 0, completedChapters: 0 });
      const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
      const line = step === 1 ? (primary || canticle) : (canticle || primary);
      if (line) onNotice?.(line);
      return;
    }
    const unopenedLinesEl = event.target.closest('[data-cap-unopened-lines]');
    if (unopenedLinesEl) {
      const sid = unopenedLinesEl.dataset.capUnopenedLines || selected;
      const step = Number(unopenedLinesEl.dataset.uopenStep || '0') % 2;
      unopenedLinesEl.dataset.uopenStep = String((step + 1) % 2);
      const sonnet = getPostalBalloonTasselSonnet(sid);
      const stats = getCapStats(save);
      const rObj = getCapCuratorRank({ opened: stats.opened, opens: stats.opens, memories: stats.memories });
      const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
      const line = step === 1 ? (primary || sonnet) : (sonnet || primary);
      if (line) onNotice?.(line);
      return;
    }
    const curiousHeroEl = event.target.closest('[data-cap-curious-hero]');
    if (curiousHeroEl) {
      const sid = curiousHeroEl.dataset.capCuriousHero || selected;
      const step = Number(curiousHeroEl.dataset.curiousStep || '0') % 2;
      curiousHeroEl.dataset.curiousStep = String((step + 1) % 2);
      const anthem = getBicentennialDawnAstrolabeAnthem(sid);
      const stats = getCapStats(save);
      const rObj = getCapCuratorRank({ opened: stats.opened, opens: stats.opens, memories: stats.memories });
      const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
      const line = step === 1 ? (primary || anthem) : (anthem || primary);
      if (line) onNotice?.(line);
      return;
    }
    const turntableEl = event.target.closest('[data-cap-turntable]');
    if (turntableEl) {
      if (event.detail && turned) { turned = false; return; }
      const sid = turntableEl.dataset.capTurntable || selected;
      const step = Number(turntableEl.dataset.turntableStep || '0') % 2;
      turntableEl.dataset.turntableStep = String((step + 1) % 2);
      const lyric = getStarfallCascadeAnkletLyric(sid);
      const stats = getCapStats(save);
      const aStats = getActivityStats?.() || { completed: 0, variants: 0 };
      const rObj = getCapDramaturgeRank({ opened: stats.opened, completedStages: aStats.completed || 0, variants: aStats.variants || 0 });
      const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
      const line = step === 1 ? (primary || lyric) : (lyric || primary);
      if (line) onNotice?.(line);
      return;
    }
    const moonActBtn = event.target.closest('[data-moon-act]');
    if (moonActBtn) {
      userYaw += Math.PI * 0.25;
      draw(elapsed);
      const step = Number(moonActBtn.dataset.moonStep || '0') % 2;
      moonActBtn.dataset.moonStep = String((step + 1) % 2);
      const primary = getMoonPlayActWhisper(Number(moonActBtn.dataset.moonAct));
      const proverb = getPlatformStepstoneProverb(2);
      const whisper = step === 1 ? (proverb || primary) : (primary || proverb);
      if (whisper) onNotice?.(whisper);
      return;
    }
    const curatorEl = event.target.closest('[data-cap-curator]');
    if (curatorEl) {
      const sid = curatorEl.dataset.capCurator;
      const step = Number(curatorEl.dataset.curatorStep || '0') % 2;
      curatorEl.dataset.curatorStep = String((step + 1) % 2);
      const sonnet = getSpiritTetherChapterSonnet(sid);
      const cheer = getBorrowedSceneAudienceCheer(sid, true);
      const line = step === 1 ? (cheer || sonnet) : (sonnet || cheer);
      if (line) onNotice?.(line);
      return;
    }
    const encoreCanvas = event.target.closest('[data-lost-encore]');
    if (encoreCanvas) {
      replayLostThumbnail(Number(encoreCanvas.dataset.lostEncore), encoreCanvas.dataset.lostCaseId || '', encoreCanvas);
      return;
    }
    const receiptCard = event.target.closest('[data-lost-receipt]');
    if (receiptCard) {
      const [caseId, vIdx] = String(receiptCard.dataset.lostReceipt || '').split(':');
      const step = Number(receiptCard.dataset.receiptStep || '0') % 2;
      receiptCard.dataset.receiptStep = String((step + 1) % 2);
      const thankLetter = getLostOwnerThankYouLetter(caseId, 2);
      const whisper = step === 0 ? getLostCaseClaimantWhisper(caseId, Number(vIdx)) : (thankLetter || getLostCaseClaimantWhisper(caseId, Number(vIdx)));
      if (whisper) onNotice?.(whisper);
      return;
    }
    const routeChip = event.target.closest('[data-cap-route]');
    if (routeChip) {
      const [sceneKey, vIdx] = String(routeChip.dataset.capRoute || '').split(':');
      const step = Number(routeChip.dataset.routeStep || '0') % 2;
      routeChip.dataset.routeStep = String((step + 1) % 2);
      const encore = STAGE_ENCORE_NOTES[sceneKey] || getBorrowedSceneCue(sceneKey);
      const chime = step === 0 ? getCapRouteVariantTouchChime(sceneKey, Number(vIdx)) : (encore || getCapRouteVariantTouchChime(sceneKey, Number(vIdx)));
      if (chime) onNotice?.(chime);
      return;
    }
    const thought = event.target.closest('[data-cap-thought]');
    if (thought) {
      const [sceneKey, slot] = String(thought.dataset.capThought || '').split(':');
      const step = Number(thought.dataset.thoughtStep || '0') % 2;
      thought.dataset.thoughtStep = String((step + 1) % 2);
      const whisper = getCapThoughtTouchWhisper(sceneKey, Number(slot));
      const curio = getFestivalGiftSlotCurio(sceneKey, Number(slot));
      const primary = curio && whisper ? `${whisper} · ${curio}` : (curio || whisper);
      const proverb = getPlatformStepstoneProverb(sceneKey);
      const line = step === 1 ? (proverb || primary) : (primary || proverb);
      if (line) onNotice?.(line);
      return;
    }
    const gridCountEl = event.target.closest('[data-cap-grid-count]');
    if (gridCountEl) {
      const step = Number(gridCountEl.dataset.gcountStep || '0') % 2;
      gridCountEl.dataset.gcountStep = String((step + 1) % 2);
      const lyric = getObservatoryWeathervaneLyric(selected);
      const stats = getCapStats(save);
      const rObj = getCapCuratorRank(stats);
      const primary = rObj?.motto ? (`✦ ${rObj.rank} · ${rObj.motto}`) : '';
      const line = step === 1 ? (primary || lyric) : (lyric || primary);
      if (line) onNotice?.(line);
      return;
    }
    const lostAwaitOpenEl = event.target.closest('[data-cap-lost-await-open]');
    if (lostAwaitOpenEl) {
      const sid = lostAwaitOpenEl.dataset.capLostAwaitOpen || selected;
      const step = Number(lostAwaitOpenEl.dataset.laopenStep || '0') % 2;
      lostAwaitOpenEl.dataset.laopenStep = String((step + 1) % 2);
      const song = getCarillonGirdleSong(sid);
      const lStats = getLostStats?.() || { completed: 0, variants: 0 };
      const rObj = getLostOwnerGratitudeRank({ solvedCases: lStats.completed || 0, variants: lStats.variants || 0, completedChapters: 0 });
      const primary = rObj?.motto ? (`✦ ${rObj.rank} · ${rObj.motto}`) : '';
      const line = step === 1 ? (primary || song) : (song || primary);
      if (line) onNotice?.(line);
      return;
    }
    const card = event.target.closest('[data-cap-scene]');
    if (card) { selected = card.dataset.capScene; userYaw = 0.36; render(); dialog.scrollTop = 0; return; }
    const letter = event.target.closest('[data-cap-letter]');
    if (letter) onReadLetter?.(CAP_SCENES.find(scene => scene.id === letter.dataset.capLetter));
    const play = event.target.closest('[data-cap-play]');
    if (play) onPlayActivity?.(CAP_SCENES.find(scene => scene.id === play.dataset.capPlay));
    const lost = event.target.closest('[data-cap-lost]');
    if (lost) {
      const scene = CAP_SCENES.find(item => item.id === lost.dataset.capLost);
      if (scene && lostState(scene, getCapRecord(save, scene.id)?.opens > 0)?.canPlay) onPlayLost?.(scene);
    }
  });
  dialog.addEventListener('close', () => { dragPointer = null; stopEncoreReplay(); stopAnimation(); queueMicrotask(() => onClose?.()); });
  dialog.addEventListener('keydown', event => {
    event.stopPropagation();
    if (event.target?.id === 'cap-book-canvas') {
      if (event.key === 'ArrowLeft') { event.preventDefault(); userYaw -= 0.22; draw(elapsed); return; }
      if (event.key === 'ArrowRight') { event.preventDefault(); userYaw += 0.22; draw(elapsed); return; }
      if (event.key === 'Home' || event.key === '0') { event.preventDefault(); userYaw = 0.36; draw(elapsed); return; }
    }
    if (event.key === 'Enter' || event.key === ' ') {
      const capStatEl = event.target.closest?.('[data-cap-stat]');
      if (capStatEl) {
        event.preventDefault();
        capStatEl.click();
        return;
      }
      const curatorEl = event.target.closest?.('[data-cap-curator]');
      if (curatorEl) {
        event.preventDefault();
        curatorEl.click();
        return;
      }
      const encoreCanvas = event.target.closest?.('[data-lost-encore]');
      if (encoreCanvas) {
        event.preventDefault();
        replayLostThumbnail(Number(encoreCanvas.dataset.lostEncore), encoreCanvas.dataset.lostCaseId || '', encoreCanvas);
        return;
      }
      const receiptCard = event.target.closest?.('[data-lost-receipt]');
      if (receiptCard) {
        event.preventDefault();
        receiptCard.click();
        return;
      }
      const routeChip = event.target.closest?.('[data-cap-route]');
      if (routeChip) {
        event.preventDefault();
        routeChip.click();
        return;
      }
      const interactivePill = event.target.closest?.('[data-cap-thought],[data-cap-ledger],[data-cap-thought-count],[data-cap-activity-badge],[data-cap-lost-badge],[data-cap-activity-encore],[data-cap-lost-encore],[data-cap-eyebrow],[data-moon-header],[data-cap-book-kicker],[data-cap-grid-sub],[data-cap-thoughts-head],[data-cap-activity-kicker],[data-cap-lost-kicker],[data-cap-activity-title],[data-cap-lost-title],[data-cap-book-heading],[data-cap-scene-title],[data-cap-scene-tagline],[data-cap-dest-row],[data-cap-opening-lines],[data-cap-activity-glyph],[data-cap-lost-glyph],[data-cap-unfound-thought],[data-cap-pending-route],[data-cap-pending-receipt],[data-cap-await-badge],[data-cap-lost-lock-note],[data-cap-unopened-lines],[data-cap-curious-hero],[data-cap-turntable],[data-cap-grid-count],[data-cap-lost-await-open]');
      if (interactivePill) {
        event.preventDefault();
        interactivePill.click();
      }
    }
  });
  /** 监听跨标签页本地存储变更并同步刷新画册视图。 */
  const storage = event => { if (event.key === CAP_SAVE_KEY) { save = loadCapSave(); report(); if (dialog.open) render(); } };
  window.addEventListener('storage', storage);

  return {
    open(scene) { save = mergeCapSaves(save, loadCapSave()); const next = typeof scene === 'string' ? CAP_SCENES.find(item => item.id === scene) : getCapScene(scene || {}); if (next) selected = next.id; userYaw = 0.36; render(); onOpen?.('#cap-book-dialog'); if (!onOpen) dialog.showModal(); runAnimation(); },
    record(event) { save = mergeCapSaves(save, loadCapSave()); const outcome = recordCapEvent(save, event); if (outcome.changed) { commit(); report(); if (dialog.open) render(); } return outcome; },
    stats: () => getCapStats(save),
    getRecord: id => getCapRecord(save, id),
    setReducedMotion(value) { reducedMotion = Boolean(value); if (dialog.open) runAnimation(); },
    exportState: () => validateCapSave(save),
    importState(next) { if (!next) return; save = validateCapSave(next); commit(); report(); if (dialog.open) render(); },
    summary: report,
    refreshActivities() { report(); if (dialog.open) render(); },
    destroy() { stopEncoreReplay(); stopAnimation(); window.removeEventListener('storage', storage); dialog.remove(); },
  };
}
