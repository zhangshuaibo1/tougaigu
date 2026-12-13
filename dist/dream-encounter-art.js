// 六章奇遇三位同行挚友（绒绒、归先生、蓝页）2D 画布高对比渲染器。
// 纯无状态表现层：所有姿态、手持信物与视线角度均由引擎视图参数驱动。
const TAU = Math.PI * 2;
const FONT = 'system-ui, -apple-system, BlinkMacSystemFont, "Noto Sans SC", "Source Han Sans SC", sans-serif';
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const finite = (n, fallback = 0) => Number.isFinite(n) ? n : fallback;
export const STORY_NPC_BOUNDS = Object.freeze({ left: -46, right: 46, top: -134, bottom: 7 });

/** ellipse：在画布上绘制可选填充与描边的椭圆。 */
function ellipse(c, x, y, rx, ry, fill, angle = 0, stroke = null) {
  c.beginPath(); c.ellipse(x, y, rx, ry, angle, 0, TAU);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.stroke(); }
}
/** line：绘制多点连续折线描边。 */
function line(c, points, color, width = 1.2) {
  c.beginPath(); points.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p));
  c.strokeStyle = color; c.lineWidth = width; c.stroke();
}
/** path：执行自定义路径回调并完成填充与描边。 */
function path(c, draw, fill, stroke = null, width = 1) {
  c.beginPath(); draw(c);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
}
/** box：绘制圆角矩形图元。 */
function box(c, x, y, w, h, r, fill, stroke = null, width = 1) {
  path(c, p => {
    const radius=Math.min(r,w/2,h/2);
    p.moveTo(x+radius,y);p.arcTo(x+w,y,x+w,y+h,radius);p.arcTo(x+w,y+h,x,y+h,radius);
    p.arcTo(x,y+h,x,y,radius);p.arcTo(x,y,x+w,y,radius);p.closePath();
  }, fill, stroke, width);
}
/** star：绘制四角星芒亮斑。 */
function star(c, x, y, r, color) {
  path(c, p => {
    p.moveTo(x, y - r); p.quadraticCurveTo(x + r * .22, y - r * .22, x + r, y);
    p.quadraticCurveTo(x + r * .22, y + r * .22, x, y + r);
    p.quadraticCurveTo(x - r * .22, y + r * .22, x - r, y);
    p.quadraticCurveTo(x - r * .22, y - r * .22, x, y - r);
  }, color);
}
/** envelope：绘制带火漆金星的暖白信封。 */
function envelope(c, x, y, width, height, wax = '#ff3860', open = 0) {
  c.save(); c.translate(x, y);
  box(c, -width / 2, -height / 2, width, height, 1.6, '#fffaf0', '#c89b6e', .8);
  line(c, [[-width / 2 + 2, height / 2 - 2], [-3, -1]], '#d8b48c', .7);
  line(c, [[width / 2 - 2, height / 2 - 2], [3, -1]], '#d8b48c', .7);
  path(c, p => { p.moveTo(-width / 2 + 1, -height / 2); p.lineTo(0, open ? -height / 2 - 8 * open : 2); p.lineTo(width / 2 - 1, -height / 2); }, '#fffdf8', '#c89b6e', .7);
  if (!open) { ellipse(c, 0, 2, 3.1, 3.1, wax); star(c, 0, 2, 1.7, '#ffd86b'); }
  c.restore();
}
/** material：创建线性材质渐变画笔。 */
function material(c,x1,y1,x2,y2,stops){
  const g=c.createLinearGradient(x1,y1,x2,y2);
  for(const [at,color] of stops)g.addColorStop(at,color);
  return g;
}
/** lantern：绘制绒绒手中的黄铜暖金站台提灯。 */
function lantern(c, pose) {
  const sway = pose.reduced ? 0 : Math.sin(pose.time * 1.45) * .8;
  c.save(); c.translate(sway+pose.propX, -27 - pose.lift);
  const light = c.createRadialGradient(0, 1, 0, 0, 1, 20);
  light.addColorStop(0, pose.painted?(pose.warm?'#ffe59c88':'#ffd86b60'):pose.warm?'#ffe59c70':'#ffd86b48'); light.addColorStop(1, '#ffd86b00');
  ellipse(c, 0, 0, 20, 23, light);
  path(c, p => { p.moveTo(-6, -10); p.lineTo(-6, -15); p.quadraticCurveTo(0, -21, 6, -15); p.lineTo(6, -10); }, null, pose.painted?'#ffd86b':'#e6be74', 1.2);
  const frame=pose.painted?material(c,-10,-10,10,15,[[0,'#1b3274'],[.48,'#c88e4b'],[1,'#ffd86b']]):'#b88446';
  box(c, -10, -10, 20, 25, 3, frame, pose.painted?'#ffe8a6':'#f0cf88', 1.1);
  const glass=pose.painted?material(c,-6,-7,7,11,[[0,pose.warm?'#ffcf6e':'#f2c26b'],[.48,pose.warm||pose.open?'#fff5cc':'#ffe8ad'],[1,'#df9b48']]):pose.warm?'#ffe8a2':pose.open ? '#ffe094' : '#f0c474';
  box(c, -7, -7, 14, 18, 2, glass);
  if(pose.painted){
    path(c,p=>{p.moveTo(-5.7,-5.5);p.lineTo(-1.4,-6.1);p.lineTo(-4,8.4);p.lineTo(-5.7,8.4);p.closePath();},'#ffffff70');
    line(c,[[5.4,-3],[5.4,7]],'#fff8dc90',.65);
  }
  line(c, [[-3, -6], [-3, 10]], pose.painted?'#fff6dcad':'#fff6dc', .8); line(c, [[3, -6], [3, 10]], pose.painted?'#c68b4a99':'#c68b4a', .8);
  star(c, 0, 2, pose.open||pose.warm ? 4 : 3, '#fffdf0');
  const brass=pose.painted?material(c,-11,0,11,0,[[0,'#c69044'],[.42,'#ffe9a8'],[1,'#d49f52']]):'#ffd86b';
  box(c, -11, -11, 22, 3, 1, brass); box(c, -9, 13, 18, 3, 1, pose.painted?brass:'#e4ba6e');
  c.restore();
}
/** theatreTicketGrip：计算借月剧场三联入场券的旋转握持锚点。 */
function theatreTicketGrip(pose) {
  return {x:pose.propX, y:-26-pose.lift, angle:pose.theatre ? -.16*pose.invite+.025*pose.theatreLamps : 0};
}
/** tickets：绘制绒绒在借月剧场手持的烫金月亮入场券扇面。 */
function tickets(c, pose) {
  const grip=theatreTicketGrip(pose);
  c.save();c.translate(grip.x,grip.y);c.rotate(grip.angle);
  if(pose.painted)ellipse(c,0,2,15,15,'#09143870');
  for(const [i,angle] of [-.31,0,.28].entries()) {
    const sway=pose.reduced?0:Math.sin(pose.time*1.3)*.024;
    c.save();c.translate((i-1)*5,1);c.rotate(angle+sway+(i-1)*pose.invite*.07);
    const color=i===1?'#fff7e2':'#ffe2eb';
    if(pose.painted){
      box(c,-7.8,-11.4,15.6,25.8,1.7,'#c8244c','#ffe8a8',.6);
      box(c,-7,-12,14,25,1.7,material(c,-7,-12,7,13,[[0,'#ffffff'],[.55,color],[1,'#f2c4d2']]),'#d49678',.75);
      path(c,p=>{p.moveTo(-7,-7);p.lineTo(-4.7,-5.2);p.lineTo(-7,-3.4);p.closePath();},'#162964b0');
      line(c,[[-5.5,-9.2],[5,-9.2]],'#ffd86bc8',.7);
      line(c,[[-5.4,4],[5.4,4]],'#d4908ca8',.8);
    } else box(c,-7,-12,14,25,1.8,color,'#d49678',.75);
    line(c,[[-4,6],[4,6]],'#c98682',.8);
    for(const x of [-3,0,3])ellipse(c,x,9,.5,.5,'#ff3860');
    ellipse(c,0,-3,4,4,pose.painted?'#ffd86b':'#f2c464');
    ellipse(c,1.6,-4.3,3.5,3.5,color);
    if(pose.painted){
      path(c,p=>{p.moveTo(0,-6.3);p.quadraticCurveTo(2.8,-6.4,3.2,-3.7);},null,'#fff8dc',.8);
      star(c,-2,-8,.75,'#ff3860');
    }
    c.restore();
  }
  if(pose.theatre){
    for(const side of [-1,1]){
      ellipse(c,side*10,-2,2.4,3.1,'#fff2dc',side*.12,'#c89674');
      ellipse(c,side*9.2,-3,1,1.25,'#ffffff');
    }
  }
  c.restore();
}
/** mothWing：构建月蛾站长绒绒的双层舒展蛾翼轮廓。 */
function mothWing(c){
  c.moveTo(0,0);c.bezierCurveTo(15,-38,39,-35,28,-13);c.bezierCurveTo(23,-2,13,3,2,2);
  c.bezierCurveTo(24,7,24,26,12,25);c.bezierCurveTo(5,24,0,13,0,0);
}
/** moth：以暖杏雪白双翼与珊瑚绯红站长礼服绘制绒绒。 */
function moth(c, pose) {
  const wing = pose.reduced ? 0 : Math.sin(pose.time * 1.8) * .035;
  for (const side of [-1, 1]) {
    c.save(); c.scale(side, 1); c.translate(10, -49); c.rotate(wing + (pose.open ? -.04 : 0)-pose.salute*.07);c.scale(1+pose.salute*.055,1+pose.salute*.035);
    const membrane=pose.painted?material(c,0,16,29,-27,[[0,side<0?'#ffd8be':'#ffe4cc'],[.45,side<0?'#fff3e0':'#fff7ea'],[1,'#fffdf6']]):side < 0 ? '#ffe8cf' : '#fff4e2';
    path(c,mothWing,membrane,pose.painted?'#d49478':'#c8886e',1.1);
    if(pose.painted){
      path(c,p=>{p.moveTo(6,-19);p.bezierCurveTo(15,-35,33,-34,29,-21);},null,pose.theatre?'#ffe8a6cc':'#ffd86bb8',1.2);
      path(c,p=>{p.moveTo(8,-15);p.bezierCurveTo(17,-31,31,-31,31,-21);},null,'#ffffffba',.8);
      path(c,p=>{p.moveTo(6,7);p.quadraticCurveTo(21,14,15,22);},null,'#ffd86b99',.8);
      path(c,p=>{p.moveTo(4,-3);p.quadraticCurveTo(15,-15,28,-16);},null,'#ff7a9240',2.2);
    }
    line(c, [[3, -1], [24, -23], [11, -9], [29, -15]], pose.painted?'#d48c7499':'#cc866e', .9);
    line(c, [[3, 4], [13, 18], [12, 7]], pose.painted?'#d48c7488':'#cc866e', .9);
    line(c, [[19, -22], [22, -16], [26, -18]], pose.painted?'#ffd86bb0':'#ffd86b', 1.5);
    for (const [x, y] of [[18,-12],[12,14]]) ellipse(c, x, y, 2.4, 1.6, pose.painted?'#ff5c7cb0':'#ff6b88', -.3);
    c.restore();
  }
  line(c, [[-7,-12],[-8,-2],[-13,-1]], '#fff0da', 3.3);
  line(c, [[7,-12],[8,-2],[13,-1]], '#fff0da', 3.3);
  const coat=pose.painted?material(c,-17,-30,16,-23,[[0,pose.theatre?'#ff5c7c':'#ff6680'],[.45,'#f02e56'],[.82,pose.theatre?'#d81e48':'#c81a40'],[1,'#9e1434']]):'#e62e56';
  path(c, p => { p.moveTo(-11,-49); p.quadraticCurveTo(0,-55,11,-49); p.quadraticCurveTo(19,-31,14,-10); p.quadraticCurveTo(0,-4,-14,-10); p.quadraticCurveTo(-18,-31,-11,-49); }, coat, pose.painted?'#8c1230':'#8c1230', 1.1);
  if(pose.painted){
    path(c,p=>{p.moveTo(11,-45);p.quadraticCurveTo(16,-28,12.5,-13);},null,'#ffe8a699',1.15);
    if(pose.theatre){
      path(c,p=>{p.moveTo(-9,-44);p.quadraticCurveTo(-4,-40,0,-42);p.quadraticCurveTo(6,-41,10,-44);},null,'#fff8e8d9',1);
      path(c,p=>{p.moveTo(-16,-19);p.quadraticCurveTo(-12,-13,-11,-10);},null,'#ffd86bb8',1.4);
      path(c,p=>{p.moveTo(14,-30);p.quadraticCurveTo(17,-23,15,-17);},null,'#ffd86bc4',1.4);
      ellipse(c,0,-43,1.7,1.3,'#ffd86b',0,'#9e6e2b');
    }
  }
  for (const y of [-38, -27, -17]) path(c, p => { p.moveTo(-12,y); p.quadraticCurveTo(0,y+4,12,y); }, null, pose.painted?'#ffd86bc4':'#ffd86b', 2);
  line(c, [[-9,-43],[-11,-15]], '#ffe6b8', .7);
  for (const y of [-39,-33,-27,-21]) line(c, [[-11,y],[-9,y+1]], '#fffaf0', .7);
  c.save(); c.translate(0, (pose.open ? -1 : 0)-pose.salute*.8); c.translate(0,-65); c.rotate(pose.gazeX * .045+pose.salute*.035); c.translate(0,65);
  for (const side of [-1,1]) {
    const antennaTop=-88-pose.salute*3;
    path(c, p => { p.moveTo(side*7,-79); p.quadraticCurveTo(side*7,-85,side*13,antennaTop); }, null, '#ffd86b', 1.3);
    ellipse(c,side*13,antennaTop,2,2,'#fff6dc');
  }
  let face='#fff0d8';
  if(pose.painted){face=c.createRadialGradient(5,-73,2,1,-65,23);face.addColorStop(0,'#fffaf0');face.addColorStop(.58,'#ffe8cb');face.addColorStop(1,'#e6be9e');}
  ellipse(c,0,-65,16.3,19,face,0,pose.painted?'#c48e76':'#c48e76');
  if(pose.painted){
    if(pose.theatre){
      ellipse(c,-12.4,-62,3.5,2,'#ff8ca26b');
      ellipse(c,12.4,-62,3.5,2,'#ff8ca26b');
    }
    path(c,p=>{p.moveTo(9,-79);p.quadraticCurveTo(16,-72,14.5,-61);},null,'#ffffffba',.85);
    path(c,p=>{p.moveTo(-12,-75);p.quadraticCurveTo(-17,-65,-11,-55);},null,'#ffd0b866',.9);
  }
  const fur=pose.painted?material(c,-8,-87,9,-75,[[0,'#ffffff'],[.5,'#fff7e8'],[1,'#f2dcc0']]):'#fffaf0';
  path(c,p=>{p.moveTo(-13,-76);p.bezierCurveTo(-17,-84,-8,-88,-5,-81);p.bezierCurveTo(-3,-90,5,-90,6,-82);p.bezierCurveTo(13,-88,18,-82,13,-76);},fur,'#cfa288',.9);
  for (const side of [-1,1]) {
    ellipse(c,side*7.5,-65,6.6,7.3,null,0,'#c98c58');
    if(pose.smile)path(c,p=>{p.moveTo(side*7.5-2.5,-64.5);p.quadraticCurveTo(side*7.5,-68,side*7.5+2.5,-64.5);},null,'#5c3024',1.4);
    else if(pose.blink) line(c,[[side*7.5-2,-65],[side*7.5+2,-65]],'#5c3024',1.4);
    else { ellipse(c,side*7.5+pose.gazeX*1.25,-65+pose.gazeY,2.2,3,'#422018'); ellipse(c,side*7.5+pose.gazeX*1.25+.6,-66.1+pose.gazeY,.75,.8,'#fffaf0'); }
    ellipse(c,side*12.5,-56,3,1.3,'#ff8ca088');
  }
  line(c,[[-1,-65],[1,-65]],'#c98c58',1); line(c,[[-14,-66],[-16,-67]],'#c98c58',1);line(c,[[14,-66],[16,-67]],'#c98c58',1);
  path(c,p=>{p.moveTo(-4,-54);p.quadraticCurveTo(0,pose.smile?-47.5:pose.talking?-48:-50.5,5,-54);},null,'#8c3b4a',1.05);
  c.restore();
  const propSway=pose.prop==='theatre-ticket'?0:pose.reduced?0:Math.sin(pose.time*1.45)*.8;
  const propX=pose.propX+propSway;
  const handY = -28 - pose.lift;
  for (const side of [-1,1]) {
    const arm=[[side*12,-43],[side*17+propX*.55,handY+4],[side*10+propX,handY]];
    line(c,arm,pose.painted?'#e6385e':'#f0486c',3.1);
    if(pose.painted)line(c,arm,'#ffd86bc4',1.1);
  }
  if(pose.prop==='theatre-ticket')tickets(c,pose);else lantern(c,pose);
  if(!pose.theatre)for(const side of [-1,1])ellipse(c,side*11+propX,handY,2.6,3.2,'#fff2dc');
}

