import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MatrixStack, mat3NormalFromMat4, buildStar3DMesh, buildBoatHullMesh,
  buildGothicArchMesh, buildArchMesh, buildTorusMesh, buildBevelBoxMesh, orientRingToXY,
} from '../dist/webgl-3d-core.js';

test('缩放、转身和镜像后的法线仍垂直于切面', () => {
  for (const sign of [-1, 1]) {
    const stack = new MatrixStack();
    const model = stack.push().translate(2,4,-3).rotateY(.65).rotateX(-.35).rotateZ(1.27).scale(sign*5,1,.4).current;
    const normal = mat3NormalFromMat4(new Float32Array(9),model);
    // 用与 GLSL 相同的列主序验证 NᵀM = I，检查每个局部轴。
    for (let i=0;i<3;i++) {
      for (let j=0;j<3;j++) {
        const dot=[0,1,2].reduce((sum,d)=>sum+normal[i*3+d]*model[j*4+d],0);
        assert.ok(Math.abs(dot - (i === j ? 1 : 0)) < 1e-5);
      }
    }
  }
  const singular = new MatrixStack().scale(0,1,1).current;
  assert.deepEqual([...mat3NormalFromMat4(new Float32Array(9),singular)], [1,0,0,0,1,0,0,0,1]);
});

test('战场光环沿地面铺开，梦境的徽章与镜框面朝玩家', () => {
  const ground=buildTorusMesh();
  const badge=orientRingToXY(buildTorusMesh());
  const bounds=mesh=>[0,1,2].map(axis=>Math.max(...mesh.positions.filter((_,i)=>i%3===axis)));
  const [gx,gy,gz]=bounds(ground);
  const [bx,by,bz]=bounds(badge);
  assert.ok(gx>.95 && gz>.95 && gy<.25);
  assert.ok(bx>.95 && by>.95 && bz<.25);
  const n=badge.normals;
  assert.ok(n.every((value,i)=>i%3===0?Math.abs(Math.hypot(value,n[i+1],n[i+2])-1)<1e-6:true));
});

test('桥拱在正面投影保留拱顶和两侧拱脚', () => {
  const mesh=buildArchMesh();
  const points=[];
  for(let i=0;i<mesh.positions.length;i+=3)points.push(mesh.positions.slice(i,i+3));
  assert.ok(points.some(([x,y])=>Math.abs(x)<.02 && y>.95));
  for(const side of [-1,1])assert.ok(points.some(([x,y])=>x*side>.95 && Math.abs(y)<.02));
  assert.ok(points.every(([,y,z])=>y>-.001 && Math.abs(z)<.15));
});

test('网格顶点绕序与着色法线一致，保留向外的可见表面', () => {
  for(const make of [buildArchMesh,buildTorusMesh,buildGothicArchMesh,buildBevelBoxMesh,buildStar3DMesh,buildBoatHullMesh]){
    const {positions:p,indices:tri,normals:n}=make();
    let volume=0;
    for(let k=0;k<tri.length;k+=3){
      const a=tri[k]*3, b=tri[k+1]*3, c=tri[k+2]*3;
      const u=[0,1,2].map(i=>p[b+i]-p[a+i]);
      const v=[0,1,2].map(i=>p[c+i]-p[a+i]);
      const cross=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
      const facing=cross.reduce((sum,value,i)=>sum+value*(n[a+i]+n[b+i]+n[c+i]),0);
      assert.ok(facing>=-1e-8, make.name+' triangle '+k/3);
      volume+=cross.reduce((sum,value,i)=>sum+value*p[a+i],0)/6;
    }
    assert.ok(volume>0,make.name);
  }
});
