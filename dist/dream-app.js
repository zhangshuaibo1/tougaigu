import { dreamStops, dreamDirections, touchApproach } from './dream-wayfinding.js';
import { DreamGame } from './dream-engine.js';
import { createStoryPortraitController, PORTRAIT_MOODS } from './dream-story-portrait.js';
import { renderEndingScene as renderEndingArtwork } from './dream-ending-art.js';
import { getEndingScene, renderEndingScene } from './dream-ending-scene.js';
import { mountGameShell } from './game-shell.js';
import { createFestivalHub } from './festival-hub.js';
import { loadCommerceSave, getStorePromoBadge } from './commerce.js';
import { REWARD_ITEMS, loadRewardSave } from './play-rewards.js';
import { getFestival, getFestivalPuzzle, getFestivalPostscript } from './dream-festivals.js';
import { getCapScene } from './dream-cap-story.js';
import { createCapBook } from './cap-book.js';
import { getCapActivity } from './dream-cap-activities.js';
import { CAP_ACTIVITY_SAVE_KEY, capActivityRevision, loadCapActivitySave, persistCapActivitySave, validateCapActivitySave, mergeCapActivitySaves, replaceCapActivitySave, getCapActivityRecord, getCapActivityStats, recordCapActivityEvent } from './cap-activity-progress.js';
import { getLostCase, evaluateLostClaim, LOST_CASE_TOTALS } from './dream-lost-cases.js';
import { getStoryEncounter } from './dream-encounters.js';
import { getJourneyFacts, getDiscoveredLetter, resolveChapterStory, getJourneyCapLines } from './dream-journey.js';
import { getStageObjective, getStageActions, formatControlHint } from './dream-ui.js';
import { createDirectionInput, padDirections } from './dream-direction-input.js';
import { createModalInputGuard } from './dream-modal-input.js';
import { LOST_SAVE_KEY, lostRevision, loadLostSave, persistLostSave, validateLostSave, mergeLostSaves, replaceLostSave, getLostRecord, getLostStats, recordLostEvent } from './lost-progress.js';
import {
  CHAPTERS, CAST, STORY_CHOICES, ENDINGS, STAMPS, STORY_ITEMS, PUZZLES,
  CHAPTER_LETTER_NOTES, KEEPSAKE_WHISPERS, getPauseCompanionshipWhisper, getStoryChoiceEcho,
  getStoryChoiceAftermath, getStampOriginVignette, getEndingPostscript, getChapterPostcardEpigraph,
  getLetterTrailHint, getChapterPerformancePraise, getJourneyEchoSummary, getCompanionBonds,
  getEndingConstellationView, getSolvedRiddleArchive, getChapterMapMotto, getChapterReturnVisitNote,
  getLetterCompletionSeal, getTravelerPostmanRank, getKeepsakeResonanceCouplet, getKeepsakeOriginVignette,
  getEndingSealBenediction, getFlawlessChapterCitation, getDetectivePostmanRank, getCapTroupeRank,
  getStampCuratorRank, getRiddlePoetRank, getCompanionFellowshipRank, getMemoryArchivistRank,
  getEndingSkyCuratorRank, getEpistolaryHeartRank, getKeepsakeCuratorRank, getStarlightCollectorRank,
  getCapCuratorRank, getCentennialDawnSovereignRank, getFlawlessStrideRank, getChapterCrownScholarRank,
  getWaystonePilgrimRank, getEpistolaryChroniclerRank, getDawnHorizonHeraldRank, getReunionTeaHostRank,
  getLanternKeeperPoetRank, getPostmarkHistorianRank, getHeartCorrespondentRank, getHomecomingWandererRank,
  getLostOwnerGratitudeRank, getWardrobeSeamstressNote, getPuzzleLanternEcho, getLanternRiddleSageRank,
  getPouchCurioInscription, getChapterDawnBenediction, getPouchApothecaryRank, getTravelerAttireStory,
  getFestivalHostAttireNote, getBeaconWayfarerRank, getChapterSilhouetteProverb, getRadiantPostmanRank,
  getCompanionCatPostbagNote, getCheckpointWaystoneInscription, getFestivalGiftRibbonStory,
  getFestivalHostTeaInvitation, getSoulLanternResonanceRank, getLitPoemLanternSonnet, getNpcReplyPostcard,
  getDawnPostmanV135Chronicle,
  getCompanionNightTalk, getCompanionPersonalLetter, getFestivalEnvoyGiftNote, getStationDepartureBroadcast,
  getFestivalStreetBroadcast, getKeepsakeTouchEcho, getCompanionBondTouchEcho, getStampPostmarkChime,
  getRiddleCardTouchEcho, getEndingSkyTouchEcho, getEndingVignetteHotspotWhisper,
  getLetterFragmentTouchWhisper, getPuzzleSpeakerTouchWhisper, getStorySpeakerPortraitWhisper,
  getStoryAwakeningWhisper, getExitPortalKeystoneVow, getTrailSignpostInscription, getVeilProsceniumMotto,
  getWindCurrentWhisper, getPlatformStepstoneProverb, getSpiritTetherChapterSonnet, getHazardCompassCounsel,
  getCapOpeningHingeWhisper, getCapMusicboxWindupEcho, getMoonPlayActWhisper, getLostCaseClaimantWhisper,
  getLostOwnerThankYouLetter, getLostEncoreReplayEcho, getCelestialSkyVaultVerse,
  getCompanionCourierBellWhisper, getShiguangSpiritSatchelWhisper, getAshiRucksackTagWhisper,
  getNpcWelcomePedestalBenediction, getFeatherTalismanGuardianVow, getCapSwitchJunctionChime,
  getHorizonSanctuaryBeaconBallad, getMusicboxKeyLullabyVerse, getExitWayfinderStepstoneVerse,
  getThoughtFlightHomecomingChime, getSanctuaryDoorKnockerSonnet, getSoulPulseLotusVerse,
  getMushroomBounceBowtieRhyme, getWindWeathervaneZenithChime, getTurntableShowcaseCenturyOde,
  getPressurePlateFootstepChime, getCheckpointEavesChimeVerse, getExitSconceLanternBenediction,
  getPoemLanternEaveSonnet, getNpcSanctuaryLampCanticle, getTravelerSternLanternChant,
  getPlatformNewelLanternProverb, getBorrowedStageBannerBallad, getPostmasterBroochFellowshipVow,
  getPanoramicScrollVistaOde, getWishingCometThresholdBallad, getStarlakeSundialSpurCanticle,
  getHorizonFlockTiaraSonnet, getSkybridgeMilestoneChimeLyric, getFloatingIsletWristwatchOde,
  getWishingLanternNewelChant, getStarSkiffFeatherClipBallad, getAuroraVeilEarclipCanticle,
  getPostalBalloonTasselSonnet, getBicentennialDawnAstrolabeAnthem, getStarfallCascadeAnkletLyric,
  getObservatoryWeathervaneLyric, getCarillonGirdleSong, getHarborJettyEpauletteOde, getZeppelinCorbelBallad,
  getClepsydraUnderdeckCanticle, getSwallowKiteBarretteBallad, getWaterwheelPostcapChant,
  getLightshipCuffBallad, getOrreryRotundaAnthem, getSwanGliderCuffSong, getMusicboxGazeboCanticle,
  getPosthousePagodaSwivelOde,
  loadDreamSave, persistDreamSave, validateDreamSave, getUnlockedChapter, getJourneyStats,
  earnedStampIds, completeDreamChapter, chooseStoryReply, getEnding, rememberEnding,
  nextPendingChoice, getPuzzle, checkPuzzleAnswer, recordPuzzleSolve,
} from './dream-story.js';

const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const icon = (name, className = '') => '<svg class="' + className + '" aria-hidden="true"><use href="#d-' + name + '"/></svg>';
const timeLabel = seconds => Math.floor(Math.max(0, seconds) / 60).toString().padStart(2, '0') + ':' + Math.floor(Math.max(0, seconds) % 60).toString().padStart(2, '0');
const chaptersInChinese = ['第一幕', '第二幕', '第三幕', '第四幕', '第五幕', '第六幕'];
const stars = value => [0, 1, 2].map(index => icon('star', index < value ? 'earned' : '')).join('');
let save = loadDreamSave();
const motionMedia = matchMedia('(prefers-reduced-motion: reduce)');
const reduceMotion = () => motionMedia.matches || save.settings.reducedMotion;
let game = null;
let currentChapter = 0;
let currentHud = null;
let storySequence = null;
let storyPortraitController = null;
let activePuzzle = null;
let activeChoice = null;
let lastResult = null;
let settled = false;
let storageWarningShown = false;
let toastTimer, announcementTimer;
const heldKeys = new Set();
const padGestures = new Map();
let controlSource = matchMedia('(pointer: coarse)').matches ? 'buttons' : 'keyboard';
$('#dream-stage').dataset.input = controlSource;
const directionInput = createDirectionInput({
  available: gameplayAvailable,
  onChange: syncInput,
  onUp: () => { if (currentHud?.form === 'body') game?.jump(); },
});
const modalInput = createModalInputGuard({ maxRecords: 32 });
let lastHudAt = 0;
let shell = null;
let overlayResumeGame = null;
let shellOverlayOpen = false;
let suppressPauseDialog = false;
let overlayReturnToPause = false;
let hub = null;
let hubSummary = null;
let commerceStore = null;
let commerceStorePromise = null;
let dream3DStagePromise = null;
let lostEvidencePromise = null;
let currentFestival = null;
let activeStop = null;
let pendingTalk = false;
let stageActionPulseTimer = null;

/** 为梦境动作按钮和键盘动作提供同一条短促的场景反馈脉冲。 */
function pulseStageAction(kind = 'interact') {
  const stage = $('#dream-stage');
  if (!stage) return;
  const color = kind === 'jump' ? '#ffb86b' : kind === 'cap' ? '#b9e7ff' : '#ffe29a';
  stage.style.setProperty('--stage-action-color', color);
  stage.classList.remove('is-action-pulse');
  requestAnimationFrame(() => stage.classList.add('is-action-pulse'));
  clearTimeout(stageActionPulseTimer);
  stageActionPulseTimer = setTimeout(() => stage.classList.remove('is-action-pulse'), 460);
}

/** 按需异步加载 3D 梦境舞台模块并安全挂载至当前活跃战局，削减梦境页首屏冷启动体积。 */
function ensureDream3DStage(targetGame) {
  if (!targetGame || targetGame.destroyed || !stereo3DEnabled) return;
  if (targetGame.stage3D) {
    targetGame.stage3D.setEnabled(stereo3DEnabled);
    $('#dream-stage').classList.toggle('has-stereo-camera', Boolean(targetGame.stage3D.isActive()));
    return;
  }
  dream3DStagePromise ||= import('./dream-3d-stage.js');
  dream3DStagePromise.then(({ attachDream3DStage }) => {
    if (targetGame !== game || targetGame.destroyed || targetGame.stage3D || !stereo3DEnabled) return;
    const stage3D = attachDream3DStage(targetGame, { enabled: stereo3DEnabled });
    $('#dream-stage').classList.toggle('has-stereo-camera', Boolean(stage3D?.isActive()));
    targetGame.render?.();
  }).catch(() => {
    dream3DStagePromise = null;
    if (targetGame === game && !targetGame.destroyed && stereo3DEnabled) {
      $('#dream-stage').classList.remove('has-stereo-camera');
      toast('3D 场景未载入，已使用二维画面。可在设置里重新打开 3D。');
    }
  });
}
let runSessionId = '';
let capBook = null;
let capBubbleTimer = null;
let lastCapBubbleAt = -Infinity;
let capActivitySave = loadCapActivitySave();
let capActivityStorageWarned = false;
let lostSave = loadLostSave();
let lostStorageWarned = false;
let lastLostEvidence = '';
const STEREO_3D_KEY = 'tougaigu-stereo-3d-v1';
let stereo3DEnabled = (() => { try { return localStorage.getItem(STEREO_3D_KEY) !== '0'; } catch { return true; } })();

/** journeyFacts：封装当前模块的子流程逻辑并维护边界安全。 */
function journeyFacts(chapterIndex) {
  const facts = getJourneyFacts({ stationRecord: capBook?.getRecord('story-0'), greenhouseRecord: capBook?.getRecord('story-1') });
  if (game && !currentFestival && currentChapter === chapterIndex) return { ...facts, ...game.getSnapshot().journey };
  return facts;
}

/** chapterStory：封装当前模块的子流程逻辑并维护边界安全。 */
function chapterStory(chapterIndex, kind) {
  return resolveChapterStory(chapterIndex, kind, journeyFacts(chapterIndex)) || CHAPTERS[chapterIndex]?.[kind];
}

/** discoveredLetter：封装当前模块的子流程逻辑并维护边界安全。 */
function discoveredLetter(chapterIndex) {
  return getDiscoveredLetter(chapterIndex, { record: capBook?.getRecord('story-' + chapterIndex), legacyCount: save.chapters[chapterIndex]?.bestMemories });
}

/** controlHint：封装当前模块的子流程逻辑并维护边界安全。 */
function controlHint(text, snapshot = currentHud) { return formatControlHint(text, controlSource, getStageActions(snapshot || {})); }

/** 记录并切换当前生效的输入源（键盘、触屏或手柄），动态同步界面按键提示。 */
function setControlSource(source) {
  if (controlSource === source) return;
  controlSource = source;
  $('#dream-stage').dataset.input = source;
  if (game) { lastHudAt = -Infinity; onHud(game.getSnapshot()); }
}

/** portraitForLine：封装当前模块的子流程逻辑并维护边界安全。 */
function portraitForLine(line, festival = currentFestival) {
  const moods = Object.hasOwn(PORTRAIT_MOODS,line.speaker) ? PORTRAIT_MOODS[line.speaker] : [];
  if (moods.includes(line.mood)) return './assets/portrait-' + (line.speaker === 'ashi' ? 'hero-' : 'soul-') + line.mood + '.svg';
  if (line.speaker === 'ashi') return hub?.portrait(festival) || CAST.ashi.portrait;
  return (line.speaker === 'festival' ? festival?.npc : CAST[line.speaker])?.portrait || CAST.ashi.portrait;
}

/** hideCapBubble：管理界面弹窗或游戏会话生命周期状态切换。 */
function hideCapBubble() {
  clearTimeout(capBubbleTimer);
  $('#cap-bubble').classList.remove('show');
  $('#cap-bubble').inert = true;
}

/** onCapEvent：响应用户交互或引擎回调事件并协调视图更新。 */
function onCapEvent(event) {
  const outcome = capBook?.record(event);
  if (!outcome?.ok) return;
  if (event.type === 'open' && currentHud?.lostCase?.opened && currentHud.lostCase.nearBox) return;
  const scene = outcome.scene;
  const now = performance.now();
  let lines;
  if (event.type === 'open') lines = outcome.firstOpen ? scene.opening : scene.reopening;
  else if (event.type === 'return') { if (now - lastCapBubbleAt < 1600) return; lines = scene.returning; }
  else if (outcome.changed) lines = [event.type === 'memory' ? scene.memories[event.index] : scene.seals[event.index]];
  if (event.type === 'memory' && event.chapterIndex === 0 && !event.festivalId && event.index === 0 && game?.firstTicket.phase === 'held') {
    lines = [{ speaker: 'light', mood: 'joy', text: '去程票抱好了！按 E，陪我把它送回头顶的小火车。' }];
  }
  if (!event.festivalId) lines = getJourneyCapLines(event.chapterIndex, event, game?.getSnapshot().journey || journeyFacts(event.chapterIndex)) || lines;
  showCapLines(lines);
}

/** showCapLines：管理界面弹窗或游戏会话生命周期状态切换。 */
function showCapLines(lines) {
  if (!lines?.length || document.querySelector('dialog[open]')) return;
  const now = performance.now();
  lastCapBubbleAt = now;
  clearTimeout(capBubbleTimer);
  clearTimeout(announcementTimer);
  $('#stage-announcement').classList.remove('show');
  const bubbleAvatar = $('#cap-bubble-portrait');
  bubbleAvatar.src = portraitForLine(lines[0]);
  // 发言人的名字已在正文中。图片不重复播报，独立操作仍有名称。
  bubbleAvatar.alt = '';
  bubbleAvatar.setAttribute('aria-label', lines[0]?.speaker === 'light' ? '聆听拾光的寄语' : '聆听阿拾的寄语');
  bubbleAvatar.dataset.capBubbleAvatar = lines[0]?.speaker === 'light' ? 'light' : 'ashi';
  bubbleAvatar.dataset.bubbleStep = '0';
  bubbleAvatar.tabIndex = 0;
  bubbleAvatar.setAttribute('role', 'button');
  bubbleAvatar.style.pointerEvents = 'auto';
  bubbleAvatar.style.cursor = 'pointer';
  bubbleAvatar.title = '轻触聆听八音盒发条摇篮曲与行囊寄语';
  $('#cap-bubble-lines').innerHTML = lines.slice(0, 2).map(line => '<p data-speaker="' + line.speaker + '"><b>' + (line.speaker === 'light' ? '拾光' : '阿拾') + '</b>' + escapeHtml(controlHint(line.text)) + '</p>').join('');
  $('#cap-bubble').inert = false;
  $('#cap-bubble').classList.add('show');
  capBubbleTimer = setTimeout(hideCapBubble, lines.length > 1 ? 5800 : 3800);
}

/** openCapBook：管理界面弹窗或游戏会话生命周期状态切换。 */
function openCapBook() { capBook?.open({ chapterIndex: currentChapter, festivalId: currentFestival?.id }); }

/** 刷新顶部壳层与手账中的脑洞剧场帽盒收集进度徽章摘要。 */
function updateCapSummary() {
  const stats = capBook?.stats() || { opened: 0 };
  const activities = getCapActivityStats(capActivitySave);
  const lost = getLostStats(lostSave);
  const troupe = getCapTroupeRank(activities);
  const capCurator = getCapCuratorRank(stats.opened, 16);
  const summaryEl = $('#journal-cap-summary');
  summaryEl.textContent = stats.opened + ' / 16 个脑洞 · 借景 ' + activities.completed + ' / 16' + (lost.variants ? ' · 回执 ' + lost.variants + ' / ' + LOST_CASE_TOTALS.variants : '') + ' · ' + capCurator.rank + ' · ' + troupe.rank;
  summaryEl.title = capCurator.motto + ' | ' + troupe.motto;
}

/** currentLostCase：封装当前模块的子流程逻辑并维护边界安全。 */
function currentLostCase() {
  return getLostCase(getCapScene({ chapterIndex: currentChapter, festivalId: currentFestival?.id }).id);
}

/** syncLostInstance：同步更新状态数据或刷新关联界面视图。 */
function syncLostInstance() {
  const item = currentLostCase();
  game?.setLostCaseRecord(item ? getLostRecord(lostSave, item.id) : null, lostRevision(lostSave));
}

/** storeLostProgress：校验并持久化当前进度数据到本地存储或导出结构。 */
function storeLostProgress() {
  const okay = persistLostSave(lostSave);
  if (!okay && !lostStorageWarned) {
    lostStorageWarned = true;
    toast('失物故事可以继续。请在设置里导出旅途存档，收好物证和回执。');
  }
  return okay;
}

/** onLostCase：响应用户交互或引擎回调事件并协调视图更新。 */
function onLostCase(event) {
  lostSave = mergeLostSaves(lostSave, loadLostSave());
  if (event.revision !== lostRevision(lostSave)) {
    syncLostInstance();
    capBook?.refreshActivities();
    updateCapSummary();
    return;
  }
  const result = recordLostEvent(lostSave, event);
  if (!result.ok) return;
  if (result.changed) {
    storeLostProgress();
    capBook?.refreshActivities();
    updateCapSummary();
  }
  const item = getLostCase(event.sceneId);
  if (!item) return;
  if (event.type === 'open') showCapLines([{ speaker: 'light', mood: 'peek', text: item.intro }]);
  if (event.type === 'wrong' || event.type === 'solve') {
    const judgement = evaluateLostClaim(event.caseId, event.variant, event.claimantId);
    if (!judgement.valid) return;
    showCapLines([{ speaker: 'light', mood: judgement.correct ? 'joy' : 'peek', text: judgement.feedback }]);
  }
}

/** renderLostEvidence：执行当前视图或图元节点的纯表现层绘制渲染。 */
function renderLostEvidence(lost) {
  const evidence = lost?.evidence || null;
  const key = evidence ? JSON.stringify([lost.caseId, lost.variant, evidence]) : '';
  const card = $('#stage-lost-evidence');
  card.hidden = !evidence;
  if (key === lastLostEvidence) return;
  lastLostEvidence = key;
  if (!evidence) { card.replaceChildren(); return; }
  const heading = document.createElement('div');
  heading.className = 'lost-evidence-heading';
  heading.dataset.evidenceHead = String(lost.caseId || '') + ':' + String(lost.variant || 0);
  heading.dataset.evidStep = '0';
  heading.tabIndex = 0;
  heading.setAttribute('role', 'button');
  heading.style.pointerEvents = 'auto';
  heading.style.cursor = 'pointer';
  heading.title = '轻触查看名侦探邮差勋阶与认领心声';
  const kind = document.createElement('small');
  kind.textContent = evidence.kind === 'claimant' ? '认领者' : '物证';
  const title = document.createElement('strong');
  title.textContent = evidence.title;
  heading.append(kind, title);
  const text = document.createElement('p');
  text.textContent = evidence.text;
  card.replaceChildren(heading, text);
  const diagram = evidence.diagram;
  if (diagram?.type === 'notes') {
    const notes = document.createElement('ol');
    notes.className = 'lost-evidence-notes';
    for (const note of diagram.notes) {
      const row = document.createElement('li');
      row.textContent = note.mark + ' ' + note.text;
      notes.append(row);
    }
    card.append(notes);
  }
  if (diagram) {
    const token = Symbol('lost-diagram');
    card._diagramToken = token;
    lostEvidencePromise ||= import('./lost-evidence.js');
    lostEvidencePromise.then(({ createLostDiagram }) => {
      if (!card.isConnected || card._diagramToken !== token) return;
      const picture = createLostDiagram(diagram);
      if (picture) card.append(picture);
    }).catch(() => {});
  }
}

/** onCapActivity：响应用户交互或引擎回调事件并协调视图更新。 */
function onCapActivity(event) {
  capActivitySave = mergeCapActivitySaves(capActivitySave, loadCapActivitySave());
  const revision = capActivityRevision(capActivitySave);
  if ((event.revision || '0:base') !== revision) {
    const scene = getCapScene({ chapterIndex: currentChapter, festivalId: currentFestival?.id });
    game?.setCapActivityRecord(getCapActivityRecord(capActivitySave, scene.id), revision);
    capBook?.refreshActivities();
    updateCapSummary();
    return;
  }
  const outcome = recordCapActivityEvent(capActivitySave, event);
  if (!outcome.ok) return;
  if (outcome.changed) {
    if (!persistCapActivitySave(capActivitySave) && !capActivityStorageWarned) { capActivityStorageWarned = true; toast('借景小戏可以继续。请在设置里导出旅途存档，收好已完成的路线。'); }
    capBook?.refreshActivities();
    updateCapSummary();
  }
  const activity = outcome.activity;
  const now = performance.now();
  if ((event.type === 'start' && now - lastCapBubbleAt < 1700) || (event.type === 'wrong' && now - lastCapBubbleAt < 3000)) return;
  const line = event.type === 'step' ? activity.steps[event.stepIndex] : event.type === 'complete' ? activity.complete : event.type === 'wrong' ? activity.wrong : event.variant > 0 ? activity.replay : activity.start;
  showCapLines([line]);
}

