import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {randomUUID} from 'node:crypto';
import {createLedger} from './ledger.mjs';
import {defaults} from './rules.js';
import {newMine4925} from './mine4925.js';
import {auctionDay4972,auctionLot4972,nextBid4972,artifact4972} from './auction4972.js';

test('Auction holds whole tokens, refunds outbid player exactly, settles a single collectible and rejects stale bids',t=>{
 const db=new DatabaseSync(':memory:');t.after(()=>db.close());
 const store=createLedger(db,fn=>{db.exec('BEGIN IMMEDIATE');try{const r=fn();db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}});
 const now=Math.floor(Date.now()/auctionDay4972)*auctionDay4972+1000,lot=auctionLot4972(now);
 const ids=['GR-1111111111111111','GR-2222222222222222','GR-3333333333333333'];
 for(let i=0;i<3;i++){
  const state={...defaults(),mine4925:newMine4925(),resetVersion:490,lastSave:now,meal42:now,marketVersion:1,heartCursor:123,nickname:'Miner '+i,public4915:true,coins:i===2?500:5000,cents:37};
  db.prepare('INSERT INTO players VALUES(?,?,?,?)').run(String(i+1),ids[i],JSON.stringify(state),JSON.stringify({at:now,credit:3,combo:0}));
 }
 const view=(id,time=now)=>store.act(id,{type:'market',view:'auction4972'},time);
 const bid=(id,amount,round=lot,requestId=randomUUID(),time=now)=>store.act(id,{type:'auctionBid4972',lot:round,amount,requestId},time);
 const v=view('1');assert.equal(v.result.next,1000);assert.equal(v.result.amount,0);
 assert.throws(()=>bid('3',1000));assert.throws(()=>bid('1',999));assert.throws(()=>bid('1',1000000001));assert.throws(()=>bid('1',1000,lot-1));
 const op=randomUUID(),a=bid('1',1000,lot,op);assert.equal(a.state.coins,4000);assert.equal(a.state.cents,37);assert.equal(a.result.leading,true);
 const replay=bid('1',1000,lot,op);assert.equal(replay.state.coins,4000);
 assert.throws(()=>bid('1',1100));assert.throws(()=>bid('2',1000));
 const b=bid('2',1100);assert.equal(b.state.coins,3900);assert.equal(b.state.cents,37);assert.equal(b.result.leading,true);
 assert.equal(view('1').state.coins,5000);assert.equal(view('1').state.cents,37);assert.equal(view('1').result.leading,false);
 assert.equal(view('2').result.collection.total,0);
 const end=(lot+1)*auctionDay4972,n=view('2',end);
 assert.equal(n.result.lot,lot+1);assert.equal(n.result.next,1000);assert.equal(n.result.collection.items.length,1);assert.equal(n.result.collection.items[0].lot,lot);assert.equal(n.result.collection.items[0].amount,1100);
 assert.equal(view('1',end).result.collection.total,0);
 assert.equal(view('2',end).result.collection.total,1);
 assert.throws(()=>bid('1',1210,lot,randomUUID(),end));
 const profile=store.act('1',{type:'mineProfile4925',id:ids[1]},end).result;
 assert.equal(profile.artifacts4972.total,1);
 assert.equal(profile.artifacts4972.items[0].lot,lot);
 assert.ok(artifact4972(lot).ru);assert.equal(nextBid4972(1100),1210);
});
