import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { BESTIARY_GROUPS, createPortraitLoop, previewPose } from '../dist/portrait-showcase.js';
import { CHARACTERS, ENEMIES, ELEMENT_DAMAGE_PROFILES, getEnemyElementProfile } from '../dist/content.js';
import {
  draw3DSurvivorHero, draw3DSkillBurst, draw3DArenaEnemy, draw3DMeteorPod, draw3DAstralShrine,
} from '../dist/arena-3d-stage.js';
import { castStrength } from '../dist/hero-cast.js';
import { MatrixStack } from '../dist/webgl-3d-core.js';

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
  assert.match(css, /\.hero-role-line\{/);
  assert.match(app, /candidate\.playstyle/);
  assert.match(app, /escapeHtml\(hero\.playstyle\)/);
  assert.match(css, /@media \(pointer:coarse\)/);
  assert.match(html, /<details id="prep-brief"[^>]*>\s*<summary>/);
  assert.doesNotMatch(css, /brief-sheen/);
  assert.match(css, /\.survivor-play\.reduced-motion[^}]*animation:none/);
});

test('second-pass feedback connects the hero preview to the same 3D skill burst used in combat', () => {
  assert.match(html, /id="arena-atmosphere"/);
  assert.match(app, /function triggerHeroShowcaseBurst\(/);
  assert.match(app, /id="hero-preview-skill"/);
  assert.match(app, /render3DSurvivorPortrait\(canvas, hero\.id, hero\.color, t, yaw, null, burst, progress\)/);
  assert.match(app, /event\.code === 'KeyF' && \$\('#prep-dialog'\)\.open/);
  assert.match(app, /aria-keyshortcuts="F"/);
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
  assert.match(app, /if \(!node\.dataset\.rendered\) paintPortrait\(node, 0, true, true\);/);
  assert.match(app, /const mod = !placeholder && stereo3DEnabled && arena3DModule/);
  assert.match(app, /rendered \|\| renderEnemyPortrait2D\(canvas, id, t, stage\)/);
  assert.match(app, /portraitLoop\.setVisible\(entry\.target, entry\.isIntersecting\)/);
});

test('mobile combat HUD keeps event badges readable and separates combo tempo', () => {
  assert.match(css, /\.shrine-pill\{[^}]*white-space:nowrap/);
  const rules = css.match(/\.combo-tempo-hud\{([^}]+)\}/)[1];
  assert.match(rules, /white-space:nowrap/);
  assert.match(rules, /grid-template-columns:max-content max-content/);
  assert.doesNotMatch(rules, /position:absolute/);
  assert.match(app, /nextTier\.minCombo - combo/);
  assert.match(app, /comboTempoHud\.hidden = combo < 3 \|\| activeRun\?\.mode === 'daily'/);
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
  assert.match(app, /role="img" tabindex="0" aria-label="\$\{escapeHtml\(hero\.name\)\} 角色展台/);
  assert.match(app, /rendered \? '3D 角色展台[^']+' : '角色立绘/);
  assert.match(app, /aria-keyshortcuts="ArrowLeft ArrowRight Home"/);
  assert.match(app, /id="hero-reset-view"[^>]+aria-label="复位角色视角"/);
  assert.match(app, /'lostpointercapture'/);
  assert.match(app, /event\.key === 'ArrowLeft' \|\| event\.key === 'ArrowRight'/);
  assert.match(app, /event\.key === 'Home'/);
  assert.match(css, /\.hero-stage-wrap canvas\[data-turntable\]:focus-visible/);
});


test('skill preview expands once, resets after its duration and has a still frame', () => {
  const poses = Array.from({length:111}, (_, i) => previewPose(i * 10, false));
  assert.equal(poses[0].burst, 0);
  assert.ok(poses[35].burst > .99);
  assert.deepEqual(poses.at(-1), {burst:0, progress:1});
  assert.ok(poses.every((pose, i) => !i || pose.progress > poses[i-1].progress));
  assert.ok(poses.every(({burst}) => burst >= 0 && burst <= 1));
  assert.deepEqual(previewPose(0, true), previewPose(1000, true));
  assert.deepEqual(previewPose(1100, true), previewPose(Infinity, false));
});

