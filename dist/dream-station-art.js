// First-chapter art direction. Pure Canvas presentation: no input, RNG, saves,
// rewards, collision changes, timers, remote images, or second simulation loop.
import { DREAM_PHYSICS } from './dream-engine-base.js';
import { drawCapInterior } from './dream-cap-art.js';
import { getOutfitPalette, drawOutfitBack } from './dream-festival-art.js';
import { getTravelerMotion, getTravelerOpacity, drawTravelerBack, drawTravelerLegs, drawTravelerCoat } from './dream-traveler-art.js';
import { drawGroundShadow } from './dream-ground-shadow.js';
const TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/** 绘制多点连续折线。 */
function path(c,points,color,width=1){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.stroke();}
/** 绘制实心椭圆图元。 */
function oval(c,x,y,rx,ry,color){c.beginPath();c.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),0,0,TAU);c.fillStyle=color;c.fill();}
/** 绘制圆角矩形填充与可选单像素描边。 */
function box(c,x,y,w,h,r,fill,stroke=null){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke();}}
/** 创建线性渐变材质。 */
function gradient(c,x,y,x2,y2,stops){const g=c.createLinearGradient(x,y,x2,y2);for(const [p,color]of stops)g.addColorStop(p,color);return g;}
/** 绘制柔和径向光晕。 */
function glow(c,x,y,r,color){const g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'#eed4a000');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);}
/** 绘制三次贝塞尔平滑描边曲线。 */
function curve(c,p,color,width=1){c.beginPath();c.moveTo(p[0],p[1]);c.bezierCurveTo(...p.slice(2));c.strokeStyle=color;c.lineWidth=width;c.stroke();}
/** 绘制檐下星露垂叶装饰。 */
function leaf(c,x,y,s,angle,color){c.save();c.translate(x,y);c.rotate(angle);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-s,-s*.3,-s,-s*1.1,0,-s*1.8);c.bezierCurveTo(s,-s*1.1,s,-s*.3,0,0);c.fillStyle=color;c.fill();path(c,[[0,-1],[0,-s*1.4]],'#9ec8ff59',.7);c.restore();}
/** 绘制站台半圆拱窗图元。 */
function arch(c,x,y,w,h,fill,stroke){c.beginPath();c.moveTo(x-w/2,y);c.lineTo(x-w/2,y-h+w/2);c.arc(x,y-h+w/2,w/2,Math.PI,TAU);c.lineTo(x+w/2,y);c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke();}}
/** 按视差倍率循环遍历视口可见站台跨间并执行绘制回调。 */
function bays(view,spacing,parallax,paint){const scroll=view.cameraX*parallax,first=Math.floor((scroll-520)/spacing),last=Math.ceil((scroll+view.viewport.width+520)/spacing);for(let i=first;i<=last;i++)paint(i*spacing-scroll,i);}

