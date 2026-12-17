import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {comboMilestone4939,createComboBurst4939,drawComboBurst4939} from './combo-fx4939.js';
import {comboMultiplier} from './rules.js';
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
function fakeCanvas(){
 const calls=[];
 const ctx=new Proxy({},{
  get(o,k){if(k in o)return o[k];return (...args)=>{calls.push([k,...args]);return {addColorStop(){}}}},
  set(o,k,v){o[k]=v;return true}
 });
 return {ctx,calls};
}
test('Combo milestone effects match the existing economy and run only once each in a streak',()=>{
 assert.deepEqual(Array.from({length:160},(_,i)=>i+1).filter(comboMilestone4939),[50,100]);
 for(const n of [50,100])assert.equal(comboMilestone4939(n),comboMultiplier(n));
 const gold=createComboBurst4939(1.5,390,720,195,410,100,false,false,()=>.5);
 const crystal=createComboBurst4939(2,390,720,195,410,100,false,false,()=>.5);
 assert.equal(gold.label,'×1,5');assert.equal(crystal.label,'×2');
 assert.equal(createComboBurst4939(1.5,390,720,195,410,0,false,true).label,'×1.5');
 assert.ok(crystal.duration>gold.duration);assert.ok(crystal.particles.length>gold.particles.length);
 assert.ok(crystal.rays.length>gold.rays.length);assert.notEqual(crystal.spec.bright,gold.spec.bright);
 for(const effect of [gold,crystal]){
  assert.ok(effect.particles.length<=110);assert.ok(effect.duration<=1700);
  const {ctx,calls}=fakeCanvas();
  assert.equal(drawComboBurst4939(ctx,effect,100+effect.duration*.3),true);
  assert.ok(calls.some(c=>c[0]==='fillText'&&c[1]===effect.label));
  assert.ok(calls.some(c=>c[0]==='arc'));
  calls.length=0;
  assert.equal(drawComboBurst4939(ctx,effect,100+effect.duration),false);
  assert.deepEqual(calls,[['clearRect',0,0,390,720]]);
 }
});
test('Reduced motion and viewport lifecycle keep the celebration non-blocking and ephemeral',()=>{
 const effect=createComboBurst4939(2,320,568,160,285,10,true,false,()=>.5);
 assert.equal(effect.particles.length,0);assert.equal(effect.rays.length,0);
 const {ctx,calls}=fakeCanvas();assert.ok(drawComboBurst4939(ctx,effect,300));
 assert.ok(!calls.some(c=>c[0]==='arc'||c[0]==='rotate'));
 assert.ok(calls.some(c=>c[0]==='fillText'&&c[1]==='×2'));
 assert.equal(drawComboBurst4939(ctx,effect,1000),false);
 const html=read('./index.html'),css=read('./style.css'),js=read('./game.js');
 assert.match(html,/<canvas id="comboFx4939" aria-hidden="true" hidden>/);
 assert.match(css,/#comboFx4939\{[^}]*position:fixed;[^}]*inset:0;[^}]*pointer-events:none/);
 assert.match(js,/pendingCoins \+= amount;[\s\S]*?scheduleTaps\(\);[\s\S]*?celebrateCombo4939\(combo,now\)/);
 assert.match(js,/drawComboBurst4939\(f.ctx,f.fx,now\)\)stopComboFx4939\(\)/);
 assert.match(js,/document\.hidden\|\|reduceMotion\.matches!==comboFx4939\.fx\.still/);
});
