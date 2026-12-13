// Physical supports remain the engine's original rectangles: no raised rim,
// rotated landing surface, extra collision or independent animation clock.
const finite=Number.isFinite;
const valid=p=>p&&['ground','book','shelf'].includes(p.kind||'shelf')&&
  [p.x,p.y,p.w,p.h].every(finite)&&p.w>0&&p.h>0&&p.x+p.w<Number.MAX_VALUE;
const grad=(c,x0,y0,x1,y1,stops)=>{const g=c.createLinearGradient(x0,y0,x1,y1);stops.forEach(([at,color])=>g.addColorStop(at,color));return g;};

/** 绘制书册封皮、奶油书页与鎏金包角细节。 */
function cover(c,p,moving,left,right) {
  const y=p.y,w=p.w,h=p.h;
  c.fillStyle=grad(c,0,y,0,y+h,[[0,moving?'#78aff2':'#d4925c'],[.24,moving?'#2c56b8':'#9c6444'],[.85,moving?'#183078':'#182e70'],[1,'#0c1944']]);
  c.fillRect(p.x,y,w,h);
  if(moving) {
    // Woven spine, layered cream paper: all detail BELOW collision top.
    c.fillStyle=grad(c,0,y+5,0,y+h,[[0,'#fffaf0'],[.58,'#f5deb4'],[1,'#d4ab74']]);
    c.fillRect(p.x+5,y+5,w-10,Math.max(0,h-8));
    for(let row=0;row<3;row++){
      c.fillStyle=row===0?'#ffffffcc':'#b88c5c78';
      c.fillRect(p.x+8,y+7+row*3,w-16,.8);
    }
    c.fillStyle='#d8224a';c.fillRect(p.x+4,y+5,5,Math.max(0,h-5));
    c.fillStyle='#ffd86b';
    for(const x of [p.x+4,p.x+w-9]){
      c.fillRect(x,y+3,5,3);
      c.fillRect(x,y+h-5,5,3);
    }
  }else{
    const start=Math.floor((left-p.x)/77)*77+p.x;
    for(let x=start,i=0;x<right&&i<90;x+=77,i++){
      c.fillStyle=i%2?'#ffe4a422':'#0a163e28';c.fillRect(x+2,y+4,Math.min(70,right-x),Math.min(h-4,18));
      c.fillStyle='#ffd86b66';c.fillRect(x+6,y+Math.min(h-2,11),Math.min(51,right-x-8),.8);
    }
    if(h>13){c.fillStyle='#ffd86b';for(const x of [p.x+6,p.x+w-10])c.fillRect(x,y+6,4,Math.min(7,h-6));}
  }
  // A 1px truthful landing line, strictly y = physical surface.
  c.fillStyle=moving?'#fffaf0':'#ffe4a4';c.fillRect(p.x,y,p.w,Math.min(1,h));
}

/** 绘制第四章《鲸落图书馆》高对比精装书页与书架平台。 */
export function drawLibraryPlatform(c,p,{camera=0,viewWidth=Infinity}={}) {
  if(!c||typeof c.save!=='function'||typeof c.restore!=='function'||typeof c.rect!=='function'||
     !valid(p)||!finite(camera)||(!finite(viewWidth)&&viewWidth!==Infinity)||viewWidth<=0)return false;
  if(p.x+p.w<camera-80||p.x>camera+viewWidth+80)return true;
  let saved=false,success=false;
  try{
    c.save();saved=true;c.beginPath();c.rect(p.x,p.y,p.w,p.h);c.clip();
    cover(c,p,p.kind==='book',Math.max(p.x,camera-80),Math.min(p.x+p.w,camera+viewWidth+80));success=true;
  }catch{success=false;}finally{if(saved)try{c.restore();}catch{success=false;}}
  return success;
}
