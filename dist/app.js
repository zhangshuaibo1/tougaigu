import { ArenaGame, drawSkull } from './engine.js';
import { attachArena3DStage, render3DSurvivorPortrait, render3DEnemyPortrait } from './arena-3d-stage.js';
import { mountGameShell } from './game-shell.js';
import { createRewardTracker, getRewardOverview } from './play-rewards.js';
import { SURVIVOR_TACTICAL_ITEMS, loadCommerceSave, persistCommerceSave, consumeTacticalItem, getStarPassStatus, getStorePromoBadge } from './commerce.js';
import { getFestival, getActiveFestivals } from './dream-festivals.js';
import { CHARACTERS, UPGRADES, SYNERGIES, META_UPGRADES, ACHIEVEMENTS, ENEMIES, HERO_QUOTES, HERO_AFFINITIES, ASTRAL_WONDERS_LORE, BOSS_STAGE_LORE, MODE_STAR_PROLOGUES, SYNERGY_LORE, ENEMY_LORE, UPGRADE_WHISPERS, META_LORE, ACHIEVEMENT_EPIGRAPHS, EVOLUTION_EPIGRAPHS, getHeroStarVow, getHeroNightWatchDiary, getNightWatchSentinelRank, getAstralWonderFieldNote, getCosmicCartographerRank, getBossStageRedemptionEpilogue, getDawnRedeemerRank, getSynergyAwakeningChronicle, getSuperweaponMaestroRank, getAchievementCoronationToast, getStarLaureateHallRank, getWorkshopCraftChronicle, getStarforgeGrandmasterRank, getChronicleKeeperMarginalia, getStarScriptoriumRank, getEnemyPeaceEpilogue, getDawnPeacekeeperRank, getModeJubileeEpigraph, getShrineBlessingInscription, getJubileeStarAdmiralRank, getUpgradeConstellationNote, getConstellationWeaverRank, getDailyWeekdayConstellation, getCelestialArbiterRank, getWaveMilestoneDispatch, getStarWaveCommanderRank, getAstralSanctuaryChant, getHeroEvolutionBallad, getSanctuaryHierophantRank, getHeroCrestChronicle, getWaveBeaconBenediction, getStarlightVanguardRank, getHeroSilhouetteMantra, getSolarHaloChampionRank, getStarMewExpeditionDiary, getAstralCompanionSovereignRank, getHeroCrownRegaliaBallad, getAstralSovereignCrownRank, getStarOrbitArsenalHymn, getCelestialNavigatorRank, getThunderArcBallad, getStormStarlightMarshalRank, getEnemyCounterTactic, getEnemyStarTrophyNote, getEnemyDawnOriginStory, getMetaMasterySeal, getComboStreakEpithet, getSynergyConstellationEpigraph, getPantheonAchievementHall, getChronicleArchivistRank, getStarLoreChroniclerRank, getWorkshopArtificerRank, getBestiaryWardenRank, getDailyAstrologerRank, getEndlessVoyagerRank, getHeroFellowshipRank, getBoneTreasuryRank, getArsenalAscendantRank, getScoreSovereignRank, getCentennialStarPantheonRank, getExpeditionVanguardRank, getSlayerLegendRank, getSynergyScholarRank, getAstralWonderSeekerRank, getTacticalQuartermasterRank, getNemesisHunterRank, getFrenzyStreakRank, getUpgradeOracleRank, getStarMewBondRank, getTacticalRelicOriginTale, getRelicAlchemistRank, getUpgradeMasterySeal, getRunRankTitle, getAstralWonderVerse, getWaveOmenEpigraph, getModeTacticalCadence, getDawnPostDispatch, getTacticalRelicInscription, getCareerStarfarerRank, getWorkshopMasteryWhisper, buildRunStorySummary, getStarMewCompanionNote, getArenaPauseWhisper, getUpgradeSynergyHint, getDailyAlmanac, getUnlockedChronicles, loadSave, persistSave, metaCost, buyMeta, unlockCharacter, recordRun, getDailyKey, getDailySeed, exportSave, importSave } from './content.js';

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon = (name, className = '') => `<svg class="${className}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const symbols = {bone:'✦',bolt:'ϟ',wind:'↗',heart:'♥',sprout:'♧',magnet:'∩',arrows:'⋔',arrow:'➶',spark:'✧',orbit:'◉',lightning:'ϟ',burst:'✹',snow:'❄',drop:'♦',shield:'⬡',clover:'♧',target:'◎',expand:'↔',flag:'⚑',moon:'☾',crown:'♛',clock:'◷',sun:'☀',group:'♧'};
const modes = {
  standard: { name:'星海突围', title:'梦幻星海突围', description:'在璀璨太空星盘坚持 5 分钟，躲开骷髅与炸弹大军并击败炸弹骨王！', detail:'永久成长生效' },
  endless: { name:'无尽星潮', title:'无尽星潮挑战', description:'骷髅与炸弹怪潮不断升级，在深空星云中挑战最长生存纪录。', detail:'永久成长生效' },
  daily: { name:'每日试炼', title:'每日固定试炼', description:'每日固定种子，挑战今天的最高分。', detail:'固定小骨 · 无永久加成 · UTC 每日更新' },
};
let save = loadSave();
let mode = 'standard';
let game = null;
let currentPage = 'home';
let activeRun = null;
let currentHud = null;
let choices = [];
let lastUpgradeKey = '';
let toastTimer, announcementTimer, tutorialTimer;
let finished = false;
let warnedStorage = false;
let menuLease = null;
let shellOverlayOpen = false;
let shell = null;
let festivalHub = null;
let festivalHubPromise = null;
let commerceStore = null;
let commerceStorePromise = null;
const liteRewardTracker = createRewardTracker({ gameId: 'survivor' });
let liteRewardLastCheck = 0;
const menuDialogIds = ['prep-dialog', 'help-dialog', 'settings-dialog', 'festival-hub', 'commerce-dialog'];
const STEREO_3D_KEY = 'tougaigu-stereo-3d-v1';
let stereo3DEnabled = (() => { try { return localStorage.getItem(STEREO_3D_KEY) !== '0'; } catch { return true; } })();
let showcaseRaf = 0;
let showcaseStart = 0;
const portraitYaw = { bone: 0, witch: 0, rogue: 0 };
const keys = new Set();
let joystickPointer = null;
const formatTime = seconds => `${Math.floor(Math.max(0, seconds) / 60).toString().padStart(2,'0')}:${Math.floor(Math.max(0, seconds) % 60).toString().padStart(2,'0')}`;
const number = n => Math.floor(n).toLocaleString('zh-CN');
const heroFor = id => CHARACTERS.find(h => h.id === id) || CHARACTERS[0];
const touchControls = () => matchMedia('(pointer: coarse), (max-width: 640px)').matches;

/** toast：封装当前模块的子流程逻辑并维护边界安全。 */
function toast(text) {
  clearTimeout(toastTimer); $('#toast').textContent = text; $('#toast').classList.add('show');
  toastTimer = setTimeout(() => $('#toast').classList.remove('show'), 3300);
}
/** persist：校验并持久化当前进度数据到本地存储或导出结构。 */
function persist() {
  const ok = persistSave(save);
  $$('.save-dot').forEach(el => el.style.background = ok ? 'var(--mint)' : 'var(--red)');
  if (!ok && !warnedStorage) { warnedStorage = true; toast('浏览器暂时无法保存进度，请在设置中导出存档备份。'); }
  return ok;
}
/** stopPrepShowcaseLoop：管理界面弹窗或游戏会话生命周期状态切换。 */
function stopPrepShowcaseLoop() {
  if (showcaseRaf) { cancelAnimationFrame(showcaseRaf); showcaseRaf = 0; }
}
/** syncPrepShowcaseLoop：同步更新状态数据或刷新关联界面视图。 */
function syncPrepShowcaseLoop() {
  stopPrepShowcaseLoop();
  if (!$('#prep-dialog')?.open || !stereo3DEnabled || save.settings.reducedMotion) return;
  showcaseStart = performance.now();
  const step = (now) => {
    if (!$('#prep-dialog')?.open || !stereo3DEnabled || save.settings.reducedMotion) { showcaseRaf = 0; return; }
    const elapsed = (now - showcaseStart) * 0.001 + 0.42;
    if (currentPage === 'home') drawPortraitFrame(elapsed);
    else if (currentPage === 'journal') drawEnemyPortraits(elapsed);
    showcaseRaf = requestAnimationFrame(step);
  };
  showcaseRaf = requestAnimationFrame(step);
}
/** openDialog：管理界面弹窗或游戏会话生命周期状态切换。 */
function openDialog(id) {
  const dialog = $(id);
  if (!dialog.open) dialog.showModal();
  if (id === '#prep-dialog') syncPrepShowcaseLoop();
}
/** closeDialog：管理界面弹窗或游戏会话生命周期状态切换。 */
function closeDialog(id) {
  const dialog = $(id);
  if (dialog?.open) dialog.close();
  if (id === '#prep-dialog') stopPrepShowcaseLoop();
}
/** closeAllDialogs：管理界面弹窗或游戏会话生命周期状态切换。 */
function closeAllDialogs() { stopPrepShowcaseLoop(); $$('dialog[open]').forEach(d => d.close()); }
/** 打开系统菜单弹窗前安全暂停当前《再活一局》战局并清空残留输入。 */
function pauseForMenu() {
  if (!menuLease) menuLease = { game, resume: game?.state === 'playing' && !finished };
  if (game?.state === 'playing') game.pause();
  resetInput();
}
/** resumeAfterMenu：管理界面弹窗或游戏会话生命周期状态切换。 */
function resumeAfterMenu() {
  if (shellOverlayOpen || menuDialogIds.some(id => $(`#${id}`)?.open)) return;
  const lease = menuLease; menuLease = null;
  if (finished && game?.state === 'ended' && !$$('dialog[open]').length) { openDialog('#result-dialog'); return; }
  if (lease?.resume && lease.game === game && !finished && !$$('dialog[open]').length && game?.state === 'paused') {
    game.resume(); $('#game-canvas').focus({preventScroll:true});
  }
}
/** openMenuDialog：管理界面弹窗或游戏会话生命周期状态切换。 */
function openMenuDialog(id) {
  if ($('#upgrade-dialog').open || $('#result-dialog').open) return;
  pauseForMenu();
  for (const other of menuDialogIds) if (`#${other}` !== id) closeDialog(`#${other}`);
  openDialog(id);
}
/** openPreparation：管理界面弹窗或游戏会话生命周期状态切换。 */
function openPreparation(page = 'home') {
  showPage(page);
  $('#prep-title').textContent = page === 'journal' ? '冒险档案' : '备战';
  const qSave = loadCommerceSave();
  const qRank = getTacticalQuartermasterRank({ items: qSave.survivorItems, starPassActive: getStarPassStatus(qSave).active, runs: save.stats.runs });
  $('#prep-run-note').textContent = (game && !finished ? '开始新局会结算当前这一局。关闭菜单可继续。' : '选择角色与模式，开始下一局。') + ` · ✦ ${qRank.rank}`;
  $('#prep-run-note').title = qRank.motto;
  $('#play-button>span').textContent = game && !finished ? '结算本局并开始' : '开始新局';
  openMenuDialog('#prep-dialog');
}
/** resolveInitialPromoBadge：在不加载重型商城界面的前提下轻量计算首屏顶栏可领福利角标。 */
function resolveInitialPromoBadge() {
  if (commerceStore?.hasStarterPromo) return commerceStore.hasStarterPromo();
  const badge = getStorePromoBadge(loadCommerceSave());
  return badge === '惠' ? '' : badge;
}
/** syncLiteRewardSummary：在节日弹窗尚未按需挂载前同步顶栏可领取的时光礼物角标数。 */
function syncLiteRewardSummary() {
  const active = getActiveFestivals(new Date());
  const overview = getRewardOverview(liteRewardTracker.getSave(), new Date(), active);
  shell?.update({ rewards: overview.claimable });
}
/** ensureFestivalHub：按需异步加载并单例初始化节日与 3D 衣橱弹窗控制器。 */
async function ensureFestivalHub() {
  if (festivalHub) return festivalHub;
  if (!festivalHubPromise) {
    festivalHubPromise = import('./festival-hub.js').then(({ createFestivalHub }) => {
      liteRewardTracker.flush();
      festivalHub = createFestivalHub({
        gameId: 'survivor',
        onOpen: () => openMenuDialog('#festival-hub'),
        onClose: resumeAfterMenu,
        onLaunch(id) {
          const festival = getFestival(id);
          if (festival) location.href = './dream.html?festival=' + encodeURIComponent(festival.id);
        },
        onUseItem: () => false,
        onSummary: summary => shell?.update({ rewards: summary.claimable }),
        onNotice: toast,
        onOpenShop(tab = 'items') { openCommerceStore(tab); },
      });
      festivalHub.summary();
      return festivalHub;
    }).catch(err => {
      festivalHubPromise = null;
      throw err;
    });
  }
  return festivalHubPromise;
}
/** openFestivalHub：响应顶栏节日入口点击并按需打开节日中心。 */
function openFestivalHub(tab = 'stories') {
  pauseForMenu();
  ensureFestivalHub().then(hub => hub.open(tab)).catch(() => {
    toast('节日中心加载失败，请稍后重试。');
    resumeAfterMenu();
  });
}
/** ensureCommerceStore：按需异步加载并单例初始化星海商城与收银台模块。 */
async function ensureCommerceStore() {
  if (commerceStore) return commerceStore;
  if (!commerceStorePromise) {
    commerceStorePromise = import('./commerce-ui.js').then(({ createCommerceStore }) => {
      commerceStore = createCommerceStore({
        gameId: 'survivor',
        setSurvivorState(next) { save = next; renderLobby(); renderTacticalBar(); },
        onSyncRewards() {
          if (festivalHub) festivalHub.refresh?.();
          else { liteRewardTracker.refresh(); syncLiteRewardSummary(); }
          updateShell();
          renderTacticalBar();
        },
        onUseSurvivorItem(id) { const ok = triggerTacticalItem(id); if (ok) resumeAfterMenu(); return ok; },
        onOpen: id => openMenuDialog(id),
        onClose: resumeAfterMenu,
        onNotice: toast,
      });
      updateShell();
      return commerceStore;
    }).catch(err => {
      commerceStorePromise = null;
      throw err;
    });
  }
  return commerceStorePromise;
}
/** openCommerceStore：响应商城或充值按钮点击并按需打开指定商城分页。 */
function openCommerceStore(tab = 'bundles') {
  pauseForMenu();
  ensureCommerceStore().then(store => store.open(tab)).catch(() => {
    toast('商城模块加载失败，请稍后重试。');
    resumeAfterMenu();
  });
}
/** updateShell：同步更新状态数据或刷新关联界面视图。 */
function updateShell() {
  const hero = heroFor(activeRun?.characterId || save.selectedCharacter);
  const careerRank = getCareerStarfarerRank(save.stats);
  shell?.update({role:hero.name,progress:`${number(save.bones)} 骨片`,promoBadge:resolveInitialPromoBadge()});
  const pid = $('#profile-identity');
  if (pid) {
    pid.textContent = `${hero.name} · ${careerRank.title} · ${save.unlockedCharacters.length} / 3 角色`;
    pid.title = careerRank.epitaph;
  }
}
/** renderTacticalBar：执行当前视图或图元节点的纯表现层绘制渲染。 */
function renderTacticalBar() {
  const bar = $('#battle-tactical-bar');
  const cSave = loadCommerceSave();
  const passActive = getStarPassStatus(cSave).active;
  const qmRank = getTacticalQuartermasterRank({ items: cSave.survivorItems, starPassActive: passActive, runs: save.stats.runs });
  if (game) {
    game.hasReviveAnkh = activeRun?.mode !== 'daily' && (cSave.survivorItems.revive_ankh || 0) > 0;
    game.hasStarPass = activeRun?.mode !== 'daily' && passActive;
  }
  if (!bar) return;
  if (activeRun?.mode === 'daily') { bar.hidden = true; bar.innerHTML = ''; return; }
  bar.hidden = false;
  const metaTotalLevels = Object.values(save.meta || {}).reduce((acc, n) => acc + (Number(n) || 0), 0);
  const alchRank = getRelicAlchemistRank({ metaTotalLevels, achievementsCount: save.achievements.length, bestScore: save.stats.bestScore });
  bar.dataset.quartermasterRank = qmRank.rank;
  bar.dataset.alchemistRank = alchRank.rank;
  bar.innerHTML = SURVIVOR_TACTICAL_ITEMS.map(item => {
    const count = cSave.survivorItems[item.id] || 0;
    const passive = item.id === 'revive_ankh';
    const relicIns = getTacticalRelicInscription(item.id);
    const originTale = getTacticalRelicOriginTale(item.id);
    return `<button type="button" class="tactical-slot ${passive ? 'is-passive' : ''} ${count <= 0 ? 'is-empty' : ''}" data-tactical-slot="${item.id}" title="${escapeHtml(`${item.name}（持有 ${count}）：${item.desc}${relicIns ? ` · ${relicIns}` : ''}${originTale ? ` · ${originTale}` : ''}`)}">${passive ? '' : `<kbd>${item.keyHint}</kbd>`}<b style="color:${item.color}">${item.icon}</b><span>${passive ? '复活章' : item.name.slice(2)}</span><em>${count}</em></button>`;
  }).join('');
}
/** triggerTacticalItem：响应用户交互或引擎回调事件并协调视图更新。 */
function triggerTacticalItem(itemId) {
  if (!game || finished || game.state !== 'playing' || activeRun?.mode === 'daily') return false;
  if (itemId === 'revive_ankh') { toast('不灭星魂章为被动守护，致命受击时自动满血复活！'); return false; }
  const cSave = loadCommerceSave();
  if ((cSave.survivorItems[itemId] || 0) <= 0) {
    toast('该战术道具已用尽，可在左下角「商城」补充！');
    return false;
  }
  if (!game.useTacticalItem(itemId)) {
    toast('当前生命与圣盾充沛，无需消耗道具。');
    return false;
  }
  consumeTacticalItem(cSave, itemId);
  persistCommerceSave(cSave);
  renderTacticalBar();
  return true;
}
/** showPage：管理界面弹窗或游戏会话生命周期状态切换。 */
function showPage(page) {
  if (!['home','workshop','journal'].includes(page)) return;
  currentPage = page;
  $$('.page-view').forEach(el => { el.hidden = el.id !== `page-${page}`; });
  $$('.nav-link').forEach(el => { const active = el.dataset.page === page; el.classList.toggle('active',active); active ? el.setAttribute('aria-current','page') : el.removeAttribute('aria-current'); });
  renderLobby(); $('#prep-dialog').scrollTop = 0;
  syncPrepShowcaseLoop();
}
/** selectMode：根据查询条件与状态安全解析并返回目标数据。 */
function selectMode(next) {
  mode = next in modes ? next : 'standard';
  $$('.mode-tab').forEach(el => { const active = el.dataset.mode === mode; el.classList.toggle('selected',active); el.setAttribute('aria-pressed',String(active)); });
  $('#play-heading').textContent = modes[mode].title;
  $('#mode-description').textContent = modes[mode].description;
  $('#mode-detail').textContent = [modes[mode].detail, MODE_STAR_PROLOGUES[mode], getModeTacticalCadence(mode), getModeJubileeEpigraph(mode)].filter(Boolean).join(' · ');
  $('#play-button>span').textContent = game && !finished ? '结算本局并开始' : '开始新局';
  renderCharacters();
}
/** renderSettings：执行当前视图或图元节点的纯表现层绘制渲染。 */
function renderSettings() {
  document.body.classList.toggle('reduced-motion',save.settings.reducedMotion);
  document.body.classList.toggle('stereo-3d-on',stereo3DEnabled);
  $$('.sound-toggle').forEach(el => { el.innerHTML = icon(save.settings.sound?'sound':'mute'); el.setAttribute('aria-label',save.settings.sound?'关闭音效':'开启音效'); el.setAttribute('aria-pressed',String(save.settings.sound)); });
  if ($('#setting-3d')) $('#setting-3d').checked = stereo3DEnabled;
  $('#setting-sound').checked = save.settings.sound;
  $('#setting-motion').checked = save.settings.reducedMotion;
  game?.stage3D?.setEnabled(stereo3DEnabled);
}
/** drawPortraitFrame：执行当前视图或图元节点的纯表现层绘制渲染。 */
function drawPortraitFrame(t = 0.42) {
  $$('[data-portrait]').forEach(canvas => {
    const hero = heroFor(canvas.dataset.portrait);
    const yaw = portraitYaw[hero.id] || 0;
    if (stereo3DEnabled && render3DSurvivorPortrait(canvas, hero.id, hero.color, t, yaw)) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawSkull(ctx,58,77,65,hero.color,hero.id,0);
  });
}
/** drawEnemyPortraits：执行当前视图或图元节点的纯表现层绘制渲染。 */
function drawEnemyPortraits(t = 0.6) {
  $$('[data-enemy-portrait]').forEach(canvas => {
    const id = canvas.dataset.enemyPortrait;
    const stage = id === 'boss' ? (Math.floor(t / 2.6) % 3) + 1 : 1;
    const ok = stereo3DEnabled && render3DEnemyPortrait(canvas, id, t, stage);
    canvas.hidden = !ok;
    const fallback = canvas.nextElementSibling;
    if (fallback) fallback.hidden = ok;
  });
}
/** renderCharacters：执行当前视图或图元节点的纯表现层绘制渲染。 */
function renderCharacters() {
  const chosen = mode === 'daily' ? 'bone' : save.selectedCharacter;
  const fellowship = getHeroFellowshipRank(save.unlockedCharacters.length, CHARACTERS.length);
  $('#character-count').textContent = `${save.unlockedCharacters.length} / ${CHARACTERS.length} 已唤醒 · ${fellowship.rank}`;
  $('#character-count').title = fellowship.motto;
  $('#character-cards').innerHTML = CHARACTERS.map(hero => {
    const unlocked = save.unlockedCharacters.includes(hero.id);
    const selected = chosen === hero.id;
    return `<button class="character-card ${selected?'selected':''} ${unlocked?'':'locked'}" data-hero="${hero.id}" aria-pressed="${selected}" aria-label="${hero.name}，${hero.title}，${unlocked?(selected?'已选择':'选择出战'):`${hero.unlockCost} 骨片解锁`}"><canvas data-portrait="${hero.id}" width="116" height="150" aria-hidden="true"></canvas><div><h3>${hero.name}</h3><small>${hero.title}</small></div><div class="character-bottom">${unlocked?(selected?'✓ 已选择':escapeHtml(hero.shortDescription)):`${icon('lock')} ${hero.unlockCost} 骨片解锁`}</div></button>`;
  }).join('');
  const whisperEl = $('#hero-story-whisper');
  if (whisperEl) {
    const quote = HERO_QUOTES[chosen] || HERO_QUOTES.bone;
    const aff = HERO_AFFINITIES[chosen] || HERO_AFFINITIES.bone;
    const vow = getHeroStarVow(chosen);
    const diary = getHeroNightWatchDiary(chosen, save);
    const ballad = getHeroEvolutionBallad(chosen, []);
    const crestNote = getHeroCrestChronicle(chosen);
    const silhouetteMantra = getHeroSilhouetteMantra(chosen);
    const hasRoyalPass = getStarPassStatus(loadCommerceSave()).active;
    const mewDiary = getStarMewExpeditionDiary(chosen, hasRoyalPass);
    const regaliaBallad = getHeroCrownRegaliaBallad(chosen);
    const arsenalHymn = getStarOrbitArsenalHymn(chosen);
    const thunderBallad = getThunderArcBallad(chosen);
    const sentinel = getNightWatchSentinelRank({ unlockedHeroes: save.unlockedCharacters.length, runs: save.stats.runs, wins: save.stats.wins, bosses: save.stats.bosses });
    const vanguard = getStarlightVanguardRank({ unlockedHeroes: save.unlockedCharacters.length, wins: save.stats.wins, bosses: save.stats.bosses, runs: save.stats.runs });
    const solarChamp = getSolarHaloChampionRank({ unlockedHeroes: save.unlockedCharacters.length, wins: save.stats.wins, bosses: save.stats.bosses, maxCombo: save.stats.maxCombo || 0 });
    const mewSovereign = getAstralCompanionSovereignRank({ runs: save.stats.runs, wins: save.stats.wins, bosses: save.stats.bosses, hasStarPass: hasRoyalPass });
    const crownSovereign = getAstralSovereignCrownRank({ unlockedHeroes: save.unlockedCharacters.length, wins: save.stats.wins, bosses: save.stats.bosses, maxCombo: save.stats.maxCombo || 0, runs: save.stats.runs });
    const navRank = getCelestialNavigatorRank({ unlockedHeroes: save.unlockedCharacters.length, wins: save.stats.wins, bosses: save.stats.bosses, kills: save.stats.kills || 0, runs: save.stats.runs });
    const stormMarshal = getStormStarlightMarshalRank({ unlockedHeroes: save.unlockedCharacters.length, wins: save.stats.wins, bosses: save.stats.bosses, maxCombo: save.stats.maxCombo || 0, kills: save.stats.kills || 0 });
    whisperEl.innerHTML = `<span class="whisper-role">✦ ${escapeHtml(quote.role)} · ${escapeHtml(sentinel.rank)} · ${escapeHtml(vanguard.rank)} · ${escapeHtml(solarChamp.rank)} · ${escapeHtml(mewSovereign.rank)} · ${escapeHtml(crownSovereign.rank)} · ${escapeHtml(navRank.rank)} · ${escapeHtml(stormMarshal.rank)}</span><p>${escapeHtml(quote.motto)}</p><small class="whisper-affinity">✧ ${escapeHtml(aff.badge)} · ${escapeHtml(vow)}<br>📖 ${escapeHtml(diary)}<br>🎵 ${escapeHtml(ballad)}<br>☀ ${escapeHtml(crestNote)}<br>🔆 ${escapeHtml(silhouetteMantra)}<br>🐾 ${escapeHtml(mewDiary)}<br>👑 ${escapeHtml(regaliaBallad)}<br>🧭 ${escapeHtml(arsenalHymn)}<br>⚡ ${escapeHtml(thunderBallad)}</small>`;
    whisperEl.title = `${sentinel.motto} | ${vanguard.motto} | ${solarChamp.motto} | ${mewSovereign.motto} | ${crownSovereign.motto} | ${navRank.motto} | ${stormMarshal.motto}`;
  }
  drawPortraitFrame(0.42);
  syncPrepShowcaseLoop();
}
/** goalProgress：封装当前模块的子流程逻辑并维护边界安全。 */
function goalProgress(id) {
  const s=save.stats;
  const mapping={first_run:[s.runs,1],kill100:[s.kills,100],kill1000:[s.kills,1000],boss1:[s.bosses,1],level10:[s.maxLevel,10],survive180:[s.bestTime,180],win:[s.wins,1],allheroes:[save.unlockedCharacters.length,3]};
  return mapping[id] || [0,1];
}
/** renderGoal：执行当前视图或图元节点的纯表现层绘制渲染。 */
function renderGoal() {
  const goal=ACHIEVEMENTS.find(item=>!save.achievements.includes(item.id));
  if(!goal){$('#next-goal').innerHTML='<div class="goal-name">骨骨皆传奇 <span>全成就 ✓</span></div><p class="goal-desc">去无尽长夜，写下新的纪录。</p><div class="goal-progress"><i style="width:100%"></i></div>';return;}
  const [now,total]=goalProgress(goal.id);
  $('#next-goal').innerHTML=`<div class="goal-name">${goal.name}<span>+${goal.reward} 骨片</span></div><p class="goal-desc">${goal.description}</p><div class="goal-progress"><i style="width:${Math.min(100,now/total*100)}%"></i></div>`;
}
/** renderWorkshop：执行当前视图或图元节点的纯表现层绘制渲染。 */
function renderWorkshop() {
  const infoSpan = $('#page-workshop .info-banner span');
  const artificer = getWorkshopArtificerRank(save.meta);
  const treasury = getBoneTreasuryRank(save.bones);
  const metaTotalLevels = Object.values(save.meta || {}).reduce((acc, n) => acc + (Number(n) || 0), 0);
  const alchemist = getRelicAlchemistRank({ metaTotalLevels, achievementsCount: save.achievements.length, bestScore: save.stats.bestScore });
  const starforge = getStarforgeGrandmasterRank({ metaTotalLevels, bones: save.bones, wins: save.stats.wins });
  if (infoSpan) {
    infoSpan.textContent = '永久成长在星海突围与无尽星潮中生效（每日试炼保留同一起跑线） · ' + artificer.rank + ' · ' + treasury.rank + ' · ' + alchemist.rank + ' · ' + starforge.rank + ' · ' + getWorkshopMasteryWhisper(save.meta);
    infoSpan.title = artificer.motto + ' | ' + treasury.motto + ' | ' + alchemist.motto + ' | ' + starforge.motto;
  }
  $('#workshop-cards').innerHTML=META_UPGRADES.map(item=>{
    const level=save.meta[item.id]||0;const full=level>=item.max;const cost=metaCost(item.id,level);const lore=META_LORE[item.id]||'';const masterySeal=getMetaMasterySeal(item.id,level);const craftNote=getWorkshopCraftChronicle(item.id);
    return `<article class="workshop-card"><div class="workshop-icon" style="color:${item.color}">${symbols[item.icon]||'✦'}</div><h2>${item.name}</h2><p>${item.description}永久生效，最多 ${item.max} 级。</p>${lore?`<small class="workshop-lore">${escapeHtml(lore)}</small>`:''}${craftNote?`<small class="workshop-lore">🔨 ${escapeHtml(craftNote)}</small>`:''}${masterySeal?`<small class="workshop-lore">♛ ${escapeHtml(masterySeal)}</small>`:''}<div class="upgrade-pips" aria-label="${level} / ${item.max} 级">${Array.from({length:item.max},(_,i)=>`<i class="${i<level?'filled':''}"></i>`).join('')}</div><button class="purchase-button" data-buy="${item.id}" ${full?'disabled':''}><span>${full?'已达最高等级':`强化至 Lv.${level+1}`}</span><span>${full?'✓':`${icon('bone')} ${number(cost)}`}</span></button></article>`;
  }).join('');
  const synergyRank = getSynergyScholarRank(save);
  const maestroRank = getSuperweaponMaestroRank({ maxLevel: save.stats.maxLevel, wins: save.stats.wins, bosses: save.stats.bosses, metaTotalLevels });
  const recipeHeading = $('.recipe-grid')?.previousElementSibling;
  if (recipeHeading) {
    recipeHeading.innerHTML = `<h2>技能进化</h2><span title="${escapeHtml(synergyRank.motto + ' | ' + maestroRank.motto)}">${SYNERGIES.length} 组超武配方 · ${escapeHtml(synergyRank.rank)} · ${escapeHtml(maestroRank.rank)}</span>`;
  }
  $('.recipe-grid').innerHTML=SYNERGIES.map((item,index)=>{const epigraph=getSynergyConstellationEpigraph(item.id);const chronicle=getSynergyAwakeningChronicle(item.id);return `<article><span>${['◉ + ↗','ϟ + ϟ','✦ + ⋔','❄ + ✹'][index]||'✦ + ✧'}</span><h3>${item.name}</h3><p>${Object.entries(item.requirements).map(([id,lvl])=>`${UPGRADES.find(u=>u.id===id).name} Lv.${lvl}`).join(' + ')}</p><small>${item.description}</small>${SYNERGY_LORE[item.id]?`<em class="synergy-lore">${escapeHtml(SYNERGY_LORE[item.id])}</em>`:''}${epigraph?`<small class="workshop-lore">✧ ${escapeHtml(epigraph)}</small>`:''}${chronicle?`<small class="workshop-lore">⚡ ${escapeHtml(chronicle)}</small>`:''}</article>`;}).join('');
  const wonderGrid = $('#astral-wonder-grid');
  const wonderRank = getAstralWonderSeekerRank(save);
  const unlockedChroniclesCount = getUnlockedChronicles(save).filter(c => c.unlocked).length;
  const cartographer = getCosmicCartographerRank({ runs: save.stats.runs, bestTime: save.stats.bestTime, unlockedChronicles: unlockedChroniclesCount, wins: save.stats.wins });
  const hierophant = getSanctuaryHierophantRank({ runs: save.stats.runs, bestTime: save.stats.bestTime, wins: save.stats.wins, maxCombo: save.stats.maxCombo || 0 });
  const wonderHeading = wonderGrid?.previousElementSibling;
  if (wonderHeading) {
    wonderHeading.innerHTML = `<h2>星海奇遇 · 圣坛与礼匣</h2><span title="${escapeHtml(wonderRank.motto + ' | ' + cartographer.motto + ' | ' + hierophant.motto)}">${ASTRAL_WONDERS_LORE.length} 类星海奇遇 · ${escapeHtml(wonderRank.rank)} · ${escapeHtml(cartographer.rank)} · ${escapeHtml(hierophant.rank)}</span>`;
  }
  if (wonderGrid) wonderGrid.innerHTML = ASTRAL_WONDERS_LORE.map(w => { const verse = getAstralWonderVerse(w.id); const fieldNote = getAstralWonderFieldNote(w.id); const chant = getAstralSanctuaryChant(w.id); return `<article><span>${w.symbol}</span><h3>${escapeHtml(w.name)}</h3><p>${escapeHtml(w.effect)}</p><em class="synergy-lore">${escapeHtml(w.lore)}</em>${verse ? `<small class="workshop-lore">✦ ${escapeHtml(verse)}</small>` : ''}${fieldNote ? `<small class="workshop-lore">🔭 ${escapeHtml(fieldNote)}</small>` : ''}${chant ? `<small class="workshop-lore">🔮 ${escapeHtml(chant)}</small>` : ''}</article>`; }).join('');
}
/** renderJournal：执行当前视图或图元节点的纯表现层绘制渲染。 */
function renderJournal() {
  const scoreRank=getScoreSovereignRank(save.stats.bestScore);
  const vanguardRank=getExpeditionVanguardRank(save.stats.runs,save.achievements.includes('win'));
  const slayerRank=getSlayerLegendRank(save.stats.kills);
  const voyagerCardRank=getEndlessVoyagerRank(save.stats.bestTime);
  const stats=[[`冒险次数 · ${vanguardRank.rank}`,number(save.stats.runs),vanguardRank.motto],[`累计击败 · ${slayerRank.rank}`,number(save.stats.kills),slayerRank.motto],[`最长生存 · ${voyagerCardRank.rank}`,formatTime(save.stats.bestTime),voyagerCardRank.motto],[`最高得分 · ${scoreRank.rank}`,number(save.stats.bestScore),scoreRank.motto]];
  $('#stats-grid').innerHTML=stats.map(([label,value,tip])=>`<div class="stat-card"${tip?` title="${escapeHtml(tip)}"`:''}><span>${escapeHtml(label)}</span><b>${value}</b></div>`).join('');
  const hall = getPantheonAchievementHall(save.achievements.length, ACHIEVEMENTS.length);
  const pantheon = getCentennialStarPantheonRank(save);
  const laureate = getStarLaureateHallRank({ achievementsCount: save.achievements.length, wins: save.stats.wins, bestScore: save.stats.bestScore });
  const metaLvls = Object.values(save.meta || {}).reduce((acc, n) => acc + (Number(n) || 0), 0);
  const jubileeAdmiral = getJubileeStarAdmiralRank({ achievementsCount: save.achievements.length, unlockedHeroes: save.unlockedCharacters.length, metaTotalLevels: metaLvls, wins: save.stats.wins });
  const dailyEntries = Object.values(save.dailyBests || {});
  const bestDailyScore = dailyEntries.reduce((mx, item) => Math.max(mx, Number(item?.score) || 0), 0);
  const arbiterRank = getCelestialArbiterRank({ dailyCount: dailyEntries.length, bestDailyScore, runs: save.stats.runs, wins: save.stats.wins });
  $('#achievement-count').textContent=`${save.achievements.length} / ${ACHIEVEMENTS.length} 已达成 · ♛ ${pantheon.rank} · ${jubileeAdmiral.rank} · ${arbiterRank.rank} · ${hall.title} · ${laureate.rank}`;
  $('#achievement-count').title=`${pantheon.motto} | ${hall.inscription} | ${laureate.motto}`;
  $('#achievement-cards').innerHTML=ACHIEVEMENTS.map(item=>{const unlocked=save.achievements.includes(item.id);const epigraph=unlocked?ACHIEVEMENT_EPIGRAPHS[item.id]:'';const toastNote=unlocked?getAchievementCoronationToast(item.id):'';return `<article class="achievement-card ${unlocked?'unlocked':''}"><span>${symbols[item.icon]||'✦'}</span><h3>${item.name}</h3><p>${item.description}</p>${epigraph?`<em class="achievement-epigraph">${escapeHtml(epigraph)}</em>`:''}${toastNote?`<small class="workshop-lore">🥂 ${escapeHtml(toastNote)}</small>`:''}<small>${unlocked?'已领取':'达成奖励'} · ${item.reward} 骨片</small></article>`;}).join('');
  const chronicles = getUnlockedChronicles(save);
  const unlockedChronicles = chronicles.filter(c => c.unlocked).length;
  const archivist = getChronicleArchivistRank(unlockedChronicles, chronicles.length);
  const starLoreRank = getStarLoreChroniclerRank({ unlockedChronicles, achievementsCount: save.achievements.length, unlockedHeroes: save.unlockedCharacters.length, wins: save.stats.wins });
  const scriptoriumRank = getStarScriptoriumRank({ unlockedChronicles, runs: save.stats.runs, wins: save.stats.wins, bosses: save.stats.bosses });
  if ($('#chronicle-count')) {
    $('#chronicle-count').textContent = `${unlockedChronicles} / ${chronicles.length} 已解锁 · ${archivist.rank} · ${starLoreRank.rank} · ${scriptoriumRank.rank}`;
    $('#chronicle-count').title = `${archivist.motto} | ${starLoreRank.motto} | ${scriptoriumRank.motto}`;
  }
  if ($('#chronicle-cards')) {
    $('#chronicle-cards').innerHTML = chronicles.map(item => { const marginalia = item.unlocked ? getChronicleKeeperMarginalia(item.id) : ''; return `<article class="chronicle-card ${item.unlocked ? 'unlocked' : 'locked'}"><div class="chronicle-head"><span>${escapeHtml(item.chapter)}</span><small>${item.unlocked ? '✦ 星盘已记录' : `未解锁 · ${escapeHtml(item.unlockHint)}`}</small></div><h3>${escapeHtml(item.title)}</h3><p>${item.unlocked ? escapeHtml(item.body) : '在永夜星盘继续前行并达成对应里程碑后，这段关于星海与黎明邮局的往事将自动显现。'}</p>${item.unlocked && item.seal ? `<em class="achievement-epigraph">✦ ${escapeHtml(item.seal)}</em>` : ''}${item.unlocked && item.postscript ? `<small class="workshop-lore">✉ ${escapeHtml(item.postscript)}</small>` : ''}${marginalia ? `<small class="workshop-lore">📖 ${escapeHtml(marginalia)}</small>` : ''}</article>`; }).join('');
  }
  const voyager = getEndlessVoyagerRank(save.stats.bestTime);
  const waveCmd = getStarWaveCommanderRank({ bestTime: save.stats.bestTime, bosses: save.stats.bosses, wins: save.stats.wins, runs: save.stats.runs });
  const historyHeading = $('#history-list')?.previousElementSibling;
  if (historyHeading) {
    historyHeading.innerHTML = `<h2>最近战绩</h2><span>当前浏览器的真实战绩 · ${escapeHtml(voyager.rank)} · ${escapeHtml(waveCmd.rank)}</span>`;
    historyHeading.title = `${voyager.motto} | ${waveCmd.motto}`;
  }
  if(!save.history.length){$('#history-list').innerHTML='<div class="empty-state">这一页还是空白。去梦幻星海里，写下你的第一段冒险吧。</div>';}
  else{$('#history-list').innerHTML=`<table class="history-table"><thead><tr><th>冒险</th><th>角色</th><th>生存</th><th>击败</th><th>得分</th><th>带回骨片</th></tr></thead><tbody>${save.history.slice(0,10).map(run=>{const wNum=Math.floor((run.time||0)/30)+1;const omen=getWaveOmenEpigraph(wNum);const dispatch=getWaveMilestoneDispatch(wNum);const beaconBen=getWaveBeaconBenediction(wNum);return `<tr title="${escapeHtml(omen + ' | ' + dispatch + ' | ' + beaconBen)}"><td>${modes[run.mode].name} ${run.won?'<span class="won-tag">通关 ✓</span>':''}</td><td>${heroFor(run.characterId).name} · <small>${escapeHtml(getRunRankTitle(run))}</small></td><td>${formatTime(run.time)}</td><td>${number(run.kills)}</td><td>${number(run.score)}</td><td>+${number(run.earned)}</td></tr>`;}).join('')}</tbody></table>`;}
  const warden = getBestiaryWardenRank(save.stats);
  const nemesis = getNemesisHunterRank(save);
  const enemyHeading = $('#enemy-cards')?.previousElementSibling;
  const redeemer = getDawnRedeemerRank({ bosses: save.stats.bosses, wins: save.stats.wins, kills: save.stats.kills });
  const peacekeeper = getDawnPeacekeeperRank({ kills: save.stats.kills, wins: save.stats.wins, bosses: save.stats.bosses });
  if (enemyHeading) {
    enemyHeading.innerHTML = `<h2>怪物图鉴</h2><span>${escapeHtml(warden.rank)} · ${escapeHtml(nemesis.rank)} · ${escapeHtml(redeemer.rank)} · ${escapeHtml(peacekeeper.rank)}</span>`;
    enemyHeading.title = `${warden.motto} | ${nemesis.motto} | ${redeemer.motto} | ${peacekeeper.motto}`;
  }
  const enemySymbols={ghost:'☠',bat:'💣',slime:'✹',mage:'☠',charger:'🧨',boss:'♛'};
  const bossStagesHtml = BOSS_STAGE_LORE.map(st => { const ep = getBossStageRedemptionEpilogue(st.stage, save); return `<small class="enemy-lore-note">♛ ${escapeHtml(st.timeLabel)} · ${escapeHtml(st.name)}：${escapeHtml(st.note)}${ep ? `<br>☀ ${escapeHtml(ep)}` : ''}</small>`; }).join('');
  $('#enemy-cards').innerHTML=ENEMIES.map(enemy=>{const tactic=getEnemyCounterTactic(enemy.id);const trophyNote=getEnemyStarTrophyNote(enemy.id,save.stats);const originStory=getEnemyDawnOriginStory(enemy.id);const peaceNote=getEnemyPeaceEpilogue(enemy.id,save);return `<article class="enemy-card"><div class="enemy-avatar" style="color:${enemy.color}"><canvas data-enemy-portrait="${enemy.id}" width="68" height="68" aria-hidden="true"></canvas><span class="enemy-glyph">${enemySymbols[enemy.id]||'◉'}</span></div><div><h3>${enemy.name} · ${enemy.title}</h3><p>${enemy.description}<br>${enemy.tip}</p>${ENEMY_LORE[enemy.id]?`<small class="enemy-lore-note">✦ ${escapeHtml(ENEMY_LORE[enemy.id])}</small>`:''}${originStory?`<small class="enemy-lore-note">📜 ${escapeHtml(originStory)}</small>`:''}${peaceNote?`<small class="enemy-lore-note">🕊 ${escapeHtml(peaceNote)}</small>`:''}${tactic?`<small class="enemy-lore-note">⚔ ${escapeHtml(tactic)}</small>`:''}${trophyNote?`<small class="enemy-lore-note">✧ ${escapeHtml(trophyNote)}</small>`:''}${enemy.id==='boss'?bossStagesHtml:''}</div></article>`;}).join('');
  drawEnemyPortraits(0.6);
  syncPrepShowcaseLoop();
}
/** renderLobby：执行当前视图或图元节点的纯表现层绘制渲染。 */
function renderLobby() {
  const treasury=getBoneTreasuryRank(save.bones);$('#wallet').textContent=number(save.bones);if($('#wallet')?.parentElement)$('#wallet').parentElement.title=`${treasury.rank} — ${treasury.motto}`; renderSettings();updateShell();
  if(currentPage==='home'){renderCharacters();renderGoal();const day=getDailyKey();const dailyVals=Object.values(save.dailyBests||{});const bestDaily=dailyVals.reduce((mx,it)=>Math.max(mx,Number(it?.score)||0),0);const arbiter=getCelestialArbiterRank({dailyCount:dailyVals.length,bestDailyScore:bestDaily,runs:save.stats.runs,wins:save.stats.wins});$('#daily-date').textContent=`${day.slice(5).replace('-',' / ')} · 每日试炼 · ${arbiter.rank}`;const best=save.dailyBests[day];$('#daily-score').textContent=best?`今日最高 ${number(best.score)} 分`:'今日暂无纪录';const alm=getDailyAlmanac(day);const astro=getDailyAstrologerRank(save.dailyBests);const wkConst=getDailyWeekdayConstellation(day);if($('#daily-almanac')){$('#daily-almanac').textContent=`✦ ${alm.omen}（${alm.constellation}） · ${astro.rank} — ${alm.motto} · 🪐 ${wkConst}`;$('#daily-almanac').title=`${astro.motto} | ${arbiter.motto}`;}}
  if(currentPage==='workshop')renderWorkshop();
  if(currentPage==='journal')renderJournal();
}

