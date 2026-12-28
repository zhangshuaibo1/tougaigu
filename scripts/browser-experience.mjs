// 本地入口与成品共用同一套交互验收。所有网络均由隔离浏览器拦截，不调用真实账号或支付服务。
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { resolve, sep } from 'node:path';
import { existsSync } from 'node:fs';
import { CHAPTERS, DREAM_SAVE_KEY, createDreamSave } from '../dist/dream-story.js';
import { FESTIVALS } from '../dist/dream-festivals.js';
import { createDefaultSave, SAVE_KEY } from '../dist/content.js';
import { createCommerceSave, COMMERCE_SAVE_KEY, SURVIVOR_TACTICAL_ITEMS } from '../dist/commerce.js';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = resolve(process.env.BUILD_STATIC || 'dist');
const browser = await chromium.launch({ channel: 'chrome', timeout: 90000, args: process.env.WEBGL === '1' ? ['--enable-unsafe-swiftshader'] : ['--disable-webgl'] });
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, locale: 'zh-CN', reducedMotion: 'reduce' });
  page.setDefaultTimeout(30000);
  page.on('pageerror', error => errors.push(error.message));
  const save = createDefaultSave();
  save.bones = 180;
  save.history = [{
    id: 'record-test', at: '2026-12-27T10:00:00Z', mode: 'standard', characterId: 'xiyin',
    won: true, time: 8666, kills: 1000000, score: 1000000000, earned: 100000,
  }];
  const stock = createCommerceSave();
  for (const item of SURVIVOR_TACTICAL_ITEMS) stock.survivorItems[item.id] = 12;
  stock.survivorItems.star_magnet = 1;
  await page.addInitScript(entries => {
    if (location.origin !== 'https://game.test') return;
    for (const [key, value] of entries) localStorage.setItem(key, JSON.stringify(value));
  }, [[SAVE_KEY, save], [COMMERCE_SAVE_KEY, stock]]);
  let pending, blockedEntry;
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin !== 'https://game.test') return route.abort();
    if (url.pathname === blockedEntry) return route.abort('failed');
    if (url.pathname.endsWith('/leaderboard')) {
      const mode = url.searchParams.get('mode');
      if (mode === 'standard') await new Promise(resolve => { pending = resolve; });
      return route.fulfill({ json: { entries: [
        { rank: 1, displayName: '排名-' + mode, characterId: 'bone', score: 100, kills: 1, time: 22 },
        { rank: 2, displayName: 'VoyagerOfTheNightSky<em>星</em>', characterId: 'xiyin',
          score: 1000000000, kills: 1000000, time: 8666, won: true },
      ] } });
    }
    if (url.pathname.startsWith('/api/')) return route.fulfill({ status: 503, json: { message: '本地离线验收' } });
    const file = resolve(root, '.' + url.pathname);
    if (!file.startsWith(root + sep) || !existsSync(file)) return route.fulfill({ status: 404, body: '' });
    return route.fulfill({ path: file });
  });
  const click = selector => page.locator(selector).click();
  const read = key => page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
  const esc = () => page.keyboard.press('Escape');
  const menu = async action => {
    await click('#shell-fold-btn');
    await click('[data-shell-action="' + action + '"]');
  };
  // 即使入口模块本身未送达，用户也必须能从 HTML 回到同一玩法和节日。
  for (const [entry, script, scene] of [
    ['survivor.html', '/app.js', '#arena'],
    ['dream.html?festival=newyear', '/dream-app.js', '#dream-stage'],
  ]) {
    const url = 'https://game.test/' + entry;
    blockedEntry = script;
    await page.goto(url);
    const launch = page.locator('#game-launch');
    assert.ok(await launch.getByRole('progressbar').isVisible());
    assert.ok(await page.locator(scene).evaluate(node => node.inert));
    await launch.getByRole('link', {name:'重新加载'}).waitFor({timeout:9000});
    blockedEntry = undefined;
    await click('#game-launch a');
    await page.locator('.shell-pause').waitFor();
    assert.equal(page.url(), url);
    assert.equal(await launch.count(), 0);
    assert.ok(!await page.locator(scene).evaluate(node => node.inert));
    if (scene === '#dream-stage') assert.equal(await page.locator('#stage-chapter-title').innerText(), FESTIVALS.find(e=>e.id==='newyear').title);
  }
  console.log('两个入口模块中断后均能重新加载并返回原玩法');
  await page.goto('https://game.test/index.html', { timeout: 90000 });
  await page.locator('#roster-button').waitFor();
  await page.keyboard.press('ArrowLeft');
  assert.ok(await page.locator('#battle-tutorial').isHidden());
  await click('#roster-button');
  assert.equal(await page.locator('[data-hero]').count(), 12);
  await click('[data-hero="witch"]');
  assert.equal((await read(SAVE_KEY)).bones, 180);
  page.once('dialog', dialog => dialog.dismiss());
  await click('#unlock-hero');
  assert.equal((await read(SAVE_KEY)).bones, 180);
  page.once('dialog', dialog => dialog.accept());
  await click('#unlock-hero');
  await page.waitForFunction(key => JSON.parse(localStorage.getItem(key)).unlockedCharacters.includes('witch'), SAVE_KEY);
  const unlocked = await read(SAVE_KEY);
  assert.equal(unlocked.bones, 0);
  assert.ok(unlocked.unlockedCharacters.includes('witch'));
  // 在仍显示旧余额的另一个界面发生同角色解锁，重新读取最新存档后不能再扣一次。
  await page.evaluate(key => {
    const shared = JSON.parse(localStorage.getItem(key));
    shared.bones = 1000;
    localStorage.setItem(key, JSON.stringify(shared));
    window.dispatchEvent(new StorageEvent('storage', { key, newValue: JSON.stringify(shared) }));
  }, SAVE_KEY);
  await click('[data-hero="rogue"]');
  await page.evaluate(key => {
    const shared = JSON.parse(localStorage.getItem(key));
    shared.unlockedCharacters.push('rogue');
    shared.bones -= 320;
    localStorage.setItem(key, JSON.stringify(shared));
  }, SAVE_KEY);
  page.once('dialog', dialog => dialog.accept());
  await click('#unlock-hero');
  await page.locator('#unlock-hero').waitFor({ state: 'hidden' });
  assert.equal((await read(SAVE_KEY)).bones, 680);
  await click('[data-hero="witch"]');
  await click('[data-mode="daily"]');
  assert.equal(await page.locator('[data-hero]:disabled').count(), 11);
  await click('[data-mode="endless"]');
  assert.equal(await page.getAttribute('[data-hero="witch"]', 'aria-pressed'), 'true');
  await click('[data-page="workshop"]');
  assert.ok(await page.locator('#workshop-cards button').count());
  await page.locator('#workshop-cards button').first().click();
  await page.waitForFunction(key => JSON.parse(localStorage.getItem(key)).bones < 680, SAVE_KEY);
  assert.equal(await page.locator('details.evolution-guide').count(), 17);
  assert.equal(await page.locator('.evolution-guide .recipe-grid:empty').count(), 0);
  await page.locator('.evolution-guide summary').last().click();
  assert.ok(await page.isVisible('#astral-wonder-grid'));
  await click('[data-page="journal"]');
  assert.equal(await page.locator('.enemy-card').count(), 36);
  await click('#page-journal [data-lb-mode="daily"]');
  await page.locator('#journal-leaderboard').getByText('排名-daily').waitFor();
  assert.ok(pending);
  const late = page.waitForResponse(res => res.url().includes('leaderboard?mode=standard'));
  pending();
  await late;
  assert.equal(await page.locator('#journal-leaderboard tbody em').count(), 0);
  assert.match(await page.textContent('#journal-leaderboard'), /<em>星<\/em>/);
  assert.match(await page.textContent('#history-list'), /破晓统帅/);
  for (const width of [320, 390, 667, 1280]) {
    await page.setViewportSize({ width, height: 700 });
    const records = await page.locator('#page-journal .history-list').evaluateAll(lists => lists.map(box => ({
      columns: box.querySelectorAll('thead th[scope="col"]').length,
      fields: box.querySelectorAll('tbody tr:first-child td').length,
      fits: box.scrollWidth <= box.clientWidth + 1 && [...box.querySelectorAll('td')].every(cell =>
        cell.scrollWidth <= cell.clientWidth + 1 && cell.textContent.trim()),
    })));
    assert.deepEqual(records, Array(2).fill({ columns: 6, fields: 6, fits: true }), '长昵称、最高分和本地战绩 ' + width);
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.locator('.enemy-card summary').first().click();
  assert.equal(await page.locator('.enemy-card details[open]').count(), 1);
  assert.match(await page.innerText('#journal-leaderboard'), /排名-daily/);
  await esc();
  await menu('settings');
  assert.ok(await page.isChecked('#setting-motion'));
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.waitForSelector('#setting-motion:enabled');
  await esc();
  await menu('shop');
  await page.locator('[data-claim-daily]').waitFor();
  assert.ok(await page.locator('#commerce-body .commerce-verses').count());
  for (const tab of ['orders', 'upgrade', 'items']) await click('[data-store-tab="' + tab + '"]');
  await click('[data-use-tactical="star_magnet"]');
  await page.locator('#commerce-dialog').waitFor({ state: 'hidden' });
  assert.equal((await read(COMMERCE_SAVE_KEY)).survivorItems.star_magnet, 0);
  await menu('events');
  for (const tab of ['rewards', 'wardrobe', 'collection', 'stories']) {
    await click('[data-hub-tab="' + tab + '"]');
    assert.equal(await page.getAttribute('[data-hub-tab="' + tab + '"]', 'aria-pressed'), 'true');
  }
  await esc();
  await menu('help');
  await page.locator('#help-dialog').waitFor();
  await esc();
  await click('#shell-account-btn');
  await page.locator('[data-account-tab="auth"]').focus();
  await page.keyboard.press('ArrowRight');
  assert.ok(await page.isVisible('#account-pane-runs'));
  await esc();
  await page.keyboard.press('Escape');
  await click('#end-run-button');
  await page.locator('#result-dialog').waitFor();
  await click('#again-button');
  await page.locator('#game-canvas').waitFor();
  console.log('角色、试炼、档案、乱序响应、减动、商城道具、节日与礼物、帮助、账号键盘、结算与重开通过');
  for (const [width, height] of [[320,568], [390,844], [568,320], [667,375], [844,390], [1280,800]]) {
    await page.setViewportSize({ width, height });
    for (const entry of ['survivor', 'dream']) {
      await page.goto('https://game.test/' + entry + '.html', { timeout: 90000 });
      await page.locator('.shell-pause').waitFor();
      const invalid = await page.evaluate(() => {
        const targets = document.querySelectorAll('.game-shell button,.game-shell a,#roster-button,#hud-fold-btn,#dash-button,#skill-button,.tactical-slot,.cam-pill-btn');
        return [...targets].filter(node => {
          const r = node.getBoundingClientRect();
          if (!r.width || !r.height) return false;
          return r.x < 0 || r.right > innerWidth || r.bottom > innerHeight ||
            !node.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
        }).map(node => node.id || node.className);
      });
      assert.deepEqual(invalid, [], entry + ' ' + width + '×' + height + ' 有控件遮挡或越界 ' + invalid);
      if (entry === 'survivor') {
        assert.equal(await page.locator('.tactical-slot:visible').count(), SURVIVOR_TACTICAL_ITEMS.length);
        const spacing = await page.evaluate(() => {
          const rect = id => document.getElementById(id).getBoundingClientRect();
          const gap = rect('dash-button').left - rect('skill-button').right;
          const items = [...document.querySelectorAll('.tactical-slot')].map(el => el.getBoundingClientRect());
          return gap >= 4 && gap <= 16 && items.every(r => r.width >= 44 && r.height >= 44);
        });
        assert.ok(spacing, width + ' 持有全套道具时战技、冲刺或道具间距异常');
        await click('#hud-fold-btn');
        // 只在本地隔离页面替换一帧 HUD，复现后期狂暴、长招式、多增益并存的状态。
        const clipped = await page.locator('#hud-corner-left').evaluate(hud => {
          const demo = hud.cloneNode(true);
          const find = selector => demo.querySelector(selector);
          hud.replaceWith(demo);
          try {
            for (const sel of ['#boss-hud', '#boss-phase', '#boss-mechanic', '#boss-ward-progress', '#combo-tempo-hud', '#shrine-detail-list']) {
              find(sel).hidden = false;
            }
            find('#boss-name').textContent = '破晓神罚天尊';
            find('#boss-phase').textContent = '飞升 7 · 狂暴';
            find('#boss-mechanic').textContent = '绝技 · 神罚护法星核阵';
            find('#combo-tempo-label').textContent = '星界 ×1024';
            find('#combo-tempo-next').textContent = '最高阶';
            for (let i = 0; i < 15; i++) {
              const item = document.createElement('span');
              item.textContent = '星灵合击 ' + i;
              item.className = 'shrine-pill';
              find('#shrine-detail-list').append(item);
            }
            const rect = selector => find(selector).getBoundingClientRect();
            const head = rect('.boss-hud-head');
            const track = rect('.boss-health-track');
            const problems = ['#boss-name', '#boss-phase', '#boss-mechanic'].filter(sel => {
              const r = rect(sel);
              return r.height < 10 || r.top < head.top-1 || r.bottom > head.bottom+1 ||
                r.bottom > track.top || r.left < head.left-1 || r.right > head.right+1;
            });
            const drawer = find('#hud-fold-drawer');
            drawer.scrollTop = drawer.scrollHeight;
            if (drawer.scrollHeight > drawer.clientHeight+1 && !drawer.scrollTop) problems.push('详情滚动');
            for (const sel of ['#hud-fold-drawer','#boss-hud','#combo-tempo-hud']) {
              const r = rect(sel);
              if (r.x < 0 || r.right > innerWidth+1 || r.bottom > innerHeight+1 ||
                 find(sel).scrollWidth > find(sel).clientWidth+1 ||
                 (r.left < innerWidth*.56 && r.right > innerWidth*.44 && r.top < innerHeight*.55 && r.bottom > innerHeight*.4)) {
                problems.push([sel, r.x, r.y, r.width, r.height, find(sel).scrollWidth, find(sel).clientWidth]);
              }
            }
            const auto = find('#hud-auto-btn'), a = rect('#hud-auto-btn');
            if (!auto.contains(document.elementFromPoint(a.x+a.width/2,a.y+a.height/2))) problems.push('自动升级');
            return problems;
          } finally {
            demo.replaceWith(hud);
          }
        });
        assert.deepEqual(clipped, [], width + '×' + height + ' 首领战面板异常 ' + clipped);
        await click('#hud-fold-btn');
        await click('#shell-fold-btn');
        await click('[data-shell-action="map"]');
        await click('#auto-upgrade-open');
        const fits = await page.locator('#auto-priority-list').evaluate(el => el.scrollWidth <= el.clientWidth + 1);
        assert.ok(fits, '优先级按钮不应横向裁切 ' + width);
        await page.locator('[data-prio-action="down"]').first().click();
        assert.equal(await page.locator('[data-prio-action="down"]').nth(1).evaluate(el => el === document.activeElement), true);
        await esc();
        await menu('shop');
        for (const tab of ['bundles','upgrade','items','orders']) {
          await click('[data-store-tab="' + tab + '"]');
          assert.ok(await page.locator('#commerce-body').evaluate(el => el.scrollWidth <= el.clientWidth + 1), tab + ' 横向溢出 ' + width);
        }
        await esc();
      }
    }
    console.log(width, height, '双入口按钮命中通过');
  }
  // 章节存档只在本次空白浏览器上下文里合成，不为正式玩家解锁关卡。
  await page.setViewportSize({ width: 1100, height: 720 });
  await page.addInitScript(({ key, base }) => {
    if (location.origin !== 'https://game.test') return;
    const chapter = Number(new URLSearchParams(location.search).get('sample')) || 0;
    base.lastChapter = chapter;
    base.chapters.forEach((state, i) => { state.completed = i < chapter; });
    base.settings.sound = false;
    localStorage.setItem(key, JSON.stringify(base));
  }, { key: DREAM_SAVE_KEY, base: createDreamSave() });
  const scenes = [...CHAPTERS.map(({ title }, i) => [title, '?sample=' + i]), ...FESTIVALS.map(({ title, id }) => [title, '?festival=' + id])];
  for (const [title, route] of scenes) {
    // 使用不同的测试查询参数触发整页导航，业务只读取节日参数。
    await page.goto('https://game.test/dream.html' + route, { timeout: 90000 });
    await page.waitForFunction(title => document.querySelector('#stage-chapter-title')?.textContent === title, title);
    await page.waitForFunction(() => {
      const canvas = document.querySelector('#dream-canvas');
      if (!canvas || !canvas.width || !canvas.height) return false;
      const sample = document.createElement('canvas');
      sample.width = 64;
      sample.height = 36;
      const ctx = sample.getContext('2d');
      ctx.drawImage(canvas, 0, 0, 64, 36);
      return new Set(new Uint32Array(ctx.getImageData(0,0,64,36).data.buffer)).size > 60;
    });
    if (route.startsWith('?festival=')) {
      await click('#stage-back-story');
      await page.waitForFunction(title => document.querySelector('#stage-chapter-title')?.textContent === title, CHAPTERS[0].title);
    }
    console.log(title, '画布与入口通过');
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
