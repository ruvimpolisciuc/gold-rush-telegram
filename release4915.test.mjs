import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {createLedger} from './ledger.mjs';
import {defaults,furnishings,roomBounds,closet,upgradePrice} from './rules.js';
import {art} from './outfit.js';
const op=(type,fields={})=>({type,...fields,requestId:randomUUID()});
const DEV='GR-7A65C97213AD45D4';
function setup(t){
 const db=new DatabaseSync(':memory:');
 const tx=f=>{db.exec('BEGIN IMMEDIATE');try{const r=f();db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}};
 const store=createLedger(db,tx);
 t.after(()=>db.close());
 const now=Date.now();
 function seed(id,publicId,extra={}){
   const state={...defaults(),resetVersion:490,lastSave:now,meal42:now,marketVersion:1,heartCursor:123,nickname:'Player_'+id,...extra};
   db.prepare('INSERT INTO players VALUES(?,?,?,?)').run(id,publicId,JSON.stringify(state),JSON.stringify({at:now,credit:3,combo:0}));
   return state;
 }
 return {db,store,now,seed,tx};
}
test('Private names, ranking totals since release, allowed profile fields, no counterfeit score',t=>{
 const {store,now,seed}=setup(t);
 const a='GR-1111111111111111',b='GR-2222222222222222';
 seed('1',a,{coins:9999,heartCursor:1,ownedSkins:{luck:true,silver:true},decorOn:{bed38:true},outfit:{0:'wear0_28'}});
 seed('2',b,{clicks:5,earned4915:{gold:500,rubies:100,koins:2}});
 const tap=store.act('1',op('tap',{gaps:[200,200],earned4915:{gold:9e9}}),now+1000);
 assert.equal(tap.state.earned4915.gold,tap.result.coins);
 const list=store.act('1',{type:'leaders4915',sort:'gold'},now+1000);
 assert.equal(list.state.economy,29);assert.equal(list.result[0].id,b);
 const read=store.act('2',{type:'profile4915',id:a});
 assert.equal(read.result.name,'Игрок 1111');assert.equal(read.result.home.decorOn.bed38,true);
 assert.equal(read.result.home.outfit[0],'wear0_28');
 assert.equal(read.result.heartCursor,undefined);assert.equal(read.result.telegram_id,undefined);
 assert.equal(read.result.coins,undefined);
 store.act('1',op('public4915',{on:true}));
 assert.equal(store.act('2',{type:'profile4915',id:a}).result.name,'Player_1');
 assert.throws(()=>store.act('1',{type:'profile4915',id:'__proto__'}),{status:404});
 assert.doesNotThrow(()=>store.act('1',{type:'leaders4915',sort:'__proto__'}));
});
test('Coin-only marketplace: ownership, fee, retries, no gold deduction',t=>{
 const {db,store,now,seed}=setup(t);
 const a='GR-1111111111111111',b='GR-2222222222222222';
 seed('1',a,{coins:100,hearts:10,ownedSkins:{luck:true,silver:true,legendary:true}});
 seed('2',b,{coins:10000,hearts:50});
 db.prepare("INSERT INTO pieces(skin,serial,owner,origin,born) VALUES('legendary',1,?,?,?)").run(a,a,now);
 assert.throws(()=>store.act('1',op('list',{piece:1,price:25})),{status:409});
 const list=store.act('1',op('list',{piece:1,price:25,currency:'koins'}));
 const packet=op('buy',{lot:list.result.lot,price:25,currency:'koins'});
 const purchased=store.act('2',packet);
 assert.equal(purchased.state.hearts,25);assert.equal(purchased.state.coins,10000);
 assert.equal(purchased.result.fee,5);assert.equal(purchased.state.ownedSkins.legendary,true);
 assert.equal(store.act('1',{type:'sync'}).state.hearts,30);
 assert.equal(store.act('2',packet).state.hearts,25);
 assert.equal(db.prepare('SELECT owner FROM pieces WHERE id=1').get().owner,b);
 assert.equal(store.act('1',{type:'sync'}).state.earned4915.koins,20);
});
test('Chest limits, idempotent spend, bulk upgrade and offline cap',t=>{
 const {store,now,seed}=setup(t);
 seed('1','GR-1111111111111111',{coins:100000,hearts:10000,gems:10000,levels:{...defaults().levels,auto:1},fed42:100,meal42:now+7*86400000});
 assert.throws(()=>store.act('1',op('buyCases',{key:'wood',count:101}),now),{status:400});
 const buy=op('buyCases',{key:'wood',count:100});
 const bought=store.act('1',buy,now);assert.equal(bought.state.inventory.wood,100);
 assert.equal(store.act('1',buy,now).state.inventory.wood,100);
 assert.equal(bought.state.coins,95000);
 const opened=op('openCases',{counts:{wood:100}});
 const result=store.act('1',opened,now);assert.equal(result.result.total,100);
 assert.deepEqual(store.act('1',opened,now).result,result.result);
 const up=store.act('1',op('upgrade',{key:'tap',count:3}),now);
 assert.equal(up.state.levels.tap,3);assert.equal(up.result.bought,3);
 assert.equal(up.state.gems,result.state.gems-[0,1,2].reduce((sum,n)=>sum+upgradePrice({...up.state,levels:{...up.state.levels,tap:n}},'tap'),0));
 const after=store.act('1',{type:'sync'},now+3*86400000);
 assert.equal(after.state.earned4915.gold-result.state.earned4915.gold,864000);
 assert.equal(store.act('1',{type:'sync'},now+3*86400000).state.coins,after.state.coins);
});
test('Furniture copies, chandelier exclusivity and mythic wardrobe render',t=>{
 const {store,seed,now}=setup(t);
 seed('1','GR-1111111111111111',{coins:100000,hearts:10000});
 const buy=k=>store.act('1',op('decorate',{key:k,mode:'buy',price:furnishings[k].cost}),now);
 const source='sofa40_0',copy=source+'Copy4915_2';
 assert.ok(roomBounds(copy));
 assert.throws(()=>buy(copy),{status:400});buy(source);
 const two=buy(copy);assert.ok(two.state.decorOn[source]&&two.state.decorOn[copy]);
 buy('chandelier4915Gold');const light=buy('chandelier4915Crystal');
 assert.equal(light.state.decorOn.chandelier4915Gold,undefined);
 assert.equal(light.state.decorOn.chandelier4915Crystal,true);
 assert.throws(()=>store.act('1',op('moveFurniture',{key:'chandelier4915Crystal',x:128,y:180}),now));
 assert.throws(()=>store.act('1',op('turn39',{key:'chandelier4915Crystal'}),now));
 const newGear=closet.filter(x=>x.mythic);assert.equal(newGear.length,12);
 for(const item of newGear){assert.match(art(item),/<svg/);assert.doesNotMatch(art(item),/undefined/)}
 const item=newGear[0];
 assert.equal(store.act('1',op('dress',{key:item.key,mode:'buy',price:item.price,currency:item.currency}),now).state.outfit[item.slot],item.key);
});
test('Moderation only developer, reports, ban, unban, reset reason and stable identity',t=>{
 const {store,db,seed,now}=setup(t);
 const target='GR-1111111111111111',reporter='GR-2222222222222222';
 seed('1',target,{coins:9000});seed('2',reporter);seed('3',DEV);
 const moderate=(mode,fields={})=>({type:'test36',action:op('moderation4915',{mode,...fields})});
 assert.throws(()=>store.act('2',moderate('reports')),{status:403});
 store.act('2',op('report4915',{target,kind:'cheat',reason:'Подозрительная серия'}),now);
 assert.equal(store.act('3',moderate('reports')).result.length,1);
 const reason='Проверка тестового механизма';
 store.act('3',moderate('ban',{target,reason,confirm:true}));
 assert.throws(()=>store.act('1',{type:'sync'}),{status:403});
 store.act('3',moderate('unban',{target,reason,confirm:true}));
 assert.equal(store.act('1',{type:'sync'}).state.coins,9000);
 const reset=moderate('reset',{target,reason,confirm:true});
 store.act('3',reset);store.act('3',reset);
 const cleared=store.act('1',{type:'sync'});
 assert.equal(cleared.playerId,target);assert.equal(cleared.state.coins,0);
 assert.equal(db.prepare('SELECT count(*) n FROM reset4915_backup').get().n,1);
 assert.match(cleared.state.mail[0].text,/Причина:/);
});
test('Currency migration archives gold orders without changing player balances or serials',t=>{
 const {db,store,now,seed,tx}=setup(t);
 const player='GR-3333333333333333';
 seed('3',player,{coins:2000,hearts:15,gems:20,ownedSkins:{luck:true,silver:true,legendary:true}});
 db.prepare("INSERT INTO pieces(skin,serial,owner,origin,born) VALUES('legendary',88,?,?,?)").run(player,player,now);
 db.prepare("INSERT INTO lots(piece,seller,price,created) VALUES(1,?,1500,?)").run(player,now);
 db.prepare("INSERT INTO sales(piece,skin,serial,seller,buyer,price,fee,created) VALUES(1,'legendary',88,?,'GR-2222222222222222',1200,240,?)").run(player,now);
 // Simulate a database from the previous release (drop new empty archives only in this test).
 for(const table of ['lots','bids','stars','sales'])db.exec('DROP TABLE '+table+'4915_gold_backup');
 db.prepare('DELETE FROM changes28 WHERE version IN (4915,490,370)').run();
 const migrated=createLedger(db,tx);
 assert.equal(db.prepare('SELECT count(*) n FROM lots').get().n,0);
 assert.equal(db.prepare('SELECT count(*) n FROM lots4915_gold_backup').get().n,1);
 assert.equal(db.prepare('SELECT serial FROM pieces WHERE id=1').get().serial,88);
 const state=migrated.act('3',{type:'sync'},now).state;
 assert.equal(state.coins,2000);assert.equal(state.hearts,15);assert.equal(state.gems,20);
 const history=migrated.act('3',{type:'market',view:'history'},now).result.rows;
 assert.equal(history[0].currency,'gold');assert.equal(history[0].price,1200);
});

