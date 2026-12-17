import {createMineSound4948} from './mine-sound4948.js';
import * as avatar4927 from './mine-avatar4926.js';
import * as aura4921 from './aura4921.js';
import * as comboFx4939 from './combo-fx4939.js';
import * as home41 from './home41.js';
import * as loft40 from './loft40.js';
import * as studio38 from "./studio38.js";
import {art,clothesMarkup} from './outfit.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import * as rules from './rules.js';
import {createStore} from './server.mjs';
test('Minute timer, live estimate, lost reply, restart and purchase',async t=>{
 const db=createStore(':memory:'); t.after(db.close);
 const start=Date.now(), calls=[], storage=new Map();
 let now=0,drop=false;
 const login=()=>db.act('42',{type:'sync'},start+now);
 function boot(){
  let shown=0;const timers=new Map(), elements=new Map(),milestones=[];
  let id=0;
  const get=name=>{
   if(!elements.has(name))elements.set(name,{dataset:{},addEventListener(){},appendChild(el){if(el.className?.includes('with-heart'))shown++},remove(){},classList:{add(){},remove(){},contains(){return false}},style:{},getBoundingClientRect:()=>({width:200,height:200}),value:'1'});
   return elements.get(name);
  };
  const context=vm.createContext({...rules,...aura4921,...comboFx4939,...avatar4927,createMineSound4948,art,clothesMarkup,crypto,console,milestones,performance:{now:()=>now},
   localStorage:{setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k),getItem:k=>storage.get(k)},
   window:{matchMedia:()=>({matches:true}),addEventListener(){}},document:{getElementById:get,createElement:get,addEventListener(){},hidden:false},
   setInterval(){},requestAnimationFrame(){},setTimeout(fn,ms){timers.set(++id,{fn,at:now+ms});return id},clearTimeout:i=>timers.delete(i),
   login,async mock(input){calls.push(input);const data=db.act('42',input,start+now);if(drop)throw Error('offline');return data}
  });
  const run=code=>vm.runInContext(code,context);
  run(readFileSync(new URL('./game.js',import.meta.url),'utf8').replace(/^import .*$/gm,''));
  run("const realCelebrate=celebrateCombo4939;celebrateCombo4939=(count,now)=>{milestones.push(count);realCelebrate(count,now)};api=mock; signedIn=true; currentPlayerId=login().playerId; applySnapshot(login());restoreQueue()");
  return {run,get,timers,milestones,shown:()=>shown};
 }
 let c=boot();
 const tap=()=>c.run('mine({isTrusted:true,detail:0})');
 for(let j=0;j<600;j++){
   tap();if(!j)assert.equal(c.get('coins').textContent,'0,05');
   now+=j%2?110:90;
   if(j%15===0)c.run('synchronize()');
 }
 assert.equal(calls.length,0);
 assert.deepEqual(c.milestones,[50,100]);
 assert.equal(c.run("shownLevel"),rules.levelInfo({xp:600}).level);assert.equal(login().state.xp,0);
 const preview=Number(c.get("hearts").textContent);assert.ok(preview>=2);assert.equal(c.shown(),preview);assert.equal(login().state.hearts,0);
 const timer=[...c.timers.values()].find(t=>t.at===60000);
 assert.ok(timer);timer.fn();await c.run('queue');
 assert.equal(calls.length,1);assert.equal(login().state.clicks,600);
 assert.equal(login().state.hearts,preview);assert.equal(c.get("hearts").textContent,String(preview));
 assert.equal(c.run("xpNow().level"),rules.levelInfo({xp:600}).level);
 assert.equal(c.get('coins').textContent,'56,30');
 tap();now+=200;drop=true;
 await assert.rejects(c.run('flushTaps()'));
 const balance=login().state.coins;
 drop=false;c=boot();await c.run('flushTaps()');
 assert.equal(calls[1].requestId,calls[2].requestId);
 assert.equal(login().state.coins,balance);
 now+=500;tap();now+=200;
 c.run("runAction('buyCases',{key:'wood',count:1})");await c.run('queue');
 assert.deepEqual(calls.slice(-2).map(x=>x.type),['tapMinute','buyCases']);
 assert.equal(login().state.inventory.wood,1);
 assert.equal(login().state.clicks,602);
});

test('Double tap requires two quick taps on the same owned, inactive skin',()=>{
 const src=readFileSync(new URL('./game.js',import.meta.url),'utf8');
 const el={children:[],addEventListener(){}},calls=[];
 let now=0;
 const ctx=vm.createContext({$:id=>id==='grid25'?el:{children:[],addEventListener(){},querySelector:()=>({click:()=>calls.push(['purchase'])})},performance:{now:()=>now},drawSkins(){},
   state:rules.defaults(),skins:rules.skins,runAction:(type,details)=>calls.push([type,details.key,details.equipOnly])});
 vm.runInContext("let focusSkin='';"+src.slice(src.indexOf('let lastSkinTap='),src.indexOf('let nameConfirmed'))+';initCollection()',ctx);
 const tap=(id,ms=120)=>{now+=ms;el.onclick({target:{closest:()=>({dataset:{id}})}})};
 tap('silver');tap('silver',550);tap('luck');tap('luck');tap('dawn');tap('silver');
 assert.equal(calls.length,0);
 tap('silver');tap('silver');
 assert.deepEqual(calls,[['skin','silver',true]]);
 tap('copper');tap('gold');assert.equal(calls.length,1);
 tap('gold');assert.deepEqual(calls.at(-1),['purchase']);
});

test('IIWII cabin animates at phone widths, with clothing and each decoration',()=>{
 const els=new Map();
 const ctx=new Proxy({getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(obj,key)=>obj[key]||(()=>{})});
 const get=id=>{
   if(!els.has(id))els.set(id,{style:{},dataset:{},firstElementChild:{style:{}},querySelector:()=>null,querySelectorAll:()=>[],getContext:()=>ctx,setAttribute(){}});
   return els.get(id);
 };
 const state={outfit:Object.fromEntries([0,1,2,3,4].map(slot=>[slot,rules.closet.find(i=>i.slot===slot).key])),decorOn:{aurora:true,sparks:true,gems:true,chairWine:true,rugBlue:true,tree:true,presents:true,flowers:true,books:true,cat:true,globe:true}};
 const source=readFileSync(new URL('./game.js',import.meta.url),'utf8').split('// A single clock drives')[1];
 const env=vm.createContext({...rules,...home41,...loft40,...studio38,clothesMarkup,state,$:get,document:{createElement:()=>({style:{},dataset:{},classList:{add(){}},appendChild(){},getContext:()=>ctx})},reduceMotion:{matches:false},page:'cabin'});
 const pieces=[];
 Object.assign(get('pieces33'),{replaceChildren(){pieces.length=0},classList:{toggle(){}},appendChild(node){pieces.push(node)}});
 get('costume').dataset.stamp=JSON.stringify(state.outfit);
 vm.runInContext(source.slice(source.indexOf('let roomStart'))+';renderCabin()',env);
 assert.match(get('gear31').innerHTML,/svg/);
 assert.doesNotMatch(get('gear31').innerHTML,/layer[34]/);
 assert.match(get('cape46').innerHTML,/layer3/);
 assert.match(get('aura46').innerHTML,/layer4/);
 assert.ok(get('gear31').innerHTML.includes('layer0'));assert.doesNotMatch(get('gear31').innerHTML,/layer[12]/);
 assert.match(pieces.find(p=>p.dataset.piece==='tree').innerHTML,/fir33.webp/);
 assert.ok(pieces.some(p=>p.dataset.piece==='chairWine'));
 const pet=get('pet31');
 get('room31').classList={toggle(){}};
 pet.style.setProperty=(key,value)=>{pet.style[key]=value};
 for(const width of [300,355,440]){
   get('room31').clientWidth=width;
   vm.runInContext('roomFrame=-100',env);
   for(const time of [0,9000,24000,40000,54000]){
     vm.runInContext('animateRoom('+time+')',env);
     assert.ok(!pet.style.transform.includes('NaN'));
     assert.equal(pet.dataset.rest,'no');
     assert.ok(pet.dataset.motion);
     assert.doesNotMatch(pet.firstElementChild.style.transform,/NaN|undefined/);
     assert.ok(parseFloat(pet.style.left)>=8&&parseFloat(pet.style.left)<=92);
   }
 }
});

