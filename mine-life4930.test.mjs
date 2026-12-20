import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {mineDetailPlan4930,hasMineDog4930,petMotion4957,cartMotion4930,CART_CYCLE4930,MINE_RAIL4949,MINE_SHIFT4949,drawMineDetails4930,drawCart4930} from './mine-life4930.js';
import {mineJumpTargets4930} from './mine-ui4925.js';
import {mineSpec4925} from './mine4925.js';
import {drawPanorama4947} from './mine-panorama4947.js';
test('All 100 mine upgrades add one enduring visible detail, including biome transitions',()=>{
 for(let n=0;n<=100;n++){
  const plan=mineDetailPlan4930(n),prior=mineDetailPlan4930(n-1);
  assert.equal(plan.reduce((sum,p)=>sum+p.grade,0),n);
  if(n){assert.equal(plan.filter(p=>p.grade>(prior.find(q=>q.kind===p.kind)?.grade||0)).length,1);for(const p of prior)assert.ok(plan.find(q=>q.kind===p.kind).grade>=p.grade)}
 }
 assert.equal(mineSpec4925('depth',5).nameEn,'Timber Vein V');
});
test('Original dog unlocks after the first mine upgrade, no duplicate pets',()=>{
 assert.equal(hasMineDog4930(0),false);for(let n=1;n<=100;n++)assert.equal(hasMineDog4930(n),true);
 const src=readFileSync(new URL('./mine-life4930.js',import.meta.url),'utf8');
 assert.match(src,/animal38\(dc,'dog38',t\)/);assert.doesNotMatch(src,/fetch\(|localStorage|requestId/);
});
test('Pets roam independently, exploring in both directions and taking breaks',()=>{
 for(const depth of [0,1,100])for(const key of ['starter','frog','goose','cat']){
  const modes=new Set(),directions=new Set(),positions=[];
  for(let now=0;now<=180000;now+=50){
   const a=petMotion4957(now,key,depth),b=petMotion4957(now+50,key,depth);
   assert.ok(a.x>=(depth?.39:.12)&&a.x<=.74);
   assert.ok(Math.abs(a.x-b.x)<.009,'continuous path, no teleport');
   if(a.mode==='walk')directions.add(a.facing);
   modes.add(a.mode);positions.push(a.x);
   if(a.mode==='rest'&&b.mode==='rest')assert.equal(a.x,b.x);
   assert.deepEqual(petMotion4957(now,key,depth,true),petMotion4957(0,key,depth,true));
  }
  assert.deepEqual([...directions].sort(),[-1,1]);
  assert.ok(modes.has('walk')&&modes.has('rest')&&modes.has('look'));
  assert.ok(Math.max(...positions)-Math.min(...positions)>.18);
 }
 assert.notDeepEqual(petMotion4957(2500,'starter',1),petMotion4957(2500,'frog',1));
 const src=readFileSync(new URL('./mine-life4930.js',import.meta.url),'utf8');
 assert.match(src,/petMotion4957\(now,petKey,m.depth,still\)/);
 assert.doesNotMatch(src,/dogTarget|follower/);
});
test('Cart only runs between ore and dock; loading and unloading happen while stationary',()=>{
 const {clearEnd,loadStart,loadEnd,dockStart,dockEnd}=MINE_SHIFT4949;
 const points=[0,clearEnd,loadStart,loadEnd,dockStart,dockEnd,CART_CYCLE4930];
 assert.deepEqual(points.map(t=>cartMotion4930(t).phase),['dock','arrival','stop','departure','unload','dock','dock']);
 assert.equal(cartMotion4930(loadStart).rolling,false);
 assert.equal(cartMotion4930(loadStart).cargo,0);
 assert.equal(cartMotion4930(loadEnd).cargo,5);
 assert.equal(cartMotion4930(dockEnd).cargo,0);
 assert.equal(cartMotion4930(9000,true).phase,'parked');
 for(let t=0;t<CART_CYCLE4930;t+=16){
  const a=cartMotion4930(t),b=cartMotion4930(t+16);
  assert.ok(Math.abs(a.x-b.x)<.007);assert.ok(a.visible);
  assert.ok(a.x-MINE_RAIL4949.halfWidth>0&&a.x+MINE_RAIL4949.halfWidth<MINE_RAIL4949.shaft);
  if(a.rolling&&b.rolling&&a.phase===b.phase)assert.equal(a.cargo,b.cargo);
 }
 assert.deepEqual(cartMotion4930(CART_CYCLE4930),cartMotion4930(0));
});
test('Every quick upgrade is a native button referring to an existing upgrade target',()=>{
 const html=readFileSync(new URL('./index.html',import.meta.url),'utf8'),ui=readFileSync(new URL('./mine-ui4925.js',import.meta.url),'utf8');
 const matches=[...html.matchAll(/<button type="button" data-mine-jump="(\w+)" aria-controls="([^"]+)"/g)];
 assert.equal(matches.length,3);
 assert.deepEqual(matches.map(m=>m[1]),['depth','robot','pick']);
 for(const m of matches)assert.equal(m[2],mineJumpTargets4930[m[1]]);
 assert.match(ui,/target\.scrollIntoView/);assert.match(ui,/target\.focus/);
 assert.equal(new Set(matches.map(m=>m[2])).size,3);
 const robotButton=html.match(/<button type="button" data-mine-jump="robot"[^>]*>[\s\S]*?<\/button>/)?.[0];
 assert.match(robotButton,/id="mineRobot4925"/);assert.match(robotButton,/id="mineIncome4925"/);
 assert.match(ui,/set\('mineIncome4925','\+'\+fmtRate\(rate\/100\)\+tr\(' токина\/с',' tokens\/s'\)\)/);
 const css=readFileSync(new URL('./style.css',import.meta.url),'utf8');
 assert.match(css,/\.mineNav4930\{grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
 assert.doesNotMatch(html,/mineRobotLabel4926/);
 assert.match(html,/<button id="mineRobotHot4925" aria-label="Улучшить автодобычу"><span id="mineAvatar4926"><\/span><\/button>/);
 assert.match(ui,/\$\('mineRobotHot4925'\)\.onclick=\(\)=>jump\('robot'\)/);
 assert.match(html,/id="mineStatDepth4930"/);assert.match(ui,/set\('mineStatDepth4930',m\.depth/);
});
test('Props and cart paint at every depth on both the main and workshop floors',()=>{
 let operations=0;
 const ctx=new Proxy({canvas:{width:640,height:360},createRadialGradient(){return {addColorStop(){}}}},{get(o,k){if(k in o)return o[k];return ()=>{operations++}},set(o,k,v){o[k]=v;return true}});

 for(const floor of [90,140])for(const depth of [0,1,10,25,50,75,100]){
  operations=0;drawPanorama4947(ctx,depth,floor);assert.ok(operations>30);
  drawMineDetails4930(ctx,depth,floor,32);drawCart4930(ctx,70,floor-5,cartMotion4930(6900),32);assert.ok(operations>50);
 }
});
