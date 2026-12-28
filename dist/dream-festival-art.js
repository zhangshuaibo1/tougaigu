// 四季节庆矢量置景、十位节庆使者、礼盒信物与礼帽纯表现层绘制（零绿底，午夜皇家蓝与暖金绯红高对比配色）。
const TAU=Math.PI*2;
const FONT='system-ui, -apple-system, BlinkMacSystemFont, "Noto Sans SC", "Source Han Sans SC", sans-serif';
const themes={
  halloween:{sky:['#0e0b29','#39235e'],horizon:'#9c5269',mist:'#bfd6ff',ground:'#0e1b40',edge:'#8cb6f8',light:'#ffd875',spirit:'#a8dcff',accent:'#ffb078',motif:'festival'},
  thanksgiving:{sky:['#10102a','#43345f'],horizon:'#ac6b52',mist:'#c6dcff',ground:'#0f1d44',edge:'#92bcf8',light:'#ffd878',spirit:'#ffe2b8',accent:'#ffa668',motif:'festival'},
  christmas:{sky:['#06132c','#1d416f'],horizon:'#638db3',mist:'#c2dcff',ground:'#0d1c42',edge:'#cce4ff',light:'#ffe498',spirit:'#a8e0ff',accent:'#ff7a92',motif:'festival'},
  newyear:{sky:['#060e2b','#1c316a'],horizon:'#6d5182',mist:'#c0d6ff',ground:'#0e1c46',edge:'#9cc2fc',light:'#ffe28a',spirit:'#bce2ff',accent:'#ffa8d2',motif:'festival'},
  spring:{sky:['#150d2d','#522349'],horizon:'#b95446',mist:'#c8dcff',ground:'#101c44',edge:'#9ec0fa',light:'#ffe088',spirit:'#ffe4be',accent:'#ff7488',motif:'festival'},
  lantern:{sky:['#0b0f2a','#38245b'],horizon:'#ba6364',mist:'#c4daff',ground:'#0f1d44',edge:'#98befa',light:'#ffe092',spirit:'#c8e2ff',accent:'#ff9ab8',motif:'festival'},
  valentine:{sky:['#190f32','#542b61'],horizon:'#ac5e89',mist:'#c8dcff',ground:'#101d46',edge:'#a2c4fc',light:'#ffe2b0',spirit:'#d8e8ff',accent:'#ff8eb4',motif:'festival'},
  dragonboat:{sky:['#04112a','#123e64'],horizon:'#397c9d',mist:'#bad8ff',ground:'#0d1e44',edge:'#96c2fc',light:'#ffe092',spirit:'#a4dcff',accent:'#ffa87c',motif:'festival'},
  qixi:{sky:['#0c0c37','#312771'],horizon:'#7568a9',mist:'#c0d6ff',ground:'#0e1b46',edge:'#9ec2fc',light:'#ffe4a2',spirit:'#c4e6ff',accent:'#ffb4dc',motif:'festival'},
  midautumn:{sky:['#0b1231','#213266'],horizon:'#aa7a60',mist:'#c2dcff',ground:'#0e1e46',edge:'#9ec4fc',light:'#ffe498',spirit:'#c2e4ff',accent:'#ffba8c',motif:'festival'},
};
/** 根据节庆 ID 返回对应的午夜皇家蓝天空与暖光主题色盘副本。 */
export function getFestivalTheme(id){return {...(themes[id]||themes.halloween),sky:[...(themes[id]||themes.halloween).sky]};}
export const FESTIVAL_VISUAL_IDS=Object.freeze(Object.keys(themes));
const outfits={
  halloween:{coat:'#ffa434',scarf:'#ffe888',trim:'#fff6dc'},thanksgiving:{coat:'#ffb238',scarf:'#ff6848',trim:'#fff7dc'},
  christmas:{coat:'#ff2e52',scarf:'#fffbf2',trim:'#ffe898'},newyear:{coat:'#ffac34',scarf:'#ffe892',trim:'#fff9e6'},
  spring:{coat:'#ff3842',scarf:'#ffe074',trim:'#fff6d2'},lantern:{coat:'#ffba42',scarf:'#ff6e92',trim:'#fff8e4'},
  valentine:{coat:'#ff88ac',scarf:'#ff3e6c',trim:'#fff9fc'},dragonboat:{coat:'#ffa034',scarf:'#ffe88a',trim:'#fff8ec'},
  qixi:{coat:'#ff98b8',scarf:'#ffeaa8',trim:'#fff8fe'},midautumn:{coat:'#ffc63e',scarf:'#fff4ba',trim:'#fffbe8'},
  starlight:{coat:'#ffd248',scarf:'#ff5478',trim:'#fffdf0'},
};
/** 根据衣橱装扮 ID 返回阿拾与使者共用的大衣、围巾与滚边高对比色板。 */
export function getOutfitPalette(id){return outfits[id]||{coat:'#fffbf2',scarf:'#ff2e55',trim:'#fff4cc'};}
const ellipse=(c,x,y,rx,ry,color,rotation=0)=>{c.beginPath();c.ellipse(x,y,rx,ry,rotation,0,TAU);c.fillStyle=color;c.fill();};
const line=(c,points,color,width=2)=>{c.beginPath();points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.strokeStyle=color;c.lineWidth=width;c.stroke();};
const box=(c,x,y,w,h,r,fill,stroke)=>{c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=1.5;c.stroke();}};
const star=(c,x,y,r,color)=>{c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x+r*.23,y-r*.23,x+r,y);c.quadraticCurveTo(x+r*.23,y+r*.23,x,y+r);c.quadraticCurveTo(x-r*.23,y+r*.23,x-r,y);c.quadraticCurveTo(x-r*.23,y-r*.23,x,y-r);c.fillStyle=color;c.fill();};
/** 绘制情人节与团圆餐椅上的饱满心形装饰。 */
function heart(c,x,y,size,color){c.save();c.translate(x,y);c.scale(size/12,size/12);c.beginPath();c.moveTo(0,10);c.bezierCurveTo(-19,-1,-11,-15,0,-6);c.bezierCurveTo(11,-15,19,-1,0,10);c.fillStyle=color;c.fill();c.restore();}
/** 绘制节庆舞台飘落的暖金枫叶与桂叶剪影图元。 */
function leaf(c,x,y,size,color,rotation=0){c.save();c.translate(x,y);c.rotate(rotation);c.beginPath();c.moveTo(0,-size);c.lineTo(size*.3,-size*.45);c.lineTo(size*.75,-size*.55);c.lineTo(size*.55,-size*.05);c.lineTo(size,0);c.lineTo(size*.35,size*.4);c.lineTo(0,size*.5);c.lineTo(-size*.35,size*.4);c.lineTo(-size,0);c.lineTo(-size*.55,-size*.05);c.lineTo(-size*.75,-size*.55);c.lineTo(-size*.3,-size*.45);c.closePath();c.fillStyle=color;c.fill();line(c,[[0,-size*.6],[0,size*.7]],'#fff4d270',1);c.restore();}
/** 绘制万圣夜南瓜灯笼的暖橙渐变瓜身与烛光笑脸。 */
function pumpkin(c,x,y,size,t=0,lit=true){c.save();c.translate(x,y);const g=c.createLinearGradient(0,-size,0,size*.2);g.addColorStop(0,'#eba267');g.addColorStop(1,'#c85c32');ellipse(c,0,-size*.53,size,size*.74,g);for(const offset of [-.4,0,.4]){c.beginPath();c.ellipse(offset*size,-size*.53,size*.38,size*.72,0,0,TAU);c.strokeStyle='#8c382259';c.lineWidth=1.3;c.stroke();}line(c,[[0,-size*1.18],[2,-size*1.48],[size*.2,-size*1.57]],'#ffd86b',size*.15);c.fillStyle=lit?'#fff0b2':'#243878';for(const side of [-1,1]){c.beginPath();c.moveTo(side*size*.55,-size*.7);c.lineTo(side*size*.2,-size*.72);c.lineTo(side*size*.37,-size*.43);c.fill();}c.beginPath();c.moveTo(-size*.58,-size*.25);c.quadraticCurveTo(0,size*.2,size*.58,-size*.25);c.lineTo(size*.28,-size*.15);c.lineTo(size*.13,-size*.3);c.lineTo(-size*.08,-size*.12);c.lineTo(-size*.3,-size*.29);c.closePath();c.fill();if(lit){c.globalAlpha=.38+Math.sin(t*2)*.05;const glow=c.createRadialGradient(0,-size*.4,1,0,-size*.4,size*2);glow.addColorStop(0,'#ffd87845');glow.addColorStop(1,'#ffd87800');c.fillStyle=glow;c.fillRect(-size*2,-size*2.4,size*4,size*4);}c.restore();}
/** 绘制随微风轻摆的朱红与暖杏宫灯图元。 */
function lantern(c,x,y,size,color,t=0){c.save();c.translate(x,y);c.rotate(Math.sin(t*.8+x)*.04);line(c,[[0,-size*2],[0,-size]],'#ffe4a299',1.1);ellipse(c,0,0,size*.75,size,color);for(const offset of [-.35,0,.35]){c.beginPath();c.ellipse(offset*size,0,size*.35,size,0,0,TAU);c.strokeStyle='#fff4cc70';c.lineWidth=1;c.stroke();}box(c,-size*.5,-size-2,size,5,2,'#ffd86b');box(c,-size*.5,size-2,size,5,2,'#ffd86b');line(c,[[0,size],[0,size*1.55]],'#ffd86b',2);ellipse(c,0,size*1.5,3,6,'#ff5c7c');c.restore();}
/** 绘制系有丝带蝴蝶结的节庆礼盒装饰图元。 */
function gift(c,x,y,size,color,trim){box(c,x-size,y-size*1.5,size*2,size*1.5,3,color,trim);box(c,x-size-2,y-size*1.65,size*2+4,5,2,trim);line(c,[[x,y-size*1.65],[x,y]],trim,3);c.beginPath();c.ellipse(x-4,y-size*1.65-3,5,3,-.45,0,TAU);c.ellipse(x+4,y-size*1.65-3,5,3,.45,0,TAU);c.strokeStyle=trim;c.lineWidth=2;c.stroke();}
/** 绘制跨年钟楼香槟金外圈表盘与随时间推进的皇家蓝/绯红指针图元。 */
function clock(c,x,y,r,t){ellipse(c,x,y,r,r,'#ffd86b');ellipse(c,x,y,r-3.5,r-3.5,'#fffaf0');for(let i=0;i<12;i++){const a=i*TAU/12;line(c,[[x+Math.sin(a)*(r-9),y-Math.cos(a)*(r-9)],[x+Math.sin(a)*(r-5.5),y-Math.cos(a)*(r-5.5)]],'#b8823c',1.1);}line(c,[[x,y-r*.55],[x,y],[x+r*.4,y+r*.2]],'#183078',2.4);const a=t*.3;line(c,[[x,y],[x+Math.sin(a)*(r-8),y-Math.cos(a)*(r-8)]],'#ff3860',1.2);ellipse(c,x,y,2.2,2.2,'#ff3860');}
/** 绘制情人节粉白花瓣玫瑰花枝（花茎采用紫罗兰暖金，零绿偏色）。 */
function rose(c,x,y,size){line(c,[[x,y],[x-2,y-size*2.4]],'#c89278',2);ellipse(c,x-6,y-size,8,3,'#ffd898',-.4);ellipse(c,x+5,y-size*1.6,7,3,'#ffe2aa',.4);for(let i=0;i<5;i++){const a=i*TAU/5;ellipse(c,x+Math.cos(a)*size*.4,y-size*2.5+Math.sin(a)*size*.3,size*.6,size*.48,'#ff7aa2',i*.8%1);}ellipse(c,x,y-size*2.5,size*.45,size*.4,'#fff4f8');}
/** 绘制七夕银汉鹊桥旁振翅飞翔的皇家蓝白喜鹊图元。 */
function magpie(c,x,y,s,t){c.save();c.translate(x,y);c.scale(s,s);ellipse(c,0,0,9,5,'#fffaf0');ellipse(c,5,-4,5,5,'#183078');line(c,[[-5,2],[-18,11]],'#9ec8ff',4);c.beginPath();c.moveTo(-3,-1);c.quadraticCurveTo(-13,-16-Math.sin(t*5)*4,-16,-5);c.quadraticCurveTo(-8,4,2,0);c.fillStyle='#3b66c8';c.fill();ellipse(c,7,-5,1.1,1.1,'#ffd86b');line(c,[[10,-3],[14,-2]],'#ffd86b',1.6);c.restore();}
/** 绘制元宵与中秋花灯旁的糯白玉兔图元。 */
function rabbit(c,x,y,s,t){c.save();c.translate(x,y);c.scale(s,s);ellipse(c,0,-10,18,12,'#fffaf2');ellipse(c,10,-22,12,12,'#fffdf8');ellipse(c,7,-40,4,16,'#fffdf8',-.12);ellipse(c,17,-40,4,15,'#fff6ec',.15);ellipse(c,7,-40,1.7,11,'#ff94b2',-.12);ellipse(c,17,-40,1.7,10,'#ff94b2',.15);ellipse(c,14,-23,2,Math.sin(t*1.2)>.98?.3:2.5,'#183078');ellipse(c,22,-20,2,1.5,'#ff6b8b');ellipse(c,-16,-7,6,6,'#ffffff');ellipse(c,3,-1,10,3,'#8cb8f8');c.restore();}

