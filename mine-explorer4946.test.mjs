import test from 'node:test';
import assert from 'node:assert/strict';
import {createMineExplorer4946,visibleMineFloors4946,MINE_FLOORS4946} from './mine-explorer4946.js';

function fixture(){
 let queue=[],draws=[],changes=[];
 const doc={documentElement:{lang:'ru'},createElement(tag){return new El(tag)}};
 class El {
  constructor(tag){this.tag=tag;this.ownerDocument=doc;this.dataset={};this.style={};this.children=[];this.attrs={};this.events={};this.clientHeight=180;this.scrollTop=0}
  append(c){c.remove();this.children.push(c);c.parent=this}
  remove(){if(this.parent){this.parent.children=this.parent.children.filter(c=>c!==this);this.parent=null}}
  setAttribute(k,v){this.attrs[k]=v}
  removeAttribute(k){delete this.attrs[k]}
  addEventListener(k,fn){this.events[k]=fn}
  scrollTo({top,behavior}){this.scrollTop=top;this.behavior=behavior;this.events.scroll?.()}
  getContext(){return {setTransform(){},clearRect(){}}}
 }
 const viewport=new El('viewport'),active=new El('live'),up=new El('button'),down=new El('button'),back=new El('button'),readout=new El('span');
 const explorer=createMineExplorer4946({viewport,active,up,down,back,readout,draw:(_,n)=>draws.push(n),changed:n=>changes.push(n),still:()=>false,raf:cb=>queue.push(cb)});
 const flush=()=>{while(queue.length){const callbacks=queue;queue=[];callbacks.forEach(f=>f())}};
 return {viewport,active,up,down,back,readout,explorer,flush,draws,changes};
}
test('all depths and bounded adjacent canvas pool',()=>{
 assert.equal(MINE_FLOORS4946,101);
 assert.deepEqual(visibleMineFloors4946(0,180).floors,[0,1,2]);
 assert.deepEqual(visibleMineFloors4946(18000,180).floors,[98,99,100]);
 const f=fixture();f.explorer.setDepth(6,'a');f.flush();
 assert.equal(f.viewport.children.length,101);
 assert.equal(f.active.parent,f.viewport.children[6]);
 assert.equal(f.active.parent.attrs['aria-hidden'],undefined);
 assert.equal(f.viewport.scrollTop,1080);
 for(const n of [7,12,100,0,30]){
  f.viewport.scrollTop=n*180;f.viewport.events.scroll();f.flush();
  assert.equal(f.explorer.selected(),n);
  assert.ok(f.viewport.children.flatMap(e=>e.children).filter(e=>e.tag==='canvas').length<=5);
  assert.equal(f.active.parent,f.viewport.children[6]);
  assert.equal(f.readout.dataset.locked,String(n>6));
 }
 f.back.onclick();f.flush();
 assert.equal(f.explorer.selected(),6);
 assert.equal(f.back.hidden,true);
});
test('upgrades, navigation, viewport resizing and redraw',()=>{
 const f=fixture();f.explorer.setDepth(6,'a');f.flush();
 f.down.onclick();f.flush();
 assert.equal(f.explorer.selected(),7);
 assert.equal(f.viewport.behavior,'smooth');
 f.explorer.setDepth(6,'a');f.flush();
 assert.equal(f.explorer.selected(),7);
 f.explorer.setDepth(7,'a');f.flush();
 assert.equal(f.active.parent,f.viewport.children[7]);
 assert.equal(f.viewport.children[6].attrs['aria-hidden'],'true');
 f.viewport.clientHeight=240;f.explorer.refresh();f.flush();
 assert.equal(f.viewport.scrollTop,1680);
 f.viewport.clientHeight=0;f.explorer.refresh();f.flush();
 f.viewport.clientHeight=180;f.explorer.refresh();f.flush();
 assert.equal(f.viewport.scrollTop,1260);
 const count=f.draws.length;f.explorer.invalidate();assert.ok(f.draws.length>count);
 f.viewport.events.keydown({target:f.viewport,key:'End',preventDefault(){}});
 f.flush();assert.equal(f.explorer.selected(),100);assert.equal(f.down.disabled,true);
 f.viewport.events.keydown({target:f.viewport,key:'Home',preventDefault(){}});
 f.flush();assert.equal(f.explorer.selected(),0);assert.equal(f.up.disabled,true);
});

test('free scrolling retains partial depth instead of snapping',()=>{
 const f=fixture();f.explorer.setDepth(12,'a');f.flush();
 f.viewport.scrollTop=12.35*180;f.viewport.events.scroll();f.flush();
 assert.equal(f.explorer.selected(),12);assert.equal(f.viewport.scrollTop,12.35*180);
 f.viewport.clientHeight=240;f.explorer.refresh();f.flush();
 assert.equal(f.viewport.scrollTop,12.35*240);
});
