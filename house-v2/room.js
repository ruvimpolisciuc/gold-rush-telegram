import {createWorld} from './world.js';
import {createLife} from './life.js';
import {makePreviews} from './preview.js';
import {catalog,byId,starter,purchaseQuote} from './catalog.js';
import {furniture,loadMaterial} from './furniture.js';
try {
const T=await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js');
const scene=new T.Scene();scene.background=new T.Color(0x202a30);
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;document.querySelector('#scene').append(renderer.domElement);
const camera=new T.OrthographicCamera(-5,5,5,-5,.1,60);let angle=Math.PI/4;
const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.85});
const floor=mat(0x9c7651),wall=mat(0xb8a68b),trim=mat(0x60442f);
function box(w,h,d,x,y,z,m){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;scene.add(o);return o;}
box(8,.22,8,0,-.11,0,floor);
for(let i=0;i<16;i++)box(.018,.006,8,-4+i*.5,.004,0,trim);
box(8,3.8,.18,0,1.9,-4,wall);box(.18,3.8,8,-4,1.9,0,wall);
box(8,.13,.22,0,.12,-3.89,trim);box(.22,.13,8,-3.89,.12,0,trim);
const ambient=new T.HemisphereLight(0xfff0db,0x626e78,2);scene.add(ambient);
const sun=new T.DirectionalLight(0xffe0b3,3);sun.position.set(4,9,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.1,far:25});sun.shadow.normalBias=.025;scene.add(sun);
const world=createWorld(T,scene);let pending=false,night=false;function draw(){pending=false;if(document.hidden)return;camera.position.set(12*Math.sin(angle),10,12*Math.cos(angle));camera.lookAt(0,1,0);renderer.render(scene,camera);document.querySelector('#status').textContent=' · '+renderer.info.render.calls+' вызовов отрисовки';}
function invalidate(){if(!pending&&!document.hidden){pending=true;requestAnimationFrame(draw);}}
function resize(){const w=document.documentElement.clientWidth,h=Math.round(innerHeight*.7);renderer.setSize(w,h);const a=w/h;const s=6.5;camera.left=-s*Math.max(1,a);camera.right=-camera.left;camera.top=camera.right/a;camera.bottom=-camera.top;camera.updateProjectionMatrix();invalidate();}
document.querySelector('#rotate').onclick=()=>{angle=angle>=Math.PI*.42?Math.PI*.08:angle+Math.PI/12;invalidate();};
document.querySelector('#light').onclick=()=>{night=!night;world.setNight(night);ambient.intensity=night?.65:2;sun.intensity=night?.35:3;sun.color.set(night?0x94b5ff:0xffe0b3);invalidate();};
let f=0,g=0;document.querySelector('#floor').onclick=()=>{floor.color.set([0x9c7651,0x655043,0xc5b99d][++f%3]);invalidate();};document.querySelector('#wall').onclick=()=>{wall.color.set([0xb8a68b,0x77968b,0xb1a5ad][++g%3]);invalidate();};
addEventListener('resize',resize);document.addEventListener('visibilitychange',invalidate);renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();document.querySelector('#error').textContent='Графика временно недоступна';});renderer.domElement.addEventListener('webglcontextrestored',()=>{document.querySelector('#error').textContent='';invalidate();});resize();
const key='iiwii_house_v2_test';let state={coins:20000,owned:[...starter],pieces:[{id:starter[0],x:0,z:-2,r:0},{id:starter[1],x:0,z:0,r:0},{id:starter[2],x:0,z:1.5,r:0}]};
try{const saved=JSON.parse(localStorage.getItem(key));if(saved&&Array.isArray(saved.owned)&&Array.isArray(saved.pieces)&&Number.isSafeInteger(saved.coins))state=saved;}catch{}
const save=()=>{try{localStorage.setItem(key,JSON.stringify(state));}catch{}};
const panel=document.createElement('section');panel.style.cssText='padding:12px;display:grid;gap:8px';document.body.append(panel);
const preview=makePreviews(T);const balance=document.createElement('strong'),notice=document.createElement('p'),list=document.createElement('div'),controls=document.createElement('div');panel.append(balance,notice,controls,list);list.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:6px';
const observer=new IntersectionObserver(entries=>{for(const e of entries){if(!e.isIntersecting)continue;observer.unobserve(e.target);const item=byId.get(e.target.dataset.item);if(item){const url=preview(item);if(url)e.target.src=url;}}},{rootMargin:'80px'});
let selected=-1;const objects=[];
function rebuild(){for(const o of objects){scene.remove(o);const materials=new Set();o.traverse(m=>{if(m.isMesh){m.geometry.dispose();materials.add(m.material);}});materials.forEach(m=>m.dispose());}objects.length=0;for(const p of state.pieces){const item=byId.get(p.id);if(!item)continue;const o=furniture(T,item);if(item.texture)loadMaterial(T,item.texture).then(t=>{if(!t||!objects.includes(o))return;o.traverse(m=>{if(m.isMesh&&m.material.color.getHex()===item.color){m.material.map=t;m.material.color.set(0xffffff);m.material.needsUpdate=true;}});invalidate();});o.position.set(p.x,0,p.z);o.rotation.y=p.r;scene.add(o);objects.push(o);}invalidate();}
function refresh(){balance.textContent='Тестовые монеты: '+state.coins;observer.disconnect();list.replaceChildren();for(const item of catalog){const b=document.createElement('button');const owned=state.owned.includes(item.id),placed=state.pieces.some(p=>p.id===item.id);b.textContent=item.name+' · '+(placed?'Выбрать':owned?'Поставить':item.price+' монет');b.style.borderLeft='5px solid #'+item.color.toString(16).padStart(6,'0');b.onclick=()=>{if(!owned){const quote=purchaseQuote(item.id,1,state.coins);if(!quote.ok){notice.textContent=quote.reason;return;}state.coins-=quote.price;state.owned.push(item.id);}selected=state.pieces.findIndex(p=>p.id===item.id);if(selected<0){selected=state.pieces.length;state.pieces.push({id:item.id,x:2,z:2,r:0});}notice.textContent=item.name;save();rebuild();refresh();};const img=document.createElement('img');img.alt='';img.width=96;img.height=72;img.style.cssText='display:block;object-fit:contain;margin:auto';b.prepend(img);list.append(b);observer.observe(img);img.dataset.item=item.id;}}
function action(label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=()=>{const p=state.pieces[selected];if(!p){notice.textContent='Выбери предмет в каталоге';return;}fn(p);save();rebuild();refresh();};controls.append(b);}
for(const [label,x,z] of [['←',-.25,0],['→',.25,0],['↑',0,-.25],['↓',0,.25]])action(label,p=>{p.x=Math.max(-2.8,Math.min(2.8,p.x+x));p.z=Math.max(-2.8,Math.min(2.8,p.z+z));});
action('Повернуть предмет',p=>p.r=(p.r+Math.PI/2)%(Math.PI*2));action('Убрать',()=>{state.pieces.splice(selected,1);selected=-1;});rebuild();refresh();
const life=createLife(T,scene,()=>state.pieces.map(p=>{const size=byId.get(p.id)?.size||[1,1,1];const swap=Math.abs(Math.sin(p.r))>.5;return {...p,w:size[swap?2:0],d:size[swap?0:2]};}));for(const [i,kind] of ['cat','dog','goose','frog'].entries())life.add(kind,-2+i,2);
let timer=null,last=0,elapsed=0,savedAt=0;try{elapsed=Math.max(0,Number(localStorage.getItem('iiwii_world_time'))||0);}catch{}function animate(t){timer=null;if(document.hidden)return;const dt=Math.min(.1,last?(t-last)/1000:0);life.update(dt);world.update(dt);elapsed+=dt;world.setSeason(Math.floor(elapsed/172800));const phase=(elapsed%86400)/86400;const daylight=Math.max(0,Math.min(1,(Math.sin((phase-.25)*Math.PI*2)+.15)*3));ambient.intensity=.65+1.35*daylight;sun.intensity=.35+2.65*daylight;world.setNight(daylight<.35);if(elapsed-savedAt>15){savedAt=elapsed;try{localStorage.setItem('iiwii_world_time',String(elapsed));}catch{}}last=t;invalidate();timer=requestAnimationFrame(animate);}
function syncLife(){if(document.hidden){if(timer!==null)cancelAnimationFrame(timer);timer=null;last=0;}else if(timer===null){last=0;timer=requestAnimationFrame(animate);}}
document.addEventListener('visibilitychange',()=>{try{localStorage.setItem('iiwii_world_time',String(elapsed));}catch{}syncLife();});syncLife();
}catch(e){document.querySelector('#error').textContent='Не удалось запустить 3D: '+e.message;}