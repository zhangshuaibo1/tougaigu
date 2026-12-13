// 失物招领木匣、十二位认领人圆章肖像与六类双面物证纯表现层绘制（零绿底，午夜皇家蓝与暖金雪白高对比配色）。
import { drawLostEncore } from './dream-lost-encore-art.js';
const TAU = Math.PI * 2;
const INK = '#162860';
const NIGHT = '#0b1842';
const CREAM = '#fffaf0';
const GOLD = '#ffd86b';
const MINT = '#a8d4ff';
const ROSE = '#ff5c82';
const FONT = 'system-ui, -apple-system, BlinkMacSystemFont, "Noto Sans SC", "Source Han Sans SC", sans-serif';
const finite = (n, fallback = 0) => Number.isFinite(n) ? n : fallback;
const clamp = (n, min = 0, max = 1) => Math.max(min, Math.min(max, n));
const validPoint = p => p && Number.isFinite(p.x) && Number.isFinite(p.y);

/** 绘制支持旋转角度的实心椭圆图元。 */
function ellipse(c, x, y, rx, ry, fill, rotation = 0) {
  c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rotation, 0, TAU);
  c.fillStyle = fill; c.fill();
}
/** 绘制多点连续折线或闭合描边路径。 */
function line(c, points, color, width = 1.5, close = false) {
  if (!points.length) return;
  c.beginPath(); c.moveTo(...points[0]);
  for (const p of points.slice(1)) c.lineTo(...p);
  if (close) c.closePath();
  c.strokeStyle = color; c.lineWidth = width; c.stroke();
}
/** 绘制三次贝塞尔平滑描边曲线。 */
function curve(c, points, color, width = 1.5) {
  c.beginPath(); c.moveTo(points[0], points[1]); c.bezierCurveTo(...points.slice(2));
  c.strokeStyle = color; c.lineWidth = width; c.stroke();
}
/** 绘制闭合多边形填充与可选描边。 */
function shape(c, points, fill, edge = null, width = 1) {
  c.beginPath(); c.moveTo(...points[0]);
  for (const p of points.slice(1)) c.lineTo(...p);
  c.closePath(); c.fillStyle = fill; c.fill();
  if (edge) { c.strokeStyle = edge; c.lineWidth = width; c.stroke(); }
}
/** 绘制圆角矩形填充与可选描边。 */
function box(c, x, y, w, h, fill, radius = 3, edge = null, width = 1) {
  c.beginPath(); c.roundRect(x, y, Math.max(0, w), Math.max(0, h), radius);
  c.fillStyle = fill; c.fill();
  if (edge) { c.strokeStyle = edge; c.lineWidth = width; c.stroke(); }
}
/** 绘制圆形描边光环。 */
function ring(c, x, y, r, color, width = 1) {
  c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU);
  c.strokeStyle = color; c.lineWidth = width; c.stroke();
}
/** 绘制四角星芒亮斑。 */
function star(c, x, y, r, fill) {
  shape(c, [[x,y-r],[x+r*.29,y-r*.29],[x+r,y],[x+r*.29,y+r*.29],[x,y+r],[x-r*.29,y+r*.29],[x-r,y],[x-r*.29,y-r*.29]], fill);
}
/** 绘制饱满心形印记。 */
function heart(c, x, y, r, fill) {
  c.beginPath(); c.moveTo(x, y+r);
  c.bezierCurveTo(x-r*1.7,y-r*.15,x-r*.8,y-r*1.55,x,y-r*.4);
  c.bezierCurveTo(x+r*.8,y-r*1.55,x+r*1.7,y-r*.15,x,y+r);
  c.fillStyle = fill; c.fill();
}
/** 绘制带暖白叶脉的尖叶图元。 */
function pointedLeaf(c,x,y,w,h,fill,angle=0) {
  c.save();c.translate(x,y);c.rotate(angle);
  c.beginPath();c.moveTo(-w,0);c.bezierCurveTo(-w*.15,-h,w*.65,-h,w,0);c.bezierCurveTo(w*.15,h,-w*.65,h,-w,0);c.fillStyle=fill;c.fill();
  line(c,[[-w*.72,0],[w*.72,0]],CREAM+'99',.65);c.restore();
}
/** 绘制秋日暖金枫叶图元。 */
function mapleLeaf(c,x,y,r,fill) {
  const points=[[-.1,1],[-.25,.48],[-.84,.2],[-.53,.03],[-.74,-.55],[-.26,-.35],[0,-1],[.26,-.35],[.74,-.55],[.53,.03],[.84,.2],[.25,.48],[.1,1]].map(([px,py])=>[x+px*r,y+py*r]);
  shape(c,points,fill);line(c,[[x,y+r*.7],[x,y-r*.65]],CREAM+'b0',.65);
}
/** 绘制已核验对勾标记。 */
function tick(c, x, y, size = 1, color = MINT) {
  line(c, [[x-3.5*size,y],[x-size,y+2.7*size],[x+4*size,y-3.5*size]], color, 1.6*size);
}
/** 绘制方向箭头翼尖。 */
function arrowHead(c, x, y, angle, color, size = 4) {
  c.save(); c.translate(x,y); c.rotate(angle);
  line(c, [[-size,-size*.66],[0,0],[-size,size*.66]], color, 1.4); c.restore();
}
/** 绘制翻面或退回弧形箭头标记。 */
function returnMark(c, x, y, r, color) {
  c.beginPath(); c.arc(x,y,r,-.7,Math.PI*1.42); c.strokeStyle=color;c.lineWidth=1.6;c.stroke();
  const a=Math.PI*1.42;arrowHead(c,x+Math.cos(a)*r,y+Math.sin(a)*r,a+Math.PI/2,color,3.3);
}
/** 绘制高对比象牙白底皇家蓝字 Q 键交互角标。 */
function keyBadge(c, x, y) {
  box(c,x-7.5,y-7.5,15,15,CREAM,4,NIGHT,.8);
  c.font=`bold 10px ${FONT}`;c.textAlign='center';c.textBaseline='middle';c.fillStyle=NIGHT;c.fillText('Q',x,y+.5);
}
/** 绘制线索观察状态小圆标（眼睛或已阅对勾）。 */
function glanceMark(c, x, y, seen, color = MINT) {
  ellipse(c,x,y,7.3,7.3,NIGHT+'f2');ring(c,x,y,7.3,seen?color:CREAM+'77',.95);
  if(seen) tick(c,x,y,.8,color);
  else {
    c.beginPath();c.moveTo(x-4.3,y);c.quadraticCurveTo(x,y-4.4,x+4.3,y);c.quadraticCurveTo(x,y+4.4,x-4.3,y);
    c.strokeStyle=CREAM+'c4';c.lineWidth=.85;c.stroke();ellipse(c,x,y,1.4,1.6,CREAM+'dd');
  }
}

/** 绘制认领角色灵动双眸或欢欣笑眼。 */
function eyes(c, x, y, gap = 6, happy = false, ink = INK, size = 1) {
  for(const side of [-1,1]) {
    const ex=x+side*gap;
    if(happy) curve(c,[ex-2.5*size,y,ex-1.5*size,y-3*size,ex+1.5*size,y-3*size,ex+2.5*size,y],ink,1.5*size);
    else { ellipse(c,ex,y,1.8*size,2.7*size,ink);ellipse(c,ex+.5*size,y-size,.65*size,.95*size,CREAM); }
  }
}
/** 绘制温暖珊瑚粉双颊红晕。 */
function cheeks(c, x, y, spread = 11) {
  ellipse(c,x-spread,y,3.7,1.6,'#ff8ca47a');ellipse(c,x+spread,y,3.7,1.6,'#ff8ca47a');
}
/** 绘制微笑或困惑嘴角弧线。 */
function smile(c,x,y,wrong=false,color=INK) {
  curve(c,[x-3,y,x-1,y+(wrong?-2:3),x+1,y+(wrong?-2:3),x+3,y],color+'cc',1.05);
}
/** 绘制金边象牙白怀表表盘。 */
function clockFace(c,x,y,r) {
  ellipse(c,x,y,r,r,GOLD);ellipse(c,x,y,r-1.7,r-1.7,CREAM);
  line(c,[[x,y-r*.55],[x,y],[x+r*.36,y+r*.22]],INK,1.1);
  for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5])line(c,[[x+Math.cos(a)*r*.67,y+Math.sin(a)*r*.67],[x+Math.cos(a)*r*.8,y+Math.sin(a)*r*.8]],'#b8823c',.65);
  ellipse(c,x,y,1.1,1.1,'#ff3860');
}

