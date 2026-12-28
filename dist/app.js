import { BESTIARY_GROUPS, createPortraitLoop, previewPose } from './portrait-showcase.js';
import { WALLET_MUTATION_LOCK } from './paid-delivery.js';
import { ArenaGame, drawCastOrbit2D, drawSkull, renderEnemyPortrait2D } from './engine.js';
import { mountGameShell } from './game-shell.js';
import { createRewardTracker, getRewardOverview } from './play-rewards.js';
import { SURVIVOR_TACTICAL_ITEMS, loadCommerceSave, persistCommerceSave, consumeTacticalItem, getStarPassStatus, getStorePromoBadge } from './commerce.js';
import { getFestival, getActiveFestivals } from './dream-festivals.js';
import {
  fetchAccountSession,
  registerAccount,
  loginAccount,
  logoutAccount,
  syncCloudSave,
  submitCloudRun,
  fetchMyCloudRuns,
  fetchLeaderboard,
} from './account-client.js';
import {
  CHARACTERS,
  UPGRADES,
  SYNERGIES,
  META_UPGRADES,
  ACHIEVEMENTS,
  ENEMIES,
  HERO_QUOTES,
  HERO_AFFINITIES,
  ASTRAL_WONDERS_LORE,
  WORLD_EVENTS_LORE,
  EVOLUTION_EPIGRAPHS,
  AUTO_UPGRADE_PRESETS,
  ASTRAL_COMBO_TIERS,
  ASTRAL_COVENANT_TRIALS,
  ASTRAL_DASH_WAKES,
  ASTRAL_EXPEDITION_MILESTONES,
  ASTRAL_FAMILIAR_SPIRITS,
  ASTRAL_FIELD_RELICS,
  ASTRAL_PANTHEON_APEX,
  ASTRAL_RELIC_RESONANCES,
  ASTRAL_SHRINE_BLESSINGS,
  ASTRAL_SHRINE_TRINITY,
  BIOME_GUARDIAN_TURRETS,
  BIOME_MONSTER_PROFILES,
  BIOME_SCENIC_WONDERS,
  BOSS_ELEMENTAL_WARDS,
  CHAMPION_GRAND_REGALIA,
  CHAMPION_TROPHY_SIGILS,
  CHAPTER_CELESTIAL_PHENOMENA,
  ELEMENTAL_CHAMPION_AFFIXES,
  ELEMENTAL_GRAND_CONVERGENCE,
  ELEMENTAL_RESONANCE_NEXUSES,
  ELEMENTAL_SYMPHONY_REACTIONS,
  FAMILIAR_UNISON_ULTIMATES,
  HYPER_WEAPON_DUETS,
  INFINITE_BOSS_LINEAGES,
  HERO_SKILL_AWAKENINGS,
  QUAD_HYPER_APOTHEOSIS,
  getEnemyElementProfile,
  getInfiniteBossProfile,
  ENEMY_LORE,
  getEnemyCounterTactic,
  getEnemyDawnOriginStory,
  getEnemyStarTrophyNote,
  getEnemyPeaceEpilogue,
  getBestiaryPedestalNote,
  getHeroArsenalProfile,
  getHeroDashWake,
  getHeroElementProfile,
  getHeroFamiliarSpirit,
  getHeroSkillAwakening,
  sanitizeAutoUpgrade,
  pickAutoUpgradeChoice,
  mergeSaves,
  getCareerStarfarerRank,
  getRunRankTitle,
  getUpgradeSynergyHint,
  getDailyAlmanac,
  getUnlockedChronicles,
  SAVE_KEY,
  loadSave,
  persistSave,
  metaCost,
  buyMeta,
  unlockCharacter,
  recordRun,
  getDailyKey,
  getDailySeed,
  exportSave,
  importSave,
} from './content.js';

/** 查询单个匹配 DOM 节点；未命中时返回 null。 */
const $ = (selector) => document.querySelector(selector);
/** 查询全部匹配 DOM 节点并转为数组。 */
const $$ = (selector) => [...document.querySelectorAll(selector)];
/** 转义任意文本中的 HTML 特殊字符，防止动态模板注入。 */
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/** 生成内联 SVG Sprite 引用片段。 */
const icon = (name, className = '') => `<svg class="${className}" aria-hidden="true"><use href="#i-${name}"/></svg>`;

const symbols = {
  bone: '✦', bolt: 'ϟ', wind: '↗', heart: '♥', sprout: '♧', magnet: '∩',
  arrows: '⋔', arrow: '➶', spark: '✧', orbit: '◉', lightning: 'ϟ', burst: '✹',
  snow: '❖', drop: '♦', shield: '⬡', clover: '♧', target: '◎', expand: '↔',
  flag: '⚑', moon: '☾', crown: '♛', clock: '◷', sun: '☀', group: '♧',
};

const RELIC_ICON_MAP = {
  star_blade: 'sword-relic',
  chrono_hourglass: 'hourglass-relic',
  aurora_plume: 'plume-relic',
  nova_chalice: 'chalice-relic',
  thunder_drum: 'drum-relic',
  dragon_seal: 'dragon-relic',
};

const modes = {
  standard: { name: '星海突围', description: '击败第三位首领，赢取破晓勋章。' },
  endless: { name: '无尽星潮', description: '怪潮快 20%，挑战生存纪录，不计胜场。' },
  daily: { name: '每日试炼', description: '固定小骨，工坊、月卡与道具停用。' },
};

let save = loadSave();
save.settings.autoUpgrade = sanitizeAutoUpgrade(save.settings.autoUpgrade);
let mode = 'standard';
let trialHeroId = save.unlockedCharacters.length <= 1 ? 'xiyin' : '';
let game = null;

/** 解析当前模式下的实际出战或预览角色 ID（每日试炼固定小骨，常规与无尽模式支持高阶角色免费试玩）。 */
function resolveActiveHeroId() {
  if (mode === 'daily') return 'bone';
  if (trialHeroId && CHARACTERS.some((c) => c.id === trialHeroId)) return trialHeroId;
  return save.selectedCharacter;
}
let currentPage = 'home';
let activeRun = null;
let currentHud = null;
let choices = [];
let lastUpgradeKey = '';
let toastTimer;
let announcementTimer;
let storyBannerTimer;
let finished = false;
let warnedStorage = false;
let menuLease = null;
let shellOverlayOpen = false;
let shellExpanded = false;
let hudDrawerExpanded = false;
let castSpace = null;
let currentShrinePills = [];
const renderedShrinePills = new WeakMap();
let shell = null;
let festivalHub = null;
let festivalHubPromise = null;
let commerceStore = null;
let commerceStorePromise = null;
const liteRewardTracker = createRewardTracker({ gameId: 'survivor' });
let liteRewardLastCheck = 0;
const menuDialogIds = ['prep-dialog', 'help-dialog', 'settings-dialog', 'auto-upgrade-dialog', 'account-dialog', 'festival-hub', 'commerce-dialog'];
const STEREO_3D_KEY = 'tougaigu-stereo-3d-v1';
let stereo3DEnabled = (() => {
  try { return localStorage.getItem(STEREO_3D_KEY) !== '0'; } catch { return true; }
})();
let previewElapsed = Infinity;
let lastPreviewFrame = null;
let previewTimer = 0;
let hoveredHero = '';
let hoverYaw = 0;
const portraitYaw = Object.fromEntries(CHARACTERS.map((c) => [c.id, 0]));
const enemyYaw = Object.create(null);
let pinnedBossStage = 0;
const bossForms = Array.from({length:3 + INFINITE_BOSS_LINEAGES.length}, (_, i) => getInfiniteBossProfile(i + 1));
const bossNumbers = ['Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ', 'Ⅴ', 'Ⅵ', 'Ⅶ'];
let bossCycleStart = null;
let arena3DModule = null;
let arena3DPromise = null;
const keys = new Set();

/** 按需异步加载主战场 WebGL 3D 舞台与肖像展台模块，首帧零阻塞立即呈现并在就绪后无缝切换 3D。 */
function ensureArena3DModule(onReady) {
  if (!stereo3DEnabled) return;
  if (arena3DModule) {
    onReady?.(arena3DModule);
    return;
  }
  arena3DPromise ||= import('./arena-3d-stage.js').then((mod) => {
    arena3DModule = mod;
    if (game && !game.destroyed && !game.stage3D && stereo3DEnabled) {
      mod.attachArena3DStage(game, { enabled: stereo3DEnabled });
      syncCameraControlBar();
    }
    if (!$('#arena')?.hidden && activeRun?.characterId && stereo3DEnabled) {
      const av = $('#hero-avatar');
      const h = heroFor(activeRun.characterId);
      if (av) mod.render3DSurvivorPortrait(av, activeRun.characterId, h.color, .12, -.12);
    }
    if ($('#prep-dialog')?.open && stereo3DEnabled) {
      portraitLoop.redraw();
      syncPrepShowcaseLoop();
    }
    return mod;
  }).catch(() => {
    arena3DPromise = null;
    if (stereo3DEnabled) toast('3D 舞台未载入，已使用二维画面。可在设置里重试。');
    return null;
  });
  if (onReady) {
    arena3DPromise.then((mod) => { if (mod) onReady(mod); });
  }
}
let joystickPointer = null;
let joystickFloating = false;
let joystickOrigin = { x: 0, y: 0 };

let cloudUser = null;
let cloudRuns = [];
let cloudSyncTimer = 0;
let cloudLastSyncedAt = '';
let activeAccountTab = 'auth';
let activeAuthMode = 'login';
let activeLeaderboardMode = 'standard';
let leaderboardEntries = [];
let leaderboardRequest = 0;
let runsRequest = 0;
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const reduceMotion = () => motionPreference.matches || save.settings.reducedMotion;
let pendingPostAuthAction = null;

/** 将数值安全钳制在 [min, max] 闭区间内。 */
const clampNum = (value, min, max) => Math.min(max, Math.max(min, value));
/** 将秒数格式化为 MM:SS 计时文本；非数值或负数安全钳制为 00:00。 */
const formatTime = (seconds) => {
  const safeSec = Math.max(0, Number(seconds) || 0);
  return `${Math.floor(safeSec / 60).toString().padStart(2, '0')}:${Math.floor(safeSec % 60).toString().padStart(2, '0')}`;
};
/** 将数值向下取整并格式化为中文千分位字符串。 */
const number = (n) => Math.floor(Number(n) || 0).toLocaleString('zh-CN');
/** 按角色 ID 查找角色配置，未知 ID 回退至默认角色小骨。 */
const heroFor = (id) => CHARACTERS.find((h) => h.id === id) || CHARACTERS[0];
/** 判断当前视口是否处于触屏、移动竖屏或移动横屏模式。 */
const touchControls = () => matchMedia('(pointer: coarse), (max-width: 960px), (max-height: 540px)').matches;

/** 同步 body 上的模态框打开标记，以便移动端战斗中自动收起底栏腾出全幅视野。 */
function syncBodyModalClass() {
  document.body.classList.toggle('has-dialog-open', $$('dialog[open]').length > 0);
  syncPrepShowcaseLoop();
}

