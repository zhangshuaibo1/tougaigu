// The theatre's physical stage remains authored by dream-levels and the engine.
// These world-space painters own no clock, collision, input, progress or assets.
const TAU=Math.PI*2;
const REQUIRED=['save','restore','beginPath','rect','clip','fill','stroke','fillRect','moveTo','lineTo','bezierCurveTo','quadraticCurveTo','closePath','ellipse','roundRect','createLinearGradient'];
const contextReady=c=>!!c&&REQUIRED.every(name=>typeof c[name]==='function');
const finiteRect=p=>!!p&&[p.x,p.y,p.w,p.h,p.x+p.w,p.y+p.h].every(Number.isFinite)&&p.w>0&&p.h>0;
const supported=p=>finiteRect(p)&&(p.kind==null||p.kind==='ground'||p.kind==='stage');
const validView=(camera,width)=>Number.isFinite(camera)&&width>0&&(Number.isFinite(width)||width===Infinity);
const noise=(column,row=0)=>{const v=Math.sin(column*12.9898+row*78.233)*43758.5453;return v-Math.floor(v);};

/** 创建线性渐变填充。 */
function gradient(c,x0,y0,x1,y1,stops){const g=c.createLinearGradient(x0,y0,x1,y1);for(const [at,color]of stops)g.addColorStop(at,color);return g;}
/** 绘制多点连续折线。 */
function line(c,points,color,width=1){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.stroke();}
/** 绘制三次贝塞尔平滑描边曲线。 */
function curve(c,points,color,width=1){c.beginPath();c.moveTo(points[0],points[1]);c.bezierCurveTo(...points.slice(2));c.strokeStyle=color;c.lineWidth=width;c.stroke();}
/** 绘制椭圆填充与可选描边。 */
function oval(c,x,y,rx,ry,fill,edge=null,width=.8){c.beginPath();c.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),0,0,TAU);if(fill){c.fillStyle=fill;c.fill();}if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke();}}
/** 绘制圆角矩形填充与可选描边。 */
function box(c,x,y,w,h,r,fill,edge=null,width=.8){if(w<=0||h<=0)return;c.beginPath();c.roundRect(x,y,w,h,Math.min(Math.max(r,0),w/2,h/2));if(fill){c.fillStyle=fill;c.fill();}if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke();}}

/** 计算移动舞台与同高度固定台岸的正向重叠区间（用于精确绘制靠岸接驳亮线）。 */
export function getTheatreDockingOverlaps(stage,platforms=[]){
  if(!finiteRect(stage)||stage.kind!=='stage'||!Array.isArray(platforms))return [];
  const result=[];
  for(let i=0;i<platforms.length&&i<256;i++){
    const bank=platforms[i];
    if(!finiteRect(bank)||bank===stage||bank.kind==='stage'||(stage.id!=null&&bank.id===stage.id)||Math.abs(bank.y-stage.y)>1e-6)continue;
    const left=Math.max(stage.x,bank.x),right=Math.min(stage.x+stage.w,bank.x+bank.w);
    if(right>left)result.push({x:left,y:stage.y,w:right-left,platformIndex:i});
  }
  return result;
}

