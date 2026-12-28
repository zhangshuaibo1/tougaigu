// Zero-dependency WebGL 3D stereoscopic diorama renderer & procedural mesh core.
// Pure presentation layer: never owns simulation clocks, physics, inputs or saves.

const TAU = Math.PI * 2;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/** parseHexColor：读取并解析持久化数据，遇到异常输入时安全降级。 */
export function parseHexColor(hex, fallback = [0.85, 0.82, 0.78]) {
  if (typeof hex !== 'string') return fallback;
  const clean = hex.trim();
  if (/^#[\da-f]{6}$/i.test(clean)) {
    return [
      parseInt(clean.slice(1, 3), 16) / 255,
      parseInt(clean.slice(3, 5), 16) / 255,
      parseInt(clean.slice(5, 7), 16) / 255,
    ];
  }
  if (/^#[\da-f]{3}$/i.test(clean)) {
    return [
      parseInt(clean[1] + clean[1], 16) / 255,
      parseInt(clean[2] + clean[2], 16) / 255,
      parseInt(clean[3] + clean[3], 16) / 255,
    ];
  }
  return fallback;
}

/** mixRgb：封装当前模块的子流程逻辑并维护边界安全。 */
export function mixRgb(a, b, t) {
  const k = clamp(t, 0, 1);
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
}

// Column-major 4x4 matrix operations with zero per-call heap allocations.
/** 将目标 4×4 浮点矩阵重置为单位矩阵。 */
export function mat4Identity(out) {
  out.fill(0);
  out[0] = 1; out[5] = 1; out[10] = 1; out[15] = 1;
  return out;
}

/** mat4Copy：封装当前模块的子流程逻辑并维护边界安全。 */
export function mat4Copy(out, a) {
  out.set(a);
  return out;
}

/** mat4Multiply：封装当前模块的子流程逻辑并维护边界安全。 */
export function mat4Multiply(out, a, b) {
  const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
  const a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
  const a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
  const a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];
  for (let i = 0; i < 4; i++) {
    const b0 = b[i * 4], b1 = b[i * 4 + 1], b2 = b[i * 4 + 2], b3 = b[i * 4 + 3];
    out[i * 4] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
    out[i * 4 + 1] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
    out[i * 4 + 2] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
    out[i * 4 + 3] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
  }
  return out;
}

/** mat4Translate：封装当前模块的子流程逻辑并维护边界安全。 */
export function mat4Translate(m, x, y, z) {
  m[12] += m[0] * x + m[4] * y + m[8] * z;
  m[13] += m[1] * x + m[5] * y + m[9] * z;
  m[14] += m[2] * x + m[6] * y + m[10] * z;
  m[15] += m[3] * x + m[7] * y + m[11] * z;
  return m;
}

/** mat4Scale：封装当前模块的子流程逻辑并维护边界安全。 */
export function mat4Scale(m, x, y, z) {
  m[0] *= x; m[1] *= x; m[2] *= x; m[3] *= x;
  m[4] *= y; m[5] *= y; m[6] *= y; m[7] *= y;
  m[8] *= z; m[9] *= z; m[10] *= z; m[11] *= z;
  return m;
}

/** mat4RotateX：封装当前模块的子流程逻辑并维护边界安全。 */
export function mat4RotateX(m, rad) {
  const s = Math.sin(rad), c = Math.cos(rad);
  const a10 = m[4], a11 = m[5], a12 = m[6], a13 = m[7];
  const a20 = m[8], a21 = m[9], a22 = m[10], a23 = m[11];
  m[4] = a10 * c + a20 * s; m[5] = a11 * c + a21 * s; m[6] = a12 * c + a22 * s; m[7] = a13 * c + a23 * s;
  m[8] = a20 * c - a10 * s; m[9] = a21 * c - a11 * s; m[10] = a22 * c - a12 * s; m[11] = a23 * c - a13 * s;
  return m;
}

/** mat4RotateY：封装当前模块的子流程逻辑并维护边界安全。 */
export function mat4RotateY(m, rad) {
  const s = Math.sin(rad), c = Math.cos(rad);
  const a00 = m[0], a01 = m[1], a02 = m[2], a03 = m[3];
  const a20 = m[8], a21 = m[9], a22 = m[10], a23 = m[11];
  m[0] = a00 * c - a20 * s; m[1] = a01 * c - a21 * s; m[2] = a02 * c - a22 * s; m[3] = a03 * c - a23 * s;
  m[8] = a00 * s + a20 * c; m[9] = a01 * s + a21 * c; m[10] = a02 * s + a22 * c; m[11] = a03 * s + a23 * c;
  return m;
}

/** mat4RotateZ：封装当前模块的子流程逻辑并维护边界安全。 */
export function mat4RotateZ(m, rad) {
  const s = Math.sin(rad), c = Math.cos(rad);
  const a00 = m[0], a01 = m[1], a02 = m[2], a03 = m[3];
  const a10 = m[4], a11 = m[5], a12 = m[6], a13 = m[7];
  m[0] = a00 * c + a10 * s; m[1] = a01 * c + a11 * s; m[2] = a02 * c + a12 * s; m[3] = a03 * c + a13 * s;
  m[4] = a10 * c - a00 * s; m[5] = a11 * c - a01 * s; m[6] = a12 * c - a02 * s; m[7] = a13 * c - a03 * s;
  return m;
}

