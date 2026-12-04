import { CAP_SCENES, getCapScene } from './dream-cap-story.js';
import { drawCapMiniature } from './dream-cap-art.js';
import { getJourneyFacts, getGreenhouseStage } from './dream-journey.js';
import { CHAPTERS, getLostOwnerThankYouLetter, getBorrowedSceneAudienceCheer, getCapSceneCurtainPostscript } from './dream-story.js';
import { getFestival } from './dream-festivals.js';
import { getCapActivity } from './dream-cap-activities.js';
import { CAP_ACTIVITY_VARIANTS } from './cap-activity-progress.js';
import { getLostCase, getLostCaseVariant, LOST_CASE_TOTALS } from './dream-lost-cases.js';
import { getLostEncore } from './dream-lost-encores.js';
import { drawLostEncore } from './dream-lost-encore-art.js';
import { CAP_SAVE_KEY, loadCapSave, persistCapSave, validateCapSave, mergeCapSaves, getCapRecord, getCapStats, recordCapEvent } from './cap-progress.js';
import { createDioramaRenderer, buildShowcaseViewProj, parseHexColor } from './webgl-3d-core.js';
import { draw3DAshi, draw3DShiguang, draw3DCapDiorama } from './dream-3d-characters.js';
import { getOutfitPalette } from './dream-festival-art.js';

const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const titleFor = scene => scene.festivalId ? getFestival(scene.festivalId)?.title : CHAPTERS[scene.chapterIndex]?.title;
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

export function getLostCaseLead(caseId) {
  if (!caseId) return '';
  return LOST_CASE_INSPECTOR_LEADS[caseId] || '';
}

let capTurntableRenderer = null;
function getCapTurntableRenderer() {
  if (capTurntableRenderer && !capTurntableRenderer.isLost()) return capTurntableRenderer;
  capTurntableRenderer = createDioramaRenderer();
  return capTurntableRenderer;
}

export function getCapBookMiniature(scene, records = {}) {
  const facts = getJourneyFacts(records);
  const miniature = { ...scene, firstTicket: scene.id === 'story-0' && facts.hasTicket };
  if (scene.id === 'story-1') {
    const stage = getGreenhouseStage({ seedPlanted: facts.hasSeed, seals: facts.greenhouseSeals });
    miniature.greenhouse = { pot: facts.hasTicket ? 'ticket' : 'clay', stage, fromStage: stage, progress: 1 };
  }
  return miniature;
}

