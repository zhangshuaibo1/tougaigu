// 随行橘奶邮差猫（橘球）2D 画布高对比渲染器。
// 纯只读表现层：不修改跟随模拟、碰撞体积、事件队列或额外时钟。
const TAU=Math.PI*2;
const finite=(n,fallback=0)=>Number.isFinite(n)?n:fallback;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const hex=(s,fallback)=>/^#[\da-f]{6}$/i.test(s||'')?s:fallback;
const required=['save','restore','translate','rotate','beginPath','moveTo','lineTo','bezierCurveTo','quadraticCurveTo','closePath','ellipse','fill','stroke','createLinearGradient'];

/** isCompanionScene：校验当前关卡状态是否处于可绘制随行橘球猫的故事场景边界内。 */
export function isCompanionScene(game){
  if(!game||game.destroyed||game.mode!=='story'||!Number.isInteger(game.chapterIndex)||game.chapterIndex<0||game.chapterIndex>5)return false;
  if(!game.level||!game.options||!game.cap||!game.body||!['playing','paused','complete'].includes(game.state)||!['body','soul'].includes(game.form))return false;
  return Number.isFinite(game.capOpen)&&['x','y','vx','vy','face','walk','land'].every(key=>Number.isFinite(game.body[key]))
    &&['age','progress','entry','openness','fromOpen','handGrip','handClasp','handCatch'].every(key=>Number.isFinite(game.cap[key]))
    &&['closed','opening','open','returning'].includes(game.cap.phase);
}
const validReturnFrom=from=>from&&['x','y','vx','vy','scale','alpha'].every(key=>Number.isFinite(from[key]))&&from.scale>0&&from.alpha>.02;

/** getCompanionView：根据阿拾与拾光实时姿态计算橘球猫的视线、耳尖抬升、眨眼与尾巴摆动参数。 */
export function getCompanionView(game,x,y,t,shown=null){
  if(!isCompanionScene(game)||!Number.isFinite(x)||!Number.isFinite(y))return null;
  const reduced=game.options?.reducedMotion===true,time=reduced?0:finite(t);
  const returning=!reduced&&game.form==='body'&&game.cap.phase==='returning'&&validReturnFrom(game.cap.returnFrom);
  const presented=shown&&['x','y','alpha','scale'].every(key=>Number.isFinite(shown[key]))&&shown.alpha>.05&&shown.scale>0;
  const visible=presented&&(returning&&shown.pose==='return'&&shown.layer==='inside'
    ||game.form==='soul'&&(shown.pose==='peek'&&shown.layer==='inside'||shown.pose==='free'&&shown.layer==='world'));
  const target=Object.freeze(visible?{x:shown.x,y:shown.y}:{x:game.body.x,y:game.body.y-58});
  const dx=target.x-x,dy=target.y-(y-32),attention=visible?clamp(-dy/190,0,1):0;
  const happy=finite(game.emoteTime)>0;
  const naturalBlink=!reduced&&Math.sin(time*1.6+.8)>.985?.18:happy?.6:1;
  // 拾光归位最后三分之一进度触发安心轻眨眼，不引入独立计时器。
  const closing=returning&&!visible&&game.cap.progress>=2/3&&game.cap.progress<1;
  const returnBlink=closing?Math.sin(Math.PI*clamp((game.cap.progress-2/3)*3,0,1)):0;
  return Object.freeze({
    x,y,time,reduced,happy,focus:visible?shown.pose:'body',target,
    lookX:clamp(dx/145,-1.3,1.3),lookY:clamp(dy/120,-1.3,1.3),
    attention,earLift:attention*1.6,
    headTilt:reduced?0:clamp(dx/180,-1,1)*attention*.085,
    blink:Math.max(.12,Math.min(naturalBlink,1-returnBlink*.88)),returnBlink,
    bob:reduced?0:Math.sin(time*(happy?5:2))*(happy?4:2),
    tailBend:reduced?0:Math.sin(time*2.5)*4,
    light:hex(game.level?.theme?.light,'#ffd86b'),
  });
}

/** oval：在画布上绘制实心椭圆图元。 */
function oval(c,x,y,rx,ry,fill){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle=fill;c.fill();}
/** gradient：创建指定起止坐标与色标数组的线性渐变画笔。 */
function gradient(c,x,y,x2,y2,stops){const g=c.createLinearGradient(x,y,x2,y2);for(const [n,col] of stops)g.addColorStop(n,col);return g;}
/** line：绘制折线描边路径。 */
function line(c,points,color,width=1){c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p);c.strokeStyle=color;c.lineWidth=width;c.stroke();}
/** curve：绘制三次贝塞尔平滑描边曲线。 */
function curve(c,points,color,width=1){c.beginPath();c.moveTo(...points.slice(0,2));c.bezierCurveTo(...points.slice(2));c.strokeStyle=color;c.lineWidth=width;c.stroke();}
/** star：绘制四角星芒亮斑。 */
function star(c,x,y,r,paint){c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x+r*.2,y-r*.2,x+r,y);c.quadraticCurveTo(x+r*.2,y+r*.2,x,y+r);c.quadraticCurveTo(x-r*.2,y+r*.2,x-r,y);c.quadraticCurveTo(x-r*.2,y-r*.2,x,y-r);c.closePath();c.fillStyle=paint;c.fill();}
/** headPath：构建随专注度微微竖耳的圆润猫头闭合轮廓。 */
function headPath(c,lift){
  c.beginPath();c.moveTo(-12,-38);
  c.lineTo(-15.3,-51.7-lift*.45);c.quadraticCurveTo(-10,-48,-4,-43.5);
  c.quadraticCurveTo(0,-45,4,-43.5);c.quadraticCurveTo(10,-48,15.1,-51.7-lift*.45);
  c.lineTo(12.8,-37.5);c.quadraticCurveTo(16,-32,13,-27);
  c.quadraticCurveTo(7,-20.5,0,-21.7);c.quadraticCurveTo(-9,-21,-13,-27);
  c.quadraticCurveTo(-16,-33,-12,-38);c.closePath();
}