/** 在不遮挡核心视线的位置弹出轻量反馈气泡并自动收起。 */
function toast(text) {
  clearTimeout(toastTimer);
  const el = $('#toast');
  if (!el) return;
  // 原生模态框在顶层，反馈必须跟随当前操作层，避免被背景遮住。
  const host = document.activeElement?.closest('dialog[open]') || document.querySelector('dialog[open]') || document.body;
  if (el.parentElement !== host) host.append(el);
  el.textContent = text;
  el.classList.add('show');
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

/** 防抖调度当前登录账号的 PostgreSQL 云存档同步。 */
function scheduleCloudSync() {
  if (!cloudUser) return;
  clearTimeout(cloudSyncTimer);
  cloudSyncTimer = setTimeout(() => {
    pushCloudSaveNow(false);
  }, 450);
}

/** 立即将当前本地存档推送至 PostgreSQL 云端并刷新同步时间戳。 */
async function pushCloudSaveNow(manual = false) {
  if (!cloudUser) return false;
  try {
    const owner = cloudUser;
    const res = await syncCloudSave(save);
    if (cloudUser !== owner) return false;
    if (res?.save) {
      if ((res.save.serverGrantedBones || 0) > (save.serverGrantedBones || 0)) {
        save = mergeSaves(res.save, save);
        save.settings.autoUpgrade = sanitizeAutoUpgrade(save.settings.autoUpgrade);
        persistSave(save);
        updateShell();
        renderLobby();
      }
      cloudLastSyncedAt = new Date().toLocaleTimeString('zh-CN', { hour12: false });
      updateAccountBadges();
      if ($('#account-dialog')?.open) renderAccountDialog();
      if (manual) toast('进度已同步。');
      return true;
    }
  } catch (err) {
    if (manual) toast(err?.message || '云存档同步失败，请稍后重试。');
  }
  return false;
}

/** 将当前存档写入本地存储并触发已登录云同步；本地写入失败时仅首次提示导出。 */
function persist() {
  save.settings.autoUpgrade = sanitizeAutoUpgrade(save.settings.autoUpgrade);
  const ok = persistSave(save);
  $$('.save-dot').forEach((el) => { el.style.background = ok ? 'var(--mint)' : 'var(--red)'; });
  if (!ok && !warnedStorage) {
    warnedStorage = true;
    toast('当前浏览器无法写入本地存储，可登录云账号或导出存档文件。');
  }
  scheduleCloudSync();
  return ok;
}

const portraitLoop = createPortraitLoop({ paint: paintPortrait, reduced: reduceMotion });
let showcaseObserver = null;
const observedPortraits = new Set();

/** 弹层盖住展台或切到后台时，停止读回共享图形缓冲区。 */
function syncPrepShowcaseLoop() {
  const prep = $('#prep-dialog');
  const active = prep.open && currentPage !== 'workshop' && !document.hidden &&
    !document.querySelector('dialog[open]:not(#prep-dialog)');
  portraitLoop.enable(active);
}

function stopPrepShowcaseLoop() {
  showcaseObserver?.disconnect();
  showcaseObserver = null;
  observedPortraits.clear();
  portraitLoop.reset();
  clearHeroPreview();
  endTurntableDrag();
  hoveredHero = '';
  hoverYaw = 0;
}

/** 首次用矢量肖像占位。换人不重建已载入的卡片，只有可见画布进入 3D 队列。 */
function observeShowcaseCanvases() {
  const root = $('#prep-dialog');
  if (!root.open) return;
  const next = new Set(currentPage === 'home' ? $$('[data-portrait]') :
    currentPage === 'journal' ? $$('.enemy-card:not([hidden]) [data-enemy-portrait]') : []);
  if (!showcaseObserver && typeof IntersectionObserver === 'function') {
    showcaseObserver = new IntersectionObserver((entries, observer) => {
      if (observer !== showcaseObserver) return;
      for (const entry of entries) {
        if (observedPortraits.has(entry.target)) portraitLoop.setVisible(entry.target, entry.isIntersecting);
      }
    }, { root, rootMargin: '24px 0px' });
  }
  for (const old of observedPortraits) {
    if (next.has(old)) continue;
    showcaseObserver?.unobserve(old);
    observedPortraits.delete(old);
    portraitLoop.setVisible(old, false);
  }
  if (stereo3DEnabled && !arena3DModule && next.size) ensureArena3DModule();
  for (const node of next) {
    if (observedPortraits.has(node)) continue;
    observedPortraits.add(node);
    if (!node.dataset.rendered) paintPortrait(node, 0, true, true);
    if (showcaseObserver) showcaseObserver.observe(node);
    else portraitLoop.setVisible(node, true);
  }
  syncPrepShowcaseLoop();
}

/** 以模态方式打开指定选择器弹窗并同步模态状态标记。 */
function openDialog(id) {
  const dialog = $(id);
  if (dialog && !dialog.open) dialog.showModal();
  syncBodyModalClass();
  if (id === '#prep-dialog') observeShowcaseCanvases();
}

/** 关闭指定选择器模态弹窗并按需释放 3D 展台动画循环。 */
function closeDialog(id) {
  const dialog = $(id);
  if (dialog?.open) dialog.close();
  syncBodyModalClass();
}

/** 关闭页面上所有已打开的 dialog 模态层。 */
function closeAllDialogs() {
  stopPrepShowcaseLoop();
  $$('dialog[open]').forEach((d) => d.close());
  syncBodyModalClass();
}

/** 在打开系统菜单或展开折叠导航前安全暂停进行中的战局并清空残留输入向量。 */
function pauseForMenu() {
  if (!menuLease) menuLease = { game, resume: game?.state === 'playing' && !finished };
  if (game?.state === 'playing') game.pause();
  resetInput();
}

/** 当所有菜单弹窗与折叠导航均关闭后恢复先前暂停的战局或弹出待展示结算窗。 */
function resumeAfterMenu() {
  syncBodyModalClass();
  if (shellOverlayOpen || shellExpanded || menuDialogIds.some((id) => $(`#${id}`)?.open)) return;
  const lease = menuLease;
  menuLease = null;
  if (finished && game?.state === 'ended' && !$$('dialog[open]').length) {
    openDialog('#result-dialog');
    return;
  }
  if (lease?.resume && lease.game === game && !finished && !$$('dialog[open]').length && game?.state === 'paused') {
    game.resume();
    $('#game-canvas')?.focus({ preventScroll: true });
  }
}

/** 切换导航壳胶囊的展开/收起状态，展开时自动托管战局暂停。 */
function setShellExpanded(next, managePause = true) {
  shellExpanded = Boolean(next);
  document.body.classList.toggle('shell-expanded', shellExpanded);
  const foldBtn = $('#shell-fold-btn');
  if (foldBtn) {
    foldBtn.classList.toggle('is-open', shellExpanded);
    foldBtn.setAttribute('aria-expanded', String(shellExpanded));
    foldBtn.setAttribute('aria-label', shellExpanded ? '收起导航菜单' : '展开导航菜单');
    const span = foldBtn.querySelector('span');
    if (span) span.textContent = shellExpanded ? '收起' : '菜单';
  }
  if (managePause) {
    if (shellExpanded) {
      pauseForMenu();
      const first = $('.game-shell [data-shell-action="map"]');
      if (foldBtn?.matches(':focus-visible')) first?.focus({ preventScroll: true });
    } else resumeAfterMenu();
  }
}

/** 按优先级排列进行中的事件和本局增益。 */
function getShrinePills(hud) {
  const pills = [];
  if (hud.activeCovenant && hud.activeCovenant.remaining > 0.05) {
    const covDur = Math.max(1, Number(hud.activeCovenant.duration) || 14);
    const covDone = Math.max(0, Math.min(covDur, covDur - hud.activeCovenant.remaining));
    pills.push(`<span class="shrine-pill is-covenant-active" style="--shrine-col:${hud.activeCovenant.color || '#ff5e78'}"><span>❖ ${escapeHtml(hud.activeCovenant.shortTag || hud.activeCovenant.name)} ${hud.activeCovenant.remaining.toFixed(1)}s</span><progress class="covenant-progress" max="${covDur}" value="${covDone.toFixed(2)}" aria-label="${escapeHtml(hud.activeCovenant.name)}试炼进度"></progress></span>`);
  }
  if (hud.covenantsCompleted > 0) {
    pills.push(`<span class="shrine-pill is-resonance" style="--shrine-col:#ffe278">❖ 契成 ×${hud.covenantsCompleted}</span>`);
  }
  if (hud.apotheosisActive) {
    pills.push(`<span class="shrine-pill is-resonance is-tier2" style="--shrine-col:${QUAD_HYPER_APOTHEOSIS.color}">${QUAD_HYPER_APOTHEOSIS.glyph} ${escapeHtml(QUAD_HYPER_APOTHEOSIS.shortTag)}</span>`);
  }
  if (hud.grandConvergenceActive) {
    pills.push(`<span class="shrine-pill is-resonance is-tier2" style="--shrine-col:${ELEMENTAL_GRAND_CONVERGENCE.color}">${ELEMENTAL_GRAND_CONVERGENCE.glyph} ${escapeHtml(ELEMENTAL_GRAND_CONVERGENCE.shortTag)}</span>`);
  }
  if (hud.hyperDuets?.length) {
    for (const did of hud.hyperDuets) {
      const dSpec = HYPER_WEAPON_DUETS.find((x) => x.id === did);
      if (dSpec) pills.push(`<span class="shrine-pill is-resonance is-tier2" style="--shrine-col:${dSpec.color}">${dSpec.glyph} ${escapeHtml(dSpec.shortTag)}</span>`);
    }
  }
  if ((hud.astralReflexTimer || 0) > 0.05) {
    pills.push(`<span class="shrine-pill is-relic-buff" style="--shrine-col:#7ef9ff">✧ 极星洞察 ${hud.astralReflexTimer.toFixed(1)}s</span>`);
  }
  if (hud.expeditionMilestone) {
    pills.push(`<span class="shrine-pill is-resonance ${hud.expeditionMilestone.tier >= 2 ? 'is-tier2' : ''}" style="--shrine-col:${hud.expeditionMilestone.color || '#7ee8ff'}">${escapeHtml(hud.expeditionMilestone.glyph || '◈')} ${escapeHtml(hud.expeditionMilestone.shortTag)}</span>`);
  }
  if ((hud.activeDrones || 0) > 0) {
    pills.push(`<span class="shrine-pill is-relic-buff" style="--shrine-col:#38bdf8">◈ 浮游翼炮 ×${hud.activeDrones}</span>`);
  }
  if (hud.shrineTrinityAwakened) {
    pills.push(`<span class="shrine-pill is-resonance is-tier2" style="--shrine-col:${ASTRAL_SHRINE_TRINITY.color}">${ASTRAL_SHRINE_TRINITY.glyph} ${escapeHtml(ASTRAL_SHRINE_TRINITY.shortTag)}</span>`);
  } else if ((hud.shrineKindsCount || 0) > 0) {
    pills.push(`<span class="shrine-pill is-resonance" style="--shrine-col:#7ad8ff">✧ 圣坛圣印 ${hud.shrineKindsCount}/3</span>`);
  }
  if (hud.championRegaliaAwakened) {
    pills.push(`<span class="shrine-pill is-resonance is-tier2" style="--shrine-col:${CHAMPION_GRAND_REGALIA.color}">${CHAMPION_GRAND_REGALIA.glyph} ${escapeHtml(CHAMPION_GRAND_REGALIA.shortTag)}</span>`);
  } else if ((hud.championSigilCount || 0) > 0) {
    pills.push(`<span class="shrine-pill is-resonance" style="--shrine-col:#fb923c">♛ 冠冕魂印 ${hud.championSigilCount}/4</span>`);
  }
  if (hud.familiar) {
    const famLabel = hud.familiar.ascended ? `${hud.familiar.shortTag}·神化` : hud.familiar.shortTag;
    pills.push(`<span class="shrine-pill is-resonance ${hud.familiar.ascended ? 'is-tier2' : ''}" style="--shrine-col:${hud.familiar.color || '#67e8f9'}">${escapeHtml(hud.familiar.glyph || '◈')} ${escapeHtml(famLabel)}</span>`);
  }
  if (hud.activeChampion) {
    const wardTag = hud.activeChampion.wardHp > 0 ? '·护幕' : '·破甲';
    pills.push(`<span class="shrine-pill is-shrine" style="--shrine-col:${hud.activeChampion.color || '#38bdf8'}">${escapeHtml(hud.activeChampion.glyph || '♛')} ${escapeHtml(hud.activeChampion.shortTag)}${wardTag}</span>`);
  }
  if (hud.activeTurrets?.length) {
    const tr0 = hud.activeTurrets[0];
    pills.push(`<span class="shrine-pill is-relic-buff" style="--shrine-col:${tr0.color || '#fde047'}">${escapeHtml(tr0.glyph || '▲')} ${escapeHtml(tr0.shortTag)} ${tr0.remaining.toFixed(0)}s</span>`);
  }
  if (hud.nexusInfusion && hud.nexusInfusion.remaining > 0.05) {
    pills.push(`<span class="shrine-pill is-relic-buff" style="--shrine-col:${hud.nexusInfusion.color || '#38bdf8'}">${escapeHtml(hud.nexusInfusion.glyph || '◈')} ${escapeHtml(hud.nexusInfusion.shortTag)} ${hud.nexusInfusion.remaining.toFixed(1)}s</span>`);
  } else if (hud.activeNexuses?.length) {
    const nx0 = hud.activeNexuses[0];
    pills.push(`<span class="shrine-pill is-shrine" style="--shrine-col:${nx0.color || '#38bdf8'}">${escapeHtml(nx0.glyph || '◈')} ${escapeHtml(nx0.name)}</span>`);
  }
  if (hud.lastReaction) {
    pills.push(`<span class="shrine-pill is-celestial" style="--shrine-col:${hud.lastReaction.color || '#67e8f9'}">${escapeHtml(hud.lastReaction.glyph || '✦')} ${escapeHtml(hud.lastReaction.name)} ×${number(hud.reactionCount || 1)}</span>`);
  }
  if (hud.celestial && hud.celestial.remaining > 0.05) {
    pills.push(`<span class="shrine-pill is-celestial" style="--shrine-col:${hud.celestial.color || '#7ee8ff'}">✦ ${escapeHtml(hud.celestial.name)} ${hud.celestial.remaining.toFixed(0)}s</span>`);
  }
  if (hud.relicResonance?.activeNodes?.length) {
    for (const node of hud.relicResonance.activeNodes) {
      const badgeIcon = node.id === 'genesis_pantheon' ? '♛' : '❖';
      pills.push(`<span class="shrine-pill is-resonance ${node.tier >= 2 ? 'is-tier2' : ''}" style="--shrine-col:${node.color || '#ffd468'}">${badgeIcon} ${escapeHtml(node.shortTag)}</span>`);
    }
  }
  if (hud.relicBladeTimer > 0.05) pills.push(`<span class="shrine-pill is-relic-buff" style="--shrine-col:#ffd468">✦ 圣剑 ${hud.relicBladeTimer.toFixed(1)}s</span>`);
  if (hud.relicPlumeTimer > 0.05) pills.push(`<span class="shrine-pill is-relic-buff" style="--shrine-col:#64f0c8">↗ 灵羽 ${hud.relicPlumeTimer.toFixed(1)}s</span>`);
  if (hud.relicDrumTimer > 0.05) pills.push(`<span class="shrine-pill is-relic-buff" style="--shrine-col:#b892ff">ϟ 雷鼓 ${hud.relicDrumTimer.toFixed(1)}s</span>`);
  if (hud.relicDragonTimer > 0.05) pills.push(`<span class="shrine-pill is-relic-buff" style="--shrine-col:#ff9f43">◉ 龙魂 ${hud.relicDragonTimer.toFixed(1)}s</span>`);
  if (hud.frenzyTimer > 0.05) pills.push(`<span class="shrine-pill is-frenzy">星怒 ${hud.frenzyTimer.toFixed(1)}s</span>`);
  if (hud.activeCovenantGates?.length) {
    const cg0 = hud.activeCovenantGates[0];
    pills.push(`<span class="shrine-pill is-shrine" style="--shrine-col:${cg0.color || '#ff5e78'}">❖ ${escapeHtml(cg0.name)}</span>`);
  }
  if (hud.activeRelics?.length) {
    const rel0 = hud.activeRelics[0];
    pills.push(`<span class="shrine-pill is-shrine" style="--shrine-col:${rel0.color || '#ffd468'}">✦ ${escapeHtml(rel0.name)}${hud.activeRelics.length > 1 ? ` ×${hud.activeRelics.length}` : ''}</span>`);
  }
  if (hud.activeGoblin) pills.push('<span class="shrine-pill is-shrine" style="--shrine-col:#ffd452">♛ 盗宝骨灵</span>');
  if (hud.activeObelisks?.length) {
    const ob0 = hud.activeObelisks[0];
    const pct = Math.round((ob0.progress || 0) * 100);
    pills.push(`<span class="shrine-pill is-shrine" style="--shrine-col:${ob0.color || '#7ee8ff'}">▲ 方尖碑${pct > 0 ? ` ${pct}%` : ''}</span>`);
  }
  if (hud.activeShrines?.length) {
    pills.push(`<span class="shrine-pill is-shrine" style="--shrine-col:${hud.activeShrines[0].color || '#ffe27a'}">${escapeHtml(hud.activeShrines[0].name)}</span>`);
  }
  if (hud.activePods?.length) {
    pills.push(`<span class="shrine-pill is-shrine" style="--shrine-col:#ff9ec8">流星礼匣${hud.activePods.length > 1 ? ` ×${hud.activePods.length}` : ''}</span>`);
  }
  return pills;
}

// 收起时只展示四项，打开详情时同一组状态只出现一次。缓存上次写入值，
// 避免每帧把两份 DOM 序列化，或为不可见的计时状态反复重建节点。
function renderShrinePills(pills) {
  const compact = $('#shrine-combo-hud');
  const detailHud = $('#shrine-detail-list');
  if (!compact || !detailHud) return;
  compact.hidden = hudDrawerExpanded || !pills.length;
  detailHud.hidden = !hudDrawerExpanded || !pills.length;
  const target = hudDrawerExpanded ? detailHud : compact;
  const compactHtml = pills.slice(0, 4).join('');
  const html = hudDrawerExpanded && pills.length > 4 ? pills.join('') : compactHtml;
  if (renderedShrinePills.get(target) === html) return;
  target.innerHTML = html;
  renderedShrinePills.set(target, html);
}

// 横屏冲刺后镜头仍在追赶角色。只在面板展开或窗口尺寸变化后测量一次两侧空隙，
// 不在每帧读布局，也不将屏幕边距带入角色或弹幕的世界坐标。
function getCastSpace(width, height) {
  if (!hudDrawerExpanded || height > 540 || width < 460 || width <= height) return null;
  if (castSpace?.width === width && castSpace.height === height) return castSpace;
  const drawer = $('#hud-fold-drawer').getBoundingClientRect();
  const signals = $('.hud-signals').getBoundingClientRect();
  const left = drawer.right + 6, right = signals.left - 7;
  if (!drawer.width || !signals.width || right - left < 72) return null;
  castSpace = { width, height, left, right, top: drawer.top + 12 };
  return castSpace;
}

/** 展开或收起战局详情。 */
function setHudDrawerExpanded(next) {
  hudDrawerExpanded = Boolean(next);
  castSpace = null;
  $('#hud-corner-left')?.classList.toggle('is-expanded', hudDrawerExpanded);
  const drawer = $('#hud-fold-drawer');
  if (drawer) {
    drawer.hidden = !hudDrawerExpanded;
    if (hudDrawerExpanded) drawer.scrollTop = 0;
  }
  renderShrinePills(currentShrinePills);
  const btn = $('#hud-fold-btn');
  if (btn) {
    btn.setAttribute('aria-expanded', String(hudDrawerExpanded));
    btn.setAttribute('aria-label', hudDrawerExpanded ? '收起战局详情与技能栏' : '展开战局详情与技能栏');
  }
}

/** 互斥切换系统菜单弹窗，确保升级三选一与结算弹窗期间不被覆盖。 */
function openMenuDialog(id) {
  if ($('#upgrade-dialog')?.open || $('#result-dialog')?.open) return;
  if (shellExpanded) setShellExpanded(false, false);
  pauseForMenu();
  for (const other of menuDialogIds) {
    if (`#${other}` !== id) closeDialog(`#${other}`);
  }
  openDialog(id);
}

/** 打开备战模态窗并切换到指定分页，同时同步在局提示状态。 */
function openPreparation(page = 'home') {
  showPage(page);
  $('#prep-title').textContent = page === 'journal' ? '档案与排行' : page === 'workshop' ? '骨骼工坊' : '备战';
  const running = Boolean(game && !finished && game.state !== 'ended');
  $('#play-button>span').textContent = running ? '重开新局' : '开始新局';
  openMenuDialog('#prep-dialog');
}

/** 在不加载重型商城界面的前提下轻量计算导航壳商城福利角标。 */
function resolveInitialPromoBadge() {
  if (commerceStore?.hasStarterPromo) return commerceStore.hasStarterPromo();
  const badge = getStorePromoBadge(loadCommerceSave());
  return badge === '惠' ? '' : badge;
}

/** 在节日中心按需加载前同步导航壳可领取的时光礼物角标数量。 */
function syncLiteRewardSummary() {
  const active = getActiveFestivals(new Date());
  const overview = getRewardOverview(liteRewardTracker.getSave(), new Date(), active);
  shell?.update({ rewards: overview.claimable });
}

/** 按需异步加载并单例初始化节日与衣橱中心模块。 */
async function ensureFestivalHub() {
  if (festivalHub) return festivalHub;
  if (!festivalHubPromise) {
    festivalHubPromise = import('./festival-hub.js').then(({ createFestivalHub }) => {
      liteRewardTracker.flush();
      festivalHub = createFestivalHub({
        allow3D: () => stereo3DEnabled,
        gameId: 'survivor',
        /** 打开节日弹窗时托管暂停状态。 */
        onOpen: () => openMenuDialog('#festival-hub'),
        onClose: resumeAfterMenu,
        /** 跳转至对应节日剧场关卡页面。 */
        onLaunch(id) {
          const festival = getFestival(id);
          if (festival) location.href = './dream.html?festival=' + encodeURIComponent(festival.id);
        },
        /** 生存模式不使用梦境专属消耗品。 */
        onUseItem: () => false,
        /** 同步导航栏待领奖励角标。 */
        onSummary: (summary) => shell?.update({ rewards: summary.claimable }),
        onNotice: toast,
        /** 从节日中心跳转至星海商城指定分页。 */
        onOpenShop(tab = 'items') { openCommerceStore(tab); },
      });
      festivalHub.summary();
      return festivalHub;
    }).catch((err) => {
      festivalHubPromise = null;
      throw err;
    });
  }
  return festivalHubPromise;
}

/** 暂停战局并按需打开节日中心指定分页；加载失败时自动恢复战局。 */
function openFestivalHub(tab = 'stories') {
  if (shellExpanded) setShellExpanded(false, false);
  pauseForMenu();
  ensureFestivalHub().then((hub) => hub.open(tab)).catch(() => {
    toast('节日中心加载失败，请稍后重试。');
    resumeAfterMenu();
  });
}

/** 按需异步加载并单例初始化星海商城与收银台模块。 */
async function ensureCommerceStore() {
  if (commerceStore) return commerceStore;
  if (!commerceStorePromise) {
    commerceStorePromise = import('./commerce-ui.js').then(({ createCommerceStore }) => {
      commerceStore = createCommerceStore({
        gameId: 'survivor',
        /** 商城发货或购买完成后同步骨片存档与战场快捷栏。 */
        setSurvivorState(next) {
          save = next;
          save.settings.autoUpgrade = sanitizeAutoUpgrade(save.settings?.autoUpgrade);
          scheduleCloudSync();
          renderLobby();
          renderTacticalBar();
        },
        /** 同步奖励状态与顶栏角标。 */
        onSyncRewards() {
          if (festivalHub) festivalHub.refresh?.();
          else {
            liteRewardTracker.refresh();
            syncLiteRewardSummary();
          }
          updateShell();
          renderTacticalBar();
        },
        canUseSurvivorItem: canReturnToBattle,
        // 只恢复打开商城时托管的同一局。未生效或库存变化时仍暂停并保留商城。
        onUseSurvivorItem(id) {
          if (!canReturnToBattle() || !$('#commerce-dialog')?.open) return false;
          game.resume();
          let applied = false;
          try {
            applied = triggerTacticalItem(id);
            return applied;
          } finally {
            if (!applied) game.pause();
          }
        },
        /** 游客点击付费购买商品时唤起登录/注册弹窗，登录成功后自动回到该充值分页。 */
        onRequireAuth(_productId, storeTab = 'bundles') {
          if (cloudUser) return true;
          pendingPostAuthAction = () => openCommerceStore(storeTab);
          commerceStore?.close();
          openAccountDialog('auth', '充值需先登录或注册账号，支付骨片与月卡特权将永久绑定至您的账户。');
          return false;
        },
        /** 托管打开商城模态框。 */
        onOpen: (id) => openMenuDialog(id),
        onClose: resumeAfterMenu,
        onNotice: toast,
      });
      updateShell();
      return commerceStore;
    }).catch((err) => {
      commerceStorePromise = null;
      throw err;
    });
  }
  return commerceStorePromise;
}

/** 暂停战局并按需打开星海商城指定分页；加载失败时自动恢复战局。 */
function openCommerceStore(tab = 'bundles') {
  if (shellExpanded) setShellExpanded(false, false);
  pauseForMenu();
  ensureCommerceStore().then((store) => store.open(tab)).catch(() => {
    toast('商城模块加载失败，请稍后重试。');
    resumeAfterMenu();
  });
}

/** 同步导航胶囊、备战大厅与档案页上的游客/云账号身份徽章与存档状态文案。 */
function updateAccountBadges() {
  const authed = Boolean(cloudUser);
  const shortName = authed ? (cloudUser.displayName || cloudUser.username || '星海旅人').slice(0, 10) : '登录';
  const shellBtn = $('#shell-account-btn');
  if (shellBtn) {
    shellBtn.classList.toggle('is-authed', authed);
    const span = shellBtn.querySelector('span');
    if (span) span.textContent = shortName;
    shellBtn.setAttribute('aria-label', authed ? `打开云端账号 ${shortName}` : '当前为游客畅玩模式，点击可登录或注册');
  }
  const prepBtn = $('#prep-account-btn');
  const prepLabel = $('#prep-account-label');
  if (prepBtn) prepBtn.classList.toggle('is-authed', authed);
  if (prepLabel) prepLabel.textContent = authed ? `${shortName} · 已登录` : '登录 / 注册';
  const journalAccBtn = $('#journal-account-btn');
  if (journalAccBtn) journalAccBtn.textContent = authed ? `${shortName} · 云账号` : '登录 / 注册';
  const saveText = $('#save-badge-text');
  if (saveText) {
    saveText.textContent = authed
      ? `云端已同步${cloudLastSyncedAt ? ` (${cloudLastSyncedAt})` : ''}`
      : '游客本地存档';
  }
  const histSource = $('#history-source-label');
  if (histSource) {
    histSource.textContent = authed ? '云端与本地战绩' : '游客本地战绩';
  }
}

/** 同步共享导航壳的角色名称、骨片余额、档案身份摘要与云账号胶囊。 */
function updateShell() {
  const hero = heroFor(activeRun?.characterId || resolveActiveHeroId());
  const careerRank = getCareerStarfarerRank(save.stats);
  shell?.update({
    role: hero.name,
    progress: `${number(save.bones)} 骨片`,
    promoBadge: resolveInitialPromoBadge(),
  });
  const pid = $('#profile-identity');
  if (pid) {
    const cloudTag = cloudUser ? `云账号 ${cloudUser.displayName || cloudUser.username} · ` : '';
    pid.textContent = `${cloudTag}${hero.name} · ${careerRank.title} · 已唤醒 ${save.unlockedCharacters.length} / ${CHARACTERS.length} 角色`;
  }
  updateAccountBadges();
}

/** 同步微胶囊 HUD 上自动静默升级按钮的高亮状态与无障碍属性。 */
function syncAutoUpgradeControls() {
  const cfg = sanitizeAutoUpgrade(save.settings.autoUpgrade);
  save.settings.autoUpgrade = cfg;
  const hudBtn = $('#hud-auto-btn');
  if (hudBtn) {
    hudBtn.classList.toggle('is-on', cfg.enabled);
    hudBtn.setAttribute('aria-pressed', String(cfg.enabled));
    const span = hudBtn.querySelector('span');
    if (span) span.textContent = cfg.enabled ? '自动中' : '自动';
  }
  const openBtn = $('#auto-upgrade-open');
  if (openBtn) {
    openBtn.textContent = cfg.enabled ? '自动升级：已开启' : '自动升级策略';
  }
}

/** 一键切换或设定静默自动升级总开关，并持久化同步至云端。 */
function toggleAutoUpgrade(forceValue) {
  const cfg = sanitizeAutoUpgrade(save.settings.autoUpgrade);
  cfg.enabled = typeof forceValue === 'boolean' ? forceValue : !cfg.enabled;
  save.settings.autoUpgrade = cfg;
  persist();
  syncAutoUpgradeControls();
  if ($('#auto-upgrade-dialog')?.open) renderAutoUpgradeDialog();
  toast(cfg.enabled ? '已开启静默自动升级：升级自动按优先级加点，不再弹窗。' : '已切换为手动三选一弹窗升级。');
}

/** 渲染自动静默升级与 18 项异能优先级排序配置弹窗。 */
function renderAutoUpgradeDialog() {
  const cfg = sanitizeAutoUpgrade(save.settings.autoUpgrade);
  save.settings.autoUpgrade = cfg;
  const enInput = $('#auto-upgrade-enabled');
  const synInput = $('#auto-upgrade-synergy');
  if (enInput) enInput.checked = cfg.enabled;
  if (synInput) synInput.checked = cfg.synergyFirst;

  $$('[data-auto-preset]').forEach((btn) => {
    const active = cfg.preset === btn.dataset.autoPreset;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  const excludedSet = new Set(cfg.excluded);
  const typeNames = { weapon: '异能武器', power: '输出强化', survival: '生存本能' };
  const listEl = $('#auto-priority-list');
  if (!listEl) return;
  listEl.innerHTML = cfg.priority.map((id, idx) => {
    const u = UPGRADES.find((item) => item.id === id);
    if (!u) return '';
    const banned = excludedSet.has(id);
    const syn = SYNERGIES.find((s) => Object.prototype.hasOwnProperty.call(s.requirements, id));
    const subText = `${typeNames[u.type] || '异能'} · 最高 Lv.${u.max}${syn ? ` · 超武「${syn.name}」` : ''}`;
    return `<div class="auto-prio-item ${banned ? 'is-excluded' : ''}" data-prio-id="${id}"><span class="auto-prio-rank">${banned ? '禁' : `#${idx + 1}`}</span><span class="auto-prio-icon" style="color:${u.color}">${symbols[u.icon] || '✦'}</span><div class="auto-prio-meta"><b>${escapeHtml(u.name)}</b><small>${escapeHtml(subText)}</small></div><div class="auto-prio-btns"><button type="button" data-prio-action="top" data-id="${id}" ${idx === 0 ? 'disabled' : ''} aria-label="置顶 ${escapeHtml(u.name)}">置顶</button><button type="button" data-prio-action="up" data-id="${id}" ${idx === 0 ? 'disabled' : ''} aria-label="上移 ${escapeHtml(u.name)}">↑</button><button type="button" data-prio-action="down" data-id="${id}" ${idx === cfg.priority.length - 1 ? 'disabled' : ''} aria-label="下移 ${escapeHtml(u.name)}">↓</button><button type="button" class="is-ban ${banned ? 'active' : ''}" data-prio-action="ban" data-id="${id}" aria-label="${banned ? '恢复' : '排除'} ${escapeHtml(u.name)}">${banned ? '恢复' : '排除'}</button></div></div>`;
  }).join('');
}

/** 打开自动静默升级配置弹窗；若从三选一弹窗内唤起则叠层打开以便立即生效。 */
function openAutoUpgradeDialog() {
  renderAutoUpgradeDialog();
  if ($('#upgrade-dialog')?.open) {
    openDialog('#auto-upgrade-dialog');
    return;
  }
  openMenuDialog('#auto-upgrade-dialog');
}

/** 修改指定异能的自动升级排序位置或排除状态，并立即保存刷新。 */
function mutateAutoPriority(id, action) {
  const cfg = sanitizeAutoUpgrade(save.settings.autoUpgrade);
  const idx = cfg.priority.indexOf(id);
  if (idx < 0) return;
  if (action === 'top' && idx > 0) {
    cfg.priority.splice(idx, 1);
    cfg.priority.unshift(id);
    cfg.preset = 'custom';
  } else if (action === 'up' && idx > 0) {
    [cfg.priority[idx - 1], cfg.priority[idx]] = [cfg.priority[idx], cfg.priority[idx - 1]];
    cfg.preset = 'custom';
  } else if (action === 'down' && idx < cfg.priority.length - 1) {
    [cfg.priority[idx + 1], cfg.priority[idx]] = [cfg.priority[idx], cfg.priority[idx + 1]];
    cfg.preset = 'custom';
  } else if (action === 'ban') {
    if (cfg.excluded.includes(id)) {
      cfg.excluded = cfg.excluded.filter((item) => item !== id);
    } else if (cfg.excluded.length >= UPGRADES.length - 3) {
      toast('至少需保留 3 项可选异能，无法继续排除。');
      return;
    } else {
      cfg.excluded.push(id);
    }
  }
  save.settings.autoUpgrade = sanitizeAutoUpgrade(cfg);
  persist();
  syncAutoUpgradeControls();
  renderAutoUpgradeDialog();
}

// 标题与列名均为本地常量。姓名等外部字段先在各自的入口转义，再组合标签。
function renderRecordsTable(leaderboard, rows) {
  const headers = leaderboard
    ? ['名次', '玩家', '角色', '生存', '击败', '得分']
    : ['模式', '角色', '生存', '击败', '得分', '骨片'];
  return `<table class="history-table ${leaderboard ? 'rankings' : 'results'}" aria-label="${leaderboard ? '全站星海排行榜' : '冒险战绩'}">
    <thead><tr>${headers.map(name => `<th scope="col">${name}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(row => `<tr>${row.map((value, i) => `<td><span class="record-label">${headers[i]}</span>${value}</td>`).join('')}</tr>`).join('')}</tbody>
  </table>`;
}

function renderRunHistory(runs, showLevel = false) {
  return renderRecordsTable(false, runs.map(run => [
    escapeHtml(modes[run.mode]?.name || run.mode) + (run.won ? ' <span class="won-tag">破晓</span>' : ''),
    escapeHtml(heroFor(run.characterId).name) + ' · ' + (showLevel
      ? 'Lv.' + (Number(run.level) || 1)
      : `<small>${escapeHtml(getRunRankTitle(run))}</small>`),
    formatTime(run.time), number(run.kills), number(run.score), '+' + number(run.earnedBones ?? run.earned),
  ]));
}

/** 排行榜在账号和档案中共用，当前玩家和前三名使用不同标记。 */
function renderLeaderboardHtml(entries, loading = false) {
  if (loading) return '<div class="empty-state">正在加载排行榜…</div>';
  if (!Array.isArray(entries) || !entries.length) {
    return '<div class="empty-state">还没人上榜，登录完赛即可参与排名。</div>';
  }
  return renderRecordsTable(true, entries.map((item, index) => {
    const rank = Number(item.rank) || (index + 1);
    const rankCls = rank <= 3 ? `r${rank}` : '';
    const isMe = Boolean(cloudUser?.id && item.userId && String(item.userId) === String(cloudUser.id));
    return [
      `<span class="lb-rank-pill ${rankCls}">#${rank}</span>`,
      escapeHtml(item.displayName || '星海旅人') + (isMe ? ' <span class="won-tag">我</span>' : ''),
      escapeHtml(heroFor(item.characterId).name) + (item.won ? ' · <span class="won-tag">破晓</span>' : ''),
      formatTime(item.time), number(item.kills), number(item.score),
    ];
  }));
}

