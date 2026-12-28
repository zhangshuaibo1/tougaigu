/* Shared, game-first navigation with direct top-bar game tabs and store entry. */
const ICONS = {
  gift: '<path d="M3 9h18v5H3Zm2 5v8h14v-8M12 9v13M12 8C1 10 5-1 12 8Zm0 0C23 10 19-1 12 8Z"/>',
  shop: '<path d="M6 7h12l1.6 12.5a1.5 1.5 0 0 1-1.5 1.5H5.9a1.5 1.5 0 0 1-1.5-1.5L6 7Z"/><path d="M9 7V5.5a3 3 0 0 1 6 0V7"/><path d="m12 10.5 1.4 2.6 2.8.5-2 2 .5 2.9-2.7-1.4-2.7 1.4.5-2.9-2-2 2.8-.5Z"/>',
  cap: '<path d="M5 13c-1.8 7 2 9 4 9v3h9v-3c4-1 6-4 4-10Z" fill="currentColor"/><path d="M4 7c-1-7 17-10 19-3L4 7Z" fill="currentColor"/><circle cx="10" cy="17" r="2" fill="#171b2b"/><circle cx="17" cy="17" r="2" fill="#171b2b"/><path d="m13.5 20-1.5 2h3Z" fill="#171b2b"/>',
  star: '<path d="m12 2.5 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 16.8 6.4 19.7l1.1-6.2L3 9.1l6.2-.9Z" fill="currentColor"/>',
  map: '<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2Z"/><path d="M9 3v16m6-14v16"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 8.5a2.5 2.5 0 0 1 5 0c0 1.8-2.5 2-2.5 4M12 16h.01"/>',
  settings: '<path d="m9 3 .5 3-2 1.2L5 6 3 9l2.4 2v2L3 15l2 3 2.5-1.2 2 1.2.5 3h4l.5-3 2-1.2L19 18l2-3-2.4-2v-2L21 9l-2-3-2.5 1.2-2-1.2L14 3Z"/><circle cx="12" cy="12" r="3"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
};
const icon = name => `<svg viewBox="0 0 ${name === 'cap' ? '28 28' : '24 24'}" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`;