/** resolveDreamPromoBadge：在不阻塞首屏加载商城模块的前提下计算顶栏可领福利角标。 */
function resolveDreamPromoBadge() {
  if (commerceStore?.hasStarterPromo) return commerceStore.hasStarterPromo();
  const badge = getStorePromoBadge(loadCommerceSave());
  return badge === '惠' ? '' : badge;
}
/** ensureDreamCommerceStore：按需异步加载并单例初始化梦境星海商城模块。 */
async function ensureDreamCommerceStore() {
  if (commerceStore) return commerceStore;
  if (!commerceStorePromise) {
    commerceStorePromise = import('./commerce-ui.js').then(({ createCommerceStore }) => {
      commerceStore = createCommerceStore({
        gameId: 'dream',
        onSyncRewards() { hub?.refresh?.(); updateSeasonLabel(); },
        onUseDreamItem(id) { return hub?.useRewardItem?.(id) === true; },
        onOpen: openDialog,
        onClose: resumeAfterOverlay,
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
/** openDreamCommerceStore：响应商城或快捷道具补给入口点击并按需打开商城弹窗。 */
function openDreamCommerceStore(tab = 'bundles') {
  ensureDreamCommerceStore().then(store => store.open(tab)).catch(() => {
    toast('商城模块加载失败，请稍后重试。');
  });
}
/** updateShell：同步更新状态数据或刷新关联界面视图。 */
function updateShell() {
  const stats = getJourneyStats(save);
  const soul = currentHud?.form === 'soul';
  shell?.update({ role: soul ? '拾光' : '阿拾', progress: currentFestival ? currentFestival.name + ' · ' + (currentHud?.gifts || 0) + '/3 礼物' : stats.completed + '/6 章 · ' + stats.memories + '/18 记忆', portrait: hub?.portrait(currentFestival, soul ? 'light' : 'ashi'), rewards: hubSummary?.claimable || 0, promoBadge: resolveDreamPromoBadge() });
}

const QUICK_ITEM_ICONS = { glow_candy: 'pouch-candy', star_compass: 'pouch-compass', feather_charm: 'pouch-feather' };
/** renderDreamQuickItems：执行当前视图或图元节点的纯表现层绘制渲染。 */
function renderDreamQuickItems() {
  const bar = $('#dream-quick-items');
  if (!bar) return;
  const inv = loadRewardSave().inventory || {};
  const html = REWARD_ITEMS.map((item, idx) => {
    const count = inv[item.id] || 0;
    const sym = QUICK_ITEM_ICONS[item.id] || 'star';
    const curioLore = getPouchCurioInscription(item.id);
    return '<button type="button" class="dream-quick-pill' + (count <= 0 ? ' is-empty' : '') + '" data-dream-quick-item="' + item.id + '" title="' + escapeHtml(item.name + '（持有 ' + count + '）：' + item.desc + (curioLore ? ' · ' + curioLore : '') + (count <= 0 ? ' 点击前往星海商城补充' : ' 按 ' + (idx + 1) + ' 键或点击立即使用')) + '"><kbd>' + (idx + 1) + '</kbd><i style="color:' + item.color + '">' + icon(sym, 'quick-item-svg') + '</i><span>' + escapeHtml(item.name) + '</span><b>' + (count > 0 ? '×' + count : '+') + '</b></button>';
  }).join('');
  if (bar.innerHTML !== html) bar.innerHTML = html;
}
/** triggerDreamQuickItem：响应用户交互或引擎回调事件并协调视图更新。 */
function triggerDreamQuickItem(itemId) {
  if (!gameplayAvailable() || !hub) return false;
  const count = loadRewardSave().inventory?.[itemId] || 0;
  if (count <= 0) {
    openDreamCommerceStore('items');
    return false;
  }
  const ok = hub.useRewardItem(itemId);
  if (!ok) {
    toast('当前状态暂无需消耗该道具，已为你留在随身邮包。');
    return false;
  }
  if (game) game.emoteTime = Math.max(game.emoteTime || 0, 1.9);
  renderDreamQuickItems();
  $('#dream-canvas').focus({ preventScroll: true });
  return true;
}

/** updateSeasonLabel：同步更新状态数据或刷新关联界面视图。 */
function updateSeasonLabel() {
  const season = currentFestival || hub?.getSeason();
  $('#stage-season-label').textContent = season?.title || '四季来信';
  $('#stage-season-note').textContent = currentFestival ? '节日支线' : season ? '进行中 · 有礼物' : '故事与礼物';
  $('#stage-back-story').hidden = !currentFestival;
  $('#journal-dialog .profile-identity img').src = hub?.portrait(currentFestival) || './assets/portrait-hero.svg';
  renderDreamQuickItems();
  updateShell();
}

/** openFestivalHub：管理界面弹窗或游戏会话生命周期状态切换。 */
function openFestivalHub(tab = 'stories') {
  hub?.setUsable(Boolean(game && !settled && !activePuzzle && !pendingTalk));
  hub?.open(tab, currentFestival?.id);
}

/** pauseForOverlay：管理界面弹窗或游戏会话生命周期状态切换。 */
function pauseForOverlay() {
  hideCapBubble();
  if (!game || settled || game.state !== 'playing') return;
  overlayResumeGame = game;
  suppressPauseDialog = true;
  resetInput();
  game.pause('overlay');
  suppressPauseDialog = false;
}

/** resumeAfterOverlay：管理界面弹窗或游戏会话生命周期状态切换。 */
function resumeAfterOverlay() {
  if (shellOverlayOpen || document.querySelector('dialog[open]') || storySequence || activeChoice || activePuzzle || pendingTalk || document.hidden) return;
  if (settled && currentFestival && lastResult?.festivalId === currentFestival.id) { openDialog('#result-dialog'); return; }
  if (overlayReturnToPause && game && !settled && game.state === 'paused') {
    overlayReturnToPause = false;
    showPause('manual');
    return;
  }
  const pausedGame = overlayResumeGame;
  overlayResumeGame = null;
  if (pausedGame && pausedGame === game && !settled) {
    resetInput();
    game.resume();
    $('#dream-canvas').focus({ preventScroll: true });
  }
}

/** openMap：管理界面弹窗或游戏会话生命周期状态切换。 */
function openMap() {
  renderLobby();
  $('#map-feedback').textContent = '';
  const bar = $('#map-stops');
  const stops = settled ? [] : dreamStops(game);
  bar.hidden = !stops.length;
  bar.replaceChildren(...stops.map(stop => {
    const button = document.createElement('button');
    button.type = 'button';
    button.disabled = Boolean(stop.locked);
    button.dataset.stop = stop.id;
    button.textContent = stop.locked ? '失物匣 · 先完成借景' : stop.label + ' ↗';
    if (!stop.locked) button.setAttribute('aria-label', '指引前往' + stop.label);
    return button;
  }));
  $('#map-continue').innerHTML = settled ? '下一章 <span>→</span>' : '继续游戏 <span>→</span>';
  if (currentFestival && settled) $('#map-continue').innerHTML = '返回主线 <span>→</span>';
  if (!currentFestival && settled && getJourneyStats(save).completed === 6) $('#map-continue').innerHTML = '重访本章 <span>→</span>';
  openDialog('#map-dialog');
}

// 指引仅跟随本场。它不移动角色、不代替解谜，也不会给下一场留下旧目标。
function clearDirections() {
  activeStop = null;
  $('#stage-route').hidden = true;
  $('#stage-objective').hidden = false;
}

function guideFromBook(id) {
  activeStop = dreamStops(game).find(stop => stop.id === id && !stop.locked);
  if (!activeStop) return;
  $('#stage-announcement').classList.remove('show');
  refreshDirections();
}

function refreshDirections() {
  const info = dreamDirections(game, activeStop);
  if (!info || info.arrived) {
    clearDirections();
    if (info) announce({type: 'arrival', text: info.text});
    return;
  }
  const button = $('#stage-route');
  if (button.firstElementChild.textContent !== info.text) {
    button.firstElementChild.textContent = info.text;
    button.setAttribute('aria-label', info.text + '，取消指引');
  }
  button.hidden = false;
  $('#stage-objective').hidden = true;
}

$('#map-stops').addEventListener('click', event => {
  const button = event.target.closest('[data-stop]');
  if (!button || settled) return;
  const stop = dreamStops(game).find(item => item.id === button.dataset.stop);
  if (!stop || stop.locked) return;
  activeStop = stop;
  $('#stage-announcement').classList.remove('show');
  continueFromMap();
  refreshDirections();
});
$('#stage-route').addEventListener('click', () => {
  clearDirections();
  $('#dream-canvas').focus({preventScroll: true});
});

/** 从当前暂停场景继续，已完成时沿用原有章节推进规则。 */
function continueFromMap() {
  if (currentFestival && settled) launchChapter(Math.min(save.lastChapter, getUnlockedChapter(save)));
  else if (!game || settled) beginChapter(getJourneyStats(save).completed === 6 ? save.lastChapter : getUnlockedChapter(save));
  else {
    overlayReturnToPause = false;
    if (game.state === 'paused') overlayResumeGame = game;
    $('#map-dialog').close();
    // close 事件在后续任务才派发。此处先归还焦点与控制权，防止吞掉关图后的第一个方向键。
    resumeAfterOverlay();
  }
}

/** handleShellAction：响应用户交互或引擎回调事件并协调视图更新。 */
function handleShellAction(action) {
  if (action === 'shop') openDreamCommerceStore('bundles');
  if (action === 'map') openMap();
  if (action === 'profile') openJournal();
  if (action === 'events') openFestivalHub();
  if (action === 'help') { wireGuideStepCards(); openDialog('#guide-dialog'); }
  if (action === 'settings') { renderSettings(); $('#dream-save-message').textContent = ''; openDialog('#preferences-dialog'); }
  if (action === 'pause') { resetInput(); game?.pause('manual'); }
}


/** 地图提示保留到离开地图。其他反馈跟随当前操作层，避免被原生对话框遮住。 */
function toast(message) {
  clearTimeout(toastTimer);
  const notice = $('#dream-toast');
  const host = document.activeElement?.closest('dialog[open]') || document.querySelector('dialog[open]') || document.body;
  if (host.id === 'map-dialog') {
    notice.classList.remove('show');
    $('#map-feedback').textContent = message;
    return;
  }
  if (notice.parentElement !== host) host.append(notice);
  notice.textContent = message;
  notice.classList.add('show');
  toastTimer = setTimeout(() => notice.classList.remove('show'), 4000);
}

/** persist：校验并持久化当前进度数据到本地存储或导出结构。 */
function persist() {
  const okay = persistDreamSave(save);
  const saveStatusEl = $('#dream-save-status');
  saveStatusEl.innerHTML = '<i style="background:' + (okay ? 'var(--dream-mint)' : 'var(--dream-orange)') + '"></i>' + (okay ? '进度已保存' : '保存失败，请导出备份');
  saveStatusEl.dataset.saveStatus = '0';
  saveStatusEl.tabIndex = 0;
  saveStatusEl.setAttribute('role', 'button');
  saveStatusEl.style.cursor = 'pointer';
  saveStatusEl.title = '轻触查看引路朝圣勋阶与存档灯屋铭文';
  if (!okay && !storageWarningShown) {
    storageWarningShown = true;
    toast('这段旅程可以继续，但浏览器暂时无法保存。请在偏好里导出故事存档。');
  }
  updateShell();
  return okay;
}

/** closeDialogs：管理界面弹窗或游戏会话生命周期状态切换。 */
function closeDialogs() {
  $$('dialog[open]').forEach(dialog => dialog.close());
}

/** openDialog：管理界面弹窗或游戏会话生命周期状态切换。 */
function openDialog(id) {
  hideCapBubble();
  if (id !== '#pause-dialog' && $('#pause-dialog').open) overlayReturnToPause = true;
  pauseForOverlay();
  resetInput();
  closeDialogs();
  const dialog = $(id);
  dialog.scrollTop = 0;
  const scroll = dialog.querySelector('.scene-scroll, .map-scroll');
  if (scroll) scroll.scrollTop = 0;
  modalInput.open(dialog);
  dialog.showModal();
}

/** renderSettings：执行当前视图或图元节点的纯表现层绘制渲染。 */
function renderSettings() {
  const pref3D = $('#dream-pref-3d');
  if (pref3D) pref3D.checked = stereo3DEnabled;
  $('#dream-pref-sound').checked = save.settings.sound;
  $('#dream-pref-motion').checked = reduceMotion();
  $('#dream-pref-motion').disabled = motionMedia.matches;
  document.body.classList.toggle('reduced-motion', reduceMotion());
  document.body.classList.toggle('stereo-3d-on', stereo3DEnabled);
  if (stereo3DEnabled && game && !game.stage3D) {
    ensureDream3DStage(game);
  } else {
    game?.stage3D?.setEnabled(stereo3DEnabled);
    $('#dream-stage').classList.toggle('has-stereo-camera', Boolean(game?.stage3D?.isActive()));
  }
  game?.setSound(save.settings.sound);
  game?.setReducedMotion(reduceMotion());
  capBook?.setReducedMotion(reduceMotion());
  const prefEyebrowEl = $('#preferences-dialog > .dialog-eyebrow');
  if (prefEyebrowEl) {
    prefEyebrowEl.textContent = '黎明邮局 · 剧场与行囊偏好';
    if (!prefEyebrowEl.dataset.prefEyebrow) prefEyebrowEl.dataset.prefEyebrow = '0';
    prefEyebrowEl.tabIndex = 0;
    prefEyebrowEl.setAttribute('role', 'button');
    prefEyebrowEl.style.cursor = 'pointer';
    prefEyebrowEl.title = '轻触聆听水车两百八吟与百岁破晓总勋阶';
  }
  const prefHeadingEl = $('#preferences-title');
  if (prefHeadingEl) {
    if (!prefHeadingEl.dataset.prefKicker) prefHeadingEl.dataset.prefKicker = '0';
    prefHeadingEl.tabIndex = 0;
    prefHeadingEl.setAttribute('role', 'button');
    prefHeadingEl.style.cursor = 'pointer';
    prefHeadingEl.title = '轻触聆听守灯百八五颂与远行邮差总勋阶';
  }
  const saveArchivistEl = $('#preferences-dialog .dream-save-box > h3');
  if (saveArchivistEl) {
    saveArchivistEl.dataset.saveArchivist = '0';
    saveArchivistEl.tabIndex = 0;
    saveArchivistEl.setAttribute('role', 'button');
    saveArchivistEl.style.cursor = 'pointer';
    saveArchivistEl.title = '轻触查看百岁破晓总勋阶与远景航标歌谣';
  }
  const saveDescEl = $('#preferences-dialog .dream-save-box > p');
  if (saveDescEl) {
    if (!saveDescEl.dataset.saveBoxDesc) saveDescEl.dataset.saveBoxDesc = '0';
    saveDescEl.tabIndex = 0;
    saveDescEl.setAttribute('role', 'button');
    saveDescEl.style.cursor = 'pointer';
    saveDescEl.title = '轻触聆听天灯百九六曲与远行邮差总勋阶';
  }
}

/** currentEchoFacts：封装当前模块的子流程逻辑并维护边界安全。 */
function currentEchoFacts() {
  const gh = capBook?.getRecord('story-1');
  return {
    firstTicketCollected: capBook?.getRecord('story-0')?.memories?.includes(0) === true,
    greenhouseBloomed: Boolean(gh && (gh.stage >= 3 || gh.bloomed)),
  };
}

/** renderLobby：执行当前视图或图元节点的纯表现层绘制渲染。 */
function renderLobby() {
  const stats = getJourneyStats(save);
  const unlocked = getUnlockedChapter(save);
  const progLabel = $('#journey-progress-label');
  if (progLabel) {
    progLabel.textContent = stats.completed + ' / 6 章已完成';
    progLabel.dataset.mapProgress = '0';
    progLabel.tabIndex = 0;
    progLabel.setAttribute('role', 'button');
    progLabel.style.cursor = 'pointer';
    progLabel.title = '轻触查看行路勋阶箴言与伙伴迎宾祝词';
  }
  const mapLogo = $('#map-dialog .map-brand-logo');
  if (mapLogo) {
    mapLogo.dataset.mapCrest = '0';
    mapLogo.tabIndex = 0;
    mapLogo.setAttribute('role', 'button');
    mapLogo.style.cursor = 'pointer';
    mapLogo.title = '轻触聆听冠冕学者勋阶与星门双扉门环诗';
  }
  const mapKicker = $('#map-dialog .dialog-eyebrow');
  if (mapKicker) {
    if (!mapKicker.dataset.mapKicker) mapKicker.dataset.mapKicker = '0';
    mapKicker.tabIndex = 0;
    mapKicker.setAttribute('role', 'button');
    mapKicker.style.cursor = 'pointer';
    mapKicker.title = '轻触聆听存档屋檐风铃谣与驿石行者勋阶';
  }
  const mapHeading = $('#map-title');
  if (mapHeading) {
    if (!mapHeading.dataset.mapHeading) mapHeading.dataset.mapHeading = '0';
    mapHeading.tabIndex = 0;
    mapHeading.setAttribute('role', 'button');
    mapHeading.style.cursor = 'pointer';
    mapHeading.title = '轻触聆听气球百九九辞与冠冕学者勋阶';
  }
  $('#journey-progress-fill').style.width = (stats.completed / 6 * 100) + '%';
  const mapEchoEl = $('#map-story-echo');
  if (mapEchoEl) {
    const echo = getJourneyEchoSummary(save, currentEchoFacts());
    const bIdx = Math.min(5, unlocked);
    mapEchoEl.dataset.mapBroadcast = String(bIdx);
    mapEchoEl.dataset.broadcastStep = '0';
    mapEchoEl.tabIndex = 0;
    mapEchoEl.setAttribute('role', 'button');
    mapEchoEl.title = '轻触收听站台发车广播与圣殿门楣铭文';
    mapEchoEl.innerHTML = '<span class="echo-badge">✦ ' + escapeHtml(echo.badge) + '</span><strong>' + escapeHtml(echo.title) + '</strong><p>' + escapeHtml(echo.lead) + '</p>';
  }
  $('#chapter-grid').innerHTML = CHAPTERS.map((chapter, index) => {
    const record = save.chapters[index];
    const locked = index > unlocked;
    const state = locked ? 'locked' : record.completed ? 'completed' : 'current';
    const status = locked ? icon('lock') + '未解锁' : !currentFestival && index === currentChapter && !settled ? '当前章节' : record.completed ? '已完成' : '可出发';
    const note = !locked ? (record.completed ? (getFlawlessChapterCitation(index, save) || getChapterReturnVisitNote(index, save)) : getChapterMapMotto(index)) : '';
    const header = '<div class="chapter-topline"><span class="chapter-number" data-number="0' + (index + 1) +
      '">CHAPTER 0' + (index + 1) + '</span><span class="chapter-status">' + status + '</span></div>' +
      icon(chapter.icon, 'chapter-icon') + '<h3>' + escapeHtml(chapter.title) + '</h3>' +
      '<span class="chapter-subtitle">' + escapeHtml(chapter.subtitle) + '</span>';
    const name = chaptersInChinese[index] + '，' + chapter.title + '，';
    if (locked) {
      const required = '通关「' + CHAPTERS[index - 1].title + '」';
      return '<button type="button" class="chapter-card locked" data-locked-chapter="' + index +
        '" data-lchap-step="0" style="--chapter-color:' + chapter.color + '" aria-label="' +
        escapeHtml(name + '未解锁，' + required + '后开放') + '">' + header +
        '<div class="chapter-bottom">' + escapeHtml(required) + '</div></button>';
    }
    const best = record.completed ? '重新游玩，最好' + record.bestStars + '星，记忆' + record.bestMemories + ' / 3' : '开始章节';
    return '<button type="button" class="chapter-card ' + state + '" data-chapter="' + index +
      '" style="--chapter-color:' + chapter.color + '" aria-label="' + escapeHtml(name + best) + '">' + header +
      (note ? '<small class="chapter-lantern-motto">✦ ' + escapeHtml(note) + '</small>' : '') +
      '<div class="chapter-bottom"><span class="chapter-stars">' + stars(record.bestStars) + '</span>' +
      '<span class="chapter-memories">' + icon('letter') + record.bestMemories + ' / 3 <span>记忆</span></span>' +
      icon('arrow', 'chapter-arrow') + '</div></button>';
  }).join('');
  renderSettings();
}

/** renderJournal：执行当前视图或图元节点的纯表现层绘制渲染。 */
function renderJournal() {
  const stats = getJourneyStats(save);
  const stampIds = new Set(earnedStampIds(save));
  const journalKicker = $('#journal-dialog > .dialog-eyebrow');
  if (journalKicker) {
    journalKicker.dataset.journalKicker = '0';
    journalKicker.tabIndex = 0;
    journalKicker.setAttribute('role', 'button');
    journalKicker.title = '轻触聆听展台百八十颂与百岁破晓总勋阶';
    journalKicker.style.cursor = 'pointer';
  }
  const journalHeading = $('#journal-title');
  if (journalHeading) {
    if (!journalHeading.dataset.journalHeading) journalHeading.dataset.journalHeading = '0';
    journalHeading.tabIndex = 0;
    journalHeading.setAttribute('role', 'button');
    journalHeading.style.cursor = 'pointer';
    journalHeading.title = '轻触聆听星纱百九八颂与远行邮差总勋阶';
  }
  const profileCard = $('#journal-dialog .profile-identity');
  if (profileCard) {
    profileCard.dataset.profileCard = '0';
    profileCard.tabIndex = 0;
    profileCard.setAttribute('role', 'button');
    profileCard.title = '轻触聆听拾光灵信囊寄语与裁衣手记';
    profileCard.style.cursor = 'pointer';
  }
  $$('#journal-dialog .journal-section-title').forEach((secEl, secIdx) => {
    secEl.dataset.journalSec = String(secIdx);
    if (!secEl.dataset.jsecStep) secEl.dataset.jsecStep = '0';
    secEl.tabIndex = 0;
    secEl.setAttribute('role', 'button');
    secEl.style.cursor = 'pointer';
    secEl.title = '轻触聆听星门壁灯祝词与馆藏分栏勋阶';
  });
  $('#journal-stats').innerHTML = [
    [stats.completed + ' / 6', '完成章节', 'chapters'], [stats.memories + ' / 18', '记忆残页', 'memories'],
    [stats.riddles + ' / 12', '解开谜灯', 'riddles'], [stats.stars + ' / 18', '收集星星', 'stars'],
  ].map(([value, label, key]) => '<div data-journal-stat="' + key + '" data-stat-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触查看收藏勋阶箴言与拾光灵囊寄语"><b>' + value + '</b><span>' + label + '</span></div>').join('');
  const facts = currentEchoFacts();
  const bonds = getCompanionBonds(save, facts);
  const echoBox = $('#journal-echo-chronicle');
  if (echoBox) {
    const echo = getJourneyEchoSummary(save, facts);
    const postmanRank = getTravelerPostmanRank(save);
    const conciseWhispers = (echo.whispers || []).slice(0, 3);
    echoBox.dataset.postmanMotto = postmanRank.motto || '';
    echoBox.dataset.mottoStep = '0';
    echoBox.tabIndex = 0;
    echoBox.setAttribute('role', 'button');
    echoBox.title = '轻触聆听邮差勋阶箴言与暖风轻语';
    echoBox.innerHTML = '<div class="echo-topline"><span>邮差手记 · ✦ ' + escapeHtml(postmanRank.rank) + '</span><small>' + escapeHtml(echo.badge) + '</small></div><h4>' + escapeHtml(echo.title) + '</h4><p>' + escapeHtml(echo.lead) + '</p>' + (conciseWhispers.length ? '<ul>' + conciseWhispers.map(w => '<li>✦ ' + escapeHtml(w) + '</li>').join('') + '</ul>' : '');
  }
  const bondGrid = $('#companion-bond-grid');
  if (bondGrid) {
    bondGrid.innerHTML = bonds.map((b, bIdx) => '<article class="companion-bond-card' + (b.unlocked ? '' : ' locked') + '" data-bond-id="' + escapeHtml(b.id) + '"' + (b.unlocked ? ' data-bond-step="0" tabindex="0" role="button" title="轻触聆听挚友同行回音与同行私信"' : ' data-locked-bond="' + Math.min(5, bIdx) + '" data-lbond-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听漏刻两百六咏与同行羁绊勋阶"') + ' style="--bond-color:' + b.color + '"><img src="' + b.portrait + '" width="48" height="48" alt="' + escapeHtml(b.name) + '"><div><div class="bond-head"><strong>' + escapeHtml(b.name) + '</strong><span>' + escapeHtml(b.unlocked ? b.role : ('在“' + b.unlockChapterTitle + '”相遇')) + '</span></div><p>' + escapeHtml(b.unlocked ? b.bio : '随旅途推进在前方站点相遇。') + '</p></div></article>').join('');
  }
  $('#memory-grid').innerHTML = CHAPTERS.map((chapter, index) => {
    const letter = discoveredLetter(index), amount = letter.fragments.length, available = amount > 0 || letter.legacyOnly;
    const label = amount ? '已确认 ' + amount + ' / 3 片 · 拆开看看' : letter.legacyOnly ? '旧信已有记录 · 重访确认页码' : '还在等你找回';
    if (!available) {
      return '<article class="memory-card" data-locked-letter="' + index + '" data-lletter-step="0" tabindex="0" role="button" style="cursor:pointer;opacity:.72" title="轻触聆听星鹅两百十一歌与拾忆典藏勋阶"><small>0' + (index + 1) + ' · ' + escapeHtml(chapter.title) + '</small><h4>' + escapeHtml(chapter.letterTitle) + '</h4><span>' + icon('lock') + escapeHtml(label) + '</span></article>';
    }
    return '<button type="button" class="memory-card" data-letter="' + index + '"><small>0' + (index + 1) + ' · ' + escapeHtml(chapter.title) + '</small><h4>' + escapeHtml(chapter.letterTitle) + '</h4><span>' + icon('letter') + escapeHtml(label) + '</span></button>';
  }).join('');
  const riddleGrid = $('#riddle-echo-grid');
  if (riddleGrid) {
    riddleGrid.innerHTML = getSolvedRiddleArchive(save).map(r => '<article class="riddle-echo-card' + (r.solved ? ' solved' : ' locked') + '" data-riddle-id="' + escapeHtml(r.id) + '"' + (r.solved ? ' data-riddle-step="0" tabindex="0" role="button" title="轻触重温诗灯灯芯清音与觉醒小景"' : ' data-locked-riddle="' + Math.min(5, Math.floor((Number(r.index) || 0) / 2)) + '" data-lriddle-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听漏刻两百六咏与谜灯诗家勋阶"') + '><div class="riddle-head"><span>' + String(r.index + 1).padStart(2, '0') + ' · ' + escapeHtml(r.chapterTitle) + '</span><small>' + (r.solved ? ('谜底：' + escapeHtml(r.answer)) : '待点亮') + '</small></div><strong>' + escapeHtml(r.title) + '</strong><p>' + escapeHtml(r.solved ? r.reflection : '与本章诗灯共鸣后收录。') + '</p></article>').join('');
  }
  $('#keepsake-grid').innerHTML = STORY_ITEMS.map(item => {
    const owned = save.chapters[item.chapterIndex].completed;
    return '<article class="keepsake-card' + (owned ? '' : ' locked') + '" data-keepsake="' + item.chapterIndex + '"' + (owned ? ' data-keepsake-step="0" tabindex="0" role="button" title="轻触聆听信物掌心回响与信物来历"' : ' data-locked-keepsake="' + item.chapterIndex + '" data-lkeep-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听漏刻两百六咏与信物典藏勋阶"') + ' style="--item-color:' + item.color + '">' + icon(owned ? ('relic-' + item.chapterIndex) : 'lock', owned ? 'keepsake-relic-svg' : '') + '<div><h4>' + escapeHtml(item.title) + '</h4><p>' + escapeHtml(owned ? item.text : '通关本章后收进邮包。') + '</p></div></article>';
  }).join('');
  $('#stamp-grid').innerHTML = STAMPS.map((stamp, sIdx) => {
    const earned = stampIds.has(stamp.id);
    return '<article class="stamp-card' + (earned ? ' earned' : '') + '" data-stamp-id="' + escapeHtml(stamp.id) + '"' + (earned ? ' data-stamp-step="0" tabindex="0" role="button" title="轻触聆听邮戳盖印清音与盖戳往事"' : ' data-locked-stamp="' + (sIdx % 6) + '" data-lstamp-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听纸鸢两百七谣与邮戳司印勋阶"') + '>' + icon(stamp.icon) + '<b>' + escapeHtml(stamp.title) + '</b><small>' + escapeHtml(earned ? '✓ 已盖上邮戳' : stamp.text) + '</small></article>';
  }).join('');
  $('#journal-choices').innerHTML = Object.entries(STORY_CHOICES).map(([key, choice]) => {
    const selected = choice.options.find(option => option.id === save.choices[key]);
    const available = save.chapters[choice.chapterIndex].completed;
    return '<div class="journal-choice"' + (selected ? ' data-choice-card="' + escapeHtml(key) + '" data-choice-step="0" tabindex="0" title="轻触重温回信余音与晨后回响"' : '') + '><div' + (selected ? '' : ' data-pending-choice="' + choice.chapterIndex + '" data-pchoice-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听水车两百八吟与书信知音勋阶"') + '><h4>' + escapeHtml(choice.title) + '</h4><p>' + escapeHtml(selected ? selected.title : available ? '这封信，正等着你的回音' : '故事将在“' + CHAPTERS[choice.chapterIndex].title + '”抵达这里') + '</p></div>' + (available ? '<button type="button" data-reply="' + escapeHtml(key) + '">' + (selected ? '重新回信' : '写下回信') + '</button>' : '<button type="button" data-locked-reply="' + choice.chapterIndex + '" data-lreply-step="0" aria-disabled="true" style="opacity:.48" title="轻触聆听望云两百十四颂与书信知音勋阶">' + (selected ? '重新回信' : '写下回信') + '</button>') + '</div>';
  }).join('');
  const ending = getEnding(save);
  const skyRank = getEndingSkyCuratorRank(save.discoveredEndings.length);
  const skyAtlas = '<div class="ending-sky-atlas">' + getEndingConstellationView(save).map((sky, kIdx) => '<article class="ending-sky-card' + (sky.discovered ? ' discovered' : '') + (sky.current ? ' current' : '') + '" data-ending-sky="' + escapeHtml(sky.id) + '"' + (sky.discovered ? ' data-sky-step="0" tabindex="0" role="button" title="轻触重读破晓晨光回响与破晓附言"' : ' data-locked-sky="' + Math.min(5, kIdx * 2 + 1) + '" data-lsky-step="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听纸鸢两百七谣与天色典藏勋阶"') + ' style="--sky-color:' + sky.color + '"><div class="sky-head"><span>' + escapeHtml(sky.badge + ' · ' + sky.name) + '</span><small>' + (sky.current ? '✦ 当前天色' : sky.discovered ? '✓ 已收存' : '待探索') + '</small></div><strong>' + escapeHtml(sky.title) + '</strong><p>' + escapeHtml(sky.summary) + '</p></article>').join('') + '</div>';
  const endingNoteAttrs = ' class="dialog-note" data-journal-ending-note="5" data-jenote-step="0" tabindex="0" role="button" style="cursor:pointer" title="' + escapeHtml(skyRank.motto || '轻触聆听纸鸢两百七谣与书信知音勋阶') + '"';
  $('#journal-ending').innerHTML = (ending ? '<button type="button" class="dream-secondary" id="journal-ending-open">' + icon('sun') + '重读最后的回信 · ' + escapeHtml(ending.title) + '</button><p' + endingNoteAttrs + '>已发现 ' + save.discoveredEndings.length + ' / 3 种结局 · ' + escapeHtml(skyRank.rank) + '。不同回信，会留下不同的天色。</p>' : '<p' + endingNoteAttrs + '>走完六个夜晚后，你写下的回信，会变成最后的天色 · ' + escapeHtml(skyRank.rank) + '。</p>') + skyAtlas;
}

/** openJournal：管理界面弹窗或游戏会话生命周期状态切换。 */
function openJournal() {
  renderJournal();
  updateSeasonLabel();
  openDialog('#journal-dialog');
}

/** openLetter：管理界面弹窗或游戏会话生命周期状态切换。 */
function openLetter(index) {
  const chapter = CHAPTERS[index];
  const letter = discoveredLetter(index);
  if (!chapter || (!letter.fragments.length && !letter.legacyOnly)) return;
  const letterChapEl = $('#letter-chapter');
  letterChapEl.textContent = chaptersInChinese[index] + ' · ' + chapter.title;
  letterChapEl.dataset.letterChapter = String(index);
  letterChapEl.dataset.lchapStep = '0';
  letterChapEl.tabIndex = 0;
  letterChapEl.setAttribute('role', 'button');
  letterChapEl.style.cursor = 'pointer';
  letterChapEl.title = '轻触聆听念头归巢风铃诗与邮戳史家勋阶';
  const letterTitleEl = $('#letter-title');
  letterTitleEl.textContent = chapter.letterTitle;
  letterTitleEl.dataset.letterHeading = String(index);
  letterTitleEl.dataset.lheadStep = '0';
  letterTitleEl.tabIndex = 0;
  letterTitleEl.setAttribute('role', 'button');
  letterTitleEl.style.cursor = 'pointer';
  letterTitleEl.title = '轻触聆听星湖百九二咏与信笺尺素勋阶';
  $('#letter-fragments').innerHTML = letter.fragments.map(fragment => '<p data-fragment-index="' + fragment.index + '" data-letter-fragment="' + index + ':' + fragment.index + '" data-fragment-step="0" tabindex="0" role="button" title="轻触阅读纸边邮差批注与帷幕箴言"><small>第 ' + (fragment.index + 1) + ' 片</small>' + escapeHtml(fragment.text) + '</p>').join('');
  const noteEl = $('#letter-postman-note');
  const postscript = CHAPTER_LETTER_NOTES[index];
  const complete = !letter.legacyOnly && letter.missing.length === 0;
  const trailHint = !complete ? getLetterTrailHint(index) : '';
  const chronicle = $('#letter-chronicle');
  const entry = complete && save.chapters[index].completed ? getDawnPostmanV135Chronicle(index) : null;
  chronicle.open = false;
  chronicle.hidden = !entry;
  chronicle.querySelector('summary').textContent = entry?.title || '';
  chronicle.querySelector('p').textContent = entry?.note || '';
  if (noteEl) {
    noteEl.hidden = !((complete && postscript) || trailHint);
    noteEl.dataset.postmanNote = String(index);
    noteEl.dataset.noteStep = '0';
    noteEl.tabIndex = noteEl.hidden ? -1 : 0;
    if (!noteEl.hidden) noteEl.setAttribute('role', 'button'); else noteEl.removeAttribute('role');
    noteEl.style.cursor = noteEl.hidden ? '' : 'pointer';
    noteEl.title = noteEl.hidden ? '' : '轻触聆听轻羽护符誓词与明信片题词';
    if (complete && postscript) {
      const seal = getLetterCompletionSeal(index);
      const replyCard = getNpcReplyPostcard(index);
      noteEl.innerHTML = '<strong>✦ ' + escapeHtml(postscript.signer) + '</strong><span>' + escapeHtml(postscript.note) + (seal ? '<br><em>✧ ' + escapeHtml(seal) + '</em>' : '') + (replyCard ? '<br><em>✉ ' + escapeHtml(replyCard.sender + '（' + replyCard.stamp + '）：' + replyCard.reply) + '</em>' : '') + '</span>';
    } else if (trailHint) {
      noteEl.innerHTML = '<strong>✦ 阿拾的寻信手记</strong><span>' + escapeHtml(trailHint) + '</span>';
    }
  }
  const letterMissingEl = $('#letter-missing');
  letterMissingEl.textContent = letter.legacyOnly ? '旧存档记下了收集数量，还没有每片残页的页码。重访这一章，找到的文字就会出现在这里。' : complete ? '三片残页已经拼好。这一段记忆，没有再寄丢。' : '还差第 ' + letter.missing.map(value => value + 1).join('、') + ' 片残页。重访这一章，可以把这封信拼完整。';
  letterMissingEl.dataset.letterFooter = String(index);
  letterMissingEl.dataset.lfootStep = '0';
  letterMissingEl.tabIndex = 0;
  letterMissingEl.setAttribute('role', 'button');
  letterMissingEl.style.cursor = 'pointer';
  letterMissingEl.title = '轻触聆听伞菌领结童谣与帷幕束针箴言';
  openDialog('#letter-dialog');
}

/** openStory：管理界面弹窗或游戏会话生命周期状态切换。 */
function openStory(lines, chapterIndex, onDone, lastLabel = '收好这封信', festival = currentFestival) {
  storySequence = { lines, chapterIndex, index: 0, onDone, lastLabel, festival };
  renderStoryLine();
  openDialog('#story-dialog');
}

/** renderStoryLine：执行当前视图或图元节点的纯表现层绘制渲染。 */
function renderStoryLine() {
  const sequence = storySequence;
  const line = sequence.lines[sequence.index];
  const speaker = line.speaker === 'festival' && sequence.festival ? sequence.festival.npc : CAST[line.speaker] || CAST.ashi;
  $('#story-dialog').style.setProperty('--speaker-color', speaker.color || sequence.festival?.color || '#a8d4ff');
  const storyChapEl = $('#story-chapter-label');
  storyChapEl.textContent = sequence.festival ? sequence.festival.name + ' · ' + sequence.festival.title : chaptersInChinese[sequence.chapterIndex] + ' · ' + CHAPTERS[sequence.chapterIndex].title;
  storyChapEl.dataset.storyChapter = sequence.festival?.id || String(sequence.chapterIndex || 0);
  storyChapEl.dataset.schapStep = '0';
  storyChapEl.tabIndex = 0;
  storyChapEl.setAttribute('role', 'button');
  storyChapEl.style.cursor = 'pointer';
  storyChapEl.title = '轻触聆听灵光脉冲莲心诗与灵灯共鸣勋阶';
  const storyPageEl = $('#story-page');
  storyPageEl.textContent = (sequence.index + 1).toString().padStart(2, '0') + ' / ' + sequence.lines.length.toString().padStart(2, '0');
  storyPageEl.dataset.storyPage = sequence.festival?.id || String(sequence.chapterIndex || 0);
  storyPageEl.dataset.pageStep = '0';
  storyPageEl.tabIndex = 0;
  storyPageEl.setAttribute('role', 'button');
  storyPageEl.style.cursor = 'pointer';
  storyPageEl.title = '轻触聆听念头归巢风铃诗与书信史官勋阶';
  storyPortraitController ??= createStoryPortraitController($('#story-portrait'), $('#story-dialog .story-portrait-wrap'));
  storyPortraitController.show(portraitForLine(line, sequence.festival), speaker.name);
  const portraitWrap = $('#story-dialog .story-portrait-wrap');
  portraitWrap.dataset.mood = line.mood || 'tender';
  portraitWrap.dataset.storySpeaker = line.speaker || 'ashi';
  portraitWrap.dataset.storyFestival = sequence.festival?.id || '';
  portraitWrap.dataset.speakerStep = '0';
  portraitWrap.tabIndex = 0;
  portraitWrap.setAttribute('role', 'button');
  portraitWrap.title = '轻触聆听角色心声侧记与行装志';
  portraitWrap.classList.remove('cap-portrait-enter');
  void portraitWrap.offsetWidth;
  portraitWrap.classList.add('cap-portrait-enter');
  const storyRoleEl = $('#story-speaker-role');
  storyRoleEl.textContent = speaker.role;
  storyRoleEl.dataset.storyRole = sequence.festival?.id || String(sequence.chapterIndex || 0);
  storyRoleEl.dataset.sroleStep = '0';
  storyRoleEl.tabIndex = 0;
  storyRoleEl.setAttribute('role', 'button');
  storyRoleEl.style.cursor = 'pointer';
  storyRoleEl.title = '轻触聆听星琴两百三歌与同行信使铭言';
  const storyTitleEl = $('#story-dialog-title');
  storyTitleEl.textContent = speaker.name;
  storyTitleEl.dataset.storyHeading = sequence.festival?.id || String(sequence.chapterIndex || 0);
  storyTitleEl.dataset.sheadStep = '0';
  storyTitleEl.tabIndex = 0;
  storyTitleEl.setAttribute('role', 'button');
  storyTitleEl.style.cursor = 'pointer';
  storyTitleEl.title = '轻触聆听观星两百二咏与同行信使铭言';
  const storyTextEl = $('#story-dialog-text');
  storyTextEl.textContent = line.text;
  storyTextEl.dataset.storyLine = sequence.festival?.id || String(sequence.chapterIndex || 0);
  storyTextEl.dataset.slineStep = '0';
  storyTextEl.tabIndex = 0;
  storyTextEl.setAttribute('role', 'button');
  storyTextEl.style.cursor = 'pointer';
  storyTextEl.title = '轻触聆听星津两百四颂与书信史官勋阶';
  const storyStar = $('#story-dialog .story-little-star');
  if (storyStar) {
    storyStar.dataset.storyStar = sequence.festival?.id || String(sequence.chapterIndex || 0);
    storyStar.dataset.starStep = '0';
    storyStar.tabIndex = 0;
    storyStar.setAttribute('role', 'button');
    storyStar.style.cursor = 'pointer';
    storyStar.title = '轻触聆听道岔清音与章节剪影箴言';
  }
  $('#story-next>span').textContent = sequence.index === sequence.lines.length - 1 ? sequence.lastLabel : '下一句';
}

/** finishStory：封装当前模块的子流程逻辑并维护边界安全。 */
function finishStory() {
  if (!storySequence) return;
  const done = storySequence.onDone;
  storySequence = null;
  storyPortraitController?.cancel();
  $('#story-dialog').close();
  done?.();
}

/** advanceStory：封装当前模块的子流程逻辑并维护边界安全。 */
function advanceStory() {
  if (!storySequence) return;
  if (++storySequence.index >= storySequence.lines.length) finishStory();
  else renderStoryLine();
}

/** openChoice：管理界面弹窗或游戏会话生命周期状态切换。 */
function openChoice(key, onDone = openJournal) {
  const choice = STORY_CHOICES[key];
  if (!choice || !save.chapters[choice.chapterIndex].completed) return;
  activeChoice = { key, onDone };
  $('#choice-title').textContent = choice.title;
  $('#choice-lead').textContent = choice.lead;
  $('#choice-options').innerHTML = choice.options.map((option, index) => { const selected = save.choices[key] === option.id; return '<button type="button" class="choice-option' + (selected ? ' selected' : '') + '" data-choice="' + escapeHtml(option.id) + '" aria-pressed="' + selected + '"><span>' + (index ? '☾' : '✧') + '</span><strong>' + escapeHtml(option.title) + '</strong><small>' + escapeHtml(option.text) + '</small></button>'; }).join('');
  wireChoiceCounselNote();
  openDialog('#choice-dialog');
}

/** 为回信抉择弹窗底部温情寄语挂载键盘可达语义与双段航标歌谣属性。 */
function wireChoiceCounselNote() {
  const choiceKicker = $('#choice-dialog > .dialog-eyebrow');
  if (choiceKicker) {
    if (!choiceKicker.dataset.choiceKicker) choiceKicker.dataset.choiceKicker = '0';
    choiceKicker.tabIndex = 0;
    choiceKicker.setAttribute('role', 'button');
    choiceKicker.style.cursor = 'pointer';
    choiceKicker.title = '轻触聆听诗灯檐铃小令与书信真心勋阶';
  }
  const choiceHeading = $('#choice-title');
  if (choiceHeading) {
    if (!choiceHeading.dataset.choiceHeading) choiceHeading.dataset.choiceHeading = '0';
    choiceHeading.tabIndex = 0;
    choiceHeading.setAttribute('role', 'button');
    choiceHeading.style.cursor = 'pointer';
    choiceHeading.title = '轻触聆听云雁百九三辞与书信真心勋阶';
  }
  const choiceLead = $('#choice-lead');
  if (choiceLead) {
    if (!choiceLead.dataset.choiceLead) choiceLead.dataset.choiceLead = '0';
    choiceLead.tabIndex = 0;
    choiceLead.setAttribute('role', 'button');
    choiceLead.style.cursor = 'pointer';
    choiceLead.title = '轻触聆听星桥百九四吟与知心回信勋阶';
  }
  const note = $('#choice-dialog .dialog-note');
  if (!note) return;
  note.dataset.choiceCounsel = '0';
  note.tabIndex = 0;
  note.setAttribute('role', 'button');
  note.style.cursor = 'pointer';
  note.title = '轻触聆听远景天际航标歌谣与知心回信勋阶';
}

/** resolveChoice：根据查询条件与状态安全解析并返回目标数据。 */
function resolveChoice(id) {
  if (activeChoice?.festivalId) {
    const festival = getFestival(activeChoice.festivalId);
    const option = festival?.choice.options.find(item => item.id === id);
    if (!option || !hub.choose(festival.id, id)) return;
    const done = activeChoice.onDone;
    activeChoice = null;
    openStory([{ speaker: 'festival', text: option.reply }], currentChapter, done, '把这份回音收好', festival);
    return;
  }
  if (!activeChoice || !chooseStoryReply(save, activeChoice.key, id)) return;
  const { key, onDone } = activeChoice;
  const choice = STORY_CHOICES[key];
  const option = choice.options.find(item => item.id === id);
  activeChoice = null;
  persist();
  if (key === 'letter') game?.setLetterChoice(save.choices.letter);
  if (key === 'clock') game?.setClockChoice(save.choices.clock);
  openStory([{ speaker: 'light', text: option.reply }], choice.chapterIndex, onDone, '把这份回音收好', null);
}

/** openFestivalChoice：管理界面弹窗或游戏会话生命周期状态切换。 */
function openFestivalChoice(festival) {
  const choice = festival.choice;
  activeChoice = { festivalId: festival.id, onDone: () => hub.open('collection', festival.id) };
  $('#choice-title').textContent = choice.title;
  $('#choice-lead').textContent = choice.lead;
  const selected = hub.getRecord(festival.id)?.choice;
  $('#choice-options').innerHTML = choice.options.map((option, index) => { const isSelected = selected === option.id; return '<button type="button" class="choice-option' + (isSelected ? ' selected' : '') + '" data-choice="' + escapeHtml(option.id) + '" aria-pressed="' + isSelected + '"><span>' + (index ? '☾' : '✧') + '</span><strong>' + escapeHtml(option.title) + '</strong><small>' + escapeHtml(option.text) + '</small></button>'; }).join('');
  wireChoiceCounselNote();
  openDialog('#choice-dialog');
}

/** showEnding：管理界面弹窗或游戏会话生命周期状态切换。 */
function showEnding() {
  const pending = nextPendingChoice(save);
  if (pending) { openChoice(pending, showEnding); return; }
  const ending = rememberEnding(save);
  if (!ending) { returnLobby(); return; }
  persist();
  $('#ending-dialog').style.setProperty('--ending-color', ending.color);
  $('#ending-dialog').dataset.ending = ending.id;
  $('#ending-dialog').dataset.reducedMotion = String(reduceMotion());
  const endingScene = getEndingScene(save);
  $('#ending-scene').innerHTML = renderEndingArtwork(ending.id, endingScene);
  renderEndingScene($('#ending-scene'), save);
  const endingEyebrowEl = $('#ending-eyebrow');
  endingEyebrowEl.textContent = ending.eyebrow;
  endingEyebrowEl.dataset.endingEyebrow = '0';
  endingEyebrowEl.tabIndex = 0;
  endingEyebrowEl.setAttribute('role', 'button');
  endingEyebrowEl.style.cursor = 'pointer';
  endingEyebrowEl.title = '轻触聆听星门双扉门环诗与天色典藏勋阶';
  const endingTitleEl = $('#ending-title');
  endingTitleEl.textContent = ending.title;
  endingTitleEl.dataset.endingHeading = '0';
  endingTitleEl.tabIndex = 0;
  endingTitleEl.setAttribute('role', 'button');
  endingTitleEl.style.cursor = 'pointer';
  endingTitleEl.title = '轻触聆听三旅伴同心领章誓词与同行羁绊勋阶';
  const endingTextEl = $('#ending-text');
  endingTextEl.innerHTML = ending.text.map(text => '<p>' + escapeHtml(text) + '</p>').join('');
  endingTextEl.dataset.endingProse = '5';
  endingTextEl.dataset.eproseStep = '0';
  endingTextEl.tabIndex = 0;
  endingTextEl.setAttribute('role', 'button');
  endingTextEl.style.cursor = 'pointer';
  endingTextEl.title = '轻触聆听星梭两百五歌与天色典藏勋阶';
  const endingLastEl = $('#ending-last-line');
  endingLastEl.textContent = ending.lastLine;
  endingLastEl.dataset.endingLast = '0';
  endingLastEl.tabIndex = 0;
  endingLastEl.setAttribute('role', 'button');
  endingLastEl.style.cursor = 'pointer';
  endingLastEl.title = '轻触聆听长卷百九十颂与百岁破晓总勋阶';
  const postscript = getEndingPostscript(ending.id);
  const endingCollEl = $('#ending-collection');
  endingCollEl.textContent = '你已收好 ' + save.discoveredEndings.length + ' / ' + Object.keys(ENDINGS).length + ' 种天色' + (postscript ? ' · ' + postscript : '');
  endingCollEl.dataset.endingCollection = '0';
  endingCollEl.tabIndex = 0;
  endingCollEl.setAttribute('role', 'button');
  endingCollEl.style.cursor = 'pointer';
  endingCollEl.title = '轻触聆听破晓报晓官勋阶与发条摇篮曲';
  const endingCounselEl = $('#ending-dialog .dialog-note');
  if (endingCounselEl) {
    endingCounselEl.dataset.endingCounsel = '0';
    endingCounselEl.tabIndex = 0;
    endingCounselEl.setAttribute('role', 'button');
    endingCounselEl.style.cursor = 'pointer';
    endingCounselEl.title = '轻触聆听流光邮差勋阶与伞菌领结童谣';
  }
  openDialog('#ending-dialog');
  // Start the letter at its heading on short screens. The sole action at the
  // bottom must not pull the initial modal focus past the story and scene.
  $('#ending-title').focus({ preventScroll: true });
  $('#ending-dialog').scrollTop = 0;
}

/** beginChapter：封装当前模块的子流程逻辑并维护边界安全。 */
function beginChapter(index) {
  if (!Number.isInteger(index) || index < 0 || index > getUnlockedChapter(save)) return;
  if (!currentFestival && index === currentChapter && game && !settled) { continueFromMap(); return; }
  const pending = nextPendingChoice(save);
  if (pending && STORY_CHOICES[pending].chapterIndex < index) {
    openChoice(pending, () => beginChapter(index));
    return;
  }
  launchChapter(index);
}

/** launchChapter：管理界面弹窗或游戏会话生命周期状态切换。 */
function launchChapter(index) {
  launchScene(index, null);
}

/** launchFestival：管理界面弹窗或游戏会话生命周期状态切换。 */
function launchFestival(id) {
  const festival = getFestival(id);
  if (festival) launchScene(Math.min(save.lastChapter, getUnlockedChapter(save)), festival);
}

/** launchScene：管理界面弹窗或游戏会话生命周期状态切换。 */
function launchScene(index, festival) {
  overlayReturnToPause = false;
  overlayResumeGame = null;
  storySequence = null;
  activeChoice = null;
  closeDialogs();
  stopGame();
  currentChapter = index;
  currentFestival = festival;
  runSessionId = 'dream-' + (globalThis.crypto?.randomUUID?.() || Date.now() + '-' + Math.random().toString(36).slice(2));
  currentHud = null;
  settled = false;
  lastHudAt = 0;
  lastCapBubbleAt = -Infinity;
  capActivitySave = mergeCapActivitySaves(capActivitySave, loadCapActivitySave());
  lostSave = mergeLostSaves(lostSave, loadLostSave());
  lastLostEvidence = '';
  renderLostEvidence(null);
  $('#dream-stage').hidden = false;
  document.body.classList.add('game-active');
  document.body.classList.toggle('festival-session', Boolean(festival));
  const stageNumEl = $('#stage-chapter-number');
  stageNumEl.textContent = festival ? festival.name + ' · 四季来信' : '0' + (index + 1) + ' / 06';
  stageNumEl.dataset.stageNumber = '0';
  stageNumEl.tabIndex = 0;
  stageNumEl.setAttribute('role', 'button');
  stageNumEl.style.pointerEvents = 'auto';
  stageNumEl.style.cursor = 'pointer';
  stageNumEl.title = '轻触聆听灵光脉冲莲心诗与冠冕学者勋阶';
  if (!festival) save.lastChapter = index;
  persist();
  const stageTitleEl = $('#stage-chapter-title');
  stageTitleEl.textContent = festival?.title || CHAPTERS[index].title;
  stageTitleEl.title = festival ? (getFestivalStreetBroadcast(festival.id) || festival.tagline || festival.title) : getStationDepartureBroadcast(index);
  stageTitleEl.dataset.stageTitleStep = '0';
  stageTitleEl.tabIndex = 0;
  stageTitleEl.setAttribute('role', 'button');
  stageTitleEl.style.pointerEvents = 'auto';
  stageTitleEl.style.cursor = 'pointer';
  const stageFormEl = $('#stage-form-name'), stageTimeEl = $('#stage-time'), stageCapInit = $('#stage-cap-status');
  if (stageFormEl) {
    stageFormEl.dataset.stageFormPill = '0';
    stageFormEl.tabIndex = 0;
    stageFormEl.setAttribute('role', 'button');
    stageFormEl.title = '轻触聆听邮差小猫铜铃与行装寄语';
    stageFormEl.style.pointerEvents = 'auto';
    stageFormEl.style.cursor = 'pointer';
  }
  if (stageTimeEl) {
    stageTimeEl.dataset.stageTimePill = '0';
    stageTimeEl.tabIndex = 0;
    stageTimeEl.setAttribute('role', 'button');
    stageTimeEl.title = '轻触聆听踏阶箴言与邮猫铜铃私语';
    stageTimeEl.style.pointerEvents = 'auto';
    stageTimeEl.style.cursor = 'pointer';
  }
  if (stageCapInit) {
    stageCapInit.style.pointerEvents = 'auto';
    stageCapInit.style.cursor = 'pointer';
  }
  for (const pillParent of [$('#stage-seals')?.parentElement, $('#stage-memories')?.parentElement]) {
    if (pillParent) { pillParent.style.pointerEvents = 'auto'; pillParent.style.cursor = 'pointer'; }
  }
  $('#stage-memories-label').textContent = festival ? '礼物' : '记忆';
  $('#stage-restart').textContent = festival ? '重新开始这封来信' : '重新开始本章';
  const capScene = getCapScene({ chapterIndex: index, festivalId: festival?.id });
  const lost = getLostCase(capScene.id);
  game = new DreamGame($('#dream-canvas'), { onHud(snapshot) {
    onHud(snapshot);
    if (activeStop && snapshot.state === 'playing') refreshDirections();
    if (padGestures.size && snapshot.state === 'playing') syncInput();
    if ((snapshot.target?.kind === 'lamp' || snapshot.capActivity?.phase === 'active' || snapshot.moonPlay?.active) &&
        $('#cap-bubble').classList.contains('show')) hideCapBubble();
  }, onComplete: finishChapter, onPause: showPause, onEvent: announce, onPuzzle: showPuzzle, onTalk: showEncounter, onCapEvent, onCapActivity, onLostCase });
  $('#dream-stage').classList.remove('has-stereo-camera');
  if (stereo3DEnabled) ensureDream3DStage(game);
  game.start({ chapterIndex: index, festival, capScene, letterChoice: save.choices.letter, clockChoice: save.choices.clock, firstTicketCollected: capBook?.getRecord('story-0')?.memories.includes(0) === true, greenhouseRecord: capBook?.getRecord('story-1'), capActivityRecord: getCapActivityRecord(capActivitySave, capScene.id), capActivityRevision: capActivityRevision(capActivitySave), lostCaseRecord: lost ? getLostRecord(lostSave, lost.id) : null, lostCaseRevision: lostRevision(lostSave), season: hub?.getSeason(), outfit: hub?.getOutfit() || 'auto', sound: save.settings.sound, reducedMotion: reduceMotion() });
  updateSeasonLabel();
  $('#game-launch')?.remove();
  $('#dream-stage').inert = false;
  $('#dream-canvas').focus({ preventScroll: true });
}

/** stopGame：管理界面弹窗或游戏会话生命周期状态切换。 */
function stopGame() {
  clearDirections();
  hideCapBubble();
  renderLostEvidence(null);
  document.body.classList.remove('lost-inspecting', 'moon-playing');
  resetInput();
  game?.destroy();
  game = null;
  activePuzzle = null;
  pendingTalk = false;
  overlayReturnToPause = false;
  overlayResumeGame = null;
  clearTimeout(announcementTimer);
  $('#stage-announcement').classList.remove('show');
}

/** returnLobby：封装当前模块的子流程逻辑并维护边界安全。 */
function returnLobby() {
  storySequence = null;
  activeChoice = null;
  openMap();
}

/** onHud：响应用户交互或引擎回调事件并协调视图更新。 */
function onHud(snapshot) {
  const previousForm = currentHud?.form;
  const previousGifts = currentHud?.gifts;
  currentHud = snapshot;
  // Catch-up steps can emit several snapshots in one rendered frame. Keep the
  // visible and accessible energy together before throttling the heavier HUD.
  const soul = snapshot.form === 'soul';
  const energy = Math.max(0, Math.min(100, snapshot.energy / Math.max(1, snapshot.maxEnergy) * 100));
  const energyFill = $('#stage-energy'), energyLabel = $('#stage-energy-label'), energyMeter = $('#stage-energy-meter');
  // A stable decimal survives CSSOM serialization without same-value rewrites.
  const energyWidth = Number(energy.toFixed(4)) + '%';
  const energyColor = energy < 25 ? 'var(--dream-orange)' : 'var(--dream-mint)';
  const energyValue = String(Math.ceil(energy));
  const energyText = soul ? '灵光 ' + energyValue + '%' : energy < 99 ? '恢复中 ' + energyValue + '%' : '灵光充足';
  const energyDescription = energyText.includes('%') ? energyText : energyText + ' ' + energyValue + '%';
  if (energyFill.style.width !== energyWidth) energyFill.style.width = energyWidth;
  if (energyFill.style.background !== energyColor) energyFill.style.background = energyColor;
  if (energyLabel.textContent !== energyText) energyLabel.textContent = energyText;
  if (energyMeter.getAttribute('aria-valuenow') !== energyValue) energyMeter.setAttribute('aria-valuenow', energyValue);
  if (energyMeter.getAttribute('aria-valuetext') !== energyDescription) energyMeter.setAttribute('aria-valuetext', energyDescription);
  hub?.tick({ sessionId: runSessionId, time: snapshot.time, playing: snapshot.state === 'playing' && !document.querySelector('dialog[open]') && !shellOverlayOpen, usable: !settled && !activePuzzle && !pendingTalk && ['playing', 'paused'].includes(snapshot.state) });
  const now = performance.now();
  if (now - lastHudAt < 80 && previousForm === snapshot.form && previousGifts === snapshot.gifts && snapshot.state === 'playing') return;
  lastHudAt = now;
  const sealsEl = $('#stage-seals'), memoriesEl = $('#stage-memories');
  sealsEl.textContent = snapshot.seals + ' / ' + snapshot.totalSeals;
  memoriesEl.textContent = snapshot.memories + ' / ' + snapshot.totalMemories;
  const sealsGroup = sealsEl.parentElement, memoriesGroup = memoriesEl.parentElement;
  if (sealsGroup && !sealsGroup.dataset.stageSealsPill) {
    sealsGroup.dataset.stageSealsPill = '0';
    sealsGroup.tabIndex = 0;
    sealsGroup.setAttribute('role', 'button');
    sealsGroup.title = '轻触聆听远景星穹诗行与诗灯共鸣';
  }
  if (memoriesGroup && !memoriesGroup.dataset.stageMemoriesPill) {
    memoriesGroup.dataset.stageMemoriesPill = '0';
    memoriesGroup.tabIndex = 0;
    memoriesGroup.setAttribute('role', 'button');
    memoriesGroup.title = '轻触查看寻信线索与星穹诗行';
  }
  $('#stage-time').textContent = timeLabel(snapshot.time);
  const lost = snapshot.lostCase;
  const lostExpanded = Boolean(lost && ['active', 'solved', 'delivering', 'returning'].includes(lost.phase));
  const lostVisible = Boolean(lost && (lost.nearBox || lostExpanded));
  const moon = snapshot.moonPlay;
  const moonVisible = Boolean(moon?.near);
  document.body.classList.toggle('moon-playing', moonVisible);
  document.body.classList.toggle('lost-inspecting', lostExpanded);
  $('#stage-objective').textContent = getStageObjective(snapshot);
  const stageLostEl = $('#stage-lost-case');
  stageLostEl.hidden = !lostVisible;
  if (lostVisible) {
    const lostDone = getLostRecord(lostSave, lost.caseId)?.solvedVariants.includes(lost.variant);
    stageLostEl.dataset.phase = lost.phase;
    stageLostEl.dataset.caseId = lost.caseId || '';
    stageLostEl.dataset.caseVariant = String(lost.variant || 0);
    if (!stageLostEl.dataset.stageLostStep) stageLostEl.dataset.stageLostStep = '0';
    stageLostEl.tabIndex = 0;
    stageLostEl.setAttribute('role', 'button');
    stageLostEl.title = '轻触聆听失物招领回响与感谢私语';
    const encoreVisible = lost.encore && ['unfold', 'celebrate', 'settled'].includes(lost.encore.stage);
    const lostLabel = encoreVisible ? lost.encore.caption : '失物 ' + (lost.variant + 1) + ' / 2 · ' + (lostDone || ['solved', 'delivering'].includes(lost.phase) ? '物归原主' : '物证 ' + lost.seenClues + ' / ' + lost.totalClues);
    if (stageLostEl.textContent !== lostLabel) stageLostEl.textContent = lostLabel;
  }
  renderLostEvidence(lost);
  const fallbackHint = snapshot.seals === 2 && !currentFestival
    ? (snapshot.memories < snapshot.totalMemories ? '余下的记忆可在重访时收集' : '本章记忆已集齐')
    : currentFestival?.sceneHint || CHAPTERS[snapshot.chapterIndex].hint;
  const ringActive = snapshot.atBorrowingRing && snapshot.capActivity?.phase === 'active';
  const ringHint = ringActive && !snapshot.capActivity.nearbySwitchId ? '飞近 A、B 铃，转动铃铛改变路线' : '';
  $('#stage-near-hint').textContent = controlHint(ringHint || snapshot.nearHint || fallbackHint, snapshot);
  $('#stage-buffs').innerHTML = (snapshot.buffs?.compass ? '<span>罗盘 ' + snapshot.buffs.compass + 's</span>' : '') + (snapshot.buffs?.feather ? '<span>轻羽守护</span>' : '');
  document.body.classList.toggle('soul-active', soul);
  $('#stage-form-name').textContent = soul ? '拾光 · 灵魂' : '阿拾 · 身体';
  if (previousForm !== snapshot.form || previousGifts !== snapshot.gifts) updateShell();
  const capPhase = snapshot.cap?.phase || (soul ? 'open' : 'closed');
  const stageCapEl = $('#stage-cap-status');
  stageCapEl.dataset.phase = capPhase;
  if (!stageCapEl.dataset.capStatusStep) stageCapEl.dataset.capStatusStep = '0';
  stageCapEl.tabIndex = 0;
  stageCapEl.setAttribute('role', 'button');
  stageCapEl.title = '轻触聆听掀盖咔哒轻语与八音盒回音';
  $('#stage-cap-label').textContent = ({ closed: 'E · 掀开脑洞', opening: '咔哒 · 脑洞打开', open: '脑洞打开 · 念头出发', returning: '拾光回家 · 轻轻扣盖' })[capPhase] || '';
  if (snapshot.firstTicket?.phase === 'held') $('#stage-cap-label').textContent = '去程票抱好了 · E 带回家';
  else if (snapshot.firstTicket?.phase === 'returning') $('#stage-cap-label').textContent = '拾光抱票回家 · 轻轻扣盖';
  else if (snapshot.firstTicket?.newlyCollected && snapshot.firstTicket.settledAge < 7) $('#stage-cap-label').textContent = soul ? '去程票坐进小火车 · 窗边留着一个座位' : '去程票已上车 · E 再看一眼';
  if (snapshot.greenhousePlant?.phase === 'held') $('#stage-cap-label').textContent = '种子抱好了 · E 带回温室';
  else if (snapshot.greenhousePlant?.phase === 'returning') $('#stage-cap-label').textContent = '拾光抱着种子回家 · 还没落进盆里';
  else if (snapshot.greenhousePlant?.phase === 'planted') $('#stage-cap-label').textContent = ['温室花盆在等一颗种子', '种子已入盆 · 让诗灯照着它', '温室长出新叶 · 还等一盏诗灯', '温室开花了 · 两束光都记在花里'][snapshot.greenhousePlant.stage];
  $('#stage-cap-label').textContent = controlHint($('#stage-cap-label').textContent, snapshot);
  const activity = snapshot.capActivity;
  const activityVisible = !lostVisible && (moonVisible || Boolean(activity &&
    (activity.phase === 'active' || (activity.nearRing && !snapshot.plateActive && snapshot.target?.kind !== 'lamp'))));
  const stageActEl = $('#stage-cap-activity');
  stageActEl.hidden = !activityVisible;
  if (activityVisible) {
    const config = moonVisible ? moon : getCapActivity({ chapterIndex: snapshot.chapterIndex, festivalId: snapshot.festivalId });
    const count = moonVisible ? moon.progress.lit : Array.isArray(activity.completedSteps) ? activity.completedSteps.length : activity.completedSteps || 0;
    stageActEl.dataset.phase = moonVisible ? (moon.complete ? 'complete' : 'active') : activity.phase;
    if (!stageActEl.dataset.stageActivityStep) stageActEl.dataset.stageActivityStep = '0';
    stageActEl.tabIndex = 0;
    stageActEl.setAttribute('role', 'button');
    stageActEl.title = '轻触聆听心魂丝线共鸣与避险锦囊';
    $('#stage-cap-activity-name').textContent = config.title;
    $('#stage-cap-activity-count').textContent = count + ' / 3';
    $('#stage-cap-activity-progress').innerHTML = [0, 1, 2].map(index => '<i class="' + (index < count ? 'done' : '') + '"></i>').join('');
  }
  const actions = getStageActions(snapshot);
  const primary = $('#stage-jump');
  const interactButton = $('#stage-interact');
  if (previousForm !== snapshot.form) {
    $('#stage-toggle-label').textContent = actions.toggle;
    $('#stage-action-keys').textContent = soul ? '空格 / Q' : '空格';
    primary.setAttribute('aria-keyshortcuts', soul ? 'Space Q' : 'Space');
  }
  // 只在动作切换时更换图标和名称，避免在连续移动时重复刷新读屏焦点。
  if (primary.getAttribute('aria-label') !== actions.actionDescription) {
    $('#stage-action-label').textContent = actions.action;
    $('#stage-action-glyph').setAttribute('href', '#d-' + actions.icon);
    primary.setAttribute('aria-label', actions.actionDescription);
    primary.setAttribute('data-ready', String(soul && actions.icon !== 'spark'));
  }
  if (soul && document.activeElement === interactButton) primary.focus({ preventScroll: true });
  if (interactButton.hidden !== soul) interactButton.hidden = soul;
  if (!soul && interactButton.getAttribute('aria-label') !== actions.interactDescription) {
    $('#stage-interact-label').textContent = actions.interact;
    interactButton.classList.toggle('long-action', actions.interact.length >= 4);
    interactButton.setAttribute('aria-label', actions.interactDescription);
    interactButton.setAttribute('data-ready', String(actions.interact !== '互动'));
  }
}

/** announce：封装当前模块的子流程逻辑并维护边界安全。 */
function announce(event) {
  if (!event?.text) return;
  if (event.type === 'growth' || event.type === 'arrival') hideCapBubble();
  if (['memory', 'seal'].includes(event.type) && $('#cap-bubble').classList.contains('show')) return;
  clearTimeout(announcementTimer);
  const announcement = $('#stage-announcement');
  announcement.dataset.kind = event.type || '';
  announcement.textContent = controlHint(event.text);
  announcement.classList.add('show');
  announcementTimer = setTimeout(() => announcement.classList.remove('show'), event.type === 'tutorial' ? 4600 : 3000);
}

/** showPause：管理界面弹窗或游戏会话生命周期状态切换。 */
function showPause(reason) {
  resetInput();
  if (suppressPauseDialog || shellOverlayOpen || !game || settled || activePuzzle || pendingTalk || storySequence || document.querySelector('dialog[open]')) return;
  const pauseMoon = $('#pause-dialog .pause-symbol');
  if (pauseMoon) {
    pauseMoon.dataset.pauseMoon = '0';
    pauseMoon.tabIndex = 0;
    pauseMoon.setAttribute('role', 'button');
    pauseMoon.title = '轻触聆听橘球邮袋便签与路标铭文';
  }
  const pauseTitleEl = $('#pause-title');
  if (pauseTitleEl) {
    if (!pauseTitleEl.dataset.pauseHeading) pauseTitleEl.dataset.pauseHeading = '0';
    pauseTitleEl.tabIndex = 0;
    pauseTitleEl.setAttribute('role', 'button');
    pauseTitleEl.style.cursor = 'pointer';
    pauseTitleEl.title = '轻触聆听尾灯巡游谣与驿石行者勋阶';
  }
  const pauseDetailEl = $('#pause-detail');
  if (pauseDetailEl) {
    pauseDetailEl.textContent = reason === 'visibility' || reason === 'blur'
      ? '离开页面时，游戏已自动暂停。'
      : (currentFestival
          ? getPauseCompanionshipWhisper(currentChapter, currentFestival)
          : getPauseCompanionshipWhisper(currentChapter, null) + ' ' + getCompanionNightTalk(currentChapter));
    if (!pauseDetailEl.dataset.pauseDetail) pauseDetailEl.dataset.pauseDetail = '0';
    pauseDetailEl.tabIndex = 0;
    pauseDetailEl.setAttribute('role', 'button');
    pauseDetailEl.style.cursor = 'pointer';
    pauseDetailEl.title = '轻触聆听浮岛百九五歌与守夜茶叙勋阶';
  }
  openDialog('#pause-dialog');
}

/** resumeGame：管理界面弹窗或游戏会话生命周期状态切换。 */
function resumeGame() {
  if (!game || settled || activePuzzle || pendingTalk) return;
  overlayReturnToPause = false;
  overlayResumeGame = null;
  $('#pause-dialog').close();
  resetInput();
  game.resume();
  $('#dream-canvas').focus({ preventScroll: true });
}

/** restartChapter：封装当前模块的子流程逻辑并维护边界安全。 */
function restartChapter() {
  if (currentFestival) launchFestival(currentFestival.id);
  else launchChapter(currentChapter);
}

/** showEncounter：管理界面弹窗或游戏会话生命周期状态切换。 */
function showEncounter(payload) {
  const festival = payload.mode === 'festival' ? getFestival(payload.festivalId) : null;
  const lines = festival ? (payload.repeated ? festival.encounters : festival.intro)
    : payload.mode === 'story' ? getStoryEncounter(payload.chapterIndex, { seals: payload.seals, repeated: payload.repeated, journey: payload.journey }) : null;
  if (!lines?.length) { game?.resolveTalk(); return; }
  pendingTalk = true;
  openStory(lines, festival ? currentChapter : payload.chapterIndex, () => {
    pendingTalk = false;
    resetInput();
    game?.resolveTalk();
    $('#dream-canvas').focus({ preventScroll: true });
  }, festival ? '一起去找礼物' : '继续出发', festival);
}

/** finishChapter：封装当前模块的子流程逻辑并维护边界安全。 */
function finishChapter(result) {
  if (result.mode === 'festival' || currentFestival) { finishFestival(result); return; }
  if (settled) return;
  settled = true;
  resetInput();
  const recorded = completeDreamChapter(save, result);
  if (!recorded.ok) { toast('这一站的记录没有写好，请重新出发。'); returnLobby(); return; }
  lastResult = result;
  persist();
  const chapter = CHAPTERS[result.chapterIndex];
  const item = STORY_ITEMS[result.chapterIndex];
  const resultStampEl = $('#result-dialog .result-stamp');
  if (resultStampEl) {
    resultStampEl.dataset.resultStamp = '0';
    resultStampEl.tabIndex = 0;
    resultStampEl.setAttribute('role', 'button');
    resultStampEl.style.cursor = 'pointer';
    resultStampEl.title = '轻触聆听本章火漆封缄铭与伙伴迎宾祝词';
  }
  $('#result-memories-label').textContent = '记忆残页';
  $('#result-map').textContent = '章节地图';
  const resKicker = $('#result-kicker');
  resKicker.textContent = chaptersInChinese[result.chapterIndex] + ' · ' + chapter.title + ' · 已送达';
  resKicker.dataset.resultKicker = String(result.chapterIndex);
  resKicker.dataset.kickerStep = '0';
  resKicker.tabIndex = 0;
  resKicker.setAttribute('role', 'button');
  resKicker.style.cursor = 'pointer';
  resKicker.title = '轻触聆听引路三级星阶诗行与归航旅人勋阶';
  const resTitleEl = $('#result-title');
  resTitleEl.textContent = result.chapterIndex === 5 ? '最后一封信，终于到了。' : '这盏灯，为你亮着。';
  resTitleEl.dataset.resultHeading = String(result.chapterIndex);
  resTitleEl.dataset.rheadStep = '0';
  resTitleEl.tabIndex = 0;
  resTitleEl.setAttribute('role', 'button');
  resTitleEl.style.cursor = 'pointer';
  resTitleEl.title = '轻触聆听借景立幡迎客曲与归航旅人勋阶';
  const resStarsEl = $('#result-stars');
  resStarsEl.innerHTML = stars(result.stars);
  resStarsEl.setAttribute('aria-label', '本章获得' + result.stars + '颗星');
  resStarsEl.dataset.resultStars = String(result.chapterIndex);
  resStarsEl.dataset.rstarsStep = '0';
  resStarsEl.tabIndex = 0;
  resStarsEl.setAttribute('role', 'button');
  resStarsEl.style.cursor = 'pointer';
  resStarsEl.title = '轻触查看摘星典藏勋阶与伞菌领结童谣';
  const resMsgEl = $('#result-message');
  resMsgEl.textContent = result.memories === 3 ? '三片残页都在。这个夜晚的故事，被你完整地带了回来。' : '还有 ' + (3 - result.memories) + ' 片记忆留在路上。随时可以回来，把它们慢慢找齐。';
  resMsgEl.dataset.resultSummary = String(result.chapterIndex);
  resMsgEl.dataset.rsumStep = '0';
  resMsgEl.tabIndex = 0;
  resMsgEl.setAttribute('role', 'button');
  resMsgEl.style.cursor = 'pointer';
  resMsgEl.title = '轻触聆听星彗百九一谣与归航旅人勋阶';
  $('#result-memories').textContent = result.memories + ' / 3';
  $('#result-time').textContent = timeLabel(result.time);
  $('#result-falls').textContent = result.deaths;
  wireResultStatTiles();
  const relicWhisper = KEEPSAKE_WHISPERS[result.chapterIndex] || '';
  const replyCard = getNpcReplyPostcard(result.chapterIndex);
  const keepsakeEl = $('#result-keepsake');
  const dawnBenediction = getChapterDawnBenediction(result.chapterIndex, save);
  keepsakeEl.style.setProperty('--item-color', item.color);
  keepsakeEl.dataset.keepsakeReply = replyCard ? '✉ ' + replyCard.sender + '（' + replyCard.stamp + '）：' + replyCard.reply : '';
  keepsakeEl.dataset.keepsakeAlt = dawnBenediction || '';
  keepsakeEl.dataset.resultStep = '0';
  keepsakeEl.tabIndex = replyCard ? 0 : -1;
  if (replyCard) keepsakeEl.setAttribute('role', 'button'); else keepsakeEl.removeAttribute('role');
  keepsakeEl.title = replyCard ? '轻触阅读同伴回信明信片与黎明祝词' : '';
  keepsakeEl.innerHTML = icon('relic-' + item.chapterIndex, 'keepsake-relic-svg') + '<div><b>收进邮包 · ' + item.title + '</b><span>' + item.text + '</span>' + (relicWhisper ? '<em class="keepsake-whisper">✦ ' + escapeHtml(relicWhisper) + '</em>' : '') + '</div>';
  const perfPraise = getChapterPerformancePraise(result.stars, result.deaths);
  const resStampsEl = $('#result-new-stamps');
  resStampsEl.textContent = (recorded.newStamps.length ? '新邮戳：' + recorded.newStamps.map(id => STAMPS.find(stamp => stamp.id === id).title).join(' · ') + ' · ' : '') + perfPraise;
  resStampsEl.dataset.resultPraise = String(result.chapterIndex);
  resStampsEl.dataset.rpraiseStep = '0';
  resStampsEl.tabIndex = 0;
  resStampsEl.setAttribute('role', 'button');
  resStampsEl.style.cursor = 'pointer';
  resStampsEl.title = '轻触查看集戳典藏勋阶与风标晴音诗';
  openDialog('#result-dialog');
}

/** finishFestival：封装当前模块的子流程逻辑并维护边界安全。 */
function finishFestival(result) {
  if (settled || !currentFestival) return;
  const festival = currentFestival;
  const recorded = hub.complete(festival.id, result);
  if (!recorded.ok) { toast('礼物还没有装齐，再试一次吧。'); launchFestival(festival.id); return; }
  settled = true;
  resetInput();
  lastResult = { ...result, festivalId: festival.id };
  const festStampEl = $('#result-dialog .result-stamp');
  if (festStampEl) {
    festStampEl.dataset.resultStamp = '0';
    festStampEl.tabIndex = 0;
    festStampEl.setAttribute('role', 'button');
    festStampEl.style.cursor = 'pointer';
    festStampEl.title = '轻触聆听佳节送达附言与使者迎宾祝词';
  }
  const festKicker = $('#result-kicker');
  festKicker.textContent = festival.name + ' · ' + festival.title + ' · 已送达';
  festKicker.dataset.resultKicker = festival.id;
  festKicker.dataset.kickerStep = '0';
  festKicker.tabIndex = 0;
  festKicker.setAttribute('role', 'button');
  festKicker.style.cursor = 'pointer';
  festKicker.title = '轻触聆听引路三级星阶诗行与归航旅人勋阶';
  const festTitleEl = $('#result-title');
  festTitleEl.textContent = '这份相遇，收进四季里。';
  festTitleEl.dataset.resultHeading = festival.id;
  festTitleEl.dataset.rheadStep = '0';
  festTitleEl.tabIndex = 0;
  festTitleEl.setAttribute('role', 'button');
  festTitleEl.style.cursor = 'pointer';
  festTitleEl.title = '轻触聆听佳节立幡迎客曲与归航旅人勋阶';
  const festStarsEl = $('#result-stars');
  festStarsEl.innerHTML = stars(result.stars);
  festStarsEl.setAttribute('aria-label', '本次获得' + result.stars + '颗星');
  festStarsEl.dataset.resultStars = festival.id;
  festStarsEl.dataset.rstarsStep = '0';
  festStarsEl.tabIndex = 0;
  festStarsEl.setAttribute('role', 'button');
  festStarsEl.style.cursor = 'pointer';
  festStarsEl.title = '轻触查看摘星典藏勋阶与伞菌领结童谣';
  const festMsgEl = $('#result-message');
  festMsgEl.textContent = '两盏谜灯亮了，三份礼物齐了。' + festival.npc.name + '还留了一封回信给你。';
  festMsgEl.dataset.resultSummary = festival.id;
  festMsgEl.dataset.rsumStep = '0';
  festMsgEl.tabIndex = 0;
  festMsgEl.setAttribute('role', 'button');
  festMsgEl.style.cursor = 'pointer';
  festMsgEl.title = '轻触聆听佳节星彗百九一谣与归航旅人勋阶';
  $('#result-memories').textContent = '3 / 3';
  $('#result-memories-label').textContent = '节日礼物';
  $('#result-time').textContent = timeLabel(result.time);
  $('#result-falls').textContent = result.deaths;
  wireResultStatTiles();
  const festPostscript = getFestivalPostscript(festival.id);
  const envoyNote = getFestivalEnvoyGiftNote(festival.id);
  const teaInvite = getFestivalHostTeaInvitation(festival.id, true);
  const keepsakeEl = $('#result-keepsake');
  keepsakeEl.style.setProperty('--item-color', festival.color);
  keepsakeEl.dataset.keepsakeReply = envoyNote ? '✉ ' + envoyNote : '';
  keepsakeEl.dataset.keepsakeAlt = teaInvite || '';
  keepsakeEl.dataset.resultStep = '0';
  keepsakeEl.tabIndex = envoyNote ? 0 : -1;
  if (envoyNote) keepsakeEl.setAttribute('role', 'button'); else keepsakeEl.removeAttribute('role');
  keepsakeEl.title = envoyNote ? '轻触阅读节日使者附言与茶席邀约' : '';
  keepsakeEl.innerHTML = '<img src="./assets/festival-item-' + festival.id + '.svg" width="76" height="76" alt=""><div><b>收进邮包 · ' + escapeHtml(festival.item.name) + '</b><span>' + escapeHtml(festival.item.description) + '</span>' + (festPostscript ? '<em class="keepsake-whisper">✦ ' + escapeHtml(festPostscript) + '</em>' : '') + '</div>';
  const festStampsEl = $('#result-new-stamps');
  festStampsEl.textContent = recorded.newOutfit ? '新装扮已解锁：' + festival.name + '装扮 · 全年可穿' : '更好的成绩已经收好，随时可以回来重访。';
  festStampsEl.dataset.resultPraise = festival.id;
  festStampsEl.dataset.rpraiseStep = '0';
  festStampsEl.tabIndex = 0;
  festStampsEl.setAttribute('role', 'button');
  festStampsEl.style.cursor = 'pointer';
  festStampsEl.title = '轻触查看礼物缎带心语与风标晴音诗';
  $('#result-map').textContent = '返回主线';
  openDialog('#result-dialog');
}

/** 为过关结算面板的三维战绩卡片挂载键盘可达语义与双段诗意回响属性。 */
function wireResultStatTiles() {
  const kinds = ['memories', 'time', 'falls'];
  $$('#result-dialog .result-stats > span').forEach((tile, idx) => {
    tile.dataset.resultStat = kinds[idx] || 'memories';
    tile.dataset.rstatStep = '0';
    tile.tabIndex = 0;
    tile.setAttribute('role', 'button');
    tile.style.cursor = 'pointer';
    tile.title = '轻触聆听旅途战绩共鸣与轻羽守护誓词';
  });
}

/** 为玩法说明弹窗内的七章导览卡片挂载键盘可达语义与双段同行锦囊属性。 */
function wireGuideStepCards() {
  const guideKicker = $('#guide-dialog > .dialog-eyebrow');
  if (guideKicker) {
    if (!guideKicker.dataset.guideKicker) guideKicker.dataset.guideKicker = '0';
    guideKicker.tabIndex = 0;
    guideKicker.setAttribute('role', 'button');
    guideKicker.style.cursor = 'pointer';
    guideKicker.title = '轻触聆听踏板留门谣与远行邮差总勋阶';
  }
  const guideHeading = $('#guide-title');
  if (guideHeading) {
    if (!guideHeading.dataset.guideHeading) guideHeading.dataset.guideHeading = '0';
    guideHeading.tabIndex = 0;
    guideHeading.setAttribute('role', 'button');
    guideHeading.style.cursor = 'pointer';
    guideHeading.title = '轻触聆听星帆百九七谣与引路信使勋阶';
  }
  $$('#guide-dialog .guide-steps > article').forEach((card, idx) => {
    card.dataset.guideStep = String(idx);
    card.dataset.gstepToggle = '0';
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.style.cursor = 'pointer';
    card.title = '轻触聆听同行邮差实操锦囊与道岔清音';
  });
  $$('#guide-dialog .guide-controls > span').forEach((pill, idx) => {
    pill.dataset.guideControl = String(idx);
    if (!pill.dataset.gctrlStep) pill.dataset.gctrlStep = '0';
    pill.tabIndex = 0;
    pill.setAttribute('role', 'button');
    pill.style.cursor = 'pointer';
    pill.title = '轻触聆听灯船两百九谣与引路信使勋阶';
  });
}

/** readChapterOutro：读取并解析持久化数据，遇到异常输入时安全降级。 */
function readChapterOutro() {
  if (!lastResult) return;
  if (lastResult.festivalId) {
    const festival = getFestival(lastResult.festivalId);
    openStory(festival.outro, currentChapter, () => openFestivalChoice(festival), '留下一句回音', festival);
    return;
  }
  const index = lastResult.chapterIndex;
  const after = () => {
    const choice = CHAPTERS[index].choice;
    if (choice) openChoice(choice, () => returnLobby());
    else if (index === 5) showEnding();
    else returnLobby();
  };
  openStory(chapterStory(index, 'outro'), index, after, index === 5 ? '读一读，明天的回信' : '收好这封信', null);
}

/** shuffledIndexes：封装当前模块的子流程逻辑并维护边界安全。 */
function shuffledIndexes(length) {
  const values = Array.from({ length }, (_, index) => index);
  for (let i = length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}

/** showPuzzle：管理界面弹窗或游戏会话生命周期状态切换。 */
function showPuzzle(payload) {
  const festival = getFestival(payload.festivalId);
  const puzzle = festival ? getFestivalPuzzle(festival.id, payload.sealIndex) : getPuzzle(payload.chapterIndex, payload.sealIndex);
  if (!puzzle) { game?.resolvePuzzle(false); toast('这盏灯还没找到自己的谜面，请试试另一盏灯。'); return; }
  activePuzzle = { puzzle, festivalId: festival?.id, hints: 0, solved: false, assisted: false, order: shuffledIndexes(puzzle.options.length) };
  const speaker = puzzle.speaker === 'festival' && festival ? festival.npc : CAST[puzzle.speaker] || CAST.light;
  $('#puzzle-dialog').dataset.puzzleKind = puzzle.type.startsWith('诗词') ? 'poem' : puzzle.type === '歇后语' ? 'saying' : puzzle.type.startsWith('原创') ? 'riddle' : 'story';
  const puzzleTypeEl = $('#puzzle-type');
  puzzleTypeEl.textContent = puzzle.type;
  puzzleTypeEl.dataset.puzzleType = festival?.id || String(currentChapter || 0);
  puzzleTypeEl.dataset.ptypeStep = '0';
  puzzleTypeEl.tabIndex = 0;
  puzzleTypeEl.setAttribute('role', 'button');
  puzzleTypeEl.style.cursor = 'pointer';
  puzzleTypeEl.title = '轻触聆听谜灯圣哲勋阶与星门双扉门环诗';
  const puzzleCountEl = $('#puzzle-count');
  puzzleCountEl.textContent = festival ? (payload.sealIndex + 1).toString().padStart(2, '0') + ' / 02' : (PUZZLES.indexOf(puzzle) + 1).toString().padStart(2, '0') + ' / 12';
  puzzleCountEl.dataset.puzzleBadge = '0';
  puzzleCountEl.tabIndex = 0;
  puzzleCountEl.setAttribute('role', 'button');
  puzzleCountEl.style.cursor = 'pointer';
  puzzleCountEl.title = '轻触查看诗灯圣哲勋阶与道岔清音';
  const portraitEl = $('#puzzle-portrait');
  portraitEl.src = speaker.portrait;
  portraitEl.alt = speaker.name;
  portraitEl.dataset.puzzleSpeaker = puzzle.id || '';
  portraitEl.dataset.speakerName = speaker.name || '';
  portraitEl.dataset.puzzleStep = '0';
  portraitEl.tabIndex = 0;
  portraitEl.setAttribute('role', 'button');
  portraitEl.title = '轻触聆听守灯伙伴鼓励耳语与暖风引路轻语';
  const puzzleSceneEl = $('#puzzle-scene');
  puzzleSceneEl.textContent = puzzle.scene;
  puzzleSceneEl.dataset.puzzleScene = festival?.id || String(currentChapter || 0);
  puzzleSceneEl.dataset.psceneStep = '0';
  puzzleSceneEl.tabIndex = 0;
  puzzleSceneEl.setAttribute('role', 'button');
  puzzleSceneEl.style.cursor = 'pointer';
  puzzleSceneEl.title = '轻触聆听望柱引跳箴言与守灯诗人勋阶';
  const puzzleTitleEl = $('#puzzle-title');
  puzzleTitleEl.textContent = puzzle.title;
  puzzleTitleEl.dataset.puzzleHeading = festival?.id || String(currentChapter || 0);
  puzzleTitleEl.dataset.pheadStep = '0';
  puzzleTitleEl.tabIndex = 0;
  puzzleTitleEl.setAttribute('role', 'button');
  puzzleTitleEl.style.cursor = 'pointer';
  puzzleTitleEl.title = '轻触聆听双百两百颂与谜灯哲人勋阶';
  const puzzleQuestionEl = $('#puzzle-question');
  puzzleQuestionEl.textContent = puzzle.question;
  puzzleQuestionEl.dataset.puzzleQuestion = festival?.id || String(currentChapter || 0);
  puzzleQuestionEl.dataset.pquestStep = '0';
  puzzleQuestionEl.tabIndex = 0;
  puzzleQuestionEl.setAttribute('role', 'button');
  puzzleQuestionEl.style.cursor = 'pointer';
  puzzleQuestionEl.title = '轻触聆听星瀑两百一吟与守灯诗人勋阶';
  $('#puzzle-options').innerHTML = activePuzzle.order.map((answer, displayIndex) => '<button class="puzzle-option" data-answer="' + answer + '"><span aria-hidden="true">' + String.fromCharCode(65 + displayIndex) + '</span><span>' + escapeHtml(puzzle.options[answer]) + '</span><span class="puzzle-mark" aria-hidden="true"></span></button>').join('');
  $('#puzzle-feedback').textContent = '';
  $('#puzzle-hints').replaceChildren();
  $('#puzzle-hint').classList.remove('is-revealed');
  const resetExpEl = $('#puzzle-explanation');
  resetExpEl.hidden = true;
  resetExpEl.textContent = '';
  resetExpEl.removeAttribute('tabindex');
  resetExpEl.removeAttribute('role');
  $('#puzzle-hint').hidden = false;
  $('#puzzle-hint').textContent = '提示 ✧';
  $('#puzzle-return').hidden = false;
  $('#puzzle-continue').hidden = true;
  openDialog('#puzzle-dialog');
  $('#puzzle-options button')?.focus({ preventScroll: true });
}

/** answerPuzzle：封装当前模块的子流程逻辑并维护边界安全。 */
function answerPuzzle(answer, assisted = false) {
  if (!activePuzzle || activePuzzle.solved) return;
  const { puzzle } = activePuzzle;
  const correct = activePuzzle.festivalId ? Number.isInteger(answer) && answer === puzzle.answer : checkPuzzleAnswer(puzzle.id, answer);
  const selected = $('#puzzle-options').querySelector('[data-answer="' + answer + '"]');
  if (!correct) {
    selected?.classList.add('wrong');
    $('#puzzle-feedback').textContent = '还不对，再试一次。也可以查看提示。';
    $('#puzzle-feedback').scrollIntoView({block: 'nearest', behavior: 'instant'});
    return;
  }
  activePuzzle.solved = true;
  activePuzzle.assisted = assisted;
  $$('#puzzle-options button').forEach(button => {
    button.disabled = true;
    button.classList.toggle('correct', Number(button.dataset.answer) === puzzle.answer);
    button.classList.remove('wrong');
  });
  $('#puzzle-feedback').textContent = assisted ? '已查看答案。' : '答对了！';
  const lanternEcho = !activePuzzle.festivalId ? getPuzzleLanternEcho(puzzle.id) : '';
  const expEl = $('#puzzle-explanation');
  expEl.textContent = puzzle.explanation + (lanternEcho ? ' · ' + lanternEcho : '');
  expEl.dataset.puzzleExplanation = activePuzzle.festivalId || String(currentChapter || 0);
  expEl.dataset.pexpStep = '0';
  expEl.tabIndex = 0;
  expEl.setAttribute('role', 'button');
  expEl.style.cursor = 'pointer';
  expEl.title = '轻触聆听璇玑两百十颂与谜灯哲人勋阶';
  expEl.hidden = false;
  $('#puzzle-hint').hidden = true;
  $('#puzzle-return').hidden = true;
  $('#puzzle-continue').hidden = false;
  if (activePuzzle.festivalId) hub.solvePuzzle(activePuzzle.festivalId, puzzle.id, assisted);
  else { recordPuzzleSolve(save, puzzle.id, assisted); persist(); }
  expEl.scrollIntoView({block: 'nearest', behavior: 'instant'});
  $('#puzzle-continue').focus({ preventScroll: true });
}

/** revealHint：封装当前模块的子流程逻辑并维护边界安全。 */
function revealHint() {
  if (!activePuzzle || activePuzzle.solved) return;
  pulseStageAction('interact');
  if (activePuzzle.hints >= 2) { answerPuzzle(activePuzzle.puzzle.answer, true); return; }
  const hint = activePuzzle.puzzle.hints[activePuzzle.hints];
  activePuzzle.hints++;
  const paragraph = document.createElement('p');
  paragraph.textContent = hint;
  paragraph.dataset.puzzleHintLine = activePuzzle.festivalId || String(currentChapter || 0);
  paragraph.dataset.phintStep = '0';
  paragraph.tabIndex = 0;
  paragraph.setAttribute('role', 'button');
  paragraph.style.cursor = 'pointer';
  paragraph.title = '轻触聆听璇玑两百十颂与守灯诗人勋阶';
  $('#puzzle-hints').append(paragraph);
  paragraph.classList.add('is-new-hint');
  paragraph.scrollIntoView({block: 'nearest', behavior: 'instant'});
  $('#puzzle-feedback').textContent = '';
  const hintButton = $('#puzzle-hint');
  hintButton.textContent = activePuzzle.hints === 1 ? '下一条提示 ✧' : '看看答案，再继续 →';
  hintButton.classList.remove('is-revealed');
  requestAnimationFrame(() => {
    if (paragraph.isConnected && !hintButton.hidden) hintButton.classList.add('is-revealed');
  });
}

/** leavePuzzle：封装当前模块的子流程逻辑并维护边界安全。 */
function leavePuzzle(solved) {
  if (!activePuzzle) return;
  const canLight = solved && activePuzzle.solved;
  activePuzzle = null;
  $('#puzzle-dialog').close();
  resetInput();
  game?.resolvePuzzle(Boolean(canLight));
  $('#dream-canvas').focus({ preventScroll: true });
}

/** syncInput：同步更新状态数据或刷新关联界面视图。 */
function syncInput() {
  const pointerDirections = directionInput.directions();
  if (pointerDirections.size || heldKeys.size) {
    const tip = $('#stage-announcement');
    if (tip.dataset.kind === 'tutorial') tip.classList.remove('show');
  }
  const left = heldKeys.has('KeyA') || heldKeys.has('ArrowLeft') || pointerDirections.has('left');
  const right = heldKeys.has('KeyD') || heldKeys.has('ArrowRight') || pointerDirections.has('right');
  const up = heldKeys.has('KeyW') || heldKeys.has('ArrowUp') || pointerDirections.has('up');
  const down = heldKeys.has('KeyS') || heldKeys.has('ArrowDown') || pointerDirections.has('down');
  $$('[data-direction]').forEach(button => button.classList.toggle('held', pointerDirections.has(button.dataset.direction)));
  const pad = padGestures.size > 0 && !heldKeys.size;
  const speed = pad ? touchApproach(game, activeStop, currentHud) : 1;
  game?.setInput({ x: (Number(right) - Number(left)) * speed, y: (Number(down) - Number(up)) * speed, pad });
}

/** resetInput：封装当前模块的子流程逻辑并维护边界安全。 */
function resetInput() {
  heldKeys.clear();
  padGestures.clear();
  directionInput.reset();
}

/** gameplayAvailable：封装当前模块的子流程逻辑并维护边界安全。 */
function gameplayAvailable() { return game && !settled && !shellOverlayOpen && game.state === 'playing' && !document.querySelector('dialog[open]'); }

// 主动切换形态会清掉引擎里的方向。同步仍按住的按键和手指，松手与暂停仍会释放输入。
function toggleStageForm() {
  if (game.toggleSoul()) syncInput();
}

document.addEventListener('click', event => {
  const quickBtn = event.target.closest('[data-dream-quick-item]');
  if (quickBtn) { triggerDreamQuickItem(quickBtn.dataset.dreamQuickItem); return; }
  const keepsake = event.target.closest('[data-keepsake]:not(.locked)');
  if (keepsake) {
    const idx = Number(keepsake.dataset.keepsake);
    const step = Number(keepsake.dataset.keepsakeStep || '0') % 2;
    keepsake.dataset.keepsakeStep = String((step + 1) % 2);
    const echo = step === 0 ? getKeepsakeTouchEcho(idx) : (getKeepsakeOriginVignette(idx) || getKeepsakeTouchEcho(idx));
    if (echo) toast(echo);
    return;
  }
  const bondCard = event.target.closest('[data-bond-id]:not(.locked)');
  if (bondCard) {
    const bid = bondCard.dataset.bondId;
    const step = Number(bondCard.dataset.bondStep || '0') % 2;
    bondCard.dataset.bondStep = String((step + 1) % 2);
    const echo = step === 0 ? getCompanionBondTouchEcho(bid) : (getCompanionPersonalLetter(bid) || getCompanionBondTouchEcho(bid));
    if (echo) toast(echo);
    return;
  }
  const stampCard = event.target.closest('[data-stamp-id].earned');
  if (stampCard) {
    const sid = stampCard.dataset.stampId;
    const step = Number(stampCard.dataset.stampStep || '0') % 2;
    stampCard.dataset.stampStep = String((step + 1) % 2);
    const echo = step === 0 ? getStampPostmarkChime(sid) : (getStampOriginVignette(sid) || getStampPostmarkChime(sid));
    if (echo) toast(echo);
    return;
  }
  const riddleCard = event.target.closest('[data-riddle-id].solved');
  if (riddleCard) {
    const step = Number(riddleCard.dataset.riddleStep || '0') % 2;
    riddleCard.dataset.riddleStep = String((step + 1) % 2);
    const echo = step === 0 ? getRiddleCardTouchEcho(riddleCard.dataset.riddleId) : getStoryAwakeningWhisper(riddleCard.dataset.riddleId);
    if (echo) toast(echo);
    return;
  }
  const stageTitleBtn = event.target.closest('#stage-chapter-title[role="button"]');
  if (stageTitleBtn && game) {
    const step = Number(stageTitleBtn.dataset.stageTitleStep || '0') % 2;
    stageTitleBtn.dataset.stageTitleStep = String((step + 1) % 2);
    const primary = currentFestival ? getFestivalStreetBroadcast(currentFestival.id) : getStationDepartureBroadcast(currentChapter);
    const signpost = getTrailSignpostInscription(currentFestival ? currentFestival.id : currentChapter);
    const line = step === 0 ? (primary || signpost) : (signpost || primary);
    if (line) toast(line);
    return;
  }
  const stageActBtn = event.target.closest('#stage-cap-activity[role="button"]');
  if (stageActBtn && game) {
    const step = Number(stageActBtn.dataset.stageActivityStep || '0') % 2;
    stageActBtn.dataset.stageActivityStep = String((step + 1) % 2);
    const key = currentFestival ? currentFestival.id : currentChapter;
    const sonnet = getSpiritTetherChapterSonnet(key);
    const counsel = getHazardCompassCounsel(key);
    const line = step === 1 ? (counsel || sonnet) : (sonnet || counsel);
    if (line) toast(line);
    return;
  }
  const stageCapBtn = event.target.closest('#stage-cap-status[role="button"]');
  if (stageCapBtn && game) {
    const step = Number(stageCapBtn.dataset.capStatusStep || '0') % 2;
    stageCapBtn.dataset.capStatusStep = String((step + 1) % 2);
    const key = currentFestival ? currentFestival.id : currentChapter;
    const sceneId = currentFestival ? currentFestival.id : ('story-' + currentChapter);
    const hinge = getCapOpeningHingeWhisper(key);
    const windup = getCapMusicboxWindupEcho(sceneId);
    const line = step === 1 ? (windup || hinge) : (hinge || windup);
    if (line) toast(line);
    return;
  }
  const stageLostBtn = event.target.closest('#stage-lost-case[role="button"]');
  if (stageLostBtn && game) {
    const step = Number(stageLostBtn.dataset.stageLostStep || '0') % 2;
    stageLostBtn.dataset.stageLostStep = String((step + 1) % 2);
    const cid = stageLostBtn.dataset.caseId || '';
    const vIdx = Number(stageLostBtn.dataset.caseVariant || '0');
    const replay = getLostEncoreReplayEcho(cid, vIdx);
    const letter = getLostOwnerThankYouLetter(cid, 1);
    const line = step === 1 ? (letter || replay) : (replay || letter);
    if (line) toast(line);
    return;
  }
  const stageSealsPill = event.target.closest('[data-stage-seals-pill]');
  if (stageSealsPill && game) {
    const step = Number(stageSealsPill.dataset.stageSealsPill || '0') % 2;
    stageSealsPill.dataset.stageSealsPill = String((step + 1) % 2);
    const key = currentFestival ? currentFestival.id : currentChapter;
    const skyVerse = getCelestialSkyVaultVerse(key);
    const sonnet = getLitPoemLanternSonnet(currentChapter);
    const line = step === 1 ? (sonnet || skyVerse) : (skyVerse || sonnet);
    if (line) toast(line);
    return;
  }
  const stageMemoriesPill = event.target.closest('[data-stage-memories-pill]');
  if (stageMemoriesPill && game) {
    const step = Number(stageMemoriesPill.dataset.stageMemoriesPill || '0') % 2;
    stageMemoriesPill.dataset.stageMemoriesPill = String((step + 1) % 2);
    const key = currentFestival ? currentFestival.id : currentChapter;
    const hint = currentFestival ? getFestivalEnvoyGiftNote(currentFestival.id) : getLetterTrailHint(currentChapter);
    const skyVerse = getCelestialSkyVaultVerse(key);
    const line = step === 1 ? (skyVerse || hint) : (hint || skyVerse);
    if (line) toast(line);
    return;
  }
  const stageFormPill = event.target.closest('[data-stage-form-pill]');
  if (stageFormPill && game) {
    const step = Number(stageFormPill.dataset.stageFormPill || '0') % 2;
    stageFormPill.dataset.stageFormPill = String((step + 1) % 2);
    const key = currentFestival ? currentFestival.id : currentChapter;
    const bell = getCompanionCourierBellWhisper(key);
    const attire = getTravelerAttireStory(currentHud?.form === 'soul' ? 'soul' : 'hero');
    const line = step === 1 ? (attire || bell) : (bell || attire);
    if (line) toast(line);
    return;
  }
  const stageTimePill = event.target.closest('[data-stage-time-pill]');
  if (stageTimePill && game) {
    const step = Number(stageTimePill.dataset.stageTimePill || '0') % 2;
    stageTimePill.dataset.stageTimePill = String((step + 1) % 2);
    const key = currentFestival ? currentFestival.id : currentChapter;
    const proverb = getPlatformStepstoneProverb(key);
    const bell = getCompanionCourierBellWhisper(key);
    const line = step === 1 ? (bell || proverb) : (proverb || bell);
    if (line) toast(line);
    return;
  }
  const skyCard = event.target.closest('[data-ending-sky].discovered');
  if (skyCard) {
    const eid = skyCard.dataset.endingSky;
    const step = Number(skyCard.dataset.skyStep || '0') % 2;
    skyCard.dataset.skyStep = String((step + 1) % 2);
    const echo = step === 0 ? getEndingSkyTouchEcho(eid) : (getEndingPostscript(eid) || getEndingSkyTouchEcho(eid));
    if (echo) toast(echo);
    return;
  }
  const endingHotspot = event.target.closest('#ending-dialog [data-ending-hotspot]');
  if (endingHotspot) {
    const endingId = $('#ending-dialog')?.dataset?.ending || '';
    const step = Number(endingHotspot.dataset.hotspotStep || '0') % 2;
    endingHotspot.dataset.hotspotStep = String((step + 1) % 2);
    const primary = getEndingVignetteHotspotWhisper(endingId, endingHotspot.dataset.endingHotspot);
    const seal = getEndingSealBenediction(endingId);
    const whisper = step === 1 ? (seal || primary) : (primary || seal);
    if (whisper) toast(whisper);
    return;
  }
  const endingBadge = event.target.closest('#ending-dialog [data-ending-badge]');
  if (endingBadge) {
    const endingId = $('#ending-dialog')?.dataset?.ending || '';
    const kind = endingBadge.dataset.endingBadge;
    const step = Number(endingBadge.dataset.ebadgeStep || '0') % 2;
    endingBadge.dataset.ebadgeStep = String((step + 1) % 2);
    const primary = kind === 'sky' ? getEndingSkyTouchEcho(endingId) : getStoryChoiceEcho(kind, save?.choices?.[kind]);
    const alt = kind === 'sky' ? getSpiritTetherChapterSonnet(5) : getStoryChoiceAftermath(kind, save?.choices?.[kind]);
    const line = step === 1 ? (alt || primary) : (primary || alt);
    if (line) toast(line);
    return;
  }
  const fragmentEl = event.target.closest('[data-letter-fragment]');
  if (fragmentEl) {
    const [chIdx, fragIdx] = String(fragmentEl.dataset.letterFragment || '').split(':').map(Number);
    const step = Number(fragmentEl.dataset.fragmentStep || '0') % 2;
    fragmentEl.dataset.fragmentStep = String((step + 1) % 2);
    const whisper = step === 0 ? getLetterFragmentTouchWhisper(chIdx, fragIdx) : (getVeilProsceniumMotto(chIdx) || getLetterFragmentTouchWhisper(chIdx, fragIdx));
    if (whisper) toast(whisper);
    return;
  }
  const resultKeepsake = event.target.closest('#result-keepsake[data-keepsake-reply]');
  if (resultKeepsake?.dataset.keepsakeReply) {
    const step = Number(resultKeepsake.dataset.resultStep || '0') % 2;
    resultKeepsake.dataset.resultStep = String((step + 1) % 2);
    const alt = resultKeepsake.dataset.keepsakeAlt;
    toast(step === 1 && alt ? alt : resultKeepsake.dataset.keepsakeReply);
    return;
  }
  const choiceCard = !event.target.closest('[data-reply]') && event.target.closest('[data-choice-card]');
  if (choiceCard) {
    const key = choiceCard.dataset.choiceCard;
    const val = save?.choices?.[key];
    const step = Number(choiceCard.dataset.choiceStep || '0') % 2;
    choiceCard.dataset.choiceStep = String((step + 1) % 2);
    const echo = step === 0 ? getStoryChoiceEcho(key, val) : (getStoryChoiceAftermath(key, val) || getStoryChoiceEcho(key, val));
    if (echo) toast(echo);
    return;
  }
  const mapEchoCard = event.target.closest('#map-story-echo[data-map-broadcast]');
  if (mapEchoCard) {
    const chIdx = Number(mapEchoCard.dataset.mapBroadcast);
    const step = Number(mapEchoCard.dataset.broadcastStep || '0') % 2;
    mapEchoCard.dataset.broadcastStep = String((step + 1) % 2);
    const line = step === 0 ? getStationDepartureBroadcast(chIdx) : (getExitPortalKeystoneVow(chIdx) || getStationDepartureBroadcast(chIdx));
    if (line) toast(line);
    return;
  }
  const mapProgEl = event.target.closest('#journey-progress-label[data-map-progress]');
  if (mapProgEl) {
    const step = Number(mapProgEl.dataset.mapProgress || '0') % 2;
    mapProgEl.dataset.mapProgress = String((step + 1) % 2);
    const stats = getJourneyStats(save);
    const rObj = getWaystonePilgrimRank({ completedChapters: stats.completed, solvedRiddles: stats.riddles, collectedStars: stats.stars, discoveredEndings: save?.discoveredEndings?.length || 0 });
    const welcome = getNpcWelcomePedestalBenediction(Math.min(5, getUnlockedChapter(save)));
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (welcome || primary) : (primary || welcome);
    if (line) toast(line);
    return;
  }
  const resultStampBtn = event.target.closest('#result-dialog .result-stamp[data-result-stamp]');
  if (resultStampBtn && lastResult) {
    const step = Number(resultStampBtn.dataset.resultStamp || '0') % 2;
    resultStampBtn.dataset.resultStamp = String((step + 1) % 2);
    const key = lastResult.festivalId || lastResult.chapterIndex || 0;
    const primary = lastResult.festivalId ? getFestivalPostscript(lastResult.festivalId) : getLetterCompletionSeal(lastResult.chapterIndex);
    const welcome = getNpcWelcomePedestalBenediction(key);
    const line = step === 1 ? (welcome || primary) : (primary || welcome);
    if (line) toast(line);
    return;
  }
  const resultStatBtn = event.target.closest('#result-dialog .result-stats [data-result-stat]');
  if (resultStatBtn && lastResult) {
    const step = Number(resultStatBtn.dataset.rstatStep || '0') % 2;
    resultStatBtn.dataset.rstatStep = String((step + 1) % 2);
    const key = lastResult.festivalId || lastResult.chapterIndex || 0;
    const kind = resultStatBtn.dataset.resultStat;
    const vow = getFeatherTalismanGuardianVow(key);
    let primary = '';
    if (kind === 'memories') {
      primary = lastResult.festivalId ? getFestivalGiftRibbonStory(lastResult.festivalId) : getKeepsakeResonanceCouplet(lastResult.chapterIndex, save);
    } else if (kind === 'time') {
      primary = getPlatformStepstoneProverb(key);
    } else {
      const rObj = getFlawlessStrideRank(save);
      primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    }
    const line = step === 1 ? (vow || primary) : (primary || vow);
    if (line) toast(line);
    return;
  }
  const postmanNoteEl = event.target.closest('#letter-postman-note[data-postman-note]');
  if (postmanNoteEl && !postmanNoteEl.hidden) {
    const chIdx = Number(postmanNoteEl.dataset.postmanNote || '0');
    const step = Number(postmanNoteEl.dataset.noteStep || '0') % 2;
    postmanNoteEl.dataset.noteStep = String((step + 1) % 2);
    const vow = getFeatherTalismanGuardianVow(chIdx);
    const epigraph = getChapterPostcardEpigraph(chIdx);
    const line = step === 1 ? (epigraph || vow) : (vow || epigraph);
    if (line) toast(line);
    return;
  }
  const storyStarEl = event.target.closest('#story-dialog .story-little-star[data-story-star]');
  if (storyStarEl) {
    const rawKey = storyStarEl.dataset.storyStar || '0';
    const step = Number(storyStarEl.dataset.starStep || '0') % 2;
    storyStarEl.dataset.starStep = String((step + 1) % 2);
    const chime = getCapSwitchJunctionChime(rawKey);
    const alt = /^[0-5]$/.test(rawKey) ? getChapterSilhouetteProverb(Number(rawKey)) : getFestivalStreetBroadcast(rawKey);
    const line = step === 1 ? (alt || chime) : (chime || alt);
    if (line) toast(line);
    return;
  }
  const storyHeadEl = event.target.closest('#story-dialog-title[data-story-heading]');
  if (storyHeadEl) {
    const rawKey = storyHeadEl.dataset.storyHeading || '0';
    const step = Number(storyHeadEl.dataset.sheadStep || '0') % 2;
    storyHeadEl.dataset.sheadStep = String((step + 1) % 2);
    const lyric = getObservatoryWeathervaneLyric(rawKey);
    const alt = /^[0-5]$/.test(rawKey) ? getChapterDawnBenediction(Number(rawKey)) : getFestivalStreetBroadcast(rawKey);
    const line = step === 1 ? (alt || lyric) : (lyric || alt);
    if (line) toast(line);
    return;
  }
  const storyRoleClickEl = event.target.closest('#story-speaker-role[data-story-role]');
  if (storyRoleClickEl) {
    const rawKey = storyRoleClickEl.dataset.storyRole || '0';
    const step = Number(storyRoleClickEl.dataset.sroleStep || '0') % 2;
    storyRoleClickEl.dataset.sroleStep = String((step + 1) % 2);
    const song = getCarillonGirdleSong(rawKey);
    const alt = /^[0-5]$/.test(rawKey) ? getChapterPostcardEpigraph(Number(rawKey)) : getFestivalStreetBroadcast(rawKey);
    const line = step === 1 ? (alt || song) : (song || alt);
    if (line) toast(line);
    return;
  }
  const storyLineClickEl = event.target.closest('#story-dialog-text[data-story-line]');
  if (storyLineClickEl) {
    const rawKey = storyLineClickEl.dataset.storyLine || '0';
    const step = Number(storyLineClickEl.dataset.slineStep || '0') % 2;
    storyLineClickEl.dataset.slineStep = String((step + 1) % 2);
    const ode = getHarborJettyEpauletteOde(rawKey);
    const stats = getJourneyStats(save);
    const rObj = getEpistolaryChroniclerRank({ memories: stats.memories, completedChapters: stats.completed });
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || ode) : (ode || primary);
    if (line) toast(line);
    return;
  }
  const puzzleBadgeEl = event.target.closest('#puzzle-count[data-puzzle-badge]');
  if (puzzleBadgeEl) {
    const step = Number(puzzleBadgeEl.dataset.puzzleBadge || '0') % 2;
    puzzleBadgeEl.dataset.puzzleBadge = String((step + 1) % 2);
    const stats = getJourneyStats(save);
    const rObj = getLanternRiddleSageRank({ solvedRiddles: stats.riddles, completedChapters: stats.completed });
    const chime = getCapSwitchJunctionChime(activePuzzle?.festivalId || currentChapter);
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (chime || primary) : (primary || chime);
    if (line) {
      if (activePuzzle && !activePuzzle.solved) $('#puzzle-feedback').textContent = line;
      else toast(line);
    }
    return;
  }
  const puzzleExpEl = event.target.closest('#puzzle-explanation[data-puzzle-explanation]');
  if (puzzleExpEl && !puzzleExpEl.hidden) {
    const step = Number(puzzleExpEl.dataset.pexpStep || '0') % 2;
    puzzleExpEl.dataset.pexpStep = String((step + 1) % 2);
    const rawKey = puzzleExpEl.dataset.puzzleExplanation || '';
    const stageKey = /^[0-5]$/.test(rawKey) ? Number(rawKey) : (rawKey || activePuzzle?.festivalId || currentChapter);
    const anthem = getOrreryRotundaAnthem(stageKey);
    const stats = getJourneyStats(save);
    const rObj = getLanternRiddleSageRank({ solvedRiddles: stats.riddles, completedChapters: stats.completed });
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || anthem) : (anthem || primary);
    if (line) toast(line);
    return;
  }
  const puzzleHintLineEl = event.target.closest('#puzzle-hints [data-puzzle-hint-line]');
  if (puzzleHintLineEl) {
    const step = Number(puzzleHintLineEl.dataset.phintStep || '0') % 2;
    puzzleHintLineEl.dataset.phintStep = String((step + 1) % 2);
    const rawKey = puzzleHintLineEl.dataset.puzzleHintLine || '';
    const stageKey = /^[0-5]$/.test(rawKey) ? Number(rawKey) : (rawKey || activePuzzle?.festivalId || currentChapter);
    const anthem = getOrreryRotundaAnthem(stageKey);
    const stats = getJourneyStats(save);
    const rObj = getLanternKeeperPoetRank({ solvedRiddles: stats.riddles, completedChapters: stats.completed, memories: stats.memories });
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || anthem) : (anthem || primary);
    if (line) {
      if (activePuzzle && !activePuzzle.solved) $('#puzzle-feedback').textContent = line;
      else toast(line);
    }
    return;
  }
  const guideKickerEl = event.target.closest('#guide-dialog > .dialog-eyebrow[data-guide-kicker]');
  if (guideKickerEl) {
    const step = Number(guideKickerEl.dataset.guideKicker || '0') % 2;
    guideKickerEl.dataset.guideKicker = String((step + 1) % 2);
    const key = currentFestival?.id || currentChapter;
    const chime = getPressurePlateFootstepChime(key);
    const rObj = getTravelerPostmanRank(save);
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || chime) : (chime || primary);
    if (line) toast(line);
    return;
  }
  const guideHeadEl = event.target.closest('#guide-dialog #guide-title[data-guide-heading]');
  if (guideHeadEl) {
    const step = Number(guideHeadEl.dataset.guideHeading || '0') % 2;
    guideHeadEl.dataset.guideHeading = String((step + 1) % 2);
    const key = currentFestival ? currentFestival.id : currentChapter;
    const ballad = getStarSkiffFeatherClipBallad(key);
    const stats = getJourneyStats(save);
    const rObj = getBeaconWayfarerRank({ completedChapters: stats.completed, solvedRiddles: stats.riddles, memories: stats.memories });
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || ballad) : (ballad || primary);
    if (line) toast(line);
    return;
  }
  const guideCtrlEl = event.target.closest('#guide-dialog [data-guide-control]');
  if (guideCtrlEl) {
    const step = Number(guideCtrlEl.dataset.gctrlStep || '0') % 2;
    guideCtrlEl.dataset.gctrlStep = String((step + 1) % 2);
    const key = currentFestival ? currentFestival.id : currentChapter;
    const ballad = getLightshipCuffBallad(key);
    const stats = getJourneyStats(save);
    const rObj = getBeaconWayfarerRank({ completedChapters: stats.completed, solvedRiddles: stats.riddles, memories: stats.memories });
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || ballad) : (ballad || primary);
    if (line) toast(line);
    return;
  }
  const guideStepEl = event.target.closest('#guide-dialog [data-guide-step]');
  if (guideStepEl) {
    const idx = Number(guideStepEl.dataset.guideStep || '0');
    const step = Number(guideStepEl.dataset.gstepToggle || '0') % 2;
    guideStepEl.dataset.gstepToggle = String((step + 1) % 2);
    const key = currentFestival ? currentFestival.id : currentChapter;
    const chime = getCapSwitchJunctionChime(key);
    const stats = getJourneyStats(save);
    const lostStats = getLostStats(lostSave);
    const tips = [
      getCapOpeningHingeWhisper(key),
      getSpiritTetherChapterSonnet(key),
      getLitPoemLanternSonnet(currentChapter),
      chime,
      getLostOwnerGratitudeRank({ solvedCases: lostStats.completed, variants: lostStats.variants, completedChapters: stats.completed })?.motto || '',
      getPouchApothecaryRank({ completedChapters: stats.completed, memories: stats.memories })?.motto || '',
      getMoonPlayActWhisper(currentChapter % 3),
    ];
    const primary = tips[idx] || chime;
    const line = step === 1 ? (chime || primary) : (primary || chime);
    if (line) toast(line);
    return;
  }
  const choiceKickerEl = event.target.closest('#choice-dialog > .dialog-eyebrow[data-choice-kicker]');
  if (choiceKickerEl) {
    const step = Number(choiceKickerEl.dataset.choiceKicker || '0') % 2;
    choiceKickerEl.dataset.choiceKicker = String((step + 1) % 2);
    const key = activeChoice?.festivalId || (activeChoice?.key && STORY_CHOICES[activeChoice.key]?.chapterIndex) || currentChapter;
    const sonnet = getPoemLanternEaveSonnet(key);
    const rObj = getEpistolaryHeartRank(save?.choices || {}, save?.discoveredEndings?.length || 0);
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || sonnet) : (sonnet || primary);
    if (line) toast(line);
    return;
  }
  const choiceHeadEl = event.target.closest('#choice-dialog #choice-title[data-choice-heading]');
  if (choiceHeadEl) {
    const step = Number(choiceHeadEl.dataset.choiceHeading || '0') % 2;
    choiceHeadEl.dataset.choiceHeading = String((step + 1) % 2);
    const key = activeChoice?.festivalId || (activeChoice?.key && STORY_CHOICES[activeChoice.key]?.chapterIndex) || currentChapter;
    const sonnet = getHorizonFlockTiaraSonnet(key);
    const rObj = getEpistolaryHeartRank(save?.choices || {}, save?.discoveredEndings?.length || 0);
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || sonnet) : (sonnet || primary);
    if (line) toast(line);
    return;
  }
  const choiceLeadEl = event.target.closest('#choice-dialog #choice-lead[data-choice-lead]');
  if (choiceLeadEl) {
    const step = Number(choiceLeadEl.dataset.choiceLead || '0') % 2;
    choiceLeadEl.dataset.choiceLead = String((step + 1) % 2);
    const key = activeChoice?.festivalId || (activeChoice?.key && STORY_CHOICES[activeChoice.key]?.chapterIndex) || currentChapter;
    const lyric = getSkybridgeMilestoneChimeLyric(key);
    const stats = getJourneyStats(save);
    const repliedCount = Object.values(save?.choices || {}).filter(Boolean).length;
    const rObj = getHeartCorrespondentRank({ repliedChoices: repliedCount, discoveredEndings: save?.discoveredEndings?.length || 0, memories: stats.memories });
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || lyric) : (lyric || primary);
    if (line) toast(line);
    return;
  }
  const choiceCounselEl = event.target.closest('#choice-dialog .dialog-note[data-choice-counsel]');
  if (choiceCounselEl) {
    const step = Number(choiceCounselEl.dataset.choiceCounsel || '0') % 2;
    choiceCounselEl.dataset.choiceCounsel = String((step + 1) % 2);
    const key = activeChoice?.festivalId || (activeChoice?.key && STORY_CHOICES[activeChoice.key]?.chapterIndex) || currentChapter;
    const ballad = getHorizonSanctuaryBeaconBallad(key);
    const stats = getJourneyStats(save);
    const repliedCount = Object.values(save?.choices || {}).filter(Boolean).length;
    const rObj = getHeartCorrespondentRank({ repliedChoices: repliedCount, discoveredEndings: save?.discoveredEndings?.length || 0, memories: stats.memories });
    const alt = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (alt || ballad) : (ballad || alt);
    if (line) toast(line);
    return;
  }
  const prefEyebrowBtn = event.target.closest('#preferences-dialog [data-pref-eyebrow]');
  if (prefEyebrowBtn) {
    const step = Number(prefEyebrowBtn.dataset.prefEyebrow || '0') % 2;
    prefEyebrowBtn.dataset.prefEyebrow = String((step + 1) % 2);
    const stageKey = currentFestival ? currentFestival.id : Math.min(5, save?.lastChapter || 0);
    const chant = getWaterwheelPostcapChant(stageKey);
    const rObj = getCentennialDawnSovereignRank(save);
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || chant) : (chant || primary);
    if (line) {
      const msgEl = $('#dream-save-message');
      if (msgEl) msgEl.textContent = line;
      toast(line);
    }
    return;
  }
  const prefKickerEl = event.target.closest('#preferences-dialog #preferences-title[data-pref-kicker]');
  if (prefKickerEl) {
    const step = Number(prefKickerEl.dataset.prefKicker || '0') % 2;
    prefKickerEl.dataset.prefKicker = String((step + 1) % 2);
    const stageKey = currentFestival ? currentFestival.id : Math.min(5, save?.lastChapter || 0);
    const canticle = getNpcSanctuaryLampCanticle(stageKey);
    const rObj = getTravelerPostmanRank(save);
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || canticle) : (canticle || primary);
    if (line) toast(line);
    return;
  }
  const saveArchivistEl = event.target.closest('#preferences-dialog [data-save-archivist]');
  if (saveArchivistEl) {
    const step = Number(saveArchivistEl.dataset.saveArchivist || '0') % 2;
    saveArchivistEl.dataset.saveArchivist = String((step + 1) % 2);
    const rObj = getCentennialDawnSovereignRank(save);
    const ballad = getHorizonSanctuaryBeaconBallad(Math.min(5, save?.lastChapter || 0));
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (ballad || primary) : (primary || ballad);
    if (line) {
      const msgEl = $('#dream-save-message');
      if (msgEl) msgEl.textContent = line;
      toast(line);
    }
    return;
  }
  const saveDescBtn = event.target.closest('#preferences-dialog [data-save-box-desc]');
  if (saveDescBtn) {
    const step = Number(saveDescBtn.dataset.saveBoxDesc || '0') % 2;
    saveDescBtn.dataset.saveBoxDesc = String((step + 1) % 2);
    const stageKey = currentFestival ? currentFestival.id : Math.min(5, save?.lastChapter || 0);
    const chant = getWishingLanternNewelChant(stageKey);
    const rObj = getTravelerPostmanRank(save);
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || chant) : (chant || primary);
    if (line) {
      const msgEl = $('#dream-save-message');
      if (msgEl) msgEl.textContent = line;
      toast(line);
    }
    return;
  }
  const bubbleAvatarEl = event.target.closest('#cap-bubble-portrait[data-cap-bubble-avatar]');
  if (bubbleAvatarEl) {
    const step = Number(bubbleAvatarEl.dataset.bubbleStep || '0') % 2;
    bubbleAvatarEl.dataset.bubbleStep = String((step + 1) % 2);
    const key = currentFestival ? currentFestival.id : currentChapter;
    const lullaby = getMusicboxKeyLullabyVerse(key);
    const companionLine = bubbleAvatarEl.dataset.capBubbleAvatar === 'light' ? getShiguangSpiritSatchelWhisper(key) : getAshiRucksackTagWhisper(key);
    const line = step === 1 ? (companionLine || lullaby) : (lullaby || companionLine);
    if (line) toast(line);
    return;
  }
  const evidenceHeadEl = event.target.closest('#stage-lost-evidence [data-evidence-head]');
  if (evidenceHeadEl) {
    const [cid, vIdx] = String(evidenceHeadEl.dataset.evidenceHead || '').split(':');
    const step = Number(evidenceHeadEl.dataset.evidStep || '0') % 2;
    evidenceHeadEl.dataset.evidStep = String((step + 1) % 2);
    const rObj = getDetectivePostmanRank(getLostStats(lostSave));
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const whisper = getLostCaseClaimantWhisper(cid, Number(vIdx || 0));
    const line = step === 1 ? (whisper || primary) : (primary || whisper);
    if (line) toast(line);
    return;
  }
  const endingCollBtn = event.target.closest('#ending-collection[data-ending-collection]');
  if (endingCollBtn) {
    const step = Number(endingCollBtn.dataset.endingCollection || '0') % 2;
    endingCollBtn.dataset.endingCollection = String((step + 1) % 2);
    const stats = getJourneyStats(save);
    const rObj = getDawnHorizonHeraldRank({ discoveredEndings: save?.discoveredEndings?.length || 0, completedChapters: stats.completed });
    const lullaby = getMusicboxKeyLullabyVerse(5);
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (lullaby || primary) : (primary || lullaby);
    if (line) toast(line);
    return;
  }
  const storyPageBtn = event.target.closest('#story-page[data-story-page]');
  if (storyPageBtn) {
    const step = Number(storyPageBtn.dataset.pageStep || '0') % 2;
    storyPageBtn.dataset.pageStep = String((step + 1) % 2);
    const stats = getJourneyStats(save);
    const replied = Object.values(save?.choices || {}).filter(Boolean).length;
    const bonds = getCompanionBonds(save, currentEchoFacts()).filter(b => b.unlocked).length;
    const rObj = getEpistolaryChroniclerRank({ memories: stats.memories, repliedChoices: replied, discoveredEndings: save?.discoveredEndings?.length || 0, unlockedBonds: bonds });
    const chime = getThoughtFlightHomecomingChime(storyPageBtn.dataset.storyPage);
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || chime) : (chime || primary);
    if (line) toast(line);
    return;
  }
  const letterChapBtn = event.target.closest('#letter-chapter[data-letter-chapter]');
  if (letterChapBtn) {
    const step = Number(letterChapBtn.dataset.lchapStep || '0') % 2;
    letterChapBtn.dataset.lchapStep = String((step + 1) % 2);
    const stats = getJourneyStats(save);
    const rObj = getPostmarkHistorianRank({ earnedStamps: earnedStampIds(save).length, completedChapters: stats.completed, festivalCompleted: 0 });
    const chime = getThoughtFlightHomecomingChime(letterChapBtn.dataset.letterChapter);
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || chime) : (chime || primary);
    if (line) toast(line);
    return;
  }
  const letterHeadBtn = event.target.closest('#letter-title[data-letter-heading]');
  if (letterHeadBtn) {
    const step = Number(letterHeadBtn.dataset.lheadStep || '0') % 2;
    letterHeadBtn.dataset.lheadStep = String((step + 1) % 2);
    const idx = Number(letterHeadBtn.dataset.letterHeading || '0');
    const canticle = getStarlakeSundialSpurCanticle(idx);
    const rObj = getEpistolaryHeartRank(save?.choices || {}, save?.discoveredEndings?.length || 0);
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || canticle) : (canticle || primary);
    if (line) toast(line);
    return;
  }
  const resultKickerBtn = event.target.closest('#result-kicker[data-result-kicker]');
  if (resultKickerBtn) {
    const step = Number(resultKickerBtn.dataset.kickerStep || '0') % 2;
    resultKickerBtn.dataset.kickerStep = String((step + 1) % 2);
    const stats = getJourneyStats(save);
    const lostStats = getLostStats(lostSave);
    const rObj = getHomecomingWandererRank({ completedChapters: stats.completed, stars: stats.stars, solvedLost: lostStats.solved || 0 });
    const stepVerse = getExitWayfinderStepstoneVerse(resultKickerBtn.dataset.resultKicker);
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || stepVerse) : (stepVerse || primary);
    if (line) toast(line);
    return;
  }
  const resultHeadBtn = event.target.closest('#result-title[data-result-heading]');
  if (resultHeadBtn) {
    const step = Number(resultHeadBtn.dataset.rheadStep || '0') % 2;
    resultHeadBtn.dataset.rheadStep = String((step + 1) % 2);
    const stats = getJourneyStats(save);
    const lostStats = getLostStats(lostSave);
    const rObj = getHomecomingWandererRank({ completedChapters: stats.completed, stars: stats.stars, solvedLost: lostStats.solved || 0 });
    const ballad = getBorrowedStageBannerBallad(resultHeadBtn.dataset.resultHeading);
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || ballad) : (ballad || primary);
    if (line) toast(line);
    return;
  }
  const resultSumBtn = event.target.closest('#result-message[data-result-summary]');
  if (resultSumBtn) {
    const step = Number(resultSumBtn.dataset.rsumStep || '0') % 2;
    resultSumBtn.dataset.rsumStep = String((step + 1) % 2);
    const stats = getJourneyStats(save);
    const lostStats = getLostStats(lostSave);
    const rObj = getHomecomingWandererRank({ completedChapters: stats.completed, stars: stats.stars, solvedLost: lostStats.solved || 0 });
    const ballad = getWishingCometThresholdBallad(resultSumBtn.dataset.resultSummary);
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || ballad) : (ballad || primary);
    if (line) toast(line);
    return;
  }
  const saveStatusBtn = event.target.closest('#dream-save-status[data-save-status]');
  if (saveStatusBtn) {
    const step = Number(saveStatusBtn.dataset.saveStatus || '0') % 2;
    saveStatusBtn.dataset.saveStatus = String((step + 1) % 2);
    const stats = getJourneyStats(save);
    const rObj = getWaystonePilgrimRank({ completedChapters: stats.completed, solvedRiddles: stats.riddles, collectedStars: stats.stars, discoveredEndings: save?.discoveredEndings?.length || 0 });
    const waystone = getCheckpointWaystoneInscription(Math.min(5, getUnlockedChapter(save)));
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (waystone || primary) : (primary || waystone);
    if (line) toast(line);
    return;
  }
  const puzzleTypeBtn = event.target.closest('#puzzle-type[data-puzzle-type]');
  if (puzzleTypeBtn) {
    const step = Number(puzzleTypeBtn.dataset.ptypeStep || '0') % 2;
    puzzleTypeBtn.dataset.ptypeStep = String((step + 1) % 2);
    const stats = getJourneyStats(save);
    const rObj = getLanternRiddleSageRank({ solvedRiddles: stats.riddles, unassistedRiddles: stats.unassistedRiddles || 0, completedChapters: stats.completed });
    const sonnet = getSanctuaryDoorKnockerSonnet(puzzleTypeBtn.dataset.puzzleType);
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (sonnet || primary) : (primary || sonnet);
    if (line) {
      if (activePuzzle && !activePuzzle.solved) $('#puzzle-feedback').textContent = line;
      else toast(line);
    }
    return;
  }
  const puzzleSceneBtn = event.target.closest('#puzzle-scene[data-puzzle-scene]');
  if (puzzleSceneBtn) {
    const step = Number(puzzleSceneBtn.dataset.psceneStep || '0') % 2;
    puzzleSceneBtn.dataset.psceneStep = String((step + 1) % 2);
    const stats = getJourneyStats(save);
    const rObj = getRiddlePoetRank(stats.riddles);
    const proverb = getPlatformNewelLanternProverb(puzzleSceneBtn.dataset.puzzleScene);
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || proverb) : (proverb || primary);
    if (line) {
      if (activePuzzle && !activePuzzle.solved) $('#puzzle-feedback').textContent = line;
      else toast(line);
    }
    return;
  }
  const puzzleHeadBtn = event.target.closest('#puzzle-title[data-puzzle-heading]');
  if (puzzleHeadBtn) {
    const step = Number(puzzleHeadBtn.dataset.pheadStep || '0') % 2;
    puzzleHeadBtn.dataset.pheadStep = String((step + 1) % 2);
    const stats = getJourneyStats(save);
    const rObj = getLanternRiddleSageRank({ solvedRiddles: stats.riddles, completedChapters: stats.completed });
    const anthem = getBicentennialDawnAstrolabeAnthem(puzzleHeadBtn.dataset.puzzleHeading);
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || anthem) : (anthem || primary);
    if (line) {
      if (activePuzzle && !activePuzzle.solved) $('#puzzle-feedback').textContent = line;
      else toast(line);
    }
    return;
  }
  const puzzleQuestBtn = event.target.closest('#puzzle-question[data-puzzle-question]');
  if (puzzleQuestBtn) {
    const step = Number(puzzleQuestBtn.dataset.pquestStep || '0') % 2;
    puzzleQuestBtn.dataset.pquestStep = String((step + 1) % 2);
    const stats = getJourneyStats(save);
    const rObj = getRiddlePoetRank(stats.riddles);
    const lyric = getStarfallCascadeAnkletLyric(puzzleQuestBtn.dataset.puzzleQuestion);
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || lyric) : (lyric || primary);
    if (line) {
      if (activePuzzle && !activePuzzle.solved) $('#puzzle-feedback').textContent = line;
      else toast(line);
    }
    return;
  }
  const endingEyebrowBtn = event.target.closest('#ending-eyebrow[data-ending-eyebrow]');
  if (endingEyebrowBtn) {
    const step = Number(endingEyebrowBtn.dataset.endingEyebrow || '0') % 2;
    endingEyebrowBtn.dataset.endingEyebrow = String((step + 1) % 2);
    const rObj = getEndingSkyCuratorRank(save?.discoveredEndings?.length || 0);
    const sonnet = getSanctuaryDoorKnockerSonnet(5);
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || sonnet) : (sonnet || primary);
    if (line) toast(line);
    return;
  }
  const endingHeadBtn = event.target.closest('#ending-title[data-ending-heading]');
  if (endingHeadBtn) {
    const step = Number(endingHeadBtn.dataset.endingHeading || '0') % 2;
    endingHeadBtn.dataset.endingHeading = String((step + 1) % 2);
    const unlockedBonds = getCompanionBonds(save, currentEchoFacts()).filter(b => b.unlocked).length;
    const rObj = getCompanionFellowshipRank(unlockedBonds);
    const vow = getPostmasterBroochFellowshipVow(5);
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || vow) : (vow || primary);
    if (line) toast(line);
    return;
  }
  const endingLastBtn = event.target.closest('#ending-last-line[data-ending-last]');
  if (endingLastBtn) {
    const step = Number(endingLastBtn.dataset.endingLast || '0') % 2;
    endingLastBtn.dataset.endingLast = String((step + 1) % 2);
    const rObj = getCentennialDawnSovereignRank(save);
    const ode = getPanoramicScrollVistaOde(5);
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || ode) : (ode || primary);
    if (line) toast(line);
    return;
  }
  const stageNumBtn = event.target.closest('#stage-chapter-number[data-stage-number]');
  if (stageNumBtn) {
    const step = Number(stageNumBtn.dataset.stageNumber || '0') % 2;
    stageNumBtn.dataset.stageNumber = String((step + 1) % 2);
    const key = currentFestival ? currentFestival.id : currentChapter;
    const lotus = getSoulPulseLotusVerse(key);
    const rObj = getChapterCrownScholarRank(save);
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || lotus) : (lotus || primary);
    if (line) toast(line);
    return;
  }
  const storyChapBtn = event.target.closest('#story-chapter-label[data-story-chapter]');
  if (storyChapBtn) {
    const step = Number(storyChapBtn.dataset.schapStep || '0') % 2;
    storyChapBtn.dataset.schapStep = String((step + 1) % 2);
    const stats = getJourneyStats(save);
    const rObj = getSoulLanternResonanceRank({ completedChapters: stats.completed, memories: stats.memories, solvedRiddles: stats.riddles, stars: stats.stars });
    const lotus = getSoulPulseLotusVerse(storyChapBtn.dataset.storyChapter);
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || lotus) : (lotus || primary);
    if (line) toast(line);
    return;
  }
  const mapCrestBtn = event.target.closest('#map-dialog .map-brand-logo[data-map-crest]');
  if (mapCrestBtn) {
    const step = Number(mapCrestBtn.dataset.mapCrest || '0') % 2;
    mapCrestBtn.dataset.mapCrest = String((step + 1) % 2);
    const rObj = getChapterCrownScholarRank(save);
    const sonnet = getSanctuaryDoorKnockerSonnet(Math.min(5, getUnlockedChapter(save)));
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (sonnet || primary) : (primary || sonnet);
    if (line) toast(line);
    return;
  }
  const mapKickerBtn = event.target.closest('#map-dialog .dialog-eyebrow[data-map-kicker]');
  if (mapKickerBtn) {
    const step = Number(mapKickerBtn.dataset.mapKicker || '0') % 2;
    mapKickerBtn.dataset.mapKicker = String((step + 1) % 2);
    const key = Math.min(5, getUnlockedChapter(save));
    const verse = getCheckpointEavesChimeVerse(key);
    const stats = getJourneyStats(save);
    const rObj = getWaystonePilgrimRank({ completedChapters: stats.completed, solvedRiddles: stats.riddles, collectedStars: stats.stars, discoveredEndings: save?.discoveredEndings?.length || 0 });
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || verse) : (verse || primary);
    if (line) toast(line);
    return;
  }
  const mapHeadBtn = event.target.closest('#map-dialog #map-title[data-map-heading]');
  if (mapHeadBtn) {
    const step = Number(mapHeadBtn.dataset.mapHeading || '0') % 2;
    mapHeadBtn.dataset.mapHeading = String((step + 1) % 2);
    const key = Math.min(5, getUnlockedChapter(save));
    const sonnet = getPostalBalloonTasselSonnet(key);
    const rObj = getChapterCrownScholarRank(save);
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || sonnet) : (sonnet || primary);
    if (line) toast(line);
    return;
  }
  const resStarsBtn = event.target.closest('#result-stars[data-result-stars]');
  if (resStarsBtn) {
    const step = Number(resStarsBtn.dataset.rstarsStep || '0') % 2;
    resStarsBtn.dataset.rstarsStep = String((step + 1) % 2);
    const stats = getJourneyStats(save);
    const rObj = getStarlightCollectorRank(stats.stars, 18);
    const rhyme = getMushroomBounceBowtieRhyme(resStarsBtn.dataset.resultStars);
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (rhyme || primary) : (primary || rhyme);
    if (line) toast(line);
    return;
  }
  const letterFootBtn = event.target.closest('#letter-missing[data-letter-footer]');
  if (letterFootBtn) {
    const step = Number(letterFootBtn.dataset.lfootStep || '0') % 2;
    letterFootBtn.dataset.lfootStep = String((step + 1) % 2);
    const chIdx = Number(letterFootBtn.dataset.letterFooter || '0');
    const rhyme = getMushroomBounceBowtieRhyme(chIdx);
    const veil = getVeilProsceniumMotto(chIdx);
    const line = step === 1 ? (veil || rhyme) : (rhyme || veil);
    if (line) toast(line);
    return;
  }
  const endingCounselBtn = event.target.closest('#ending-dialog .dialog-note[data-ending-counsel]');
  if (endingCounselBtn) {
    const step = Number(endingCounselBtn.dataset.endingCounsel || '0') % 2;
    endingCounselBtn.dataset.endingCounsel = String((step + 1) % 2);
    const stats = getJourneyStats(save);
    const rObj = getRadiantPostmanRank({ completedChapters: stats.completed, stars: stats.stars, solvedRiddles: stats.riddles, outfitCount: 1 });
    const rhyme = getMushroomBounceBowtieRhyme(5);
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (rhyme || primary) : (primary || rhyme);
    if (line) toast(line);
    return;
  }
  const endingProseBtn = event.target.closest('#ending-dialog #ending-text[data-ending-prose]');
  if (endingProseBtn) {
    const step = Number(endingProseBtn.dataset.eproseStep || '0') % 2;
    endingProseBtn.dataset.eproseStep = String((step + 1) % 2);
    const ballad = getZeppelinCorbelBallad(5);
    const rObj = getEndingSkyCuratorRank(save?.discoveredEndings?.length || 1, Object.keys(ENDINGS).length);
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || ballad) : (ballad || primary);
    if (line) toast(line);
    return;
  }
  const resPraiseBtn = event.target.closest('#result-new-stamps[data-result-praise]');
  if (resPraiseBtn) {
    const step = Number(resPraiseBtn.dataset.rpraiseStep || '0') % 2;
    resPraiseBtn.dataset.rpraiseStep = String((step + 1) % 2);
    const key = resPraiseBtn.dataset.resultPraise;
    const rObj = getStampCuratorRank(earnedStampIds(save).length, STAMPS.length);
    const ribbon = /^[0-5]$/.test(String(key)) ? '' : getFestivalGiftRibbonStory(key);
    const primary = ribbon || (rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '');
    const chime = getWindWeathervaneZenithChime(key);
    const line = step === 1 ? (chime || primary) : (primary || chime);
    if (line) toast(line);
    return;
  }
  const postmanChronicle = event.target.closest('#journal-echo-chronicle[data-postman-motto]');
  if (postmanChronicle?.dataset.postmanMotto) {
    const step = Number(postmanChronicle.dataset.mottoStep || '0') % 2;
    postmanChronicle.dataset.mottoStep = String((step + 1) % 2);
    const breeze = getWindCurrentWhisper(Math.min(5, getUnlockedChapter(save)));
    toast(step === 1 && breeze ? breeze : ('✦ ' + postmanChronicle.dataset.postmanMotto));
    return;
  }
  const journalKickerEl = event.target.closest('#journal-dialog > .dialog-eyebrow[data-journal-kicker]');
  if (journalKickerEl) {
    const step = Number(journalKickerEl.dataset.journalKicker || '0') % 2;
    journalKickerEl.dataset.journalKicker = String((step + 1) % 2);
    const stageKey = currentFestival ? currentFestival.id : Math.min(5, save?.lastChapter || 0);
    const ode = getTurntableShowcaseCenturyOde(stageKey);
    const rObj = getCentennialDawnSovereignRank(save);
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || ode) : (ode || primary);
    if (line) toast(line);
    return;
  }
  const journalHeadEl = event.target.closest('#journal-dialog #journal-title[data-journal-heading]');
  if (journalHeadEl) {
    const step = Number(journalHeadEl.dataset.journalHeading || '0') % 2;
    journalHeadEl.dataset.journalHeading = String((step + 1) % 2);
    const stageKey = currentFestival ? currentFestival.id : Math.min(5, save?.lastChapter || 0);
    const canticle = getAuroraVeilEarclipCanticle(stageKey);
    const rObj = getTravelerPostmanRank(save);
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || canticle) : (canticle || primary);
    if (line) toast(line);
    return;
  }
  const profileCardEl = event.target.closest('#journal-dialog .profile-identity[data-profile-card]');
  if (profileCardEl) {
    const step = Number(profileCardEl.dataset.profileCard || '0') % 2;
    profileCardEl.dataset.profileCard = String((step + 1) % 2);
    const stageKey = currentFestival ? currentFestival.id : Math.min(5, save?.lastChapter || 0);
    const satchel = getShiguangSpiritSatchelWhisper(stageKey);
    const seamstress = getWardrobeSeamstressNote(hub?.getOutfit?.() || 'auto');
    const line = step === 1 ? (seamstress || satchel) : (satchel || seamstress);
    if (line) toast(line);
    return;
  }
  const journalStatEl = event.target.closest('#journal-stats [data-journal-stat]');
  if (journalStatEl) {
    const step = Number(journalStatEl.dataset.statStep || '0') % 2;
    journalStatEl.dataset.statStep = String((step + 1) % 2);
    const stats = getJourneyStats(save);
    const kind = journalStatEl.dataset.journalStat;
    const rankObj = kind === 'memories' ? getMemoryArchivistRank(stats.memories)
      : kind === 'riddles' ? getRiddlePoetRank(stats.riddles)
      : kind === 'stars' ? getStarlightCollectorRank(stats.stars)
      : getChapterCrownScholarRank(save);
    const stageKey = currentFestival ? currentFestival.id : Math.min(5, save?.lastChapter || 0);
    const satchel = getShiguangSpiritSatchelWhisper(stageKey);
    const motto = rankObj?.motto ? ('✦ ' + rankObj.rank + ' · ' + rankObj.motto) : '';
    const line = step === 1 ? (satchel || motto) : (motto || satchel);
    if (line) toast(line);
    return;
  }
  const journalSecEl = event.target.closest('#journal-dialog .journal-section-title[data-journal-sec]');
  if (journalSecEl) {
    const secIdx = Math.max(0, Math.min(5, Number(journalSecEl.dataset.journalSec || '0') || 0));
    const step = Number(journalSecEl.dataset.jsecStep || '0') % 2;
    journalSecEl.dataset.jsecStep = String((step + 1) % 2);
    const stats = getJourneyStats(save);
    const unlockedBonds = getCompanionBonds(save, currentEchoFacts()).filter(b => b.unlocked).length;
    const rObj = secIdx === 0 ? getCompanionFellowshipRank(unlockedBonds)
      : secIdx === 1 ? getMemoryArchivistRank(stats.memories)
      : secIdx === 2 ? getRiddlePoetRank(stats.riddles)
      : secIdx === 3 ? getKeepsakeCuratorRank(stats.completed, STORY_ITEMS.length)
      : secIdx === 4 ? getStampCuratorRank(earnedStampIds(save).length, STAMPS.length)
      : getEpistolaryHeartRank(save?.choices || {}, save?.discoveredEndings?.length || 0);
    const benediction = getExitSconceLanternBenediction(secIdx);
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || benediction) : (benediction || primary);
    if (line) toast(line);
    return;
  }
  const lockedBondEl = event.target.closest('#journal-dialog [data-locked-bond]');
  if (lockedBondEl) {
    const chIdx = Math.max(0, Math.min(5, Number(lockedBondEl.dataset.lockedBond || '0') || 0));
    const step = Number(lockedBondEl.dataset.lbondStep || '0') % 2;
    lockedBondEl.dataset.lbondStep = String((step + 1) % 2);
    const canticle = getClepsydraUnderdeckCanticle(currentFestival ? currentFestival.id : chIdx);
    const unlockedBonds = getCompanionBonds(save, currentEchoFacts()).filter(b => b.unlocked).length;
    const rObj = getCompanionFellowshipRank(unlockedBonds);
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || canticle) : (canticle || primary);
    if (line) toast(line);
    return;
  }
  const lockedRiddleEl = event.target.closest('#journal-dialog [data-locked-riddle]');
  if (lockedRiddleEl) {
    const chIdx = Math.max(0, Math.min(5, Number(lockedRiddleEl.dataset.lockedRiddle || '0') || 0));
    const step = Number(lockedRiddleEl.dataset.lriddleStep || '0') % 2;
    lockedRiddleEl.dataset.lriddleStep = String((step + 1) % 2);
    const canticle = getClepsydraUnderdeckCanticle(currentFestival ? currentFestival.id : chIdx);
    const stats = getJourneyStats(save);
    const rObj = getRiddlePoetRank(stats.riddles);
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || canticle) : (canticle || primary);
    if (line) toast(line);
    return;
  }
  const lockedKeepEl = event.target.closest('#journal-dialog [data-locked-keepsake]');
  if (lockedKeepEl) {
    const chIdx = Math.max(0, Math.min(5, Number(lockedKeepEl.dataset.lockedKeepsake || '0') || 0));
    const step = Number(lockedKeepEl.dataset.lkeepStep || '0') % 2;
    lockedKeepEl.dataset.lkeepStep = String((step + 1) % 2);
    const canticle = getClepsydraUnderdeckCanticle(currentFestival ? currentFestival.id : chIdx);
    const stats = getJourneyStats(save);
    const rObj = getKeepsakeCuratorRank(stats.completed, STORY_ITEMS.length);
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || canticle) : (canticle || primary);
    if (line) toast(line);
    return;
  }
  const lockedStampEl = event.target.closest('#journal-dialog [data-locked-stamp]');
  if (lockedStampEl) {
    const chIdx = Math.max(0, Math.min(5, Number(lockedStampEl.dataset.lockedStamp || '0') || 0));
    const step = Number(lockedStampEl.dataset.lstampStep || '0') % 2;
    lockedStampEl.dataset.lstampStep = String((step + 1) % 2);
    const ballad = getSwallowKiteBarretteBallad(currentFestival ? currentFestival.id : chIdx);
    const rObj = getStampCuratorRank(earnedStampIds(save).length, STAMPS.length);
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || ballad) : (ballad || primary);
    if (line) toast(line);
    return;
  }
  const lockedSkyEl = event.target.closest('#journal-dialog [data-locked-sky]');
  if (lockedSkyEl) {
    const chIdx = Math.max(0, Math.min(5, Number(lockedSkyEl.dataset.lockedSky || '5') || 0));
    const step = Number(lockedSkyEl.dataset.lskyStep || '0') % 2;
    lockedSkyEl.dataset.lskyStep = String((step + 1) % 2);
    const ballad = getSwallowKiteBarretteBallad(currentFestival ? currentFestival.id : chIdx);
    const rObj = getEndingSkyCuratorRank(save?.discoveredEndings?.length || 0, Object.keys(ENDINGS).length);
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || ballad) : (ballad || primary);
    if (line) toast(line);
    return;
  }
  const journalEndNoteEl = event.target.closest('#journal-dialog [data-journal-ending-note]');
  if (journalEndNoteEl) {
    const step = Number(journalEndNoteEl.dataset.jenoteStep || '0') % 2;
    journalEndNoteEl.dataset.jenoteStep = String((step + 1) % 2);
    const ballad = getSwallowKiteBarretteBallad(currentFestival ? currentFestival.id : 5);
    const rObj = getEpistolaryHeartRank(save?.choices || {}, save?.discoveredEndings?.length || 0);
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || ballad) : (ballad || primary);
    if (line) toast(line);
    return;
  }
  const pendingChoiceEl = event.target.closest('#journal-dialog [data-pending-choice]');
  if (pendingChoiceEl) {
    const chIdx = Math.max(0, Math.min(5, Number(pendingChoiceEl.dataset.pendingChoice || '0') || 0));
    const step = Number(pendingChoiceEl.dataset.pchoiceStep || '0') % 2;
    pendingChoiceEl.dataset.pchoiceStep = String((step + 1) % 2);
    const chant = getWaterwheelPostcapChant(currentFestival ? currentFestival.id : chIdx);
    const rObj = getEpistolaryHeartRank(save?.choices || {}, save?.discoveredEndings?.length || 0);
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || chant) : (chant || primary);
    if (line) toast(line);
    return;
  }
  const lockedLetterEl = event.target.closest('#journal-dialog [data-locked-letter]');
  if (lockedLetterEl) {
    const chIdx = Math.max(0, Math.min(5, Number(lockedLetterEl.dataset.lockedLetter || '0') || 0));
    const step = Number(lockedLetterEl.dataset.lletterStep || '0') % 2;
    lockedLetterEl.dataset.lletterStep = String((step + 1) % 2);
    const song = getSwanGliderCuffSong(currentFestival ? currentFestival.id : chIdx);
    const stats = getJourneyStats(save);
    const rObj = getMemoryArchivistRank(stats.memories);
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || song) : (song || primary);
    if (line) toast(line);
    return;
  }
  const lockedChapEl = event.target.closest('#map-dialog [data-locked-chapter]');
  if (lockedChapEl) {
    const chIdx = Math.max(0, Math.min(5, Number(lockedChapEl.dataset.lockedChapter || '0') || 0));
    const step = Number(lockedChapEl.dataset.lchapStep || '0') % 2;
    lockedChapEl.dataset.lchapStep = String((step + 1) % 2);
    const canticle = getMusicboxGazeboCanticle(chIdx);
    const rObj = getChapterCrownScholarRank(save);
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = canticle || primary;
    const required = CHAPTERS[chIdx - 1]?.title;
    toast(step === 0 && required ? '先完成「' + required + '」即可解锁' : (line || '完成上一章后解锁'));
    return;
  }
  const lockedReplyBtn = event.target.closest('#journal-dialog [data-locked-reply]');
  if (lockedReplyBtn) {
    const chIdx = Math.max(0, Math.min(5, Number(lockedReplyBtn.dataset.lockedReply || '0') || 0));
    const step = Number(lockedReplyBtn.dataset.lreplyStep || '0') % 2;
    lockedReplyBtn.dataset.lreplyStep = String((step + 1) % 2);
    const ode = getPosthousePagodaSwivelOde(currentFestival ? currentFestival.id : chIdx);
    const rObj = getEpistolaryHeartRank(save?.choices || {}, save?.discoveredEndings?.length || 0);
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || ode) : (ode || primary);
    if (line) toast(line);
    return;
  }
  const puzzleSpeakerEl = event.target.closest('#puzzle-portrait[data-puzzle-speaker]');
  if (puzzleSpeakerEl) {
    const step = Number(puzzleSpeakerEl.dataset.puzzleStep || '0') % 2;
    puzzleSpeakerEl.dataset.puzzleStep = String((step + 1) % 2);
    const primary = getPuzzleSpeakerTouchWhisper(puzzleSpeakerEl.dataset.puzzleSpeaker, puzzleSpeakerEl.dataset.speakerName);
    const breeze = getWindCurrentWhisper(activePuzzle?.festivalId || currentChapter);
    const whisper = step === 1 ? (breeze || primary) : (primary || breeze);
    if (whisper) {
      if (activePuzzle && !activePuzzle.solved) $('#puzzle-feedback').textContent = whisper;
      else toast(whisper);
    }
    return;
  }
  const storySpeakerEl = event.target.closest('#story-dialog .story-portrait-wrap[data-story-speaker]');
  if (storySpeakerEl) {
    const spk = storySpeakerEl.dataset.storySpeaker;
    const festId = storySpeakerEl.dataset.storyFestival || null;
    const step = Number(storySpeakerEl.dataset.speakerStep || '0') % 2;
    storySpeakerEl.dataset.speakerStep = String((step + 1) % 2);
    const primary = getStorySpeakerPortraitWhisper(spk, festId);
    const attire = festId && spk === 'festival' ? getFestivalHostAttireNote(festId) : getTravelerAttireStory(spk);
    const whisper = step === 1 ? (attire || primary) : (primary || attire);
    if (whisper) toast(whisper);
    return;
  }
  const pauseHeadEl = event.target.closest('#pause-dialog #pause-title[data-pause-heading]');
  if (pauseHeadEl) {
    const step = Number(pauseHeadEl.dataset.pauseHeading || '0') % 2;
    pauseHeadEl.dataset.pauseHeading = String((step + 1) % 2);
    const stageKey = currentFestival ? currentFestival.id : currentChapter;
    const chant = getTravelerSternLanternChant(stageKey);
    const stats = getJourneyStats(save);
    const rObj = getWaystonePilgrimRank({ completedChapters: stats.completed, solvedRiddles: stats.riddles, collectedStars: stats.stars, discoveredEndings: save?.discoveredEndings?.length || 0 });
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || chant) : (chant || primary);
    if (line) $('#pause-detail').textContent = line;
    return;
  }
  const pauseMoonEl = event.target.closest('#pause-dialog .pause-symbol[data-pause-moon]');
  if (pauseMoonEl) {
    const step = Number(pauseMoonEl.dataset.pauseMoon || '0') % 3;
    pauseMoonEl.dataset.pauseMoon = String((step + 1) % 3);
    const counsel = getHazardCompassCounsel(currentFestival ? currentFestival.id : currentChapter);
    const line = step === 2
      ? counsel
      : currentFestival
        ? (step === 0 ? getFestivalGiftRibbonStory(currentFestival.id) : getPauseCompanionshipWhisper(currentChapter, currentFestival))
        : (step === 0 ? getCompanionCatPostbagNote(currentChapter) : getCheckpointWaystoneInscription(currentChapter));
    if (line) $('#pause-detail').textContent = line;
    return;
  }
  const pauseDetailBtn = event.target.closest('#pause-dialog #pause-detail[data-pause-detail]');
  if (pauseDetailBtn) {
    const step = Number(pauseDetailBtn.dataset.pauseDetail || '0') % 2;
    pauseDetailBtn.dataset.pauseDetail = String((step + 1) % 2);
    const stageKey = currentFestival ? currentFestival.id : currentChapter;
    const ode = getFloatingIsletWristwatchOde(stageKey);
    const stats = getJourneyStats(save);
    const rObj = getReunionTeaHostRank({ completedChapters: stats.completed, memories: stats.memories, solvedRiddles: stats.riddles });
    const primary = rObj?.motto ? ('✦ ' + rObj.rank + ' · ' + rObj.motto) : '';
    const line = step === 1 ? (primary || ode) : (ode || primary);
    if (line) {
      pauseDetailBtn.textContent = line;
      toast(line);
    }
    return;
  }
  const chapter = event.target.closest('[data-chapter]');
  if (chapter && !chapter.disabled) { beginChapter(Number(chapter.dataset.chapter)); return; }
  const close = event.target.closest('[data-close]');
  if (close) {
    if (close.dataset.close === 'letter-dialog') openJournal();
    else document.getElementById(close.dataset.close)?.close();
    return;
  }
  const letter = event.target.closest('[data-letter]');
  if (letter && !letter.disabled) { openLetter(Number(letter.dataset.letter)); return; }
  const reply = event.target.closest('[data-reply]');
  if (reply && !reply.disabled) { openChoice(reply.dataset.reply, openJournal); return; }
  const choice = event.target.closest('[data-choice]');
  if (choice) { resolveChoice(choice.dataset.choice); return; }
  const answer = event.target.closest('[data-answer]');
  if (answer && !answer.disabled) { answerPuzzle(Number(answer.dataset.answer)); return; }
  if (event.target.closest('#journal-ending-open')) showEnding();
});