/** wateringCan：绘制倒流温室黄铜蓝釉浇花壶（基础款）。 */
function wateringCan(c, pose) {
  c.save(); c.translate(0,-27-pose.lift); c.rotate(pose.open ? -.12 : 0);
  path(c,p=>{p.moveTo(9,-7);p.bezierCurveTo(23,-16,26,5,11,4);},null,'#ffd86b',2.5);
  path(c,p=>{p.moveTo(-9,-1);p.lineTo(-20,-10);p.lineTo(-24,-9);p.lineTo(-12,8);},'#78b8ff','#182e70',.9);
  box(c,-11,-10,23,22,4,'#78b8ff','#ffd86b',1);
  path(c,p=>{p.moveTo(-8,-10);p.quadraticCurveTo(0,-15,8,-10);},'#1b347c','#bde0ff',.8);
  ellipse(c,-23,-10,3.2,1.4,'#ffd86b',.6);
  star(c,1,1,4,'#fff8e0'); line(c,[[-7,8],[7,8]],'#1b347c',.8);
  if(pose.open)for(let i=0;i<3;i++) {
    const offset=pose.reduced?i*4:((pose.time*9+i*4)%13);
    ellipse(c,-26-offset*.25,-6+offset,1,1.7,'#bde0ffba');
  }
  c.restore();
}
/** pocketWatch：绘制归先生手中的黄铜怀表（基础款）。 */
function pocketWatch(c, pose) {
  c.save();c.translate(0,-26-pose.lift);
  path(c,p=>{p.moveTo(4,-19);p.bezierCurveTo(20,-23,20,-7,11,-6);},null,'#ffd86b',1.2);
  box(c,-3,-17,6,5,1,'#ffd86b');ellipse(c,0,-15,3.8,3.3,null,0,'#d49f4c');
  ellipse(c,0,0,13,13,'#1a3074',0,'#ffd86b');ellipse(c,0,0,10.3,10.3,'#fff8e8');
  for(let i=0;i<12;i++) {const a=i*TAU/12;line(c,[[Math.sin(a)*8,-Math.cos(a)*8],[Math.sin(a)*(i%3?8.8:9.3),-Math.cos(a)*(i%3?8.8:9.3)]],'#243e88',.65);}
  const tick=pose.reduced?0:Math.sin(pose.time*1.2)*.11;
  line(c,[[0,-6],[0,0],[-4+tick,3]],'#c81e45',1.1);ellipse(c,0,0,1.15,1.15,'#1a3074');
  path(c,p=>{p.moveTo(-6,-7);p.quadraticCurveTo(-9,-2,-7,3);},null,'#ffffffb8',1.1);
  c.restore();
}

