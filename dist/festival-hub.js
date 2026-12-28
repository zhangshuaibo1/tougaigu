import {
  FESTIVALS, getFestival, getActiveFestivals,
  loadFestivalSave, validateFestivalSave, persistFestivalSave,
  getFestivalStats, getFestivalRecord, recordFestivalComplete,
  recordFestivalChoice, recordFestivalPuzzle, isFestivalOutfitUnlocked,
  unlockFestivalOutfit, equipFestivalOutfit,
} from './dream-festivals.js';
import { createRewardTracker, getRewardOverview, REWARD_ITEMS, validateRewardSave } from './play-rewards.js';
import { createDioramaRenderer, buildShowcaseViewProj, parseHexColor } from './webgl-3d-core.js';
import { draw3DAshi, draw3DShiguang, draw3DCompanionCat, draw3DWardrobeAtelierProp, draw3DWardrobePedestalFrontispiece, draw3DWardrobeCornerAtelierLamp } from './dream-3d-characters.js';
import { getOutfitPalette } from './dream-festival-art.js';
import { getWardrobeSeamstressNote, getFestivalStreetBroadcast, getWardrobeMirrorTwirlWhisper, getFestivalSouvenirTouchChime, getTimeBadgeTouchChime, getFestivalNpcGreetingWhisper, getPouchCurioInscription, getExitPortalKeystoneVow, getPlatformStepstoneProverb, getStarlightAtelierRank, getWardrobeTailorRank, getSeasonalPilgrimRank, getFestivalRelicRank, getFestivalGrandmasterRank, getJubileeDawnVoyagerRank, getCompanionCourierBellWhisper, getAshiRucksackTagWhisper, getNpcWelcomePedestalBenediction, getMusicboxKeyLullabyVerse, getExitWayfinderStepstoneVerse, getStoryMemoryBookmarkNote, getMovingPlatformFerryChant, getTurntableShowcaseCenturyOde, getPressurePlateFootstepChime, getCheckpointEavesChimeVerse, getExitSconceLanternBenediction, getPoemLanternEaveSonnet, getNpcSanctuaryLampCanticle, getTravelerSternLanternChant, getPlatformNewelLanternProverb, getBorrowedStageBannerBallad, getPostmasterBroochFellowshipVow, getPanoramicScrollVistaOde, getWishingCometThresholdBallad, getStarlakeSundialSpurCanticle, getHorizonFlockTiaraSonnet, getSkybridgeMilestoneChimeLyric, getFloatingIsletWristwatchOde, getWishingLanternNewelChant, getStarSkiffFeatherClipBallad, getAuroraVeilEarclipCanticle, getPostalBalloonTasselSonnet, getBicentennialDawnAstrolabeAnthem, getStarfallCascadeAnkletLyric, getObservatoryWeathervaneLyric, getCarillonGirdleSong, getHarborJettyEpauletteOde, getZeppelinCorbelBallad, getWaterwheelPostcapChant, getLightshipCuffBallad, getOrreryRotundaAnthem, getSwanGliderCuffSong, getMusicboxGazeboCanticle, getTideArchwayHemsongBallad, getPosthousePagodaSwivelOde } from './dream-story.js';

const esc = value => String(value ?? '').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const picture = (kind,id) => './assets/festival-'+kind+'-'+id+'.svg';
const rewardPicture = id => './assets/reward-'+id+'.svg';
const itemName = id => REWARD_ITEMS.find(item=>item.id===id)?.name || id;
const duration = seconds => seconds < 60 ? Math.ceil(seconds)+'秒' : Math.floor(seconds/60)+'分'+(Math.floor(seconds%60) ? Math.floor(seconds%60)+'秒' : '');
const minutes = seconds => Math.round(seconds/60)+' 分钟';
export const OUTFIT_TAILOR_WHISPERS = Object.freeze({
  auto: '衣橱附言：随四季星历自动打理行装，无论平日或佳节都替阿拾挑好最应景的一身。',
  halloween: '衣橱附言：南瓜暖橙滚边配星夜紫斗篷，让不敢敲门的小愿望也能安心靠近。',
  thanksgiving: '衣橱附言：烘焙枫糖色绒领厚实保暖，最适合在秋夜窗前与远客分一杯热茶。',
  christmas: '衣橱附言：圣诞绯红与初雪白交织的风雪大衣，口袋里常备着替失物寻主的铜铃。',
  newyear: '衣橱附言：零点钟声金线绣在袖口，陪你把“下一次”稳稳迈成崭新的第一步。',
  spring: '衣橱附言：朱红迎春披肩系着喜庆流苏，连害羞的小年兽看了都想跟着打节拍。',
  lantern: '衣橱附言：元宵暖杏灯纱映着团圆柔光，走夜路时自带一束替人引路的小月亮。',
  valentine: '衣橱附言：玫瑰粉信封翻领藏着细腻针脚，记得也把自己的名字写进温柔收件栏。',
  dragonboat: '衣橱附言：五彩丝绳系稳暖金劲装袖口，逆风划桨时总能把每位同伴一起带上岸。',
  qixi: '衣橱附言：银汉星纱轻覆双肩，走过云桥时每一步都会泛起呼应彼岸的微光。',
  midautumn: '衣橱附言：桂子金边点缀月白长衫，把沿途收集的思念都折成圆满的地图。',
  starlight: '衣橱附言：织入整片黎明星河的羽翼披风，托举阿拾与拾光优雅掠过每一处夜空深涧。',
});

/** getOutfitTailorWhisper：根据查询条件与状态安全解析并返回目标数据。 */
export function getOutfitTailorWhisper(outfitId = 'auto') {
  return OUTFIT_TAILOR_WHISPERS[outfitId] || OUTFIT_TAILOR_WHISPERS.auto;
}

export const FESTIVAL_COLLECTIBLE_ECHOES = Object.freeze({
  halloween: '纪念回响：糖果纸在邮包里轻轻沙沙响，提醒你胆小也值得被温柔款待。',
  thanksgiving: '纪念回响：木勺柄上还带着热汤余温，长桌旁永远为你留着一把空椅。',
  christmas: '纪念回响：摇一下雪夜铜铃，迷路的心意就能顺着叮当声找到归处。',
  newyear: '纪念回响：发条钥匙轻轻一转，休息够了的钟表便精神百倍地迈向新岁。',
  spring: '纪念回响：迷你红鼓敲出清脆第一拍，害羞的小年兽正跟着节拍轻轻晃脑。',
  lantern: '纪念回响：纸兔灯肚子里盛着糯米甜香，替晚归的人照亮巷口最后一弯。',
  valentine: '纪念回响：火漆印章盖在信封正中，把“好好爱自己”也郑重收进了收件人。',
  dragonboat: '纪念回响：五彩丝绳在腕间系成同心结，逆风划行时没有一位同伴会掉队。',
  qixi: '纪念回响：双生云铃隔岸轻声应答，不用催促脚步，彼此平安便是最好的桥。',
  midautumn: '纪念回响：拼合的月饼地图散发桂花清甜，把散落四方的思念拢成满月。',
});

/** getFestivalCollectibleEcho：根据查询条件与状态安全解析并返回目标数据。 */
export function getFestivalCollectibleEcho(festivalId) {
  if (!festivalId) return '';
  return FESTIVAL_COLLECTIBLE_ECHOES[festivalId] || '';
}