/** 绘制晨星白金邮差阿拾的探案圆章肖像。 */
function ashi(c,happy,wrong) {
  shape(c,[[-19,12],[-12,6],[12,6],[21,29],[-21,29]],'#fffbf2','#d8b896',.8);
  box(c,-3,8,6,20,'#ff2e55',1.5);ellipse(c,0,15,1.8,1.8,GOLD);
  box(c,11,16,15,12,'#d9224b',3,'#8e1432',.8);star(c,18.5,21.5,3.4,GOLD);
  shape(c,[[-11,8],[-28,5],[-23,14],[-12,14]],'#ff2e55');
  box(c,-16,6,32,7.5,'#ff2e55',3.8,'#a21434',.7);line(c,[[-11,9.5],[10,9.5]],GOLD,.9);
  ellipse(c,0,-6,16.5,16.8,'#ffe8d4');ring(c,0,-6,16.6,'#cfa088',.8);
  c.beginPath();c.moveTo(-17,-8);c.bezierCurveTo(-19,-26,19,-26,17,-8);c.quadraticCurveTo(8,-15,0,-13);c.quadraticCurveTo(-8,-15,-17,-8);c.closePath();
  c.fillStyle='#ffd866';c.fill();c.strokeStyle='#a86e1e';c.lineWidth=.8;c.stroke();
  ellipse(c,0,-23,16,4,'#162a68');ring(c,0,-23,16,GOLD,1.1);star(c,5,-26,3.2,CREAM);
  eyes(c,0,-5,6.2,happy,'#6e4430',1.05);cheeks(c,0,1,11);
  smile(c,0,4.5,wrong,'#9e5458');
}
/** 绘制灵光少女拾光的探案圆章肖像。 */
function light(c,happy,wrong) {
  ellipse(c,0,-2,28,24,'#ffe8a428');
  shape(c,[[-16,-14],[-24,18],[24,18],[16,-14]],'#6e442f');
  shape(c,[[-15,8],[15,8],[20,29],[-20,29]],'#fffef8','#d8be9e',.8);
  shape(c,[[-11,8],[-26,14],[-21,21],[-9,13]],'#ff2e55');
  box(c,-14,6,28,7,'#ff2e55',3.5,'#9e1434',.7);ellipse(c,-2,9.5,2.2,2.2,GOLD);
  ellipse(c,0,-7,15.2,15.5,'#ffebd8');
  c.beginPath();c.moveTo(-16,-9);c.bezierCurveTo(-17,-25,17,-25,16,-9);c.quadraticCurveTo(7,-15,0,-13);c.quadraticCurveTo(-7,-15,-16,-9);c.closePath();
  c.fillStyle='#784a34';c.fill();
  star(c,12,-21,3.6,GOLD);
  eyes(c,0,-6,5.8,happy,'#2450a8',1.05);cheeks(c,0,0,10.5);smile(c,0,3.8,wrong,'#a2545c');
}
/** 绘制月蛾检票员绒绒的探案圆章肖像。 */
function moth(c,happy,wrong) {
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    c.beginPath();c.moveTo(5,-4);c.bezierCurveTo(18,-28,36,-21,29,-4);c.quadraticCurveTo(24,5,11,7);c.bezierCurveTo(29,9,25,28,11,24);c.lineTo(5,10);c.fillStyle=side===1?'#fff6df':'#f5e4c4';c.fill();c.strokeStyle='#d4a874';c.lineWidth=.8;c.stroke();
    star(c,22,-9,2.6,GOLD);c.restore();
  }
  ellipse(c,0,15,13,16,'#ff4d68');ellipse(c,0,6,12,4.5,'#fffdf8');
  for(const side of [-1,1]){curve(c,[side*7,-19,side*9,-27,side*13,-28,side*14,-31],GOLD,1.4);ellipse(c,side*14,-31,2.2,2.2,CREAM);}
  ellipse(c,0,-8,14,15,'#fff7ea');
  box(c,-10,-24,20,5,'#fffbf2',2,GOLD,.8);box(c,-10,-20,20,2.5,'#ff2e55',1);
  eyes(c,0,-9,6,happy,INK,.85);for(const x of [-6,6])ring(c,x,-9,5.4,GOLD,.9);line(c,[[-.5,-9],[.5,-9]],GOLD,.9);
  cheeks(c,0,-2,10);smile(c,0,2,wrong,'#9e545c');
  box(c,-6,14,12,13,GOLD,2,'#b87c28',.8);line(c,[[0,17],[0,24]],'#ffffff',2.2);
}
/** 绘制黎明邮政长归先生的探案圆章肖像。 */
function keeper(c,happy,wrong) {
  shape(c,[[-18,7],[0,4],[18,7],[26,29],[-26,29]],'#fffaf2','#d8be9e',.8);
  box(c,-4,7,8,21,'#ff2e55',1.5);
  ellipse(c,0,-6,15.5,16,'#ffeedd');
  shape(c,[[-16,-11],[-14,-22],[0,-25],[14,-22],[16,-11],[7,-16],[0,-14],[-7,-16]],'#f4f7ff');
  box(c,-12,-27,24,6,'#fffaf2',2,GOLD,.9);box(c,-12,-22,24,2.6,'#ff2e55',1);
  eyes(c,0,-5,6.5,happy,'#2450a8',.9);
  ring(c,7,-5,7.2,GOLD,1.4);curve(c,[14,0,16,8,19,11,17,18],GOLD,1.1);cheeks(c,0,2,11.5);
  shape(c,[[-7,3],[0,1.5],[7,3],[4,5.5],[0,4],[-4,5.5]],'#ffffff');
  smile(c,0,7.5,wrong,'#9e5c5c');
  clockFace(c,0,22,9.8);
}
/** 绘制糯白玉兔小客人的高对比探案圆章肖像。 */
function rabbit(c,happy,wrong) {
  for(const side of [-1,1]){ellipse(c,side*8,-22,5.3,12.7,'#fffbf4',side*.16);ellipse(c,side*8,-22,2.3,8.6,'#ff94b2',side*.16);}
  ellipse(c,0,19,15,13,'#ff6b98');ellipse(c,0,17,9,8,'#fff8f2');
  ellipse(c,0,-1,18,16.5,'#fffaf0');ellipse(c,-15,3,5,5,'#fffaf0');ellipse(c,15,3,5,5,'#fffaf0');
  eyes(c,0,-3,7,happy,INK,1);cheeks(c,0,4,12);heart(c,0,4,2.2,'#ff4d79');smile(c,0,8,wrong,'#a24e68');
  box(c,-13,11,26,6,'#ff3868',3,GOLD,.7);shape(c,[[10,13],[16,21],[9,23],[5,15]],'#ff3868');
  ellipse(c,-9,23,5,4,CREAM);ellipse(c,9,23,5,4,CREAM);star(c,0,21,5.2,GOLD);
}
/** 绘制星夜紫翼小蝙蝠客人的高对比探案圆章肖像。 */
function bat(c,happy,wrong) {
  for(const side of [-1,1]){
    c.save();c.scale(side,1);c.beginPath();c.moveTo(9,-1);c.quadraticCurveTo(24,-21,33,-12);c.quadraticCurveTo(23,-12,28,3);c.quadraticCurveTo(18,-1,17,12);c.quadraticCurveTo(12,6,8,11);c.closePath();c.fillStyle='#5c74d8';c.fill();c.strokeStyle='#dce8ff';c.lineWidth=.85;c.stroke();curve(c,[10,0,17,-9,21,-9,27,-11],'#ffe49c',.8);c.restore();
  }
  ellipse(c,0,14,11,15,'#3d58c0');ellipse(c,0,16,6,10,'#fff6ea');
  for(const side of [-1,1]){shape(c,[[side*3,-15],[side*13,-31],[side*17,-11]],'#6e86e6','#dce8ff',.75);shape(c,[[side*8,-16],[side*12,-25],[side*14,-15]],'#ff94b2');}
  ellipse(c,0,-6,17,15,'#829af0');eyes(c,0,-8,7,happy,INK,1.1);ellipse(c,0,0,8,5,'#fff6ee');cheeks(c,0,1,12);smile(c,0,3,wrong,'#263c8c');
  shape(c,[[-9,10],[0,14],[-7,18]],'#ffaa5c');shape(c,[[9,10],[0,14],[7,18]],GOLD);star(c,0,14,2.5,CREAM);
}
/** 绘制暖橙南瓜灯使者的高对比探案圆章肖像。 */
function pumpkin(c,happy,wrong) {
  shape(c,[[-15,11],[14,11],[23,29],[-22,29]],'#2846a4',GOLD,.7);box(c,-2,15,4,10,GOLD,1);star(c,0,19,2.2,CREAM);
  ellipse(c,0,-2,20,18,'#ff9a48');ellipse(c,-8,-2,10,17,'#ffae5c');ellipse(c,8,-2,10,17,'#eb8438');ellipse(c,0,-2,10,18,'#ffc06e');
  for(const x of [-9,9])curve(c,[x,-17,x*.5,-10,x*.5,8,x,13],'#b85c2859',.75);
  eyes(c,0,-3,7,happy,'#5c2e24',1.05);cheeks(c,0,4,13);smile(c,0,7,wrong,'#8c3e28');
  shape(c,[[-14,-17],[-5,-33],[2,-29],[9,-17]],'#26429c');ellipse(c,-1,-16,22,4,'#1c3482');line(c,[[-10,-21],[6,-21]],GOLD,3);box(c,-2,-23,5,4,'#1c3482',.5,GOLD,.9);
}
/** 绘制折纸仙鹤阿翎的高对比探案圆章肖像。 */
function crane(c,happy,wrong) {
  shape(c,[[-3,10],[-30,-8],[-24,23],[0,26]],'#e4f0ff','#8eb8f0',.85);
  shape(c,[[0,12],[29,-16],[24,21],[0,26]],'#fffaf0','#ffd86b',.85);
  line(c,[[-27,-5],[-8,19],[0,26]],'#9ec8ff',.85);line(c,[[26,-10],[9,16],[0,26]],'#f2c89c',.85);
  shape(c,[[-9,20],[0,-4],[3,-22],[12,-25],[16,-17],[10,-12],[7,9],[15,23],[0,29]],'#fffbf2','#d8b898',.85);
  shape(c,[[13,-21],[27,-15],[14,-14]],'#ffaa5c');line(c,[[1,-1],[7,5],[7,20]],'#ffd86b',.9);
  if(happy)curve(c,[6,-18,7,-20,9,-20,10,-18],INK,1.1);else ellipse(c,8,-18,1.5,1.9,INK);
  ellipse(c,10,-13,3,1.2,'#ff8aa899');box(c,-3,-1,15,5,'#ff5c82',2);shape(c,[[6,1],[13,10],[7,11],[2,3]],'#ff5c82');
  box(c,-5,15,13,10,CREAM,2,'#d4a678',.7);heart(c,1.5,19.5,3.2,ROSE);
  if(wrong)line(c,[[6,-23],[10,-22]],INK+'b0',.85);
}
/** 绘制花房小芽园丁的高对比探案圆章肖像（星露晴蓝与暖金叶片，零绿偏色）。 */
function sprout(c,happy,wrong) {
  curve(c,[0,-11,-1,-22,4,-24,2,-30],GOLD,2);
  pointedLeaf(c,-12,-23,12,6,GOLD,.38);pointedLeaf(c,13,-27,12.5,6,'#ffaa5c',-.36);
  for(const side of [-1,1]){curve(c,[side*8,25,side*9,28,side*13,28,side*15,30],'#e6be78',2);pointedLeaf(c,side*17,10,8,4,GOLD,side*.6);}
  c.beginPath();c.moveTo(-15,6);c.quadraticCurveTo(0,1,15,6);c.lineTo(12,28);c.quadraticCurveTo(0,34,-12,28);c.closePath();
  const pot=c.createLinearGradient(-12,6,12,30);pot.addColorStop(0,'#f2a868');pot.addColorStop(1,'#c46e48');c.fillStyle=pot;c.fill();c.strokeStyle=GOLD;c.lineWidth=.75;c.stroke();
  box(c,-17,7,34,6,'#ffc082',3);shape(c,[[-10,12],[9,12],[12,27],[-11,27]],'#fff8ec');
  c.setLineDash([1.1,2]);line(c,[[-7,14],[-8,24],[8,24],[7,14]],'#6ca8f0',.8);c.setLineDash([]);
  ellipse(c,0,-4,17,17,'#d8ecff');ellipse(c,-13,1,5.5,6,'#d8ecff');ellipse(c,13,1,5.5,6,'#d8ecff');
  curve(c,[-11,-13,-5,-19,5,-19,10,-14],'#fffaf0',1.6);eyes(c,0,-5,6.5,happy,INK,1.05);cheeks(c,0,2,11);smile(c,0,6,wrong,INK);
  shape(c,[[-14,7],[-5,10],[0,8],[5,10],[14,7],[9,13],[0,11],[-9,13]],'#6ca8f0');star(c,0,10,2.5,GOLD);
  ellipse(c,9,22,4.5,3.5,'#6ca8f0');curve(c,[12,20,19,17,18,25,13,24],'#6ca8f0',1.1);line(c,[[5,21],[2,17]],'#6ca8f0',1.1);
}
/** 绘制珊瑚红伞盖小蘑菇客人的高对比探案圆章肖像。 */
function mushroom(c,happy,wrong) {
  shape(c,[[-10,7],[-18,26],[0,29],[18,26],[10,7]],'#4a84e8');line(c,[[-10,13],[-5,24]],'#cce4ff',.85);line(c,[[10,13],[5,24]],'#cce4ff',.85);
  c.beginPath();c.moveTo(-12,-8);c.quadraticCurveTo(-8,-15,11,-8);c.lineTo(13,19);c.quadraticCurveTo(1,30,-12,20);c.closePath();c.fillStyle='#fffaf0';c.fill();c.strokeStyle='#d8b494';c.lineWidth=.85;c.stroke();
  ellipse(c,0,-10,28,7,'#f2c4d2');
  for(const x of [-21,-14,-7,0,7,14,21])line(c,[[x,-11],[x*.48,-5]],'#fff6ea',.75);
  c.beginPath();c.moveTo(-29,-13);c.bezierCurveTo(-26,-28,-11,-32,0,-31);c.bezierCurveTo(17,-32,25,-25,29,-13);c.quadraticCurveTo(1,-5,-29,-13);c.closePath();
  const cap=c.createLinearGradient(-20,-31,22,-7);cap.addColorStop(0,'#ff84a4');cap.addColorStop(1,'#d82e5c');c.fillStyle=cap;c.fill();c.strokeStyle='#ffe8f0';c.lineWidth=1;c.stroke();
  for(const[x,y,rx,ry]of[[-17,-20,4.5,2.3],[-6,-26,3.8,2.5],[9,-24,4.8,2.4],[21,-17,2.8,1.7],[-1,-15,3,1.7]])ellipse(c,x,y,rx,ry,'#fffaf0');
  curve(c,[-23,-21,-19,-26,-13,-28,-9,-28],'#ffffffcc',1.3);eyes(c,0,0,6,happy,INK,1);cheeks(c,0,7,10);smile(c,0,10,wrong,'#9e4860');
  box(c,-11,15,22,5,'#ff3868',2);star(c,0,17,3,GOLD);ellipse(c,-8,26,5,2.5,CREAM);ellipse(c,8,26,5,2.5,CREAM);
}
/** 绘制无声书库蓝页小鲸的高对比探案圆章肖像。 */
function whale(c,happy,wrong) {
  c.beginPath();c.moveTo(-30,-1);c.bezierCurveTo(-26,-17,-1,-20,13,-9);c.quadraticCurveTo(21,-1,24,-4);c.quadraticCurveTo(31,-9,29,-17);c.quadraticCurveTo(39,-9,29,2);c.quadraticCurveTo(34,2,35,-3);c.quadraticCurveTo(37,9,26,10);c.quadraticCurveTo(20,8,15,9);c.bezierCurveTo(-1,26,-29,22,-31,7);c.quadraticCurveTo(-33,3,-30,-1);c.closePath();
  const body=c.createLinearGradient(-20,-17,17,21);body.addColorStop(0,'#9ecfff');body.addColorStop(1,'#3b6ee0');c.fillStyle=body;c.fill();c.strokeStyle='#e8f4ff';c.lineWidth=.9;c.stroke();
  c.beginPath();c.moveTo(-29,9);c.quadraticCurveTo(-9,24,15,9);c.quadraticCurveTo(-5,29,-27,16);c.closePath();c.fillStyle='#fffaf0';c.fill();
  c.beginPath();c.moveTo(-4,14);c.quadraticCurveTo(-4,27,6,28);c.quadraticCurveTo(1,21,6,15);c.fillStyle='#5c8ef0';c.fill();
  if(happy)curve(c,[-24,0,-22,-3,-19,-3,-17,0],INK,1.5);else{ellipse(c,-21,0,2.3,3,INK);ellipse(c,-20.4,-1,1,1.3,CREAM);}
  ellipse(c,-24,6,4,1.5,'#ff94b288');smile(c,-16,8,wrong,INK);line(c,[[-5,-5],[0,-2],[6,-7],[12,-4]],'#fffaf0c4',.8);star(c,8,3,2.4,GOLD);
  c.save();c.translate(-2,-18);c.rotate(.08);shape(c,[[-12,-4],[0,-2],[13,-7],[13,7],[0,11],[-12,7]],'#fffaf0',GOLD,.85);line(c,[[0,-1],[0,10]],'#d8224a',.85);line(c,[[-9,0],[-3,1]],'#b88858',.7);line(c,[[4,0],[10,-2]],'#b88858',.7);line(c,[[-9,4],[-3,5]],'#b88858',.7);line(c,[[4,4],[10,2]],'#b88858',.7);c.restore();
  line(c,[[-18,-17],[-18,-26]],MINT,1.1);line(c,[[-18,-23],[-23,-27]],MINT,1.1);ellipse(c,-17,-29,1.8,1.8,GOLD);
}
/** 绘制感恩节松鼠大厨栗栗的高对比探案圆章肖像。 */
function squirrel(c,happy,wrong) {
  c.beginPath();c.moveTo(-7,25);c.bezierCurveTo(-30,30,-36,6,-26,-3);c.bezierCurveTo(-15,-14,-7,1,-16,8);c.bezierCurveTo(-24,11,-18,20,-7,17);c.closePath();c.fillStyle='#e08c4a';c.fill();c.strokeStyle='#ffe29c';c.lineWidth=1;c.stroke();
  curve(c,[-10,23,-28,24,-29,6,-22,3],'#ffc078',2);
  shape(c,[[-14,9],[13,9],[20,28],[-18,28]],'#d87c44');shape(c,[[-9,13],[9,13],[12,30],[-11,30]],'#fffaf0');line(c,[[-7,16],[7,16]],'#ff3860',.9);
  for(const side of [-1,1]){ellipse(c,side*13,-19,6.5,9,'#e08c4a',side*.3);ellipse(c,side*13,-20,3,5,'#ffc89c',side*.3);}
  ellipse(c,0,-4,18,17,'#eb9854');ellipse(c,0,4,11,9,'#fff6e4');eyes(c,0,-6,7,happy,'#4a2820',1.05);cheeks(c,0,2,13);
  shape(c,[[-3,3],[0,5],[3,3]],'#8c4032');line(c,[[0,5],[0,8]],'#8c4032',.8);smile(c,0,9,wrong,'#8c4032');box(c,-1.8,10,3.6,3.5,CREAM,.5);
  box(c,-16,-20,32,6,'#fff6e4',2,GOLD,.7);for(const[x,y,r]of[[-12,-25,6.4],[-4,-29,7.2],[5,-29,7.2],[13,-25,6.4]])ellipse(c,x,y,r,r*.72,'#fffdf8');
  c.beginPath();c.moveTo(-9,21);c.quadraticCurveTo(0,34,11,21);c.fillStyle='#ff3860';c.fill();ellipse(c,1,21,10,3.1,'#fffaf0');ellipse(c,1,21,7.4,1.5,'#ffaa48');curve(c,[-11,18,-14,23,-9,25,-7,24],CREAM,2);curve(c,[12,18,16,22,11,25,9,24],CREAM,2);
  mapleLeaf(c,13,14,5.2,GOLD);
}
const PEOPLE = {ashi,light,moth,keeper,rabbit,bat,pumpkin,sprout,mushroom,whale,squirrel,'paper-crane':crane};
const PERSON_COLORS = {ashi:'#ffd86b',light:'#ff8da8',moth:'#ff7a92',keeper:'#ffd86b',rabbit:'#ffc2d9',bat:'#b8ccff',pumpkin:'#ffb468',sprout:'#9ed8ff',mushroom:'#ff9cb8',whale:'#9ed8ff',squirrel:'#ffc988','paper-crane':'#ffd0e0'};