test('战技抬手与回落连续，十二位英雄有独立的施法轮廓', () => {
  const marks = new Set();
  const gestures = new Set();
  const stack = new MatrixStack();
  const calls = [];
  const renderer = {stack, draw(mesh, color, material) {
    calls.push({mesh, color, material, position:[...stack.current.slice(12,15)]});
  }};
  for (const { id } of CHARACTERS) {
    const hands = strength => {
      calls.length = 0;
      draw3DSurvivorHero(renderer, { variant:id, headingYaw:0, time:0, skillBurst:strength, attackPulse:strength });
      assert.equal(stack.depth, 0);
      const result = calls.filter(c=>c.mesh==='sphere' && ['#fff9ee','#ffece0'].includes(c.color))
        .slice(0,2).flatMap(c=>c.position);
      assert.equal(result.length, 6);
      assert.ok(result.every(Number.isFinite));
      return result;
    };
    const before = hands(.079);
    assert.ok(hands(.081).every((value,i)=>Math.abs(before[i]-value)<.12), id+' 抬手跳变');
    gestures.add(hands(1).map(n=>n.toFixed(1)).join(','));
    calls.length = 0;
    const effect = {kind:id, age:.34, duration:.95, x:0, y:0};
    draw3DSkillBurst(renderer, effect);
    assert.equal(stack.depth, 0);
    assert.ok(calls.length > 2 && calls.length <= 20);
    assert.ok(calls.every(c=>c.position.every(Number.isFinite) && c.material.depthWrite===false));
    marks.add(calls.map(c=>c.mesh).join(','));
    calls.length = 0;
    draw3DSkillBurst(renderer, {...effect, age:effect.duration});
    assert.equal(calls.length, 0);
  }
  assert.equal(marks.size, CHARACTERS.length);
  assert.equal(gestures.size, CHARACTERS.length);
  assert.deepEqual([-.1,0,.32,1,Infinity,NaN].map(castStrength), [0,0,1,0,0,0]);
});

test('受击、补给和充能的光效有可见尺寸，命中波向外扩散并淡出', () => {
  const stack = new MatrixStack();
  const calls = [];
  const renderer = { stack, draw(mesh, color, material) {
    const m = stack.current;
    calls.push({mesh, color, alpha: material?.alpha ?? 1, radius: Math.hypot(m[0],m[1],m[2])});
  }};
  const band = color => {
    const call = calls.find(c=>c.mesh==='ringedDisc' && c.color===color);
    assert.ok(call?.radius >= 5 && call.alpha > .1, color);
    assert.equal(stack.depth, 0);
    calls.length = 0;
    return call;
  };
  const bat = {kind:'bat', r:16, age:1.2, flash:.15};
  draw3DArenaEnemy(renderer,bat,1.2);
  const first = band('#fff0a8');
  draw3DArenaEnemy(renderer,{...bat,flash:.05},1.3);
  const later = band('#fff0a8');
  assert.ok(later.radius > first.radius && later.alpha < first.alpha);
  draw3DArenaEnemy(renderer,bat,1.2,true);
  assert.ok(!calls.some(c=>c.mesh==='ringedDisc' && c.color==='#fff0a8'));
  calls.length=0;
  draw3DMeteorPod(renderer,{x:0,y:0,id:4,flash:.18},.25);
  band('#ffe699');
  draw3DAstralShrine(renderer,{x:0,y:0,id:2,r:44,charge:.66},.8);
  band('#ffffff');
  const src=readFileSync(new URL('../dist/arena-3d-stage.js',import.meta.url),'utf8');
  assert.doesNotMatch(src,/scale\(0\.05, 0\.05, 0\.05\)/);
});