/** 拉取指定模式的全站排行榜数据并同步刷新所有排行榜视图容器。 */
async function refreshLeaderboard(nextMode = activeLeaderboardMode) {
  const request = ++leaderboardRequest;
  activeLeaderboardMode = nextMode in modes ? nextMode : 'standard';
  $$('[data-lb-mode]').forEach((btn) => {
    const active = btn.dataset.lbMode === activeLeaderboardMode;
    btn.setAttribute('aria-pressed', String(active));
    btn.classList.toggle('active', active);
  });
  const targets = [$('#account-leaderboard-list'), $('#journal-leaderboard')].filter(Boolean);
  targets.forEach((el) => { el.innerHTML = renderLeaderboardHtml([], true); });
  try {
    const res = await fetchLeaderboard(activeLeaderboardMode, getDailyKey());
    if (request !== leaderboardRequest) return;
    leaderboardEntries = Array.isArray(res?.entries) ? res.entries : [];
    const html = renderLeaderboardHtml(leaderboardEntries, false);
    targets.forEach((el) => { el.innerHTML = html; });
  } catch {
    if (request !== leaderboardRequest) return;
    leaderboardEntries = [];
    const fallback = '<div class="empty-state">排行榜暂时无法加载。<button type="button" class="text-link" data-rank-retry>重试</button></div>';
    targets.forEach((el) => { el.innerHTML = fallback; });
  }
}

/** 渲染当前用户在 PostgreSQL 中的历史完赛战绩列表。 */
function renderCloudRunsPane() {
  const box = $('#account-runs-list');
  if (!box) return;
  if (!cloudUser) {
    box.innerHTML = '<div class="empty-state">登录后可查看已同步的战绩。</div>';
    return;
  }
  if (!cloudRuns.length) {
    box.innerHTML = '<div class="empty-state">当前账号尚无云端完赛记录，完成满 15 秒的战局后自动记录。</div>';
    return;
  }
  box.innerHTML = renderRunHistory(cloudRuns.slice(0, 20), true);
}

/** 切换登录与注册表单视图，并清空旧错误提示。 */
function setAuthFormMode(nextMode) {
  activeAuthMode = nextMode === 'register' ? 'register' : 'login';
  $$('[data-auth-mode]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.authMode === activeAuthMode);
  });
  const loginForm = $('#account-login-form');
  const regForm = $('#account-register-form');
  if (loginForm) loginForm.hidden = activeAuthMode !== 'login';
  if (regForm) regForm.hidden = activeAuthMode !== 'register';
  if ($('#auth-error-msg')) $('#auth-error-msg').textContent = '';
  if ($('#reg-error-msg')) $('#reg-error-msg').textContent = '';
}

/** 切换账号弹窗的三大分页（账号与云存档 / 云端战绩 / 全站排行榜）并按需刷新云端数据。 */
function switchAccountTab(tab) {
  activeAccountTab = ['auth', 'runs', 'leaderboard'].includes(tab) ? tab : 'auth';
  $$('[data-account-tab]').forEach((btn) => {
    const active = btn.dataset.accountTab === activeAccountTab;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
    btn.tabIndex = active ? 0 : -1;
  });
  ['auth', 'runs', 'leaderboard'].forEach((key) => {
    const pane = $(`#account-pane-${key}`);
    if (pane) pane.hidden = key !== activeAccountTab;
  });
  if (activeAccountTab === 'runs') {
    renderCloudRunsPane();
    if (cloudUser) {
      const owner = cloudUser;
      const request = ++runsRequest;
      fetchMyCloudRuns(20).then((res) => {
        if (owner !== cloudUser || request !== runsRequest) return;
        if (Array.isArray(res?.runs)) {
          cloudRuns = res.runs;
          renderCloudRunsPane();
        }
      }).catch(() => {
        if (owner === cloudUser && request === runsRequest) {
          $('#account-runs-list').insertAdjacentHTML('afterbegin', '<p role="status">战绩刷新失败，切换分页可重试。</p>');
        }
      });
    }
  } else if (activeAccountTab === 'leaderboard') {
    refreshLeaderboard(activeLeaderboardMode);
  }
}

/** 渲染账号与云端数据弹窗的登录态卡片、云端指标及分页视图。 */
function renderAccountDialog() {
  const outBox = $('#account-logged-out');
  const inBox = $('#account-logged-in');
  const authed = Boolean(cloudUser);
  if (outBox) outBox.hidden = authed;
  if (inBox) inBox.hidden = !authed;
  if (authed) {
    $('#account-user-display').textContent = `${cloudUser.displayName || cloudUser.username} (@${cloudUser.username})`;
    $('#account-user-meta').textContent = `已登录${cloudLastSyncedAt ? ` · 最近同步 ${cloudLastSyncedAt}` : ''}`;
    const metricsEl = $('#account-cloud-metrics');
    if (metricsEl) {
      metricsEl.innerHTML = [
        ['云端骨片', number(save.bones)],
        ['累计场次', number(save.stats.runs)],
        ['最高得分', number(save.stats.bestScore)],
        ['唤醒角色', `${save.unlockedCharacters.length} / ${CHARACTERS.length}`],
      ].map(([k, v]) => `<div><small>${k}</small><b>${v}</b></div>`).join('');
    }
  } else {
    setAuthFormMode(activeAuthMode);
  }
  switchAccountTab(activeAccountTab);
}

/** 打开星海账号与排行榜模态弹窗并按需显示充值前置登录说明。 */
function openAccountDialog(tab = 'auth', authPrompt = '') {
  activeAccountTab = tab;
  const promptEl = $('#account-auth-prompt');
  if (promptEl) {
    promptEl.textContent = authPrompt;
    promptEl.hidden = !authPrompt;
  }
  renderAccountDialog();
  openMenuDialog('#account-dialog');
}

/** 校验充值前置登录态：已登录直接执行后续动作，游客态唤起登录并在成功后无缝接续充值。 */
function requireAuthForRecharge(promptText, afterAuthFn) {
  if (cloudUser) {
    afterAuthFn?.();
    return true;
  }
  pendingPostAuthAction = typeof afterAuthFn === 'function' ? afterAuthFn : null;
  openAccountDialog('auth', promptText);
  return false;
}

/** 应用服务端返回的已认证会话负载，无损合并游客与云端存档并在有挂起充值意图时自动续接。 */
function applyAuthenticatedPayload(payload, welcomeMessage = '') {
  if (!payload?.user) return;
  cloudUser = payload.user;
  cloudRuns = [];
  if (payload.save) {
    save = mergeSaves(payload.save, save);
    save.settings.autoUpgrade = sanitizeAutoUpgrade(save.settings.autoUpgrade);
    persistSave(save);
    syncCloudSave(save).catch(() => {});
  }
  if (Array.isArray(payload.recentRuns)) {
    cloudRuns = payload.recentRuns;
  }
  cloudLastSyncedAt = new Date().toLocaleTimeString('zh-CN', { hour12: false });
  const promptEl = $('#account-auth-prompt');
  if (promptEl) {
    promptEl.textContent = '';
    promptEl.hidden = true;
  }
  syncAutoUpgradeControls();
  updateShell();
  renderLobby();
  const nextFn = pendingPostAuthAction;
  pendingPostAuthAction = null;
  if (typeof nextFn === 'function') {
    closeDialog('#account-dialog');
    if (welcomeMessage) toast(welcomeMessage);
    queueMicrotask(() => nextFn());
    return;
  }
  if ($('#account-dialog')?.open) renderAccountDialog();
  if (welcomeMessage) toast(welcomeMessage);
}

/** 启动时静默恢复浏览器已有的 Redis/PostgreSQL 登录会话并预载排行榜。 */
async function initCloudSession() {
  try {
    const owner = cloudUser;
    const session = await fetchAccountSession();
    if (owner !== cloudUser) return;
    if (session?.authenticated && session.user) {
      applyAuthenticatedPayload(session);
    } else {
      updateAccountBadges();
    }
  } catch {
    updateAccountBadges();
  }
}

/** 同步右下角 3D 视角预设胶囊与视角归中按钮的显示状态。 */
function syncCameraControlBar() {
  const bar = $('#camera-control-bar');
  if (!bar) return;
  const stage = game?.stage3D;
  if (!stereo3DEnabled || !stage?.getPresetState) {
    bar.hidden = true;
    return;
  }
  bar.hidden = false;
  const state = stage.getPresetState();
  const labelEl = $('#camera-preset-label');
  if (labelEl && labelEl.textContent !== state.label) labelEl.textContent = state.label;
  const resetBtn = $('#camera-reset-btn');
  if (resetBtn) resetBtn.hidden = Boolean(state.isDefault);
}

/** 切换至下一个 3D 摄像机预设视角并同步按钮文案。 */
function cycleArenaCameraPreset() {
  if (!stereo3DEnabled || !game?.stage3D?.cyclePresetView) return;
  game.stage3D.cyclePresetView();
  syncCameraControlBar();
}

/** 将 3D 摄像机俯仰与环绕角平滑归位至默认 45° 观察位。 */
function resetArenaCameraView() {
  if (!game?.stage3D?.resetView) return;
  game.stage3D.resetView();
  syncCameraControlBar();
}

// 战场用三字简称，读屏和商城保留完整名称与效果。商品和计费共用的目录不存界面文案。
const tacticalLabels = { revive_ankh: '复活章', star_magnet: '星吸仪', cosmic_nova: '清屏弹', aegis_tonic: '圣盾饮' };

/** 渲染右下角战术道具快捷栏（仅展示持有数量 > 0 的道具，避免空槽遮挡战场）。 */
function renderTacticalBar() {
  const bar = $('#battle-tactical-bar');
  const cSave = loadCommerceSave();
  const passActive = getStarPassStatus(cSave).active;
  if (game) {
    game.hasReviveAnkh = activeRun?.mode !== 'daily' && (cSave.survivorItems.revive_ankh || 0) > 0;
    game.hasStarPass = activeRun?.mode !== 'daily' && passActive;
  }
  if (!bar) return;
  if (activeRun?.mode === 'daily') {
    bar.hidden = true;
    bar.replaceChildren();
    return;
  }
  const ownedItems = SURVIVOR_TACTICAL_ITEMS.filter((item) => (cSave.survivorItems[item.id] || 0) > 0);
  bar.hidden = ownedItems.length === 0;
  bar.innerHTML = ownedItems.map((item) => {
    const count = cSave.survivorItems[item.id] || 0;
    const passive = item.id === 'revive_ankh';
    const shortName = tacticalLabels[item.id] || item.name;
    const label = `${item.name}（持有 ${count}）：${item.desc}`;
    return `<button type="button" class="tactical-slot ${passive ? 'is-passive' : ''}" ${passive ? 'disabled' : ''} data-tactical-slot="${item.id}" aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}">${passive ? '' : `<kbd>${item.keyHint}</kbd>`}<b style="color:${item.color}">${item.icon}</b><span>${shortName}</span><em>${count}</em></button>`;
  }).join('');
}

function canReturnToBattle() {
  return Boolean(menuLease?.resume && menuLease.game === game && !finished &&
    game?.state === 'paused' && activeRun?.mode !== 'daily' && !document.hidden);
}

/** 消耗并触发主动战术道具；库存不足或状态无需消耗时给出即时提示。 */
function triggerTacticalItem(itemId) {
  if (!game || finished || game.state !== 'playing' || activeRun?.mode === 'daily') return false;
  if (itemId === 'revive_ankh') {
    toast('不灭星魂章为被动守护，致命受击时自动满血复活。');
    return false;
  }
  const cSave = loadCommerceSave();
  if ((cSave.survivorItems[itemId] || 0) <= 0) {
    toast('道具库存为 0，可在星海商城补充。');
    return false;
  }
  let writeFailed = false;
  const applied = game.useTacticalItem(itemId, () => {
    writeFailed = !consumeTacticalItem(cSave, itemId) || !persistCommerceSave(cSave);
    return !writeFailed;
  });
  if (writeFailed) {
    toast('库存保存失败，道具未施放。请检查浏览器存储。');
    return false;
  }
  if (!applied) {
    toast('当前生命与护盾充沛，无需消耗该道具。');
    return false;
  }
  renderTacticalBar();
  return true;
}

/** 切换备战弹窗内的三个主分页（角色与模式 / 骨骼工坊 / 档案与排行）。 */
function showPage(page) {
  if (!['home', 'workshop', 'journal'].includes(page)) return;
  if (page !== currentPage) stopPrepShowcaseLoop();
  currentPage = page;
  $('#prep-title').textContent = page === 'journal' ? '档案与排行' : page === 'workshop' ? '骨骼工坊' : '备战';
  $$('.page-view').forEach((el) => { el.hidden = el.id !== `page-${page}`; });
  $$('.nav-link').forEach((el) => {
    const active = el.dataset.page === page;
    el.classList.toggle('active', active);
    if (active) el.setAttribute('aria-current', 'page');
    else el.removeAttribute('aria-current');
  });
  renderLobby();
  if (page === 'journal') refreshLeaderboard(activeLeaderboardMode);
  $('#prep-dialog').scrollTop = 0;
  observeShowcaseCanvases();
}

/** 切换选定的游戏模式（星海突围 / 无尽星潮 / 每日试炼）并刷新规则徽章与角色卡片。 */
function selectMode(next) {
  mode = next in modes ? next : 'standard';
  $$('.mode-tab').forEach((el) => {
    const active = el.dataset.mode === mode;
    el.classList.toggle('selected', active);
    el.setAttribute('aria-pressed', String(active));
  });
  const cfg = modes[mode];
  $('#mode-description').textContent = cfg.description;
  $('#play-button>span').textContent = game && !finished ? '重开新局' : '开始新局';
  renderCharacters();
  renderPrepBrief();
}

/** 将音效、减少动态效果、3D 舞台与自动升级开关状态同步到 DOM 与引擎实例。 */
function renderSettings() {
  document.body.classList.toggle('reduced-motion', reduceMotion());
  if (game) game.reducedMotion = reduceMotion();
  document.body.classList.toggle('stereo-3d-on', stereo3DEnabled);
  $$('.sound-toggle').forEach((el) => {
    el.innerHTML = icon(save.settings.sound ? 'sound' : 'mute');
    el.setAttribute('aria-label', save.settings.sound ? '关闭音效' : '开启音效');
    el.setAttribute('aria-pressed', String(save.settings.sound));
  });
  if ($('#setting-3d')) $('#setting-3d').checked = stereo3DEnabled;
  $('#setting-sound').checked = save.settings.sound;
  $('#setting-motion').checked = reduceMotion();
  $('#setting-motion').disabled = motionPreference.matches;
  if ($('#setting-quality')) $('#setting-quality').value = save.settings.quality || 'auto';
  $('#motion-status').textContent = motionPreference.matches ? '已跟随系统开启' : '减弱震屏、拖尾和展台动画';
  syncAutoUpgradeControls();
  if (stereo3DEnabled && game && !game.stage3D) {
    ensureArena3DModule();
  } else {
    game?.stage3D?.setEnabled(stereo3DEnabled);
  }
  syncCameraControlBar();
}

function clearHeroPreview() {
  clearTimeout(previewTimer);
  previewElapsed = Infinity;
  lastPreviewFrame = null;
  $('#hero-preview-skill')?.classList.remove('is-firing');
}

/** 每次预览只驱动详情模型。即使用户开启减动，姿态也会在预览结束后还原。 */
function triggerHeroShowcaseBurst() {
  const canvas = $('[data-turntable]');
  if (!canvas || !$('#prep-dialog').open || currentPage !== 'home') return;
  clearHeroPreview();
  previewElapsed = 0;
  $('#hero-preview-skill')?.classList.add('is-firing');
  portraitLoop.hover(null);
  portraitLoop.redraw(canvas);
  if (reduceMotion()) {
    previewTimer = setTimeout(() => {
      clearHeroPreview();
      portraitLoop.redraw(canvas);
    }, 1100);
  }
}

function drawHeroFallback(canvas, hero, t, yaw, burst, progress) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const size = Math.min(canvas.width, canvas.height);
  const x = canvas.width / 2;
  const y = canvas.height * .53;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (progress < 1) {
    ctx.save();
    ctx.globalAlpha = burst * .85;
    ctx.strokeStyle = hero.color;
    ctx.lineWidth = size * .025;
    ctx.beginPath();
    ctx.ellipse(x, y + size * .38, size * (.2 + .26 * progress), size * .10, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.translate(x, y + size * .38);
    const scale = size / 152;
    ctx.scale(scale, scale);
    drawCastOrbit2D(ctx, hero.id, 33 + 27 * progress, progress, reduceMotion(), .36);
    ctx.restore();
  }
  drawSkull(ctx, x, y - burst * size * .075, size * .86, hero.color, hero.id, t,
    Math.max(1, save.stats?.maxLevel || 1), { facing: yaw < 0 ? -1 : 1 });
}