function drawNatural2DFallback(ctx, scene, miniature, time, reducedMotion) {
  const glow = ctx.createRadialGradient(150, 113, 8, 150, 113, 115);
  glow.addColorStop(0, (scene.color || '#a9ead6') + '38');
  glow.addColorStop(1, (scene.color || '#a9ead6') + '00');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 300, 248);

  // Warm natural-face Ashi with chestnut hair & open imagination ring
  ctx.save();
  ctx.translate(150, 192);
  ctx.fillStyle = '#3d6f9d';
  ctx.beginPath();
  ctx.roundRect(-42, 16, 84, 42, 18);
  ctx.fill();
  ctx.fillStyle = '#f5d2b8';
  ctx.beginPath();
  ctx.arc(0, -8, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#784c33';
  ctx.beginPath();
  ctx.arc(0, -16, 36, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5c3927';
  for (const x of [-12, 12]) {
    ctx.beginPath();
    ctx.arc(x, -6, 3.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#9e5e57';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 4, 6, 0.15, Math.PI - 0.15);
  ctx.stroke();
  ctx.strokeStyle = scene.color || '#a8ecd8';
  ctx.lineWidth = 2.5;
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

export function createCapBook({ onOpen, onClose, onReadLetter, onSummary, onNotice, getActivityRecord, getActivityStats, onPlayActivity, getLostRecord, getLostStats, onPlayLost } = {}) {
  let save = loadCapSave(), selected = 'story-0', reducedMotion = false, animation = null, lastDraw = 0, elapsed = 0, storageWarned = false;
  let userYaw = 0.36, dragPointer = null, dragStartX = 0, dragStartYaw = 0;

  const dialog = document.createElement('dialog');
  dialog.id = 'cap-book-dialog';
  dialog.className = 'dream-dialog cap-book-dialog';
  dialog.setAttribute('aria-labelledby', 'cap-book-title');
  dialog.innerHTML = '<button class="dream-dialog-close" data-cap-close aria-label="关闭脑洞画册">×</button><div class="dialog-eyebrow">阿拾的脑内小剧场</div><h2 id="cap-book-title">掀开一点，藏着一个世界。</h2><div class="cap-book-stats" id="cap-book-stats"></div><div class="cap-book-feature" id="cap-book-feature"></div><div class="cap-book-section-title"><h3>一路打开的脑洞</h3><span>6 幕旅途 · 10 封节日来信</span></div><div class="cap-book-grid" id="cap-book-grid"></div>';
  document.body.append(dialog);
  const $ = selector => dialog.querySelector(selector);

  function report() { onSummary?.(getCapStats(save)); }
  function commit() { if (!persistCapSave(save) && !storageWarned) { storageWarned = true; onNotice?.('脑洞还在。浏览器暂时无法保存，请在设置里导出旅途存档。'); } }
  function stopAnimation() { if (animation !== null) cancelAnimationFrame(animation); animation = null; lastDraw = 0; }

  function draw3DTurntable(ctx, dpr, scene, miniature, time) {
    const r = getCapTurntableRenderer();
    if (!r) return false;
    const pw = Math.round(300 * dpr), ph = Math.round(248 * dpr);
    r.resize(pw, ph);
    buildShowcaseViewProj(r.viewProj, r.eyePos, {
      aspect: pw / ph,
      fovY: 0.62,
      eye: [0, 62, 146],
      target: [0, 52, 0],
    });

    const primaryRgb = parseHexColor(scene.color, [0.66, 0.92, 0.84]);
    const accentRgb = parseHexColor(scene.accent, [0.96, 0.82, 0.56]);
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
    r.draw('cylinder', '#39324b', { roughness: 0.52, rim: 0.35 });
    s.pop();
    s.push().translate(0, 3.0, 0).scale(58, 2.4, 58);
    r.draw('torus', '#d9ba82', { roughness: 0.22, rim: 0.55 });
    s.pop();
    s.push().translate(0, 3.6, 0).rotateX(Math.PI * 0.5).rotateZ(reducedMotion ? 0.2 : t * 0.45).scale(50, 50, 1.6);
    r.draw('ringedDisc', primaryRgb, { alpha: 0.34, emissive: 0.82, aniso: 0.96, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(59, -0.5, 8).rotateZ(reducedMotion ? 0.3 : t * 1.2).scale(6.5, 6.5, 1.8);
    r.draw('gear3d', '#ecd092', { roughness: 0.20, emissive: 0.28 });
    s.pop();
    s.push().translate(0, 1.2, 57.5).rotateZ(Math.PI * 0.5).scale(4.8, 4.8, 1.4);
    r.draw('crescent3d', '#ffe69c', { roughness: 0.18, emissive: 0.54 });
    s.pop();
    for (let k = 0; k < 4; k++) {
      const ka = (k / 4) * Math.PI * 2 + orbitYaw * 0.5;
      s.push().translate(Math.cos(ka) * 49, 5.8, Math.sin(ka) * 49).scale(2.4, 6.2, 2.4);
      r.draw('crystalSpire', accentRgb, { roughness: 0.14, emissive: 0.56, aniso: 0.92 });
      s.pop();
    }
    s.pop();

    // 2. 3D Stereoscopic Ashi standing on turntable with open Imagination Portal
    const outfitId = scene.festivalId || null;
    const dress = getOutfitPalette(outfitId);
    draw3DAshi(r, {
      body: { x: -8, y: 0, face: 1 },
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
        kind: 'joy',
        attentive: true,
        blink: 1,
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
      yaw: orbitYaw * 0.65 + 0.42,
      featherCharges: 0,
      opacity: 1,
    });

    // 3. Large Prominent 3D Miniature World hovering above Ashi's open portal!
    if (typeof r.drawHalo === 'function') {
      r.drawHalo(2, 82, -6, 46, 46, scene.color || '#a9ead6', 0.36);
    }
    s.push().translate(2, 82, 4).scale(0.88);
    draw3DCapDiorama(r, miniature, 1, t, reducedMotion, {
      standalone: true,
      spinOffset: orbitYaw + (reducedMotion ? 0 : t * 0.45),
    });
    s.pop();

    // 4. 3D Companion Girl Shiguang floating warmly beside the miniature!
    draw3DShiguang(r, {
      soul: {
        x: 34,
        y: -66,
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
        level: { theme: { spirit: scene.color || '#a2ead9', light: scene.accent || '#ffe29e' } },
      },
      time: t,
      reducedMotion,
      joyful: true,
    });

    ctx.clearRect(0, 0, 300, 248);
    const glow = ctx.createRadialGradient(150, 96, 8, 150, 108, 122);
    glow.addColorStop(0, (scene.color || '#a9ead6') + '36');
    glow.addColorStop(1, (scene.color || '#a9ead6') + '00');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 300, 248);
    ctx.drawImage(r.canvas, 0, 0, 300, 248);
    return true;
  }

  function draw(time = 0) {
    const scene = CAP_SCENES.find(item => item.id === selected) || CAP_SCENES[0];
    const canvas = $('#cap-book-canvas');
    if (!canvas || !getCapRecord(save, scene.id)?.opens) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== 300 * dpr || canvas.height !== 248 * dpr) {
      canvas.width = 300 * dpr;
      canvas.height = 248 * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, 300, 248);
    const miniature = getCapBookMiniature(scene, {
      stationRecord: getCapRecord(save, 'story-0'),
      greenhouseRecord: getCapRecord(save, 'story-1'),
    });
    if (!draw3DTurntable(ctx, dpr, scene, miniature, time)) {
      drawNatural2DFallback(ctx, scene, miniature, time, reducedMotion);
    }
  }

  function animate(time) {
    if (!dialog.open || reducedMotion) { stopAnimation(); draw(0); return; }
    if (!lastDraw || time - lastDraw >= 33) {
      elapsed += lastDraw ? Math.min(0.1, (time - lastDraw) / 1000) : 0;
      lastDraw = time;
      draw(elapsed);
    }
    animation = requestAnimationFrame(animate);
  }
  function runAnimation() { stopAnimation(); draw(elapsed); if (dialog.open && !reducedMotion) animation = requestAnimationFrame(animate); }

  function activityMarkup(scene, opened) {
    const activity = getCapActivity(scene), record = getActivityRecord?.(scene.id) || { completedSteps: [], completedVariants: [], best: {}, pending: null };
    const complete = record.completedVariants.includes(0);
    const directorCue = opened ? getBorrowedSceneCue(scene.id) : '';
    const encoreNote = complete ? (STAGE_ENCORE_NOTES[scene.id] || '') : '';
    const audienceCheer = getBorrowedSceneAudienceCheer(scene.id, complete);
    return '<section class="cap-book-activity"><div class="cap-book-activity-title"><span>✧</span><div><small>借景小戏</small><h4>' + escape(activity.title) + '</h4></div><b>' + (complete ? '已搭好' : record.completedSteps.length + ' / 3 处') + '</b></div>' + (directorCue ? '<em class="cap-encore-note">✧ ' + escape(directorCue) + '</em>' : '') + '<div class="cap-activity-destinations">' + activity.destinations.map((destination, index) => '<span class="' + (record.completedSteps.includes(index) ? 'done' : '') + '"><i>' + (record.completedSteps.includes(index) ? '✦' : '○') + '</i>' + escape(destination.label) + '</span>').join('') + '</div><div class="cap-activity-variants">' + CAP_ACTIVITY_VARIANTS.map((label, index) => {
      const completed = record.completedVariants.includes(index), best = record.best[index];
      const pending = record.pending?.variant === index ? record.pending : null;
      return '<span class="' + (completed ? 'done' : '') + '"><b>' + (completed ? '✓ ' : '') + label + '</b><small>' + (pending ? '待续 · ' + pending.completedSteps.length + ' / 3 处' : best ? best.switches + ' 次转向 · ' + Math.ceil(best.seconds) + ' 秒' : completed ? '已收好这条路线' : index ? '完成后按 Q 再来一局' : '把三个念头送到亮起的地方') + '</small></span>';
    }).join('') + '</div>' + (encoreNote ? '<em class="cap-encore-note">✦ ' + escape(encoreNote) + '</em>' : '') + (audienceCheer ? '<em class="cap-encore-note">🎭 ' + escape(audienceCheer) + '</em>' : '') + (opened ? '<button class="dream-secondary" data-cap-play="' + scene.id + '">去看看这出小戏 <span>↗</span></button>' : '') + '<p>阿拾站在圆环供光，拾光靠近岔路按空格转向。</p></section>';
  }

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

  function lostMarkup(scene, opened) {
    const state = lostState(scene, opened);
    if (!state) return '';
    const solved = state.groups.filter(group => group.solved).length;
    const leadNote = state.unlocked ? getLostCaseLead(state.item.id) : '';
    const reunionNote = solved >= 2 ? (LOST_CASE_REUNION_NOTES[state.item.id] || '') : '';
    const thankYouLetter = getLostOwnerThankYouLetter(state.item.id, solved);
    return '<section class="cap-book-lost"><div class="cap-lost-title"><span>✉</span><div><small>失物招领</small><h4>' + escape(state.item.title) + '</h4></div><b>回执 ' + solved + '/2</b></div>' + (leadNote ? '<em class="cap-encore-note">✧ ' + escape(leadNote) + '</em>' : '') + '<div class="cap-lost-receipts">' + state.groups.map((group, index) => {
      const encore = group.solved ? getLostEncore(state.item.id, index) : null;
      const picture = encore ? '<canvas class="cap-lost-thumbnail" data-lost-encore="' + index + '" width="280" height="180" role="img" aria-label="物归原主：' + escape(encore.caption) + '"></canvas>' : '';
      return '<article class="cap-lost-receipt' + (group.solved ? ' done' : '') + '"><small>第 ' + (index + 1) + ' 组物证</small>' + picture + '<p>' + (group.solved ? escape(group.variant.receipt) : '已看 ' + group.seen + '/2 物证') + '</p></article>';
    }).join('') + '</div>' + (thankYouLetter ? '<p class="cap-encore-note">💌 ' + escape(thankYouLetter) + '</p>' : '') + (reunionNote ? '<p class="cap-encore-note">✦ ' + escape(reunionNote) + '</p>' : '') + (state.canPlay ? '<button class="dream-secondary" data-cap-lost="' + escape(scene.id) + '">去认领失物 <span>↗</span></button>' : !state.unlocked ? '<p>先搭好这一幕的借景小戏</p>' : '') + '</section>';
  }

  function drawLostThumbnails(scene, opened) {
    const state = lostState(scene, opened);
    if (!state) return;
    state.groups.forEach((group, index) => {
      if (!group.solved) return;
      const config = getLostEncore(state.item.id, index), canvas = $('[data-lost-encore="' + index + '"]');
      if (!config || !canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = 140 * dpr; canvas.height = 90 * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const owner = group.variant.claimants.find(person => person.id === group.variant.answer);
      drawLostEncore(ctx, { ...config, elapsed: 3, duration: 3, progress: 1, stage: 'settled', settled: true, anchor: { x: 70, y: 43 }, bounds: { left: 18, right: 122, top: 15, bottom: 75 }, recipient: owner ? { diagram: owner.diagram } : null }, true);
    });
  }

  function render() {
    const stats = getCapStats(save), scene = CAP_SCENES.find(item => item.id === selected) || CAP_SCENES[0], record = getCapRecord(save, scene.id), opened = record.opens > 0;
    $('#cap-book-stats').innerHTML = [[stats.opens, '次掀盖'], [stats.opened + ' / 16', '个脑洞'], [stats.memories + ' / 48', '个念头']].map(([value, label]) => '<span><b>' + value + '</b>' + label + '</span>').join('');
    const festival = getFestival(scene.festivalId);
    const note = SCENE_NOTES[scene.id] || '';
    const curio = opened ? getStagePropCurio(scene.id) : '';
    const curtainPostscript = opened ? getCapSceneCurtainPostscript(scene.id, record.memories.length) : '';
    $('#cap-book-feature').style.setProperty('--cap-accent', scene.color || '#a9ead6');
    $('#cap-book-feature').innerHTML = '<div class="cap-book-window ' + (opened ? 'is-3d' : 'unopened') + '">' + (opened ? '<canvas id="cap-book-canvas" width="300" height="248" aria-label="' + escape(scene.title) + '：从掀开的头盖骨里升起的3D立体小剧场"></canvas><small class="cap-3d-turntable-hint">✦ 3D 立体展台 · 左右拖拽旋转观赏</small>' : '<img src="./assets/portrait-hero-curious.svg" width="196" height="196" alt="等着掀盖的阿拾"><span>这一个脑洞，等你来打开</span>') + '</div><div class="cap-book-copy"><small>' + escape(titleFor(scene)) + '</small><h3>' + escape(scene.title) + '</h3><p>' + escape(scene.tagline) + '</p>' + (opened && note ? '<p class="cap-curator-note"><span>邮差手记</span>' + escape(note) + '</p>' : '') + (curio ? '<em class="cap-encore-note">✦ ' + escape(curio) + '</em>' : '') + (curtainPostscript ? '<em class="cap-encore-note">🎬 ' + escape(curtainPostscript) + '</em>' : '') + '<div class="cap-book-lines">' + (opened ? scene.opening.map(line => '<p><b>' + (line.speaker === 'light' ? '拾光' : '阿拾') + '</b>' + escape(line.text) + '</p>').join('') : '<p>在这一幕按 <kbd>E</kbd> 掀开头盖骨，让拾光出来看看。</p>') + '</div><div class="cap-book-actions"><button class="dream-secondary" data-cap-close>回到游戏</button>' + (opened ? '<button class="dream-text-link" data-cap-letter="' + scene.id + '">读这一幕的来信 ↗</button>' : '') + '</div></div><div class="cap-thoughts"><div class="cap-thoughts-title"><b>带回脑袋的念头</b><span>' + record.memories.length + ' / 3</span></div>' + [0, 1, 2].map(index => {
      const found = record.memories.includes(index);
      const title = festival ? festival.gifts[index] : scene.id === 'story-0' && index === 0 ? '去程票 · 小火车的第一位乘客' : scene.id === 'story-1' && index === 1 ? '温室种子 · 给明天留一个座位' : '记忆 ' + (index + 1);
      const prose = festival ? scene.memories[index].text : CHAPTERS[scene.chapterIndex].memories[index];
      return '<article class="cap-thought ' + (found ? 'found' : '') + '"><i>' + (found ? '✦' : '·') + '</i><div><small>' + escape(title) + '</small><p>' + (found ? escape(prose) : '还藏在这一幕里，等拾光把它带回来。') + '</p></div></article>';
    }).join('') + '</div>';
    $('#cap-book-feature').insertAdjacentHTML('beforeend', activityMarkup(scene, opened));
    $('#cap-book-feature').insertAdjacentHTML('beforeend', lostMarkup(scene, opened));
    drawLostThumbnails(scene, opened);
    const activityStats = getActivityStats?.(), lostStats = getLostStats?.();
    const receipts = Number.isInteger(lostStats?.variants) ? Math.max(0, Math.min(LOST_CASE_TOTALS.variants, lostStats.variants)) : 0;
    $('.cap-book-section-title>span').textContent = (activityStats ? '借景 ' + activityStats.completed + '/16 · 路线 ' + activityStats.variants + '/48' : '6 幕旅途 · 10 封节日来信') + (lostStats ? ' · 回执 ' + receipts + '/' + LOST_CASE_TOTALS.variants : '');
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
    if (!canvas) return;
    dragPointer = event.pointerId;
    dragStartX = event.clientX;
    dragStartYaw = userYaw;
    canvas.setPointerCapture?.(event.pointerId);
  });
  dialog.addEventListener('pointermove', event => {
    if (dragPointer === null || event.pointerId !== dragPointer) return;
    userYaw = dragStartYaw + (event.clientX - dragStartX) * 0.016;
    draw(elapsed);
  });
  const endDrag = event => {
    if (dragPointer !== null && (!event || event.pointerId === dragPointer)) dragPointer = null;
  };
  dialog.addEventListener('pointerup', endDrag);
  dialog.addEventListener('pointercancel', endDrag);

  dialog.addEventListener('click', event => {
    if (event.target.closest('[data-cap-close]')) { dialog.close(); return; }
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
  dialog.addEventListener('close', () => { dragPointer = null; stopAnimation(); queueMicrotask(() => onClose?.()); });
  dialog.addEventListener('keydown', event => event.stopPropagation());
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
    destroy() { stopAnimation(); window.removeEventListener('storage', storage); dialog.remove(); },
  };
}