/** 绘制暖琥珀木舞台顶板木纹与清晰踩踏顶线。 */
function woodTop(c,p,left,right,moving){
  const depth=Math.min(moving?6:8,p.h);
  c.fillStyle=gradient(c,0,p.y,0,p.y+depth,[[0,moving?'#ffe6aa':'#f0cb8c'],[.24,moving?'#dba260':'#c88e54'],[.78,moving?'#a86e44':'#945e3c'],[1,'#683e2e']]);
  c.fillRect(p.x,p.y,p.w,depth);
  const plank=moving?37:74,origin=p.x,start=Math.floor((left-origin)/plank)*plank+origin;
  for(let x=start,i=0;x<right&&i<100;x+=plank,i++){
    const n=noise(Math.floor((x-origin)/plank)),end=Math.min(x+plank-2,p.x+p.w);
    if(end>x+5){
      curve(c,[x+3,p.y+depth*.48,x+plank*.32,p.y+depth*.22,x+plank*.64,p.y+depth*.65,end,p.y+depth*.44],'#fff4cc59',.65);
      curve(c,[x+6,p.y+depth*.76,x+plank*.26,p.y+depth*.60,x+plank*.58,p.y+depth*.92,end-3,p.y+depth*.70],'#5c362c4d',.65);
    }
    line(c,[[x+plank-1,p.y+1],[x+plank-1,p.y+depth]],'#5c382e7c',.8);
    if(n>.55&&depth>4&&end>x+22)oval(c,x+17,p.y+depth*.51,3.5,.65,'#6e423444');
  }
  c.fillStyle=moving?'#fffaf0':'#ffe8ad';c.fillRect(p.x,p.y,p.w,Math.min(1,p.h));
}

/** 绘制剧场固定木质看台与鎏金包边。 */
function fixedTimber(c,p,left,right){
  c.fillStyle=gradient(c,0,p.y,0,p.y+p.h,[[0,'#d49a5e'],[.32,'#9c6442'],[.62,'#28469c'],[1,'#12245c']]);c.fillRect(p.x,p.y,p.w,p.h);
  const y=p.y+Math.min(9,p.h*.52),start=Math.floor((left-p.x)/79)*79+p.x;
  for(let x=start,i=0;x<right&&i<100;x+=79,i++){
    curve(c,[x+4,y,x+26,y-1.5,x+49,y+1.6,x+73,y],'#ffe4a852',.75);
    curve(c,[x+9,y+3,x+31,y+1.6,x+48,y+4,x+69,y+2.7],'#1020546b',.8);
    if(p.h>9){oval(c,x+40,y,5,1.25,'#1020544d');oval(c,x+40,y-.1,2.5,.45,'#ffd86b66');}
  }
  woodTop(c,p,left,right,false);
  if(p.w>26&&p.h>8)for(const x of [p.x+5,p.x+p.w-9]){
    box(c,x,p.y+5,4,p.h-6,1,gradient(c,x,0,x+4,0,[[0,'#c48e48'],[.45,'#ffd86b'],[1,'#a87438']]),'#142868',.6);
    oval(c,x+2,p.y+7.2,.75,.75,'#fffaf0');
    if(p.h>14)oval(c,x+2,p.y+p.h-4,.75,.75,'#ffe69c');
  }
  c.fillStyle='#0a163c88';c.fillRect(p.x,p.y+p.h-Math.min(2,p.h),p.w,Math.min(2,p.h));
}

/** 绘制剧场台口深海皇家蓝丝绒护壁板。 */
function theatreApron(c,p,left,right){
  c.fillStyle=gradient(c,0,p.y,0,p.y+p.h,[[0,'#a86c48'],[.14,'#2648a0'],[.58,'#162c6e'],[1,'#0b163e']]);c.fillRect(p.x,p.y,p.w,p.h);
  const margin=Math.min(15,p.h*.16),y=p.y+margin,height=Math.max(0,p.h-margin-9),panel=106,start=Math.floor((left-p.x)/panel)*panel+p.x;
  for(let x=start,i=0;x<right&&i<100;x+=panel,i++){
    if(height>8){
      box(c,x+8,y,panel-16,height,4,gradient(c,x+8,y,x+panel-8,y+height,[[0,'#3b66c840'],[.45,'#1a327859'],[1,'#0a153a88']]),'#ffd86b38',.9);
      box(c,x+13,y+5,panel-26,height-10,2,null,'#8ec8ff2e',.7);
      line(c,[[x+11,y+2],[x+panel-11,y+2]],'#ffd86b36',.7);
      for(let j=0;j<2;j++)curve(c,[x+25+j*27,y+8,x+19+j*27,y+height*.3,x+30+j*27,y+height*.7,x+24+j*27,y+height-8],'#8ec8ff30',.65);
    }
    line(c,[[x+2,p.y+10],[x+2,p.y+p.h]],'#08113266',2);
  }
  woodTop(c,p,left,right,false);
  c.fillStyle='#09133699';c.fillRect(p.x,p.y+Math.min(8,p.h),p.w,Math.min(2,Math.max(0,p.h-8)));
}

