import assert from 'node:assert/strict';
import test from 'node:test';
import {DatabaseSync} from 'node:sqlite';
import {randomUUID} from 'node:crypto';
import {createLedger} from './ledger.mjs';
import {defaults,upgradePrice,heartChance,heartGuarantee,closet} from './rules.js';
import {createGameApi} from './online.js';

function fixture(t,sandbox=false){
 const db=new DatabaseSync(':memory:');
 t.after(()=>db.close());
 const start=()=>createLedger(db,fn=>{
  db.exec('BEGIN');
  try{const out=fn();db.exec('COMMIT');return out}
  catch(e){db.exec('ROLLBACK');throw e}
 },sandbox);
 let store=start();
 const act=(id,type='sync',fields={})=>store.act(id,{type,requestId:randomUUID(),...fields},100000);
 const seed=(id,s)=>db.prepare('INSERT INTO players VALUES(?,?,?,?)').run(id,id,JSON.stringify(s),JSON.stringify({at:90000,credit:10,combo:0}));
 return {db,act,seed,at:(id,time,input)=>store.act(id,{requestId:randomUUID(),...input},time),authorize:id=>store.authorizeTest(id),restart:()=>{store=start()}};
}

test('2.8 migration archives legacy gold lots; 4.9.15 trades settle in koins and survive restart',t=>{
 const {db,seed,act,restart}=fixture(t);
 const s=defaults();delete s.economy;delete s.ownedSkins.luck;delete s.levels.duo;
 Object.assign(s,{coins:200000,cents:59,hearts:1001,gems:20001,activeSkin:'silver',marketVersion:1});
 seed('B',s);
 s.ownedSkins.eye=true;seed('A',s);
 db.exec(`DELETE FROM changes28 WHERE version IN (29,4915);
 DROP TABLE lots29_backup;DROP TABLE bids29_backup;DROP TABLE sales29_backup;
 DROP TABLE lots4915_gold_backup;DROP TABLE bids4915_gold_backup;DROP TABLE stars4915_gold_backup;DROP TABLE sales4915_gold_backup;
 INSERT INTO pieces VALUES(1,'eye',1,'A','chest',0);
 INSERT INTO lots VALUES(1,1,'A',200,0);
 INSERT INTO bids VALUES(1,1,'B',100);
 INSERT INTO sales VALUES(1,1,'eye',1,'X','A',200,40,0)`);
 restart();
 const b=act('B').state;
 assert.deepEqual([b.coins,b.cents,b.hearts,b.gems,b.activeSkin],[20000,6,201,1001,'silver']);
 assert.equal(db.prepare('SELECT amount FROM bids4915_gold_backup').get().amount,10);
 assert.equal(db.prepare('SELECT price FROM sales4915_gold_backup').get().price,20);
 assert.equal(db.prepare('SELECT count(*) n FROM lots').get().n,0);
 assert.throws(()=>act('B','buy',{lot:1,price:200,currency:'koins'}));
 const listed=act('A','list',{piece:1,price:20,currency:'koins'}).result.lot;
 const deal={lot:listed,price:20,currency:'koins',requestId:randomUUID()};
 assert.equal(act('B','buy',deal).result.net,16);
 restart();
 assert.equal(act('B','buy',deal).result.net,16);
 const a=act('A').state;
 assert.deepEqual([a.coins,a.cents,a.gems,a.hearts],[20000,6,1001,217]);
 assert.equal(act('B').state.cents,6);assert.equal(act('B').state.hearts,181);
 assert.equal(db.prepare('SELECT price FROM lots29_backup').get().price,200);
 assert.equal(db.prepare('SELECT count(*) n FROM balances29').get().n,2);
 assert.equal(db.prepare('SELECT price FROM sales4915_gold_backup WHERE id=1').get().price,20);
 const lot=act('B','list',{price:10,piece:1,currency:'koins'}).result.lot;
 assert.equal(act('A','buy',{lot,price:10,currency:'koins'}).result.fee,2);
});
test('Two-finger entitlement, one charge, doubled drop and normal XP',t=>{
 const {seed,act}=fixture(t);
 const s=defaults();s.hearts=84;s.heartAttempts=249;seed('A',s);
 const taps={gaps:Array(6).fill(120),doubles:[5]};
 assert.throws(()=>act('A','tap',taps));
 assert.equal(act('A','upgrade',{key:'duo'}).state.hearts,0);
 assert.throws(()=>act('A','upgrade',{key:'duo'}));
 assert.throws(()=>act('A','tap',{...taps,doubles:[5,5]}));
 const r=act('A','tap',taps).state;
 assert.deepEqual([r.cents,r.hearts,r.xp],[35,2,6]);
 assert.equal(heartGuarantee(s),250);
 assert.equal(heartChance(s),.003);s.levels.magnet=15;assert.equal(heartChance(s),.01);
 for(const [currency,lo,hi] of [['gems',6,300],['hearts',8,180]]){
  const prices=closet.filter(x=>x.currency===currency).map(x=>x.price);
  assert.deepEqual([Math.min(...prices),Math.max(...prices)],[lo,hi]);
 }
});
test('Client surfaces an insufficient funds error and refuses obsolete snapshots',async t=>{
 const api=createGameApi('test');
 t.mock.method(globalThis,'fetch',async()=>Response.json({error:'Недостаточно золота.'},{status:400}));
 globalThis.window={location:{origin:'http://localhost'}};
 t.after(()=>delete globalThis.window);
 await assert.rejects(api({type:'buyCases'}),/Недостаточно золота/);
 globalThis.fetch.mock.mockImplementation(async()=>Response.json({state:{}}));
 await assert.rejects(api({type:'sync'}),/Обновление сервера/);
});