/** 绘制十幕四季节庆关卡的主题远景建筑群与灯彩装置。 */
export function drawFestivalArchitecture(game,c,t){
  const id=game.festivalId,th=game.level.theme,mid=game.level.width*.52;c.save();
  if(id==='halloween'){
    c.globalAlpha=.82;
    for(const [x,w,h] of [[510,230,235],[1320,290,290]]){box(c,x,560-h,w,h,12,'#162c6e','#8cb8ff55');c.beginPath();c.moveTo(x-25,560-h);c.lineTo(x+w*.5,560-h-120);c.lineTo(x+w+25,560-h);c.closePath();c.fillStyle='#244298';c.fill();for(const xx of [x+w*.25,x+w*.7]){box(c,xx-18,500-h,36,64,18,'#ffd86b45','#ffe49c99');line(c,[[xx,507-h],[xx,560-h]],'#162c6eaa',2);}box(c,x+w*.44,450,44,110,22,'#ff9e4838','#ffd86b66');}
    line(c,[[420,250],[850,205],[1270,255],[1700,200]],'#9ec8ff59',2);
    for(let i=0;i<9;i++){const x=470+i*147,y=228+Math.sin(i*.7)*23;star(c,x,y,6,th.light+'c4');}
  }else if(id==='thanksgiving'){
    for(let i=0;i<6;i++){const x=400+i*300;line(c,[[x,560],[x+Math.sin(i)*20,240+i%2*25]],'#9e6848',15);for(let j=0;j<8;j++){leaf(c,x+Math.sin(j*2.3)*83,260+Math.cos(j*1.9)*55,38,[th.light+'aa','#ff7c5caa','#ffb468aa'][j%3],j);}}
    box(c,mid-190,496,380,25,10,'#b87448','#ffd86b99');for(const x of [mid-150,mid+150])box(c,x,516,16,44,4,'#9e623e');for(let i=0;i<5;i++){ellipse(c,mid-130+i*65,490,24,7,'#fff6e4');pumpkin(c,mid-10,490,19,t);}
  }else if(id==='christmas'){
    for(const x of [570,1360,2000]){for(let j=0;j<4;j++){const y=275+j*52,spread=45+j*20;c.beginPath();c.moveTo(x,y-55);c.lineTo(x-spread,y+55);c.quadraticCurveTo(x,y+75,x+spread,y+55);c.closePath();c.fillStyle=j%2?'#284ca8':'#1d3884';c.fill();line(c,[[x-spread*.8,y+44],[x,y+53],[x+spread*.8,y+44]],'#fffaf0cc',8);for(let k=-1;k<=1;k++)ellipse(c,x+k*spread*.55,y+36,3.2,3.2,k%2?th.light:'#ff3860');}star(c,x,204,15,th.light);box(c,x-11,500,22,60,3,'#9e6848');}
    box(c,mid-135,350,270,200,15,'#1b3682','#9ec8ff66');box(c,mid-160,344,320,20,8,'#fffaf0');clock(c,mid,396,30,t);for(const x of [mid-88,mid+75])box(c,x,450,32,70,5,th.light+'45',th.light+'99');
  }else if(id==='newyear'){
    for(const [x,r] of [[650,65],[1370,89],[1960,57]]){box(c,x-r*.7,330,r*1.4,220,9,'#183078','#ffd86b66');clock(c,x,337,r,t);line(c,[[x,405],[x,485]],'#ffd86b99',3);ellipse(c,x,490,19,27,th.light+'80');}
    for(let i=0;i<4;i++){const x=500+i*450,y=125+i%2*45;for(let ray=0;ray<12;ray++){const a=ray*TAU/12;line(c,[[x+Math.cos(a)*28,y+Math.sin(a)*28],[x+Math.cos(a)*48,y+Math.sin(a)*48]],[th.light,th.accent,th.spirit][i%3]+'88',1.7);}}
  }else if(id==='spring'){
    for(const x of [500,1300,2100]){line(c,[[x-120,560],[x-120,290]],'#d8224a',18);line(c,[[x+120,560],[x+120,290]],'#d8224a',18);line(c,[[x-150,300],[x,270],[x+150,300]],'#ff3860',18);line(c,[[x-150,290],[x,260],[x+150,290]],'#ffd86b',4);box(c,x-73,293,146,42,5,'#c81e44','#ffd86b');c.font=`bold 21px ${FONT}`;c.fillStyle='#fffaf0';c.textAlign='center';c.fillText('新 岁 安 好',x,321);lantern(c,x-94,360,21,'#ff3860',t);lantern(c,x+94,360,21,'#ff3860',t);}
  }else if(id==='lantern'){
    c.strokeStyle='#9ec8ff66';c.lineWidth=3;c.beginPath();c.moveTo(300,560);c.bezierCurveTo(760,310,1280,310,1760,560);c.stroke();
    for(let i=0;i<12;i++){const x=290+i*165,y=145+(i*47%150);lantern(c,x,y,15+i%3*4,['#ff6b98cc','#ffaa5ccc','#ffd86bcc'][i%3],t);}
    for(let i=0;i<7;i++){const x=380+i*270,y=530;ellipse(c,x,y,34,5,th.accent+'40');lantern(c,x,y-40,12,th.light+'b8',t);}
  }else if(id==='valentine'){
    for(const x of [540,1320,1940]){c.strokeStyle='#ffb4d266';c.lineWidth=6;c.beginPath();c.moveTo(x-95,560);c.lineTo(x-95,340);c.bezierCurveTo(x-95,235,x+95,235,x+95,340);c.lineTo(x+95,560);c.stroke();for(let i=0;i<10;i++){const a=Math.PI+i*Math.PI/9;heart(c,x+Math.cos(a)*95,335+Math.sin(a)*85,10,th.accent+'c0');}}
    for(let i=0;i<14;i++)rose(c,370+i*137,555,9+i%3*2);
    for(const x of [800,1670]){box(c,x-29,450,58,68,11,'#ff5c8a','#fff6fa');line(c,[[x-18,475],[x+18,475]],'#183078',4);heart(c,x,498,9,'#fffaf0');line(c,[[x,520],[x,560]],'#ffd86b',7);}
  }else if(id==='dragonboat'){
    c.fillStyle='#6caeff24';c.fillRect(320,475,1700,90);for(let i=0;i<9;i++){c.beginPath();for(let x=250;x<2100;x+=30){const y=490+i*8+Math.sin(x/95+t+i)*3;x===250?c.moveTo(x,y):c.lineTo(x,y);}c.strokeStyle=th.spirit+'30';c.lineWidth=1;c.stroke();}
    for(let i=0;i<10;i++){const x=350+i*192;for(let j=0;j<4;j++){line(c,[[x+j*7,560],[x+j*9-14,440-j*13]],'#78aef899',2);ellipse(c,x+j*9-14,430-j*13,4,20,'#ffe098bb',.1);}}
    for(const x of [430,1450,2050]){line(c,[[x,560],[x,280]],'#9ec8ff',5);c.beginPath();c.moveTo(x,284);c.lineTo(x+85,309);c.lineTo(x,335);c.closePath();c.fillStyle='#ff5c7cd0';c.fill();star(c,x+30,309,8,th.light);}
  }else if(id==='qixi'){
    c.save();c.globalAlpha=.52;for(let i=0;i<20;i++){const x=350+i*98,y=275-Math.sin(i/19*Math.PI)*100;ellipse(c,x,y,42,13,th.spirit+'3a');star(c,x,y-12,5,th.light);}c.restore();
    for(let i=0;i<7;i++)magpie(c,480+i*227,220+Math.sin(i*.8)*58,1.5,t+i);
    for(let i=0;i<8;i++){const x=550+i*205;line(c,[[x,280],[x,335+i%3*26]],th.accent+'70',1);star(c,x,340+i%3*26,8,th.light+'cc');}
  }else if(id==='midautumn'){
    const x=mid,y=182;ellipse(c,x,y,106,106,'#ffe8b228');ellipse(c,x,y,83,83,'#fff0c4dd');ellipse(c,x-26,y-10,20,24,'#e8c88c40');ellipse(c,x+35,y+33,17,12,'#e8c88c40');
    for(const xx of [540,1450,1990]){line(c,[[xx,560],[xx+14,332]],'#9e6848',12);for(let i=0;i<9;i++){ellipse(c,xx+Math.sin(i*2.3)*65,330+Math.cos(i*1.8)*45,43,26,'#f2b858aa');star(c,xx+Math.sin(i*2.3)*67,327+Math.cos(i*1.8)*47,3.2,'#fffaf0cc');}}
    rabbit(c,mid+45,557,1.2,t);
  }
  c.restore();
}