$('#stage-story').addEventListener('click', () => {
  openStory(currentFestival?.intro || chapterStory(currentChapter, 'intro'), currentChapter, resumeAfterOverlay, '返回游戏');
});
$('#stage-season').addEventListener('click', () => openFestivalHub());
$('#stage-pouch').addEventListener('click', () => {
  if (!gameplayAvailable()) return;
  openFestivalHub('rewards');
  const pouch = $('#hub-rewards [data-pouch-head]');
  pouch?.focus({preventScroll: true});
  pouch?.scrollIntoView({block: 'center', behavior: 'instant'});
});
$('#stage-back-story').addEventListener('click', () => launchChapter(Math.min(save.lastChapter, getUnlockedChapter(save))));
$('#journal-festivals').addEventListener('click', () => openFestivalHub('collection'));
$('#journal-capbook').addEventListener('click', openCapBook);
$('#journal-dialog')?.addEventListener('keydown', event => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  if (event.target instanceof Element && event.target.closest('button:not([data-locked-reply])')) return;
  const card = event.target instanceof Element && event.target.closest('[data-keepsake]:not(.locked),[data-bond-id]:not(.locked),[data-stamp-id].earned,[data-riddle-id].solved,[data-ending-sky].discovered,[data-choice-card],[data-postman-motto],[data-profile-card],[data-journal-stat],[data-journal-kicker],[data-journal-sec],#journal-title[data-journal-heading],[data-locked-bond],[data-locked-riddle],[data-locked-keepsake],[data-locked-stamp],[data-locked-sky],[data-journal-ending-note],[data-pending-choice],[data-locked-letter],[data-locked-reply]');
  if (!card) return;
  event.preventDefault();
  card.click();
});
$('#map-dialog')?.addEventListener('keydown', event => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  const echoEl = event.target instanceof Element && event.target.closest('#map-story-echo[data-map-broadcast],#journey-progress-label[data-map-progress],#dream-save-status[data-save-status],.map-brand-logo[data-map-crest],.dialog-eyebrow[data-map-kicker],#map-title[data-map-heading]');
  if (!echoEl) return;
  event.preventDefault();
  echoEl.click();
});
$('#map-continue').addEventListener('click', continueFromMap);
$$('dialog').forEach(dialog => dialog.addEventListener('close', () => {
  queueMicrotask(() => {
    if (dialog.id === 'map-dialog' && !document.querySelector('dialog[open]') && (!game || settled)) continueFromMap();
    else if (dialog.id === 'preferences-dialog' && !game && !document.querySelector('dialog[open]')) launchChapter(Math.min(save.lastChapter, getUnlockedChapter(save)));
    else resumeAfterOverlay();
  });
}));
$('#story-next').addEventListener('click', advanceStory);
$('#story-skip').addEventListener('click', finishStory);
$('#story-dialog').addEventListener('cancel', event => { event.preventDefault(); finishStory(); });
$('#story-dialog').addEventListener('keydown', event => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  const wrap = event.target instanceof Element && event.target.closest('.story-portrait-wrap[data-story-speaker],.story-little-star[data-story-star],#story-page[data-story-page],#story-chapter-label[data-story-chapter],#story-dialog-title[data-story-heading],#story-speaker-role[data-story-role],#story-dialog-text[data-story-line]');
  if (!wrap) return;
  event.preventDefault();
  wrap.click();
});
$('#guide-dialog')?.addEventListener('keydown', event => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  if (event.target instanceof Element && event.target.closest('button')) return;
  const card = event.target instanceof Element && event.target.closest('[data-guide-step],[data-guide-kicker],#guide-title[data-guide-heading],[data-guide-control]');
  if (!card) return;
  event.preventDefault();
  card.click();
});
$('#puzzle-hint').addEventListener('click', revealHint);
$('#puzzle-return').addEventListener('click', () => leavePuzzle(false));
$('#puzzle-continue').addEventListener('click', () => leavePuzzle(true));
$('#puzzle-dialog').addEventListener('cancel', event => { event.preventDefault(); leavePuzzle(activePuzzle?.solved === true); });
$('#puzzle-dialog').addEventListener('keydown', event => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  const speakerEl = event.target instanceof Element && event.target.closest('#puzzle-portrait[data-puzzle-speaker],#puzzle-count[data-puzzle-badge],#puzzle-type[data-puzzle-type],#puzzle-scene[data-puzzle-scene],#puzzle-title[data-puzzle-heading],#puzzle-question[data-puzzle-question],#puzzle-explanation[data-puzzle-explanation],[data-puzzle-hint-line]');
  if (!speakerEl) return;
  event.preventDefault();
  speakerEl.click();
});
$('#stage-resume').addEventListener('click', resumeGame);
$('#stage-restart').addEventListener('click', restartChapter);
$('#stage-home').addEventListener('click', () => returnLobby());
$('#pause-dialog').addEventListener('cancel', event => { event.preventDefault(); resumeGame(); });
$('#pause-dialog').addEventListener('keydown', event => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  const moonEl = event.target instanceof Element && event.target.closest('.pause-symbol[data-pause-moon],#pause-title[data-pause-heading],#pause-detail[data-pause-detail]');
  if (!moonEl) return;
  event.preventDefault();
  moonEl.click();
});
$('#result-story').addEventListener('click', readChapterOutro);
$('#result-map').addEventListener('click', () => {
  if (lastResult?.festivalId) launchChapter(Math.min(save.lastChapter, getUnlockedChapter(save)));
  else if (lastResult?.chapterIndex === 5) showEnding();
  else returnLobby();
});
$('#result-dialog').addEventListener('cancel', event => { event.preventDefault(); returnLobby(); });
$('#result-dialog').addEventListener('keydown', event => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  const targetEl = event.target instanceof Element && event.target.closest('#result-keepsake[data-keepsake-reply],.result-stamp[data-result-stamp],[data-result-stat],#result-kicker[data-result-kicker],#result-stars[data-result-stars],#result-new-stamps[data-result-praise],#result-title[data-result-heading],#result-message[data-result-summary]');
  if (!targetEl) return;
  if (targetEl.id === 'result-keepsake' && !targetEl.dataset.keepsakeReply) return;
  event.preventDefault();
  targetEl.click();
});
$('#choice-dialog').addEventListener('cancel', event => { event.preventDefault(); returnLobby(); });
$('#choice-dialog').addEventListener('keydown', event => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  if (event.target instanceof Element && event.target.closest('button')) return;
  const counsel = event.target instanceof Element && event.target.closest('.dialog-note[data-choice-counsel],.dialog-eyebrow[data-choice-kicker],#choice-title[data-choice-heading],#choice-lead[data-choice-lead]');
  if (!counsel) return;
  event.preventDefault();
  counsel.click();
});
$('#preferences-dialog')?.addEventListener('keydown', event => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  const archivist = event.target instanceof Element && event.target.closest('[data-save-archivist],[data-pref-kicker],[data-save-box-desc],[data-pref-eyebrow]');
  if (!archivist) return;
  event.preventDefault();
  archivist.click();
});
$('#ending-home').addEventListener('click', () => returnLobby());
$('#ending-dialog').addEventListener('cancel', event => { event.preventDefault(); returnLobby(); });
$('#ending-dialog').addEventListener('keydown', event => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  const targetEl = event.target instanceof Element && event.target.closest('[data-ending-badge],[data-ending-hotspot],#ending-collection[data-ending-collection],#ending-eyebrow[data-ending-eyebrow],.dialog-note[data-ending-counsel],#ending-title[data-ending-heading],#ending-last-line[data-ending-last],#ending-text[data-ending-prose]');
  if (!targetEl) return;
  event.preventDefault();
  if (typeof targetEl.click === 'function') targetEl.click();
  else targetEl.dispatchEvent(new MouseEvent('click', { bubbles: true }));
});
$('#letter-back').addEventListener('click', openJournal);
$('#letter-dialog').addEventListener('cancel', event => { event.preventDefault(); openJournal(); });
$('#letter-dialog').addEventListener('keydown', event => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  const fragmentEl = event.target instanceof Element && event.target.closest('[data-letter-fragment],#letter-postman-note[data-postman-note],#letter-chapter[data-letter-chapter],#letter-missing[data-letter-footer],#letter-title[data-letter-heading]');
  if (!fragmentEl) return;
  event.preventDefault();
  fragmentEl.click();
});

