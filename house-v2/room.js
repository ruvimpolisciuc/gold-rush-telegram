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
let pending=false,night=false;function draw(){pending=false;if(document.hidden)return;camera.position.set(12*Math.sin(angle),10,12*Math.cos(angle));camera.lookAt(0,1,0);renderer.render(scene,camera);document.querySelector('#status').textContent=' · '+renderer.info.render.calls+' вызовов отрисовки';}
function invalidate(){if(!pending&&!document.hidden){pending=true;requestAnimationFrame(draw);}}
function resize(){const w=document.documentElement.clientWidth,h=Math.round(innerHeight*.7);renderer.setSize(w,h);const a=w/h;const s=6.5;camera.left=-s*Math.max(1,a);camera.right=-camera.left;camera.top=s*Math.max(1,1/a);camera.bottom=-camera.top;camera.updateProjectionMatrix();invalidate();}
document.querySelector('#rotate').onclick=()=>{angle+=Math.PI/12;invalidate();};
document.querySelector('#light').onclick=()=>{night=!night;ambient.intensity=night?.65:2;sun.intensity=night?.35:3;sun.color.set(night?0x94b5ff:0xffe0b3);invalidate();};
let f=0,g=0;document.querySelector('#floor').onclick=()=>{floor.color.set([0x9c7651,0x655043,0xc5b99d][++f%3]);invalidate();};document.querySelector('#wall').onclick=()=>{wall.color.set([0xb8a68b,0x77968b,0xb1a5ad][++g%3]);invalidate();};
addEventListener('resize',resize);document.addEventListener('visibilitychange',invalidate);renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();document.querySelector('#error').textContent='Графика временно недоступна';});renderer.domElement.addEventListener('webglcontextrestored',()=>{document.querySelector('#error').textContent='';invalidate();});resize();
}catch(e){document.querySelector('#error').textContent='Не удалось запустить 3D: '+e.message;}