const canopyCache=new WeakMap();
/** 绘制单跨站台皇家蓝玻璃雨棚与悬挂站钟。 */
function canopy(c,x){
    const roof=230;
    c.beginPath();c.moveTo(x-8,roof+102);c.quadraticCurveTo(x+260,roof-83,x+528,roof+102);c.lineTo(x+528,roof+126);c.quadraticCurveTo(x+260,roof-38,x-8,roof+126);c.closePath();
    c.fillStyle=gradient(c,0,roof+7,0,roof+125,[[0,'#4674d6'],[.45,'#264aa6'],[1,'#10225a']]);c.fill();
    curve(c,[x-8,roof+103,x+170,roof-19,x+350,roof-19,x+528,roof+103],'#9ec8ff88',3);
    curve(c,[x-8,roof+122,x+170,roof+10,x+350,roof+10,x+528,roof+122],'#0b184488',6);
    for(let k=1;k<12;k++){
      const u=k/12,xx=x+520*u,yy=roof+103-162*u*(1-u);
      path(c,[[xx-8,yy-3],[xx+2,yy+13]],'#bce0ff45',1.2);
    }
    box(c,x+8,roof+109,504,17,4,gradient(c,0,roof+109,0,roof+126,[[0,'#3b66c8'],[.3,'#24469c'],[1,'#142868']]),'#ffd86b59');
    for(let k=0;k<12;k++)oval(c,x+25+k*42,roof+117,1.6,1.6,'#ffd86b99');
    for(const xx of [x+20,x+500]){
      box(c,xx-8,roof+123,16,225,3,gradient(c,xx-8,0,xx+8,0,[[0,'#0e1f52'],[.45,'#2c52b0'],[.68,'#3a66c8'],[1,'#142868']]));
      box(c,xx-13,roof+123,26,12,3,'#2c52b0');box(c,xx-13,539,26,17,3,'#24469c');
      curve(c,[xx,roof+162,xx+36,roof+159,xx+42,roof+135,xx+49,roof+124],'#8ec8ff59',3);
    }
    for(let k=0;k<4;k++){
      const wx=x+94+k*109;
      arch(c,wx,544,73,162,'#0d1e5275','#4a7ae045');
      arch(c,wx,536,61,143,gradient(c,0,393,0,537,[[0,'#ffd86b42'],[.48,'#8ec8ff1a'],[1,'#10225800']]),'#8ec8ff59');
      path(c,[[wx,401],[wx,537]],'#2448a4',2);path(c,[[wx-28,454],[wx+28,454]],'#2e56b8',2);
      path(c,[[wx-20,412],[wx-8,399]],'#cce8ff52',2);box(c,wx-39,540,78,7,2,'#284ca866');
    }
    for(let k=0;k<9;k++){
      const xx=x+44+k*48,drop=12+(k%3)*9;
      curve(c,[xx,roof+123,xx-5,roof+130,xx+8,roof+123+drop,xx+2,roof+123+drop+10],'#4a7ae099',1.8);
      leaf(c,xx+1,roof+123+drop,5,-.6,'#8ec8ff99');leaf(c,xx+4,roof+123+drop+5,4,.7,'#ffd86b99');
    }
    const clockX=x+271,clockY=roof+96;
    path(c,[[clockX,roof+40],[clockX,clockY-23]],'#ffd86b88',2);
    oval(c,clockX,clockY+3,27,27,'#09143880');oval(c,clockX,clockY,25,25,'#ffd86b');oval(c,clockX,clockY,22,22,'#102258');oval(c,clockX-1,clockY-1,19,19,'#8ec8ff2e');
    for(let k=0;k<12;k++){const a=k*TAU/12;path(c,[[clockX+Math.sin(a)*15,clockY+Math.cos(a)*15],[clockX+Math.sin(a)*17.5,clockY+Math.cos(a)*17.5]],'#fffaf0b3',1);}
    path(c,[[clockX,clockY-12],[clockX,clockY],[clockX+9,clockY+4]],'#fffaf0d9',1.7);
}

/** 使用离屏画布缓存雨棚瓦片以降低重复绘制开销。 */
function cachedCanopy(c,x){
  const doc=c.canvas?.ownerDocument;
  if(!doc?.createElement){canopy(c,x);return;}
  let tile=canopyCache.get(c);
  if(!tile){
    tile=doc.createElement('canvas');tile.width=1104;tile.height=680;
    const tc=tile.getContext('2d');
    if(!tc){canopy(c,x);return;}
    tc.scale(2,2);tc.translate(16,-225);tc.lineCap='round';tc.lineJoin='round';canopy(tc,0);
    canopyCache.set(c,tile);
  }
  c.drawImage(tile,x-16,225,552,340);
}