test('图鉴含四种飞升血脉，第七阶三枚预览星核不混入战斗模型',()=>{
  const stack=new MatrixStack(), phases=new Set();
  for (let stage=1; stage<=7; stage++) {
    const calls=[];
    const renderer={stack,draw(mesh,color){calls.push({mesh,color})}};
    const entity={kind:'boss',boss:true,r:24,stage,age:.6};
    draw3DArenaEnemy(renderer,entity,.6,false,0,{showcase:true});
    assert.equal(stack.depth,0);
    assert.equal(calls.filter(c=>c.mesh==='head').length,1);
    assert.equal(calls.filter(c=>c.color==='#77f7d1').length,stage===7 ? 3 : 0);
    phases.add(calls.map(c=>c.mesh).join(','));
    calls.length=0;
    draw3DArenaEnemy(renderer,entity,.6);
    assert.equal(calls.filter(c=>c.color==='#77f7d1').length,0);
    assert.equal(stack.depth,0);
  }
  assert.equal(phases.size,7);
});

test('visible portraits share a one-model frame budget, including slow devices and pointer bursts', () => {
  const frames = new Map(), painted = [];
  let sequence = 0, still = false;
  const loop = createPortraitLoop({
    paint: (card, now, reduced) => painted.push({card, now, reduced}),
    reduced: () => still,
    schedule: fn => { frames.set(++sequence, fn); return sequence; },
    cancel: id => frames.delete(id),
  });
  const tick = now => {
    assert.equal(frames.size, 1);
    const [handle, cb] = frames.entries().next().value;
    frames.delete(handle);
    const before = painted.length;
    cb(now);
    assert.ok(painted.length - before <= 1);
  };
  const detail = { dataset: {turntable:'1'} };
  const roster = CHARACTERS.map(hero => ({dataset:{portrait:hero.id}}));
  for (const card of [...roster, detail]) loop.setVisible(card, true);
  assert.equal(frames.size, 0);
  loop.enable(true);
  for (let t = 0; t < 2600; t += 100) tick(t);
  assert.equal(painted[0].card, detail);
  assert.equal(new Set(painted.map(p => p.card)).size, 13);
  for (let n = 0; n < 200; n++) loop.redraw(roster[3]);
  tick(2600);
  assert.equal(painted.at(-1).card, roster[3]);
  loop.setVisible(roster[3], false);
  loop.enable(false);
  assert.equal(frames.size, 0);
  still = true;
  loop.redraw();
  loop.enable(true);
  painted.length = 0;
  for (let n = 0; n < 12; n++) tick(2700+n*16);
  assert.equal(frames.size, 0);
  assert.ok(painted.every(p => p.reduced && p.card !== roster[3]));
  loop.redraw(detail);
  tick(3000);
  assert.equal(painted.at(-1).card, detail);
  assert.equal(frames.size, 0);
  loop.redraw();
  loop.reset();
  assert.equal(frames.size, 0);
});

test('each creature belongs to exactly one named element filter, including all four whimsy species', () => {
  const all = BESTIARY_GROUPS.flatMap(row => row.elements);
  assert.deepEqual(all.slice().sort(),Object.keys(ELEMENT_DAMAGE_PROFILES).sort());
  const groups = BESTIARY_GROUPS.map(row => ENEMIES.filter(enemy => row.elements.includes(getEnemyElementProfile(enemy.id).id)));
  assert.ok(groups.every(list => list.length > 0));
  assert.equal(groups.flat().length,36);
  assert.equal(new Set(groups.flat().map(e => e.id)).size,36);
  assert.deepEqual(groups[BESTIARY_GROUPS.findIndex(g=>g.id==='whimsy')].map(e=>e.id).sort(),
    ['ggbondpig','slime','sootsprite','tmallcat']);
});
