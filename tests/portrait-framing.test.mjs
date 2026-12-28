import test from 'node:test';
import assert from 'node:assert/strict';
import { CHARACTERS, ENEMIES } from '../dist/content.js';
import { createDioramaRenderer, MatrixStack, mat4Multiply } from '../dist/webgl-3d-core.js';
import { render3DEnemyPortrait, render3DSurvivorPortrait } from '../dist/arena-3d-stage.js';
import { previewPose } from '../dist/portrait-showcase.js';

const noop = () => {};

// 截取生产网格生成器提交的顶点。这里只核验投影几何，像素与动画由真实浏览器另验。
function uploadedMeshes() {
  let current;
  const gl = new Proxy({
    createShader: () => ({}), getShaderParameter: () => true,
    createProgram: () => ({}), getProgramParameter: () => true,
    createBuffer: () => ({}), bindBuffer: (_, buffer) => { current = buffer; },
    bufferData: (_, data) => { current.values = data; },
    getExtension: () => null, isContextLost: () => false,
  }, { get: (api, key) => api[key] ?? noop });
  return createDioramaRenderer({ getContext: () => gl }).meshes;
}

const meshes = uploadedMeshes();

function portraitCamera(width, height, margin) {
  const stack = new MatrixStack(), viewProj = new Float32Array(16), matrix = new Float32Array(16);
  const target = { width, height, getContext: () => ({ clearRect: noop, drawImage: noop }) };
  const calls = [];
  const renderer = {
    canvas: {}, stack, viewProj, eyePos: new Float32Array(3), resize: noop, clearLights: noop,
    addPointLight: noop, beginFrame: () => true, drawShadow: noop, drawHalo: noop,
    draw(name, color, material = {}) {
      if (!stack.current.every(Number.isFinite)) {
        assert.fail(`${renderer.pose}: ${name} ${color} 变换矩阵包含无效坐标`);
      }
      if ((material.alpha ?? 1) < .82) return;
      calls.push(name);
      mat4Multiply(matrix, viewProj, stack.current);
      const vertices = meshes[name].posBuf.values;
      for (let i = 0; i < vertices.length; i += 3) {
        const x = vertices[i], y = vertices[i+1], z = vertices[i+2];
        const w = matrix[3]*x + matrix[7]*y + matrix[11]*z + matrix[15];
        const u = (matrix[0]*x + matrix[4]*y + matrix[8]*z + matrix[12]) / w;
        const v = (matrix[1]*x + matrix[5]*y + matrix[9]*z + matrix[13]) / w;
        const clearance = Math.min((1-Math.abs(u))*width/2, (1-Math.abs(v))*height/2);
        if (!(w > 0 && clearance >= margin)) {
          assert.fail(`${renderer.pose}: ${name} ${color} 仅余 ${clearance} px`);
        }
      }
    },
  };
  return { renderer, target, calls };
}

test('图鉴转身、蓄力及七种首领武器在投影后留有边距', () => {
  // 覆盖月刃伸到最右、翼尖抬到最高、海胆星饰上扬和星轨鳗侧转等不同动作时刻。
  const samples = [[0,0],[5.6286,.23],[23.5567,-.52],[99.8555,-.52],[127.335,-.52],
    [156.1415,.675],[190.2655,.675],[238.938,-.21],[263.5019,-.675],[267.4045,.675]];
  const regular = portraitCamera(112,112,1), boss = portraitCamera(240,240,5);
  const weapons = new Set();
  for (const enemy of ENEMIES) {
    const isBoss = enemy.id === 'boss';
    const { renderer, target, calls } = isBoss ? boss : regular;
    for (let stage = 1; stage <= (isBoss ? 7 : 1); stage++) {
      for (const [t, yaw] of samples) {
        calls.length = 0;
        renderer.pose = `${enemy.id} ${stage} t=${t} yaw=${yaw}`;
        assert.ok(render3DEnemyPortrait(target, enemy.id, t, stage, renderer, yaw));
        assert.equal(renderer.stack.depth, 0);
        assert.ok(calls.length > 10);
        if (isBoss && stage >= 4 && t === 0) weapons.add(calls.join(','));
      }
    }
  }
  assert.equal(weapons.size, 4);
});

test('英雄的发饰、冠冕及星灵在完整转台与小卡片上不出框', () => {
  for (const [w,h] of [[304,412],[124,168]]) {
    const { renderer, target, calls } = portraitCamera(w,h,1);
    for (const hero of CHARACTERS) {
      for (const [t, elapsed] of [[0,0],[54.73,350],[121.75,350],[173.93,480],[239.52,890]]) {
        const { burst, progress } = previewPose(elapsed, false);
        for (let n = 0; n < 12; n++) {
          const yaw = n*Math.PI/6;
          renderer.pose = `${hero.id} ${w}×${h} t=${t} yaw=${yaw}`;
          calls.length = 0;
          assert.ok(render3DSurvivorPortrait(target, hero.id, hero.color, t, yaw, renderer, burst, progress));
          assert.equal(renderer.stack.depth, 0);
          assert.ok(calls.length > 10);
        }
      }
    }
  }
});