/** 绘制第一章远景天空、铁路小镇剪影与视差雨棚背景层。 */
export function drawStationBackdrop(c,view,t=0,reduced=false){
  const {width,top,bottom}=view.viewport,time=reduced?0:t;
  c.save();c.beginPath();c.rect(0,top,width,bottom-top);c.clip();
  c.fillStyle=gradient(c,0,top,0,600,[[0,'#94c5ea'],[.45,'#d4e6fc'],[1,'#f6ddc5']]);c.fillRect(0,top,width,bottom-top);
  const moonX=width*.76-view.cameraX*.07;
  glow(c,moonX,125,210,'#a8d4ff24');
  oval(c,moonX,125,39,39,'#fff4d2');
  for(let i=0;i<6;i++){
    const x=i*281-view.cameraX*.09+Math.sin(time*.035+i)*7;
    oval(c,x,173+(i%2)*31,111,15,'#a8ccff14');oval(c,x+56,167+(i%2)*31,67,19,'#a8ccff14');
  }
  bays(view,370,.12,(x,i)=>{
    const y=321+Math.sin(i*2)*24;
    c.beginPath();c.moveTo(x-135,548);c.lineTo(x-135,y+69);c.lineTo(x-75,y+17);c.lineTo(x-8,y+69);c.lineTo(x+22,y+69);c.lineTo(x+22,y-31);c.lineTo(x+59,y-59);c.lineTo(x+96,y-31);c.lineTo(x+96,y+69);c.lineTo(x+170,y+69);c.lineTo(x+170,548);c.closePath();c.fillStyle='#14286466';c.fill();
    for(let j=0;j<6;j++)box(c,x-105+j*45,y+92,13,23,5,'#ffd86b24');
    path(c,[[x-138,y+70],[x-75,y+14],[x-6,y+69]],'#8ec8ff2e',2);
  });
  bays(view,520,.28,x=>cachedCanopy(c,x));
  c.fillStyle=gradient(c,0,460,0,560,[[0,'#10225800'],[1,'#0d1d4e7a']]);c.fillRect(0,460,width,100);
  if(view.seasonId==='halloween'){
    for(let i=0;i<4;i++){
      const x=(i+.5)*width/4-view.cameraX*.035,y=95+(i%2)*49,w=reduced?1:Math.sin(time*1.7+i)*3;
      c.beginPath();c.moveTo(x-11,y-w);c.quadraticCurveTo(x-5,y-4,x,y+3);c.quadraticCurveTo(x+5,y-4,x+11,y-w);c.lineTo(x+5,y+4);c.lineTo(x,y+2);c.lineTo(x-5,y+4);c.closePath();c.fillStyle='#8c7cb855';c.fill();
    }
  }
  c.restore();
}

/** 绘制第一章世界空间候车厅立面与月台街灯。 */
export function drawStationArchitecture(c,game){
  const th=game.level.theme;
  c.save();
  const x=842;
  box(c,620,338,435,205,12,gradient(c,620,338,1055,543,[[0,'#1c3682e0'],[1,'#0e1d4eeb']]),'#ffd86b59');
  box(c,608,330,459,14,4,'#2c52b0','#ffd86b66');
  for(const side of [-1,1]){
    const xx=x+side*151,lit=!!game.lanterns[side<0?0:1]?.lit;
    arch(c,xx,521,80,152,'#09153a99','#4a7ae0');
    arch(c,xx,515,67,139,gradient(c,0,377,0,515,[[0,lit?'#ffe094c4':'#ffd86b59'],[.5,lit?'#f2c46c73':'#3b66c845'],[1,'#10225800']]),'#ffd86b52');
    path(c,[[xx,382],[xx,513]],'#284ca8',3);path(c,[[xx-32,432],[xx+32,432]],'#345ec0',3);
  }
  box(c,x-88,455,176,47,5,'#0e2056','#ffd86b88');
  box(c,x-82,461,164,35,3,'#18327c','#8ec8ff59');
  c.font='12px system-ui, -apple-system, BlinkMacSystemFont, "Noto Sans SC", "Source Han Sans SC", sans-serif';c.textAlign='center';c.fillStyle='#fffaf0';c.fillText('明天方向 · 候车处',x,483);
  for(const xx of [x-92,x+92]){path(c,[[xx,509],[xx,545]],'#3b66c8',3);box(c,xx-7,536,14,9,2,'#ffd86b');}
  for(const xx of [445,1150,1750]){
    const lampX=xx+43;
    path(c,[[xx,560],[xx,356]],'#0c1b4a',8);path(c,[[xx-2,556],[xx-2,358]],'#3b66c8',2);
    curve(c,[xx,356,xx,320,lampX,319,lampX,350],'#3b66c8',5);
    glow(c,lampX,374,86,th.light+'33');
    box(c,lampX-17,349,34,47,6,'#142a6c','#ffd86b');
    box(c,lampX-12,354,24,35,4,gradient(c,0,354,0,389,[[0,'#ffe49cc4'],[.55,'#ffd86ba8'],[1,'#8ec8ff59']]));
    path(c,[[lampX,353],[lampX,390]],'#fffaf099',2);box(c,lampX-20,345,40,7,3,'#ffd86b');
  }
  c.restore();
}

