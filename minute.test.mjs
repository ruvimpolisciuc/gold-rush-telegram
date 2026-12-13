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
  let shown=0;const timers=new Map(), elements=new Map();
  let id=0;
  const get=name=>{
   if(!elements.has(name))elements.set(name,{dataset:{},addEventListener(){},appendChild(el){if(el.className?.includes('with-heart'))shown++},remove(){},classList:{add(){},remove(){},contains(){return false}},style:{},getBoundingClientRect:()=>({width:200,height:200}),value:'1'});
   return elements.get(name);
  };
  const context=vm.createContext({...rules,art,clothesMarkup,crypto,console,performance:{now:()=>now},
   localStorage:{setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k),getItem:k=>storage.get(k)},
   window:{matchMedia:()=>({matches:true}),addEventListener(){}},document:{getElementById:get,createElement:get,addEventListener(){},hidden:false},
   setInterval(){},requestAnimationFrame(){},setTimeout(fn,ms){timers.set(++id,{fn,at:now+ms});return id},clearTimeout:i=>timers.delete(i),
   login,async mock(input){calls.push(input);const data=db.act('42',input,start+now);if(drop)throw Error('offline');return data}
  });
  const run=code=>vm.runInContext(code,context);
  run(readFileSync(new URL('./game.js',import.meta.url),'utf8').replace(/^import .*$/gm,''));
  run("api=mock; signedIn=true; currentPlayerId=login().playerId; applySnapshot(login());restoreQueue()");
  return {run,get,timers,shown:()=>shown};
 }
 let c=boot();
 const tap=()=>c.run('mine({isTrusted:true,detail:0})');
 for(let j=0;j<300;j++){
   tap();if(!j)assert.equal(c.get('coins').textContent,'0,10');
   now+=200;
   if(j%15===0)c.run('synchronize()');
 }
 assert.equal(calls.length,0);
 assert.equal(c.run("shownLevel"),rules.levelInfo({xp:300}).level);assert.equal(login().state.xp,0);
 const preview=Number(c.get("hearts").textContent);assert.ok(preview>=2);assert.equal(c.shown(),preview);assert.equal(login().state.hearts,0);
 const timer=[...c.timers.values()].find(t=>t.at===60000);
 assert.ok(timer);timer.fn();await c.run('queue');
 assert.equal(calls.length,1);assert.equal(login().state.clicks,300);
 assert.equal(login().state.hearts,preview);assert.equal(c.get("hearts").textContent,String(preview));
 assert.equal(c.run("xpNow().level"),rules.levelInfo({xp:300}).level);
 assert.equal(c.get('coins').textContent,'56,10');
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
 assert.equal(login().state.clicks,302);
});

test('Double tap requires two quick taps on the same owned, inactive skin',()=>{
 const src=readFileSync(new URL('./game.js',import.meta.url),'utf8');
 const el={children:[],addEventListener(){}},calls=[];
 let now=0;
 const ctx=vm.createContext({$:id=>id==='grid25'?el:{children:[],addEventListener(){}},performance:{now:()=>now},drawSkins(){},
   state:rules.defaults(),runAction:(type,details)=>calls.push([type,details.key,details.equipOnly])});
 vm.runInContext("let focusSkin='';"+src.slice(src.indexOf('let lastSkinTap='),src.indexOf('let nameConfirmed'))+';initCollection()',ctx);
 const tap=(id,ms=120)=>{now+=ms;el.onclick({target:{closest:()=>({dataset:{id}})}})};
 tap('silver');tap('silver',550);tap('luck');tap('luck');tap('dawn');tap('dawn');tap('silver');
 assert.equal(calls.length,0);
 tap('silver');tap('silver');
 assert.deepEqual(calls,[['skin','silver',true]]);
});