test('Only the saved developer identity can enter a separate test world',t=>{
 const {db,act,seed,restart}=fixture(t);
 const owner='GR-7A65C97213AD45D4';
 seed('dev',defaults());
 db.prepare('UPDATE players SET public_id=? WHERE telegram_id=?').run(owner,'dev');
 seed('other', {...defaults(),ownedSkins:{silver:true,eye:true},unlimited:true});
 const fake={playerId:owner,public_id:owner,unlimited:true,state:{unlimited:true}};
 assert.equal(act('other','sync',fake).state.unlimited,false);
 assert.throws(()=>act('other','buyRoyalChest',fake));
 assert.throws(()=>act('other','upgrade',{...fake,key:'tap'}));
 assert.throws(()=>act('other','buyCases',{...fake,key:'wood',count:1}));
 assert.equal(act('dev').state.canTest,true);
 assert.equal(act('dev').state.unlimited,false);
 assert.throws(()=>act('dev','buyRoyalChest'));
 const live=createLedger(db,fn=>fn());
 assert.throws(()=>live.authorizeTest('other'),{status:403});
 assert.throws(()=>live.authorizeTest('unknown'),{status:403});
 live.authorizeTest('dev');
 const room=fixture(t,true);
 const test=room.act('dev');
 assert.ok(test.state.unlimited&&test.state.testMode);
 assert.notEqual(test.playerId,owner);
 room.act('dev','buyRoyalChest');room.act('dev','openRoyalChest');
 room.act('dev','upgrade',{key:'epic'});
 room.act('dev','buyCases',{key:'gold',count:3});
 const item=act('other','market',{view:'stock'}).result.rows[0];
 const {lot}=act('other','list',{piece:item.piece,price:1500,currency:'koins'}).result;
 assert.throws(()=>room.act('dev','buy',{lot,price:1500,currency:'koins'}));
 assert.equal(room.act('dev','market',{view:'all'}).result.rows.length,0);
 assert.equal(act('dev','market',{view:'all'}).result.rows.length,1);
 restart();room.restart();
 assert.equal(room.act('dev').state.levels.epic,1);
 assert.equal(room.act('dev').state.inventory.gold,3);
 assert.equal(act('dev').state.levels.epic,0);
 assert.equal(act('dev').state.inventory.gold,0);
 assert.equal(act('dev').state.unlimited,false);
});

test('Historical 370 reset marker is restored without resetting existing player data',t=>{
 const {db,seed,restart,act}=fixture(t);
 const id='GR-7A65C97213AD45D4';
 const s=defaults();
 Object.assign(s,{marketVersion:1,nickname:'Test',xp:500,coins:12,hearts:2,gems:5,royalChests:3,skinChests:4,clothes:{hat:true}});
 s.levels.epic=8;s.ownedSkins.legendary=true;s.inventory.gold=4;
 seed(id,s);seed('B',s);
 db.exec(`DELETE FROM changes28 WHERE version=370;
 INSERT INTO pieces VALUES(1,'legendary',1,'${id}','chest',0),(2,'legendary',2,'B','chest',0);
 INSERT INTO lots VALUES(1,1,'${id}',100,0),(2,2,'B',200,0);
 INSERT INTO bids VALUES(1,1,'B',50),(2,2,'${id}',100);
 INSERT INTO stars VALUES('B',1),('${id}',2);`);
 restart();
 const data=act(id),kept=data.state;
 assert.equal(data.playerId,id);assert.equal(kept.resetVersion,490);
 assert.ok(kept.canTest&&!kept.unlimited);
 assert.deepEqual([kept.xp,kept.coins,kept.hearts,kept.gems,kept.levels.epic,kept.inventory.gold],[500,12,2,5,8,4]);
 assert.equal(act('B').state.xp,500);
 assert.equal(db.prepare("SELECT MAX(serial) n FROM pieces WHERE skin='legendary'").get().n,2);
 assert.equal(db.prepare('SELECT count(*) n FROM lots').get().n,2);
 assert.equal(db.prepare('SELECT count(*) n FROM bids').get().n,2);
 assert.equal(db.prepare('SELECT count(*) n FROM stars').get().n,2);
 assert.equal(db.prepare('SELECT version FROM changes28 WHERE version=370').get().version,370);
 restart();assert.equal(act(id).state.levels.epic,8);
});
test('upgrade prices plateau at individual caps',()=>{
 const s=defaults();
 for(const [key,cap] of Object.entries({epic:315,auto:315,tap:700000,rhythm:315,magnet:420,duo:84})){
  s.levels[key]=key==='magnet'?9:50000;
  assert.equal(upgradePrice(s,key),cap);
 }
});

test('cabin purchases validate cost, persist across restarts and do not change production',t=>{
 const {seed,act,restart}=fixture(t);
 seed('home',{...defaults(),coins:590,cents:34,lastSave:100000});
 const change=(key,mode,price,requestId=randomUUID())=>act('home','decorate',{key,mode,price,requestId}).state;
 assert.throws(()=>change('mint','equip'));
 assert.throws(()=>change('mint','buy',0));
 assert.throws(()=>change('constructor','buy',0));
 assert.throws(()=>change('aurora','buy',1800));
 const id=randomUUID();
 for(let i=0;i<2;i++)assert.equal(change('mint','buy',220,id).coins,370);
 assert.throws(()=>change('mint','buy',220));
 assert.throws(()=>change('sparks','buy',360));change('books','buy',90);
 restart();
 const s=act('home').state;
 assert.deepEqual([s.coins,s.cents,s.shellColor,s.decorOn.books],[280,34,'mint',true]);
 assert.deepEqual(s.levels,defaults().levels);
 assert.equal(change('lilac','equip').shellColor,'lilac');
 assert.equal(change('mint','equip').coins,280);
 assert.equal(change('books','remove').decorOn.books,false);
 assert.equal(change('books','equip').coins,280);
 assert.equal(act('other').state.decorOwned,undefined);
});