/** 绘制第一章站台地面与暖焦糖木质高台（严格对齐逻辑顶边 p.y）。 */
export function drawStationPlatform(c,p,camera,width){
  if(p.x+p.w<camera-100||p.x>camera+width+100)return;
  c.save();
  if(p.kind==='ground'){
    box(c,p.x,p.y,p.w,p.h,4,gradient(c,0,p.y,0,p.y+p.h,[[0,'#2c52b0'],[.22,'#1b3682'],[1,'#0c1a48']]));
    c.beginPath();c.rect(p.x,p.y,p.w,p.h);c.clip();
    const start=Math.max(p.x,Math.floor((camera-75)/74)*74);
    for(let row=0;row<3;row++)for(let x=start-40;x<Math.min(p.x+p.w,camera+width+75);x+=74){
      const xx=x+(row%2?37:0),y=p.y+15+row*32;
      box(c,xx+2,y,70,28,6,['#3c68c82e','#2448a452','#3c68c824'][(Math.abs(Math.floor(x/74))+row)%3],'#09153a66');
      path(c,[[xx+8,y+2],[xx+62,y+2]],'#8ec8ff2e',1);path(c,[[xx+10,y+24],[xx+20,y+25]],'#0b184480',1.2);
    }
    c.fillStyle=gradient(c,0,p.y,0,p.y+11,[[0,'#fffaf0'],[.22,'#96ccff'],[.55,'#3864c4'],[1,'#1a347c']]);c.fillRect(p.x,p.y,p.w,11);
    for(let x=start;x<Math.min(p.x+p.w,camera+width+75);x+=37){path(c,[[x,p.y+1],[x+2,p.y+8]],'#12266088',1);}
    c.restore();return;
  }
  box(c,p.x+3,p.y+4,p.w,p.h+8,6,'#08143a88');
  box(c,p.x,p.y,p.w,p.h+3,5,gradient(c,0,p.y,0,p.y+p.h+3,[[0,'#e8be78'],[.34,'#c48e50'],[.68,'#8e5e3a'],[1,'#1e3a88']]),'#ffd86b');
  for(let x=p.x+13;x<p.x+p.w-10;x+=39){path(c,[[x,p.y+4],[x+1,p.y+p.h-2]],'#12266070',1);path(c,[[x+5,p.y+8],[Math.min(x+29,p.x+p.w-8),p.y+8]],'#fff4cc52',.8);}
  for(const x of [p.x+8,p.x+p.w-13]){box(c,x,p.y+2,5,p.h-2,1,'#284ca8');oval(c,x+2.5,p.y+6,1.2,1.2,'#ffd86b');}
  path(c,[[p.x+3,p.y+.5],[p.x+p.w-3,p.y+.5]],'#fffaf0',2);
  for(const x of [p.x+18,p.x+p.w-18]){path(c,[[x,p.y+p.h+1],[x+7,p.y+p.h+17],[x+23,p.y+p.h+1]],'#1c3682',4);path(c,[[x+1,p.y+p.h+1],[x+8,p.y+p.h+14]],'#8ec8ff59',1.3);}
  c.restore();
}