// 形态、招式、提示和画像共用游戏中的首领档案。只在真正换阶时更新文字。
function previewBoss(canvas, now, still) {
  if (!still) bossCycleStart ??= now;
  // 回调时间戳可能略早于同一帧内点击「轮播」时的 performance.now()。
  const elapsed = Math.max(0, now - (bossCycleStart ?? now));
  const stage = pinnedBossStage || (still ? 1 : Math.floor(elapsed / 5400) % bossForms.length + 1);
  const card = canvas.closest('.boss-preview');
  const auto = card.querySelector('[data-boss-stage="0"]');
  if (auto.disabled !== still) {
    auto.disabled = still;
    auto.title = still ? '减少动态效果已开启，可手动切换形态' : '自动切换形态';
  }
  if (canvas.dataset.stage !== String(stage)) {
    const profile = bossForms[stage - 1];
    canvas.dataset.stage = String(stage);
    card.style.setProperty('--enemy-col', profile.color);
    card.querySelector('.boss-preview-name').textContent = bossNumbers[stage - 1] + ' · ' + profile.name;
    card.querySelector('.boss-preview-attack').textContent = profile.mechanicName;
    card.querySelector('.boss-preview-counter').textContent = profile.counterTip;
    for (const button of card.querySelectorAll('[data-boss-stage]')) {
      if (Number(button.dataset.bossStage) === stage) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    }
  }
  return stage;
}

function paintPortrait(canvas, now, still, placeholder = false) {
  const mod = !placeholder && stereo3DEnabled && arena3DModule;
  const t = still ? 0 : now * .001;
  const id = canvas.dataset.enemyPortrait;
  if (id) {
    const stage = id === 'boss' ? previewBoss(canvas, placeholder ? performance.now() : now, placeholder ? reduceMotion() : still) : 1;
    const rendered = mod && mod.render3DEnemyPortrait(canvas, id, t, stage, null, enemyYaw[id] || 0);
    const ok = rendered || renderEnemyPortrait2D(canvas, id, t, stage);
    canvas.hidden = !ok;
    if (canvas.nextElementSibling) canvas.nextElementSibling.hidden = ok;
    const mode = rendered ? '3d' : '2d';
    if (canvas.dataset.rendered !== mode) canvas.dataset.rendered = mode;
    return;
  }

  const hero = heroFor(canvas.dataset.portrait);
  const detail = Boolean(canvas.dataset.turntable);
  const yaw = detail ? portraitYaw[hero.id] : hoveredHero === hero.id ? hoverYaw : 0;
  const playing = detail && !placeholder && Number.isFinite(previewElapsed);
  if (playing) {
    // 只计真正绘制的时间，慢设备加载、切后台或滚屏都不能把一次预览直接跳过。
    if (lastPreviewFrame !== null) previewElapsed += Math.min(110, Math.max(0, now - lastPreviewFrame));
    lastPreviewFrame = now;
    if (previewElapsed >= 1100) clearHeroPreview();
  }
  const { burst, progress } = previewPose(playing ? previewElapsed : Infinity, still);
  const rendered = mod && mod.render3DSurvivorPortrait(canvas, hero.id, hero.color, t, yaw, null, burst, progress);
  if (!rendered) drawHeroFallback(canvas, hero, t, yaw, burst, progress);
  const mode = rendered ? '3d' : '2d';
  if (canvas.dataset.rendered === mode) return;
  canvas.dataset.rendered = mode;
  if (detail) {
    const label = rendered ? '3D 角色展台，可拖动或按左右方向键旋转，Home 键复位' : '角色立绘，可用左右方向键切换朝向，Home 键复位';
    canvas.setAttribute('aria-label', hero.name + ' ' + label);
    canvas.title = label;
    canvas.closest('.hero-stage-wrap').querySelector('.hero-turntable-hint').textContent = rendered ? '左右拖动旋转' : '左右滑动转身';
  }
}

/** 选卡只更换出战角色；永久唤醒有独立价格和操作，防止余额变化导致误扣骨片。 */
function renderCharacters() {
  const chosen = resolveActiveHeroId();
  const daily = mode === 'daily';
  const hero = heroFor(chosen);
  const owned = save.unlockedCharacters.includes(chosen);
  const arsenal = getHeroArsenalProfile(chosen);
  const elem = getHeroElementProfile(chosen);
  const awakening = getHeroSkillAwakening(chosen);
  const famSpec = getHeroFamiliarSpirit(chosen);
  const wakeSpec = getHeroDashWake(chosen);
  const roster = $('#character-cards');
  const focused = document.activeElement;
  const detail = $('#hero-story-whisper');
  const previousControl = detail.contains(focused) ? focused.id : '';
  const wasOpen = detail.querySelector('details')?.open;
  const previousHero = detail.querySelector('canvas')?.dataset.portrait;
  $('#character-count').textContent = daily ? '每日试炼固定小骨' : `${save.unlockedCharacters.length} / ${CHARACTERS.length} 已唤醒 · 全员可试玩`;
  const displayHeroes = [...CHARACTERS.filter((c) => c.supreme), ...CHARACTERS.filter((c) => !c.supreme)];
  // 保留每位英雄的原生按钮、焦点和已绘制的缩略图。
  for (const candidate of displayHeroes) {
    const { id, name, tier } = candidate;
    const unlocked = save.unlockedCharacters.includes(id);
    const selected = chosen === id;
    const locked = daily && !selected;
    const action = locked ? '试炼不可用' : unlocked ? '已唤醒' : '免费试玩';
    const element = getHeroElementProfile(id);
    let card = roster.querySelector(`[data-hero="${id}"]`);
    if (!card) {
      card = document.createElement('button');
      card.type = 'button';
      card.className = 'character-card';
      card.dataset.hero = id;
      card.style.setProperty('--element', element.color);
      card.innerHTML = `<canvas data-portrait="${id}" width="124" height="168" aria-hidden="true"></canvas>
        <span class="character-tag">${escapeHtml(tier)}</span>
        <span class="character-name">${escapeHtml(name)}</span>
        <span class="character-role">${escapeHtml(candidate.role || '星海旅人')}</span>`;
      roster.append(card);
    }
    card.disabled = locked;
    card.classList.toggle('selected', selected);
    card.setAttribute('aria-pressed', String(selected));
    card.setAttribute('aria-label', [name, tier, candidate.role, candidate.playstyle, element.name, action].join('，'));
  }
  clearHeroPreview();
  endTurntableDrag();
  detail.style.setProperty('--element', elem.color);
  const kitChips = !daily && famSpec && wakeSpec
    ? `<div class="hero-kit-chips" aria-label="本命星灵与冲刺星痕"><span class="hero-kit-chip" style="--kit-col:${famSpec.color}">${famSpec.glyph} ${escapeHtml(famSpec.name)}（Lv.${famSpec.awakenLevel} · 合击 ${escapeHtml(famSpec.unisonShortTag)}）</span><span class="hero-kit-chip" style="--kit-col:${wakeSpec.color}">${wakeSpec.glyph} ${escapeHtml(wakeSpec.shortTag)}</span></div>`
    : '';
  detail.innerHTML = `<div class="hero-stage-wrap">
      <canvas id="hero-model" data-portrait="${chosen}" data-turntable="1" width="304" height="412" role="img" tabindex="0" aria-label="${escapeHtml(hero.name)} 角色展台" aria-keyshortcuts="ArrowLeft ArrowRight Home"></canvas>
      <button type="button" id="hero-reset-view" title="复位视角 · Home" aria-label="复位角色视角"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11a8 8 0 1 1 2 6M4 4v7h7"/></svg></button>
      <small class="hero-turntable-hint" aria-hidden="true">左右拖动旋转</small>
    </div>
    <div class="hero-overview">
      <span class="hero-element">${escapeHtml(elem.name)}</span>
      <h3>${escapeHtml(hero.name)}</h3>
      <div class="hero-role-line"><b>${escapeHtml(hero.role)}</b><span>${escapeHtml(hero.playstyle)}</span></div>
      <dl class="hero-stats">${[['生命', hero.health], ['攻击', hero.attack], ['移速', hero.speed]].map(([key,value]) =>
        `<div><dt>${key}</dt><dd>${value}</dd></div>`).join('')}</dl>
      <strong class="hero-skill-name">${escapeHtml(hero.skillName)}</strong>
      <button type="button" id="hero-preview-skill" class="hero-preview-skill" aria-keyshortcuts="F" aria-label="预览战技，${escapeHtml(hero.skillName)}"><span aria-hidden="true">✦</span>预览战技 <kbd aria-hidden="true">F</kbd></button>
    </div>
    <details class="hero-loadout"${wasOpen && previousHero === chosen ? ' open' : ''}>
      <summary><b class="hero-weapon">${icon('weapon')}${escapeHtml(arsenal.weaponName)}</b><span>战技与共鸣</span></summary>
      <p><strong>${escapeHtml(hero.skillName)}</strong> · ${escapeHtml(hero.skillDesc)}</p>
      ${kitChips}
      <p>${escapeHtml(hero.talent)} · ${escapeHtml(awakening.awakenedName)}</p><p>${escapeHtml(HERO_AFFINITIES[chosen]?.badge || '')}</p>
    </details>`;
  if (previousControl) document.getElementById(previousControl)?.focus({ preventScroll: true });
  const affordable = save.bones >= hero.unlockCost;
  const unlock = $('#unlock-hero');
  unlock.hidden = owned || daily;
  unlock.disabled = !affordable;
  unlock.textContent = `唤醒 · ${number(hero.unlockCost)} 骨片`;
  unlock.setAttribute('aria-label', `永久唤醒${hero.name}，消耗 ${hero.unlockCost} 骨片`);
  $('#prep-run-note').textContent = `${hero.name} · ${owned ? modes[mode].name : '免费试玩'}`;
  observeShowcaseCanvases();
}

// 与商城共用同源锁。锁内重读价格与解锁状态，写入成功前不替换当前页面的存档。
async function spendBones(button, action) {
  const commit = () => {
    if (!button.isConnected || !$('#prep-dialog').open) return null;
    const latest = loadSave();
    const result = action(latest);
    if (result.ok && !persistSave(latest)) {
      toast('无法保存本次操作，请检查浏览器存储。');
      return null;
    }
    save = latest;
    if (result.ok) scheduleCloudSync();
    else toast(result.reason);
    return result;
  };
  button.disabled = true;
  try {
    return navigator.locks ? await navigator.locks.request(WALLET_MUTATION_LOCK, commit) : commit();
  } catch (error) {
    toast('操作未确认，请重新打开备战页核对余额。');
    console.error('无法确认本地骨片变更', error.name);
    return null;
  } finally {
    button.disabled = false;
  }
}

window.addEventListener('storage', (event) => {
  if (event.key !== SAVE_KEY || event.newValue == null || warnedStorage) return;
  save = loadSave();
  if ($('#prep-dialog').open) renderLobby();
  else updateShell();
});

$('#unlock-hero').addEventListener('click', async (event) => {
  const chosen = resolveActiveHeroId();
  if (mode === 'daily' || save.unlockedCharacters.includes(chosen)) return;
  const hero = heroFor(chosen);
  if (!window.confirm(`花费 ${number(hero.unlockCost)} 骨片永久唤醒「${hero.name}」？`)) return;
  const outcome = await spendBones(event.currentTarget, (latest) => {
    if (chosen !== resolveActiveHeroId() || currentPage !== 'home') return { ok: false, reason: '出战角色已切换，请重新选择。' };
    const result = unlockCharacter(latest, chosen);
    if (result.ok) latest.selectedCharacter = chosen;
    return result;
  });
  if (!outcome) return;
  if (outcome.ok) trialHeroId = '';
  renderLobby();
  if (!outcome.ok) return;
  $('#play-button').focus({ preventScroll: true });
  toast(`${hero.name}已永久唤醒${outcome.unlockedAchievements?.length ? '，达成全角色成就并获赠 80 骨片' : ''}。`);
});

/** 计算指定成就的当前完成进度与目标阈值二元组。 */
function goalProgress(id) {
  const s = save.stats;
  const mapping = {
    first_run: [s.runs, 1],
    kill100: [s.kills, 100],
    kill1000: [s.kills, 1000],
    boss1: [s.bosses, 1],
    level10: [s.maxLevel, 10],
    survive180: [Math.floor(s.bestTime), 180],
    win: [s.wins, 1],
    allheroes: [save.unlockedCharacters.length, CHARACTERS.length],
  };
  return mapping[id] || [0, 1];
}

/** 渲染备战页下一项待达成成就的进度卡片。 */
function renderGoal() {
  const goal = ACHIEVEMENTS.find((item) => !save.achievements.includes(item.id));
  if (!goal) {
    $('#next-goal').innerHTML = '<div class="goal-name"><b>全部成就已达成</b><span>8 / 8</span></div><p class="goal-desc">继续推进无限星章冲击更高全站排行纪录。</p><div class="goal-progress"><i style="width:100%"></i></div>';
    return;
  }
  const [now, total] = goalProgress(goal.id);
  const pct = Math.min(100, (now / Math.max(1, total)) * 100);
  $('#next-goal').innerHTML = `<div class="goal-name"><b>下一目标 · ${escapeHtml(goal.name)}</b><span>+${goal.reward} 骨片</span></div><p class="goal-desc">${escapeHtml(goal.description)}（${number(Math.min(now, total))} / ${number(total)}）</p><div class="goal-progress"><i style="width:${pct}%"></i></div>`;
}

/** 渲染备战页的三段式出战简报，把模式节奏、首领节点和角色操作焦点压缩成一眼可读的选择依据。 */
function renderPrepBrief() {
  const touch = matchMedia('(pointer: coarse)').matches;
  const brief = {
    standard: {
      loop: '收集星屑升级，穿越八大星域。胜利后可继续远航。',
      beat: '01:30 首领试探，05:00 破晓决战。',
      controls: touch ? '左侧拖动移动，右侧冲刺和战技。' : '空格冲刺 · F 战技 · U 自动升级',
    },
    endless: {
      loop: '用走位维持连斩，让每次升级都补上短板。',
      beat: '每 01:45 提升一阶星潮，别把冲刺交空。',
      controls: touch ? '左侧控制走位，右侧调整视角和释放战技。' : '空格冲刺 · F 战技 · V 调整视角',
    },
    daily: {
      loop: '固定小骨与种子，靠路线和取舍赢下同一张题。',
      beat: '工坊停用，首个首领前优先补足生存。',
      controls: touch ? '左侧拖动移动，点选升级卡。' : '方向键移动 · 1 / 2 / 3 选升级 · Esc 暂停',
    },
  }[mode] || null;
  if (!brief) return;
  const root = $('#prep-brief');
  if (!root) return;
  $('#prep-brief-loop').textContent = brief.loop;
  $('#prep-brief-beat').textContent = brief.beat;
  $('#prep-brief-controls').textContent = brief.controls;
}