const symbols = {
 gift:'<path d="M3 10h18v4H3Zm2 4v8h14v-8M12 10v12M12 9C1 11 5-1 12 9Zm0 0C23 11 19-1 12 9Z"/>',
 star:'<path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 3"/>',
 coat:'<path d="m8 3 4 3 4-3 6 5-4 5-2-2v11H8V11l-2 2-4-5Z"/>',
 arrow:'<path d="M3 12h17m-6-6 6 6-6 6"/>',
 check:'<path d="m5 12 5 5L20 7"/>',
};
const svg = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${symbols[name]}</svg>`;

let wardrobeRenderer = null;
/** getWardrobeRenderer：根据查询条件与状态安全解析并返回目标数据。 */
function getWardrobeRenderer() {
  if (wardrobeRenderer && !wardrobeRenderer.isLost()) return wardrobeRenderer;
  wardrobeRenderer = createDioramaRenderer(null, {ringPlane:'xy'});
  return wardrobeRenderer;
}

/** 创建双端共享的四季来信、时光礼物、3D 角色衣橱与节日纪念册弹窗控制器，由宿主游戏负责暂停与恢复。 */
export function createFestivalHub({ gameId='dream', allow3D=()=>true, onOpen, onClose, onLaunch, onOutfit, onSeason, onUseItem, onSummary, onNotice, onOpenShop } = {}) {
  let save = loadFestivalSave();
  const tracker = createRewardTracker({gameId});
  let active = getActiveFestivals(new Date());
  let selectedId = active[0]?.id || 'halloween';
  let selectedTab = 'stories';
  // 试穿只是本次弹窗的预览，不调用装备、解锁或存档路径。
  let fitting = '';
  let wardrobeMoved = false;
  let lastSummary = '';
  let lastRender = 0;
  let lastActivity = performance.now();
  let lastSnapshot = null;
  const pointers = new Set();
  const keyboard = new Set();
  let usable = false;
  let statusTimer;
  let wardrobeRaf = null, wardrobeYaw = 0.55, wardrobeDragId = null, wardrobeStartX = 0, wardrobeStartYaw = 0, wardrobeElapsed = 0, wardrobeLastTick = 0;

  const dialog = document.createElement('dialog');
  dialog.id = 'festival-hub';
  dialog.className = 'festival-hub';
  dialog.setAttribute('aria-labelledby','festival-hub-title');
  dialog.innerHTML = `<div class="festival-hub-head"><div><span class="festival-kicker" data-hub-kicker="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听锦衣裁云勋阶与摆渡云台谣">黎明邮局 · 四季来信</span><h2 id="festival-hub-title" data-hub-heading="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听佳节璇玑两百十颂与岁华大宗师勋阶">节日与礼物</h2></div><div class="hub-wallet" title="游玩或星海商城获得，可兑换道具">${svg('star')}<b id="hub-stardust" data-hub-stardust-num="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听佳节星鹅两百十一歌与破晓远航勋阶">0</b><span data-hub-stardust-unit="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听佳节星鹅两百十一歌与信物典藏勋阶">星砂</span><button type="button" class="hub-topup-btn" data-hub-topup title="打开星海商城补充星砂与礼包">+ 充值</button></div><button class="hub-close" aria-label="关闭节日与礼物">${svg('close')}</button></div>
    <nav class="hub-tabs" aria-label="节日与礼物分类"><button data-hub-tab="stories" aria-pressed="true">节日故事</button><button data-hub-tab="rewards" aria-pressed="false">时光礼物 <i id="hub-reward-dot" hidden></i></button><button data-hub-tab="wardrobe" aria-pressed="false">角色衣橱</button><button data-hub-tab="collection" aria-pressed="false">节日收藏</button></nav>
    <div id="hub-stories" class="hub-view"></div><div id="hub-rewards" class="hub-view" hidden></div><div id="hub-wardrobe" class="hub-view" hidden></div><div id="hub-collection" class="hub-view" hidden></div><p id="hub-status" class="hub-status" role="status" aria-live="polite"></p>`;
  document.body.append(dialog);
  const $ = selector => dialog.querySelector(selector);
  const motionMedia = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const isReducedMotion = () => document.body.classList.contains('reduced-motion') || Boolean(motionMedia?.matches);
  const syncWardrobeMotion = () => {
    if (selectedTab === 'wardrobe' && dialog.open) startWardrobePreview();
  };
  motionMedia?.addEventListener?.('change', syncWardrobeMotion);

  /** stopWardrobePreview：管理界面弹窗或游戏会话生命周期状态切换。 */
  function stopWardrobePreview() {
    if (wardrobeRaf !== null && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(wardrobeRaf);
    wardrobeRaf = null;
    wardrobeLastTick = 0;
  }

  function showOutfitArt(canvas) {
    canvas.hidden = true;
    $('#wardrobe-art').hidden = false;
    $('.wardrobe-twirl-btn').hidden = true;
    stopWardrobePreview();
  }

  /** 无法使用 3D 时展示该装扮的原有插画，停止逐帧申请图形上下文。 */
  function drawWardrobe3D(time = 0) {
    const canvas = $('#wardrobe-3d-canvas');
    if (!canvas || canvas.hidden) return;
    const ctx = canvas.getContext('2d');
    const r = allow3D() && getWardrobeRenderer();
    if (!ctx || !r) return showOutfitArt(canvas);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cw = 220, ch = 200;
    if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
    }
    r.resize(canvas.width, canvas.height);
    buildShowcaseViewProj(r.viewProj, r.eyePos, {
      aspect: cw / ch,
      fovY: 0.61,
      eye: [0, 56, 204],
      target: [0, 40, 0],
    });

    const eff = fitting || effectiveOutfit();
    const outfitKey = eff === 'default' ? null : eff;
    const dress = getOutfitPalette(outfitKey);
    const reduced = isReducedMotion();
    const t = reduced ? 0 : time;
    const rimRgb = parseHexColor(dress?.trim || '#a8d4ff', [0.74, 0.86, 1.0]);

    r.clearLights();
    r.addPointLight(36, 62, 52, 165, dress?.scarf || '#ffcf96', 0.85);
    r.addPointLight(-36, 48, 42, 150, '#a8d4ff', 0.65);

    if (!r.beginFrame({
      keyDir: [-0.36, 0.68, 0.64],
      keyColor: [1.02, 0.94, 0.84],
      skyAmb: [0.46, 0.50, 0.62],
      groundAmb: [0.24, 0.20, 0.28],
      rimColor: rimRgb,
    })) return showOutfitArt(canvas);

    const s = r.stack;
    const yaw = wardrobeYaw + (reduced || wardrobeDragId !== null ? 0 : Math.sin(t * 0.65) * 0.34);

    // Midnight-Sapphire & Sunlit-Gold Fitting Pedestal + Starlight Astrolabe Seal & 4 Brass Footlight Lamps
    r.drawShadow(0, -0.5, 0, 38, 24, 0.42);
    s.push().translate(0, -3, 0).scale(46, 5.5, 46);
    r.draw('cylinder', '#162a66', { roughness: 0.42, rim: 0.48, rimColor: '#9ec8ff' });
    s.pop();
    s.push().translate(0, 2.8, 0).rotateX(Math.PI * .5).scale(48, 48, 2.2);
    r.draw('torus', '#ffd86b', { roughness: 0.18, emissive: 0.46, rim: 0.65 });
    s.pop();
    s.push().translate(0, 0.4, 0).rotateX(Math.PI * 0.5).rotateZ(reduced ? 0.25 : t * 0.65).scale(42, 42, 1.4);
    r.draw('ringedDisc', dress?.scarf || '#ffe4a2', { alpha: 0.36, emissive: 0.86, aniso: 0.96, doubleSided: true, depthWrite: false });
    s.pop();
    for (let fl = 0; fl < 4; fl++) {
      const fa = (fl / 4) * Math.PI * 2 + 0.45;
      const fx = Math.cos(fa) * 44, fz = Math.sin(fa) * 44;
      s.push().translate(fx, 3.8, fz).scale(2.8, 2.0, 2.8);
      r.draw('bellDome', '#f2cf88', { roughness: 0.20, emissive: 0.28, doubleSided: true });
      s.pop();
      s.push().translate(Math.cos(fa) * 43, 3.2, Math.sin(fa) * 43).scale(1.6);
      r.draw('lowSphere', '#fff4c8', { emissive: 0.92 });
      s.pop();
      s.push().translate(fx, 5.4, fz);
      draw3DWardrobeCornerAtelierLamp(r, outfitKey || 'postman', fl, t, reduced);
      s.pop();
    }
    s.push().translate(0, 1.0, 47.6);
    draw3DWardrobePedestalFrontispiece(r, outfitKey || 'postman', t, reduced);
    s.pop();

    draw3DAshi(r, {
      body: { x: -10, y: 0, face: 1 },
      presentation: {
        scaleY: 1,
        hop: reduced ? 0 : Math.sin(t * 1.9) * 0.75,
        tilt: 0.02,
        grip: 0,
        clasp: 0,
        arms: {},
      },
      motion: {
        speed: reduced ? 0 : 0.22,
        phase: t * 2.1,
        rise: 0,
        fall: 0,
        landing: 0,
        hem: 0.4,
        satchelAngle: -0.14,
        scarfLift: 1.8,
        scarfWave: reduced ? 0 : Math.sin(t * 2.8) * 2.4,
        legs: [
          { foot: { x: -7, y: 0, angle: 0 } },
          { foot: { x: 7, y: 0, angle: 0 } },
        ],
      },
      faceView: {
        kind: 'neutral',
        blink: !reduced && t % 4.3 > 4.16 ? .12 : 1,
        lookX: reduced ? 0 : .35 + Math.sin(t * 1.4) * .5,
        lookY: -0.6,
        light: '#ffe4a8',
      },
      dress,
      outfit: outfitKey,
      capScene: null,
      capOpen: 0,
      time: t,
      reducedMotion: reduced,
      yaw,
      featherCharges: outfitKey === 'starlight' ? 1 : 0,
      opacity: 1,
      stageKey: outfitKey || 'postman',
    });

    draw3DShiguang(r, {
      soul: {
        x: 33,
        y: -52,
        vx: -12,
        vy: reduced ? 0 : Math.sin(t * 2.3) * 14,
        scale: 0.62,
        alpha: 1,
        pose: 'free',
        layer: 'world',
      },
      game: { energy: 100, emoteTime: 1, level: { theme: { spirit: '#a8d4ff', light: '#ffe3a2' } } },
      time: t,
      reducedMotion: reduced,
      joyful: !reduced && (Math.cos(t * 1.3) < -0.72),
      yaw: -0.46 + (yaw - 0.55) * 0.52,
      stageKey: outfitKey || 'postman',
    });

    draw3DCompanionCat(r, {
      x: 24,
      y: 0,
      bob: reduced ? 0 : Math.sin(t * 2.2) * 0.35,
      tailBend: reduced ? 0 : Math.sin(t * 2.9) * 1.5,
      earLift: 0.55,
      lookX: -0.35,
      lookY: -0.5,
      blink: !reduced && t % 3.9 > 3.78 ? .12 : 1,
      attention: 0.8,
      happy: !reduced && Math.sin(t * 1.65) > 0.76,
      time: t,
      stageKey: outfitKey || 'postman',
    }, -1, .58 + (yaw - 0.55) * 0.5);

    r.stack.push().translate(-30, 0, -22).rotateY((yaw - 0.55) * 0.45);
    draw3DWardrobeAtelierProp(r, outfitKey, t, reduced);
    r.stack.pop();

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);
    ctx.drawImage(r.canvas, 0, 0, cw, ch);
  }

  /** tickWardrobe：封装当前模块的子流程逻辑并维护边界安全。 */
  function tickWardrobe(ts) {
    if (!dialog.open || selectedTab !== 'wardrobe' || isReducedMotion()) {
      stopWardrobePreview();
      if (dialog.open && selectedTab === 'wardrobe') drawWardrobe3D(0);
      return;
    }
    if (!wardrobeLastTick || ts - wardrobeLastTick >= 33) {
      wardrobeElapsed += wardrobeLastTick ? Math.min(0.1, (ts - wardrobeLastTick) / 1000) : 0;
      wardrobeLastTick = ts;
      drawWardrobe3D(wardrobeElapsed);
    }
    if (!$('#wardrobe-3d-canvas')?.hidden) wardrobeRaf = requestAnimationFrame(tickWardrobe);
  }

  /** startWardrobePreview：管理界面弹窗或游戏会话生命周期状态切换。 */
  function startWardrobePreview() {
    stopWardrobePreview();
    drawWardrobe3D(wardrobeElapsed);
    if (dialog.open && selectedTab === 'wardrobe' && !$('#wardrobe-3d-canvas')?.hidden && !isReducedMotion() && typeof requestAnimationFrame === 'function') {
      wardrobeRaf = requestAnimationFrame(tickWardrobe);
    }
  }

  const announce = text => {
    clearTimeout(statusTimer); $('#hub-status').textContent=text;
    statusTimer=setTimeout(()=>{$('#hub-status').textContent='';},5000);
    onNotice?.(text);
  };
  /** commitFestival：校验并持久化当前进度数据到本地存储或导出结构。 */
  function commitFestival() {
    if (!persistFestivalSave(save)) announce('浏览器暂时无法保存，请在设置里导出备份。');
  }
  /** syncUnlocked：同步更新状态数据或刷新关联界面视图。 */
  function syncUnlocked() {
    let changed=false;
    for(const id of tracker.getSave().outfits || []) if(!isFestivalOutfitUnlocked(save,id)) changed=unlockFestivalOutfit(save,id)||changed;
    if(changed)commitFestival();
  }
  /** overview：汇总当前有效游玩时长、星砂余额与节日里程碑可领取状态。 */
  function overview() { return getRewardOverview(tracker.getSave(), {date:new Date(),activeFestivals:active}); }
  /** outfit：读取玩家当前选中的衣橱装扮配置（默认跟随四季星历 auto）。 */
  function outfit() { return save.settings?.selectedOutfit || 'auto'; }
  /** effectiveOutfit：将 auto 装扮解析为当前生效的具体节日装扮或平日邮差装扮。 */
  function effectiveOutfit(festival = null) { return outfit()==='auto' ? (festival?.id || active[0]?.id || 'default') : outfit(); }
  /** portrait：封装当前模块的子流程逻辑并维护边界安全。 */
  function portrait(festival = null,role='ashi') {
    if(role==='light')return './assets/portrait-soul.svg';
    const id=effectiveOutfit(festival);
    return id==='default' ? './assets/portrait-hero.svg' : picture('hero',id);
  }
  /** rewardSummary：封装当前模块的子流程逻辑并维护边界安全。 */
  function rewardSummary(rewards) {
    if(!rewards)return '';
    const parts=[];
    if(rewards.stardust)parts.push('星砂 +'+rewards.stardust);
    for(const [id,count] of Object.entries(rewards.items || {}))if(count)parts.push(itemName(id)+' ×'+count);
    if(rewards.outfits?.length)parts.push(rewards.outfits[0]==='starlight'?'晨星披风':'节日装扮');
    if(rewards.badges?.length)parts.push('收藏徽章');
    return parts.join(' · ');
  }
  /** publishSummary：封装当前模块的子流程逻辑并维护边界安全。 */
  function publishSummary(force=false) {
    const info=overview();
    const summary={festival:active[0] || null,claimable:info.claimableCount,totalSeconds:info.totalSeconds,stardust:info.stardust,outfit:outfit(),portrait:portrait()};
    const key=[active.map(f=>f.id).join(','),info.claimableCount,Math.floor(info.totalSeconds/60),info.stardust,outfit()].join('|');
    if(force || key!==lastSummary){lastSummary=key;onSummary?.(summary);}
  }
  /** updateCalendar：同步更新状态数据或刷新关联界面视图。 */
  function updateCalendar() {
    const next=getActiveFestivals(new Date());
    if(next.map(f=>f.id).join('|')!==active.map(f=>f.id).join('|')){
      active=next;onSeason?.(active[0] || null);onOutfit?.(outfit());
      if(dialog.open)render();publishSummary(true);
    }
  }
  /** renderStories：执行当前视图或图元节点的纯表现层绘制渲染。 */
  function renderStories() {
    const festival=getFestival(selectedId) || FESTIVALS[0];
    const ongoing=active.some(f=>f.id===festival.id);
    const record=getFestivalRecord(save,festival.id,new Date());
    const reward=overview().festivals.find(row=>row.id===festival.id && row.active!==false);
    const streetBroadcast=getFestivalStreetBroadcast(festival.id);
    $('#hub-stories').innerHTML=`<section class="festival-feature" style="--fest-color:${esc(festival.color)};--fest-accent:${esc(festival.accent || festival.color)}"><div class="festival-feature-art"><span class="festival-art-orbit"></span><img class="festival-art-npc" src="${picture('npc',festival.id)}" alt="${esc(festival.npc.name)}" data-festival-npc="${esc(festival.id)}" tabindex="0" role="button" title="轻触聆听节日使者迎宾问候" width="190" height="190"><img class="festival-art-hero" src="${picture('hero',festival.id)}" alt="${esc(festival.name)}装扮的阿拾" data-festival-hero="${esc(festival.id)}" data-hero-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听阿拾佳节新装附言与发条摇篮曲" width="116" height="116"><span class="festival-art-spark" data-festival-spark="${esc(festival.id)}" data-fspark-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听佳节水车两百八吟与岁时朝圣勋阶">✦</span></div><div class="festival-feature-copy"><span class="festival-state ${ongoing?'ongoing':''}" data-festival-broadcast="${esc(festival.id)}" data-broadcast-step="0" tabindex="0" role="button" title="${esc(streetBroadcast)}">${ongoing?'正在发生':'四季回访'} · ${esc(festival.name)}</span><h3 data-festival-feature-title="${esc(festival.id)}" data-ftitle-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听佳节立幡迎客曲与破晓远航勋阶">${esc(festival.title)}</h3><p data-festival-tagline="${esc(festival.id)}" data-ftag-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听佳节星彗百九一谣与岁时朝圣勋阶">${esc(festival.tagline)}</p><div class="festival-meta" data-festival-meta="${esc(festival.id)}" data-meta-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触查看岁华大宗师勋阶与引路三级星阶诗行"><span>2 盏谜灯</span><span>3 份礼物</span><span>专属装扮</span></div><div class="festival-feature-actions"><button class="hub-primary" data-festival-enter="${festival.id}">${record?.completed?'重访故事':'进入故事'} ${svg('arrow')}</button>${ongoing?(reward?.welcome.claimed?`<span class="hub-gift-button" data-claimed-welcome="${esc(festival.id)}" data-cwel-step="0" tabindex="0" role="button" style="cursor:pointer;opacity:.78" title="轻触聆听佳节晶亭两百十二咏与岁时朝圣勋阶">${svg('gift')}见面礼已收好</span>`:`<button class="hub-gift-button" data-festival-welcome="${festival.id}">${svg('gift')}领取见面礼</button>`):''}</div><small data-festival-period="${esc(festival.id)}" data-fperiod-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听佳节长卷百九十颂与岁时朝圣勋阶">${esc(festival.periodLabel)}</small></div></section><div class="hub-section-title"><h3 data-stories-head="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听佳节云雁百九三辞与岁华大宗师勋阶">一年的十封来信</h3><span data-stories-sub="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听佳节踏板留门谣与岁时朝圣勋阶">四季常开</span></div><div class="festival-grid">${FESTIVALS.map(f=>{
      const running=active.some(a=>a.id===f.id),finished=getFestivalRecord(save,f.id,new Date())?.completed;
      return `<button class="festival-card ${f.id===festival.id?'selected':''}" data-festival-select="${f.id}" aria-pressed="${f.id===festival.id}" style="--fest-color:${esc(f.color)}"><img src="${picture('npc',f.id)}" alt="" width="66" height="66" loading="lazy"><span><small>${esc(f.name)}${running?' · 进行中':''}</small><b>${esc(f.title)}</b><em>${finished?'已送达 ✓':esc(f.periodLabel)}</em></span></button>`;
    }).join('')}</div>`;
  }
  /** milestone：封装当前模块的子流程逻辑并维护边界安全。 */
  function milestone(row,kind,event=null) {
    const claim=kind==='base'?`data-reward-base="${row.id}"`:`data-reward-event="${row.id}" data-festival-id="${event.id}" data-event-key="${event.key}"`;
    return `<article class="reward-milestone ${row.claimed?'claimed':row.available?'ready':''}"><div class="reward-milestone-top"><b data-milestone-minutes="${esc(event?.id || '')}" data-mmin-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听佳节观星两百二咏与流金破晓行者勋阶">${minutes(row.seconds)}</b><span data-milestone-status="${esc(event?.id || '')}" data-mstat-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听佳节星琴两百三歌与岁华大宗师勋阶">${row.claimed?'已领取':row.available?'可领取':'累计解锁'}</span></div><h4 data-milestone-title="${esc(event?.id || '')}" data-mtitle-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听佳节双百两百颂与岁华大宗师勋阶">${esc(row.title)}</h4><p data-milestone-rewards="${esc(event?.id || '')}" data-mrew-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听佳节星瀑两百一吟与岁时朝圣勋阶">${esc(rewardSummary(row.rewards))}</p><div class="reward-progress"><i style="width:${Math.min(100,Math.max(0,row.progress*100))}%"></i></div>${row.available?`<button ${claim}>领取礼物</button>`:row.claimed?`<button type="button" data-claimed-milestone="${esc(event?.id || '')}" data-cmile-step="0" aria-disabled="true" style="border-color:#8cb4ff22;background:#0e1b46;color:#8ea4cc" title="轻触聆听佳节牌楼两百十三歌与破晓远航勋阶">已经收好</button>`:`<button type="button" data-pending-milestone="${esc(event?.id || '')}" data-pmile-step="0" aria-disabled="true" style="border-color:#8cb4ff22;background:#0e1b46;color:#8ea4cc" title="轻触聆听佳节牌楼两百十三歌与岁时朝圣勋阶">还差 ${duration(row.remainingSeconds)}</button>`}</article>`;
  }
  /** renderRewards：执行当前视图或图元节点的纯表现层绘制渲染。 */
  function renderRewards() {
    const info=overview();
    $('#hub-rewards').innerHTML=`<div class="reward-overview" data-reward-overview="0" tabindex="0" role="button" style="cursor:pointer" title="轻触查看岁华远航勋阶箴言与使者迎宾祝词"><span class="reward-clock">${svg('clock')}</span><div><small>累计有效游玩</small><strong>${duration(info.totalSeconds)}</strong></div><p>双端旅途互通累计</p></div>
      ${[...info.festivals,...(info.archived || [])].map(event=>`<section class="event-reward-section"><div class="hub-section-title"><h3 data-event-reward-head="${esc(event.id)}" data-evhead-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听佳节望柱引跳箴言与岁华大宗师勋阶">${esc(event.name)}${event.active===false?' · 已结束':''}</h3><span data-event-reward-dur="${esc(event.id)}" data-evdur-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听佳节浮岛百九五歌与岁时朝圣勋阶">已累计 ${duration(event.seconds)}</span></div>${event.welcome?.available?`<div class="welcome-reward"><span data-welcome-label="${esc(event.id)}" data-wlabel-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听佳节灯船两百九谣与岁时朝圣勋阶">${svg('gift')}节日见面礼</span><small data-welcome-summary="${esc(event.id)}" data-wsum-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听佳节灯船两百九谣与破晓远航勋阶">${esc(rewardSummary(event.welcome.rewards))}</small><button data-festival-welcome="${event.id}">领取</button></div>`:''}<div class="reward-grid event-reward-grid">${event.tiers.map(row=>milestone(row,'event',event)).join('')}</div></section>`).join('')}
      <section><div class="hub-section-title"><h3 data-base-reward-head="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听守灯百八五颂与岁时朝圣勋阶">每一段旅途都有礼物</h3><span data-base-reward-sub="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听佳节星门壁灯祝词与破晓远航勋阶">分次累计，不会因休息清零</span></div><div class="reward-grid">${info.base.map(row=>milestone(row,'base')).join('')}</div></section>
      <section class="travel-supply"><div><h3 data-supply-heading="0" tabindex="0" role="button" style="cursor:pointer" title="轻触查看佳节信物典藏勋阶与书签边注">旅途补给</h3><p data-supply-desc="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听佳节星桥百九四吟与信物典藏勋阶">累计两小时后，每多玩30分钟，再收一份补给。</p><small data-supply-reward="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听佳节星帆百九七谣与破晓远航勋阶">${esc(rewardSummary(info.supply?.rewards))}</small></div>${info.supply?.available?`<button data-reward-supply>领取补给 · 待领 ${info.supply.availablePacks} 份</button>`:`<button type="button" data-pending-supply="0" data-psup-step="0" aria-disabled="true" style="opacity:.58" title="轻触聆听佳节牌楼两百十三歌与信物典藏勋阶">还差 ${duration(info.supply?.remainingSeconds || 0)}</button>`}</section>
      <section><div class="hub-section-title"><h3 data-pouch-head="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听佳节尾灯巡游谣与裁云巧匠勋阶">随身邮包</h3><span data-pouch-sub="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听佳节屋檐风铃谣与信物典藏勋阶">星砂可兑换道具</span></div><div class="inventory-grid">${info.inventory.map(item=>`<article class="inventory-card"><img src="${rewardPicture(item.id)}" alt="${esc(item.name)}" data-pouch-curio="${esc(item.id)}" tabindex="0" role="button" title="轻触查看随身邮包奇物铭文" width="72" height="72"><div><h4 data-pouch-item-title="${esc(item.id)}" data-pititle-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听佳节星津两百四颂与信物典藏勋阶">${esc(item.name)} <b>×${item.amount}</b></h4><p data-pouch-item-desc="${esc(item.id)}" data-pidesc-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听佳节星梭两百五歌与信物典藏勋阶">${esc(item.desc)}</p></div><div class="inventory-actions">${(!item.amount || !usable || gameId!=='dream')?`<button type="button" data-unusable-reward="${esc(item.id)}" data-uunuse-step="0" aria-disabled="true" style="opacity:.52" title="轻触聆听佳节望云两百十四颂与信物典藏勋阶">使用</button>`:`<button data-use-reward="${item.id}">使用</button>`}${info.stardust<item.price?`<button type="button" data-unaffordable-reward="${esc(item.id)}" data-uunbuy-step="0" aria-disabled="true" style="opacity:.52" title="轻触聆听佳节望云两百十四颂与破晓远航勋阶">${item.price} 星砂兑换</button>`:`<button data-buy-reward="${item.id}">${item.price} 星砂兑换</button>`}</div></article>`).join('')}</div>${gameId==='survivor'?'<p class="hub-fine-print" data-pouch-fine-print="0" data-pfine-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听佳节星梭两百五歌与破晓远航勋阶">道具用于《掀起你的头盖骨》，两款游戏都能赚取时光礼物。</p>':''}</section>`;
  }
  /** renderWardrobe：执行当前视图或图元节点的纯表现层绘制渲染。 */
  function renderWardrobe() {
    syncUnlocked();
    const chosen=outfit(),season=active[0];
    const outfits=[{id:'auto',name:'跟随节日',caption:season?season.name+'期间自动换装':'平日邮差装扮',owned:true,src:season?picture('hero',season.id):'./assets/portrait-hero.svg'},...FESTIVALS.map(f=>({id:f.id,name:f.name+'装扮',caption:isFestivalOutfitUnlocked(save,f.id)?'已经收进衣橱':'完成故事或活动累计20分钟',owned:isFestivalOutfitUnlocked(save,f.id),src:picture('hero',f.id)})),{id:'starlight',name:'晨星披风',caption:isFestivalOutfitUnlocked(save,'starlight')?'已经收进衣橱':'累计游玩30分钟领取',owned:isFestivalOutfitUnlocked(save,'starlight'),src:picture('hero','starlight')}];
    const currentItem = outfits.find(o => o.id === (fitting || chosen)) || outfits[0];
    const tailorWhisper = getOutfitTailorWhisper(currentItem.id);
    const seamstressNote = getWardrobeSeamstressNote(currentItem.id);
    wardrobeDragId = null;
    wardrobeMoved = false;
    $('#hub-wardrobe').innerHTML=`<div class="wardrobe-showcase"><div class="wardrobe-3d-stage"><canvas id="wardrobe-3d-canvas" tabindex="0" role="img" data-wardrobe-turntable="${esc(currentItem.id)}" data-wturntable-step="0" width="220" height="200" aria-label="阿拾、拾光与橘球的${esc(currentItem.name)}，拖动或左右方向键旋转，Home 复位"></canvas><img id="wardrobe-art" src="${esc(currentItem.src)}" width="180" height="180" alt="${esc(currentItem.name)}" hidden><button type="button" class="wardrobe-twirl-btn" data-wardrobe-twirl="${esc(currentItem.id)}" data-twirl-step="0" aria-label="轻转试衣展台欣赏新衣细节与裁缝附言">↻ 360° · 转身</button></div><div class="wardrobe-heading"><div><span class="festival-kicker" data-wardrobe-kicker="${esc(currentItem.id)}" data-wkicker-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听展台百八十颂与星光工坊勋阶">${fitting ? '试穿中' : '角色衣橱'}</span><h3 data-wardrobe-outfit-title="${esc(currentItem.id)}" data-wtitle-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听三旅伴同心领章誓词与星光工坊勋阶">${esc(currentItem.name)}</h3><p data-wardrobe-note="${esc(currentItem.id)}" data-wnote-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听星湖百九二咏与裁云巧匠勋阶">${esc(fitting ? currentItem.caption : seamstressNote || tailorWhisper)}</p>${fitting ? '<button class="wardrobe-return" type="button" data-return-outfit>返回当前装扮</button>' : ''}</div><span data-wardrobe-count="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听裁云勋阶箴言与阿拾行囊私语">${svg('coat')} ${outfits.filter(o=>o.owned&&o.id!=='auto').length} / 11</span></div></div><div class="wardrobe-grid">${outfits.map(o=>o.owned?`<button class="wardrobe-card ${chosen===o.id?'selected':''}" data-outfit="${o.id}" aria-pressed="${chosen===o.id}"><img src="${o.src}" alt="${esc(o.name)}" width="150" height="150" loading="lazy"><b>${esc(o.name)}</b><small>${chosen===o.id?'正在穿着':esc(o.caption)}</small></button>`:`<article class="wardrobe-card locked ${fitting===o.id?'is-fitting':''}" data-locked-outfit="${esc(o.id)}" tabindex="0" role="button" aria-label="试穿${esc(o.name)}，${esc(o.caption)}" aria-pressed="${fitting===o.id}" title="试穿${esc(o.name)}"><img src="${o.src}" alt="${esc(o.name)}" width="150" height="150" loading="lazy"><b>${esc(o.name)}</b><small>${fitting===o.id?'试穿中':'试穿'}</small></article>`).join('')}</div>`;
    if (dialog.open) startWardrobePreview();
  }
  /** renderCollection：执行当前视图或图元节点的纯表现层绘制渲染。 */
  function renderCollection() {
    const stats=getFestivalStats(save);
    $('#hub-collection').innerHTML=`<div class="collection-heading"><h3 data-collection-head="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听佳节诗灯檐铃小令与岁华大宗师勋阶">四季纪念册</h3><span data-collection-count="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听岁时勋阶箴言与邮猫铜铃私语">${Number(stats.completed || 0)} / 10 个故事送达</span></div><div class="festival-collection-grid">${FESTIVALS.map(f=>{
      const owned=isFestivalOutfitUnlocked(save,f.id),record=getFestivalRecord(save,f.id,new Date());
      const completed=record?.completed || stats.items.some(item=>item.id===f.item.id);
      const touchAttrs=completed?` data-collectible-echo="${esc(f.id)}" data-collectible-step="0" tabindex="0" role="button" title="轻触聆听佳节纪念清音与故事回响"`:` data-pending-collectible="${esc(f.id)}" data-pcoll-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听佳节天灯百九六曲与信物典藏勋阶"`;
      return `<article class="festival-collectible ${completed?'owned':''}"${touchAttrs}><img src="${picture('item',f.id)}" alt="${esc(f.item.name)}" width="82" height="82" loading="lazy"><div><small>${esc(f.name)}</small><h4>${esc(f.item.name)}</h4><p>${completed?esc(f.item.description):'把这封节日来信送到，就能收好它。'}</p><span>${completed?'故事已送达':owned?'装扮已解锁 · 纪念物待收集':'等待一场相遇'}</span></div></article>`;
    }).join('')}</div>`;
    const badges=overview().badges;
    if(badges.length)$('#hub-collection').insertAdjacentHTML('beforeend',`<div class="hub-section-title"><h3 data-badges-head="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听佳节星纱百九八颂与岁华大宗师勋阶">时光徽章</h3><span data-badges-count="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听佳节气球百九九辞与岁时朝圣勋阶">${badges.length} 枚</span></div><div class="time-badges">${badges.map(id=>`<span data-time-badge="${esc(id)}" data-badge-step="0" tabindex="0" role="button" title="轻触聆听时光徽章清音与拾级箴言">${svg('star')}${esc(id==='steady-light'?'一路有光':id==='night-collector'?'星夜收藏家':(getFestival(id.replace(/-friend$/,''))?.name || '')+'守灯人')}</span>`).join('')}</div>`);
  }
  /** render：执行当前视图或图元节点的纯表现层绘制渲染。 */
  function render() {
    stopWardrobePreview();
    const info=overview();
    $('#hub-stardust').textContent=info.stardust;
    $('#hub-reward-dot').hidden=!info.claimableCount;
    for(const button of dialog.querySelectorAll('[data-hub-tab]'))button.setAttribute('aria-pressed',String(button.dataset.hubTab===selectedTab));
    for(const view of dialog.querySelectorAll('.hub-view'))view.hidden=view.id!=='hub-'+selectedTab;
    if(selectedTab==='stories')renderStories();
    if(selectedTab==='rewards')renderRewards();
    if(selectedTab==='wardrobe')renderWardrobe();
    if(selectedTab==='collection')renderCollection();
  }
  /** claim：封装当前模块的子流程逻辑并维护边界安全。 */
  function claim(result) {
    if(!result?.ok){announce(result?.reason || '这份礼物暂时无法领取。');return;}
    for(const id of result.unlockedOutfits || [])unlockFestivalOutfit(save,id);
    commitFestival();render();publishSummary(true);
    dialog.classList.remove('gift-claimed');void dialog.offsetWidth;dialog.classList.add('gift-claimed');
    announce('已收好：'+rewardSummary(result.rewards));
  }

  dialog.addEventListener('pointerdown', event => {
    const canvas = event.target.closest?.('#wardrobe-3d-canvas');
    if (!canvas || event.button !== 0 || wardrobeDragId !== null) return;
    wardrobeMoved = false;
    wardrobeDragId = event.pointerId;
    wardrobeStartX = event.clientX;
    wardrobeStartYaw = wardrobeYaw;
    canvas.setPointerCapture?.(event.pointerId);
  });
  dialog.addEventListener('pointermove', event => {
    if (wardrobeDragId === null || event.pointerId !== wardrobeDragId) return;
    wardrobeMoved ||= Math.abs(event.clientX - wardrobeStartX) > 5;
    wardrobeYaw = wardrobeStartYaw + (event.clientX - wardrobeStartX) * 0.016;
    drawWardrobe3D(wardrobeElapsed);
  });
  const endWardrobeDrag = event => {
    if (wardrobeDragId !== null && (!event || event.pointerId === wardrobeDragId)) wardrobeDragId = null;
  };
  dialog.addEventListener('pointerup', endWardrobeDrag);
  dialog.addEventListener('pointercancel', endWardrobeDrag);
  dialog.addEventListener('lostpointercapture', endWardrobeDrag);
  dialog.addEventListener('dblclick', event => {
    if (!event.target.closest?.('#wardrobe-3d-canvas')) return;
    wardrobeYaw = 0.55;
    drawWardrobe3D(wardrobeElapsed);
  });

  dialog.addEventListener('click',event=>{
    if (event.target.id === 'wardrobe-3d-canvas' && event.detail && wardrobeMoved) {
      wardrobeMoved = false;
      return;
    }
    if(event.target.closest('[data-hub-topup]')){onOpenShop?.('items');return;}
    const twirl=event.target.closest('[data-wardrobe-twirl]');if(twirl){wardrobeYaw+=Math.PI*0.5;drawWardrobe3D(wardrobeElapsed);const oKey=twirl.dataset.wardrobeTwirl || outfit();const step=Number(twirl.dataset.twirlStep || 0);twirl.dataset.twirlStep=String((step+1)%2);const twirlNote=step%2===1?(getOutfitTailorWhisper(oKey) || getWardrobeMirrorTwirlWhisper(oKey)):(getWardrobeMirrorTwirlWhisper(oKey) || getOutfitTailorWhisper(oKey));if(twirlNote)announce(twirlNote);return;}
    const npcHost=event.target.closest('[data-festival-npc]');if(npcHost){const greet=getFestivalNpcGreetingWhisper(npcHost.dataset.festivalNpc);if(greet)announce(greet);return;}
    const heroArt=event.target.closest('[data-festival-hero]');if(heroArt){const fid=heroArt.dataset.festivalHero;const step=Number(heroArt.dataset.heroStep || 0)%2;heroArt.dataset.heroStep=String((step+1)%2);const tailor=getOutfitTailorWhisper(fid) || getWardrobeSeamstressNote(fid);const lullaby=getMusicboxKeyLullabyVerse(fid);const line=step===1?(lullaby || tailor):(tailor || lullaby);if(line)announce(line);return;}
    const festMeta=event.target.closest('[data-festival-meta]');if(festMeta){const fid=festMeta.dataset.festivalMeta;const step=Number(festMeta.dataset.metaStep || 0)%2;festMeta.dataset.metaStep=String((step+1)%2);const stats=getFestivalStats(save);const outfitCount=FESTIVALS.filter(f=>isFestivalOutfitUnlocked(save,f.id)).length;const rObj=getFestivalGrandmasterRank({completed:stats.completed || 0,outfitCount,itemCount:(stats.items || []).length});const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const stepVerse=getExitWayfinderStepstoneVerse(fid);const line=step===1?(stepVerse || primary):(primary || stepVerse);if(line)announce(line);return;}
    const pouchEl=event.target.closest('[data-pouch-curio]');if(pouchEl){const curio=getPouchCurioInscription(pouchEl.dataset.pouchCurio);if(curio)announce(curio);return;}
    const souvenir=event.target.closest('[data-collectible-echo]');if(souvenir){const fid=souvenir.dataset.collectibleEcho;const step=Number(souvenir.dataset.collectibleStep || 0);souvenir.dataset.collectibleStep=String((step+1)%2);const line=step%2===1?(getFestivalCollectibleEcho(fid) || getFestivalSouvenirTouchChime(fid)):(getFestivalSouvenirTouchChime(fid) || getFestivalCollectibleEcho(fid));if(line)announce(line);return;}
    const broadcastEl=event.target.closest('[data-festival-broadcast]');if(broadcastEl){const fid=broadcastEl.dataset.festivalBroadcast;const step=Number(broadcastEl.dataset.broadcastStep || 0);broadcastEl.dataset.broadcastStep=String((step+1)%2);const line=step%2===1?(getExitPortalKeystoneVow(fid) || getFestivalStreetBroadcast(fid)):(getFestivalStreetBroadcast(fid) || getExitPortalKeystoneVow(fid));if(line)announce(line);return;}
    const badgeEl=event.target.closest('[data-time-badge]');if(badgeEl){const bid=badgeEl.dataset.timeBadge;const step=Number(badgeEl.dataset.badgeStep || 0);badgeEl.dataset.badgeStep=String((step+1)%2);const festKey=bid==='steady-light'?0:bid==='night-collector'?5:bid.replace(/-friend$/,'');const proverb=getPlatformStepstoneProverb(festKey);const chime=step%2===1?(proverb || getTimeBadgeTouchChime(bid)):(getTimeBadgeTouchChime(bid) || proverb);if(chime)announce(chime);return;}
    const wardCountEl=event.target.closest('[data-wardrobe-count]');if(wardCountEl){const step=Number(wardCountEl.dataset.wardrobeCount || 0)%2;wardCountEl.dataset.wardrobeCount=String((step+1)%2);const ownedCount=FESTIVALS.filter(f=>isFestivalOutfitUnlocked(save,f.id)).length;const hasStar=isFestivalOutfitUnlocked(save,'starlight');const rObj=getStarlightAtelierRank({outfitCount:ownedCount+(hasStar?1:0),hasStarlight:hasStar});const chosenKey=effectiveOutfit();const tagLine=getAshiRucksackTagWhisper(chosenKey==='default'?0:chosenKey==='starlight'?5:chosenKey);const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(tagLine || primary):(primary || tagLine);if(line)announce(line);return;}
    const collCountEl=event.target.closest('[data-collection-count]');if(collCountEl){const step=Number(collCountEl.dataset.collectionCount || 0)%2;collCountEl.dataset.collectionCount=String((step+1)%2);const stats=getFestivalStats(save);const rObj=getSeasonalPilgrimRank(Number(stats.completed || 0));const festKey=selectedId || active[0]?.id || FESTIVALS[0].id;const bellLine=getCompanionCourierBellWhisper(festKey);const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(bellLine || primary):(primary || bellLine);if(line)announce(line);return;}
    const rewardOverviewEl=event.target.closest('[data-reward-overview]');if(rewardOverviewEl){const step=Number(rewardOverviewEl.dataset.rewardOverview || 0)%2;rewardOverviewEl.dataset.rewardOverview=String((step+1)%2);const stats=getFestivalStats(save);const rObj=getJubileeDawnVoyagerRank({festivalCompleted:Number(stats.completed || 0)});const festKey=selectedId || active[0]?.id || FESTIVALS[0].id;const welcome=getNpcWelcomePedestalBenediction(festKey);const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(welcome || primary):(primary || welcome);if(line)announce(line);return;}
    const supplyHeadEl=event.target.closest('[data-supply-heading]');if(supplyHeadEl){const step=Number(supplyHeadEl.dataset.supplyHeading || 0)%2;supplyHeadEl.dataset.supplyHeading=String((step+1)%2);const stats=getFestivalStats(save);const rObj=getFestivalRelicRank((stats.items || []).length,10);const festKey=selectedId || active[0]?.id || FESTIVALS[0].id;const bookmark=getStoryMemoryBookmarkNote(festKey);const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(bookmark || primary):(primary || bookmark);if(line)announce(line);return;}
    const hubKickerEl=event.target.closest('[data-hub-kicker]');if(hubKickerEl){const step=Number(hubKickerEl.dataset.hubKicker || 0)%2;hubKickerEl.dataset.hubKicker=String((step+1)%2);const ownedCount=FESTIVALS.filter(f=>isFestivalOutfitUnlocked(save,f.id)).length;const rObj=getWardrobeTailorRank(ownedCount,10);const festKey=selectedId || active[0]?.id || FESTIVALS[0].id;const chant=getMovingPlatformFerryChant(festKey);const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(chant || primary):(primary || chant);if(line)announce(line);return;}
    const wardKickerEl=event.target.closest('[data-wardrobe-kicker]');if(wardKickerEl){const step=Number(wardKickerEl.dataset.wkickerStep || 0)%2;wardKickerEl.dataset.wkickerStep=String((step+1)%2);const rawKey=wardKickerEl.dataset.wardrobeKicker || effectiveOutfit();const odeKey=(rawKey==='auto'||rawKey==='default')?(active[0]?.id || 0):(rawKey==='starlight'?5:rawKey);const ode=getTurntableShowcaseCenturyOde(odeKey);const ownedCount=FESTIVALS.filter(f=>isFestivalOutfitUnlocked(save,f.id)).length;const hasStar=isFestivalOutfitUnlocked(save,'starlight');const rObj=getStarlightAtelierRank({outfitCount:ownedCount+(hasStar?1:0),hasStarlight:hasStar});const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(primary || ode):(ode || primary);if(line)announce(line);return;}
    const storiesSubEl=event.target.closest('[data-stories-sub]');if(storiesSubEl){const step=Number(storiesSubEl.dataset.storiesSub || 0)%2;storiesSubEl.dataset.storiesSub=String((step+1)%2);const festKey=selectedId || active[0]?.id || FESTIVALS[0].id;const chime=getPressurePlateFootstepChime(festKey);const stats=getFestivalStats(save);const rObj=getSeasonalPilgrimRank(Number(stats.completed || 0));const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(primary || chime):(chime || primary);if(line)announce(line);return;}
    const pouchSubEl=event.target.closest('[data-pouch-sub]');if(pouchSubEl){const step=Number(pouchSubEl.dataset.pouchSub || 0)%2;pouchSubEl.dataset.pouchSub=String((step+1)%2);const festKey=selectedId || active[0]?.id || FESTIVALS[0].id;const verse=getCheckpointEavesChimeVerse(festKey);const stats=getFestivalStats(save);const rObj=getFestivalRelicRank((stats.items || []).length,10);const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(primary || verse):(verse || primary);if(line)announce(line);return;}
    const baseSubEl=event.target.closest('[data-base-reward-sub]');if(baseSubEl){const step=Number(baseSubEl.dataset.baseRewardSub || 0)%2;baseSubEl.dataset.baseRewardSub=String((step+1)%2);const festKey=selectedId || active[0]?.id || FESTIVALS[0].id;const benediction=getExitSconceLanternBenediction(festKey);const stats=getFestivalStats(save);const rObj=getJubileeDawnVoyagerRank({festivalCompleted:Number(stats.completed || 0)});const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(primary || benediction):(benediction || primary);if(line)announce(line);return;}
    const collHeadEl=event.target.closest('[data-collection-head]');if(collHeadEl){const step=Number(collHeadEl.dataset.collectionHead || 0)%2;collHeadEl.dataset.collectionHead=String((step+1)%2);const festKey=selectedId || active[0]?.id || FESTIVALS[0].id;const sonnet=getPoemLanternEaveSonnet(festKey);const stats=getFestivalStats(save);const outfitCount=FESTIVALS.filter(f=>isFestivalOutfitUnlocked(save,f.id)).length;const rObj=getFestivalGrandmasterRank({completed:stats.completed || 0,outfitCount,itemCount:(stats.items || []).length});const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(primary || sonnet):(sonnet || primary);if(line)announce(line);return;}
    const baseHeadEl=event.target.closest('[data-base-reward-head]');if(baseHeadEl){const step=Number(baseHeadEl.dataset.baseRewardHead || 0)%2;baseHeadEl.dataset.baseRewardHead=String((step+1)%2);const festKey=selectedId || active[0]?.id || FESTIVALS[0].id;const canticle=getNpcSanctuaryLampCanticle(festKey);const stats=getFestivalStats(save);const rObj=getSeasonalPilgrimRank(Number(stats.completed || 0));const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(primary || canticle):(canticle || primary);if(line)announce(line);return;}
    const pouchHeadEl=event.target.closest('[data-pouch-head]');if(pouchHeadEl){const step=Number(pouchHeadEl.dataset.pouchHead || 0)%2;pouchHeadEl.dataset.pouchHead=String((step+1)%2);const festKey=selectedId || active[0]?.id || FESTIVALS[0].id;const chant=getTravelerSternLanternChant(festKey);const ownedCount=FESTIVALS.filter(f=>isFestivalOutfitUnlocked(save,f.id)).length;const rObj=getWardrobeTailorRank(ownedCount,10);const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(primary || chant):(chant || primary);if(line)announce(line);return;}
    const evHeadEl=event.target.closest('[data-event-reward-head]');if(evHeadEl){const step=Number(evHeadEl.dataset.evheadStep || 0)%2;evHeadEl.dataset.evheadStep=String((step+1)%2);const festKey=evHeadEl.dataset.eventRewardHead || selectedId || active[0]?.id || FESTIVALS[0].id;const proverb=getPlatformNewelLanternProverb(festKey);const stats=getFestivalStats(save);const outfitCount=FESTIVALS.filter(f=>isFestivalOutfitUnlocked(save,f.id)).length;const rObj=getFestivalGrandmasterRank({completed:stats.completed || 0,outfitCount,itemCount:(stats.items || []).length});const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(primary || proverb):(proverb || primary);if(line)announce(line);return;}
    const fTitleEl=event.target.closest('[data-festival-feature-title]');if(fTitleEl){const step=Number(fTitleEl.dataset.ftitleStep || 0)%2;fTitleEl.dataset.ftitleStep=String((step+1)%2);const festKey=fTitleEl.dataset.festivalFeatureTitle || selectedId || active[0]?.id || FESTIVALS[0].id;const ballad=getBorrowedStageBannerBallad(festKey);const stats=getFestivalStats(save);const rObj=getJubileeDawnVoyagerRank({festivalCompleted:Number(stats.completed || 0)});const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(primary || ballad):(ballad || primary);if(line)announce(line);return;}
    const wOutfitTitleEl=event.target.closest('[data-wardrobe-outfit-title]');if(wOutfitTitleEl){const step=Number(wOutfitTitleEl.dataset.wtitleStep || 0)%2;wOutfitTitleEl.dataset.wtitleStep=String((step+1)%2);const rawKey=wOutfitTitleEl.dataset.wardrobeOutfitTitle || effectiveOutfit();const vowKey=(rawKey==='auto'||rawKey==='default')?(active[0]?.id || 0):(rawKey==='starlight'?5:rawKey);const vow=getPostmasterBroochFellowshipVow(vowKey);const ownedCount=FESTIVALS.filter(f=>isFestivalOutfitUnlocked(save,f.id)).length;const hasStar=isFestivalOutfitUnlocked(save,'starlight');const rObj=getStarlightAtelierRank({outfitCount:ownedCount+(hasStar?1:0),hasStarlight:hasStar});const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(primary || vow):(vow || primary);if(line)announce(line);return;}
    const fPeriodEl=event.target.closest('[data-festival-period]');if(fPeriodEl){const step=Number(fPeriodEl.dataset.fperiodStep || 0)%2;fPeriodEl.dataset.fperiodStep=String((step+1)%2);const festKey=fPeriodEl.dataset.festivalPeriod || selectedId || active[0]?.id || FESTIVALS[0].id;const ode=getPanoramicScrollVistaOde(festKey);const stats=getFestivalStats(save);const rObj=getSeasonalPilgrimRank(Number(stats.completed || 0));const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(primary || ode):(ode || primary);if(line)announce(line);return;}
    const fTagEl=event.target.closest('[data-festival-tagline]');if(fTagEl){const step=Number(fTagEl.dataset.ftagStep || 0)%2;fTagEl.dataset.ftagStep=String((step+1)%2);const festKey=fTagEl.dataset.festivalTagline || selectedId || active[0]?.id || FESTIVALS[0].id;const ballad=getWishingCometThresholdBallad(festKey);const stats=getFestivalStats(save);const rObj=getSeasonalPilgrimRank(Number(stats.completed || 0));const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(primary || ballad):(ballad || primary);if(line)announce(line);return;}
    const wNoteEl=event.target.closest('[data-wardrobe-note]');if(wNoteEl){const step=Number(wNoteEl.dataset.wnoteStep || 0)%2;wNoteEl.dataset.wnoteStep=String((step+1)%2);const rawKey=wNoteEl.dataset.wardrobeNote || effectiveOutfit();const canticleKey=(rawKey==='auto'||rawKey==='default')?(active[0]?.id || 0):(rawKey==='starlight'?5:rawKey);const canticle=getStarlakeSundialSpurCanticle(canticleKey);const ownedCount=FESTIVALS.filter(f=>isFestivalOutfitUnlocked(save,f.id)).length;const rObj=getWardrobeTailorRank(ownedCount,10);const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(primary || canticle):(canticle || primary);if(line)announce(line);return;}
    const sHeadEl=event.target.closest('[data-stories-head]');if(sHeadEl){const step=Number(sHeadEl.dataset.storiesHead || 0)%2;sHeadEl.dataset.storiesHead=String((step+1)%2);const festKey=selectedId || active[0]?.id || FESTIVALS[0].id;const sonnet=getHorizonFlockTiaraSonnet(festKey);const stats=getFestivalStats(save);const outfitCount=FESTIVALS.filter(f=>isFestivalOutfitUnlocked(save,f.id)).length;const rObj=getFestivalGrandmasterRank({completed:stats.completed || 0,outfitCount,itemCount:(stats.items || []).length});const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(primary || sonnet):(sonnet || primary);if(line)announce(line);return;}
    const supplyDescEl=event.target.closest('[data-supply-desc]');if(supplyDescEl){const step=Number(supplyDescEl.dataset.supplyDesc || 0)%2;supplyDescEl.dataset.supplyDesc=String((step+1)%2);const festKey=selectedId || active[0]?.id || FESTIVALS[0].id;const lyric=getSkybridgeMilestoneChimeLyric(festKey);const stats=getFestivalStats(save);const rObj=getFestivalRelicRank((stats.items || []).length,10);const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(primary || lyric):(lyric || primary);if(line)announce(line);return;}
    const evDurEl=event.target.closest('[data-event-reward-dur]');if(evDurEl){const step=Number(evDurEl.dataset.evdurStep || 0)%2;evDurEl.dataset.evdurStep=String((step+1)%2);const festKey=evDurEl.dataset.eventRewardDur || selectedId || active[0]?.id || FESTIVALS[0].id;const ode=getFloatingIsletWristwatchOde(festKey);const stats=getFestivalStats(save);const rObj=getSeasonalPilgrimRank(Number(stats.completed || 0));const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(primary || ode):(ode || primary);if(line)announce(line);return;}
    const pendCollEl=event.target.closest('[data-pending-collectible]');if(pendCollEl){const step=Number(pendCollEl.dataset.pcollStep || 0)%2;pendCollEl.dataset.pcollStep=String((step+1)%2);const festKey=pendCollEl.dataset.pendingCollectible || selectedId || active[0]?.id || FESTIVALS[0].id;const chant=getWishingLanternNewelChant(festKey);const stats=getFestivalStats(save);const rObj=getFestivalRelicRank((stats.items || []).length,10);const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(primary || chant):(chant || primary);if(line)announce(line);return;}
    const supRewEl=event.target.closest('[data-supply-reward]');if(supRewEl){const step=Number(supRewEl.dataset.supplyReward || 0)%2;supRewEl.dataset.supplyReward=String((step+1)%2);const festKey=selectedId || active[0]?.id || FESTIVALS[0].id;const ballad=getStarSkiffFeatherClipBallad(festKey);const stats=getFestivalStats(save);const rObj=getJubileeDawnVoyagerRank({festivalCompleted:Number(stats.completed || 0)});const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(primary || ballad):(ballad || primary);if(line)announce(line);return;}
    const bHeadEl=event.target.closest('[data-badges-head]');if(bHeadEl){const step=Number(bHeadEl.dataset.badgesHead || 0)%2;bHeadEl.dataset.badgesHead=String((step+1)%2);const festKey=selectedId || active[0]?.id || FESTIVALS[0].id;const canticle=getAuroraVeilEarclipCanticle(festKey);const stats=getFestivalStats(save);const outfitCount=FESTIVALS.filter(f=>isFestivalOutfitUnlocked(save,f.id)).length;const rObj=getFestivalGrandmasterRank({completed:stats.completed || 0,outfitCount,itemCount:(stats.items || []).length});const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(primary || canticle):(canticle || primary);if(line)announce(line);return;}
    const bCountEl=event.target.closest('[data-badges-count]');if(bCountEl){const step=Number(bCountEl.dataset.badgesCount || 0)%2;bCountEl.dataset.badgesCount=String((step+1)%2);const festKey=selectedId || active[0]?.id || FESTIVALS[0].id;const sonnet=getPostalBalloonTasselSonnet(festKey);const stats=getFestivalStats(save);const rObj=getSeasonalPilgrimRank(Number(stats.completed || 0));const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(primary || sonnet):(sonnet || primary);if(line)announce(line);return;}
    const mTitleEl=event.target.closest('[data-milestone-title]');if(mTitleEl){const step=Number(mTitleEl.dataset.mtitleStep || 0)%2;mTitleEl.dataset.mtitleStep=String((step+1)%2);const festKey=mTitleEl.dataset.milestoneTitle || selectedId || active[0]?.id || FESTIVALS[0].id;const anthem=getBicentennialDawnAstrolabeAnthem(festKey);const stats=getFestivalStats(save);const outfitCount=FESTIVALS.filter(f=>isFestivalOutfitUnlocked(save,f.id)).length;const rObj=getFestivalGrandmasterRank({completed:stats.completed || 0,outfitCount,itemCount:(stats.items || []).length});const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(primary || anthem):(anthem || primary);if(line)announce(line);return;}
    const mRewEl=event.target.closest('[data-milestone-rewards]');if(mRewEl){const step=Number(mRewEl.dataset.mrewStep || 0)%2;mRewEl.dataset.mrewStep=String((step+1)%2);const festKey=mRewEl.dataset.milestoneRewards || selectedId || active[0]?.id || FESTIVALS[0].id;const lyric=getStarfallCascadeAnkletLyric(festKey);const stats=getFestivalStats(save);const rObj=getSeasonalPilgrimRank(Number(stats.completed || 0));const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(primary || lyric):(lyric || primary);if(line)announce(line);return;}
    const mMinEl=event.target.closest('[data-milestone-minutes]');if(mMinEl){const step=Number(mMinEl.dataset.mminStep || 0)%2;mMinEl.dataset.mminStep=String((step+1)%2);const festKey=mMinEl.dataset.milestoneMinutes || selectedId || active[0]?.id || FESTIVALS[0].id;const lyric=getObservatoryWeathervaneLyric(festKey);const stats=getFestivalStats(save);const rObj=getJubileeDawnVoyagerRank({festivalCompleted:Number(stats.completed || 0)});const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(primary || lyric):(lyric || primary);if(line)announce(line);return;}
    const mStatEl=event.target.closest('[data-milestone-status]');if(mStatEl){const step=Number(mStatEl.dataset.mstatStep || 0)%2;mStatEl.dataset.mstatStep=String((step+1)%2);const festKey=mStatEl.dataset.milestoneStatus || selectedId || active[0]?.id || FESTIVALS[0].id;const song=getCarillonGirdleSong(festKey);const stats=getFestivalStats(save);const outfitCount=FESTIVALS.filter(f=>isFestivalOutfitUnlocked(save,f.id)).length;const rObj=getFestivalGrandmasterRank({completed:stats.completed || 0,outfitCount,itemCount:(stats.items || []).length});const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(primary || song):(song || primary);if(line)announce(line);return;}
    const pItemTitleEl=event.target.closest('[data-pouch-item-title]');if(pItemTitleEl){const step=Number(pItemTitleEl.dataset.pititleStep || 0)%2;pItemTitleEl.dataset.pititleStep=String((step+1)%2);const festKey=selectedId || active[0]?.id || FESTIVALS[0].id;const ode=getHarborJettyEpauletteOde(festKey);const stats=getFestivalStats(save);const rObj=getFestivalRelicRank((stats.items || []).length,10);const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(primary || ode):(ode || primary);if(line)announce(line);return;}
    const wTurnEl=event.target.closest('[data-wardrobe-turntable]');if(wTurnEl){const step=Number(wTurnEl.dataset.wturntableStep || 0)%2;wTurnEl.dataset.wturntableStep=String((step+1)%2);const rawKey=wTurnEl.dataset.wardrobeTurntable;const festKey=(rawKey && rawKey!=='auto' && rawKey!=='starlight')?rawKey:(selectedId || active[0]?.id || FESTIVALS[0].id);const ode=getHarborJettyEpauletteOde(festKey);const outfitCount=FESTIVALS.filter(f=>isFestivalOutfitUnlocked(save,f.id)).length;const rObj=getStarlightAtelierRank({outfitCount,hasStarlight:isFestivalOutfitUnlocked(save,'starlight')});const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(primary || ode):(ode || primary);if(line)announce(line);return;}
    const pItemDescEl=event.target.closest('[data-pouch-item-desc]');if(pItemDescEl){const step=Number(pItemDescEl.dataset.pidescStep || 0)%2;pItemDescEl.dataset.pidescStep=String((step+1)%2);const festKey=selectedId || active[0]?.id || FESTIVALS[0].id;const ballad=getZeppelinCorbelBallad(festKey);const stats=getFestivalStats(save);const rObj=getFestivalRelicRank((stats.items || []).length,10);const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(primary || ballad):(ballad || primary);if(line)announce(line);return;}
    const pFineEl=event.target.closest('[data-pouch-fine-print]');if(pFineEl){const step=Number(pFineEl.dataset.pfineStep || 0)%2;pFineEl.dataset.pfineStep=String((step+1)%2);const festKey=selectedId || active[0]?.id || FESTIVALS[0].id;const ballad=getZeppelinCorbelBallad(festKey);const stats=getFestivalStats(save);const rObj=getJubileeDawnVoyagerRank({festivalCompleted:Number(stats.completed || 0)});const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(primary || ballad):(ballad || primary);if(line)announce(line);return;}
    const fSparkEl=event.target.closest('[data-festival-spark]');if(fSparkEl){const step=Number(fSparkEl.dataset.fsparkStep || 0)%2;fSparkEl.dataset.fsparkStep=String((step+1)%2);const festKey=fSparkEl.dataset.festivalSpark || selectedId || active[0]?.id || FESTIVALS[0].id;const chant=getWaterwheelPostcapChant(festKey);const stats=getFestivalStats(save);const rObj=getSeasonalPilgrimRank(Number(stats.completed || 0),FESTIVALS.length);const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(primary || chant):(chant || primary);if(line)announce(line);return;}
    const wLabelEl=event.target.closest('[data-welcome-label]');if(wLabelEl){const step=Number(wLabelEl.dataset.wlabelStep || 0)%2;wLabelEl.dataset.wlabelStep=String((step+1)%2);const festKey=wLabelEl.dataset.welcomeLabel || selectedId || active[0]?.id || FESTIVALS[0].id;const ballad=getLightshipCuffBallad(festKey);const stats=getFestivalStats(save);const rObj=getSeasonalPilgrimRank(Number(stats.completed || 0),FESTIVALS.length);const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(primary || ballad):(ballad || primary);if(line)announce(line);return;}
    const wSumEl=event.target.closest('[data-welcome-summary]');if(wSumEl){const step=Number(wSumEl.dataset.wsumStep || 0)%2;wSumEl.dataset.wsumStep=String((step+1)%2);const festKey=wSumEl.dataset.welcomeSummary || selectedId || active[0]?.id || FESTIVALS[0].id;const ballad=getLightshipCuffBallad(festKey);const stats=getFestivalStats(save);const rObj=getJubileeDawnVoyagerRank({festivalCompleted:Number(stats.completed || 0)});const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(primary || ballad):(ballad || primary);if(line)announce(line);return;}
    const hubHeadEl=event.target.closest('#festival-hub-title[data-hub-heading]');if(hubHeadEl){const step=Number(hubHeadEl.dataset.hubHeading || 0)%2;hubHeadEl.dataset.hubHeading=String((step+1)%2);const festKey=selectedId || active[0]?.id || FESTIVALS[0].id;const anthem=getOrreryRotundaAnthem(festKey);const stats=getFestivalStats(save);const outfitCount=FESTIVALS.filter(f=>isFestivalOutfitUnlocked(save,f.id)).length;const rObj=getFestivalGrandmasterRank({completed:stats.completed || 0,outfitCount,itemCount:(stats.items || []).length});const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(primary || anthem):(anthem || primary);if(line)announce(line);return;}
    const sdNumEl=event.target.closest('#hub-stardust[data-hub-stardust-num]');if(sdNumEl){const step=Number(sdNumEl.dataset.hubStardustNum || 0)%2;sdNumEl.dataset.hubStardustNum=String((step+1)%2);const festKey=selectedId || active[0]?.id || FESTIVALS[0].id;const song=getSwanGliderCuffSong(festKey);const stats=getFestivalStats(save);const rObj=getJubileeDawnVoyagerRank({festivalCompleted:Number(stats.completed || 0)});const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(primary || song):(song || primary);if(line)announce(line);return;}
    const sdUnitEl=event.target.closest('[data-hub-stardust-unit]');if(sdUnitEl){const step=Number(sdUnitEl.dataset.hubStardustUnit || 0)%2;sdUnitEl.dataset.hubStardustUnit=String((step+1)%2);const festKey=selectedId || active[0]?.id || FESTIVALS[0].id;const song=getSwanGliderCuffSong(festKey);const stats=getFestivalStats(save);const rObj=getFestivalRelicRank((stats.items || []).length,10);const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(primary || song):(song || primary);if(line)announce(line);return;}
    const cWelEl=event.target.closest('[data-claimed-welcome]');if(cWelEl){const step=Number(cWelEl.dataset.cwelStep || 0)%2;cWelEl.dataset.cwelStep=String((step+1)%2);const festKey=cWelEl.dataset.claimedWelcome || selectedId || active[0]?.id || FESTIVALS[0].id;const canticle=getMusicboxGazeboCanticle(festKey);const stats=getFestivalStats(save);const rObj=getSeasonalPilgrimRank(Number(stats.completed || 0),FESTIVALS.length);const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(primary || canticle):(canticle || primary);if(line)announce(line);return;}
    const fittingCard = event.target.closest('[data-locked-outfit]');
    if (fittingCard || event.target.closest('[data-return-outfit]')) {
      const key = fittingCard?.dataset.lockedOutfit || '';
      if (key && key !== 'starlight' && !getFestival(key)) return;
      fitting = key;
      wardrobeYaw = .55;
      renderWardrobe();
      $('#hub-wardrobe').scrollTop = 0;
      const target = $('#wardrobe-3d-canvas');
      (target.hidden ? $('[data-wardrobe-outfit-title]') : target).focus({preventScroll:true});
      return;
    }
    const cMileEl=event.target.closest('[data-claimed-milestone]');if(cMileEl){const step=Number(cMileEl.dataset.cmileStep || 0)%2;cMileEl.dataset.cmileStep=String((step+1)%2);const festKey=cMileEl.dataset.claimedMilestone || selectedId || active[0]?.id || FESTIVALS[0].id;const ballad=getTideArchwayHemsongBallad(festKey);const stats=getFestivalStats(save);const rObj=getJubileeDawnVoyagerRank({festivalCompleted:Number(stats.completed || 0)});const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(primary || ballad):(ballad || primary);if(line)announce(line);return;}
    const pMileEl=event.target.closest('[data-pending-milestone]');if(pMileEl){const step=Number(pMileEl.dataset.pmileStep || 0)%2;pMileEl.dataset.pmileStep=String((step+1)%2);const festKey=pMileEl.dataset.pendingMilestone || selectedId || active[0]?.id || FESTIVALS[0].id;const ballad=getTideArchwayHemsongBallad(festKey);const stats=getFestivalStats(save);const rObj=getSeasonalPilgrimRank(Number(stats.completed || 0),FESTIVALS.length);const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(primary || ballad):(ballad || primary);if(line)announce(line);return;}
    const pSupEl=event.target.closest('[data-pending-supply]');if(pSupEl){const step=Number(pSupEl.dataset.psupStep || 0)%2;pSupEl.dataset.psupStep=String((step+1)%2);const festKey=selectedId || active[0]?.id || FESTIVALS[0].id;const ballad=getTideArchwayHemsongBallad(festKey);const stats=getFestivalStats(save);const rObj=getFestivalRelicRank((stats.items || []).length,10);const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(primary || ballad):(ballad || primary);if(line)announce(line);return;}
    const uUseEl=event.target.closest('[data-unusable-reward]');if(uUseEl){const step=Number(uUseEl.dataset.uunuseStep || 0)%2;uUseEl.dataset.uunuseStep=String((step+1)%2);const festKey=selectedId || active[0]?.id || FESTIVALS[0].id;const ode=getPosthousePagodaSwivelOde(festKey);const stats=getFestivalStats(save);const rObj=getFestivalRelicRank((stats.items || []).length,10);const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(primary || ode):(ode || primary);if(line)announce(line);return;}
    const uBuyEl=event.target.closest('[data-unaffordable-reward]');if(uBuyEl){const step=Number(uBuyEl.dataset.uunbuyStep || 0)%2;uBuyEl.dataset.uunbuyStep=String((step+1)%2);const festKey=selectedId || active[0]?.id || FESTIVALS[0].id;const ode=getPosthousePagodaSwivelOde(festKey);const stats=getFestivalStats(save);const rObj=getJubileeDawnVoyagerRank({festivalCompleted:Number(stats.completed || 0)});const primary=rObj?.motto?('✦ '+rObj.rank+' · '+rObj.motto):'';const line=step===1?(primary || ode):(ode || primary);if(line)announce(line);return;}
    const tab=event.target.closest('[data-hub-tab]');if(tab){
      fitting='';
      selectedTab=tab.dataset.hubTab;
      $('#hub-status').textContent='';
      render();
      $('.hub-view:not([hidden])').scrollTop=0;
      return;
    }
    if(event.target.closest('.hub-close')){dialog.close();return;}
    const select=event.target.closest('[data-festival-select]');if(select){selectedId=select.dataset.festivalSelect;renderStories();$('#hub-stories').scrollTop=0;$('#hub-stories [data-festival-enter]')?.focus({preventScroll:true});return;}
    const enter=event.target.closest('[data-festival-enter]');if(enter){onLaunch?.(enter.dataset.festivalEnter);return;}
    const welcome=event.target.closest('[data-festival-welcome]');if(welcome){claim(tracker.claimWelcome(welcome.dataset.festivalWelcome,new Date()));return;}
    if(event.target.closest('[data-reward-supply]')){claim(tracker.claimSupply());return;}
    const base=event.target.closest('[data-reward-base]');if(base){claim(tracker.claimBase(base.dataset.rewardBase));return;}
    const tier=event.target.closest('[data-reward-event]');if(tier){claim(typeof tracker.claimFestivalKey==='function'?tracker.claimFestivalKey(tier.dataset.eventKey,tier.dataset.rewardEvent):tracker.claimFestival(tier.dataset.festivalId,tier.dataset.rewardEvent,new Date()));return;}
    const costume=event.target.closest('[data-outfit]');if(costume){if(equipFestivalOutfit(save,costume.dataset.outfit)){fitting='';commitFestival();onOutfit?.(outfit());renderWardrobe();publishSummary(true);}return;}
    const buy=event.target.closest('[data-buy-reward]');if(buy){const result=tracker.purchase(buy.dataset.buyReward);renderRewards();publishSummary(true);announce(result.ok?'已兑换 '+itemName(buy.dataset.buyReward):result.reason);return;}
    const use=event.target.closest('[data-use-reward]');if(use){
      const id=use.dataset.useReward;
      if(!tracker.getSave().inventory[id]){announce('邮包里还没有这件道具。');return;}
      if(!tracker.consumeIf(id,()=>onUseItem?.(id)===true)){announce('现在不需要这件道具，已经替你留在邮包。');return;}
      renderRewards();publishSummary(true);announce('已使用 '+itemName(id));
    }
  });
  dialog.addEventListener('close',()=>{wardrobeDragId=null;stopWardrobePreview();queueMicrotask(()=>onClose?.());});
  dialog.addEventListener('keydown',event=>{
    event.stopPropagation();
    if(event.target?.id==='wardrobe-3d-canvas'){
      if(event.key==='ArrowLeft'){event.preventDefault();wardrobeYaw-=0.22;drawWardrobe3D(wardrobeElapsed);return;}
      if(event.key==='ArrowRight'){event.preventDefault();wardrobeYaw+=0.22;drawWardrobe3D(wardrobeElapsed);return;}
      if(event.key==='Home' || event.key==='0'){event.preventDefault();wardrobeYaw=0.55;drawWardrobe3D(wardrobeElapsed);return;}
    }
    if(event.key==='Enter' || event.key===' '){
      const souvenir=event.target.closest?.('[data-festival-npc],[data-collectible-echo],[data-festival-broadcast],[data-time-badge],[data-pouch-curio],[data-wardrobe-count],[data-collection-count],[data-reward-overview],[data-festival-hero],[data-festival-meta],[data-supply-heading],[data-hub-kicker],[data-wardrobe-kicker],[data-stories-sub],[data-pouch-sub],[data-base-reward-sub],[data-collection-head],[data-base-reward-head],[data-pouch-head],[data-event-reward-head],[data-festival-feature-title],[data-wardrobe-outfit-title],[data-festival-period],[data-festival-tagline],[data-wardrobe-note],[data-stories-head],[data-supply-desc],[data-event-reward-dur],[data-pending-collectible],[data-supply-reward],[data-badges-head],[data-badges-count],[data-milestone-title],[data-milestone-rewards],[data-milestone-minutes],[data-milestone-status],[data-pouch-item-title],[data-wardrobe-turntable],[data-pouch-item-desc],[data-pouch-fine-print],[data-festival-spark],[data-welcome-label],[data-welcome-summary],#festival-hub-title[data-hub-heading],#hub-stardust[data-hub-stardust-num],[data-hub-stardust-unit],[data-claimed-welcome],[data-locked-outfit],[data-claimed-milestone],[data-pending-milestone],[data-pending-supply],[data-unusable-reward],[data-unaffordable-reward]');
      if(souvenir){event.preventDefault();souvenir.click();}
    }
  });
  /** activity：封装当前模块的子流程逻辑并维护边界安全。 */
  function activity(event) {
    if(event.type==='pointerdown')pointers.add(event.pointerId);
    if(event.type==='keydown' && !event.metaKey && !event.ctrlKey && !event.altKey)keyboard.add(event.code);
    lastActivity=performance.now();
  }
  const up=event=>{pointers.delete(event.pointerId);keyboard.delete(event.code);};
  document.addEventListener('pointerdown',activity,{passive:true});
  document.addEventListener('pointerup',up,{passive:true});
  document.addEventListener('pointercancel',up,{passive:true});
  document.addEventListener('keydown',activity);
  document.addEventListener('keyup',up);
  const blur=()=>{pointers.clear();keyboard.clear();if(lastSnapshot)tracker.track({...lastSnapshot,playing:false,visible:false,date:new Date()});tracker.flush();};
  window.addEventListener('blur',blur);
  const visibility=()=>{if(document.hidden)blur();else{tracker.refresh();save=loadFestivalSave();syncUnlocked();updateCalendar();onOutfit?.(outfit());publishSummary(true);if(dialog.open)render();}};
  document.addEventListener('visibilitychange',visibility);
  const storage=event=>{if(event.key==='tougaigu.festivals.v1' || event.key==='tougaigu.rewards.v1'){tracker.refresh();save=loadFestivalSave();syncUnlocked();onOutfit?.(outfit());publishSummary(true);if(dialog.open)render();}};
  window.addEventListener('storage',storage);
  const clockTimer=setInterval(updateCalendar,60000);
  syncUnlocked();

  return {
    open(tab='stories',festivalId) {
      tracker.refresh();save=loadFestivalSave();syncUnlocked();updateCalendar();
      selectedTab=['stories','rewards','wardrobe','collection'].includes(tab)?tab:'stories';
      if(getFestival(festivalId))selectedId=festivalId;
      else if(tab==='stories')selectedId=active[0]?.id || selectedId;
      wardrobeYaw = 0.55;
      fitting = '';
      render();$('#hub-status').textContent='';dialog.scrollTop=0;
      if(onOpen)onOpen('#festival-hub');else dialog.showModal();
      $('.hub-view:not([hidden])').scrollTop=0;
      if (selectedTab === 'wardrobe') startWardrobePreview();
    },
    tick({sessionId,time,playing,usable:canUse=false}) {
      usable=canUse;
      const recent=performance.now()-lastActivity<90000 || pointers.size>0 || keyboard.size>0;
      lastSnapshot={sessionId,time,playing:playing&&recent,visible:!document.hidden,activeFestivalIds:active.map(f=>f.id)};
      tracker.track({...lastSnapshot,date:new Date()});
      if(performance.now()-lastRender>1000){lastRender=performance.now();publishSummary();}
    },
    setUsable(value){usable=Boolean(value);},
    getSeason:()=>active[0] || null,
    getActive:()=>[...active],
    getOutfit:outfit,
    portrait,
    getRecord:id=>getFestivalRecord(save,id,new Date()),
    complete(id,result){const outcome=recordFestivalComplete(save,id,result,new Date());commitFestival();publishSummary(true);return outcome;},
    solvePuzzle(id,puzzleId,assisted){recordFestivalPuzzle(save,id,puzzleId,assisted,new Date());commitFestival();},
    choose(id,choiceId){const okay=recordFestivalChoice(save,id,choiceId,new Date());if(okay)commitFestival();return okay;},
    exportState(){tracker.flush();return {festivals:validateFestivalSave(save),rewards:validateRewardSave(tracker.getSave())};},
    importState(next){if(next?.festivals){save=validateFestivalSave(next.festivals);commitFestival();}if(next?.rewards)tracker.replace(validateRewardSave(next.rewards));syncUnlocked();onOutfit?.(outfit());publishSummary(true);},
    refresh(){tracker.refresh();save=loadFestivalSave();syncUnlocked();publishSummary(true);if(dialog.open)render();},
    useRewardItem(id){
      tracker.refresh();
      if(!tracker.getSave().inventory[id])return false;
      const ok=tracker.consumeIf(id,()=>onUseItem?.(id)===true);
      if(ok){publishSummary(true);if(dialog.open)render();announce('已使用 '+itemName(id));}
      return ok;
    },
    summary:()=>{publishSummary(true);},
    flush:()=>tracker.flush(),
    close:()=>dialog.close(),
    destroy(){motionMedia?.removeEventListener?.('change', syncWardrobeMotion);stopWardrobePreview();clearInterval(clockTimer);clearTimeout(statusTimer);tracker.flush();tracker.destroy?.();dialog.remove();document.removeEventListener('pointerdown',activity);document.removeEventListener('pointerup',up);document.removeEventListener('pointercancel',up);document.removeEventListener('keydown',activity);document.removeEventListener('keyup',up);window.removeEventListener('blur',blur);window.removeEventListener('storage',storage);document.removeEventListener('visibilitychange',visibility);},
  };
}