test('both special chests charge once, validate batches and award a piece per drop',t=>{
 const {seed,act,db}=fixture(t);
 for(const kind of ['Skin','Royal']){
  const stock=kind==='Skin'?'skinChests':'royalChests',buy='buy'+kind+'Chest',open='open'+kind+'Chest';
  seed(kind,{...defaults(),hearts:200});
  for(const count of [0,-1,1.2,9,null])assert.throws(()=>act(kind,buy,{count}));
  const pay={count:8,requestId:randomUUID()};
  for(let i=0;i<2;i++){
    const {state}=act(kind,buy,pay);
    assert.equal(state.hearts,0);assert.equal(state[stock],8);
  }
  assert.throws(()=>act(kind,buy,{count:1}));
  assert.throws(()=>act(kind,open,{count:9}));
  assert.throws(()=>act(kind,open,{count:0}));
  const request={count:8,requestId:randomUUID()};
  const first=act(kind,open,request);
  assert.equal(first.state[stock],0);
  assert.equal(first.result.drops.length,8);
  assert.deepEqual(act(kind,open,request).result,first.result);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM pieces WHERE owner=?').get(kind).n,first.result.drops.filter(d=>d.id).length);
 }
});
test('rug and chair swaps preserve other decor and owned variants',t=>{
 const {seed,act,restart}=fixture(t);
 seed('room',{...defaults(),coins:7500});
 const choose=(key,price)=>act('room','decorate',{key,price,mode:price?'buy':'equip'}).state;
 choose('tree',1800);choose('rugBlue',580);choose('chairSky',1950);choose('rugPine',720);
 const s=choose('chairWine',1950);
 assert.deepEqual(s.decorOn,{tree:true,rugPine:true,chairWine:true});
 restart();
 assert.equal(choose('chairSky').coins,500);
 assert.deepEqual(choose('rugBlue').decorOn,{tree:true,chairSky:true,rugBlue:true});
});

test('room ownership, positioning, frame removal on sale and save across restarts',t=>{
 const {seed,act,restart}=fixture(t);
 const s=defaults();s.coins=2000;s.ownedSkins.copper=true;s.ownedSkins.epic=true;
 seed('room',s);seed('visitor',{...defaults(),coins:500});
 const show=(slot,key)=>act('room','displaySkin',{slot,key}).state;
 for(const key of ['epic','silver','luck','gold',['copper']])assert.throws(()=>show('rug',key));
 assert.throws(()=>show('frame','copper'));
 assert.throws(()=>show('ornaments','epic'));
 assert.equal(show('rug','copper').coinRug,'copper');
 act('room','decorate',{mode:'buy',key:'tree',price:1800});
 act('room','decorate',{mode:'equip',key:'hearth'});
 assert.deepEqual(show('frame','epic').frame,['epic']);
 show('ornaments','epic');show('ornaments','copper');
 const move=(key,x,y)=>act('room','moveFurniture',{key,x,y});
 move('tree',160,162);move('art:epic',32,66);move('coinRug',120,232);
 assert.throws(()=>move('art:epic',32,185));
 assert.throws(()=>move('books',120,170));
 assert.throws(()=>move('tree',0,0));
 act('room','wallpaper',{key:'mint'});restart();
 const room=act('room').state;
 assert.equal(room.wallpaper,'mint');
 assert.deepEqual(room.placement.tree,{x:160,y:162});
 assert.deepEqual(room.ornaments,['epic','copper']);
 assert.equal(room.coins,200);
 assert.throws(()=>move('art:epic',128,66));
 assert.equal(act('room','exchange',{key:'epic',price:50}).result.gems,50);
 assert.deepEqual(act('room').state.frame,[]);
 assert.deepEqual(act('room').state.ornaments,['copper']);
 assert.equal(act('visitor').state.placement,undefined);
});
test('3.4 market migration, exchange prices, retry and ownership',t=>{
 const {db,seed,act,restart}=fixture(t);
 const s=defaults();
 Object.assign(s.ownedSkins,{common:true,uncommon:true,rare:true,epic:true,eye:true,legendary:true,dawn:true,copper:true});
 s.extras={common:1};s.activeSkin='common';
 seed('a',s);act('a');
 const piece=db.prepare("SELECT id FROM pieces WHERE skin='common'").get().id;
 db.exec("DELETE FROM changes28 WHERE version=34; INSERT INTO lots(piece,seller,price) SELECT id,owner,50 FROM pieces WHERE skin='common'");
 restart();
 assert.equal(db.prepare('SELECT count(*) n FROM lots').get().n,0);
 assert.deepEqual(act('a','market',{view:'stock'}).result.rows.map(i=>i.skin).sort(),['eye','legendary']);
 assert.throws(()=>act('a','list',{piece,price:200}));
 for(const key of ['eye','legendary','dawn','copper','silver','common'])assert.throws(()=>act('a','exchange',{key,price:500}));
 const op={requestId:randomUUID(),key:'common',price:10};
 act('a','exchange',op);restart();
 assert.equal(act('a','exchange',op).state.gems,10);
 assert.equal(act('a').state.activeSkin,'common');
 for(const [key,price] of Object.entries({common:10,uncommon:20,rare:35,epic:50})){
  act('a','exchange',{key,price});
  assert.throws(()=>act('a','exchange',{key,price}));
 }
 assert.equal(act('a').state.activeSkin,'silver');
 assert.equal(act('a').state.gems,125);
});
test('4.9.15 discounted prices, decimal precision, caps and exact debit',t=>{
 const {seed,act}=fixture(t);
 for(const key of ['auto','epic','rhythm']){
  const s=defaults(),[base,step]=({auto:[320,6],epic:[50,7],rhythm:[15,2]})[key];
  const price=n=>Math.max(1,Math.round(Math.min(4500,base+step*n)*.7));
  let remaining=[0,1,2].reduce((sum,n)=>sum+price(n),0);s.gems=remaining/10;seed(key,s);
  for(const level of [0,1,2,250,499,999,9999]){
   s.levels[key]=level;assert.equal(upgradePrice(s,key),price(level)/10);
  }
  for(const n of [0,1,2]){remaining-=price(n);assert.equal(act(key,'upgrade35',{key}).state.gems,remaining/10);}
  assert.throws(()=>act(key,'upgrade35',{key}));
 }
});
test('3.5 sell selected, duplicates and last copy with decimal balance',t=>{
 const {seed,act,restart,db}=fixture(t);
 const s=defaults();s.ownedSkins.common=true;s.activeSkin='common';
 s.gems=0.7;s.extras={common:128};s.frame=['common'];seed('batch',s);
 const sell=(count,owned,requestId=randomUUID())=>act('batch','exchange35',{count,owned,requestId,key:'common',price:10});
 for(const n of [0,130,1.2,-1,'3',null])assert.throws(()=>sell(n,129));
 const id=randomUUID();
 assert.equal(sell(10,129,id).state.gems,100.7);restart();
 assert.equal(sell(10,129,id).state.gems,100.7);
 assert.throws(()=>sell(119,129));
 const last=sell(118,119).state;
 assert.equal(last.gems,1280.7);assert.equal(last.activeSkin,'common');assert.equal(last.extras.common,0);
 assert.equal(db.prepare("SELECT COUNT(*) n FROM pieces WHERE owner='batch'").get().n,1);
 const empty=sell(1,1).state;
 assert.equal(empty.gems,1290.7);assert.deepEqual(empty.frame,[]);assert.equal(empty.activeSkin,'silver');
 assert.throws(()=>sell(1,1));
});
test('mantel has two slots, follows fireplace and releases items when removed',t=>{
 const {act,seed,restart}=fixture(t);
 seed('home37',{...defaults(),decorOn:{flowers:true,globe:true,books:true,chairWine:true}});
 const put=(key,shelf)=>act('home37','moveFurniture',{key,shelf});
 assert.throws(()=>put('flowers',0));
 act('home37','decorate',{key:'hearth',mode:'equip'});
 put('flowers',0);put('globe',1);
 assert.throws(()=>put('books',1));assert.throws(()=>put('books',2));
 assert.throws(()=>put('chairWine',0));
 act('home37','moveFurniture',{key:'hearth',x:85,y:180});
 restart();
 const saved=act('home37').state.placement;
 assert.deepEqual(saved,{flowers:{shelf:0},globe:{shelf:1},hearth:{x:85,y:180}});
 act('home37','moveFurniture',{key:'flowers',x:100,y:170});
 put('books',0);
 const after=act('home37','decorate',{key:'hearth',mode:'remove'}).state;
 assert.deepEqual(after.placement.flowers,{x:100,y:170});
 assert.equal(after.placement.books,undefined);assert.equal(after.placement.globe,undefined);
});

