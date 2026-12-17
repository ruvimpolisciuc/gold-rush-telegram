import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
const src=readFileSync(new URL('./game.js',import.meta.url),'utf8');
const cards=[...html.matchAll(/<article class="case special(?: royalBox)? compactChest4937"[^>]*>([\s\S]*?)<\/article>/g)].map(m=>m[1]);

test('Special chest cards retain all purchase/open controls but hide details by default',()=>{
 assert.equal(cards.length,4);
 for(const [i,id] of ['buyChest','buyRoyal','openChest','openRoyal'].entries()){
  const card=cards[i];
  assert.match(card,new RegExp('id="'+id+'"[\\s\\S]*?<details class="chestMore4937">'));
  assert.match(card,/<div data-chest-quantity><\/div>/);
  assert.doesNotMatch(card,/<details[^>]*\bopen\b/);
 }
 for(const [i,ids] of [[0,['heartStock','treasure497','refund497','odds']],[1,['royalPreview','royalRefund497']]]){
  const inside=cards[i].slice(cards[i].indexOf('<details class="chestMore4937">'));
  for(const id of ids)assert.ok(inside.includes('id="'+id+'"'),id);
 }
 assert.match(src,/slot\.innerHTML=range32\(mode,suffix,name\)/);
 assert.match(src,/quantity\(buy\)>1\?' ×'\+quantity\(buy\)/);
});

test('Tapping chest details does not trigger the double-tap purchase shortcut',()=>{
 const ctx={performance:{now:()=>100}};
 vm.createContext(ctx);
 vm.runInContext(src.slice(src.indexOf('function double4916('),src.indexOf('function initCollection(')),ctx);
 let listener, purchases=0;
 ctx.cardDouble4916({addEventListener:(event,fn)=>listener=fn},{disabled:false,click:()=>purchases++});
 const details={target:{closest:sel=>sel.includes('details')?{}:null}};
 listener(details);listener(details);
 assert.equal(purchases,0);
 const art={target:{closest:()=>null}};
 listener(art);listener(art);
 assert.equal(purchases,1);
});
