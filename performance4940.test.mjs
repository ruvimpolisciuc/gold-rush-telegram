import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {applyMinePose4929,mineMotion4929} from './mine-avatar4926.js';
import {createMineSound4948} from './mine-sound4948.js';
import {createMineLife4930} from './mine-life4930.js';
const js=readFileSync(new URL('./game.js',import.meta.url),'utf8');
function node(value=''){
 let content=value,child={};let writes=0;
 return {get textContent(){return content},set textContent(v){content=String(v);child={};writes++},
 get firstChild(){return child},get childNodes(){return [child]},get writes(){return writes},
 translate(v){content=v}};
}
function harness(){
 const elements={comboText:node(),multiplier:node(),rhythmMeter:{value:0}};
 const counts={companion:0,aura:0,cabin:0,spring:0};
 let now=0;
 const context=vm.createContext({
  $:id=>elements[id],window:{en44:false},document:{hidden:false},performance:{now:()=>now},
  requestAnimationFrame(){},signedIn:true,page:'click',developerMode4920:false,comboFx4939:null,stopComboFx4939(){},
  updateCompanion(){counts.companion++},drawAura28(){counts.aura++},tickComboFx4939(){},animateCoin(){counts.spring++},
  mineController4925:{tick(){counts.cabin++}},mineSound4948:createMineSound4948({getContext:()=>null}),combo:0,lastTap:-Infinity,state:{activeSkin:'luck'},heartPreview:{},
  comboWindow:()=>1000,comboMultiplier:n=>n>=100?2:n>=50?1.5:1,perks498:()=>({myth:false}),serverTime:()=>now,
  format:String,console
 });
 vm.runInContext(js.slice(js.indexOf('const written4940'),js.indexOf('import {art'))+
 js.slice(js.indexOf('let previous = performance.now(),'),js.indexOf('requestAnimationFrame(tick);\nsetInterval')),context);
 return {elements,counts,context,frame(t){now=t;context.tick(t)},text:(el,value)=>context.text4940(el,value)};
}
test('Stable localized text never destroys the translated text node',()=>{
 const h=harness(),el=node();
 h.text(el,'Токины');const first=el.firstChild;el.translate('Tokens');
 for(let i=0;i<120;i++)h.text(el,'Токины');
 assert.equal(el.firstChild,first);assert.equal(el.textContent,'Tokens');assert.equal(el.writes,1);
 h.text(el,'Токины ≈');assert.equal(el.writes,2);
});
test('Idle frames update the combo labels once; other tabs and hidden game skip graphics',()=>{
 const h=harness();for(let i=0;i<120;i++)h.frame(i*1000/60);
 assert.equal(h.elements.comboText.writes,1);assert.equal(h.elements.multiplier.writes,1);
 h.context.page='skins';for(let i=120;i<240;i++)h.frame(i*1000/60);
 assert.equal(h.counts.companion,120);assert.equal(h.counts.aura,120);assert.equal(h.counts.spring,120);
 h.context.page='cabin';for(let i=240;i<300;i++)h.frame(i*1000/60);
 assert.equal(h.counts.cabin,60);
 h.context.document.hidden=true;h.frame(6000);assert.equal(h.counts.cabin,60);
});
test('Combo multiplier, language change, and expiration remain responsive',()=>{
 const h=harness();h.context.combo=50;h.context.lastTap=100;h.frame(100);
 assert.equal(h.elements.multiplier.textContent,'×1,5');assert.equal(h.elements.rhythmMeter.value,100);
 h.context.window.en44=true;h.frame(200);assert.equal(h.elements.multiplier.textContent,'×1.5');
 h.context.combo=100;h.frame(300);assert.equal(h.elements.multiplier.textContent,'×2');
 h.context.page='cabin';h.frame(1500);assert.equal(h.context.combo,0);
 h.context.page='click';h.frame(1517);assert.equal(h.elements.multiplier.textContent,'×1');assert.equal(h.elements.rhythmMeter.value,0);
});
test('At an identical pose, no CSS custom properties are rewritten',()=>{
 let writes=0;const el={dataset:{},style:{setProperty(k,v){writes++;this[k]=v},getPropertyValue(k){return this[k]||''}}};
 const p=mineMotion4929(5000);applyMinePose4929(el,p);const first=writes;assert.ok(first>0);
 for(let i=0;i<100;i++)applyMinePose4929(el,p);
 assert.equal(writes,first);applyMinePose4929(el,mineMotion4929(5150));assert.ok(writes>first);
});
test('A stationary mine reuses wagon and pet sprites while still compositing the scene',()=>{
 function canvas(){
  const calls={clearRect:0,drawImage:0,fillRect:0};
  const ctx=new Proxy({},{get(t,k){if(k in t)return t[k];return (...args)=>{calls[k]=(calls[k]||0)+1;};},set(t,k,v){t[k]=v;return true}});
  return {width:320,height:140,clientWidth:320,clientHeight:140,getContext:()=>ctx,calls};
 }
 const prior=globalThis.document,created=[];
 globalThis.document={createElement(){const c=canvas();created.push(c);return c;}};
 try{
  const c=canvas(),life=createMineLife4930(c,.7),m={depth:100,pick:100},pose=mineMotion4929(0,true);
  life.paint(0,m,.46,pose,true,40,40,'starter');
  assert.equal(created.length,2);
  const [pet,cart]=created,petDraws=pet.calls.fillRect,cartDraws=cart.calls.fillRect;
  assert.ok(petDraws>0&&cartDraws>0);for(let i=1;i<=90;i++)life.paint(i*1000,m,.46,pose,true,40,40,'starter');
  assert.equal(pet.calls.fillRect,petDraws);assert.equal(cart.calls.fillRect,cartDraws);
  assert.equal(c.calls.drawImage,182);
  life.paint(91000,m,.46,pose,true,40,40,'fennec');assert.ok(pet.calls.clearRect>1);
 }finally{if(prior===undefined)delete globalThis.document;else globalThis.document=prior}
});