/** 绘制高对比绯红丝绒与鎏金包角移动舞台。 */
function movingStage(c,p,left,right){
  c.fillStyle=gradient(c,0,p.y,0,p.y+p.h,[[0,'#ffe4a4'],[.24,'#d84870'],[.55,'#a8244e'],[.82,'#26469c'],[1,'#102258']]);c.fillRect(p.x,p.y,p.w,p.h);
  const faceY=p.y+Math.min(6,p.h*.3),faceH=Math.max(0,p.y+p.h-faceY);
  if(faceH>5){
    box(c,p.x+8,faceY+2,p.w-16,Math.max(1,faceH-5),2,gradient(c,0,faceY,0,p.y+p.h,[[0,'#c82e58'],[.5,'#8e1e44'],[1,'#183078']]),'#ffd86b99',.7);
    if(p.w>75){
      const mid=p.x+p.w/2;
      curve(c,[p.x+16,faceY+5,mid-20,faceY+2,mid+20,faceY+2,p.x+p.w-16,faceY+5],'#ffe8a852',.7);
      line(c,[[p.x+20,p.y+p.h-5],[mid-12,p.y+p.h-5]],'#0d1d4e80',.7);
      line(c,[[mid+12,p.y+p.h-5],[p.x+p.w-20,p.y+p.h-5]],'#ffd86b4d',.7);
    }
  }
  woodTop(c,p,left,right,true);
  const brass=gradient(c,0,p.y+4,0,p.y+p.h,[[0,'#fff0b8'],[.36,'#d49e54'],[.7,'#ffd86b'],[1,'#9e6c34']]);
  if(p.w>30&&p.h>9)for(const x of [p.x+5,p.x+p.w-11]){
    box(c,x,p.y+4,6,p.h-5,1.1,brass,'#142868',.7);
    for(const y of [p.y+7,p.y+p.h-4]){oval(c,x+3,y,1.25,1.25,'#142868');oval(c,x+2.7,y-.3,.75,.7,'#fffaf0');}
  }
  c.fillStyle='#0d1d4e';c.fillRect(p.x,p.y+p.h-Math.min(1.5,p.h),p.w,Math.min(1.5,p.h));
}

/** 绘制移动舞台靠岸时的香槟金接驳灯带。 */
function dockHighlights(c,p,platforms,movers){
  const overlaps=p.kind==='stage'?getTheatreDockingOverlaps(p,platforms):[];
  if(p.kind!=='stage'&&Array.isArray(movers))for(const stage of movers.slice(0,64)){
    for(const overlap of getTheatreDockingOverlaps(stage,[p]))overlaps.push(overlap);
  }
  for(const overlap of overlaps){
    c.fillStyle='#fffaf0';c.fillRect(overlap.x,p.y,overlap.w,Math.min(1.5,p.h));
    if(p.h>3){c.fillStyle='#ffd86b80';c.fillRect(overlap.x,p.y+1.5,overlap.w,Math.min(1.5,p.h-1.5));}
  }
}