/** 渲染骨骼工坊的永久属性强化卡片、超武进化配方、战场四大星界圣物、八大星域阶梯生态与星海奇遇。 */
function renderWorkshop() {
  $('#workshop-cards').innerHTML = META_UPGRADES.map((item) => {
    const level = save.meta[item.id] || 0;
    const full = level >= item.max;
    const cost = metaCost(item.id, level);
    return `<article class="workshop-card"><div class="workshop-card-top"><div class="workshop-icon" style="color:${item.color}">${symbols[item.icon] || '✦'}</div><div><h2>${escapeHtml(item.name)}</h2><small>Lv.${level} / ${item.max}</small></div></div><p>${escapeHtml(item.description)}</p><div class="upgrade-pips" aria-label="${level} / ${item.max} 级">${Array.from({ length: item.max }, (_, i) => `<i class="${i < level ? 'filled' : ''}"></i>`).join('')}</div><button type="button" class="purchase-button" data-buy="${item.id}" ${full ? 'disabled' : ''}><span>${full ? '已满级' : `强化 Lv.${level + 1}`}</span><span>${full ? '✓' : `${icon('bone')} ${number(cost)}`}</span></button></article>`;
  }).join('');

  const recipeGrid = $('.recipe-grid');
  if (recipeGrid) {
    const recipeBadges = ['◉ + ↗', 'ϟ + ϟ', '✦ + ⋔', '❖ + ✹', '➶ + ✧', '⬡ + ♥', '♦ + ♧', '◎ + ↔'];
    recipeGrid.innerHTML = SYNERGIES.map((item, index) => {
      const reqText = Object.entries(item.requirements)
        .map(([id, lvl]) => `${UPGRADES.find((u) => u.id === id)?.name || id} Lv.${lvl}`)
        .join(' + ');
      return `<article><span style="color:${item.color}">${recipeBadges[index] || '✦ + ✧'}</span><h3>${escapeHtml(item.name)}</h3><p>${escapeHtml(reqText)}</p><small>${escapeHtml(item.description)}</small></article>`;
    }).join('');
  }

  const duetGrid = $('#hyper-duet-grid');
  if (duetGrid) {
    const duetCards = HYPER_WEAPON_DUETS.map((duet) => `<article class="resonance-tree-card" style="--res-col:${duet.color}"><span class="biome-tier-pill" style="color:${duet.color}">${duet.glyph} ${escapeHtml(duet.pairLabel)}</span><h3>${escapeHtml(duet.name)}</h3><p>${escapeHtml(duet.summary)}</p></article>`);
    duetCards.push(`<article class="resonance-tree-card is-pantheon" style="--res-col:${QUAD_HYPER_APOTHEOSIS.color}"><span class="biome-tier-pill" style="color:${QUAD_HYPER_APOTHEOSIS.color}">${QUAD_HYPER_APOTHEOSIS.glyph} ${escapeHtml(QUAD_HYPER_APOTHEOSIS.requirementLabel)}</span><h3>${escapeHtml(QUAD_HYPER_APOTHEOSIS.name)}</h3><p>${escapeHtml(QUAD_HYPER_APOTHEOSIS.summary)}</p></article>`);
    duetGrid.innerHTML = duetCards.join('');
  }

  const reactionGrid = $('#elemental-reaction-grid');
  if (reactionGrid) {
    const rxCards = ELEMENTAL_SYMPHONY_REACTIONS.map((rx) => `<article class="resonance-tree-card" style="--res-col:${rx.color}"><span class="biome-tier-pill" style="color:${rx.color}">${rx.glyph} ${escapeHtml(rx.formulaLabel)}</span><h3>${escapeHtml(rx.name)}</h3><p>${escapeHtml(rx.summary)}</p></article>`);
    rxCards.push(`<article class="resonance-tree-card is-pantheon" style="--res-col:${ELEMENTAL_GRAND_CONVERGENCE.color}"><span class="biome-tier-pill" style="color:${ELEMENTAL_GRAND_CONVERGENCE.color}">${ELEMENTAL_GRAND_CONVERGENCE.glyph} ${escapeHtml(ELEMENTAL_GRAND_CONVERGENCE.requirementLabel)}</span><h3>${escapeHtml(ELEMENTAL_GRAND_CONVERGENCE.name)}</h3><p>${escapeHtml(ELEMENTAL_GRAND_CONVERGENCE.summary)}</p></article>`);
    reactionGrid.innerHTML = rxCards.join('');
  }

  const dashGrid = $('#astral-dash-grid');
  if (dashGrid) {
    dashGrid.innerHTML = ASTRAL_DASH_WAKES.map((dw) => `<article class="resonance-tree-card" style="--res-col:${dw.color}"><span class="biome-tier-pill" style="color:${dw.color}">${dw.glyph} ${escapeHtml(dw.shortTag)}</span><h3>${escapeHtml(dw.name)}</h3><p>${escapeHtml(dw.summary)}</p></article>`).join('');
  }

  const comboExpGrid = $('#combo-expedition-grid');
  if (comboExpGrid) {
    const ceCards = ASTRAL_COMBO_TIERS.map((ct) => `<article class="resonance-tree-card" style="--res-col:${ct.color}"><span class="biome-tier-pill" style="color:${ct.color}">${ct.glyph} ${ct.minCombo}+ 连斩 · ${escapeHtml(ct.shortTag)}</span><h3>${escapeHtml(ct.name)}</h3><p>${escapeHtml(ct.summary)}</p></article>`);
    for (const ms of ASTRAL_EXPEDITION_MILESTONES) {
      ceCards.push(`<article class="resonance-tree-card ${ms.tier === 3 ? 'is-pantheon' : ''}" style="--res-col:${ms.color}"><span class="biome-tier-pill" style="color:${ms.color}">${ms.glyph} ${ms.requiredBiomes}/8 星域 · ${escapeHtml(ms.shortTag)}</span><h3>${escapeHtml(ms.name)}</h3><p>${escapeHtml(ms.summary)}</p></article>`);
    }
    ceCards.push(`<article class="resonance-tree-card" style="--res-col:#38bdf8"><span class="biome-tier-pill" style="color:#38bdf8">◈ 陨星秘匣 · 16s 双元素护航</span><h3>3D 星匣浮游翼炮</h3><p>开启任意陨星秘匣即部署 16 秒 3D 浮游翼炮（最多双翼环绕），每 0.75 秒交替点射本命属性与伴生星灵元素微束，优先破除首领与星冕统领护幕。</p></article>`);
    comboExpGrid.innerHTML = ceCards.join('');
  }

  const shrineSigilGrid = $('#shrine-sigil-grid');
  if (shrineSigilGrid) {
    const ssCards = ASTRAL_SHRINE_BLESSINGS.map((sb) => `<article class="resonance-tree-card" style="--res-col:${sb.color}"><span class="biome-tier-pill" style="color:${sb.color}">${sb.glyph} 圣坛永久圣印 · ${escapeHtml(sb.shortTag)}</span><h3>${escapeHtml(sb.name)}</h3><p>${escapeHtml(sb.summary)}</p></article>`);
    ssCards.push(`<article class="resonance-tree-card is-pantheon" style="--res-col:${ASTRAL_SHRINE_TRINITY.color}"><span class="biome-tier-pill" style="color:${ASTRAL_SHRINE_TRINITY.color}">${ASTRAL_SHRINE_TRINITY.glyph} 3/3 圣坛共鸣 · ${escapeHtml(ASTRAL_SHRINE_TRINITY.shortTag)}</span><h3>${escapeHtml(ASTRAL_SHRINE_TRINITY.name)}</h3><p>${escapeHtml(ASTRAL_SHRINE_TRINITY.summary)}</p></article>`);
    for (const sg of CHAMPION_TROPHY_SIGILS) {
      ssCards.push(`<article class="resonance-tree-card" style="--res-col:${sg.color}"><span class="biome-tier-pill" style="color:${sg.color}">${sg.glyph} 冠冕战利魂印 · ${escapeHtml(sg.shortTag)}</span><h3>${escapeHtml(sg.name)}</h3><p>${escapeHtml(sg.summary)}</p></article>`);
    }
    ssCards.push(`<article class="resonance-tree-card is-pantheon" style="--res-col:${CHAMPION_GRAND_REGALIA.color}"><span class="biome-tier-pill" style="color:${CHAMPION_GRAND_REGALIA.color}">${CHAMPION_GRAND_REGALIA.glyph} 4/4 魂印齐聚 · ${escapeHtml(CHAMPION_GRAND_REGALIA.shortTag)}</span><h3>${escapeHtml(CHAMPION_GRAND_REGALIA.name)}</h3><p>${escapeHtml(CHAMPION_GRAND_REGALIA.summary)}</p></article>`);
    shrineSigilGrid.innerHTML = ssCards.join('');
  }

  const nexusGrid = $('#elemental-nexus-grid');
  if (nexusGrid) {
    nexusGrid.innerHTML = ELEMENTAL_RESONANCE_NEXUSES.map((nx) => `<article class="resonance-tree-card" style="--res-col:${nx.color}"><span class="biome-tier-pill" style="color:${nx.color}">${nx.glyph} ${escapeHtml(nx.shortTag)} · ${nx.duration}s</span><h3>${escapeHtml(nx.name)}</h3><p>${escapeHtml(nx.summary)}</p></article>`).join('');
  }

  const turretGrid = $('#guardian-turret-grid');
  if (turretGrid) {
    turretGrid.innerHTML = BIOME_GUARDIAN_TURRETS.map((tr) => `<article class="resonance-tree-card" style="--res-col:${tr.color}"><span class="biome-tier-pill" style="color:${tr.color}">${tr.glyph} ${escapeHtml(tr.shortTag)} · ${tr.duration}s</span><h3>${escapeHtml(tr.name)}</h3><p>${escapeHtml(tr.summary)}</p></article>`).join('');
  }

  const familiarGrid = $('#familiar-spirit-grid');
  if (familiarGrid) {
    familiarGrid.innerHTML = ASTRAL_FAMILIAR_SPIRITS.map((sp) => {
      const unison = FAMILIAR_UNISON_ULTIMATES.find((u) => u.spiritId === sp.id);
      const unisonLine = unison ? `<small>[F] 合击奥义「${escapeHtml(unison.name)}」：${escapeHtml(unison.summary)}</small>` : '';
      return `<article class="resonance-tree-card" style="--res-col:${sp.color}"><span class="biome-tier-pill" style="color:${sp.color}">${sp.glyph} ${escapeHtml(sp.heroLabel)}</span><h3>${escapeHtml(sp.name)}</h3><p>${escapeHtml(sp.summary)}</p>${unisonLine}</article>`;
    }).join('');
  }

  const championGrid = $('#elemental-champion-grid');
  if (championGrid) {
    championGrid.innerHTML = ELEMENTAL_CHAMPION_AFFIXES.map((ch) => `<article class="resonance-tree-card" style="--res-col:${ch.color}"><span class="biome-tier-pill" style="color:${ch.color}">${ch.glyph} ${escapeHtml(ch.weakLabel)}</span><h3>${escapeHtml(ch.name)}</h3><p>${escapeHtml(ch.summary)}</p></article>`).join('');
  }

  const bossGrid = $('#infinite-boss-grid');
  if (bossGrid) {
    bossGrid.innerHTML = INFINITE_BOSS_LINEAGES.map((b) => {
      const ward = BOSS_ELEMENTAL_WARDS[b.mechanicId];
      const wardLine = ward ? ` · 第 8+ 阶「${ward.name}」（${ward.weakLabel}）` : '';
      return `<article class="boss-showcase-card" style="--boss-col:${b.color}"><span class="biome-tier-pill" style="color:${b.color}">♛ 绝技 · ${escapeHtml(b.mechanicName)}</span><h3>${escapeHtml(b.name)}</h3><p>${escapeHtml(b.title)}${escapeHtml(wardLine)}</p><small>${escapeHtml(b.counterTip)}</small></article>`;
    }).join('');
  }

  const resonanceGrid = $('#relic-resonance-grid');
  if (resonanceGrid) {
    const branchCards = ASTRAL_RELIC_RESONANCES.map((br) => `<article class="resonance-tree-card" style="--res-col:${br.color}"><span class="biome-tier-pill" style="color:${br.color}">✦ ${escapeHtml(br.pairLabel)}</span><h3>${escapeHtml(br.name)}</h3><p>Ⅰ阶「${escapeHtml(br.tier1Name)}」：${escapeHtml(br.tier1Summary)}</p><small>Ⅱ阶「${escapeHtml(br.tier2Name)}」：${escapeHtml(br.tier2Summary)}</small></article>`);
    branchCards.push(`<article class="resonance-tree-card is-pantheon" style="--res-col:${ASTRAL_PANTHEON_APEX.color}"><span class="biome-tier-pill" style="color:${ASTRAL_PANTHEON_APEX.color}">♛ ${escapeHtml(ASTRAL_PANTHEON_APEX.requirementLabel)}</span><h3>${escapeHtml(ASTRAL_PANTHEON_APEX.name)}</h3><p>${escapeHtml(ASTRAL_PANTHEON_APEX.summary)}</p><small>第 4+ 阶飞升首领掉落「真·星神遗物」，单枚直充 +2 共鸣点加速进阶</small></article>`);
    resonanceGrid.innerHTML = branchCards.join('');
  }

  const covGrid = $('#covenant-trial-grid');
  if (covGrid) {
    covGrid.innerHTML = ASTRAL_COVENANT_TRIALS.map((cov) => `<article class="covenant-trial-card" style="--cov-col:${cov.color}"><span class="biome-tier-pill" style="color:${cov.color}">❖ 第 4+ 星章 · ${cov.duration}s 试炼</span><h3>${escapeHtml(cov.name)}</h3><p>风险：${escapeHtml(cov.riskText)}</p><small>祝福：${escapeHtml(cov.rewardText)}</small></article>`).join('');
  }

  const relicGrid = $('#astral-relic-grid');
  if (relicGrid) {
    relicGrid.innerHTML = ASTRAL_FIELD_RELICS.map((rel) => {
      const svgId = RELIC_ICON_MAP[rel.id] || 'star';
      return `<article class="relic-showcase-card" style="--rel-col:${rel.color}"><span class="relic-card-icon" style="color:${rel.color}">${icon(svgId)}</span><h3>${escapeHtml(rel.name)}</h3><p>${escapeHtml(rel.summary)}</p><small>${escapeHtml(rel.lore)}</small></article>`;
    }).join('');
  }

  const biomeGrid = $('#biome-ecology-grid');
  if (biomeGrid) {
    biomeGrid.innerHTML = Object.values(BIOME_MONSTER_PROFILES).map((bp) => {
      const multPct = Math.round(bp.hpMul * 100);
      const wonder = BIOME_SCENIC_WONDERS[bp.id];
      const wonderTag = wonder ? ` · 地标「${wonder.name}」` : '';
      return `<article class="biome-showcase-card" style="--bio-col:${bp.crestColor}"><span class="biome-tier-pill" style="color:${bp.crestColor}">${escapeHtml(bp.tierLabel)} · ${multPct}%强度</span><h3>${escapeHtml(bp.lineage)}</h3><p>词条「${escapeHtml(bp.traitName)}」· 经验 ×${bp.xpMul.toFixed(2)}${escapeHtml(wonderTag)}</p><small>${escapeHtml(bp.traitDesc)}</small></article>`;
    }).join('');
  }

  const phenomGrid = $('#celestial-phenomenon-grid');
  if (phenomGrid) {
    phenomGrid.innerHTML = CHAPTER_CELESTIAL_PHENOMENA.map((ph) => `<article class="celestial-showcase-card" style="--cel-col:${ph.color}"><span class="biome-tier-pill" style="color:${ph.color}">✦ ${ph.duration}s 天象</span><h3>${escapeHtml(ph.name)}</h3><p>${escapeHtml(ph.effect)}</p></article>`).join('');
  }

  const wonderGrid = $('#astral-wonder-grid');
  if (wonderGrid) {
    wonderGrid.innerHTML = [...ASTRAL_WONDERS_LORE, ...WORLD_EVENTS_LORE].map((w) => `<article><span>${escapeHtml(w.symbol)}</span><h3>${escapeHtml(w.name)}</h3><p>${escapeHtml(w.effect)}</p></article>`).join('');
  }
}

function bossStageControls() {
  return `<div class="boss-stage-pills" role="group" aria-label="首领形态">
    <button type="button" class="boss-stage-btn" data-boss-stage="0" aria-pressed="${!pinnedBossStage}">轮播</button>
    ${bossForms.map(({ stage, name }, i) => `<button type="button" class="boss-stage-btn" data-boss-stage="${stage}"
      aria-label="${bossNumbers[i]} ${escapeHtml(name)}" aria-pressed="${pinnedBossStage === stage}">${bossNumbers[i]}</button>`).join('')}
  </div><p class="boss-preview-counter"></p>`;
}

/** 渲染冒险档案、排行榜和怪物图鉴。 */
function renderJournal() {
  const stats = [
    ['冒险场次', number(save.stats.runs)],
    ['累计击败', number(save.stats.kills)],
    ['最长生存', formatTime(save.stats.bestTime)],
    ['最高得分', number(save.stats.bestScore)],
  ];
  $('#stats-grid').innerHTML = stats.map(([label, value]) => `<div class="stat-card"><span>${escapeHtml(label)}</span><b>${value}</b></div>`).join('');

  const jl = $('#journal-leaderboard');
  if (jl && !jl.innerHTML.trim()) {
    jl.innerHTML = renderLeaderboardHtml(leaderboardEntries, false);
  }

  $('#achievement-count').textContent = `${save.achievements.length} / ${ACHIEVEMENTS.length} 已达成`;
  $('#achievement-cards').innerHTML = ACHIEVEMENTS.map((item) => {
    const unlocked = save.achievements.includes(item.id);
    return `<article class="achievement-card ${unlocked ? 'unlocked' : ''}"><span>${symbols[item.icon] || '✦'}</span><h3>${escapeHtml(item.name)}</h3><p>${escapeHtml(item.description)}</p><small>${unlocked ? '已达成' : '奖励'} · +${item.reward} 骨片</small></article>`;
  }).join('');

  const chronicles = getUnlockedChronicles(save);
  const unlockedChronicles = chronicles.filter((c) => c.unlocked).length;
  if ($('#chronicle-count')) {
    $('#chronicle-count').textContent = `${unlockedChronicles} / ${chronicles.length} 已解锁`;
  }
  if ($('#chronicle-cards')) {
    $('#chronicle-cards').innerHTML = chronicles.map((item) => `<article class="chronicle-card ${item.unlocked ? 'unlocked' : 'locked'}"><div class="chronicle-head"><span>${escapeHtml(item.chapter)}</span><small>${item.unlocked ? '已记录' : escapeHtml(item.unlockHint)}</small></div><h3>${escapeHtml(item.title)}</h3><p>${item.unlocked ? escapeHtml(item.body) : '达成里程碑后自动解锁该章节记录。'}</p></article>`).join('');
  }

  const combinedRuns = cloudUser && cloudRuns.length ? cloudRuns : save.history;
  $('#history-list').innerHTML = combinedRuns.length
    ? renderRunHistory(combinedRuns.slice(0, 10))
    : '<div class="empty-state">完成首局冒险后会在这里展示战绩。</div>';

  $('#enemy-cards').innerHTML = ENEMIES.map((enemy) => {
    const minLvl = Number(enemy.minLevel) || 1;
    const isBoss = enemy.id === 'boss';
    const size = isBoss ? 240 : 112;
    const elem = getEnemyElementProfile(enemy.id);
    const notes = [getEnemyCounterTactic(enemy.id), ENEMY_LORE[enemy.id], getEnemyDawnOriginStory(enemy.id),
      getBestiaryPedestalNote(enemy.id), getEnemyStarTrophyNote(enemy.id, save.stats), getEnemyPeaceEpilogue(enemy.id, save)];
    const info = isBoss
      ? `<div class="boss-preview-copy"><small>${escapeHtml(enemy.name)} · 首领</small>
           <h3 class="boss-preview-name"></h3><strong class="boss-preview-attack"></strong></div>`
      : `<div><h3>${escapeHtml(enemy.name)} <span class="enemy-level-pill">Lv.${minLvl}+</span>
           <span class="enemy-elem-pill" style="--elem-col:${elem.color}">${escapeHtml(elem.shortTag)}</span>
           <small>${escapeHtml(enemy.title)} · ${escapeHtml(elem.attackSkill)}</small></h3><p>${escapeHtml(enemy.tip)}</p></div>`;
    return `<article class="enemy-card${isBoss ? ' boss-preview' : ''}" data-enemy-id="${enemy.id}" data-elem-id="${elem.id}" style="--enemy-col:${enemy.color}">
      <div class="enemy-avatar" style="color:var(--enemy-col)">
        <canvas data-enemy-portrait="${enemy.id}" width="${size}" height="${size}" aria-hidden="true"></canvas>
        <span class="enemy-glyph">${isBoss ? '♛' : (elem.icon || '◉')}</span>
      </div>${info}${isBoss ? bossStageControls() : ''}
      <details><summary>战术与故事</summary>${notes.filter(Boolean).map(line=>`<p>${escapeHtml(line)}</p>`).join('')}</details>
    </article>`;
  }).join('');
  const bar = $('#bestiary-filter-bar');
  if (!bar.childElementCount) {
    for (const group of [{ id: 'all', name: '全部' }, ...BESTIARY_GROUPS]) {
      const button = document.createElement('button');
      const all = group.id === 'all';
      button.type = 'button';
      button.className = 'workshop-filter-btn' + (all ? ' active' : '');
      button.dataset.enemyCat = group.id;
      button.setAttribute('aria-pressed', String(all));
      button.textContent = group.name;
      const total = document.createElement('small');
      total.textContent = String(all ? ENEMIES.length : ENEMIES.filter(enemy =>
        group.elements.includes(getEnemyElementProfile(enemy.id).id)).length);
      button.append(total);
      bar.append(button);
    }
  }
  const activeEnemyCat = bar.querySelector('.active')?.dataset.enemyCat || 'all';
  applyBestiaryFilter(activeEnemyCat);
  observeShowcaseCanvases();
}

/** 刷新备战大厅顶栏骨片钱包及当前活动分页视图。 */
function renderLobby() {
  $('#wallet').textContent = number(save.bones);
  renderSettings();
  updateShell();
  if (currentPage === 'home') {
    renderCharacters();
    renderGoal();
    renderPrepBrief();
    const day = getDailyKey();
    const best = save.dailyBests[day];
    const alm = getDailyAlmanac(day);
    $('#daily-date').textContent = `今日试炼 · ${day.slice(5).replace('-', '/')}`;
    $('#daily-score').textContent = best ? `今日最高 ${number(best.score)} 分` : '今日暂无纪录';
    if ($('#daily-almanac')) {
      $('#daily-almanac').textContent = `${alm.constellation} · ${alm.omen}`;
    }
  } else if (currentPage === 'workshop') {
    renderWorkshop();
  } else if (currentPage === 'journal') {
    renderJournal();
  }
}

/** 根据当前存活秒数与无限星章状态计算下一首领降临进度（突破破晓后无缝衔接第 4..∞ 阶飞升首领）。 */
function computeMilestoneProgress(hud) {
  if (hud.boss) {
    return { label: `首领激战 · ${hud.boss.name}`, pct: 100, isBoss: true };
  }
  const t = Math.max(0, hud.time || 0);
  if (t < 90) return { label: '首领 I · 01:30', pct: (t / 90) * 100, isBoss: false };
  if (t < 180) return { label: '首领 II · 03:00', pct: ((t - 90) / 90) * 100, isBoss: false };
  if (t < 300) return { label: '破晓首领 · 05:00', pct: ((t - 180) / 120) * 100, isBoss: false };
  const extraElapsed = (t - 300) % 105;
  const nextStage = 4 + Math.floor((t - 300) / 105);
  const remain = Math.max(1, Math.ceil(105 - extraElapsed));
  return { label: `飞升首领 ${nextStage} · ${remain}s`, pct: (extraElapsed / 105) * 100, isBoss: false };
}