/** onHud：响应用户交互或引擎回调事件并协调视图更新。 */
function onHud(hud) {
  currentHud=hud;
  if(activeRun?.runId){
    const isPlaying = game?.state==='playing' && !finished && !menuLease && !shellOverlayOpen && !document.hidden && !$$('dialog[open]').length;
    if (festivalHub) {
      festivalHub.tick({ sessionId: activeRun.runId, time: hud.time, playing: isPlaying, usable: false });
    } else {
      const now = new Date();
      const activeIds = getActiveFestivals(now).map(f => f.id);
      liteRewardTracker.track({ sessionId: activeRun.runId, time: hud.time, playing: isPlaying, visible: !document.hidden, activeFestivalIds: activeIds, date: now });
      if (performance.now() - liteRewardLastCheck > 1000) {
        liteRewardLastCheck = performance.now();
        syncLiteRewardSummary();
      }
    }
  }
  $('#health-label').textContent=`${Math.ceil(hud.hp)} / ${hud.maxHp}`;
  $('#health-fill').style.width=`${Math.max(0,hud.hp/hud.maxHp)*100}%`;
  $('.hud-status-card')?.classList.toggle('is-low-hp',hud.maxHp>0&&hud.hp/hud.maxHp<0.3);
  $('#time-label').textContent=formatTime(hud.time);$('#wave-label').textContent=`第 ${hud.wave} 波`;
  $('#kills-label').textContent=number(hud.kills);$('#score-label').textContent=number(hud.score);
  $('#level-label').textContent=`LV. ${hud.level}`;$('#xp-label').textContent=`${Math.floor(hud.xp)} / ${hud.xpNext}`;
  $('#xp-fill').style.width=`${Math.min(100,hud.xp/hud.xpNext*100)}%`;
  const dashReady=hud.dashCooldown<=.1;
  $('#dash-button')?.classList.toggle('is-ready',dashReady);
  $('#dash-label').textContent=!dashReady?`${hud.dashCooldown.toFixed(1)}s`:(touchControls()?'就绪':'SPACE');
  $('#dash-shade').style.transform=`scaleY(${Math.min(1,hud.dashCooldown/hud.dashMax)})`;
  $('#boss-hud').hidden=!hud.boss;
  if(hud.boss){$('#boss-name').textContent=hud.boss.name;$('#boss-fill').style.width=`${hud.boss.hp/hud.boss.maxHp*100}%`;}
  const scHud=$('#shrine-combo-hud');
  if(scHud){
    const pills=[];
    if(hud.frenzyTimer>0.05)pills.push(`<span class="shrine-pill is-frenzy">⚡ 星怒狂飙 ${hud.frenzyTimer.toFixed(1)}s</span>`);
    if(hud.combo>=3)pills.push(`<span class="shrine-pill is-combo ${hud.combo>=15?'is-epic':''}">✦ 连斩 ×${number(hud.combo)}</span>`);
    if(hud.activeShrines?.length){const kindNow=hud.activeShrines[0].kind||'frenzy';const sIns=getShrineBlessingInscription(kindNow);const sChant=getAstralSanctuaryChant(kindNow);pills.push(`<span class="shrine-pill is-shrine" style="--shrine-col:${hud.activeShrines[0].color||'#ffe27a'}" title="${escapeHtml([sIns,sChant].filter(Boolean).join(' · '))}">✧ ${escapeHtml(hud.activeShrines[0].name)}已降临</span>`);}
    if(hud.activePods?.length){const pChant=getAstralSanctuaryChant('meteor_pod');pills.push(`<span class="shrine-pill is-shrine" style="--shrine-col:#ff9ec8" title="${escapeHtml(pChant)}">🎁 流星礼匣${hud.activePods.length>1?` ×${hud.activePods.length}`:''}已坠落</span>`);}
    scHud.hidden=pills.length===0;
    const html=pills.join('');
    if(scHud.innerHTML!==html)scHud.innerHTML=html;
  }
  const u=hud.upgrades||{};
  const evoFlags={orbit:u.orbit>=4&&u.speed>=3,lightning:u.lightning>=4&&u.haste>=3,damage:u.damage>=5&&u.multishot>=3,freeze:u.freeze>=4&&u.blast>=4};
  const key=JSON.stringify(u);
  if(key!==lastUpgradeKey){lastUpgradeKey=key;$('#active-upgrades').innerHTML=Object.entries(u).filter(([,level])=>level>0).map(([id,level])=>{const up=UPGRADES.find(x=>x.id===id);const evo=Boolean(evoFlags[id]);return `<span class="active-upgrade ${evo?'is-evolved':''}" title="${up.name} Lv.${level}${evo?' · 已觉醒超武共鸣':''}" aria-label="${up.name} ${level} 级">${symbols[up.icon]||'✦'}<small>${level}</small></span>`;}).join('');}
}
/** showUpgrade：管理界面弹窗或游戏会话生命周期状态切换。 */
function showUpgrade(ids) {
  resetInput();choices=ids;
  const curU=currentHud?.upgrades||{};
  const oracle=getUpgradeOracleRank({level:currentHud?.level||1,evolutionsCount:game?.evolutions?.size||0,activeUpgradeCount:Object.values(curU).filter(v=>v>0).length});
  const weaver=getConstellationWeaverRank({maxLevel:Math.max(save.stats.maxLevel||1,currentHud?.level||1),wins:save.stats.wins,runs:save.stats.runs,achievementsCount:save.achievements.length});
  const upLead=$('#upgrade-dialog > p');
  if(upLead)upLead.textContent=`✦ ${oracle.rank} · ${weaver.rank} — ${oracle.motto}`;
  $('#upgrade-options').innerHTML=ids.map((id,index)=>{const u=UPGRADES.find(x=>x.id===id);const lvl=(curU[id]||0)+1;const synHint=getUpgradeSynergyHint(id,curU);const mastery=lvl>=u.max?getUpgradeMasterySeal(id):'';const whisper=UPGRADE_WHISPERS[id]||'';const starNote=getUpgradeConstellationNote(id);return `<button class="upgrade-option ${(synHint?.ready||mastery)?'is-synergy-ready':''}" data-upgrade="${id}"><kbd>${index+1}</kbd><span class="upgrade-symbol" style="color:${u.color}">${symbols[u.icon]||'✦'}</span><h3>${u.name}</h3><p>${u.description}</p>${whisper?`<em class="upgrade-whisper">“${escapeHtml(whisper)}”</em>`:''}${starNote?`<small class="upgrade-synergy-hint">✦ ${escapeHtml(starNote)}</small>`:''}${synHint?`<span class="upgrade-synergy-hint ${synHint.ready?'is-ready':''}">${escapeHtml(synHint.text)}</span>`:''}${mastery?`<span class="upgrade-synergy-hint is-ready">♛ ${escapeHtml(mastery)}</span>`:''}<small>${({weapon:'异能武器',power:'输出强化',survival:'生存本能'})[u.type]}</small><span class="upgrade-tag">LV.${lvl} / ${u.max}</span></button>`;}).join('');
  openDialog('#upgrade-dialog');
}
/** selectUpgrade：根据查询条件与状态安全解析并返回目标数据。 */
function selectUpgrade(id) {
  if(!game||!choices.includes(id))return;
  if(game.chooseUpgrade(id)){choices=[];closeDialog('#upgrade-dialog');$('#game-canvas').focus({preventScroll:true});}
}
/** announce：封装当前模块的子流程逻辑并维护边界安全。 */
function announce(event) {
  if(event.type==='start')return;
  clearTimeout(announcementTimer);$('#battle-announcement').textContent=event.text;$('#battle-announcement').classList.add('visible');
  announcementTimer=setTimeout(()=>$('#battle-announcement').classList.remove('visible'),event.type==='evolution'?3000:2200);
}
/** syncPauseWhisper：同步更新状态数据或刷新关联界面视图。 */
function syncPauseWhisper() {
  const pEl = $('#pause-dialog > p');
  if (pEl) pEl.textContent = getArenaPauseWhisper(currentHud, activeRun?.characterId || save.selectedCharacter);
}
/** pauseRun：管理界面弹窗或游戏会话生命周期状态切换。 */
function pauseRun() {
  if(!game||finished||$$('dialog[open]').length||shellOverlayOpen)return;
  game.pause();resetInput();syncPauseWhisper();openDialog('#pause-dialog');
}
/** resumeRun：管理界面弹窗或游戏会话生命周期状态切换。 */
function resumeRun(){closeDialog('#pause-dialog');resetInput();if(!finished&&!$$('dialog[open]').length){game?.resume();$('#game-canvas').focus({preventScroll:true});}}
/** 按玩家选定的头盖骨角色与难度配置正式启动新一局生存战斗。 */
function startPreparedRun() {
  // Only this explicit action settles a running game; opening preparation does not.
  if (game && !finished && activeRun && game.state !== 'ended') game.finish(false);
  startRun();
}
/** startRun：管理界面弹窗或游戏会话生命周期状态切换。 */
function startRun() {
  menuLease=null;shell?.close();
  closeAllDialogs();game?.destroy();resetInput();finished=false;currentHud=null;lastUpgradeKey='';choices=[];
  const today=new Date();const dailyKey=getDailyKey(today);const seed=mode==='daily'?getDailySeed(today):crypto.getRandomValues(new Uint32Array(1))[0];
  const characterId=mode==='daily'?'bone':save.selectedCharacter;
  activeRun={mode,characterId,seed,dailyKey,runId:crypto.randomUUID?crypto.randomUUID():`${Date.now()}-${seed}`};
  $('#arena').hidden=false;document.body.style.overflow='hidden';
  $('#hero-name').textContent=heroFor(characterId).name;$('#battle-mode').textContent=modes[mode].name;
  $('#battle-announcement').classList.remove('visible');$('#active-upgrades').innerHTML='';if($('#shrine-combo-hud')){$('#shrine-combo-hud').hidden=true;$('#shrine-combo-hud').innerHTML='';}
  $('#battle-tutorial').textContent=touchControls()?'摇杆移动 · 按钮冲刺 · 捡金星星升级 · 躲开骷髅与炸弹':'WASD 移动 · 空格冲刺 · 捡金星星升级 · 躲开骷髅与炸弹 (拖动旋转/滚轮翻滚)';
  $('#battle-tutorial').hidden=false;$('#battle-tutorial').style.opacity='1';clearTimeout(tutorialTimer);tutorialTimer=setTimeout(()=>{$('#battle-tutorial').style.opacity='0';setTimeout(()=>{$('#battle-tutorial').hidden=true;},420);},12000);
  try {
    game=new ArenaGame($('#game-canvas'),{onHud,onUpgrade:showUpgrade,onEnd:finishRun,onEvent:announce,onConsumeRevive:()=>{const cSave=loadCommerceSave();if(!consumeTacticalItem(cSave,'revive_ankh'))return false;persistCommerceSave(cSave);renderTacticalBar();return true;},onPause:()=>{resetInput();if(!finished&&!$$('dialog[open]').length&&!shellOverlayOpen){syncPauseWhisper();openDialog('#pause-dialog');}}});
    attachArena3DStage(game,{enabled:stereo3DEnabled});
    game.start({...activeRun,meta:save.meta,sound:save.settings.sound,reducedMotion:save.settings.reducedMotion||matchMedia('(prefers-reduced-motion: reduce)').matches});
    game.resize();updateShell();renderTacticalBar();$('#game-canvas').focus({preventScroll:true});
  } catch(error){console.error('Unable to start game',error);returnLobby();toast('游戏暂时无法启动，请尝试更新浏览器后再试。');}
}
/** finishRun：封装当前模块的子流程逻辑并维护边界安全。 */
function finishRun(result) {
  if(finished)return;finished=true;menuLease=null;resetInput();closeAllDialogs();choices=[];
  const outcome=recordRun(save,{...result,seed:activeRun.seed,dailyKey:activeRun.dailyKey,runId:activeRun.runId});persist();
  updateShell();
  $('#result-kicker').textContent=result.won?'YOU MADE IT TO DAWN':'NOT THE END';
  $('#result-title').textContent=result.won?'天亮了。你还站着。':'散架了，但没白来。';
  const heroVoice = HERO_QUOTES[activeRun?.characterId] || HERO_QUOTES.bone;
  $('#result-subtitle').textContent=!outcome.qualified?'坚持满 15 秒，即可获得成长奖励。下一局再试试。':result.won?heroVoice.dawnLine:heroVoice.retryLine;
  $('#result-stats').innerHTML=[['生存时间',formatTime(result.time)],['击败怪物',number(result.kills)],['最终得分',number(result.score)]].map(([label,value])=>`<div class="result-stat"><small>${label}</small><b>${value}</b></div>`).join('');
  $('#result-bones').textContent=number(outcome.earned);
  const evolutions = game?.evolutions ? [...game.evolutions] : (Array.isArray(result.evolutions) ? result.evolutions : []);
  const mewNote = getStarMewCompanionNote(result, activeRun?.mode);
  const postDispatch = getDawnPostDispatch({ ...result, evolutions });
  const waveNum = Math.floor((result.time || 0) / 30) + 1;
  const waveDispatch = getWaveMilestoneDispatch(waveNum);
  const beaconBen = getWaveBeaconBenediction(waveNum);
  const heroBallad = getHeroEvolutionBallad(activeRun?.characterId, evolutions);
  const runChronicle=`<p class="result-run-chronicle">${escapeHtml(buildRunStorySummary({ ...result, evolutions }, activeRun?.characterId))}<br><small>${escapeHtml(mewNote)}</small><br><small>✉ ${escapeHtml(postDispatch)}</small><br><small>📡 ${escapeHtml(waveDispatch)}</small><br><small>🔆 ${escapeHtml(beaconBen)}</small><br><small>🎵 ${escapeHtml(heroBallad)}</small></p>`;
  const arsenalRank=getArsenalAscendantRank(evolutions.length,result.level||1);
  const arsenalTag=`<div class="result-new-achievement">⚔ 秘武评级 · ${escapeHtml(arsenalRank.rank)} — ${escapeHtml(arsenalRank.motto)}</div>`;
  const frenzyRank=getFrenzyStreakRank({maxCombo:result.maxCombo,kills:result.kills});
  const frenzyTag=`<div class="result-new-achievement">☼ 战意评级 · ${escapeHtml(frenzyRank.rank)} — ${escapeHtml(frenzyRank.motto)}</div>`;
  const hierophantRank=getSanctuaryHierophantRank({runs:save.stats.runs,bestTime:Math.max(save.stats.bestTime||0,result.time||0),wins:save.stats.wins,maxCombo:result.maxCombo||0});
  const hierophantTag=`<div class="result-new-achievement">⛩ 圣坛勋阶 · ${escapeHtml(hierophantRank.rank)} — ${escapeHtml(hierophantRank.motto)}</div>`;
  const vanguardRank=getStarlightVanguardRank({unlockedHeroes:save.unlockedCharacters.length,wins:save.stats.wins,bosses:save.stats.bosses,runs:save.stats.runs});
  const vanguardTag=`<div class="result-new-achievement">☀ 明彩勋阶 · ${escapeHtml(vanguardRank.rank)} — ${escapeHtml(vanguardRank.motto)}</div>`;
  const solarRank=getSolarHaloChampionRank({unlockedHeroes:save.unlockedCharacters.length,wins:save.stats.wins,bosses:save.stats.bosses,maxCombo:result.maxCombo||0});
  const solarTag=`<div class="result-new-achievement">🔆 净界勋阶 · ${escapeHtml(solarRank.rank)} — ${escapeHtml(solarRank.motto)}</div>`;
  const starPassNow=getStarPassStatus(loadCommerceSave()).active;
  const crownSovereignRank=getAstralSovereignCrownRank({unlockedHeroes:save.unlockedCharacters.length,wins:save.stats.wins,bosses:save.stats.bosses,maxCombo:result.maxCombo||0,runs:save.stats.runs});
  const crownSovereignTag=`<div class="result-new-achievement">👑 百卅勋阶 · ${escapeHtml(crownSovereignRank.rank)} — ${escapeHtml(crownSovereignRank.motto)}</div>`;
  const navResultRank=getCelestialNavigatorRank({unlockedHeroes:save.unlockedCharacters.length,wins:save.stats.wins,bosses:save.stats.bosses,kills:(save.stats.kills||0)+(result.kills||0),runs:save.stats.runs});
  const navResultTag=`<div class="result-new-achievement">🧭 领航勋阶 · ${escapeHtml(navResultRank.rank)} — ${escapeHtml(navResultRank.motto)}</div>`;
  const stormMarshalRank=getStormStarlightMarshalRank({unlockedHeroes:save.unlockedCharacters.length,wins:save.stats.wins,bosses:save.stats.bosses,maxCombo:result.maxCombo||0,kills:(save.stats.kills||0)+(result.kills||0)});
  const stormMarshalTag=`<div class="result-new-achievement">⚡ 雷鸣勋阶 · ${escapeHtml(stormMarshalRank.rank)} — ${escapeHtml(stormMarshalRank.motto)}</div>`;
  const mewSovereignRank=getAstralCompanionSovereignRank({runs:save.stats.runs,wins:save.stats.wins,bosses:save.stats.bosses,hasStarPass:starPassNow});
  const mewSovereignTag=activeRun?.mode==='daily'?'':`<div class="result-new-achievement">🔔 灵伴勋阶 · ${escapeHtml(mewSovereignRank.rank)} — ${escapeHtml(mewSovereignRank.motto)}</div>`;
  const mewBondRank=getStarMewBondRank({runs:save.stats.runs,bestTime:Math.max(save.stats.bestTime||0,result.time||0),hasStarPass:starPassNow,won:Boolean(result.won||save.achievements.includes('win'))});
  const mewBondTag=activeRun?.mode==='daily'?'':`<div class="result-new-achievement">🐾 星宠羁绊 · ${escapeHtml(mewBondRank.rank)} — ${escapeHtml(mewBondRank.motto)}</div>`;
  const evoTags=evolutions.map(id=>EVOLUTION_EPIGRAPHS[id]).filter(Boolean).map(item=>`<div class="result-new-achievement">⚡ 超武共鸣 · ${escapeHtml(item.name)} — ${escapeHtml(item.epigraph)}</div>`).join('');
  const comboEpithet=getComboStreakEpithet(result.maxCombo);
  const comboTag=comboEpithet?`<div class="result-new-achievement">🔥 本局最高连斩 · ${number(result.maxCombo)} 连击（${escapeHtml(comboEpithet.title)}） — ${escapeHtml(comboEpithet.note)}</div>`:'';
  $('#result-achievements').innerHTML=runChronicle+arsenalTag+frenzyTag+hierophantTag+vanguardTag+solarTag+crownSovereignTag+navResultTag+stormMarshalTag+mewSovereignTag+mewBondTag+evoTags+comboTag+outcome.unlockedAchievements.map(id=>`<div class="result-new-achievement">✦ 新成就 · ${ACHIEVEMENTS.find(a=>a.id===id).name}</div>`).join('');
  openDialog('#result-dialog');
}
/** returnLobby：封装当前模块的子流程逻辑并维护边界安全。 */
function returnLobby() {
  menuLease=null;resetInput();closeAllDialogs();clearTimeout(tutorialTimer);clearTimeout(announcementTimer);
  openPreparation('home');$('#play-button').focus({preventScroll:true});
}
/** resetInput：封装当前模块的子流程逻辑并维护边界安全。 */
function resetInput(){keys.clear();joystickPointer=null;$('#joystick-stick').style.transform='translate(0,0)';game?.setInput({x:0,y:0});}
/** 将当前按下的 AWSD / 方向键实时合成为 360° 屏幕对齐二维移动向量。 */
function syncKeys(){game?.setInput({x:Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft')),y:Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'))});}

