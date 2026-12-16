import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {createLedger} from './ledger.mjs';
import {defaults} from './rules.js';
import {newMine4925,mineCatalog4925,mineCents4925,mineSpec4925,miningLevel4925,miningXP4925,dynamitePrice4925,blastReward4925} from './mine4925.js';
const ID='GR-1111111111111111';
function fixture(t,extra={}){
 const db=new DatabaseSync(':memory:');t.after(()=>db.close());
 const store=createLedger(db,f=>{db.exec('BEGIN IMMEDIATE');try{const r=f();db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}});
 const now=Date.now(),s={...defaults(),resetVersion:490,lastSave:now,meal42:now,marketVersion:1,heartCursor:123,nickname:'Miner',public4915:true,coins:1000000,...extra};
 db.prepare('INSERT INTO players VALUES(?,?,?,?)').run('1',ID,JSON.stringify(s),JSON.stringify({at:now,credit:3,combo:0}));
 const sync=(time=now)=>store.act('1',{type:'sync',mine4925:true},time).state;
 const make=(kind,m,props={})=>({type:'mineAction4925',requestId:randomUUID(),kind,revision:m.revision,...props});
 const act=(p,time=now)=>store.act('1',p,time);
 const up=(kind,m,level=m[kind]+1)=>make(kind,m,{level,price:mineSpec4925(kind,level).cost});
 return {sync,act,make,up,store,now,db};
}
test('300 unique catalog entries; escalating price, mine rank and rates',()=>{
 for(const kind of ['depth','robot','pick']){const list=mineCatalog4925(kind);assert.equal(list.length,100);assert.equal(new Set(list.map(v=>v.name)).size,100);assert.ok(list.every((v,i)=>!i||v.cost>list[i-1].cost))}
 assert.equal(miningLevel4925({xp:0}),0);assert.equal(miningLevel4925({xp:miningXP4925(5)}),5);
 const m=newMine4925();assert.equal(mineCents4925(m),10);assert.equal(mineCents4925({...m,depth:5}),60);
 assert.equal(mineCents4925({...m,depth:5,robot:20,pick:50}),150);
});
test('Migration preserves currencies, identity, skins and old mining contribution',t=>{
 const f=fixture(t,{levels:{...defaults().levels,auto:500},coins:1234,gems:88,hearts:77,ownedSkins:{luck:true,silver:true}});
 const s=f.sync();assert.equal(s.coins,1234);assert.equal(s.gems,88);assert.equal(s.hearts,77);assert.equal(s.ownedSkins.silver,true);assert.ok(mineCents4925(s.mine4925)>=509);
 assert.deepEqual(f.sync().mine4925,s.mine4925);
 assert.throws(()=>f.act({type:'upgrade',key:'auto',count:1,requestId:randomUUID()}),{status:409});
 assert.throws(()=>f.act({type:'decorate',key:'books',mode:'buy',requestId:randomUUID()}),{status:409});
});
test('Depth gated by mining XP; robot and pick need only clicks; retry and stale revision',t=>{
 const f=fixture(t,{xp:miningXP4925(1)});let s=f.sync(),m=s.mine4925;
 assert.throws(()=>f.act(f.up('depth',m,2)));const packet=f.up('depth',m);
 s=f.act(packet).state;assert.equal(s.mine4925.depth,1);assert.equal(s.coins,1000000-packet.price);
 assert.equal(f.act(packet).state.coins,s.coins);assert.throws(()=>f.act(f.up('depth',m)),{status:409});
 assert.throws(()=>f.act(f.up('depth',s.mine4925)));
 for(const kind of ['robot','robot','pick'])s=f.act(f.up(kind,s.mine4925)).state;
 assert.equal(s.mine4925.robot,2);assert.equal(s.mine4925.pick,1);
 const p=f.act({type:'mineProfile4925',id:ID}).result;assert.equal(p.mining.depth,1);assert.equal(p.balance.clicks,s.coins+s.cents/100);assert.equal(p.home,undefined);
});
test('Dynamite: inventory, price, tap charge and exactly-once payout',t=>{
 const f=fixture(t);let s=f.sync(),m=s.mine4925;
 assert.throws(()=>f.act(f.make('blast',m)));
 const unit=dynamitePrice4925(m);s=f.act(f.make('dynamite',m,{count:2,price:unit})).state;
 assert.equal(s.coins,1000000-2*unit);assert.equal(s.mine4925.dynamite,2);
 const blast=f.make('blast',s.mine4925),a=f.act(blast);assert.equal(a.result.superCombo,false);assert.equal(a.result.cents,300);assert.equal(f.act(blast).state.mine4925.dynamite,1);
 s=f.act({type:'tapMinute',requestId:randomUUID(),gaps:Array(100).fill(600),tail:0},f.now+60000).state;
 assert.equal(s.mine4925.charge,100);
 const big=f.make('blast',s.mine4925),b=f.act(big,f.now+60000);assert.equal(b.result.superCombo,true);assert.equal(b.result.cents,1200);assert.equal(b.state.mine4925.charge,0);assert.equal(b.state.mine4925.dynamite,0);
 assert.deepEqual(f.act(big,f.now+60000).result,b.result);
});
test('Offline earning is capped at one day, not three days',t=>{
 const f=fixture(t,{coins:0});let s=f.sync();
 s=f.sync(f.now+3*86400000);assert.equal(s.coins,8640);assert.equal(f.sync(f.now+3*86400000).coins,8640);
});