/** 接收引擎每帧战局状态回调，驱动单行微胶囊 HUD、无限星章徽章、圣物增益胶囊与折叠详情抽屉。 */
function onHud(hud) {
  currentHud = hud;
  if (hud.time >= 9 && !$('#battle-tutorial').hidden) $('#battle-tutorial').hidden = true;
  if (activeRun?.runId) {
    const isPlaying = game?.state === 'playing' && !finished && !menuLease && !shellOverlayOpen && !shellExpanded && !document.hidden && !$$('dialog[open]').length;
    if (festivalHub) {
      festivalHub.tick({ sessionId: activeRun.runId, time: hud.time, playing: isPlaying, usable: false });
    } else {
      const now = new Date();
      const activeIds = getActiveFestivals(now).map((f) => f.id);
      liteRewardTracker.track({
        sessionId: activeRun.runId,
        time: hud.time,
        playing: isPlaying,
        visible: !document.hidden,
        activeFestivalIds: activeIds,
        date: now,
      });
      if (performance.now() - liteRewardLastCheck > 1000) {
        liteRewardLastCheck = performance.now();
        syncLiteRewardSummary();
      }
    }
  }

  $('#health-label').textContent = `${Math.ceil(hud.hp)}`;
  $('#health-fill').style.width = `${Math.max(0, hud.hp / Math.max(1, hud.maxHp)) * 100}%`;
  $('.hud-status-card')?.classList.toggle('is-low-hp', hud.maxHp > 0 && hud.hp / hud.maxHp < 0.3);
  $('#time-label').textContent = formatTime(hud.time);
  $('#wave-label').textContent = `第 ${hud.wave} 波`;
  $('#kills-label').textContent = number(hud.kills);
  $('#score-label').textContent = number(hud.score);
  $('#level-label').textContent = `LV.${hud.level}`;
  $('#xp-label').textContent = `${Math.floor(hud.xp)} / ${hud.xpNext}`;
  $('#xp-fill').style.width = `${Math.min(100, (hud.xp / Math.max(1, hud.xpNext)) * 100)}%`;

  const chapterNum = Math.max(1, Number(hud.chapter) || 1);
  const chapterPill = $('#chapter-pill');
  if (chapterPill) {
    chapterPill.textContent = `${hud.dawnCleared ? '☀' : ''}第${chapterNum}章`;
    chapterPill.classList.toggle('is-dawn', Boolean(hud.dawnCleared));
  }

  const modeName = modes[activeRun?.mode || mode]?.name || '星海突围';
  if ($('#drawer-wave-mode')) $('#drawer-wave-mode').textContent = `第 ${hud.wave} 波 · ${modeName}`;
  if ($('#drawer-kills-score')) $('#drawer-kills-score').textContent = `击败 ${number(hud.kills)} · 得分 ${number(hud.score)}`;
  if ($('#drawer-chapter-info')) {
    const tierInfo = hud.biome?.tierLabel ? ` · ${hud.biome.tierLabel}` : '';
    const lineageInfo = hud.biome?.lineage ? ` · ${hud.biome.lineage}` : '';
    $('#drawer-chapter-info').textContent = `第 ${chapterNum} 星章${tierInfo}${lineageInfo}`;
  }
  if ($('#drawer-biome-info') && hud.biome) {
    const bonusTxt = hud.bonusBones > 0 ? ` · +${number(hud.bonusBones)}骨片` : '';
    const wonderTxt = hud.biome.wonderName ? ` · ${hud.biome.wonderName}` : '';
    $('#drawer-biome-info').textContent = `${hud.biome.name}${wonderTxt} (${hud.biome.shortBuff})${bonusTxt}`;
    $('#drawer-biome-info').style.color = hud.biome.color || '#8ef2c8';
    const arena = $('#arena');
    if (arena) {
      arena.dataset.biome = hud.biome.id || '';
      arena.style.setProperty('--biome-atmos-color', hud.biome.color || '#7ed8ff');
    }
  }

  const ms = computeMilestoneProgress(hud);
  const msHud = $('#milestone-hud');
  if (msHud) {
    msHud.classList.toggle('is-boss', ms.isBoss);
    $('#milestone-label').textContent = ms.label;
    $('#milestone-fill').style.width = `${Math.min(100, Math.max(0, ms.pct))}%`;
  }

  const skillCd = Number(hud.skillCooldown) || 0;
  const skillMax = Math.max(0.01, Number(hud.skillMax) || 11.5);
  const skillReady = skillCd <= 0;
  const skillBtn = $('#skill-button');
  if (skillBtn) {
    const skillAwakened = Boolean(hud.skillAwakened);
    skillBtn.classList.toggle('is-ready', skillReady);
    skillBtn.classList.toggle('is-awakened', skillAwakened);
    if ($('#skill-btn-title')) $('#skill-btn-title').textContent = skillAwakened ? (HERO_SKILL_AWAKENINGS[game?.characterId]?.shortLabel || '神技') : '战技';
    skillBtn.setAttribute('aria-label', `${hud.skillName || '释放英雄觉醒战技'}（快捷键 F）`);
    if ($('#skill-label')) $('#skill-label').textContent = !skillReady ? `${skillCd.toFixed(1)}s` : (touchControls() ? '就绪' : 'F');
    if ($('#skill-shade')) $('#skill-shade').style.transform = `scaleY(${Math.min(1, skillCd / skillMax)})`;
  }

  const dashReady = hud.dashCooldown <= 0;
  $('#dash-button')?.classList.toggle('is-ready', dashReady);
  $('#dash-label').textContent = !dashReady ? `${hud.dashCooldown.toFixed(1)}s` : (touchControls() ? '就绪' : 'SPACE');
  $('#dash-shade').style.transform = `scaleY(${Math.min(1, hud.dashCooldown / Math.max(0.01, hud.dashMax))})`;

  $('#boss-hud').hidden = !hud.boss;
  if (hud.boss) {
    const bossHud = $('#boss-hud');
    $('#boss-name').textContent = hud.boss.name;
    const health = clampNum(100 * hud.boss.hp / Math.max(1, hud.boss.maxHp), 0, 100);
    const bossFill = $('#boss-fill');
    bossFill.style.width = `${health}%`;
    const healthLabel = String(Math.ceil(health));
    if (bossFill.parentElement.getAttribute('aria-valuenow') !== healthLabel) {
      bossFill.parentElement.setAttribute('aria-valuenow', healthLabel);
    }
    const bossPhase = $('#boss-phase');
    if (bossPhase) {
      const enraged = Boolean(hud.boss.enraged);
      bossPhase.hidden = false;
      bossPhase.textContent = `${hud.boss.stage >= 4 ? '飞升' : '阶'} ${hud.boss.stage || 1}${enraged ? ' · 狂暴' : ''}`;
      bossPhase.classList.toggle('is-enraged', enraged);
    }
    bossHud?.classList.toggle('is-enraged', Boolean(hud.boss.enraged));
    bossHud?.classList.toggle('is-telegraph', Number(hud.boss.telegraph) > 0 && Number(hud.boss.telegraph) < .85);
    const wardBar = $('#boss-ward-progress');
    const hasWard = (hud.boss.wardHp || 0) > 0 && (hud.boss.wardMaxHp || 0) > 0;
    if (wardBar) {
      wardBar.hidden = !hasWard;
      if (hasWard) {
        wardBar.max = hud.boss.wardMaxHp;
        wardBar.value = Math.max(0, Math.min(hud.boss.wardMaxHp, hud.boss.wardHp));
        wardBar.style.setProperty('--ward-col', hud.boss.wardColor || '#7ee8ff');
      }
    }
    const bossMechEl = $('#boss-mechanic');
    if (bossMechEl) {
      const isVuln = hud.boss.vulnerableTimer > 0.05;
      const isEnraged = Boolean(hud.boss.enraged);
      let mechText = hud.boss.mechanicName ? `绝技 · ${hud.boss.mechanicName}` : '';
      if (isVuln) mechText = `✦ 破防易伤 ${hud.boss.vulnerableTimer.toFixed(1)}s`;
      else if (hasWard) mechText = `${hud.boss.wardGlyph || '❖'} ${hud.boss.wardShortTag || hud.boss.wardName} · ${hud.boss.wardWeakLabel || '元素破幕'}`;
      else if (hud.boss.orbShieldActive) mechText = `${isEnraged ? '✹ ' : ''}❖ 护法星核 ×${hud.boss.orbCount || 1} 减伤中`;
      bossMechEl.hidden = !mechText;
      bossMechEl.textContent = mechText;
      bossMechEl.classList.toggle('is-vulnerable', isVuln);
      bossMechEl.classList.toggle('is-enraged', isEnraged && !isVuln);
    }
  }

  const comboTempoHud = $('#combo-tempo-hud');
  if (comboTempoHud) {
    const combo = Math.max(0, Number(hud.combo) || 0);
    const tiers = ASTRAL_COMBO_TIERS || [];
    let currentTier = null;
    let nextTier = null;
    for (const tier of tiers) {
      if (combo >= tier.minCombo) currentTier = tier;
      else if (!nextTier) nextTier = tier;
    }
    const start = currentTier?.minCombo || 0;
    const end = nextTier?.minCombo || Math.max(start + 15, 15);
    const pct = nextTier ? Math.min(100, (combo - start) / (end - start) * 100) : 100;
    comboTempoHud.hidden = combo < 3 || activeRun?.mode === 'daily';
    comboTempoHud.classList.toggle('is-hot', combo >= 10);
    comboTempoHud.style.setProperty('--tempo-col', currentTier?.color || '#ffd166');
    $('#combo-tempo-label').textContent = `${currentTier?.shortTag || '连斩'} ×${number(combo)}`;
    $('#combo-tempo-next').textContent = nextTier ? `再斩 ${nextTier.minCombo - combo} · ${nextTier.shortTag}` : '最高阶';
    $('#combo-tempo-fill').style.width = `${pct}%`;
  }

  currentShrinePills = getShrinePills(hud);
  renderShrinePills(currentShrinePills);

  const u = hud.upgrades || {};
  const evoFlags = {
    orbit: u.orbit >= 4 && u.speed >= 3,
    lightning: u.lightning >= 4 && u.haste >= 3,
    damage: u.damage >= 5 && u.multishot >= 3,
    freeze: u.freeze >= 4 && u.blast >= 4,
    pierce: u.pierce >= 3 && u.crit >= 4,
    shield: u.shield >= 4 && u.vitality >= 4,
    vampirism: u.vampirism >= 4 && u.regen >= 4,
    range: u.range >= 4 && u.size >= 4,
  };
  const key = JSON.stringify(u);
  if (key !== lastUpgradeKey) {
    lastUpgradeKey = key;
    $('#active-upgrades').innerHTML = Object.entries(u)
      .filter(([, level]) => level > 0)
      .map(([id, level]) => {
        const up = UPGRADES.find((x) => x.id === id);
        if (!up) return '';
        const evo = Boolean(evoFlags[id]);
        return `<span class="active-upgrade ${evo ? 'is-evolved' : ''}" style="--up-col:${up.color}" title="${escapeHtml(`${up.name} Lv.${level}${evo ? ' · 超武已觉醒' : ''}`)}" aria-label="${escapeHtml(`${up.name} ${level} 级`)}">${symbols[up.icon] || '✦'}<small>${level}</small></span>`;
      })
      .join('');
  }

  syncCameraControlBar();
}

/** 处理升级事件：若玩家开启了静默自动升级则按优先级零弹窗无打断立即加点，否则弹出三选一。 */
function showUpgrade(ids) {
  const autoCfg = sanitizeAutoUpgrade(save.settings.autoUpgrade);
  save.settings.autoUpgrade = autoCfg;
  const curU = currentHud?.upgrades || game?.upgrades || {};
  if (autoCfg.enabled) {
    const picked = pickAutoUpgradeChoice(ids, curU, autoCfg);
    if (picked && game?.chooseUpgrade(picked)) {
      choices = [];
      const up = UPGRADES.find((x) => x.id === picked);
      const nextLvl = (curU[picked] || 0) + 1;
      announce({ type: 'auto-upgrade', text: `自动升级 · ${up?.name || picked} Lv.${nextLvl}` });
      return;
    }
  }

  resetInput();
  choices = ids;
  const nextHeroLevel = currentHud?.level || game?.level || 2;
  const levelBadge = $('#upgrade-level-badge');
  if (levelBadge) levelBadge.textContent = `LV. ${nextHeroLevel}`;
  const upLead = $('#upgrade-dialog > p');
  if (upLead) upLead.textContent = '';

  const typeNames = { weapon: '异能武器', power: '输出强化', survival: '生存本能' };
  $('#upgrade-options').innerHTML = ids.map((id, index) => {
    const u = UPGRADES.find((x) => x.id === id);
    if (!u) return '';
    const curLvl = curU[id] || 0;
    const nextLvl = curLvl + 1;
    const synHint = getUpgradeSynergyHint(id, curU);
    const pips = Array.from({ length: u.max }, (_, i) => `<i class="${i < curLvl ? 'filled' : i === curLvl ? 'next' : ''}"></i>`).join('');
    return `<button type="button" class="upgrade-option ${synHint?.ready ? 'is-synergy-ready' : ''}" style="--up-col:${u.color}" data-upgrade="${id}"><div class="upgrade-card-top"><span class="upgrade-cat">${typeNames[u.type] || '异能'}</span><kbd>${index + 1}</kbd></div><div class="upgrade-title-row"><span class="upgrade-symbol" style="color:${u.color}">${symbols[u.icon] || '✦'}</span><div><h3>${escapeHtml(u.name)}</h3><span class="upgrade-tag">${curLvl === 0 ? '新异能' : `Lv.${curLvl} → Lv.${nextLvl}`}</span></div></div><p>${escapeHtml(u.description)}</p>${synHint ? `<span class="upgrade-synergy-hint ${synHint.ready ? 'is-ready' : ''}">${escapeHtml(synHint.text)}</span>` : ''}<div class="upgrade-pips" aria-hidden="true">${pips}</div></button>`;
  }).join('');
  openDialog('#upgrade-dialog');
}

/** 应用选中的升级项并立即恢复战场焦点。 */
function selectUpgrade(id) {
  if (!game || !choices.includes(id)) return;
  if (game.chooseUpgrade(id)) {
    choices = [];
    closeDialog('#upgrade-dialog');
    $('#game-canvas')?.focus({ preventScroll: true });
  }
}

/** 展示不阻断操作的星章剧情条带（新星章开启、首领降临/突破与星界圣物觉醒）。 */
function showStoryBanner(title, line, duration = 3400) {
  const banner = $('#stage-story-banner');
  const titleEl = $('#stage-story-title');
  const lineEl = $('#stage-story-line');
  if (!banner || !titleEl || !lineEl) return;
  clearTimeout(storyBannerTimer);
  titleEl.textContent = title || '深空星章纪事';
  lineEl.textContent = line || '';
  banner.hidden = false;
  banner.classList.add('is-visible');
  storyBannerTimer = setTimeout(() => {
    banner.classList.remove('is-visible');
    banner.hidden = true;
  }, duration);
}

/** 展示超薄半透明事件微胶囊或非阻断无限星章剧情条带，短时渐隐不挡核心视线。 */
function announce(event) {
  if (!event) return;
  if (event.type === 'story' && event.victory) {
    // 击破、圣物与换章可在同一帧触发。将胜利和去向一起保留在画面上。
    showStoryBanner(event.victory, `${event.title} · ${event.text}`, 4200);
    return;
  }
  if (event.type === 'start' || event.type === 'story' || event.type === 'celestial' || event.type === 'bossDefeated' || event.type === 'relic' || event.type === 'boss-enrage' || (event.type === 'boss' && event.title)) {
    showStoryBanner(event.title || '星海纪事', event.text || '', event.type === 'bossDefeated' ? 4200 : 3400);
    // 同一事件只播报一次，避免首领出场与圣物故事再挤进战斗提示。
    return;
  }
  clearTimeout(announcementTimer);
  const el = $('#battle-announcement');
  if (!el) return;
  el.textContent = event.title ? `${event.title} · ${event.text}` : event.text;
  el.classList.add('visible');
  const duration = event.type === 'auto-upgrade' ? 1050 : event.type === 'evolution' ? 2200 : 1650;
  announcementTimer = setTimeout(() => el.classList.remove('visible'), duration);
}

/** 同步暂停弹窗的当前模式、无限星章、波次、存活时间与本局实时构筑总览。 */
function syncPauseSummary() {
  const pEl = $('#pause-dialog > p');
  if (!pEl) return;
  const hero = heroFor(activeRun?.characterId || resolveActiveHeroId());
  $('#pause-dialog .dialog-footnote').textContent = game.time < 15 ? '未满 15 秒，结算本局不获得骨片。' : '结算将结束本局并保存战绩。';
  const modeName = modes[activeRun?.mode || mode]?.name || '星海突围';
  const chapterNum = currentHud?.chapter || game?.chapter || 1;
  pEl.textContent = `${hero.name} · ${modeName} · 第 ${chapterNum} 星章 / 第 ${currentHud?.wave || 1} 波（${formatTime(currentHud?.time || 0)}）`;
  const strip = $('#pause-loadout-strip');
  if (!strip) return;
  const curU = currentHud?.upgrades || game?.upgrades || {};
  const chips = [];
  if (currentHud?.apotheosisActive) chips.push(`<span class="pause-chip is-gold">${QUAD_HYPER_APOTHEOSIS.glyph} ${escapeHtml(QUAD_HYPER_APOTHEOSIS.shortTag)}</span>`);
  for (const evoId of (currentHud?.evolutions || [])) {
    const syn = SYNERGIES.find((x) => x.id === evoId);
    if (syn) chips.push(`<span class="pause-chip is-evo">✦ ${escapeHtml(syn.name)}</span>`);
  }
  if (currentHud?.shrineTrinityAwakened) chips.push(`<span class="pause-chip is-gold">${ASTRAL_SHRINE_TRINITY.glyph} ${escapeHtml(ASTRAL_SHRINE_TRINITY.shortTag)}</span>`);
  else if ((currentHud?.shrineKindsCount || 0) > 0) chips.push(`<span class="pause-chip">✧ 圣印 ${currentHud.shrineKindsCount}/3</span>`);
  if (currentHud?.championRegaliaAwakened) chips.push(`<span class="pause-chip is-gold">${CHAMPION_GRAND_REGALIA.glyph} ${escapeHtml(CHAMPION_GRAND_REGALIA.shortTag)}</span>`);
  else if ((currentHud?.championSigilCount || 0) > 0) chips.push(`<span class="pause-chip">♛ 魂印 ${currentHud.championSigilCount}/4</span>`);
  for (const up of UPGRADES) {
    const lv = curU[up.id] || 0;
    if (lv > 0) chips.push(`<span class="pause-chip" style="--chip-col:${up.color}">${escapeHtml(up.name)} Lv.${lv}</span>`);
  }
  strip.hidden = chips.length === 0;
  strip.innerHTML = chips.join('');
}

/** 手动暂停进行中的战局并打开简洁暂停弹窗。 */
function pauseRun() {
  if (!game || finished) return;
  if (shellExpanded) {
    setShellExpanded(false, false);
    menuLease = null;
  }
  if ($$('dialog[open]').length || shellOverlayOpen) return;
  game.pause();
  resetInput();
  syncPauseSummary();
  openDialog('#pause-dialog');
}

/** 从暂停弹窗恢复战局并将键盘焦点交回游戏画布。 */
function resumeRun() {
  closeDialog('#pause-dialog');
  resetInput();
  if (!finished && !$$('dialog[open]').length && !shellExpanded) {
    game?.resume();
    $('#game-canvas')?.focus({ preventScroll: true });
  }
}

/** 按备战大厅选定的角色与模式结算旧局并正式启动新战局。 */
function startPreparedRun() {
  if (game && !finished && activeRun && game.state !== 'ended') {
    if (game.time >= 15 && !window.confirm('结算当前战局并开始新局？')) return;
    game.finish(false);
  }
  startRun();
}