test('wardrobe contains two full legendary sets and stable unique keys',()=>{
 const legendary=rules.closet.filter(x=>x.legendary);
 assert.equal(legendary.length,10);
 assert.equal(new Set(rules.closet.map(x=>x.key)).size,rules.closet.length);
 for(const item of rules.closet)assert.doesNotMatch(art(item),/undefined|NaN/);
 for(const slot of [0,1,2,3,4])assert.equal(legendary.filter(i=>i.slot===slot).length,2);
 assert.equal(Object.values(rules.furnishings).filter(i=>i.paint).length,16);
});

test('swipe turns the skin page without selecting a skin or interfering with vertical scroll',()=>{
 const src=readFileSync(new URL('./game.js',import.meta.url),'utf8');
 const events={},el={style:{},dataset:{},clientWidth:350,children:[{},{},{},{}],addEventListener(k,f){events[k]=f}};
 const ctx=vm.createContext({$:id=>id==='grid25'?el:{children:[],addEventListener(){}},
  performance:{now:()=>500},reduceMotion:{matches:true},drawSkins(){},skinPage:1});
 vm.runInContext("let focusSkin='';"+src.slice(src.indexOf('let lastSkinTap='),src.indexOf('let nameConfirmed'))+';initCollection()',ctx);
 const swipe=(x,y)=>{
  events.pointerdown({isPrimary:true,target:el,clientX:100,clientY:50,pointerId:1});
  events.pointermove({clientX:x,clientY:y,pointerId:1});
  if(x===30)assert.equal(el.style.transform,'translate3d(-420px,0,0)');
  events.pointerup({clientX:x,clientY:y,pointerId:1});
 };
 swipe(30,55);assert.equal(ctx.skinPage,2);
 swipe(180,52);assert.equal(ctx.skinPage,1);
 swipe(35,220);assert.equal(ctx.skinPage,1);
});

test('eight identical drops each have their own thumbnail, and no pager remains',()=>{
 const src=readFileSync(new URL('./game.js',import.meta.url),'utf8');
 const env=vm.createContext({...rules,skinImg:k=>'<img alt="'+k+'">'});
 const html=vm.runInContext(src.slice(src.indexOf('function lootMarkup33'),src.indexOf('function range32'))+";lootMarkup33(Array(8).fill({id:'epic'}))",env);
 assert.equal(html.match(/<img /g).length,8);
 assert.doesNotMatch(readFileSync(new URL('./index.html',import.meta.url),'utf8'),/id="(prevSkin|nextSkin|pager|pageLabel)"/);
});
test('Telegram fullscreen toggles, disables minimize gestures and respects both insets',async()=>{
 const src=readFileSync(new URL('./game.js',import.meta.url),'utf8');
 const events={},style={},full={setAttribute(){},querySelector(){return this}};
 let locked=false,enter=0,exit=0;
 const app={platform:'ios',safeAreaInset:{top:45},contentSafeAreaInset:{top:44},isVersionAtLeast:()=>true,
 disableVerticalSwipes(){locked=true},onEvent(k,f){events[k]=f},expand(){},ready(){},
 requestFullscreen(){enter++},exitFullscreen(){exit++}};
 const env=vm.createContext({window:{Telegram:{WebApp:app}},$:()=>full,document:{addEventListener(){},documentElement:{style:{setProperty(k,v){style[k]=v}}}}});
 vm.runInContext(src.slice(src.indexOf('function setupTelegram()'),src.indexOf('let previous = performance.now()'))+';setupTelegram()',env);
 assert.ok(locked);assert.equal(style['--telegram-top'],'89px');
 assert.equal(enter,1);await full.onclick();assert.equal(enter,2);
 app.isFullscreen=true;events.fullscreenChanged();await full.onclick();assert.equal(exit,1);
});
test('all 24 cabin gestures run on the clothed body and settle to neutral',()=>{
 const s=readFileSync(new URL('./game.js',import.meta.url),'utf8');
 const gesture=vm.runInNewContext(s.slice(s.indexOf('const gestures36='),s.indexOf('function animateRoom('))+';gesture36');
 const actions=new Set();
 for(let i=0;i<5400;i++){
   const result=gesture(i/20);
   if(!result)continue;
   actions.add(result[0]);
   assert.ok(result.slice(1).every(Number.isFinite));
 }
 assert.equal(actions.size,24);
 assert.equal(gesture(0),null);
});
test('diagonal swipes keep the original axis after the threshold',()=>{
 const src=readFileSync(new URL('./game.js',import.meta.url),'utf8');
 const events={},el={style:{},dataset:{},clientWidth:350,children:[{},{},{}],addEventListener(k,f){events[k]=f}};
 const root={scrollHeight:1200,clientHeight:600,scrollTop:120};
 const ctx=vm.createContext({$:id=>id==='grid25'?el:{children:[],addEventListener(){}},document:{scrollingElement:root},performance:{now:()=>1},drawSkins(){},skinPage:1});
 vm.runInContext("let focusSkin='';"+src.slice(src.indexOf('let lastSkinTap='),src.indexOf('let nameConfirmed'))+';initCollection()',ctx);
 const at=(x,y)=>({clientX:x,clientY:y,pointerId:1,pointerType:'touch',isPrimary:true,target:el});
 events.pointerdown(at(120,180));events.pointermove(at(105,155));events.pointermove(at(15,130));events.pointerup(at(15,130));
 assert.equal(root.scrollTop,120);assert.equal(ctx.skinPage,1);
 events.pointerdown(at(120,180));events.pointermove(at(95,168));events.pointermove(at(25,40));events.pointerup(at(25,40));
 assert.equal(root.scrollTop,120);assert.equal(ctx.skinPage,2);
});
test('season cycle, thunder, fire route, petting and moving shelf coordinates',()=>{
 const src=readFileSync(new URL('./game.js',import.meta.url),'utf8');
 const state={decorOn:{hearth:true},placement:{hearth:{x:120,y:180},flowers:{shelf:0},globe:{shelf:1}}};
 const ctx=vm.createContext({...rules,...home41,...loft40,state,$:()=>({}),reduceMotion:{matches:false}});
 vm.runInContext(src.slice(src.indexOf('let roomStart='),src.indexOf('function showCatalog('))+src.slice(src.indexOf('let touch37='),src.indexOf('function animateRoom('))+src.slice(src.indexOf('let planRoom41='),src.indexOf('async function roomAction33'))+src.slice(src.indexOf('function onTop42('),src.indexOf('let eating42=')),ctx);
 assert.deepEqual([0,86400,172800,259200,345600].map(t=>ctx.weather37(t).season),[0,1,2,3,0]);
 assert.ok(ctx.weather37(86460).bolt&&ctx.weather37(259300).snow&&ctx.weather37(100).rain);
 const pet={dataset:{}},cold=ctx.weather37(259300);
 assert.equal(ctx.react37(cold,100,pet).lit,false);
 assert.equal(ctx.react37(cold,900,pet).run,true);
 assert.equal(ctx.react37(cold,2500,pet).lit,true);
 vm.runInContext('touch37=2500',ctx);
 assert.ok(ctx.react37(cold,2800,pet).tap>.9);
 const spot=k=>ctx.visual40(k,ctx.position33(k));
 const left=spot('flowers'),right=spot('globe');
 assert.ok(left.x<right.x&&left.y<spot('hearth').y);
 state.placement.hearth.x=160;
 assert.ok(spot('globe').x>right.x);
 assert.ok(spot('globe').y<spot('hearth').y);
});

