import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {createLedger} from './ledger.mjs';
import {defaults,upgradePrice} from './rules.js';
import {levelInfo,playerXP4943,progressXP4945,xpEarned4945,xpMultiplier4945,migrateProgress4945} from './progress4945.js';
import {miningLevel4925,miningXP4925} from './mine4925.js';
import {mineFeaturePlan4945} from './mine-life4930.js';
import {readFileSync} from 'node:fs';
const ID='GR-1111111111111111';
const op=(type,fields={})=>({type,...fields,requestId:randomUUID()});
function fixture(t,extra={}){
 const db=new DatabaseSync(':memory:');t.after(()=>db.close());const tx=f=>{db.exec('BEGIN IMMEDIATE');try{const r=f();db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}};
 const store=createLedger(db,tx),now=Date.now(),s={...defaults(),...extra,resetVersion:490,lastSave:now,marketVersion:1,heartCursor:123,nickname:'Miner'};
 db.prepare('INSERT INTO players VALUES(?,?,?,?)').run('1',ID,JSON.stringify(s),JSON.stringify({at:now,credit:3,combo:0}));
 return {db,store,now,act:(input,at=now)=>store.act('1',input,at)};
}
test('Mining and player XP have identical level and progress throughout all 100 levels',()=>{
 for(let n=1;n<=100;n++){
  const s={...defaults(),xp:playerXP4943(n)};assert.equal(levelInfo(s).level,n);assert.equal(miningLevel4925(s),n);assert.equal(miningXP4925(n),playerXP4943(n));
  if(n<100){const ahead=levelInfo(s,1);assert.equal(ahead.remain,1)}
 }
 assert.equal(playerXP4943(100),490050);
});
test('XP upgrade costs exactly 100 rubies per level, additive +30% and cap 10, fractional XP carries across batches',t=>{
 const f=fixture(t,{gems:1000,xp:49,clicks:49});let s=f.act({type:'sync'}).state;
 for(let i=0;i<10;i++)assert.equal(upgradePrice({...s,levels:{...s.levels,xpBoost4945:i}},'xpBoost4945'),100);
 const buy=op('upgrade',{key:'xpBoost4945',count:1});s=f.act(buy).state;assert.equal(s.gems,900);assert.equal(xpMultiplier4945(s),1.3);
 assert.equal(f.act(buy).state.gems,900);
 const tap=f.act(op('tap',{gaps:[200,200,200]}),f.now+1000);assert.equal(tap.state.xp,52);assert.equal(tap.state.xpRemainder4945,9);assert.equal(tap.state.clicks,52);assert.equal(tap.state.levelMail4942.length,1);
 const next=f.act(op('tap',{gaps:[200]}),f.now+1500);assert.equal(next.state.xp,54);assert.equal(next.state.xpRemainder4945,2);
 s=f.act(op('upgrade',{key:'xpBoost4945',count:25}),f.now+1500).state;assert.equal(s.gems,0);assert.equal(s.levels.xpBoost4945,10);assert.equal(xpMultiplier4945(s),4);
 assert.throws(()=>f.act(op('upgrade',{key:'xpBoost4945'}),f.now+1500),{status:400});
 assert.deepEqual(xpEarned4945(s,10),{xp:40,remainder:2});
 const cap=f.act(op('tap',{gaps:[200]}),f.now+2000);assert.equal(cap.state.xp,58);assert.equal(cap.state.clicks,54);assert.equal(cap.state.xpRemainder4945,2);
});
test('Legacy accounts retain highest unlocked rank, raw XP, deep mine and pending rewards without duplicate reward backfill',t=>{
 const old={...defaults(),xp:2500,clicks:2500,levelBonusXP4943:50*(1.2**65),levelMail4942:[{level:2,tokens:10,koins:1,at:1}]};delete old.progress4945;delete old.levels.xpBoost4945;old.mine4925={depth:40,robot:3,pick:4};
 const before=progressXP4945(old);assert.ok(levelInfo(old).level>=40);assert.ok(before>=old.xp);
 const f=fixture(t,{...old,progress4945:undefined});const state=f.act({type:'sync'}).state;
 assert.equal(state.xp,old.xp);assert.equal(state.clicks,old.clicks);assert.equal(state.mine4925.depth,40);assert.equal(miningLevel4925(state),levelInfo(state).level);
 assert.equal(progressXP4945(state),before);assert.deepEqual(state.levelMail4942,old.levelMail4942);assert.equal(state.levels.xpBoost4945,0);
 const twice=f.act({type:'sync'},f.now+1000).state;assert.equal(progressXP4945(twice),before);
 const sample={...defaults(),xp:49};delete sample.progress4945;migrateProgress4945(sample);assert.equal(levelInfo(sample).level,1);
});
test('All claim after confirmed tap batch collects every mail record once',t=>{
 const f=fixture(t,{xp:199,levelMail4942:[{level:2,tokens:10,koins:1,at:1}]});
 const first=f.act(op('tap',{gaps:[200]}),f.now+1000);assert.equal(first.state.levelMail4942.length,2);
 const claim=op('support47',{mode:'levelClaim4942',level:100,all:true,epoch:0});
 assert.deepEqual(f.act(claim,f.now+1000).result.levelClaim4942,{tokens:30,koins:2});
 assert.deepEqual(f.act(claim,f.now+1000).result.levelClaim4942,{tokens:0,koins:0});
 assert.equal(f.act({type:'sync'},f.now+1000).state.levelMail4942.length,0);
});
test('Every shaft has distinct, prominent installation; profile switch is in settings, page overflow prevented, all-claim independent of polling',()=>{
 const features=Array.from({length:100},(_,i)=>mineFeaturePlan4945(i+1));
 assert.equal(new Set(features.map(JSON.stringify)).size,100);assert.equal(mineFeaturePlan4945(0),null);
 assert.ok(features.every((f,i)=>!i||f.variant!==features[i-1].variant));
 const html=readFileSync(new URL('./index.html',import.meta.url),'utf8'),css=readFileSync(new URL('./style.css',import.meta.url),'utf8'),js=readFileSync(new URL('./game.js',import.meta.url),'utf8');
 assert.match(html,/<dialog[^>]+id="options42"[\s\S]*?id="profiles36"/);assert.ok(html.indexOf('id="profiles36"')>html.indexOf('id="options42"'));
 assert.match(css,/html,body\{max-width:100%;overflow-x:hidden;overflow-x:clip;overscroll-behavior-x:none\}/);
 assert.match(js,/claim\(PLAYER_MAX4943,true\)/);assert.match(js,/if\(claiming4945\|\|rev!==revision/);assert.match(js,/refreshSeq!==refreshSeq4945/);
 assert.match(js,/setDeveloper4920\(true\);\$\('options42'\)\.close\(\)/);
});
