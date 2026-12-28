import test from 'node:test';
import assert from 'node:assert/strict';
import { DreamGame } from '../dist/dream-engine.js';
import { formatControlHint, getStageActions, getStageObjective } from '../dist/dream-ui.js';
import { dreamStops, dreamDirections, touchApproach } from '../dist/dream-wayfinding.js';
import { draw3DShiguang, draw3DAshi } from '../dist/dream-3d-characters.js';
import { draw3DHazard, attachDream3DStage, draw3DStoryTableauxAccents } from '../dist/dream-3d-stage.js';
import { draw3DChapterArchitecture } from '../dist/dream-3d-architecture.js';
import { MOON_PLAY_CONFIG } from '../dist/dream-moon-play.js';
import { LOST_CASES } from '../dist/dream-lost-cases.js';
import { MatrixStack } from '../dist/webgl-3d-core.js';
import { getTravelerMotion, getTravelerOpacity } from '../dist/dream-traveler-art.js';
import { FESTIVALS } from '../dist/dream-festivals.js';

const noop = () => {};
const gradient = () => ({addColorStop:noop});
function scene(chapterIndex=0, festival=null) {
  const ctx = new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,
    measureText: text => ({width:text.length*10})}, {get:(obj,key)=>obj[key]??noop});
  const canvas = {getContext:()=>ctx, getBoundingClientRect:()=>({width:667,height:232})};
  const game = new DreamGame(canvas);
  game.start({chapterIndex,festival,sound:false});
  return game;
}
function renderer() {
  const stack=new MatrixStack(),calls=[];
  return {stack,calls,clearLights:noop,addPointLight:noop,resize:noop,drawHalo:noop,drawShadow:noop,
    beginFrame:()=>true,isLost:()=>false,viewProj:new Float32Array(16),eyePos:new Float32Array(3),
    draw(mesh,color,material){calls.push({mesh,color,material,m:[...stack.current]});}};
}
function tick(game,frames) {
  for(let n=0;n<frames;n++)game.update(1/60);
}

test('map landmarks use runtime eligibility and real arrival across every story and festival',()=>{
  for(const [index,festival] of [...Array.from({length:6},(_,i)=>[i,null]),...FESTIVALS.map(f=>[0,f])]){
    const game=scene(index,festival);
    try{
      const stops=dreamStops(game);
      const stop=stops.find(row=>row.id==='borrow');
      assert.ok(stop);
      assert.match(dreamDirections(game,stop).text,/向右/);
      assert.equal(stops.some(row=>row.id==='moon'),!festival&&index===2);
      const lost=stops.find(row=>row.id==='lost');
      if(lost) { assert.ok(lost.locked); assert.equal(dreamDirections(game,lost),null); }
      game.setInput({x:1});tick(game,56);game.setInput({x:0});tick(game,12);
      assert.equal(dreamDirections(game,stop).arrived,true);
      assert.equal(game.getSnapshot().seals,0);
      assert.equal(game.getSnapshot().memories,0);
      assert.ok(game.toggleSoul());
      tick(game,12);
      assert.equal(game.getSnapshot().capActivity.phase,'active');
      assert.ok(game.activityFramed);
      assert.equal(game.scale,game.baseScale);
    }finally{game.destroy()}
    assert.deepEqual(dreamStops(game),[]);
  }
});

test('图书馆第二盏灯及同风场节日保留单指逆风修正能力',()=>{
  for(const festival of [null,...FESTIVALS.filter(f=>['christmas','qixi'].includes(f.id))]){
    const game=scene(festival ? 0 : 3,festival);
    try {
      const lamp=game.lanterns[1];
      game.body.x=1443;
      game.body.y=470;
      assert.equal(game.toggleSoul(),true);
      Object.assign(game.soul,{x:lamp.x-70,y:lamp.y-58,vx:0,vy:0});
      const start={...game.soul};
      const initial=game.getSnapshot();
      assert.equal(initial.inWind,true);
      assert.equal(initial.target?.kind,'lamp');
      assert.equal(touchApproach(game,null,initial),1);
      for(let i=0;i<8;i++){
        const speed=touchApproach(game,null,game.getSnapshot());
        game.setInput(i%2?{x:speed}:{y:speed});
        tick(game,2);
      }
      assert.ok(game.soul.x>start.x&&game.soul.y>start.y);
      assert.equal(game.getSnapshot().target?.index,1);
      assert.equal(game.getSnapshot().seals,0);
    } finally {game.destroy()}
  }
});

