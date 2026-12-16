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