/** finishedCoastWatch：绘制钟摆海岸精绘版鎏金皇家蓝怀表，保持表盘半径不变量。 */
function finishedCoastWatch(c,pose) {
  c.save();c.translate(0,-26-pose.lift);
  path(c,p=>{p.moveTo(3,-18);p.bezierCurveTo(20,-24,22,-8,12,-6);},null,'#182e70',2);
  path(c,p=>{p.moveTo(3,-18);p.bezierCurveTo(20,-24,22,-8,12,-6);},null,'#ffd86b',.9);
  const brass=material(c,-13,-14,13,14,[[0,'#fff0b8'],[.24,'#c89242'],[.5,'#ffe294'],[.78,'#a87430'],[1,'#243e84']]);
  box(c,-3,-18,6,5,1.2,brass,'#1a3070',.7);
  ellipse(c,0,-16,4,3.4,null,0,'#ffe294');
  ellipse(c,0,0,13.4,14,brass,0,'#162a66');
  ellipse(c,0,0,10.8,11.4,'#fff9eb',0,'#c9944c');
  ellipse(c,0,0,9.5,10.2,material(c,-8,-10,9,10,[[0,'#fffdf5'],[.6,'#f6e8cc'],[1,'#9ecfff']]));
  for(let i=0;i<12;i++){
    const a=i*TAU/12,r=i%3?8.5:8;
    line(c,[[Math.sin(a)*r,-Math.cos(a)*r],[Math.sin(a)*9.4,-Math.cos(a)*9.6]],'#1d357a',i%3?.55:.8);
  }
  const turn=pose.reduced?0:pose.time*.16;
  line(c,[[Math.sin(turn)*6.5,-Math.cos(turn)*7.3],[0,0],[4.8,2.8]],'#c81e45',1.05);
  ellipse(c,0,0,1.4,1.4,'#c89242');ellipse(c,-.35,-.4,.5,.5,'#fffdf2');
  path(c,p=>{p.moveTo(-6,-7);p.quadraticCurveTo(-9,-3,-7,2);},null,'#ffffffba',1);
  path(c,p=>{p.moveTo(9,2);p.quadraticCurveTo(8,8,3,10);},null,'#1d357a4d',.8);
  c.restore();
}