/** mat4LookAt：封装当前模块的子流程逻辑并维护边界安全。 */
export function mat4LookAt(out, eye, center, up) {
  let zx = eye[0] - center[0], zy = eye[1] - center[1], zz = eye[2] - center[2];
  let len = Math.hypot(zx, zy, zz) || 1;
  zx /= len; zy /= len; zz /= len;
  let xx = up[1] * zz - up[2] * zy;
  let xy = up[2] * zx - up[0] * zz;
  let xz = up[0] * zy - up[1] * zx;
  len = Math.hypot(xx, xy, xz) || 1;
  xx /= len; xy /= len; xz /= len;
  const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
  out[0] = xx; out[1] = yx; out[2] = zx; out[3] = 0;
  out[4] = xy; out[5] = yy; out[6] = zy; out[7] = 0;
  out[8] = xz; out[9] = yz; out[10] = zz; out[11] = 0;
  out[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
  out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
  out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
  out[15] = 1;
  return out;
}

/**
 * Builds a two-axis off-axis + 3D stage-pivot ViewProjection matrix.
 * When `sceneYaw === 0 && scenePitch === 0`, Z=0 world coordinates (X=x, Y=-y) lock 1:1
 * to the 2D Canvas viewport [left..left+width, top..top+height].
 * When `sceneYaw` (horizontal mouse-drag rotation) or `scenePitch` (vertical wheel tumble)
 * are non-zero, the entire 3D stage & characters genuinely rotate/tumble around the viewport
 * pivot (cx, cy, 0) with exact world-space eye reconstruction for 3D lighting.
 */
/** 构建《给明天的一封信》横版世界坐标对齐的透视视图投影矩阵与相机位置。 */
export function buildWorldAlignedViewProj(vpOut, eyeOut, {
  left,
  top,
  width,
  height,
  camDist = 760,
  yawBias = 0,
  pitchBias = 0,
  sceneYaw = 0,
  scenePitch = 0,
}) {
  const halfW = Math.max(1, width * 0.5);
  const halfH = Math.max(1, height * 0.5);
  const cx = left + halfW;
  const cy = -(top + halfH);
  const dist = Math.max(180, finiteNum(camDist, 760));
  const bx = finiteNum(yawBias, 0);
  const by = finiteNum(pitchBias, 0);
  const sYaw = finiteNum(sceneYaw, 0);
  const sPitch = finiteNum(scenePitch, 0);
  const near = Math.max(64, dist - 660);
  const far = dist + 1750;
  const proj = new Float32Array(16);
  const view = new Float32Array(16);
  const f = dist / halfH;
  const aspect = halfW / halfH;
  proj.fill(0);
  proj[0] = f / aspect;
  proj[5] = f;
  // Two-axis oblique frustum shear keeps Z=0 locked 1:1 at rest while enhancing stereo depth
  proj[8] = -bx / halfW;
  proj[9] = -by / halfH;
  proj[10] = (far + near) / (near - far);
  proj[11] = -1;
  proj[14] = (2 * far * near) / (near - far);

  mat4Identity(view);
  if (sYaw === 0 && sPitch === 0) {
    eyeOut[0] = cx + bx;
    eyeOut[1] = cy + by;
    eyeOut[2] = dist;
    view[12] = -cx - bx;
    view[13] = -cy - by;
    view[14] = -dist;
  } else {
    mat4Translate(view, -bx, -by, -dist);
    if (sPitch !== 0) mat4RotateX(view, sPitch);
    if (sYaw !== 0) mat4RotateY(view, sYaw);
    mat4Translate(view, -cx, -cy, 0);

    // Exact inverse view eye position: eye = [cx, cy, 0] + Ry(-sYaw) * Rx(-sPitch) * [bx, by, dist]
    const cp = Math.cos(sPitch), sp = Math.sin(sPitch);
    const cyw = Math.cos(sYaw), syw = Math.sin(sYaw);
    const v1x = bx;
    const v1y = by * cp + dist * sp;
    const v1z = -by * sp + dist * cp;
    eyeOut[0] = cx + v1x * cyw - v1z * syw;
    eyeOut[1] = cy + v1y;
    eyeOut[2] = v1x * syw + v1z * cyw;
  }
  return mat4Multiply(vpOut, proj, view);
}

/**
 * Builds a true 3D spherical orbit ViewProjection matrix for a +Z-up cosmic battleground
 * where the stage/background plane is XY (Z = 0) and characters stand strictly perpendicular
 * to that plane along World +Z = (0, 0, 1).
 * - `pitch` (polar tilt from +Z normal, radians): 0.14 (overhead bird's-eye) .. 0.78 (default ~45° 3D view) .. 1.42 (low horizon view)
 * - `azimuth` (turntable orbit angle around World +Z, radians): orbits the camera around (centerX, centerY, centerZ)
 *   so standing 3D characters, monsters, projectiles & cosmic bodies rotate and pitch together as one unified 3D world.
 */
/** 构建《再活一局》俯仰环绕透视竞技场的视图投影矩阵与屏幕对齐基底。 */
export function buildArenaOrbitViewProj(vpOut, eyeOut, {
  centerX = 0,
  centerY = 0,
  centerZ = 14,
  width = 1280,
  height = 720,
  camDist = 720,
  pitch = 0.78,
  azimuth = 0,
} = {}) {
  const halfW = Math.max(1, width * 0.5);
  const halfH = Math.max(1, height * 0.5);
  const dist = Math.max(180, finiteNum(camDist, 720));
  const tilt = clamp(finiteNum(pitch, 0.78), 0.12, 1.46);
  const yaw = finiteNum(azimuth, 0);

  const sinT = Math.sin(tilt), cosT = Math.cos(tilt);
  const sinY = Math.sin(yaw), cosY = Math.cos(yaw);

  eyeOut[0] = centerX - sinY * dist * sinT;
  eyeOut[1] = centerY - cosY * dist * sinT;
  eyeOut[2] = centerZ + dist * cosT;

  const near = Math.max(24, dist - 640);
  const far = dist + 2800;
  const f = dist / halfH;
  const aspect = halfW / halfH;

  const proj = new Float32Array(16);
  const view = new Float32Array(16);
  proj.fill(0);
  proj[0] = f / aspect;
  proj[5] = f;
  proj[10] = (far + near) / (near - far);
  proj[11] = -1;
  proj[14] = (2 * far * near) / (near - far);

  mat4LookAt(view, eyeOut, [centerX, centerY, centerZ], [0, 0, 1]);
  return mat4Multiply(vpOut, proj, view);
}

/**
 * Project a 3D world point (X = x2d, Y = -y2d, Z = z3d) through `vp` into 2D viewport coordinates.
 * Returns `[screenX, screenY, clipW]` or `null` if behind near clip.
 */
/** 将三维世界坐标点通过视图投影矩阵映射为二维视口像素坐标与深度值。 */
export function projectWorldToViewport(vp, x2d, y2d, z3d, viewWidth, viewHeight, offsetLeft = 0, offsetTop = 0) {
  const x = x2d, y = -y2d, z = z3d;
  const cw = vp[3] * x + vp[7] * y + vp[11] * z + vp[15];
  if (!(cw > 24)) return null;
  const ndcX = (vp[0] * x + vp[4] * y + vp[8] * z + vp[12]) / cw;
  const ndcY = (vp[1] * x + vp[5] * y + vp[9] * z + vp[13]) / cw;
  return [
    offsetLeft + (ndcX * 0.5 + 0.5) * viewWidth,
    offsetTop + (0.5 - ndcY * 0.5) * viewHeight,
    cw,
  ];
}

/** finiteNum：封装当前模块的子流程逻辑并维护边界安全。 */
function finiteNum(v, fb) {
  return Number.isFinite(v) ? v : fb;
}

/** Build a clean perspective camera matrix for standalone 3D showcase turntables. */
/** 构建角色衣橱、帽盒八音盒与图鉴展台专用的特写透视视图投影矩阵。 */
export function buildShowcaseViewProj(vpOut, eyeOut, {
  aspect = 1,
  fovY = 0.68,
  eye = [0, 26, 118],
  target = [0, 18, 0],
  near = 8,
  far = 600,
} = {}) {
  const proj = new Float32Array(16);
  const view = new Float32Array(16);
  const f = 1.0 / Math.tan(fovY * 0.5);
  proj.fill(0);
  proj[0] = f / Math.max(0.1, aspect);
  proj[5] = f;
  proj[10] = (far + near) / (near - far);
  proj[11] = -1;
  proj[14] = (2 * far * near) / (near - far);
  eyeOut[0] = eye[0]; eyeOut[1] = eye[1]; eyeOut[2] = eye[2];
  mat4LookAt(view, eyeOut, target, [0, 1, 0]);
  return mat4Multiply(vpOut, proj, view);
}

/** Extract inverse-transpose 3x3 normal matrix from upper-left of model matrix. */
/** 从 4×4 模型矩阵逆转置提取用于法线光照计算的 3×3 法线变换矩阵。 */
export function mat3NormalFromMat4(out, m) {
  writeNormalMatrix(out, m);
  return out;
}

// GLSL 按列主序计算 N * n。这里写入逆转置，同时复用行列式的符号识别镜像模型。
function writeNormalMatrix(out, m) {
  const a00 = m[0], a01 = m[1], a02 = m[2];
  const a10 = m[4], a11 = m[5], a12 = m[6];
  const a20 = m[8], a21 = m[9], a22 = m[10];
  const b01 = a22 * a11 - a12 * a21;
  const b11 = -a22 * a10 + a12 * a20;
  const b21 = a21 * a10 - a11 * a20;
  let det = a00 * b01 + a01 * b11 + a02 * b21;
  if (Math.abs(det) < 1e-10) {
    out[0] = 1; out[1] = 0; out[2] = 0;
    out[3] = 0; out[4] = 1; out[5] = 0;
    out[6] = 0; out[7] = 0; out[8] = 1;
    return false;
  }
  det = 1.0 / det;
  out[0] = b01 * det;
  out[1] = b11 * det;
  out[2] = b21 * det;
  out[3] = (-a22 * a01 + a02 * a21) * det;
  out[4] = (a22 * a00 - a02 * a20) * det;
  out[5] = (-a21 * a00 + a01 * a20) * det;
  out[6] = (a12 * a01 - a02 * a11) * det;
  out[7] = (-a12 * a00 + a02 * a10) * det;
  out[8] = (a11 * a00 - a01 * a10) * det;
  return det < 0;
}

export class MatrixStack {
  constructor(maxDepth = 48) {
    this.pool = Array.from({ length: maxDepth }, () => new Float32Array(16));
    this.depth = 0;
    mat4Identity(this.pool[0]);
  }
  reset() {
    this.depth = 0;
    mat4Identity(this.pool[0]);
  }
  get current() {
    return this.pool[this.depth];
  }
  push() {
    if (this.depth + 1 >= this.pool.length) {
      this.pool.push(new Float32Array(16));
    }
    mat4Copy(this.pool[this.depth + 1], this.pool[this.depth]);
    this.depth++;
    return this;
  }
  pop() {
    if (this.depth > 0) this.depth--;
    return this;
  }
  translate(x, y, z) { mat4Translate(this.current, x, y, z); return this; }
  scale(x, y = x, z = x) { mat4Scale(this.current, x, y, z); return this; }
  rotateX(rad) { mat4RotateX(this.current, rad); return this; }
  rotateY(rad) { mat4RotateY(this.current, rad); return this; }
  rotateZ(rad) { mat4RotateZ(this.current, rad); return this; }
  /** Translate to polar XY orbit coordinates (cos(a)*r, sin(a)*r, zOffset) with zero allocation. */
  orbitXY(radius, angle, zOffset = 0) {
    mat4Translate(this.current, Math.cos(angle) * radius, Math.sin(angle) * radius, zOffset);
    return this;
  }
  /** Orient segment (0,0,0)->(0,-len,0) to span 3D vector (dx, dy, dz). */
  aimDownTo(dx, dy, dz) {
    const len = Math.hypot(dx, dy, dz);
    if (len < 1e-5) return 0.001;
    const rz = Math.atan2(dx, -dy);
    const xyLen = Math.hypot(dx, dy);
    const rx = Math.atan2(dz, xyLen);
    mat4RotateZ(this.current, rz);
    mat4RotateX(this.current, rx);
    return len;
  }
}

// --- Procedural Smooth 3D Mesh Generators ---

/** 沿母线轮廓绕 Y 轴旋转生成平滑带法线的车削回转体三维网格。 */
function buildLatheMesh(profile, radialSegments = 24, deformFn = null) {
  const rows = profile.length;
  const cols = radialSegments;
  const positions = [];
  const indices = [];

  for (let r = 0; r < rows; r++) {
    const [rad, py] = profile[r];
    const v = r / Math.max(1, rows - 1);
    for (let c = 0; c <= cols; c++) {
      const u = c / cols;
      const theta = u * TAU;
      let x = Math.sin(theta) * rad;
      let y = py;
      let z = Math.cos(theta) * rad;
      if (deformFn) {
        const p = deformFn(x, y, z, u, v, theta);
        x = p[0]; y = p[1]; z = p[2];
      }
      positions.push(x, y, z);
    }
  }
  const stride = cols + 1;
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < cols; c++) {
      const a = r * stride + c;
      const b = a + stride;
      const d = a + 1;
      const e = b + 1;
      indices.push(a, b, d, d, b, e);
    }
  }
  return computeSmoothNormals(new Float32Array(positions), new Uint16Array(indices), cols);
}

/** computeSmoothNormals：封装当前模块的子流程逻辑并维护边界安全。 */
function computeSmoothNormals(positions, indices, seamCols = 0) {
  const normals = new Float32Array(positions.length);
  for (let i = 0; i < indices.length; i += 3) {
    const ia = indices[i] * 3, ib = indices[i + 1] * 3, ic = indices[i + 2] * 3;
    const abx = positions[ib] - positions[ia], aby = positions[ib + 1] - positions[ia + 1], abz = positions[ib + 2] - positions[ia + 2];
    const acx = positions[ic] - positions[ia], acy = positions[ic + 1] - positions[ia + 1], acz = positions[ic + 2] - positions[ia + 2];
    const nx = aby * acz - abz * acy;
    const ny = abz * acx - abx * acz;
    const nz = abx * acy - aby * acx;
    normals[ia] += nx; normals[ia + 1] += ny; normals[ia + 2] += nz;
    normals[ib] += nx; normals[ib + 1] += ny; normals[ib + 2] += nz;
    normals[ic] += nx; normals[ic + 1] += ny; normals[ic + 2] += nz;
  }
  if (seamCols > 0) {
    const stride = seamCols + 1;
    const rows = Math.floor(positions.length / 3 / stride);
    for (let r = 0; r < rows; r++) {
      const first = (r * stride) * 3;
      const last = (r * stride + seamCols) * 3;
      const sx = normals[first] + normals[last];
      const sy = normals[first + 1] + normals[last + 1];
      const sz = normals[first + 2] + normals[last + 2];
      normals[first] = normals[last] = sx;
      normals[first + 1] = normals[last + 1] = sy;
      normals[first + 2] = normals[last + 2] = sz;
    }
  }
  for (let i = 0; i < normals.length; i += 3) {
    const len = Math.hypot(normals[i], normals[i + 1], normals[i + 2]) || 1;
    normals[i] /= len; normals[i + 1] /= len; normals[i + 2] /= len;
  }
  return { positions, normals, indices };
}

/** buildSphereMesh：创建并初始化模块实例或结构化数据对象。 */
function buildSphereMesh(segs = 26, rings = 18) {
  const profile = [];
  for (let i = 0; i <= rings; i++) {
    const phi = (i / rings) * Math.PI;
    profile.push([Math.sin(phi), Math.cos(phi)]);
  }
  return buildLatheMesh(profile, segs);
}

/** Organic storybook 3D human head: cranial dome, soft cheek fullness & gentle jaw taper. */
/** 生成圆润饱满、适合头盖骨主角与使者面部着色的雕塑感头颅三维网格。 */
function buildSculptedHeadMesh() {
  const rings = 24;
  const profile = [];
  for (let i = 0; i <= rings; i++) {
    const phi = (i / rings) * Math.PI;
    profile.push([Math.sin(phi), Math.cos(phi)]);
  }
  return buildLatheMesh(profile, 30, (x, y, z, u, v, theta) => {
    const lower = clamp((-y + 0.15) * 1.35, 0, 1);
    const cheek = Math.exp(-((y + 0.24) ** 2) / 0.15) * 0.09;
    const browRidge = Math.exp(-((y - 0.16) ** 2) / 0.05) * 0.025;
    const chinTaper = y < -0.35 ? 1 - ((-y - 0.35) / 0.65) * 0.17 : 1;
    // 同一极点上的所有经线必须汇合，不能让脸颊和下巴的偏移在极点翻出一圈小三角。
    const front = Math.max(0, Math.cos(theta)) * Math.min(1, Math.hypot(x, z) * 2);
    const sx = (x * chinTaper) * (1 + cheek);
    const sy = y * 1.04;
    const sz = (z * chinTaper * (z > 0 ? 0.94 : 1.02)) + front * (cheek * 0.62 + browRidge) - lower * front * 0.03;
    return [sx, sy, sz];
  });
}