/** 初始化新一局《快乐biubiubiu》引擎实例、挂载 3D 星海圣域舞台并开始无限星章循环。 */
function startRun() {
  menuLease = null;
  if (shellExpanded) setShellExpanded(false, false);
  currentShrinePills = [];
  setHudDrawerExpanded(false);
  shell?.close();
  closeAllDialogs();
  game?.destroy();
  resetInput();
  finished = false;
  currentHud = null;
  lastUpgradeKey = '';
  choices = [];
  clearTimeout(storyBannerTimer);

  const today = new Date();
  const dailyKey = getDailyKey(today);
  const seed = mode === 'daily' ? getDailySeed(today) : crypto.getRandomValues(new Uint32Array(1))[0];
  const characterId = resolveActiveHeroId();
  activeRun = {
    mode,
    characterId,
    seed,
    dailyKey,
    runId: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${seed}`,
  };

  $('#arena').hidden = false;
  document.body.style.overflow = 'hidden';
  const activeHero = heroFor(characterId);
  const arsenal = getHeroArsenalProfile(characterId);
  $('#hero-name').textContent = activeHero.name;
  const avatar = $('#hero-avatar');
  if (stereo3DEnabled && !arena3DModule) ensureArena3DModule();
  if (!stereo3DEnabled || !arena3DModule?.render3DSurvivorPortrait(avatar, characterId, activeHero.color, .12, -.12)) {
    const ctx = avatar.getContext('2d');
    ctx.clearRect(0, 0, avatar.width, avatar.height);
    drawSkull(ctx, 56, 55, 85, activeHero.color, characterId, 0, 1);
  }
  $('#roster-button').setAttribute('aria-label', `${activeHero.name} · 备战，选择角色与模式`);
  if ($('#skill-btn-title')) $('#skill-btn-title').textContent = (activeHero.skillName || '战技').slice(0, 4);
  if ($('#skill-button')) {
    $('#skill-button').setAttribute('title', `${activeHero.skillName || '觉醒战技'}（快捷键 F · 主武 ${arsenal.weaponName}）：${activeHero.skillDesc || ''}`);
  }
  $('#battle-mode').textContent = modes[mode].name;
  $('#battle-announcement').classList.remove('visible');
  if ($('#stage-story-banner')) {
    $('#stage-story-banner').classList.remove('is-visible');
    $('#stage-story-banner').hidden = true;
  }
  $('#active-upgrades').replaceChildren();
  const hint = $('#battle-tutorial');
  hint.hidden = save.stats.runs > 0;
  hint.textContent = matchMedia('(pointer: coarse)').matches
    ? '拖动左半屏移动 · 自动射击'
    : 'WASD 或方向键移动 · 自动射击';
  try {
    game = new ArenaGame($('#game-canvas'), {
      getCastSpace,
      onHud,
      onUpgrade: showUpgrade,
      onEnd: finishRun,
      onEvent: announce,
      /** 触发不灭星魂章被动复活时扣减本地库存并刷新快捷栏。 */
      onConsumeRevive: () => {
        const cSave = loadCommerceSave();
        if (!consumeTacticalItem(cSave, 'revive_ankh')) return false;
        if (!persistCommerceSave(cSave)) {
          toast('复活章库存保存失败，无法使用。');
          return false;
        }
        renderTacticalBar();
        return true;
      },
      /** 响应引擎失焦自动暂停回调。 */
      onPause: () => {
        resetInput();
        if (!finished && !$$('dialog[open]').length && !shellOverlayOpen && !shellExpanded) {
          syncPauseSummary();
          openDialog('#pause-dialog');
        }
      },
    });
    if (arena3DModule) {
      arena3DModule.attachArena3DStage(game, { enabled: stereo3DEnabled });
    } else if (stereo3DEnabled) {
      ensureArena3DModule();
    }
    game.start({
      ...activeRun,
      meta: save.meta,
      sound: save.settings.sound,
      quality: save.settings.quality || 'auto',
      reducedMotion: reduceMotion(),
    });
    game.resize();
    syncAutoUpgradeControls();
    updateShell();
    renderTacticalBar();
    syncCameraControlBar();
    $('#game-launch')?.remove();
    $('#arena').inert = false;
    $('#game-canvas')?.focus({ preventScroll: true });
  } catch (error) {
    console.error('Unable to start game', error);
    $('#game-launch')?.remove();
    $('#arena').inert = false;
    returnLobby();
    toast('游戏启动遇到问题，请刷新或升级浏览器后重试。');
  }
}

/** 结算本局战绩、发放骨片奖励、异步入库 PostgreSQL 战绩表并弹出结算面板。 */
function finishRun(result) {
  if (finished) return;
  finished = true;
  menuLease = null;
  if (shellExpanded) setShellExpanded(false, false);
  resetInput();
  closeAllDialogs();
  choices = [];

  const outcome = recordRun(save, {
    ...result,
    seed: activeRun.seed,
    dailyKey: activeRun.dailyKey,
    runId: activeRun.runId,
  });
  persist();
  updateShell();

  // 无尽模式可以突破破晓，但档案不计胜场。上传与展示统一使用本次落账结果。
  const won = save.history[0]?.id === activeRun.runId && save.history[0].won;
  const reachedChapter = Math.max(1, Number(result.chapter) || 1);
  $('#result-kicker').textContent = modes[result.mode].name + ' · ' + heroFor(result.characterId).name;
  $('#result-title').textContent = won ? '破晓凯旋' : result.dawnCleared ? '突破破晓' : `抵达第 ${reachedChapter} 星章`;
  const heroVoice = HERO_QUOTES[activeRun?.characterId] || HERO_QUOTES.bone;
  $('#result-subtitle').textContent = !outcome.qualified
    ? '坚持满 15 秒即可带回骨片奖励并记入云端战绩。'
    : (result.dawnCleared || won ? heroVoice.dawnLine : heroVoice.retryLine);

  const maxComboVal = Math.max(0, Number(result.maxCombo) || 0);
  $('#result-stats').innerHTML = [
    ['生存时间', formatTime(result.time)],
    ['抵达星章', `第 ${reachedChapter} 章`],
    ['击败怪潮', number(result.kills)],
    ['最终得分', number(result.score)],
  ].map(([label, value]) => `<div class="result-stat"><small>${label}</small><b>${value}</b></div>`).join('');

  $('#result-bones').textContent = number(outcome.earned);

  const evolutions = game?.evolutions ? [...game.evolutions] : (Array.isArray(result.evolutions) ? result.evolutions : []);
  const hyperDuets = game?.hyperDuets ? [...game.hyperDuets] : (Array.isArray(result.hyperDuets) ? result.hyperDuets : []);
  const telemetryEl = $('#result-combat-telemetry');
  if (telemetryEl) {
    const telePills = [];
    telePills.push(`<span>达到等级 <b>Lv.${number(result.level || 1)}</b></span>`);
    if (maxComboVal >= 5) telePills.push(`<span>最高连斩 <b>×${number(maxComboVal)}</b></span>`);
    if (evolutions.length > 0) telePills.push(`<span>觉醒超武 <b>×${number(evolutions.length)}</b></span>`);
    if ((result.reactionCount || 0) > 0) telePills.push(`<span>元素交响 <b>×${number(result.reactionCount)}</b></span>`);
    if ((result.relicsCollected || 0) > 0) telePills.push(`<span>星界圣物 <b>×${number(result.relicsCollected)}</b></span>`);
    telemetryEl.hidden = telePills.length === 0;
    telemetryEl.innerHTML = telePills.join('');
  }
  const badges = [];
  if (result.won) {
    badges.push(`<span class="result-badge is-chapter">☀ 破晓授勋 · 首领 ×${number(result.bosses || 0)}</span>`);
  }
  if (result.apotheosisActive || game?.apotheosisActive) {
    badges.push(`<span class="result-badge is-chapter">${QUAD_HYPER_APOTHEOSIS.glyph} ${escapeHtml(QUAD_HYPER_APOTHEOSIS.name)}</span>`);
  }
  for (const did of hyperDuets) {
    const dSpec = HYPER_WEAPON_DUETS.find((x) => x.id === did);
    if (dSpec) badges.push(`<span class="result-badge is-evo">${dSpec.glyph} 合璧 · ${escapeHtml(dSpec.name)}</span>`);
  }
  if ((result.convergenceCount || 0) > 0) {
    badges.push(`<span class="result-badge is-chapter">${ELEMENTAL_GRAND_CONVERGENCE.glyph} 万象三律 ×${number(result.convergenceCount)}</span>`);
  }
  if ((result.reactionCount || 0) > 0) {
    badges.push(`<span class="result-badge is-rank">✦ 元素交响 ×${number(result.reactionCount)}</span>`);
  }
  if ((result.perfectDodges || 0) > 0) {
    badges.push(`<span class="result-badge is-ach">✧ 极星闪避 ×${number(result.perfectDodges)}</span>`);
  }
  if ((result.turretsDeployed || 0) > 0) {
    badges.push(`<span class="result-badge is-chapter">▲ 守护星塔 ×${number(result.turretsDeployed)}</span>`);
  }
  if ((result.biomesVisited || 0) >= 3) {
    badges.push(`<span class="result-badge is-chapter">◈ 巡星开图 ×${number(result.biomesVisited)}域</span>`);
  }
  if ((result.dronesDeployed || 0) > 0) {
    badges.push(`<span class="result-badge is-ach">◈ 浮游翼炮 ×${number(result.dronesDeployed)}</span>`);
  }
  if (result.shrineTrinityAwakened) {
    badges.push(`<span class="result-badge is-evo">${ASTRAL_SHRINE_TRINITY.glyph} ${escapeHtml(ASTRAL_SHRINE_TRINITY.shortTag)}</span>`);
  } else if ((result.shrinesActivated || 0) >= 2) {
    badges.push(`<span class="result-badge is-chapter">✧ 圣坛赐福 ×${number(result.shrinesActivated)}</span>`);
  }
  if (result.championRegaliaAwakened) {
    badges.push(`<span class="result-badge is-evo">${CHAMPION_GRAND_REGALIA.glyph} ${escapeHtml(CHAMPION_GRAND_REGALIA.shortTag)}</span>`);
  } else if ((result.championSigilCount || 0) > 0) {
    badges.push(`<span class="result-badge is-ach">◈ 冠冕魂印 ×${number(result.championSigilCount)}</span>`);
  }
  if ((result.aegisParries || 0) > 0) {
    badges.push(`<span class="result-badge is-ach">⬡ 圣盾反震 ×${number(result.aegisParries)}</span>`);
  }
  if ((result.nexusesActivated || 0) > 0) {
    badges.push(`<span class="result-badge is-chapter">◈ 星阵附魔 ×${number(result.nexusesActivated)}</span>`);
  }
  if ((result.unisonCasts || 0) > 0) {
    badges.push(`<span class="result-badge is-evo">✦ 星灵合击 ×${number(result.unisonCasts)}</span>`);
  }
  if ((result.championsSlain || 0) > 0) {
    badges.push(`<span class="result-badge is-chapter">♛ 冠冕讨伐 ×${number(result.championsSlain)}</span>`);
  }
  if (result.familiarAscended || game?.familiarAscended) {
    badges.push('<span class="result-badge is-ach">✧ 本命星灵神化</span>');
  }
  if ((result.relicsCollected || 0) > 0) {
    badges.push(`<span class="result-badge is-chapter">✦ 星界圣物 ×${number(result.relicsCollected)}</span>`);
  }
  if (maxComboVal >= 15) {
    badges.push(`<span class="result-badge is-evo">连斩峰值 ×${number(maxComboVal)}</span>`);
  }
  for (const id of evolutions) {
    const evo = EVOLUTION_EPIGRAPHS[id];
    if (evo) badges.push(`<span class="result-badge is-evo">超武 · ${escapeHtml(evo.name)}</span>`);
  }
  for (const id of outcome.unlockedAchievements) {
    const ach = ACHIEVEMENTS.find((a) => a.id === id);
    if (ach) badges.push(`<span class="result-badge is-ach">新成就 · ${escapeHtml(ach.name)}（+${ach.reward}）</span>`);
  }
  $('#result-achievements').innerHTML = badges.join('');
  openDialog('#result-dialog');

  if (cloudUser && outcome.qualified) {
    const originRun = activeRun;
    const owner = cloudUser;
    submitCloudRun({
      runId: activeRun.runId,
      mode: result.mode,
      characterId: result.characterId,
      dailyKey: activeRun.dailyKey,
      seed: activeRun.seed,
      time: result.time,
      kills: result.kills,
      bosses: result.bosses,
      level: result.level,
      maxCombo: maxComboVal,
      score: result.score,
      earnedBones: outcome.earned,
      won,
      evolutions,
      upgrades: currentHud?.upgrades || {},
    }, save).then((res) => {
      if (cloudUser !== owner) return;
      if (res?.save && (res.save.serverGrantedBones || 0) > (save.serverGrantedBones || 0)) {
        save = mergeSaves(res.save, save);
        save.settings.autoUpgrade = sanitizeAutoUpgrade(save.settings.autoUpgrade);
        persistSave(save);
        updateShell();
        renderLobby();
      }
      if (res?.run && res.run.runId === originRun.runId) {
        ++runsRequest;
        cloudRuns = [res.run, ...cloudRuns.filter((r) => r.runId !== res.run.runId)].slice(0, 20);
      }
      cloudLastSyncedAt = new Date().toLocaleTimeString('zh-CN', { hour12: false });
      updateAccountBadges();
      const badgeBox = $('#result-achievements');
      if (activeRun === originRun && badgeBox && $('#result-dialog')?.open) {
        const rankText = res?.rank ? `云端战绩已入库 · 全站 #${res.rank}` : '云端战绩已入库';
        badgeBox.insertAdjacentHTML('beforeend', `<span class="result-badge is-rank">${escapeHtml(rankText)}</span>`);
      }
    }).catch(() => {
      if (activeRun === originRun && cloudUser === owner && $('#result-dialog')?.open) {
        $('#result-achievements').insertAdjacentHTML('beforeend', '<span class="result-badge">云端战绩未确认，请在账号中查看</span>');
      }
    });
  }
}

/** 关闭结算或异常状态并回到备战大厅首页。 */
function returnLobby() {
  menuLease = null;
  resetInput();
  closeAllDialogs();
  clearTimeout(announcementTimer);
  clearTimeout(storyBannerTimer);
  openPreparation('home');
  $('#play-button')?.focus({ preventScroll: true });
}

/** 清空全部键盘与动态浮动触屏摇杆状态，将摇杆平滑复位至停靠角。 */
function resetInput() {
  keys.clear();
  joystickPointer = null;
  joystickFloating = false;
  const joy = $('#joystick');
  if (joy) {
    joy.classList.remove('is-active');
    joy.style.left = '';
    joy.style.top = '';
    joy.style.bottom = '';
  }
  const stick = $('#joystick-stick');
  if (stick) stick.style.transform = 'translate(0,0)';
  game?.setInput({ x: 0, y: 0 });
}

/** 将当前按下的 WASD / 方向键实时合成为二维移动向量传入引擎。 */
function syncKeys() {
  game?.setInput({
    x: Number(keys.has('KeyD') || keys.has('ArrowRight')) - Number(keys.has('KeyA') || keys.has('ArrowLeft')),
    y: Number(keys.has('KeyS') || keys.has('ArrowDown')) - Number(keys.has('KeyW') || keys.has('ArrowUp')),
  });
}

/** 启动左半屏动态浮动触控摇杆或固定摇杆拖拽，支持横竖屏盲操即触即走。 */
function beginJoystickDrag(event, floatToTouch) {
  const arena = $('#arena');
  const joy = $('#joystick');
  if (!arena || !joy) return;
  joystickPointer = event.pointerId;
  joystickFloating = Boolean(floatToTouch);
  joy.classList.add('is-active');
  if (joystickFloating) {
    const arenaRect = arena.getBoundingClientRect();
    const size = joy.offsetWidth || 84;
    const half = size * 0.5;
    const cx = clampNum(event.clientX - arenaRect.left, half + 8, Math.max(half + 12, arenaRect.width * 0.54));
    const cy = clampNum(event.clientY - arenaRect.top, half + 40, Math.max(half + 44, arenaRect.height - half - 8));
    joy.style.left = `${cx - half}px`;
    joy.style.top = `${cy - half}px`;
    joy.style.bottom = 'auto';
    joystickOrigin = { x: arenaRect.left + cx, y: arenaRect.top + cy };
  } else {
    const rect = joy.getBoundingClientRect();
    joystickOrigin = { x: rect.left + rect.width * 0.5, y: rect.top + rect.height * 0.5 };
  }
  try { arena.setPointerCapture(event.pointerId); } catch { /* 忽略合成指针未注册捕获异常 */ }
  moveJoystick(event);
}

/** 根据触屏摇杆触点相对于锚点的偏移实时更新摇杆视觉位置与角色移动向量。 */
function moveJoystick(event) {
  const dx = event.clientX - joystickOrigin.x;
  const dy = event.clientY - joystickOrigin.y;
  const distance = Math.hypot(dx, dy);
  if (distance > 5) $('#battle-tutorial').hidden = true;
  const max = 32;
  const scale = distance > max ? max / distance : 1;
  const stick = $('#joystick-stick');
  if (stick) stick.style.transform = `translate(${dx * scale}px,${dy * scale}px)`;
  game?.setInput({ x: (dx * scale) / max, y: (dy * scale) / max });
}

/** 向共享导航壳注入云端账号快捷胶囊与折叠菜单开关按钮。 */
function injectShellCapsuleControls() {
  const actionsEl = $('.game-shell .shell-actions');
  if (!actionsEl || $('#shell-fold-btn')) return;
  const accountBtn = document.createElement('button');
  accountBtn.type = 'button';
  accountBtn.id = 'shell-account-btn';
  accountBtn.className = 'shell-account-btn';
  accountBtn.innerHTML = `${icon('user')}<span>登录</span>`;
  /** 点击顶栏云账号胶囊时唤起账号弹窗。 */
  accountBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    openAccountDialog('auth');
  });

  const foldBtn = document.createElement('button');
  foldBtn.type = 'button';
  foldBtn.id = 'shell-fold-btn';
  foldBtn.className = 'shell-fold-btn';
  foldBtn.setAttribute('aria-expanded', 'false');
  foldBtn.setAttribute('aria-label', '展开导航菜单');
  foldBtn.innerHTML = `${icon('menu')}<span>菜单</span>`;
  /** 点击顶栏折叠胶囊时展开或收起全局菜单。 */
  foldBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    setShellExpanded(!shellExpanded);
  });

  actionsEl.prepend(accountBtn, foldBtn);
}

/** 统一委托处理弹窗分页、模式切换、角色选择、工坊强化、自动升级优先级与排行榜交互。 */
document.addEventListener('click', (event) => {
  if (shellExpanded && !event.target.closest('.game-shell') && !$$('dialog[open]').length) {
    setShellExpanded(false);
  }
  const pwToggle = event.target.closest('[data-toggle-pw]');
  if (pwToggle) {
    const input = document.getElementById(pwToggle.dataset.togglePw);
    if (input) {
      const reveal = input.type === 'password';
      input.type = reveal ? 'text' : 'password';
      pwToggle.textContent = reveal ? '隐藏' : '显示';
      pwToggle.setAttribute('aria-pressed', String(reveal));
      pwToggle.setAttribute('aria-label', reveal ? '隐藏密码' : '显示密码');
    }
    return;
  }
  const authModeBtn = event.target.closest('[data-auth-mode]');
  if (authModeBtn) {
    setAuthFormMode(authModeBtn.dataset.authMode);
    return;
  }
  const accTabBtn = event.target.closest('[data-account-tab]');
  if (accTabBtn) {
    switchAccountTab(accTabBtn.dataset.accountTab);
    return;
  }
  if (event.target.closest('[data-rank-retry]')) {
    refreshLeaderboard();
    return;
  }
  const lbModeBtn = event.target.closest('[data-lb-mode]');
  if (lbModeBtn) {
    refreshLeaderboard(lbModeBtn.dataset.lbMode);
    return;
  }
  const presetBtn = event.target.closest('[data-auto-preset]');
  if (presetBtn) {
    const key = presetBtn.dataset.autoPreset;
    const preset = AUTO_UPGRADE_PRESETS[key];
    if (preset) {
      const cfg = sanitizeAutoUpgrade(save.settings.autoUpgrade);
      cfg.preset = preset.id;
      cfg.priority = [...preset.priority];
      cfg.excluded = [];
      save.settings.autoUpgrade = sanitizeAutoUpgrade(cfg);
      persist();
      renderAutoUpgradeDialog();
      toast(`已应用「${preset.name}」自动升级优先级。`);
    }
    return;
  }
  const prioBtn = event.target.closest('[data-prio-action]');
  if (prioBtn) {
    const { id, prioAction } = prioBtn.dataset;
    mutateAutoPriority(id, prioAction);
    // 重排会替换列表，焦点跟随同一技能而非原位置的另一项。
    const buttons = [...document.querySelectorAll('#auto-priority-list [data-prio-action]')].filter((el) => el.dataset.id === id && !el.disabled);
    (buttons.find((el) => el.dataset.prioAction === prioAction) || buttons[0])?.focus();
    return;
  }
  const openStoreBtn = event.target.closest('[data-open-store]');
  if (openStoreBtn) {
    openCommerceStore(openStoreBtn.dataset.openStore || 'bundles');
    return;
  }
  const tacSlot = event.target.closest('[data-tactical-slot]');
  if (tacSlot) {
    const id = tacSlot.dataset.tacticalSlot;
    triggerTacticalItem(id);
    return;
  }
  const pageButton = event.target.closest('[data-page]');
  if (pageButton) showPage(pageButton.dataset.page);
  const closeButton = event.target.closest('[data-close]');
  if (closeButton) closeDialog(`#${closeButton.dataset.close}`);
  const modeButton = event.target.closest('[data-mode]');
  if (modeButton) selectMode(modeButton.dataset.mode);
  const heroButton = event.target.closest('[data-hero]');
  if (heroButton) {
    const id = heroButton.dataset.hero;
    if (mode === 'daily' || !CHARACTERS.some((hero) => hero.id === id)) return;
    if (save.unlockedCharacters.includes(id)) {
      trialHeroId = '';
      save.selectedCharacter = id;
      persist();
    } else {
      trialHeroId = id;
    }
    renderCharacters();
    renderPrepBrief();
    const showcase = $('#hero-story-whisper');
    const dialog = $('#prep-dialog');
    // 触屏从下方名单切换时，让模型和预览按钮一起回到视口。
    if (event.detail && showcase.getBoundingClientRect().top < dialog.getBoundingClientRect().top + 52) {
      showcase.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
    if (!reduceMotion()) triggerHeroShowcaseBurst();
    updateShell();
  }
  const buyButton = event.target.closest('[data-buy]');
  if (buyButton) {
    const id = buyButton.dataset.buy;
    const level = save.meta[id];
    spendBones(buyButton, (latest) => latest.meta[id] === level
      ? buyMeta(latest, id)
      : { ok: false, reason: '强化等级已变化，请核对新价格。' }).then((result) => {
        if (!result) return;
        if (result.ok) toast(`强化成功 · Lv.${result.level}（新局生效）`);
        renderLobby();
      });
  }
  const upgradeButton = event.target.closest('[data-upgrade]');
  if (upgradeButton) selectUpgrade(upgradeButton.dataset.upgrade);
});

$('#roster-button').addEventListener('click', () => openPreparation('home'));
$('#hud-auto-btn')?.addEventListener('click', () => {
  toggleAutoUpgrade();
  $('#game-canvas')?.focus({ preventScroll: true });
});
$('#hud-fold-btn')?.addEventListener('click', () => {
  setHudDrawerExpanded(!hudDrawerExpanded);
  if (!hudDrawerExpanded || !$('#hud-fold-btn').matches(':focus-visible')) $('#game-canvas')?.focus({ preventScroll: true });
});
$('#drawer-auto-cfg-btn')?.addEventListener('click', () => openAutoUpgradeDialog());
$('#auto-upgrade-open')?.addEventListener('click', () => openAutoUpgradeDialog());
$('#upgrade-config-auto-btn')?.addEventListener('click', () => openAutoUpgradeDialog());
$('#upgrade-enable-auto-btn')?.addEventListener('click', () => {
  toggleAutoUpgrade(true);
  if ($('#upgrade-dialog')?.open && choices.length) {
    const picked = pickAutoUpgradeChoice(choices, currentHud?.upgrades || game?.upgrades || {}, save.settings.autoUpgrade);
    if (picked) selectUpgrade(picked);
  }
});
$('#auto-upgrade-enabled')?.addEventListener('change', (event) => {
  const cfg = sanitizeAutoUpgrade(save.settings.autoUpgrade);
  cfg.enabled = Boolean(event.target.checked);
  save.settings.autoUpgrade = cfg;
  persist();
  syncAutoUpgradeControls();
});
$('#auto-upgrade-synergy')?.addEventListener('change', (event) => {
  const cfg = sanitizeAutoUpgrade(save.settings.autoUpgrade);
  cfg.synergyFirst = Boolean(event.target.checked);
  save.settings.autoUpgrade = cfg;
  persist();
});

$('#prep-account-btn')?.addEventListener('click', () => openAccountDialog('auth'));
$('#journal-account-btn')?.addEventListener('click', () => openAccountDialog('auth'));
$('#save-badge-btn')?.addEventListener('click', () => {
  if (cloudUser) {
    openAccountDialog('auth');
    return;
  }
  renderSettings();
  $('#save-message').textContent = '';
  openMenuDialog('#settings-dialog');
});
$('#leaderboard-open')?.addEventListener('click', () => {
  showPage('journal');
  $('#journal-leaderboard')?.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'instant' : 'smooth' });
});
$('#account-sync-now-btn')?.addEventListener('click', () => pushCloudSaveNow(true));
$('#account-logout-btn')?.addEventListener('click', async () => {
  try {
    await logoutAccount();
  } catch {
    $('#account-user-meta').textContent = '退出未确认，请联网后重试。';
    return;
  }
  cloudUser = null;
  cloudRuns = [];
  cloudLastSyncedAt = '';
  pendingPostAuthAction = null;
  updateShell();
  renderLobby();
  closeDialog('#account-dialog');
  resumeAfterMenu();
  toast('已退出账号，当前以游客身份继续畅玩。');
});

$('#account-login-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const errEl = $('#auth-error-msg');
  const submitBtn = $('#login-submit-btn');
  const username = $('#login-username')?.value?.trim() || '';
  const password = $('#login-password')?.value || '';
  if (errEl) errEl.textContent = '';
  if (submitBtn) submitBtn.disabled = true;
  try {
    const res = await loginAccount({ username, password, save });
    if ($('#login-password')) $('#login-password').value = '';
    applyAuthenticatedPayload(res, `欢迎回来，${res?.user?.displayName || username}！云端存档已无损合并。`);
  } catch (err) {
    if (errEl) errEl.textContent = err?.message || '登录失败，请检查账号或密码。';
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }
});

