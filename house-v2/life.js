export function createLife(T,scene,getPieces=()=>[]){
const actors=[];
const colors={iiwii:0xe6b96d,cat:0xc68d58,dog:0x9b704d,goose:0xf4eee0,frog:0x679b52};
function add(kind,x,z){
const g=new T.Group(),mat=new T.MeshStandardMaterial({color:colors[kind],roughness:.9}),dark=new T.MeshStandardMaterial({color:0x292827});
function ell(rx,ry,rz,x,y,z,m=mat){const o=new T.Mesh(new T.SphereGeometry(1,12,8),m);o.scale.set(rx,ry,rz);o.position.set(x,y,z);g.add(o);return o;}
const human=kind==='iiwii',bird=kind==='goose',frog=kind==='frog';
ell(human?.23:.25,human?.33:.18,.22,0,human?.48:.24,0);
ell(.17,.17,.16,0,human?.88:bird?.58:.39,.13);
for(const x of [-.065,.065])ell(.025,.03,.02,x,human?.9:bird?.6:.41,.27,dark);
if(bird){ell(.08,.22,.08,0,.4,.13);ell(.075,.035,.11,0,.55,.28,new T.MeshStandardMaterial({color:0xd98a37}));}
if(kind==='cat'||kind==='dog')for(const x of [-.12,.12])ell(.07,.12,.06,x,.53,.1);
const arms=human?[-.27,.27].map(x=>ell(.065,.19,.07,x,.48,0)):[];
const feet=[];for(const x of [-.12,.12])for(const z of (human?[0]:[-.13,.13]))feet.push(ell(.07,.1,.09,x,.1,z));
g.position.set(x,0,z);scene.add(g);actors.push({g,feet,arms,kind,phase:Math.random()*6,t:0,tx:x,tz:z});
}
add('iiwii',-1,1);
return {add,update(dt){for(const a of actors){
const pieces=getPieces(),blocked=(x,z)=>pieces.some(p=>!p.id.startsWith('rug_')&&Math.abs(x-p.x)<p.w/2+.23&&Math.abs(z-p.z)<p.d/2+.23);
if(a.rest){a.t-=dt;const p=pieces.find(p=>p.id===a.rest.id&&p.x===a.rest.x&&p.z===a.rest.z&&p.r===a.rest.r);if(p&&a.t>0)continue;a.g.position.set(a.tx,0,a.tz);a.g.rotation.x=0;a.rest=null;a.t=0;}
a.t-=dt;if(a.t<=0){a.t=12;const seats=pieces.filter(p=>/^(sofa|chair|bed)_/.test(p.id));a.target=a.kind==='iiwii'&&seats.length&&Math.random()<.65?seats[Math.floor(Math.random()*seats.length)]:null;const p=a.target;if(p){a.tx=p.x+Math.sin(p.r)*((Math.abs(Math.sin(p.r))>.5?p.w:p.d)/2+.4);a.tz=p.z+Math.cos(p.r)*(p.d/2+.4);}else{for(let i=0;i<20;i++){a.tx=Math.random()*6-3;a.tz=Math.random()*6-3;if(!blocked(a.tx,a.tz))break;}}}
const dx=a.tx-a.g.position.x,dz=a.tz-a.g.position.z,d=Math.hypot(dx,dz),moving=d>.09;
if(!moving&&a.target){const p=pieces.find(p=>p.id===a.target.id&&p.x===a.target.x&&p.z===a.target.z&&p.r===a.target.r);if(p){a.rest=p;a.t=8+Math.random()*12;a.g.position.set(p.x,p.id.startsWith('bed_')?.68:.43,p.z);a.g.rotation.y=p.r;a.g.rotation.x=p.id.startsWith('bed_')?-Math.PI/2:0;a.feet.forEach(f=>f.rotation.x=-Math.PI/2);continue;}a.target=null;}
if(moving){const step=Math.min(d,dt*.65),nx=a.g.position.x+dx/d*step,nz=a.g.position.z+dz/d*step;let moved=false;if(Math.abs(nx-a.g.position.x)>.00001&&!blocked(nx,a.g.position.z)){a.g.position.x=nx;moved=true;}if(Math.abs(nz-a.g.position.z)>.00001&&!blocked(a.g.position.x,nz)){a.g.position.z=nz;moved=true;}if(!moved)a.t=0;a.g.rotation.y=Math.atan2(dx,dz);a.phase+=dt*8;}
a.g.position.y=a.kind==='frog'&&moving?Math.abs(Math.sin(a.phase))*.12:0;a.feet.forEach((f,i)=>f.rotation.x=moving?Math.sin(a.phase+i*Math.PI)*.45:0);a.arms.forEach((f,i)=>f.rotation.x=moving?Math.sin(a.phase+(i+1)*Math.PI)*.35:0);
}}};}
