import test from 'node:test';
import assert from 'node:assert/strict';
import { draw3DChapterArchitecture } from '../dist/dream-3d-architecture.js';
import { DREAM_LEVELS } from '../dist/dream-levels.js';
import { getFestivalLevel } from '../dist/dream-festival-levels.js';
import { FESTIVAL_VISUAL_IDS } from '../dist/dream-festival-art.js';
import { getTravelerOpacity } from '../dist/dream-traveler-art.js';
import { getStageActions } from '../dist/dream-ui.js';
import { MatrixStack } from '../dist/webgl-3d-core.js';

test('each story and festival skyline has its own composition within a bounded draw budget', () => {
  const scenes = [
    ...DREAM_LEVELS.map((level, chapterIndex) => ({ mode: 'story', level, chapterIndex })),
    ...FESTIVAL_VISUAL_IDS.map(festivalId => ({ mode: 'festival', level: getFestivalLevel(festivalId), festivalId, chapterIndex: 0 })),
  ];
  const compositions = new Set();
  for (const scene of scenes) {
    const stack = new MatrixStack(48);
    const draws = [];
    draw3DChapterArchitecture({ stack, draw(mesh, color) {
      draws.push([mesh, color, ...stack.current.slice(12, 15)]);
    } }, { ...scene, viewWidth: 1100, lanterns: [], options: { reducedMotion: true } });
    assert.equal(stack.depth, 0, scene.level.id);
    assert.ok(draws.length > 40 && draws.length < 700, `${scene.level.id} received ${draws.length} architecture draws`);
    compositions.add(JSON.stringify(draws));
  }
  assert.equal(compositions.size, scenes.length);
});

test('protection eases in and out of one translucent pose, including reduced motion', () => {
  assert.equal(getTravelerOpacity(2.1), 1);
  assert.equal(getTravelerOpacity(0), 1);
  assert.equal(getTravelerOpacity(1.05, true), 1);
  assert.ok(getTravelerOpacity(1.05) < getTravelerOpacity(1.8));
  for (let frame = 1; frame < 125; frame++) {
    const elapsed = frame / 60;
    assert.ok(Math.abs(getTravelerOpacity(2.1 - elapsed) - getTravelerOpacity(2.1 - elapsed + 1 / 60)) < 0.01);
  }
});

test('action labels follow reachable controls and retain engine interaction priority', () => {
  const snapshot = { form: 'soul', capActivity: { nearbySwitchId: 'a' }, lostCase: { selectedTarget: 'object' } };
  assert.equal(getStageActions(snapshot).interactDescription, '转动导向铃 A');
  assert.equal(getStageActions({ ...snapshot, moonPlay: { near: true, canTurn: true } }).action, '转月镜');
  assert.equal(getStageActions({ ...snapshot, target: { kind: 'hazard' } }).action, '定住危险');
  assert.equal(getStageActions({ ...snapshot, target: { kind: 'lamp' } }).action, '解谜');
  assert.equal(getStageActions({ form: 'body', capActivity: { canReplay: true }, lostCase: { canOpen: true } }).interact, '再借一景');
  assert.equal(getStageActions({ form: 'body', lostCase: { canOpen: true, nextCase: true } }).interact, '下一件失物');
  assert.equal(getStageActions({ form: 'body', lostCase: { canOpen: true, replay: true } }).interact, '再认领');
  assert.equal(getStageActions({ form: 'soul', lostCase: { selectedTarget: 'object' } }).action, '翻看物证');
  assert.equal(getStageActions({ form: 'soul', lostCase: { selectedTarget: 'claimant', seenClues: 1, totalClues: 2 } }).action, '回声脉冲');
  assert.equal(getStageActions({ form: 'soul', lostCase: { selectedTarget: 'claimant', seenClues: 2, totalClues: 2 } }).action, '交还失物');
});