/** Tapered capsule from (0, 0, 0) down to (0, -1, 0) with top/bottom spherical caps. */
/** 生成带自然粗细过渡的角色四肢与袖管胶囊体三维网格。 */
function buildLimbCapsuleMesh(rTop = 1.0, rBot = 0.82) {
  const profile = [];
  const capSteps = 5;
  for (let i = 0; i <= capSteps; i++) {
    const a = (i / capSteps) * (Math.PI * 0.5);
    profile.push([Math.sin(a) * rTop, Math.cos(a) * rTop * 0.24]);
  }
  for (let i = 1; i <= 5; i++) {
    const t = i / 5;
    const r = rTop + (rBot - rTop) * t;
    profile.push([r, -t]);
  }
  for (let i = 1; i <= capSteps; i++) {
    const a = (i / capSteps) * (Math.PI * 0.5);
    profile.push([Math.cos(a) * rBot, -1 - Math.sin(a) * rBot * 0.24]);
  }
  return buildLatheMesh(profile, 18);
}

/** Sculpted 3D hair/scarf tuft extending from (0,0,0) to (0,-1,curveZ) with crisp central ridge. */
/** 生成弧度柔顺的立体发绺与流苏飘带三维网格。 */
function buildHairLockMesh() {
  const rows = 14;
  const profile = [];
  for (let i = 0; i <= rows; i++) {
    const t = i / rows;
    const env = Math.sin(Math.pow(t, 0.66) * Math.PI);
    profile.push([Math.max(0.015, env), -t]);
  }
  return buildLatheMesh(profile, 16, (x, y, z, u, v, theta) => {
    const t = -y;
    const flatten = 0.56 + 0.16 * (1 - t);
    const ridge = Math.pow(Math.max(0, Math.cos(theta)), 3) * 0.24 * (1 - t * 0.45);
    const curlZ = t * t * 0.28;
    return [x, y, z * flatten + ridge + curlZ];
  });
}

/** Tailored 3D A-line coat / jacket torso shell from y=+0.5 (collar) to y=-0.5 (hem) with subtle pleats. */
/** 生成下摆微张的邮差风衣与节庆礼袍躯干三维网格。 */
function buildCoatTorsoMesh() {
  const profile = [
    [0.01, 0.52],
    [0.64, 0.50],
    [0.83, 0.36],
    [0.78, 0.10],
    [0.89, -0.18],
    [1.06, -0.46],
    [0.99, -0.50],
    [0.01, -0.50],
  ];
  return buildLatheMesh(profile, 28, (x, y, z, u, v, theta) => {
    const hemWeight = clamp((-y - 0.05) * 2.0, 0, 1);
    const pleat = 1 + hemWeight * Math.cos(theta * 6) * 0.032;
    return [x * pleat, y, z * 0.74 * pleat];
  });
}

/** Cambered 3D wing / cape / petal fin extending from (0,0,0) outward along +X/+Y. */
/** 生成晨星羽翼、纸鹤信封与屋脊飞翼的立体翎羽网格。 */
function buildWingMesh() {
  const rows = 12;
  const profile = [];
  for (let i = 0; i <= rows; i++) {
    const t = i / rows;
    const w = Math.sin(Math.pow(t, 0.58) * Math.PI);
    profile.push([Math.max(0.015, w), 0.5 - t]);
  }
  return buildLatheMesh(profile, 16, (x, y, z, u, v, theta) => {
    const span = 0.5 - y;
    const camber = Math.sin(span * Math.PI) * 0.14;
    const sweepX = span * 0.35;
    return [x * (0.85 + span * 0.35) + sweepX, y, z * 0.22 + camber];
  });
}

/** Sculpted 3D miniature boat / gondola hull spanning X in [-1, 1], Y in [-0.4, 0.4]. */
/** 生成书页小船、停表归舟与端午龙舟的弧形船体三维网格。 */
export function buildBoatHullMesh() {
  const rows = 14;
  const profile = [];
  for (let i = 0; i <= rows; i++) {
    const t = i / rows;
    const beam = Math.sin(t * Math.PI);
    profile.push([Math.max(0.015, beam), 1.0 - t * 2.0]);
  }
  return buildLatheMesh(profile, 18, (x, y, z, u, v, theta) => {
    const lx = y;
    const deck = Math.sin(theta);
    const sheer = (lx * lx) * 0.22;
    const hy = (deck > 0 ? 0.28 : deck * 0.48) + sheer;
    // 船长从车削网格的 Y 轴转到 X 轴后，反转横向轴以维持外表面的绕序。
    const hz = -Math.cos(theta) * (0.42 * Math.sqrt(Math.max(0.02, 1 - lx * lx * 0.88)));
    return [lx, hy, hz];
  });
}

/** Plump 3D sculpted heart centered at origin, height ~1.8, width ~1.9, depth ~0.9. */
/** 生成饱满双拱立面与柔光倒角的立体爱心信物三维网格。 */
function buildHeart3DMesh() {
  const rings = 18;
  const profile = [];
  for (let i = 0; i <= rings; i++) {
    const phi = (i / rings) * Math.PI;
    profile.push([Math.sin(phi), Math.cos(phi)]);
  }
  return buildLatheMesh(profile, 28, (x, y, z) => {
    const ax = Math.abs(x);
    const lobe = ax * 0.52 * clamp(y + 0.55, 0, 1.3);
    const pinch = y < 0 ? (1 + y * 0.38) : 1;
    const hx = x * 0.96 * pinch;
    const hy = y * 0.82 + lobe - 0.12;
    const hz = z * 0.48 * (0.75 + 0.25 * Math.cos(phiFromY(y)));
    return [hx, hy, hz];
  });
}
/** phiFromY：封装当前模块的子流程逻辑并维护边界安全。 */
function phiFromY(y) { return Math.acos(clamp(y, -1, 1)); }

/** Puffy 3D 5-pointed star centered in XY plane with soft bevelled Z thickness. */
/** 生成五角饱满隆起的立体晨星与礼花星芒三维网格。 */
export function buildStar3DMesh(points = 5, innerRatio = 0.44) {
  const verts = points * 2;
  const pos = [0, 0, 0.36, 0, 0, -0.36];
  const idx = [];
  for (let i = 0; i < verts; i++) {
    const a = (i / verts) * TAU - Math.PI * 0.5;
    const r = i % 2 === 0 ? 1.0 : innerRatio;
    pos.push(Math.cos(a) * r, -Math.sin(a) * r, 0);
  }
  for (let i = 0; i < verts; i++) {
    const cur = 2 + i;
    const nxt = 2 + ((i + 1) % verts);
    idx.push(0, nxt, cur);
    idx.push(1, cur, nxt);
  }
  return computeSmoothNormals(new Float32Array(pos), new Uint16Array(idx), 0);
}

/** 3D Pitched Gable Roof prism spanning X in [-0.5, 0.5], Y in [-0.5, 0.5], Z in [-0.5, 0.5]. */
/** 生成邮亭、鸟屋路标与温室尖顶专用的双坡山墙屋顶三维网格。 */
function buildGableRoofMesh() {
  const pos = [], norm = [], idx = [];
  function quad(a, b, c, d) {
    const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const ac = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let nx = ab[1] * ac[2] - ab[2] * ac[1];
    let ny = ab[2] * ac[0] - ab[0] * ac[2];
    let nz = ab[0] * ac[1] - ab[1] * ac[0];
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l; ny /= l; nz /= l;
    const base = pos.length / 3;
    pos.push(...a, ...b, ...c, ...d);
    norm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz, nx, ny, nz);
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  /** tri：封装当前模块的子流程逻辑并维护边界安全。 */
  function tri(a, b, c) {
    const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const ac = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let nx = ab[1] * ac[2] - ab[2] * ac[1];
    let ny = ab[2] * ac[0] - ab[0] * ac[2];
    let nz = ab[0] * ac[1] - ab[1] * ac[0];
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l; ny /= l; nz /= l;
    const base = pos.length / 3;
    pos.push(...a, ...b, ...c);
    norm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
    idx.push(base, base + 1, base + 2);
  }
  const lf = [-0.5, -0.5, 0.5], rf = [0.5, -0.5, 0.5], tf = [0, 0.5, 0.5];
  const lb = [-0.5, -0.5, -0.5], rb = [0.5, -0.5, -0.5], tb = [0, 0.5, -0.5];
  tri(lf, rf, tf);
  tri(rb, lb, tb);
  quad(lb, lf, tf, tb);
  quad(rf, rb, tb, tf);
  quad(lb, rb, rf, lf);
  return { positions: new Float32Array(pos), normals: new Float32Array(norm), indices: new Uint16Array(idx) };
}