import {closet,miningLook4926} from './closet2.js';
import {art,clothesMarkup} from './outfit.js';
import {avatarMarkup4926,mineMotion4926} from './mine-avatar4926.js';
test('Restored IIWII wardrobe: 202 items, 50 new, all 100 distinct progression looks',()=>{
 assert.equal(closet.length,202);
 assert.equal(new Set(closet.map(i=>i.key)).size,202);
 assert.equal(closet.filter(i=>i.miningTheme!==undefined).length,50);
 for(const item of closet.filter(i=>i.miningTheme!==undefined))assert.ok(art(item).includes('<svg'));
 const looks=Array.from({length:100},(_,i)=>miningLook4926(i+1));
 assert.equal(new Set(looks.map(v=>JSON.stringify(v))).size,100);
 assert.deepEqual(miningLook4926(0),{});
 const old=closet.find(i=>i.slot===1&&i.miningTheme===undefined);
 assert.equal(miningLook4926(100,{1:old.key})[1],old.key);
 assert.ok(clothesMarkup({1:old.key},true).includes('<svg'));
 assert.match(avatarMarkup4926(0),/companion-face/);
 assert.equal(new Set(Array.from({length:8},(_,i)=>mineMotion4926(i*6500).mode)).size,5);
 assert.equal(mineMotion4926(100,0,200).mode,'blast');
});
test('Migrated mining accounts can buy, wear and remove legacy and new wardrobe items safely',t=>{
 const old=closet.find(i=>i.slot===1&&i.miningTheme===undefined),item=closet.find(i=>i.slot===2&&i.miningTheme!==undefined);
 const f=fixture(t,{gems:10000,hearts:10000,clothes:{[old.key]:true},outfit:{1:old.key}});
 let s=f.sync();assert.equal(s.outfit[1],old.key);assert.equal(s.clothes[old.key],true);
 const payload={type:'dress',key:item.key,mode:'buy',currency:item.currency,price:item.price,requestId:randomUUID()};
 assert.throws(()=>f.act({...payload,price:1}));
 assert.throws(()=>f.act({type:'dress',key:item.key,mode:'equip',requestId:randomUUID()}));
 s=f.act(payload).state;assert.equal(s.outfit[2],item.key);assert.equal(s.clothes[item.key],true);
 assert.equal(f.act(payload).state.gems,s.gems);
 const p=f.act({type:'mineProfile4925',id:ID}).result;
 assert.equal(p.mining.outfit[1],old.key);assert.equal(p.mining.outfit[2],item.key);
 s=f.act({type:'dress',key:item.key,mode:'remove',requestId:randomUUID()}).state;
 assert.equal(s.outfit[2],undefined);assert.equal(s.clothes[item.key],true);
});

import {equippedLook4927,shellPaint4927,appearanceMode4927} from './mine-avatar4926.js';
test('Classic appearance never forces generated armor onto an existing mining account',()=>{
 const hat=closet.find(i=>i.slot===0&&i.miningTheme===undefined);
 const manual={0:hat.key};
 for(let level=0;level<=100;level++){
  assert.deepEqual(equippedLook4927(level,{}),{});
  assert.deepEqual(equippedLook4927(level,manual),manual);
  assert.deepEqual(equippedLook4927(level,manual,'base'),{});
 }
 assert.equal(appearanceMode4927(undefined),'classic');
 assert.equal(equippedLook4927(100,manual,'level')[0],hat.key);
 assert.ok(Object.keys(equippedLook4927(100,{},'level')).length===5);
 const bare=avatarMarkup4926(100,manual,0,{appearance:'base'});
 assert.match(bare,/data-hat="no"/);assert.doesNotMatch(bare,/<svg/);assert.match(bare,/class="pick"><\/i>/);
 assert.match(avatarMarkup4926(100,manual,0,{appearance:'classic'}),/data-hat="yes"/);
 assert.equal(shellPaint4927(undefined,'base').paint,'#8059ac');
});
test('Appearance choice persists, costs nothing, and preserves old clothes and mining progress',t=>{
 const old=closet.find(i=>i.slot===0&&i.miningTheme===undefined);
 const f=fixture(t,{levels:{...defaults().levels,auto:500},gems:3000,hearts:3000,clothes:{[old.key]:true},outfit:{0:old.key}});
 let s=f.sync();assert.equal(s.mine4925.robot,100);assert.equal(s.appearance4927,undefined);
 const before={coins:s.coins,gems:s.gems,hearts:s.hearts,mine:s.mine4925};
 assert.equal(f.act({type:'mineProfile4925',id:ID}).result.mining.appearance,'classic');
 assert.throws(()=>f.act({type:'dress',mode:'appearance',key:'fake',requestId:randomUUID()}));
 for(const key of ['base','level','classic']){
  const packet={type:'dress',mode:'appearance',key,requestId:randomUUID()};
  s=f.act(packet).state;assert.equal(s.appearance4927,key);assert.equal(f.act(packet).state.appearance4927,key);
  assert.deepEqual({coins:s.coins,gems:s.gems,hearts:s.hearts,mine:s.mine4925},before);
  assert.equal(s.clothes[old.key],true);assert.equal(s.outfit[0],old.key);
  assert.equal(f.act({type:'mineProfile4925',id:ID}).result.mining.appearance,key);
 }
 f.act({type:'dress',mode:'appearance',key:'base',requestId:randomUUID()});
 s=f.act({type:'dress',mode:'equip',key:old.key,requestId:randomUUID()}).state;
 assert.equal(s.appearance4927,'classic');assert.equal(s.outfit[0],old.key);
});