/** 按角色标识分派绘制对应的认领人肖像。 */
function drawPerson(c,motif,happy=false,wrong=false) {
  (PEOPLE[motif]||light)(c,happy,wrong);
}
/** 绘制车票起止站点微缩地标图标。 */
function placeSymbol(c,motif,x,y,size=1,color=INK) {
  c.save();c.translate(x,y);c.scale(size,size);
  if(motif==='clock'){
    shape(c,[[-7,8],[-7,-7],[0,-12],[7,-7],[7,8]],color);ellipse(c,0,-3,4.8,4.8,CREAM);line(c,[[0,-6],[0,-3],[2,-1]],color,.9);box(c,-2,3,4,5,CREAM,1);
  }else if(motif==='sprout'){
    line(c,[[0,8],[0,-7]],color,1.8);ellipse(c,-4,-1,5.5,2.6,color,.4);ellipse(c,4,-6,5.5,2.6,color,-.4);line(c,[[-7,9],[7,9]],color,1);
  }else{
    shape(c,[[-9,-4],[0,-10],[9,-4]],color);box(c,-8,-3,16,10,color,1);box(c,-5,0,3,5,CREAM,.5);box(c,2,0,3,5,CREAM,.5);line(c,[[-10,9],[10,9]],color,1);
  }c.restore();
}
/** 绘制便签与信纸上的迷你人物印记。 */
function tinyPersonMark(c,motif,x,y,scale=.18) {
  c.save();c.translate(x,y);c.scale(scale,scale);drawPerson(c,motif,false,false);c.restore();
}
/** 绘制物证节拍与座位编号数字。 */
function evidenceNumber(c,n,x,y,size=7,color=INK) {
  c.save();c.font=`600 ${size}px ${FONT}`;c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(String(n),x,y);c.restore();
}
/** 绘制探案物证通用图形符号（月、铃、星、浪、信封、松果）。 */
function evidenceSymbol(c,symbol,x,y,r=6,color=INK,paper=CREAM) {
  c.save();c.translate(x,y);
  if(symbol==='moon'){
    c.beginPath();c.moveTo(r*.34,-r*.94);c.bezierCurveTo(-r*1.1,-r,-r*1.2,r*.9,r*.27,r);c.bezierCurveTo(r*.82,r*.82,r*.99,r*.5,r*.95,r*.22);c.bezierCurveTo(-r*.07,r*.64,-r*.48,-r*.42,r*.34,-r*.94);c.closePath();c.fillStyle=color;c.fill();
  }else if(symbol==='bell'){
    c.beginPath();c.moveTo(-r*.82,r*.5);c.quadraticCurveTo(-r*.5,-r*.1,-r*.53,-r*.48);c.bezierCurveTo(-r*.5,-r*1.05,r*.5,-r*1.05,r*.53,-r*.48);c.quadraticCurveTo(r*.5,-r*.1,r*.82,r*.5);c.closePath();c.fillStyle=color;c.fill();ellipse(c,0,r*.77,r*.21,r*.2,color);line(c,[[-r*.35,-r*.52],[-r*.43,0]],paper+'b0',Math.max(.6,r*.1));
  }else if(symbol==='star')star(c,0,0,r,color);
  else if(symbol==='wave'){
    for(const yy of [-r*.3,r*.35])curve(c,[-r,yy,-r*.35,yy-r*.65,r*.2,yy+r*.65,r,yy],color,Math.max(.8,r*.23));
  }else if(symbol==='envelope'){
    box(c,-r,-r*.65,r*2,r*1.3,color,1);line(c,[[-r*.8,-r*.45],[0,r*.14],[r*.8,-r*.45]],paper,Math.max(.7,r*.13));
  }else if(symbol==='pinecone'){
    c.beginPath();c.moveTo(0,-r);c.bezierCurveTo(-r*.95,-r*.6,-r*.95,r*.3,0,r);c.bezierCurveTo(r*.95,r*.3,r*.95,-r*.6,0,-r);c.closePath();c.fillStyle=color;c.fill();
    for(const yy of [-.4,.05,.48])line(c,[[-r*.4,yy*r-r*.14],[0,yy*r+r*.12],[r*.4,yy*r-r*.14]],paper,Math.max(.55,r*.1));line(c,[[0,-r],[r*.14,-r*1.25]],color,Math.max(.65,r*.16));
  }c.restore();
}
/** 绘制花袋与胸牌的朝上基准方向箭头。 */
function uprightArrow(c,x,y,size=5,color=GOLD) {
  line(c,[[x,y+size*.45],[x,y-size*.65]],color,1);arrowHead(c,x,y-size*.7,-Math.PI/2,color,size*.65);
}
/** 提取当前正反面线索对应的独立图解数据。 */
function currentDiagram(view,back) {
  if(view.object?.clueIndex===null||view.object?.clueIndex===undefined)return null;
  return view.variantDefinition?.clues?.[back?1:0]?.diagram||null;
}
/** 绘制发光温室透光双窗种子袋物证（皇家蓝透窗格与暖金麻布）。 */
function seedWindowBag(c,view,back) {
  const diagram=currentDiagram(view,back),holes=diagram?.type==='light-stencil'?diagram.holes:[];
  const cloth=c.createLinearGradient(-24,-26,24,29);cloth.addColorStop(0,back?'#f2dfb6':'#fff0ca');cloth.addColorStop(1,back?'#d4b484':'#e2c496');
  c.beginPath();c.moveTo(-19,-23);c.quadraticCurveTo(-26,-6,-29,21);c.quadraticCurveTo(-22,31,0,30);c.quadraticCurveTo(22,31,29,21);c.quadraticCurveTo(26,-6,19,-23);c.closePath();c.fillStyle=cloth;c.fill();c.strokeStyle='#b88858';c.lineWidth=1;c.stroke();
  for(const side of [-1,1]){
    curve(c,[side*16,-19,side*22,-6,side*23,11,side*24,24],'#fffaf088',.9);
    c.setLineDash([1.5,2.3]);curve(c,[side*20,-17,side*25,0,side*25,14,side*22,23],'#b88c62',.7);c.setLineDash([]);
  }
  box(c,-21,-28,42,7,back?'#68a4f0':'#96ccff',2,'#3c74d8',.85);
  for(const x of [-15,-7,1,9,17])line(c,[[x,-26],[x-2,-22]],'#fffaf0',.75);
  curve(c,[-20,-24,-5,-20,8,-20,21,-24],'#1d3a8a',1.3);
  curve(c,[13,-24,19,-34,27,-31,17,-25],'#ffe4a8',1.3);curve(c,[15,-24,26,-19,30,-25,18,-25],'#ffe4a8',1.3);line(c,[[17,-24],[24,-16]],'#b88858',1.1);
  box(c,-18,-10,36,33,back?'#f0dfba':'#fff4d6',3,'#c89c68',.85);
  if(diagram?.type==='light-stencil'){
    uprightArrow(c,0,-15,5,'#1d3a8a');
    for(let index=0;index<4;index++){
      const x=-7.5+(index%2)*15,y=-2+Math.floor(index/2)*15;
      if(holes.includes(index)){
        box(c,x-5.5,y-5.5,11,11,'#142a6c',1.5,GOLD,1);
        line(c,[[x-4,y+4],[x+4,y+4]],'#8ec8ff',.7);line(c,[[x-4,y-4],[x+4,y-4]],'#0c1a48',.75);
      }else{
        box(c,x-5.5,y-5.5,11,11,'#e8d09e',1.5,'#c49e6c',.65);
        line(c,[[x-4,y-2],[x+4,y-2]],'#fff6dc',.65);line(c,[[x-4,y+2],[x+4,y+2]],'#fff6dc',.65);
      }
    }
  }else{
    pointedLeaf(c,-5,2,6.5,3,GOLD,.5);pointedLeaf(c,6,-4,7,3.1,'#ffaa5c',-.4);line(c,[[0,13],[0,-4]],'#d48e4e',1.2);
    c.setLineDash([1,2]);line(c,[[-12,18],[12,18]],'#c49e6c',.7);c.setLineDash([]);
  }
  if(back)curve(c,[-20,22,-9,25,11,25,21,22],'#4a84e8',.75);
  else{ellipse(c,-20,16,1.3,1.8,'#d48e4e',-.3);ellipse(c,21,9,1.2,1.7,'#c47e44',.4);}
}
/** 绘制无声书库鲸形回音书签物证（晴空星蓝卡身与暖白四拍谱格）。 */
function echoBookmark(c,view,back) {
  const diagram=currentDiagram(view,back),slots=diagram?.type==='score-fragment'?diagram.slots:[];
  c.beginPath();c.moveTo(-34,-9);c.bezierCurveTo(-27,-24,-6,-22,12,-13);c.quadraticCurveTo(21,-6,25,-10);c.quadraticCurveTo(33,-16,32,-24);c.quadraticCurveTo(40,-16,32,-4);c.quadraticCurveTo(38,-3,39,-8);c.quadraticCurveTo(41,4,29,8);c.bezierCurveTo(14,26,-16,27,-30,13);c.quadraticCurveTo(-38,5,-34,-9);c.closePath();
  const paper=c.createLinearGradient(-26,-20,30,23);paper.addColorStop(0,back?'#b8d8ff':'#cce6ff');paper.addColorStop(1,back?'#5a8ee8':'#6aa2f2');c.fillStyle=paper;c.fill();c.strokeStyle=GOLD;c.lineWidth=.95;c.stroke();
  line(c,[[-31,-9],[-15,-18],[5,-10]],'#fffaf0c4',.95);line(c,[[23,1],[32,-4],[32,-18]],'#284ca888',.85);
  shape(c,[[-4,20],[1,32],[9,21]],'#78aff8','#e6f2ff',.75);line(c,[[1,25],[3,29]],'#fffaf0',.65);
  ellipse(c,-25,-12,1.7,1.9,INK);ellipse(c,-24.6,-12.6,.55,.65,CREAM);curve(c,[-21,-7,-19,-5,-17,-5,-15,-7],INK+'aa',.75);
  ring(c,-14,-18,2.3,GOLD,.95);curve(c,[-14,-20,-19,-29,-9,-31,-6,-25],'#ff6b8b',1.15);line(c,[[-6,-25],[-4,-20]],GOLD,1.2);
  box(c,-29,-5,54,24,back?'#f6ead0':'#fff8e6',2,'#d4aa72',.7);
  if(diagram?.type==='score-fragment'){
    line(c,[[-26,-8],[-17,-8]],'#284ca8',.85);arrowHead(c,-16,-8,0,'#284ca8',2.4);
    for(let beat=0;beat<4;beat++){
      const x=-22.5+beat*13.5,slot=slots.find(item=>item.beat===beat);
      box(c,x-5.3,-2.5,10.6,11.5,slot?'#fffaf0':'#e6dec8',1,slot?GOLD:'#c8b89c',.6);
      if(slot)evidenceSymbol(c,slot.symbol,x,3.3,4.1,'#18327c','#fffaf0');
      else line(c,[[x-3.8,6.5],[x+3.8,-.5]],'#c8b89c',.7);
      evidenceNumber(c,beat+1,x,14,6.8,'#18327c');
    }
  }else{
    for(const yy of [2,8,14])curve(c,[-22,yy,-12,yy-3,7,yy+3,18,yy],'#4a84e8',.7);
  }
}
/** 绘制席卡上的微缩木椅与编号状态。 */
function littleSeat(c,x,y,selected=false,number=null) {
  box(c,x-4,y-7,8,7,selected?GOLD:'#e2be8c',1.6,selected?'#9e5828':'#b48a62',.65);line(c,[[x-5,y+1],[x+5,y+1]],'#9e6e48',1.2);line(c,[[x-3,y+1],[x-4,y+5]],'#9e6e48',.85);line(c,[[x+3,y+1],[x+4,y+5]],'#9e6e48',.85);
  if(number!==null)evidenceNumber(c,number,x,y-3,5.8,selected?INK:'#6e4830');
  if(selected)line(c,[[x-7,y-9],[x-7,y-12],[x+7,y-12],[x+7,y-9]],'#d8224a',1.1);
}
/** 绘制感恩节折立席位卡物证。 */
function foldedSeatCard(c,view,back) {
  const diagram=currentDiagram(view,back);
  shape(c,[[-31,-24],[28,-24],[36,24],[-36,24]],back?'#f0d2a2':'#ffecd0','#c48e58',.95);
  shape(c,[[-31,-24],[-23,-19],[-28,23],[-36,24]],back?'#cfa06c':'#e4b882');
  line(c,[[-30,-23],[28,-23]],'#fffaf0',1.15);line(c,[[-29,23],[30,23]],'#c49060',.7);
  c.setLineDash([1,2.2]);line(c,[[-28,-17],[25,-17]],'#d8a26e',.65);c.setLineDash([]);
  mapleLeaf(c,-27,-17,5.8,'#ff6e48');mapleLeaf(c,28,17,4.8,'#ff9e48');
  if(diagram?.type==='seat-relation'){
    box(c,-23,-14,46,18,'#fffaf0',2,'#d4a672',.65);
    evidenceSymbol(c,diagram.relation.left,-14,-5,5,INK,'#fffaf0');
    evidenceSymbol(c,diagram.relation.right,14,-5,5,INK,'#fffaf0');
    line(c,[[-4,-5],[4,-5]],'#d8224a',1.1);arrowHead(c,5,-5,0,'#d8224a',2.8);
    for(let index=0;index<3;index++)littleSeat(c,-17+index*17,16,Number.isInteger(diagram.targetSeat)&&index===diagram.targetSeat,index+1);
  }else{
    mapleLeaf(c,0,-1,13,'#ff8c48');curve(c,[-20,15,-9,18,8,18,20,15],'#c48e58',.85);
  }
}
/** 绘制认领人圆章旁随附的透光胸牌、姓名章或四拍旋律签条。 */
function drawClaimantEvidence(c,person) {
  const diagram=person.diagram;
  if(diagram?.type==='lamp-badge'){
    box(c,-33,10,21,25,'#162c6e',4,GOLD,1);uprightArrow(c,-22.5,14,2.6,CREAM);
    for(let index=0;index<4;index++){
      const x=-26+(index%2)*7,y=21+Math.floor(index/2)*7,lit=diagram.cells.includes(index);
      box(c,x-2.5,y-2.5,5,5,lit?GOLD:'#0b1742',.8,lit?CREAM:'#689cf0',.6);
    }
  }else if(diagram?.type==='name-badge'){
    ellipse(c,-24,25,9,9,'#fff4d6');ring(c,-24,25,9,GOLD,1);evidenceSymbol(c,diagram.symbol,-24,25,5.2,INK,'#fff4d6');
  }else if(diagram?.type==='rhythm-signature'){
    box(c,-32,-64,64,22,NIGHT+'f2',4,GOLD+'88',.8);
    for(let beat=0;beat<4;beat++){
      const x=-24+beat*16;evidenceNumber(c,beat+1,x,-59,6.2,'#9ed4ff');evidenceSymbol(c,diagram.symbols[beat],x,-49.5,4.5,GOLD,NIGHT);
    }
  }
}
/** 绘制第一章遗落的暖金齿孔回程车票物证。 */
function ticket(c,view,back) {
  const fill=c.createLinearGradient(-34,-20,31,22);fill.addColorStop(0,'#fff8e2');fill.addColorStop(1,'#f2ca88');
  c.beginPath();c.moveTo(-35,-19);c.lineTo(35,-19);c.lineTo(35,-6);c.quadraticCurveTo(27,0,35,6);c.lineTo(35,19);c.lineTo(-35,19);c.lineTo(-35,6);c.quadraticCurveTo(-27,0,-35,-6);c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle='#b88248';c.lineWidth=1.05;c.stroke();
  box(c,-29,-15,58,30,'#fffaf014',2,'#c8925866',.75);line(c,[[23,-15],[23,15]],'#b8824899',.85);c.setLineDash([1.4,2.4]);line(c,[[-24,-14],[-24,14]],'#b88248',.85);c.setLineDash([]);
  if(back){
    ring(c,-2,0,12,'#d8224a99',1.7);returnMark(c,-2,0,7.5,'#d8224a');star(c,17,-9,2.4,'#b87c38');line(c,[[-19,11],[-11,11]],'#b8824877',.85);
  }else if(view.object?.clueIndex!==null&&view.object?.clueIndex!==undefined){
    const d=view.variantDefinition?.clues?.[0]?.diagram;
    placeSymbol(c,d?.from?.motif,-13,0,.8,INK);placeSymbol(c,d?.to?.motif,13,0,.8,INK);
    line(c,[[-3,0],[4,0]],'#d8224a',1.25);arrowHead(c,5,0,0,'#d8224a',3);star(c,28,0,2.2,'#c88438');
  }else{
    ring(c,-1,0,9,'#b8824866',.85);star(c,-1,0,5,'#c8843899');line(c,[[-18,-7],[-13,-7]],'#c8925888',1);line(c,[[11,7],[17,7]],'#c8925888',1);
  }
  curve(c,[-28,-15,-12,-17,7,-17,20,-15],'#ffffff',.9);
}
/** 绘制万圣夜星蓝琉璃糖果罐与三张便签物证（剔除暗青绿，升级为通透皇家星蓝玻璃）。 */
function jar(c,view,back) {
  if(back){
    ellipse(c,0,1,30,22,'#b8dcff');ellipse(c,0,1,27,19,'#18327c');ellipse(c,0,1,23,15,'#5c96f0');
    ellipse(c,0,-6,4.8,4.8,GOLD);tick(c,0,-6,.72,INK);
    line(c,[[-12,4],[-12,2],[12,2],[12,4]],'#e6f2ff',.75);line(c,[[0,-.3],[0,4]],'#e6f2ff',.75);
    for(const x of [-12,0,12]){box(c,x-3,5,6,7,'#2448a4',1,'#cce4ff',.65);line(c,[[x-1.5,8],[x+1.5,8]],'#fffaf0',.65);}
    curve(c,[-21,-10,-9,-19,13,-18,22,-7],'#ffffffa8',1.5);box(c,-18,20,36,5,'#687ee0',2,GOLD,.6);return;
  }
  const glass=c.createLinearGradient(-26,-23,28,28);glass.addColorStop(0,'#bce0ffe0');glass.addColorStop(.45,'#5c92f0cc');glass.addColorStop(1,'#22449ce8');
  c.beginPath();c.moveTo(-16,-23);c.lineTo(16,-23);c.lineTo(16,-16);c.quadraticCurveTo(28,-12,27,-3);c.lineTo(24,24);c.quadraticCurveTo(0,31,-24,24);c.lineTo(-27,-3);c.quadraticCurveTo(-28,-12,-16,-16);c.closePath();c.fillStyle=glass;c.fill();c.strokeStyle='#dceeff';c.lineWidth=1.05;c.stroke();
  for(const[x,y,rotation,color]of[[-14,12,-.3,ROSE],[4,17,.25,GOLD],[13,3,-.4,'#ffaa5c'],[-7,-1,.3,'#d8c2ff']]){
    c.save();c.translate(x,y);c.rotate(rotation);shape(c,[[-6,-2],[-10,-5],[-10,4],[-6,2]],color);shape(c,[[6,-2],[10,-5],[10,4],[6,2]],color);box(c,-6,-4,12,8,color,3,CREAM+'99',.55);line(c,[[-3,-2],[0,2]],CREAM+'88',.8);c.restore();
  }
  box(c,-20,-29,40,8,'#ff5c82',3,GOLD,.9);line(c,[[-17,-26],[17,-26]],'#fff6dc',.95);ellipse(c,0,-30,5,2.4,GOLD);
  curve(c,[-21,-9,-24,0,-23,13,-20,20],'#ffffffc4',2);curve(c,[18,13,20,18,18,22,13,23],'#dceeffcc',1);
  const notes=view.variantDefinition?.clues?.[0]?.diagram?.notes||[];
  for(let i=0;i<3;i++){
    const x=-15+i*15,y=-7+(i===1?2:0),note=notes[i];
    box(c,x-6,y-7,12,17,'#fff8e6',1.7,'#c89c6e',.65);
    if(view.object?.clueIndex!==null&&view.object?.clueIndex!==undefined){
      const motif=note?.claim?.ownerId||['bat','bat','rabbit'][i];tinyPersonMark(c,motif,x,y-1,.15);
      if(note?.claim?.operator==='is-not')line(c,[[x-4,y-5],[x+4,y+3]],'#e0244c',1.35);
    }else{line(c,[[x-3,y-2],[x+3,y-2]],'#c89c6e99',.75);line(c,[[x-3,y+1],[x+1,y+1]],'#c89c6e77',.75);}
    for(let dot=0;dot<=i;dot++)ellipse(c,x+(dot-i/2)*2.6,y+7,.65,.65,INK);
  }
}
/** 绘制感谢信内页记录的协作搭台或穿幕图形示意。 */
function thankedAction(c,action,x,y) {
  c.save();c.translate(x,y);
  if(action==='cross-curtain'){
    shape(c,[[-15,-13],[-7,-13],[-11,11],[-15,11]],'#d8325e');shape(c,[[15,-13],[7,-13],[11,11],[15,11]],'#d8325e');line(c,[[-17,-14],[17,-14]],GOLD,1.1);
    curve(c,[-20,7,-7,7,-6,-5,7,-5],'#3870dc',1.45);arrowHead(c,7,-5,0,'#3870dc',3);
    ellipse(c,7,-6,6.8,5.3,'#96ccff');shape(c,[[4,-3],[2,1],[9,-2]],'#96ccff');star(c,7,-6,3.2,GOLD);
  }else{
    ellipse(c,0,12,13,3,'#ebb878');line(c,[[-4,-2],[-4,9],[-9,9]],INK,2.6);line(c,[[4,-2],[4,9],[9,9]],INK,2.6);
    curve(c,[-11,-1,-6,3,6,3,11,-1],'#c88c58',1.4);line(c,[[0,-1],[0,-11]],'#3870dc',1);star(c,0,-14,5.1,GOLD);
    curve(c,[7,-1,18,-4,19,-11,15,-16],'#3870dc',1.1);arrowHead(c,15,-16,-2.3,'#3870dc',2.8);
  }c.restore();
}
/** 绘制情人节玫瑰火漆感谢信物证正反面细节。 */
function letter(c,view,back) {
  if(view.object?.clueIndex===null||view.object?.clueIndex===undefined){
    box(c,-34,-22,68,44,'#fff8ea',3,'#d4a27c',1);shape(c,[[-33,-20],[0,5],[33,-20]],'#ffe8dc');line(c,[[-33,-20],[0,5],[33,-20]],'#d49882',.95);line(c,[[-32,20],[-10,3]],'#e0b49c',.75);line(c,[[32,20],[10,3]],'#e0b49c',.75);heart(c,0,3,5,ROSE);return;
  }
  if(back){
    box(c,-34,-22,68,44,'#fff8ea',3,'#d4a27c',1);
    shape(c,[[-33,-20],[0,5],[33,-20]],'#ffe8dc');line(c,[[-33,-20],[0,5],[33,-20]],'#d49882',.95);line(c,[[-32,20],[-10,3]],'#e0b49c',.75);line(c,[[32,20],[10,3]],'#e0b49c',.75);heart(c,0,3,5,ROSE);
    const sender=view.variantDefinition?.clues?.[1]?.diagram?.sender?.id==='ashi'?'ashi':'light';
    ring(c,-22,9,7.8,GOLD,.95);tinyPersonMark(c,sender,-22,9,.21);
    box(c,17,-16,13,15,'#ffe8f0',1,'#ff88ac',.75);tinyPersonMark(c,'paper-crane',23.5,-8,.22);
    for(let i=0;i<2;i++)curve(c,[6,10+i*3,11,6+i*3,18,14+i*3,27,10+i*3],'#d4889c',.65);
  }else{
    box(c,-35,-9,70,31,'#ffd8e6',3,'#e08ca8',.85);shape(c,[[-34,-8],[0,-29],[34,-8],[0,16]],'#ffe8f0');
    c.save();c.rotate(-.055);box(c,-27,-29,54,46,'#fffaf0',2,'#d4a27c',.85);shape(c,[[17,-29],[27,-19],[17,-19]],'#f6d8b8');
    heart(c,-19,-21,3.2,ROSE);thankedAction(c,view.variantDefinition?.clues?.[0]?.diagram?.thankedActionId,0,-4);line(c,[[-18,12],[-5,12]],'#c89c8280',.8);c.restore();
    shape(c,[[-35,-7],[0,13],[35,-7],[35,23],[-35,23]],'#fff2e0','#d4a27c',.85);line(c,[[-34,22],[-8,6]],'#ddb090',.7);line(c,[[34,22],[8,6]],'#ddb090',.7);heart(c,0,14,4.3,ROSE);
  }
}
/** 按案件物证类型调度绘制对应正反面细节。 */
function objectArt(c,view,back) {
  const motif=view.object?.motif||view.config?.object?.motif;
  if(motif==='candy-jar')jar(c,view,back);
  else if(motif==='letter')letter(c,view,back);
  else if(motif==='seed-window-bag')seedWindowBag(c,view,back);
  else if(motif==='echo-bookmark')echoBookmark(c,view,back);
  else if(motif==='folded-seat-card')foldedSeatCard(c,view,back);
  else ticket(c,view,back);
}

