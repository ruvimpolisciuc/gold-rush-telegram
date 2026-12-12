import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {randomUUID} from 'node:crypto';
import {existsSync} from 'node:fs';
import {createLedger} from './ledger.mjs';
import {tiers,skins,tierForRoll} from './public/rules.js';
test('Distribution, assets and original mythic skin',()=>{
 assert.equal(skins.mythic.image,'coin_06_mythic');
 const rolls=Array.from({length:1000},(_,i)=>tierForRoll(i));
 assert.deepEqual(tiers.map(t=>rolls.filter(r=>r===t).length),[500,250,150,70,25,5]);
 for(const s of Object.values(skins)) assert.ok(existsSync(new URL('./public/assets/'+s.image+'.png',import.meta.url)));
});
function setup(t){
 const db=new DatabaseSync(':memory:');t.after(()=>db.close());
 const store=createLedger(db,fn=>{db.exec('BEGIN');try{const val=fn();db.exec('COMMIT');return val}catch(e){db.exec('ROLLBACK');throw e}});
 const act=(type,key,requestId=randomUUID())=>store.act('9',{type,key,requestId});
 const state=act('sync').state;
 const save=()=>db.prepare('UPDATE players SET state=?').run(JSON.stringify(state));
 return {act,state,save};
}
test('100 hearts, no direct unlock, one drop per chest and safe retries',t=>{
 const {act,state,save}=setup(t);
 state.hearts=99;state.coins=100000;save();
 assert.throws(()=>act('buySkinChest'));
 assert.throws(()=>act('openSkinChest'));
 state.hearts=100;save();
 assert.throws(()=>act('skin','eye'));
 const buy=randomUUID(), open=randomUUID();
 assert.equal(act('buySkinChest',null,buy).state.hearts,0);
 assert.equal(act('buySkinChest',null,buy).state.skinChests,1);
 const first=act('openSkinChest',null,open);
 assert.equal(first.result.duplicate,false);
 assert.equal(first.state.skinChests,0);
 assert.equal(Object.keys(first.state.ownedSkins).length,2);
 assert.deepEqual(act('openSkinChest',null,open).result,first.result);
 assert.throws(()=>act('openSkinChest'));
 assert.throws(()=>act('sellExtra',first.result.id));
 assert.equal(act('skin',first.result.id).state.activeSkin,first.result.id);
});
test('Duplicate rolls, server sale values and protection of equipped originals',t=>{
 const {act,state,save}=setup(t);
 state.skinChests=1;state.extras={};
 for(const tier of tiers) for(const key of Object.keys(tier.items)) {
   state.ownedSkins[key]=true;state.extras[key]=1;
 }
 save();
 const opened=act('openSkinChest');
 assert.ok(opened.result.duplicate);
 assert.equal(opened.state.extras[opened.result.id],2);
 act('sellExtra',opened.result.id);
 for(const [i,tier] of tiers.entries()){
  const key=Object.keys(tier.items)[0],id=randomUUID();
  const before=act('skin',key).state.coins;
  const expected=before+[1000,3000,7500,15000,30000,50000][i];
  assert.equal(act('sellExtra',key,id).state.coins,expected);
  const after=act('sellExtra',key,id).state;
  assert.equal(after.coins,expected);
  assert.equal(after.activeSkin,key);assert.ok(after.ownedSkins[key]);
  assert.throws(()=>act('sellExtra',key));
 }
});