test('3.8: pet and floor swaps, furniture, persistence and rejected purchases',t=>{
 const {seed,act,restart}=fixture(t);
 seed('studio',{...defaults(),coins:8590});
 const pick=(key,price)=>act('studio','decorate',{mode:price?'buy':'equip',key,price}).state;
 pick('ash38');pick('cat',1200);pick('dog38',1200);pick('goose38',750);pick('frog38',420);
 pick('bed38',2800);pick('lamp38',540);pick('shelf38',1650);pick('oak38');
 restart();
 const state=pick('cat');
 assert.deepEqual(state.decorOn,{bed38:true,lamp38:true,shelf38:true,oak38:true,cat:true});
 assert.equal(state.coins,30);
 assert.throws(()=>pick('tree',1800),/Недостаточно/);
 assert.equal(pick('frog38').coins,30);
});

test('4.0: loft purchases, rotations and styles persist with previous room',t=>{
 const {seed,act,restart}=fixture(t);
 seed('loft',{...defaults(),coins:7400,decorOn:{tree:true},placement:{tree:{x:160,y:162}}});
 for(const key of ['sofa40_0','sofa40_2'])act('loft','decorate',{key,mode:'buy',price:3600});
 act('loft','moveFurniture',{key:'sofa40_2',x:130,y:170});
 act('loft','turn39',{key:'sofa40_2'});
 act('loft','wallpaper',{key:'sage'});
 restart();
 const s=act('loft').state;
 assert.equal(s.coins,200);
 assert.deepEqual(s.decorOn,{tree:true,sofa40_0:true,sofa40_2:true});
 assert.deepEqual(s.placement,{tree:{x:160,y:162},sofa40_2:{x:130,y:170}});
 assert.equal(s.turns39.sofa40_2,1);
 assert.equal(s.wallpaper,'sage');
});

test('Room layouts retain manual positions across automatic furnishing and restart',t=>{
 const {seed,act,restart}=fixture(t);
 seed('flat',{...defaults(),decorOn:{bed38:true},placement:{bed38:{x:68,y:190}}});
 assert.equal(act('flat','layout41',{auto:false}).state.auto41,false);
 assert.equal(act('flat','layout41',{auto:true}).state.placement.bed38.x,68);
 assert.equal(act('flat','moveFurniture',{key:'bed38',x:80,y:182}).state.manual41.bed38,true);
 restart();
 assert.equal(act('flat','layout41',{auto:false}).state.placement.bed38.x,80);
});

test('4.2 level boundaries, permanent fist levels survive taps',t=>{
 const {seed,act,restart}=fixture(t);
 for(const [key,limit] of Object.entries({auto:500,epic:500,rhythm:1000})){
  const s=defaults();s.levels[key]=limit-1;s.gems=500;seed(key,s);
  assert.equal(act(key,'upgrade35',{key}).state.levels[key],limit);
  assert.throws(()=>act(key,'upgrade35',{key}),/максимум/);
 }
 const s=defaults();s.levels.tap=2;s.gems=15;seed('work',s);
 const req={key:'tap',requestId:randomUUID()};
 assert.equal(act('work','upgrade',req).state.levels.tap,3);
 restart();assert.equal(act('work','upgrade',req).state.gems,14);
 assert.equal(act('work','upgrade',{key:'tap'}).state.levels.tap,4);
 assert.equal(act('work','tap',{gaps:[200,5,200]}).state.levels.tap,4);
});
test('4.2 feeding debits once and caps hunger',t=>{
 const {seed,act,restart}=fixture(t);
 seed('feed',{...defaults(),lastSave:100000,coins:1025});
 const meal={key:'soup',price:720,requestId:randomUUID()};
 assert.equal(act('feed','feed42',meal).state.fed42,100);
 restart();assert.equal(act('feed','feed42',meal).state.coins,305);
 assert.throws(()=>act('feed','feed42',{key:'apple',price:300}),/сыт/);
 assert.throws(()=>act('feed','feed42',{key:'bogus'}));
 assert.throws(()=>act('feed','feed42',{key:'apple',price:10,force:true}),/Цена/);
 assert.equal(act('feed','feed42',{key:'apple',price:300,force:true}).state.coins,5);
 seed('empty',{...defaults(),lastSave:100000,coins:0});
 assert.throws(()=>act('empty','feed42',{key:'pie',price:1200}),/токинов/);
});
test('4.2 shelf slots are scoped to the host and survive a move',t=>{
 const {seed,act}=fixture(t);
 seed('decor',{...defaults(),decorOn:{shelf38:true,hearth:true,flowers:true,globe:true,books:true}});
 const put=(key,host)=>act('decor','moveFurniture',{key,shelf:0,host});
 put('flowers','shelf38');put('globe','hearth');
 assert.throws(()=>put('books','shelf38'));
 assert.throws(()=>put('books','flowers'));
 const moved=act('decor','moveFurniture',{key:'shelf38',x:110,y:190,anchors:{hearth:{x:119,y:148}}}).state;
 assert.deepEqual(moved.placement.flowers,{host:'shelf38',shelf:0});
 assert.deepEqual(moved.fixed42.hearth,{x:119,y:148});
});

