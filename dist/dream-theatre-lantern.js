// 第三章折镜剧场双诗灯高对比纯表现层绘制（皇家星蓝琉璃与香槟暖金灯火，零绿底，不触碰物理与通关逻辑）。
import { DREAM_PHYSICS } from './dream-engine-base.js';
const TAU=Math.PI*2;
const finite=Number.isFinite;
const FONT='system-ui, -apple-system, BlinkMacSystemFont, "Noto Sans SC", "Source Han Sans SC", sans-serif';

/** 执行画布路径回调并按需填充与描边。 */
function path(c,draw,fill,stroke,width=1){
  c.beginPath();draw(c);
  if(fill){c.fillStyle=fill;c.fill();}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
}
/** 绘制单段直线描边。 */
function line(c,x1,y1,x2,y2,color,width=1){
  path(c,q=>{q.moveTo(x1,y1);q.lineTo(x2,y2);},null,color,width);
}
/** 绘制实心与可选描边椭圆。 */
function ellipse(c,x,y,rx,ry,color,stroke=null,width=1){
  path(c,q=>q.ellipse(x,y,rx,ry,0,0,TAU),color,stroke,width);
}
/** 创建线性渐变画笔。 */
function gradient(c,x1,y1,x2,y2,colors){
  const g=c.createLinearGradient(x1,y1,x2,y2);
  for(const [p,color]of colors)g.addColorStop(p,color);
  return g;
}
/** 绘制圆角矩形填充与可选描边。 */
function rounded(c,x,y,w,h,r,fill,stroke=null,width=1){
  path(c,q=>q.roundRect(x,y,w,h,r),fill,stroke,width);
}
/** 绘制柔和径向灯晕。 */
function halo(c,r,color1,color2){
  const g=c.createRadialGradient(0,0,2,0,0,r);
  g.addColorStop(0,color1);g.addColorStop(1,color2);
  ellipse(c,0,0,r,r,g);
}
/** 根据诗灯点亮状态、拾光距离与减弱动态选项计算纯视图描述。 */
export function getTheatreLampVisual(lamp,index,{form='body',soul=null,reducedMotion=false}={}){
  if(!lamp||![lamp.x,lamp.y].every(finite)||![0,1].includes(index))return null;
  const lit=lamp.lit===true;
  const near=!lit&&form==='soul'&&soul&&finite(soul.x)&&finite(soul.y)
    &&Math.hypot(soul.x-lamp.x,soul.y-lamp.y)<=DREAM_PHYSICS.pulseRadius;
  return Object.freeze({lit,near:!!near,label:lit?'已点亮':near?'与诗灯共鸣':'诗灯 · '+(index+1),
    glow:lit?'warm':near?'violet':'low',settled:!!reducedMotion});
}
/** 绘制第三章折镜剧场高对比度黄铜琉璃诗灯与午夜蓝金边状态铭牌。 */
export function drawTheatreLantern(c,game,lamp,index,t=0){
  const state=getTheatreLampVisual(lamp,index,{form:game?.form,soul:game?.soul,reducedMotion:game?.options?.reducedMotion});
  if(!state||!c||typeof c.save!=='function'||!finite(t))return false;
  const y=lamp.y+(state.settled?0:Math.sin(t*1.12+index*.78)*3);
  const warm=state.lit,near=state.near;
  c.save();
  try{
    c.translate(lamp.x,y);
    halo(c,warm?108:near?88:65,
      warm?'#ffd86b68':near?'#a8c8ff4a':'#6ca4f024',
      warm?'#ffd86b00':near?'#a8c8ff00':'#6ca4f000');
    line(c,0,-114,0,-37,'#0e1f54',4);
    line(c,-.8,-113,-.8,-39,'#ffd86baa',1.5);
    ellipse(c,0,-41,8,5,'#24469c','#ffd86b',1.3);
    c.save();
    c.rotate(state.settled?0:Math.sin(t*.7+index*.4)*.024);
    path(c,q=>{
      q.moveTo(-23,-26);q.bezierCurveTo(-30,-14,-30,16,-20,29);
      q.quadraticCurveTo(0,38,20,29);q.bezierCurveTo(30,16,30,-14,23,-26);
      q.closePath();
    },gradient(c,-27,0,27,0,warm?
      [[0,'#c88e48'],[.2,'#f2c878'],[.47,'#fff6d6'],[.78,'#f2c878'],[1,'#b87c38']]:
      [[0,'#142a6c'],[.22,'#2c56be'],[.48,'#6ea8f8'],[.77,'#284ea8'],[1,'#102258']]),
      warm?'#ffd86b':'#a8d8ff',1.5);
    path(c,q=>{
      q.moveTo(-17,-19);q.bezierCurveTo(-23,-4,-23,15,-14,23);
      q.quadraticCurveTo(0,27,14,23);q.bezierCurveTo(23,15,23,-4,17,-19);q.closePath();
    },gradient(c,-23,0,23,0,warm?
      [[0,'#ffaa52b8'],[.23,'#ffe08cc4'],[.55,'#fffaf0d9'],[1,'#e08c48a8']]:
      [[0,'#162e78db'],[.27,'#78b8ff78'],[.55,'#d4ecffa8'],[1,'#142868dc']]),
      warm?'#fff0b8':'#bce0ff',1.15);
    path(c,q=>{q.moveTo(-17,-15);q.bezierCurveTo(-23,0,-17,15,-13,18);},null,'#fffaf0c4',2.1);
    path(c,q=>{q.moveTo(17,-15);q.bezierCurveTo(23,-2,19,11,14,19);},null,'#ffffff66',1.35);
    line(c,-19,0,19,0,warm?'#ffe8a880':'#bce0ff66',1);
    for(const sx of [-22,22]){
      line(c,sx,-18,sx,23,warm?'#ffd86b':'#78aef8',1.7);
      ellipse(c,sx,-17,2,2,'#fff6dc');
      ellipse(c,sx,20,2,2,'#ffd86b');
    }
    if(warm){
      halo(c,23,'#fffce099','#ffe89c00');
      path(c,q=>{
        q.moveTo(0,-11);q.bezierCurveTo(9,-3,8,9,0,13);
        q.bezierCurveTo(-8,10,-8,1,0,-11);q.closePath();
      },gradient(c,0,-12,0,15,[[0,'#fffdf0'],[.53,'#ffe082'],[1,'#ff6e48']]));
      ellipse(c,0,7,2.9,5,'#ffffff');
    }else{
      ellipse(c,0,5,3.4,9,near?'#fff4d2':'#9ed0ff');
      ellipse(c,0,-5,3.2,3.2,near?'#ffd86b':'#cce6ff');
    }
    rounded(c,-27,-32,54,9,4,gradient(c,0,-33,0,-22,[[0,'#fff0b8'],[.5,'#e2b264'],[1,'#9e6c32']]),'#183078',.9);
    rounded(c,-27,27,54,10,4,gradient(c,0,26,0,38,[[0,'#d49e52'],[.33,'#ffe69c'],[1,'#9e6c32']]),'#183078',.9);
    for(let sx=-18;sx<=18;sx+=9){
      ellipse(c,sx,-28,1.2,1.2,'#183078');
      ellipse(c,sx,32,1.2,1.2,'#183078');
    }
    line(c,0,37,0,48,'#ffd86b',2);
    ellipse(c,0,51,4,5,warm?'#ff3860':'#ffd86b','#fffaf0',1);
    c.restore();
    rounded(c,-46,66,92,22,9,'#0b1844eb',warm?'#ffd86bc4':near?'#fff6dcc8':'#8ec8ff7a',.9);
    c.textAlign='center';c.textBaseline='middle';
    c.fillStyle=warm?'#ffe89c':near?'#fffaf0':'#d8e8ff';
    c.font='600 11px '+FONT;c.fillText(state.label,0,77);
    if(near){
      path(c,q=>q.ellipse(0,0,40,47,0,0,TAU),null,'#ffd86bd0',1.7);
      for(const side of [-1,1]){
        line(c,side*43,-8,side*49,0,'#fffaf0',1.4);
        line(c,side*49,0,side*43,8,'#fffaf0',1.4);
      }
      rounded(c,28,-76,23,19,6,'#fffaf0','#ffd86b',.95);
      c.fillStyle='#102258';c.font='700 12px '+FONT;c.fillText('Q',39.5,-66);
    }
    return true;
  }finally{c.restore();}
}