/** 绘制第一章压力踏板与铁路信号臂联动结构。 */
export function drawStationSignal(c,game,p){
  const pressed=!!game.plateState.get(p.id),latched=!!game.lanterns[0]?.lit;
  const amount=game.stationSignal?.amount??(pressed||latched?1:0),color=latched?'#ffd86b':pressed?'#9ed4ff':'#d4b484';
  const gate=game.level.barriers.find(g=>g.plateId===p.id),x=p.x+p.w/2;
  c.save();
  if(gate){
    path(c,[[p.x+p.w-2,p.y-2],[gate.x+11,p.y-2],[gate.x+11,p.y-54]],'#0c1c4c',6);
    path(c,[[p.x+p.w-2,p.y-2],[gate.x+11,p.y-2],[gate.x+11,p.y-54]],'#8ec8ff80',2);
    if(pressed||latched){path(c,[[p.x+p.w-2,p.y-2],[gate.x+11,p.y-2],[gate.x+11,p.y-54]],color,1.8);}
    const sx=gate.x+11,sy=p.y-52;
    oval(c,sx,sy,13,13,'#102258');oval(c,sx,sy,9,9,'#2c52b0');oval(c,sx,sy,6,6,color);
    c.save();c.translate(sx,sy);c.rotate(-amount*Math.PI/2);box(c,-5,-5,33,10,4,gradient(c,0,-5,0,5,[[0,'#ffe49c'],[1,'#b88446']]),'#fff4cc99');box(c,13,-3,11,6,2,color);c.restore();
    glow(c,sx,sy,33,(pressed||latched)?color+'38':'#ffd86b0a');
  }
  box(c,p.x-3,p.y-8,p.w+6,14,5,'#102258','#8ec8ff');
  box(c,p.x,p.y-10+(pressed?3:0),p.w,10,4,gradient(c,0,p.y-10,0,p.y,[[0,'#ffe49c'],[.36,'#d49e58'],[1,'#2c52b0']]),'#fff4cc');
  for(let k=0;k<7;k++)path(c,[[p.x+22+k*11,p.y-7+(pressed?3:0)],[p.x+22+k*11,p.y-2+(pressed?3:0)]],'#1022584d',1);
  for(const xx of [p.x+8,p.x+p.w-8]){oval(c,xx,p.y-5+(pressed?3:0),2.7,2.7,'#102258');path(c,[[xx-1,p.y-6+(pressed?3:0)],[xx+1,p.y-4+(pressed?3:0)]],'#ffe8a8',.9);}
  oval(c,x,p.y-5+(pressed?3:0),8,2.7,color);glow(c,x,p.y-5,48,pressed?'#9ed4ff30':'#ffd86b12');
  c.font='11px system-ui, -apple-system, BlinkMacSystemFont, "Noto Sans SC", "Source Han Sans SC", sans-serif';c.textAlign='center';c.fillStyle=color;
  c.fillText(latched?'诗灯已留住门':pressed?'身体留住了门':'身体踏板',x,p.y+31);
  c.restore();
}

/** 绘制第一章 2D 旅人阿拾角色层级（严格遵循主骨架与遮挡契约）。 */
export function drawStationCharacter(game,c,b,t,shown,p,paint={}){
  const {rig,walking}=p,outfit=game.getOutfitId(),dress=getOutfitPalette(outfit);
  const motion=getTravelerMotion(b,{time:t,hop:p.hop,reducedMotion:game.options.reducedMotion,performance:p.performance});
  const opacity=getTravelerOpacity(b.invulnerable,game.options.reducedMotion);
  if(paint.shadow===undefined){c.save();oval(c,b.x,b.y+2,b.grounded?24:18,4,'#08184470');c.restore();}
  else drawGroundShadow(c,paint.shadow);
  c.save();c.transform(...rig.bodyMatrix);c.globalAlpha*=opacity;
  drawOutfitBack(c,outfit,t,walking);
  if(game.featherCharges){for(let i=0;i<3;i++){const a=t*.55+i*TAU/3;oval(c,Math.cos(a)*30,-39+Math.sin(a)*22,2,2,'#cce8ffba');}}
  drawTravelerBack(c,motion,dress);drawTravelerLegs(c,motion);
  for(const arm of [p.arms.left,p.arms.right]){
    const everyday=outfit==null&&game.mode==='story';
    path(c,[[arm.shoulder.x,arm.shoulder.y],[arm.elbow.x,arm.elbow.y],[arm.wrist.x,arm.wrist.y]],everyday?'#ff2e55':'#d8a45c',5);
    path(c,[[arm.shoulder.x-1,arm.shoulder.y],[arm.elbow.x-1,arm.elbow.y],[arm.wrist.x-1,arm.wrist.y]],everyday?'#fffbf2':'#fff4dc',2.5);
    oval(c,arm.elbow.x,arm.elbow.y,2.8,2.8,everyday?'#ffd84d':'#ffe8a8');
    if(everyday)oval(c,arm.wrist.x,arm.wrist.y,3.1,3,'#f2c8a8');
  }
  drawTravelerCoat(c,motion,dress);
  c.save();c.transform(...rig.headLocalMatrix);drawCapInterior(c,game.capScene,t,game.capOpen);c.restore();c.restore();
  if(shown?.layer==='inside')game.drawSoul(c,shown,t);
  c.save();c.transform(...rig.bodyMatrix);c.globalAlpha*=shown?.layer==='inside'?1:opacity;
  c.save();c.transform(...rig.headLocalMatrix);game.drawSkullFront(c,b,t,shown);
  curve(c,[-21,-8,-24,3,-19,10,-15,12],'#fff6dcbf',1.4);curve(c,[21,-6,23,3,20,8,16,11],paint.reflection||'#8ec8ff73',1.5);
  game.drawStationRim(c);game.drawCapLid(c,t,rig,outfit);c.restore();game.drawCharacterHands(c,p);c.restore();
}