test('4.3 hunger only discounts elapsed hungry seconds and food restores full tap income',t=>{
 const {seed,act}=fixture(t);
 const s={...defaults(),coins:299,lastSave:90000,meal42:95000-360000,fed42:1};
 s.levels.auto=5;seed('hungry',s);
 assert.equal(act('hungry').state.cents,26);
 assert.equal(act('hungry','tap',{gaps:[200]}).result.coins,4);
 assert.equal(act('hungry','feed42',{key:'apple',price:300}).state.coins,0);
 assert.equal(act('hungry','tap',{gaps:[200]}).result.coins,5);
});
test('4.3 save freezes visible furniture and supports a small item on a pouf',t=>{
 const {seed,act,restart}=fixture(t);
 seed('cozy',{...defaults(),decorOn:{pouf40_0:true,books:true,flowers:true}});
 const host='pouf40_0';
 act('cozy','moveFurniture',{key:'flowers',host,shelf:0});
 assert.throws(()=>act('cozy','moveFurniture',{key:'books',host,shelf:1}));
 const anchors={[host]:{x:150,y:190}};
 assert.ok(act('cozy','save43',{anchors}).result.saved);
 restart();
 assert.deepEqual(act('cozy').state.fixed42,anchors);
 assert.deepEqual(act('cozy').state.placement.flowers,{host,shelf:0});
});

test('4.4 opting out is persisted per player across restarts',t=>{
 const {act,restart}=fixture(t);
 assert.equal(act('learner','skip44').state.noTips44,true);
 restart();assert.equal(act('learner').state.noTips44,true);
 assert.ok(!act('other').state.noTips44);
});
test('Promo codes grant the specified amount once globally, including across retries and restarts',t=>{
 const {seed,act,restart}=fixture(t),owner='GR-7A65C97213AD45D4';
 seed(owner,defaults());seed('a',{...defaults(),hearts:12});
 assert.throws(()=>act('a','issue471',{amount:700}),/доступа/);
 assert.throws(()=>act(owner,'issue471',{amount:500}),/доступа/);
 const issue=amount=>act(owner,'test36',{action:{type:'issue471',requestId:randomUUID(),amount}});
 for(const amount of [undefined,0,-1,2.5,'100'])assert.throws(()=>issue(amount),/целое/);
 const {code}=issue(735).result;
 const packet={code:code.toLowerCase(),requestId:randomUUID(),amount:9999};
 assert.equal(act('a','promoRedeem',packet).state.hearts,747);
 restart();
 assert.equal(act('a','promoRedeem',packet).state.hearts,747);
 for(const id of ['a','b'])assert.throws(()=>act(id,'promoRedeem',{code}),/использован/);
 assert.throws(()=>act('b','promoRedeem',{code:'0'.repeat(24)}),/неверный/);
 assert.equal(act('b').state.hearts,0);
});

test('Support is private, staff identity stays server-side, requests and unread counts persist',t=>{
 const {seed,act,restart}=fixture(t),dev='GR-7A65C97213AD45D4';
 seed(dev,{...defaults(),nickname:'PrivateName'});
 seed('a',{...defaults(),nickname:'Alice'});seed('b',defaults());
 const chat=(id,mode,fields={})=>id===dev?act(id,'test36',{action:{type:'support47',requestId:randomUUID(),mode,...fields}}).result:act(id,'support47',{mode,...fields}).result;
 const request={requestId:randomUUID(),body:"Help",staff:1};
 chat('a','send',request);chat('a','send',request);
 assert.throws(()=>chat('a','send',{ask:true}),/Введите сообщение/);
 assert.throws(()=>chat('b','inbox'),/доступа/);
 assert.throws(()=>chat('b','read',{thread:'a'}),/доступа/);
 assert.throws(()=>chat('b','send',{thread:'a',body:'fake'}),/доступа/);
 const inbox=chat(dev,'inbox');
 assert.equal(inbox.unread,1);assert.equal(inbox.threads[0].name,'Alice');
 assert.equal(chat(dev,'read',{thread:'a'}).messages[0].staff,0);
 assert.equal(chat(dev,'badge').unread,0);
 chat(dev,'send',{thread:'a',body:'Hello'});
 restart();
 assert.equal(chat('a','badge').unread,1);
 assert.equal(chat('b','read').messages.length,0);
 const reply=act('a','support47',{mode:'read'});
 assert.equal(reply.result.messages.at(-1).body,'Hello');
 assert.equal(reply.result.messages.at(-1).staff,1);
 assert.ok(!JSON.stringify(reply).includes(dev));
 assert.ok(!JSON.stringify(reply).includes('PrivateName'));
 assert.equal(chat('a','badge').unread,0);
});
test('Existing unused codes retain 500 emeralds after migration',async t=>{
 const {db,act,restart}=fixture(t);
 db.exec('ALTER TABLE promo46 DROP COLUMN amount');
 const {createHash}=await import('node:crypto');
 const code='ABCDEF'.repeat(4);
 db.prepare('INSERT INTO promo46(digest,issued) VALUES(?,?)').run(createHash('sha256').update(code).digest('hex'),1);
 restart();
 assert.equal(act('old','promoRedeem',{code}).state.hearts,500);
});

test('4.9 price progression, permanent fist bonus and meal efficiency',async()=>{
 const {bonus42,food42}=await import('./rules.js');
 const s=defaults();
 for(const [n,cost,bonus] of [[0,.7,0],[1,.8,1],[10,2.1,10],[11,2.2,11],[100,18.2,100]]){
   s.levels.tap=n;
   assert.equal(upgradePrice(s,'tap'),cost);
   assert.equal(bonus42(s),bonus);
 }
 const prices=Object.values(food42).map(([,price,gain])=>price/gain);
 assert.ok(prices[0]>prices[1]&&prices[1]>prices[2]);
});

