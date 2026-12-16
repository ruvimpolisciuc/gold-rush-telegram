import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {mineDetailPlan4930,hasMineDog4930,dogTarget4930,cartMotion4930,CART_CYCLE4930,drawMineDetails4930,drawCart4930} from './mine-life4930.js';
import {mineJumpTargets4930} from './mine-ui4925.js';
import {mineSpec4925,drawTexturedMine4926,setMineAssets4926} from './mine4925.js';
test('All 100 mine upgrades add one enduring visible detail, including biome transitions',()=>{
 for(let n=0;n<=100;n++){
  const plan=mineDetailPlan4930(n),prior=mineDetailPlan4930(n-1);
  assert.equal(plan.reduce((sum,p)=>sum+p.grade,0),n);
  if(n){assert.equal(plan.filter(p=>p.grade>(prior.find(q=>q.kind===p.kind)?.grade||0)).length,1);for(const p of prior)assert.ok(plan.find(q=>q.kind===p.kind).grade>=p.grade)}
 }
 assert.equal(mineSpec4925('depth',5).nameEn,'Timber Vein V');
});
test('Original dog unlocks after the first IIWII upgrade, no duplicate pets',()=>{
 assert.equal(hasMineDog4930(0),false);for(let n=1;n<=100;n++)assert.equal(hasMineDog4930(n),true);
 const src=readFileSync(new URL('./mine-life4930.js',import.meta.url),'utf8');
 assert.match(src,/animal38\(dc,'dog38',t\)/);assert.doesNotMatch(src,/fetch\(|localStorage|requestId/);
});
test('Dog follows behind IIWII in either direction and remains on screen',()=>{
 assert.ok(dogTarget4930(.5,1)<.5);assert.ok(dogTarget4930(.5,-1)>.5);
 assert.equal(dogTarget4930(.02,1),.07);assert.equal(dogTarget4930(.98,-1),.93);
});
test('Cart enters continuously, stops, picks up ore, leaves and remains absent between trips',()=>{
 const points=[0,4399,4400,5850,7100,11699,11700,24000,CART_CYCLE4930];
 assert.deepEqual(points.map(t=>cartMotion4930(t).phase),['arrival','arrival','stop','stop','departure','departure','away','away','arrival']);
 assert.equal(cartMotion4930(4400).rolling,false);assert.equal(cartMotion4930(5850).loaded,true);
 assert.equal(cartMotion4930(24000).visible,false);assert.equal(cartMotion4930(9000,true).phase,'parked');
 for(let t=0;t<CART_CYCLE4930;t+=16){const a=cartMotion4930(t),b=cartMotion4930(t+16);assert.ok(Math.abs(a.x-b.x)<.007)}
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
 assert.match(html,/<button id="mineRobotHot4925" aria-label="Улучшить IIWII"><span id="mineAvatar4926"><\/span><\/button>/);
 assert.match(ui,/\$\('mineRobotHot4925'\)\.onclick=\(\)=>jump\('robot'\)/);
 assert.match(html,/id="mineStatDepth4930"/);assert.match(ui,/set\('mineStatDepth4930',m\.depth/);
});
test('Props and cart paint at every depth on both the main and workshop floors',()=>{
 let operations=0;
 const ctx=new Proxy({canvas:{width:640,height:360},createRadialGradient(){return {addColorStop(){}}}},{get(o,k){if(k in o)return o[k];return ()=>{operations++}},set(o,k,v){o[k]=v;return true}});
 setMineAssets4926({base:{width:320,height:180},atlas:{width:960,height:540}});
 for(const floor of [90,140])for(let depth=0;depth<=100;depth++){
  operations=0;assert.equal(drawTexturedMine4926(ctx,depth,floor),true);assert.ok(operations>30);
  drawMineDetails4930(ctx,depth,floor,32);drawCart4930(ctx,70,floor-5,cartMotion4930(6900),32);assert.ok(operations>50);
 }
});
