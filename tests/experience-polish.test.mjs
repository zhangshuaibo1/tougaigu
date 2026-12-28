import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { CHARACTERS } from '../dist/content.js';

const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../dist/survivor-play.css', import.meta.url), 'utf8');
const app = readFileSync(new URL('../dist/app.js', import.meta.url), 'utf8');

test('every hero has a readable combat identity for roster and detail views', () => {
  assert.equal(CHARACTERS.length, 12);
  for (const hero of CHARACTERS) {
    assert.match(hero.role || '', /\S/, `${hero.id} needs a combat role`);
    assert.match(hero.playstyle || '', /\S/, `${hero.id} needs a playstyle`);
  }
});

test('prep lobby exposes a dynamic three-part run brief', () => {
  for (const id of ['prep-brief', 'prep-brief-loop', 'prep-brief-beat', 'prep-brief-controls']) {
    assert.match(html, new RegExp(`id="${id}"`));
  }
  assert.match(app, /function renderPrepBrief\(\)/);
  assert.match(app, /renderPrepBrief\(\);/);
  assert.match(app, /candidate\.role \|\| '星海旅人'/);
  assert.match(app, /standard: \{/);
  assert.match(app, /endless: \{/);
  assert.match(app, /daily: \{/);
});

test('new roster polish keeps touch targets and reduced-motion fallback explicit', () => {
  assert.match(css, /\.character-role\{/);
  assert.match(css, /\.character-playstyle\{/);
  assert.match(css, /@media \(pointer:coarse\)/);
  assert.match(css, /\.prep-brief::after\{display:none\}/);
});

test('second-pass feedback connects the hero preview to the same 3D skill burst used in combat', () => {
  assert.match(html, /id="arena-atmosphere"/);
  assert.match(app, /function triggerHeroShowcaseBurst\(/);
  assert.match(app, /id="hero-preview-skill"/);
  assert.match(app, /render3DSurvivorPortrait\(canvas, hero\.id, hero\.color, t, yaw, null, burst\)/);
  assert.match(css, /#arena-atmosphere/);
  assert.match(css, /\.hero-preview-skill\.is-firing/);
});

test('third-pass combat and dream feedback has an explicit reduced-motion-safe pulse path', () => {
  const arena = readFileSync(new URL('../dist/arena-3d-stage.js', import.meta.url), 'utf8');
  const engine = readFileSync(new URL('../dist/engine.js', import.meta.url), 'utf8');
  const dreamCss = readFileSync(new URL('../dist/dream-play.css', import.meta.url), 'utf8');
  const dreamApp = readFileSync(new URL('../dist/dream-app.js', import.meta.url), 'utf8');
  assert.match(engine, /impactBursts/);
  assert.match(arena, /export function draw3DImpactBurst\(/);
  assert.match(arena, /draw3DImpactBurst\(r, ib/);
  assert.match(dreamApp, /function pulseStageAction\(/);
  assert.match(dreamCss, /dream-action-pulse/);
  assert.match(dreamCss, /prefers-reduced-motion:reduce/);
});

test('fourth-pass boss and combo feedback is exposed in HUD and audio rhythm', () => {
  assert.match(html, /id="boss-phase"/);
  assert.match(html, /id="combo-tempo-hud"/);
  assert.match(app, /combo-tempo-fill/);
  assert.match(app, /bossHud\?\.classList\.toggle\('is-telegraph'/);
  assert.match(readFileSync(new URL('../dist/engine.js', import.meta.url), 'utf8'), /tempoHz = 360/);
  assert.match(css, /\.combo-tempo-hud/);
  assert.match(css, /#boss-hud\.is-enraged/);
});

test('dream puzzle hints announce and animate the newly revealed clue safely', () => {
  const dreamApp = readFileSync(new URL('../dist/dream-app.js', import.meta.url), 'utf8');
  const dreamCss = readFileSync(new URL('../dist/dream-play.css', import.meta.url), 'utf8');
  assert.match(dreamApp, /paragraph\.classList\.add\('is-new-hint'\)/);
  assert.match(dreamApp, /hintButton\.classList\.add\('is-revealed'\)/);
  assert.match(dreamCss, /puzzle-hint-arrival/);
  assert.match(dreamCss, /prefers-reduced-motion:reduce/);
});

test('render quality is a persisted, accessible user setting', () => {
  assert.match(html, /id="setting-quality"/);
  assert.match(app, /save\.settings\.quality = quality/);
  assert.match(app, /quality: save\.settings\.quality \|\| 'auto'/);
  assert.match(readFileSync(new URL('../dist/content.js', import.meta.url), 'utf8'), /save\.settings\.quality = \['auto', 'balanced', 'high'\]/);
  assert.match(readFileSync(new URL('../dist/arena-3d-stage.js', import.meta.url), 'utf8'), /lowPowerDevice\(\)/);
});

test('signature creature directions have dedicated 3D silhouettes and projectile branches', () => {
  const arena = readFileSync(new URL('../dist/arena-3d-stage.js', import.meta.url), 'utf8');
  for (const id of ['pikamouse', 'squirturtle', 'charwyvern', 'gengarghost']) {
    assert.match(arena, new RegExp(`enemy\.kind === '${id}'`));
  }
  assert.match(arena, /drawSignatureCreatureProjectile\(/);
  assert.match(arena, /b\.spark/);
  assert.match(arena, /b\.bubble/);
  assert.match(arena, /b\.fireball/);
  assert.match(arena, /b\.shadowOrb/);
});

test('bestiary paints a visible fallback before the async 3D showcase is ready', () => {
  assert.match(app, /if \(currentPage === 'journal'\) drawEnemyPortraits\(0, false, nodes\);/);
  assert.match(app, /IntersectionObserver 回调随后只接管视口内卡片/);
});

test('mobile combat HUD keeps event badges readable and separates combo tempo', () => {
  assert.match(css, /\.shrine-pill\{[^}]*white-space:nowrap/);
  assert.match(css, /\.combo-tempo-hud\{top:112px;left:max\(8px,env\(safe-area-inset-left,0px\)\)/);
});

test('arena enemy readability scale stays above the original small silhouettes', () => {
  const arena = readFileSync(new URL('../dist/arena-3d-stage.js', import.meta.url), 'utf8');
  assert.match(arena, /e\.elite \? 1\.34 : 1\.5/);
  assert.match(arena, /e\.boss \|\| e\.bossOrb \? 1/);
});

test('mobile pause loadout gives the build summary enough breathing room', () => {
  assert.match(css, /\.pause-loadout-strip\{max-height:148px;scrollbar-width:thin/);
  assert.match(css, /\.pause-loadout-strip::-webkit-scrollbar-thumb\{background:#6faedf88/);
});

test('dream guide keeps its return action visible while steps scroll internally', () => {
  const dreamCss = readFileSync(new URL('../dist/dream-play.css', import.meta.url), 'utf8');
  assert.match(dreamCss, /\.guide-dialog\{display:flex;flex-direction:column;overflow:hidden\}/);
  assert.match(dreamCss, /\.guide-dialog:not\(\[open\]\)\{display:none\}/);
  assert.match(dreamCss, /\.guide-dialog>\.guide-steps\{min-height:0;overflow-y:auto/);
  assert.match(dreamCss, /data-close="guide-dialog"\]\{position:sticky/);
});

test('main story choices escape labels before entering the choice dialog', () => {
  const dreamApp = readFileSync(new URL('../dist/dream-app.js', import.meta.url), 'utf8');
  assert.match(dreamApp, /escapeHtml\(option\.id\).*escapeHtml\(option\.title\).*escapeHtml\(option\.text\)/);
  assert.equal((dreamApp.match(/data-choice="' \+ escapeHtml\(option\.id\)/g) || []).length, 2);
  assert.equal((dreamApp.match(/type="button" class="choice-option/g) || []).length, 2);
  assert.equal((dreamApp.match(/aria-pressed="' \+ (?:selected|isSelected)/g) || []).length, 2);
});

test('journal cards escape authored text before entering archive markup', () => {
  const dreamApp = readFileSync(new URL('../dist/dream-app.js', import.meta.url), 'utf8');
  assert.match(dreamApp, /escapeHtml\(chapter\.title\)/);
  assert.match(dreamApp, /escapeHtml\(item\.title\)/);
  assert.match(dreamApp, /escapeHtml\(stamp\.title\)/);
});

test('hero turntable exposes keyboard and assistive interaction', () => {
  assert.match(app, /role="img" tabindex="0" aria-label="\$\{escapeHtml\(hero\.name\)\} 3D 角色展台/);
  assert.match(app, /event\.key === 'ArrowLeft' \|\| event\.key === 'ArrowRight'/);
  assert.match(app, /event\.key === 'Home'/);
  assert.match(css, /\.hero-stage-wrap canvas\[data-turntable\]:focus-visible/);
});