/** 绘制高对比朱红漆金边失物招领木匣与顶部悬浮物证预览。 */
function drawCabinet(c,view) {
  const p=view.box;if(!validPoint(p))return;
  const near=!!(p.nearby||view.nearBox),solved=(view.solvedVariants||[]).length,open=!!view.opened;
  c.save();c.translate(p.x,p.y);
  ellipse(c,0,1,30,6,'#060c24b8');ellipse(c,0,0,25,3.8,'#ffd86b44');
  box(c,-22,-27,44,25,'#d9224b',4,GOLD,1.4);box(c,-19,-22,38,17,'#ff3860',2,'#8e122e88',.8);
  line(c,[[-15,-22],[-15,-6]],GOLD+'aa',.9);line(c,[[15,-22],[15,-6]],GOLD+'aa',.9);
  if(open){
    c.beginPath();c.moveTo(-22,-27);c.lineTo(-18,-37);c.lineTo(20,-37);c.lineTo(22,-27);c.closePath();c.fillStyle='#b8183c';c.fill();c.strokeStyle=GOLD;c.lineWidth=1.2;c.stroke();
    ellipse(c,0,-27,17,3.2,'#ffe8a488');line(c,[[-13,-32],[13,-32]],GOLD+'aa',.8);
  }else{
    box(c,-23,-31,46,8,'#ff476c',3,GOLD,1.3);line(c,[[-18,-28],[18,-28]],'#fff4d2aa',.9);
  }
  box(c,-5.5,-24,11,10,GOLD,2,'#9c681c',.8);star(c,0,-19,3.5,'#ffffff');ellipse(c,0,-11,1.3,1.6,'#7a1028');
  for(let i=0;i<2;i++){
    const x=-12+i*24;ellipse(c,x,-9,2.9,2.9,solved>i?GOLD:'#142458');ring(c,x,-9,2.9,CREAM+'cc',.7);if(solved>i)tick(c,x,-9,.38,'#142458');
  }
  if(!open){c.save();c.translate(1,-36);c.scale(.27,.27);objectArt(c,view,false);c.restore();}
  if(near&&!view.expanded){
    line(c,[[-27,-22],[-27,-33],[-19,-33]],GOLD,1.4);line(c,[[27,-22],[27,-33],[19,-33]],GOLD,1.4);
    if(!open||view.object?.delivered)keyBadge(c,31,-19);
  }
  c.restore();
}
/** 绘制选中目标四角的取景框折线标记。 */
function selectedCorners(c,r,color) {
  for(const sx of [-1,1])for(const sy of [-1,1])line(c,[[sx*(r-8),sy*r],[sx*r,sy*r],[sx*r,sy*(r-8)]],color,1.6);
}
/** 绘制探案现场的候选认领人圆章、姓名签与核验反馈。 */
function drawClaimant(c,person,view,t,reduced) {
  if(!validPoint(person))return;
  const delivery=view.handoff?.claimantId===person.id?view.handoff:null;
  const delivered=!!view.object?.delivered||view.phase==='solved';
  const deliveredTo=view.deliveredClaimantId||(view.feedback?.kind==='solve'?view.feedback.claimantId:null);
  const wrong=delivery?.kind==='wrong'||(!view.handoff&&view.feedback?.kind==='wrong'&&view.feedback.claimantId===person.id);
  const success=delivery?.kind==='solve'||(delivered&&deliveredTo===person.id);
  const color=PERSON_COLORS[person.motif]||MINT,selected=!!person.selected;
  const bob=reduced?0:Math.sin(t*1.35+person.x*.014)*.8;
  c.save();c.translate(person.x,person.y);
  ellipse(c,0,38,25,3.5,'#07103075');line(c,[[-13,36],[13,36]],color+'80',.85);
  const aura=c.createRadialGradient(0,-2,12,0,0,40);aura.addColorStop(0,color+'30');aura.addColorStop(1,color+'00');ellipse(c,0,0,40,40,aura);
  ellipse(c,0,0,35.3,35.3,NIGHT+'f2');ring(c,0,0,35.3,selected?CREAM:color+'d0',selected?2:1.15);
  ring(c,0,0,31.8,GOLD+'45',.8);
  c.save();c.beginPath();c.arc(0,0,34.1,0,TAU);c.clip();c.translate(0,bob);drawPerson(c,person.motif,success,wrong);c.restore();
  if(selected){
    selectedCorners(c,40,CREAM);if(person.diagram?.type==='rhythm-signature')star(c,-41,0,2.5,color);else star(c,0,-41,2.5,color);
    if(!view.handoff&&!delivered)keyBadge(c,31,-27);
  }
  if(success){ring(c,0,0,38.5,GOLD,1.5);for(const[x,y,r]of[[-30,-24,2.8],[26,-30,2.2],[34,12,2.2]])star(c,x,y,r,GOLD);glanceMark(c,25,26,true,GOLD);}
  else if(wrong){ellipse(c,26,25,8,8,NIGHT);returnMark(c,26,25,5,'#ffaa5c');}
  else glanceMark(c,25,26,!!person.seen,color);
  c.font=`600 11px ${FONT}`;c.textAlign='center';c.textBaseline='alphabetic';
  const label=typeof person.name==='string'?person.name:'';
  const width=Math.min(75,Math.max(35,c.measureText(label).width+13));
  box(c,-width/2,41,width,16,NIGHT+'f0',5,GOLD+'59',.7);c.fillStyle=CREAM;c.fillText(label,0,52,68);
  drawClaimantEvidence(c,person);
  if(delivered&&success&&!view.handoff){c.save();c.translate(23,17);c.rotate(.14);c.scale(.3,.3);objectArt(c,view,false);c.restore();}
  c.restore();
}
/** 绘制物证下方正反双面翻看状态页签。 */
function sideMarkers(c,view) {
  const current=view.object?.clueIndex,seen=view.object?.seen||view.seenClues||[];
  for(let i=0;i<2;i++){
    const x=(i-.5)*21,active=current===i;
    box(c,x-7,38,14,12,active?CREAM+'f2':NIGHT+'e6',3,active?GOLD:GOLD+'88',.8);
    const ink=active?INK:CREAM+'b0';
    if(i===0){box(c,x-3.5,41,7,5,'#00000000',.5,ink,.7);line(c,[[x-2,43],[x+2,43]],ink,.7);}
    else returnMark(c,x,44,3,ink);
    if(seen.includes(i)){ellipse(c,x+5,39,3.8,3.8,GOLD);tick(c,x+5,39,.48,INK);}
  }
}
/** 绘制中央悬浮物证本体、放大镜取景框与投递轨迹。 */
function drawEvidence(c,view,t,reduced) {
  if(view.encore&&view.encore.stage!=='delivery')return;
  const object=view.object;if(!validPoint(object))return;
  const handoff=view.handoff&&validPoint(view.handoff)?view.handoff:null;
  const solved=(!!object.delivered||view.phase==='solved')&&!handoff;
  c.save();c.translate(object.x,object.y);
  ellipse(c,0,31,34,5,NIGHT+'b8');ellipse(c,0,29,30,2.8,GOLD+'38');
  line(c,[[-32,26],[-36,30],[-26,33]],GOLD+'aa',1.1);line(c,[[32,26],[36,30],[26,33]],GOLD+'aa',1.1);
  if(object.selected&&!handoff&&!solved){
    const closeName=(view.claimants||[]).some(person=>Math.abs(person.x-object.x)<60&&Math.abs(person.y+49-(object.y-31))<25);
    selectedCorners(c,40,CREAM+'eb');keyBadge(c,31,closeName?32:-31);
    ring(c,-35,-30,4.8,GOLD,1.15);line(c,[[-31,-26],[-28,-23]],GOLD,1.5);
  }
  sideMarkers(c,view);c.restore();
  if(solved)return;
  const p=handoff||object,back=object.clueIndex===1;
  const bob=handoff||reduced?0:Math.sin(t*1.6)*1.5;
  c.save();c.translate(p.x,p.y+bob);
  const scale=handoff?clamp(finite(handoff.scale,1),.05,2):1;c.scale(scale,scale);
  if(handoff){
    const progress=clamp(finite(handoff.progress));
    if(!reduced)c.rotate(Math.sin(progress*Math.PI)*(handoff.kind==='wrong'?-.14:.1));
    if(handoff.kind==='wrong')returnMark(c,0,-40,7,'#ffaa5c');
    else {star(c,-27,-29,3.4,GOLD);star(c,27,23,2.7,MINT);}
  }
  objectArt(c,view,back);c.restore();
}

/** 在世界坐标系下纯表现层绘制失物招领探案现场的信物、线索与交互光晕。 */
export function drawLostCase(c,view,t=0,reducedMotion=false) {
  if(!c||!view||view.visible===false||view.available===false||view.phase==='locked')return;
  c.save();c.lineCap='round';c.lineJoin='round';
  const time=reducedMotion?0:finite(t);
  drawCabinet(c,view);
  if(view.expanded){
    for(const person of view.claimants||[])drawClaimant(c,person,view,time,reducedMotion);
    drawEvidence(c,view,time,reducedMotion);
    drawLostEncore(c,view.encore,reducedMotion);
  }
  c.restore();
}