/** 在避开深渊与机关的地面安全区间内摆放万圣夜南瓜灯摆件。 */
function drawHalloweenGroundProps(game,c,t){
  const level=game.level,anchor=game.capActivity?.layout?.anchor;
  const clear=[{...level.spawn,r:68},{...level.exit,r:112},
    ...(level.plates||[]).map(p=>({x:p.x+p.w/2,y:p.y,r:p.w/2+25})),
    ...(level.pads||[]).map(p=>({x:p.x+p.w/2,y:p.y,r:p.w/2+30})),
    ...(level.checkpoints||[]).map(p=>({...p,r:55})),
    ...(level.npcs||[]).map(p=>({...p,r:80})),
    ...(anchor?[{...anchor,r:74}]:[])];
  const left=Math.max(0,Math.floor((game.camera-150)/320)),right=Math.min(Math.ceil(level.width/320),Math.ceil((game.camera+game.viewWidth+150)/320));
  for(let i=left;i<right;i++){
    const x=150+i*320,y=559,size=11+i%3*3;
    if(!level.platforms.some(p=>p.kind==='ground'&&p.y===560&&x-size-8>=p.x&&x+size+8<=p.x+p.w))continue;
    if(level.platforms.some(p=>p.solid&&p.kind!=='ground'&&x+size>p.x&&x-size<p.x+p.w&&p.y<y&&p.y+p.h>y-size*2))continue;
    if(clear.some(zone=>Math.hypot(x-zone.x,y-zone.y)<zone.r+size+10))continue;
    c.save();c.globalAlpha=.82;pumpkin(c,x,y,size,game.options.reducedMotion?0:t);c.restore();
  }
}