document.addEventListener('click',event=>{
  const openStoreBtn=event.target.closest('[data-open-store]');if(openStoreBtn){openCommerceStore(openStoreBtn.dataset.openStore||'bundles');return;}
  const tacSlot=event.target.closest('[data-tactical-slot]');if(tacSlot){const id=tacSlot.dataset.tacticalSlot;const cnt=loadCommerceSave().survivorItems[id]||0;if(cnt<=0){openCommerceStore('items');return;}triggerTacticalItem(id);return;}
  const pageButton=event.target.closest('[data-page]');if(pageButton)showPage(pageButton.dataset.page);
  const closeButton=event.target.closest('[data-close]');if(closeButton)closeDialog(`#${closeButton.dataset.close}`);
  const modeButton=event.target.closest('[data-mode]');if(modeButton)selectMode(modeButton.dataset.mode);
  const heroButton=event.target.closest('[data-hero]');if(heroButton){
    const id=heroButton.dataset.hero,hero=heroFor(id);
    if(mode==='daily'&&id!=='bone'){toast('每日试炼固定使用小骨。切换冒险模式即可更换角色。');return;}
    if(!save.unlockedCharacters.includes(id)){const result=unlockCharacter(save,id);if(!result.ok){toast(`${result.reason} 点击「+ 充值」或星海商城可快速获取骨片。`);return;}toast(result.unlockedAchievements?.length?`${hero.name}醒来了！全角色成就达成，额外获得 80 骨片。`:`${hero.name}醒来了！新的冒险伙伴已加入。`);}
    save.selectedCharacter=id;persist();renderLobby();
  }
  const buyButton=event.target.closest('[data-buy]');if(buyButton){const result=buyMeta(save,buyButton.dataset.buy);toast(result.ok?`强化完成 · Lv.${result.level}，下一局生效。`:`${result.reason} 可前往「星海商城」充值骨片快速强化。`);if(result.ok){persist();renderLobby();}}
  const upgradeButton=event.target.closest('[data-upgrade]');if(upgradeButton)selectUpgrade(upgradeButton.dataset.upgrade);
});
$('#wallet-topup')?.addEventListener('click',()=>openCommerceStore('upgrade'));
$('#result-shop-button')?.addEventListener('click',()=>{closeDialog('#result-dialog');openCommerceStore('bundles');});
$('#play-button').addEventListener('click',startPreparedRun);
$('#daily-select').addEventListener('click',()=>{selectMode('daily');$('#play-button').focus({preventScroll:true});});
$('#help-open').addEventListener('click',()=>openMenuDialog('#help-dialog'));
$('#settings-open').addEventListener('click',()=>{renderSettings();$('#save-message').textContent='';openMenuDialog('#settings-dialog');});
$$('.sound-toggle').forEach(el=>el.addEventListener('click',()=>{save.settings.sound=!save.settings.sound;game?.setSound(save.settings.sound);persist();renderSettings();}));
$('#setting-3d')?.addEventListener('change',event=>{stereo3DEnabled=Boolean(event.target.checked);try{localStorage.setItem(STEREO_3D_KEY,stereo3DEnabled?'1':'0');}catch{}renderSettings();if(currentPage==='home')renderCharacters();else if(currentPage==='journal')renderJournal();syncPrepShowcaseLoop();});
$('#setting-sound').addEventListener('change',event=>{save.settings.sound=event.target.checked;game?.setSound(save.settings.sound);persist();renderSettings();});
$('#setting-motion').addEventListener('change',event=>{save.settings.reducedMotion=event.target.checked;if(game)game.reducedMotion=event.target.checked;persist();renderSettings();syncPrepShowcaseLoop();});
$('#character-cards').addEventListener('pointermove',event=>{
  const card=event.target.closest('.character-card');if(!card)return;
  const rect=card.getBoundingClientRect();
  portraitYaw[card.dataset.hero]=((event.clientX-rect.left)/Math.max(1,rect.width)-0.5)*1.15;
  if(save.settings.reducedMotion&&stereo3DEnabled)drawPortraitFrame(0.42);
});
$('#character-cards').addEventListener('pointerleave',()=>{portraitYaw.bone=0;portraitYaw.witch=0;portraitYaw.rogue=0;if(save.settings.reducedMotion&&stereo3DEnabled)drawPortraitFrame(0.42);},true);
$('#pause-button').addEventListener('click',pauseRun);$('#resume-button').addEventListener('click',resumeRun);
$('#end-run-button').addEventListener('click',()=>game?.finish(false));
$('#again-button').addEventListener('click',startRun);$('#return-button').addEventListener('click',returnLobby);
$('#dash-button').addEventListener('pointerdown',event=>{event.preventDefault();game?.dash();});
$('#dash-button').addEventListener('click',event=>{if(event.detail===0)game?.dash();});
$('#upgrade-dialog').addEventListener('cancel',event=>event.preventDefault());
$('#result-dialog').addEventListener('cancel',event=>{event.preventDefault();returnLobby();});
$('#pause-dialog').addEventListener('cancel',event=>{event.preventDefault();resumeRun();});