// A held movement touch may end after a result dialog appears. Keep its
// original UI boundary until click; clearing gameplay input is independent.
document.addEventListener('pointerdown', event => {
  modalInput.pointerDown(event, event.target?.closest?.('dialog[open]') || null);
}, true);
document.addEventListener('pointerup', event => modalInput.pointerUp(event), true);
document.addEventListener('pointercancel', event => modalInput.pointerCancel(event), true);
document.addEventListener('click', event => {
  const dialog = event.target?.closest?.('dialog[open]') || null;
  if (modalInput.allowClick(event, dialog)) return;
  event.preventDefault();
  event.stopImmediatePropagation();
}, true);

$('#stage-toggle').addEventListener('click', () => { if (gameplayAvailable()) { pulseStageAction('cap'); toggleStageForm(); $('#dream-canvas').focus({ preventScroll: true }); } });
$('#stage-jump').addEventListener('click', () => {
  if (!gameplayAvailable()) return;
  pulseStageAction(currentHud?.form === 'soul' ? 'interact' : 'jump');
  game.jump();
  if (!activePuzzle && !pendingTalk) $('#dream-canvas').focus({ preventScroll: true });
});
$('#stage-interact').addEventListener('click', () => { if (gameplayAvailable()) { pulseStageAction('interact'); game.interact(); if (!activePuzzle && !pendingTalk) $('#dream-canvas').focus({ preventScroll: true }); } });
$('#dream-stage').addEventListener('pointerdown', event => {
  if (event.pointerType === 'touch' || event.target.closest('.stage-actions, .stage-touch-move')) setControlSource('buttons');
});