test('standing on the plate, jumping above it and overshooting the lamp give distinct goals',()=>{
  const game=scene();
  try{
    assert.ok(game.scale>game.baseScale);
    game.setInput({x:1});tick(game,79);game.setInput({x:0});tick(game,12);
    assert.equal(game.getSnapshot().plateActive,true);
    assert.match(getStageObjective(game.getSnapshot()),/脚下/);
    game.jump();tick(game,12);
    assert.equal(game.getSnapshot().plateActive,false);
    assert.doesNotMatch(getStageObjective(game.getSnapshot()),/脚下/);
    tick(game,60);
    assert.ok(game.toggleSoul());game.setInput({x:1,y:-1});tick(game,92);
    const state=game.getSnapshot();
    assert.ok(state.lampDx<0 && state.lampDy>0);
    assert.match(getStageObjective(state),/左下/);
    assert.ok(game.soul.y*game.scale+game.viewportOffsetY>0);
    assert.equal(state.seals,0);
  }finally{game.destroy()}
});

test('dream pause stops drawing and a resize repaints once without advancing play',()=>{
  const g=scene();
  try{
    const render=g.render.bind(g);let paints=0;
    g.render=()=>{paints++;render()};
    g.frame(0);g.frame(16);g.pause();
    const before=paints,t=g.time;
    for(let i=0;i<12;i++)g.frame(40+i*20);
    assert.equal(paints,before);
    g.resize();g.frame(340);g.frame(360);
    assert.equal(paints,before+1);assert.equal(g.time,t);
    g.resume();g.frame(10000);assert.equal(g.time,t);
  }finally{g.destroy()}
});

test('a rejected 3D frame falls back to the complete original canvas, once, with no simulation step',t=>{
  const warning=t.mock.method(console,'warn',()=>{});
  const g=scene();const r=renderer();
  let failures=0,painted=0;
  try{
    const original=g.drawBackground.bind(g);
    g.drawBackground=(...args)=>{painted++;return original(...args)};
    r.beginFrame=()=>{failures++;return false};
    const ctrl=attachDream3DStage(g,{renderer:r});
    const before=g.time;
    g.render();g.render();
    assert.equal(ctrl.isActive(),false);assert.equal(ctrl.isEnabled(),false);
    assert.equal(failures,1);assert.equal(painted,2);
    assert.equal(warning.mock.callCount(),1);
    assert.match(warning.mock.calls[0].arguments[0],/二维绘制/);
    assert.equal(g.time,before);
  }finally{g.destroy()}
});

test('all 16 scenes keep hair jewelry on the flying character and hazard accents close to the hit radius',()=>{
  for(const stageKey of [...Array.from({length:6},(_,i)=>'story-'+i), ...FESTIVALS.map(f=>f.id),'starlight']){
    const game={mode:stageKey.startsWith('story-')?'story':'festival',chapterIndex:Number(stageKey.at(-1))||0,
      level:{theme:{}},festivalId:stageKey,energy:100};
    for (const reduced of [true,false]){
      const r=renderer();
      draw3DShiguang(r,{stageKey,game,soul:{x:0,y:0,layer:'world',pose:'free',scale:1,alpha:1,vx:60,vy:18},time:.75,reducedMotion:reduced});
      assert.equal(r.stack.depth,0);
      assert.ok(r.calls.length>60 && r.calls.length<720,stageKey+' soul '+r.calls.length);
      assert.ok(r.calls.every(({m})=>m.every(Number.isFinite)&&m[13]<60&&m[13]>-65),stageKey);
      r.calls.length=0;
      draw3DHazard(r,{kind:'bomb',x:0,y:0,px:0,py:0,r:16,frozen:reduced?2:0},.45,reduced,game);
      assert.equal(r.stack.depth,0);
      assert.ok(r.calls.length>8&&r.calls.length<160,stageKey+' hazard '+r.calls.length);
      assert.ok(r.calls.every(({m})=>m.every(Number.isFinite)&&Math.abs(m[13])<60),stageKey);
    }
  }
});