/** greenhouseCanPose：计算倒流温室浇花壶旋转中心与双手精确握持坐标。 */
function greenhouseCanPose(pose){
  const angle=pose.open?-.14:0,co=Math.cos(angle),si=Math.sin(angle),y=-27-pose.lift;
  const point=(x,yy)=>({x:-1+x*co-yy*si,y:y+x*si+yy*co});
  return {x:-1,y,angle,hands:[point(-12,0),point(12,-1)]};
}
/** finishedWateringCan：绘制精绘版鎏金边晴空蓝珐琅浇花壶。 */
function finishedWateringCan(c,pose,can){
  c.save();c.translate(can.x,can.y);c.rotate(can.angle);
  const brass=material(c,-16,-14,17,11,[[0,'#fff0be'],[.32,'#c89648'],[.64,'#ffe59e'],[1,'#9e6e2e']]);
  path(c,p=>{p.moveTo(10,-8);p.bezierCurveTo(24,-17,27,4,11,5);},null,'#162a66',4.2);
  path(c,p=>{p.moveTo(10,-8);p.bezierCurveTo(24,-17,27,4,11,5);},null,'#ffd86b',2.3);
  path(c,p=>{p.moveTo(13,-9);p.quadraticCurveTo(22,-12,22,-4);},null,'#fff8e099',.8);
  path(c,p=>{p.moveTo(-10,-1);p.lineTo(-21,-11);p.lineTo(-25,-10);p.lineTo(-12,8);p.closePath();},material(c,-23,-10,-12,5,[[0,'#c6e4ff'],[.35,'#78b8ff'],[1,'#264c9e']]),'#162a66',.85);
  line(c,[[-22,-9],[-12,1]],'#fff8e0ad',.8);
  box(c,-11,-10,23,22,4,material(c,-11,-8,13,11,[[0,'#8cc4ff'],[.27,'#cce8ff'],[.55,'#78b8ff'],[1,'#284ea2']]),'#162a66',1);
  path(c,p=>{p.moveTo(-9,-8);p.quadraticCurveTo(-10,1,-8,8);},null,'#ffffffa8',1.1);
  path(c,p=>{p.moveTo(9,-7);p.lineTo(9,7);p.quadraticCurveTo(7,10,4,10);},null,'#162a6680',1.15);
  ellipse(c,.5,-10,10.6,2.8,brass,0,'#1b357a');
  ellipse(c,.5,-10.1,7.8,1.65,'#1b357a');
  path(c,p=>{p.moveTo(-6,-10.5);p.quadraticCurveTo(0,-12,6,-10.5);},null,'#cce8ff',.6);
  path(c,p=>{p.moveTo(-9,10);p.quadraticCurveTo(1,12,10,9.7);},null,brass,1.4);
  ellipse(c,-23.5,-10.5,3.9,1.8,brass,.64,'#1b357a');
  for(const [x,y]of[[-24.2,-11.2],[-22.7,-10.4],[-24,-9.8]])ellipse(c,x,y,.45,.45,'#1b357a');
  path(c,p=>{p.moveTo(-1,5);p.quadraticCurveTo(-6,-1,3,-5);p.quadraticCurveTo(7,2,-1,5);},'#ffe69c','#d49e48',.7);
  path(c,p=>{p.moveTo(-1,6);p.quadraticCurveTo(0,2,3,-3);},null,'#9e6e2e',.8);
  line(c,[[7,5],[8,6]],'#fff6dc',.8);line(c,[[-5,8],[-3,8.4]],'#1b357a',.7);
  if(pose.open)for(let i=0;i<3;i++){
    const offset=pose.reduced?i*4:((pose.time*9+i*4)%13),x=-26-offset*.25,y=-6+offset;
    path(c,p=>{p.moveTo(x,y-2);p.quadraticCurveTo(x+1.6,y+.2,x,y+1.6);p.quadraticCurveTo(x-1.6,y+.2,x,y-2);},'#bfe0ffba');
    ellipse(c,x-.25,y+.2,.35,.65,'#ffffffba');
  }
  c.restore();
}
/** greenhouseKeeper：以雪白象牙风衣、绯红翻领与银白短发绘制温室与海岸守钟人归先生。 */
function greenhouseKeeper(c,pose){
  const cloth=material(c,-23,-44,24,-13,[[0,'#fffdf8'],[.32,'#f9edd8'],[.68,'#ecd7b6'],[1,'#d6b88e']]);
  for(const side of [-1,1]){
    line(c,[[side*7,-13],[side*8,-4]],'#fff2dc',3.4);
    path(c,p=>{p.moveTo(side*5,-5);p.lineTo(side*9,-6);p.quadraticCurveTo(side*11,-3,side*15,-3);p.lineTo(side*16,-.7);p.quadraticCurveTo(side*10,1,side*5,-.4);p.closePath();},material(c,0,-6,0,1,[[0,'#c81e45'],[.5,'#981434'],[1,'#6e0e26']]),'#4c0a1c',.65);
    line(c,[[side*6,.2],[side*15,.2]],'#ffd86b',.7);
  }
  path(c,p=>{p.moveTo(-16,-49);p.quadraticCurveTo(-3,-58,16,-49);p.bezierCurveTo(18,-37,19,-18,25,-8);p.quadraticCurveTo(13,-3,1,-6);p.quadraticCurveTo(-13,-2,-25,-8);p.bezierCurveTo(-20,-21,-19,-39,-16,-49);p.closePath();},cloth,'#9e7b52',1.1);
  path(c,p=>{p.moveTo(-15,-44);p.quadraticCurveTo(-11,-28,-17,-8);p.lineTo(-23,-9);p.quadraticCurveTo(-19,-23,-15,-44);},'#c8a47838');
  path(c,p=>{p.moveTo(9,-42);p.quadraticCurveTo(11,-22,18,-7);p.quadraticCurveTo(13,-6,9,-7);p.quadraticCurveTo(4,-29,9,-42);},'#ffffff66');
  path(c,p=>{p.moveTo(-13,-42);p.quadraticCurveTo(-12,-27,-14,-15);},null,'#ffd86b90',.85);
  path(c,p=>{p.moveTo(15,-42);p.quadraticCurveTo(17,-20,22,-10);},null,'#ffffff88',.85);
  path(c,p=>{p.moveTo(-22,-9);p.quadraticCurveTo(-11,-5,0,-7);p.quadraticCurveTo(13,-4.6,22,-8.8);},null,'#ffd86bb0',.85);
  path(c,p=>{p.moveTo(-15,-49);p.lineTo(-5,-37);p.lineTo(0,-44);p.lineTo(7,-36);p.lineTo(17,-49);},material(c,-15,-49,17,-36,[[0,'#ff5c7c'],[.48,'#ff2e55'],[1,'#c8183c']]),'#8c122e',.8);
  line(c,[[-13,-48],[-5,-39],[-1,-44]],'#ffd86bc4',.75);line(c,[[2,-44],[7,-38],[14,-47]],'#ffd86bc4',.7);
  path(c,p=>{p.moveTo(-2,-37);p.quadraticCurveTo(-1,-21,-2,-8);},null,'#c8a274',2.3);
  line(c,[[-1.3,-36],[-1.3,-9]],'#fffdf6b8',.7);
  for(const y of [-31,-23,-15]){ellipse(c,2,y,1.5,1.6,'#b88238');ellipse(c,2,y-.25,1.2,1.15,'#ffd86b');ellipse(c,1.7,y-.7,.45,.4,'#fffdf2');}
  path(c,p=>{p.moveTo(-19,-18);p.lineTo(-11,-17);p.lineTo(-12,-10);p.quadraticCurveTo(-16,-9,-19,-12);p.closePath();},'#e6cfa888','#b88e6299',.7);
  line(c,[[-18,-16],[-13,-15.5]],'#ffd86bb0',.65);

  c.save();c.translate(0,pose.open?-1:0);c.translate(0,-66);c.rotate(pose.gazeX*.045);c.translate(0,66);
  path(c,p=>{p.moveTo(-18,-51);p.bezierCurveTo(-25,-70,-18,-89,0,-90);p.bezierCurveTo(20,-90,25,-73,18,-51);},material(c,-21,-78,21,-58,[[0,'#1d3680'],[.5,'#2c4da4'],[1,'#162a68']]),'#0e1e4c',1);
  path(c,p=>{p.moveTo(-18,-53);p.quadraticCurveTo(-22,-72,-14,-81);},null,'#9ec8ff80',.95);
  const bone=c.createRadialGradient(7,-73,3,0,-64,26);bone.addColorStop(0,'#fff7ec');bone.addColorStop(.48,'#f8dec6');bone.addColorStop(.82,'#e8bfa2');bone.addColorStop(1,'#c8967c');
  path(c,p=>{p.moveTo(-14,-78);p.bezierCurveTo(-19,-66,-16,-53,-9,-49);p.quadraticCurveTo(-4,-46,1,-47);p.quadraticCurveTo(12,-46,16,-58);p.quadraticCurveTo(19,-70,14,-79);p.closePath();},bone,'#b6856c',.85);
  path(c,p=>{p.moveTo(12,-76);p.quadraticCurveTo(17,-67,13,-57);},null,'#ffffffad',.9);
  path(c,p=>{p.moveTo(-14,-71);p.quadraticCurveTo(-16,-63,-11,-57);},null,'#d4988052',1.1);
  const hair=material(c,-13,-85,15,-66,[[0,'#ffffff'],[.38,'#f0f5ff'],[.72,'#d4e0f8'],[1,'#a8bce4']]);
  path(c,p=>{p.moveTo(-18,-65);p.quadraticCurveTo(-19,-77,-13,-84);p.quadraticCurveTo(-8,-89,-3,-85);p.quadraticCurveTo(3,-91,8,-86);p.quadraticCurveTo(17,-86,19,-75);p.lineTo(18,-65);p.quadraticCurveTo(13,-68,11,-76);p.quadraticCurveTo(8,-72,5,-77);p.quadraticCurveTo(1,-76,-4,-81);p.quadraticCurveTo(-7,-75,-11,-77);p.quadraticCurveTo(-12,-68,-18,-65);p.closePath();},hair,'#7e94c4',.8);
  for(const [x,y,x2,y2,x3,y3]of[[-15,-78,-13,-85,-7,-84],[-3,-84,2,-88,7,-84],[9,-83,15,-81,16,-75],[-15,-73,-15,-69,-17,-67]])path(c,p=>{p.moveTo(x,y);p.quadraticCurveTo(x2,y2,x3,y3);},null,'#ffffffad',.8);
  for(const side of [-1,1]){
    const x=side*7.8;
    ellipse(c,x,-65,5.5,6.3,material(c,x-3,-70,x+4,-59,[[0,'#1c2d64'],[.6,'#2c4284'],[1,'#6e4d48']]),side*.16,'#c4987e');
    if(pose.blink)path(c,p=>{p.moveTo(x-2.7,-64.6);p.quadraticCurveTo(x,-63.5,x+2.7,-64.6);},null,'#ffe5a8',1.25);
    else{
      const irisX=x+pose.gazeX*1.3,irisY=-65+pose.gazeY;
      ellipse(c,irisX,irisY,1.85,2.7,'#ffd878');ellipse(c,irisX+.45,irisY-1,.6,.85,'#fffdf2');
    }
    const brow=pose.open?-1.1:pose.talking?-.5:0;
    path(c,p=>{p.moveTo(x-3.6,-73+brow);p.quadraticCurveTo(x,-75+brow,x+3.4,-72.7+brow);},null,'#eef3ff',1.7);
    ellipse(c,side*12,-55.5,3,1.1,'#ff94a466');
  }
  const rim=material(c,1,-73,16,-56,[[0,'#fff2be'],[.32,'#c89648'],[.58,'#ffe69c'],[1,'#a87632']]);
  ellipse(c,8,-65,8.2,8.6,null,0,'#1b347c');c.lineWidth=1.3;ellipse(c,8,-65,7.8,8.2,null,0,rim);
  path(c,p=>{p.moveTo(4,-71);p.quadraticCurveTo(2,-68,2.5,-65);},null,'#ffffff88',.9);
  path(c,p=>{p.moveTo(14,-58);p.bezierCurveTo(18,-50,15,-44,20,-39);},null,'#1b347c',1.7);
  path(c,p=>{p.moveTo(14,-58);p.bezierCurveTo(18,-50,15,-44,20,-39);},null,'#ffd86b',.85);
  path(c,p=>{p.moveTo(-1,-59);p.lineTo(-3,-54);p.quadraticCurveTo(0,-53,3,-54);},null,'#b6846c',.85);
  path(c,p=>{p.moveTo(-8,-50);p.quadraticCurveTo(0,pose.talking?-44.5:pose.open?-45.5:-47,9,-50);},null,'#8c4a48',1);
  for(const x of [-4,1,6])line(c,[[x,-48],[x,-45]],'#d4a88e',.7);
  path(c,p=>{p.moveTo(-10,-44);p.quadraticCurveTo(0,-40,10,-44);p.quadraticCurveTo(9,-36,5,-32);p.lineTo(0,-36);p.lineTo(-4,-32);p.quadraticCurveTo(-8,-38,-10,-44);},material(c,-9,-43,9,-33,[[0,'#ffffff'],[.45,'#ffe8c2'],[1,'#ffd08e']]),'#c89b62',.7);
  line(c,[[-5,-41],[-3,-36]],'#ffffffad',.75);line(c,[[4,-41],[3,-36]],'#ffd86bad',.75);
  c.restore();

  const can=pose.coast?{hands:[{x:-11,y:-26-pose.lift},{x:11,y:-26-pose.lift}]}:greenhouseCanPose(pose);
  for(const [index,side]of[-1,1].entries()){
    const hand=can.hands[index],elbowX=side*21,elbowY=hand.y+5;
    path(c,p=>{p.moveTo(side*16,-43);p.quadraticCurveTo(elbowX,elbowY,hand.x,hand.y);},null,'#9e7b52',7.4);
    path(c,p=>{p.moveTo(side*16,-43);p.quadraticCurveTo(elbowX,elbowY,hand.x,hand.y);},null,side<0?'#f4e2c6':'#fffaf0',5.4);
    path(c,p=>{p.moveTo(side*16-1,-43);p.quadraticCurveTo(elbowX-1,elbowY-2,hand.x-1,hand.y-1);},null,'#ffffffad',.8);
  }
  if(pose.coast)finishedCoastWatch(c,pose);else finishedWateringCan(c,pose,can);
  for(const hand of can.hands){
    ellipse(c,hand.x,hand.y,3.1,3.5,material(c,hand.x-3,hand.y-3,hand.x+3,hand.y+3,[[0,'#fff6ea'],[.5,'#f4d4ba'],[1,'#d4a688']]),-.1,'#b6856c');
    line(c,[[hand.x-.6,hand.y+.5],[hand.x-.5,hand.y+2]],'#c8967c',.6);
  }
}
/** keeper：绘制黎明邮局及通用场景中的高对比象牙白与绯红领归先生。 */
function keeper(c,pose) {
  if(pose.greenhouse||pose.coast){greenhouseKeeper(c,pose);return;}
  line(c,[[-7,-12],[-8,-2],[-14,-1]],'#fff0d8',3.3);line(c,[[7,-12],[8,-2],[14,-1]],'#fff0d8',3.3);
  path(c,p=>{p.moveTo(-16,-49);p.quadraticCurveTo(0,-60,16,-49);p.lineTo(25,-8);p.quadraticCurveTo(0,-1,-25,-8);p.closePath();},'#fffaf0','#9e7b52',1.1);
  path(c,p=>{p.moveTo(-15,-49);p.lineTo(-5,-37);p.lineTo(0,-44);p.lineTo(7,-36);p.lineTo(17,-49);},'#ff3860','#ffd86b',.8);
  line(c,[[-2,-37],[-2,-8]],'#d4b082',1);line(c,[[-19,-16],[-18,-10],[-11,-9]],'#c8a274',.7);
  for(const y of [-31,-23,-15])ellipse(c,2,y,1.35,1.4,'#ffd86b');
  c.save();c.translate(0,pose.open?-1:0);c.translate(0,-66);c.rotate(pose.gazeX*.04);c.translate(0,66);
  path(c,p=>{p.moveTo(-18,-51);p.bezierCurveTo(-25,-71,-16,-89,0,-89);p.bezierCurveTo(19,-90,26,-73,18,-51);},'#1d3680','#0e1e4c',1);
  path(c,p=>{p.moveTo(-14,-78);p.bezierCurveTo(-20,-62,-14,-49,-6,-47);p.lineTo(7,-47);p.bezierCurveTo(17,-51,20,-63,14,-79);p.closePath();},'#fae0ca','#b6856c',.95);
  path(c,p=>{p.moveTo(-17,-67);p.lineTo(-17,-78);p.lineTo(-10,-87);p.lineTo(-3,-84);p.lineTo(2,-88);p.lineTo(12,-85);p.lineTo(18,-76);p.lineTo(18,-66);p.lineTo(10,-77);p.lineTo(6,-75);p.lineTo(-3,-79);p.lineTo(-8,-74);p.lineTo(-11,-77);p.closePath();},'#f0f5ff','#8da2cf',.9);
  for(const side of [-1,1]) {
    ellipse(c,side*7.8,-65,5.5,6.2,'#1e3068',side*.16);
    if(pose.blink)line(c,[[side*7.8-2.6,-64],[side*7.8+2.6,-64]],'#ffe4a4',1.3);
    else ellipse(c,side*7.8+pose.gazeX*1.3,-65+pose.gazeY,1.9,2.8,'#ffd878');
  }
  ellipse(c,8,-65,8.2,8.6,null,0,'#ffd86b');
  path(c,p=>{p.moveTo(14,-58);p.bezierCurveTo(18,-49,15,-44,20,-39);},null,'#ffd86b',.9);
  path(c,p=>{p.moveTo(-1,-59);p.lineTo(-3,-54);p.lineTo(3,-54);},null,'#b6846c',.9);
  path(c,p=>{p.moveTo(-8,-50);p.quadraticCurveTo(0,-46,9,-50);},null,'#8c4a48',1);
  for(const x of [-4,1,6])line(c,[[x,-48],[x,-44]],'#d4a88e',.7);
  path(c,p=>{p.moveTo(-10,-44);p.quadraticCurveTo(0,-39,10,-44);p.lineTo(5,-32);p.lineTo(0,-36);p.lineTo(-4,-32);p.closePath();},'#ffe8c2','#c89b62',.75);
  c.restore();
  const handY=-26-pose.lift;
  for(const side of [-1,1])line(c,[[side*17,-43],[side*21,handY+4],[side*12,handY]],'#f7ead4',5.5);
  if(pose.prop==='greenhouse-can')wateringCan(c,pose);
  else if(pose.prop==='post-letter') {
    const a=clamp(pose.postOpen||0,0,1);
    c.save();c.translate(0,-27-pose.lift);c.rotate(a*pose.gazeX*.08);
    ellipse(c,0,4,17,11,'#09143870');
    envelope(c,0,0,30,20,'#ff2e55',a*.72);
    line(c,[[-12,-6],[10,-6]],'#ffffffc4',.8);
    for(const y of [-3,0,3])line(c,[[-11,y],[11,y]],'#c89b6e66',.5);
    if(a>0){ellipse(c,0,-1,3.1,3.1,'#ff2e55');star(c,0,-1,2,'#ffd86b');}
    if(a>.25)star(c,1,-13,2.2,'#ffd86b');
    for(const side of [-1,1])ellipse(c,side*14,1,3.2,3.1,'#fae0ca',side*.14);
    c.restore();
  } else pocketWatch(c,pose);
  for(const side of [-1,1])ellipse(c,side*12,handY,3.2,3.5,'#fae0ca');
}