/** 3D Pointed Gothic / Conservatory Vault Arch standing in XY plane with Z depth. */
/** 生成车站穹顶、书库长廊与折镜剧场专用的尖拱门廊三维网格。 */
export function buildGothicArchMesh(majorSegs = 24, minorSegs = 10) {
  const positions = [];
  const normals = [];
  const indices = [];
  for (let i = 0; i <= majorSegs; i++) {
    const u = i / majorSegs; // 0 (left foot) -> 0.5 (pointed apex) -> 1 (right foot)
    const a = u * Math.PI;
    const pinch = 1 + 0.24 * Math.pow(Math.sin(a), 3);
    const cx = -Math.cos(a) * 0.84;
    const cy = Math.pow(Math.sin(a), 0.78) * pinch;
    // Tangent approximation along arch curve
    const du = 0.01;
    const u2 = clamp(u + du, 0, 1), u1 = clamp(u - du, 0, 1);
    const a2 = u2 * Math.PI, a1 = u1 * Math.PI;
    const tx = (-Math.cos(a2) + Math.cos(a1)) * 0.84;
    const ty = Math.pow(Math.sin(a2), 0.78) * (1 + 0.24 * Math.pow(Math.sin(a2), 3))
      - Math.pow(Math.sin(a1), 0.78) * (1 + 0.24 * Math.pow(Math.sin(a1), 3));
    const tl = Math.hypot(tx, ty) || 1;
    const nx2d = -ty / tl, ny2d = tx / tl;

    for (let j = 0; j <= minorSegs; j++) {
      const v = (j / minorSegs) * TAU;
      const cv = Math.cos(v), sv = Math.sin(v);
      const rx = 0.14, rz = 0.22;
      positions.push(cx + nx2d * cv * rx, cy + ny2d * cv * rx, sv * rz);
      const len = Math.hypot(cv / rx, sv / rz);
      normals.push(nx2d * cv / rx / len, ny2d * cv / rx / len, sv / rz / len);
    }
  }
  const stride = minorSegs + 1;
  for (let i = 0; i < majorSegs; i++) {
    for (let j = 0; j < minorSegs; j++) {
      const a = i * stride + j;
      const b = a + stride;
      indices.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }
  return { positions: new Float32Array(positions), normals: new Float32Array(normals), indices: new Uint16Array(indices) };
}

/** 3D Architectural Column with Capital, Moulded Rings, Entasis Shaft & Base Plinth (Y in [-0.5, 0.5]). */
/** 生成带纵向凹槽高光细节的古典立柱三维网格。 */
function buildFlutedPillarMesh() {
  const profile = [
    [0.01, 0.50],
    [1.18, 0.50],
    [1.18, 0.44],
    [0.92, 0.39],
    [0.74, 0.34],
    [0.78, 0.05],
    [0.82, -0.34],
    [1.02, -0.40],
    [1.22, -0.45],
    [1.22, -0.50],
    [0.01, -0.50],
  ];
  return buildLatheMesh(profile, 24, (x, y, z, u, v, theta) => {
    const inShaft = Math.abs(y) < 0.33 ? 1 : 0;
    const flute = 1 - inShaft * (0.045 * Math.max(0, Math.cos(theta * 8)));
    return [x * flute, y, z * flute];
  });
}

/** 3D Clockwork Cogwheel in XY plane (radius ~1.0, Z thickness ~0.36) with 12 extruded teeth. */
/** 生成八音盒发条、怀表擒纵轮与蒸汽钟楼专用的立体齿轮网格。 */
function buildGear3DMesh(teeth = 12) {
  const segs = teeth * 4;
  const pos = [], idx = [];
  const halfZ = 0.18;
  // Front center = 0, Back center = 1
  pos.push(0, 0, halfZ, 0, 0, -halfZ);
  for (let i = 0; i < segs; i++) {
    const a = (i / segs) * TAU;
    const toothPhase = i % 4;
    const r = (toothPhase === 1 || toothPhase === 2) ? 1.0 : 0.78;
    pos.push(Math.cos(a) * r, Math.sin(a) * r, halfZ);
    pos.push(Math.cos(a) * r, Math.sin(a) * r, -halfZ);
  }
  for (let i = 0; i < segs; i++) {
    const next = (i + 1) % segs;
    const f0 = 2 + i * 2, b0 = f0 + 1;
    const f1 = 2 + next * 2, b1 = f1 + 1;
    idx.push(0, f0, f1);
    idx.push(1, b1, b0);
    idx.push(f0, b0, f1, f1, b0, b1);
  }
  return computeSmoothNormals(new Float32Array(pos), new Uint16Array(idx), 0);
}

/** Bevelled 3D rounded box centered at origin spanning [-0.5, +0.5]^3. */
/** 生成边缘带高光倒角的立体方盒、站台石砖与精装书册三维网格。 */
export function buildBevelBoxMesh(bevel = 0.12, segs = 3) {
  const n = 6 + segs * 2;
  const positions = [];
  const normals = [];
  const indices = [];
  const r = clamp(bevel, 0.02, 0.45);
  const inner = 0.5 - r;

  /** addFace：封装当前模块的子流程逻辑并维护边界安全。 */
  function addFace(uAxis, vAxis, wAxis, wSign) {
    const base = positions.length / 3;
    const steps = n;
    for (let j = 0; j <= steps; j++) {
      for (let i = 0; i <= steps; i++) {
        const su = (i / steps) * 2 - 1;
        const sv = (j / steps) * 2 - 1;
        const p = [0, 0, 0];
        p[uAxis] = su * 0.5;
        p[vAxis] = sv * 0.5;
        p[wAxis] = wSign * 0.5;
        const cx = clamp(p[0], -inner, inner);
        const cy = clamp(p[1], -inner, inner);
        const cz = clamp(p[2], -inner, inner);
        let dx = p[0] - cx, dy = p[1] - cy, dz = p[2] - cz;
        const d = Math.hypot(dx, dy, dz) || 1;
        dx /= d; dy /= d; dz /= d;
        positions.push(cx + dx * r, cy + dy * r, cz + dz * r);
        normals.push(dx, dy, dz);
      }
    }
    const stride = steps + 1;
    for (let j = 0; j < steps; j++) {
      for (let i = 0; i < steps; i++) {
        const a = base + j * stride + i;
        const b = a + stride;
        const c = a + 1;
        const d = b + 1;
        if (wSign > 0) indices.push(a, c, b, c, d, b);
        else indices.push(a, b, c, c, b, d);
      }
    }
  }
  addFace(0, 1, 2, 1);
  addFace(0, 1, 2, -1);
  // 局部 U × V 必须指向对应正轴，四个侧面才能在俯视与左右绕行时正确遮挡。
  addFace(1, 2, 0, -1);
  addFace(1, 2, 0, 1);
  addFace(2, 0, 1, -1);
  addFace(2, 0, 1, 1);
  return { positions:new Float32Array(positions), normals:new Float32Array(normals), indices:new Uint16Array(indices) };
}

/** buildTorusMesh：创建并初始化模块实例或结构化数据对象。 */
export function buildTorusMesh(majorR = 0.78, minorR = 0.22, majorSegs = 26, minorSegs = 14, arc = TAU) {
  const positions = [];
  const normals = [];
  const indices = [];
  for (let i = 0; i <= majorSegs; i++) {
    const u = (i / majorSegs) * arc;
    const cu = Math.cos(u), su = Math.sin(u);
    for (let j = 0; j <= minorSegs; j++) {
      const v = (j / minorSegs) * TAU;
      const cv = Math.cos(v), sv = Math.sin(v);
      const rad = majorR + minorR * cv;
      positions.push(rad * cu, minorR * sv, rad * su);
      normals.push(cv * cu, sv, cv * su);
    }
  }
  const stride = minorSegs + 1;
  for (let i = 0; i < majorSegs; i++) {
    for (let j = 0; j < minorSegs; j++) {
      const a = i * stride + j;
      const b = a + stride;
      indices.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }
  return { positions: new Float32Array(positions), normals: new Float32Array(normals), indices: new Uint16Array(indices) };
}

// 桥拱、门楣和面部弧线均以宽、高、厚度建模。半圆环的原生平面是 XZ，
// 在上传前转到 XY 一次，保证拱脚在下、拱顶沿局部 +Y，无需逐帧纠正数百个调用点。
export function orientRingToXY(mesh) {
  for (const values of [mesh.positions, mesh.normals]) {
    for (let i = 0; i < values.length; i += 3) {
      const y = values[i + 1];
      values[i + 1] = values[i + 2];
      values[i + 2] = -y;
    }
  }
  return mesh;
}

export function buildArchMesh() {
  return orientRingToXY(buildTorusMesh(.86, .14, 28, 10, Math.PI));
}

/** buildCylinderMesh：创建并初始化模块实例或结构化数据对象。 */
function buildCylinderMesh(rTop = 1, rBot = 1, segs = 20) {
  const profile = [
    [0.001, 0.5],
    [rTop, 0.5],
    [rTop, 0.46],
    [rBot, -0.46],
    [rBot, -0.5],
    [0.001, -0.5],
  ];
  return buildLatheMesh(profile, segs);
}

/** buildConeMesh：创建并初始化模块实例或结构化数据对象。 */
function buildConeMesh(segs = 20) {
  const profile = [
    [0.005, 0.5],
    [0.35, 0.15],
    [0.72, -0.2],
    [1.0, -0.47],
    [0.95, -0.5],
    [0.005, -0.5],
  ];
  return buildLatheMesh(profile, segs);
}

/** buildMushroomCapMesh：创建并初始化模块实例或结构化数据对象。 */
function buildMushroomCapMesh() {
  const profile = [
    [0.01, 0.52],
    [0.36, 0.48],
    [0.72, 0.30],
    [0.98, 0.04],
    [1.04, -0.14],
    [0.90, -0.24],
    [0.35, -0.14],
    [0.01, -0.10],
  ];
  return buildLatheMesh(profile, 24);
}

/** buildOctahedronMesh：创建并初始化模块实例或结构化数据对象。 */
function buildOctahedronMesh() {
  const top = [0, 1, 0], bot = [0, -1, 0];
  const ring = [[1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 0, -1]];
  const pos = [], norm = [], idx = [];
  let v = 0;
  /** tri：封装当前模块的子流程逻辑并维护边界安全。 */
  function tri(a, b, c) {
    const abx = b[0] - a[0], aby = b[1] - a[1], abz = b[2] - a[2];
    const acx = c[0] - a[0], acy = c[1] - a[1], acz = c[2] - a[2];
    let nx = aby * acz - abz * acy, ny = abz * acx - abx * acz, nz = abx * acy - aby * acx;
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l; ny /= l; nz /= l;
    pos.push(...a, ...b, ...c);
    norm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
    idx.push(v, v + 1, v + 2);
    v += 3;
  }
  for (let i = 0; i < 4; i++) {
    const cur = ring[i], nxt = ring[(i + 1) % 4];
    tri(top, nxt, cur);
    tri(bot, cur, nxt);
  }
  return { positions: new Float32Array(pos), normals: new Float32Array(norm), indices: new Uint16Array(idx) };
}

/** buildShadowDiscMesh：创建并初始化模块实例或结构化数据对象。 */
function buildShadowDiscMesh(segs = 24) {
  const pos = [0, 0, 0], norm = [0, 1, 0], idx = [];
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * TAU;
    pos.push(Math.cos(a), 0, Math.sin(a));
    norm.push(Math.cos(a), 0, Math.sin(a));
  }
  for (let i = 1; i <= segs; i++) idx.push(0, i + 1, i);
  return { positions: new Float32Array(pos), normals: new Float32Array(norm), indices: new Uint16Array(idx) };
}

/** XY-plane radial disc for 3D depth-occluded volumetric light halos. */
/** 生成中心柔亮、边缘平滑衰减的圆形光晕薄盘三维网格。 */
function buildHaloDiscMesh(segs = 24) {
  const pos = [0, 0, 0], norm = [0, 1, 0], idx = [];
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * TAU;
    pos.push(Math.cos(a), Math.sin(a), 0);
    norm.push(Math.cos(a), 0, Math.sin(a));
  }
  for (let i = 1; i <= segs; i++) idx.push(0, i, i + 1);
  return { positions: new Float32Array(pos), normals: new Float32Array(norm), indices: new Uint16Array(idx) };
}