/** 绘制节庆关卡地面的应景彩灯、礼盒、春联与玉兔点缀。 */
export function drawFestivalProps(game,c,t){
  const id=game.festivalId||game.season?.id;if(!themes[id])return;
  if(id==='halloween'){drawHalloweenGroundProps(game,c,t);return;}
  const left=Math.max(0,Math.floor((game.camera-130)/185)),right=Math.min(Math.ceil(game.level.width/185),Math.ceil((game.camera+game.viewWidth+130)/185));
  for(let i=left;i<right;i++){
    const x=95+i*185,y=559; c.save();c.globalAlpha=.92;
    if(id==='thanksgiving'){leaf(c,x,y-4,17,'#ffb066',i);if(i%3===0)gift(c,x+24,y,13,'#d87c48','#ffe49c');}
    else if(id==='christmas'){gift(c,x,y,14+i%2*3,['#ff3860','#3b6ee0','#ffaa48'][i%3],'#fffaf0');if(i%2)ellipse(c,x+25,y-1,13,5,'#fffaf0');}
    else if(id==='newyear'){star(c,x,y-12,10,'#ffd86b');if(i%3===0)clock(c,x+36,y-24,23,t);}
    else if(id==='spring'){lantern(c,x,y-31,16,'#ff3860',t);if(i%2===0){box(c,x+20,y-24,23,23,2,'#e0244c','#ffd86b');c.fillStyle='#fffaf0';c.font=`bold 14px ${FONT}`;c.textAlign='center';c.fillText('福',x+32,y-7);}}
    else if(id==='lantern'){lantern(c,x,y-30,14,i%2?'#ff78a8':'#ffb85c',t);}
    else if(id==='valentine'){rose(c,x,y,7+i%3*2);heart(c,x+26,y-16,9,'#ff7aa8');}
    else if(id==='dragonboat'){c.beginPath();c.moveTo(x,y-30);c.lineTo(x-17,y-3);c.lineTo(x+16,y-3);c.closePath();c.fillStyle='#ffba58';c.fill();line(c,[[x-11,y-20],[x+11,y-10],[x-12,y-4]],'#fffaf0',2);}
    else if(id==='qixi'){star(c,x,y-19,10,'#ffe49c');if(i%3===0)magpie(c,x+32,y-12,.75,t);}
    else if(id==='midautumn'){ellipse(c,x,y-9,15,9,'#e09a58');ellipse(c,x,y-11,11,6,'#ffd888');star(c,x,y-11,4,'#b85e32');if(i%4===0)rabbit(c,x+37,y,.6,t);}
    c.restore();
  }
}