/** book：绘制蓝页背脊上方悬浮的绯红烫金藏书。 */
function book(c,x,y,turn=0) {
  c.save();c.translate(x,y);
  path(c,p=>{p.moveTo(-17,-5);p.lineTo(-2,-2);p.lineTo(15,-7);p.lineTo(17,6);p.lineTo(0,12);p.lineTo(-17,7);p.closePath();},'#d8224a','#ffd86b',1);
  path(c,p=>{p.moveTo(-16,-8);p.lineTo(-1,-5);p.lineTo(14,-10);p.lineTo(16,3);p.lineTo(0,9);p.lineTo(-16,4);p.closePath();},material(c,-15,-10,17,9,[[0,'#ffffff'],[.54,'#fff6e4'],[1,'#f2dcc2']]),'#c89e74',.8);
  line(c,[[-1,-5],[0,9]],'#c8886e',.8);line(c,[[-15,5],[0,10],[16,4]],'#ffd86b',1);
  for(const yy of [-2,1,4]) {line(c,[[-12,yy],[-5,yy+1]],'#c89e74',.6);line(c,[[4,yy-1],[12,yy-4]],'#c89e74',.6);}
  if(turn>0)path(c,p=>{p.moveTo(0,8);p.lineTo(-1,-5);p.quadraticCurveTo(4-turn*9,-17-turn*2,12-turn*6,-13);p.lineTo(13-turn*7,0);p.closePath();},'#fffdf8','#d4a678',.7);
  c.restore();
}
/** whale：以晴空宝蓝、珍珠暖白腹甲与绯红烫金典籍绘制书库管理员蓝页。 */
function whale(c,pose) {
  const bob=pose.reduced?0:Math.sin(pose.time*1.5)*1.1;
  const library=pose.library===true;
  for(const [i,w]of[29,20].entries())path(c,p=>{p.moveTo(-w,1+i*3);p.quadraticCurveTo(0,7+i*2,w,1+i*3);},null,i?'#9ecfff55':'#ffd86b78',.9);
  c.save();c.translate(0,bob);
  path(c,p=>{p.moveTo(-30,-48);p.bezierCurveTo(-14,-65,11,-64,24,-48);p.quadraticCurveTo(30,-39,33,-42);p.quadraticCurveTo(41,-44,43,-57);p.quadraticCurveTo(47,-38,36,-32);p.quadraticCurveTo(42,-31,45,-37);p.quadraticCurveTo(43,-23,32,-26);p.quadraticCurveTo(26,-27,21,-31);p.bezierCurveTo(6,-14,-19,-19,-31,-32);p.quadraticCurveTo(-38,-40,-30,-48);},library?material(c,-31,-63,43,-20,[[0,'#eaf6ff'],[.32,'#9ed0ff'],[.67,'#4a86dc'],[1,'#224c9e']]):'#78b0f0','#1b3c88',1.05);
  path(c,p=>{p.moveTo(-32,-35);p.bezierCurveTo(-15,-24,5,-23,22,-33);p.bezierCurveTo(7,-17,-18,-20,-29,-30);p.closePath();},library?material(c,-5,-40,12,-15,[[0,'#fffdf8'],[.58,'#eef6ff'],[1,'#a8d2ff']]):'#fffaf0');
  path(c,p=>{p.moveTo(-7,-26);p.quadraticCurveTo(-10,-12,2,-10);p.quadraticCurveTo(-1,-20,4,-25);},library?material(c,-7,-28,4,-9,[[0,'#cce6ff'],[1,'#4a84d8']]):'#78b0f0','#244c9c',.85);
  path(c,p=>{p.moveTo(-30,-45);p.quadraticCurveTo(-40,-44,-44,-37);p.quadraticCurveTo(-35,-37,-29,-40);},library?'#cce6ff':'#a8d4ff','#325fb4',.8);
  if(library){
    path(c,p=>{p.moveTo(-26,-53);p.bezierCurveTo(-12,-67,8,-65,22,-49);},null,'#ffffffcc',1.5);
    path(c,p=>{p.moveTo(-27,-37);p.quadraticCurveTo(-2,-17,19,-34);},null,'#ffd86bb0',1.35);
    line(c,[[31,-39],[37,-35],[41,-40]],'#fff6dc',1.15);
  }
  if(pose.blink)line(c,[[-25,-43],[-19,-43]],'#1a2c64',1.7);
  else{ellipse(c,-22+pose.gazeX*.9,-43+pose.gazeY,3,3.7,'#1a2c64');ellipse(c,-21+pose.gazeX*.9,-44.2+pose.gazeY,.95,1.1,'#fffaf0');}
  path(c,p=>{p.moveTo(-23,-33);p.quadraticCurveTo(-17,-29,-12,-34);},null,pose.library&&pose.seals===2?'#ffd86b':'#244c9c',pose.library&&pose.seals===2?1.5:1);
  ellipse(c,-27,-35,3,1.3,'#ff8ca488');
  line(c,[[-4,-43],[1,-40],[6,-46],[12,-44]],'#fff6dc',.8);line(c,[[2,-31],[8,-30]],'#ffd86b',.7);
  const lift=pose.open?10:pose.talking?3:0;
  const pageOpen=pose.open?(pose.reduced?.55:.5+Math.sin(pose.time*2)*.15):0;
  book(c,1,-65-lift,pageOpen);
  if(library&&pose.open)path(c,p=>{p.moveTo(-18,-82-lift);p.quadraticCurveTo(-4,-93-lift,13,-87-lift);},null,'#ffd86bc4',1);
  for(let i=0;i<(pose.open?2:1);i++) {
    const rise=pose.reduced?i*4:((pose.time*4+i*4)%10);
    ellipse(c,-22+i*3,-71-rise,1.7,2.1,null,0,'#cce6ffcc');
  }
  c.restore();
}

