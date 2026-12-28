// Authored Non-Repetitive 3-Act Panoramic 3D Storybook World for 《掀起你的头盖骨》 (DreamGame).
// Eliminates wallpaper bay-cloning (zero tile-stride repetition, zero duplicate sky moons,
// zero oppressive ceiling bars, zero brick-grid bookcase/pigeonhole walls).
// Composes a singular Celestial Sky Wonder + Aurora Ribbon, an undulating Multi-Ridge Cloud-Sea &
// Mountain Panorama, 3 distinct Act I / Act II / Act III Far-Mid-Near landmarks per Story Chapter,
// and 10 bespoke Seasonal Festival Horizon Skylines in pure Zero-Green Royal-Sapphire & Warm Gold/Ivory.

import { parseHexColor } from './webgl-3d-core.js';

const TAU = Math.PI * 2;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const finite = (v, fb = 0) => (Number.isFinite(v) ? v : fb);

/** 判断给定世界 Z 平面上的独立地标在考虑视差偏航后是否落入当前可见视口范围。 */
function isLandmarkVisible(view, zPlane, cx, halfSpan = 420) {
  const dist = Math.max(260, finite(view.camDist, 760));
  const width = Math.max(320, finite(view.width, 960));
  const left = finite(view.left, 0);
  const parallaxShift = (-zPlane * finite(view.yawBias, 0)) / dist;
  const expand = Math.abs(zPlane / dist) * width * 0.58 + halfSpan;
  return cx >= left - parallaxShift - expand && cx <= left + width - parallaxShift + expand;
}

/** 绘制十六幕连绵不重复的远山层峦与月光云海天际长卷（彻底消除空洞断层与重复平铺）。 */
export function draw3DPanoramicCloudSeaHorizon(r, v = {}) {
  if (!r?.stack) return;
  // 六章插画有完整的天际线。加载期间以及节日场景用低矮的薄雾和远山衔接。
  const density = 1 - clamp(finite(v.skyBlend, 0), 0, 1);
  if (density < .02) return;
  const s = r.stack;
  const W = Math.max(1600, finite(v.worldWidth, 2200));
  const t = v.reduced ? 0 : finite(v.t, 0);
  const dawn = Number(v.seals) >= 2;
  const ridgeDeep = '#0c1940';
  const ridgeMid = '#142862';
  const ridgeRim = dawn ? '#294ca6' : '#1d3880';
  const cloudShadow = '#203e8c';
  const cloudLit = dawn ? '#fff4d6' : '#dbeeff';
  const cloudAzure = '#8ec8ff';

  // 1. 远景不对称七峰层峦剪影（Z = -404，每座山峰位置、宽度、高度、坡度均不相同）
  const peaks = [
    [0.06, 340, 148, 0],
    [0.21, 460, 215, 1],
    [0.37, 310, 136, 0],
    [0.53, 520, 242, 1],
    [0.69, 370, 168, 0],
    [0.84, 480, 226, 1],
    [0.97, 330, 154, 0],
  ];
  for (let idx = 0; idx < peaks.length; idx++) {
    const [u, pw, ph, tall] = peaks[idx];
    const px = u * W;
    if (!isLandmarkVisible(v, -404, px, pw * 0.8)) continue;
    s.push().translate(px, -582, -404);
    s.push().translate(0, ph * .26, 0).scale(pw * .76, ph * .71, 68);
    r.draw('cone', tall ? ridgeMid : ridgeDeep, { alpha:.48 * density, roughness: .72, rim: .36, rimColor: '#8ec8ff', depthWrite:false });
    s.pop();
    s.push().translate(tall ? -pw * .14 : pw * .16, ph * .25, 16).scale(pw * .50, ph * .24, 52);
    r.draw('lowSphere', ridgeRim, { alpha:.21 * density, roughness:.64, emissive:dawn ? .18 : .08, depthWrite:false });
    s.pop();
    s.pop();
  }

  // 2. 中远景错落起伏的九团月光云海（Z = -278，随微风缓慢呼吸起伏，双灯齐亮泛起破晓暖金边）
  const clouds = [
    [0.04, 155, 42, -522, 0],
    [0.16, 210, 56, -506, 1],
    [0.29, 140, 38, -528, 2],
    [0.42, 235, 62, -498, 1],
    [0.56, 168, 44, -520, 0],
    [0.68, 220, 58, -504, 2],
    [0.80, 148, 40, -525, 0],
    [0.91, 205, 54, -508, 1],
    [1.02, 160, 44, -520, 2],
  ];
  for (let idx = 0; idx < clouds.length; idx++) {
    const [u, cw, ch, cy, tone] = clouds[idx];
    const drift = v.reduced ? 0 : Math.sin(t * 0.28 + idx * 1.3) * 12;
    const cx = u * W + drift;
    if (!isLandmarkVisible(v, -278, cx, cw + 90)) continue;
    s.push().translate(cx, cy, -278).rotateZ(Math.sin(idx * 2.3) * .04);
    s.push().scale(cw, ch * .40, 48);
    r.draw('lowSphere', cloudShadow, { alpha: .21 * density, roughness: 0.52, emissive: 0.18, depthWrite: false });
    s.pop();
    s.push().translate(-cw * .18, ch * .16, 10).scale(cw * .76, ch * .19, 28);
    r.draw('lowSphere', tone === 1 ? cloudLit : cloudAzure, {
      alpha: .14 * density,
      emissive: dawn && tone === 1 ? 0.72 : 0.48,
      depthWrite: false,
    });
    s.pop();
    if (dawn && tone === 1) {
      s.push().translate(cw * 0.12, ch * 0.48, 14).scale(cw * 0.38, ch * 0.26, 24);
      r.draw('lowSphere', '#ffd86b', { alpha: .22 * density, emissive: 0.86, depthWrite: false });
      s.pop();
    }
    s.pop();
  }
}

// 每道拱按实际拱脚间距接上立柱。立柱伸到景深下方，转动视角时也不会露出断口。
function drawArchSupports(r, halfSpan, springY, z, stone, bottom = -64) {
  const s = r.stack;
  const radius = Math.min(15, halfSpan * .09);
  for (const side of [-1,1]) {
    s.push().translate(side * halfSpan, (bottom + springY) / 2, z)
      .scale(radius, springY - bottom + 3, radius);
    r.draw('flutedPillar', stone, { roughness:.52, rim:.38 });
    s.pop();
    s.push().translate(side * halfSpan, springY - 4, z).scale(radius * 1.26,6,radius * 1.26);
    r.draw('cylinder', '#d59860', { roughness:.39, emissive:.2 });
    s.pop();
  }
}

// 窗棂留出暖色与暗面的分界，远处房屋不再只有一整块发光面。
function drawLitWindow(r, x, y, z, width, height, light, warmth) {
  const s = r.stack;
  s.push().translate(x, y, z);
  s.push().scale(width, height, 2.4);
  r.draw('softBox', light, { emissive: warmth, roughness:.3 });
  s.pop();
  s.push().translate(0, 0, 1.5).scale(Math.max(1.2, width * .10), height, 1.6);
  r.draw('box', '#352d54', { roughness:.58 });
  s.pop();
  s.push().translate(0, height * .14, 1.5).scale(width, 1.6, 1.6);
  r.draw('box', '#473955', { roughness:.58 });
  s.pop();
  s.pop();
}

/** 第一章（苔灯站台）非重复三幕全景长卷：起程水塔与售票亭 → 单跨长虹石桥与夜行快车 → 远方钟楼与信号灯门。 */
function drawStationArchitecture(r, v) {
  const s = r.stack;
  const W = Math.max(1900, finite(v.worldWidth, 2020));
  const stone = '#203878';
  const darkIron = '#122250';
  const trimIron = '#6ca6e8';
  const warmWin = '#8ec8ff';
  const gold = '#ffd86b';

  // FAR Act I (x = 0.15 * W): 复古石砌水塔与扳道信号小楼（独一无二）
  const fx1 = W * 0.15;
  if (isLandmarkVisible(v, -322, fx1, 340)) {
    s.push().translate(fx1, -460, -322);
    for (const lx of [-34, 34]) {
      s.push().translate(lx, 62, 0).scale(7.5, 124, 7.5);
      r.draw('cylinder', darkIron, { roughness: 0.52 });
      s.pop();
    }
    s.push().translate(0, 152, 0).scale(54, 68, 54);
    r.draw('cylinder', stone, { roughness: 0.46, rim: 0.42 });
    s.pop();
    for (const band of [124,180]) {
      s.push().translate(0, band, 0).scale(55, 5, 55);
      r.draw('cylinder', trimIron, { roughness:.29, emissive:.22 });
      s.pop();
    }
    drawLitWindow(r, 0, 152, 55, 21, 26, '#ffca77', .76);
    s.push().translate(0, 204, 0).scale(62, 44, 62);
    r.draw('cone', '#2c4ea8', { roughness: 0.40 });
    s.pop();
    s.push().translate(0, 232, 0).scale(3.4);
    r.draw('star3d', gold, { emissive: 0.90 });
    s.pop();
    s.push().translate(108, -14, 14).scale(72, 218, 52);
    r.draw('box', '#172b62', { roughness: 0.58 });
    s.pop();
    s.push().translate(108, 108, 14).scale(82, 36, 58);
    r.draw('gableRoof', '#28489c', { roughness: 0.44 });
    s.pop();
    drawLitWindow(r, 108, 56, 41, 24, 22, gold, .74);
    s.pop();
  }

  // FAR Act II (x = 0.50 * W): 恢弘单跨长虹高架拱桥（整关唯一一座大跨度主桥，绝不复制平铺）
  const fx2 = W * 0.50;
  if (isLandmarkVisible(v, -318, fx2, 520)) {
    s.push().translate(fx2, -430, -318);
    drawArchSupports(r, 243, 76, 0, stone, -280);
    s.push().translate(0, 76, 0).scale(282, 103, 38);
    r.draw('arch', '#294898', { roughness: 0.50, rim: 0.42 });
    s.pop();
    s.push().translate(0, 182, 0).scale(560, 14, 48);
    r.draw('box', '#3860b8', { roughness: 0.46 });
    s.pop();
    s.push().translate(0, 168, 22).scale(8.5);
    r.draw('thinTorus', gold, { roughness: 0.18, emissive: 0.78 });
    s.pop();
    s.pop();
  }

  // 铁轨和车轮都在桥面，等末节车厢驶出画面才从另一端重新出现。
  s.push().translate(W / 2, -246, -314).scale(W + 1200, 5, 16);
  r.draw('box', darkIron, { roughness:.39, rim:.58 });
  s.pop();
  s.push().translate(W / 2, -244, -305).scale(W + 1200, 1.8, 2);
  r.draw('box', '#d9a966', { emissive:.44 });
  s.pop();
  const trainSpan = W + 1520;
  const trainX = v.reduced ? 233 : ((v.t * 46 + 846) % trainSpan) - 616;
  s.push().translate(trainX, -227, -314);
  for (let car = 0; car < 4; car++) {
    const cx = -car * 86;
    if (!isLandmarkVisible(v,-314,trainX + cx,110)) continue;
    s.push().translate(cx, 0, 0);
    s.push().scale(74, 24, 24);
    r.draw('softBox', car === 0 ? '#182c68' : '#223c84', { roughness: 0.44, rim: 0.40 });
    s.pop();
    if (car) {
      s.push().translate(43, -6, 0).scale(14, 3.5, 5);
      r.draw('box', trimIron, { roughness:.32 });
      s.pop();
    }
    for (const wx of [-23,23]) {
      s.push().translate(wx,-11,10).rotateX(Math.PI * .5).scale(5.5,2.4,5.5);
      r.draw('cylinder', '#3a4871', { rim:.58, rimColor:gold });
      s.pop();
    }
    for (let w = -1; w <= 1; w++) {
      s.push().translate(w * 20, 2, 12.2).scale(12, 8, 2);
      r.draw('box', car === 0 ? gold : warmWin, { emissive: 0.90 });
      s.pop();
    }
    if (car === 0) {
      s.push().translate(26, 16, 0).scale(4.5, 11, 4.5);
      r.draw('taperCyl', trimIron, { roughness: 0.32 });
      s.pop();
      s.push().translate(37.5, 3.5, 0).scale(3.8);
      r.draw('lowSphere', '#fff4c4', { emissive: 0.96, roughness: 0.12 });
      s.pop();
      for (let pIdx = 0; pIdx < 3; pIdx++) {
        const u = v.reduced ? (pIdx + 1) * 0.26 : (((v.t * 0.85 + pIdx * 0.33) % 1));
        s.push().translate(24 - u * 54, 24 + u * 26, 2).scale(5.2 + u * 8.0, 4.2 + u * 6.0, 5.0 + u * 5.6);
        r.draw('lowSphere', '#dbeeff', { alpha: (1 - u * 0.82) * 0.46, emissive: 0.30, depthWrite: false });
        s.pop();
      }
    } else if (car === 3) {
      s.push().translate(-38.5, 4.2, 0).rotateY(v.reduced ? 0.3 : v.t * 2.2).scale(3.4);
      r.draw('star3d', gold, { emissive: 0.94 });
      s.pop();
    }
    s.pop();
  }
  s.pop();

  // FAR Act III (x = 0.85 * W): 终点远眺总站大钟塔（唯一高耸地标，指引终点方向）
  const fx3 = W * 0.85;
  if (isLandmarkVisible(v, -326, fx3, 340)) {
    s.push().translate(fx3, -490, -326);
    s.push().translate(0, 145, 0).scale(78, 290, 72);
    r.draw('box', '#1b3272', { roughness: 0.54, rim: 0.38 });
    s.pop();
    s.push().translate(0, 316, 0).scale(92, 78, 84);
    r.draw('gableRoof', '#2c52b0', { roughness: 0.42 });
    s.pop();
    s.push().translate(0, 228, 38).scale(24, 24, 4);
    r.draw('sphere', '#fffbf2', { emissive: 0.86, roughness: 0.18 });
    s.pop();
    s.push().translate(0, 228, 39.5).scale(26, 26, 3);
    r.draw('thinTorus', gold, { roughness: 0.16, emissive: 0.84 });
    s.pop();
    s.push().translate(0, 228, 41).rotateZ(v.reduced ? 0.5 : v.t * 0.35).translate(0, 7, 0).scale(1.8, 14, 1.2);
    r.draw('softBox', '#ff3860', { emissive: 0.92 });
    s.pop();
    s.pop();
  }

  // MID Act I (x = 0.16 * W): 始发木艺售票小亭与旅人皮箱堆（无遮天闭塞背景墙）
  const mx1 = W * 0.16;
  if (isLandmarkVisible(v, -108, mx1, 320)) {
    s.push().translate(mx1, -556, -108);
    s.push().translate(0, -27, -14).scale(108, 65, 41);
    r.draw('box', '#192a50', { roughness:.58 });
    s.pop();
    s.push().translate(0, 62, -14).scale(112, 124, 42);
    r.draw('softBox', '#162a62', { roughness: 0.50, rim: 0.38 });
    s.pop();
    s.push().translate(0, 138, -12).scale(132, 46, 52);
    r.draw('gableRoof', '#284a9e', { roughness: 0.40 });
    s.pop();
    drawLitWindow(r, 0, 68, 9, 52, 44, '#ffc778', .57);
    s.push().translate(0, 44, 12).scale(66,5,14);
    r.draw('softBox', '#c08468', { roughness:.48 });
    s.pop();
    s.push().translate(0, 94, 10).scale(32, 18, 6);
    r.draw('arch', '#fffbf2', { roughness: 0.24, emissive: 0.42 });
    s.pop();
    s.push().translate(86, 16, 12).rotateY(-0.26).scale(34, 22, 22);
    r.draw('softBox', '#ff3860', { roughness: 0.38, emissive: 0.28 });
    s.pop();
    s.push().translate(86, 34, 12).rotateY(0.18).scale(24, 14, 16);
    r.draw('softBox', '#fffbf2', { roughness: 0.30, emissive: 0.36 });
    s.pop();
    s.pop();
  }

  // MID Act II (x = 0.49 * W): 通透铸铁花拱候车凉亭与时刻表牌（镂空透出远方夜车与云海）
  const mx2 = W * 0.49;
  if (isLandmarkVisible(v, -106, mx2, 360)) {
    s.push().translate(mx2, -558, -106);
    for (const side of [-1, 1]) {
      s.push().translate(side * 138, 118, -6).scale(8.5, 236, 8.5);
      r.draw('flutedPillar', trimIron, { roughness: 0.38, rim: 0.46 });
      s.pop();
    }
    s.push().translate(0, 242, -6).scale(156, 86, 26);
    r.draw('gothicArch', trimIron, { roughness: 0.34, rim: 0.50 });
    s.pop();
    s.push().translate(0, 298, 8).scale(11, 11, 1.4);
    r.draw('thinTorus', gold, { roughness: 0.18, emissive: 0.86 });
    s.pop();
    s.push().translate(-42, 18, 8).scale(82, 9, 22);
    r.draw('softBox', '#203a82', { roughness: 0.48 });
    s.pop();
    s.push().translate(68, 58, 6).scale(48, 34, 4.5);
    r.draw('softBox', '#112256', { roughness: 0.42 });
    s.pop();
    for (const ry of [8, 0, -8]) {
      s.push().translate(68, 58 + ry, 9).scale(36, 3.2, 1);
      r.draw('box', ry === 8 ? gold : warmWin, { emissive: 0.84 });
      s.pop();
    }
    s.pop();
  }

  // MID Act III (x = 0.82 * W): 进站双翼信号灯门廊（呼应终点大门）
  const mx3 = W * 0.82;
  if (isLandmarkVisible(v, -104, mx3, 300)) {
    s.push().translate(mx3, -556, -104);
    s.push().translate(0, 96, 0).scale(5.2, 192, 5.2);
    r.draw('cylinder', trimIron, { roughness: 0.34 });
    s.pop();
    s.push().translate(-22, 162, 4).scale(38, 12, 4);
    r.draw('softBox', v.seals >= 2 ? gold : '#ff3860', { emissive: 0.82 });
    s.pop();
    s.push().translate(18, 174, 4).rotateZ(v.reduced ? 0 : Math.sin(v.t * 2.1) * 0.10).scale(6.2, 7.2, 6.2);
    r.draw('bellDome', gold, { roughness: 0.18, emissive: 0.78 });
    s.pop();
    s.pop();
  }

  // NEAR (Z = +70): 移除沉闷横梁，改为三处轻盈不对称前景小景
  const nearSpots = [
    [W * 0.14, 'watch'],
    [W * 0.50, 'lamp'],
    [W * 0.85, 'pennant'],
  ];
  for (const [nx, kind] of nearSpots) {
    if (!isLandmarkVisible(v, 70, nx, 220)) continue;
    const sway = v.reduced ? 0 : Math.sin(v.t * 1.4 + nx * 0.01) * 0.06;
    s.push().translate(nx, kind === 'pennant' ? -592 : -46, 70);
    if (kind === 'watch') {
      s.push().translate(0, -14, 0).rotateZ(sway).scale(11, 11, 2.2);
      r.draw('thinTorus', gold, { roughness: 0.18, emissive: 0.78 });
      s.pop();
      s.push().translate(0, -14, 0).scale(8.5, 8.5, 1.4);
      r.draw('sphere', '#182c68', { roughness: 0.30, emissive: 0.34 });
      s.pop();
    } else if (kind === 'lamp') {
      s.push().scale(18, 10, 4);
      r.draw('arch', trimIron, { roughness: 0.34 });
      s.pop();
      s.push().translate(0, -12, 0).rotateZ(sway).scale(8.5, 6.4, 8.5);
      r.draw('bellDome', '#24489e', { roughness: 0.26, emissive: 0.32 });
      s.pop();
      s.push().translate(0, -16, 0).scale(4.2);
      r.draw('sphere', '#fff4c4', { emissive: 0.92 });
      s.pop();
    } else {
      s.push().translate(0, 18, 0).scale(2.6, 36, 2.6);
      r.draw('cylinder', '#203c86', { roughness: 0.42 });
      s.pop();
      s.push().translate(8, 30, 0).scale(12, 6, 2);
      r.draw('wing', gold, { roughness: 0.22, emissive: 0.72 });
      s.pop();
    }
    s.pop();
  }
}

/** 第二章（倒流温室）非重复三幕全景长卷：逆流水渠塔 → 皇家星穹水晶总馆 → 风铃种子高塔。 */
function drawGreenhouseArchitecture(r, v) {
  const s = r.stack;
  const W = Math.max(2000, finite(v.worldWidth, 2180));
  const cobaltFrame = '#5c94dc';
  const deepIndigo = '#15285e';
  const glassTint = '#8ec8ff';
  const gold = '#ffd86b';

  // FAR Act I (x = 0.16 * W): 逆流飞瀑水渠石塔与悬浮水珠带
  const fx1 = W * 0.16;
  if (isLandmarkVisible(v, -336, fx1, 340)) {
    s.push().translate(fx1, -505, -336);
    // 玻璃水塔以肋架支撑，逆流露珠在管内上升，照明随点灯进度增强。
    s.push().translate(0, 118, 0).scale(40, 236, 40);
    r.draw('cylinder', glassTint, { alpha:.20, roughness:.20, rim:.62, depthWrite:false });
    s.pop();
    for (const side of [-1,1]) {
      s.push().translate(39 * side, 118, 0).scale(4,236,4);
      r.draw('flutedPillar', deepIndigo, { rim:.46 });
      s.pop();
      for (let leaf=0; leaf<3; leaf++) {
        const sway = v.reduced ? 0 : Math.sin(v.t * 1.4 + leaf) * .09;
        s.push().translate(45 * side, 134 + 19 * leaf, 10)
          .rotateZ(side * (.47 + leaf * .1 + sway)).scale(side * 15, 10, 4);
        r.draw('wing', leaf % 2 ? '#8ec8ff' : '#98b7f6', { alpha:.83, emissive:.38 });
        s.pop();
      }
    }
    for (const y of [8, 116, 228]) {
      s.push().translate(0,y,0).scale(43,5,43);
      r.draw('cylinder', '#d8a66c', { emissive:.55 });
      s.pop();
    }
    s.push().translate(0, 241, 0).scale(48, 12, 48);
    r.draw('cylinder', cobaltFrame, { roughness: 0.34 });
    s.pop();
    s.push().translate(0, 248, 0).scale(42,24,42);
    r.draw('bellDome', glassTint, { alpha:.46, rim:.68, emissive:.33, depthWrite:false });
    s.pop();
    for (let d = 0; d < 6; d++) {
      const u = (v.t * .25 + d / 6 + .1) % 1;
      s.push().translate(Math.sin(u * 9 + d) * 23, 16 + u * 205, 24).scale(2.8 + d % 3);
      r.draw('lowSphere', '#dbeeff', { alpha: .72 + v.seals * .1, emissive:.9, depthWrite:false });
      s.pop();
    }
    s.pop();
  }

  // FAR Act II (x = 0.51 * W): 整关唯一一座宏伟皇家星穹玻璃花房圆顶宫（配子午星环）
  const fx2 = W * 0.51;
  if (isLandmarkVisible(v, -342, fx2, 480)) {
    s.push().translate(fx2, -518, -342);
    s.push().translate(0, 118, 0).scale(148, 176, 132);
    r.draw('cylinder', '#1c367c', { alpha: 0.84, roughness: 0.26, rim: 0.56 });
    s.pop();
    s.push().translate(0, 224, 0).scale(152, 134, 136);
    r.draw('sphere', '#2b52ad', { alpha: 0.80, roughness: 0.20, rim: 0.62 });
    s.pop();
    s.push().translate(0, 232, 6).rotateZ(0.28).scale(174, 174, 3.2);
    r.draw('thinTorus', gold, { alpha: 0.76, roughness: 0.18, emissive: 0.82, depthWrite: false });
    s.pop();
    s.push().translate(0, 372, 0).scale(8.5, 28, 8.5);
    r.draw('crystalSpire', '#fffbf2', { emissive: 0.92 });
    s.pop();
    s.pop();
  }

  // FAR Act III (x = 0.86 * W): 破晓种子星晷尖塔
  const fx3 = W * 0.86;
  if (isLandmarkVisible(v, -332, fx3, 320)) {
    s.push().translate(fx3, -510, -332);
    s.push().translate(0, 135, 0).scale(38, 270, 38);
    r.draw('flutedPillar', '#203c86', { roughness: 0.44 });
    s.pop();
    s.push().translate(0, 286, 0).rotateZ(v.reduced ? 0.2 : v.t * 0.45).scale(42, 42, 2.4);
    r.draw('ringedDisc', glassTint, { alpha: 0.72, emissive: 0.88, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(0, 322, 0).scale(7.2);
    r.draw('star3d', gold, { emissive: 0.94 });
    s.pop();
    s.pop();
  }

  // MID Act I (x = 0.15 * W): 园丁育苗长案与三盏高低错落的玻璃钟罩晶芽
  const mx1 = W * 0.15;
  if (isLandmarkVisible(v, -110, mx1, 320)) {
    s.push().translate(mx1, -556, -110);
    s.push().translate(0, 24, -12).scale(138, 14, 34);
    r.draw('softBox', deepIndigo, { roughness: 0.50 });
    s.pop();
    for (const [jx, jh, col] of [[-42, 11, '#8ec8ff'], [4, 16, '#ffd86b'], [46, 13, '#fffbf2']]) {
      s.push().translate(jx, 32 + jh * 0.5, -10).scale(3.6, jh, 3.6);
      r.draw('crystalSpire', col, { emissive: 0.84, roughness: 0.14 });
      s.pop();
      s.push().translate(jx, 32 + jh * 0.65, -10).scale(11, jh + 5, 11);
      r.draw('bellDome', glassTint, { alpha: 0.36, emissive: 0.42, depthWrite: false });
      s.pop();
    }
    s.pop();
  }

  // MID Act II (x = 0.49 * W): 开阔通透的双曲星蓝花廊大拱与逆流升空露珠泉
  const mx2 = W * 0.49;
  if (isLandmarkVisible(v, -112, mx2, 380)) {
    s.push().translate(mx2, -558, -112);
    drawArchSupports(r, 165, 185, -10, '#304880');
    s.push().translate(0, 185, -10).scale(196, 168, 28);
    r.draw('gothicArch', cobaltFrame, { roughness: 0.32, rim: 0.52 });
    s.pop();
    s.push().translate(0, 248, -6).scale(12, 8.5, 12);
    r.draw('bellDome', '#7cb6f4', { roughness: 0.24, emissive: 0.52 });
    s.pop();
    s.push().translate(0, 18, -16).scale(96, 22, 36);
    r.draw('cylinder', '#1d367a', { roughness: 0.46 });
    s.pop();
    s.push().translate(0, 30, -16).rotateX(Math.PI * 0.5).scale(98, 38, 1.2);
    r.draw('thinTorus', gold, { roughness: 0.18, emissive: 0.82 });
    s.pop();
    for (let d = 0; d < 5; d++) {
      const u = v.reduced ? (d + 1) * 0.18 : (((v.t * 0.30 + d * 0.21) % 1));
      const dx = (d - 2) * 26 + Math.sin(u * TAU + d) * 7;
      s.push().translate(dx, 36 + u * 210, -8).scale((1.05 - u * 0.35) * 4.2);
      r.draw('lowSphere', d % 2 === 0 ? '#fffbf2' : '#8ec8ff', { alpha: 0.86, emissive: 0.92, depthWrite: false });
      s.pop();
    }
    s.pop();
  }

  // MID Act III (x = 0.83 * W): 星莲许愿凉亭（轻盈四柱圆盖，绝不遮挡远景）
  const mx3 = W * 0.83;
  if (isLandmarkVisible(v, -106, mx3, 300)) {
    s.push().translate(mx3, -556, -106);
    for (const px of [-58, 58]) {
      s.push().translate(px, 98, -8).scale(6.8, 196, 6.8);
      r.draw('flutedPillar', '#dbeeff', { roughness: 0.30, emissive: 0.28 });
      s.pop();
    }
    s.push().translate(0, 208, -8).scale(76, 46, 52);
    r.draw('bellDome', '#24489e', { roughness: 0.32, rim: 0.48 });
    s.pop();
    s.push().translate(0, 240, -8).rotateZ(Math.PI * 0.5).scale(7.5, 7.5, 1.8);
    r.draw('crescent3d', gold, { roughness: 0.18, emissive: 0.88 });
    s.pop();
    s.pop();
  }

  // NEAR (Z = +70): 三处轻巧错落的垂挂露晶与风铃（无连续横管）
  const nearSpots = [
    [W * 0.14, 'prism'],
    [W * 0.51, 'planter'],
    [W * 0.86, 'chime'],
  ];
  for (const [nx, kind] of nearSpots) {
    if (!isLandmarkVisible(v, 70, nx, 220)) continue;
    const sway = v.reduced ? 0 : Math.sin(v.t * 1.2 + nx * 0.01) * 0.07;
    s.push().translate(nx, kind === 'planter' ? -596 : -38, 70);
    if (kind === 'prism') {
      s.push().translate(0, -14, 0).rotateY(v.reduced ? 0.3 : v.t * 0.9).rotateZ(sway).scale(4.6, 12.5, 4.6);
      r.draw('crystalSpire', '#8ec8ff', { alpha: 0.82, emissive: 0.88, depthWrite: false });
      s.pop();
    } else if (kind === 'planter') {
      s.push().translate(0, 12, 0).scale(14, 18, 14);
      r.draw('taperCyl', '#1b3274', { roughness: 0.42 });
      s.pop();
      s.push().translate(0, 26, 0).scale(5.5);
      r.draw('star3d', gold, { emissive: 0.88 });
      s.pop();
    } else {
      s.push().translate(0, -12, 0).rotateZ(sway).scale(8.2, 7.2, 8.2);
      r.draw('bellDome', '#dbeeff', { alpha: 0.76, emissive: 0.84, depthWrite: false });
      s.pop();
    }
    s.pop();
  }
}

/** 第三章（借月剧场）非重复三幕全景长卷：纸云吊舱 → 唯一新月露天大剧场 → 歌剧双塔与谢幕纸鸟群。 */
function drawTheatreArchitecture(r, v) {
  const s = r.stack;
  const W = Math.max(2000, finite(v.worldWidth, 2260));
  const indigoStone = '#142454';
  const royalVelvet = '#203a86';
  const moonSilver = '#8ec8ff';
  const gold = '#ffd86b';

  // FAR Act I (x = 0.16 * W): 木偶师的漂浮纸云吊篮与星索滑轮塔
  const fx1 = W * 0.16;
  if (isLandmarkVisible(v, -346, fx1, 340)) {
    const bob = v.reduced ? 0 : Math.sin(v.t * 0.8) * 10;
    s.push().translate(fx1, -245 + bob, -346);
    s.push().scale(58, 22, 34);
    r.draw('boatHull', '#24489e', { roughness: 0.38, rim: 0.48 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 32, 22, 16).rotateZ(-side * .12).scale(1.6,36,1.6);
      r.draw('cylinder', gold, { emissive:.58 });
      s.pop();
      s.push().translate(side * 42, 7, 9).scale(4);
      r.draw('lowSphere', '#ffd88e', { emissive:.8 });
      s.pop();
    }
    s.push().translate(0, 44, 0).scale(42, 32, 42);
    r.draw('sphere', '#fffbf2', { roughness: 0.28, emissive: 0.52 });
    s.pop();
    s.push().translate(0, 44, 0).rotateX(Math.PI * .5).scale(46, 46, 8);
    r.draw('thinTorus', gold, { roughness: 0.18, emissive: 0.82 });
    s.pop();
    s.push().translate(0, 46, 42).rotateZ(.66).scale(14,14,3);
    r.draw('crescent3d', '#c68552', { roughness:.4, emissive:.24 });
    s.pop();
    s.pop();
  }

  // FAR Act II (x = 0.50 * W): 整关唯一一座新月露天剧场贝壳穹拱与巨型折纸悬月（彻底告别七根排柱栅栏）
  const fx2 = W * 0.50;
  if (isLandmarkVisible(v, -352, fx2, 500)) {
    s.push().translate(fx2, -520, -352);
    drawArchSupports(r, 211, 175, -12, indigoStone, -195);
    s.push().translate(0, 175, -12).scale(245, 195, 42);
    r.draw('arch', indigoStone, { roughness: 0.48, rim: 0.44, rimColor: '#8ec8ff' });
    s.pop();
    s.push().translate(0, 182, -6).scale(215, 168, 12);
    r.draw('thinTorus', gold, { alpha: 0.72, roughness: 0.18, emissive: 0.80, depthWrite: false });
    s.pop();
    s.push().translate(18, 228, 14).rotateZ(0.34).scale(56, 56, 14);
    r.draw('crescent3d', '#fff4c4', { roughness: 0.16, emissive: 0.88 });
    s.pop();
    s.push().translate(-28, 246, 18).scale(9.5);
    r.draw('star3d', '#fffbf2', { emissive: 0.94 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 34, 358, 8).rotateZ(side * -0.22).scale(side * 16, 6.2, 3.2);
      r.draw('wing', '#fff4dc', { roughness: 0.20, emissive: 0.78 });
      s.pop();
    }
    s.pop();
  }

  // FAR Act III (x = 0.85 * W): 谢幕钟琴双尖塔与追光灯亭
  const fx3 = W * 0.85;
  if (isLandmarkVisible(v, -342, fx3, 340)) {
    s.push().translate(fx3, -518, -342);
    for (const side of [-1, 1]) {
      s.push().translate(side * 56, 128, 0).scale(26, 256, 26);
      r.draw('cylinder', '#1b3478', { roughness: 0.46 });
      s.pop();
      s.push().translate(side * 56, 274, 0).scale(32, 48, 32);
      r.draw('cone', '#2c54b4', { roughness: 0.36 });
      s.pop();
    }
    s.push().translate(0, 186, 6).scale(58, 42, 18);
    r.draw('arch', gold, { roughness: 0.20, emissive: 0.68 });
    s.pop();
    s.pop();
  }

  // MID Act I (x = 0.15 * W): 后台化妆折屏与月银竖琴（仅在剧场起点出现一次）
  const mx1 = W * 0.15;
  if (isLandmarkVisible(v, -112, mx1, 320)) {
    s.push().translate(mx1, -556, -112);
    for (const side of [-1,0,1]) {
      s.push().translate(-42 + side * 22, 63, -14 + Math.abs(side) * 3).rotateY(-side * .32);
      s.push().scale(23, 126 - Math.abs(side) * 14, 5);
      r.draw('softBox', side ? '#382d67' : royalVelvet, { roughness: .42, rim: .44 });
      s.pop();
      s.push().translate(0, 14 - Math.abs(side) * 10, 3).rotateZ(side * .38).scale(5);
      r.draw(side ? 'star3d' : 'crescent3d', '#ffe19c', { emissive:.64 });
      s.pop();
      s.pop();
    }
    s.push().translate(36, 36, 8).rotateY(-0.22);
    s.push().translate(0, -18, 0).scale(22, 6, 16);
    r.draw('softBox', '#182c68', { roughness: 0.44 });
    s.pop();
    s.push().rotateZ(-0.20).scale(18, 30, 4.5);
    r.draw('arch', gold, { roughness: 0.18, emissive: 0.72 });
    s.pop();
    s.push().translate(-2, 29, 0).rotateZ(Math.PI * 0.5).scale(6.2, 6.2, 1.6);
    r.draw('crescent3d', '#ffe69c', { roughness: 0.16, emissive: 0.86 });
    s.pop();
    for (const sx of [-5.5, 0, 5.5]) {
      s.push().translate(sx, 2, 0).scale(0.6, 22, 0.6);
      r.draw('cylinder', '#fffbf2', { emissive: 0.86 });
      s.pop();
    }
    s.pop();
    s.pop();
  }

  // MID Act II (x = 0.49 * W): 不对称朱红与皇家蓝天鹅绒大幕门 + 水晶星芒吊灯（无横梁遮挡）
  const mx2 = W * 0.49;
  if (isLandmarkVisible(v, -114, mx2, 380)) {
    const sway = v.reduced ? 0 : Math.sin(v.t * 0.85) * 0.04;
    s.push().translate(mx2, -558, -114);
    s.push().translate(0, 294, -8).scale(190, 60, 18);
    r.draw('arch', '#6d365d', { roughness:.55, rim:.48 });
    s.pop();
    for (const side of [-1, 1]) {
      // 三道绒幕从同一吊点垂下，较深的褶缝保留在亮面之间。
      for (const fold of [-1,0,1]) {
        s.push().translate(side * (162 + fold * 14), 296, 3 + fold * 3)
          .rotateZ(side * (.024 + sway + fold * .018)).translate(0,-144,0).scale(10,288,9);
        r.draw('coat', fold ? (side < 0 ? '#8d2555' : '#312464') : (side < 0 ? '#c04066' : royalVelvet),
          { roughness:.55, rim:.35, rimColor:'#ffbb99' });
        s.pop();
      }
      s.push().translate(side * (166 + sway * 184), 110, 8).rotateX(Math.PI * .5).scale(30, 16, 12);
      r.draw('torus', gold, { roughness:.18, emissive:.56 });
      s.pop();
      s.push().translate(side * 142, 246, 10).scale(6.8, 7.6, 6.8);
      r.draw('bellDome', '#f4cf7e', { roughness: 0.18, emissive: 0.76 });
      s.pop();
    }
    s.push().translate(0, 286, -4).rotateZ(sway * 0.8);
    s.push().translate(0, 12, 0).rotateZ(Math.PI * 0.5).scale(9.5, 9.5, 2.0);
    r.draw('crescent3d', '#ffe69c', { roughness: 0.16, emissive: 0.86 });
    s.pop();
    s.push().rotateX(Math.PI * 0.5).scale(26, 26, 2.8);
    r.draw('thinTorus', gold, { roughness: 0.18, emissive: 0.80 });
    s.pop();
    for (let pw = 0; pw < 4; pw++) {
      const ang = pw * Math.PI * 0.5;
      s.push().rotateY(ang).translate(22, 4, 0).rotateZ(-0.22).scale(8.5, 3.6, 2.0);
      r.draw('wing', '#fff6de', { roughness: 0.18, emissive: 0.82 });
      s.pop();
    }
    s.push().translate(0, -12, 0).rotateY(v.reduced ? 0.3 : v.t * 1.4).scale(2.2, 14, 2.2);
    r.draw('twistedRibbon', moonSilver, { alpha: 0.68, emissive: 0.88, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(0, -6, 0).scale(6.6);
    r.draw('star3d', '#fffbf2', { emissive: 0.94 });
    s.pop();
    s.pop();
    s.pop();
  }

  // MID Act III (x = 0.83 * W): 谢幕包厢看台与飞向夜空的折纸白鸟群
  const mx3 = W * 0.83;
  if (isLandmarkVisible(v, -108, mx3, 320)) {
    s.push().translate(mx3, -556, -108);
    s.push().translate(0, 88, -10).scale(14, 176, 14);
    r.draw('flutedPillar', '#24489e', { roughness: 0.42 });
    s.pop();
    s.push().translate(0, 182, -6).scale(76, 22, 38);
    r.draw('softBox', '#182c68', { roughness: 0.44 });
    s.pop();
    for (let b = 0; b < 3; b++) {
      const flap = v.reduced ? 0.24 : Math.sin(v.t * 3.8 + b * 1.4) * 0.28;
      s.push().translate(-32 + b * 36, 224 + b * 24, 6).rotateZ(0.16);
      for (const wSide of [-1, 1]) {
        s.push().translate(wSide * 4.5, 0, 0).rotateZ(wSide * (0.2 + flap)).scale(wSide * 8.5, 2.2, 3.8);
        r.draw('wing', b === 1 ? gold : '#fffbf2', { emissive: 0.78, roughness: 0.22 });
        s.pop();
      }
      s.pop();
    }
    s.pop();
  }

  // NEAR (Z = +68): 三处差异化剧场前景细节
  const nearSpots = [
    [W * 0.14, 'tassel'],
    [W * 0.50, 'footlight'],
    [W * 0.86, 'stand'],
  ];
  for (const [nx, kind] of nearSpots) {
    if (!isLandmarkVisible(v, 68, nx, 220)) continue;
    s.push().translate(nx, kind === 'tassel' ? -44 : -604, 68);
    if (kind === 'tassel') {
      s.push().translate(0, -12, 0).scale(2.4, 16, 2.4);
      r.draw('twistedRibbon', gold, { alpha: 0.84, emissive: 0.82, doubleSided: true, depthWrite: false });
      s.pop();
    } else if (kind === 'footlight') {
      s.push().rotateX(-0.48).scale(15, 10, 13);
      r.draw('mushroom', '#24489e', { roughness: 0.26, rim: 0.50 });
      s.pop();
      s.push().translate(0, 6, -2).scale(5.5);
      r.draw('sphere', '#fff4c4', { emissive: 0.90 });
      s.pop();
      s.push().translate(0, 14, 2).rotateZ(Math.PI * 0.5).scale(5.6, 5.6, 1.4);
      r.draw('crescent3d', '#ffe8a2', { roughness: 0.16, emissive: 0.86 });
      s.pop();
      s.push().translate(12, 5, 2).scale(4.2, 4.8, 4.2);
      r.draw('bellDome', '#f5d284', { roughness: 0.18, emissive: 0.78 });
      s.pop();
    } else {
      s.push().translate(0, 14, 0).scale(2.2, 28, 2.2);
      r.draw('cylinder', gold, { roughness: 0.24, emissive: 0.52 });
      s.pop();
      s.push().translate(0, 29, 0).rotateX(-0.4).scale(16, 10, 1.5);
      r.draw('softBox', '#fffbf2', { roughness: 0.28, emissive: 0.42 });
      s.pop();
    }
    s.pop();
  }
}

/** 第四章（鲸落图书馆）非重复三幕全景长卷：彻底移除 28 格重复积木书墙，代以花窗尖塔 → 星海巨鲸与镂空鲸骨拱 → 浑天仪观星台。 */
function drawLibraryArchitecture(r, v) {
  const s = r.stack;
  const W = Math.max(2100, finite(v.worldWidth, 2340));
  const slateBlue = '#14265a';
  const silverTrim = '#8ec8ff';
  const gold = '#ffd86b';

  // FAR Act I (x = 0.16 * W): 沉没花窗钟塔（仅在左侧远方矗立一座）
  const fx1 = W * 0.16;
  if (isLandmarkVisible(v, -356, fx1, 360)) {
    s.push().translate(fx1, -528, -356);
    drawArchSupports(r, 97, 165, 0, slateBlue, -190);
    s.push().translate(0, 165, 0).scale(116, 220, 38);
    r.draw('gothicArch', slateBlue, { roughness: 0.52, rim: 0.42 });
    s.pop();
    s.push().translate(0, 215, 8).scale(38, 38, 6);
    r.draw('torus', '#2c54b4', { roughness: 0.36 });
    s.pop();
    s.push().translate(0, 215, 6).scale(32, 32, 4);
    r.draw('sphere', silverTrim, { alpha: 0.56, emissive: 0.72, depthWrite: false });
    s.pop();
    s.pop();
  }

  // FAR Centerpiece: 悠游于开阔深蓝星海中的 3D 星穹巨鲸与伴游星鱼群（再也不被满屏方块书柜遮挡！）
  const whaleX = v.left + v.width * 0.52 - v.camera * 0.16 + (v.reduced ? 0 : Math.sin(v.t * 0.25) * 52);
  const whaleY = -212 + (v.reduced ? 0 : Math.sin(v.t * 0.6) * 11);
  const finFlap = v.reduced ? 0.2 : Math.sin(v.t * 1.1) * 0.24;
  s.push().translate(whaleX, whaleY, -305).rotateY(-.12).rotateZ(v.reduced ? .03 : Math.sin(v.t * .5) * .055);
  s.push().translate(-19, 0, 0).scale(91, 41, 48);
  r.draw('sphere', '#427cd9', { roughness: .5, subsurface:.38, rim:.52, rimColor:'#dbeeff' });
  s.pop();
  s.push().translate(-28, -15, 7).scale(76, 29, 44);
  r.draw('sphere', '#dbeeff', { roughness:.46, subsurface:.36, emissive:.21 });
  s.pop();
  // 尾柄先摆动，尾鳍滞后半拍，近侧胸鳍从腹部向外划水。
  const tail = v.reduced ? .1 : Math.sin(v.t * 1.1 - .7) * .19;
  s.push().translate(42, 1, 0).rotateZ(tail + .12);
  s.push().translate(29, 0, 0).rotateZ(-Math.PI * .5).scale(20,79,21);
  r.draw('taperCyl', '#427cd9', { roughness:.46 });
  s.pop();
  for(const side of [-1,1]) {
    s.push().translate(78, side * 13, 0).rotateZ(side * .87 + finFlap).scale(24,17,22);
    r.draw('wing', '#9acbff', { roughness:.32, rim:.54, emissive:.28 });
    s.pop();
  }
  s.pop();
  s.push().translate(4,-16,44).rotateZ(-.57 + finFlap).scale(33,21,19);
  r.draw('wing', '#6aa8f4', { roughness:.38, rim:.52 });
  s.pop();
  s.push().translate(-76, 3, 42).scale(6.7);
  r.draw('lowSphere', '#0b1440', { roughness:.14 });
  s.pop();
  s.push().translate(-78, 5, 47).scale(2.9);
  r.draw('lowSphere', '#fffbf2', { emissive:.95 });
  s.pop();
  s.push().translate(-29, 22, 44).rotateZ(.65).scale(9.5,9.5,1.4);
  r.draw('crescent3d', '#ffe6a2', { roughness:.18, emissive:.86 });
  s.pop();
  for (let sf = 0; sf < 3; sf++) {
    const sx = 148 + sf * 34;
    const sy = 18 + (sf % 2 === 0 ? 14 : -10);
    s.push().translate(sx, sy, 12).scale(3.4);
    r.draw('star3d', sf === 1 ? gold : '#dbeeff', { emissive: 0.92 });
    s.pop();
  }
  s.pop();

  // FAR Act III (x = 0.85 * W): 深海浑天仪观星高塔
  const fx3 = W * 0.85;
  if (isLandmarkVisible(v, -348, fx3, 360)) {
    const spin = v.reduced ? 0.3 : v.t * 0.38;
    s.push().translate(fx3, -522, -348);
    s.push().translate(0, 128, 0).scale(46, 256, 46);
    r.draw('taperCyl', '#182e6c', { roughness: 0.48 });
    s.pop();
    s.push().translate(0, 292, 0).rotateY(spin).rotateZ(0.35).scale(48, 48, 3.2);
    r.draw('ringedDisc', gold, { alpha: 0.78, emissive: 0.86, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(0, 292, 0).scale(14);
    r.draw('sphere', '#8ec8ff', { emissive: 0.84 });
    s.pop();
    s.pop();
  }

  // MID Act I (x = 0.15 * W): 巨型展开绘本讲坛与螺旋烛台（无封闭方块书架墙）
  const mx1 = W * 0.15;
  if (isLandmarkVisible(v, -108, mx1, 320)) {
    s.push().translate(mx1, -556, -108);
    s.push().translate(0, 38, -8).scale(14, 76, 14);
    r.draw('flutedPillar', '#203c86', { roughness: 0.42 });
    s.pop();
    for (const pSide of [-1, 1]) {
      s.push().translate(pSide * 22, 82, -4).rotateZ(pSide * -0.22).scale(42, 4.2, 30);
      r.draw('softBox', '#fffbf2', { roughness: 0.30, emissive: 0.44 });
      s.pop();
      s.push().translate(pSide * 28, 96, 2).rotateZ(pSide * -0.24).scale(pSide * 11, 4.2, 2.2);
      r.draw('wing', '#fff6de', { roughness: 0.18, emissive: 0.82 });
      s.pop();
    }
    s.push().translate(0, 102, 0).rotateY(v.reduced ? 0.2 : v.t * 1.4).scale(4.6, 11, 4.6);
    r.draw('crystalSpire', gold, { emissive: 0.92 });
    s.pop();
    s.pop();
  }

  // MID Act II (x = 0.49 * W): 镂空鲸肋哥特星拱门与悬浮星图地球仪（完全透出后方游弋的星鲸）
  const mx2 = W * 0.49;
  if (isLandmarkVisible(v, -110, mx2, 380)) {
    const spin = v.reduced ? 0.4 : v.t * 0.45;
    s.push().translate(mx2, -558, -110);
    drawArchSupports(r, 156, 192, -12, '#283d84');
    s.push().translate(0, 192, -12).scale(186, 174, 24);
    r.draw('gothicArch', '#2c54b4', { roughness: 0.36, rim: 0.50 });
    s.pop();
    s.push().translate(0, 48, 4);
    s.push().rotateZ(0.36).rotateX(Math.PI * 0.42).scale(24, 24, 2.0);
    r.draw('ringedDisc', gold, { roughness: 0.18, emissive: 0.78 });
    s.pop();
    s.push().rotateY(spin).scale(15.5);
    r.draw('sphere', '#3c78d8', { roughness: 0.28, emissive: 0.36, rim: 0.52 });
    s.pop();
    s.push().translate(0, 23, 0).rotateZ(Math.PI * 0.5).scale(6.8, 6.8, 1.6);
    r.draw('crescent3d', '#ffe69c', { roughness: 0.16, emissive: 0.88 });
    s.pop();
    s.push().translate(0, -24, 0).scale(6.2, 6.8, 6.2);
    r.draw('bellDome', '#f4d286', { roughness: 0.18, emissive: 0.76 });
    s.pop();
    s.pop();
    s.push().translate(82, 212, 10);
    s.push().scale(13, 9.5, 13);
    r.draw('bellDome', '#8ec8ff', { alpha: 0.76, emissive: 0.84, depthWrite: false });
    s.pop();
    for (const jSide of [-1, 1]) {
      s.push().translate(jSide * 13, 1, 0).rotateZ(jSide * -0.22).scale(jSide * 7.8, 3.0, 1.8);
      r.draw('wing', '#dffaf6', { alpha: 0.84, emissive: 0.86, depthWrite: false });
      s.pop();
    }
    s.push().translate(0, -12, 0).rotateY(spin * 1.4).scale(1.8, 13, 1.8);
    r.draw('twistedRibbon', silverTrim, { alpha: 0.74, emissive: 0.86, doubleSided: true, depthWrite: false });
    s.pop();
    s.pop();
    for (let pg = 0; pg < 3; pg++) {
      const floatY = v.reduced ? 0 : Math.sin(v.t * 1.5 + pg * 1.6) * 7;
      s.push().translate(-68 + pg * 68, 168 + pg * 18 + floatY, 8).rotateY(0.3 * (pg - 1)).rotateZ(0.18).scale(18, 12, 1.6);
      r.draw('softBox', '#fffbf2', { roughness: 0.32, emissive: 0.52 });
      s.pop();
    }
    s.pop();
  }

  // MID Act III (x = 0.83 * W): 黄铜折光望远镜露台
  const mx3 = W * 0.83;
  if (isLandmarkVisible(v, -106, mx3, 300)) {
    s.push().translate(mx3, -556, -106);
    s.push().translate(0, 26, 0).scale(16, 52, 16);
    r.draw('taperCyl', '#182c68', { roughness: 0.46 });
    s.pop();
    s.push().translate(4, 62, 4).rotateZ(0.42).scale(6.8, 44, 6.8);
    r.draw('taperCyl', gold, { roughness: 0.20, emissive: 0.56 });
    s.pop();
    s.pop();
  }

  // NEAR (Z = +70): 三处轻巧漂浮星图页与星环（移除压抑顶梁）
  const nearSpots = [
    [W * 0.14, 'sheet'],
    [W * 0.50, 'hoop'],
    [W * 0.86, 'lantern'],
  ];
  for (const [nx, kind] of nearSpots) {
    if (!isLandmarkVisible(v, 70, nx, 220)) continue;
    const floatY = v.reduced ? 0 : Math.sin(v.t * 1.3 + nx * 0.01) * 4.5;
    s.push().translate(nx, kind === 'lantern' ? -594 : -42 + floatY, 70);
    if (kind === 'sheet') {
      s.push().rotateY(0.36).rotateZ(0.22).scale(18, 12, 1.5);
      r.draw('softBox', '#dbeeff', { roughness: 0.38, emissive: 0.42 });
      s.pop();
    } else if (kind === 'hoop') {
      s.push().rotateY(v.reduced ? 0.3 : v.t * 0.8).scale(13, 13, 1.4);
      r.draw('thinTorus', gold, { alpha: 0.82, emissive: 0.84, depthWrite: false });
      s.pop();
    } else {
      s.push().translate(0, 16, 0).scale(2.4, 32, 2.4);
      r.draw('cylinder', '#203c86', { roughness: 0.40 });
      s.pop();
      s.push().translate(0, 34, 0).scale(4.6);
      r.draw('star3d', gold, { emissive: 0.92 });
      s.pop();
    }
    s.pop();
  }
}

/** 第五章（钟摆海岸）非重复三幕全景长卷：海上天生石拱 → 唯一倾斜海崖大钟堡 → 唯一岬角白灯塔。 */
function drawCoastArchitecture(r, v) {
  const s = r.stack;
  const W = Math.max(2000, finite(v.worldWidth, 2260));
  const basalt = '#12224e';
  const cobaltGear = '#8ec8ff';
  const slateSapphire = '#284c9c';
  const gold = '#ffd86b';
  const anyFrozen = Boolean(v.anyFrozen);
  const gearTurn = v.reduced || anyFrozen ? 0.35 : v.t * 0.55;

  // FAR Act I (x = 0.16 * W): 沧海天生石拱礁与盘旋白鸥
  const fx1 = W * 0.16;
  if (isLandmarkVisible(v, -362, fx1, 360)) {
    s.push().translate(fx1, -532, -362);
    s.push().translate(0, 14, 0).scale(152, 135, 54);
    r.draw('arch', basalt, { roughness: 0.64, rim: 0.38, rimColor: '#8ec8ff' });
    s.pop();
    for (const side of [-1,1]) {
      s.push().translate(side * 131, 4, 0).scale(46, 25, 30);
      r.draw('lowSphere', slateSapphire, { roughness:.68 });
      s.pop();
      for (const distance of [0, 1]) {
        const tide = v.reduced || anyFrozen ? .35 : (v.t * .36 + distance * .5) % 1;
        s.push().translate(side * 131, 10 + tide * 5, 17).rotateX(Math.PI * .5).scale(38 + tide * 31, 21 + tide * 18, 3);
        r.draw('thinTorus', '#aedfff', {alpha:.63 * (1 - tide),emissive:.74,depthWrite:false});
        s.pop();
      }
    }
    for (let b = 0; b < 2; b++) {
      const flap = v.reduced ? 0.25 : Math.sin(v.t * 4.4 + b * 1.5) * 0.32;
      s.push().translate(-38 + b * 76, 198 + b * 18, 12);
      for (const wSide of [-1, 1]) {
        s.push().translate(wSide * 5.2, 0, 0).rotateZ(wSide * (0.22 + flap)).scale(wSide * 10, 2.2, 4.2);
        r.draw('wing', '#fffbf2', { emissive: 0.52 });
        s.pop();
      }
      s.pop();
    }
    s.pop();
  }

  // FAR Act II (x = 0.50 * W): 整关唯一一座海崖倾斜巨钟堡与咬合日晷大齿轮
  const fx2 = W * 0.50;
  if (isLandmarkVisible(v, -370, fx2, 420)) {
    const rot = v.reduced || anyFrozen ? 0.2 : v.t * 0.24;
    s.push().translate(fx2, -535, -370).rotateZ(-0.09);
    s.push().translate(0, 158, 0).scale(108, 316, 92);
    r.draw('box', basalt, { roughness: 0.60, rim: 0.38 });
    s.pop();
    s.push().translate(0, 342, 0).scale(122, 82, 102);
    r.draw('gableRoof', slateSapphire, { roughness: 0.44, rim: 0.44 });
    s.pop();
    s.push().translate(0, 236, 48).scale(44, 44, 6);
    r.draw('thinTorus', gold, { roughness: 0.20, emissive: 0.76 });
    s.pop();
    s.push().translate(66, 204, 24).rotateZ(rot).scale(46, 46, 14);
    r.draw('gear3d', anyFrozen ? '#dbeeff' : gold, { roughness: 0.24, emissive: 0.52 });
    s.pop();
    s.push().translate(-58, 268, 20).rotateZ(-rot * 1.35).scale(34, 34, 12);
    r.draw('gear3d', cobaltGear, { roughness: 0.28, emissive: 0.42 });
    s.pop();
    s.pop();
  }

  // FAR Act III (x = 0.85 * W): 整关唯一一座雪白岬角引航大灯塔
  const fx3 = W * 0.85;
  if (isLandmarkVisible(v, -358, fx3, 360)) {
    s.push().translate(fx3, -534, -358);
    s.push().translate(0, 52, 0).scale(152, 104, 112);
    r.draw('cone', basalt, { roughness: 0.68 });
    s.pop();
    s.push().translate(0, 182, 0).scale(28, 176, 28);
    r.draw('taperCyl', '#fffbf2', { roughness: 0.36, emissive: 0.28, rim: 0.48 });
    s.pop();
    s.push().translate(0, 280, 0).rotateY(v.reduced ? 0.4 : v.t * 1.5).scale(11, 16, 11);
    r.draw('star3d', gold, { emissive: 0.98 });
    s.pop();
    s.push().translate(0, 302, 0).scale(28, 22, 28);
    r.draw('cone', '#ff2e55', { roughness: 0.36, emissive: 0.34 });
    s.pop();
    r.drawHalo?.(fx3, -254, -354, 105, 58, '#ffd86b', 0.30 + v.seals * 0.08);
    s.pop();
  }

  // MID Act I (x = 0.16 * W): 栈桥停泊的月光小帆船与浮标灯
  const mx1 = W * 0.16;
  if (isLandmarkVisible(v, -106, mx1, 340)) {
    const waveBob = v.reduced ? 0 : Math.sin(v.t * 1.4) * 3.5;
    s.push().translate(mx1, -554 + waveBob, -106);
    s.push().rotateY(0.18).scale(58, 20, 28);
    r.draw('boatHull', '#203c86', { roughness: 0.46, rim: 0.42 });
    s.pop();
    s.push().translate(12, 34, 0).scale(2.0, 52, 2.0);
    r.draw('cylinder', '#fffbf2', { roughness: 0.36 });
    s.pop();
    s.push().translate(2, 42, 0).rotateZ(0.15).scale(26, 38, 4);
    r.draw('wing', '#fffbf2', { roughness: 0.28, emissive: 0.46 });
    s.pop();
    s.push().translate(12, 62, 0).scale(3.6);
    r.draw('star3d', gold, { emissive: 0.92 });
    s.pop();
    s.push().translate(20, 58, 0).rotateZ(0.42).scale(1.6, 11, 1.6);
    r.draw('twistedRibbon', cobaltGear, { alpha: 0.82, emissive: 0.84, doubleSided: true, depthWrite: false });
    s.pop();
    for (const mSide of [-1, 1]) {
      s.push().translate(12 + mSide * 5.6, 63, 0).rotateZ(mSide * -0.20).scale(mSide * 6.8, 2.4, 1.6);
      r.draw('wing', '#e8f8fc', { roughness: 0.20, emissive: 0.82 });
      s.pop();
    }
    s.pop();
  }

  // MID Act II (x = 0.49 * W): 潮汐星盘拱门与时间冻结冰晶浪冠
  const mx2 = W * 0.49;
  if (isLandmarkVisible(v, -106, mx2, 360)) {
    s.push().translate(mx2, -558, -106);
    drawArchSupports(r, 139, 178, -6, slateSapphire);
    s.push().translate(0, 178, -6).scale(162, 132, 24);
    r.draw('arch', slateSapphire, { roughness: 0.38, rim: 0.46 });
    s.pop();
    s.push().translate(0, 248, 8).rotateZ(Math.PI * 0.5).scale(9.2, 9.2, 2.0);
    r.draw('crescent3d', '#ffe49c', { roughness: 0.16, emissive: 0.86 });
    s.pop();
    s.push().translate(0, 262, 8).rotateZ(Math.PI * 0.5).scale(6.6, 6.6, 1.6);
    r.draw('crescent3d', '#ffe69c', { roughness: 0.16, emissive: 0.88 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 16, 252, 8).rotateZ(side * -0.22).scale(side * 11, 4.0, 2.0);
      r.draw('wing', '#fff6de', { roughness: 0.18, emissive: 0.82 });
      s.pop();
      s.push().translate(side * 26, 266, 6).rotateZ(side * -0.18).scale(side * 9.5, 3.4, 1.8);
      r.draw('wing', '#fff6e0', { roughness: 0.18, emissive: 0.80 });
      s.pop();
      s.push().translate(side * 58, 206, 8).scale(6.4, 7.2, 6.4);
      r.draw('bellDome', '#ffe8b8', { roughness: 0.18, emissive: 0.78 });
      s.pop();
    }
    s.push().translate(-22, 224, 6).rotateZ(gearTurn).scale(22, 22, 8);
    r.draw('gear3d', anyFrozen ? '#dbeeff' : gold, { roughness: 0.22, emissive: 0.62 });
    s.pop();
    s.push().translate(22, 212, 8).rotateZ(-gearTurn * 1.3).scale(16, 16, 8);
    r.draw('gear3d', cobaltGear, { roughness: 0.26, emissive: 0.48 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 112, 14, 8).rotateZ(side * -0.22).scale(4.2, 14, 4.2);
      r.draw('crystalSpire', anyFrozen ? '#fffbf2' : cobaltGear, { emissive: 0.86 });
      s.pop();
    }
    s.pop();
  }

  // MID Act III (x = 0.83 * W): 海岸船锚绞盘亭与海风铜铃
  const mx3 = W * 0.83;
  if (isLandmarkVisible(v, -104, mx3, 300)) {
    s.push().translate(mx3, -556, -104);
    s.push().translate(0, 88, 0).scale(6.2, 176, 6.2);
    r.draw('flutedPillar', '#dbeeff', { roughness: 0.34 });
    s.pop();
    s.push().translate(0, 178, 4).scale(12, 14, 12);
    r.draw('bellDome', gold, { roughness: 0.18, emissive: 0.78 });
    s.pop();
    s.pop();
  }

  // NEAR (Z = +72): 三处海岸前景缆桩灯与风向标（无横梁遮挡）
  const nearSpots = [
    [W * 0.14, 'bollard'],
    [W * 0.50, 'chime'],
    [W * 0.86, 'compass'],
  ];
  for (const [nx, kind] of nearSpots) {
    if (!isLandmarkVisible(v, 72, nx, 220)) continue;
    s.push().translate(nx, kind === 'chime' ? -42 : -596, 72);
    if (kind === 'bollard') {
      s.push().translate(0, 14, 0).scale(5.2, 28, 5.2);
      r.draw('cylinder', '#182c68', { roughness: 0.46 });
      s.pop();
      s.push().translate(0, 30, 0).scale(4.8);
      r.draw('sphere', gold, { emissive: 0.86 });
      s.pop();
      s.push().translate(0, 37, 0).rotateZ(Math.PI * 0.5).scale(5.2, 5.2, 1.5);
      r.draw('crescent3d', '#ffe29a', { roughness: 0.16, emissive: 0.88 });
      s.pop();
    } else if (kind === 'chime') {
      s.push().rotateZ(gearTurn * 0.4).scale(12, 12, 5);
      r.draw('gear3d', cobaltGear, { roughness: 0.24, emissive: 0.62 });
      s.pop();
    } else {
      s.push().translate(0, 16, 0).scale(2.4, 32, 2.4);
      r.draw('cylinder', cobaltGear, { roughness: 0.32 });
      s.pop();
      s.push().translate(0, 34, 0).rotateZ(0.35).scale(5.2, 5.2, 1.6);
      r.draw('crescent3d', gold, { emissive: 0.88 });
      s.pop();
    }
    s.pop();
  }
}

/** 第六章（黎明邮局）非重复三幕全景长卷：彻底移除重复分拣格墙，代以晨曦山城 → 唯一黎明邮政大圆顶与白鸽群 → 飞艇系留塔与信使飞艇。 */
function drawPostOfficeArchitecture(r, v) {
  const s = r.stack;
  const W = Math.max(2400, finite(v.worldWidth, 2680));
  const indigoStone = '#172b62';
  const cobaltRoof = '#284a9e';
  const copperDome = '#3868c0';
  const silverTube = '#8ec8ff';
  const gold = '#ffd86b';

  // FAR Act I (x = 0.15 * W): 错落苏醒的拂晓山城坡顶屋群（仅在起点山坡展开）
  const fx1 = W * 0.15;
  if (isLandmarkVisible(v, -352, fx1, 380)) {
    s.push().translate(fx1, -532, -352);
    s.push().translate(0,-42,0).scale(220,64,104);
    r.draw('lowSphere', '#263967', { roughness:.66 });
    s.pop();
    for (const [tx, th, tw, winCol] of [[-86, 132, 76, '#8ec8ff'], [0, 178, 92, gold], [88, 118, 72, '#ffaa5c']]) {
      s.push().translate(tx, th * 0.5, 0);
      s.push().scale(tw, th, 68);
      r.draw('box', indigoStone, { roughness: 0.56, rim: 0.36 });
      s.pop();
      s.push().translate(0, th * 0.5 + 24, 0).scale(tw + 10, 48, 74);
      r.draw('gableRoof', cobaltRoof, { roughness: 0.44 });
      s.pop();
      const light = .38 + v.seals * .16;
      drawLitWindow(r,-tw * .20,14,35,14,23,winCol,light);
      drawLitWindow(r,tw * .20,14,35,14,23,winCol,light + .14);
      s.push().translate(0, -th * .5 + 22, 35).scale(21,44,4);
      r.draw('softBox', '#584366', { roughness:.42 });
      s.pop();
      s.push().translate(-tw * .27, th * .5 + 26, -6).scale(11,44,12);
      r.draw('box', '#462e57', { roughness:.55 });
      s.pop();
      const smoke = v.reduced ? .25 : (v.t * .22 + (tx + 90) / 222) % 1;
      s.push().translate(-tw * .27 + smoke * 21,th * .5 + 48 + smoke * 43,-6)
        .scale(6 + smoke * 10,9 + smoke * 8,7);
      r.draw('lowSphere', '#ffdcce', { alpha:.42 * (1 - smoke), depthWrite:false });
      s.pop();
      s.pop();
    }
    s.pop();
  }

  // FAR Act II (x = 0.50 * W): 整关唯一一座黎明邮政总署鎏金圆顶圣殿与盘旋信鸽群
  const fx2 = W * 0.50;
  if (isLandmarkVisible(v, -358, fx2, 480)) {
    s.push().translate(fx2, -530, -358);
    s.push().translate(0, 118, 0).scale(186, 236, 92);
    r.draw('box', '#1b3274', { roughness: 0.52, rim: 0.42 });
    s.pop();
    s.push().translate(0, 266, 0).scale(84, 72, 84);
    r.draw('sphere', copperDome, { roughness: 0.30, rim: 0.56 });
    s.pop();
    s.push().translate(0, 342, 0).scale(12, 44, 12);
    r.draw('cone', gold, { roughness: 0.18, emissive: 0.72 });
    s.pop();
    s.push().translate(0, 372, 2).scale(7.8);
    r.draw('star3d', '#fffbf2', { emissive: 0.98 });
    s.pop();
    for (const cSide of [-1, 1]) {
      s.push().translate(cSide * 22, 356, 4).rotateZ(cSide * -0.20).scale(cSide * 14, 5.2, 2.6);
      r.draw('wing', '#fff6de', { roughness: 0.18, emissive: 0.80 });
      s.pop();
    }
    r.drawHalo?.(fx2, -238, -364, 165, 98, '#ffd86b', 0.30 + v.seals * 0.10);
    for (const [dIdx, dxOff, dyOff] of [[0, -108, 304], [1, 104, 322], [2, 16, 356]]) {
      const doveFlap = v.reduced ? 0.26 : Math.sin(v.t * 5.0 + dIdx * 1.6) * 0.36;
      const doveDrift = v.reduced ? 0 : Math.sin(v.t * 0.85 + dIdx) * 16;
      s.push().translate(dxOff + doveDrift, dyOff, 26).rotateY(dxOff < 0 ? 0.32 : -0.32);
      s.push().scale(6.8, 4.4, 8.6);
      r.draw('sphere', '#fffbf2', { emissive: 0.52, roughness: 0.28 });
      s.pop();
      for (const wSide of [-1, 1]) {
        s.push().translate(wSide * 6.5, 1.5, 0).rotateZ(wSide * (0.24 + doveFlap)).scale(wSide * 10.5, 2.2, 5.0);
        r.draw('wing', '#fffbf2', { emissive: 0.62, roughness: 0.26 });
        s.pop();
      }
      s.pop();
    }
    s.pop();
  }

  // FAR Act III (x = 0.85 * W): 破晓航空邮艇系留高塔与巡航羽翼飞艇
  const fx3 = W * 0.85;
  if (isLandmarkVisible(v, -342, fx3, 400)) {
    const airBob = v.reduced ? 0 : Math.sin(v.t * 0.9) * 9;
    s.push().translate(fx3, -528, -342);
    s.push().translate(0, 145, 0).scale(22, 290, 22);
    r.draw('taperCyl', '#24489e', { roughness: 0.42 });
    s.pop();
    s.push().translate(-72, 298 + airBob, 14);
    s.push().scale(68, 28, 30);
    r.draw('sphere', '#fffbf2', { roughness: 0.28, emissive: 0.46 });
    s.pop();
    s.push().rotateX(Math.PI * .5).scale(70, 32, 8);
    r.draw('thinTorus', '#ff2e55', { roughness: 0.22, emissive: 0.68 });
    s.pop();
    s.push().translate(0, -24, 0).scale(32, 12, 16);
    r.draw('boatHull', gold, { roughness: 0.22, emissive: 0.64 });
    s.pop();
    s.pop();
    s.pop();
  }

  // MID Act I (x = 0.14 * W): 街角朱红邮筒与邮差单车（独此一处，温馨开篇）
  const mx1 = W * 0.14;
  if (isLandmarkVisible(v, -108, mx1, 320)) {
    s.push().translate(mx1, -556, -108);
    s.push().translate(-48, 32, 6).scale(13, 64, 13);
    r.draw('cylinder', '#ff2e55', { roughness: 0.30, emissive: 0.38 });
    s.pop();
    s.push().translate(-48, 66, 6).scale(15, 11, 15);
    r.draw('sphere', '#ffd86b', { roughness: 0.22, emissive: 0.62 });
    s.pop();
    s.push().translate(-48, 80, 6).rotateZ(Math.PI * 0.5).scale(6.4, 6.4, 1.6);
    r.draw('crescent3d', '#ffe69c', { roughness: 0.16, emissive: 0.88 });
    s.pop();
    s.push().translate(36, 15, 10).rotateY(-0.22);
    for (const wx of [-16, 16]) {
      s.push().translate(wx, 0, 0).scale(11.5, 11.5, 2.2);
      r.draw('thinTorus', silverTube, { roughness: 0.22, emissive: 0.46 });
      s.pop();
    }
    s.push().translate(0, 8, 0).rotateZ(0.22).scale(26, 2.4, 2.4);
    r.draw('box', gold, { roughness: 0.24, emissive: 0.56 });
    s.pop();
    s.push().translate(14, 19, 0).rotateZ(-0.18).scale(9, 6, 3);
    r.draw('softBox', '#fffbf2', { emissive: 0.62 });
    s.pop();
    for (const bSide of [-1, 1]) {
      s.push().translate(14 + bSide * 6.2, 22, 0).rotateZ(bSide * -0.22).scale(bSide * 6.2, 2.4, 1.4);
      r.draw('wing', '#fff4dc', { roughness: 0.18, emissive: 0.80 });
      s.pop();
    }
    s.push().translate(21, 17, 0).scale(2.8);
    r.draw('star3d', '#fff4c4', { emissive: 0.94 });
    s.pop();
    s.push().translate(-16, 17, 0).scale(3.6, 4.0, 3.6);
    r.draw('bellDome', '#f5d284', { roughness: 0.18, emissive: 0.78 });
    s.pop();
    s.pop();
    s.pop();
  }

  // MID Act II (x = 0.49 * W): 镂空晨星邮政大拱门与冉冉升空的羽翼飞信群（彻底取代闭塞分拣木柜墙）
  const mx2 = W * 0.49;
  if (isLandmarkVisible(v, -110, mx2, 380)) {
    s.push().translate(mx2, -558, -110);
    drawArchSupports(r, 153, 184, -8, '#313d7a');
    s.push().translate(0, 184, -8).scale(178, 158, 26);
    r.draw('arch', '#294ca4', { roughness: 0.38, rim: 0.48 });
    s.pop();
    s.push().translate(0, 286, 10).rotateZ(Math.PI * 0.5).scale(8.8, 8.8, 1.8);
    r.draw('crescent3d', '#ffe8a2', { roughness: 0.16, emissive: 0.88 });
    s.pop();
    s.push().translate(0, 298, 10).scale(4.6);
    r.draw('star3d', '#ffe898', { emissive: 0.94 });
    s.pop();
    s.push().translate(0, 254, 10).scale(6.4, 7.2, 6.4);
    r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: 0.80 });
    s.pop();
    s.push().translate(0, 238, 10).rotateY(v.reduced ? 0.3 : v.t * 1.1).scale(1.8, 12, 1.8);
    r.draw('twistedRibbon', '#ffd89a', { alpha: 0.82, emissive: 0.86, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(0, 272, 10).scale(11, 11, 3.8);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: 0.86 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 16, 274, 10).rotateZ(side * -0.20).scale(side * 14, 5.2, 2.2);
      r.draw('wing', '#fffbf2', { roughness: 0.20, emissive: 0.78 });
      s.pop();
    }
    for (let m = 0; m < 4; m++) {
      const u = v.reduced ? (m + 1) * 0.22 : (((v.t * 0.24 + m * 0.25) % 1));
      const lx = (m - 1.5) * 44 + Math.sin(u * TAU + m) * 10;
      s.push().translate(lx, 36 + u * 190, 6).rotateZ(-0.14 + u * 0.28);
      s.push().scale(12, 8, 1.5);
      r.draw('softBox', '#fffbf2', { alpha: 0.90, emissive: 0.72, depthWrite: false });
      s.pop();
      for (const wSide of [-1, 1]) {
        s.push().translate(wSide * 8, 2, 0).rotateZ(wSide * -0.26).scale(wSide * 4.2, 2.0, 0.9);
        r.draw('wing', '#fff8e6', { alpha: 0.88, emissive: 0.82, depthWrite: false });
        s.pop();
      }
      s.pop();
    }
    s.pop();
  }

  // MID Act III (x = 0.83 * W): 破晓火漆印章钟亭
  const mx3 = W * 0.83;
  if (isLandmarkVisible(v, -106, mx3, 320)) {
    s.push().translate(mx3, -556, -106);
    for (const px of [-54, 54]) {
      s.push().translate(px, 96, -4).scale(7.2, 192, 7.2);
      r.draw('flutedPillar', '#fffbf2', { roughness: 0.30, emissive: 0.32 });
      s.pop();
    }
    s.push().translate(0, 206, -4).scale(72, 42, 44);
    r.draw('gableRoof', '#ff2e55', { roughness: 0.34, emissive: 0.36 });
    s.pop();
    s.push().translate(0, 178, 4).scale(10, 12, 10);
    r.draw('bellDome', gold, { roughness: 0.18, emissive: 0.84 });
    s.pop();
    s.pop();
  }

  // NEAR (Z = +72): 三处轻巧邮局前景挂饰（无连续滑轨管）
  const nearSpots = [
    [W * 0.14, 'letter'],
    [W * 0.50, 'horn'],
    [W * 0.86, 'starpost'],
  ];
  for (const [nx, kind] of nearSpots) {
    if (!isLandmarkVisible(v, 72, nx, 220)) continue;
    s.push().translate(nx, kind === 'starpost' ? -594 : -42, 72);
    if (kind === 'letter') {
      s.push().rotateZ(-0.14).scale(15, 10, 2);
      r.draw('softBox', '#fffbf2', { roughness: 0.28, emissive: 0.56 });
      s.pop();
      s.push().translate(0, 0, 1.4).scale(2.6);
      r.draw('heart3d', '#ff2e55', { emissive: 0.86 });
      s.pop();
    } else if (kind === 'horn') {
      s.push().scale(11, 11, 2.4);
      r.draw('thinTorus', gold, { roughness: 0.18, emissive: 0.82 });
      s.pop();
    } else {
      s.push().translate(0, 16, 0).scale(2.4, 32, 2.4);
      r.draw('cylinder', '#203c86', { roughness: 0.38 });
      s.pop();
      s.push().translate(0, 34, 0).scale(4.8);
      r.draw('star3d', gold, { emissive: 0.94 });
      s.pop();
    }
    s.pop();
  }
}

/** 为十幕四季佳节塑造各自独一无二的远景主题天际线剪影（彻底告别十节共用同一屋顶）。 */
export function draw3DFestivalSkylineSilhouette(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const W = Math.max(1600, finite(v.worldWidth, 2000));
  const fid = String(v.festivalId || 'christmas');
  const t = v.reduced ? 0 : finite(v.t, 0);
  const royalRoof = '#182b62';
  const indigoPillar = '#243c84';
  const gold = '#ffd86b';

  // 远景主题主地标安置于关卡中轴（cx = 0.46 * W，确保任何标准视口均可一眼望见且绝不重复）
  const cx = Math.min(780, W * 0.44);
  s.push().translate(cx, -525, -295);
  // 保留皇家深蓝飞檐底座契约（#182b62），在此之上生长十种截然不同的节庆天际奇观
  s.push().translate(0, 168, -8).scale(260, 46, 86);
  r.draw('gableRoof', royalRoof, { roughness: 0.46, rim: 0.44 });
  s.pop();
  s.push().translate(0, 198, -4).rotateZ(Math.PI * 0.5).scale(8.8, 8.8, 2.0);
  r.draw('crescent3d', '#ffe69c', { roughness: 0.16, emissive: 0.88 });
  s.pop();

  if (fid === 'halloween') {
    s.push().translate(-135, 145, 4).rotateZ(0.08).scale(46, 260, 46);
    r.draw('taperCyl', '#142454', { roughness: 0.52 });
    s.pop();
    s.push().translate(-146, 292, 4).rotateZ(0.14).scale(58, 76, 58);
    r.draw('cone', '#24489e', { roughness: 0.40 });
    s.pop();
    s.push().translate(96, 248, 12).scale(44, 38, 22);
    r.draw('sphere', '#ff8f3d', { roughness: 0.24, emissive: 0.78 });
    s.pop();
  } else if (fid === 'thanksgiving') {
    s.push().translate(115, 132, 4).scale(44, 220, 44);
    r.draw('taperCyl', '#1d367a', { roughness: 0.48 });
    s.pop();
    s.push().translate(115, 226, 28).rotateZ(v.reduced ? 0.4 : t * 0.55);
    for (let k = 0; k < 4; k++) {
      s.push().rotateZ((k / 4) * TAU).translate(0, 44, 0).scale(11, 72, 3);
      r.draw('softBox', '#ffaa5c', { roughness: 0.28, emissive: 0.64 });
      s.pop();
    }
    s.pop();
  } else if (fid === 'christmas') {
    s.push().translate(0, 236, 0).scale(58, 118, 58);
    r.draw('cone', '#fffbf2', { roughness: 0.34, emissive: 0.32 });
    s.pop();
    s.push().translate(0, 304, 4).scale(11);
    r.draw('star3d', gold, { emissive: 0.96 });
    s.pop();
    s.push().translate(135, 268, 14).scale(38, 16, 18);
    r.draw('boatHull', '#ff2e55', { roughness: 0.26, emissive: 0.68 });
    s.pop();
  } else if (fid === 'newyear') {
    s.push().translate(0, 238, 0).scale(64, 152, 56);
    r.draw('box', indigoPillar, { roughness: 0.44 });
    s.pop();
    s.push().translate(0, 262, 30).scale(26, 26, 3);
    r.draw('thinTorus', gold, { emissive: 0.90 });
    s.pop();
    for (const [fx, fy, col] of [[-145, 296, '#8ec8ff'], [148, 314, gold]]) {
      s.push().translate(fx, fy, 10).rotateZ(v.reduced ? 0.2 : t * 0.8).scale(32, 32, 2);
      r.draw('ringedDisc', col, { alpha: 0.72, emissive: 0.94, doubleSided: true, depthWrite: false });
      s.pop();
    }
  } else if (fid === 'spring') {
    for (const side of [-1, 1]) {
      s.push().translate(side * 112, 92, 6).scale(14, 184, 14);
      r.draw('flutedPillar', '#ff2e55', { roughness: 0.34, emissive: 0.32 });
      s.pop();
      s.push().translate(side * 142, 198, 12).scale(18, 22, 18);
      r.draw('sphere', '#ff3860', { roughness: 0.22, emissive: 0.84 });
      s.pop();
    }
    s.push().translate(0, 224, 6).rotateZ(Math.PI * 0.25).scale(28, 28, 8);
    r.draw('softBox', '#ff2e55', { roughness: 0.24, emissive: 0.78 });
    s.pop();
  } else if (fid === 'lantern') {
    for (let tier = 0; tier < 3; tier++) {
      s.push().translate(0, 204 + tier * 46, 0).scale(160 - tier * 36, 32, 72 - tier * 14);
      r.draw('gableRoof', tier % 2 === 0 ? '#24489e' : '#ff3860', { roughness: 0.38, emissive: 0.28 });
      s.pop();
    }
    for (let sl = 0; sl < 4; sl++) {
      const u = v.reduced ? (sl + 1) * 0.2 : (((t * 0.16 + sl * 0.25) % 1));
      s.push().translate(-160 + sl * 108, 180 + u * 165, 16).scale(8.5, 11, 8.5);
      r.draw('sphere', sl % 2 === 0 ? gold : '#ff3860', { alpha: 0.88, emissive: 0.90, depthWrite: false });
      s.pop();
    }
  } else if (fid === 'valentine') {
    s.push().translate(0, 212, 4).scale(138, 112, 26);
    r.draw('arch', '#8ec8ff', { roughness: 0.30, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 236, 12).scale(22, 22, 10);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.88 });
    s.pop();
  } else if (fid === 'dragonboat') {
    s.push().translate(0, 86, 8).scale(220, 74, 34);
    r.draw('arch', indigoPillar, { roughness: 0.44 });
    s.pop();
    s.push().translate(-118, 42, 24).scale(76, 22, 24);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.28, emissive: 0.64 });
    s.pop();
  } else if (fid === 'qixi') {
    s.push().translate(0, 148, 8).scale(285, 136, 30);
    r.draw('arch', '#8ec8ff', { roughness: 0.28, emissive: 0.62 });
    s.pop();
    s.push().translate(0, 244, 14).rotateZ(0.32).scale(26, 26, 6);
    r.draw('crescent3d', gold, { roughness: 0.16, emissive: 0.90 });
    s.pop();
  } else {
    s.push().translate(0, 226, 6).scale(52, 52, 16);
    r.draw('sphere', gold, { roughness: 0.18, emissive: 0.90 });
    s.pop();
    for (const lx of [-115, 115]) {
      s.push().translate(lx, 36, 18).scale(16, 8, 16);
      r.draw('bellDome', '#ffaa5c', { roughness: 0.22, emissive: 0.78 });
      s.pop();
    }
  }
  s.pop();
}

/** 十幕四季佳节非重复三进游园市集（迎宾月洞门 → 核心漆案佳节主亭 → 放灯许愿台）。 */
function drawFestivalArchitecture(r, v) {
  const s = r.stack;
  const W = Math.max(1680, finite(v.worldWidth, 2000));
  const indigoPillar = '#243c84';
  const gold = '#ecc882';

  // 1. 远景节庆专属天际线（唯一主景，不重复）
  draw3DFestivalSkylineSilhouette(r, v);

  // 2. 中景第一进（x = 240）：迎宾星月彩灯牌坊
  if (isLandmarkVisible(v, -106, 240, 320)) {
    s.push().translate(240, -558, -106);
    for (const side of [-1, 1]) {
      s.push().translate(side * 118, 122, 0).scale(9.2, 244, 9.2);
      r.draw('flutedPillar', indigoPillar, { roughness: 0.42 });
      s.pop();
      s.push().translate(side * 118, 244, 0).scale(14, 10, 14);
      r.draw('cylinder', gold, { emissive:.38, roughness:.35 });
      s.pop();
      const sway = v.reduced ? 0 : Math.sin(v.t * 1.6 + side * .7) * .13;
      s.push().translate(side * 76, 288, 3).rotateZ(sway);
      s.push().translate(0,-21,0).scale(1.2,42,1.2);
      r.draw('cylinder', gold, {emissive:.48});
      s.pop();
      s.push().translate(0,-44,0).scale(10,14,10);
      r.draw('sphere', v.accentHex, {emissive:.76, roughness:.42});
      s.pop();
      for (const y of [-56,-32]) {
        s.push().translate(0,y,0).scale(6,3,6);
        r.draw('cylinder', gold, {emissive:.58});
        s.pop();
      }
      s.push().translate(0,-64,0).rotateZ(sway * .5).scale(3,15,3);
      r.draw('twistedRibbon', v.lightHex, {emissive:.62, doubleSided:true});
      s.pop();
      s.pop();
    }
    s.push().translate(0, 248, 0).scale(136, 64, 24);
    r.draw('arch', '#3862b4', { roughness: 0.28, rim: 0.50 });
    s.pop();
    // 竖屏入场即可看到本节日的标志，牌坊内侧正中留给角色与指引。
    s.push().translate(0, 272, 10).rotateY(v.reduced ? .16 : Math.sin(v.t * .72) * .39).scale(1.78);
    draw3DFestivalLandmark(r, v.festivalId, v.accentHex, v.t, v.reduced);
    s.pop();
    s.pop();
  }

  // 3. 中景第二进（x = 680）：核心佳节漆案主亭（保留 #f4dcb0 案几锦垫、门额铭牌与专属微缩地标契约）
  if (isLandmarkVisible(v, -104, 680, 460)) {
    const sway = v.reduced ? 0 : Math.sin(v.t * 1.4) * 2.2;
    s.push().translate(680, -558, -104);
    for (const side of [-1, 1]) {
      s.push().translate(side * 165, 145, 0).scale(9.5, 290, 9.5);
      r.draw('flutedPillar', indigoPillar, { roughness: 0.42, rim: 0.44 });
      s.pop();
    }
    s.push().translate(0, 288, 0).scale(172, 72, 26);
    r.draw('arch', '#3862b4', { roughness: 0.28, rim: 0.50 });
    s.pop();
    for (const lx of [-64, 64]) {
      s.push().translate(lx + sway * 0.2, 252, 8);
      s.push().translate(0, 9.2, 0).scale(9.8, 4.8, 9.8);
      r.draw('bellDome', gold, { roughness: 0.20, emissive: 0.32 });
      s.pop();
      s.push().scale(9.0, 12.0, 9.0);
      r.draw('sphere', lx < 0 ? '#9ed4ff' : v.accentHex, { emissive: 0.80, roughness: 0.22 });
      s.pop();
      s.pop();
    }
    s.push().translate(0, 18, -16);
    s.push().translate(0, -14, 4).rotateX(Math.PI * 0.5).scale(42, 18, 1.2);
    r.draw('ringedDisc', '#7eb8ff', { alpha: 0.38, emissive: 0.76, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().scale(82, 24, 24);
    r.draw('softBox', '#1b2f68', { roughness: 0.52 });
    s.pop();
    s.push().translate(0, 12.5, 0).scale(86, 3.2, 26);
    r.draw('softBox', '#f4dcb0', { roughness: 0.34 });
    s.pop();
    s.push().translate(0, 0, 12.6);
    draw3DFestivalPavilionFrontispiece(r, v.festivalId, v.accentHex, v.t, v.reduced);
    s.pop();
    for (const tx of [-26, 26]) {
      s.push().translate(tx, 16.5, 2).scale(7.2, 4.2, 7.2);
      r.draw('cylinder', tx < 0 ? v.accentHex : gold, { roughness: 0.32, emissive: 0.24 });
      s.pop();
    }
    s.push().translate(0, 14.2, 2);
    draw3DFestivalLandmark(r, v.festivalId, v.accentHex, v.t, v.reduced);
    s.pop();
    s.pop();
    s.pop();
  }

  // 4. 中景第三进（x = Math.max(1280, W * 0.78)）：祈愿天灯放飞台与近景灯挂（Z = +68）
  const zx3 = Math.max(1280, W * 0.78);
  if (isLandmarkVisible(v, -102, zx3, 360)) {
    s.push().translate(zx3, -556, -102);
    s.push().translate(0, 22, 0).scale(56, 12, 32);
    r.draw('cylinder', '#182c68', { roughness: 0.44 });
    s.pop();
    for (let k = 0; k < 3; k++) {
      const skyU = v.reduced ? (k + 1) * 0.25 : (((v.t * 0.15 + k * 0.31) % 1));
      s.push().translate((k - 1) * 46, 56 + skyU * 210, -24).scale(7.8, 10.6, 7.8);
      r.draw('sphere', k === 1 ? '#ffd86b' : '#9ed4ff', { alpha: (1 - skyU * 0.45) * 0.90, emissive: 0.90, depthWrite: false });
      s.pop();
    }
    s.pop();
  }

  for (const nx of [220, 980, Math.max(1460, W * 0.86)]) {
    if (!isLandmarkVisible(v, 68, nx, 220)) continue;
    s.push().translate(nx, -44, 68);
    s.push().scale(8.5, 5.2, 8.5);
    r.draw('bellDome', gold, { roughness: 0.20, emissive: 0.62 });
    s.pop();
    s.push().translate(0, -6.5, 0).scale(5.6, 7.2, 5.6);
    r.draw('sphere', v.accentHex || '#ff3860', { emissive: 0.88 });
    s.pop();
    s.pop();
  }
}

/** 为十场四季佳节街亭台案绘制专属零绿色皇家蓝金暖 3D 节庆主题微缩地标。 */
export function draw3DFestivalLandmark(r, festivalId = 'christmas', accentHex = '#ffd86b', time = 0, reduced = false) {
  if (!r) return;
  const s = r.stack;
  const t = reduced ? 0 : finite(time, 0);
  const fid = String(festivalId || 'christmas');
  s.push();
  if (fid === 'halloween') {
    // 万圣奇夜：暖橘南瓜糖灯与皇家蓝星芒尖顶帽
    s.push().translate(0, 7.6, 0).scale(9.2, 7.4, 9.2);
    r.draw('sphere', '#ff9642', { roughness: 0.32, emissive: 0.52 });
    s.pop();
    s.push().translate(0, 14.2, 0).scale(10.2, 1.2, 10.2);
    r.draw('cylinder', '#244298', { roughness: 0.36 });
    s.pop();
    s.push().translate(0, 20.0, 0).rotateZ(-0.12).scale(6.4, 11.2, 6.4);
    r.draw('cone', '#2c50b4', { roughness: 0.34, rim: 0.5 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 3.2, 8.4, 8.4).scale(2.1);
      r.draw('star3d', '#ffd86b', { emissive: 0.92 });
      s.pop();
    }
  } else if (fid === 'thanksgiving') {
    // 感恩丰收：金穗丰饶角与暖红浆果派
    s.push().translate(0, 8.2, 0).rotateZ(0.42).scale(6.6, 11.4, 6.6);
    r.draw('taperCyl', '#e8a254', { roughness: 0.36, emissive: 0.28 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 8.4, 10.2, 0).rotateZ(side * -0.34).scale(side * 7.2, 3.4, 2.0);
      r.draw('wing', '#ffd86b', { roughness: 0.26, emissive: 0.58 });
      s.pop();
    }
    s.push().translate(0, 15.2, 2.2).scale(3.2);
    r.draw('heart3d', '#ff3860', { roughness: 0.24, emissive: 0.68 });
    s.pop();
  } else if (fid === 'christmas') {
    // 圣诞星雪：冰晶蓝与雪绒白双层星树（严格零绿色）配绯红铃铛与金星冠
    s.push().translate(0, 8.2, 0).scale(11.2, 10.8, 11.2);
    r.draw('cone', '#9ecfff', { roughness: 0.26, emissive: 0.42 });
    s.pop();
    s.push().translate(0, 15.6, 0).scale(8.4, 9.2, 8.4);
    r.draw('cone', '#fffbf2', { roughness: 0.22, emissive: 0.54 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 6.2, 9.4, 3.4).scale(2.0, 1.7, 2.0);
      r.draw('bellDome', '#ff2e55', { roughness: 0.20, emissive: 0.68 });
      s.pop();
    }
    s.push().translate(0, 22.8, 0).rotateY(reduced ? 0.2 : t * 1.4).scale(4.0);
    r.draw('star3d', '#ffd86b', { emissive: 0.94 });
    s.pop();
  } else if (fid === 'newyear') {
    // 跨年钟声：午夜星盘钟面、旋转金齿轮与冰蓝礼花晶簇
    s.push().translate(0, 10.8, 0).rotateX(Math.PI * 0.5).scale(9.0, 2.8, 9.0);
    r.draw('cylinder', '#1b3582', { roughness: 0.30, emissive: 0.34 });
    s.pop();
    s.push().translate(0, 10.8, 1.8).rotateZ(reduced ? 0.3 : t * 0.9).scale(10.2, 10.2, 1.6);
    r.draw('gear3d', '#ffd86b', { roughness: 0.20, emissive: 0.72 });
    s.pop();
    s.push().translate(0, 21.2, 0).scale(3.6, 8.8, 3.6);
    r.draw('crystalSpire', '#8ec8ff', { roughness: 0.18, emissive: 0.88 });
    s.pop();
  } else if (fid === 'spring') {
    // 新春贺岁：朱红飞檐牌坊顶、双宫灯与烫金春联绸带
    s.push().translate(0, 16.4, 0).scale(22.5, 7.8, 10.8);
    r.draw('gableRoof', '#ff2e55', { roughness: 0.26, emissive: 0.52 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 8.8, 9.6, 2.4).scale(4.2, 5.2, 4.2);
      r.draw('sphere', '#ff3860', { roughness: 0.22, emissive: 0.78 });
      s.pop();
    }
    s.push().translate(0, 8.2, 3.2).rotateY(reduced ? 0.2 : t * 1.2).scale(2.2, 10.5, 2.2);
    r.draw('twistedRibbon', '#ffd86b', { roughness: 0.20, emissive: 0.82, doubleSided: true });
    s.pop();
  } else if (fid === 'lantern') {
    // 元宵灯会：暖金走马灯笼、朱红宝盖与环绕星月剪影
    s.push().translate(0, 10.2, 0).scale(7.6, 13.0, 7.6);
    r.draw('cylinder', '#ffe294', { roughness: 0.22, emissive: 0.80 });
    s.pop();
    s.push().translate(0, 18.2, 0).scale(9.4, 4.8, 9.4);
    r.draw('bellDome', '#ff2e55', { roughness: 0.24, emissive: 0.62 });
    s.pop();
    const spin = reduced ? 0.4 : t * 1.3;
    s.push().translate(Math.cos(spin) * 9.2, 10.5, Math.sin(spin) * 9.2).scale(2.8, 2.8, 1.1);
    r.draw('crescent3d', '#ff3860', { emissive: 0.86 });
    s.pop();
    s.push().translate(-Math.cos(spin) * 9.2, 10.5, -Math.sin(spin) * 9.2).scale(2.6);
    r.draw('star3d', '#8ec8ff', { emissive: 0.90 });
    s.pop();
  } else if (fid === 'valentine') {
    // 花信恋曲：雪白双翼拱卫的绯红心形花龛与金环
    s.push().translate(0, 11.4, -0.8).scale(11.2, 11.2, 1.6);
    r.draw('thinTorus', '#ffd86b', { roughness: 0.18, emissive: 0.76 });
    s.pop();
    s.push().translate(0, 11.2, 0.8).scale(5.4);
    r.draw('heart3d', '#ff2e55', { roughness: 0.20, emissive: 0.78 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 8.8, 11.6, 0.4).rotateZ(side * -0.26).scale(side * 6.4, 3.2, 1.6);
      r.draw('wing', '#fffaf0', { roughness: 0.20, emissive: 0.74 });
      s.pop();
    }
  } else if (fid === 'dragonboat') {
    // 端午竞渡：皇家蓝龙舟船首、朱红战鼓与金丝香囊晶坠
    s.push().translate(0, 6.4, 0).scale(18.2, 6.0, 8.0);
    r.draw('boatHull', '#284aa8', { roughness: 0.30, rim: 0.55 });
    s.pop();
    s.push().translate(0, 12.0, 0).scale(4.6, 5.4, 4.6);
    r.draw('cylinder', '#ff2e55', { roughness: 0.24, emissive: 0.64 });
    s.pop();
    s.push().translate(7.4, 11.4, 0).scale(2.8, 4.4, 2.8);
    r.draw('gem', '#ffd86b', { roughness: 0.18, emissive: 0.86 });
    s.pop();
  } else if (fid === 'qixi') {
    // 七夕鹊桥：星蓝弯拱鹊桥、相逢白羽双鹊与牛郎织女双星
    s.push().translate(0, 6.4, 0).scale(15.2, 11.2, 3.4);
    r.draw('arch', '#8ec8ff', { roughness: 0.24, emissive: 0.68 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 5.0, 13.6, 1.2).rotateZ(side * 0.22).scale(side * 5.4, 2.6, 1.5);
      r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: 0.82 });
      s.pop();
      s.push().translate(side * 4.4, 18.4, 1.4).scale(2.6);
      r.draw('star3d', side < 0 ? '#ffd86b' : '#ffb8d2', { emissive: 0.92 });
      s.pop();
    }
  } else {
    // 中秋团圆：暖金满月轮、雪白玉兔双耳与金桂星芒
    s.push().translate(0, 12.4, -1.8).scale(9.0, 9.0, 3.2);
    r.draw('sphere', '#ffe484', { roughness: 0.18, emissive: 0.88 });
    s.pop();
    s.push().translate(0, 6.8, 3.4).scale(4.2, 4.8, 4.2);
    r.draw('sphere', '#fffbf2', { roughness: 0.22, emissive: 0.72 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 1.8, 12.2, 3.6).rotateZ(side * -0.18).scale(1.2, 4.6, 1.2);
      r.draw('limb', '#fffbf2', { roughness: 0.22, emissive: 0.72 });
      s.pop();
    }
    s.push().translate(6.4, 17.4, 1.4).scale(2.6);
    r.draw('star3d', accentHex || '#ffaa5c', { emissive: 0.90 });
    s.pop();
  }
  s.pop();
}

/** Serene 3D Midnight Starlight & Sparse Chapter Constellation Sky (Zero Cluttered Bulb-Garlands). */
/** 绘制宁静午夜皇家蓝星穹与章节专属稀疏星座天幕。 */
/** 为十六幕主线与佳节远景夜空塑造专属 3D 星穹天象徽记（双灯齐亮时绽放流金破晓日冕）。 */
export function draw3DSkyVaultCelestialEmblem(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const reduced = Boolean(v.reduced);
  const t = reduced ? 0 : (Number.isFinite(v.t) ? v.t : 0);
  const seals = Number.isFinite(v.seals) ? v.seals : 0;
  if (seals >= 2) {
    s.push().rotateZ(reduced ? 0.25 : t * 0.28).scale(19.6, 19.6, 1.4);
    r.draw('thinTorus', '#ffd86b', { alpha: 0.78, emissive: 0.94, depthWrite: false });
    s.pop();
  }
  if (v.mode === 'festival') {
    const fid = String(v.festivalId || 'christmas');
    if (fid === 'halloween') {
      s.push().rotateZ(0.38).scale(15.2, 15.2, 3.6);
      r.draw('crescent3d', '#ffd86b', { alpha: 0.86, emissive: 0.92, depthWrite: false });
      s.pop();
      s.push().translate(3.6, 3.2, 1.6).scale(3.6);
      r.draw('star3d', '#ffaa5c', { alpha: 0.9, emissive: 0.94, depthWrite: false });
      s.pop();
    } else if (fid === 'thanksgiving') {
      s.push().scale(11.6, 8.8, 11.6);
      r.draw('bellDome', '#ffd86b', { alpha: 0.78, emissive: 0.88, depthWrite: false });
      s.pop();
      s.push().translate(0, 8.2, 0).scale(3.6);
      r.draw('star3d', '#fffbf2', { alpha: 0.9, emissive: 0.94, depthWrite: false });
      s.pop();
    } else if (fid === 'christmas') {
      s.push().rotateZ(reduced ? 0.2 : t * 0.25).scale(14.8, 14.8, 1.8);
      r.draw('ringedDisc', '#9ecfff', { alpha: 0.68, emissive: 0.9, doubleSided: true, depthWrite: false });
      s.pop();
      s.push().scale(5.2, 12.6, 5.2);
      r.draw('crystalSpire', '#fffbf2', { alpha: 0.88, emissive: 0.94, depthWrite: false });
      s.pop();
    } else if (fid === 'newyear') {
      s.push().rotateZ(reduced ? 0.2 : t * 0.32).scale(13.8, 13.8, 2.2);
      r.draw('gear3d', '#ffd86b', { alpha: 0.82, emissive: 0.9, depthWrite: false });
      s.pop();
      s.push().scale(4.4);
      r.draw('star3d', '#fffbf2', { alpha: 0.92, emissive: 0.96, depthWrite: false });
      s.pop();
    } else if (fid === 'spring') {
      s.push().scale(10.8, 10.2, 4.4);
      r.draw('sphere', '#ff3860', { alpha: 0.82, emissive: 0.88, depthWrite: false });
      s.pop();
      s.push().scale(14.6, 14.6, 1.6);
      r.draw('thinTorus', '#ffd86b', { alpha: 0.84, emissive: 0.92, depthWrite: false });
      s.pop();
    } else if (fid === 'lantern') {
      s.push().scale(12.2, 12.2, 4.2);
      r.draw('sphere', '#fffbf2', { alpha: 0.88, emissive: 0.94, depthWrite: false });
      s.pop();
      s.push().scale(16.2, 16.2, 1.6);
      r.draw('ringedDisc', '#ffd86b', { alpha: 0.58, emissive: 0.9, doubleSided: true, depthWrite: false });
      s.pop();
    } else if (fid === 'valentine') {
      s.push().scale(9.6, 9.6, 3.2);
      r.draw('heart3d', '#ff3860', { alpha: 0.86, emissive: 0.9, depthWrite: false });
      s.pop();
      for (const side of [-1, 1]) {
        s.push().translate(side * 11.4, 1.6, 0).rotateZ(side * 0.28).scale(side * 7.2, 4.2, 1.4);
        r.draw('wing', '#fffbf2', { alpha: 0.86, emissive: 0.9, depthWrite: false });
        s.pop();
      }
    } else if (fid === 'dragonboat') {
      s.push().rotateZ(Math.PI * 0.5).scale(7.6, 16.4, 2.6);
      r.draw('crescent3d', '#8ec8ff', { alpha: 0.84, emissive: 0.9, depthWrite: false });
      s.pop();
      s.push().translate(0, 4.8, 1.2).scale(4.2);
      r.draw('star3d', '#ffd86b', { alpha: 0.9, emissive: 0.94, depthWrite: false });
      s.pop();
    } else if (fid === 'qixi') {
      s.push().scale(15.2, 9.8, 2.4);
      r.draw('arch', '#9ecfff', { alpha: 0.82, emissive: 0.9, depthWrite: false });
      s.pop();
      for (const side of [-1, 1]) {
        s.push().translate(side * 10.6, 4.8, 1.4).scale(3.4);
        r.draw('star3d', '#ffd86b', { alpha: 0.92, emissive: 0.96, depthWrite: false });
        s.pop();
      }
    } else {
      s.push().scale(13.6, 13.6, 4.2);
      r.draw('sphere', '#ffd86b', { alpha: 0.88, emissive: 0.94, depthWrite: false });
      s.pop();
      s.push().scale(17.8, 17.8, 1.6);
      r.draw('thinTorus', '#fffbf2', { alpha: 0.78, emissive: 0.92, depthWrite: false });
      s.pop();
    }
    return;
  }

  const ch = Number.isInteger(v.chapterIndex) ? v.chapterIndex : 0;
  if (ch === 0) {
    s.push().rotateZ(reduced ? 0.2 : t * 0.24).scale(13.5, 13.5, 1.8);
    r.draw('thinTorus', '#8ec8ff', { alpha: 0.74, emissive: 0.86, depthWrite: false });
    s.pop();
    s.push().scale(4.4);
    r.draw('star3d', '#dceeff', { alpha: 0.88, emissive: 0.94, depthWrite: false });
    s.pop();
  } else if (ch === 1) {
    s.push().rotateX(Math.PI * 0.48).rotateZ(reduced ? 0.2 : -t * 0.35).scale(12.2, 12.2, 1.4);
    r.draw('ringedDisc', '#9ed8ff', { alpha: 0.50, emissive: 0.86, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().rotateY(reduced ? 0.3 : t * 0.65).scale(5.0, 13.2, 5.0);
    r.draw('crystalSpire', '#b8e2ff', { alpha: 0.82, emissive: 0.90, aniso: 0.96, depthWrite: false });
    s.pop();
  } else if (ch === 2) {
    s.push().rotateZ(0.36).scale(17, 17, 4.4);
    r.draw('crescent3d', '#cce8ff', { alpha: 0.88, emissive: 0.90, aniso: 0.78, depthWrite: false });
    s.pop();
    s.push().translate(-4, 4, 2).scale(3.2);
    r.draw('star3d', '#e6f4ff', { alpha: 0.90, emissive: 0.94, depthWrite: false });
    s.pop();
  } else if (ch === 3) {
    s.push().scale(11.0, 8.4, 11.0);
    r.draw('bellDome', '#9ed8ff', { alpha: 0.70, emissive: 0.84, aniso: 0.95, depthWrite: false });
    s.pop();
    s.push().translate(0, 8.0, 0).scale(3.6);
    r.draw('star3d', '#e6f4ff', { alpha: 0.88, emissive: 0.92, depthWrite: false });
    s.pop();
  } else if (ch === 4) {
    s.push().rotateZ(reduced ? 0.3 : t * 0.30).scale(15.5, 15.5, 2.0);
    r.draw('ringedDisc', '#9ed4ff', { alpha: 0.74, emissive: 0.86, aniso: 0.85, depthWrite: false });
    s.pop();
    s.push().scale(4.6);
    r.draw('star3d', '#e6f4ff', { alpha: 0.90, emissive: 0.94, depthWrite: false });
    s.pop();
  } else {
    s.push().scale(16.5, 16.5, 1.8);
    r.draw('ringedDisc', '#ffd86b', { alpha: 0.68, emissive: 0.92, aniso: 0.88, depthWrite: false });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 12.2, 1.4, 0).rotateZ(side * 0.26).scale(side * 7.6, 4.2, 1.4);
      r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.92, depthWrite: false });
      s.pop();
    }
    s.push().scale(5.2);
    r.draw('star3d', '#fffbf2', { alpha: 0.94, emissive: 0.96, depthWrite: false });
    s.pop();
  }
}

/** 绘制唯一主天象、不对称极光丝带与错落手工星座（彻底消除天空中克隆多个月亮）。 */
function drawSereneStarlightSky(r, v) {
  const s = r.stack;
  const t = v.reduced ? 0 : finite(v.t, 0);
  const left = finite(v.left, 0);
  const width = Math.max(320, finite(v.width, 960));
  const cam = finite(v.camera, 0);

  // 1. 整片夜空唯一一轮主天象徽记（慢速 0.08 视差，绝不重复克隆）
  const emblemX = left + width * 0.30 - (cam * 0.04) % 140;
  s.push().translate(emblemX, -116, -392);
  draw3DSkyVaultCelestialEmblem(r, v);
  s.pop();

  // 2. 横跨天穹的不对称三段式星光极光丝带
  const ribbonX = left + width * 0.56;
  for (const [dx, dy, rotZ, len, col] of [
    [-180, -138, 1.24, 155, '#8ec8ff'],
    [45, -104, 1.42, 195, Number(v.seals) >= 2 ? '#ffd86b' : '#9ecfff'],
    [265, -152, 1.18, 138, '#8ec8ff'],
  ]) {
    const wave = v.reduced ? 0 : Math.sin(t * 0.45 + dx * 0.01) * 6;
    s.push().translate(ribbonX + dx, dy + wave, -396).rotateZ(rotZ).scale(3.4, len, 1.8);
    r.draw('twistedRibbon', col, { alpha: 0.28, emissive: 0.86, doubleSided: true, depthWrite: false });
    s.pop();
  }

  // 3. 12 颗不均匀手工排布的远空星群（大小、明暗、高度各异）
  const starAnchor = left + width * 0.50;
  const starField = [
    [-460, -86, 2.5, '#fffbf2'],
    [-355, -168, 1.8, '#8ec8ff'],
    [-245, -112, 2.1, '#dbeeff'],
    [-130, -184, 1.7, '#9ecfff'],
    [-25, -74, 2.8, '#ffd86b'],
    [88, -156, 1.9, '#dbeeff'],
    [176, -92, 2.3, '#fffbf2'],
    [275, -178, 1.8, '#8ec8ff'],
    [365, -118, 2.6, '#ffd86b'],
    [455, -162, 2.0, '#dbeeff'],
    [-535, -144, 1.9, '#9ecfff'],
    [535, -96, 2.2, '#fffbf2'],
  ];
  for (let idx = 0; idx < starField.length; idx++) {
    const [sx, sy, sr, col] = starField[idx];
    const twinkle = v.reduced ? 1 : (0.82 + 0.24 * Math.sin(t * 1.9 + idx * 1.7));
    s.push().translate(starAnchor + sx, sy, -388).scale(sr * twinkle);
    r.draw(idx % 4 === 0 ? 'star3d' : 'lowSphere', col, { alpha: 0.84, emissive: 0.94, depthWrite: false });
    s.pop();
  }

  // 4. 整片夜空唯一一抹慢速划过天穹的许愿星彗（绝不克隆平铺）
  draw3DSkyShootingStarComet(r, v);
}

const CHAPTER_BUILDERS = [
  drawStationArchitecture,
  drawGreenhouseArchitecture,
  drawTheatreArchitecture,
  drawLibraryArchitecture,
  drawCoastArchitecture,
  drawPostOfficeArchitecture,
];

// 利用场景自己的现有地标组织远景。每幕有一组固定剪影，镜头移动时不会整组替换。
// 站台、温室、剧场、图书馆、海岸、邮局，按章节复用已建模的远景。
const DISTANT_LANDMARKS = [
  [
    draw3DPanoramicCloudSeaSundialHarborJetty,
    draw3DPanoramicSkywayZeppelinCourierAirship,
    draw3DPanoramicSkywayPaperSwallowKitePair,
    draw3DPanoramicCloudSeaSundialColonnade,
  ],
  [
    draw3DPanoramicCloudSeaWaterwheelMill,
    draw3DPanoramicSkywayClockworkSwanGlider,
    draw3DPanoramicCloudSeaGlassConservatoryBelvedere,
    draw3DPanoramicCloudSeaTripleArchAqueduct,
  ],
  [
    draw3DPanoramicHorizonCelestialCarillonPavilion,
    draw3DPanoramicCloudSeaMusicboxGazebo,
    draw3DPanoramicSkywayTwinRingMirrorBeacon,
    draw3DPanoramicSkywayCelestialHarpBridge,
    draw3DPanoramicCloudSeaStarlightAmphitheaterShell,
  ],
  [
    draw3DPanoramicCloudSeaAstralObservatory,
    draw3DPanoramicHorizonCelestialOrreryRotunda,
    draw3DPanoramicSkywayCarillonChimeBarge,
    draw3DPanoramicCloudSeaCelestialPlanetariumDome,
  ],
  [
    draw3DPanoramicHorizonHourglassClepsydraTower,
    draw3DPanoramicCloudSeaLightshipBuoy,
    draw3DPanoramicCloudSeaTideBellArchway,
    draw3DPanoramicSkywayStarlightSailingGalleon,
    draw3DPanoramicCloudSeaTwinLighthouseHarborGate,
    draw3DPanoramicSkywayObservatoryPendulumTower,
  ],
  [
    draw3DPanoramicCloudSeaPosthousePagoda,
    draw3DPanoramicCloudSeaCelestialWindchimeRotunda,
    draw3DPanoramicSkywayAstrolabePostalAirship,
    draw3DPanoramicSkywayCelestialHourglassBelfry,
  ],
];

const CHAPTER_SKYLINE = {
  'story-0': (r, view) => {
    draw3DPanoramicSkywayCelestialSextantArchway(r, view);
    draw3DPanoramicSkywayCelestialCompassRotunda(r, view);
    draw3DPanoramicSkywayCelestialQuadrantArchway(r, view);
    draw3DPanoramicSkywayCelestialClinometerBelfry(r, view);
    draw3DPanoramicCloudSeaCelestialScaphePavilion(r, view);
    draw3DPanoramicSkywayCelestialGoniometerArchway(r, view);
    draw3DPanoramicSkywayCelestialBarographBelfry(r, view);
    draw3DPanoramicCloudSeaCelestialDioptraPavilion(r, view);
    draw3DPanoramicCloudSeaCelestialAerosolmeterBelvedere(r, view);
    draw3DPanoramicSkywayCelestialAberratographRotunda(r, view);
  },
  'story-1': (r, view) => {
    draw3DPanoramicCloudSeaCelestialHeliometerPavilion(r, view);
    draw3DPanoramicCloudSeaCelestialSpectrophotometerDome(r, view);
    draw3DPanoramicSkywayCelestialRadiometerRotunda(r, view);
    draw3DPanoramicCloudSeaCelestialBolometerPavilion(r, view);
    draw3DPanoramicCloudSeaCelestialPyrgeometerBelvedere(r, view);
    draw3DPanoramicCloudSeaCelestialThermographPavilion(r, view);
    draw3DPanoramicCloudSeaCelestialEvaporimeterPavilion(r, view);
    draw3DPanoramicCloudSeaCelestialEquatoriumDome(r, view);
    draw3DPanoramicCloudSeaCelestialMeteorospectrographPavilion(r, view);
    draw3DPanoramicCloudSeaCelestialNutatographPavilion(r, view);
  },
  'story-2': (r, view) => {
    draw3DPanoramicSkywayCelestialEclipticBridge(r, view);
    draw3DPanoramicSkywayCelestialNocturnalArch(r, view);
    draw3DPanoramicCloudSeaCelestialSelenometerPavilion(r, view);
    draw3DPanoramicSkywayCelestialSelenographRotunda(r, view);
    draw3DPanoramicCloudSeaCelestialSelenopolarimeterPavilion(r, view);
    draw3DPanoramicCloudSeaCelestialSelenotachographBelvedere(r, view);
    draw3DPanoramicSkywayCelestialOccultographRotunda(r, view);
    draw3DPanoramicSkywayCelestialUranometerRotunda(r, view);
    draw3DPanoramicCloudSeaCelestialMagnetometerBelvedere(r, view);
    draw3DPanoramicSkywayCelestialLibratographBelfry(r, view);
  },
  'story-3': (r, view) => {
    draw3DPanoramicSkywayCelestialPlanisphereBridge(r, view);
    draw3DPanoramicCloudSeaCelestialMeridianObservatory(r, view);
    draw3DPanoramicSkywayCelestialArmillaryGate(r, view);
    draw3DPanoramicCloudSeaCelestialEquatorialRotunda(r, view);
    draw3DPanoramicCloudSeaCelestialTriquetrumPavilion(r, view);
    draw3DPanoramicSkywayCelestialTorquetumBridge(r, view);
    draw3DPanoramicCloudSeaCelestialAstrometerPavilion(r, view);
    draw3DPanoramicCloudSeaCelestialParallacticonDome(r, view);
    draw3DPanoramicCloudSeaCelestialCoronameterPavilion(r, view);
    draw3DPanoramicCloudSeaCelestialPrecessiographBelvedere(r, view);
  },
  'story-4': (r, view) => {
    draw3DPanoramicCloudSeaCelestialChronographPavilion(r, view);
    draw3DPanoramicSkywayCelestialOctantRotunda(r, view);
    draw3DPanoramicCloudSeaCelestialAlidadeBelvedere(r, view);
    draw3DPanoramicSkywayCelestialHorologiumRotunda(r, view);
    draw3DPanoramicCloudSeaCelestialAnemographBelvedere(r, view);
    draw3DPanoramicSkywayCelestialPluviographBelfry(r, view);
    draw3DPanoramicSkywayCelestialBarocyclonometerBelfry(r, view);
    draw3DPanoramicCloudSeaCelestialCoronagraphDome(r, view);
    draw3DPanoramicSkywayCelestialSpectropolarimeterBelfry(r, view);
    draw3DPanoramicSkywayCelestialFaculographBelfry(r, view);
  },
  'story-5': (r, view) => {
    draw3DPanoramicSkywayCelestialCoelostatRotunda(r, view);
    draw3DPanoramicCloudSeaCelestialSiderostatPavilion(r, view);
    draw3DPanoramicSkywayCelestialHeliostatBelfry(r, view);
    draw3DPanoramicSkywayCelestialPyrheliometerRotunda(r, view);
    draw3DPanoramicSkywayCelestialHelioscopeBelfry(r, view);
    draw3DPanoramicSkywayCelestialSolarigraphRotunda(r, view);
    draw3DPanoramicSkywayCelestialAuroragraphBelfry(r, view);
    draw3DPanoramicCloudSeaCelestialBlinkComparatorPavilion(r, view);
    draw3DPanoramicCloudSeaCelestialRefractometerBelvedere(r, view);
    draw3DPanoramicCloudSeaCelestialAsteroseismographBelvedere(r, view);
  },
  'festival-halloween': (r, view) => {
    draw3DPanoramicSkywayCelestialKeraunographRotunda(r, view);
    draw3DPanoramicCloudSeaCelestialElectrometerBelvedere(r, view);
    draw3DPanoramicSkywayCelestialIonographRotunda(r, view);
    draw3DPanoramicSkywayCelestialKoniscopeRotunda(r, view);
    draw3DPanoramicSkywayCelestialSpectroheliographRotunda(r, view);
    draw3DPanoramicSkywayCelestialPyrheliographRotunda(r, view);
    draw3DPanoramicSkywayCelestialAstroluminographRotunda(r, view);
  },
  'festival-thanksgiving': (r, view) => {
    draw3DPanoramicCloudSeaCelestialDrosometerPavilion(r, view);
    draw3DPanoramicSkywayCelestialAtmometerBelfry(r, view);
    draw3DPanoramicCloudSeaCelestialEriometerDome(r, view);
    draw3DPanoramicCloudSeaCelestialGranulographPavilion(r, view);
    draw3DPanoramicSkywayCelestialMicrodensitometerBelfry(r, view);
    draw3DPanoramicCloudSeaCelestialInterferographPavilion(r, view);
    draw3DPanoramicCloudSeaCelestialSpiculographPavilion(r, view);
  },
  'festival-christmas': (r, view) => {
    draw3DPanoramicSkywayCelestialVolvelleRotunda(r, view);
    draw3DPanoramicCloudSeaCelestialOrreryPavilion(r, view);
    draw3DPanoramicCloudSeaCelestialSolsticeDome(r, view);
    draw3DPanoramicCloudSeaCelestialScintillometerPavilion(r, view);
    draw3DPanoramicSkywayCelestialPhotoheliographArchway(r, view);
    draw3DPanoramicSkywayCelestialBolidegraphBelfry(r, view);
    draw3DPanoramicSkywayCelestialHeliotachographBelfry(r, view);
  },
  'festival-newyear': (r, view) => {
    draw3DPanoramicSkywayCelestialAnalemmaArchway(r, view);
    draw3DPanoramicCloudSeaCelestialZenithSectorTower(r, view);
    draw3DPanoramicSkywayCelestialPhotochronographBelfry(r, view);
    draw3DPanoramicCloudSeaCelestialChronomicrometerBelvedere(r, view);
    draw3DPanoramicCloudSeaCelestialAstrographBelvedere(r, view);
    draw3DPanoramicSkywayCelestialHeliopolarigraphBelfry(r, view);
    draw3DPanoramicCloudSeaCelestialAstrotachographBelvedere(r, view);
  },
  'festival-spring': (r, view) => {
    draw3DPanoramicSkywayCelestialEquinoxBelfry(r, view);
    draw3DPanoramicSkywayCelestialActinometerArchway(r, view);
    draw3DPanoramicCloudSeaCelestialActinographBelvedere(r, view);
    draw3DPanoramicCloudSeaCelestialAlbedometerPavilion(r, view);
    draw3DPanoramicCloudSeaCelestialMagnetographPavilion(r, view);
    draw3DPanoramicSkywayCelestialEchellegraphRotunda(r, view);
    draw3DPanoramicSkywayCelestialCoronascopographRotunda(r, view);
  },
  'festival-lantern': (r, view) => {
    draw3DPanoramicCloudSeaCelestialCollimatorBelvedere(r, view);
    draw3DPanoramicCloudSeaCelestialCyanometerPavilion(r, view);
    draw3DPanoramicSkywayCelestialDiaphanometerArchway(r, view);
    draw3DPanoramicCloudSeaCelestialLuxmeterPavilion(r, view);
    draw3DPanoramicSkywayCelestialHeliomicrometerBelfry(r, view);
    draw3DPanoramicSkywayCelestialZeemanographBelfry(r, view);
    draw3DPanoramicCloudSeaCelestialPhotopolarigraphPavilion(r, view);
  },
  'festival-valentine': (r, view) => {
    draw3DPanoramicCloudSeaCelestialPolarimeterBelvedere(r, view);
    draw3DPanoramicCloudSeaCelestialAstropolarimeterPavilion(r, view);
    draw3DPanoramicSkywayCelestialInterferometerBridge(r, view);
    draw3DPanoramicCloudSeaCelestialNephelometerPavilion(r, view);
    draw3DPanoramicSkywayCelestialAethrioscopeRotunda(r, view);
    draw3DPanoramicSkywayCelestialHeliometrographRotunda(r, view);
    draw3DPanoramicSkywayCelestialPlageographBelfry(r, view);
  },
  'festival-dragonboat': (r, view) => {
    draw3DPanoramicSkywayCelestialHygrographRotunda(r, view);
    draw3DPanoramicSkywayCelestialPsychrometerRotunda(r, view);
    draw3DPanoramicCloudSeaCelestialNephoscopeBelvedere(r, view);
    draw3DPanoramicCloudSeaCelestialCeilometerBelvedere(r, view);
    draw3DPanoramicSkywayCelestialPyranometerBelfry(r, view);
    draw3DPanoramicCloudSeaCelestialDopplerographPavilion(r, view);
  },
  'festival-qixi': (r, view) => {
    draw3DPanoramicSkywayCelestialTellurionArch(r, view);
    draw3DPanoramicCloudSeaCelestialCosmolabeBelvedere(r, view);
    draw3DPanoramicCloudSeaCelestialAstromicrometerPavilion(r, view);
    draw3DPanoramicSkywayCelestialAstrogoniometerRotunda(r, view);
    draw3DPanoramicSkywayCelestialTransmissometerRotunda(r, view);
    draw3DPanoramicSkywayCelestialEtalonographBelfry(r, view);
  },
  'festival-midautumn': (r, view) => {
    draw3DPanoramicCloudSeaCelestialCosmographBelvedere(r, view);
    draw3DPanoramicCloudSeaCelestialZodiacographBelvedere(r, view);
    draw3DPanoramicSkywayCelestialTellurographRotunda(r, view);
    draw3DPanoramicCloudSeaCelestialAzimuthPavilion(r, view);
    draw3DPanoramicSkywayCelestialOzonographBelfry(r, view);
    draw3DPanoramicCloudSeaCelestialChromospherographBelvedere(r, view);
  },
};

/** 根据当前主线章节或节庆主题调度绘制对应的非重复 3D 全景长卷背景建筑群。 */
export function draw3DChapterArchitecture(r, game, time = 0, cameraState = {}) {
  if (!r || !game || !game.level) return;
  const reduced = Boolean(game.options?.reducedMotion);
  const theme = game.level.theme || {};
  const litSeals = (game.lanterns || []).filter(l => l?.lit).length;
  const anyFrozen = (game.hazards || []).some(h => h?.frozen > 0);

  const view = {
    left: finite(cameraState.left, finite(game.camera, 0)),
    width: Math.max(320, finite(cameraState.width, finite(game.viewWidth, 960))),
    camera: finite(game.camera, 0),
    worldWidth: Math.max(960, finite(game.level.width, 2200)),
    camDist: Math.max(260, finite(cameraState.camDist, 760)),
    yawBias: finite(cameraState.yawBias, 0),
    pitchBias: finite(cameraState.pitchBias, 24),
    skyBlend: finite(cameraState.skyBlend, 0),
    t: reduced ? 0 : finite(time, 0),
    reduced,
    mode: game.mode || 'story',
    festivalId: game.festivalId || game.festival?.id || game.season?.id || 'christmas',
    chapterIndex: clamp(game.chapterIndex | 0, 0, CHAPTER_BUILDERS.length - 1),
    seals: clamp(litSeals, 0, 2),
    anyFrozen,
    lightHex: theme.light || '#ffd894',
    spiritHex: theme.spirit || '#a8dcff',
    accentHex: theme.accent || '#d8b4f2',
    groundRgb: parseHexColor(theme.ground, [0.10, 0.14, 0.28]),
    mistRgb: parseHexColor(theme.mist, [0.64, 0.76, 0.94]),
    edgeRgb: parseHexColor(theme.edge, [0.60, 0.74, 0.94]),
    spiritRgb: parseHexColor(theme.spirit, [0.66, 0.86, 1.0]),
    accentRgb: parseHexColor(theme.accent, [0.84, 0.70, 0.94]),
  };

  drawSereneStarlightSky(r, view);
  draw3DPanoramicBicentennialCelestialAstrolabe(r, view);
  draw3DPanoramicCloudSeaHorizon(r, view);
  draw3DPanoramicHorizonStarfallCascade(r, view);
  // 每一幕只调度自己的天际线，留出角色和谜灯的轮廓。节日沿用关卡主题索引。
  const scenery = DISTANT_LANDMARKS[game.level.sceneryIndex] || DISTANT_LANDMARKS[view.chapterIndex];
  for (const landmark of scenery) landmark(r, view);
  const skylineId = view.mode === 'festival' ? 'festival-' + view.festivalId : 'story-' + view.chapterIndex;
  CHAPTER_SKYLINE[skylineId]?.(r, view);
  draw3DPanoramicStarlakeShimmerBand(r, view);
  draw3DPanoramicHorizonMigrationFlock(r, view);
  draw3DPanoramicCelestialSkybridgeArc(r, view);
  draw3DPanoramicCloudSeaFloatingIslet(r, view);
  draw3DPanoramicHorizonWishingLanternTrio(r, view);
  draw3DPanoramicCloudSeaMailSkiff(r, view);
  draw3DPanoramicZenithAuroraRibbonVeil(r, view);
  draw3DPanoramicHorizonPostalBalloon(r, view);
  draw3DStageHorizonBeacon(r, view);

  if (game.mode === 'festival') {
    drawFestivalArchitecture(r, view);
    draw3DPanoramicForegroundBookendVignettes(r, view);
    return;
  }
  const idx = clamp(game.chapterIndex | 0, 0, CHAPTER_BUILDERS.length - 1);
  CHAPTER_BUILDERS[idx](r, view);
  draw3DChapterColonnadeKeystone(r, view);
  draw3DPanoramicForegroundBookendVignettes(r, view);
}

/** 绘制十六幕远景天际线引航灯塔尖阁（双诗灯齐亮时绽放流金破晓光冕）。 */
export function draw3DStageHorizonBeacon(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = v.reduced ? 0 : finite(v.t, 0);
  const fullDawn = Number(v.seals) >= 2;
  const k = v.mode === 'festival' ? String(v.festivalId || 'christmas') : ('story-' + clamp(v.chapterIndex | 0, 0, 5));
  const hx = finite(v.left, 0) + Math.max(320, finite(v.width, 960)) * 0.78;
  const hy = -515;
  const hz = -185;
  const crownCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const em = fullDawn ? 0.94 : 0.68;

  s.push().translate(hx, hy, hz);
  // Royal-sapphire & snow-ivory distant lighthouse tower shaft
  s.push().translate(0, 28, 0).scale(14.5, 56, 14.5);
  r.draw('taperCyl', '#183278', { roughness: 0.42, emissive: 0.28, rim: 0.65, rimColor: '#9ecfff' });
  s.pop();
  s.push().translate(0, 58, 0).scale(16.2, 4.2, 16.2);
  r.draw('cylinder', '#fffbf2', { roughness: 0.24, emissive: 0.56 });
  s.pop();
  if (fullDawn) {
    s.push().translate(0, 74, 0).rotateY(v.reduced ? 0.2 : t * 0.95).scale(22, 22, 1.4);
    r.draw('thinTorus', '#ffd86b', { alpha: 0.88, emissive: 0.94, depthWrite: false });
    s.pop();
  }

  s.push().translate(0, 74, 0).rotateY(v.reduced ? 0.22 : t * 1.15);
  if (k === 'story-0') {
    s.push().scale(7.5, 6.8, 7.5);
    r.draw('bellDome', crownCol, { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-1') {
    s.push().scale(5.2, 12.5, 5.2);
    r.draw('crystalSpire', crownCol, { roughness: 0.14, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === 'midautumn' || k === 'lantern') {
    s.push().rotateZ(0.32).scale(9.2, 9.2, 3.2);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === 'dragonboat') {
    s.push().scale(10.5, 4.8, 5.8);
    r.draw('boatHull', crownCol, { roughness: 0.22, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === 'newyear') {
    s.push().scale(9.2, 9.2, 3.0);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === 'valentine') {
    s.push().scale(7.8, 7.8, 4.6);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'halloween' || k === 'thanksgiving') {
    s.push().scale(7.6, 6.8, 7.6);
    r.draw('lowSphere', '#ffaa5c', { roughness: 0.22, emissive: em });
    s.pop();
  } else if (k === 'christmas' || k === 'spring') {
    s.push().scale(8.8);
    r.draw('star3d', k === 'spring' ? '#ff2e55' : crownCol, { emissive: 0.95 });
    s.pop();
  } else {
    s.push().scale(10.2, 6.8, 3.6);
    r.draw('arch', crownCol, { roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为十幕四季佳节街亭台案正面塑造象牙白鎏金框与专属节庆徽纹门额铭牌。 */
export function draw3DFestivalPavilionFrontispiece(r, festivalId = 'christmas', accentHex = '#ffd86b', time = 0, reduced = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reduced ? 0 : finite(time, 0);
  const fid = String(festivalId || 'christmas').trim();
  const spin = reduced ? 0.18 : Math.sin(t * 1.6) * 0.25;

  s.push();
  s.push().scale(36, 11.2, 1.4);
  r.draw('softBox', '#fffbf2', { roughness: 0.24, emissive: 0.54 });
  s.pop();
  s.push().translate(0, 0, -0.2).scale(38.8, 13.0, 1.1);
  r.draw('softBox', '#ffd86b', { roughness: 0.18, emissive: 0.68 });
  s.pop();
  for (const side of [-1, 1]) {
    s.push().translate(side * 14.2, 0, 0.95).scale(1.65);
    r.draw('star3d', '#ffd86b', { emissive: 0.94 });
    s.pop();
  }

  s.push().translate(0, 0.2, 1.15).rotateY(spin);
  if (fid === 'halloween') {
    s.push().scale(3.1, 2.5, 1.8);
    r.draw('lowSphere', '#ffaa5c', { roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (fid === 'thanksgiving') {
    s.push().scale(2.9, 2.9, 2.2);
    r.draw('bellDome', '#ffaa5c', { roughness: 0.20, emissive: 0.86 });
    s.pop();
  } else if (fid === 'christmas') {
    s.push().scale(3.2);
    r.draw('star3d', '#9ecfff', { emissive: 0.94 });
    s.pop();
  } else if (fid === 'newyear') {
    s.push().scale(3.3, 3.3, 1.1);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (fid === 'spring') {
    s.push().scale(2.8, 2.8, 1.4);
    r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: 0.86 });
    s.pop();
    s.push().translate(0, 0, 0.95).scale(1.85);
    r.draw('star3d', '#ffd86b', { emissive: 0.95 });
    s.pop();
  } else if (fid === 'lantern') {
    s.push().scale(2.9, 2.6, 2.0);
    r.draw('lowSphere', '#ff3860', { roughness: 0.20, emissive: 0.88 });
    s.pop();
  } else if (fid === 'valentine') {
    s.push().scale(3.0, 3.0, 1.6);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (fid === 'dragonboat') {
    s.push().scale(4.2, 2.1, 2.0);
    r.draw('boatHull', '#24489e', { roughness: 0.24, emissive: 0.72 });
    s.pop();
  } else if (fid === 'qixi') {
    s.push().scale(3.8, 2.6, 1.3);
    r.draw('arch', '#9ecfff', { roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else {
    s.push().rotateZ(0.32).scale(3.4, 3.4, 1.2);
    r.draw('crescent3d', accentHex || '#ffd86b', { roughness: 0.18, emissive: 0.92 });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为主线六章塑造“起·承·合”三座造型递进的旅程里程碑灯柱（映照当前谜灯点亮数 0/1/2，告别等距克隆）。 */
export function draw3DChapterColonnadeKeystone(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = v.reduced ? 0 : finite(v.t, 0);
  const ch = clamp(v.chapterIndex | 0, 0, 5);
  const seals = clamp(Number(v.seals) | 0, 0, 2);
  const em = seals >= 2 ? 0.92 : seals === 1 ? 0.76 : 0.46;
  const crestCol = seals >= 2 ? '#ffd86b' : seals === 1 ? '#9ecfff' : '#8ec8ff';
  const W = Math.max(1600, finite(v.worldWidth, 2200));
  const safeView = {
    left: finite(v.left, 0),
    width: Math.max(320, finite(v.width, 960)),
    camDist: Math.max(260, finite(v.camDist, 760)),
    yawBias: finite(v.yawBias, 0),
  };

  // 三座造型高低递进的旅途里程碑（起程矮碑 -> 中途观星柱 -> 临门双翼方尖碑）
  const milestones = [
    [W * 0.20, 16, 0],
    [W * 0.52, 24, 1],
    [W * 0.84, 30, 2],
  ];
  let rendered = 0;
  for (const [bx, pillarH, tier] of milestones) {
    if (!isLandmarkVisible(safeView, -112, bx, 320) && rendered > 0) continue;
    rendered++;
    s.push().translate(bx, -552, -112);
    s.push().translate(0, pillarH * 0.5 - 8, 0).scale(6.8 + tier * 0.6, pillarH, 6.8 + tier * 0.6);
    r.draw(tier === 0 ? 'cylinder' : 'flutedPillar', '#fffbf2', { roughness: 0.28, emissive: 0.42 });
    s.pop();
    const capY = pillarH - 6.5;
    s.push().translate(0, capY, 0).scale(8.8 + tier, 2.2, 8.8 + tier);
    r.draw('softBox', '#24489e', { roughness: 0.28, emissive: 0.38 });
    s.pop();
    if (tier === 2) {
      for (const wSide of [-1, 1]) {
        s.push().translate(wSide * 6.4, capY + 2.2, 0).rotateZ(wSide * -0.22).scale(wSide * 3.8, 1.8, 0.9);
        r.draw('wing', '#ffd86b', { roughness: 0.18, emissive: em });
        s.pop();
      }
    }
    s.push().translate(0, capY + 5.6, 0).rotateY(v.reduced ? 0.2 : t * 1.1);
    if (ch === 0) {
      s.push().scale(2.8, 2.5, 2.8);
      r.draw('bellDome', crestCol, { roughness: 0.18, emissive: em });
      s.pop();
    } else if (ch === 1) {
      s.push().scale(1.9, 4.0, 1.9);
      r.draw('crystalSpire', crestCol, { roughness: 0.16, emissive: em });
      s.pop();
    } else if (ch === 2) {
      s.push().rotateZ(0.32).scale(3.4, 3.4, 1.2);
      r.draw('crescent3d', crestCol, { roughness: 0.18, emissive: em });
      s.pop();
    } else if (ch === 3) {
      s.push().scale(3.8, 2.0, 2.2);
      r.draw('boatHull', crestCol, { roughness: 0.22, emissive: em });
      s.pop();
    } else if (ch === 4) {
      s.push().scale(3.4, 3.4, 1.2);
      r.draw('gear3d', seals >= 2 ? '#ffd86b' : '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().scale(3.1, 3.1, 1.8);
      r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: em });
      s.pop();
    }
    s.pop();
    for (let k = 0; k < 2; k++) {
      const lit = k < seals;
      s.push().translate((k === 0 ? -2.6 : 2.6), capY + 0.2, 4.8).scale(lit ? 1.35 : 0.85);
      r.draw(lit ? 'star3d' : 'lowSphere', lit ? '#ffd86b' : '#9ecfff', { emissive: lit ? 0.96 : 0.45 });
      s.pop();
    }
    s.pop();
  }
}

/** 绘制横越皇家蓝夜空的唯一一抹许愿星彗（带流纱彗尾与渐隐星尘，双灯齐亮时绽放晨金彗芒）。 */
export function draw3DSkyShootingStarComet(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const reduced = Boolean(v.reduced);
  const t = reduced ? 0 : finite(v.t, 0);
  const left = finite(v.left, 0);
  const width = Math.max(320, finite(v.width, 960));
  const fullDawn = Number(v.seals) >= 2;
  const stageKey = v.mode === 'festival' ? String(v.festivalId || 'christmas') : ('story-' + clamp(v.chapterIndex | 0, 0, 5));

  const tailPalette = {
    'story-0': '#8ec8ff',
    'story-1': '#9ecfff',
    'story-2': '#dbeeff',
    'story-3': '#8ec8ff',
    'story-4': '#9ecfff',
    'story-5': '#ffd86b',
    halloween: '#ffaa5c',
    thanksgiving: '#ffd86b',
    christmas: '#dbeeff',
    newyear: '#ffd86b',
    spring: '#ff3860',
    lantern: '#ffd86b',
    valentine: '#ff3860',
    dragonboat: '#8ec8ff',
    qixi: '#9ecfff',
    midautumn: '#ffd86b',
  };
  const tailCol = fullDawn ? '#ffd86b' : (tailPalette[stageKey] || '#8ec8ff');
  const coreCol = fullDawn ? '#ffd86b' : '#fffbf2';

  const phase = reduced ? 0.46 : ((t * 0.055 + 0.24) % 1);
  const visibility = reduced ? 0.88 : Math.sin(phase * Math.PI);
  if (visibility < 0.06) return;

  const cometX = left + width * (0.74 - phase * 0.36);
  const cometY = -182 + phase * 58 + Math.sin(phase * Math.PI) * -14;
  const tilt = 0.22;

  s.push().translate(cometX, cometY, -390).rotateZ(tilt);
  s.push().rotateY(reduced ? 0.3 : t * 1.8).scale(3.6);
  r.draw('star3d', coreCol, { alpha: 0.94 * visibility, emissive: 0.98, depthWrite: false });
  s.pop();
  s.push().translate(22, 0, -0.5).rotateZ(Math.PI * 0.5).scale(1.6, 42, 1.2);
  r.draw('twistedRibbon', tailCol, { alpha: 0.44 * visibility, emissive: 0.90, doubleSided: true, depthWrite: false });
  s.pop();
  for (let d = 1; d <= 3; d++) {
    const fade = (1 - d * 0.24) * visibility;
    s.push().translate(d * 14, (d % 2 === 0 ? 1.6 : -1.4), -0.8).scale(1.9 - d * 0.35);
    r.draw('lowSphere', d === 1 ? coreCol : tailCol, { alpha: 0.72 * fade, emissive: 0.92, depthWrite: false });
    s.pop();
  }
  s.pop();
}

/** 为十六幕主线与四季佳节塑造首尾呼应、绝不重复的前景序幕花框与终曲拱门景框（Z = +82）。 */
export function draw3DPanoramicForegroundBookendVignettes(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const reduced = Boolean(v.reduced);
  const t = reduced ? 0 : finite(v.t, 0);
  const W = Math.max(1400, finite(v.worldWidth, 2200));
  const fullDawn = Number(v.seals) >= 2;
  const stageKey = v.mode === 'festival' ? String(v.festivalId || 'christmas') : ('story-' + clamp(v.chapterIndex | 0, 0, 5));
  const safeView = {
    left: finite(v.left, 0),
    width: Math.max(320, finite(v.width, 960)),
    camDist: Math.max(260, finite(v.camDist, 760)),
    yawBias: finite(v.yawBias, 0),
  };

  const drawEmblem = (isFinale) => {
    const em = fullDawn ? 0.92 : 0.72;
    if (stageKey === 'story-0') {
      s.push().scale(isFinale ? 3.8 : 3.2, isFinale ? 3.4 : 2.8, 3.2);
      r.draw(isFinale ? 'star3d' : 'bellDome', fullDawn ? '#ffd86b' : '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(2.4, isFinale ? 6.4 : 5.2, 2.4);
      r.draw('crystalSpire', isFinale ? '#ffd86b' : '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2' || stageKey === 'midautumn') {
      s.push().rotateZ(isFinale ? -0.34 : 0.34).scale(4.2, 4.2, 1.4);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3' || stageKey === 'dragonboat') {
      s.push().scale(5.2, 2.4, 2.6);
      r.draw('boatHull', isFinale ? '#ffd86b' : '#8ec8ff', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4' || stageKey === 'newyear') {
      s.push().rotateZ(reduced ? 0.2 : t * (isFinale ? -0.8 : 0.8)).scale(4.2, 4.2, 1.4);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5' || stageKey === 'valentine') {
      s.push().scale(3.6, 3.6, 2.0);
      r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: 0.88 });
      s.pop();
    } else if (stageKey === 'halloween' || stageKey === 'thanksgiving') {
      s.push().scale(3.8, 3.2, 3.8);
      r.draw('sphere', '#ffaa5c', { roughness: 0.22, emissive: 0.84 });
      s.pop();
    } else if (stageKey === 'spring' || stageKey === 'lantern') {
      s.push().scale(3.6, 4.4, 3.6);
      r.draw('sphere', '#ff2e55', { roughness: 0.20, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(5.0, 3.4, 1.8);
      r.draw('arch', '#9ecfff', { roughness: 0.18, emissive: 0.88 });
      s.pop();
    } else {
      s.push().scale(3.8);
      r.draw('star3d', '#fffbf2', { emissive: 0.94 });
      s.pop();
    }
  };

  // 1. 起点序幕景框（x = 138, Z = +82）：左倾迎宾星花柱与垂挂序章徽饰
  const prologueX = 138;
  if (isLandmarkVisible(safeView, 82, prologueX, 240)) {
    const sway = reduced ? 0 : Math.sin(t * 1.3) * 0.05;
    s.push().translate(prologueX, -588, 82);
    s.push().translate(0, 22, 0).scale(4.6, 44, 4.6);
    r.draw('flutedPillar', '#142862', { roughness: 0.40, rim: 0.48, rimColor: '#8ec8ff' });
    s.pop();
    s.push().translate(10, 44, 0).rotateZ(-0.28).scale(16, 12, 3.2);
    r.draw('arch', '#24489e', { roughness: 0.32, emissive: 0.34 });
    s.pop();
    s.push().translate(18, 37, 1.2).rotateZ(sway);
    drawEmblem(false);
    s.pop();
    s.pop();
  }

  // 2. 终点终曲景框（x = W - 138, Z = +82）：双翼凯旋门柱与破晓星环（造型与序幕景框截然不同）
  const finaleX = Math.max(460, W - 138);
  if (isLandmarkVisible(safeView, 82, finaleX, 240)) {
    s.push().translate(finaleX, -588, 82);
    s.push().translate(0, 26, 0).scale(5.2, 52, 5.2);
    r.draw('taperCyl', '#183072', { roughness: 0.36, rim: 0.54, rimColor: '#ffd86b' });
    s.pop();
    s.push().translate(0, 54, 0).scale(11.5, 11.5, 1.4);
    r.draw('thinTorus', fullDawn ? '#ffd86b' : '#8ec8ff', { roughness: 0.18, emissive: fullDawn ? 0.92 : 0.68 });
    s.pop();
    for (const wSide of [-1, 1]) {
      s.push().translate(wSide * 13, 54, 0).rotateZ(wSide * -0.22).scale(wSide * 6.8, 2.8, 1.5);
      r.draw('wing', '#fffbf2', { roughness: 0.20, emissive: 0.80 });
      s.pop();
    }
    s.push().translate(0, 54, 1.2).rotateY(reduced ? 0.25 : t * 1.1);
    drawEmblem(true);
    s.pop();
    s.pop();
  }
}

/** 绘制远山云海脚下非重复的星湖月影与破晓波光倒影带（自然汇聚于唯一主月与引航灯塔正下方）。 */
export function draw3DPanoramicStarlakeShimmerBand(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const reduced = Boolean(v.reduced);
  const t = reduced ? 0 : finite(v.t, 0);
  const left = finite(v.left, 0);
  const width = Math.max(320, finite(v.width, 960));
  const cam = finite(v.camera, 0);
  const fullDawn = Number(v.seals) >= 2;

  const moonX = left + width * 0.30 - (cam * 0.04) % 140;
  const beaconX = left + width * 0.78;
  const primaryCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const glintCol = fullDawn ? '#fffbf2' : '#dbeeff';

  // 1. 唯一主月正下方的五阶不对称碎银/流金水面月影（绝不整屏克隆平铺）
  const moonRipples = [
    [0, -542, 74, 6.5, 0.38],
    [-26, -547, 52, 4.8, 0.30],
    [28, -551, 44, 4.2, 0.28],
    [-12, -556, 32, 3.4, 0.26],
    [14, -560, 22, 2.6, 0.24],
  ];
  for (let i = 0; i < moonRipples.length; i++) {
    const [dx, ry, rw, rd, baseA] = moonRipples[i];
    const drift = reduced ? 0 : Math.sin(t * 1.15 + i * 1.4) * 5.5;
    const breath = reduced ? 1 : (0.90 + 0.12 * Math.sin(t * 1.8 + i * 0.9));
    s.push().translate(moonX + dx + drift, ry, -246);
    s.push().rotateX(Math.PI * 0.5).scale(rw * breath, rd, 1.1);
    r.draw(i === 0 ? 'ringedDisc' : 'thinTorus', i % 2 === 0 ? primaryCol : '#8ec8ff', {
      alpha: baseA,
      emissive: fullDawn ? 0.92 : 0.78,
      doubleSided: true,
      depthWrite: false,
    });
    s.pop();
    s.push().translate((i % 2 === 0 ? -rw * 0.28 : rw * 0.24), 0.6, 1.5).scale(1.8 - i * 0.2);
    r.draw('lowSphere', glintCol, { alpha: 0.72, emissive: 0.96, depthWrite: false });
    s.pop();
    s.pop();
  }

  // 2. 远方引航灯塔脚下的三缕轻柔水波光晕
  for (let b = 0; b < 3; b++) {
    const drift = reduced ? 0 : Math.sin(t * 1.3 + b * 1.7) * 4.0;
    s.push().translate(beaconX + (b - 1) * 18 + drift, -544 - b * 4.5, -242);
    s.push().rotateX(Math.PI * 0.5).scale((38 - b * 8), 3.6, 1.0);
    r.draw('thinTorus', fullDawn ? '#ffd86b' : '#8ec8ff', {
      alpha: 0.34 - b * 0.06,
      emissive: fullDawn ? 0.94 : 0.76,
      depthWrite: false,
    });
    s.pop();
    s.pop();
  }
}

/** 在远山云海之间绘制整关唯一一群慢速掠过山谷的五羽折纸云雁人字阵（Z = -316，绝不重复克隆）。 */
export function draw3DPanoramicHorizonMigrationFlock(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const reduced = Boolean(v.reduced);
  const t = reduced ? 0 : finite(v.t, 0);
  const left = finite(v.left, 0);
  const width = Math.max(320, finite(v.width, 960));
  const fullDawn = Number(v.seals) >= 2;

  const progress = reduced ? 0.42 : ((t * 0.028 + 0.18) % 1);
  const leadX = left + width * (0.18 + progress * 0.64);
  const leadY = -278 + (reduced ? 0 : Math.sin(t * 0.75) * 7.5);
  const wingGold = fullDawn ? '#ffd86b' : '#9ecfff';

  const formation = [
    [0, 0, 1.0],
    [-22, 11, 0.88],
    [-19, -9, 0.86],
    [-44, 21, 0.76],
    [-40, -18, 0.74],
  ];

  s.push().translate(leadX, leadY, -316);
  for (let i = 0; i < formation.length; i++) {
    const [bx, by, sc] = formation[i];
    const flap = reduced ? 0.24 : (0.18 + Math.sin(t * 4.2 - i * 0.75) * 0.28);
    const col = i === 0 ? '#fffbf2' : (i % 2 === 1 ? wingGold : '#dbeeff');
    s.push().translate(bx, by, -i * 1.5).rotateZ(-0.08).scale(sc);
    s.push().scale(2.8, 1.2, 1.4);
    r.draw('lowSphere', '#fffbf2', { alpha: 0.90, emissive: 0.88, depthWrite: false });
    s.pop();
    for (const wSide of [-1, 1]) {
      s.push().translate(0, wSide * 0.4, wSide * 2.6).rotateX(wSide * flap).scale(3.6, 0.75, 4.4);
      r.draw('wing', col, { alpha: 0.88, emissive: fullDawn ? 0.92 : 0.80, depthWrite: false });
      s.pop();
    }
    s.pop();
  }
  s.pop();
}

/** 在远天主月与天际引航灯塔之间绘制整关唯一一座七拱星汉微光虹桥（Z = -352，绝不重复平铺）。 */
export function draw3DPanoramicCelestialSkybridgeArc(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const reduced = Boolean(v.reduced);
  const t = reduced ? 0 : finite(v.t, 0);
  const left = finite(v.left, 0);
  const width = Math.max(320, finite(v.width, 960));
  const cam = finite(v.camera, 0);
  const fullDawn = Number(v.seals) >= 2;

  const moonX = left + width * 0.30 - (cam * 0.04) % 140;
  const beaconX = left + width * 0.78;
  const startX = moonX + 36;
  const endX = Math.max(startX + 180, beaconX - 30);
  const spanX = endX - startX;
  const primaryCol = fullDawn ? '#ffd86b' : '#8ec8ff';
  const pearlCol = fullDawn ? '#fffbf2' : '#dbeeff';

  const count = 7;
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) / count;
    const archLift = Math.sin(u * Math.PI);
    const driftY = reduced ? 0 : Math.sin(t * 1.1 + i * 0.85) * 2.4;
    const pulse = reduced ? 1 : (0.94 + Math.sin(t * 1.7 + i * 0.7) * 0.08);
    const px = startX + spanX * u;
    const py = -356 + archLift * 68 + driftY;
    const slope = Math.cos(u * Math.PI) * 0.28;
    const segScale = (0.72 + archLift * 0.42) * pulse;

    s.push().translate(px, py, -352 - Math.round((1 - archLift) * 6)).rotateZ(slope);
    s.push().scale(18 * segScale, 5.2 * segScale, 2.2);
    r.draw('arch', i % 2 === 0 ? primaryCol : '#9ecfff', {
      alpha: 0.24 + archLift * 0.16,
      emissive: fullDawn ? 0.94 : 0.80,
      depthWrite: false,
    });
    s.pop();
    s.push().translate(0, 3.4 * segScale, 1.2).scale(2.1 * segScale);
    r.draw('lowSphere', pearlCol, {
      alpha: 0.64 + archLift * 0.20,
      emissive: 0.96,
      depthWrite: false,
    });
    s.pop();
    if (i === 3) {
      s.push().translate(0, 6.8 * segScale, 1.8).rotateZ(reduced ? 0.2 : t * 0.9).scale(5.4 * segScale, 5.4 * segScale, 0.9);
      r.draw('thinTorus', '#ffd86b', {
        alpha: fullDawn ? 0.68 : 0.48,
        emissive: 0.94,
        depthWrite: false,
      });
      s.pop();
    }
    s.pop();
  }
}

/** 在远景云海山谷间绘制整关唯一一座悬浮云托邮驿风车灯标小岛（Z = -298，绝不克隆平铺）。 */
export function draw3DPanoramicCloudSeaFloatingIslet(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const reduced = Boolean(v.reduced);
  const t = reduced ? 0 : finite(v.t, 0);
  const left = finite(v.left, 0);
  const width = Math.max(320, finite(v.width, 960));
  const cam = finite(v.camera, 0);
  const fullDawn = Number(v.seals) >= 2;

  const isletX = left + width * 0.57 - (cam * 0.032) % 116;
  const bobY = reduced ? 0 : Math.sin(t * 0.92) * 5.2;
  const isletY = -448 + bobY;
  const vaneSpin = reduced ? 0.38 : (t * 0.72);
  const sailCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const beaconCol = fullDawn ? '#ffd86b' : '#dbeeff';

  s.push().translate(isletX, isletY, -298);
  // 1. 三叠不对称雪象牙承托浮云与皇家蓝锥形浮岩底托
  for (const [cx, cy, cz, rx, ry] of [[0, -4, 2, 34, 9.5], [-21, -2, -2, 20, 7.2], [23, -1.5, -1, 18, 6.8]]) {
    s.push().translate(cx, cy, cz).scale(rx, ry, 14);
    r.draw('lowSphere', '#fffbf2', { alpha: 0.86, emissive: 0.72, depthWrite: false });
    s.pop();
  }
  s.push().translate(0, -14, 0).rotateZ(Math.PI).scale(16, 15, 12);
  r.draw('cone', '#182c68', { roughness: 0.42, rim: 0.46 });
  s.pop();

  // 2. 邮驿风车白塔、绯红尖顶与暖金航灯
  s.push().translate(0, 14, 0).scale(7.2, 24, 7.2);
  r.draw('taperCyl', '#fffbf2', { roughness: 0.28, emissive: 0.52 });
  s.pop();
  s.push().translate(0, 29.5, 0).scale(9.4, 8.6, 9.4);
  r.draw('cone', '#ff3860', { roughness: 0.28, emissive: 0.44 });
  s.pop();
  s.push().translate(0, 35.2, 0).scale(2.4);
  r.draw('lowSphere', beaconCol, { alpha: 0.94, emissive: 0.96, depthWrite: false });
  s.pop();

  // 3. 四翼慢旋星帆叶片
  s.push().translate(0, 20.5, 6.2).rotateZ(vaneSpin);
  s.push().scale(2.1);
  r.draw('lowSphere', '#ffd86b', { roughness: 0.16, emissive: 0.88 });
  s.pop();
  for (let w = 0; w < 4; w++) {
    s.push().rotateZ(w * Math.PI * 0.5).translate(9.6, 0, 0).scale(8.8, 2.2, 0.9);
    r.draw('wing', w % 2 === 0 ? sailCol : '#fffbf2', {
      alpha: 0.88,
      emissive: fullDawn ? 0.92 : 0.80,
      depthWrite: false,
    });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 在远景夜空山谷间绘制整关唯一一组三盏错落缓升的祈愿孔明天灯（Z = -334，绝不平铺复制）。 */
export function draw3DPanoramicHorizonWishingLanternTrio(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const reduced = Boolean(v.reduced);
  const t = reduced ? 0 : finite(v.t, 0);
  const left = finite(v.left, 0);
  const width = Math.max(320, finite(v.width, 960));
  const cam = finite(v.camera, 0);
  const fullDawn = Number(v.seals) >= 2;

  const baseX = left + width * 0.43 - (cam * 0.036) % 128;
  const riseCycle = reduced ? 0 : Math.sin(t * 0.68) * 9.5;
  const baseY = -318 + riseCycle;
  const trio = [
    [0, 0, 1.0, '#ffd86b'],
    [-36, -24, 0.84, fullDawn ? '#ffd86b' : '#ffaa5c'],
    [40, -38, 0.76, fullDawn ? '#fffbf2' : '#9ecfff'],
  ];

  s.push().translate(baseX, baseY, -334);
  for (let i = 0; i < trio.length; i++) {
    const [lx, ly, sc, shellCol] = trio[i];
    const sway = reduced ? 0 : Math.sin(t * 1.35 + i * 1.6) * 0.08;
    const drift = reduced ? 0 : Math.cos(t * 0.9 + i * 1.4) * 3.5;
    s.push().translate(lx + drift, ly, -i * 2.5).rotateZ(sway).scale(sc);
    s.push().scale(4.6, 8.8, 4.6);
    r.draw('taperCyl', shellCol, {
      alpha: 0.84,
      emissive: fullDawn ? 0.94 : 0.82,
      depthWrite: false,
    });
    s.pop();
    s.push().translate(0, 5.2, 0).scale(4.9, 2.4, 4.9);
    r.draw('bellDome', '#ff3860', {
      alpha: 0.88,
      emissive: 0.64,
      depthWrite: false,
    });
    s.pop();
    s.push().translate(0, -3.6, 0).scale(1.85);
    r.draw('lowSphere', '#fffbf2', {
      alpha: 0.94,
      emissive: 0.98,
      depthWrite: false,
    });
    s.pop();
    s.push().translate(0, -7.8, 0).rotateY(reduced ? 0.25 : t * 1.5 + i).scale(1.35);
    r.draw('star3d', fullDawn ? '#ffd86b' : '#dbeeff', {
      alpha: 0.88,
      emissive: 0.94,
      depthWrite: false,
    });
    s.pop();
    s.pop();
  }
  s.pop();
}

/** 在远海云波与星湖交界处绘制整关唯一一艘缓行的黎明邮局星帆轻舟（Z = -268，绝不平铺克隆）。 */
export function draw3DPanoramicCloudSeaMailSkiff(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const reduced = Boolean(v.reduced);
  const t = reduced ? 0 : finite(v.t, 0);
  const left = finite(v.left, 0);
  const width = Math.max(320, finite(v.width, 960));
  const fullDawn = Number(v.seals) >= 2;

  const progress = reduced ? 0.38 : ((t * 0.019 + 0.24) % 1);
  const skiffX = left + width * (0.20 + progress * 0.56);
  const skiffY = -516 + (reduced ? 0 : Math.sin(t * 1.05) * 3.2);
  const pitch = reduced ? 0 : Math.sin(t * 1.35) * 0.04;
  const sailCol = fullDawn ? '#ffd86b' : '#fffbf2';
  const wakeCol = fullDawn ? '#ffd86b' : '#8ec8ff';

  s.push().translate(skiffX, skiffY, -268).rotateZ(pitch);
  // 1. 船尾两道渐散星光航迹波纹
  for (let w = 0; w < 2; w++) {
    s.push().translate(-18 - w * 13, -3.5 - w * 1.2, -1).rotateX(Math.PI * 0.5).scale(14 + w * 6, 2.6, 0.9);
    r.draw('thinTorus', wakeCol, {
      alpha: 0.36 - w * 0.10,
      emissive: fullDawn ? 0.92 : 0.78,
      depthWrite: false,
    });
    s.pop();
  }
  // 2. 皇家蓝船壳、鎏金桅杆、鼓风三角帆、绯红桅顶邮旗与船尾航灯
  s.push().scale(16.5, 4.8, 6.2);
  r.draw('boatHull', '#182c68', { roughness: 0.36, rim: 0.52 });
  s.pop();
  s.push().translate(0, 11.5, 0).scale(0.85, 21.0, 0.85);
  r.draw('cylinder', '#ffd86b', { roughness: 0.20, emissive: 0.76 });
  s.pop();
  s.push().translate(2.6, 12.2, 0.8).rotateZ(-0.12).scale(11.2, 13.8, 2.2);
  r.draw('wing', sailCol, {
    alpha: 0.92,
    emissive: fullDawn ? 0.92 : 0.78,
    depthWrite: false,
  });
  s.pop();
  s.push().translate(-2.4, 22.4, 0.4).rotateZ(0.18).scale(-4.6, 1.5, 0.8);
  r.draw('wing', '#ff3860', { alpha: 0.90, emissive: 0.68, depthWrite: false });
  s.pop();
  s.push().translate(-13.2, 3.2, 0.6).scale(1.8);
  r.draw('lowSphere', '#ffd86b', { alpha: 0.94, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/** 在远穹右上天幕绘制整关唯一一帘五弦非对称星纱极光帷幔（Z = -372，零绿高对比，绝不克隆平铺）。 */
export function draw3DPanoramicZenithAuroraRibbonVeil(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const reduced = Boolean(v.reduced);
  const t = reduced ? 0 : finite(v.t, 0);
  const left = finite(v.left, 0);
  const width = Math.max(320, finite(v.width, 960));
  const cam = finite(v.camera, 0);
  const fullDawn = Number(v.seals) >= 2;

  const baseX = left + width * 0.65 - (cam * 0.024) % 104;
  const baseY = -194;
  const primaryCol = fullDawn ? '#ffd86b' : '#8ec8ff';
  const secondaryCol = fullDawn ? '#fffbf2' : '#9ecfff';
  const folds = [
    [-54, -12, 34, 0.14],
    [-26, 4, 46, 0.08],
    [2, 12, 54, 0.02],
    [30, 2, 42, -0.06],
    [56, -14, 30, -0.12],
  ];

  s.push().translate(baseX, baseY, -372);
  for (let i = 0; i < folds.length; i++) {
    const [fx, fy, fh, tilt] = folds[i];
    const wave = reduced ? 0 : Math.sin(t * 0.95 + i * 0.85) * 3.2;
    const spin = reduced ? (0.25 + i * 0.3) : (t * 0.62 + i * 0.7);
    s.push().translate(fx + wave, fy, -i * 1.8).rotateZ(tilt);
    s.push().rotateY(spin).scale(4.2, fh, 2.4);
    r.draw('twistedRibbon', i % 2 === 0 ? primaryCol : secondaryCol, {
      alpha: 0.24 + (i === 2 ? 0.10 : 0.04),
      emissive: fullDawn ? 0.94 : 0.82,
      doubleSided: true,
      depthWrite: false,
    });
    s.pop();
    s.push().translate(0, fh * 0.48 + 3.2, 0.8).scale(1.65);
    r.draw('lowSphere', fullDawn ? '#fffbf2' : '#dbeeff', {
      alpha: 0.76,
      emissive: 0.96,
      depthWrite: false,
    });
    s.pop();
    s.pop();
  }
  s.pop();
}

/** 在远天左上云谷之间绘制整关唯一一盏缓行巡航的黎明邮驿星航热气球（Z = -308，绝不平铺复制）。 */
export function draw3DPanoramicHorizonPostalBalloon(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const reduced = Boolean(v.reduced);
  const t = reduced ? 0 : finite(v.t, 0);
  const left = finite(v.left, 0);
  const width = Math.max(320, finite(v.width, 960));
  const fullDawn = Number(v.seals) >= 2;

  const progress = reduced ? 0.34 : ((t * 0.015 + 0.16) % 1);
  const bx = left + width * (0.14 + progress * 0.36);
  const by = -238 + (reduced ? 0 : Math.sin(t * 0.85) * 6.4);
  const sway = reduced ? 0 : Math.sin(t * 1.15) * 0.05;
  const trimCol = fullDawn ? '#ffd86b' : '#8ec8ff';

  s.push().translate(bx, by, -308).rotateZ(sway);
  // 1. 雪象牙主球囊、绯红顶冠、赤道鎏金箍带与双侧邮翼
  s.push().scale(13.5, 16.2, 13.5);
  r.draw('sphere', '#fffbf2', { alpha: 0.92, emissive: fullDawn ? 0.82 : 0.68, depthWrite: false });
  s.pop();
  s.push().translate(0, 10.2, 0).scale(9.6, 5.4, 9.6);
  r.draw('bellDome', '#ff3860', { alpha: 0.90, emissive: 0.58, depthWrite: false });
  s.pop();
  s.push().rotateX(Math.PI * 0.5).scale(13.9, 13.9, 1.1);
  r.draw('thinTorus', '#ffd86b', { alpha: 0.88, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.2, 1.2, 0.8).rotateZ(wSide * -0.22).scale(wSide * 5.2, 2.2, 1.2);
    r.draw('wing', trimCol, { alpha: 0.88, emissive: fullDawn ? 0.92 : 0.80, depthWrite: false });
    s.pop();
  }
  // 2. 暖金炉火微光、皇家蓝吊篮与底悬星坠
  s.push().translate(0, -16.8, 0).scale(2.2);
  r.draw('lowSphere', '#ffd86b', { alpha: 0.94, emissive: 0.98, depthWrite: false });
  s.pop();
  s.push().translate(0, -23.5, 0).scale(6.8, 4.6, 5.8);
  r.draw('softBox', '#182c68', { roughness: 0.38, rim: 0.50 });
  s.pop();
  s.push().translate(0, -28.4, 0).rotateY(reduced ? 0.25 : t * 1.4).scale(1.85);
  r.draw('star3d', '#ffd86b', { alpha: 0.92, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/** 在远穹唯一主天象外围同心绘制 v200.0.0 双百里程碑双环星轨浑天光冕（Z = -390，绝不克隆平铺）。 */
export function draw3DPanoramicBicentennialCelestialAstrolabe(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const reduced = Boolean(v.reduced);
  const t = reduced ? 0 : finite(v.t, 0);
  const left = finite(v.left, 0);
  const width = Math.max(320, finite(v.width, 960));
  const cam = finite(v.camera, 0);
  const fullDawn = Number(v.seals) >= 2;

  const emblemX = left + width * 0.30 - (cam * 0.04) % 140;
  const spinA = reduced ? 0.24 : (t * 0.22);
  const spinB = reduced ? -0.32 : (-t * 0.18);
  const ringPrimary = fullDawn ? '#ffd86b' : '#9ecfff';
  const ringSecondary = fullDawn ? '#fffbf2' : '#8ec8ff';

  s.push().translate(emblemX, -116, -390);
  s.push().rotateX(0.54).rotateY(0.26).rotateZ(spinA).scale(56, 56, 1.15);
  r.draw('thinTorus', ringPrimary, {
    alpha: fullDawn ? 0.42 : 0.28,
    emissive: fullDawn ? 0.96 : 0.84,
    depthWrite: false,
  });
  s.pop();
  s.push().rotateX(-0.46).rotateY(-0.32).rotateZ(spinB).scale(46, 46, 1.05);
  r.draw('thinTorus', ringSecondary, {
    alpha: fullDawn ? 0.36 : 0.24,
    emissive: fullDawn ? 0.94 : 0.82,
    depthWrite: false,
  });
  s.pop();
  for (let c = 0; c < 4; c++) {
    const ang = c * Math.PI * 0.5 + (reduced ? 0.2 : t * 0.16);
    s.push().translate(Math.cos(ang) * 54, Math.sin(ang) * 32, 1.2).rotateZ(ang).scale(c % 2 === 0 ? 2.15 : 1.75);
    r.draw('star3d', c % 2 === 0 ? '#ffd86b' : '#fffbf2', {
      alpha: 0.88,
      emissive: 0.96,
      depthWrite: false,
    });
    s.pop();
  }
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.5, 36.5, 1.5).rotateZ(wSide * -0.22).scale(wSide * 5.8, 2.3, 1.1);
    r.draw('wing', '#fffbf2', {
      alpha: fullDawn ? 0.90 : 0.74,
      emissive: 0.94,
      depthWrite: false,
    });
    s.pop();
  }
  s.pop();
}

/** 在远山云海崖口绘制整关唯一一道飞流直入星湖的银汉星瀑与水雾波环（Z = -284，绝不平铺复制）。 */
export function draw3DPanoramicHorizonStarfallCascade(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const reduced = Boolean(v.reduced);
  const t = reduced ? 0 : finite(v.t, 0);
  const left = finite(v.left, 0);
  const width = Math.max(320, finite(v.width, 960));
  const cam = finite(v.camera, 0);
  const fullDawn = Number(v.seals) >= 2;

  const cx = left + width * 0.37 - (cam * 0.034) % 120;
  const streamPrimary = fullDawn ? '#ffd86b' : '#9ecfff';
  const streamSecondary = fullDawn ? '#fffbf2' : '#dbeeff';

  s.push().translate(cx, -504, -284);
  // 1. 远崖皇家蓝飞泉台口与雪象牙拱唇
  s.push().translate(0, 32, -2).scale(26, 8.5, 12);
  r.draw('softBox', '#182c68', { roughness: 0.40, rim: 0.48 });
  s.pop();
  s.push().translate(0, 35.5, 2).scale(16.5, 4.2, 4.5);
  r.draw('arch', '#fffbf2', { alpha: 0.88, emissive: 0.76, depthWrite: false });
  s.pop();

  // 2. 三股不对称银汉飞流丝瀑
  const streams = [
    [-5.8, 2.0, 62, 0.04],
    [0.4, 0.5, 68, -0.02],
    [6.2, 3.0, 58, -0.05],
  ];
  for (let i = 0; i < streams.length; i++) {
    const [sx, sy, sh, tilt] = streams[i];
    const spin = reduced ? (0.3 + i * 0.4) : (t * 2.1 + i * 0.9);
    s.push().translate(sx, sy, i === 1 ? 1.5 : 0).rotateZ(tilt).rotateY(spin).scale(2.8, sh, 2.2);
    r.draw('twistedRibbon', i === 1 ? streamSecondary : streamPrimary, {
      alpha: 0.52,
      emissive: fullDawn ? 0.94 : 0.84,
      doubleSided: true,
      depthWrite: false,
    });
    s.pop();
  }

  // 3. 瀑底三团水雾星沫与入湖涟漪环
  for (let m = 0; m < 3; m++) {
    const pulse = reduced ? 1 : (0.88 + Math.sin(t * 2.4 + m * 1.3) * 0.14);
    s.push().translate((m - 1) * 9.5, -31 + (m === 1 ? 2.2 : 0), 2.5).scale(5.6 * pulse, 3.2 * pulse, 4.2);
    r.draw('lowSphere', '#fffbf2', { alpha: 0.76, emissive: 0.92, depthWrite: false });
    s.pop();
  }
  s.push().translate(0, -34.5, 3).rotateX(Math.PI * 0.5).scale(26, 4.4, 1.0);
  r.draw('thinTorus', fullDawn ? '#ffd86b' : '#8ec8ff', {
    alpha: 0.46,
    emissive: fullDawn ? 0.94 : 0.82,
    depthWrite: false,
  });
  s.pop();
  s.pop();
}

/** 在远海云礁之上绘制整关唯一一座星晷观星穹阁与仰望星河的黄铜窥星镜（Z = -322，绝不平铺复制）。 */
export function draw3DPanoramicCloudSeaAstralObservatory(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const reduced = Boolean(v.reduced);
  const t = reduced ? 0 : finite(v.t, 0);
  const left = finite(v.left, 0);
  const width = Math.max(320, finite(v.width, 960));
  const cam = finite(v.camera, 0);
  const fullDawn = Number(v.seals) >= 2;

  const cx = left + width * 0.23 - (cam * 0.028) % 110;
  const bob = reduced ? 0 : Math.sin(t * 0.72) * 1.6;
  const ringCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const lensCol = fullDawn ? '#ffd86b' : '#8ec8ff';

  s.push().translate(cx, -496 + bob, -322);
  // 1. 远海皇家蓝云礁台基与两侧云雾托垫
  s.push().translate(0, -10.5, 0).scale(19.5, 5.2, 16.5);
  r.draw('cylinder', '#182c68', { roughness: 0.42, rim: 0.48 });
  s.pop();
  for (const mSide of [-1, 1]) {
    s.push().translate(mSide * 14.5, -13.2, 2.2).scale(8.2, 3.6, 5.4);
    r.draw('lowSphere', mSide < 0 ? '#dbeeff' : '#fffbf2', {
      alpha: 0.74,
      emissive: 0.86,
      depthWrite: false,
    });
    s.pop();
  }

  // 2. 雪象牙柱廊圆鼓与皇家蓝观星穹顶
  s.push().translate(0, 1.5, 0).scale(12.2, 16.5, 12.2);
  r.draw('taperCyl', '#fffbf2', { roughness: 0.26, emissive: 0.56 });
  s.pop();
  s.push().translate(0, 14.2, 0).scale(13.4, 9.6, 13.4);
  r.draw('bellDome', '#213f8f', { roughness: 0.30, emissive: 0.36, rim: 0.62, rimColor: '#9ecfff' });
  s.pop();

  // 3. 穹顶外环缓缓旋动的子午星晷环与仰角窥星望远镜筒
  s.push().translate(0, 15.5, 0).rotateZ(0.32).rotateY(reduced ? 0.28 : t * 0.54).scale(19.6, 19.6, 1.25);
  r.draw('thinTorus', ringCol, {
    alpha: fullDawn ? 0.86 : 0.66,
    emissive: fullDawn ? 0.96 : 0.84,
    depthWrite: false,
  });
  s.pop();
  s.push().translate(8.4, 19.6, 2.6).rotateZ(-0.58);
  s.push().scale(2.1, 13.5, 2.1);
  r.draw('cylinder', fullDawn ? '#ffd86b' : '#dbeeff', { roughness: 0.20, emissive: 0.76 });
  s.pop();
  s.push().translate(0, 7.6, 0).rotateX(Math.PI * 0.5).scale(3.8, 3.8, 0.9);
  r.draw('ringedDisc', lensCol, {
    alpha: 0.82,
    emissive: 0.96,
    doubleSided: true,
    depthWrite: false,
  });
  s.pop();
  s.pop();

  // 4. 穹顶天顶引航星芒
  s.push().translate(0, 27.5, 0.8).rotateY(reduced ? 0.2 : t * 1.2).scale(2.35);
  r.draw('star3d', fullDawn ? '#ffd86b' : '#fffbf2', {
    alpha: 0.92,
    emissive: 0.98,
    depthWrite: false,
  });
  s.pop();
  s.pop();
}

/** 在远海云阶之上绘制整关唯一一座悬钟三叠的星琴编钟云阁与音波星环（Z = -344，绝不平铺复制）。 */
export function draw3DPanoramicHorizonCelestialCarillonPavilion(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const reduced = Boolean(v.reduced);
  const t = reduced ? 0 : finite(v.t, 0);
  const left = finite(v.left, 0);
  const width = Math.max(320, finite(v.width, 960));
  const cam = finite(v.camera, 0);
  const fullDawn = Number(v.seals) >= 2;

  const cx = left + width * 0.71 - (cam * 0.030) % 118;
  const bob = reduced ? 0 : Math.sin(t * 0.66 + 1.1) * 1.5;
  const archCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const waveCol = fullDawn ? '#ffd86b' : '#8ec8ff';

  s.push().translate(cx, -488 + bob, -344);
  // 1. 皇家蓝云阶基台与双侧浮云托枕
  s.push().translate(0, -9.5, 0).scale(28, 5.2, 12);
  r.draw('softBox', '#182c68', { roughness: 0.40, rim: 0.48 });
  s.pop();
  for (const cSide of [-1, 1]) {
    s.push().translate(cSide * 15.6, -12.0, 2.0).scale(7.6, 3.4, 5.0);
    r.draw('lowSphere', cSide < 0 ? '#dbeeff' : '#fffbf2', {
      alpha: 0.74,
      emissive: 0.86,
      depthWrite: false,
    });
    s.pop();
  }

  // 2. 双侧雪象牙琴柱与流金/星蓝飞虹横梁拱冠
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 11.2, 3.2, 0).scale(2.1, 22.0, 2.1);
    r.draw('cylinder', '#fffbf2', { roughness: 0.24, emissive: 0.58 });
    s.pop();
  }
  s.push().translate(0, 15.8, 0.5).scale(26, 8.6, 4.2);
  r.draw('arch', archCol, {
    alpha: 0.90,
    emissive: fullDawn ? 0.94 : 0.82,
    depthWrite: false,
  });
  s.pop();

  // 3. 阶梯悬挂的三枚星琴编钟与水平扩散的清音星涟环
  const bells = [
    [-5.8, 7.6, 2.5, 0],
    [0, 9.4, 3.2, 1.1],
    [5.8, 7.6, 2.5, 2.2],
  ];
  for (let i = 0; i < bells.length; i++) {
    const [bx, by, bs, ph] = bells[i];
    const sway = reduced ? 0 : Math.sin(t * 2.2 + ph) * 0.14;
    s.push().translate(bx, by, 1.2).rotateZ(sway).scale(bs, bs * 0.92, bs);
    r.draw('bellDome', i === 1 || fullDawn ? '#ffd86b' : '#dbeeff', {
      roughness: 0.18,
      emissive: fullDawn ? 0.94 : 0.82,
    });
    s.pop();
  }
  s.push().translate(0, 6.2, 1.5).rotateX(Math.PI * 0.5).scale(21.5, 5.6, 1.0);
  r.draw('thinTorus', waveCol, {
    alpha: fullDawn ? 0.64 : 0.44,
    emissive: fullDawn ? 0.96 : 0.84,
    depthWrite: false,
  });
  s.pop();
  s.pop();
}

/** 在远海左翼云湾绘制整关唯一一座探入星海的星津引航浮栈与双环浑天星晷亭（Z = -276，绝不平铺复制）。 */
export function draw3DPanoramicCloudSeaSundialHarborJetty(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const reduced = Boolean(v.reduced);
  const t = reduced ? 0 : finite(v.t, 0);
  const left = finite(v.left, 0);
  const width = Math.max(320, finite(v.width, 960));
  const cam = finite(v.camera, 0);
  const fullDawn = Number(v.seals) >= 2;

  const cx = left + width * 0.14 - (cam * 0.026) % 108;
  const primaryCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const rippleCol = fullDawn ? '#ffd86b' : '#8ec8ff';

  s.push().translate(cx, -510, -276);
  // 1. 皇家蓝星津栈桥甲板与雪象牙栏楯边梁
  s.push().translate(-4.5, -6.2, 0).scale(34, 4.2, 11.5);
  r.draw('softBox', '#182c68', { roughness: 0.40, rim: 0.48 });
  s.pop();
  s.push().translate(-4.5, -3.4, 4.8).scale(32.5, 1.8, 1.6);
  r.draw('softBox', '#fffbf2', { roughness: 0.24, emissive: 0.58 });
  s.pop();

  // 2. 栈桥双座皇家蓝系缆灯桩与暖星顶珠
  for (const bx of [-16.5, -4.5]) {
    s.push().translate(bx, 0.8, 4.6).scale(1.5, 6.8, 1.5);
    r.draw('cylinder', '#213f8f', { roughness: 0.32, emissive: 0.34 });
    s.pop();
    s.push().translate(bx, 5.2, 4.6).scale(1.85);
    r.draw('lowSphere', fullDawn ? '#ffd86b' : '#dbeeff', { alpha: 0.90, emissive: 0.92 });
    s.pop();
  }

  // 3. 栈头雪象牙引航拱门与交错旋动的双环浑天星晷
  s.push().translate(9.2, 4.8, 0.5).scale(15.5, 18.0, 4.2);
  r.draw('arch', '#fffbf2', { alpha: 0.90, emissive: 0.72, depthWrite: false });
  s.pop();
  for (const [tilt, col, spd] of [[0.42, primaryCol, 0.62], [-0.42, '#dbeeff', -0.48]]) {
    s.push().translate(9.2, 8.4, 1.2).rotateZ(tilt).rotateY(reduced ? 0.3 : t * spd).scale(7.6, 7.6, 0.95);
    r.draw('thinTorus', col, {
      alpha: 0.82,
      emissive: fullDawn ? 0.96 : 0.84,
      depthWrite: false,
    });
    s.pop();
  }

  // 4. 栈头海面星涟光盘与晷心引航星芒
  s.push().translate(8.5, -9.2, 2.0).rotateX(Math.PI * 0.5).scale(22, 5.2, 1.0);
  r.draw('ringedDisc', rippleCol, {
    alpha: fullDawn ? 0.54 : 0.38,
    emissive: fullDawn ? 0.94 : 0.82,
    doubleSided: true,
    depthWrite: false,
  });
  s.pop();
  s.push().translate(9.2, 8.4, 1.5).rotateY(reduced ? 0.2 : t * 1.4).scale(2.1);
  r.draw('star3d', fullDawn ? '#ffd86b' : '#fffbf2', {
    alpha: 0.94,
    emissive: 0.98,
    depthWrite: false,
  });
  s.pop();
  s.pop();
}

/** 在远穹右上星航道绘制整关唯一一艘缓速巡航的黎明邮驿星梭飞艇与螺旋星尾（Z = -328，绝不平铺复制）。 */
export function draw3DPanoramicSkywayZeppelinCourierAirship(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const reduced = Boolean(v.reduced);
  const t = reduced ? 0 : finite(v.t, 0);
  const left = finite(v.left, 0);
  const width = Math.max(320, finite(v.width, 960));
  const fullDawn = Number(v.seals) >= 2;

  const progress = reduced ? 0.44 : ((t * 0.018 + 0.22) % 1);
  const zx = left + width * (0.54 + progress * 0.30);
  const zy = -212 + (reduced ? 0 : Math.sin(t * 0.88 + 0.7) * 5.2);
  const pitch = reduced ? 0 : Math.sin(t * 1.05) * 0.035;
  const finCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(zx, zy, -328).rotateZ(pitch);
  // 1. 雪象牙纺锤飞艇主囊、皇家蓝腰箍与香槟金航鼻锥
  s.push().scale(22.5, 7.6, 7.6);
  r.draw('sphere', '#fffbf2', { alpha: 0.92, emissive: fullDawn ? 0.84 : 0.70, depthWrite: false });
  s.pop();
  s.push().rotateZ(Math.PI * 0.5).rotateX(Math.PI * .5).scale(7.85, 7.85, 1.2);
  r.draw('torus', '#1c3882', { alpha: 0.88, emissive: 0.42, depthWrite: false });
  s.pop();
  s.push().translate(23.2, 0, 0).rotateZ(-Math.PI * 0.5).scale(2.8, 4.6, 2.8);
  r.draw('cone', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();

  // 2. 尾部十字稳定翼（双侧水平邮翼与上下绯红垂尾）
  for (const wSide of [-1, 1]) {
    s.push().translate(-17.5, 0.4, wSide * 5.8).rotateX(wSide * 0.28).scale(5.4, 1.4, 3.8);
    r.draw('wing', finCol, { alpha: 0.88, emissive: fullDawn ? 0.94 : 0.82, depthWrite: false });
    s.pop();
  }
  for (const vSide of [-1, 1]) {
    s.push().translate(-18.2, vSide * 5.6, 0).rotateZ(vSide * -0.24).scale(5.2, 3.8, 0.9);
    r.draw('softBox', vSide > 0 ? '#ff3860' : '#213f8f', { alpha: 0.88, emissive: 0.64, depthWrite: false });
    s.pop();
  }

  // 3. 艇腹皇家蓝邮舱吊篮与暖金舷窗
  s.push().translate(1.2, -9.2, 0.8).scale(11.6, 3.6, 4.2);
  r.draw('boatHull', '#182c68', { alpha: 0.92, emissive: 0.36, depthWrite: false });
  s.pop();
  s.push().translate(2.4, -8.8, 3.2).scale(1.45);
  r.draw('lowSphere', '#ffd86b', { alpha: 0.94, emissive: 0.96, depthWrite: false });
  s.pop();

  // 4. 艇尾螺旋星涡光环与引航尾星
  s.push().translate(-23.6, 0, 0).rotateY(Math.PI * 0.5).rotateZ(reduced ? 0.3 : t * 4.2).scale(4.6, 4.6, 0.9);
  r.draw('thinTorus', fullDawn ? '#ffd86b' : '#8ec8ff', {
    alpha: 0.78,
    emissive: 0.94,
    depthWrite: false,
  });
  s.pop();
  s.push().translate(-30.5, 0.4, 0.5).rotateZ(reduced ? 0.2 : t * 1.8).scale(1.95);
  r.draw('star3d', fullDawn ? '#ffd86b' : '#fffbf2', {
    alpha: 0.90,
    emissive: 0.98,
    depthWrite: false,
  });
  s.pop();
  s.pop();
}

/** 在远海中央云礁之上绘制整关唯一一座双囊流光星砂漏刻时计塔与时序星环（Z = -312，绝不平铺复制）。 */
export function draw3DPanoramicHorizonHourglassClepsydraTower(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const reduced = Boolean(v.reduced);
  const t = reduced ? 0 : finite(v.t, 0);
  const left = finite(v.left, 0);
  const width = Math.max(320, finite(v.width, 960));
  const cam = finite(v.camera, 0);
  const fullDawn = Number(v.seals) >= 2;

  const cx = left + width * 0.49 - (cam * 0.031) % 114;
  const bulbCol = fullDawn ? '#ffd86b' : '#dbeeff';
  const sandCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(cx, -512, -312);
  // 1. 皇家蓝云礁八角基座、上檐雪象牙冠盘与双侧雪象牙立柱
  s.push().translate(0, -4.5, 0).scale(14.5, 5.0, 12.5);
  r.draw('cylinder', '#182c68', { roughness: 0.40, rim: 0.48 });
  s.pop();
  s.push().translate(0, 24.5, 0).scale(13.2, 2.8, 11.6);
  r.draw('cylinder', '#fffbf2', { roughness: 0.24, emissive: 0.58 });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 8.6, 10.2, 0).scale(1.45, 26.5, 1.45);
    r.draw('cylinder', '#fffbf2', { roughness: 0.24, emissive: 0.56 });
    s.pop();
  }
  s.push().translate(0, 29.2, 0).scale(10.8, 7.2, 10.8);
  r.draw('bellDome', '#213f8f', { roughness: 0.30, emissive: 0.38, rim: 0.60, rimColor: '#9ecfff' });
  s.pop();

  // 2. 上下对顶的水晶沙漏双囊、束腰鎏金环与垂落星砂细流
  s.push().translate(0, 16.8, 0.6).rotateZ(Math.PI).scale(5.4, 11.6, 5.4);
  r.draw('cone', bulbCol, { alpha: 0.78, emissive: fullDawn ? 0.90 : 0.78, depthWrite: false });
  s.pop();
  s.push().translate(0, 4.2, 0.6).scale(5.4, 11.6, 5.4);
  r.draw('cone', bulbCol, { alpha: 0.78, emissive: fullDawn ? 0.90 : 0.78, depthWrite: false });
  s.pop();
  s.push().translate(0, 10.5, 0.8).rotateX(Math.PI * .5).scale(2.6, 2.6, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.92, emissive: 0.92, depthWrite: false });
  s.pop();
  const pulse = reduced ? 1 : (0.86 + Math.sin(t * 3.2) * 0.14);
  s.push().translate(0, 6.8, 1.1).scale(0.65 * pulse, 9.8, 0.65 * pulse);
  r.draw('cylinder', sandCol, { alpha: 0.92, emissive: 0.98, depthWrite: false });
  s.pop();

  // 3. 环绕漏刻腰身的旋动时序星环
  s.push().translate(0, 10.5, 1.0).rotateX(0.36).rotateY(reduced ? 0.25 : t * 0.64).scale(16.2, 16.2, 1.05);
  r.draw('thinTorus', fullDawn ? '#ffd86b' : '#8ec8ff', {
    alpha: fullDawn ? 0.82 : 0.62,
    emissive: fullDawn ? 0.96 : 0.84,
    depthWrite: false,
  });
  s.pop();
  s.pop();
}

/** 在远天右翼星风层绘制整关唯一一对结伴乘风的黎明邮驿燕尾纸鸢与飘带尾结（Z = -338，绝不平铺复制）。 */
export function draw3DPanoramicSkywayPaperSwallowKitePair(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const reduced = Boolean(v.reduced);
  const t = reduced ? 0 : finite(v.t, 0);
  const left = finite(v.left, 0);
  const width = Math.max(320, finite(v.width, 960));
  const cam = finite(v.camera, 0);
  const fullDawn = Number(v.seals) >= 2;

  const cx = left + width * 0.86 - (cam * 0.029) % 112;
  const bob = reduced ? 0 : Math.sin(t * 1.15 + 0.4) * 5.6;
  const roll = reduced ? 0.10 : (0.10 + Math.sin(t * 1.6) * 0.09);
  const wingCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(cx, -296 + bob, -338);
  // 1. 领航主纸鸢（雪象牙菱形鸢身、双展燕翼、额心绯星与三节星绶尾结）
  s.push().rotateZ(roll);
  s.push().rotateZ(Math.PI * 0.25).scale(7.2, 7.2, 0.9);
  r.draw('softBox', '#fffbf2', { alpha: 0.92, emissive: 0.78, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 6.8, 1.2, 0.4).rotateZ(wSide * -0.26).scale(wSide * 5.6, 2.3, 0.9);
    r.draw('wing', wingCol, { alpha: 0.88, emissive: fullDawn ? 0.94 : 0.82, depthWrite: false });
    s.pop();
  }
  s.push().translate(0, 2.4, 0.8).scale(1.85);
  r.draw('star3d', '#ff3860', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (let b = 0; b < 3; b++) {
    const wag = reduced ? (b - 1) * 1.4 : Math.sin(t * 2.8 - b * 0.85) * (2.2 + b * 1.1);
    s.push().translate(wag, -9.2 - b * 6.4, -0.3).rotateZ(wag * 0.06).scale(1.65, 4.8, 1.1);
    r.draw('twistedRibbon', b % 2 === 0 ? '#ffd86b' : wingCol, {
      alpha: 0.84,
      emissive: 0.90,
      doubleSided: true,
      depthWrite: false,
    });
    s.pop();
  }
  s.pop();

  // 2. 伴飞小纸鸢（左下方错落追随的流金/星蓝幼鸢与单缕长尾）
  const subBob = reduced ? 0 : Math.cos(t * 1.45) * 3.2;
  s.push().translate(-25.5, -17.5 + subBob, -3.0).rotateZ(roll * 0.85 + 0.06);
  s.push().rotateZ(Math.PI * 0.25).scale(4.8, 4.8, 0.8);
  r.draw('softBox', fullDawn ? '#ffd86b' : '#dbeeff', { alpha: 0.90, emissive: 0.82, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 4.6, 0.8, 0.3).rotateZ(wSide * -0.24).scale(wSide * 3.8, 1.65, 0.8);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }
  s.push().translate(reduced ? 0.6 : Math.sin(t * 3.1) * 1.8, -8.8, -0.2).scale(1.3, 7.6, 0.9);
  r.draw('twistedRibbon', fullDawn ? '#ffd86b' : '#8ec8ff', {
    alpha: 0.82,
    emissive: 0.90,
    doubleSided: true,
    depthWrite: false,
  });
  s.pop();
  s.pop();
  s.pop();
}

/** 绘制远海天际唯一的“星澜水车云磨坊”微缩奇观（v208.0.0 零重复全景单点地标，双灯觉醒后水轮与阁窗由星蓝转为暖金）。 */
export function draw3DPanoramicCloudSeaWaterwheelMill(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const reduced = Boolean(v.reduced);
  const t = reduced ? 0 : finite(v.t, 0);
  const left = finite(v.left, 0);
  const width = Math.max(320, finite(v.width, 960));
  const cam = finite(v.camera, 0);
  const fullDawn = Number(v.seals) >= 2;

  const cx = left + width * 0.64 - (cam * 0.027) % 110;
  const bob = reduced ? 0 : Math.sin(t * 0.85 + 0.9) * 3.0;
  const spin = reduced ? 0.35 : -(t * 0.78);
  const wheelCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(cx, -506 + bob, -290);
  // 1. 皇家蓝云栈基台、雪象牙水磨小屋、蓝宝石人字屋脊与阁楼圆窗
  s.push().translate(0, -10.5, 0).scale(32.0, 4.4, 15.0);
  r.draw('softBox', '#182c68', { alpha: 0.90, roughness: 0.34, emissive: 0.32, depthWrite: false });
  s.pop();
  s.push().translate(-6.5, 2.2, 0).scale(16.5, 16.8, 12.6);
  r.draw('softBox', '#fffbf2', { alpha: 0.92, roughness: 0.24, emissive: 0.68, depthWrite: false });
  s.pop();
  s.push().translate(-6.5, 14.8, 0).scale(19.6, 8.8, 14.2);
  r.draw('gableRoof', '#213f8f', { alpha: 0.92, roughness: 0.28, emissive: 0.38, depthWrite: false });
  s.pop();
  s.push().translate(-6.5, 5.4, 6.6).scale(2.8, 2.8, 1.2);
  r.draw('lowSphere', wheelCol, { alpha: 0.94, emissive: fullDawn ? 0.96 : 0.84, depthWrite: false });
  s.pop();

  // 2. 右侧徐徐旋转的星澜大水轮（外圈轮辋、流金轴毂与三道交叉水桨辐条）
  s.push().translate(10.8, 1.4, 4.2).rotateZ(spin);
  s.push().scale(12.4, 12.4, 1.35);
  r.draw('thinTorus', wheelCol, { alpha: 0.90, emissive: fullDawn ? 0.94 : 0.82, depthWrite: false });
  s.pop();
  s.push().rotateX(Math.PI * 0.5).scale(2.4, 2.6, 2.4);
  r.draw('cylinder', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  for (let k = 0; k < 3; k++) {
    s.push().rotateZ((k * Math.PI) / 3).scale(23.6, 1.45, 1.3);
    r.draw('softBox', wheelCol, { alpha: 0.86, emissive: fullDawn ? 0.90 : 0.78, depthWrite: false });
    s.pop();
  }
  s.pop();

  // 3. 水轮底部扬起的两团星沫云浪
  for (const [fx, fy, fr] of [[6.2, -11.4, 4.4], [15.8, -11.8, 3.8]]) {
    s.push().translate(fx, fy, 4.8).scale(fr * 1.35, fr * 0.82, fr);
    r.draw('lowSphere', fullDawn ? '#fffbf2' : '#dbeeff', { alpha: 0.82, emissive: 0.86, depthWrite: false });
    s.pop();
  }
  s.pop();
}

/** 绘制远海天际唯一的“星鸣灯船航标浮坞”微缩奇观（v209.0.0 零重复全景单点地标，双灯觉醒后桅顶航灯与水纹由星蓝转为暖金）。 */
export function draw3DPanoramicCloudSeaLightshipBuoy(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const reduced = Boolean(v.reduced);
  const t = reduced ? 0 : finite(v.t, 0);
  const left = finite(v.left, 0);
  const width = Math.max(320, finite(v.width, 960));
  const cam = finite(v.camera, 0);
  const fullDawn = Number(v.seals) >= 2;

  const cx = left + width * 0.36 - (cam * 0.025) % 108;
  const bob = reduced ? 0 : Math.sin(t * 1.05 + 1.4) * 3.4;
  const roll = reduced ? 0.03 : Math.sin(t * 1.15) * 0.06;
  const beaconCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(cx, -514 + bob, -284);
  // 1. 船底星澜涟漪光圈
  s.push().translate(0, -6.4, 0).rotateX(Math.PI * 0.5).scale(22.5, 9.2, 1.1);
  r.draw('thinTorus', beaconCol, { alpha: 0.78, emissive: fullDawn ? 0.92 : 0.80, depthWrite: false });
  s.pop();

  // 2. 随波轻摇的雪象牙灯船船体、绯红水线腰带、皇家蓝驾驶舱与首尾双展风翼
  s.push().rotateZ(roll);
  s.push().scale(22.0, 6.2, 9.6);
  r.draw('boatHull', '#fffbf2', { alpha: 0.94, roughness: 0.24, emissive: 0.68, depthWrite: false });
  s.pop();
  s.push().translate(0, -0.8, 4.9).scale(16.8, 1.35, 0.8);
  r.draw('softBox', '#ff2e55', { alpha: 0.92, emissive: 0.78, depthWrite: false });
  s.pop();
  s.push().translate(-2.4, 4.8, 0).scale(11.4, 5.4, 7.2);
  r.draw('softBox', '#182c68', { alpha: 0.92, roughness: 0.30, emissive: 0.38, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 15.8, 3.2, 0.8).rotateZ(wSide * -0.24).scale(wSide * 4.4, 1.85, 0.9);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 中央航标灯桅、流金瞭望台圆环、星鸣航灯罩与破晓引航顶星
  s.push().translate(3.2, 13.5, 0).scale(1.35, 16.5, 1.35);
  r.draw('taperCyl', '#dbeeff', { alpha: 0.92, roughness: 0.22, emissive: 0.74, depthWrite: false });
  s.pop();
  s.push().translate(3.2, 20.8, 0).rotateX(Math.PI * 0.5).scale(3.6, 3.6, 0.65);
  r.draw('torus', '#ffd86b', { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(3.2, 22.8, 0).scale(2.8, 3.1, 2.8);
  r.draw('bellDome', beaconCol, { alpha: 0.95, emissive: fullDawn ? 0.98 : 0.88, depthWrite: false });
  s.pop();
  s.push().translate(3.2, 26.8, 0).scale(2.1);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.95, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
  s.pop();
}

/** 绘制远海天际唯一的“星璇浑天璇玑圆阙”里程碑奇观（v210.0.0 零重复全景单点地标，双灯觉醒后双层浑天仪环与日核由星蓝转为暖金）。 */
export function draw3DPanoramicHorizonCelestialOrreryRotunda(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const reduced = Boolean(v.reduced);
  const t = reduced ? 0 : finite(v.t, 0);
  const left = finite(v.left, 0);
  const width = Math.max(320, finite(v.width, 960));
  const cam = finite(v.camera, 0);
  const fullDawn = Number(v.seals) >= 2;

  const cx = left + width * 0.29 - (cam * 0.029) % 114;
  const bob = reduced ? 0 : Math.sin(t * 0.76 + 0.5) * 2.8;
  const spinA = reduced ? 0.42 : (t * 0.68);
  const spinB = reduced ? -0.36 : -(t * 0.86);
  const orreryCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(cx, -496 + bob, -318);
  // 1. 皇家蓝圆阙基座、流金环廊边缘、四根雪象牙柱廊与蓝宝石穹冠
  s.push().translate(0, -13.5, 0).scale(20.5, 5.2, 20.5);
  r.draw('cylinder', '#182c68', { alpha: 0.90, roughness: 0.32, emissive: 0.34, depthWrite: false });
  s.pop();
  s.push().translate(0, -10.6, 0).rotateX(Math.PI * 0.5).scale(21.2, 21.2, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.88, emissive: 0.84, depthWrite: false });
  s.pop();
  for (const px of [-13.5, -4.5, 4.5, 13.5]) {
    s.push().translate(px, -1.8, 7.2).scale(1.55, 16.4, 1.55);
    r.draw('cylinder', '#fffbf2', { alpha: 0.92, roughness: 0.24, emissive: 0.70, depthWrite: false });
    s.pop();
  }
  s.push().translate(0, 8.6, 0).scale(18.2, 7.6, 18.2);
  r.draw('bellDome', '#213f8f', { alpha: 0.88, roughness: 0.28, emissive: 0.40, depthWrite: false });
  s.pop();

  // 2. 穹顶上方交错逆转的双层浑天璇玑环、中心星核与双伴游星子
  s.push().translate(0, 22.8, 0);
  s.push().rotateX(0.52).rotateZ(spinA).scale(11.6, 11.6, 1.2);
  r.draw('thinTorus', orreryCol, { alpha: 0.90, emissive: fullDawn ? 0.96 : 0.84, depthWrite: false });
  s.pop();
  s.push().rotateY(-0.52).rotateZ(spinB).scale(9.2, 9.2, 1.15);
  r.draw('thinTorus', '#ffd86b', { alpha: 0.90, emissive: 0.92, depthWrite: false });
  s.pop();
  s.push().scale(3.4);
  r.draw('sphere', orreryCol, { alpha: 0.95, emissive: fullDawn ? 0.98 : 0.88, depthWrite: false });
  s.pop();
  for (const [mSide, mCol] of [[-1, '#fffbf2'], [1, '#ffd86b']]) {
    const ang = spinA + (mSide > 0 ? Math.PI : 0);
    s.push().translate(Math.cos(ang) * 11.2, Math.sin(ang) * 5.8, Math.sin(ang) * 4.2).scale(1.65);
    r.draw('lowSphere', mCol, { alpha: 0.94, emissive: 0.94, depthWrite: false });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 绘制远穹天际唯一的“发条星鹅信使滑翔翼”微缩奇观（v211.0.0 零重复全景单点地标，双灯觉醒后滑翔双翼与尾流由星蓝转为暖金）。 */
export function draw3DPanoramicSkywayClockworkSwanGlider(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const reduced = Boolean(v.reduced);
  const t = reduced ? 0 : finite(v.t, 0);
  const left = finite(v.left, 0);
  const width = Math.max(320, finite(v.width, 960));
  const cam = finite(v.camera, 0);
  const fullDawn = Number(v.seals) >= 2;

  const cx = left + width * 0.19 - (cam * 0.032) % 116;
  const bob = reduced ? 0 : Math.sin(t * 1.12 + 0.8) * 4.6;
  const bank = reduced ? -0.05 : (-0.05 + Math.sin(t * 1.35) * 0.06);
  const wingFlap = reduced ? 0.14 : (0.14 + Math.sin(t * 1.9) * 0.08);
  const swanCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(cx, -258 + bob, -334).rotateZ(bank);
  // 1. 雪象牙天鹅流线机身、皇家蓝星邮鞍座、弯颈弧首与额前引航金星
  s.push().scale(16.5, 4.6, 6.2);
  r.draw('boatHull', '#fffbf2', { alpha: 0.94, roughness: 0.22, emissive: 0.72, depthWrite: false });
  s.pop();
  s.push().translate(-1.2, 2.8, 0).scale(7.4, 2.8, 5.2);
  r.draw('softBox', '#182c68', { alpha: 0.92, roughness: 0.28, emissive: 0.38, depthWrite: false });
  s.pop();
  s.push().translate(10.6, 5.2, 0).rotateZ(0.42).scale(4.6, 4.6, 1.3);
  r.draw('crescent3d', '#fffbf2', { alpha: 0.94, emissive: 0.82, depthWrite: false });
  s.pop();
  s.push().translate(13.8, 8.2, 0).scale(1.65);
  r.draw('star3d', '#ffd86b', { alpha: 0.95, emissive: 0.96, depthWrite: false });
  s.pop();

  // 2. 背脊旋转黄金发条齿轮与左右双展宽幅星翎滑翔翼
  s.push().translate(-2.2, 5.8, 0).rotateZ(reduced ? 0.3 : t * 1.6).scale(3.4, 3.4, 0.95);
  r.draw('gear3d', '#ffd86b', { alpha: 0.94, emissive: 0.92, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(-0.6, 3.4, wSide * 5.8).rotateX(wSide * wingFlap).scale(9.6, 1.4, wSide * 11.8);
    r.draw('wing', swanCol, { alpha: 0.90, emissive: fullDawn ? 0.96 : 0.84, depthWrite: false });
    s.pop();
  }

  // 3. 机尾三缕渐隐星风滑流珠
  for (let m = 0; m < 3; m++) {
    const drift = reduced ? 0 : Math.sin(t * 2.6 - m * 0.9) * 1.4;
    s.push().translate(-14.5 - m * 6.2, -0.4 + drift, 0).scale(1.85 - m * 0.32);
    r.draw('lowSphere', m === 0 ? swanCol : '#dbeeff', { alpha: 0.84 - m * 0.14, emissive: 0.90, depthWrite: false });
    s.pop();
  }
  s.pop();
}

/** 绘制远海天际唯一的“星音八音琉璃晶亭”微缩奇观（v212.0.0 零重复全景单点地标，双灯觉醒后穹顶与舞伶双翼由星蓝转为暖金）。 */
export function draw3DPanoramicCloudSeaMusicboxGazebo(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const reduced = Boolean(v.reduced);
  const t = reduced ? 0 : finite(v.t, 0);
  const left = finite(v.left, 0);
  const width = Math.max(320, finite(v.width, 960));
  const cam = finite(v.camera, 0);
  const fullDawn = Number(v.seals) >= 2;

  const cx = left + width * 0.78 - (cam * 0.028) % 112;
  const bob = reduced ? 0 : Math.sin(t * 0.82 + 1.1) * 2.6;
  const twirl = reduced ? 0.45 : (t * 1.15);
  const cupolaCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(cx, -502 + bob, -298);
  // 1. 皇家蓝八音台座、流金音轨护栏圈与四根雪象牙亭柱
  s.push().translate(0, -12.5, 0).scale(17.5, 4.8, 17.5);
  r.draw('cylinder', '#182c68', { alpha: 0.90, roughness: 0.32, emissive: 0.34, depthWrite: false });
  s.pop();
  s.push().translate(0, -9.8, 0).rotateX(Math.PI * 0.5).scale(18.2, 18.2, 0.78);
  r.draw('torus', '#ffd86b', { alpha: 0.90, emissive: 0.86, depthWrite: false });
  s.pop();
  for (const px of [-11.4, -3.8, 3.8, 11.4]) {
    s.push().translate(px, -1.6, 5.8).scale(1.35, 15.6, 1.35);
    r.draw('cylinder', '#fffbf2', { alpha: 0.92, roughness: 0.22, emissive: 0.72, depthWrite: false });
    s.pop();
  }

  // 2. 亭心旋转的微缩星光八音盒舞伶与双翼
  s.push().translate(0, -4.2, 1.2).rotateY(twirl);
  s.push().scale(2.4, 7.6, 2.4);
  r.draw('taperCyl', '#fffbf2', { alpha: 0.94, emissive: 0.84, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 3.2, 1.4, 0).rotateZ(wSide * -0.24).scale(wSide * 2.8, 1.35, 0.75);
    r.draw('wing', cupolaCol, { alpha: 0.90, emissive: fullDawn ? 0.96 : 0.84, depthWrite: false });
    s.pop();
  }
  s.pop();

  // 3. 琉璃八音穹顶、顶旋发条金环与亭尖引航星
  s.push().translate(0, 8.2, 0).scale(15.6, 7.8, 15.6);
  r.draw('bellDome', cupolaCol, { alpha: 0.86, roughness: 0.20, emissive: fullDawn ? 0.92 : 0.78, depthWrite: false });
  s.pop();
  s.push().translate(0, 17.2, 0).rotateZ(twirl).scale(3.4, 2.2, 0.65);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 20.6, 0).scale(1.95);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.95, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/** 绘制远海天际唯一的“星门潮音双柱钟牌楼”微缩奇观（v213.0.0 零重复全景单点地标，双灯觉醒后牌楼飞翼与潮音大钟由星蓝转为暖金）。 */
export function draw3DPanoramicCloudSeaTideBellArchway(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const reduced = Boolean(v.reduced);
  const t = reduced ? 0 : finite(v.t, 0);
  const left = finite(v.left, 0);
  const width = Math.max(320, finite(v.width, 960));
  const cam = finite(v.camera, 0);
  const fullDawn = Number(v.seals) >= 2;

  const cx = left + width * 0.91 - (cam * 0.026) % 108;
  const bob = reduced ? 0 : Math.sin(t * 0.88 + 0.4) * 2.5;
  const bellSway = reduced ? 0.04 : Math.sin(t * 1.45) * 0.11;
  const archCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(cx, -508 + bob, -286);
  // 1. 左右皇家蓝防波石墩与双根雪象牙海门高柱
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 11.5, -13.5, 0).scale(7.6, 4.4, 8.2);
    r.draw('softBox', '#182c68', { alpha: 0.92, roughness: 0.32, emissive: 0.34, depthWrite: false });
    s.pop();
    s.push().translate(pSide * 11.5, 0.5, 0).scale(1.85, 24.5, 1.85);
    r.draw('cylinder', '#fffbf2', { alpha: 0.94, roughness: 0.22, emissive: 0.72, depthWrite: false });
    s.pop();
  }

  // 2. 蓝宝石横梁牌额、左右翘檐飞翼、额心流金星环与破晓顶星
  s.push().translate(0, 13.8, 0).scale(30.5, 3.6, 5.4);
  r.draw('softBox', '#213f8f', { alpha: 0.92, roughness: 0.28, emissive: 0.40, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 18.2, 15.6, 0.4).rotateZ(wSide * -0.26).scale(wSide * 4.8, 2.1, 1.1);
    r.draw('wing', archCol, { alpha: 0.90, emissive: fullDawn ? 0.96 : 0.84, depthWrite: false });
    s.pop();
  }
  s.push().translate(0, 17.6, 0.8).scale(3.2, 3.2, 0.65);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 21.4, 0.8).scale(2.05);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.95, emissive: 0.96, depthWrite: false });
  s.pop();

  // 3. 牌楼横梁下方随海风轻摆的潮音大钟与金铃舌
  s.push().translate(0, 11.6, 0.8).rotateZ(bellSway);
  s.push().translate(0, -3.4, 0).scale(3.4, 4.0, 3.4);
  r.draw('bellDome', archCol, { alpha: 0.94, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, -6.2, 0).scale(1.15);
  r.draw('lowSphere', '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
  s.pop();
}

/** 绘制远海天际唯一的“星驿三重飞檐望云阁”微缩奇观（v214.0.0 零重复全景单点地标，双灯觉醒后阁窗与飞檐双翼由星蓝转为暖金）。 */
export function draw3DPanoramicCloudSeaPosthousePagoda(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const reduced = Boolean(v.reduced);
  const t = reduced ? 0 : finite(v.t, 0);
  const left = finite(v.left, 0);
  const width = Math.max(320, finite(v.width, 960));
  const cam = finite(v.camera, 0);
  const fullDawn = Number(v.seals) >= 2;

  const cx = left + width * 0.56 - (cam * 0.028) % 112;
  const bob = reduced ? 0 : Math.sin(t * 0.80 + 1.6) * 2.7;
  const pagodaCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(cx, -504 + bob, -304);
  // 1. 皇家蓝云阶台基与两层雪象牙星驿楼阁阁身
  s.push().translate(0, -14.2, 0).scale(24.5, 4.6, 16.5);
  r.draw('softBox', '#182c68', { alpha: 0.92, roughness: 0.32, emissive: 0.34, depthWrite: false });
  s.pop();
  s.push().translate(0, -5.8, 0).scale(17.2, 11.2, 12.4);
  r.draw('softBox', '#fffbf2', { alpha: 0.94, roughness: 0.22, emissive: 0.70, depthWrite: false });
  s.pop();
  s.push().translate(0, 6.4, 0).scale(12.8, 9.8, 9.6);
  r.draw('softBox', '#fffbf2', { alpha: 0.94, roughness: 0.22, emissive: 0.72, depthWrite: false });
  s.pop();

  // 2. 三重蓝宝石翘檐层顶、中层飞檐信使双翼与上层观云圆窗
  for (const [ry, rw, rh, rd, rCol] of [[0.6, 22.8, 5.8, 15.2, '#213f8f'], [11.6, 17.8, 5.4, 12.2, '#284cb2'], [19.4, 12.6, 5.0, 9.2, '#213f8f']]) {
    s.push().translate(0, ry, 0).scale(rw, rh, rd);
    r.draw('gableRoof', rCol, { alpha: 0.92, roughness: 0.26, emissive: 0.40, depthWrite: false });
    s.pop();
  }
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 11.4, 12.4, 1.2).rotateZ(wSide * -0.26).scale(wSide * 4.2, 1.85, 0.95);
    r.draw('wing', pagodaCol, { alpha: 0.90, emissive: fullDawn ? 0.96 : 0.84, depthWrite: false });
    s.pop();
  }
  s.push().translate(0, 6.6, 5.1).scale(2.35, 2.35, 1.0);
  r.draw('lowSphere', pagodaCol, { alpha: 0.95, emissive: fullDawn ? 0.98 : 0.86, depthWrite: false });
  s.pop();

  // 3. 阁顶流金刹杆与破晓引航顶星
  s.push().translate(0, 24.4, 0).scale(0.95, 5.8, 0.95);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 28.2, 0).scale(2.0);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.95, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/** 绘制远穹天际唯一一艘双桅星帆飞天邮船（雪象牙船体、皇家蓝艉楼、双桅双弯月星帆、双翼云桨与金星桅顶长幡）。 */
export function draw3DPanoramicSkywayStarlightSailingGalleon(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const left = Number.isFinite(v.left) ? v.left : 0;
  const width = Number.isFinite(v.width) && v.width > 0 ? v.width : 1280;
  const cam = Number.isFinite(v.cam) ? v.cam : left;
  const t = Number.isFinite(v.t) ? v.t : 0;
  const reduced = Boolean(v.reduced);
  const seals = Number.isFinite(v.seals) ? v.seals : 0;
  const fullDawn = seals >= 2;
  const sailCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const bob = reduced ? 0 : Math.sin(t * 0.68 + 1.15) * 3.8;
  const roll = reduced ? 0.03 : Math.sin(t * 0.56 + 0.5) * 0.045;
  const oarBeat = reduced ? 0 : Math.sin(t * 1.45) * 0.10;
  const cx = left + width * 0.43 - ((cam * 0.030) % 116);
  const cy = -234 + bob;

  s.push().translate(cx, cy, -342).rotateZ(roll);
  // 1. 雪象牙飞天邮船主船体、皇家蓝艉楼邮舱与船首引航金星
  s.push().scale(22.4, 5.8, 7.6);
  r.draw('boatHull', '#fffbf2', { alpha: 0.92, emissive: 0.78, depthWrite: false });
  s.pop();
  s.push().translate(-11.8, 4.6, 0).scale(7.2, 4.2, 5.4);
  r.draw('softBox', '#182c68', { alpha: 0.90, emissive: 0.44, depthWrite: false });
  s.pop();
  s.push().translate(23.8, 3.6, 0).scale(2.15);
  r.draw('star3d', '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();

  // 2. 前后双桅杆与鼓风双弯月星帆
  for (const [mx, mh] of [[-5.2, 16.4], [7.2, 19.6]]) {
    s.push().translate(mx, 10.6, 0).scale(0.82, mh * 0.5, 0.82);
    r.draw('cylinder', '#dbeeff', { alpha: 0.90, emissive: 0.80, depthWrite: false });
    s.pop();
  }
  for (const [sx, sy, sc] of [[-4.0, 12.2, 7.4], [8.6, 14.0, 8.8]]) {
    s.push().translate(sx, sy, 0.8).rotateZ(-0.18).scale(sc, sc * 1.12, 1.45);
    r.draw('crescent3d', sailCol, { alpha: 0.90, emissive: fullDawn ? 0.96 : 0.84, depthWrite: false });
    s.pop();
  }

  // 3. 船舷双翼云桨与主桅顶破晓流金邮幡
  for (const oSide of [-1, 1]) {
    s.push().translate(1.4, 1.8, oSide * 6.4).rotateX(oSide * (0.38 + oarBeat)).rotateZ(-0.22).scale(6.8, 2.2, 1.05);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }
  s.push().translate(3.4, 21.8, 0).rotateZ(0.24).scale(5.4, 1.4, 0.9);
  r.draw('twistedRibbon', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.92, emissive: 0.94, depthWrite: false });
  s.pop();
  s.pop();
}

/** 绘制远海云端唯一一座三拱浮虹星渠水栈（雪象牙天渠冠梁、四根皇家蓝凹槽桥墩、三道星辉/流金浮虹拱券、双侧云沫雪翼与中拱破晓顶星）。 */
export function draw3DPanoramicCloudSeaTripleArchAqueduct(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const left = Number.isFinite(v.left) ? v.left : 0;
  const width = Number.isFinite(v.width) && v.width > 0 ? v.width : 1280;
  const cam = Number.isFinite(v.cam) ? v.cam : left;
  const t = Number.isFinite(v.t) ? v.t : 0;
  const reduced = Boolean(v.reduced);
  const seals = Number.isFinite(v.seals) ? v.seals : 0;
  const fullDawn = seals >= 2;
  const archCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const bob = reduced ? 0 : Math.sin(t * 0.62 + 2.05) * 2.5;
  const cx = left + width * 0.22 - ((cam * 0.044) % 136);
  const cy = 24 + bob;

  s.push().translate(cx, cy, -312);
  // 1. 雪象牙天渠顶梁与四座皇家蓝凹槽水栈墩柱
  s.push().translate(0, 14.2, 0).scale(56.0, 3.2, 7.6);
  r.draw('softBox', '#fffbf2', { alpha: 0.92, emissive: 0.78, depthWrite: false });
  s.pop();
  for (const px of [-24, -8, 8, 24]) {
    s.push().translate(px, 4.6, 0).scale(2.15, 7.6, 2.15);
    r.draw('flutedPillar', '#182c68', { alpha: 0.90, emissive: 0.44, depthWrite: false });
    s.pop();
  }

  // 2. 三道浮虹星水拱券、两侧飞沫雪翼与中拱引航顶星
  for (const ax of [-16, 0, 16]) {
    s.push().translate(ax, 8.8, 0.8).scale(7.6, 5.4, 2.2);
    r.draw('arch', archCol, { alpha: 0.90, emissive: fullDawn ? 0.96 : 0.84, depthWrite: false });
    s.pop();
  }
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 30.8, 13.8, 1.0).rotateZ(wSide * -0.24).scale(wSide * 5.2, 2.0, 0.95);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }
  s.push().translate(0, 18.8, 0.6).scale(2.25);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.95, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/** 绘制远穹天际唯一一座双环折镜悬灯台（雪象牙反光穹托、皇家蓝中枢镜匣、双交错星轨常平环、星光折镜圆盘、双侧导光雪翼与金刹引航顶星）。 */
export function draw3DPanoramicSkywayTwinRingMirrorBeacon(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const left = Number.isFinite(v.left) ? v.left : 0;
  const width = Number.isFinite(v.width) && v.width > 0 ? v.width : 1280;
  const cam = Number.isFinite(v.cam) ? v.cam : left;
  const t = Number.isFinite(v.t) ? v.t : 0;
  const reduced = Boolean(v.reduced);
  const seals = Number.isFinite(v.seals) ? v.seals : 0;
  const fullDawn = seals >= 2;
  const ringCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const bob = reduced ? 0 : Math.sin(t * 0.66 + 0.9) * 3.4;
  const spin = reduced ? 0.28 : t * 0.42;
  const cx = left + width * 0.68 - ((cam * 0.034) % 124);
  const cy = -246 + bob;

  s.push().translate(cx, cy, -328);
  // 1. 雪象牙下承反光穹座与皇家蓝折镜中枢镜匣
  s.push().translate(0, -6.4, 0).rotateX(Math.PI).scale(7.2, 4.4, 7.2);
  r.draw('bellDome', '#fffbf2', { alpha: 0.90, emissive: 0.78, depthWrite: false });
  s.pop();
  s.push().scale(5.4, 5.4, 4.2);
  r.draw('softBox', '#182c68', { alpha: 0.90, emissive: 0.44, depthWrite: false });
  s.pop();

  // 2. 双交错星轨常平环、星冰折镜圆盘与双侧导光雪翼
  for (const tilt of [-0.52, 0.52]) {
    s.push().rotateX(0.36).rotateY(tilt + spin * (tilt > 0 ? 1 : -1)).scale(11.6, 11.6, 1.15);
    r.draw('torus', ringCol, { alpha: 0.90, emissive: fullDawn ? 0.96 : 0.84, depthWrite: false });
    s.pop();
  }
  s.push().rotateZ(spin * 0.6).scale(4.6, 4.6, 0.95);
  r.draw('ringedDisc', '#dbeeff', { alpha: 0.92, emissive: 0.90, doubleSided: true, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.2, 0.8, 0.8).rotateZ(wSide * -0.22).scale(wSide * 5.0, 2.0, 0.95);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 上承流金刹杆与破晓引航顶星
  s.push().translate(0, 13.4, 0).scale(0.86, 4.8, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 17.0, 0).scale(2.05);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/** 绘制远海云端唯一一座星澜琉璃温室望海亭（雪象牙八角石基、皇家蓝回廊圆鼓、星辉/流金琉璃穹顶、双交错经线拱肋、双翼飞檐与金刹顶星）。 */
export function draw3DPanoramicCloudSeaGlassConservatoryBelvedere(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const left = Number.isFinite(v.left) ? v.left : 0;
  const width = Number.isFinite(v.width) && v.width > 0 ? v.width : 1280;
  const cam = Number.isFinite(v.cam) ? v.cam : left;
  const t = Number.isFinite(v.t) ? v.t : 0;
  const reduced = Boolean(v.reduced);
  const seals = Number.isFinite(v.seals) ? v.seals : 0;
  const fullDawn = seals >= 2;
  const domeCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const bob = reduced ? 0 : Math.sin(t * 0.64 + 1.45) * 2.6;
  const cx = left + width * 0.86 - ((cam * 0.041) % 132);
  const cy = 20 + bob;

  s.push().translate(cx, cy, -296);
  // 1. 雪象牙温室台基与皇家蓝回廊鼓座
  s.push().scale(14.6, 2.8, 14.6);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.78, depthWrite: false });
  s.pop();
  s.push().translate(0, 5.8, 0).scale(11.4, 4.6, 11.4);
  r.draw('cylinder', '#182c68', { alpha: 0.90, emissive: 0.44, depthWrite: false });
  s.pop();

  // 2. 琉璃花房穹顶、双交错星冰窗肋与双侧飞檐雪翼
  s.push().translate(0, 10.2, 0).scale(11.8, 9.4, 11.8);
  r.draw('bellDome', domeCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.84, depthWrite: false });
  s.pop();
  for (const ry of [-0.55, 0.55]) {
    s.push().translate(0, 11.4, 0).rotateY(ry).scale(11.9, 8.6, 1.05);
    r.draw('torus', '#dbeeff', { alpha: 0.86, emissive: 0.86, depthWrite: false });
    s.pop();
  }
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.8, 9.8, 0.8).rotateZ(wSide * -0.24).scale(wSide * 4.8, 1.95, 0.95);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 穹顶流金刹杆与破晓引航顶星
  s.push().translate(0, 21.6, 0).scale(0.84, 4.6, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 25.0, 0).scale(1.98);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/** 绘制远穹唯一编钟浮空乐舫（非重复远景高空音乐地标，含雪象牙船身、皇家蓝钟梁双柱、三枚编钟、双雪翼与引航顶星）。 */
export function draw3DPanoramicSkywayCarillonChimeBarge(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const left = finite(v.left, 0);
  const width = Math.max(320, finite(v.width, 960));
  const cam = finite(v.cameraX, left);
  const t = v.reduced ? 0 : finite(v.time);
  const fullDawn = Number(v.chapterIndex) === 5 && v.mode !== 'festival';
  const cx = left + width * 0.54 - ((cam * 0.032) % 120);
  const bob = v.reduced ? 0 : Math.sin(t * 0.66 + 1.1) * 2.2;
  const cy = -252 + bob;
  const bellCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const sway = v.reduced ? 0 : Math.sin(t * 1.45) * 0.07;

  s.push().translate(cx, cy, -338);
  // 1. 雪象牙浮空乐舫船体与皇家蓝编钟横梁双立柱
  s.push().scale(16.4, 3.8, 6.2);
  r.draw('boatHull', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 12.6, 0).scale(13.8, 1.6, 2.2);
  r.draw('softBox', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.8, 6.8, 0).scale(1.15, 6.2, 1.15);
    r.draw('cylinder', '#183278', { alpha: 0.90, emissive: 0.48, depthWrite: false });
    s.pop();
  }

  // 2. 三枚悬垂星辉编钟与船舷双侧雪羽共鸣翼
  for (const bx of [-5.2, 0, 5.2]) {
    s.push().translate(bx, 9.4, 0.6).rotateZ(sway).scale(2.15, 2.45, 2.15);
    r.draw('bellDome', bellCol, { alpha: 0.90, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
    s.pop();
  }
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 15.6, 3.6, 0.8).rotateZ(wSide * -0.22).scale(wSide * 4.9, 1.95, 0.95);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 钟架顶端破晓引航金星
  s.push().translate(0, 16.4, 0.4).scale(2.05);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/** 绘制远海唯一两百二十里程碑日晷星柱回廊（非重复远景云海地标，含雪象牙晷盘台基、皇家蓝星度内盘、四根回廊星柱、流金/星蓝横楣环、晷针尖塔、双雪翼与顶星）。 */
export function draw3DPanoramicCloudSeaSundialColonnade(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const left = finite(v.left, 0);
  const width = Math.max(320, finite(v.width, 960));
  const cam = finite(v.cam ?? v.cameraX, left);
  const t = v.reduced ? 0 : finite(v.t ?? v.time);
  const seals = Number(v.seals ?? v.litCount ?? 0) || 0;
  const fullDawn = seals >= 2 || (Number(v.chapterIndex) === 5 && v.mode !== 'festival');
  const cx = left + width * 0.64 - ((cam * 0.045) % 108);
  const bob = v.reduced ? 0 : Math.sin(t * 0.58 + 1.6) * 1.8;
  const cy = 22 + bob;
  const ringCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(cx, cy, -304);
  // 1. 雪象牙日晷圆坛台基与皇家蓝星度内盘
  s.push().scale(15.4, 2.6, 15.4);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.78, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.2, 0).scale(11.8, 1.4, 11.8);
  r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
  s.pop();

  // 2. 四根皇家蓝回廊星柱与流金/星蓝拱楣冠环
  for (const ca of [-1.08, -0.36, 0.36, 1.08]) {
    const px = Math.sin(ca) * 10.6;
    const pz = -Math.cos(ca) * 7.2;
    s.push().translate(px, 9.6, pz).scale(1.15, 6.4, 1.15);
    r.draw('cylinder', '#183278', { alpha: 0.90, emissive: 0.48, depthWrite: false });
    s.pop();
  }
  s.push().translate(0, 16.0, 0).rotateX(Math.PI * 0.5).scale(11.2, 8.2, 0.95);
  r.draw('torus', ringCol, { alpha: 0.90, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();

  // 3. 中央斜指流金晷针尖塔、双侧雪象牙海风翼与破晓引航顶星
  s.push().translate(0, 11.4, 0.8).rotateX(-0.22).scale(1.45, 8.6, 1.45);
  r.draw('crystalSpire', '#ffd86b', { alpha: 0.94, emissive: 0.92, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 15.2, 9.2, 0.6).rotateZ(wSide * -0.24).scale(wSide * 4.8, 1.9, 0.95);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }
  s.push().translate(0, 21.8, 0.4).scale(2.06);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/** 绘制远穹唯一天琴星弦浮空廊桥（非重复远景高空音乐星桥，含雪象牙单拱桥基、双皇家蓝琴柱、流金/星蓝上共鸣弧梁、三根星辉琴弦、双桥头雪翼与顶星）。 */
export function draw3DPanoramicSkywayCelestialHarpBridge(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const left = finite(v.left, 0);
  const width = Math.max(320, finite(v.width, 960));
  const cam = finite(v.cam ?? v.cameraX, left);
  const t = v.reduced ? 0 : finite(v.t ?? v.time);
  const seals = Number(v.seals ?? v.litCount ?? 0) || 0;
  const fullDawn = seals >= 2 || (Number(v.chapterIndex) === 5 && v.mode !== 'festival');
  const cx = left + width * 0.31 - ((cam * 0.028) % 116);
  const bob = v.reduced ? 0 : Math.sin(t * 0.62 + 0.7) * 2.0;
  const cy = -238 + bob;
  const crownCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(cx, cy, -334);
  // 1. 雪象牙单拱星桥底拱与双皇家蓝天琴桥柱
  s.push().scale(15.2, 5.4, 3.8);
  r.draw('arch', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 11.4, 8.2, 0).scale(1.2, 7.6, 1.2);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 流金/星蓝上共鸣曲梁、三根星冰竖琴弦与双侧桥头雪翼
  s.push().translate(0, 14.8, 0).scale(11.8, 3.2, 0.95);
  r.draw('torus', crownCol, { alpha: 0.90, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  for (const sx of [-4.6, 0, 4.6]) {
    s.push().translate(sx, 9.4, 0.2).scale(0.38, 5.4, 0.38);
    r.draw('cylinder', fullDawn ? '#ffd86b' : '#dbeeff', { alpha: 0.88, emissive: 0.90, depthWrite: false });
    s.pop();
  }
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 15.4, 5.8, 0.6).rotateZ(wSide * -0.24).scale(wSide * 4.8, 1.95, 0.95);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 琴拱之巅破晓引航金星
  s.push().translate(0, 19.6, 0.4).scale(2.02);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/** 绘制远海唯一双塔星澜引航灯港门（非重复远景云海地标，含雪象牙防波堤座、双皇家蓝灯塔、双流金/星蓝灯穹、跨海星冰拱廊、双雪翼与引航顶星）。 */
export function draw3DPanoramicCloudSeaTwinLighthouseHarborGate(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const left = finite(v.left, 0);
  const width = Math.max(320, finite(v.width, 960));
  const cam = finite(v.cam ?? v.cameraX, left);
  const t = v.reduced ? 0 : finite(v.t ?? v.time);
  const seals = Number(v.seals ?? v.litCount ?? 0) || 0;
  const fullDawn = seals >= 2 || (Number(v.chapterIndex) === 5 && v.mode !== 'festival');
  const cx = left + width * 0.14 - ((cam * 0.041) % 112);
  const bob = v.reduced ? 0 : Math.sin(t * 0.56 + 2.2) * 1.8;
  const cy = 21 + bob;
  const domeCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(cx, cy, -308);
  // 1. 雪象牙防波堤码头台座与双皇家蓝收分引航灯塔
  s.push().scale(16.6, 2.4, 8.6);
  r.draw('softBox', '#fffbf2', { alpha: 0.92, emissive: 0.78, depthWrite: false });
  s.pop();
  for (const tSide of [-1, 1]) {
    s.push().translate(tSide * 9.6, 8.6, 0).scale(2.4, 7.6, 2.4);
    r.draw('taperCyl', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
    s.push().translate(tSide * 9.6, 16.4, 0).scale(2.8, 2.6, 2.8);
    r.draw('bellDome', domeCol, { alpha: 0.90, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
    s.pop();
  }

  // 2. 跨港星冰连拱廊桥、双侧外展海港雪翼与中央引航顶星
  s.push().translate(0, 11.2, 0).scale(9.4, 4.6, 2.2);
  r.draw('arch', '#dbeeff', { alpha: 0.88, emissive: 0.86, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 15.2, 11.4, 0.6).rotateZ(wSide * -0.24).scale(wSide * 4.6, 1.88, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }
  s.push().translate(0, 19.2, 0.4).scale(2.04);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/** 绘制远穹唯一星钟傅科摆观星悬阁（非重复远景高空天文地标，含雪象牙观星悬台、皇家蓝圆鼓阁、流金/星蓝开缝天穹、赤道星环、悬垂傅科金摆杆与摆锤、双雪翼及顶星）。 */
export function draw3DPanoramicSkywayObservatoryPendulumTower(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const left = finite(v.left, 0);
  const width = Math.max(320, finite(v.width, 960));
  const cam = finite(v.cam ?? v.cameraX, left);
  const t = v.reduced ? 0 : finite(v.t ?? v.time);
  const seals = Number(v.seals ?? v.litCount ?? 0) || 0;
  const fullDawn = seals >= 2 || (Number(v.chapterIndex) === 5 && v.mode !== 'festival');
  const cx = left + width * 0.79 - ((cam * 0.030) % 118);
  const bob = v.reduced ? 0 : Math.sin(t * 0.64 + 1.3) * 2.1;
  const cy = -244 + bob;
  const domeCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const swing = v.reduced ? 0 : Math.sin(t * 1.18) * 0.14;

  s.push().translate(cx, cy, -336);
  // 1. 雪象牙观星悬台、皇家蓝圆鼓阁与流金/星蓝观星穹顶
  s.push().scale(13.8, 2.2, 13.8);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 5.2, 0).scale(9.8, 4.2, 9.8);
  r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.2, 0).scale(10.2, 8.2, 10.2);
  r.draw('bellDome', domeCol, { alpha: 0.90, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();

  // 2. 斜交星冰赤道环、台底悬垂傅科摆杆与摆锤及双侧稳姿雪翼
  s.push().translate(0, 9.6, 0).rotateX(0.92).rotateY(0.36).scale(13.2, 13.2, 0.92);
  r.draw('torus', '#dbeeff', { alpha: 0.86, emissive: 0.86, depthWrite: false });
  s.pop();
  s.push().rotateZ(swing);
  s.push().translate(0, -6.2, 0).scale(0.52, 5.6, 0.52);
  r.draw('cylinder', '#ffd86b', { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, -12.4, 0).scale(2.45, 2.45, 2.45);
  r.draw('sphere', domeCol, { alpha: 0.94, emissive: fullDawn ? 0.96 : 0.88, depthWrite: false });
  s.pop();
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.6, 4.8, 0.6).rotateZ(wSide * -0.24).scale(wSide * 4.8, 1.92, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 穹顶破晓引航金星
  s.push().translate(0, 19.4, 0.4).scale(2.02);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/** 绘制远海唯一星澜风铃八音圆亭（非重复远景云海地标，含雪象牙圆亭台基、三根皇家蓝廊柱、流金/星蓝八音亭盖、星冰檐口风铃环、双悬垂金铃、双雪翼与顶星）。 */
export function draw3DPanoramicCloudSeaCelestialWindchimeRotunda(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const left = finite(v.left, 0);
  const width = Math.max(320, finite(v.width, 960));
  const cam = finite(v.cam ?? v.cameraX, left);
  const t = v.reduced ? 0 : finite(v.t ?? v.time);
  const seals = Number(v.seals ?? v.litCount ?? 0) || 0;
  const fullDawn = seals >= 2 || (Number(v.chapterIndex) === 5 && v.mode !== 'festival');
  const cx = left + width * 0.48 - ((cam * 0.043) % 114);
  const bob = v.reduced ? 0 : Math.sin(t * 0.59 + 0.9) * 1.8;
  const cy = 23 + bob;
  const domeCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const chimeSway = v.reduced ? 0 : Math.sin(t * 1.55) * 0.09;

  s.push().translate(cx, cy, -302);
  // 1. 雪象牙圆亭台基与三根皇家蓝亭柱
  s.push().scale(14.2, 2.4, 14.2);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.78, depthWrite: false });
  s.pop();
  for (const ca of [-0.96, 0, 0.96]) {
    const px = Math.sin(ca) * 9.2;
    const pz = -Math.cos(ca) * 6.4;
    s.push().translate(px, 8.2, pz).scale(1.12, 5.8, 1.12);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 流金/星蓝八音圆穹、星冰檐口风铃圈、双悬垂金风铃与双飞檐雪翼
  s.push().translate(0, 14.0, 0).scale(11.4, 6.8, 11.4);
  r.draw('bellDome', domeCol, { alpha: 0.90, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 13.8, 0).rotateX(Math.PI * 0.5).scale(11.8, 8.6, 0.92);
  r.draw('torus', '#dbeeff', { alpha: 0.88, emissive: 0.88, depthWrite: false });
  s.pop();
  for (const bSide of [-1, 1]) {
    s.push().translate(bSide * 10.6, 11.2, 0.8).rotateZ(bSide * chimeSway).scale(1.85, 2.05, 1.85);
    r.draw('bellDome', '#ffd86b', { alpha: 0.92, emissive: 0.92, depthWrite: false });
    s.pop();
  }
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.4, 13.4, 0.6).rotateZ(wSide * -0.24).scale(wSide * 4.6, 1.88, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 亭尖破晓引航顶星
  s.push().translate(0, 22.2, 0.4).scale(2.04);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/** 绘制远穹唯一两百廿五里程碑星盘飞艇邮航舰（非重复远景高空邮航地标，含雪象牙流线飞艇气囊、双流金/星蓝赤道星盘箍、皇家蓝悬吊邮舱与双吊杆、双雪翼、尾推进齿轮及船首引航星）。 */
export function draw3DPanoramicSkywayAstrolabePostalAirship(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const left = finite(v.left, 0);
  const width = Math.max(320, finite(v.width, 960));
  const cam = finite(v.cam ?? v.cameraX, left);
  const t = v.reduced ? 0 : finite(v.t ?? v.time);
  const seals = Number(v.seals ?? v.litCount ?? 0) || 0;
  const fullDawn = seals >= 2 || (Number(v.chapterIndex) === 5 && v.mode !== 'festival');
  const cx = left + width * 0.19 - ((cam * 0.029) % 122);
  const bob = v.reduced ? 0 : Math.sin(t * 0.65 + 0.5) * 2.2;
  const cy = -248 + bob;
  const bandCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const spin = v.reduced ? 0.3 : t * 2.4;

  s.push().translate(cx, cy, -340);
  // 1. 雪象牙流线型飞艇主气囊与双道星盘赤道箍环
  s.push().scale(16.8, 6.2, 6.8);
  r.draw('sphere', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  for (const bx of [-4.8, 4.8]) {
    s.push().translate(bx, 0, 0).rotateY(Math.PI * 0.5).scale(6.2, 5.8, 0.82);
    r.draw('torus', bandCol, { alpha: 0.90, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
    s.pop();
  }

  // 2. 皇家蓝悬吊星邮吊舱、双挂缆立柱与艇身双侧雪羽航翼
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 4.6, -5.8, 0).scale(0.68, 2.8, 0.68);
    r.draw('cylinder', '#183278', { alpha: 0.90, emissive: 0.48, depthWrite: false });
    s.pop();
  }
  s.push().translate(0, -8.8, 0).scale(10.6, 2.8, 4.4);
  r.draw('boatHull', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.8, 2.4, 1.2).rotateZ(wSide * -0.22).scale(wSide * 4.8, 1.94, 0.95);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 艇尾流金推进星轮与艇首破晓引航金星
  s.push().translate(-17.8, 0, 0).rotateY(Math.PI * 0.5).rotateZ(spin).scale(2.8, 2.8, 0.72);
  r.draw('gear3d', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(18.6, 0.4, 0.4).scale(2.04);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/** 绘制远海唯一星澜贝壳露天音乐台（非重复远景云海艺术地标，含雪象牙半月乐池台基、皇家蓝合唱阶台、流金/星蓝贝壳回音穹罩、双重星光台口拱肋、双灯柱、双雪翼与顶星）。 */
export function draw3DPanoramicCloudSeaStarlightAmphitheaterShell(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const left = finite(v.left, 0);
  const width = Math.max(320, finite(v.width, 960));
  const cam = finite(v.cam ?? v.cameraX, left);
  const t = v.reduced ? 0 : finite(v.t ?? v.time);
  const seals = Number(v.seals ?? v.litCount ?? 0) || 0;
  const fullDawn = seals >= 2 || (Number(v.chapterIndex) === 5 && v.mode !== 'festival');
  const cx = left + width * 0.74 - ((cam * 0.042) % 116);
  const bob = v.reduced ? 0 : Math.sin(t * 0.57 + 1.9) * 1.8;
  const cy = 22 + bob;
  const shellCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(cx, cy, -298);
  // 1. 雪象牙露天乐池圆台基与皇家蓝合唱阶台
  s.push().scale(15.6, 2.2, 11.8);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.78, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.0, -0.6).scale(12.2, 1.5, 9.2);
  r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
  s.pop();

  // 2. 贝壳回音穹罩、双重台口共鸣拱肋与双皇家蓝灯柱
  s.push().translate(0, 4.2, -1.8).rotateX(0.22).scale(12.6, 11.4, 7.6);
  r.draw('bellDome', shellCol, { alpha: 0.90, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 8.8, 1.4).scale(11.8, 7.6, 1.4);
  r.draw('arch', '#dbeeff', { alpha: 0.88, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 7.2, 2.4).scale(8.8, 5.6, 1.2);
  r.draw('arch', shellCol, { alpha: 0.90, emissive: fullDawn ? 0.94 : 0.86, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 11.8, 6.8, 1.8).scale(1.08, 4.6, 1.08);
    r.draw('cylinder', '#183278', { alpha: 0.90, emissive: 0.48, depthWrite: false });
    s.pop();
  }

  // 3. 音乐台双侧外展海风雪翼与穹冠破晓引航金星
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 15.4, 9.4, 0.8).rotateZ(wSide * -0.24).scale(wSide * 4.8, 1.92, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }
  s.push().translate(0, 18.2, 0.4).scale(2.04);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/** 绘制远穹唯一星砂沙漏悬空钟楼（非重复远景高空计时地标，含上下雪象牙圆盘座、双皇家蓝外框立柱、上下流金/星蓝沙漏锥胆、束腰金砂环、双雪翼与顶星）。 */
export function draw3DPanoramicSkywayCelestialHourglassBelfry(r, v = {}) {
  if (!r?.stack) return;
  const s = r.stack;
  const left = finite(v.left, 0);
  const width = Math.max(320, finite(v.width, 960));
  const cam = finite(v.cam ?? v.cameraX, left);
  const t = v.reduced ? 0 : finite(v.t ?? v.time);
  const seals = Number(v.seals ?? v.litCount ?? 0) || 0;
  const fullDawn = seals >= 2 || (Number(v.chapterIndex) === 5 && v.mode !== 'festival');
  const cx = left + width * 0.61 - ((cam * 0.031) % 120);
  const bob = v.reduced ? 0 : Math.sin(t * 0.63 + 2.4) * 2.0;
  const cy = -242 + bob;
  const glassCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(cx, cy, -332);
  // 1. 上下雪象牙沙漏圆盘冠座与双皇家蓝立柱护框
  s.push().scale(10.8, 2.0, 10.8);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 17.6, 0).scale(10.8, 2.0, 10.8);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 8.4, 8.8, 0).scale(1.12, 8.6, 1.12);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 上下对合星砂琉璃漏胆、束腰流金星砂圈与双侧雪羽航翼
  s.push().translate(0, 4.4, 0).scale(6.8, 4.2, 6.8);
  r.draw('taperCyl', glassCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 13.2, 0).rotateZ(Math.PI).scale(6.8, 4.2, 6.8);
  r.draw('taperCyl', glassCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 8.8, 0).rotateX(Math.PI * 0.5).scale(3.4, 3.4, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 13.2, 8.8, 0.6).rotateZ(wSide * -0.24).scale(wSide * 4.8, 1.92, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 冠座破晓引航金星
  s.push().translate(0, 21.8, 0.4).scale(2.04);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 在远海空域绘制独一无二的星澜天象仪浑天穹阁，以雪象牙观测台座、皇家蓝观测环、星辉半球穹顶、倾斜黄道与子午双流金环及北斗星冠锚定远景（单件唯一，零重复阵列）。
 */
export function draw3DPanoramicCloudSeaCelestialPlanetariumDome(r, view) {
  const s = r.stack;
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.26 + 88;
  const wy = 24 + Math.sin(t * 0.48 + 1.1) * 1.3;
  const wz = -296;
  const domeCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙阶梯观测台座、皇家蓝观测环与双侧皇家蓝望远仪立柱
  s.push().scale(14.8, 2.2, 14.8);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.6, 0).rotateX(Math.PI * 0.5).scale(11.6, 11.6, 1.1);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 10.2, 7.4, 0).scale(1.08, 6.2, 1.08);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜半球天象穹顶、倾斜黄道环、正交子午流金环与双侧雪羽观测翼
  s.push().translate(0, 8.8, 0).scale(8.8, 7.6, 8.8);
  r.draw('sphere', domeCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.4, 0).rotateX(Math.PI * 0.34).rotateZ(0.28).scale(11.2, 11.2, 0.9);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.4, 0).rotateY(Math.PI * 0.5).scale(10.6, 10.6, 0.86);
  r.draw('torus', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 15.6, 8.4, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.2, 2.05, 0.96);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 穹顶北斗引航金星
  s.push().translate(0, 19.6, 0.4).scale(2.12);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 在天际栈道空域绘制独一无二的星澜六分仪拱门塔桥，以雪象牙拱座、双皇家蓝弧柱、流金刻度半环、游标指针、星澜光学棱镜、双雪羽观测翼及导星锚定远景（单件唯一，零重复阵列）。
 */
export function draw3DPanoramicSkywayCelestialSextantArchway(r, view) {
  const s = r.stack;
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.64 - 165;
  const wy = -236 + Math.sin(t * 0.45 + 1.4) * 1.1;
  const wz = -342;
  const prismCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙阶梯拱座与双皇家蓝六分仪弧柱
  s.push().scale(14.2, 2.0, 10.6);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.6, 7.6, 0).rotateZ(pSide * 0.16).scale(1.18, 6.8, 1.18);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
    s.pop();
  }

  // 2. 流金六分仪刻度环、游标斜臂、星澜光学棱镜与双侧雪羽观测翼
  s.push().translate(0, 9.6, 0).scale(9.8, 9.8, 0.9);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(2.4, 10.2, 0.4).rotateZ(-0.52).scale(0.86, 6.4, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.6, 0.5).scale(2.8, 5.2, 2.8);
  r.draw('crystalSpire', prismCol, { alpha: 0.90, emissive: fullDawn ? 0.96 : 0.88, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.8, 8.8, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.9, 1.96, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 拱门顶冠破晓导星
  s.push().translate(0, 20.6, 0.4).scale(2.08);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 在远海空域绘制独一无二的星澜天时仪观星亭阁，以雪象牙八角台座、皇家蓝观测栏环、双立柱、星澜计时半球穹顶、黄道流金刻度圈、双天文摆锤针、双雪羽观测翼及北斗星冠锚定远景（单件唯一，零重复阵列）。
 */
export function draw3DPanoramicCloudSeaCelestialChronographPavilion(r, view) {
  const s = r.stack;
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.29 - 146;
  const wy = 28 + Math.sin(t * 0.44 + 0.7) * 1.3;
  const wz = -288;
  const domeCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙台座、皇家蓝观测环与双立柱
  s.push().scale(13.8, 2.0, 13.8);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.4, 0).rotateX(Math.PI * 0.5).scale(11.2, 11.2, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.8, 7.2, 0).scale(1.06, 6.0, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜计时半球穹顶、黄道流金圈、天文摆锤指针与双侧雪羽观测翼
  s.push().translate(0, 8.6, 0).scale(8.4, 7.4, 8.4);
  r.draw('sphere', domeCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.2, 0).rotateX(Math.PI * 0.36).scale(10.8, 10.8, 0.88);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 12.0, 0.6).rotateZ(0.42).scale(0.84, 5.8, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.8, 8.2, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.0, 2.0, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 亭顶北斗引航金星
  s.push().translate(0, 19.8, 0.4).scale(2.10);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 在天际栈道空域绘制独一无二的星澜罗盘回廊圆亭，以雪象牙罗盘底座、皇家蓝方位外环、双弧柱、星澜核心、流金分度环、南北双指星针、双雪羽翼及北斗金星锚定远景（单件唯一，零重复阵列）。
 */
export function draw3DPanoramicSkywayCelestialCompassRotunda(r, view) {
  const s = r.stack;
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.68 + 148;
  const wy = -244 + Math.sin(t * 0.46 + 1.8) * 1.1;
  const wz = -352;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙罗盘底座、皇家蓝方位外环与双皇家蓝支撑弧柱
  s.push().scale(14.0, 2.0, 14.0);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.5, 0).rotateX(Math.PI * 0.5).scale(11.4, 11.4, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.8, 7.4, 0).scale(1.08, 6.2, 1.08);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜罗盘核心、流金分度环、南北指星针与双侧雪羽观测翼
  s.push().translate(0, 8.8, 0).scale(8.2, 7.2, 8.2);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.2, 0).rotateX(Math.PI * 0.5).scale(11.2, 11.2, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.6, 0.5).rotateZ(-0.38).scale(0.84, 6.0, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 15.0, 8.4, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.0, 2.0, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 回廊顶冠北斗导星
  s.push().translate(0, 19.6, 0.4).scale(2.10);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 在远海空域绘制独一无二的星澜浑天仪天象阁，以雪象牙圆台、皇家蓝星道环与双立柱、星澜浑天核心、双正交流金行星环、双雪羽观测翼及北斗金星锚定远景（单件唯一，零重复阵列）。
 */
export function draw3DPanoramicCloudSeaCelestialOrreryPavilion(r, view) {
  const s = r.stack;
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.27 + 168;
  const wy = 30 + Math.sin(t * 0.42 + 2.1) * 1.3;
  const wz = -278;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙圆台、皇家蓝星道环与双皇家蓝支撑柱
  s.push().scale(14.0, 2.0, 14.0);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.5, 0).rotateX(Math.PI * 0.5).scale(11.4, 11.4, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.8, 7.4, 0).scale(1.08, 6.2, 1.08);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜浑天核心、双正交倾斜流金行星环与双侧雪羽观测翼
  s.push().translate(0, 8.8, 0).scale(8.2, 7.2, 8.2);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.2, 0).rotateX(Math.PI * 0.36).rotateZ(0.32).scale(11.4, 11.4, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.2, 0).rotateY(Math.PI * 0.38).rotateX(-0.28).scale(10.8, 10.8, 0.86);
  r.draw('torus', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 15.0, 8.4, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.0, 2.0, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 天象阁顶冠北斗导星
  s.push().translate(0, 19.6, 0.4).scale(2.10);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 在天际栈道空域绘制独一无二的星澜星座盘拱桥，以雪象牙桥座、皇家蓝星图外环与双拱柱、星澜星盘核心、流金赤道分度环、斜指星针、双雪羽观测翼及北斗金星锚定远景（单件唯一，零重复阵列）。
 */
export function draw3DPanoramicSkywayCelestialPlanisphereBridge(r, view) {
  const s = r.stack;
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.70 - 152;
  const wy = -252 + Math.sin(t * 0.45 + 2.4) * 1.1;
  const wz = -362;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙桥座、皇家蓝星座外环与双皇家蓝支撑拱柱
  s.push().scale(14.2, 2.0, 13.6);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.5, 0).rotateX(Math.PI * 0.5).scale(11.4, 11.4, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.8, 7.4, 0).scale(1.08, 6.2, 1.08);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜星盘核心、流金赤道分度环、斜指星针与双侧雪羽观测翼
  s.push().translate(0, 8.8, 0).scale(8.2, 7.2, 8.2);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.2, 0).rotateX(Math.PI * 0.42).rotateZ(-0.26).scale(11.4, 11.4, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.8, 0.5).rotateZ(0.40).scale(0.84, 6.0, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 15.0, 8.4, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.0, 2.0, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 拱桥顶冠北斗导星
  s.push().translate(0, 19.6, 0.4).scale(2.10);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 在云海远空域绘制独一无二的子午星象观象台，以雪象牙基座、皇家蓝子午外环与双立柱、星澜天球核心、流金赤道刻度环、斜指子午星针、双雪羽观测翼及北斗金星锚定远景（单件唯一，零重复阵列）。
 */
export function draw3DPanoramicCloudSeaCelestialMeridianObservatory(r, view) {
  const s = r.stack;
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 178;
  const wy = 29 + Math.sin(t * 0.43 + 1.5) * 1.3;
  const wz = -286;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙观象台基座、皇家蓝子午外环与双皇家蓝支撑立柱
  s.push().scale(13.8, 2.0, 13.2);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.5, 0).rotateX(Math.PI * 0.5).scale(11.0, 11.0, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.4, 7.2, 0).scale(1.06, 6.0, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜天球核心、流金赤道刻度环、斜指子午星针与双侧雪羽观测翼
  s.push().translate(0, 8.6, 0).scale(7.8, 7.0, 7.8);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.0, 0).rotateX(Math.PI * 0.44).rotateZ(0.24).scale(11.0, 11.0, 0.88);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.6, 0.5).rotateZ(-0.38).scale(0.82, 5.8, 0.82);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.4, 8.2, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.8, 1.95, 0.92);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 观象台顶冠北斗导星
  s.push().translate(0, 19.2, 0.4).scale(2.05);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 在天际栈道空域绘制独一无二的浑天星仪拱门，以雪象牙拱座、皇家蓝浑天外环与双拱柱、星澜浑象核心、流金赤道分度环、斜指浑天星针、双雪羽观测翼及北斗金星锚定远景（单件唯一，零重复阵列）。
 */
export function draw3DPanoramicSkywayCelestialArmillaryGate(r, view) {
  const s = r.stack;
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.72 + 164;
  const wy = -246 + Math.sin(t * 0.44 + 2.1) * 1.1;
  const wz = -364;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙拱门基座、皇家蓝浑天外环与双皇家蓝支撑拱柱
  s.push().scale(14.0, 2.0, 13.4);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.5, 0).rotateX(Math.PI * 0.5).scale(11.2, 11.2, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.6, 7.3, 0).scale(1.08, 6.1, 1.08);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜浑象核心、流金赤道分度环、斜指浑天星针与双侧雪羽观测翼
  s.push().translate(0, 8.7, 0).scale(8.0, 7.1, 8.0);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.1, 0).rotateX(Math.PI * 0.43).rotateZ(-0.25).scale(11.2, 11.2, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.7, 0.5).rotateZ(0.39).scale(0.84, 5.9, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.8, 8.3, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.9, 1.98, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 拱门顶冠北斗导星
  s.push().translate(0, 19.4, 0.4).scale(2.08);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 在云海远空域绘制独一无二的赤道星仪圆厅，以雪象牙圆座、皇家蓝赤道外环与双立柱、星澜赤道天球核心、流金赤道分度环、斜指赤道星针、双雪羽观测翼及北斗金星锚定远景（单件唯一，零重复阵列）。
 */
export function draw3DPanoramicCloudSeaCelestialEquatorialRotunda(r, view) {
  const s = r.stack;
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.29 + 194;
  const wy = 31 + Math.sin(t * 0.42 + 1.8) * 1.25;
  const wz = -288;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙圆厅基座、皇家蓝赤道外环与双皇家蓝支撑立柱
  s.push().scale(13.9, 2.0, 13.3);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.5, 0).rotateX(Math.PI * 0.5).scale(11.1, 11.1, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.5, 7.25, 0).scale(1.06, 6.05, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜赤道天球核心、流金赤道分度环、斜指赤道星针与双侧雪羽观测翼
  s.push().translate(0, 8.65, 0).scale(7.9, 7.05, 7.9);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.05, 0).rotateX(Math.PI * 0.43).rotateZ(0.25).scale(11.1, 11.1, 0.89);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.65, 0.5).rotateZ(-0.39).scale(0.83, 5.85, 0.83);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.6, 8.25, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.85, 1.96, 0.93);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 圆厅顶冠北斗导星
  s.push().translate(0, 19.3, 0.4).scale(2.06);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 在天际栈道空域绘制独一无二的黄道星仪长桥，以雪象牙桥座、皇家蓝黄道外环与双拱柱、星澜黄道天球核心、流金黄道分度环、斜指黄道星针、双雪羽观测翼及北斗金星锚定远景（单件唯一，零重复阵列）。
 */
export function draw3DPanoramicSkywayCelestialEclipticBridge(r, view) {
  const s = r.stack;
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.71 - 168;
  const wy = -248 + Math.sin(t * 0.43 + 2.3) * 1.1;
  const wz = -366;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙长桥基座、皇家蓝黄道外环与双皇家蓝支撑拱柱
  s.push().scale(14.1, 2.0, 13.5);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.5, 0).rotateX(Math.PI * 0.5).scale(11.3, 11.3, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.7, 7.35, 0).scale(1.08, 6.15, 1.08);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜黄道天球核心、流金黄道分度环、斜指黄道星针与双侧雪羽观测翼
  s.push().translate(0, 8.75, 0).scale(8.1, 7.15, 8.1);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.15, 0).rotateX(Math.PI * 0.42).rotateZ(-0.26).scale(11.3, 11.3, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.75, 0.5).rotateZ(0.40).scale(0.84, 5.95, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.9, 8.35, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.95, 1.99, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 长桥顶冠北斗导星
  s.push().translate(0, 19.5, 0.4).scale(2.09);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 在云海远空域绘制独一无二的地平经仪星亭，以雪象牙亭座、皇家蓝地平外环与双立柱、星澜经仪天球核心、流金方位刻度环、斜指方位星针、双雪羽观测翼及北斗金星锚定远景（单件唯一，零重复阵列）。
 */
export function draw3DPanoramicCloudSeaCelestialAzimuthPavilion(r, view) {
  const s = r.stack;
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.27 - 208;
  const wy = 33 + Math.sin(t * 0.41 + 2.0) * 1.25;
  const wz = -290;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙星亭基座、皇家蓝地平外环与双皇家蓝支撑立柱
  s.push().scale(13.8, 2.0, 13.2);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.5, 0).rotateX(Math.PI * 0.5).scale(11.0, 11.0, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.4, 7.2, 0).scale(1.06, 6.0, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜经仪天球核心、流金方位刻度环、斜指方位星针与双侧雪羽观测翼
  s.push().translate(0, 8.6, 0).scale(7.85, 7.0, 7.85);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.0, 0).rotateX(Math.PI * 0.44).rotateZ(0.26).scale(11.0, 11.0, 0.88);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.6, 0.5).rotateZ(-0.38).scale(0.82, 5.8, 0.82);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.5, 8.2, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.8, 1.95, 0.92);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 星亭顶冠北斗导星
  s.push().translate(0, 19.2, 0.4).scale(2.05);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 在天际栈道空域绘制独一无二的象限星仪拱门，以雪象牙拱座、皇家蓝象限外环与双拱柱、星澜象限天球核心、流金象限分度环、斜指象限星针、双雪羽观测翼及北斗金星锚定远景（单件唯一，零重复阵列）。
 */
export function draw3DPanoramicSkywayCelestialQuadrantArchway(r, view) {
  const s = r.stack;
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.72 + 188;
  const wy = -244 + Math.sin(t * 0.44 + 2.6) * 1.1;
  const wz = -368;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙拱门基座、皇家蓝象限外环与双皇家蓝支撑拱柱
  s.push().scale(14.0, 2.0, 13.4);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.5, 0).rotateX(Math.PI * 0.5).scale(11.2, 11.2, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.6, 7.3, 0).scale(1.08, 6.1, 1.08);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜象限天球核心、流金象限分度环、斜指象限星针与双侧雪羽观测翼
  s.push().translate(0, 8.7, 0).scale(8.0, 7.1, 8.0);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.1, 0).rotateX(Math.PI * 0.43).rotateZ(-0.25).scale(11.2, 11.2, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.7, 0.5).rotateZ(0.39).scale(0.84, 5.9, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.8, 8.3, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.9, 1.98, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 拱门顶冠北斗导星
  s.push().translate(0, 19.4, 0.4).scale(2.08);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 在云海远空域绘制独一无二的至日星仪穹殿，以雪象牙殿座、皇家蓝至日外环与双立柱、星澜至日天球核心、流金二至分度环、斜指至日星针、双雪羽观测翼及北斗金星锚定远景（单件唯一，零重复阵列）。
 */
export function draw3DPanoramicCloudSeaCelestialSolsticeDome(r, view) {
  const s = r.stack;
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 + 216;
  const wy = 32 + Math.sin(t * 0.42 + 2.4) * 1.25;
  const wz = -292;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙穹殿基座、皇家蓝至日外环与双皇家蓝支撑立柱
  s.push().scale(13.9, 2.0, 13.3);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.5, 0).rotateX(Math.PI * 0.5).scale(11.1, 11.1, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.5, 7.25, 0).scale(1.06, 6.05, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜至日天球核心、流金二至分度环、斜指至日星针与双侧雪羽观测翼
  s.push().translate(0, 8.65, 0).scale(7.9, 7.05, 7.9);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.05, 0).rotateX(Math.PI * 0.43).rotateZ(0.25).scale(11.1, 11.1, 0.89);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.65, 0.5).rotateZ(-0.39).scale(0.83, 5.85, 0.83);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.6, 8.25, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.85, 1.96, 0.93);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 穹殿顶冠北斗导星
  s.push().translate(0, 19.3, 0.4).scale(2.06);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 在天际栈道空域绘制独一无二的二分星仪钟阁，以雪象牙阁座、皇家蓝二分外环与双立柱、星澜二分天球核心、流金春分秋分刻度环、斜指二分星针、双雪羽观测翼及北斗金星锚定远景（单件唯一，零重复阵列）。
 */
export function draw3DPanoramicSkywayCelestialEquinoxBelfry(r, view) {
  const s = r.stack;
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.71 - 196;
  const wy = -245 + Math.sin(t * 0.43 + 2.8) * 1.1;
  const wz = -370;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙钟阁基座、皇家蓝二分外环与双皇家蓝支撑立柱
  s.push().scale(14.0, 2.0, 13.4);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.5, 0).rotateX(Math.PI * 0.5).scale(11.2, 11.2, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.6, 7.3, 0).scale(1.08, 6.1, 1.08);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜二分天球核心、流金春分秋分刻度环、斜指二分星针与双侧雪羽观测翼
  s.push().translate(0, 8.7, 0).scale(8.0, 7.1, 8.0);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.1, 0).rotateX(Math.PI * 0.43).rotateZ(-0.25).scale(11.2, 11.2, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.7, 0.5).rotateZ(0.39).scale(0.84, 5.9, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.8, 8.3, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.9, 1.98, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 钟阁顶冠北斗导星
  s.push().translate(0, 19.4, 0.4).scale(2.08);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 在云海远空域绘制独一无二的量日星仪华亭，以雪象牙亭座、皇家蓝量日外环与双立柱、星澜量日天球核心、流金对日测距环、斜指量日星针、双雪羽观测翼及北斗金星锚定远景（单件唯一，零重复阵列）。
 */
export function draw3DPanoramicCloudSeaCelestialHeliometerPavilion(r, view) {
  const s = r.stack;
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.27 - 224;
  const wy = 34 + Math.sin(t * 0.41 + 2.6) * 1.25;
  const wz = -294;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙华亭基座、皇家蓝量日外环与双皇家蓝支撑立柱
  s.push().scale(13.8, 2.0, 13.2);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.5, 0).rotateX(Math.PI * 0.5).scale(11.0, 11.0, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.4, 7.2, 0).scale(1.06, 6.0, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜量日天球核心、流金对日测距环、斜指量日星针与双侧雪羽观测翼
  s.push().translate(0, 8.6, 0).scale(7.85, 7.0, 7.85);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.0, 0).rotateX(Math.PI * 0.44).rotateZ(0.25).scale(11.0, 11.0, 0.88);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.6, 0.5).rotateZ(-0.38).scale(0.82, 5.8, 0.82);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.5, 8.2, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.8, 1.95, 0.92);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 华亭顶冠北斗导星
  s.push().translate(0, 19.2, 0.4).scale(2.05);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 在天际栈道空域绘制独一无二的八分星仪圆殿，以雪象牙殿座、皇家蓝八分外环与双拱柱、星澜八分天球核心、流金八分测角环、斜指八分星针、双雪羽观测翼及北斗金星锚定远景（单件唯一，零重复阵列）。
 */
export function draw3DPanoramicSkywayCelestialOctantRotunda(r, view) {
  const s = r.stack;
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.72 + 214;
  const wy = -243 + Math.sin(t * 0.44 + 3.0) * 1.1;
  const wz = -372;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙圆殿基座、皇家蓝八分外环与双皇家蓝支撑拱柱
  s.push().scale(14.0, 2.0, 13.4);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.5, 0).rotateX(Math.PI * 0.5).scale(11.2, 11.2, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.6, 7.3, 0).scale(1.08, 6.1, 1.08);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜八分天球核心、流金八分测角环、斜指八分星针与双侧雪羽观测翼
  s.push().translate(0, 8.7, 0).scale(8.0, 7.1, 8.0);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.1, 0).rotateX(Math.PI * 0.43).rotateZ(-0.25).scale(11.2, 11.2, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.7, 0.5).rotateZ(0.39).scale(0.84, 5.9, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.8, 8.3, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.9, 1.98, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 圆殿顶冠北斗导星
  s.push().translate(0, 19.4, 0.4).scale(2.08);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 在云海远空域绘制独一无二的照准星仪望楼，以雪象牙楼座、皇家蓝照准外环与双立柱、星澜照准天球核心、流金窥衡测星环、斜指照准星针、双雪羽观测翼及北斗金星锚定远景（单件唯一，零重复阵列）。
 */
export function draw3DPanoramicCloudSeaCelestialAlidadeBelvedere(r, view) {
  const s = r.stack;
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 + 238;
  const wy = 35 + Math.sin(t * 0.42 + 2.9) * 1.25;
  const wz = -296;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙望楼基座、皇家蓝照准外环与双皇家蓝支撑立柱
  s.push().scale(13.9, 2.0, 13.3);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.5, 0).rotateX(Math.PI * 0.5).scale(11.1, 11.1, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.5, 7.25, 0).scale(1.06, 6.05, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜照准天球核心、流金窥衡测星环、斜指照准星针与双侧雪羽观测翼
  s.push().translate(0, 8.65, 0).scale(7.9, 7.05, 7.9);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.05, 0).rotateX(Math.PI * 0.43).rotateZ(0.25).scale(11.1, 11.1, 0.89);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.65, 0.5).rotateZ(-0.39).scale(0.83, 5.85, 0.83);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.6, 8.25, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.85, 1.96, 0.93);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 望楼顶冠北斗导星
  s.push().translate(0, 19.3, 0.4).scale(2.06);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 在天际栈道空域绘制独一无二的夜晷星仪拱廊，以雪象牙廊座、皇家蓝夜晷外环与双拱柱、星澜夜晷天球核心、流金北极星辰刻度环、斜指夜晷星针、双雪羽观测翼及北斗金星锚定远景（单件唯一，零重复阵列）。
 */
export function draw3DPanoramicSkywayCelestialNocturnalArch(r, view) {
  const s = r.stack;
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.71 - 222;
  const wy = -242 + Math.sin(t * 0.43 + 3.2) * 1.1;
  const wz = -374;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙拱廊基座、皇家蓝夜晷外环与双皇家蓝支撑拱柱
  s.push().scale(14.0, 2.0, 13.4);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.5, 0).rotateX(Math.PI * 0.5).scale(11.2, 11.2, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.6, 7.3, 0).scale(1.08, 6.1, 1.08);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜夜晷天球核心、流金北极星辰刻度环、斜指夜晷星针与双侧雪羽观测翼
  s.push().translate(0, 8.7, 0).scale(8.0, 7.1, 8.0);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.1, 0).rotateX(Math.PI * 0.43).rotateZ(-0.25).scale(11.2, 11.2, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.7, 0.5).rotateZ(0.39).scale(0.84, 5.9, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.8, 8.3, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.9, 1.98, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 拱廊顶冠北斗导星
  s.push().translate(0, 19.4, 0.4).scale(2.08);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 在云海远空域绘制独一无二的三尺星仪观澜亭，以雪象牙亭座、皇家蓝三尺外环与双立柱、星澜视差天球核心、流金三尺测高环、斜指三尺星针、双雪羽观测翼及北斗金星锚定远景（单件唯一，零重复阵列）。
 */
export function draw3DPanoramicCloudSeaCelestialTriquetrumPavilion(r, view) {
  const s = r.stack;
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.27 - 242;
  const wy = 36 + Math.sin(t * 0.41 + 3.1) * 1.25;
  const wz = -298;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙观澜亭基座、皇家蓝三尺外环与双皇家蓝支撑立柱
  s.push().scale(13.8, 2.0, 13.2);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.5, 0).rotateX(Math.PI * 0.5).scale(11.0, 11.0, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.4, 7.2, 0).scale(1.06, 6.0, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜视差天球核心、流金三尺测高环、斜指三尺星针与双侧雪羽观测翼
  s.push().translate(0, 8.6, 0).scale(7.85, 7.0, 7.85);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.0, 0).rotateX(Math.PI * 0.44).rotateZ(0.25).scale(11.0, 11.0, 0.88);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.6, 0.5).rotateZ(-0.38).scale(0.82, 5.8, 0.82);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.5, 8.2, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.8, 1.95, 0.92);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 观澜亭顶冠北斗导星
  s.push().translate(0, 19.2, 0.4).scale(2.05);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 在天际栈道空域绘制独一无二的星象简仪天桥，以雪象牙桥座、皇家蓝赤道基环与双桥柱、星澜简仪天球核心、流金黄赤交汇刻度环、斜指简仪窥管星针、双雪羽观测翼及北斗金星锚定远景（单件唯一，零重复阵列）。
 */
export function draw3DPanoramicSkywayCelestialTorquetumBridge(r, view) {
  const s = r.stack;
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.72 + 236;
  const wy = -241 + Math.sin(t * 0.44 + 3.4) * 1.1;
  const wz = -376;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙天桥基座、皇家蓝赤道基环与双皇家蓝支撑桥柱
  s.push().scale(14.1, 2.0, 13.5);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.5, 0).rotateX(Math.PI * 0.5).scale(11.3, 11.3, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.6, 7.3, 0).scale(1.08, 6.1, 1.08);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜简仪天球核心、流金黄赤交汇刻度环、斜指简仪窥管星针与双侧雪羽观测翼
  s.push().translate(0, 8.8, 0).scale(8.05, 7.15, 8.05);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.2, 0).rotateX(Math.PI * 0.42).rotateZ(0.27).scale(11.3, 11.3, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.8, 0.5).rotateZ(-0.40).scale(0.84, 5.9, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.9, 8.4, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.95, 2.0, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 天桥顶冠北斗导星
  s.push().translate(0, 19.5, 0.4).scale(2.10);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 在云海远空域绘制独一无二的星象窥衡观星阁，以雪象牙阁座、皇家蓝水准基环与双立柱、星澜窥衡天球核心、流金微调经纬齿环、斜指窥衡照准尺、双雪羽观测翼及北斗金星锚定远景（单件唯一，零重复阵列）。
 */
export function draw3DPanoramicCloudSeaCelestialDioptraPavilion(r, view) {
  const s = r.stack;
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 + 252;
  const wy = 37 + Math.sin(t * 0.42 + 3.5) * 1.25;
  const wz = -302;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙观星阁基座、皇家蓝水准基环与双皇家蓝支撑立柱
  s.push().scale(13.9, 2.0, 13.3);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.5, 0).rotateX(Math.PI * 0.5).scale(11.1, 11.1, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.5, 7.2, 0).scale(1.06, 6.0, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜窥衡天球核心、流金微调经纬齿环、斜指窥衡照准尺与双侧雪羽观测翼
  s.push().translate(0, 8.7, 0).scale(7.9, 7.05, 7.9);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.1, 0).rotateX(Math.PI * 0.43).rotateZ(-0.26).scale(11.1, 11.1, 0.89);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.7, 0.5).rotateZ(0.38).scale(0.83, 5.85, 0.83);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.6, 8.3, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.85, 1.96, 0.93);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 观星阁顶冠北斗导星
  s.push().translate(0, 19.3, 0.4).scale(2.06);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 在天际栈道空域绘制独一无二的星历璇玑圆殿，以雪象牙殿座、皇家蓝星历外环与双立柱、星澜璇玑天球核心、流金同心日月转轮环、斜指璇玑指时星针、双雪羽观测翼及北斗金星锚定远景（单件唯一，零重复阵列）。
 */
export function draw3DPanoramicSkywayCelestialVolvelleRotunda(r, view) {
  const s = r.stack;
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.70 - 246;
  const wy = -240 + Math.sin(t * 0.45 + 3.7) * 1.1;
  const wz = -378;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙圆殿基座、皇家蓝星历外环与双皇家蓝支撑立柱
  s.push().scale(14.0, 2.0, 13.4);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.5, 0).rotateX(Math.PI * 0.5).scale(11.2, 11.2, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.55, 7.25, 0).scale(1.08, 6.05, 1.08);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜璇玑天球核心、流金同心日月转轮环、斜指璇玑指时星针与双侧雪羽观测翼
  s.push().translate(0, 8.75, 0).scale(8.0, 7.1, 8.0);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.15, 0).rotateX(Math.PI * 0.44).rotateZ(0.28).scale(11.2, 11.2, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.75, 0.5).rotateZ(-0.39).scale(0.84, 5.88, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.8, 8.35, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.9, 1.98, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 圆殿顶冠北斗导星
  s.push().translate(0, 19.4, 0.4).scale(2.08);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 在云海远空域绘制独一无二的七曜行星仪穹殿，以雪象牙殿座、皇家蓝均轮基环与双立柱、星澜行星仪天球核心、流金本轮周天刻度环、斜指行星黄经弦尺、双雪羽观测翼及北斗金星锚定远景（单件唯一，零重复阵列）。
 */
export function draw3DPanoramicCloudSeaCelestialEquatoriumDome(r, view) {
  const s = r.stack;
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.29 - 262;
  const wy = 38 + Math.sin(t * 0.43 + 3.8) * 1.25;
  const wz = -304;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙穹殿基座、皇家蓝均轮基环与双皇家蓝支撑立柱
  s.push().scale(14.0, 2.0, 13.4);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.5, 0).rotateX(Math.PI * 0.5).scale(11.2, 11.2, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.55, 7.25, 0).scale(1.07, 6.05, 1.07);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜行星仪天球核心、流金本轮周天刻度环、斜指行星黄经弦尺与双侧雪羽观测翼
  s.push().translate(0, 8.75, 0).scale(7.95, 7.08, 7.95);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.15, 0).rotateX(Math.PI * 0.43).rotateZ(0.26).scale(11.2, 11.2, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.75, 0.5).rotateZ(-0.37).scale(0.84, 5.88, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.7, 8.35, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.88, 1.97, 0.93);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 穹殿顶冠北斗导星
  s.push().translate(0, 19.4, 0.4).scale(2.08);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 在天际栈道空域绘制独一无二的日地月三球仪拱门，以雪象牙拱座、皇家蓝四季公转基环与双立柱、星澜三球仪日曜核心、流金地月交食刻度环、斜指黄赤倾角星轴、双雪羽观测翼及北斗金星锚定远景（单件唯一，零重复阵列）。
 */
export function draw3DPanoramicSkywayCelestialTellurionArch(r, view) {
  const s = r.stack;
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.71 + 258;
  const wy = -239 + Math.sin(t * 0.44 + 4.0) * 1.1;
  const wz = -380;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙拱门基座、皇家蓝四季公转基环与双皇家蓝支撑立柱
  s.push().scale(14.1, 2.0, 13.5);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.5, 0).rotateX(Math.PI * 0.5).scale(11.3, 11.3, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.6, 7.3, 0).scale(1.08, 6.1, 1.08);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜三球仪日曜核心、流金地月交食刻度环、斜指黄赤倾角星轴与双侧雪羽观测翼
  s.push().translate(0, 8.8, 0).scale(8.05, 7.15, 8.05);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.2, 0).rotateX(Math.PI * 0.42).rotateZ(-0.27).scale(11.3, 11.3, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.8, 0.5).rotateZ(0.41).scale(0.84, 5.9, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.9, 8.4, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.92, 1.99, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 拱门顶冠北斗导星
  s.push().translate(0, 19.5, 0.4).scale(2.10);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 在云海远空域绘制独一无二的万象测星仪望海楼，以雪象牙楼座、皇家蓝子午地平基环与双立柱、星澜万象测星天球核心、流金浑天象限合一刻度环、斜指万象窥星照准尺、双雪羽观测翼及北斗金星锚定远景（单件唯一，零重复阵列）。
 */
export function draw3DPanoramicCloudSeaCelestialCosmolabeBelvedere(r, view) {
  const s = r.stack;
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.27 + 268;
  const wy = 36 + Math.sin(t * 0.41 + 4.2) * 1.25;
  const wz = -306;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙望海楼基座、皇家蓝子午地平基环与双皇家蓝支撑立柱
  s.push().scale(13.9, 2.0, 13.3);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.5, 0).rotateX(Math.PI * 0.5).scale(11.1, 11.1, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.5, 7.2, 0).scale(1.07, 6.0, 1.07);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜万象测星天球核心、流金浑天象限合一刻度环、斜指万象窥星照准尺与双侧雪羽观测翼
  s.push().translate(0, 8.7, 0).scale(7.92, 7.06, 7.92);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.1, 0).rotateX(Math.PI * 0.44).rotateZ(-0.25).scale(11.1, 11.1, 0.89);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.7, 0.5).rotateZ(0.39).scale(0.83, 5.86, 0.83);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.65, 8.3, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.86, 1.96, 0.93);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 望海楼顶冠北斗导星
  s.push().translate(0, 19.35, 0.4).scale(2.07);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 在天际栈道空域绘制独一无二的八字日行迹仪拱门，以雪象牙拱座、皇家蓝正午子午基环与双立柱、星澜日行迹天球核心、流金八字赤纬均时刻度环、斜指正午表影星针、双雪羽观测翼及北斗金星锚定远景（单件唯一，零重复阵列）。
 */
export function draw3DPanoramicSkywayCelestialAnalemmaArchway(r, view) {
  const s = r.stack;
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.72 - 266;
  const wy = -241 + Math.sin(t * 0.45 + 4.4) * 1.1;
  const wz = -382;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙拱门基座、皇家蓝正午子午基环与双皇家蓝支撑立柱
  s.push().scale(14.0, 2.0, 13.4);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.5, 0).rotateX(Math.PI * 0.5).scale(11.2, 11.2, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.55, 7.25, 0).scale(1.08, 6.05, 1.08);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜日行迹天球核心、流金八字赤纬均时刻度环、斜指正午表影星针与双侧雪羽观测翼
  s.push().translate(0, 8.75, 0).scale(8.0, 7.1, 8.0);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.15, 0).rotateX(Math.PI * 0.43).rotateZ(0.29).scale(11.2, 11.2, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.75, 0.5).rotateZ(-0.40).scale(0.84, 5.88, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.8, 8.35, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.9, 1.98, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 拱门顶冠北斗导星
  s.push().translate(0, 19.45, 0.4).scale(2.09);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 在云海远空域绘制独一无二的星等测光仪观星亭，以雪象牙亭座、皇家蓝测光刻度基环与双立柱、星澜基准恒星天球核心、流金月光折镜比光环、斜指测光焦距滑尺、双雪羽观测翼及北斗金星锚定远景（单件唯一，零重复阵列）。
 */
export function draw3DPanoramicCloudSeaCelestialAstrometerPavilion(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 274;
  const wy = 37 + Math.sin(t * 0.42 + 4.6) * 1.25;
  const wz = -308;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙亭座、皇家蓝测光刻度基环与双皇家蓝立柱
  s.push().scale(13.8, 2.0, 13.2);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.45, 0).rotateX(Math.PI * 0.5).scale(11.0, 11.0, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.35, 7.15, 0).scale(1.06, 5.95, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜基准恒星天球核心、流金月光折镜比光环、斜指测光焦距滑尺与双雪羽观测翼
  s.push().translate(0, 8.65, 0).scale(7.9, 7.0, 7.9);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.05, 0).rotateX(Math.PI * 0.41).rotateZ(-0.27).scale(11.1, 11.1, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.65, 0.5).rotateZ(0.38).scale(0.84, 5.82, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.6, 8.25, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.85, 1.95, 0.92);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 观星亭顶冠北斗金星
  s.push().translate(0, 19.35, 0.4).scale(2.08);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 在天际高空域绘制独一无二的天图测星仪圆殿，以雪象牙圆殿台基、皇家蓝赤经星表基环与双立柱、星澜天图恒星天球核心、流金黄道星野经纬环、斜指拜耳星表窥管指针、双雪羽观测翼及顶冠北斗导星锚定高空远景（单件唯一，零重复阵列）。
 */
export function draw3DPanoramicSkywayCelestialUranometerRotunda(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.71 + 276;
  const wy = -240 + Math.sin(t * 0.44 + 4.8) * 1.1;
  const wz = -384;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙圆殿台基、皇家蓝赤经星表基环与双皇家蓝支撑立柱
  s.push().scale(14.1, 2.0, 13.5);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.5, 0).rotateX(Math.PI * 0.5).scale(11.3, 11.3, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.5, 7.25, 0).scale(1.08, 6.0, 1.08);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜天图恒星天球核心、流金黄道星野经纬环、斜指星表窥管指针与双雪羽观测翼
  s.push().translate(0, 8.75, 0).scale(8.0, 7.1, 8.0);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.15, 0).rotateX(Math.PI * 0.42).rotateZ(0.31).scale(11.25, 11.25, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.75, 0.5).rotateZ(-0.39).scale(0.84, 5.86, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.75, 8.35, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.9, 1.98, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 圆殿顶冠北斗导星
  s.push().translate(0, 19.45, 0.4).scale(2.09);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 在云海远空域绘制独一无二的望月测距星仪观潮亭，以雪象牙亭座、皇家蓝白道交点刻度基环与双立柱、星澜月轮基准天球核心、流金朔望天平动测距环、斜指月星角距测微尺、双雪羽观测翼及顶冠北斗金星锚定远景（单件唯一，零重复阵列）。
 */
export function draw3DPanoramicCloudSeaCelestialSelenometerPavilion(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.27 + 284;
  const wy = 38 + Math.sin(t * 0.41 + 5.0) * 1.25;
  const wz = -310;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙亭座、皇家蓝白道交点刻度基环与双皇家蓝立柱
  s.push().scale(13.9, 2.0, 13.3);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.45, 0).rotateX(Math.PI * 0.5).scale(11.1, 11.1, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.4, 7.15, 0).scale(1.06, 5.95, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜月轮基准天球核心、流金朔望天平动测距环、斜指月星角距测微尺与双雪羽观测翼
  s.push().translate(0, 8.65, 0).scale(7.95, 7.05, 7.95);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.05, 0).rotateX(Math.PI * 0.40).rotateZ(-0.30).scale(11.15, 11.15, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.65, 0.5).rotateZ(0.37).scale(0.84, 5.84, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.65, 8.25, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.86, 1.96, 0.92);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 观潮亭顶冠北斗金星
  s.push().translate(0, 19.35, 0.4).scale(2.08);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 在天际高空域绘制独一无二的天极倾角测星仪钟阁，以雪象牙钟阁台基、皇家蓝天极仰角刻度基环与双立柱、星澜北极基准天球核心、流金黄赤交角倾角环、斜指铅垂仰角窥针、双雪羽观测翼及顶冠北斗导星锚定高空远景（单件唯一，零重复阵列）。
 */
export function draw3DPanoramicSkywayCelestialClinometerBelfry(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.72 - 284;
  const wy = -241 + Math.sin(t * 0.45 + 5.2) * 1.1;
  const wz = -386;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙钟阁台基、皇家蓝天极仰角刻度基环与双皇家蓝支撑立柱
  s.push().scale(14.0, 2.0, 13.4);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.5, 0).rotateX(Math.PI * 0.5).scale(11.2, 11.2, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.45, 7.25, 0).scale(1.08, 6.0, 1.08);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜北极基准天球核心、流金黄赤交角倾角环、斜指铅垂仰角窥针与双雪羽观测翼
  s.push().translate(0, 8.75, 0).scale(8.0, 7.1, 8.0);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.15, 0).rotateX(Math.PI * 0.41).rotateZ(0.33).scale(11.2, 11.2, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.75, 0.5).rotateZ(-0.41).scale(0.84, 5.88, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.7, 8.35, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.88, 1.97, 0.93);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 钟阁顶冠北斗导星
  s.push().translate(0, 19.45, 0.4).scale(2.09);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 在云海远空域绘制独一无二的半球碗晷星仪观日亭，以雪象牙亭座、皇家蓝天顶弧度刻度基环与双立柱、星澜天球反演碗晷核心、流金节气时辰影弧金环、斜指碗心立表晷针、双雪羽观测翼及顶冠北斗金星锚定远景（单件唯一，零重复阵列）。
 */
export function draw3DPanoramicCloudSeaCelestialScaphePavilion(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 292;
  const wy = 39 + Math.sin(t * 0.42 + 5.4) * 1.25;
  const wz = -312;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙亭座、皇家蓝天顶弧度刻度基环与双皇家蓝立柱
  s.push().scale(13.9, 2.0, 13.3);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.45, 0).rotateX(Math.PI * 0.5).scale(11.1, 11.1, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.4, 7.15, 0).scale(1.06, 5.95, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜天球反演碗晷核心、流金节气时辰影弧金环、斜指碗心立表晷针与双雪羽观测翼
  s.push().translate(0, 8.65, 0).scale(7.95, 7.05, 7.95);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.05, 0).rotateX(Math.PI * 0.42).rotateZ(-0.29).scale(11.15, 11.15, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.65, 0.5).rotateZ(0.39).scale(0.84, 5.84, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.65, 8.25, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.86, 1.96, 0.92);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 观日亭顶冠北斗金星
  s.push().translate(0, 19.35, 0.4).scale(2.08);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 在天际高空域绘制独一无二的星辰时计钟仪圆殿，以雪象牙圆殿台基、皇家蓝恒星时刻度基环与双立柱、星澜周日天球时计核心、流金二十四恒星时轮环、斜指中天过境指时星针、双雪羽观测翼及顶冠北斗导星锚定高空远景（单件唯一，零重复阵列）。
 */
export function draw3DPanoramicSkywayCelestialHorologiumRotunda(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.71 + 294;
  const wy = -242 + Math.sin(t * 0.44 + 5.6) * 1.1;
  const wz = -388;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙圆殿台基、皇家蓝恒星时刻度基环与双皇家蓝支撑立柱
  s.push().scale(14.1, 2.0, 13.5);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.5, 0).rotateX(Math.PI * 0.5).scale(11.3, 11.3, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.5, 7.25, 0).scale(1.08, 6.0, 1.08);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜周日天球时计核心、流金二十四恒星时轮环、斜指中天过境指时星针与双雪羽观测翼
  s.push().translate(0, 8.75, 0).scale(8.0, 7.1, 8.0);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.15, 0).rotateX(Math.PI * 0.42).rotateZ(0.28).scale(11.25, 11.25, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.75, 0.5).rotateZ(-0.38).scale(0.84, 5.86, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.75, 8.35, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.9, 1.98, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 圆殿顶冠北斗导星
  s.push().translate(0, 19.45, 0.4).scale(2.09);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 在云海远空域绘制独一无二的三竿视差测星仪穹殿，以雪象牙穹殿台座、皇家蓝基线视差角刻度基环与双立柱、星澜恒星秒差距天球核心、流金周年视差椭圆经纬环、斜指三竿天顶弦尺窥杆、双雪羽观测翼及顶冠北斗金星锚定远景（单件唯一，零重复阵列）。
 */
export function draw3DPanoramicCloudSeaCelestialParallacticonDome(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.27 + 302;
  const wy = 38 + Math.sin(t * 0.41 + 5.8) * 1.25;
  const wz = -314;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙穹殿台座、皇家蓝基线视差角刻度基环与双皇家蓝立柱
  s.push().scale(14.0, 2.0, 13.4);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.45, 0).rotateX(Math.PI * 0.5).scale(11.2, 11.2, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.45, 7.15, 0).scale(1.06, 5.95, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜恒星秒差距天球核心、流金周年视差椭圆经纬环、斜指三竿天顶弦尺窥杆与双雪羽观测翼
  s.push().translate(0, 8.65, 0).scale(8.0, 7.1, 8.0);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.05, 0).rotateX(Math.PI * 0.41).rotateZ(-0.31).scale(11.2, 11.2, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.65, 0.5).rotateZ(0.38).scale(0.84, 5.86, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.7, 8.25, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.88, 1.97, 0.93);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 穹殿顶冠北斗金星
  s.push().translate(0, 19.35, 0.4).scale(2.08);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 在天际高空域绘制独一无二的星象晶棱测角仪拱门，以雪象牙拱门台基、皇家蓝二面折射角刻度基环与双立柱、星澜双星方位天球核心、流金晶棱光谱分度环、斜指游标测角准针、双雪羽观测翼及顶冠北斗导星锚定高空远景（单件唯一，零重复阵列）。
 */
export function draw3DPanoramicSkywayCelestialGoniometerArchway(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.72 - 304;
  const wy = -240 + Math.sin(t * 0.45 + 6.0) * 1.1;
  const wz = -390;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙拱门台基、皇家蓝二面折射角刻度基环与双皇家蓝支撑立柱
  s.push().scale(14.1, 2.0, 13.5);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.5, 0).rotateX(Math.PI * 0.5).scale(11.3, 11.3, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.5, 7.25, 0).scale(1.08, 6.0, 1.08);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜双星方位天球核心、流金晶棱光谱分度环、斜指游标测角准针与双雪羽观测翼
  s.push().translate(0, 8.75, 0).scale(8.0, 7.1, 8.0);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.15, 0).rotateX(Math.PI * 0.42).rotateZ(0.32).scale(11.25, 11.25, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.75, 0.5).rotateZ(-0.40).scale(0.84, 5.88, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.75, 8.35, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.9, 1.98, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 拱门顶冠北斗导星
  s.push().translate(0, 19.45, 0.4).scale(2.09);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 在云海远空域绘制独一无二的星束准直仪望海楼，以雪象牙望海楼座、皇家蓝平行光轴基准环与双立柱、星澜无穷远焦点天球核心、流金十字分划校光环、斜指准直汇聚镜筒、双雪羽观测翼及顶冠北斗金星锚定远景（单件唯一，零重复阵列）。
 */
export function draw3DPanoramicCloudSeaCelestialCollimatorBelvedere(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 312;
  const wy = 39 + Math.sin(t * 0.42 + 6.2) * 1.25;
  const wz = -316;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙望海楼座、皇家蓝平行光轴基准环与双皇家蓝立柱
  s.push().scale(14.0, 2.0, 13.4);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.45, 0).rotateX(Math.PI * 0.5).scale(11.2, 11.2, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.45, 7.15, 0).scale(1.06, 5.95, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜无穷远焦点天球核心、流金十字分划校光环、斜指准直汇聚镜筒与双雪羽观测翼
  s.push().translate(0, 8.65, 0).scale(8.0, 7.1, 8.0);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.05, 0).rotateX(Math.PI * 0.41).rotateZ(-0.28).scale(11.2, 11.2, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.65, 0.5).rotateZ(0.39).scale(0.84, 5.86, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.7, 8.25, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.88, 1.97, 0.93);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 望海楼顶冠北斗金星
  s.push().translate(0, 19.35, 0.4).scale(2.08);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 在天际高空域绘制独一无二的定天追星仪圆殿，以雪象牙圆殿台基、皇家蓝极轴半速驱动基环与双立柱、星澜零旋视场定天天球核心、流金双镜赤轴反射追星环、斜指赤纬副镜导光轴、双雪羽观测翼及顶冠北斗导星锚定高空远景（单件唯一，零重复阵列）。
 */
export function draw3DPanoramicSkywayCelestialCoelostatRotunda(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.71 + 314;
  const wy = -241 + Math.sin(t * 0.44 + 6.4) * 1.1;
  const wz = -392;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙圆殿台基、皇家蓝极轴半速驱动基环与双皇家蓝支撑立柱
  s.push().scale(14.1, 2.0, 13.5);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.5, 0).rotateX(Math.PI * 0.5).scale(11.3, 11.3, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.5, 7.25, 0).scale(1.08, 6.0, 1.08);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜零旋视场定天天球核心、流金双镜赤轴反射追星环、斜指赤纬副镜导光轴与双雪羽观测翼
  s.push().translate(0, 8.75, 0).scale(8.0, 7.1, 8.0);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.15, 0).rotateX(Math.PI * 0.42).rotateZ(0.30).scale(11.25, 11.25, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.75, 0.5).rotateZ(-0.39).scale(0.84, 5.88, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.75, 8.35, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.9, 1.98, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 圆殿顶冠北斗导星
  s.push().translate(0, 19.45, 0.4).scale(2.09);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 在云海远空域绘制独一无二的恒星导向镜仪观澜亭，以雪象牙亭座、皇家蓝傅科极轴联动基环与双立柱、星澜单镜追星天球核心、流金平卧固定光路导星环、斜指赤纬正切滑杆镜臂、双雪羽观测翼及顶冠北斗金星锚定远景（单件唯一，零重复阵列）。
 */
export function draw3DPanoramicCloudSeaCelestialSiderostatPavilion(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.27 + 322;
  const wy = 38 + Math.sin(t * 0.41 + 6.6) * 1.25;
  const wz = -318;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙亭座、皇家蓝傅科极轴联动基环与双皇家蓝立柱
  s.push().scale(14.0, 2.0, 13.4);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.45, 0).rotateX(Math.PI * 0.5).scale(11.2, 11.2, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.45, 7.15, 0).scale(1.06, 5.95, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜单镜追星天球核心、流金平卧固定光路导星环、斜指赤纬正切滑杆镜臂与双雪羽观测翼
  s.push().translate(0, 8.65, 0).scale(8.0, 7.1, 8.0);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.05, 0).rotateX(Math.PI * 0.41).rotateZ(-0.30).scale(11.2, 11.2, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.65, 0.5).rotateZ(0.38).scale(0.84, 5.86, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.7, 8.25, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.88, 1.97, 0.93);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 观澜亭顶冠北斗金星
  s.push().translate(0, 19.35, 0.4).scale(2.08);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天际定日导光星仪钟阁（Skyway Celestial Heliostat Belfry），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialHeliostatBelfry(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.72 - 324;
  const wy = -242 + Math.sin(t * 0.45 + 6.8) * 1.1;
  const wz = -394;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙钟阁台基、皇家蓝赤道钟驱基环与双皇家蓝极轴钟柱
  s.push().scale(13.8, 2.0, 13.2);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.45, 0).rotateX(Math.PI * 0.5).scale(11.1, 11.1, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.35, 7.15, 0).scale(1.06, 5.95, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜半角跟踪定日天球核心、流金半赤纬余角定日导光环、流金恒向极轴反射镜臂与双雪羽测光翼
  s.push().translate(0, 8.65, 0).scale(7.9, 7.0, 7.9);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.05, 0).rotateX(Math.PI * 0.39).rotateZ(0.31).scale(11.1, 11.1, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.7, 0.5).rotateZ(-0.36).scale(0.84, 5.88, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.6, 8.25, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.86, 1.96, 0.93);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 钟阁顶冠北斗金星
  s.push().translate(0, 19.35, 0.4).scale(2.08);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海天顶扇形测星仪穹塔（CloudSea Celestial ZenithSector Tower），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialZenithSectorTower(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 332;
  const wy = 39 + Math.sin(t * 0.42 + 7.0) * 1.25;
  const wz = -320;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙穹塔台基、皇家蓝天顶铅垂校平基环与双皇家蓝立柱
  s.push().scale(14.0, 2.0, 13.4);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.45, 0).rotateX(Math.PI * 0.5).scale(11.2, 11.2, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.45, 7.2, 0).scale(1.06, 6.0, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜光行差测星天球核心、流金高精度天顶扇形刻度弧环、竖直天顶镜筒与双雪羽测微翼
  s.push().translate(0, 8.7, 0).scale(8.0, 7.1, 8.0);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.1, 0).rotateX(Math.PI * 0.12).rotateZ(-0.26).scale(11.3, 11.3, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.8, 0.5).rotateZ(0.14).scale(0.84, 6.05, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.7, 8.3, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.88, 1.97, 0.93);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 穹塔顶冠天顶北斗金星
  s.push().translate(0, 19.45, 0.4).scale(2.10);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天际直射测日星仪圆殿（Skyway Celestial Pyrheliometer Rotunda），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialPyrheliometerRotunda(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.71 + 334;
  const wy = -241 + Math.sin(t * 0.44 + 7.2) * 1.1;
  const wz = -396;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙圆殿台基、皇家蓝准直光阑基环与双皇家蓝立柱
  s.push().scale(13.8, 2.0, 13.2);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.45, 0).rotateX(Math.PI * 0.5).scale(11.1, 11.1, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.35, 7.15, 0).scale(1.06, 5.95, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜银盘测日天球核心、流金直射辐照补偿环、准直测光长筒与双雪羽隔热翼
  s.push().translate(0, 8.65, 0).scale(7.9, 7.0, 7.9);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.05, 0).rotateX(Math.PI * 0.37).rotateZ(-0.29).scale(11.1, 11.1, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.75, 0.5).rotateZ(0.33).scale(0.84, 5.92, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.6, 8.25, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.86, 1.96, 0.93);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 圆殿顶冠晨晖北斗金星
  s.push().translate(0, 19.35, 0.4).scale(2.08);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海微热测星仪观星亭（CloudSea Celestial Bolometer Pavilion），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialBolometerPavilion(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.27 + 342;
  const wy = 38 + Math.sin(t * 0.41 + 7.4) * 1.25;
  const wz = -322;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙亭座、皇家蓝惠斯通电桥平衡基环与双皇家蓝立柱
  s.push().scale(14.0, 2.0, 13.4);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.45, 0).rotateX(Math.PI * 0.5).scale(11.2, 11.2, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.45, 7.15, 0).scale(1.06, 5.95, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜兰利铂带微热测星天球核心、流金红外星谱聚光环、微热检流导筒与双雪羽测光翼
  s.push().translate(0, 8.65, 0).scale(8.0, 7.1, 8.0);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.05, 0).rotateX(Math.PI * 0.40).rotateZ(0.28).scale(11.2, 11.2, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.7, 0.5).rotateZ(-0.34).scale(0.84, 5.90, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.7, 8.25, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.88, 1.97, 0.93);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 观星亭顶冠北斗金星
  s.push().translate(0, 19.35, 0.4).scale(2.08);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天际光化测星仪拱门（Skyway Celestial Actinometer Archway），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialActinometerArchway(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.72 - 344;
  const wy = -242 + Math.sin(t * 0.45 + 7.6) * 1.1;
  const wz = -398;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙拱门台基、皇家蓝赫歇尔光化计时基环与双皇家蓝立柱
  s.push().scale(13.8, 2.0, 13.2);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.45, 0).rotateX(Math.PI * 0.5).scale(11.1, 11.1, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.35, 7.15, 0).scale(1.06, 5.95, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜光化球泡天球核心、流金紫外星辉感光环、刻度毛细测光管与双雪羽遮光翼
  s.push().translate(0, 8.65, 0).scale(7.9, 7.0, 7.9);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.05, 0).rotateX(Math.PI * 0.38).rotateZ(0.30).scale(11.1, 11.1, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.75, 0.5).rotateZ(-0.35).scale(0.84, 5.90, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.6, 8.25, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.86, 1.96, 0.93);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 拱门顶冠北斗金星
  s.push().translate(0, 19.35, 0.4).scale(2.08);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海日冕星仪穹殿（CloudSea Celestial Coronagraph Dome），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialCoronagraphDome(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 352;
  const wy = 39 + Math.sin(t * 0.42 + 7.8) * 1.25;
  const wz = -324;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙穹殿台基、皇家蓝利奥光阑消衍射基环与双皇家蓝立柱
  s.push().scale(14.0, 2.0, 13.4);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.45, 0).rotateX(Math.PI * 0.5).scale(11.2, 11.2, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.45, 7.15, 0).scale(1.06, 5.95, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜日冕观测天球核心、流金人工日食遮光冕环、无杂光单透镜冕筒与双雪羽护光翼
  s.push().translate(0, 8.65, 0).scale(8.0, 7.1, 8.0);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.05, 0).rotateX(Math.PI * 0.39).rotateZ(-0.27).scale(11.2, 11.2, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.75, 0.5).rotateZ(0.32).scale(0.84, 5.92, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.7, 8.25, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.88, 1.97, 0.93);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 穹殿顶冠星冕北斗金星
  s.push().translate(0, 19.35, 0.4).scale(2.08);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天际观日棱镜星仪钟阁（Skyway Celestial Helioscope Belfry），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialHelioscopeBelfry(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.71 + 354;
  const wy = -241 + Math.sin(t * 0.44 + 8.0) * 1.1;
  const wz = -400;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙钟阁台基、皇家蓝赫歇尔楔镜散热基环与双皇家蓝立柱
  s.push().scale(13.8, 2.0, 13.2);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.45, 0).rotateX(Math.PI * 0.5).scale(11.1, 11.1, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.35, 7.15, 0).scale(1.06, 5.95, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜楔形棱镜减光天球核心、流金布儒斯特偏振调光环、斜置观日楔镜筒与双雪羽滤光翼
  s.push().translate(0, 8.65, 0).scale(7.9, 7.0, 7.9);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.05, 0).rotateX(Math.PI * 0.36).rotateZ(-0.31).scale(11.1, 11.1, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.75, 0.5).rotateZ(0.35).scale(0.84, 5.90, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.6, 8.25, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.86, 1.96, 0.93);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 钟阁顶冠北斗金星
  s.push().translate(0, 19.35, 0.4).scale(2.08);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海偏振测星仪望海楼（CloudSea Celestial Polarimeter Belvedere），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialPolarimeterBelvedere(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.27 + 362;
  const wy = 38 + Math.sin(t * 0.41 + 8.2) * 1.25;
  const wz = -326;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙望海楼台基、皇家蓝阿拉戈双折射检偏基环与双皇家蓝立柱
  s.push().scale(14.0, 2.0, 13.4);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.45, 0).rotateX(Math.PI * 0.5).scale(11.2, 11.2, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.45, 7.15, 0).scale(1.06, 5.95, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜方解石星光偏振天球核心、流金尼科尔棱镜刻度盘环、偏振角测微镜筒与双雪羽观测翼
  s.push().translate(0, 8.65, 0).scale(8.0, 7.1, 8.0);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.05, 0).rotateX(Math.PI * 0.41).rotateZ(0.29).scale(11.2, 11.2, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.75, 0.5).rotateZ(-0.33).scale(0.84, 5.92, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.7, 8.25, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.88, 1.97, 0.93);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 望海楼顶冠北斗金星
  s.push().translate(0, 19.35, 0.4).scale(2.08);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天际恒星干涉测星仪长桥（Skyway Celestial Interferometer Bridge），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialInterferometerBridge(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.72 - 364;
  const wy = -242 + Math.sin(t * 0.45 + 8.4) * 1.1;
  const wz = -402;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙干涉桥座、皇家蓝迈克耳孙等光程基线环与双皇家蓝外置反射立柱
  s.push().scale(14.2, 2.0, 13.2);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.45, 0).rotateX(Math.PI * 0.5).scale(11.4, 11.4, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.55, 7.15, 0).scale(1.06, 5.95, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜相干条纹合束天球核心、流金二十英尺双缝基线干涉环、合束测微镜筒与双雪羽集光翼
  s.push().translate(0, 8.65, 0).scale(7.9, 7.0, 7.9);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.05, 0).rotateX(Math.PI * 0.38).rotateZ(-0.28).scale(11.3, 11.3, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.75, 0.5).rotateZ(0.32).scale(0.84, 5.90, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.8, 8.25, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.92, 1.98, 0.93);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 长桥顶冠北斗金星
  s.push().translate(0, 19.35, 0.4).scale(2.08);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海闪烁比对测星仪观星阁（Cloud-Sea Celestial Blink Comparator Pavilion），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialBlinkComparatorPavilion(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 372;
  const wy = 39 + Math.sin(t * 0.42 + 8.6) * 1.25;
  const wz = -328;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙观星阁基座、皇家蓝双干版比对滑台环与双皇家蓝星图底片托柱
  s.push().scale(14.0, 2.0, 13.0);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.45, 0).rotateX(Math.PI * 0.5).scale(11.3, 11.3, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.35, 7.1, 0).scale(1.05, 5.9, 1.05);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜交替快门分光天球核心、流金行星自行比对刻度环、双目闪比目镜筒与双雪羽快门翼
  s.push().translate(0, 8.65, 0).scale(7.85, 6.95, 7.85);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.05, 0).rotateX(Math.PI * 0.37).rotateZ(0.29).scale(11.2, 11.2, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.75, 0.5).rotateZ(-0.31).scale(0.84, 5.88, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.75, 8.25, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.90, 1.98, 0.93);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 观星阁顶冠北斗金星
  s.push().translate(0, 19.35, 0.4).scale(2.08);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天际单色光日像测星仪圆殿（Skyway Celestial Spectroheliograph Rotunda），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialSpectroheliographRotunda(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.71 + 374;
  const wy = -241 + Math.sin(t * 0.44 + 8.8) * 1.1;
  const wz = -404;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙圆殿基座、皇家蓝双狭缝同步扫描滑环与双皇家蓝准直摄谱立柱
  s.push().scale(14.1, 2.0, 13.1);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.45, 0).rotateX(Math.PI * 0.5).scale(11.35, 11.35, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.45, 7.12, 0).scale(1.05, 5.92, 1.05);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜单色谱线日面天球核心、流金衍射光栅日像刻度环、出射狭缝摄谱镜筒与双雪羽引光翼
  s.push().translate(0, 8.65, 0).scale(7.88, 6.98, 7.88);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.05, 0).rotateX(Math.PI * 0.38).rotateZ(-0.29).scale(11.25, 11.25, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.75, 0.5).rotateZ(0.31).scale(0.84, 5.89, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.78, 8.25, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.91, 1.98, 0.93);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 圆殿顶冠北斗金星
  s.push().translate(0, 19.35, 0.4).scale(2.08);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海星云散射测光仪观潮亭（Cloud-Sea Celestial Nephelometer Pavilion），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialNephelometerPavilion(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.27 + 382;
  const wy = 38 + Math.sin(t * 0.43 + 9.0) * 1.25;
  const wz = -330;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙观潮亭基座、皇家蓝直角散射测角环与双皇家蓝暗场消光基准立柱
  s.push().scale(14.0, 2.0, 13.0);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.45, 0).rotateX(Math.PI * 0.5).scale(11.3, 11.3, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.38, 7.1, 0).scale(1.05, 5.9, 1.05);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜丁达尔散射星云天球核心、流金前向散射光度环、正交测光镜筒与双雪羽聚雾翼
  s.push().translate(0, 8.65, 0).scale(7.86, 6.96, 7.86);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.05, 0).rotateX(Math.PI * 0.37).rotateZ(0.30).scale(11.22, 11.22, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.75, 0.5).rotateZ(-0.32).scale(0.84, 5.88, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.76, 8.25, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.90, 1.98, 0.93);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 观潮亭顶冠北斗金星
  s.push().translate(0, 19.35, 0.4).scale(2.08);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天际微密度测星仪钟阁（Skyway Celestial Microdensitometer Belfry），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialMicrodensitometerBelfry(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.72 - 384;
  const wy = -242 + Math.sin(t * 0.45 + 9.2) * 1.1;
  const wz = -406;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙钟阁基座、皇家蓝光劈星图扫描滑台环与双皇家蓝微缝基准光路立柱
  s.push().scale(14.1, 2.0, 13.1);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.45, 0).rotateX(Math.PI * 0.5).scale(11.35, 11.35, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.46, 7.12, 0).scale(1.05, 5.92, 1.05);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜谱线黑度平衡天球核心、流金零位光度比对刻度环、微束测密镜筒与双雪羽参比翼
  s.push().translate(0, 8.65, 0).scale(7.88, 6.98, 7.88);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.05, 0).rotateX(Math.PI * 0.38).rotateZ(-0.30).scale(11.25, 11.25, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.75, 0.5).rotateZ(0.32).scale(0.84, 5.90, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.78, 8.25, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.91, 1.98, 0.93);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 钟阁顶冠北斗金星
  s.push().translate(0, 19.35, 0.4).scale(2.08);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海分光光度测星仪穹殿（Cloud-Sea Celestial Spectrophotometer Dome），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialSpectrophotometerDome(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 392;
  const wy = 39 + Math.sin(t * 0.42 + 9.4) * 1.25;
  const wz = -332;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙穹殿基座、皇家蓝棱镜色散光度比对环与双皇家蓝单色准直参比立柱
  s.push().scale(14.0, 2.0, 13.0);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.45, 0).rotateX(Math.PI * 0.5).scale(11.3, 11.3, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.38, 7.1, 0).scale(1.05, 5.9, 1.05);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜连续光谱能量天球核心、流金波段星等刻度环、分光检偏目镜筒与双雪羽集光翼
  s.push().translate(0, 8.65, 0).scale(7.86, 6.96, 7.86);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.05, 0).rotateX(Math.PI * 0.37).rotateZ(0.31).scale(11.22, 11.22, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.75, 0.5).rotateZ(-0.31).scale(0.84, 5.88, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.76, 8.25, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.90, 1.98, 0.93);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 穹殿顶冠北斗金星
  s.push().translate(0, 19.35, 0.4).scale(2.08);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天际太阳照相测星仪拱门（Skyway Celestial Photoheliograph Archway），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialPhotoheliographArchway(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.71 + 394;
  const wy = -241 + Math.sin(t * 0.44 + 9.6) * 1.1;
  const wz = -408;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙拱门基座、皇家蓝赤道日面底片匣环与双皇家蓝瞬时落闸快门立柱
  s.push().scale(14.1, 2.0, 13.1);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.45, 0).rotateX(Math.PI * 0.5).scale(11.35, 11.35, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.46, 7.12, 0).scale(1.05, 5.92, 1.05);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜日面经纬定格天球核心、流金十字丝日心坐标环、二次放大摄日镜筒与双雪羽遮光翼
  s.push().translate(0, 8.65, 0).scale(7.88, 6.98, 7.88);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.05, 0).rotateX(Math.PI * 0.38).rotateZ(-0.31).scale(11.25, 11.25, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.75, 0.5).rotateZ(0.31).scale(0.84, 5.90, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.78, 8.25, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.91, 1.98, 0.93);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 拱门顶冠北斗金星
  s.push().translate(0, 19.35, 0.4).scale(2.08);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海天体照相测星仪望星楼（Cloud-Sea Celestial Astrograph Belvedere），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialAstrographBelvedere(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.27 + 402;
  const wy = 38 + Math.sin(t * 0.43 + 9.8) * 1.25;
  const wz = -334;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙望星楼基座、皇家蓝双联摄星导星赤道抱环与双皇家蓝摄星导星折射立柱
  s.push().scale(14.0, 2.0, 13.0);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.45, 0).rotateX(Math.PI * 0.5).scale(11.3, 11.3, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.4, 7.1, 0).scale(1.05, 5.9, 1.05);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜广域天图格网天球核心、流金标准天体测量坐标环、双联天体照相镜筒与双雪羽平场集光翼
  s.push().translate(0, 8.65, 0).scale(7.86, 6.96, 7.86);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.05, 0).rotateX(Math.PI * 0.37).rotateZ(0.30).scale(11.22, 11.22, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.75, 0.5).rotateZ(-0.32).scale(0.84, 5.88, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.76, 8.25, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.90, 1.98, 0.93);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 望星楼顶冠北斗金星
  s.push().translate(0, 19.35, 0.4).scale(2.08);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天际星光辐射测星仪圆殿（Skyway Celestial Radiometer Rotunda），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialRadiometerRotunda(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.72 - 404;
  const wy = -242 + Math.sin(t * 0.45 + 10.0) * 1.1;
  const wz = -410;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙圆殿基座、皇家蓝石英悬丝真空钟罩环与双皇家蓝风叶平衡悬柱
  s.push().scale(14.1, 2.0, 13.1);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.45, 0).rotateX(Math.PI * 0.5).scale(11.35, 11.35, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.46, 7.12, 0).scale(1.05, 5.92, 1.05);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜恒星光压风叶天球核心、流金四叶扭秤偏转刻度环、反射读数望远镜筒与双雪羽集热翼
  s.push().translate(0, 8.65, 0).scale(7.88, 6.98, 7.88);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.05, 0).rotateX(Math.PI * 0.38).rotateZ(-0.30).scale(11.25, 11.25, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.75, 0.5).rotateZ(0.32).scale(0.84, 5.90, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.78, 8.25, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.91, 1.98, 0.93);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 圆殿顶冠北斗金星
  s.push().translate(0, 19.35, 0.4).scale(2.08);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海恒星磁像测星仪观澜亭（CloudSea Celestial Magnetograph Pavilion），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialMagnetographPavilion(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 412;
  const wy = 39 + Math.sin(t * 0.42 + 10.2) * 1.25;
  const wz = -336;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙观澜亭基台、皇家蓝巴布科克电光调制磁环与双皇家蓝塞曼差分偏振立柱
  s.push().scale(14.2, 2.0, 13.2);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.48, 0).rotateX(Math.PI * 0.5).scale(11.42, 11.42, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.52, 7.16, 0).scale(1.06, 5.95, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜恒星磁场偏振天球核心、流金塞曼裂线磁像光栅环、磁像分光检偏镜筒与双雪羽圆偏振集束翼
  s.push().translate(0, 8.70, 0).scale(7.92, 7.02, 7.92);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.10, 0).rotateX(Math.PI * 0.36).rotateZ(0.28).scale(11.32, 11.32, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.82, 0.5).rotateZ(-0.30).scale(0.85, 5.94, 0.85);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.84, 8.30, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.94, 2.00, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 观澜亭顶冠北斗金星
  s.push().translate(0, 19.42, 0.4).scale(2.10);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天际太阳测微星仪钟阁（Skyway Celestial Heliomicrometer Belfry），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialHeliomicrometerBelfry(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.71 + 414;
  const wy = -241 + Math.sin(t * 0.44 + 10.4) * 1.1;
  const wz = -412;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙钟阁基座、皇家蓝海尔球面投影托环与双皇家蓝十字丝游标测微立柱
  s.push().scale(14.15, 2.0, 13.15);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.46, 0).rotateX(Math.PI * 0.5).scale(11.38, 11.38, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.48, 7.14, 0).scale(1.05, 5.94, 1.05);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜日面经纬投影天球核心、流金日球坐标分划刻度环、双丝投影测微镜筒与双雪羽日缘校光翼
  s.push().translate(0, 8.68, 0).scale(7.90, 7.00, 7.90);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.08, 0).rotateX(Math.PI * 0.37).rotateZ(-0.29).scale(11.28, 11.28, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.78, 0.5).rotateZ(0.31).scale(0.84, 5.92, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.80, 8.28, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.92, 1.99, 0.93);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 钟阁顶冠北斗金星
  s.push().translate(0, 19.38, 0.4).scale(2.09);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海长波夜空测星仪观夜阁（CloudSea Celestial Pyrgeometer Belvedere），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialPyrgeometerBelvedere(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.27 + 422;
  const wy = 38 + Math.sin(t * 0.43 + 10.6) * 1.25;
  const wz = -338;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙观夜阁基台、皇家蓝埃斯特朗镀金热电堆托环与双皇家蓝夜空辐射补偿立柱
  s.push().scale(14.25, 2.0, 13.25);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.48, 0).rotateX(Math.PI * 0.5).scale(11.45, 11.45, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.54, 7.18, 0).scale(1.06, 5.96, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜夜空长波热流天球核心、流金硅罩长波视场光阑环、电流热补偿准直镜筒与双雪羽晴夜护温翼
  s.push().translate(0, 8.72, 0).scale(7.94, 7.04, 7.94);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.12, 0).rotateX(Math.PI * 0.36).rotateZ(0.29).scale(11.34, 11.34, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.84, 0.5).rotateZ(-0.31).scale(0.85, 5.95, 0.85);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.86, 8.32, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.95, 2.00, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 观夜阁顶冠北斗金星
  s.push().translate(0, 19.45, 0.4).scale(2.10);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天际晴空温差测星仪圆殿（Skyway Celestial Aethrioscope Rotunda），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialAethrioscopeRotunda(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.72 - 424;
  const wy = -242 + Math.sin(t * 0.45 + 10.8) * 1.1;
  const wz = -414;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙圆殿基座、皇家蓝莱斯利抛物金碗托环与双皇家蓝差分气球U管立柱
  s.push().scale(14.2, 2.0, 13.2);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.47, 0).rotateX(Math.PI * 0.5).scale(11.40, 11.40, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.50, 7.15, 0).scale(1.05, 5.95, 1.05);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜天顶澄明温差天球核心、流金焦点气球差分刻度环、天顶澄空准直镜筒与双雪羽抛光聚温翼
  s.push().translate(0, 8.70, 0).scale(7.91, 7.01, 7.91);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.10, 0).rotateX(Math.PI * 0.38).rotateZ(-0.28).scale(11.30, 11.30, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.80, 0.5).rotateZ(0.30).scale(0.84, 5.93, 0.84);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.82, 8.29, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.93, 1.99, 0.93);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 圆殿顶冠北斗金星
  s.push().translate(0, 19.40, 0.4).scale(2.09);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海天穹蔚蓝度测天仪观海亭（CloudSea Celestial Cyanometer Pavilion），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialCyanometerPavilion(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 432;
  const wy = 39 + Math.sin(t * 0.42 + 11.0) * 1.25;
  const wz = -340;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙观海亭基台、皇家蓝索绪尔五十三阶普鲁士蓝比色环与双皇家蓝天顶地平比色立柱
  s.push().scale(14.3, 2.0, 13.3);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.49, 0).rotateX(Math.PI * 0.5).scale(11.48, 11.48, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.56, 7.20, 0).scale(1.06, 5.98, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜瑞利澄蓝天穹核心、流金五十三格蔚蓝度游标环、天顶澄色窥视镜筒与双雪羽高山散光校色翼
  s.push().translate(0, 8.74, 0).scale(7.96, 7.06, 7.96);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.14, 0).rotateX(Math.PI * 0.36).rotateZ(0.30).scale(11.36, 11.36, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.86, 0.5).rotateZ(-0.30).scale(0.85, 5.96, 0.85);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.88, 8.34, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.96, 2.01, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 观海亭顶冠北斗金星
  s.push().translate(0, 19.48, 0.4).scale(2.11);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天际大气透光度测天仪拱门（Skyway Celestial Diaphanometer Archway），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialDiaphanometerArchway(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.71 + 434;
  const wy = -241 + Math.sin(t * 0.44 + 11.2) * 1.1;
  const wz = -416;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙拱门基座、皇家蓝索绪尔同心消光靶环与双皇家蓝澄空测距立柱
  s.push().scale(14.25, 2.0, 13.25);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.48, 0).rotateX(Math.PI * 0.5).scale(11.44, 11.44, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.52, 7.16, 0).scale(1.06, 5.96, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜大气星光透过率天球核心、流金同心消隐阈值游标环、透光消隐比测镜筒与双雪羽澄平准直翼
  s.push().translate(0, 8.72, 0).scale(7.93, 7.03, 7.93);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.12, 0).rotateX(Math.PI * 0.37).rotateZ(-0.29).scale(11.33, 11.33, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.83, 0.5).rotateZ(0.31).scale(0.85, 5.94, 0.85);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.85, 8.31, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.95, 2.00, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 拱门顶冠北斗金星
  s.push().translate(0, 19.44, 0.4).scale(2.10);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海夜露凝星仪观露亭（CloudSea Celestial Drosometer Pavilion），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialDrosometerPavilion(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.27 + 442;
  const wy = 38 + Math.sin(t * 0.43 + 11.4) * 1.25;
  const wz = -342;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙观露亭基台、皇家蓝威尔斯晴夜集露衡环与双皇家蓝微重悬丝立柱
  s.push().scale(14.3, 2.0, 13.3);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.49, 0).rotateX(Math.PI * 0.5).scale(11.46, 11.46, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.55, 7.19, 0).scale(1.06, 5.97, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜晴夜露点凝华天球核心、流金毫克凝露游标环、星露折光读数镜筒与双雪羽羽绒承露翼
  s.push().translate(0, 8.73, 0).scale(7.95, 7.05, 7.95);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.13, 0).rotateX(Math.PI * 0.36).rotateZ(0.28).scale(11.35, 11.35, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.85, 0.5).rotateZ(-0.31).scale(0.85, 5.95, 0.85);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.87, 8.33, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.95, 2.00, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 观露亭顶冠北斗金星
  s.push().translate(0, 19.46, 0.4).scale(2.10);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天际云雾蒸散测天仪钟阁（Skyway Celestial Atmometer Belfry），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialAtmometerBelfry(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.72 - 444;
  const wy = -242 + Math.sin(t * 0.45 + 11.6) * 1.1;
  const wz = -418;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙钟阁基座、皇家蓝莱斯利陶球水汽托环与双皇家蓝毛细弯月面标尺立柱
  s.push().scale(14.25, 2.0, 13.25);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.48, 0).rotateX(Math.PI * 0.5).scale(11.44, 11.44, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.53, 7.17, 0).scale(1.06, 5.96, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜云霭水汽蒸散天球核心、流金蒸散通量游标刻度环、毛细读数窥测镜筒与双雪羽天风导流翼
  s.push().translate(0, 8.72, 0).scale(7.94, 7.04, 7.94);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.12, 0).rotateX(Math.PI * 0.37).rotateZ(-0.29).scale(11.34, 11.34, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.84, 0.5).rotateZ(0.30).scale(0.85, 5.95, 0.85);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.86, 8.32, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.95, 2.00, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 钟阁顶冠北斗金星
  s.push().translate(0, 19.45, 0.4).scale(2.10);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海星冕衍射测微仪望星穹阁（CloudSea Celestial Eriometer Dome），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialEriometerDome(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 452;
  const wy = 39 + Math.sin(t * 0.42 + 11.8) * 1.25;
  const wz = -344;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙望星穹阁基台、皇家蓝托马斯·扬环孔衍射靶环与双皇家蓝滑轨测微标尺立柱
  s.push().scale(14.35, 2.0, 13.35);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.50, 0).rotateX(Math.PI * 0.5).scale(11.50, 11.50, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.58, 7.21, 0).scale(1.06, 5.98, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜星冕光晕衍射天球核心、流金同心衍射华环测微圈、针孔星冕测径镜筒与双雪羽云滴散光翼
  s.push().translate(0, 8.75, 0).scale(7.98, 7.08, 7.98);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.15, 0).rotateX(Math.PI * 0.36).rotateZ(0.29).scale(11.38, 11.38, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.88, 0.5).rotateZ(-0.30).scale(0.85, 5.97, 0.85);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.90, 8.35, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.97, 2.01, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 望星穹阁顶冠北斗金星
  s.push().translate(0, 19.50, 0.4).scale(2.12);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天际凝结核霞彩测天仪圆殿（Skyway Celestial Koniscope Rotunda），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialKoniscopeRotunda(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.71 + 454;
  const wy = -241 + Math.sin(t * 0.44 + 12.0) * 1.1;
  const wz = -420;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙圆殿基座、皇家蓝艾特肯绝热膨胀云室托环与双皇家蓝抽气气压立柱
  s.push().scale(14.3, 2.0, 13.3);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.49, 0).rotateX(Math.PI * 0.5).scale(11.46, 11.46, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.54, 7.18, 0).scale(1.06, 5.96, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜高空凝结核霞彩天球核心、流金暮曙色阶干涉刻度环、磨砂透光观色镜筒与双雪羽净空导气翼
  s.push().translate(0, 8.73, 0).scale(7.95, 7.05, 7.95);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.13, 0).rotateX(Math.PI * 0.37).rotateZ(-0.30).scale(11.35, 11.35, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.85, 0.5).rotateZ(0.31).scale(0.85, 5.96, 0.85);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.88, 8.33, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.96, 2.00, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 圆殿顶冠北斗金星
  s.push().translate(0, 19.47, 0.4).scale(2.11);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海星光闪烁测天仪观星亭（CloudSea Celestial Scintillometer Pavilion），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialScintillometerPavilion(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.27 + 462;
  const wy = 38 + Math.sin(t * 0.43 + 12.2) * 1.25;
  const wz = -346;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙观星亭基台、皇家蓝蒙蒂尼旋斜棱盘托环与双皇家蓝闪频计数立柱
  s.push().scale(14.35, 2.0, 13.35);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.50, 0).rotateX(Math.PI * 0.5).scale(11.49, 11.49, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.57, 7.20, 0).scale(1.06, 5.98, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜恒星闪烁色弧天球核心、流金圆迹闪频游标环、旋镜目视测星镜筒与双雪羽宁流稳像翼
  s.push().translate(0, 8.74, 0).scale(7.97, 7.07, 7.97);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.14, 0).rotateX(Math.PI * 0.36).rotateZ(0.30).scale(11.37, 11.37, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.87, 0.5).rotateZ(-0.31).scale(0.85, 5.96, 0.85);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.89, 8.34, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.96, 2.01, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 观星亭顶冠北斗金星
  s.push().translate(0, 19.49, 0.4).scale(2.11);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天际照相计时测星仪钟阁（Skyway Celestial Photochronograph Belfry），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialPhotochronographBelfry(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.72 - 464;
  const wy = -242 + Math.sin(t * 0.45 + 12.4) * 1.1;
  const wz = -422;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙钟阁基座、皇家蓝法尔盖特电磁快门摆托环与双皇家蓝恒星时继电立柱
  s.push().scale(14.3, 2.0, 13.3);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.49, 0).rotateX(Math.PI * 0.5).scale(11.47, 11.47, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.55, 7.19, 0).scale(1.06, 5.97, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜子午过星照相计时天球核心、流金零人差断续星迹刻度环、遮光栅中天照计镜筒与双雪羽恒星擒纵护翼
  s.push().translate(0, 8.74, 0).scale(7.96, 7.06, 7.96);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.14, 0).rotateX(Math.PI * 0.37).rotateZ(-0.29).scale(11.36, 11.36, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.86, 0.5).rotateZ(0.30).scale(0.85, 5.96, 0.85);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.88, 8.34, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.96, 2.01, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 钟阁顶冠北斗金星
  s.push().translate(0, 19.48, 0.4).scale(2.11);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海云镜测速星仪观云阁（CloudSea Celestial Nephoscope Belvedere），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialNephoscopeBelvedere(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 472;
  const wy = 39 + Math.sin(t * 0.42 + 12.6) * 1.25;
  const wz = -348;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙观云阁基台、皇家蓝芬曼同心方位云镜环与双皇家蓝贝松梳齿仰角立柱
  s.push().scale(14.38, 2.0, 13.38);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.50, 0).rotateX(Math.PI * 0.5).scale(11.51, 11.51, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.59, 7.21, 0).scale(1.06, 5.99, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜高云漂移映镜天球核心、流金三百六十度云向罗经环、垂立定星窥表镜筒与双雪羽高空测风翼
  s.push().translate(0, 8.76, 0).scale(7.99, 7.09, 7.99);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.16, 0).rotateX(Math.PI * 0.36).rotateZ(0.29).scale(11.39, 11.39, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.89, 0.5).rotateZ(-0.30).scale(0.85, 5.98, 0.85);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.91, 8.35, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.97, 2.01, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 观云阁顶冠北斗金星
  s.push().translate(0, 19.51, 0.4).scale(2.12);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天际月面经纬测绘星仪圆亭（Skyway Celestial Selenograph Rotunda），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialSelenographRotunda(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.29 + 478;
  const wy = 41 + Math.sin(t * 0.42 + 12.7) * 1.25;
  const wz = -352;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙圆亭基台、皇家蓝月面经纬赤道圈环与双皇家蓝立柱
  s.push().scale(14.42, 2.0, 13.42);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.52, 0).rotateX(Math.PI * 0.5).scale(11.55, 11.55, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.63, 7.23, 0).scale(1.06, 6.01, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜月海测绘天球核心、流金三百六十度月面经纬刻度环、定星测绘镜筒与双雪羽月潮平仪翼
  s.push().translate(0, 8.78, 0).scale(8.02, 7.12, 8.02);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.18, 0).rotateX(Math.PI * 0.36).rotateZ(-0.29).scale(11.42, 11.42, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.92, 0.5).rotateZ(0.30).scale(0.85, 6.00, 0.85);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.95, 8.37, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.98, 2.02, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 圆亭顶冠北斗金星
  s.push().translate(0, 19.55, 0.4).scale(2.13);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海星距测微星仪飞阁（CloudSea Celestial Astromicrometer Pavilion），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialAstromicrometerPavilion(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 486;
  const wy = 39 + Math.sin(t * 0.42 + 12.8) * 1.25;
  const wz = -354;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙飞阁基台、皇家蓝星距双丝测微环与双皇家蓝立柱
  s.push().scale(14.45, 2.0, 13.45);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.54, 0).rotateX(Math.PI * 0.5).scale(11.58, 11.58, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.66, 7.25, 0).scale(1.06, 6.03, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜角距测微天球核心、流金螺旋游标刻度环、双星测微镜筒与双雪羽光微平仪翼
  s.push().translate(0, 8.80, 0).scale(8.05, 7.15, 8.05);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.20, 0).rotateX(Math.PI * 0.36).rotateZ(0.29).scale(11.45, 11.45, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.95, 0.5).rotateZ(-0.30).scale(0.85, 6.02, 0.85);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 14.98, 8.39, 0.6).rotateZ(wSide * -0.22).scale(wSide * 4.99, 2.02, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 飞阁顶冠北斗金星
  s.push().translate(0, 19.58, 0.4).scale(2.14);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天际气压自记星仪钟阁（Skyway Celestial Barograph Belfry），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialBarographBelfry(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.29 + 492;
  const wy = 41 + Math.sin(t * 0.42 + 12.9) * 1.25;
  const wz = -356;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙钟阁基台、皇家蓝空盒气压膜片环与双皇家蓝立柱
  s.push().scale(14.48, 2.0, 13.48);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.56, 0).rotateX(Math.PI * 0.5).scale(11.61, 11.61, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.69, 7.27, 0).scale(1.06, 6.05, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜自记气压鼓芯天球核心、流金百帕等压刻度环、双臂记压指针筒与双雪羽晴雨平仪翼
  s.push().translate(0, 8.82, 0).scale(8.08, 7.18, 8.08);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.22, 0).rotateX(Math.PI * 0.36).rotateZ(-0.29).scale(11.48, 11.48, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.98, 0.5).rotateZ(0.30).scale(0.85, 6.04, 0.85);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 15.01, 8.41, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.00, 2.02, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 钟阁顶冠北斗金星
  s.push().translate(0, 19.61, 0.4).scale(2.15);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海风速自记星仪观云阁（CloudSea Celestial Anemograph Belvedere），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialAnemographBelvedere(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 498;
  const wy = 39 + Math.sin(t * 0.42 + 13.0) * 1.25;
  const wz = -358;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙观云阁基台、皇家蓝风向罗经环与双皇家蓝立柱
  s.push().scale(14.51, 2.0, 13.51);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.58, 0).rotateX(Math.PI * 0.5).scale(11.64, 11.64, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.72, 7.29, 0).scale(1.06, 6.07, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜四杯风速记时天球核心、流金风程刻度环、测风动压镜筒与双雪羽风向尾翼
  s.push().translate(0, 8.84, 0).scale(8.11, 7.21, 8.11);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.24, 0).rotateX(Math.PI * 0.36).rotateZ(0.29).scale(11.51, 11.51, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 12.01, 0.5).rotateZ(-0.30).scale(0.85, 6.06, 0.85);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 15.04, 8.43, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.01, 2.02, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 观云阁顶冠北斗金星
  s.push().translate(0, 19.64, 0.4).scale(2.16);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天际湿度自记星仪圆亭（Skyway Celestial Hygrograph Rotunda），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialHygrographRotunda(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.29 + 506;
  const wy = 41 + Math.sin(t * 0.42 + 13.1) * 1.25;
  const wz = -360;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙圆亭基台、皇家蓝毛发湿度张力环与双皇家蓝立柱
  s.push().scale(14.54, 2.0, 13.54);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.60, 0).rotateX(Math.PI * 0.5).scale(11.67, 11.67, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.75, 7.31, 0).scale(1.06, 6.09, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜露点自记鼓芯天球核心、流金相对湿度百分刻度环、测湿感湿镜筒与双雪羽澄露平仪翼
  s.push().translate(0, 8.86, 0).scale(8.14, 7.24, 8.14);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.26, 0).rotateX(Math.PI * 0.36).rotateZ(-0.29).scale(11.54, 11.54, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 12.04, 0.5).rotateZ(0.30).scale(0.85, 6.08, 0.85);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 15.07, 8.45, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.02, 2.02, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 圆亭顶冠北斗金星
  s.push().translate(0, 19.67, 0.4).scale(2.17);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海温度自记星仪飞阁（CloudSea Celestial Thermograph Pavilion），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialThermographPavilion(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 512;
  const wy = 39 + Math.sin(t * 0.42 + 13.2) * 1.25;
  const wz = -362;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙飞阁基台、皇家蓝双金属测温感环与双皇家蓝立柱
  s.push().scale(14.57, 2.0, 13.57);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.62, 0).rotateX(Math.PI * 0.5).scale(11.70, 11.70, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.78, 7.33, 0).scale(1.06, 6.11, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜昼夜温澜自记天球核心、流金开尔文等温刻度环、定温感温镜筒与双雪羽暖春平仪翼
  s.push().translate(0, 8.88, 0).scale(8.17, 7.27, 8.17);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.28, 0).rotateX(Math.PI * 0.36).rotateZ(0.29).scale(11.57, 11.57, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 12.07, 0.5).rotateZ(-0.30).scale(0.85, 6.10, 0.85);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 15.10, 8.47, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.03, 2.02, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 飞阁顶冠北斗金星
  s.push().translate(0, 19.70, 0.4).scale(2.18);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天际雨量自记星仪钟阁（Skyway Celestial Pluviograph Belfry），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialPluviographBelfry(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.29 + 520;
  const wy = 41 + Math.sin(t * 0.42 + 13.3) * 1.25;
  const wz = -364;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙钟阁基台、皇家蓝虹吸集雨承水环与双皇家蓝立柱
  s.push().scale(14.60, 2.0, 13.60);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.64, 0).rotateX(Math.PI * 0.5).scale(11.73, 11.73, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.81, 7.35, 0).scale(1.06, 6.13, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜翻斗自记雨量天球核心、流金毫米降水刻度环、导雨量筒镜筒与双雪羽霁雨平仪翼
  s.push().translate(0, 8.90, 0).scale(8.20, 7.30, 8.20);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.30, 0).rotateX(Math.PI * 0.36).rotateZ(-0.29).scale(11.60, 11.60, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 12.10, 0.5).rotateZ(0.30).scale(0.85, 6.12, 0.85);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 15.13, 8.49, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.04, 2.02, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 钟阁顶冠北斗金星
  s.push().translate(0, 19.73, 0.4).scale(2.19);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海日射自记星仪观云阁（CloudSea Celestial Actinograph Belvedere），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialActinographBelvedere(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 526;
  const wy = 39 + Math.sin(t * 0.42 + 13.4) * 1.25;
  const wz = -366;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙观云阁基台、皇家蓝黑白片双金属日射环与双皇家蓝立柱
  s.push().scale(14.63, 2.0, 13.63);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.66, 0).rotateX(Math.PI * 0.5).scale(11.76, 11.76, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.84, 7.37, 0).scale(1.06, 6.15, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜总辐射自记天球核心、流金卡路里日照刻度环、日射聚光镜筒与双雪羽晴阳平仪翼
  s.push().translate(0, 8.92, 0).scale(8.23, 7.33, 8.23);
  r.draw('sphere', coreCol, { alpha: 0.88, emissive: fullDawn ? 0.96 : 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.32, 0).rotateX(Math.PI * 0.36).rotateZ(0.29).scale(11.63, 11.63, 0.90);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(0, 12.13, 0.5).rotateZ(-0.30).scale(0.85, 6.14, 0.85);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 15.16, 8.51, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.05, 2.02, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 观云阁顶冠北斗金星
  s.push().translate(0, 19.76, 0.4).scale(2.20);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天途太阳辐射自记星仪穹阁（Skyway Celestial Solarigraph Rotunda），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialSolarigraphRotunda(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.29 + 534;
  const wy = 41 + Math.sin(t * 0.42 + 13.5) * 1.25;
  const wz = -368;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙穹阁基台、皇家蓝感温双弧环与双皇家蓝立柱
  s.push().scale(14.70, 2.0, 13.70);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.68, 0).rotateX(Math.PI * 0.5).scale(11.82, 11.82, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.88, 7.40, 0).scale(1.06, 6.18, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜太阳辐射自记穹核、流金日曝刻度环、日曝自记笔柱与双雪羽晴阳平仪翼
  s.push().translate(0, 8.95, 0).scale(8.26, 7.36, 8.26);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.52, 0.3).rotateX(0.32).scale(9.64, 9.64, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 12.16, 0.5).rotateZ(0.28).scale(0.85, 6.16, 0.85);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 15.20, 8.54, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.08, 2.04, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 穹阁顶冠北斗金星
  s.push().translate(0, 19.82, 0.4).scale(2.21);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海反照率自记星仪华亭（CloudSea Celestial Albedometer Pavilion），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialAlbedometerPavilion(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 542;
  const wy = 42 + Math.sin(t * 0.42 + 13.7) * 1.25;
  const wz = -370;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙华亭基台、皇家蓝上下半球反照率校准环与双皇家蓝立柱
  s.push().scale(14.76, 2.0, 13.76);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.70, 0).rotateX(Math.PI * 0.5).scale(11.88, 11.88, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.92, 7.42, 0).scale(1.06, 6.20, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜反照率双穹核、流金漫射刻度环、反照测杆与双雪羽晴空平仪翼
  s.push().translate(0, 8.98, 0).scale(8.30, 7.38, 8.30);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.56, 0.3).rotateX(0.32).scale(9.68, 9.68, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 12.22, 0.5).rotateZ(0.28).scale(0.86, 6.20, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 15.28, 8.58, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.12, 2.05, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 华亭顶冠北斗金星
  s.push().translate(0, 19.88, 0.4).scale(2.22);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天途总辐射自记星仪钟阁（Skyway Celestial Pyranometer Belfry），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialPyranometerBelfry(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.29 + 550;
  const wy = 43 + Math.sin(t * 0.42 + 13.9) * 1.25;
  const wz = -372;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙钟阁基台、皇家蓝热电堆感测环与双皇家蓝立柱
  s.push().scale(14.82, 2.0, 13.82);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.72, 0).rotateX(Math.PI * 0.5).scale(11.94, 11.94, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 9.96, 7.45, 0).scale(1.06, 6.22, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜总辐射石英穹核、流金全波段刻度环、热电堆测杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.02, 0).scale(8.34, 7.40, 8.34);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.60, 0.3).rotateX(0.32).scale(9.72, 9.72, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 12.28, 0.5).rotateZ(0.28).scale(0.86, 6.24, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 15.34, 8.62, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.15, 2.06, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 钟阁顶冠北斗金星
  s.push().translate(0, 19.94, 0.4).scale(2.23);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海云高自记星仪观云阁（CloudSea Celestial Ceilometer Belvedere），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialCeilometerBelvedere(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 558;
  const wy = 44 + Math.sin(t * 0.42 + 14.1) * 1.25;
  const wz = -374;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙观云阁基台、皇家蓝激光测云环与双皇家蓝立柱
  s.push().scale(14.88, 2.0, 13.88);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.74, 0).rotateX(Math.PI * 0.5).scale(12.00, 12.00, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 10.00, 7.48, 0).scale(1.06, 6.24, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜云高回波穹核、流金云底高度刻度环、测云光柱与双雪羽晴空平仪翼
  s.push().translate(0, 9.05, 0).scale(8.38, 7.42, 8.38);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.64, 0.3).rotateX(0.32).scale(9.76, 9.76, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 12.34, 0.5).rotateZ(0.28).scale(0.86, 6.28, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 15.40, 8.66, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.18, 2.07, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 观云阁顶冠北斗金星
  s.push().translate(0, 20.00, 0.4).scale(2.24);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天途透射率自记星仪穹阁（Skyway Celestial Transmissometer Rotunda），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialTransmissometerRotunda(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.29 + 566;
  const wy = 45 + Math.sin(t * 0.42 + 14.3) * 1.25;
  const wz = -376;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙穹阁基台、皇家蓝光束透射准直环与双皇家蓝立柱
  s.push().scale(14.94, 2.0, 13.94);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.76, 0).rotateX(Math.PI * 0.5).scale(12.06, 12.06, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 10.04, 7.50, 0).scale(1.06, 6.26, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜透射能见度穹核、流金消光系数刻度环、准直光柱与双雪羽晴空平仪翼
  s.push().translate(0, 9.08, 0).scale(8.42, 7.44, 8.42);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.68, 0.3).rotateX(0.32).scale(9.80, 9.80, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 12.40, 0.5).rotateZ(0.28).scale(0.86, 6.32, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 15.46, 8.70, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.21, 2.08, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 穹阁顶冠北斗金星
  s.push().translate(0, 20.06, 0.4).scale(2.25);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海照度自记星仪华亭（CloudSea Celestial Luxmeter Pavilion），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialLuxmeterPavilion(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 574;
  const wy = 46 + Math.sin(t * 0.42 + 14.5) * 1.25;
  const wz = -378;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙华亭基台、皇家蓝余弦校正环与双皇家蓝立柱
  s.push().scale(15.00, 2.0, 14.00);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.78, 0).rotateX(Math.PI * 0.5).scale(12.12, 12.12, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 10.08, 7.52, 0).scale(1.06, 6.28, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜光通照度穹核、流金勒克斯刻度环、余弦测杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.10, 0).scale(8.46, 7.46, 8.46);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.72, 0.3).rotateX(0.32).scale(9.84, 9.84, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 12.46, 0.5).rotateZ(0.28).scale(0.86, 6.36, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 15.52, 8.74, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.24, 2.09, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 华亭顶冠北斗金星
  s.push().translate(0, 20.12, 0.4).scale(2.26);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天途臭氧自记星仪钟阁（Skyway Celestial Ozonograph Belfry），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialOzonographBelfry(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.29 + 582;
  const wy = 47 + Math.sin(t * 0.42 + 14.7) * 1.25;
  const wz = -380;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙钟阁基台、皇家蓝紫外分光环与双皇家蓝立柱
  s.push().scale(15.06, 2.0, 14.06);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.80, 0).rotateX(Math.PI * 0.5).scale(12.18, 12.18, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 10.12, 7.54, 0).scale(1.06, 6.30, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜平流层臭氧穹核、流金多布森刻度环、紫外分光测杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.12, 0).scale(8.50, 7.48, 8.50);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.76, 0.3).rotateX(0.32).scale(9.88, 9.88, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 12.52, 0.5).rotateZ(0.28).scale(0.86, 6.40, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 15.58, 8.78, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.27, 2.10, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 钟阁顶冠北斗金星
  s.push().translate(0, 20.18, 0.4).scale(2.27);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海气溶胶自记星仪观云阁（CloudSea Celestial Aerosolmeter Belvedere），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialAerosolmeterBelvedere(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 590;
  const wy = 48 + Math.sin(t * 0.42 + 14.9) * 1.25;
  const wz = -382;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙观云阁基台、皇家蓝光学散射粒径环与双皇家蓝立柱
  s.push().scale(15.12, 2.0, 14.12);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.82, 0).rotateX(Math.PI * 0.5).scale(12.24, 12.24, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 10.16, 7.56, 0).scale(1.06, 6.32, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜气溶胶光学厚度穹核、流金微粒谱刻度环、光学散射测杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.15, 0).scale(8.54, 7.50, 8.54);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.80, 0.3).rotateX(0.32).scale(9.92, 9.92, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 12.58, 0.5).rotateZ(0.28).scale(0.86, 6.44, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 15.64, 8.82, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.30, 2.11, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 观云阁顶冠北斗金星
  s.push().translate(0, 20.24, 0.4).scale(2.28);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天途干湿球自记星仪穹阁（Skyway Celestial Psychrometer Rotunda），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialPsychrometerRotunda(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.29 + 598;
  const wy = 49 + Math.sin(t * 0.42 + 15.1) * 1.25;
  const wz = -384;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙穹阁基台、皇家蓝通风干湿双球环与双皇家蓝立柱
  s.push().scale(15.18, 2.0, 14.18);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.84, 0).rotateX(Math.PI * 0.5).scale(12.30, 12.30, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 10.20, 7.58, 0).scale(1.06, 6.34, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜干湿温差穹核、流金露点压差刻度环、通风测杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.18, 0).scale(8.58, 7.52, 8.58);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.84, 0.3).rotateX(0.32).scale(9.96, 9.96, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 12.64, 0.5).rotateZ(0.28).scale(0.86, 6.48, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 15.70, 8.86, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.33, 2.12, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 穹阁顶冠北斗金星
  s.push().translate(0, 20.30, 0.4).scale(2.29);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海蒸发量自记星仪华亭（CloudSea Celestial Evaporimeter Pavilion），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialEvaporimeterPavilion(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 606;
  const wy = 50 + Math.sin(t * 0.42 + 15.3) * 1.25;
  const wz = -386;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙华亭基台、皇家蓝水汽通量平衡环与双皇家蓝立柱
  s.push().scale(15.24, 2.0, 14.24);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.86, 0).rotateX(Math.PI * 0.5).scale(12.36, 12.36, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 10.24, 7.60, 0).scale(1.06, 6.36, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜蒸发皿静水穹核、流金毫米蒸发刻度环、浮子测杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.20, 0).scale(8.62, 7.54, 8.62);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.88, 0.3).rotateX(0.32).scale(10.00, 10.00, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 12.70, 0.5).rotateZ(0.28).scale(0.86, 6.52, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 15.76, 8.90, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.36, 2.13, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 华亭顶冠北斗金星
  s.push().translate(0, 20.36, 0.4).scale(2.30);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天途气旋气压自记星仪钟阁（Skyway Celestial Barocyclonometer Belfry），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialBarocyclonometerBelfry(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.29 + 614;
  const wy = 51 + Math.sin(t * 0.42 + 15.5) * 1.25;
  const wz = -388;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙钟阁基台、皇家蓝等压风向罗盘环与双皇家蓝立柱
  s.push().scale(15.30, 2.0, 14.30);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.88, 0).rotateX(Math.PI * 0.5).scale(12.42, 12.42, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 10.28, 7.62, 0).scale(1.06, 6.38, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜气旋梯度穹核、流金风暴方位刻度环、气压罗盘测杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.22, 0).scale(8.66, 7.56, 8.66);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.92, 0.3).rotateX(0.32).scale(10.04, 10.04, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 12.76, 0.5).rotateZ(0.28).scale(0.86, 6.56, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 15.82, 8.94, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.39, 2.14, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 钟阁顶冠北斗金星
  s.push().translate(0, 20.42, 0.4).scale(2.31);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海静电电位自记星仪观云阁（CloudSea Celestial Electrometer Belvedere），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialElectrometerBelvedere(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 622;
  const wy = 52 + Math.sin(t * 0.42 + 15.7) * 1.25;
  const wz = -390;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙观云阁基台、皇家蓝晴天大气电场屏蔽环与双皇家蓝立柱
  s.push().scale(15.36, 2.0, 14.36);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.90, 0).rotateX(Math.PI * 0.5).scale(12.48, 12.48, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 10.32, 7.64, 0).scale(1.06, 6.40, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜晴空电位梯度穹核、流金象限金箔刻度环、集电测杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.25, 0).scale(8.70, 7.58, 8.70);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.96, 0.3).rotateX(0.32).scale(10.08, 10.08, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 12.82, 0.5).rotateZ(0.28).scale(0.86, 6.60, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 15.88, 8.98, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.42, 2.15, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 观云阁顶冠北斗金星
  s.push().translate(0, 20.48, 0.4).scale(2.32);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天途雷电远测自记星仪穹阁（Skyway Celestial Keraunograph Rotunda），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialKeraunographRotunda(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.29 + 630;
  const wy = 53 + Math.sin(t * 0.42 + 15.9) * 1.25;
  const wz = -392;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙穹阁基台、皇家蓝电磁波感应谐振环与双皇家蓝立柱
  s.push().scale(15.42, 2.0, 14.42);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.92, 0).rotateX(Math.PI * 0.5).scale(12.54, 12.54, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 10.36, 7.66, 0).scale(1.06, 6.42, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜远雷方位测向穹核、流金天电脉冲刻度环、谐振天线测杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.28, 0).scale(8.74, 7.60, 8.74);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 10.00, 0.3).rotateX(0.32).scale(10.12, 10.12, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 12.88, 0.5).rotateZ(0.28).scale(0.86, 6.64, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 15.94, 9.02, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.45, 2.16, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 穹阁顶冠北斗金星
  s.push().translate(0, 20.54, 0.4).scale(2.33);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海流星摄谱自记星仪华亭（CloudSea Celestial Meteorospectrograph Pavilion），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialMeteorospectrographPavilion(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 638;
  const wy = 54 + Math.sin(t * 0.42 + 16.1) * 1.25;
  const wz = -394;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙华亭基台、皇家蓝棱镜色散光栅环与双皇家蓝立柱
  s.push().scale(15.48, 2.0, 14.48);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.94, 0).rotateX(Math.PI * 0.5).scale(12.60, 12.60, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 10.40, 7.68, 0).scale(1.06, 6.44, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜流星尾迹光谱穹核、流金谱线波长刻度环、光栅摄谱测杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.30, 0).scale(8.78, 7.62, 8.78);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 10.04, 0.3).rotateX(0.32).scale(10.16, 10.16, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 12.94, 0.5).rotateZ(0.28).scale(0.86, 6.68, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 16.00, 9.06, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.48, 2.17, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 华亭顶冠北斗金星
  s.push().translate(0, 20.60, 0.4).scale(2.34);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天途极光全天自记星仪钟阁（Skyway Celestial Auroragraph Belfry），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialAuroragraphBelfry(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.29 + 646;
  const wy = 55 + Math.sin(t * 0.42 + 16.3) * 1.25;
  const wz = -396;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙钟阁基台、皇家蓝全天鱼眼极光方位环与双皇家蓝立柱
  s.push().scale(15.54, 2.0, 14.54);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.96, 0).rotateX(Math.PI * 0.5).scale(12.66, 12.66, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 10.44, 7.70, 0).scale(1.06, 6.46, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜极光弧冕穹核、流金磁纬倾角刻度环、全天摄录测杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.32, 0).scale(8.82, 7.64, 8.82);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 10.08, 0.3).rotateX(0.32).scale(10.20, 10.20, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 13.00, 0.5).rotateZ(0.28).scale(0.86, 6.72, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 16.06, 9.10, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.51, 2.18, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 钟阁顶冠北斗金星
  s.push().translate(0, 20.66, 0.4).scale(2.35);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海地磁强度自记星仪观云阁（CloudSea Celestial Magnetometer Belvedere），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialMagnetometerBelvedere(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 654;
  const wy = 56 + Math.sin(t * 0.42 + 16.5) * 1.25;
  const wz = -398;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙观云阁基台、皇家蓝三轴磁通门线圈环与双皇家蓝立柱
  s.push().scale(15.60, 2.0, 14.60);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.98, 0).rotateX(Math.PI * 0.5).scale(12.72, 12.72, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 10.48, 7.72, 0).scale(1.06, 6.48, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜地磁总场穹核、流金磁偏角刻度环、磁通悬丝测杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.35, 0).scale(8.86, 7.66, 8.86);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 10.12, 0.3).rotateX(0.32).scale(10.24, 10.24, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 13.06, 0.5).rotateZ(0.28).scale(0.86, 6.76, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 16.12, 9.14, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.54, 2.19, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 观云阁顶冠北斗金星
  s.push().translate(0, 20.72, 0.4).scale(2.36);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天途电离层探空自记星仪穹阁（Skyway Celestial Ionograph Rotunda），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialIonographRotunda(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.29 + 662;
  const wy = 57 + Math.sin(t * 0.42 + 16.7) * 1.25;
  const wz = -400;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙穹阁基台、皇家蓝扫频回波耦合环与双皇家蓝立柱
  s.push().scale(15.66, 2.0, 14.66);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.00, 0).rotateX(Math.PI * 0.5).scale(12.78, 12.78, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 10.52, 7.74, 0).scale(1.06, 6.50, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜电离层虚高剖面穹核、流金临界频率刻度环、扫频测高杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.38, 0).scale(8.90, 7.68, 8.90);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 10.16, 0.3).rotateX(0.32).scale(10.28, 10.28, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 13.12, 0.5).rotateZ(0.28).scale(0.86, 6.80, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 16.18, 9.18, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.57, 2.20, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 穹阁顶冠北斗金星
  s.push().translate(0, 20.78, 0.4).scale(2.37);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海日冕光度自记星仪华亭（CloudSea Celestial Coronameter Pavilion），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialCoronameterPavilion(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 670;
  const wy = 58 + Math.sin(t * 0.42 + 16.9) * 1.25;
  const wz = -402;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙华亭基台、皇家蓝遮光圆盘衍射环与双皇家蓝立柱
  s.push().scale(15.72, 2.0, 14.72);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.02, 0).rotateX(Math.PI * 0.5).scale(12.84, 12.84, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 10.56, 7.76, 0).scale(1.06, 6.52, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜日冕流光穹核、流金电子密度偏振刻度环、日冕光度测杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.40, 0).scale(8.94, 7.70, 8.94);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 10.20, 0.3).rotateX(0.32).scale(10.32, 10.32, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 13.18, 0.5).rotateZ(0.28).scale(0.86, 6.84, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 16.24, 9.22, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.60, 2.21, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 华亭顶冠北斗金星
  s.push().translate(0, 20.84, 0.4).scale(2.38);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天途分光偏振自记星仪钟阁（Skyway Celestial Spectropolarimeter Belfry），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialSpectropolarimeterBelfry(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.29 + 678;
  const wy = 59 + Math.sin(t * 0.42 + 17.1) * 1.25;
  const wz = -404;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙钟阁基台、皇家蓝双折射波片调制环与双皇家蓝立柱
  s.push().scale(15.78, 2.0, 14.78);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.04, 0).rotateX(Math.PI * 0.5).scale(12.90, 12.90, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 10.60, 7.78, 0).scale(1.06, 6.54, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜斯托克斯光谱穹核、流金偏振方位刻度环、波片分光测杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.42, 0).scale(8.98, 7.72, 8.98);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 10.24, 0.3).rotateX(0.32).scale(10.36, 10.36, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 13.24, 0.5).rotateZ(0.28).scale(0.86, 6.88, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 16.30, 9.26, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.63, 2.22, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 钟阁顶冠北斗金星
  s.push().translate(0, 20.90, 0.4).scale(2.39);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海大气折光自记星仪观云阁（CloudSea Celestial Refractometer Belvedere），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialRefractometerBelvedere(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 686;
  const wy = 60 + Math.sin(t * 0.42 + 17.3) * 1.25;
  const wz = -406;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙观云阁基台、皇家蓝蒙气差棱镜色散环与双皇家蓝立柱
  s.push().scale(15.84, 2.0, 14.84);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.06, 0).rotateX(Math.PI * 0.5).scale(12.96, 12.96, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 10.64, 7.80, 0).scale(1.06, 6.56, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜大气折光穹核、流金天顶距折光角刻度环、折光准直测杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.44, 0).scale(9.02, 7.74, 9.02);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 10.28, 0.3).rotateX(0.32).scale(10.40, 10.40, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 13.30, 0.5).rotateZ(0.28).scale(0.86, 6.92, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 16.36, 9.30, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.66, 2.23, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 观云阁顶冠北斗金星
  s.push().translate(0, 20.96, 0.4).scale(2.40);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天途银盘日射自记星仪穹阁（Skyway Celestial Pyrheliograph Rotunda），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialPyrheliographRotunda(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.29 + 694;
  const wy = 61 + Math.sin(t * 0.42 + 17.5) * 1.25;
  const wz = -408;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙穹阁基台、皇家蓝银盘隔热准直环与双皇家蓝立柱
  s.push().scale(15.90, 2.0, 14.90);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.08, 0).rotateX(Math.PI * 0.5).scale(13.02, 13.02, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 10.68, 7.82, 0).scale(1.06, 6.58, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜直射辐照穹核、流金太阳常数刻度环、银盘追踪测杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.46, 0).scale(9.06, 7.76, 9.06);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 10.32, 0.3).rotateX(0.32).scale(10.44, 10.44, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 13.36, 0.5).rotateZ(0.28).scale(0.86, 6.96, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 16.42, 9.34, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.69, 2.24, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 穹阁顶冠北斗金星
  s.push().translate(0, 21.02, 0.4).scale(2.41);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海天光干涉自记星仪华亭（CloudSea Celestial Interferograph Pavilion），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialInterferographPavilion(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 702;
  const wy = 62 + Math.sin(t * 0.42 + 17.7) * 1.25;
  const wz = -410;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙华亭基台、皇家蓝法布里标准具分束环与双皇家蓝立柱
  s.push().scale(15.96, 2.0, 14.96);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.10, 0).rotateX(Math.PI * 0.5).scale(13.08, 13.08, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 10.72, 7.84, 0).scale(1.06, 6.60, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜同心干涉条纹穹核、流金光程差刻度环、相干准直测杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.48, 0).scale(9.10, 7.78, 9.10);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 10.36, 0.3).rotateX(0.32).scale(10.48, 10.48, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 13.42, 0.5).rotateZ(0.28).scale(0.86, 7.00, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 16.48, 9.38, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.72, 2.25, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 华亭顶冠北斗金星
  s.push().translate(0, 21.08, 0.4).scale(2.42);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天途火流星天光自记星仪钟阁（Skyway Celestial Bolidegraph Belfry），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialBolidegraphBelfry(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.29 + 710;
  const wy = 63 + Math.sin(t * 0.42 + 17.9) * 1.25;
  const wz = -412;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙钟阁基台、皇家蓝全天旋转快门斩波环与双皇家蓝立柱
  s.push().scale(16.02, 2.0, 15.02);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.12, 0).rotateX(Math.PI * 0.5).scale(13.14, 13.14, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 10.76, 7.86, 0).scale(1.06, 6.62, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜全天流火光度穹核、流金辐射点方位刻度环、角速度定轨测杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.50, 0).scale(9.14, 7.80, 9.14);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 10.40, 0.3).rotateX(0.32).scale(10.52, 10.52, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 13.48, 0.5).rotateZ(0.28).scale(0.86, 7.04, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 16.54, 9.42, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.75, 2.26, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 钟阁顶冠北斗金星
  s.push().translate(0, 21.14, 0.4).scale(2.43);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海黄道光光度自记星仪观云阁（CloudSea Celestial Zodiacograph Belvedere），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialZodiacographBelvedere(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 718;
  const wy = 64 + Math.sin(t * 0.42 + 18.1) * 1.25;
  const wz = -414;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙观云阁基台、皇家蓝黄道尘散消光遮光环与双皇家蓝立柱
  s.push().scale(16.08, 2.0, 15.08);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.14, 0).rotateX(Math.PI * 0.5).scale(13.20, 13.20, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 10.80, 7.88, 0).scale(1.06, 6.64, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜黄道光锥与对日照穹核、流金黄经距日刻度环、微光度扫描测杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.52, 0).scale(9.18, 7.82, 9.18);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 10.44, 0.3).rotateX(0.32).scale(10.56, 10.56, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 13.54, 0.5).rotateZ(0.28).scale(0.86, 7.08, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 16.60, 9.46, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.78, 2.27, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 观云阁顶冠北斗金星
  s.push().translate(0, 21.20, 0.4).scale(2.44);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天途地电流自记星仪穹阁（Skyway Celestial Tellurograph Rotunda），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialTellurographRotunda(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.29 + 726;
  const wy = 65 + Math.sin(t * 0.42 + 18.3) * 1.25;
  const wz = -416;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙穹阁基台、皇家蓝正交南北极地电极耦合环与双皇家蓝立柱
  s.push().scale(16.14, 2.0, 15.14);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.16, 0).rotateX(Math.PI * 0.5).scale(13.26, 13.26, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 10.84, 7.90, 0).scale(1.06, 6.66, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜大地电磁脉动穹核、流金地电位梯度刻度环、地流检流测杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.54, 0).scale(9.22, 7.84, 9.22);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 10.48, 0.3).rotateX(0.32).scale(10.60, 10.60, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 13.60, 0.5).rotateZ(0.28).scale(0.86, 7.12, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 16.66, 9.50, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.81, 2.28, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 穹阁顶冠北斗金星
  s.push().translate(0, 21.26, 0.4).scale(2.45);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海月华偏振自记星仪华亭（CloudSea Celestial Selenopolarimeter Pavilion），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialSelenopolarimeterPavilion(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 734;
  const wy = 66 + Math.sin(t * 0.42 + 18.5) * 1.25;
  const wz = -418;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙华亭基台、皇家蓝利奥月相偏振检偏环与双皇家蓝立柱
  s.push().scale(16.20, 2.0, 15.20);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.18, 0).rotateX(Math.PI * 0.5).scale(13.32, 13.32, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 10.88, 7.92, 0).scale(1.06, 6.68, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜月壤相角偏振穹核、流金月龄相位角刻度环、双光束月华测杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.56, 0).scale(9.26, 7.86, 9.26);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 10.52, 0.3).rotateX(0.32).scale(10.64, 10.64, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 13.66, 0.5).rotateZ(0.28).scale(0.86, 7.16, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 16.72, 9.54, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.84, 2.29, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 华亭顶冠北斗金星
  s.push().translate(0, 21.32, 0.4).scale(2.46);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天途日冕偏振自记星仪钟阁（Skyway Celestial Heliopolarigraph Belfry），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialHeliopolarigraphBelfry(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.29 + 742;
  const wy = 67 + Math.sin(t * 0.42 + 18.7) * 1.25;
  const wz = -420;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙钟阁基台、皇家蓝塞曼磁光调制检偏环与双皇家蓝立柱
  s.push().scale(16.26, 2.0, 15.26);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.20, 0).rotateX(Math.PI * 0.5).scale(13.38, 13.38, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 10.92, 7.94, 0).scale(1.06, 6.70, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜光球与外冕矢量偏振穹核、流金汉勒效应方位刻度环、日偏扫描测杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.58, 0).scale(9.30, 7.88, 9.30);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 10.56, 0.3).rotateX(0.32).scale(10.68, 10.68, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 13.72, 0.5).rotateZ(0.28).scale(0.86, 7.20, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 16.78, 9.58, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.87, 2.30, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 钟阁顶冠北斗金星
  s.push().translate(0, 21.38, 0.4).scale(2.47);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海寰宇星象自记星仪观云阁（CloudSea Celestial Cosmograph Belvedere），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialCosmographBelvedere(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 750;
  const wy = 68 + Math.sin(t * 0.42 + 18.9) * 1.25;
  const wz = -422;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙观云阁基台、皇家蓝赤黄银三球同轴星历环与双皇家蓝立柱
  s.push().scale(16.32, 2.0, 15.32);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.22, 0).rotateX(Math.PI * 0.5).scale(13.44, 13.44, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 10.96, 7.96, 0).scale(1.06, 6.72, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜寰宇全天星历穹核、流金岁差章动合刻度环、星象联测主杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.60, 0).scale(9.34, 7.90, 9.34);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 10.60, 0.3).rotateX(0.32).scale(10.72, 10.72, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 13.78, 0.5).rotateZ(0.28).scale(0.86, 7.24, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 16.84, 9.62, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.90, 2.31, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 观云阁顶冠北斗金星
  s.push().translate(0, 21.44, 0.4).scale(2.48);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天途阶梯光栅高色散摄谱星仪穹阁（Skyway Celestial Echellegraph Rotunda），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialEchellegraphRotunda(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.29 + 758;
  const wy = 69 + Math.sin(t * 0.42 + 19.1) * 1.25;
  const wz = -424;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙穹阁基台、皇家蓝交叉色散阶梯闪耀环与双皇家蓝立柱
  s.push().scale(16.38, 2.0, 15.38);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.24, 0).rotateX(Math.PI * 0.5).scale(13.50, 13.50, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 11.00, 7.98, 0).scale(1.06, 6.74, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜高阶二维光谱穹核、流金闪耀角视向速度刻度环、光纤准直测杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.62, 0).scale(9.38, 7.92, 9.38);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 10.64, 0.3).rotateX(0.32).scale(10.76, 10.76, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 13.84, 0.5).rotateZ(0.28).scale(0.86, 7.28, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 16.90, 9.66, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.93, 2.32, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 穹阁顶冠北斗金星
  s.push().translate(0, 21.50, 0.4).scale(2.49);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海恒星偏振自记星仪华亭（CloudSea Celestial Astropolarimeter Pavilion），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialAstropolarimeterPavilion(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 766;
  const wy = 70 + Math.sin(t * 0.42 + 19.3) * 1.25;
  const wz = -426;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙华亭基台、皇家蓝沃拉斯顿双光束分偏棱环与双皇家蓝立柱
  s.push().scale(16.44, 2.0, 15.44);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.26, 0).rotateX(Math.PI * 0.5).scale(13.56, 13.56, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 11.04, 8.00, 0).scale(1.06, 6.76, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜星际尘埃取向偏振穹核、流金银道磁力线方位刻度环、半波片星光测杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.64, 0).scale(9.42, 7.94, 9.42);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 10.68, 0.3).rotateX(0.32).scale(10.80, 10.80, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 13.90, 0.5).rotateZ(0.28).scale(0.86, 7.32, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 16.96, 9.70, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.96, 2.33, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 华亭顶冠北斗金星
  s.push().translate(0, 21.56, 0.4).scale(2.50);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天途恒星塞曼磁谱自记星仪钟阁（Skyway Celestial Zeemanograph Belfry），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialZeemanographBelfry(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.29 + 774;
  const wy = 71 + Math.sin(t * 0.42 + 19.5) * 1.25;
  const wz = -428;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙钟阁基台、皇家蓝巴布科克电光圆偏振差分环与双皇家蓝立柱
  s.push().scale(16.50, 2.0, 15.50);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.28, 0).rotateX(Math.PI * 0.5).scale(13.62, 13.62, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 11.08, 8.02, 0).scale(1.06, 6.78, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜塞曼三线分裂磁谱穹核、流金朗德因子纵向场刻度环、磁星谱线测杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.66, 0).scale(9.46, 7.96, 9.46);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 10.72, 0.3).rotateX(0.32).scale(10.84, 10.84, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 13.96, 0.5).rotateZ(0.28).scale(0.86, 7.36, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 17.02, 9.74, 0.6).rotateZ(wSide * -0.22).scale(wSide * 5.99, 2.34, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 钟阁顶冠北斗金星
  s.push().translate(0, 21.62, 0.4).scale(2.51);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海天文记时测微自记星仪观云阁（CloudSea Celestial Chronomicrometer Belvedere），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialChronomicrometerBelvedere(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 782;
  const wy = 72 + Math.sin(t * 0.42 + 19.7) * 1.25;
  const wz = -430;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙观云阁基台、皇家蓝雷普索尔游丝电接点鼓轮环与双皇家蓝立柱
  s.push().scale(16.56, 2.0, 15.56);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.30, 0).rotateX(Math.PI * 0.5).scale(13.68, 13.68, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 11.12, 8.04, 0).scale(1.06, 6.80, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜中天恒星过境记时穹核、流金毫秒恒星时细分刻度环、无个人差追踪丝杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.68, 0).scale(9.50, 7.98, 9.50);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 10.76, 0.3).rotateX(0.32).scale(10.88, 10.88, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 14.02, 0.5).rotateZ(0.28).scale(0.86, 7.40, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 17.08, 9.78, 0.6).rotateZ(wSide * -0.22).scale(wSide * 6.02, 2.35, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 观云阁顶冠北斗金星
  s.push().translate(0, 21.68, 0.4).scale(2.52);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天途日径测微自记星仪穹阁（Skyway Celestial Heliometrograph Rotunda），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialHeliometrographRotunda(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.29 + 790;
  const wy = 73 + Math.sin(t * 0.42 + 19.9) * 1.25;
  const wz = -432;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙穹阁基台、皇家蓝对剖物镜滑移测微环与双皇家蓝立柱
  s.push().scale(16.62, 2.0, 15.62);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.32, 0).rotateX(Math.PI * 0.5).scale(13.74, 13.74, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 11.16, 8.06, 0).scale(1.06, 6.82, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜日轮视直径切合穹核、流金扁率角秒游标刻度环、双像对准测杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.70, 0).scale(9.54, 8.00, 9.54);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 10.80, 0.3).rotateX(0.32).scale(10.92, 10.92, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 14.08, 0.5).rotateZ(0.28).scale(0.86, 7.44, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 17.14, 9.82, 0.6).rotateZ(wSide * -0.22).scale(wSide * 6.05, 2.36, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 穹阁顶冠北斗金星
  s.push().translate(0, 21.74, 0.4).scale(2.53);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海天体多普勒频移自记星仪华亭（CloudSea Celestial Dopplerograph Pavilion），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialDopplerographPavilion(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 798;
  const wy = 74 + Math.sin(t * 0.42 + 20.1) * 1.25;
  const wz = -434;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙华亭基台、皇家蓝磁光窄带双翼滤光环与双皇家蓝立柱
  s.push().scale(16.68, 2.0, 15.68);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.34, 0).rotateX(Math.PI * 0.5).scale(13.80, 13.80, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 11.20, 8.08, 0).scale(1.06, 6.84, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜星震五分钟声波速度场穹核、流金红蓝移等速线刻度环、频移基准测杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.72, 0).scale(9.58, 8.02, 9.58);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 10.84, 0.3).rotateX(0.32).scale(10.96, 10.96, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 14.14, 0.5).rotateZ(0.28).scale(0.86, 7.48, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 17.20, 9.86, 0.6).rotateZ(wSide * -0.22).scale(wSide * 6.08, 2.37, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 华亭顶冠北斗金星
  s.push().translate(0, 21.80, 0.4).scale(2.54);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天途法布里标准具叠镜自记星仪钟阁（Skyway Celestial Etalonograph Belfry），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialEtalonographBelfry(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.29 + 806;
  const wy = 75 + Math.sin(t * 0.42 + 20.3) * 1.25;
  const wz = -436;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙钟阁基台、皇家蓝法布里平行石英标准具间隔环与双皇家蓝立柱
  s.push().scale(16.74, 2.0, 15.74);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.36, 0).rotateX(Math.PI * 0.5).scale(13.86, 13.86, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 11.24, 8.10, 0).scale(1.06, 6.86, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜多光束等倾同心明环穹核、流金自由光谱区精细度刻度环、叠镜腔长微调测杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.74, 0).scale(9.62, 8.04, 9.62);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 10.88, 0.3).rotateX(0.32).scale(11.00, 11.00, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 14.20, 0.5).rotateZ(0.28).scale(0.86, 7.52, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 17.26, 9.90, 0.6).rotateZ(wSide * -0.22).scale(wSide * 6.10, 2.38, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 钟阁顶冠北斗金星
  s.push().translate(0, 21.86, 0.4).scale(2.55);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海日珥色球自记星仪观云阁（CloudSea Celestial Chromospherograph Belvedere），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialChromospherographBelvedere(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 814;
  const wy = 76 + Math.sin(t * 0.42 + 20.5) * 1.25;
  const wz = -438;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙观云阁基台、皇家蓝李奥双折射单色滤光环与双皇家蓝立柱
  s.push().scale(16.80, 2.0, 15.80);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.38, 0).rotateX(Math.PI * 0.5).scale(13.92, 13.92, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 11.28, 8.12, 0).scale(1.06, 6.88, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜色球针状体与日珥拱弧穹核、流金氢阿尔法单色带通刻度环、色球边缘巡测杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.76, 0).scale(9.66, 8.06, 9.66);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 10.92, 0.3).rotateX(0.32).scale(11.04, 11.04, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 14.26, 0.5).rotateZ(0.28).scale(0.86, 7.56, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 17.32, 9.94, 0.6).rotateZ(wSide * -0.22).scale(wSide * 6.13, 2.39, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 观云阁顶冠北斗金星
  s.push().translate(0, 21.92, 0.4).scale(2.56);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天途恒星光行差自记星仪穹阁（Skyway Celestial Aberratograph Rotunda），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialAberratographRotunda(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.29 + 822;
  const wy = 77 + Math.sin(t * 0.42 + 20.7) * 1.25;
  const wz = -440;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙穹阁基台、皇家蓝布拉德雷天顶天龙座伽马周年椭圆环与双皇家蓝立柱
  s.push().scale(16.86, 2.0, 15.86);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.40, 0).rotateX(Math.PI * 0.5).scale(13.98, 13.98, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 11.32, 8.14, 0).scale(1.06, 6.90, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜光速公转矢量合成穹核、流金二十点五角秒光行差常数刻度环、天顶铅垂基准测杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.78, 0).scale(9.70, 8.08, 9.70);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 10.96, 0.3).rotateX(0.32).scale(11.08, 11.08, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 14.32, 0.5).rotateZ(0.28).scale(0.86, 7.60, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 17.38, 9.98, 0.6).rotateZ(wSide * -0.22).scale(wSide * 6.16, 2.40, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 穹阁顶冠北斗金星
  s.push().translate(0, 21.98, 0.4).scale(2.57);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海天轴章动自记星仪华亭（CloudSea Celestial Nutatograph Pavilion），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialNutatographPavilion(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 830;
  const wy = 78 + Math.sin(t * 0.42 + 20.9) * 1.25;
  const wz = -442;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙华亭基台、皇家蓝十八点六年白道升交点退行椭圆环与双皇家蓝立柱
  s.push().scale(16.92, 2.0, 15.92);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.42, 0).rotateX(Math.PI * 0.5).scale(14.04, 14.04, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 11.36, 8.16, 0).scale(1.06, 6.92, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜北天极真赤道点头摆动穹核、流金九点二一角秒章动常数刻度环、地轴进动叠加测杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.80, 0).scale(9.74, 8.10, 9.74);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.00, 0.3).rotateX(0.32).scale(11.12, 11.12, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 14.38, 0.5).rotateZ(0.28).scale(0.86, 7.64, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 17.44, 10.02, 0.6).rotateZ(wSide * -0.22).scale(wSide * 6.19, 2.41, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 华亭顶冠北斗金星
  s.push().translate(0, 22.04, 0.4).scale(2.58);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天途月球天平动自记星仪钟阁（Skyway Celestial Libratograph Belfry），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialLibratographBelfry(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.29 + 838;
  const wy = 79 + Math.sin(t * 0.42 + 21.1) * 1.25;
  const wz = -444;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙钟阁基台、皇家蓝经纬与周日视差天平动双轴倾摆环与双皇家蓝立柱
  s.push().scale(16.98, 2.0, 15.98);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.44, 0).rotateX(Math.PI * 0.5).scale(14.10, 14.10, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 11.40, 8.18, 0).scale(1.06, 6.94, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜月盘百分之五十九可见面经纬网格穹核、流金莫斯汀A基准环形山游标环、卡西尼三定律极轴测杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.82, 0).scale(9.78, 8.12, 9.78);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.04, 0.3).rotateX(0.32).scale(11.16, 11.16, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 14.44, 0.5).rotateZ(0.28).scale(0.86, 7.68, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 17.50, 10.06, 0.6).rotateZ(wSide * -0.22).scale(wSide * 6.22, 2.42, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 钟阁顶冠北斗金星
  s.push().translate(0, 22.10, 0.4).scale(2.59);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海岁差春分点自记星仪观云阁（CloudSea Celestial Precessiograph Belvedere），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialPrecessiographBelvedere(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 846;
  const wy = 80 + Math.sin(t * 0.42 + 21.3) * 1.25;
  const wz = -446;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙观云阁基台、皇家蓝二万五千八百年北黄极岁差大圆环与双皇家蓝立柱
  s.push().scale(17.04, 2.0, 16.04);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.46, 0).rotateX(Math.PI * 0.5).scale(14.16, 14.16, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 11.44, 8.20, 0).scale(1.06, 6.96, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜春分点每年五十点三角秒西退穹核、流金喜帕恰斯黄赤交点历元刻度环、极星更替指向测杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.84, 0).scale(9.82, 8.14, 9.82);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.08, 0.3).rotateX(0.32).scale(11.20, 11.20, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 14.50, 0.5).rotateZ(0.28).scale(0.86, 7.72, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 17.56, 10.10, 0.6).rotateZ(wSide * -0.22).scale(wSide * 6.25, 2.43, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 观云阁顶冠北斗金星
  s.push().translate(0, 22.16, 0.4).scale(2.60);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天途掩星菲涅耳衍射自记星仪穹阁（Skyway Celestial Occultograph Rotunda），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialOccultographRotunda(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.29 + 854;
  const wy = 81 + Math.sin(t * 0.42 + 21.5) * 1.25;
  const wz = -448;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙穹阁基台、皇家蓝月掩恒星刀口菲涅耳直边衍射环与双皇家蓝立柱
  s.push().scale(17.10, 2.0, 16.10);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.48, 0).rotateX(Math.PI * 0.5).scale(14.22, 14.22, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 11.48, 8.22, 0).scale(1.06, 6.98, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜毫秒高速光度条纹穹核、流金恒星毫角秒角直径反演刻度环、掩入掩出双相测杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.86, 0).scale(9.86, 8.16, 9.86);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.12, 0.3).rotateX(0.32).scale(11.24, 11.24, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 14.56, 0.5).rotateZ(0.28).scale(0.86, 7.76, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 17.62, 10.14, 0.6).rotateZ(wSide * -0.22).scale(wSide * 6.28, 2.44, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 穹阁顶冠北斗金星
  s.push().translate(0, 22.22, 0.4).scale(2.61);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海日面米粒组织对流自记星仪华亭（CloudSea Celestial Granulograph Pavilion），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialGranulographPavilion(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 862;
  const wy = 82 + Math.sin(t * 0.42 + 21.7) * 1.25;
  const wz = -450;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙华亭基台、皇家蓝光球层蜂窝多边对流元视场环与双皇家蓝立柱
  s.push().scale(17.16, 2.0, 16.16);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.50, 0).rotateX(Math.PI * 0.5).scale(14.28, 14.28, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 11.52, 8.24, 0).scale(1.06, 7.00, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜千公里级上升热胞与暗巷网络穹核、流金八分钟米粒演化周期刻度环、连续谱高衬比测杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.88, 0).scale(9.90, 8.18, 9.90);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.16, 0.3).rotateX(0.32).scale(11.28, 11.28, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 14.62, 0.5).rotateZ(0.28).scale(0.86, 7.80, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 17.68, 10.18, 0.6).rotateZ(wSide * -0.22).scale(wSide * 6.31, 2.45, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 华亭顶冠北斗金星
  s.push().translate(0, 22.28, 0.4).scale(2.62);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天途日面光斑自记星仪钟阁（Skyway Celestial Faculograph Belfry），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialFaculographBelfry(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.29 + 870;
  const wy = 83 + Math.sin(t * 0.42 + 21.9) * 1.25;
  const wz = -452;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙钟阁基台、皇家蓝日轮临边昏暗光球热壁光斑环与双皇家蓝立柱
  s.push().scale(17.22, 2.0, 16.22);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.52, 0).rotateX(Math.PI * 0.5).scale(14.34, 14.34, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 11.56, 8.26, 0).scale(1.06, 7.02, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜磁流管热壁边缘增亮穹核、流金总太阳辐照度正补偿刻度环、极区光斑计数测杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.90, 0).scale(9.94, 8.20, 9.94);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.20, 0.3).rotateX(0.32).scale(11.32, 11.32, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 14.68, 0.5).rotateZ(0.28).scale(0.86, 7.84, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 17.74, 10.22, 0.6).rotateZ(wSide * -0.22).scale(wSide * 6.34, 2.46, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 钟阁顶冠北斗金星
  s.push().translate(0, 22.34, 0.4).scale(2.63);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海星震声模本征频自记星仪观云阁（CloudSea Celestial Asteroseismograph Belvedere），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialAsteroseismographBelvedere(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 878;
  const wy = 84 + Math.sin(t * 0.42 + 22.1) * 1.25;
  const wz = -454;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙观云阁基台、皇家蓝恒星声模大频率间隔阶梯折迭环与双皇家蓝立柱
  s.push().scale(17.28, 2.0, 16.28);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.54, 0).rotateX(Math.PI * 0.5).scale(14.40, 14.40, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 11.60, 8.28, 0).scale(1.06, 7.04, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜球谐声波与重力混合模星核穹体、流金最大功率频标定平均密度刻度环、星核氦燃烧龄期测杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.92, 0).scale(9.98, 8.22, 9.98);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.24, 0.3).rotateX(0.32).scale(11.36, 11.36, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 14.74, 0.5).rotateZ(0.28).scale(0.86, 7.88, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 17.80, 10.26, 0.6).rotateZ(wSide * -0.22).scale(wSide * 6.37, 2.47, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 观云阁顶冠北斗金星
  s.push().translate(0, 22.40, 0.4).scale(2.64);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天途星光微光度自记星仪穹阁（Skyway Celestial Astroluminograph Rotunda），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialAstroluminographRotunda(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.29 + 886;
  const wy = 85 + Math.sin(t * 0.42 + 22.3) * 1.25;
  const wz = -456;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙穹阁基台、皇家蓝波格森对数星等零点校准环与双皇家蓝立柱
  s.push().scale(17.34, 2.0, 16.34);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.56, 0).rotateX(Math.PI * 0.5).scale(14.46, 14.46, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 11.64, 8.30, 0).scale(1.06, 7.06, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜微星等单光子计数穹核、流金织女标准星五波段光度刻度环、差分比较星测杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.94, 0).scale(10.02, 8.24, 10.02);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.28, 0.3).rotateX(0.32).scale(11.40, 11.40, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 14.80, 0.5).rotateZ(0.28).scale(0.86, 7.92, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 17.86, 10.30, 0.6).rotateZ(wSide * -0.22).scale(wSide * 6.40, 2.48, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 穹阁顶冠北斗金星
  s.push().translate(0, 22.46, 0.4).scale(2.65);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海色球针状体喷流自记星仪华亭（CloudSea Celestial Spiculograph Pavilion），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialSpiculographPavilion(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 894;
  const wy = 86 + Math.sin(t * 0.42 + 22.5) * 1.25;
  const wz = -458;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙华亭基台、皇家蓝超米粒网络边界磁簇喷流环与双皇家蓝立柱
  s.push().scale(17.40, 2.0, 16.40);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.58, 0).rotateX(Math.PI * 0.5).scale(14.52, 14.52, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 11.68, 8.32, 0).scale(1.06, 7.08, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜II型高速色球针状体阿尔芬波穹核、流金过渡区热传输刻度环、日缘纤细针丛测杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.96, 0).scale(10.06, 8.26, 10.06);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.32, 0.3).rotateX(0.32).scale(11.44, 11.44, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 14.86, 0.5).rotateZ(0.28).scale(0.86, 7.96, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 17.92, 10.34, 0.6).rotateZ(wSide * -0.22).scale(wSide * 6.43, 2.49, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 华亭顶冠北斗金星
  s.push().translate(0, 22.52, 0.4).scale(2.66);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天途日面较差自转测速自记星仪钟阁（Skyway Celestial Heliotachograph Belfry），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialHeliotachographBelfry(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.29 + 902;
  const wy = 87 + Math.sin(t * 0.42 + 22.7) * 1.25;
  const wz = -460;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙钟阁基台、皇家蓝卡林顿日赤道至极区纬度较差角速度环与双皇家蓝立柱
  s.push().scale(17.46, 2.0, 16.46);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.60, 0).rotateX(Math.PI * 0.5).scale(14.58, 14.58, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 11.72, 8.34, 0).scale(1.06, 7.10, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜差旋层剪切流场穹核、流金二十五至三十五日纬度周期刻度环、东西日缘多普勒差速测杆与双雪羽晴空平仪翼
  s.push().translate(0, 9.98, 0).scale(10.10, 8.28, 10.10);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.36, 0.3).rotateX(0.32).scale(11.48, 11.48, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 14.92, 0.5).rotateZ(0.28).scale(0.86, 8.00, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 17.98, 10.38, 0.6).rotateZ(wSide * -0.22).scale(wSide * 6.46, 2.50, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 钟阁顶冠北斗金星
  s.push().translate(0, 22.58, 0.4).scale(2.67);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海恒星视向速度交相关自记星仪观云阁（CloudSea Celestial Astrotachograph Belvedere），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialAstrotachographBelvedere(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 910;
  const wy = 88 + Math.sin(t * 0.42 + 22.9) * 1.25;
  const wz = -462;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙观云阁基台、皇家蓝光谱掩模交相关日心质心校正环与双皇家蓝立柱
  s.push().scale(17.52, 2.0, 16.52);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.62, 0).rotateX(Math.PI * 0.5).scale(14.64, 14.64, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 11.76, 8.36, 0).scale(1.06, 7.12, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜厘米每秒级系外行星引力摆动穹核、流金激光频率梳波长定标环、双光纤同步基准测杆与双雪羽晴空平仪翼
  s.push().translate(0, 10.00, 0).scale(10.14, 8.30, 10.14);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.40, 0.3).rotateX(0.32).scale(11.52, 11.52, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 14.98, 0.5).rotateZ(0.28).scale(0.86, 8.04, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 18.04, 10.42, 0.6).rotateZ(wSide * -0.22).scale(wSide * 6.49, 2.51, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 观云阁顶冠北斗金星
  s.push().translate(0, 22.64, 0.4).scale(2.68);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天途日冕白光散射巡测自记星仪穹阁（Skyway Celestial Coronascopograph Rotunda），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialCoronascopographRotunda(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.29 + 918;
  const wy = 89 + Math.sin(t * 0.42 + 23.1) * 1.25;
  const wz = -464;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙穹阁基台、皇家蓝三级外遮光锯齿消衍射挡盘环与双皇家蓝立柱
  s.push().scale(17.58, 2.0, 16.58);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.64, 0).rotateX(Math.PI * 0.5).scale(14.70, 14.70, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 11.80, 8.38, 0).scale(1.06, 7.14, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜K冕汤姆孙电子散射盔状流光穹核、流金二至三十太阳半径广角视场刻度环、极羽冕流方位测杆与双雪羽晴空平仪翼
  s.push().translate(0, 10.02, 0).scale(10.18, 8.32, 10.18);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.44, 0.3).rotateX(0.32).scale(11.56, 11.56, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 15.04, 0.5).rotateZ(0.28).scale(0.86, 8.08, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 18.10, 10.46, 0.6).rotateZ(wSide * -0.22).scale(wSide * 6.52, 2.52, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 穹阁顶冠北斗金星
  s.push().translate(0, 22.70, 0.4).scale(2.69);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海光电偏振自记星仪华亭（CloudSea Celestial Photopolarigraph Pavilion），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialPhotopolarigraphPavilion(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 926;
  const wy = 90 + Math.sin(t * 0.42 + 23.3) * 1.25;
  const wz = -466;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙华亭基台、皇家蓝光弹调制沃拉斯顿双光束偏振分束环与双皇家蓝立柱
  s.push().scale(17.64, 2.0, 16.64);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.66, 0).rotateX(Math.PI * 0.5).scale(14.76, 14.76, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 11.84, 8.40, 0).scale(1.06, 7.16, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜斯托克斯微偏振穹核、流金双通道光电同步检波刻度环、半波片快轴方位测杆与双雪羽晴空平仪翼
  s.push().translate(0, 10.04, 0).scale(10.22, 8.34, 10.22);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.48, 0.3).rotateX(0.32).scale(11.60, 11.60, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 15.10, 0.5).rotateZ(0.28).scale(0.86, 8.12, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 18.16, 10.50, 0.6).rotateZ(wSide * -0.22).scale(wSide * 6.55, 2.53, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 华亭顶冠北斗金星
  s.push().translate(0, 22.76, 0.4).scale(2.70);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天途色球谱斑自记星仪钟楼（Skyway Celestial Plageograph Belfry），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialPlageographBelfry(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.29 + 934;
  const wy = 91 + Math.sin(t * 0.42 + 23.5) * 1.25;
  const wz = -468;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙钟楼基台、皇家蓝电离钙K线窄带双狭缝扫描环与双皇家蓝立柱
  s.push().scale(17.70, 2.0, 16.70);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.68, 0).rotateX(Math.PI * 0.5).scale(14.82, 14.82, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 11.88, 8.42, 0).scale(1.06, 7.18, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜色球高增亮磁流管谱斑穹核、流金超米粒钙K面积指数刻度环、色球温度层方位测杆与双雪羽晴空平仪翼
  s.push().translate(0, 10.06, 0).scale(10.26, 8.36, 10.26);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.52, 0.3).rotateX(0.32).scale(11.64, 11.64, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 15.16, 0.5).rotateZ(0.28).scale(0.86, 8.16, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 18.22, 10.54, 0.6).rotateZ(wSide * -0.22).scale(wSide * 6.58, 2.54, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 钟楼顶冠北斗金星
  s.push().translate(0, 22.82, 0.4).scale(2.71);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景云海月轨视动测速自记星仪观云阁（CloudSea Celestial Selenotachograph Belvedere），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicCloudSeaCelestialSelenotachographBelvedere(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.28 - 942;
  const wy = 92 + Math.sin(t * 0.42 + 23.7) * 1.25;
  const wz = -470;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙观云阁基台、皇家蓝白道黄白交角与周日视差校正环与双皇家蓝立柱
  s.push().scale(17.76, 2.0, 16.76);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.70, 0).rotateX(Math.PI * 0.5).scale(14.88, 14.88, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 11.92, 8.44, 0).scale(1.06, 7.20, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜近地点至远地点月轨视动角速度穹核、流金恒星月赤经步进刻度环、月缘游丝定时测杆与双雪羽晴空平仪翼
  s.push().translate(0, 10.08, 0).scale(10.30, 8.38, 10.30);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.56, 0.3).rotateX(0.32).scale(11.68, 11.68, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 15.22, 0.5).rotateZ(0.28).scale(0.86, 8.20, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 18.28, 10.58, 0.6).rotateZ(wSide * -0.22).scale(wSide * 6.61, 2.55, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 观云阁顶冠北斗金星
  s.push().translate(0, 22.88, 0.4).scale(2.72);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}

/**
 * 绘制单座非重复远景天途恒星测角自记星仪穹阁（Skyway Celestial Astrogoniometer Rotunda），采用独立远景视差坐标单点锚定。
 */
export function draw3DPanoramicSkywayCelestialAstrogoniometerRotunda(r, view) {
  const { cam = 0, t = 0, seals = 0 } = view || {};
  const fullDawn = seals >= 2;
  const wx = cam * 0.29 + 950;
  const wy = 93 + Math.sin(t * 0.42 + 23.9) * 1.25;
  const wz = -472;
  const coreCol = fullDawn ? '#ffd86b' : '#9ecfff';
  const s = r.stack;

  s.push().translate(wx, wy, wz);

  // 1. 雪象牙穹阁基台、皇家蓝双读数显微对径分度消偏心环与双皇家蓝立柱
  s.push().scale(17.82, 2.0, 16.82);
  r.draw('cylinder', '#fffbf2', { alpha: 0.92, emissive: 0.80, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.72, 0).rotateX(Math.PI * 0.5).scale(14.94, 14.94, 1.0);
  r.draw('torus', '#182c68', { alpha: 0.92, emissive: 0.48, depthWrite: false });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 11.96, 8.46, 0).scale(1.06, 7.22, 1.06);
    r.draw('cylinder', '#182c68', { alpha: 0.92, emissive: 0.46, depthWrite: false });
    s.pop();
  }

  // 2. 星澜毫角秒级双星位置角与大圆角距穹核、流金全周位置角刻度环、十字丝测角方位测杆与双雪羽晴空平仪翼
  s.push().translate(0, 10.10, 0).scale(10.34, 8.40, 10.34);
  r.draw('bellDome', coreCol, { alpha: 0.92, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.60, 0.3).rotateX(0.32).scale(11.72, 11.72, 0.85);
  r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 15.28, 0.5).rotateZ(0.28).scale(0.86, 8.24, 0.86);
  r.draw('taperCyl', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 18.34, 10.62, 0.6).rotateZ(wSide * -0.22).scale(wSide * 6.64, 2.56, 0.94);
    r.draw('wing', '#fffbf2', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  }

  // 3. 穹阁顶冠北斗金星
  s.push().translate(0, 22.94, 0.4).scale(2.73);
  r.draw('star3d', fullDawn ? '#fffbf2' : '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
  s.pop();
  s.pop();
}
