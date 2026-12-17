import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mineSoundProfile4948,mineImpactKey4948,createMineSound4948} from './mine-sound4948.js';
import {cartMotion4930} from './mine-life4930.js';
import {liftSchedule4949,liftPose4948} from './mine-lift4948.js';
import {panoramaTile4947,MINE_TILE4947} from './mine-art4948.js';
const source=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const fake=()=>{
 const events=[];
 const param=()=>({value:0,setValueAtTime(v){this.value=v},exponentialRampToValueAtTime(v){this.value=v},setTargetAtTime(v){this.value=v},cancelScheduledValues(){}});
 const node=(kind)=>({kind,gain:param(),frequency:param(),Q:param(),connect(x){return x},disconnect(){},start(){events.push('start:'+kind)},stop(){events.push('stop:'+kind)}});
 const ctx={sampleRate:12000,currentTime:0,state:'running',destination:{},createGain:()=>node('gain'),createBiquadFilter:()=>node('filter'),createOscillator:()=>node('tone'),createBufferSource:()=>node('noise'),createBuffer:(n,len)=>({getChannelData:()=>new Float32Array(len)})};
 return {ctx,events}
};
test('natural surface ambience and smoothly evolving cave acoustics',()=>{
 assert.equal(mineSoundProfile4948(0).surface,true);assert.equal(mineSoundProfile4948(1).surface,false);
 for(let n=1;n<100;n++){
  const a=mineSoundProfile4948(n),b=mineSoundProfile4948(n+1);
  assert.ok(Math.abs(a.impactHz-b.impactHz)<=5);assert.ok(Math.abs(a.windHz-b.windHz)<=3);
  assert.ok(b.dripGap<a.dripGap);
 }
});
test('pickaxe audio triggers at impact and not during windup or rest',()=>{
 assert.equal(mineImpactKey4948(500,{mode:'mine',elapsed:500}),null);
 assert.equal(mineImpactKey4948(800,{mode:'rest',elapsed:800}),null);
 const a=mineImpactKey4948(750,{mode:'mine',elapsed:750});
 assert.ok(a);assert.equal(a,mineImpactKey4948(810,{mode:'mine',elapsed:810}));
 assert.notEqual(a,mineImpactKey4948(2000,{mode:'mine',elapsed:2000}));
});
test('sound engine honors surface-only sounds, mute, repeated impact and closed context',()=>{
 const {ctx,events}=fake(),engine=createMineSound4948({getContext:()=>ctx,random:()=>.5});
 const start=(now,depth,volume=35)=>engine.tick(now,{depth,volume,pose:{mode:'mine',elapsed:now},cart:{visible:true,rolling:true},lift:{moving:true,depth}});
 start(0,0);start(750,0);
 assert.equal(events.filter(x=>x.startsWith('start:')).length,1); // just wind
 start(2500,0);assert.ok(events.includes('start:tone')); // bird
 start(3000,20);start(3300,20);
 const hits=events.filter(x=>x==='start:tone').length;
 start(3350,20);assert.equal(events.filter(x=>x==='start:tone').length,hits);
 start(3500,20,0);assert.ok(events.includes('stop:noise'));
 const before=events.length;ctx.state='suspended';start(4000,20);assert.equal(events.length,before);
});
test('single lift stays within opened depths and stops at surface or real floor',()=>{
 for(let n of [0,1,10,63,100]){
  for(let t=0;t<140000;t+=79){const p=liftPose4948(t,n);assert.ok(p.depth>=0&&p.depth<=n)}
  assert.equal(liftPose4948(0,n).depth,0);
  assert.equal(liftPose4948(0,n,true).depth,n);
  if(n>0){
   const s=liftSchedule4949(n),p=liftPose4948(s.arrival,n);
   assert.equal(p.depth,n);assert.equal(p.moving,false);
   assert.equal(cartMotion4930(s.arrival).phase,'unload');
   assert.equal(liftPose4948(s.arrival+1900,n).loaded,true);
   assert.equal(liftPose4948(s.departure,n).gate,0);
   assert.equal(liftPose4948(s.cycle,n).depth,0);
  }
 }
});
test('new natural panorama is packed under 6 MB; only visible lift and mine sound run',()=>{
 let total=0;for(const group of [...Array(11).keys(),'preview']){
  const b=readFileSync(new URL('./assets/mine-panorama-'+(group==='preview'?group:'group-'+group)+'-4948.webp',import.meta.url));
  assert.equal(b.toString('ascii',8,12),'WEBP');total+=b.length;
 }
 assert.ok(total<6e6);assert.equal(MINE_TILE4947.maxGroups,3);
 assert.equal(panoramaTile4947(100).group,10);
 assert.match(source('./mine-ui4925.js'),/explorer\.paintLift\(now,still\(\)\)/);
 assert.doesNotMatch(source('./mine-ui4925.js'),/animate:drawPanoramaEffects4947/);
 assert.match(source('./game.js'),/document\.hidden\)\{stopComboFx4939\(\);mineSound4948\.stop\(\)/);
 assert.match(source('./index.html'),/id="mineSound4948"/);
 assert.doesNotMatch(source('./mine-sound4948.js'),/fetch\(|localStorage|setInterval|setTimeout/);
});