/** 绘制第一章高对比黄铜琉璃诗谜灯。 */
export function drawStationLantern(c,game,l,index,t){
  const th=game.level.theme,y=l.y+(game.options.reducedMotion?0:Math.sin(t*1.2+index)*4);
  const nearby=!l.lit&&game.form==='soul'&&Math.hypot(l.x-game.soul.x,l.y-game.soul.y)<=DREAM_PHYSICS.pulseRadius;
  const color=l.lit?'#ffd86b':'#a8d4ff';
  c.save();glow(c,l.x,y,l.lit?123:77,l.lit?'#ffe08c4d':'#9ec8ff33');
  path(c,[[l.x,y-94],[l.x,y-35]],'#8ec8ff88',1.5);oval(c,l.x,y-34,7,5,'#e6be74');
  c.save();c.translate(l.x,y);c.rotate(game.options.reducedMotion?0:Math.sin(t*.9+index)*.035);
  c.beginPath();c.moveTo(-17,-27);c.bezierCurveTo(-28,-13,-28,13,-18,24);c.quadraticCurveTo(0,33,18,24);c.bezierCurveTo(28,13,28,-13,17,-27);c.closePath();
  c.fillStyle=gradient(c,-25,0,25,0,l.lit?[[0,'#d49c54'],[.24,'#ffe088'],[.6,'#fff4c2'],[1,'#c8924e']]:[[0,'#16307a'],[.24,'#3c68c8'],[.6,'#2448a4'],[1,'#0e2058']]);c.fill();c.strokeStyle=color;c.lineWidth=1.7;c.stroke();
  curve(c,[-16,-21,-23,-7,-21,10,-16,18],'#fffaf080',2);curve(c,[16,-20,22,-7,22,9,17,19],'#a8dcff66',1);
  box(c,-20,-28,40,7,3,gradient(c,0,-28,0,-21,[[0,'#ffe49c'],[1,'#b88446']]),'#fff4cc');
  box(c,-21,21,42,7,3,gradient(c,0,21,0,28,[[0,'#ffd86b'],[1,'#2c52b0']]),'#ffe8a8');
  oval(c,0,-1,12,17,l.lit?'#fffaf099':'#cce8ff24');
  c.fillStyle=l.lit?'#6e4228':'#fffaf0';c.font='bold 18px system-ui, -apple-system, BlinkMacSystemFont, "Noto Sans SC", "Source Han Sans SC", sans-serif';c.textAlign='center';c.fillText(l.lit?'光':'谜',0,6);
  path(c,[[0,29],[0,44]],'#ffd86b',1.8);oval(c,0,46,3.5,5,'#ff3860');c.restore();
  c.font='10px system-ui, -apple-system, BlinkMacSystemFont, "Noto Sans SC", "Source Han Sans SC", sans-serif';c.textAlign='center';c.fillStyle=color;c.fillText(l.lit?'已点亮':'诗灯 · '+(index+1),l.x,y+69);
  if(nearby){
    c.strokeStyle='#ffd86bd9';c.lineWidth=1.8;
    for(const side of [-1,1])path(c,[[l.x+side*42,y-12],[l.x+side*35,y],[l.x+side*42,y+12]],'#ffd86bd9',1.8);
    c.font='11px system-ui, -apple-system, BlinkMacSystemFont, "Noto Sans SC", "Source Han Sans SC", sans-serif';c.fillStyle=th.light;c.fillText('与诗灯共鸣',l.x,y-110);
  }
  c.restore();
}