document.addEventListener('keydown',event=>{
  if($('#arena').hidden||event.ctrlKey||event.metaKey||event.altKey)return;
  if($('#upgrade-dialog').open){if(['Digit1','Digit2','Digit3'].includes(event.code)){event.preventDefault();selectUpgrade(choices[Number(event.code.slice(-1))-1]);}return;}
  if(event.code==='Escape'){
    if($('#pause-dialog').open){event.preventDefault();resumeRun();return;}
    if($$('dialog[open]').length)return;
    if(!finished){event.preventDefault();pauseRun();}return;
  }
  if($$('dialog[open]').length)return;
  if(event.target instanceof Element && event.target.closest('button,a,input,select,textarea,[contenteditable]'))return;
  if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.code)){event.preventDefault();keys.add(event.code);syncKeys();}
  if(event.code==='Space'){event.preventDefault();if(!event.repeat)game?.dash();}
  if(!event.repeat&&event.code==='KeyQ'){event.preventDefault();triggerTacticalItem('star_magnet');}
  if(!event.repeat&&event.code==='KeyE'){event.preventDefault();triggerTacticalItem('cosmic_nova');}
  if(!event.repeat&&event.code==='KeyR'){event.preventDefault();triggerTacticalItem('aegis_tonic');}
});
document.addEventListener('keyup',event=>{if(keys.delete(event.code))syncKeys();});
window.addEventListener('blur',()=>{resetInput();if(game&&!finished&&game.state==='playing')pauseRun();});
$('#joystick').addEventListener('pointerdown',event=>{if(joystickPointer!==null)return;event.preventDefault();joystickPointer=event.pointerId;event.currentTarget.setPointerCapture(event.pointerId);moveJoystick(event);});
$('#joystick').addEventListener('pointermove',event=>{if(event.pointerId===joystickPointer)moveJoystick(event);});
for(const name of ['pointerup','pointercancel','lostpointercapture'])$('#joystick').addEventListener(name,event=>{if(event.pointerId===joystickPointer)resetInput();});
/** moveJoystick：封装当前模块的子流程逻辑并维护边界安全。 */
function moveJoystick(event){const rect=$('#joystick').getBoundingClientRect();const dx=event.clientX-(rect.left+rect.width/2),dy=event.clientY-(rect.top+rect.height/2);const distance=Math.hypot(dx,dy),max=35,scale=distance>max?max/distance:1;$('#joystick-stick').style.transform=`translate(${dx*scale}px,${dy*scale}px)`;game?.setInput({x:dx*scale/max,y:dy*scale/max});}

