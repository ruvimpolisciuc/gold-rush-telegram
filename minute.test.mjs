import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import * as rules from './public/rules.js';
import {createStore} from './server.mjs';
test('Minute timer, live estimate, lost reply, restart and purchase',async t=>{
 const db=createStore(':memory:'); t.after(db.close);
 const start=Date.now(), calls=[], storage=new Map();
 let now=0,drop=false;
 const login=()=>db.act('42',{type:'sync'},start+now);
 function boot(){
  const timers=new Map(), elements=new Map();
  let id=0;
  const get=name=>{
   if(!elements.has(name))elements.set(name,{addEventListener(){},appendChild(){},remove(){},classList:{add(){},remove(){},contains(){return false}},style:{},getBoundingClientRect:()=>({width:200,height:200}),value:'1'});
   return elements.get(name);
  };
  const context=vm.createContext({...rules,crypto,console,performance:{now:()=>now},
   localStorage:{setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k),getItem:k=>storage.get(k)},
   window:{matchMedia:()=>({matches:true}),addEventListener(){}},document:{getElementById:get,createElement:get,addEventListener(){},hidden:false},
   setInterval(){},requestAnimationFrame(){},setTimeout(fn,ms){timers.set(++id,{fn,at:now+ms});return id},clearTimeout:i=>timers.delete(i),
   login,async mock(input){calls.push(input);const data=db.act('42',input,start+now);if(drop)throw Error('offline');return data}
  });
  const run=code=>vm.runInContext(code,context);
  run(readFileSync(new URL('./public/game.js',import.meta.url),'utf8').replace(/^import .*$/gm,''));
  run("api=mock; signedIn=true; currentPlayerId=login().playerId; companionMessage=()=>{}; applySnapshot(login());restoreQueue()");
  return {run,get,timers};
 }
 let c=boot();
 const tap=()=>c.run('mine({isTrusted:true,detail:0})');
 for(let j=0;j<300;j++){
   tap();if(!j)assert.equal(c.get('coins').textContent,'1');
   now+=200;
   if(j%15===0)c.run('synchronize()');
 }
 assert.equal(calls.length,0);
 const timer=[...c.timers.values()].find(t=>t.at===60000);
 assert.ok(timer);timer.fn();await c.run('queue');
 assert.equal(calls.length,1);assert.equal(login().state.clicks,300);
 assert.equal(c.get('coins').textContent,'701');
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