/** drawRefinedCompanion：以高对比暖橘杏金与雪白奶绒配色绘制随行橘球猫。 */
export function drawRefinedCompanion(c,view){
  if(!view||!c||!required.every(name=>typeof c[name]==='function')
    ||!['x','y','time','lookX','lookY','attention','earLift','headTilt','blink','bob','tailBend'].every(key=>Number.isFinite(view[key]))
    ||view.blink<0||view.blink>1)return false;
  const v=view;c.save();
  try{
    c.translate(v.x,v.y);c.lineCap='round';c.lineJoin='round';
    oval(c,0,-3,18,4,'#09133459');c.translate(0,v.bob);
    curve(c,[-8,-12,-27,-10,-28,-28,-20,-32+v.tailBend],'#cc5814',6.7);
    curve(c,[-8,-12,-26,-11,-27,-28,-20,-32+v.tailBend],'#ff9838',4.7);
    curve(c,[-11,-13,-25,-12,-26,-27,-20,-31+v.tailBend],'#fff6e2c4',1.25);
    const body=gradient(c,-13,-37,13,-7,[[0,'#fffdf8'],[.43,'#ffe8c4'],[1,'#ff9a3c']]);
    oval(c,0,-22,12.8,18,body);
    c.beginPath();c.moveTo(-5,-33);c.quadraticCurveTo(-10,-24,-7,-13);c.quadraticCurveTo(-5,-5,1,-6);c.quadraticCurveTo(9,-9,7,-21);c.quadraticCurveTo(6,-29,3,-33);c.closePath();
    c.fillStyle=gradient(c,-7,-30,7,-7,[[0,'#fffefa'],[.55,'#fff4df'],[1,'#ffe0b2']]);c.fill();
    curve(c,[-9,-24,-12,-19,-10,-12,-7,-10],'#ffd09499',1.2);
    for(const side of [-1,1]){
      const x=side*5.3;
      oval(c,x,-4.1,4.5,2.9,'#b8561c');oval(c,x-.5,-4.9,3.7,2.4,'#fff8ec');
      line(c,[[x+.3,-5.8],[x+.3,-3.7]],'#e89654',.65);
    }
    c.save();
    try{
      c.translate(0,-27);c.rotate(v.headTilt);c.translate(0,27);
      headPath(c,v.earLift);c.fillStyle=gradient(c,-14,-48,14,-23,[[0,'#ffc27a'],[.45,'#ffaa5c'],[1,'#f08630']]);c.fill();
      c.strokeStyle='#a84c1870';c.lineWidth=.85;c.stroke();
      for(const side of [-1,1]){
        c.beginPath();c.moveTo(side*12.2,-47.7-v.earLift*.25);c.lineTo(side*10.1,-38.5);c.lineTo(side*5.2,-42.9);c.closePath();c.fillStyle='#ff9cb0';c.fill();
        line(c,[[side*11.8,-45.7],[side*10.2,-39.7]],'#ffd6e0',.9);
      }
      c.beginPath();c.moveTo(-11,-37);c.quadraticCurveTo(0,-43,11,-37);c.quadraticCurveTo(12,-27,0,-24);c.quadraticCurveTo(-12,-27,-11,-37);c.closePath();
      c.fillStyle=gradient(c,0,-40,0,-24,[[0,'#fffaf094'],[1,'#ffe8c46b']]);c.fill();
      for(const x of [-5.1,5.1]){
        oval(c,x,-32.1,3.0,3.9*v.blink,gradient(c,x-2,-36,x+2,-28,[[0,'#382014'],[1,'#68381e']]));
        if(v.blink>.3){oval(c,x+v.lookX*.7,-33+v.lookY*.65,.9,1.25,'#fff8e4');oval(c,x-.6,-30.1,.45,.55,'#ffd89499');}
      }
      oval(c,-3.4,-25.8,4.0,2.8,'#fff9eecc');oval(c,3.4,-25.8,4.0,2.8,'#fff9eecc');
      c.beginPath();c.moveTo(-2.1,-27.7);c.quadraticCurveTo(0,-29,2.1,-27.7);c.quadraticCurveTo(.9,-25.5,0,-25.9);c.quadraticCurveTo(-.9,-25.5,-2.1,-27.7);c.closePath();c.fillStyle='#ff7286';c.fill();
      curve(c,[0,-25.6,-.5,-23.4,-2,-23.7,-3,-24.4],'#7a382c',.8);
      curve(c,[0,-25.6,.5,-23.4,2,-23.7,3,-24.4],'#7a382c',.8);
      for(const side of [-1,1]){
        oval(c,side*10,-27,2.8,1.2,'#ff8ca066');
        line(c,[[side*10,-28.2],[side*16.5,-29.1]],'#fff8e6ba',.75);
      }
      curve(c,[-10,-38,-8,-40,-5,-40.5,-3,-40],'#fff9e6a8',1.1);
    }finally{c.restore();}
    if(v.happy)star(c,20,-46,4,v.light);
    return true;
  }finally{c.restore();}
}
