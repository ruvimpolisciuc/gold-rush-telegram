import assert from 'node:assert/strict';
import test from 'node:test';
import {DatabaseSync} from 'node:sqlite';
import {randomUUID} from 'node:crypto';
import {createLedger} from './ledger.mjs';
import {defaults,heartChance,heartGuarantee,closet} from './rules.js';
import {createGameApi} from './online.js';

function fixture(t){
 const db=new DatabaseSync(':memory:');
 t.after(()=>db.close());
 const start=()=>createLedger(db,fn=>{
  db.exec('BEGIN');
  try{const out=fn();db.exec('COMMIT');return out}
  catch(e){db.exec('ROLLBACK');throw e}
 });
 let store=start();
 const act=(id,type='sync',fields={})=>store.act(id,{type,requestId:randomUUID(),...fields},100000);
 const seed=(id,s)=>db.prepare('INSERT INTO players VALUES(?,?,?,?)').run(id,id,JSON.stringify(s),JSON.stringify({at:90000,credit:10,combo:0}));
 return {db,act,seed,restart:()=>{store=start()}};
}

test('2.8 migration, offline seller payment, offer, snapshots and restart',t=>{
 const {db,seed,act,restart}=fixture(t);
 const s=defaults();delete s.economy;delete s.ownedSkins.luck;delete s.levels.duo;
 Object.assign(s,{coins:200000,cents:59,hearts:1001,gems:20001,activeSkin:'silver',marketVersion:1});
 seed('B',s);
 s.ownedSkins.epic=true;seed('A',s);
 db.exec(`DELETE FROM changes28 WHERE version=29;
 DROP TABLE lots29_backup;DROP TABLE bids29_backup;DROP TABLE sales29_backup;
 INSERT INTO pieces VALUES(1,'epic',1,'A','chest',0);
 INSERT INTO lots VALUES(1,1,'A',200,0);
 INSERT INTO bids VALUES(1,1,'B',100);
 INSERT INTO sales VALUES(1,1,'epic',1,'X','A',200,40,0)`);
 restart();
 const b=act('B').state;
 assert.deepEqual([b.coins,b.cents,b.hearts,b.gems,b.activeSkin],[20000,6,201,1001,'silver']);
 assert.equal(db.prepare('SELECT amount FROM bids').get().amount,10);
 assert.equal(db.prepare('SELECT price FROM sales').get().price,20);
 assert.throws(()=>act('B','buy',{lot:1,price:200}));
 const deal={lot:1,price:20,requestId:randomUUID()};
 assert.equal(act('B','buy',deal).result.net,16);
 restart();
 assert.equal(act('B','buy',deal).result.net,16);
 const a=act('A').state;
 assert.deepEqual([a.coins,a.cents,a.gems,a.hearts],[20000,22,1001,201]);
 assert.equal(act('B').state.cents,86);
 assert.equal(db.prepare('SELECT price FROM lots29_backup').get().price,200);
 assert.equal(db.prepare('SELECT count(*) n FROM balances29').get().n,2);
 assert.equal(db.prepare('SELECT price FROM sales WHERE id=1').get().price,20);
 const lot=act('B','list',{price:10,piece:1}).result.lot;
 assert.equal(act('A','buy',{lot,price:10}).result.fee,2);
});
test('Two-finger entitlement, one charge, doubled drop and normal XP',t=>{
 const {seed,act}=fixture(t);
 const s=defaults();s.hearts=150;s.heartAttempts=99;seed('A',s);
 const taps={gaps:Array(6).fill(120),doubles:[5]};
 assert.throws(()=>act('A','tap',taps));
 assert.equal(act('A','upgrade',{key:'duo'}).state.hearts,0);
 assert.throws(()=>act('A','upgrade',{key:'duo'}));
 assert.throws(()=>act('A','tap',{...taps,doubles:[5,5]}));
 const r=act('A','tap',taps).state;
 assert.deepEqual([r.cents,r.hearts,r.xp],[70,2,6]);
 assert.equal(heartGuarantee(s),100);
 assert.equal(heartChance(s),.01);s.levels.magnet=15;assert.equal(heartChance(s),.03);
 for(const [currency,lo,hi] of [['gems',10,500],['hearts',5,100]]){
  const prices=closet.filter(x=>x.currency===currency).map(x=>x.price);
  assert.deepEqual([Math.min(...prices),Math.max(...prices)],[lo,hi]);
 }
});
test('Client surfaces an insufficient funds error and refuses obsolete snapshots',async t=>{
 const api=createGameApi('test');
 t.mock.method(globalThis,'fetch',async()=>Response.json({error:'Недостаточно монет.'},{status:400}));
 globalThis.window={location:{origin:'http://localhost'}};
 t.after(()=>delete globalThis.window);
 await assert.rejects(api({type:'buyCases'}),/Недостаточно монет/);
 globalThis.fetch.mock.mockImplementation(async()=>Response.json({state:{}}));
 await assert.rejects(api({type:'sync'}),/Обновление сервера/);
});

test('Unlimited funds depend only on the stored public ID, including market settlement',t=>{
 const {db,act,seed,restart}=fixture(t);
 const owner='GR-7A65C97213AD45D4';
 seed('dev',defaults());
 db.prepare('UPDATE players SET public_id=? WHERE telegram_id=?').run(owner,'dev');
 seed('other', {...defaults(),ownedSkins:{silver:true,epic:true},unlimited:true});
 const fake={playerId:owner,public_id:owner,unlimited:true,state:{unlimited:true}};
 assert.equal(act('other','sync',fake).state.unlimited,false);
 assert.throws(()=>act('other','buyRoyalChest',fake));
 assert.throws(()=>act('other','upgrade',{...fake,key:'tap'}));
 assert.throws(()=>act('other','buyCases',{...fake,key:'wood',count:1}));
 assert.ok(act('dev').state.unlimited);
 act('dev','buyRoyalChest');act('dev','buySkinChest');
 act('dev','upgrade',{key:'tap'});act('dev','upgrade',{key:'duo'});
 act('dev','skin',{key:'dawn'});
 act('dev','buyCases',{key:'gold',count:3});
 const item=act('other','market',{view:'stock'}).result.rows[0];
 const {lot}=act('other','list',{piece:item.piece,price:1500}).result;
 act('dev','bid',{lot,price:1000});
 const bid=act('other','market',{view:'offers'}).result.rows[0].bid;
 act('other','accept',{lot,bid,price:1000});
 restart();
 const s=act('dev').state;
 assert.ok(s.unlimited&&s.ownedSkins.epic&&s.ownedSkins.dawn);
 assert.deepEqual([s.hearts,s.coins,s.gems,s.inventory.gold],[0,0,0,3]);
 assert.equal(act('other').state.coins,8);
 assert.equal(act('other').state.unlimited,false);
});