$('#account-register-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const errEl = $('#reg-error-msg');
  const submitBtn = $('#reg-submit-btn');
  const username = $('#reg-username')?.value?.trim() || '';
  const displayName = $('#reg-display')?.value?.trim() || '';
  const password = $('#reg-password')?.value || '';
  if (errEl) errEl.textContent = '';
  if (submitBtn) submitBtn.disabled = true;
  try {
    const res = await registerAccount({ username, displayName, password, save });
    if ($('#reg-password')) $('#reg-password').value = '';
    applyAuthenticatedPayload(res, `注册成功，${res?.user?.displayName || username}！当前进度已保存。`);
  } catch (err) {
    if (errEl) errEl.textContent = err?.message || '注册失败，请换一个账号名称后重试。';
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }
});

$('#camera-preset-btn')?.addEventListener('click', () => {
  cycleArenaCameraPreset();
  $('#game-canvas')?.focus({ preventScroll: true });
});
$('#camera-reset-btn')?.addEventListener('click', () => {
  resetArenaCameraView();
  $('#game-canvas')?.focus({ preventScroll: true });
});
$('#wallet-topup')?.addEventListener('click', () => {
  requireAuthForRecharge('充值需先登录或注册账号，支付骨片与特权将同步绑定至云端账户。', () => openCommerceStore('bundles'));
});
$('#result-shop-button')?.addEventListener('click', () => {
  closeDialog('#result-dialog');
  openCommerceStore('bundles');
});
$('#play-button').addEventListener('click', startPreparedRun);
$('#daily-select').addEventListener('click', () => {
  selectMode('daily');
  $('#play-button')?.focus({ preventScroll: true });
});
$('#help-open').addEventListener('click', () => openMenuDialog('#help-dialog'));
$('#settings-open').addEventListener('click', () => {
  renderSettings();
  $('#save-message').textContent = '';
  openMenuDialog('#settings-dialog');
});
$$('.sound-toggle').forEach((el) => el.addEventListener('click', () => {
  save.settings.sound = !save.settings.sound;
  game?.setSound(save.settings.sound);
  persist();
  renderSettings();
}));
$('#setting-3d')?.addEventListener('change', (event) => {
  stereo3DEnabled = Boolean(event.target.checked);
  try { localStorage.setItem(STEREO_3D_KEY, stereo3DEnabled ? '1' : '0'); } catch { /* 忽略隐私模式写入限制 */ }
  renderSettings();
  portraitLoop.redraw();
  syncPrepShowcaseLoop();
});
$('#setting-sound').addEventListener('change', (event) => {
  save.settings.sound = event.target.checked;
  game?.setSound(save.settings.sound);
  persist();
  renderSettings();
});
$('#setting-quality')?.addEventListener('change', (event) => {
  const quality = ['auto', 'balanced', 'high'].includes(event.target.value) ? event.target.value : 'auto';
  save.settings.quality = quality;
  persist();
  if (game) game.renderQuality = quality;
  renderSettings();
  toast(quality === 'high' ? '已切换到高画质，保留完整星域细节。' : quality === 'balanced' ? '已切换到平衡画质，减少环境微尘以提升流畅度。' : '已切换到自动画质，按设备能力动态调整。');
});
motionPreference.addEventListener('change', () => {
  clearHeroPreview();
  renderSettings();
  portraitLoop.redraw();
  syncPrepShowcaseLoop();
});
$('#setting-motion').addEventListener('change', (event) => {
  clearHeroPreview();
  save.settings.reducedMotion = event.target.checked;
  persist();
  renderSettings();
  portraitLoop.redraw();
  syncPrepShowcaseLoop();
});
// 卡片偏航只属于当前悬停对象，不能覆盖玩家手动调整好的展台角度。
function bindPortraitHover(root, selector) {
  let last = null;
  const leave = () => {
    if (!last) return;
    if (last.dataset.enemyPortrait) enemyYaw[last.dataset.enemyPortrait] = 0;
    else hoveredHero = '';
    portraitLoop.hover(null);
    portraitLoop.redraw(last);
    last = null;
  };
  root.addEventListener('pointerleave', leave);
  root.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || event.buttons) return;
    const card = event.target.closest(selector);
    const canvas = card?.querySelector('canvas');
    if (canvas !== last) leave();
    if (!canvas || card.disabled) return;
    last = canvas;
    const rect = card.getBoundingClientRect();
    const offset = (event.clientX - rect.left) / Math.max(1, rect.width) - .5;
    if (canvas.dataset.enemyPortrait) enemyYaw[canvas.dataset.enemyPortrait] = offset * 1.35;
    else {
      hoveredHero = canvas.dataset.portrait;
      hoverYaw = offset * 1.15;
    }
    portraitLoop.hover(canvas);
    portraitLoop.redraw(canvas);
  });
}
bindPortraitHover($('#character-cards'), '.character-card');
bindPortraitHover($('#enemy-cards'), '.enemy-card');

let turntableDrag = null;
const heroPanel = $('#hero-story-whisper');
function endTurntableDrag(event) {
  if (!turntableDrag || (event && event.pointerId !== turntableDrag.pointerId)) return;
  const { canvas, pointerId } = turntableDrag;
  turntableDrag = null;
  if (canvas.hasPointerCapture?.(pointerId)) canvas.releasePointerCapture(pointerId);
}

function rotateHero(canvas, value) {
  const id = canvas.dataset.portrait;
  portraitYaw[id] = canvas.dataset.rendered === '2d' ? Math.sign(value) * .09 : value % (Math.PI * 2);
  portraitLoop.redraw(canvas);
}

heroPanel.addEventListener('pointerdown', event => {
  const canvas = event.target.closest('canvas[data-turntable]');
  if (!canvas || event.button !== 0 || turntableDrag) return;
  turntableDrag = { canvas, pointerId: event.pointerId, startX: event.clientX, baseYaw: portraitYaw[canvas.dataset.portrait] };
  canvas.setPointerCapture?.(event.pointerId);
});
heroPanel.addEventListener('pointermove', event => {
  if (!turntableDrag || event.pointerId !== turntableDrag.pointerId) return;
  const { canvas, startX, baseYaw } = turntableDrag;
  rotateHero(canvas, baseYaw + (event.clientX - startX) * .022);
});
for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) heroPanel.addEventListener(name, endTurntableDrag);
window.addEventListener('blur', () => endTurntableDrag());
heroPanel.addEventListener('click', event => {
  if (event.target.closest('#hero-preview-skill')) triggerHeroShowcaseBurst();
  if (event.target.closest('#hero-reset-view')) rotateHero($('#hero-model'), 0);
});
heroPanel.addEventListener('dblclick', event => {
  const canvas = event.target.closest('canvas[data-turntable]');
  if (canvas) rotateHero(canvas, 0);
});
heroPanel.addEventListener('keydown', event => {
  const canvas = event.target.closest('canvas[data-turntable]');
  if (!canvas || event.ctrlKey || event.altKey || event.metaKey) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    rotateHero(canvas, portraitYaw[canvas.dataset.portrait] + (event.key === 'ArrowLeft' ? -.18 : .18));
    event.preventDefault();
  } else if (event.key === 'Home') {
    rotateHero(canvas, 0);
    event.preventDefault();
  }
});

const WORKSHOP_GUIDE_CATEGORIES = Object.freeze({
  weapon: new Set(['', 'hyper-duet-grid']),
  element: new Set(['elemental-reaction-grid', 'astral-dash-grid', 'combo-expedition-grid', 'shrine-sigil-grid', 'elemental-nexus-grid', 'familiar-spirit-grid']),
  realm: new Set(['guardian-turret-grid', 'elemental-champion-grid', 'infinite-boss-grid', 'relic-resonance-grid', 'covenant-trial-grid', 'astral-relic-grid', 'biome-ecology-grid', 'celestial-phenomenon-grid', 'astral-wonder-grid']),
});
function syncWorkshopExpand() {
  const visible = $$('#page-workshop details.evolution-guide:not([hidden])');
  const expanded = visible.length > 0 && visible.every(fold => fold.open);
  const button = $('#workshop-expand-all');
  button.setAttribute('aria-expanded', String(expanded));
  button.textContent = expanded ? '收起全部' : '展开全部';
}
$('#page-workshop').addEventListener('toggle', syncWorkshopExpand, true);
$('#workshop-guide-toolbar')?.addEventListener('click', (event) => {
  const filterBtn = event.target.closest('[data-guide-cat]');
  if (filterBtn) {
    const cat = filterBtn.dataset.guideCat || 'all';
    for (const btn of $$('#workshop-guide-toolbar [data-guide-cat]')) {
      const on = btn === filterBtn;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', String(on));
    }
    const allowed = WORKSHOP_GUIDE_CATEGORIES[cat] || null;
    for (const fold of $$('#page-workshop details.evolution-guide')) {
      const gridId = fold.querySelector('.recipe-grid')?.id || '';
      fold.hidden = Boolean(allowed && !allowed.has(gridId));
    }
    syncWorkshopExpand();
    return;
  }
  const expandBtn = event.target.closest('#workshop-expand-all');
  if (expandBtn) {
    const visibleFolds = $$('#page-workshop details.evolution-guide').filter((d) => !d.hidden);
    const shouldOpen = visibleFolds.some((d) => !d.open);
    for (const d of visibleFolds) d.open = shouldOpen;
    syncWorkshopExpand();
  }
});

function applyBestiaryFilter(cat = 'all') {
  const allowed = BESTIARY_GROUPS.find(group => group.id === cat)?.elements;
  for (const card of $$('#enemy-cards .enemy-card')) {
    card.hidden = Boolean(allowed && !allowed.includes(card.dataset.elemId));
  }
}
$('#bestiary-filter-bar')?.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-enemy-cat]');
  if (!btn) return;
  const cat = btn.dataset.enemyCat || 'all';
  for (const b of $$('#bestiary-filter-bar [data-enemy-cat]')) {
    const on = b === btn;
    b.classList.toggle('active', on);
    b.setAttribute('aria-pressed', String(on));
  }
  applyBestiaryFilter(cat);
  observeShowcaseCanvases();
});
$('#enemy-cards')?.addEventListener('click', (event) => {
  const stageBtn = event.target.closest('[data-boss-stage]');
  if (!stageBtn) return;
  pinnedBossStage = bossForms[Number(stageBtn.dataset.bossStage) - 1]?.stage || 0;
  bossCycleStart = null;
  for (const b of $$('#enemy-cards [data-boss-stage]')) {
    const on = b === stageBtn;
    b.setAttribute('aria-pressed', String(on));
  }
  const bossCanvas = $('#enemy-cards canvas[data-enemy-portrait="boss"]');
  if (bossCanvas) {
    previewBoss(bossCanvas, performance.now(), reduceMotion());
    portraitLoop.redraw(bossCanvas);
    // 横屏时可能只能看到切换按钮，选定形态后把整张首领头像带回导航下方。
    if (bossCanvas.getBoundingClientRect().top < $('.prep-nav').getBoundingClientRect().bottom + 4) {
      bossCanvas.closest('.boss-preview').scrollIntoView({block:'start',behavior:'instant'});
    }
  }
});
$('#pause-button').addEventListener('click', pauseRun);
$('#resume-button').addEventListener('click', resumeRun);
$('#end-run-button').addEventListener('click', () => game?.finish(false));
$('#again-button').addEventListener('click', startRun);
$('#return-button').addEventListener('click', returnLobby);
$('#skill-button')?.addEventListener('pointerdown', (event) => {
  event.preventDefault();
  const button = event.currentTarget;
  button.classList.add('is-pressed');
  setTimeout(() => button.classList.remove('is-pressed'), 180);
  game?.castHeroSkill();
});
$('#skill-button')?.addEventListener('click', (event) => {
  if (event.detail === 0) game?.castHeroSkill();
});
$('#dash-button').addEventListener('pointerdown', (event) => {
  event.preventDefault();
  const button = event.currentTarget;
  button.classList.add('is-pressed');
  setTimeout(() => button.classList.remove('is-pressed'), 180);
  game?.dash();
});
$('#dash-button').addEventListener('click', (event) => {
  if (event.detail === 0) game?.dash();
});
$('#upgrade-dialog').addEventListener('cancel', (event) => event.preventDefault());
$('#result-dialog').addEventListener('cancel', (event) => {
  event.preventDefault();
  returnLobby();
});
$('#pause-dialog').addEventListener('cancel', (event) => {
  event.preventDefault();
  resumeRun();
});

document.addEventListener('keydown', (event) => {
  if (event.target.closest?.('[data-account-tab]') && ['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) {
    event.preventDefault();
    const tabs = [...$$('[data-account-tab]')];
    const direction = event.key === 'ArrowRight' ? 1 : -1;
    const index = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1
      : (tabs.indexOf(event.target) + direction + tabs.length) % tabs.length;
    switchAccountTab(tabs[index].dataset.accountTab);
    tabs[index].focus();
    return;
  }
  if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
  if (event.code === 'KeyF' && $('#prep-dialog').open && currentPage === 'home' &&
      !document.querySelector('dialog[open]:not(#prep-dialog)') &&
      !event.target.closest?.('input,textarea,select,[contenteditable]')) {
    event.preventDefault();
    if (!event.repeat) {
      $('#hero-story-whisper').scrollIntoView({ block: 'nearest', behavior: 'instant' });
      triggerHeroShowcaseBurst();
    }
    return;
  }
  if ($('#arena').hidden) return;
  if ($('#upgrade-dialog').open && !$('#auto-upgrade-dialog')?.open) {
    if (['Digit1', 'Digit2', 'Digit3', 'Numpad1', 'Numpad2', 'Numpad3'].includes(event.code)) {
      event.preventDefault();
      selectUpgrade(choices[Number(event.code.slice(-1)) - 1]);
      return;
    }
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.code)) {
      event.preventDefault();
      const cards = [...$$('#upgrade-options .upgrade-option')];
      if (!cards.length) return;
      const curIdx = cards.indexOf(document.activeElement);
      const step = (event.code === 'ArrowRight' || event.code === 'ArrowDown') ? 1 : -1;
      const nextIdx = curIdx < 0 ? 0 : (curIdx + step + cards.length) % cards.length;
      cards[nextIdx]?.focus();
    }
    return;
  }
  if (event.code === 'Escape') {
    if (hudDrawerExpanded && !shellExpanded && !document.querySelector('dialog[open]')) {
      event.preventDefault();
      setHudDrawerExpanded(false);
      $('#game-canvas').focus({ preventScroll: true });
      return;
    }
    if (shellExpanded && !$$('dialog[open]').length) {
      event.preventDefault();
      setShellExpanded(false);
      return;
    }
    if ($('#pause-dialog').open) {
      event.preventDefault();
      resumeRun();
      return;
    }
    if ($$('dialog[open]').length) return;
    if (!finished) {
      event.preventDefault();
      pauseRun();
    }
    return;
  }
  if ($$('dialog[open]').length || shellExpanded) return;
  if (event.target instanceof Element && event.target.closest('button,a,input,select,textarea,[contenteditable]')) return;
  if (hudDrawerExpanded && !event.repeat && ['Space', 'KeyF'].includes(event.code)) setHudDrawerExpanded(false);
  if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) {
    event.preventDefault();
    if (hudDrawerExpanded && !event.repeat) setHudDrawerExpanded(false);
    $('#battle-tutorial').hidden = true;
    keys.add(event.code);
    syncKeys();
  }
  if (event.code === 'Space') {
    event.preventDefault();
    if (!event.repeat) game?.dash();
  }
  if (!event.repeat && event.code === 'KeyF') {
    event.preventDefault();
    game?.castHeroSkill();
  }
  if (!event.repeat && event.code === 'KeyV') {
    event.preventDefault();
    cycleArenaCameraPreset();
  }
  if (!event.repeat && event.code === 'KeyU') {
    event.preventDefault();
    toggleAutoUpgrade();
  }
  if (!event.repeat && event.code === 'KeyQ') {
    event.preventDefault();
    triggerTacticalItem('star_magnet');
  }
  if (!event.repeat && event.code === 'KeyE') {
    event.preventDefault();
    triggerTacticalItem('cosmic_nova');
  }
  if (!event.repeat && event.code === 'KeyR') {
    event.preventDefault();
    triggerTacticalItem('aegis_tonic');
  }
});
document.addEventListener('keyup', (event) => {
  if (keys.delete(event.code)) syncKeys();
});
window.addEventListener('blur', () => {
  resetInput();
  if (game && !finished && game.state === 'playing') pauseRun();
});

$('#arena').addEventListener('pointerdown', (event) => {
  // 点回战场即收起详情。首个触点仍交给摇杆或战技，多指操作时不释放原来的指针。
  if (shellExpanded || $('dialog[open]')) return;
  if (hudDrawerExpanded && !event.target.closest?.('.hud-status-card')) setHudDrawerExpanded(false);
  if (joystickPointer !== null) return;
  if (event.target instanceof Element && event.target.closest('button,a,input,.hud-status-card,.battle-bottom,.game-shell')) return;
  const onStick = event.target instanceof Element && Boolean(event.target.closest('#joystick'));
  const inLeftTouchZone = event.pointerType === 'touch' && event.clientX <= window.innerWidth * 0.56;
  if (!onStick && !inLeftTouchZone) return;
  event.preventDefault();
  beginJoystickDrag(event, !onStick);
}, true);

$('#arena').addEventListener('pointermove', (event) => {
  if (event.pointerId === joystickPointer) moveJoystick(event);
});
for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  $('#arena').addEventListener(name, (event) => {
    if (event.pointerId === joystickPointer) resetInput();
  });
}

$('#export-button').addEventListener('click', () => {
  const url = URL.createObjectURL(new Blob([exportSave(save)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `tougaigu-save-${getDailyKey()}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  $('#save-message').textContent = '存档文件已导出。';
});
$('#import-file').addEventListener('change', async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    if (file.size > 256000) throw new Error('存档文件体积超出上限，请选择有效的 JSON 存档。');
    const next = importSave(await file.text());
    if (!window.confirm(`确认用导入存档替换当前进度（${next.stats.runs} 场冒险、${next.bones} 骨片）？`)) return;
    menuLease = null;
    game?.destroy();
    game = null;
    activeRun = null;
    save = next;
    trialHeroId = '';
    save.settings.autoUpgrade = sanitizeAutoUpgrade(save.settings.autoUpgrade);
    const ok = persist();
    renderLobby();
    renderSettings();
    startRun();
    toast(ok ? '存档已导入并开启新局。' : '存档已载入内存，请保留备份文件。');
  } catch (error) {
    $('#save-message').textContent = error.message;
  } finally {
    event.target.value = '';
  }
});
window.addEventListener('pageshow', () => { if (!game) renderLobby(); });
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && !game) renderLobby();
  syncPrepShowcaseLoop();
});

shell = mountGameShell({
  gameId: 'survivor',
  /** 响应共享导航壳各功能入口点击，并在打开弹窗时自动收起折叠菜单栏。 */
  onAction(action) {
    if (shellExpanded && action !== 'pause') setShellExpanded(false, false);
    if (action === 'shop') openCommerceStore('bundles');
    if (action === 'events') openFestivalHub();
    if (action === 'map') openPreparation('home');
    if (action === 'profile') openPreparation('journal');
    if (action === 'help') openMenuDialog('#help-dialog');
    if (action === 'settings') {
      renderSettings();
      $('#save-message').textContent = '';
      openMenuDialog('#settings-dialog');
    }
    if (action === 'pause') pauseRun();
  },
  /** 响应导航壳弹出层开关状态以自动暂停或恢复战场。 */
  onOverlayChange(open) {
    shellOverlayOpen = open;
    if (open) pauseForMenu();
    else resumeAfterMenu();
  },
});
injectShellCapsuleControls();

for (const id of menuDialogIds) {
  if (id !== 'festival-hub' && id !== 'commerce-dialog') {
    $(`#${id}`)?.addEventListener('close', () => {
      syncBodyModalClass();
      if (id === 'prep-dialog' && !$('#prep-dialog').open) stopPrepShowcaseLoop();
      if (id === 'account-dialog' && !cloudUser) {
        pendingPostAuthAction = null;
        const promptEl = $('#account-auth-prompt');
        if (promptEl) {
          promptEl.textContent = '';
          promptEl.hidden = true;
        }
      }
      if (id === 'auto-upgrade-dialog' && $('#upgrade-dialog')?.open) {
        if (save.settings.autoUpgrade?.enabled && choices.length) {
          const picked = pickAutoUpgradeChoice(choices, currentHud?.upgrades || game?.upgrades || {}, save.settings.autoUpgrade);
          if (picked) selectUpgrade(picked);
        }
        return;
      }
      resumeAfterMenu();
    });
  }
}
for (const id of ['upgrade-dialog', 'pause-dialog', 'result-dialog']) {
  $(`#${id}`)?.addEventListener('close', syncBodyModalClass);
}

syncLiteRewardSummary();
syncAutoUpgradeControls();
updateShell();
initCloudSession();
const requestedFestival = typeof location !== 'undefined' ? getFestival(new URLSearchParams(location.search).get('festival')) : null;
if (requestedFestival) {
  location.replace('./dream.html?festival=' + encodeURIComponent(requestedFestival.id));
} else {
  selectMode('standard');
  renderLobby();
  persist();
  startRun();
}