const pad = $('#stage-touch-move');
pad.addEventListener('pointerdown', event => {
  if (!gameplayAvailable() || event.button !== 0) return;
  const button = event.target.closest('[data-direction]');
  const rect = pad.getBoundingClientRect();
  const start = button?.dataset.direction;
  const axes = start ? [start] : padDirections(rect, event.clientX, event.clientY);
  if (!axes.length) return;
  event.preventDefault();
  (button || pad).setPointerCapture(event.pointerId);
  padGestures.set(event.pointerId, { rect, x: event.clientX, y: event.clientY, start });
  directionInput.pressPointer(event.pointerId, axes[0]);
  if (axes.length > 1) directionInput.movePointer(event.pointerId, axes);
});
pad.addEventListener('pointermove', event => {
  const gesture = padGestures.get(event.pointerId);
  if (!gesture) return;
  if (!gesture.moved && Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) < 7) return;
  gesture.moved = true;
  directionInput.movePointer(event.pointerId, padDirections(gesture.rect, event.clientX, event.clientY, gesture.start));
});
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  pad.addEventListener(type, event => {
    padGestures.delete(event.pointerId);
    directionInput.releasePointer(event.pointerId);
  });
}
$$('[data-direction]').forEach(button => {
  button.addEventListener('click', event => {
    if (event.detail === 0 && !event.pointerType) setControlSource('buttons');
    directionInput.activate(button.dataset.direction, event);
  });
});