test('月镜三幕采用实际布景，普通和减动模式的光束均精确经过两端',()=>{
  const game=scene(2);
  try {
    const mirror=MOON_PLAY_CONFIG.mirror;
    const beam=[{x:1350,y:440},mirror,{x:1502,y:123}];
    const icons=new Set();
    for(const reduced of [true,false]){
      for(const variant of [0,1,2]){
        const r=renderer();
        const moonView={...game.moonPlay.getView(),variant,active:true,illuminated:true,beam,targets:[]};
        draw3DStoryTableauxAccents(r,game,.42,reduced,{moonView});
        const spans=r.calls.filter(c=>c.mesh==='cylinder' && c.material?.alpha===.66);
        assert.equal(spans.length,2);
        for(const [i,{m}] of spans.entries()){
          for(const side of [0,1]){
            const offset=side-.5;
            assert.ok(Math.abs(m[12]+m[4]*offset-beam[i+side].x)<.001);
            assert.ok(Math.abs(m[13]+m[5]*offset+beam[i+side].y)<.001);
          }
        }
        if(reduced)icons.add(r.calls.map(c=>c.mesh).join());
        assert.equal(r.stack.depth,0);
      }
    }
    assert.equal(icons.size,3);
    const context={state:'playing',form:'soul',body:{...MOON_PLAY_CONFIG.anchor,grounded:true},soul:mirror};
    game.moonPlay.refresh(context);
    const controls=getStageActions({form:'soul',moonPlay:game.moonPlay.getSnapshot()});
    const hint=formatControlHint(game.moonPlay.getHint(context),'buttons',controls);
    assert.match(hint,/退开/);
    assert.equal(hint.match(/转月镜/g)?.length,1);
    assert.doesNotMatch(hint,/空格|\bQ\b/);
    const far=game.moonPlay.getHint({...context,soul:{x:mirror.x+320,y:mirror.y}});
    assert.match(far,/飞回月镜旁/);
  } finally {game.destroy()}
});

test('借月指引在登台后切换到随台过河，避免向右走入空隙',()=>{
  const g=scene(2);
  try{
    const stop=dreamStops(g).find(s=>s.id==='moon');
    const stage=g.movers.find(m=>m.id==='stage');
    stage.x=900;
    Object.assign(g.body,{x:985,y:stage.y,grounded:true,platform:stage.id});
    assert.match(dreamDirections(g,stop).text,/随台过河/);
    stage.x=1040;
    g.body.x=1145;
    assert.match(dreamDirections(g,stop).text,/向右上岸/);
  }finally{g.destroy()}
});

test('插画载入后收起过渡用的山影，十个节日有各自的天际线',()=>{
  for(let chapter=0;chapter<6;chapter++){
    const game=scene(chapter);
    try {
      const before=renderer(),after=renderer();
      draw3DChapterArchitecture(before,game,1,{skyBlend:0});
      draw3DChapterArchitecture(after,game,1,{skyBlend:1});
      assert.ok(before.calls.length>after.calls.length);
      assert.ok(after.calls.length>30);
      assert.equal(before.stack.depth,0);
      assert.equal(after.stack.depth,0);
    } finally {game.destroy()}
  }
  const hues=new Set();
  for(const festival of FESTIVALS){
    const game=scene(0,festival),r=renderer();
    try {
      hues.add(game.level.theme.horizon);
      draw3DChapterArchitecture(r,game,1);
      assert.equal(r.stack.depth,0);
      assert.ok(r.calls.every(call=>call.m.every(Number.isFinite)));
    } finally {game.destroy()}
  }
  assert.equal(hues.size,10);
});