test('Leaderboard can enumerate every public ID, beyond 1000 registered players',t=>{
 const {store,seed,now}=setup(t);
 for(let n=1;n<=1107;n++)seed(String(n),'GR-'+n.toString(16).toUpperCase().padStart(16,'0'),{clicks:1108-n});
 const all=[];
 for(let page=0;page<12;page++){
   const output=store.act('1',{type:'leaders4915',sort:'clicks',page},now);
   assert.equal(output.rankPage.total,1107);
   assert.equal(output.rankPage.offset,page*100);
   assert.equal(output.rankPage.more,page<11);
   all.push(...output.result);
 }
 assert.equal(all.length,1107);
 assert.equal(new Set(all.map(x=>x.id)).size,1107);
 assert.equal(all[0].clicks,1107);assert.equal(all.at(-1).clicks,1);
});
test('Already owned furniture can be placed and rotated in one action without charging again',t=>{
 const {store,seed,now}=setup(t);
 seed('1','GR-1111111111111111',{coins:12300,decorOwned:{tree:true},decorOn:{}});
 const result=store.act('1',op('decorate',{key:'tree',mode:'equip',price:furnishings.tree.cost,place:{x:160,y:175},turns:1}),now);
 assert.equal(result.state.coins,12300);
 assert.equal(result.state.decorOn.tree,true);
 assert.deepEqual(result.state.placement.tree,{x:160,y:175});
 assert.equal(result.state.turns39.tree,1);
});
test('Frame projection is monotonic with a constant wall slope and legal snapping',async()=>{
 const {floor40,unproject40}=await import('./loft40.js');
 const {nearestFrame4916}=await import('./rules.js');
 const b=roomBounds('art:common');
 for(let x=18;x<=238;x++){
   const p=floor40('art:common',b,x,66);
   assert.equal(p.x,x);
   assert.equal(p.y,50+Math.abs(x-128)*.38);
   assert.deepEqual(unproject40('art:common',b,p.x,p.y),{x,y:66});
 }
 assert.equal(nearestFrame4916(110,128,[25]),73);
 assert.equal(nearestFrame4916(160,128,[231]),183);
 assert.ok(Math.abs(nearestFrame4916(50,128,[48])-48)>=25);
});
