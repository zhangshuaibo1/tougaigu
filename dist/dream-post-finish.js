// Physical support outlines remain aligned to the existing collision geometry.
import {drawCoastPendulum} from './dream-coast-finish.js';
const finite=Number.isFinite,PI=Math.PI;
export const drawPostPendulum=drawCoastPendulum;

/** 绘制第六章《黎明邮局》平台（严格保持物理碰撞矩形对齐，采用皇家蓝与绯红暖金高对比材质）。 */
export function drawPostPlatform(c,p,{camera=0,viewWidth=Infinity}={}){
 if(!c||typeof c.save!=='function'||!p||![p.x,p.y,p.w,p.h,camera].every(finite)||p.w<=0||p.h<=0||
  (!finite(viewWidth)&&viewWidth!==Infinity)||viewWidth<=0||!['ground','book','root','stone','shelf'].includes(p.kind||'ground'))return false;
 if(p.x+p.w<camera-80||p.x>camera+viewWidth+80)return true;
 let saved=false;
 try{
  c.save();saved=true;c.beginPath();c.rect(p.x,p.y,p.w,p.h);c.clip();
  const book=p.kind==='book',root=p.kind==='root';
  const g=c.createLinearGradient(0,p.y,0,p.y+Math.min(120,p.h));
  for(const [z,color]of book?[[0,'#fffaf0'],[.27,'#edd2a4'],[.72,'#d8325a'],[1,'#1a3278']]:
    root?[[0,'#8ad4ff'],[.3,'#2448a4'],[1,'#0d1d4e']]:
    [[0,'#ffe4a8'],[.12,'#c89258'],[.44,'#1e3c8c'],[1,'#0c1a48']])g.addColorStop(z,color);
  c.fillStyle=g;c.fillRect(p.x,p.y,p.w,p.h);
  if(book){
   c.fillStyle='#fffdf8';c.fillRect(p.x+6,p.y+2,p.w-12,Math.min(8,p.h-2));
   for(let i=0;i<4;i++){c.fillStyle=i%2?'#d4a674':'#fff2d6';c.fillRect(p.x+8,p.y+5+i*2,p.w-16,.8);}
   c.fillStyle='#d8224a';c.fillRect(p.x+3,p.y+6,5,Math.max(1,p.h-7));
   for(const x of [p.x+3,p.x+p.w-8])for(const y of [p.y+2,p.y+p.h-5]){c.fillStyle='#ffd86b';c.fillRect(x,y,5,3);}
  }else{
   const step=root?36:78,left=Math.max(p.x,camera-80),right=Math.min(p.x+p.w,camera+viewWidth+80);
   for(let x=p.x+Math.floor((left-p.x)/step)*step,count=0;x<right&&count<100;x+=step,count++){
    c.fillStyle=count%2?'#ffe6aa1c':'#08143a24';c.fillRect(x+1,p.y+5,Math.max(0,Math.min(step-2,p.x+p.w-x-1)),Math.max(0,Math.min(p.h-5,root?25:23)));
    c.beginPath();c.moveTo(x+2,p.y+6);c.lineTo(x+step*.55,p.y+6);c.strokeStyle='#ffe8b459';c.lineWidth=.75;c.stroke();
   }
   if(p.h<=25){c.fillStyle='#b87850';c.fillRect(p.x,p.y+p.h-4,p.w,4);}
  }
  c.fillStyle=book?'#fffaf0':root?'#bce4ff':'#ffe8a8';c.fillRect(p.x,p.y,p.w,Math.min(1,p.h));
  return true;
 }catch{return false;}finally{if(saved)try{c.restore();}catch{}}
}

/** 绘制第六章《黎明邮局》绯红象牙弹跳蘑菇。 */
export function drawPostMushroom(c,p,t,reduced=false){
 if(!c||!p||![p.x,p.y,p.w].every(finite)||p.w<25)return false;
 const y=p.y,x=p.x+p.w/2,b=Math.max(0,Math.min(1,finite(p.boing)?p.boing:0));let saved=false;
 try{
  c.save();saved=true;c.translate(x,y);
  c.fillStyle='#fff6e4';c.fillRect(-7,-22+b*8,14,21-b*8);
  c.fillStyle='#ffd86b';c.beginPath();c.ellipse(0,-20+b*8,p.w*.42,17-b*4,0,PI,2*PI);c.fill();
  c.fillStyle='#e03e68';c.beginPath();c.ellipse(0,-19+b*8,p.w*.46,18-b*4,0,PI,2*PI);c.fill();
  for(const [a,z]of [[-.53,-30],[.12,-32],[.57,-24]]){c.fillStyle='#fffaf0';c.beginPath();c.ellipse(a*p.w*.45,z+b*8,4.5,2.6,-.2,0,2*PI);c.fill();}
  return true;
 }catch{return false;}finally{if(saved)try{c.restore();}catch{}}
}

/** 绘制第六章《黎明邮局》终点拱门与双诗灯状态窗。 */
export function drawPostExit(c,exit,open,lit=[false,false]){
 if(!c||!exit||![exit.x,exit.y].every(finite))return false;
 const x=exit.x,y=exit.y;let saved=false;
 try{
  c.save();saved=true;
  const g=c.createLinearGradient(x-68,y-177,x+65,y);
  g.addColorStop(0,'#fff6df');g.addColorStop(.48,'#d49c62');g.addColorStop(1,'#1b3682');
  c.fillStyle=g;c.fillRect(x-69,y-169,138,168);
  c.fillStyle='#102258';c.fillRect(x-60,y-150,120,151);
  c.fillStyle=open?'#ffe09cb0':'#0a163c';c.beginPath();c.moveTo(x-43,y);c.lineTo(x-43,y-111);c.quadraticCurveTo(x,y-175,x+43,y-111);c.lineTo(x+43,y);c.fill();
  c.strokeStyle='#ffd86b';c.lineWidth=6;c.stroke();
  for(let i=0;i<2;i++){c.fillStyle=lit[i]?'#ffe49c':'#1a3278';c.fillRect(x-34+i*44,y-151,24,19);c.strokeStyle='#ffd86b';c.lineWidth=2;c.strokeRect(x-34+i*44,y-151,24,19);}
  c.fillStyle='#ffd86b';c.fillRect(x-35,y-79,70,12);c.fillStyle='#d8224a';c.fillRect(x-31,y-76,62,6);
  c.font='bold 15px system-ui, -apple-system, BlinkMacSystemFont, "Noto Sans SC", "Source Han Sans SC", sans-serif';c.fillStyle='#fffaf0';c.textAlign='center';c.fillText('黎明邮局',x,y-190);
  c.font='12px system-ui, -apple-system, BlinkMacSystemFont, "Noto Sans SC", "Source Han Sans SC", sans-serif';c.fillStyle=open?'#ffe69c':'#b8d2ff';c.fillText(open?'把信和自己一起送到':'点亮两盏诗灯',x,y-208);
  if(open){const glow=c.createRadialGradient(x,y-85,4,x,y-85,145);glow.addColorStop(0,'#ffe09c75');glow.addColorStop(1,'#ffe09c00');c.fillStyle=glow;c.fillRect(x-150,y-230,300,270);}
  return true;
 }catch{return false;}finally{if(saved)try{c.restore();}catch{}}
}