test('4.9.15 preserves every player, archived market orders, support and promo usage',t=>{
 const {db,seed,restart,act}=fixture(t);
 const dev='GR-7A65C97213AD45D4';
 const s={...defaults(),nickname:'Tester',coins:599,hearts:54,gems:6,clothes:{hat:true},skinChests:4,xp:700,decorOn:{tree:true},marketVersion:1};
 s.levels.epic=2;s.inventory.wood=8;
 for(const id of [dev,'B'])seed(id,s);
 for(const table of ['lots','bids','stars','sales'])db.exec('DROP TABLE '+table+'4915_gold_backup');
 db.exec(`DELETE FROM changes28 WHERE version IN (490,4915);
 INSERT INTO pieces VALUES(1,'legendary',1,'B','chest',0);
 INSERT INTO lots VALUES(1,1,'B',900,0);
 INSERT INTO promo46 VALUES('used',0,'B',10,500);
 INSERT INTO support47(thread,staff,body,sent,request,ask) VALUES('B',0,'hello',0,'x',0);`);
 restart();
 for(const id of [dev,'B']){
   const data=act(id);
   assert.equal(data.playerId,id);assert.equal(data.state.canTest,id===dev);
   assert.equal(data.state.nickname,'Tester');assert.equal(data.state.resetVersion,490);
   assert.deepEqual([data.state.coins,data.state.hearts,data.state.gems,data.state.xp,data.state.levels.epic,data.state.inventory.wood,data.state.skinChests],[599,54,6,700,2,8,4]);
   assert.ok(data.state.decorOn.tree);assert.deepEqual(data.state.clothes,{hat:true});
 }
 assert.equal(db.prepare('SELECT count(*) n FROM lots').get().n,0);
 assert.equal(db.prepare('SELECT count(*) n FROM lots4915_gold_backup').get().n,1);
 assert.equal(db.prepare('SELECT serial FROM pieces').get().serial,1);
 assert.equal(db.prepare('SELECT claimed_by FROM promo46').get().claimed_by,'B');
 assert.equal(db.prepare('SELECT body FROM support47').get().body,'hello');
 act('B','tap',{gaps:[100]});restart();assert.equal(act('B').state.clicks,1);
});
test('4.9 ruby exchange expected values stay within 3% across chest types',async()=>{
 const {tiers,exchange,royalWeights}=await import('./rules.js');
 const treasure=tiers.reduce((n,t)=>n+t.weight*exchange(Object.keys(t.items)[0]),0)/1000;
 const royal=Object.entries(royalWeights).reduce((n,[k,w])=>n+w*exchange(k),0)/1000;
 assert.equal(treasure,18.75);assert.equal(royal,18.22);
 assert.ok(Math.abs(royal/treasure-1)<.03);
});

test('4.9.1 starter pacing and expected ruby yield per coin',async()=>{
 const {cases,chestPrice,tapReward}=await import('./rules.js');
 const s=defaults();
 const coins=Array.from({length:3000},(_,i)=>tapReward(s,i+1)).reduce((a,b)=>a+b,0)/100;
 assert.equal(coins,298.05);
 assert.equal(Math.floor(coins/cases.wood.cost),5);
 const p=heartChance(s),rate=300*p/(1-(1-p)**heartGuarantee(s));
 assert.ok(chestPrice/rate>12&&chestPrice/rate<18);
 let last=0;
 for(const box of Object.values(cases)){
  const yieldPerCoin=(box.min+box.max)/(2*box.cost);
  assert.ok(yieldPerCoin>last);
  last=yieldPerCoin;
 }
});

test('Room trial commits payment, rotation and placement together, rejects invalid slots',async t=>{
 const {furnishings}=await import('./rules.js');
 const {seed,act,restart}=fixture(t);
 seed('trial',{...defaults(),coins:9000});
 const buy=(key,place,turns=0)=>act('trial','decorate',{key,price:furnishings[key].cost,mode:'buyPlaced',place,turns}).state;
 assert.throws(()=>buy('tree',{x:0,y:10},2));
 assert.throws(()=>buy('cat',{x:120,y:180},1));
 assert.equal(act('trial').state.coins,9000);
 buy('table40_0',{x:135,y:172},1);
 const state=buy('flowers',{shelf:0,host:'table40_0'});
 assert.equal(state.coins,9000-furnishings.table40_0.cost-furnishings.flowers.cost);
 assert.throws(()=>buy('books',{shelf:0,host:'table40_0'}));
 restart();
 const saved=act('trial').state;
 assert.deepEqual(saved.placement.table40_0,{x:135,y:172});
 assert.equal(saved.turns39.table40_0,1);
 assert.deepEqual(saved.placement.flowers,{shelf:0,host:'table40_0'});
 assert.equal(saved.coins,state.coins);
 assert.ok(!saved.decorOwned.books);
});

test('Mythic active supply stops independently at 450 even inside a batch, Fiery Sun continues past 100',async t=>{
 const {db,seed,act,restart}=fixture(t);
 const {skins,tradable}=await import('./rules.js');
 const crypto=(await import('node:crypto')).default;
 const {syncBuiltinESMExports}=await import('node:module');
 const original=crypto.randomInt;
 try{
  crypto.randomInt=n=>n-1;
  syncBuiltinESMExports();
  seed('A',{...defaults(),marketVersion:1,royalChests:8,skinChests:8});
  seed('B',{...defaults(),marketVersion:1,royalChests:8,skinChests:8});
  const piece=db.prepare("INSERT INTO pieces(skin,serial,owner,origin,born) VALUES(?,?,'old','old',0)");
  for(const k of ['eye','royal'])for(let n=1;n<=449;n++)piece.run(k,n);
  piece.run('legendary',100);
  const a=act('A','openSkinChest',{count:8});
  assert.deepEqual(a.mythicIssued,{eye:450,royal:449});
  assert.equal(a.result.drops[0].serial,450);
  assert.equal(a.result.drops[1].id,'legendary');
  assert.equal(a.result.drops[1].serial,101);
  const b=act('B','openRoyalChest',{count:8});
  assert.equal(b.result.drops[0].id,'royal');
  assert.equal(b.result.drops.filter(d=>d.id==='royal').length,1);
  restart();
  assert.deepEqual(act('A','openRoyalChest',{count:8}).mythicIssued,{eye:450,royal:450});
  assert.ok(act('B','openSkinChest',{count:8}).result.drops.every(d=>d.id==='legendary'));
  assert.ok(tradable('royal')&&tradable('eye'));
  assert.equal(skins.legendary.limit,undefined);
 }finally{crypto.randomInt=original;syncBuiltinESMExports()}
});

