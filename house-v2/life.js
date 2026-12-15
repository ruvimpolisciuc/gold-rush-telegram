const PET_SKINS=Object.freeze({cat:null,dog:null,goose:null,frog:null});
export function createLife(T,scene,getPieces=()=>[]){
const actors=[];
const colors={iiwii:0xe6b96d,cat:0xc68d58,dog:0x9b704d,goose:0xf4eee0,frog:0x679b52};
function add(kind,x,z){
const g=new T.Group(),mat=new T.MeshStandardMaterial({color:colors[kind],roughness:.9}),dark=new T.MeshStandardMaterial({color:0x292827});
function ell(rx,ry,rz,x,y,z,m=mat){const o=new T.Mesh(human?new T.SphereGeometry(1,12,8):new T.BoxGeometry(2,2,2),m);o.scale.set(rx,ry,rz);o.position.set(x,y,z);g.add(o);return o;}
const human=kind==='iiwii',bird=kind==='goose',frog=kind==='frog';
const cream=new T.MeshStandardMaterial({color:0xe9d6b6,roughness:.95}),orange=new T.MeshStandardMaterial({color:0xd88a39}),pink=new T.MeshStandardMaterial({color:0xc88d88});const feet=[],arms=[];let tail=null;
if(!human){mat.name='pet_skin';const skin=PET_SKINS[kind];if(skin){new T.TextureLoader().load(skin,t=>{t.colorSpace=T.SRGBColorSpace;t.magFilter=T.NearestFilter;t.minFilter=T.NearestMipmapNearestFilter;mat.map=t;mat.color.set(0xffffff);mat.needsUpdate=true;});}}
if(human){ell(.23,.33,.22,0,.48,0);ell(.17,.17,.16,0,.88,.13);for(const x of [-.065,.065])ell(.025,.03,.02,x,.9,.27,dark);for(const x of [-.27,.27])arms.push(ell(.065,.19,.07,x,.48,0));for(const x of [-.12,.12])feet.push(ell(.07,.1,.09,x,.1,0));}
else if(bird){ell(.21,.19,.34,0,.25,-.04);for(const x of [-.17,.17])ell(.07,.12,.25,x,.27,-.05,cream);ell(.075,.24,.075,0,.49,.18);ell(.105,.11,.12,0,.72,.21);ell(.075,.035,.13,0,.69,.34,orange);for(const x of [-.085,.085]){ell(.018,.022,.025,x,.75,.27,dark);feet.push(ell(.075,.035,.13,x,.045,.08,orange));}tail=ell(.12,.08,.17,0,.3,-.34);}
else if(frog){ell(.22,.14,.23,0,.17,0);ell(.19,.11,.17,0,.23,.12);ell(.13,.07,.14,0,.1,.1,cream);for(const x of [-.13,.13]){ell(.075,.075,.07,x,.32,.17);ell(.03,.035,.025,x,.34,.23,dark);feet.push(ell(.095,.065,.15,x*1.5,.075,-.1));feet.push(ell(.065,.035,.1,x,.045,.22));}}
else{const cat=kind==='cat';ell(cat?.15:.21,.17,.32,0,.29,-.07);ell(.11,.12,.15,0,.29,.16,cream);ell(cat?.15:.18,.16,.16,0,.45,.24);ell(.11,.075,.12,0,.39,.36,cream);ell(.045,.032,.035,0,.43,.46,dark);for(const x of [-.075,.075]){ell(.024,.028,.025,x,.49,.37,dark);if(cat){const ear=new T.Mesh(new T.BoxGeometry(.105,.15,.105),mat);ear.position.set(x*1.45,.62,.21);ear.rotation.z=-x*2;g.add(ear);ell(.035,.065,.02,x*1.45,.61,.26,pink);}else{const ear=ell(.07,.15,.065,x*2.1,.43,.21);ear.rotation.z=-x*3;}for(const z of [-.25,.15]){feet.push(ell(.055,.13,.055,x*1.65,.13,z));ell(.06,.035,.09,x*1.65,.035,z+.025,cream);}}tail=ell(.045,cat?.24:.16,.045,0,.43,-.36);tail.rotation.x=cat?-.45:-.9;}
g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
g.position.set(x,0,z);scene.add(g);actors.push({g,feet,arms,tail,kind,phase:Math.random()*6,t:0,tx:x,tz:z});
}
add('iiwii',-1,1);
return {add,update(dt){for(const a of actors){
const pieces=getPieces(),blocked=(x,z)=>pieces.some(p=>!p.id.startsWith('rug_')&&Math.abs(x-p.x)<p.w/2+.23&&Math.abs(z-p.z)<p.d/2+.23);
if(a.rest){a.t-=dt;const p=pieces.find(p=>p.id===a.rest.id&&p.x===a.rest.x&&p.z===a.rest.z&&p.r===a.rest.r);if(p&&a.t>0)continue;a.g.position.set(a.tx,0,a.tz);a.g.rotation.x=0;a.rest=null;a.t=0;}
a.t-=dt;if(a.t<=0){a.t=12;const seats=pieces.filter(p=>/^(sofa|chair|bed)_/.test(p.id));a.target=a.kind==='iiwii'&&seats.length&&Math.random()<.65?seats[Math.floor(Math.random()*seats.length)]:null;const p=a.target;if(p){a.tx=p.x+Math.sin(p.r)*((Math.abs(Math.sin(p.r))>.5?p.w:p.d)/2+.4);a.tz=p.z+Math.cos(p.r)*(p.d/2+.4);}else{for(let i=0;i<20;i++){a.tx=Math.random()*6-3;a.tz=Math.random()*6-3;if(!blocked(a.tx,a.tz))break;}}}
const dx=a.tx-a.g.position.x,dz=a.tz-a.g.position.z,d=Math.hypot(dx,dz),moving=d>.09;
if(!moving&&a.target){const p=pieces.find(p=>p.id===a.target.id&&p.x===a.target.x&&p.z===a.target.z&&p.r===a.target.r);if(p){a.rest=p;a.t=8+Math.random()*12;a.g.position.set(p.x,p.id.startsWith('bed_')?.68:.43,p.z);a.g.rotation.y=p.r;a.g.rotation.x=p.id.startsWith('bed_')?-Math.PI/2:0;a.feet.forEach(f=>f.rotation.x=-Math.PI/2);continue;}a.target=null;}
if(moving){const step=Math.min(d,dt*.65),nx=a.g.position.x+dx/d*step,nz=a.g.position.z+dz/d*step;let moved=false;if(Math.abs(nx-a.g.position.x)>.00001&&!blocked(nx,a.g.position.z)){a.g.position.x=nx;moved=true;}if(Math.abs(nz-a.g.position.z)>.00001&&!blocked(a.g.position.x,nz)){a.g.position.z=nz;moved=true;}if(!moved)a.t=0;a.g.rotation.y=Math.atan2(dx,dz);a.phase+=dt*8;}
a.g.position.y=a.kind==='frog'&&moving?Math.abs(Math.sin(a.phase))*.12:0;a.feet.forEach((f,i)=>f.rotation.x=moving?Math.sin(a.phase+i*Math.PI)*.45:0);if(a.tail)a.tail.rotation.z=Math.sin(a.phase*.7)*.22;a.arms.forEach((f,i)=>f.rotation.x=moving?Math.sin(a.phase+(i+1)*Math.PI)*.35:0);
}}};}