document.addEventListener('keydown', event => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.code === 'Escape' && gameplayAvailable()) { event.preventDefault(); resetInput(); game.pause('manual'); return; }
  if (!gameplayAvailable()) return;
  if ((event.key === 'Enter' || event.key === ' ') && event.target instanceof Element && (['stage-chapter-number', 'stage-chapter-title', 'stage-cap-activity', 'stage-cap-status', 'stage-lost-case', 'stage-form-name', 'stage-time', 'cap-bubble-portrait'].includes(event.target.id) || event.target.dataset?.stageNumber !== undefined || event.target.dataset?.stageSealsPill !== undefined || event.target.dataset?.stageMemoriesPill !== undefined || event.target.dataset?.stageFormPill !== undefined || event.target.dataset?.stageTimePill !== undefined || event.target.dataset?.capBubbleAvatar !== undefined || event.target.dataset?.evidenceHead !== undefined)) {
    event.preventDefault();
    event.target.click();
    return;
  }
  setControlSource('keyboard');
  if (event.target instanceof Element && event.target.closest('button,[role="button"],a,input,select,textarea,[contenteditable]')) return;
  if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'].includes(event.code)) {
    event.preventDefault();
    heldKeys.add(event.code);
    if ((event.code === 'KeyW' || event.code === 'ArrowUp') && currentHud?.form === 'body' && !event.repeat) { pulseStageAction('jump'); game.jump(); }
    syncInput();
  }
  if (event.code === 'Space') { event.preventDefault(); if (!event.repeat) { pulseStageAction(currentHud?.form === 'soul' ? 'interact' : 'jump'); game.jump(); } }
  if (event.code === 'KeyE') { event.preventDefault(); if (!event.repeat) { pulseStageAction('cap'); toggleStageForm(); } }
  if (event.code === 'KeyQ') { event.preventDefault(); if (!event.repeat) { pulseStageAction('interact'); game.interact(); } }
  if (!event.repeat && ['Digit1', 'Digit2', 'Digit3'].includes(event.code)) {
    const targetItem = REWARD_ITEMS[Number(event.code.slice(-1)) - 1];
    if (targetItem) { event.preventDefault(); triggerDreamQuickItem(targetItem.id); }
  }
});
document.addEventListener('keyup', event => { if (heldKeys.delete(event.code)) syncInput(); });
window.addEventListener('blur', () => { resetInput(); modalInput.reset(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { resetInput(); modalInput.reset(); } else resumeAfterOverlay(); });

$('#dream-pref-3d')?.addEventListener('change', event => {
  stereo3DEnabled = Boolean(event.target.checked);
  try { localStorage.setItem(STEREO_3D_KEY, stereo3DEnabled ? '1' : '0'); } catch { /* Optional visual preference */ }
  renderSettings();
});
$('#dream-pref-sound').addEventListener('change', event => { save.settings.sound = event.target.checked; persist(); renderSettings(); });
$('#dream-pref-motion').addEventListener('change', event => { save.settings.reducedMotion = event.target.checked; persist(); renderSettings(); });
$('#dream-export').addEventListener('click', () => {
  lostSave = mergeLostSaves(lostSave, loadLostSave());
  const backup = { type: 'tougaigu-journey', version: 2, story: validateDreamSave(save), ...hub.exportState(), capbook: capBook.exportState(), capactivities: validateCapActivitySave(capActivitySave), lostcases: validateLostSave(lostSave) };
  const url = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'tougaigu-journey-save-' + new Date().toISOString().slice(0, 10) + '.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  $('#dream-save-message').textContent = '故事、脑洞画册、借景路线、失物回执、节日收藏和时光奖励已一起备份。';
});
$('#dream-import').addEventListener('change', async event => {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    if (file.size > 262144) throw new Error('这份存档太大，请选择本游戏导出的旅途存档。');
    const parsed = JSON.parse(await file.text());
    const journey = parsed?.type === 'tougaigu-journey' && parsed.version === 2;
    const story = journey ? parsed.story : parsed;
    if (!story || typeof story !== 'object' || Array.isArray(story) || story.version !== 1 || !Array.isArray(story.chapters)) throw new Error('这不是可识别的旅途存档。原版生存存档请在原版导入。');
    const imported = validateDreamSave(story);
    const stats = getJourneyStats(imported);
    if (!window.confirm('导入会替换当前故事进度：已完成 ' + stats.completed + ' 章，收集 ' + stats.memories + ' 片记忆。' + (journey ? '文件中的脑洞画册、借景路线、失物回执、节日收藏和时光奖励也会一并载入。' : '') + '原版生存成长不受影响。确定导入吗？')) return;
    const importedLost = journey && parsed.lostcases ? replaceLostSave(parsed.lostcases, lostSave, loadLostSave()) : null;
    stopGame();
    save = imported;
    let activityStored = true, lostStored = true;
    if (journey) {
      hub.importState(parsed);
      capBook.importState(parsed.capbook);
      if (parsed.capactivities) {
        capActivitySave = replaceCapActivitySave(parsed.capactivities, capActivitySave, loadCapActivitySave());
        activityStored = persistCapActivitySave(capActivitySave);
        capActivityStorageWarned = !activityStored;
        capBook.refreshActivities();
        updateCapSummary();
      }
      if (importedLost) {
        lostSave = importedLost;
        lostStored = persistLostSave(lostSave);
        lostStorageWarned = !lostStored;
        capBook.refreshActivities();
        updateCapSummary();
      }
    }
    const okay = persist() && activityStored && lostStored;
    settled = true;
    renderLobby();
    $('#dream-save-message').textContent = okay ? '故事接好了。欢迎回来，邮差。' : '故事已载入，但浏览器暂时无法保存，请保留备份。';
  } catch (error) {
    $('#dream-save-message').textContent = error instanceof SyntaxError ? '这份文件没有读懂，请选择导出的 JSON 故事存档。' : error.message;
  } finally { event.target.value = ''; }
});