test('Coin bonuses roll per chest, credit once and persist on retry',async t=>{
 const {cases,chestCoins497,skinRebate497}=await import('./rules.js');
 for(const spec of [...Object.values(cases),skinRebate497]){
  assert.equal(Array.from({length:100},(_,i)=>chestCoins497(spec,i)).reduce((a,b)=>a+b),spec.coinChance*spec.coinPrize);
 }
 const {seed,act,restart}=fixture(t);
 const counts={wood:2,gold:1,myth:1,obsidian:1};
 seed('bonus',{...defaults(),hearts:13,inventory:counts,skinChests:2,royalChests:2});
 const crypto=(await import('node:crypto')).default;
 const {syncBuiltinESMExports}=await import('node:module');
 const original=crypto.randomInt;
 try{
  crypto.randomInt=(a,b)=>b===undefined?0:a;syncBuiltinESMExports();
  let balance=13;
  for(const [type,expected] of [['openCases',18],['openSkinChest',2],['openRoyalChest',2]]){
   const req={counts,count:2,requestId:randomUUID()};
   const res=act('bonus',type,req);
   assert.equal(res.result.koins,expected);
   balance+=expected;
   assert.equal(res.state.hearts,balance);
   assert.equal(act('bonus',type,req).state.hearts,balance);
  }
  restart();assert.equal(act('bonus').state.hearts,balance);
 }finally{crypto.randomInt=original;syncBuiltinESMExports()}
});

test('Mail, developer permissions, character limit, gift receipts and presence',t=>{
 const {act,seed,restart}=fixture(t),dev='GR-7A65C97213AD45D4';
 for(const id of [dev,'a','b'])seed(id,defaults());
 const mail=(id,mode,extra={})=>act(id,'support47',{mode,...extra}).result;
 const action={type:'support47',requestId:randomUUID(),mode:'broadcast',gift:42,body:'News'};
 for(const id of [dev,'a']){
   assert.throws(()=>mail(id,'broadcast',action),/доступа/);
   assert.throws(()=>mail(id,'inbox'),/доступа/);
 }
 assert.throws(()=>act('a','test36',{action}),/доступа/);
 assert.equal(mail('a','badge').online,1);
 assert.equal(mail('b','badge').online,2);
 for(let n=0;n<2;n++)act(dev,'test36',{action});
 assert.equal(mail('a','badge').newsUnread,1);
 const news=mail('a','news');
 assert.equal(news.unread,0);
 assert.equal(news.messages.length,1);
 assert.ok(!JSON.stringify(news).includes(dev));
 const {id}=news.messages[0];
 mail('a','gift',{id});restart();mail('a','gift',{id});
 assert.equal(act('a').state.hearts,42);
 assert.equal(act('b').state.hearts,0);
 assert.equal(mail('b','badge').unread,1);
 assert.throws(()=>mail('b','send',{body:'я'.repeat(1001)}));
 for(let n=0;n<5;n++)mail('b','send',{body:'я'.repeat(1000)});
 assert.throws(()=>mail('b','send',{body:'X'}),/минуту/);
});
test('Equipped skin pays fractional tap bonuses and auto income, then doubles taps',async t=>{
 const {perks498,rate42,skins}=await import('./rules.js');
 const {seed,act}=fixture(t);
 const run=key=>{
  const s=defaults();s.lastSave=100000;s.activeSkin=key;s.ownedSkins[key]=true;
  seed(key,s);
  const z=act(key,'tapMinute',{gaps:Array(10).fill(100),tail:0}).state;
  s.levels.auto=1;
  return [z.coins*100+z.cents,rate42(s)];
 };
 const [base,rate]=run('luck');
 for(const key of ['legendary','eye','copper','royal']){
  const p=perks498(key);
  assert.deepEqual(run(key),[Math.floor(base*(100+p.tap)/100),rate*(100+p.auto)/100]);
 }
 assert.equal(skins.copper.cost,1);
 const s=defaults();s.activeSkin='eye';s.ownedSkins.eye=true;s.charge498=199;
 seed('rush',s);
 const r=act('rush','tapMinute',{gaps:[100,100],tail:0}).state;
 assert.equal(r.rushEnd,107900);
 assert.equal(r.coins*100+r.cents,Math.floor(base*3*1.15/10));
});
test('Mixed boxes award either a full refund or a skin, with the boundary at 55%',async t=>{
 const {act,seed}=fixture(t);
 const crypto=(await import('node:crypto')).default;
 const {syncBuiltinESMExports}=await import('node:module');
 const orig=crypto.randomInt, rolls=[54,55,54,55];
 seed('mix',{...defaults(),skinChests:2,royalChests:2});
 try{
  crypto.randomInt=(a,b)=>b===26?25:a===100?rolls.shift():b===undefined?0:a;
  syncBuiltinESMExports();
  for(const type of ['openSkinChest','openRoyalChest']){
   const {drops,koins}=act('mix',type,{count:2}).result;
   assert.deepEqual(drops[0],{koins:25});
   assert.ok(drops[1].id&&!drops[1].koins);
   assert.equal(koins,25);
  }
  assert.equal(act('mix').state.hearts,50);
 }finally{crypto.randomInt=orig;syncBuiltinESMExports()}
});
test('Mail dot stays until visible, clear is personal and preserves gifts and unread replies',t=>{
 const {act,seed,restart}=fixture(t),owner='GR-7A65C97213AD45D4';
 for(const id of [owner,'a','b'])seed(id,defaults());
 const staff=(mode,extra)=>act(owner,'test36',{action:{type:'support47',mode,requestId:randomUUID(),...extra}}).result;
 const mail=(mode,extra={},who='a')=>act(who,'support47',{mode,visible499:true,news:true,...extra}).result;
 for(const gift of [0,5])staff('broadcast',{body:'News',gift});
 mail('send',{body:'Help'});staff('send',{thread:'a',body:'Reply'});
 const letters=mail('news');
 assert.equal(letters.unread,3);
 assert.equal(mail('seen499',{ids:letters.messages.map(m=>m.id)}).unread,1);
 mail('clear499');restart();
 assert.equal(mail('news').messages.length,1);
 assert.equal(mail('news',{},'b').messages.length,2);
 const id=letters.messages[1].id;
 mail('gift',{id});mail('clear499');mail('gift',{id});
 assert.equal(act('a').state.hearts,5);
 assert.equal(mail('news').messages.length,0);
 mail('clear499',{news:false});
 const reply=mail('read').messages.at(-1);
 assert.equal(reply.body,'Reply');
 assert.equal(mail('seen499',{news:false,ids:[reply.id]}).unread,0);
 mail('clear499',{news:false});
 assert.ok(!mail('read').messages.some(m=>m.id===reply.id));
 assert.equal(staff('read',{thread:'a'}).messages.length,2);
});