/** 绘制节庆关卡飘雪、落叶、花瓣与星屑天气粒子层。 */
export function drawFestivalWeather(game,c,w,h,t){
  const id=game.festivalId||game.season?.id;if(!themes[id]||id==='halloween')return;const th=getFestivalTheme(id),count=game.options.reducedMotion?6:25;c.save();
  for(let i=0;i<count;i++){
    const speed=.3+(i%4)*.13,tt=game.options.reducedMotion?0:t;
    const x=((i*137+Math.sin(tt*.25+i)*35-game.camera*.12)%(w+90)+w+90)%(w+90)-45;
    const y=(i*91+tt*9*speed)%580;
    c.globalAlpha=.2+(i%4)*.08;
    if(id==='thanksgiving')leaf(c,x,y,4+i%3,th.accent,tt*.3+i);
    else if(id==='christmas'){ellipse(c,x,y,1.2+i%3*.7,1.2+i%3*.7,'#fffaf0');if(i%5===0){line(c,[[x-4,y],[x+4,y]],'#ffffff',1);line(c,[[x,y-4],[x,y+4]],'#ffffff',1);}}
    else if(id==='valentine')heart(c,x,y,3+i%3,th.accent);
    else if(id==='spring'){c.fillStyle=i%2?th.light:'#ff3860';c.fillRect(x,y,3,7);}
    else if(id==='dragonboat'){ellipse(c,x,y,1,4,th.spirit,-.3);}
    else if(id==='midautumn'){star(c,x,y,2+i%3,th.light);}
    else star(c,x,y,2+i%3,th.light);
  }
  c.restore();
}

/** 绘制节庆关卡中可收集的高对比悬浮心意礼物与名称提示。 */
export function drawFestivalGift(game,c,m,t){
  const th=game.level.theme,id=game.festivalId,y=m.y+(game.options.reducedMotion?0:Math.sin(t*2+m.x)*5);c.save();
  const halo=c.createRadialGradient(m.x,y,2,m.x,y,48);halo.addColorStop(0,th.accent+'52');halo.addColorStop(1,th.accent+'00');c.fillStyle=halo;c.fillRect(m.x-50,y-50,100,100);
  c.translate(m.x,y);c.rotate(game.options.reducedMotion?0:Math.sin(t+m.x)*.06);
  if(id==='halloween'){box(c,-12,-9,24,18,8,'#ffaa52','#fff6dc');for(const side of [-1,1]){c.beginPath();c.moveTo(side*10,-5);c.lineTo(side*22,-11);c.lineTo(side*22,10);c.lineTo(side*10,5);c.closePath();c.fillStyle='#ff5c8a';c.fill();}star(c,0,0,6,'#fffaf0');}
  else if(id==='thanksgiving'){leaf(c,0,0,19,'#ffc468');box(c,-7,-4,14,15,5,'#d86e44','#fff6dc');}
  else if(id==='christmas')gift(c,0,12,17,'#ff3860','#fffaf0');
  else if(id==='newyear')clock(c,0,0,20,t);
  else if(id==='spring'){box(c,-15,-20,30,40,4,'#e0244c','#ffd86b');c.fillStyle='#fffaf0';c.font=`bold 20px ${FONT}`;c.textAlign='center';c.fillText('福',0,8);}
  else if(id==='lantern')lantern(c,0,0,17,'#ff6b98',t);
  else if(id==='valentine'){box(c,-18,-13,36,26,4,'#fff6fa','#ffb4d0');line(c,[[-16,-10],[0,2],[16,-10]],'#ff4d79',1.5);heart(c,0,4,7,'#ff3868');}
  else if(id==='dragonboat'){c.beginPath();c.moveTo(0,-24);c.quadraticCurveTo(-29,0,-20,18);c.lineTo(20,18);c.quadraticCurveTo(28,-2,0,-24);c.fillStyle='#ffbe58';c.fill();line(c,[[-18,-2],[18,12],[-17,15]],'#fffaf0',2.5);line(c,[[0,-24],[0,-31]],'#ffd86b',2);}
  else if(id==='qixi'){ellipse(c,0,1,17,10,'#5c82e6');for(let i=0;i<5;i++){c.beginPath();c.ellipse(0,0,14,8,0,0,TAU);c.strokeStyle=i%2?'#ffd86b':'#fffaf0';c.lineWidth=1.5;c.stroke();c.translate(0,-2);}star(c,0,-7,7,'#ffd86b');}
  else if(id==='midautumn'){ellipse(c,0,1,23,17,'#d88a48');ellipse(c,0,-3,21,14,'#ffd078');for(let i=0;i<8;i++){const a=i*TAU/8;ellipse(c,Math.cos(a)*16,-3+Math.sin(a)*9,3,3,'#c87438');}star(c,0,-3,8,'#fffaf0');}
  c.restore();star(c,m.x+28,y-20,3.2,th.light);
  if(game.compassTime>0||Math.hypot((game.form==='soul'?game.soul.x:game.body.x)-m.x,(game.form==='soul'?game.soul.y:game.body.y-35)-m.y)<120){c.save();c.font=`11px ${FONT}`;c.textAlign='center';c.fillStyle=th.light;c.fillText(m.name||'节日礼物',m.x,y+39);c.restore();}
}

