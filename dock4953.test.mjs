import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {dockFit4953,dockPage4953,setDockActive4953} from './dock4953.js';
const tabs=['click','cabin','pets4935','skins','market','cases','shop','leaders4915'];
test('All eight primary navigation buttons have one icon slot, one label slot and valid destinations',()=>{
 const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
 const nav=html.match(/<nav class="dock" id="dock28"[\s\S]*?<\/nav>/)[0];
 const buttons=[...nav.matchAll(/<button[^>]*data-tab="([^"]+)"[^>]*>([\s\S]*?)<\/button>/g)];
 assert.deepEqual(buttons.map(b=>b[1]),tabs);
 for(const [_,page,body] of buttons){
  assert.equal((body.match(/<img /g)||[]).length,1);
  assert.equal((body.match(/class="dockCaption4953"/g)||[]).length,1);
  const src=body.match(/src="([^"]+)"/)[1];
  const image=readFileSync(new URL('./'+src,import.meta.url));
  assert.equal(image.toString('ascii',0,4),'RIFF');assert.equal(image.toString('ascii',8,12),'WEBP');
  assert.match(html,new RegExp('id="'+page+'"'));
 }
 const css=readFileSync(new URL('./style.css',import.meta.url),'utf8');
 assert.match(css,/grid-template-columns:repeat\(8,minmax\(0,1fr\)\)/);
 assert.match(css,/grid-template-rows:var\(--dock-icon4953\) 2\.32em/);
});
test('The active primary tab always follows the destination, including owned chests',()=>{
 const buttons=tabs.map(tab=>({dataset:{tab},classList:{toggle(_,v){this.active=v}},setAttribute(k,v){this[k]=v},removeAttribute(k){delete this[k]}}));
 const dock={querySelectorAll(){return buttons}};
 for(const page of [...tabs,'owned']){
  setDockActive4953(dock,page);
  assert.deepEqual(buttons.filter(b=>b.classList.active).map(b=>b.dataset.tab),[dockPage4953(page)]);
  assert.equal(buttons.filter(b=>b['aria-current']==='page').length,1);
 }
});
test('Long Russian and English labels fit each mobile width without changing the baseline',()=>{
 for(const viewport of [280,320,360,375,390,430,530]){
  const slot=(Math.min(viewport,530)-20-6)/8-2;
  for(const natural of [20,38,46,62,70]){
   const k=dockFit4953(slot,natural);
   assert.ok(k>0&&k<=1);assert.ok(natural*k<=slot);
  }
 }
 assert.equal(dockFit4953(48,35),1);
});