$('#export-button').addEventListener('click',()=>{
  const url=URL.createObjectURL(new Blob([exportSave(save)],{type:'application/json'}));const link=document.createElement('a');link.href=url;link.download=`tougaigu-save-${getDailyKey()}.json`;link.click();setTimeout(()=>URL.revokeObjectURL(url),10000);$('#save-message').textContent='存档已导出。把它留好，下一次接着冒险。';
});
$('#import-file').addEventListener('change',async event=>{
  const file=event.target.files?.[0];if(!file)return;
  try{if(file.size>256000)throw new Error('存档文件过大，请选择游戏导出的 JSON 文件。');const next=importSave(await file.text());if(!window.confirm(`导入后将替换当前浏览器的进度：${next.stats.runs} 次冒险、${next.bones} 骨片。确定导入吗？`))return;menuLease=null;game?.destroy();game=null;activeRun=null;save=next;const ok=persist();renderLobby();renderSettings();startRun();toast(ok?'存档已导入，已按新进度开始。':'存档已载入，请保留导出备份。');}catch(error){$('#save-message').textContent=error.message;}finally{event.target.value='';}
});
window.addEventListener('pageshow',()=>{if(!game)renderLobby();});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!game)renderLobby();});
shell = mountGameShell({
  gameId:'survivor',
  onAction(action) {
    if (action === 'shop') openCommerceStore('bundles');
    if (action === 'events') openFestivalHub();
    if (action === 'map') openPreparation('home');
    if (action === 'profile') openPreparation('journal');
    if (action === 'help') openMenuDialog('#help-dialog');
    if (action === 'settings') { renderSettings(); $('#save-message').textContent=''; openMenuDialog('#settings-dialog'); }
    if (action === 'pause') pauseRun();
  },
  onOverlayChange(open) {
    shellOverlayOpen = open;
    if (open) pauseForMenu(); else resumeAfterMenu();
  }
});
for (const id of menuDialogIds) if(id!=='festival-hub' && id!=='commerce-dialog')$(`#${id}`).addEventListener('close', ()=>{if(id==='prep-dialog')stopPrepShowcaseLoop();resumeAfterMenu();});
syncLiteRewardSummary();
updateShell();
const requestedFestival = typeof location !== 'undefined' ? getFestival(new URLSearchParams(location.search).get('festival')) : null;
if (requestedFestival) {
  location.replace('./dream.html?festival=' + encodeURIComponent(requestedFestival.id));
} else {
  selectMode('standard');renderLobby();persist();startRun();
}