// 系统减动随时生效，解除后恢复玩家自己的选择，不把系统状态写进存档。
motionMedia.addEventListener('change', () => {
  renderSettings();
  $('#ending-dialog').dataset.reducedMotion = String(reduceMotion());
});
shell = mountGameShell({
  gameId: 'dream',
  onAction: handleShellAction,
  onOverlayChange(open) { shellOverlayOpen = open; if (open) pauseForOverlay(); else queueMicrotask(resumeAfterOverlay); },
});
hub = createFestivalHub({
  allow3D: () => stereo3DEnabled,
  gameId: 'dream',
  onOpen: openDialog,
  onClose: resumeAfterOverlay,
  onLaunch: launchFestival,
  onOutfit(id) { game?.setOutfit(id); updateSeasonLabel(); },
  onSeason(season) { game?.setSeason(season); updateSeasonLabel(); },
  onUseItem(id) { return Boolean(game && !settled && !activePuzzle && !pendingTalk && game.useItem(id)); },
  onSummary(summary) { hubSummary = summary; updateSeasonLabel(); },
  onNotice: toast,
  onOpenShop(tab = 'items') { openDreamCommerceStore(tab); },
});
hub.summary();
updateShell();
capBook = createCapBook({
  allow3D: () => stereo3DEnabled,
  onOpen: openDialog,
  onClose: resumeAfterOverlay,
  getStoryState: () => ({
    letterChoice: save.choices?.letter,
    clockChoice: save.choices?.clock,
    postCompleted: Boolean(save.chapters?.[5]?.completed),
  }),
  onReadLetter(scene) {
    if (!scene) return;
    const festival = getFestival(scene.festivalId);
    const index = festival ? currentChapter : scene.chapterIndex;
    openStory(festival?.intro || chapterStory(index, 'intro'), index, () => capBook.open(scene.id), '收回脑洞画册', festival || null);
  },
  getActivityRecord: id => getCapActivityRecord(capActivitySave, id),
  getActivityStats: () => getCapActivityStats(capActivitySave),
  getLostRecord: id => getLostRecord(lostSave, id),
  getLostStats: () => getLostStats(lostSave),
  onPlayLost(scene) {
    if (!scene) return;
    capActivitySave = mergeCapActivitySaves(capActivitySave, loadCapActivitySave());
    lostSave = mergeLostSaves(lostSave, loadLostSave());
    const festival = getFestival(scene.festivalId);
    const same = festival ? currentFestival?.id === festival.id : !currentFestival && currentChapter === scene.chapterIndex;
    if (same && game && !settled) {
      const activityRecord = getCapActivityRecord(capActivitySave, scene.id);
      if (!game.getSnapshot().lostCase && activityRecord.completedVariants.includes(0)) {
        game.setCapActivityRecord(activityRecord, capActivityRevision(capActivitySave));
      }
      syncLostInstance();
      $('#cap-book-dialog').close();
    } else if (festival) launchFestival(festival.id);
    else if (scene.chapterIndex <= getUnlockedChapter(save)) launchChapter(scene.chapterIndex);
    else return;
    guideFromBook('lost');
  },
  onPlayActivity(scene) {
    const festival = getFestival(scene.festivalId);
    const same = festival ? currentFestival?.id === festival.id : !currentFestival && currentChapter === scene.chapterIndex;
    if (same && game && !settled) {
      $('#cap-book-dialog').close();
    } else if (festival) launchFestival(festival.id);
    else if (scene.chapterIndex <= getUnlockedChapter(save)) launchChapter(scene.chapterIndex);
    else return;
    guideFromBook('borrow');
  },
  onSummary: updateCapSummary,
  onNotice: toast,
});
capBook.summary();
window.addEventListener('storage', event => {
  if (event.key === LOST_SAVE_KEY) {
    const previousRevision = lostRevision(lostSave), stored = loadLostSave();
    let incoming;
    try { incoming = event.newValue ? validateLostSave(JSON.parse(event.newValue)) : null; } catch { incoming = null; }
    lostSave = mergeLostSaves(mergeLostSaves(lostSave, incoming), stored);
    if (JSON.stringify(lostSave) !== JSON.stringify(stored)) storeLostProgress();
    if (lostRevision(lostSave) !== previousRevision && game) syncLostInstance();
    capBook.refreshActivities();
    updateCapSummary();
    return;
  }
  if (event.key !== CAP_ACTIVITY_SAVE_KEY) return;
  const previousRevision = capActivityRevision(capActivitySave), stored = loadCapActivitySave();
  let incoming;
  try { incoming = event.newValue ? validateCapActivitySave(JSON.parse(event.newValue)) : null; } catch { incoming = null; }
  capActivitySave = mergeCapActivitySaves(mergeCapActivitySaves(capActivitySave, incoming), stored);
  if (JSON.stringify(capActivitySave) !== JSON.stringify(stored)) persistCapActivitySave(capActivitySave);
  if (capActivityRevision(capActivitySave) !== previousRevision && game) {
    const scene = getCapScene({ chapterIndex: currentChapter, festivalId: currentFestival?.id });
    game.setCapActivityRecord(getCapActivityRecord(capActivitySave, scene.id), capActivityRevision(capActivitySave));
  }
  capBook.refreshActivities();
  updateCapSummary();
});
renderLobby();
const requestedFestival = getFestival(new URLSearchParams(location.search).get('festival'));
if (requestedFestival) launchFestival(requestedFestival.id);
else launchChapter(Math.min(save.lastChapter, getUnlockedChapter(save)));
window.addEventListener('pagehide', event => { hub.flush(); if (!event.persisted) { hideCapBubble(); capBook.destroy(); commerceStore?.destroy(); hub.destroy(); game?.destroy(); } });