/** label：在挚友头顶绘制午夜蓝金边姓名与交谈胶囊提示。 */
function label(c,view) {
  const name=typeof view.name==='string'?view.name.slice(0,12):'';
  if(!name)return;
  const talkable=view.near&&view.form==='body';
  c.font=`${talkable?'10':'9'}px ${FONT}`;c.textAlign='center';c.textBaseline='alphabetic';
  if(talkable) {
    const text=view.talking?name+' · …':'交谈 · '+name;
    const width=Math.min(82,Math.max(48,c.measureText(text).width+14));
    box(c,-width/2,-116,width,17,7,'#0b1844f0','#ffd86b99',.75);
    c.fillStyle='#fff8e8';c.fillText(text,0,-104);
  } else {
    c.fillStyle='#fff6e0';c.fillText(name,0,-104);
  }
}

/** drawStoryNPC：根据章节奇遇状态绘制高对比绒绒、归先生或蓝页。 */
export function drawStoryNPC(c,view,time=0,reducedMotion=false) {
  if(!c||!view||!['moth','keeper','whale'].includes(view.motif))return;
  const x=finite(view.x),y=finite(view.y),t=reducedMotion?0:finite(time);
  const ticket=view.chapterIndex===0&&view.motif==='moth'&&view.prop==='station-lantern'&&view.stationTicket&&typeof view.stationTicket==='object'?view.stationTicket:null;
  const open=Boolean(view.near&&(view.form==='soul'||ticket?.phase==='returning')&&view.capOpen);
  const look=view.look||{x,y:y-58};
  const greeting=ticket?.greeting,progress=clamp(finite(ticket?.progress,1),0,1);
  const welcome=!!ticket&&greeting==='welcome'&&ticket.fresh===true;
  const salute=welcome&&!reducedMotion?Math.sin(progress*Math.PI):0;
  const notice=!!ticket&&greeting==='notice'&&ticket.fresh===true?progress*progress*(3-2*progress):0;
  const warm=!!ticket&&['held','returning','stowed'].includes(ticket.phase);
  const theatre=view.chapterIndex===2&&view.motif==='moth'&&view.prop==='theatre-ticket';
  const coast=view.chapterIndex===4&&view.prop==='coast-watch';
  const post=view.chapterIndex===5&&view.prop==='post-letter';
  const postOpen=post&&view.near?clamp(finite(view.capOpen),0,1):0;
  const coastOpen=coast&&view.near?clamp(finite(view.capOpen),0,1):0;
  const theatreLamps=theatre?clamp(finite(view.seals),0,2):0;
  const invite=theatre&&open?clamp(finite(view.capOpen),0,1):0;
  const pose={time:t,reduced:!!reducedMotion,prop:view.prop,open,talking:!!view.talking,salute,warm,propX:salute*21,
    greenhouse:view.chapterIndex===1&&view.prop==='greenhouse-can',
    coast,postOpen,
    painted:(view.lighting==='painted-station'&&view.chapterIndex===0)||theatre,
    library:view.chapterIndex===3&&view.motif==='whale'&&view.prop==='library-book',seals:clamp(finite(view.seals),0,2),
    theatre,theatreLamps,invite,
    smile:(welcome&&!reducedMotion&&progress>.24&&progress<.81)||(theatre&&theatreLamps===2),
    gazeX:clamp((finite(look.x,x)-x)/140,-1,1),gazeY:clamp((finite(look.y,y-65)-(y-65))/100-(invite*.45),-1.2,1.2),
    blink:!reducedMotion&&Math.sin(t*1.67+view.chapterIndex*.4)>.992,
    lift:(post?postOpen*11+(view.talking?3*(1-postOpen):0):coast?coastOpen*11+(view.talking?3*(1-coastOpen):0):(open?11:view.talking?3:0))+notice*2+salute*14+invite*2};
  c.save();c.translate(x,y);c.lineCap='round';c.lineJoin='round';c.lineWidth=1;
  ellipse(c,0,2,view.motif==='whale'?34:27,4,'#08123266');
  c.save();if(view.motif!=='whale'&&!reducedMotion)c.translate(0,-Math.sin(t*1.4)*.7);
  if(view.motif==='moth')moth(c,pose);else if(view.motif==='keeper')keeper(c,pose);else whale(c,pose);
  c.restore();label(c,view);c.restore();
}