/** 绘制十位四季节庆使者的 2D 高对比立绘角色与对话气泡提示。 */
export function drawFestivalNPC(game,c,npc,t){
  const id=game.festivalId,th=game.level.theme,near=game.form==='body'&&Math.abs(game.body.x-npc.x)<98&&Math.abs(game.body.y-npc.y)<90,breath=game.options.reducedMotion?0:Math.sin(t*1.8)*1.5;c.save();c.translate(npc.x,npc.y);ellipse(c,0,2,34,8.5,'#ffe89c66');ellipse(c,0,1,25,5.5,'#070e28a8');ellipse(c,0,-58,34,48,'#fff4c424');c.translate(0,-breath);
  const palette=getOutfitPalette(id);
  if(id==='thanksgiving'){ellipse(c,-38,-41,23,38,'#d8884e',-.45);ellipse(c,-39,-47,14,25,'#ffc888',-.45);line(c,[[-43,-65],[-49,-52],[-43,-34]],'#9e583855',3);}
  if(id==='dragonboat'){c.save();c.translate(-36,-24);c.rotate(-.5);ellipse(c,0,0,12,31,'#ffe098');for(const yy of [-19,-5,10])ellipse(c,0,yy,11,5,'#3864c8');c.restore();}
  if(id==='qixi'){line(c,[[-14,-29],[-39,-1],[-52,-2]],'#9ec8ff',9);line(c,[[-19,-32],[-42,-4]],'#fffaf0',3);}
  if(id==='valentine'){c.beginPath();c.moveTo(-18,-52);c.lineTo(-48,-78);c.lineTo(-36,-25);c.lineTo(-13,-22);c.closePath();c.fillStyle='#fff6fa';c.fill();line(c,[[-45,-74],[-25,-40]],'#ffb4d0',1.5);}
  line(c,[[-11,-19],[-13,-2],[-20,-1]],'#fff6e4',5);line(c,[[11,-19],[13,-2],[20,-1]],'#fff6e4',5);
  c.beginPath();c.moveTo(-23,-60);c.quadraticCurveTo(0,-74,23,-60);c.lineTo(29,-19);c.quadraticCurveTo(0,-10,-29,-19);c.closePath();c.fillStyle=palette.coat;c.fill();line(c,[[0,-53],[0,-21]],palette.trim,2);for(const y of [-47,-35,-24])ellipse(c,3,y,2,2,palette.trim);
  line(c,[[-22,-52],[-35,-31]],palette.trim,7);line(c,[[22,-52],[33,-34+Math.sin(t*2)*3]],palette.trim,7);ellipse(c,-35,-31,5,5,'#fff6e4');ellipse(c,33,-34+Math.sin(t*2)*3,5,5,'#fff6e4');
  if(id==='halloween'){pumpkin(c,0,-53,29,t);box(c,-21,-103,42,8,4,'#26429c');c.beginPath();c.moveTo(-14,-102);c.lineTo(-4,-143);c.quadraticCurveTo(11,-139,11,-103);c.closePath();c.fillStyle='#2c4aa8';c.fill();line(c,[[-11,-110],[10,-110]],'#ffd86b',5);}
  else if(id==='newyear'){
    ellipse(c,0,-84,31,31,'#e2b888');for(const side of [-1,1]){c.beginPath();c.moveTo(side*27,-94);c.lineTo(side*30,-122);c.lineTo(side*8,-109);c.closePath();c.fillStyle='#d4a272';c.fill();ellipse(c,side*13,-84,16,19,'#fffaf0');ellipse(c,side*12,-84,8,9,'#183078');ellipse(c,side*12+1,-86,3,4,th.light);}
    c.beginPath();c.moveTo(-6,-77);c.lineTo(6,-77);c.lineTo(0,-66);c.closePath();c.fillStyle='#ffaa52';c.fill();line(c,[[-27,-83],[-3,-83],[3,-83],[27,-83]],'#ffd86b',1.5);clock(c,0,-39,13,t);star(c,0,-121,7,th.light);
  }
  else {
    const fur={thanksgiving:'#e89e64',christmas:'#eab484',spring:'#ff9488',dragonboat:'#ffe0b8',qixi:'#fff6fc',lantern:'#fffaf2',midautumn:'#fffbf4',valentine:'#fff6fa'}[id]||'#fff2dc';
    if(id==='thanksgiving'||id==='christmas'||id==='spring'||id==='dragonboat'){for(const side of [-1,1]){ellipse(c,side*25,-105,id==='christmas'?11:10,id==='christmas'?18:12,fur,side*.5);ellipse(c,side*25,-106,5,8,'#ffc8b8',side*.5);}}
    if(id==='christmas'){for(const side of [-1,1]){line(c,[[side*18,-108],[side*21,-132],[side*15,-145]],'#d49c68',4);line(c,[[side*21,-128],[side*33,-137],[side*34,-145]],'#d49c68',3);}}
    if(id==='lantern'){for(const side of [-1,1]){ellipse(c,side*14,-122,7,25,fur,side*.14);ellipse(c,side*14,-123,3,17,'#ff9cb8',side*.14);}}
    if(id==='valentine'){c.beginPath();c.moveTo(-30,-87);c.lineTo(-11,-114);c.lineTo(25,-105);c.lineTo(34,-76);c.lineTo(10,-58);c.lineTo(-23,-66);c.closePath();c.fillStyle=fur;c.fill();line(c,[[-29,-87],[1,-79],[25,-104]],'#ffb8d2',1);}
    else{ellipse(c,0,-83,29,27,fur);ellipse(c,-24,-84,6,8,fur);ellipse(c,24,-84,6,8,fur);}
    if(id==='dragonboat'){ellipse(c,-12,-85,15,10,'#3864c8',-.25);ellipse(c,12,-85,15,10,'#3864c8',.25);ellipse(c,0,-71,11,10,'#fffaf0');}
    if(id==='qixi'){ellipse(c,0,-91,29,22,'#24469c');ellipse(c,0,-75,22,16,'#fffaf0');}
    if(id==='thanksgiving'||id==='christmas'||id==='spring')ellipse(c,0,-72,id==='spring'?18:14,12,'#fff8eb');
    const blink=Math.sin(t*1.4)>.985?.2:1,look=Math.max(-1,Math.min(1,(game.body.x-npc.x)/160));for(const x of [-10,10]){ellipse(c,x,-82,4.5,5.8*blink,'#162860');if(blink>.5)ellipse(c,x+look+1,-84,1.5,1.5,th.light);}ellipse(c,-20,-72,5,2.5,'#ff8ca888');ellipse(c,20,-72,5,2.5,'#ff8ca888');
    if(id==='valentine'||id==='qixi'){c.beginPath();c.moveTo(-5,-75);c.lineTo(6,-75);c.lineTo(id==='valentine'?12:3,-66);c.closePath();c.fillStyle='#ffaa58';c.fill();}
    else{ellipse(c,0,-74,id==='spring'?7:4.5,id==='christmas'?4:3,id==='christmas'?'#ff3860':'#8c4c3e');line(c,[[-5,-69],[0,-66],[5,-69]],'#9e545c',1.4);if(id==='thanksgiving')box(c,-3,-68,6,5,1,'#fffaf0');}
    if(id==='thanksgiving'){box(c,-25,-112,50,13,6,'#fff6e4');for(const x of [-15,0,15])ellipse(c,x,-117,12,13,'#fffdf8');}
    else if(id==='christmas'){c.beginPath();c.moveTo(-26,-103);c.lineTo(-5,-141);c.quadraticCurveTo(17,-143,24,-114);c.lineTo(26,-103);c.closePath();c.fillStyle='#ff3860';c.fill();box(c,-29,-109,58,13,6,'#fffaf0');ellipse(c,23,-119,9,9,'#fffaf0');}
    else if(id==='spring'){for(const x of [-23,23]){c.beginPath();c.moveTo(x,-97);c.quadraticCurveTo(x*1.6,-127,x*.7,-132);c.quadraticCurveTo(x*.8,-111,x*.6,-103);c.fillStyle='#ffd86b';c.fill();}box(c,-21,-112,42,15,7,'#e0244c');star(c,0,-106,6,'#ffd86b');}
    else if(id==='lantern'){ellipse(c,0,-110,31,11,'#ff5c8a');box(c,-24,-115,48,8,4,'#ffd86b');lantern(c,36,-27,10,'#ffaa5c',t);}
    else if(id==='valentine'){for(const x of [-25,25])ellipse(c,x,-106,12,7,'#ff88b0',x<0?-.4:.4);heart(c,0,-113,11,'#ff426c');}
    else if(id==='dragonboat'){c.beginPath();c.moveTo(-35,-103);c.lineTo(0,-134);c.lineTo(35,-103);c.closePath();c.fillStyle='#ffd068';c.fill();line(c,[[-34,-103],[34,-103]],'#fffaf0',4);}
    else if(id==='qixi'){ellipse(c,0,-108,30,8,'#4a78dc');line(c,[[-12,-112],[-19,-125]],'#e6f2ff',3);star(c,5,-117,7,'#ffd86b');}
    else if(id==='midautumn'){for(const x of [-13,13]){ellipse(c,x,-123,6,22,'#fffaf2',x*.012);ellipse(c,x,-123,2,15,'#ff94b2',x*.012);}box(c,-25,-107,50,10,5,'#4a78dc');}
  }
  c.textAlign='center';c.font=`bold 12px ${FONT}`;c.fillStyle=th.light;c.fillText(game.festival?.npc?.name||'节日朋友',0,-159);
  if(near){box(c,-38,-190,76,22,10,'#0c1840f0','#ffd86b99');c.fillStyle='#fffaf0';c.font=`11px ${FONT}`;c.fillText('Q · 聊一聊',0,-175);}
  c.restore();
}