test('失物匣十二种认领者均有不同的浮雕，触控靠近时平滑减速',()=>{
  const game=scene(),signatures=new Map();
  try {
    for(const {id, variants} of LOST_CASES) {
      for(const {claimants} of variants) {
        for(const person of claimants) {
          if(signatures.has(person.motif)) continue;
          const r=renderer();
          const lostView={caseId:id,available:true,visible:true,phase:'active',expanded:true,
            box:{x:465,y:560},claimants:[{...person,x:175,y:285,selected:false,seen:false}]};
          draw3DStoryTableauxAccents(r,game,.52,true,{lostView});
          assert.equal(r.stack.depth,0);
          const portrait = r.calls.filter(c=>Math.abs(c.m[12]-175)<28 && Math.abs(c.m[13]+285)<26);
          assert.ok(portrait.length>8 && portrait.length<32);
          signatures.set(person.motif,portrait.map(c=>[c.mesh,c.color,Math.round(c.m[13])].join('/')).join());
        }
      }
    }
    assert.equal(signatures.size,12);
    assert.equal(new Set(signatures.values()).size,12);
    const snap={lostCase:{phase:'active'}};
    // 从正上方接近归先生，避免同时经过下方的车票。
    const speed=offset=>touchApproach({form:'soul',lostCase:game.lostCase,soul:{x:355,y:265-offset}},null,snap);
    assert.equal(speed(92),1);
    assert.ok(speed(65)<1 && speed(65)>speed(34));
    assert.ok(speed(34)>0);
  } finally {game.destroy()}
});

test('the planted 3D boot does not double the vertical movement of the jacket',()=>{
  for (let i=0;i<48;i++) {
    const r=renderer(),walk=i/16,hop=Math.abs(Math.cos(walk))*2.4;
    const body={x:0,y:560,face:1,vx:240,vy:0,grounded:true,walk};
    const motion=getTravelerMotion(body,{time:walk,hop});
    draw3DAshi(r,{body,motion,presentation:{hop,scaleY:1,arms:{}},time:walk,yaw:1.1,dress:{}});
    const soles=r.calls.filter(row=>row.mesh==='box'&&row.color==='#fffdf8'&&Math.abs(row.m[13]+560)<20);
    assert.equal(soles.length,2);
    for(const [j,leg] of motion.legs.entries()){
      if(leg.planted)assert.ok(Math.abs(soles[j].m[13]-1.05+560)<.01, 'stance '+i);
    }
    assert.equal(r.stack.depth,0);
  }
});

test('出场保护、重生和归位的淡入帧仍保留脸部深度和透明光效',()=>{
  const game=scene();
  try {
    for (const alpha of [getTravelerOpacity(game.body.invulnerable),getTravelerOpacity(1.05),.48]) {
      const r=renderer();
      draw3DAshi(r,{body:game.body,presentation:game.getCharacterPresentation(),motion:{speed:0},opacity:alpha,yaw:.52});
      draw3DShiguang(r,{game,soul:{x:130,y:455,layer:'world',pose:'return',scale:.6,alpha}});
      const heads=r.calls.filter(c=>c.mesh==='head');
      assert.equal(heads.length,2);
      assert.ok(heads.every(c=>c.material.alpha===alpha&&c.material.depthWrite===true));
      assert.ok(r.calls.some(c=>c.material?.depthWrite===false&&c.material.alpha<alpha));
      assert.equal(r.stack.depth,0);
    }
  } finally {game.destroy()}
});

test('guided arrivals require a stop, not just a moving frame inside the ring',()=>{
  const game=scene();
  try {
    const stop=dreamStops(game)[0];
    game.setInput({x:1});
    for(let n=0;n<90&&!game.capActivity.bodyInRange(game.body);n++)tick(game,1);
    assert.equal(game.capActivity.bodyInRange(game.body),true);
    assert.equal(dreamDirections(game,stop).arrived,false);
    assert.match(dreamDirections(game,stop).text,/松开/);
    assert.ok(touchApproach(game,stop,game.getSnapshot())<1);
    const start=game.body.x;
    game.setInput({x:0});tick(game,15);
    assert.ok(game.body.x>=start);
    assert.equal(dreamDirections(game,stop).arrived,true);
    assert.equal(game.toggleSoul(),true);
    const text=getStageObjective(game.getSnapshot());
    assert.ok(text.includes(game.capActivity.targetLabel));
    assert.doesNotMatch(text,/送到送到/);
    assert.equal(touchApproach(game,stop,{target:null}),1);
    assert.ok(touchApproach(game,stop,{target:{kind:'lamp'}})<1);
    for (const zone of [{capActivity:{nearbySwitchId:'a'}},{lostCase:{selectedTarget:'object'}},{moonPlay:{canTurn:true}}]) {
      assert.ok(touchApproach(game,null,zone)<1);
      assert.equal(touchApproach(game,null,{...zone,inWind:true}),1);
      assert.equal(touchApproach(game,null,{...zone,target:{kind:'hazard'}}),1);
    }
  } finally {game.destroy()}
});