/** 工具面板样式先以非阻塞方式获取，脚本启动时启用，不依赖内联事件。 */
export function mountGameShell({ gameId, onAction = () => {}, onOverlayChange = () => {} }) {
  for (const sheet of document.querySelectorAll('link[data-game-style]')) sheet.media = 'all';
  const dream = gameId !== 'survivor';
  const header = document.createElement('header');
  header.className = 'game-shell';
  header.setAttribute('aria-label', '游戏菜单');
  header.innerHTML = `
    <a href="./index.html" class="shell-brand" aria-label="快乐biubiubiu 首页" title="快乐biubiubiu">
      <img class="shell-brand-logo" src="./assets/tougaigu-logo.svg" alt="" width="34" height="34">
      <span class="shell-brand-text"><b>快乐biubiubiu</b><small>BIUBIUBIU</small></span>
    </a>
    <nav class="shell-game-tabs" aria-label="切换游戏">
      <a href="./index.html" class="shell-game-tab ${dream ? '' : 'is-active'}" data-game-tab="survivor" aria-label="快乐biubiubiu" ${dream ? '' : 'aria-current="page"'} title="快乐biubiubiu · 星海生存">
        <span class="shell-tab-mark is-star">${icon('star')}</span>
        <span class="shell-tab-full">快乐biubiubiu</span>
        <span class="shell-tab-short">快乐biubiubiu</span>
      </a>
      <a href="./dream.html" class="shell-game-tab ${dream ? 'is-active' : ''}" data-game-tab="dream" aria-label="掀起你的头盖骨" ${dream ? 'aria-current="page"' : ''} title="掀起你的头盖骨 · 故事解谜">
        <span class="shell-tab-mark">${icon('cap')}</span>
        <span class="shell-tab-full">掀起你的头盖骨</span>
        <span class="shell-tab-short">掀头盖骨</span>
      </a>
    </nav>
    <span class="shell-divider" aria-hidden="true"></span>
    <button class="shell-profile" type="button" data-shell-action="profile" aria-label="角色档案与游戏数据">
      <span class="shell-avatar">${dream ? '<img src="./assets/portrait-hero.svg" alt="" width="32" height="32">' : '<img src="./assets/tougaigu-logo.svg" alt="" width="32" height="32">'}</span>
      <span class="shell-identity"><b class="shell-role">${dream ? '阿拾' : '小骨'}</b><small class="shell-progress">${dream ? '记忆 0 / 18' : '骨片 0'}</small></span>
      <span class="shell-profile-label">档案</span>
    </button>
    <nav class="shell-actions" aria-label="游戏工具">
      <button type="button" class="shell-labeled-action shell-shop-action" data-shell-action="shop" aria-label="商城" title="星海补给商城 · 充值骨片星砂、升级技能与购买道具">${icon('shop')}<span>商城</span><i hidden aria-hidden="true">惠</i></button>
      <button type="button" class="shell-labeled-action shell-event-action" data-shell-action="events" title="节日故事、时光礼物与衣橱">${icon('gift')}<span>礼物</span><i hidden aria-hidden="true"></i></button>
      <button type="button" class="shell-labeled-action" data-shell-action="map" aria-label="${dream ? '章节' : '备战'}" title="${dream ? '章节地图' : '角色、模式与工坊'}">${icon('map')}<span>${dream ? '章节' : '备战'}</span></button>
      <button type="button" class="shell-labeled-action shell-help-action" data-shell-action="help" aria-label="帮助" title="操作帮助">${icon('help')}<span>帮助</span></button>
      <button type="button" class="shell-icon-action" data-shell-action="settings" aria-label="设置与存档" title="设置与存档">${icon('settings')}</button>
      <button type="button" class="shell-icon-action shell-pause" data-shell-action="pause" aria-label="暂停游戏" title="暂停游戏 · Esc">${icon('pause')}</button>
    </nav>`;

  document.body.prepend(header);

  header.addEventListener('click', event => {
    const activeTab = event.target.closest('a.shell-game-tab[aria-current="page"]');
    if (!dream && event.target.closest('.shell-brand')) {
      event.preventDefault();
      onAction('map');
      return;
    }
    if (activeTab) {
      event.preventDefault();
      return;
    }
    const button = event.target.closest('[data-shell-action]');
    if (button) onAction(button.dataset.shellAction);
  });

  const close = () => {
    onOverlayChange(false);
  };

  return {
    update({ role, progress, portrait, rewards, promoBadge } = {}) {
      if (role !== undefined) {
        header.querySelector('.shell-role').textContent = role;
        if (dream) {
          const avatar = header.querySelector('.shell-avatar img');
          const source = portrait || (role === '拾光' ? './assets/portrait-soul.svg' : './assets/portrait-hero.svg');
          if (avatar && avatar.getAttribute('src') !== source) avatar.src = source;
        }
      }
      if (progress !== undefined) header.querySelector('.shell-progress').textContent = progress;
      if (rewards !== undefined) {
        const dot = header.querySelector('.shell-event-action i');
        dot.hidden = rewards < 1;
        dot.textContent = Math.min(99, rewards);
        header.querySelector('.shell-event-action').setAttribute('aria-label', rewards ? '节日与礼物，' + rewards + '份可领取' : '节日故事、时光礼物与衣橱');
      }
      if (promoBadge !== undefined) {
        const badge = header.querySelector('.shell-shop-action i');
        if (badge) {
          const text = typeof promoBadge === 'string' ? promoBadge : (promoBadge ? '惠' : '');
          badge.hidden = !text;
          if (text) badge.textContent = text;
        }
      }
      const roleText = header.querySelector('.shell-role').textContent;
      const progressText = header.querySelector('.shell-progress').textContent;
      header.querySelector('.shell-profile').setAttribute('aria-label', `${roleText} · ${progressText} · 打开角色档案与游戏数据`);
    },
    close,
    destroy() {
      header.remove();
    },
  };
}