/** 绘制阿拾穿戴节庆或晨星装扮时飘扬的后背披风细节。 */
export function drawOutfitBack(c,id,t,walking){
  const palette=getOutfitPalette(id);c.save();
  if(id==='starlight'||id==='halloween'||id==='qixi'||id==='christmas'){
    c.beginPath();c.moveTo(-13,-44);c.quadraticCurveTo(-26,-18,-30+Math.sin(t*2.6)*4,-12);c.quadraticCurveTo(-8,-8,12,-15);c.lineTo(13,-43);c.closePath();c.fillStyle=palette.coat;c.fill();line(c,[[-21,-20],[-8,-15],[8,-19]],palette.trim+'88',1.15);
    if(id==='starlight'||id==='qixi'){for(const [x,y] of [[-17,-31],[-8,-22],[3,-29]])star(c,x,y,2.2,palette.trim);}
  }
  c.restore();
}

/** 在头盖骨开合铰链局部坐标系内绘制随顶盖同步掀起的 2D 节庆礼帽。 */
export function drawOutfitHat(c,id,t){
  c.save();
  if(id==='halloween'){
    c.beginPath();c.moveTo(-28,-29);c.quadraticCurveTo(-1,-39,26,-29);c.quadraticCurveTo(-1,-20,-28,-29);c.fillStyle='#244298';c.fill();c.beginPath();c.moveTo(-17,-30);c.lineTo(-4,-67);c.quadraticCurveTo(7,-66,12,-52);c.lineTo(18,-30);c.closePath();c.fillStyle='#2e52b4';c.fill();line(c,[[-14,-36],[15,-36]],'#ffd86b',5);box(c,-3,-40,8,7,1,'#ffaa52','#fff6dc');star(c,-2,-50,3.2,'#fffaf0');
  }else if(id==='christmas'){
    c.beginPath();c.moveTo(-23,-28);c.quadraticCurveTo(-15,-62,5,-60);c.quadraticCurveTo(21,-57,25,-40);c.lineTo(23,-28);c.closePath();c.fillStyle='#ff3860';c.fill();box(c,-25,-32,50,8,4,'#fffaf0');ellipse(c,25,-42,7,7,'#fffaf0');
  }else if(id==='thanksgiving'){
    ellipse(c,0,-29,28,6,'#e0ac68');box(c,-16,-46,32,18,5,'#ecc078');line(c,[[-15,-32],[15,-32]],'#c85c38',5);leaf(c,14,-39,7,'#ffd86b',.4);
  }else if(id==='newyear'){
    c.beginPath();c.moveTo(-13,-28);c.lineTo(2,-61);c.lineTo(16,-28);c.closePath();c.fillStyle='#3b6ee0';c.fill();for(const y of [-34,-44])line(c,[[-6,y],[8,y]],'#ffe49c',3);star(c,2,-61,5,'#ffd86b');
  }else if(id==='spring'){
    box(c,-23,-36,46,10,5,'#e0244c');star(c,0,-32,6,'#ffd86b');for(const side of [-1,1]){c.beginPath();c.moveTo(side*16,-33);c.quadraticCurveTo(side*27,-51,side*18,-55);c.quadraticCurveTo(side*20,-43,side*10,-35);c.fillStyle='#ffd86b';c.fill();}
  }else if(id==='lantern'){
    box(c,-23,-35,46,8,4,'#ff5c8a');for(const x of [-18,18]){line(c,[[x,-29],[x,-16]],'#ffd86b',1.2);ellipse(c,x,-16,3,4,'#ffaa5c');}star(c,0,-38,6,'#ffd86b');
  }else if(id==='valentine'){
    line(c,[[-21,-29],[-9,-35],[12,-34],[22,-29]],'#ff94b8',4);heart(c,12,-38,7,'#ff426c');ellipse(c,-11,-35,5,3,'#ffd86b',-.4);
  }else if(id==='dragonboat'){
    c.beginPath();c.moveTo(-28,-28);c.lineTo(0,-54);c.lineTo(28,-28);c.closePath();c.fillStyle='#ffd068';c.fill();line(c,[[-27,-28],[27,-28]],'#fffaf0',3);line(c,[[-19,-30],[0,-49],[19,-30]],'#c87c38',1);
  }else if(id==='qixi'){
    line(c,[[-22,-30],[-12,-38],[0,-35],[12,-38],[22,-30]],'#a8d4ff',3);star(c,12,-40,7,'#ffd86b');ellipse(c,-11,-37,3,3,'#fffaf0');
  }else if(id==='midautumn'){
    for(const x of [-9,9]){ellipse(c,x,-47,5,19,'#fffaf2',x*.012);ellipse(c,x,-47,2,13,'#ff94b2',x*.012);}box(c,-23,-34,46,8,4,'#4a78dc');
  }else if(id==='starlight'){
    line(c,[[-21,-30],[-10,-36],[0,-32],[11,-38],[22,-29]],'#ffd86b',2.2);star(c,10,-40,6,'#fffaf0');star(c,-13,-35,3.2,'#ffd86b');
  }
  c.restore();
}