test('Edge placement survives reopening and can be moved back',async t=>{
 const {act,seed,restart}=fixture(t);
 const {roomBounds,furnishings}=await import('./rules.js');
 const {floor40,unproject40}=await import('./loft40.js');
 for(const key of [...Object.keys(furnishings).filter(k=>roomBounds(k)),'view39','art:epic','coinRug']){
  const b=roomBounds(key),wall=key==='view39'||key==='art:epic';
  if(b.fixed){assert.deepEqual(unproject40(key,b,-100,356),{x:b.x,y:b.y});continue;}
  for(const x of [-100,356]){
   const pos=unproject40(key,b,x,wall?-100:356);
   const edge=floor40(key,b,pos.x,pos.y);
   assert.ok(x<0?edge.x<=2:edge.x>=254,key);
   assert.ok(b.door?edge.y===82+Math.abs(edge.x-128)*.38:wall?edge.y>=20&&edge.y<=34:edge.y>=256&&edge.y<256+b.h*.33,key);
   assert.deepEqual(unproject40(key,b,edge.x,edge.y),pos);
  }
 }
 seed('edge',{...defaults(),decorOn:{tree:true}});
 const move=(key,x,y)=>act('edge','moveFurniture',{key,x,y});
 move('tree',0,324);move('view39',256,0);act('edge','save43');restart();
 const positions=act('edge').state.placement;
 assert.deepEqual(positions.tree,{x:0,y:324});
 assert.deepEqual(positions.view39,{x:256,y:0});
 assert.throws(()=>move('tree',-1,324));
 assert.throws(()=>move('tree',256,325));
 move('view39',128,128);move('tree',128,180);
 assert.equal(act('edge').state.placement.tree.x,128);
});

test('Announcements expire at 48 hours including unclaimed rewards while support remains',t=>{
 const {act,seed,at,db,restart}=fixture(t),dev='GR-7A65C97213AD45D4';
 seed(dev,defaults());seed('a',defaults());
 act(dev,'test36',{action:{type:'support47',mode:'broadcast',gift:8,requestId:randomUUID(),body:'gift'}});
 act('a','support47',{mode:'send',body:'Help'});
 const end=100000+48*3600000;
 const {id}=at('a',end-1,{type:'support47',mode:'news'}).result.messages[0];
 restart();
 assert.throws(()=>at('a',end,{type:'support47',mode:'gift',id}));
 assert.equal(at('a',end,{type:'support47',mode:'news'}).result.messages.length,0);
 assert.equal(at('a',end,{type:'support47',mode:'read'}).result.messages[0].body,'Help');
 assert.equal(db.prepare('SELECT count(*) n FROM receipts498').get().n,0);
});
test('Ruby exchange fixed rate, no overdraft, fractional balance and retries',t=>{
 const {act,seed,restart}=fixture(t);
 seed('a',{...defaults(),hearts:7,gems:1.3});
 for(const count of [0,-1,8,2.5,'2',null,1e30])assert.throws(()=>act('a','rubies411',{count}));
 const packet={count:6,requestId:randomUUID(),gems:99999};
 const r=act('a','rubies411',packet);
 assert.equal(r.state.gems,19.3);assert.equal(r.state.hearts,1);
 restart();assert.equal(act('a','rubies411',packet).state.gems,19.3);
 assert.equal(act('a','rubies411',{count:1}).state.hearts,0);
 assert.throws(()=>act('a','rubies411',{count:1}));
});
test('Wall doors can be bought at the edge, replaced and moved. Window stays independent',async t=>{
 const {act,seed,restart}=fixture(t),{furnishings}=await import('./rules.js');
 seed('a',{...defaults(),coins:30000});
 for(const key of ['oakDoor','moonDoor','sageDoor'])act('a','decorate',{key,mode:'buyPlaced',turns:0,price:furnishings[key].cost,place:{x:0,y:153}});
 for(const key of ['clearPane','horizonPane','loftPane','ivoryPane'])act('a','decorate',{key,mode:'buy',price:furnishings[key].cost});
 act('a','moveFurniture',{key:'sageDoor',x:219,y:153});
 restart();const s=act('a').state;
 assert.equal(s.placement.sageDoor.x,219);
 assert.ok(s.decorOn.sageDoor&&s.decorOn.ivoryPane&&!s.decorOn.moonDoor&&!s.decorOn.clearPane);
});


test('4.9.34 tutorial toggle is reversible, per-account, persistent and validates booleans',t=>{
 const {act,restart}=fixture(t);
 assert.ok(!act('first').state.noTips44);
 assert.equal(act('first','setTips4934',{enabled:false}).state.noTips44,true);
 restart();assert.equal(act('first').state.noTips44,true);assert.ok(!act('second').state.noTips44);
 assert.throws(()=>act('first','setTips4934',{enabled:'false'}),{status:400});
 assert.equal(act('first','setTips4934',{enabled:true}).state.noTips44,false);
 restart();assert.equal(act('first').state.noTips44,false);
});