/** R001: Sculpted 3D Crescent Moon / Scythe Arc in XY plane with tapered horns & smooth bevelled Z fullness. */
/** 生成立体弦月路标与夜空弯月挂饰三维网格。 */
function buildCrescent3DMesh(majorSegs = 24, minorSegs = 10) {
  const positions = [];
  const indices = [];
  const span = Math.PI * 1.42;
  for (let i = 0; i <= majorSegs; i++) {
    const u = i / majorSegs;
    const a = (u - 0.5) * span;
    const taper = Math.sin(u * Math.PI);
    const fullness = Math.pow(Math.max(0.02, taper), 0.72);
    const cx = Math.cos(a) * 0.82;
    const cy = Math.sin(a) * 0.88;
    const rx = 0.025 + 0.24 * fullness;
    const rz = 0.02 + 0.17 * fullness;
    const nx2d = Math.cos(a);
    const ny2d = Math.sin(a);
    for (let j = 0; j <= minorSegs; j++) {
      const v = (j / minorSegs) * TAU;
      const cv = Math.cos(v), sv = Math.sin(v);
      const asym = cv < 0 ? 0.62 : 1.0;
      positions.push(cx + nx2d * cv * rx * asym, cy + ny2d * cv * rx * asym, sv * rz);
    }
  }
  const stride = minorSegs + 1;
  for (let i = 0; i < majorSegs; i++) {
    for (let j = 0; j < minorSegs; j++) {
      const a = i * stride + j;
      const b = a + stride;
      indices.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  return computeSmoothNormals(new Float32Array(positions), new Uint16Array(indices), minorSegs);
}

/** R002: Broad Coplanar Planetary Cassini Ring / Relativistic Accretion Disc in XZ plane (innerR..1.0). */
/** 生成带同心星轨刻度的法阵光环与迎宾星盘薄片网格。 */
function buildRingedDiscMesh(innerR = 0.58, segs = 36) {
  const profile = [
    [innerR, 0.0],
    [innerR + 0.06, 0.032],
    [0.80, 0.026],
    [0.98, 0.012],
    [1.00, 0.0],
    [0.98, -0.012],
    [0.80, -0.026],
    [innerR + 0.06, -0.032],
    [innerR, 0.0],
  ];
  return buildLatheMesh(profile, segs);
}

/** R003: 6-Faceted Hexagonal Tapered Crystal Spire along Y in [-0.55, 0.65] (distinct from octahedron). */
/** 生成多棱折光晶柱、冰晶灯芯与星界方尖碑三维网格。 */
function buildCrystalSpireMesh(sides = 6) {
  const profile = [
    [0.004, 0.65],
    [0.44, 0.30],
    [0.54, -0.18],
    [0.34, -0.44],
    [0.004, -0.55],
  ];
  return buildLatheMesh(profile, sides);
}

/** R004: Flared Scalloped Bell / Lantern / Bipolar Nebula Lobe Dome along Y in [-0.5, 0.5]. */
/** 生成黄铜车铃、雪夜铜铃与玻璃花罩专用的钟形穹顶三维网格。 */
function buildBellDomeMesh(segs = 24) {
  const profile = [
    [0.008, 0.50],
    [0.28, 0.46],
    [0.54, 0.30],
    [0.68, 0.04],
    [0.86, -0.26],
    [1.02, -0.46],
    [0.92, -0.50],
    [0.68, -0.34],
    [0.38, 0.06],
    [0.008, 0.32],
  ];
  return buildLatheMesh(profile, segs, (x, y, z, u, v, theta) => {
    const flare = clamp((-y - 0.1) * 2.2, 0, 1);
    const scallop = 1 + flare * Math.cos(theta * 8) * 0.04;
    return [x * scallop, y, z * scallop];
  });
}

/** R005: Helical 3D Starlight / Aurora / Plasma Streamer Ribbon along Y in [-0.5, 0.5]. */
/** 生成螺旋上升的五彩丝绦、风铃飘带与星轨流光三维网格。 */
function buildTwistedRibbonMesh(rows = 18, cols = 6) {
  const positions = [];
  const indices = [];
  for (let r = 0; r <= rows; r++) {
    const v = r / rows;
    const y = 0.5 - v;
    const twist = v * Math.PI * 1.65;
    const swayX = Math.sin(v * Math.PI * 1.5) * 0.18;
    const width = Math.sin(Math.pow(v, 0.65) * Math.PI) * 0.42 + 0.03;
    const ct = Math.cos(twist), st = Math.sin(twist);
    for (let c = 0; c <= cols; c++) {
      const u = (c / cols) * 2 - 1;
      const lx = u * width;
      const lz = -Math.sin(u * Math.PI) * Math.min(width * .24, .065);
      positions.push(swayX + lx * ct - lz * st, y, lx * st + lz * ct);
    }
  }
  const stride = cols + 1;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const a = r * stride + c;
      const b = a + stride;
      indices.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  return computeSmoothNormals(new Float32Array(positions), new Uint16Array(indices), 0);
}

/** 生成束腰微蓬、带十道自然柔波褶皱的立体礼裙与战袍下摆三维网格。 */
function buildSkirtDomeMesh(segs = 30) {
  const profile = [
    [0.01, 0.52],
    [0.54, 0.50],
    [0.60, 0.32],
    [0.74, 0.08],
    [0.92, -0.18],
    [1.08, -0.44],
    [1.02, -0.50],
    [0.01, -0.48],
  ];
  return buildLatheMesh(profile, segs, (x, y, z, u, v, theta) => {
    const flare = clamp((-y + 0.12) * 1.45, 0, 1);
    const pleat = 1 + flare * Math.cos(theta * 10) * 0.058 + flare * Math.sin(theta * 5) * 0.024;
    const swayZ = flare * 0.04;
    return [x * pleat, y, z * 0.90 * pleat - swayZ];
  });
}

/** 生成带圆润鞋头、足背弓弧与厚实鞋底倒角的立体冒险战靴三维网格。 */
function buildBootMesh(segs = 22) {
  const rings = 14;
  const profile = [];
  for (let i = 0; i <= rings; i++) {
    const phi = (i / rings) * Math.PI;
    profile.push([Math.sin(phi), Math.cos(phi)]);
  }
  return buildLatheMesh(profile, segs, (x, y, z) => {
    const soleFlat = y < -0.58 ? (-0.58 + (y + 0.58) * 0.28) : y;
    const toePull = z > 0 ? (1 + (1 - Math.abs(y)) * 0.36) : 0.88;
    const anklePinch = y > 0.25 ? (1 - (y - 0.25) * 0.28) : 1.04;
    return [x * 0.88 * anklePinch, soleFlat * 0.82, z * 1.18 * toePull];
  });
}

const VERT_SHADER = `
attribute vec3 aPos;
attribute vec3 aNorm;
uniform mat4 uViewProj;
uniform mat4 uModel;
uniform mat3 uNormalMat;
varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec3 vLocalNorm;
varying vec3 vLocalPos;
void main() {
  vec4 wp = uModel * vec4(aPos, 1.0);
  vWorldPos = wp.xyz;
  vNormal = normalize(uNormalMat * aNorm);
  vLocalNorm = aNorm;
  vLocalPos = aPos;
  gl_Position = uViewProj * wp;
}
`;

const FRAG_SHADER = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec3 vLocalNorm;
varying vec3 vLocalPos;

uniform vec3 uEyePos;
uniform vec4 uColor;
uniform vec4 uMaterial; // x: roughness, y: subsurface, z: rimStrength, w: emissive
uniform float uAniso;   // >0 enables Kajiya-Kay hair/silk anisotropic sheen band
uniform vec3 uRimColor;
uniform vec3 uKeyDir;
uniform vec3 uUpDir;
uniform vec3 uKeyColor;
uniform vec3 uSkyAmb;
uniform vec3 uGroundAmb;
uniform vec3 uFogColor;
uniform vec3 uFogParams; // x: zStart (e.g. -45), y: invSpan (1/460), z: maxFog (0..0.85)
uniform float uShadowMode; // 0: lit mesh, 1: shadow, 2: halo, 3: arena surface

uniform vec4 uLightPosRadius[6];
uniform vec3 uLightColor[6];

void main() {
  // 世界坐标上的矿脉随走位产生视差，边缘透明度保持视野开放。
  if (uShadowMode > 2.5) {
    vec2 p = vWorldPos.xy * 0.004;
    float field = sin(p.x * 1.26 + p.y * 0.78) * sin(p.y * 1.14 - p.x * 0.64);
    float folds = sin(p.y * 6.2 - p.x * 3.1 + sin(p.x * 2.2 + p.y * 2.9) * 1.6 + field * 2.7);
    float veins = pow(1.0 - abs(folds), 13.0) * smoothstep(-0.4, 0.73, field);
    float facets = sin(p.y * 12.7 + p.x * 8.2) * sin(p.x * 11.6 - p.y * 9.1);
    vec3 mist = mix(vec3(0.026, 0.040, 0.083), uColor.rgb * 0.24, 0.29 + field * 0.20);
    mist += uColor.rgb * (veins * 0.15 + smoothstep(0.58, 1.0, facets) * 0.016);
    float alpha = uColor.a * (0.77 + field * 0.18) * (1.0 - smoothstep(0.2, 1.0, length(vLocalPos.xy)));
    gl_FragColor = vec4(mist * alpha, alpha);
    return;
  }
  if (uShadowMode > 1.5) {
    float edge = clamp(vLocalNorm.y, 0.0, 1.0);
    float core = pow(smoothstep(0.32, 1.0, edge), 2.8);
    float corona = pow(smoothstep(0.0, 1.0, edge), 1.85);
    float falloff = mix(corona, core, 0.36);
    float ha = uColor.a * falloff;
    vec3 glow = mix(uColor.rgb * 1.12, mix(uColor.rgb, vec3(1.0, 0.98, 0.94), 0.38) * 1.55, core);
    gl_FragColor = vec4(glow * ha, ha * 0.54);
    return;
  }
  if (uShadowMode > 0.5) {
    float edge = clamp(vLocalNorm.y, 0.0, 1.0);
    float soft = smoothstep(0.0, 1.0, edge);
    float sa = uColor.a * soft * soft;
    gl_FragColor = vec4(uColor.rgb * sa, sa);
    return;
  }

  vec3 N = normalize(vNormal);
  vec3 V = normalize(uEyePos - vWorldPos);
  vec3 U = normalize(uUpDir);
  vec3 base = uColor.rgb;

  // Sculptural cavity & vertical micro-gradient so rounded 3D forms read crisp and tangible
  base *= mix(0.86, 1.05, smoothstep(-0.78, 0.78, vLocalPos.y));

  // Scene-up-aligned hemisphere sky/space ambient (works for both +Y and +Z up 3D stages)
  float hemi = dot(N, U) * 0.5 + 0.5;
  vec3 ambient = mix(uGroundAmb, uSkyAmb, smoothstep(0.06, 0.94, hemi)) * base;

  // Soft wrap diffuse with dark-core shadow contrast + warm subsurface scatter
  vec3 L = normalize(uKeyDir);
  float rawNdl = dot(N, L);
  float wrap = uMaterial.y * 0.44;
  float ndl = max(0.0, (rawNdl + wrap) / (1.0 + wrap));
  float coreDepth = mix(0.84, 1.0, smoothstep(-0.38, 0.34, rawNdl));
  float scatter = uMaterial.y * smoothstep(-0.10, 0.44, rawNdl + 0.28) * (1.0 - smoothstep(0.24, 0.88, rawNdl));
  vec3 scatterTint = vec3(1.0, 0.54, 0.40) * scatter * 0.30;

  // Crisp microfacet specular + optional Kajiya-Kay hair/silk anisotropic sheen band
  vec3 H = normalize(L + V);
  float rough = clamp(uMaterial.x, 0.06, 1.0);
  float shininess = mix(128.0, 8.0, rough * rough);
  float specStrength = mix(0.82, 0.05, rough);
  float spec = pow(max(dot(N, H), 0.0), shininess) * specStrength * smoothstep(-0.12, 0.16, rawNdl);

  vec3 anisoSpec = vec3(0.0);
  if (uAniso > 0.01) {
    vec3 T = normalize(cross(N, vec3(1.0, 0.15, 0.25)));
    float tdoth = dot(T, H);
    float sinTH = sqrt(max(0.0, 1.0 - tdoth * tdoth));
    float strand = pow(sinTH, 26.0) * smoothstep(-0.2, 0.6, rawNdl) * uAniso;
    anisoSpec = mix(base, vec3(1.0, 0.90, 0.76), 0.55) * strand * 0.54;
  }

  vec3 lit = (ambient * coreDepth) + base * uKeyColor * ndl + scatterTint * base + uKeyColor * spec + anisoSpec;

  // Scene-up-aligned cool cosmic backlight fill so shadow flanks retain sculptural 3D depth
  vec3 B = normalize(-L * 0.72 + U * 0.54);
  float backDiff = max(0.0, dot(N, B)) * 0.26;
  lit += base * uSkyAmb * backDiff;

  // Up to 6 dynamic 3D world point lights
  for (int i = 0; i < 6; i++) {
    float invR = uLightPosRadius[i].w;
    if (invR > 0.00001) {
      vec3 toLight = uLightPosRadius[i].xyz - vWorldPos;
      float dist = length(toLight);
      float att = clamp(1.0 - dist * invR, 0.0, 1.0);
      att = att * att;
      if (att > 0.001) {
        vec3 pL = toLight / max(dist, 0.001);
        float pNdl = max(0.0, (dot(N, pL) + 0.35) / 1.35);
        vec3 pH = normalize(pL + V);
        float pSpec = pow(max(dot(N, pH), 0.0), shininess * 0.7) * specStrength * 0.72;
        lit += (base * pNdl + vec3(pSpec)) * uLightColor[i] * att;
      }
    }
  }

  // Luminous Fresnel 3D silhouette rim light + optional pearlescent spectral iridescence (uAniso > 0.65)
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  float fresnel = pow(1.0 - ndv, 2.25);
  vec3 rimTint = uRimColor;
  if (uAniso > 0.65) {
    vec3 film = 0.5 + 0.5 * cos(6.28318 * (ndv * 1.35 + vec3(0.0, 0.33, 0.67)));
    rimTint = mix(uRimColor, film, clamp((uAniso - 0.65) * 0.85, 0.0, 0.55));
  }
  lit += rimTint * fresnel * uMaterial.z * (0.38 + 0.62 * hemi);

  // Self-illumination
  lit = mix(lit, base * (1.0 + uMaterial.w * 0.40), clamp(uMaterial.w, 0.0, 1.0));

  // Highlight roll-off keeps warm lanterns & skin highlights creamy
  lit = lit / (1.0 + lit * 0.14);

  // Optional 3D aerial perspective depth fog for distant architecture (z < zStart)
  if (uFogParams.z > 0.001) {
    float depthBehind = max(0.0, uFogParams.x - vWorldPos.z);
    float fogAmt = smoothstep(0.0, 1.0, depthBehind * uFogParams.y) * uFogParams.z * (1.0 - uMaterial.w * 0.55);
    lit = mix(lit, uFogColor, clamp(fogAmt, 0.0, 0.88));
  }

  gl_FragColor = vec4(lit * uColor.a, uColor.a);
}
`;

/** compileShader：封装当前模块的子流程逻辑并维护边界安全。 */
function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

// 软件光栅化（SwiftShader / llvmpipe 等）下，本项目的 3D 舞台每帧需要数千次
// drawElements；实测同机 RAF p50 约 500ms，阻塞输入与物理步进。此时直接回退到
// 游戏自带的 2D 渲染路径（各挂载点均已具备 `!r` 容错），保证玩法与交互流畅。
// 真实 GPU 设备不受影响，3D 仍默认开启；如需在软件渲染环境强制查看 3D，
// 可使用 ?force3d=1 或 localStorage['tougaigu-force-3d']='1'。
let detectedSoftwareRasterizer = null;
let rendererFallbackNotified = false;

/** isSoftwareRasterizer：校验输入值或运行状态是否满足业务与安全边界约束。 */
function isSoftwareRasterizer(gl) {
  try {
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL) || '') : '';
    return /swiftshader|llvmpipe|softpipe|software rasterizer|mesa offscreen|basic render driver/i.test(name);
  } catch {
    return false;
  }
}

/** force3DEnabled：封装当前模块的子流程逻辑并维护边界安全。 */
function force3DEnabled() {
  try {
    if (/[?&]force3d=1(?:&|$)/.test(globalThis.location?.search || '')) return true;
    if (globalThis.localStorage?.getItem('tougaigu-force-3d') === '1') return true;
  } catch { /* Storage may be unavailable. */ }
  return false;
}

/** 战斗按 XZ 平面构建光环，横版梦境与画册按 XY 平面构建。只在上传时处理一次。 */
export function createDioramaRenderer(existingCanvas = null, { ringPlane = 'xz' } = {}) {
  // 已判定为软件渲染时走快速失败，避免每帧反复创建 WebGL 上下文。
  if (!existingCanvas && detectedSoftwareRasterizer === true && !force3DEnabled()) return null;
  const doc = typeof document !== 'undefined' ? document : null;
  const canvas = existingCanvas || doc?.createElement?.('canvas') || null;
  if (!canvas || typeof canvas.getContext !== 'function') return null;

  const attrs = { alpha: true, antialias: true, depth: true, stencil: false, premultipliedAlpha: true, preserveDrawingBuffer: false };
  const gl = canvas.getContext('webgl2', attrs) || canvas.getContext('webgl', attrs) || canvas.getContext('experimental-webgl', attrs);
  if (!gl) return null;

  // 显式传入 canvas 表示调用方明确要求真实渲染器，跳过能力检测。
  if (!existingCanvas) {
    if (detectedSoftwareRasterizer === null) detectedSoftwareRasterizer = isSoftwareRasterizer(gl);
    if (detectedSoftwareRasterizer && !force3DEnabled()) {
      if (!rendererFallbackNotified) {
        rendererFallbackNotified = true;
        console.info('[tougaigu] 检测到软件 WebGL 渲染器，3D 舞台已自动回退到 2D；如需强制 3D 请加 ?force3d=1。');
      }
      return null;
    }
  }

  const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SHADER);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SHADER);
  if (!vs || !fs) return null;

  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;

  const loc = {
    aPos: gl.getAttribLocation(program, 'aPos'),
    aNorm: gl.getAttribLocation(program, 'aNorm'),
    uViewProj: gl.getUniformLocation(program, 'uViewProj'),
    uModel: gl.getUniformLocation(program, 'uModel'),
    uNormalMat: gl.getUniformLocation(program, 'uNormalMat'),
    uEyePos: gl.getUniformLocation(program, 'uEyePos'),
    uColor: gl.getUniformLocation(program, 'uColor'),
    uMaterial: gl.getUniformLocation(program, 'uMaterial'),
    uAniso: gl.getUniformLocation(program, 'uAniso'),
    uRimColor: gl.getUniformLocation(program, 'uRimColor'),
    uKeyDir: gl.getUniformLocation(program, 'uKeyDir'),
    uUpDir: gl.getUniformLocation(program, 'uUpDir'),
    uKeyColor: gl.getUniformLocation(program, 'uKeyColor'),
    uSkyAmb: gl.getUniformLocation(program, 'uSkyAmb'),
    uGroundAmb: gl.getUniformLocation(program, 'uGroundAmb'),
    uFogColor: gl.getUniformLocation(program, 'uFogColor'),
    uFogParams: gl.getUniformLocation(program, 'uFogParams'),
    uShadowMode: gl.getUniformLocation(program, 'uShadowMode'),
    uLightPosRadius: gl.getUniformLocation(program, 'uLightPosRadius[0]'),
    uLightColor: gl.getUniformLocation(program, 'uLightColor[0]'),
  };

  /** uploadMesh：封装当前模块的子流程逻辑并维护边界安全。 */
  function uploadMesh(data) {
    const posBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, data.positions, gl.STATIC_DRAW);

    const normBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
    gl.bufferData(gl.ARRAY_BUFFER, data.normals, gl.STATIC_DRAW);

    const idxBuf = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, data.indices, gl.STATIC_DRAW);

    return { posBuf, normBuf, idxBuf, count: data.indices.length };
  }

  const uploadRing = mesh => uploadMesh(ringPlane === 'xy' ? orientRingToXY(mesh) : mesh);
  const meshes = {
    sphere: uploadMesh(buildSphereMesh(26, 18)),
    lowSphere: uploadMesh(buildSphereMesh(14, 10)),
    head: uploadMesh(buildSculptedHeadMesh()),
    limb: uploadMesh(buildLimbCapsuleMesh(1.0, 0.80)),
    thickLimb: uploadMesh(buildLimbCapsuleMesh(1.0, 0.92)),
    hairLock: uploadMesh(buildHairLockMesh()),
    coat: uploadMesh(buildCoatTorsoMesh()),
    skirtDome: uploadMesh(buildSkirtDomeMesh(30)),
    bootMesh: uploadMesh(buildBootMesh(22)),
    wing: uploadMesh(buildWingMesh()),
    boatHull: uploadMesh(buildBoatHullMesh()),
    heart3d: uploadMesh(buildHeart3DMesh()),
    star3d: uploadMesh(buildStar3DMesh(5, 0.44)),
    gableRoof: uploadMesh(buildGableRoofMesh()),
    gothicArch: uploadMesh(buildGothicArchMesh(24, 10)),
    flutedPillar: uploadMesh(buildFlutedPillarMesh()),
    gear3d: uploadMesh(buildGear3DMesh(12)),
    box: uploadMesh(buildBevelBoxMesh(0.11, 3)),
    softBox: uploadMesh(buildBevelBoxMesh(0.22, 3)),
    torus: uploadRing(buildTorusMesh(0.78, 0.22, 26, 14)),
    thinTorus: uploadRing(buildTorusMesh(0.90, 0.085, 28, 10)),
    arch: uploadMesh(buildArchMesh()),
    cylinder: uploadMesh(buildCylinderMesh(1, 1, 20)),
    taperCyl: uploadMesh(buildCylinderMesh(0.72, 1.0, 20)),
    cone: uploadMesh(buildConeMesh(20)),
    mushroom: uploadMesh(buildMushroomCapMesh()),
    crescent3d: uploadMesh(buildCrescent3DMesh(24, 10)),
    ringedDisc: uploadRing(buildRingedDiscMesh(0.58, 36)),
    crystalSpire: uploadMesh(buildCrystalSpireMesh(6)),
    bellDome: uploadMesh(buildBellDomeMesh(24)),
    twistedRibbon: uploadMesh(buildTwistedRibbonMesh(18, 6)),
    gem: uploadMesh(buildOctahedronMesh()),
    shadow: uploadMesh(buildShadowDiscMesh(24)),
    halo: uploadMesh(buildHaloDiscMesh(24)),
    arenaSurface: uploadMesh({
      positions: new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]),
      normals: new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1]),
      indices: new Uint16Array([0, 1, 2, 0, 2, 3]),
    }),
  };

  const instExt = typeof gl.drawElementsInstanced === 'function'
    ? {
        draw: (mode, count, type, offset, primcount) => gl.drawElementsInstanced(mode, count, type, offset, primcount),
        divisor: (locIdx, div) => gl.vertexAttribDivisor(locIdx, div),
      }
    : (() => {
        const ext = gl.getExtension?.('ANGLE_instanced_arrays');
        return ext
          ? {
              draw: (mode, count, type, offset, primcount) => ext.drawElementsInstancedANGLE(mode, count, type, offset, primcount),
              divisor: (locIdx, div) => ext.vertexAttribDivisorANGLE(locIdx, div),
            }
          : null;
      })();

  let instProgram = null;
  let instVs = null;
  let instFs = null;
  let instLoc = null;
  let instBuf = null;
  let instData = new Float32Array(256 * 8);
  let instCapacity = 256;

  if (instExt) {
    instVs = compileShader(gl, gl.VERTEX_SHADER, `
attribute vec3 aPos;
attribute vec3 aNorm;
attribute vec4 aInstPosScale;
attribute vec4 aInstColor;
uniform mat4 uViewProj;
varying vec3 vNormal;
varying vec4 vColor;
void main() {
  vec3 wp = aPos * aInstPosScale.w + aInstPosScale.xyz;
  vNormal = aNorm;
  vColor = aInstColor;
  gl_Position = uViewProj * vec4(wp, 1.0);
}`);
    instFs = compileShader(gl, gl.FRAGMENT_SHADER, `
precision mediump float;
varying vec3 vNormal;
varying vec4 vColor;
uniform float uEmissive;
void main() {
  vec3 N = normalize(vNormal);
  float hemi = N.y * 0.35 + 0.65;
  vec3 lit = mix(vColor.rgb * hemi, vColor.rgb * (1.0 + uEmissive * 0.42), clamp(uEmissive, 0.0, 1.0));
  lit = lit / (1.0 + lit * 0.12);
  gl_FragColor = vec4(lit * vColor.a, vColor.a);
}`);
    if (instVs && instFs) {
      const p = gl.createProgram();
      gl.attachShader(p, instVs);
      gl.attachShader(p, instFs);
      gl.linkProgram(p);
      if (gl.getProgramParameter(p, gl.LINK_STATUS)) {
        instProgram = p;
        instLoc = {
          aPos: gl.getAttribLocation(p, 'aPos'),
          aNorm: gl.getAttribLocation(p, 'aNorm'),
          aInstPosScale: gl.getAttribLocation(p, 'aInstPosScale'),
          aInstColor: gl.getAttribLocation(p, 'aInstColor'),
          uViewProj: gl.getUniformLocation(p, 'uViewProj'),
          uEmissive: gl.getUniformLocation(p, 'uEmissive'),
        };
        instBuf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, instBuf);
        gl.bufferData(gl.ARRAY_BUFFER, instData.byteLength, gl.DYNAMIC_DRAW);
      }
    }
  }

  let bloomProgram = null;
  let bloomVs = null;
  let bloomFs = null;
  let bloomLoc = null;
  let bloomQuadBuf = null;
  let sceneTex = null;
  let bloomTex = null;
  let bloomFbo = null;
  let sceneTexW = 0, sceneTexH = 0, bloomW = 0, bloomH = 0;

  if (typeof gl.createFramebuffer === 'function' && typeof gl.copyTexImage2D === 'function') {
    bloomVs = compileShader(gl, gl.VERTEX_SHADER, `
attribute vec2 aQuad;
varying vec2 vUv;
void main() {
  vUv = aQuad * 0.5 + 0.5;
  gl_Position = vec4(aQuad, 0.0, 1.0);
}`);
    bloomFs = compileShader(gl, gl.FRAGMENT_SHADER, `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uTexel;
uniform float uMode;
uniform float uStrength;
vec3 brightTap(vec2 uv) {
  vec3 c = texture2D(uTex, uv).rgb;
  float luma = max(c.r, max(c.g, c.b));
  float knee = smoothstep(0.68, 0.98, luma);
  return c * knee;
}
void main() {
  if (uMode < 0.5) {
    vec2 d = uTexel * 1.45;
    vec3 sum = brightTap(vUv) * 0.28
      + brightTap(vUv + vec2(d.x, d.y)) * 0.18
      + brightTap(vUv + vec2(-d.x, d.y)) * 0.18
      + brightTap(vUv + vec2(d.x, -d.y)) * 0.18
      + brightTap(vUv + vec2(-d.x, -d.y)) * 0.18;
    gl_FragColor = vec4(sum, 0.0);
  } else {
    vec2 d = uTexel * 1.25;
    vec3 glow = (texture2D(uTex, vUv).rgb * 0.36
      + texture2D(uTex, vUv + vec2(d.x, 0.0)).rgb * 0.16
      + texture2D(uTex, vUv - vec2(d.x, 0.0)).rgb * 0.16
      + texture2D(uTex, vUv + vec2(0.0, d.y)).rgb * 0.16
      + texture2D(uTex, vUv - vec2(0.0, d.y)).rgb * 0.16) * uStrength;
    gl_FragColor = vec4(glow, 0.0);
  }
}`);
    if (bloomVs && bloomFs) {
      const bp = gl.createProgram();
      gl.attachShader(bp, bloomVs);
      gl.attachShader(bp, bloomFs);
      gl.linkProgram(bp);
      if (gl.getProgramParameter(bp, gl.LINK_STATUS)) {
        bloomProgram = bp;
        bloomLoc = {
          aQuad: gl.getAttribLocation(bp, 'aQuad'),
          uTex: gl.getUniformLocation(bp, 'uTex'),
          uTexel: gl.getUniformLocation(bp, 'uTexel'),
          uMode: gl.getUniformLocation(bp, 'uMode'),
          uStrength: gl.getUniformLocation(bp, 'uStrength'),
        };
        bloomQuadBuf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, bloomQuadBuf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      }
    }
  }

  /** makeLinearTexture：创建并初始化模块实例或结构化数据对象。 */
  function makeLinearTexture() {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  }

  const stack = new MatrixStack(48);
  const viewProj = new Float32Array(16);
  const eyePos = new Float32Array([0, 0, 760]);
  const normalMat = new Float32Array(9);
  const lightPosRadius = new Float32Array(24);
  const lightColor = new Float32Array(18);
  let boundMesh = null;
  let lightCount = 0;
  let defaultRimColor = [0.78, 0.92, 0.88];
  let destroyed = false;

  /** bindMesh：封装当前模块的子流程逻辑并维护边界安全。 */
  function bindMesh(mesh) {
    if (boundMesh === mesh) return;
    boundMesh = mesh;
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.posBuf);
    gl.enableVertexAttribArray(loc.aPos);
    gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.normBuf);
    gl.enableVertexAttribArray(loc.aNorm);
    gl.vertexAttribPointer(loc.aNorm, 3, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.idxBuf);
  }

  return {
    canvas,
    gl,
    stack,
    meshes,
    viewProj,
    eyePos,
    supportsInstancing: Boolean(instProgram && instExt),
    supportsBloom: Boolean(bloomProgram),
    isLost() {
      return destroyed || Boolean(gl.isContextLost?.());
    },
    resize(pixelWidth, pixelHeight) {
      const w = Math.max(1, Math.round(pixelWidth));
      const h = Math.max(1, Math.round(pixelHeight));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    },
    clearLights() {
      lightCount = 0;
      lightPosRadius.fill(0);
      lightColor.fill(0);
    },
    addPointLight(x, y, z, radius, rgb, intensity = 1) {
      if (lightCount >= 6 || radius <= 1 || intensity <= 0) return;
      const i = lightCount++;
      lightPosRadius[i * 4] = x;
      lightPosRadius[i * 4 + 1] = y;
      lightPosRadius[i * 4 + 2] = z;
      lightPosRadius[i * 4 + 3] = 1 / radius;
      const c = Array.isArray(rgb) ? rgb : parseHexColor(rgb);
      lightColor[i * 3] = c[0] * intensity;
      lightColor[i * 3 + 1] = c[1] * intensity;
      lightColor[i * 3 + 2] = c[2] * intensity;
    },
    beginFrame({
      keyDir = [-0.36, 0.68, 0.64],
      upDir = [0, 1, 0],
      keyColor = [0.98, 0.91, 0.80],
      skyAmb = [0.40, 0.46, 0.56],
      groundAmb = [0.22, 0.20, 0.26],
      rimColor = [0.76, 0.92, 0.86],
      fogColor = null,
      fogStart = -45,
      fogSpan = 480,
      fogMax = 0,
      clearColor = [0, 0, 0, 0],
    } = {}) {
      if (this.isLost()) return false;
      boundMesh = null;
      stack.reset();
      defaultRimColor = rimColor;
      gl.bindFramebuffer?.(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(clearColor[0], clearColor[1], clearColor[2], clearColor[3]);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.depthMask(true);
      gl.enable(gl.CULL_FACE);
      gl.cullFace(gl.BACK);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      gl.useProgram(program);
      gl.uniformMatrix4fv(loc.uViewProj, false, viewProj);
      gl.uniform3fv(loc.uEyePos, eyePos);
      gl.uniform3fv(loc.uKeyDir, keyDir);
      gl.uniform3fv(loc.uUpDir, upDir);
      gl.uniform3fv(loc.uKeyColor, keyColor);
      gl.uniform3fv(loc.uSkyAmb, skyAmb);
      gl.uniform3fv(loc.uGroundAmb, groundAmb);
      gl.uniform3fv(loc.uRimColor, rimColor);
      const fc = fogColor ? (Array.isArray(fogColor) ? fogColor : parseHexColor(fogColor)) : skyAmb;
      gl.uniform3f(loc.uFogColor, fc[0], fc[1], fc[2]);
      gl.uniform3f(loc.uFogParams, fogStart, 1 / Math.max(10, fogSpan), clamp(fogMax, 0, 0.88));
      gl.uniform1f(loc.uShadowMode, 0);
      gl.uniform1f(loc.uAniso, 0);
      gl.uniform4fv(loc.uLightPosRadius, lightPosRadius);
      gl.uniform3fv(loc.uLightColor, lightColor);
      return true;
    },
    draw(meshName, color, {
      alpha = 1,
      roughness = 0.62,
      subsurface = 0.22,
      rim = 0.34,
      emissive = 0,
      aniso = 0,
      rimColor = null,
      doubleSided = false,
      depthWrite = alpha >= 0.98,
    } = {}) {
      const mesh = typeof meshName === 'string' ? meshes[meshName] : meshName;
      if (!mesh || alpha <= 0.004) return;
      bindMesh(mesh);
      const rgb = Array.isArray(color) ? color : parseHexColor(color);
      const a = clamp(alpha, 0, 1);
      if (doubleSided) gl.disable(gl.CULL_FACE);
      if (!depthWrite) gl.depthMask(false);
      const reflected = writeNormalMatrix(normalMat, stack.current);
      // 左右翅膀、衣袖常用负缩放复用几何体，只在该次绘制反转正面。
      if (reflected && !doubleSided) gl.frontFace(gl.CW);
      gl.uniformMatrix4fv(loc.uModel, false, stack.current);
      gl.uniformMatrix3fv(loc.uNormalMat, false, normalMat);
      gl.uniform4f(loc.uColor, rgb[0], rgb[1], rgb[2], a);
      gl.uniform4f(loc.uMaterial, roughness, subsurface, rim, emissive);
      gl.uniform1f(loc.uAniso, aniso);
      const rc = rimColor ? (Array.isArray(rimColor) ? rimColor : parseHexColor(rimColor)) : defaultRimColor;
      gl.uniform3f(loc.uRimColor, rc[0], rc[1], rc[2]);
      gl.uniform1f(loc.uShadowMode, mesh === meshes.arenaSurface ? 3 : 0);
      gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
      if (reflected && !doubleSided) gl.frontFace(gl.CCW);
      if (!depthWrite) gl.depthMask(true);
      if (doubleSided) gl.enable(gl.CULL_FACE);
    },
    drawBatch(meshName, particles, {
      emissive = 0.82,
      roughness = 0.28,
      depthWrite = false,
      doubleSided = false,
    } = {}) {
      if (!Array.isArray(particles) || particles.length === 0) return;
      const mesh = typeof meshName === 'string' ? meshes[meshName] : meshName;
      if (!mesh) return;
      if (!instProgram || !instExt || particles.length < 2) {
        for (const p of particles) {
          const alpha = clamp(Number.isFinite(p.alpha) ? p.alpha : 1, 0, 1);
          if (alpha <= 0.004) continue;
          const sc = Number.isFinite(p.scale) ? p.scale : 1;
          stack.push().translate(p.x, p.y, p.z).scale(sc, sc, sc);
          this.draw(mesh, p.color || '#ffffff', { alpha, emissive, roughness, depthWrite, doubleSided });
          stack.pop();
        }
        return;
      }
      let validCount = 0;
      if (particles.length > instCapacity) {
        instCapacity = Math.max(particles.length, instCapacity * 2);
        instData = new Float32Array(instCapacity * 8);
        gl.bindBuffer(gl.ARRAY_BUFFER, instBuf);
        gl.bufferData(gl.ARRAY_BUFFER, instData.byteLength, gl.DYNAMIC_DRAW);
      }
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const a = clamp(Number.isFinite(p.alpha) ? p.alpha : 1, 0, 1);
        if (a <= 0.004) continue;
        const rgb = Array.isArray(p.color) ? p.color : parseHexColor(p.color);
        const base = validCount * 8;
        instData[base] = p.x;
        instData[base + 1] = p.y;
        instData[base + 2] = p.z;
        instData[base + 3] = Number.isFinite(p.scale) ? p.scale : 1;
        instData[base + 4] = rgb[0];
        instData[base + 5] = rgb[1];
        instData[base + 6] = rgb[2];
        instData[base + 7] = a;
        validCount++;
      }
      if (validCount === 0) return;

      gl.useProgram(instProgram);
      gl.uniformMatrix4fv(instLoc.uViewProj, false, viewProj);
      gl.uniform1f(instLoc.uEmissive, emissive);
      if (doubleSided) gl.disable(gl.CULL_FACE);
      if (!depthWrite) gl.depthMask(false);

      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.posBuf);
      gl.enableVertexAttribArray(instLoc.aPos);
      gl.vertexAttribPointer(instLoc.aPos, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.normBuf);
      gl.enableVertexAttribArray(instLoc.aNorm);
      gl.vertexAttribPointer(instLoc.aNorm, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, instBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, instData.subarray(0, validCount * 8));
      gl.enableVertexAttribArray(instLoc.aInstPosScale);
      gl.vertexAttribPointer(instLoc.aInstPosScale, 4, gl.FLOAT, false, 32, 0);
      instExt.divisor(instLoc.aInstPosScale, 1);

      gl.enableVertexAttribArray(instLoc.aInstColor);
      gl.vertexAttribPointer(instLoc.aInstColor, 4, gl.FLOAT, false, 32, 16);
      instExt.divisor(instLoc.aInstColor, 1);

      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.idxBuf);
      instExt.draw(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0, validCount);

      instExt.divisor(instLoc.aInstPosScale, 0);
      instExt.divisor(instLoc.aInstColor, 0);
      gl.disableVertexAttribArray(instLoc.aInstPosScale);
      gl.disableVertexAttribArray(instLoc.aInstColor);
      if (!depthWrite) gl.depthMask(true);
      if (doubleSided) gl.enable(gl.CULL_FACE);
      boundMesh = null;
      gl.useProgram(program);
    },
    endFrame({ bloom = true, bloomStrength = 0.20 } = {}) {
      if (!bloom || !bloomProgram || bloomStrength <= 0.005 || this.isLost()) return;
      const w = canvas.width | 0;
      const h = canvas.height | 0;
      const bw = Math.max(2, w >> 1);
      const bh = Math.max(2, h >> 1);
      if (w < 8 || h < 8) return;
      try {
        if (!sceneTex) sceneTex = makeLinearTexture();
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, sceneTex);
        if (sceneTexW !== w || sceneTexH !== h) {
          sceneTexW = w;
          sceneTexH = h;
          gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 0, 0, w, h, 0);
        } else {
          gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, w, h);
        }

        if (!bloomFbo || bloomW !== bw || bloomH !== bh) {
          bloomW = bw;
          bloomH = bh;
          if (!bloomTex) bloomTex = makeLinearTexture();
          gl.bindTexture(gl.TEXTURE_2D, bloomTex);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, bw, bh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
          if (!bloomFbo) bloomFbo = gl.createFramebuffer();
          gl.bindFramebuffer(gl.FRAMEBUFFER, bloomFbo);
          gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, bloomTex, 0);
        } else {
          gl.bindFramebuffer(gl.FRAMEBUFFER, bloomFbo);
        }
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
          gl.bindFramebuffer(gl.FRAMEBUFFER, null);
          return;
        }

        gl.useProgram(bloomProgram);
        gl.disable(gl.DEPTH_TEST);
        gl.depthMask(false);
        gl.disable(gl.CULL_FACE);
        gl.disable(gl.BLEND);
        gl.bindBuffer(gl.ARRAY_BUFFER, bloomQuadBuf);
        gl.enableVertexAttribArray(bloomLoc.aQuad);
        gl.vertexAttribPointer(bloomLoc.aQuad, 2, gl.FLOAT, false, 0, 0);

        gl.viewport(0, 0, bw, bh);
        gl.bindTexture(gl.TEXTURE_2D, sceneTex);
        gl.uniform1i(bloomLoc.uTex, 0);
        gl.uniform2f(bloomLoc.uTexel, 1 / w, 1 / h);
        gl.uniform1f(bloomLoc.uMode, 0);
        gl.uniform1f(bloomLoc.uStrength, 1);
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, w, h);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.bindTexture(gl.TEXTURE_2D, bloomTex);
        gl.uniform2f(bloomLoc.uTexel, 1 / bw, 1 / bh);
        gl.uniform1f(bloomLoc.uMode, 1);
        gl.uniform1f(bloomLoc.uStrength, clamp(bloomStrength, 0, 0.65));
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(true);
        gl.enable(gl.DEPTH_TEST);
        gl.enable(gl.CULL_FACE);
        gl.bindTexture(gl.TEXTURE_2D, null);
        boundMesh = null;
        gl.useProgram(program);
      } catch {
        gl.bindFramebuffer?.(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, w, h);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(true);
        gl.enable(gl.DEPTH_TEST);
        gl.enable(gl.CULL_FACE);
        boundMesh = null;
        gl.useProgram(program);
      }
    },
    drawShadow(x, y, z, rx, rz, alpha = 0.36, color = [0.04, 0.08, 0.14]) {
      if (alpha <= 0.005 || rx <= 0.01 || rz <= 0.01) return;
      bindMesh(meshes.shadow);
      stack.push().translate(x, y, z).scale(rx, 1, rz);
      gl.disable(gl.CULL_FACE);
      gl.depthMask(false);
      mat3NormalFromMat4(normalMat, stack.current);
      gl.uniformMatrix4fv(loc.uModel, false, stack.current);
      gl.uniformMatrix3fv(loc.uNormalMat, false, normalMat);
      gl.uniform4f(loc.uColor, color[0], color[1], color[2], clamp(alpha, 0, 1));
      gl.uniform1f(loc.uShadowMode, 1);
      gl.drawElements(gl.TRIANGLES, meshes.shadow.count, gl.UNSIGNED_SHORT, 0);
      gl.uniform1f(loc.uShadowMode, 0);
      gl.depthMask(true);
      gl.enable(gl.CULL_FACE);
      stack.pop();
    },
    drawHalo(x, y, z, rx, ry = rx, color = '#ffe5a8', alpha = 0.42) {
      if (alpha <= 0.005 || rx <= 0.01 || ry <= 0.01) return;
      const rgb = Array.isArray(color) ? color : parseHexColor(color);
      bindMesh(meshes.halo);
      stack.push().translate(x, y, z).scale(rx, ry, 1);
      gl.disable(gl.CULL_FACE);
      gl.depthMask(false);
      mat3NormalFromMat4(normalMat, stack.current);
      gl.uniformMatrix4fv(loc.uModel, false, stack.current);
      gl.uniformMatrix3fv(loc.uNormalMat, false, normalMat);
      gl.uniform4f(loc.uColor, rgb[0], rgb[1], rgb[2], clamp(alpha, 0, 1));
      gl.uniform1f(loc.uShadowMode, 2);
      gl.drawElements(gl.TRIANGLES, meshes.halo.count, gl.UNSIGNED_SHORT, 0);
      gl.uniform1f(loc.uShadowMode, 0);
      gl.depthMask(true);
      gl.enable(gl.CULL_FACE);
      stack.pop();
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      try {
        for (const m of Object.values(meshes)) {
          gl.deleteBuffer(m.posBuf);
          gl.deleteBuffer(m.normBuf);
          gl.deleteBuffer(m.idxBuf);
        }
        if (instBuf) gl.deleteBuffer(instBuf);
        if (instProgram) gl.deleteProgram(instProgram);
        if (instVs) gl.deleteShader(instVs);
        if (instFs) gl.deleteShader(instFs);
        if (bloomQuadBuf) gl.deleteBuffer(bloomQuadBuf);
        if (bloomFbo) gl.deleteFramebuffer(bloomFbo);
        if (sceneTex) gl.deleteTexture(sceneTex);
        if (bloomTex) gl.deleteTexture(bloomTex);
        if (bloomProgram) gl.deleteProgram(bloomProgram);
        if (bloomVs) gl.deleteShader(bloomVs);
        if (bloomFs) gl.deleteShader(bloomFs);
        gl.deleteProgram(program);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
      } catch { /* Context already lost */ }
    },
  };
}

/** drawParticleBatch：执行当前视图或图元节点的纯表现层绘制渲染。 */
export function drawParticleBatch(r, meshName, particles, matOpts = {}) {
  if (!r || !Array.isArray(particles) || particles.length === 0) return;
  if (typeof r.drawBatch === 'function') {
    r.drawBatch(meshName, particles, matOpts);
    return;
  }
  const s = r.stack;
  const { emissive = 0.82, roughness = 0.28, depthWrite = false, doubleSided = false } = matOpts;
  for (const p of particles) {
    const alpha = clamp(Number.isFinite(p.alpha) ? p.alpha : 1, 0, 1);
    if (alpha <= 0.004) continue;
    const sc = Number.isFinite(p.scale) ? p.scale : 1;
    s.push().translate(p.x, p.y, p.z).scale(sc, sc, sc);
    r.draw(meshName, p.color || '#ffffff', { alpha, emissive, roughness, depthWrite, doubleSided });
    s.pop();
  }
}