/** 绘制第三章《借月剧场》各类舞台与固定平台（不支持的输入安全返回 false）。 */
export function drawTheatrePlatform(c,p,{camera=0,viewWidth=Infinity,platforms=[],movers=[]}={}){
  if(!contextReady(c)||!supported(p)||!validView(camera,viewWidth))return false;
  if(p.x+p.w<camera-80||p.x>camera+viewWidth+80)return true;
  const left=Math.max(p.x,camera-80),right=Math.min(p.x+p.w,camera+viewWidth+80);
  let saved=false;
  try{
    c.save();saved=true;c.lineCap='round';c.lineJoin='round';
    c.beginPath();c.rect(p.x,p.y,p.w,p.h);c.clip();
    if(p.kind==='stage')movingStage(c,p,left,right);
    else if(p.kind==='ground'||p.h>35)theatreApron(c,p,left,right);
    else fixedTimber(c,p,left,right);
    dockHighlights(c,p,platforms,movers);
    return true;
  }catch{return false;}finally{if(saved)c.restore();}
}

/** 绘制移动舞台上方的黄铜滑轮组与悬索结构。 */
function rigging(c,p){
  const railY=p.y-135,inset=Math.min(24,p.w*.2),range=Number.isFinite(p.range)?Math.max(0,p.range):0,base=Number.isFinite(p.baseX)?p.baseX:p.x;
  const start=base-range+inset,end=base+range+p.w-inset;
  curve(c,[start,railY,start+(end-start)*.3,railY-3,end-(end-start)*.3,railY-3,end,railY],'#0c1a48b8',3.4);
  curve(c,[start,railY-1,start+(end-start)*.3,railY-4,end-(end-start)*.3,railY-4,end,railY-1],'#ffd86b99',1.25);
  for(const x of [start,end]){
    line(c,[[x,railY-15],[x,railY+4]],'#2648a0',3.3);
    line(c,[[x-.5,railY-14],[x-.5,railY+3]],'#ffd86b99',1);
    oval(c,x,railY-14,2.5,2.2,'#ffd86b');
  }
  for(const x of [p.x+inset,p.x+p.w-inset]){
    const radius=6.5,angle=(p.x-base)/radius;
    oval(c,x,railY,8.2,8.2,'#122660','#ffd86b',1.1);
    oval(c,x,railY,5.8,5.8,gradient(c,x-6,railY-6,x+6,railY+6,[[0,'#ffe8a4'],[.5,'#c8924e'],[1,'#24469c']]),'#fff4cca6',.6);
    for(let i=0;i<3;i++){
      const a=angle+i*TAU/3;
      line(c,[[x,railY],[x+Math.cos(a)*4.6,railY+Math.sin(a)*4.6]],'#fffaf0b8',.8);
    }
    oval(c,x,railY,1.6,1.6,'#102258');oval(c,x-.3,railY-.3,.65,.65,'#fffaf0');
    const bottom=p.y+Math.min(10,p.h*.5);
    line(c,[[x,railY+8],[x,bottom]],'#0c1a48c4',3.5);
    line(c,[[x-.35,railY+8],[x-.35,bottom]],'#ffe4a4c4',1.25);
    line(c,[[x+.9,railY+10],[x+.9,bottom]],'#8ec8ffa8',.6);
    oval(c,x,bottom-2,3,4,null,'#ffd86b',1.1);
  }
}

/** 绘制第三章《借月剧场》全部可见移动舞台的滑轮悬索背景层。 */
export function drawTheatreRigging(c,{movers=[],camera=0,viewWidth=Infinity}={}){
  if(!contextReady(c)||!validView(camera,viewWidth)||!Array.isArray(movers))return false;
  const stages=movers.filter(p=>finiteRect(p)&&p.kind==='stage').slice(0,64);
  let saved=false;
  try{
    c.save();saved=true;c.lineCap='round';c.lineJoin='round';
    for(const p of stages){
      const base=Number.isFinite(p.baseX)?p.baseX:p.x,range=Number.isFinite(p.range)?Math.max(0,p.range):0;
      if(![base-range,base+range+p.w,p.y-150].every(Number.isFinite))continue;
      if(base+range+p.w<camera-20||base-range>camera+viewWidth+20)continue;
      rigging(c,p);
    }
    return true;
  }catch{return false;}finally{if(saved)c.restore();}
}