test('方向盘斜飞进铃当帧提示，松手原地停稳，继续按仍能离开并转动第二个铃',()=>{
  for (const upFrames of [3, 8, 11, 15]) {
    const game=scene();
    try {
      game.setInput({x:1});tick(game,56);game.setInput({x:0});tick(game,12);
      assert.equal(game.toggleSoul(),true);
      let axes=[0,-1], shown;
      const drive=snapshot=>{
        shown=snapshot.capActivity.nearbySwitchId;
        const speed=touchApproach(game,null,snapshot);
        game.setInput({x:axes[0]*speed,y:axes[1]*speed,pad:true});
      };
      const steer=(x,y)=>{axes=[x,y];drive(game.getSnapshot())};
      game.callbacks.onHud=drive;
      steer(0,-1);tick(game,upFrames);steer(-1,-1);
      for (let i=0;i<90&&!game.capActivity.nearbySwitchId;i++) tick(game,1);
      assert.equal(shown,'a');
      tick(game,10);
      const {x,y}=game.soul;
      steer(0,0);tick(game,15);
      assert.equal(game.soul.x,x);assert.equal(game.soul.y,y);
      assert.equal(game.capActivity.nearbySwitchId,'a');
      assert.equal(game.interact(),true);
      steer(1,0);
      for (let i=0;i<108&&game.capActivity.nearbySwitchId!=='b';i++) tick(game,1);
      assert.equal(shown,'b');
      steer(0,0);tick(game,15);
      assert.equal(game.capActivity.nearbySwitchId,'b');
      assert.equal(game.interact(),true);
      assert.equal(game.capActivity.switchCount,2);
    } finally {game.destroy()}
  }
});

test('键盘松开或未进铃时保留飞行惯性，触控不扩大可转铃的范围',()=>{
  const game=scene();
  try {
    game.setInput({x:1});tick(game,56);game.setInput({x:0});tick(game,12);
    game.toggleSoul();
    game.setInput({x:-1,y:-1,pad:true});tick(game,2);game.setInput({});
    assert.ok(game.soul.vx<0);
    assert.equal(game.capActivity.nearbySwitchId,null);
    const bell=game.capActivity.nodes.a;
    Object.assign(game.soul,{x:bell.x+41,y:bell.y,vx:22,vy:0});
    game.setInput({x:.22,pad:true});game.setInput({});
    assert.equal(game.capActivity.nearestSwitch(game.soul),null);
    assert.equal(game.soul.vx,22);
    Object.assign(game.soul,{x:bell.x,y:bell.y});
    game.setInput({x:1});tick(game,2);game.setInput({});
    assert.equal(game.capActivity.nearbySwitchId,'a');
    assert.ok(game.soul.vx>0);
  } finally {game.destroy()}
});

test('失物匣的触控停靠只对实际碰到的物证与认领者生效，不会自动翻面或交还',()=>{
  const game=scene();
  try {
    game.start({chapterIndex:0, sound:false, capActivityRecord:{completedSteps:[0,1,2],completedVariants:[0]}});
    game.setInput({x:1});tick(game,90);game.setInput({});tick(game,15);
    assert.equal(game.lostCase.bodyInRange(game.body),true);
    assert.equal(game.interact(),true);
    assert.equal(game.toggleSoul(),true);
    const lost=game.lostCase;
    for(const spot of [lost.layout.object,...lost.layout.claimants]){
      Object.assign(game.soul,{x:spot.x+spot.r-2,y:spot.y,vx:140,vy:3});
      const {x,y}=game.soul;
      const chosen=lost.nearestTarget(game.soul);
      assert.ok(chosen);
      game.setInput({x:.24,pad:true});game.setInput({});tick(game,15);
      assert.equal(game.soul.x,x);assert.equal(game.soul.y,y);
      assert.deepEqual(lost.nearestTarget(game.soul),chosen);
      assert.equal(lost.seenClues.length,0);
      assert.equal(lost.phase,'active');
      game.setInput({x:1,pad:true});tick(game,20);
      assert.ok(game.soul.x>x+spot.r);
    }
  } finally {game.destroy()}
});