/** 在启用星光罗盘期间绘制指向最近未收集礼物、谜灯或出口的光环引导。 */
export function drawCompass(game,c,w,t){
  if(game.compassTime<=0)return;const th=game.level.theme,actor=game.form==='soul'?game.soul:{x:game.body.x,y:game.body.y-45};
  const targets=[...game.memories.filter(item=>!item.collected).map(item=>({...item,label:game.mode==='festival'?'礼物':'记忆'})),...game.lanterns.filter(item=>!item.lit).map(item=>({...item,label:'谜灯'}))];
  if(!targets.length)targets.push({...game.level.exit,y:game.level.exit.y-70,label:'出口'});
  targets.sort((a,b)=>Math.hypot(a.x-actor.x,a.y-actor.y)-Math.hypot(b.x-actor.x,b.y-actor.y));c.save();
  for(const target of targets.slice(0,3)){
    const rawX=target.x-game.camera,x=Math.max(25,Math.min(w-25,rawX)),y=Math.max(150,Math.min(500,target.y));
    c.globalAlpha=.8;c.strokeStyle=th.light;c.lineWidth=1.5;c.setLineDash([3,5]);c.beginPath();c.arc(x,y,26+Math.sin(t*2)*3,0,TAU);c.stroke();c.setLineDash([]);star(c,x,y-33,5,th.light);c.font=`11px ${FONT}`;c.fillStyle=th.light;c.textAlign='center';c.fillText((rawX<25?'← ':rawX>w-25?'→ ':'')+target.label,x,y+43);
  }
  c.restore();
}

/** 绘制节庆关卡专属礼盒台、花灯台、端午龙舟与七夕星云桥高对比平台。 */
export function drawFestivalPlatform(game,c,p,t){
  const th=game.level.theme;
  if(!['gift','lantern','dragonboat','starbridge','festival-stage'].includes(p.kind))return false;
  if(p.kind==='gift'){
    box(c,p.x,p.y,p.w,p.h+8,4,'#e0244c','#ffd86b');box(c,p.x-3,p.y-3,p.w+6,7,3,'#fffbf2');
    for(const x of [p.x+p.w*.25,p.x+p.w*.72])line(c,[[x,p.y],[x,p.y+p.h+8]],'#ffd86b',5);
    line(c,[[p.x+14,p.y+p.h+1],[p.x+p.w-14,p.y+p.h+1]],'#fff4cc',2);
  }else if(p.kind==='starbridge'){
    for(let i=0;i<5;i++)ellipse(c,p.x+p.w*(i+.5)/5,p.y+8,p.w/7,13,'#9ec8ff');
    box(c,p.x,p.y-3,p.w,8,4,'#fffaf0','#ffd86b');for(let i=0;i<4;i++)star(c,p.x+22+i*(p.w-44)/3,p.y+22+Math.sin(t+i)*2,3.2,th.light);
  }else if(p.kind==='dragonboat'){
    c.beginPath();c.moveTo(p.x-13,p.y-4);c.quadraticCurveTo(p.x+p.w/2,p.y+50,p.x+p.w+13,p.y-4);c.lineTo(p.x+p.w,p.y+24);quadraticCurveToFix(c,p);
    box(c,p.x,p.y,p.w,7,3,'#ffd98a');for(let i=0;i<5;i++){const x=p.x+20+i*(p.w-40)/4;line(c,[[x,p.y+5],[x-13,p.y+36]],'#ffe4a2',3);}
    c.save();c.translate(p.x+p.w+8,p.y-8);ellipse(c,0,0,14,14,'#eb8c48');ellipse(c,10,-2,13,7,'#ffd888');ellipse(c,3,-7,3,3,'#162860');line(c,[[-5,-13],[-9,-24]],'#fffaf0',3);line(c,[[5,-13],[8,-23]],'#fffaf0',3);line(c,[[15,2],[25,7]],'#ffe4a2',1.5);c.restore();
  }else{
    box(c,p.x,p.y,p.w,p.h+5,5,p.kind==='lantern'?'#1e367a':'#284294','#ffd86bc4');box(c,p.x-4,p.y-4,p.w+8,8,3,'#fffaf0');
    for(let i=0;i<5;i++)line(c,[[p.x+18+i*(p.w-36)/4,p.y+6],[p.x+18+i*(p.w-36)/4,p.y+p.h]],'#9ec8ff66',1);
    for(const x of [p.x+18,p.x+p.w-18])lantern(c,x,p.y+35,10,p.kind==='lantern'?'#ff78a8':'#ff3860',t);
  }
  return true;
}

/** 闭合填充端午龙舟弧形船底。 */
function quadraticCurveToFix(c,p){
  c.quadraticCurveTo(p.x+p.w/2,p.y+63,p.x,p.y+24);c.closePath();c.fillStyle='#d48248';c.fill();
}