test('3.9.1: tree mirror stays inside anchored wrapper, fire clipped to hearth',()=>{
 const css=readFileSync(new URL('./style.css',import.meta.url),'utf8');
 assert.doesNotMatch(css,/\.piece33\[data-turn=[^{]+\{scale:/);
 for(const n of [1,2,3])assert.ok(css.includes('[data-turn="'+n+'"] .fir391{transform:scaleX('));
 const src=readFileSync(new URL('./game.js',import.meta.url),'utf8');
 const calls=[];
 const ctx=new Proxy({createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]||((...args)=>calls.push([k,...args]))});
 const env=vm.createContext({...rules,...home41,reduceMotion:{matches:false}});
 vm.runInContext(src.slice(src.indexOf('function flame391('),src.indexOf('// 4.2 — care')),env);
 const canvas={width:184,height:211,dataset:{turn:"0"},getContext:()=>ctx};
 env.flame391(canvas,0,false);
 assert.deepEqual(calls,[['clearRect',0,0,184,211]]);
 env.flame391(canvas,1,true);
 const clip=calls.findIndex(c=>c[0]==='clip');
 assert.ok(clip>0&&clip<calls.findIndex(c=>c[0]==='fillRect'));
 assert.equal(calls.at(-1)[0],'restore');
 const front=calls.find(c=>c[0]==='transform');
 assert.ok(front.slice(1).every(Number.isFinite)&&front[1]>0&&front[2]>0&&front[4]>0);
 assert.deepEqual(calls.find(c=>c[0]==='translate'),['translate',-19,-36]);
 calls.length=0;canvas.dataset.turn='1';env.flame391(canvas,2,true);
 const other=calls.find(c=>c[0]==='transform');
 assert.ok(other.slice(1).every(Number.isFinite)&&other[1]>0&&other[2]<0&&other[4]>0);
 assert.notDeepEqual(front,other);
 assert.ok(src.includes("flame.className='fire391';node.appendChild(flame)"));
});

test('4.0 loft coordinates round trip for old and new furniture',()=>{
 const items=Object.keys(rules.furnishings).filter(k=>rules.roomBounds(k));
 assert.equal(items.filter(k=>rules.furnishings[k].kind&&!rules.furnishings[k].copyOf&&rules.furnishings[k].kind!=='chandelier4915').length,45);
 assert.ok(items.filter(k=>rules.furnishings[k].copyOf).length>=135);
 for(const k of [...items,'coinRug','view39','art:common']){
   const b=rules.roomBounds(k);
   if(b.fixed){assert.deepEqual(loft40.floor40(k,b,128,34),{x:128,y:34});continue;}
   for(const x of [b.left,b.x,b.right])for(const y of [b.top,b.y,b.bottom]){
     const pt=loft40.floor40(k,b,x,y);
     assert.ok(pt.x>=b.w*.33&&pt.x<=256-b.w*.33&&pt.y>b.h*.33&&pt.y<=246,k);
     assert.deepEqual(loft40.unproject40(k,b,pt.x,pt.y),{x,y},k);
   }
 }
});

test('Four independent picture positions round trip on the wall',()=>{
 const b=rules.roomBounds('art:common');
 for(const x of [25,68,188,231]){const p=loft40.floor40('art:common',b,x,66);assert.deepEqual(loft40.unproject40('art:common',b,p.x,p.y),{x,y:66});}
});

test('Bright room cycle and stable arrangement with free mantel slots',()=>{
 const src=readFileSync(new URL('./game.js',import.meta.url),'utf8');
 const weather=vm.runInNewContext(src.slice(src.indexOf('function weather37('),src.indexOf('function react37('))+';weather37');
 assert.ok(weather(3100).sun>0&&weather(3300).sun<0&&weather(3700).sun>0);
 const keys=['bed38','sofa40_1','tree','hearth','flowers','table40_1'];
 const plan=list=>home41.plan41(list,rules.furnishings,{flowers:{shelf:0}});
 const out=plan(keys);
 assert.deepEqual(out,plan([...keys].reverse()));
 assert.equal(out.flowers,undefined);
 assert.equal(Object.keys(out).length,5);
 for(const a of Object.values(out))for(const b of Object.values(out)){
  if(a!==b)assert.ok(Math.abs(a.x-b.x)>=a.r+b.r||Math.abs(a.y-b.y)>=(a.y>b.y?a.h:b.h));
 }
});

test('4.2 complete motion deck, session speech and affordable chest counts',()=>{
 const src=readFileSync(new URL('./game.js',import.meta.url),'utf8');
 const ctx=vm.createContext({state:{},$:()=>({})});
 vm.runInContext(src.slice(src.indexOf('const gestures36='),src.indexOf('function gesture36('))+src.slice(src.indexOf('function limit42(')),ctx);
 const r={},seen=new Set();
 for(let i=0;i<300;i++){
   ctx.step42(r,5000*i,true);seen.add(r.sequence.map(([k])=>k).join('/'));
 }
 assert.equal(seen.size,300);
 for(let i=0;i<50;i++)ctx.say42('pet',i);
 assert.equal(vm.runInContext('spoken42.size===lines42.pet.length',ctx),true);
 const el={value:100,dataset:{}};
 ctx.limit42(el,100000,5000);assert.equal(el.value,20);
 ctx.limit42(el,85,30);assert.equal(el.value,2);
 ctx.limit42(el,29,30);assert.equal(el.value,0);
 ctx.state.unlimited=true;el.value=8;ctx.limit42(el,0,30);assert.equal(el.value,8);
});
test('4.2 passive accumulation retains fractions, food decays and fist bonus persists',()=>{
 const s=rules.defaults();s.levels.auto=1;s.levels.tap=1;s.meal42=s.lastSave=1000;s.fed42=40;
 assert.equal(rules.auto42(s,4),40);s.fifth42=4;assert.equal(rules.auto42(s,1),10);
 assert.equal(rules.tapReward(s,100,0,1000),11);assert.equal(rules.tapReward(s,101,10001,1000),11);
 assert.equal(rules.fullness42(s,361000),39);assert.equal(rules.fullness42(s,86400000),0);
 const efficiency=Object.values(rules.cases).map(c=>(c.min+c.max)/(2*c.cost));
 assert.ok(efficiency.every((v,i)=>!i||v>efficiency[i-1]));
});

test('4.2 room life turns the complete robot and talks to its pet',()=>{
 const src=readFileSync(new URL('./game.js',import.meta.url),'utf8');
 const decorOn={cat:true,bed38:true,shelf38:true,flowers:true,tree:true},state={...rules.defaults(),decorOn,placement:{flowers:{host:'shelf38',shelf:0}}};
 const pet={style:{setProperty(){}},dataset:{},firstElementChild:{style:{}},querySelectorAll:()=>[]};
 const room={classList:{toggle(){}},querySelector:()=>null,clientWidth:360};
 const els={};
 const ctx=vm.createContext({...rules,...loft40,...home41,state,pet,room,$:k=>els[k]??={style:{}},reduceMotion:{matches:false}});
 vm.runInContext(src.slice(src.indexOf('let roomStart=')),ctx);
 const dirs=new Set();
 for(let ms=0;ms<220000;ms+=100){
  ctx.life39(ms,ms/1000,{time:ms/1000,sun:1},pet,room,{tap:0,reach:0},decorOn);
  dirs.add(pet.dataset.facing);
  assert.doesNotMatch(pet.firstElementChild.style.transform,/NaN|undefined/);
 }
 assert.ok(vm.runInContext('lines42.pet.some(line=>spoken42.has(line))',ctx));
 // Exercise a straight walk away from the camera independent of detours.
 vm.runInContext("routine39.x=165;routine39.y=213;routine39.route=null;target44={key:'view39',until:230000}",ctx);
 for(let ms=220000;ms<225000;ms+=100){
   ctx.life39(ms,ms/1000,{time:ms/1000,sun:1},pet,room,{tap:0,reach:0},{});
   dirs.add(pet.dataset.facing);
 }
 assert.equal(dirs.size,4);
});

test('4.4 guidance checks actual progress, full opt out and skipped lessons',()=>{
 const src=readFileSync(new URL('./game.js',import.meta.url),'utf8');
 const hint=vm.runInNewContext(src.slice(src.indexOf('function hintIndex44'),src.indexOf('const prefs44='))+';hintIndex44',rules);
 const s={...rules.defaults(),clicks:120,coins:1000,meal42:0,fed42:0};
 assert.equal(hint(s,new Set(),1000),1);
 assert.equal(hint(s,new Set([1]),1000),3);
 assert.equal(hint(s,new Set([-1]),1000),-1);
 s.fed42=90;s.gems=3;
 assert.equal(hint(s,new Set(),1000),4);
 s.noTips44=true;assert.equal(hint(s,new Set(),1000),-1);
});
test('4.4 English catalog, static interface, tutorial and server messages',async()=>{
 const {english44}=await import('./locale44.js');
 for(const file of ['index.html','game.js','rules.js','closet2.js','market.mjs','ledger.mjs','online.js','worker.mjs']){
  const text=readFileSync(new URL('./'+file,import.meta.url),'utf8');
  assert.equal(english44(text).match(/[А-Яа-яЁё]+/g),null,file);
 }
 assert.equal(english44('Комната сохранена'),'Room saved');
 assert.equal(english44('Купить за 30 коинов'),'Buy for 30 coins');
 assert.equal(english44('Недостаточно золота.'),'Not enough gold.');
});

test('Balance icon follows equipped skins and respects reduced motion',()=>{
 const src=readFileSync(new URL('./game.js',import.meta.url),'utf8');
 const icon={},ctx={skins:rules.skins,state:{},coinImage:{},reduceMotion:{},setAura28(){},$:id=>{assert.equal(id,'balanceSkin');return icon}};
 const update=vm.runInNewContext(src.slice(src.indexOf('function skinSource('),src.indexOf('const skinImg='))+src.slice(src.indexOf('function updateCoin()'),src.indexOf('function pressCoin('))+';updateCoin',ctx);
 for(const matches of [false,true])for(const [key,skin] of Object.entries(rules.skins)){
  ctx.reduceMotion.matches=matches;ctx.state.activeSkin=key;update();
  assert.equal(icon.src,'assets/'+(!matches&&skin.glint||skin.image+'.png'));
  readFileSync(new URL(icon.src,import.meta.url));
 }
});

function animation492(){
 const src=readFileSync(new URL('./game.js',import.meta.url),'utf8');
 const act=vm.runInNewContext(src.slice(src.indexOf('function act492'),src.indexOf('let routine39'))+';act492');
 const vars={},pet={style:{setProperty:(k,v)=>{vars[k]=parseFloat(v)}},dataset:{},firstElementChild:{style:{}}};
 const r={x:128,y:180,speed:20};
 let t=0;
 function frames(n,options={}){
  for(let i=0;i<n;i++){
   t+=1/30;
   act(r,pet,{dt:1/30,t,travel:0,facing:'front',k:'idle',tap:0,side:1,gesture:[0,0,0,1,1,0],...options});
   assert.ok(Object.values(vars).every(Number.isFinite));
   assert.doesNotMatch(pet.firstElementChild.style.transform,/NaN|undefined|Infinity/);
  }
 }
 return {r,vars,pet,frames}
}
test('IIWII plants alternating feet by distance, turns and settles after walking',()=>{
 const {r,frames,vars}=animation492();
 frames(15,{walking:true,facing:'left',travel:.7});
 assert.ok(r.motion.yaw< -35);
 assert.ok(Math.abs(vars['--lDepth']-vars['--rDepth'])>1);
 const phase=r.motion.phase;
 frames(30,{walking:true,facing:'back'});
 assert.equal(r.motion.phase,phase);
 assert.ok(r.motion.yaw< -175);
 frames(30,{walking:true,facing:'right'});
 assert.ok(Math.abs(r.motion.yaw-39)<.1);
 frames(60);
 assert.ok(Math.abs(r.motion.yaw)<.01);
 assert.equal(vars['--lDepth'],vars['--rDepth']);
});
test('IIWII waves, reads, eats, plays and sleeps with separate facial poses',()=>{
 const {frames,vars,pet}=animation492();
 frames(12,{tap:1});assert.equal(pet.dataset.expression,'joy');
 assert.ok(vars['--rHand']< -14);
 frames(40,{reading:true,k:'books'});assert.ok(vars['--down']>1);
 assert.ok(vars['--lGrip']>9&&vars['--rGrip']< -9);
 frames(20,{k:'meal'});assert.ok(vars['--bite']>9);
 frames(30,{playing:true,k:'cat',side:-1});assert.ok(vars['--pupil']< -1);
 frames(60,{asleep:true,k:'bed38'});assert.equal(pet.dataset.expression,'sleep');
 assert.ok(vars['--lid']<.3);
 frames(40,{shock:true});assert.equal(pet.dataset.expression,'shock');
});
test('IIWII stays still with reduced motion',()=>{
 const {frames,pet,vars}=animation492();
 frames(1,{still:true});
 const first=JSON.stringify([pet.firstElementChild.style,vars]);
 frames(160,{still:true});assert.equal(JSON.stringify([pet.firstElementChild.style,vars]),first);
});

test('Dragging and turning before purchase only updates a temporary room preview',()=>{
 const src=readFileSync(new URL('./game.js',import.meta.url),'utf8');
 const layer={dataset:{},clientWidth:256,setPointerCapture(){},children:[]};
 const node={dataset:{piece:'tree'},style:{},classList:{add(){},remove(){},toggle(){}}};
 const state=rules.defaults(),before=JSON.stringify(state);
 const ctx=vm.createContext({...rules,...loft40,...home41,state,$:()=>layer});
 vm.runInContext(src.slice(src.indexOf('let roomStart='))+ ";catalog31='decor';begin493('tree');renderCabin=()=>{};dragSetup33()",ctx);
 const e={target:{closest:()=>node},pointerId:1,isPrimary:true,clientX:50,clientY:120,type:'pointerup'};
 layer.onpointerdown(e);layer.onpointerup(e);
 vm.runInContext('draft493.turns=1',ctx); // explicit rotate control, not a tap on the item
 layer.onpointerdown(e);layer.onpointermove({...e,clientX:108,clientY:169});layer.onpointerup(e);
 const draft=ctx.proposal493('tree');
 assert.equal(draft.turns,1);
 assert.equal(draft.mode,'buyPlaced');
 assert.equal(draft.place.x,ctx.position33('tree').x);
 assert.equal(JSON.stringify(state),before);
 vm.runInContext("confirm31=''",ctx);
 assert.equal(ctx.preview493('tree'),null);
 assert.equal(ctx.position33('tree').x,rules.roomBounds('tree').x);
 assert.equal(JSON.stringify(state),before);
});

test('Table between IIWII and hearth forces a detour, blocked destination stops outside furniture',()=>{
 const src=readFileSync(new URL('./game.js',import.meta.url),'utf8');
 const ctx=vm.createContext({});
 vm.runInContext(src.slice(src.indexOf('function clear494'),src.indexOf('function waypoint494')),ctx);
 const start={x:160,y:203},goal={x:44,y:150};
 const table={x:100,y:177,rx:31,ry:18};
 const route=ctx.path494(start,goal,[table]);
 assert.ok(route.length>1);
 let prev=start;
 for(const point of route){
   for(let i=0;i<=100;i++){
     const x=prev.x+(point.x-prev.x)*i/100,y=prev.y+(point.y-prev.y)*i/100;
     assert.ok(((x-table.x)/table.rx)**2+((y-table.y)/table.ry)**2>=1);
   }
   prev=point;
 }
 assert.equal(prev.x,goal.x);assert.equal(prev.y,goal.y);
 const blocked=ctx.path494(start,table,[table]).at(-1);
 assert.ok(ctx.clear494(blocked,blocked,[table]));
 assert.ok(Math.hypot(blocked.x-table.x,blocked.y-table.y)<23);
 assert.equal(ctx.path494(start,goal,[]).length,1);
});
test('Preview bar sits between room and comfort, catalog stays below the home menu',()=>{
 const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
 assert.match(html,/id="room31"[^]*id="choice38"[^]*id="life39"[^]*id="studio33"[^]*id="catalog31"/);
});

test('Skin details show every prize and update odds when supply runs out',()=>{
 const src=readFileSync(new URL('./game.js',import.meta.url),'utf8');
 const nodes={};
 const ctx=vm.createContext({...rules,state:rules.defaults(),extras:()=>0,rubyIcon:'ruby',koinIcon:'coin',$:id=>nodes[id]??={showModal(){}}});
 vm.runInContext(src.slice(src.indexOf('function extra497('),src.indexOf('function setup() {')),ctx);
 ctx.odds28({eye:449,royal:449});
 assert.equal(nodes.treasure497.innerHTML.match(/data-preview497=/g).length,6);
 for(const key of Object.keys(rules.skins)){
  ctx.about497(key);
  assert.ok(nodes.facts497.innerHTML.includes(rules.skins[key].name));
 }
 for(const key of ['eye','royal'])assert.equal(ctx.chance497(key),'0,225%');
 ctx.odds28({eye:450,royal:450});
 for(const key of ['eye','royal'])assert.equal(ctx.chance497(key),'0%');
});


test('Complete 3D sprite atlas covers every furniture model with four static views',async()=>{
 const {spriteCell4918,spriteMeta4918}=await import('./furniture-meta4918.js');
 const {readFileSync}=await import('node:fs');
 const art=readFileSync(new URL('./assets/furniture/room3d-1-4918.webp',import.meta.url));
 assert.equal(art.toString('ascii',8,12),'WEBP');assert.ok(art.length<600000);
 assert.equal(spriteCell4918,128);
 for(const [key,v] of Object.entries(rules.furnishings)){
   const k=v.kind||v.group||key;
   if(!rules.roomBounds(key)||['tree','pet38','door'].includes(k))continue;
   const meta=spriteMeta4918[k];
   assert.ok(meta, key);
   assert.ok(meta[1]>0&&meta[1]<=128&&meta[2]>0&&meta[2]<=128);
 }
});
test('Existing item draft keeps all original state until it is confirmed or returned to storage',()=>{
 const src=readFileSync(new URL('./game.js',import.meta.url),'utf8');
 const state=rules.defaults();state.decorOwned={tree:true};state.decorOn={tree:true};state.placement={tree:{x:62,y:153}};
 const before=JSON.stringify(state);
 const context=vm.createContext({...rules,state,anchors42:()=>({})});
 vm.runInContext(src.slice(src.indexOf('let roomStart='),src.indexOf('function showCatalog('))+';begin493("tree",true);draft493.pos={x:120,y:190};draft493.turns=1;',context);
 const save=vm.runInContext('existingPacket4917(draft493)',context);
 const store=vm.runInContext('existingPacket4917(draft493,true)',context);
 assert.equal(save.type,'placeExisting4917');assert.equal(save.place.x,120);
 assert.equal(store.mode,'remove');assert.equal(store.key,'tree');assert.equal(JSON.stringify(state),before);
});

test('4.9.18: owned furniture saves on drop; cancellation or invalid placement never commits',()=>{
 const src=readFileSync(new URL('./game.js',import.meta.url),'utf8');
 const layer={dataset:{},clientWidth:256,setPointerCapture(){},children:[]};
 const node={dataset:{piece:'tree'},style:{},classList:{add(){},remove(){},toggle(){}}};
 const state=rules.defaults();state.decorOn={tree:true};state.decorOwned={tree:true};
 const events=[],ctx=vm.createContext({...rules,...loft40,...home41,state,$:()=>layer,events,toast(){}});
 vm.runInContext(src.slice(src.indexOf('let roomStart='))+";catalog31='decor';renderCabin=()=>{};commitExisting4917=()=>{events.push(existingPacket4917(draft493));confirm31='';draft493=null};dragSetup33()",ctx);
 const e={target:{closest:()=>node},pointerId:1,isPrimary:true,clientX:65,clientY:140,type:'pointerup'};
 layer.onpointerdown(e);layer.onpointermove({...e,clientX:115,clientY:180});layer.onpointerup(e);
 assert.equal(events.length,1);assert.equal(events[0].type,'placeExisting4917');assert.ok(events[0].place);
 layer.onpointerdown(e);layer.onpointermove({...e,clientX:125,clientY:185});layer.onpointercancel({...e,type:'pointercancel'});assert.equal(events.length,1);
 layer.onpointerdown(e);layer.onpointermove({...e,clientX:-1000,clientY:-1000});layer.onpointerup(e);assert.equal(events.length,1);
});
test('4.9.18: isometric footprint snap rejects overlap and finds closest valid position',()=>{
 const keys=['bed38','sofa40_1','tree','hearth','flowers','table40_1','chairSky','pouf40_1'];
 const plan=home41.plan41(keys,rules.furnishings,{},{}),blocks=Object.entries(plan).map(([k,p])=>home41.footprint4918(k,rules.furnishings,p,0)).filter(Boolean);
 for(let i=0;i<blocks.length;i++)for(let j=i+1;j<blocks.length;j++)assert.equal(home41.overlap4918(blocks[i],blocks[j]),false);
 const bed=home41.footprint4918('bed38',rules.furnishings,plan.bed38);
 assert.equal(home41.snapPlacement4918('bed38',rules.furnishings,plan.bed38,[bed],0,2),null);
 const moved=home41.snapPlacement4918('bed38',rules.furnishings,plan.bed38,[bed],0,100);
 assert.ok(moved&&!home41.overlap4918(bed,home41.footprint4918('bed38',rules.furnishings,moved)));
});

test('4.9.19: mine background and feet share a single walkway anchor',()=>{
 const css=readFileSync(new URL('./style.css',import.meta.url),'utf8');
 const stage=css.match(/#companion\{--mine-floor:([\d.]+)%;[^}]+background-size:100% calc\(var\(--mine-floor\) \* 2\);background-position:center top/);
 assert.ok(stage);
 assert.match(css,/#companion #walker\{[^}]+bottom:calc\(100% - var\(--mine-floor\)\);[^}]+transform-origin:50% 100%/);
 assert.match(css,/#companion #walker \.robotBody\{[^}]+transform-origin:50% 100%/);
 for(const height of [126,146,166]){
   const floor=height*Number(stage[1])/100;
   assert.ok(Math.abs(floor-height*(Number(stage[1])/100*2)*.5)<1e-6);
   assert.ok(floor>=84 && height-floor>=35);
 }
 assert.match(css,/@keyframes workBoot492\{[^\n]+75%\{translate:0 0\}\}/);
});

test('4.9.19: companion poses cannot rotate the horizontal walking anchor or sink into the floor',()=>{
 const src=readFileSync(new URL('./game.js',import.meta.url),'utf8');
 const context=vm.createContext({});
 vm.runInContext(src.slice(src.indexOf('function groundPose4919('),src.indexOf('function updateCompanion(')),context);
 for(const angle of [0,-11,11,45,90,135,180,270,359]){
   const pose=context.groundPose4919(5,-3,angle,1.09);
   const y=parseFloat(pose.translate.split(' ')[1]),a=angle*Math.PI/180;
   assert.ok(y+(Math.abs(Math.sin(a))*18+Math.max(0,-Math.cos(a))*48)*1.09<=0.001,angle);
 }
 const play=src.slice(src.indexOf('function play27('),src.indexOf('function groundPose4919('));
 assert.match(play,/body\.style\.translate=pose\.translate;body\.style\.rotate=pose\.rotate/);
 assert.doesNotMatch(play,/robot\.style\.(rotate|translate|scale)=/);
});

test('4.9.20: Mine opens first, market remains in the main dock on every page, glow does not depend on press state',()=>{
 const html=readFileSync(new URL('./index.html',import.meta.url),'utf8'),css=readFileSync(new URL('./style.css',import.meta.url),'utf8'),src=readFileSync(new URL('./game.js',import.meta.url),'utf8');
 assert.match(html,/<nav class="dock" id="dock28"[^>]*>\s*<button[^>]+data-tab="click"/);
 assert.match(html,/id="developer4920">Разработчик/);
 assert.doesNotMatch(html,/Тест · ∞/);
 assert.match(src,/document\.querySelector\('#dock28 \[data-tab="click"\]'\)\.click\(\);\s*layoutDirty/);
 assert.match(css,/\[data-home=no\] #transferTab\{display:flex\}/);
 assert.match(css,/#coinArea::before\{[^}]+repeating-conic-gradient/);
 assert.match(css,/#aura28\{width:100%;height:100%;[^}]+opacity:1/);
 assert.match(src,/chestBusy\.add\('open'\);resetOpenCounts4920\(\);render\(\)/);
 assert.match(src,/const packet=pendingChest4920\|\|\{/);
 assert.match(src,/openRevision4920:revisionAtTap/);
});

test('4.9.20: rapid opens use one explicit count and retry the same request after a lost response',async()=>{
 const src=readFileSync(new URL('./game.js',import.meta.url),'utf8');
 const elements=new Map(),packets=[],saved=new Map();let now=1000,finish,fail=true,ids=0;
 const context=vm.createContext({state:{chestOpenRev4920:0,resetEpoch4918:0},currentPlayerId:'GR-test',signedIn:true,caseKeys:['wood'],
   $:id=>{if(!elements.has(id))elements.set(id,{value:5,open:false});return elements.get(id)},
   localStorage:{setItem:(k,v)=>saved.set(k,v),removeItem:k=>saved.delete(k),getItem:k=>saved.get(k)},
   performance:{now:()=>now},crypto:{randomUUID:()=>String(++ids)},Date,clearTimeout(){},setTimeout(){return 1},
   render(){},confirm:()=>true,enqueue:f=>f(),flushTaps:async()=>{},toast(){},report(){},outcome(){},showReward(){},showSkinReward4920(){},
   send:async p=>{packets.push(p);if(fail)await new Promise((resolve,reject)=>{finish=()=>reject(Error('network'))});return {total:1,gems:1}}
 });
 vm.runInContext(src.slice(src.indexOf('const chestBusy = new Set();'),src.indexOf('function lootMarkup33(')),context);
 const first=context.openChest4920({type:'openCases',counts:{wood:1}});
 await Promise.resolve();await Promise.resolve();
 assert.equal(elements.get('open-count-wood').value,1);
 await context.openChest4920({type:'openCases',counts:{wood:10}});
 assert.equal(packets.length,1);
 finish();await first;assert.equal(saved.size,1);
 now+=700;await context.openChest4920({type:'openCases',counts:{wood:10}});
 assert.equal(packets.length,1);
 fail=false;await context.openChest4920(null,true);
 assert.equal(packets.length,2);assert.deepEqual(packets[1],packets[0]);assert.equal(packets[1].counts.wood,1);assert.equal(saved.size,0);
});

test('4.9.21: coin aura extends past the arena on narrow phones without blocking controls',async()=>{
 const {AURA_SIDE4921,auraGeometry4921,createAura4921,drawAuraScene4921}=await import('./aura4921.js');
 const css=readFileSync(new URL('./style.css',import.meta.url),'utf8');
 assert.match(css,/#click \.arena\{overflow:visible\}/);
 assert.match(css,/#click\.active\{position:relative;z-index:4\}/);
 assert.match(css,/#click #aura28\{[^}]+width:var\(--aura-side\);height:auto;[^}]+pointer-events:none/);
 assert.match(css,/#click \.play-info\{position:relative;z-index:2\}/);
 for(const [width,height] of [[320,568],[390,844],[430,932],[530,640]]){
   const arena=width-20,stage=Math.max(146,Math.min(250,height*.30));
   const side=Math.min(arena+12,stage+184,520);
   const coin=Math.min(arena*.62,232,Math.max(135,height*.28));
   const geometry=auraGeometry4921(coin,side);
   const a=createAura4921('eye',5);a.radius=geometry.radius;
   const gradients=[];
   const ctx=new Proxy({createRadialGradient(...args){gradients.push(args[5]);return {addColorStop(){}}}},{get(o,k){return k in o?o[k]:()=>{}}});
   drawAuraScene4921(ctx,a,1000,true);
   assert.ok(side>stage+60);
   assert.ok(Math.max(...gradients)*side/AURA_SIDE4921>stage/2+15);
 }
});

test('4.9.21: aura profiles vary by skin and rapid taps bound and expire all transient effects',async()=>{
 const {AURA_LIMIT4921,auraProfile4921,createAura4921,auraActivity4921,drawAuraScene4921}=await import('./aura4921.js');
 assert.notEqual(auraProfile4921('eye',5).accent,auraProfile4921('royal',5).accent);
 assert.notEqual(auraProfile4921('eye',5).motif,auraProfile4921('royal',5).motif);
 const a=createAura4921('eye',5);
 const ctx=new Proxy({createRadialGradient(){return {addColorStop(){}}}},{get(o,k){return k in o?o[k]:()=>{}}});
 for(let t=0;t<10000;t+=10){auraActivity4921(a,t,0,30,()=>.5);assert.ok(a.particles.length<=AURA_LIMIT4921);assert.ok(a.waves.length<=4)}
 assert.ok(a.particles.length>0);
 assert.ok(a.heat<=1);
 drawAuraScene4921(ctx,a,10000);
 assert.ok(a.particles.length>0);
 drawAuraScene4921(ctx,a,12000);
 assert.equal(a.particles.length,0);assert.equal(a.waves.length,0);
});

test('4.9.33: only ruby exchange is offered; amounts and lost-response retries remain compatible',async()=>{
 const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
 const css=readFileSync(new URL('./style.css',import.meta.url),'utf8');
 const src=readFileSync(new URL('./game.js',import.meta.url),'utf8');
 assert.match(html,/<div id="currency411"[^>]*>[\s\S]*?3 за 1 коин/); assert.match(html,/<div id="clickSwap4922"/);
 assert.match(html,/data-sort="clicks"[^>]*><img[^>]*>Нажатия<\/button><button data-sort="gold"[^>]*><img[^>]*>Токины/);
 assert.match(html,/<div id="mineScene4922">\s*<div id="companion"[\s\S]*?<section id="click"/);
 assert.match(css,/#mineScene4922 #click \.arena\{background:transparent\}/);
 assert.match(css,/#gameShell\[data-home=no\] #mineScene4922,#gameShell\[data-developer=yes\] #mineScene4922\{display:none!important\}/);
 const {english44}=await import('./locale44.js');
 assert.equal(english44('Токины'),'Tokens');assert.equal(english44('Нажатия'),'Taps');
 const els=new Map(),choices=[{value:'rubies',checked:true},{value:'gold',checked:false}],packets=[];
 let seq=0,fail=false,gate;
 const get=id=>{
   if(!els.has(id)){const o={value:'1',src:'skin.png',open:false,showModal(){this.open=true},close(){this.open=false},querySelectorAll:()=>choices};
     Object.defineProperty(o,'valueAsNumber',{get(){return Number(this.value)}});els.set(id,o)}
   return els.get(id);
 };
 const context=vm.createContext({$:get,state:{hearts:10},heartPreview:null,signedIn:true,format:String,koinIcon:'K',rubyIcon:'R',gold498:()=> 'C',
   crypto:{randomUUID:()=>String(++seq)},enqueue:f=>f(),flushTaps:async()=>{},toast(){},
   send:async p=>{packets.push(p);if(fail)throw Error('offline');if(gate)await gate;return p.type==='gold411'?{gold:p.count*500}:{gems:p.count*3}}});
 vm.runInContext(src.slice(src.indexOf('function setupSwap4922()'),src.indexOf('function setup() {'))+';setupSwap4922()',context);
 assert.equal(get('clickSwap4922').onclick,undefined);get('koin411').onclick();
 get('qty411').value='2';get('qty411').oninput();assert.match(get('quote411').innerHTML,/\+6 R/);
 const e={preventDefault(){}};
 let finish;gate=new Promise(r=>finish=r);
 const first=get('exchange411').onsubmit(e);await Promise.resolve();await Promise.resolve();
 assert.equal(get('qty411').disabled,true);
 await get('exchange411').onsubmit(e);assert.equal(packets.length,1);
 finish();await first;gate=null;
 assert.equal(packets[0].type,'rubies411');assert.equal(packets[0].count,2);
 get('ruby411').onclick();
 get('plus411').onclick();assert.match(get('quote411').innerHTML,/\+6 R/);
 fail=true;await get('exchange411').onsubmit(e);
 assert.equal(get('qty411').disabled,true);
 get('swap411').close();get('ruby411').onclick();
 fail=false;await get('exchange411').onsubmit(e);
 assert.equal(packets[1].type,'rubies411');assert.deepEqual(packets[1],packets[2]);assert.equal(packets[2].count,2);
});

test('4.9.23: a maximum 100 selections and all 100 numbered reward cards, with static images',()=>{
 const src=readFileSync(new URL('./game.js',import.meta.url),'utf8'),html=readFileSync(new URL('./index.html',import.meta.url),'utf8'),css=readFileSync(new URL('./style.css',import.meta.url),'utf8');
 const env=vm.createContext({...rules});
 vm.runInContext(src.slice(src.indexOf('function allChestCounts4923'),src.indexOf('function chestOpeningBlocked4920'))+src.slice(src.indexOf('function lootMarkup33'),src.indexOf('function showBatchReward4923')),env);
 const counts=vm.runInContext('allChestCounts4923({skinChests:50,royalChests:30,inventory:{wood:100,gold:50}})',env);
 assert.equal(Object.values(counts).reduce((a,b)=>a+b,0),100);
 assert.equal(counts.treasure,50);assert.equal(counts.royal,30);assert.equal(counts.wood,20);
 const markup=vm.runInContext("lootMarkup33(Array.from({length:100},(_,i)=>i%3===0?{kind:'wood',gems:2,bonus:4,koins:1}:i%3===1?{id:'epic',kind:'treasure'}:{kind:'royal',koins:3}))",env);
 assert.equal((markup.match(/<figure /g)||[]).length,100);
 assert.match(markup,/#100<\/b>/);assert.doesNotMatch(markup,/\.gif/);assert.match(markup,/loading="lazy"/);
 assert.match(src,/open\.max=Math\.max\(1,Math\.min\(n,100\)\)/);
 assert.match(html,/id="lastChest4923"/);assert.match(css,/#modal\[data-batch4923=yes\] #loot33\{[^}]+overflow:auto/);
});

test('4.9.24: a fast click pair and another chest cannot start a second purchase; a saved lost response is replayed after restart',async()=>{
 const src=readFileSync(new URL('./game.js',import.meta.url),'utf8'),saved=new Map(),packets=[],receipts=[];
 let now=1000,fail=true,ids=0,release;
 const env=()=>vm.createContext({cases:rules.cases,chestPrice:rules.chestPrice,state:{chestPurchase4924:true,resetEpoch4918:0},currentPlayerId:'GR-test',signedIn:true,
  heartPreview:{hearts:5000},projectedBalance:()=>10000000,format:String,money26:String,
  $:id=>id,localStorage:{setItem:(k,v)=>saved.set(k,v),removeItem:k=>saved.delete(k),getItem:k=>saved.get(k)},
  performance:{now:()=>now},crypto:{randomUUID:()=>String(++ids)},Date,clearTimeout(){},setTimeout(){return 1},
  render(){},enqueue:f=>f(),flushTaps:async()=>{},toast(){},report(){},outcome(){},receipt:(button,count)=>receipts.push([button,count]),
  send:async p=>{packets.push(p);if(fail)await new Promise((resolve,reject)=>{release=()=>reject(Error('offline'))});return {count:p.count}}
 });
 const boot=()=>{const c=env();vm.runInContext("const chestBusy=new Set();"+src.slice(src.indexOf('let pendingPurchase4924'),src.indexOf('function range32('))+';restorePurchase4924()',c);return c};
 let c=boot();
 const first=c.purchaseChest4924({type:'buyCases',key:'wood',count:100});
 await Promise.resolve();await Promise.resolve();
 await c.purchaseChest4924({type:'buyRoyalChest',count:10});
 assert.equal(packets.length,1);
 release();await first;
 assert.equal(saved.size,1);
 now+=700;c=boot();
 await c.purchaseChest4924({type:'buySkinChest',count:20});
 assert.equal(packets.length,1);
 fail=false;await c.purchaseChest4924(null,true);
 assert.equal(JSON.stringify(packets[0]),JSON.stringify(packets[1]));assert.equal(packets[1].count,100);
 assert.deepEqual(receipts,[['case-buy-wood',100]]);assert.equal(saved.size,0);
 await c.purchaseChest4924({type:'buyRoyalChest',count:1});
 assert.equal(packets.length,2);
 now+=700;await c.purchaseChest4924({type:'buyRoyalChest',count:1});
 assert.equal(packets.length,3);
});

test('4.9.34: tutorial visits fifteen current destinations, supports back, reversible setting, skip and replay',async()=>{
 const src=readFileSync(new URL('./game.js',import.meta.url),'utf8'),html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
 const code=src.slice(src.indexOf(' const lessons=[',src.indexOf('function setup42')),src.indexOf('\n}\nconst spoken42'));
 const elements=new Map(),visited=[],highlighted=[],stored=new Map();
 const el=id=>{if(!elements.has(id))elements.set(id,{open:false,hidden:true,click(){visited.push(id)},classList:{add(c){if(c==='focus44')highlighted.push(id)},remove(){}},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false;this.onclose?.()}});return elements.get(id)};
 const document={querySelector(sel){
   if(sel==='dialog[open]')return null;
   const parts=sel.split(' ');
   for(const p of parts){if(p.startsWith('#'))assert.ok(html.includes('id="'+p.slice(1)+'"'),sel);else if(p.startsWith('.'))assert.ok(new RegExp('class="[^"]*'+p.slice(1)).test(html),sel);else if(p.startsWith('[data-tab='))assert.ok(html.includes(p.slice(1,-1)),sel)}
   return el(sel)
 },querySelectorAll(){return []},addEventListener(){},hidden:false};
 let timer; const state={mine4925:{},clicks:0},packets=[];
 const env=vm.createContext({$:el,document,settings:el('settings'),tour:el('tour42'),staffMode4920:()=>false,localPlayerKey:()=> 'test',read44:(k,d)=>stored.get(k)||d,write44:(k,v)=>stored.set(k,v),setInterval:f=>{timer=f},clearTimeout(){},setTimeout(){},performance:{now:()=>0},signedIn:true,state,drag33:false,busy31:false,confirm31:false,guidanceEvent4934(){},crypto:{randomUUID:()=> 'uuid'},enqueue:f=>f(),flushTaps:async()=>{},send:async p=>{packets.push(p);state.noTips44=!p.enabled},report:e=>{throw e}});
 vm.runInContext(code,env);timer();assert.equal(el('tour42').open,true);assert.equal(el('tourProgress4933').textContent,'1 / 15');
 for(let i=1;i<15;i++)el('next42').onclick();
 assert.equal(el('tourProgress4933').textContent,'15 / 15');
 el('prev42').onclick();assert.equal(el('tourProgress4933').textContent,'14 / 15');
 el('next42').onclick();el('next42').onclick();assert.equal(el('tour42').open,false);
 assert.ok(visited.includes('#chestNav [data-tab="owned"]'));assert.ok(visited.includes('#dock28 [data-tab="leaders4915"]'));
 assert.ok(highlighted.includes('.mineNav4930'));assert.ok(stored.get('guidance4934:test').finished);assert.ok(highlighted.includes('#skinInfo497'));
 el('learn42').onclick();assert.equal(el('tour42').open,true);assert.equal(el('tourProgress4933').textContent,'1 / 15');
 el('skip42').onclick();assert.equal(el('tour42').open,false);assert.equal(packets.length,0);
 el('tipsEnabled4934').checked=false;await el('tipsEnabled4934').onchange();
 assert.equal(state.noTips44,true);assert.equal(el('learn42').disabled,true);assert.equal(packets[0].type,'setTips4934');
 el('learn42').onclick();assert.equal(el('tour42').open,false);
 el('tipsEnabled4934').checked=true;await el('tipsEnabled4934').onchange();assert.equal(state.noTips44,false);
 el('learn42').onclick();assert.equal(el('tour42').open,true);
 
});


test('4.9.34 contextual guidance uses real impediments, revisits and better owned skins without judging inactivity',async()=>{
 const src=readFileSync(new URL('./game.js',import.meta.url),'utf8'),mine=await import('./mine4925.js');
 const pick=vm.runInNewContext(src.slice(src.indexOf('function guideTopic4934('),src.indexOf('function hintIndex44('))+';guideCandidate4934',{...rules,...mine});
 const now=10000000,state={...rules.defaults(),mine4925:mine.newMine4925(),clicks:65,coins:1000,ownedSkins:{luck:true,legendary:true}};
 const sig={activity:now-5000,blocks:[],nav:[],page:'click'};
 assert.equal(pick(state,sig,{},now).topic,5);
 assert.equal(pick({...state,noTips44:true},sig,{},now),null);
 assert.equal(pick(state,{...sig,activity:now-31000},{},now),null);
 assert.equal(pick(state,sig,{5:now-1000},now),null);
 const blocks=[{topic:9,at:now-1500},{topic:9,at:now-1000}];
 assert.equal(pick(state,{...sig,blocks},{},now).reason,'blocked');
 const nav=['skins','shop','skins','market','skins'].map((page,i)=>({page,at:now-10000+i*1000}));
 assert.equal(pick(state,{...sig,nav},{},now).reason,'nav');
 assert.equal(pick({...state,ownedSkins:{luck:true}},{...sig,nav:nav.slice(0,4)},{},now),null);
});

test('4.9.34 token currency and tap count are separate; mining keeps its destination',async()=>{
 const html=readFileSync(new URL('./index.html',import.meta.url),'utf8'),src=readFileSync(new URL('./game.js',import.meta.url),'utf8');
 assert.match(html,/<small id="coinLabel">Токины<\/small>/);
 assert.match(html,/data-tab="click"[^>]*><img[^>]*><span class="dockCaption4953"><span>Майнинг<\/span><\/span><\/button>/);
 assert.match(html,/data-sort="clicks"[^>]*><img[^>]*>Нажатия<\/button><button data-sort="gold"[^>]*><img[^>]*>Токины/);
 assert.match(src,/XP зависит от числа нажатий, а не от редкости/);
 const {english44}=await import('./locale44.js');
 assert.equal(english44('Токины'),'Tokens');assert.equal(english44('Майнинг'),'Mining');
});


test('Chest bonus token icons follow the equipped skin and remain static in every reward card',()=>{
 const src=readFileSync(new URL('./game.js',import.meta.url),'utf8');
 const env=vm.createContext({...rules});
 const render=vm.runInContext(src.slice(src.indexOf('function lootMarkup33'),src.indexOf('function showBatchReward4923'))+';lootMarkup33',env);
 for(const [key,skin] of Object.entries(rules.skins)){
  const markup=render(Object.keys(rules.cases).map(kind=>({kind,gems:1,bonus:5,koins:1})),key);
  const icon='assets/'+skin.image+'.png';
  assert.equal(markup.split('src="'+icon+'" alt="Токины"').length-1,Object.keys(rules.cases).length);
  assert.doesNotMatch(markup,/currency\.webp|\.gif/);
  readFileSync(new URL(icon,import.meta.url));
 }
 assert.ok(render([{kind:'wood',gems:1,bonus:5}],'invalid').includes('assets/skins/luck.png'));
 assert.match(src,/lootMarkup33\(drops,state\.activeSkin\)/);
 assert.match(src,/lootMarkup33\(result\.drops,state\.activeSkin\)/);
});
