export function createWorld(T,scene){
const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.9});
function box(w,h,d,x,y,z,m){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);scene.add(o);return o;}
const sky=mat(0x91b6cb),grass=mat(0x668553),wood=mat(0x624631),stone=mat(0x82756b);
box(2.5,1.65,.04,1.6,2.4,-3.88,sky);box(2.45,.5,.05,1.6,1.85,-3.84,grass);
const trees=[];for(let i=0;i<5;i++){const tree=new T.Mesh(new T.ConeGeometry(.22+i%2*.12,.7+i%3*.12,7),grass);tree.position.set(.65+i*.45,2.1,-3.79);scene.add(tree);trees.push(tree);}
for(const x of [.32,1.6,2.88])box(.09,1.78,.12,x,2.4,-3.73,wood);
for(const y of [1.55,3.25])box(2.65,.1,.12,1.6,y,-3.73,wood);
box(1.35,.18,.65,-2.1,.09,-3.45,stone);
for(const x of [-2.65,-1.55])box(.25,1.2,.5,x,.7,-3.5,stone);
box(1.5,.22,.65,-2.1,1.35,-3.45,wood);
box(1,.8,.12,-2.1,.6,-3.75,mat(0x241c19));
const flames=[];for(let i=0;i<3;i++){const m=new T.Mesh(new T.ConeGeometry(.13,.43,8),new T.MeshBasicMaterial({color:i===1?0xffcf65:0xe97b32}));m.position.set(-2.35+i*.25,.35,-3.4);scene.add(m);flames.push(m);}
const light=new T.PointLight(0xff9a45,2,3);light.position.set(-2.1,.6,-3.1);scene.add(light);
const clouds=[];for(let i=0;i<3;i++){const cloud=new T.Mesh(new T.SphereGeometry(1,12,8),new T.MeshBasicMaterial({color:0xe2e8e9}));cloud.scale.set(.24,.075,.018);cloud.position.set(.65+i*.75,2.92+i%2*.13,-3.78);scene.add(cloud);clouds.push(cloud);} const count=48,positions=new Float32Array(count*6),drops=Array.from({length:count},()=>({x:.4+Math.random()*2.4,y:1.65+Math.random()*1.45}));const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(positions,3));const rainMat=new T.LineBasicMaterial({color:0xb9d6e8,transparent:true,opacity:.65});const rain=new T.LineSegments(geo,rainMat);rain.frustumCulled=false;scene.add(rain);let season=0,time=0;return {update(dt){time+=dt;const wet=Math.floor(time/90)%3===1;rain.visible=wet;trees.forEach((tree,i)=>tree.rotation.z=.045*Math.sin(time*1.4+i));clouds.forEach((cloud,i)=>{cloud.position.x=.65+((time*.025+i*.75)%1.9);});if(wet){const snow=season===3;rainMat.color.set(snow?0xffffff:0xb9d6e8);for(let i=0;i<count;i++){const p=drops[i];p.y-=dt*(snow?.25:2.1);p.x+=dt*(snow?.07:.18);if(p.y<1.65||p.x>2.8){p.y=3.12;p.x=.4+Math.random()*2.4;}positions.set([p.x,p.y,-3.76,Math.min(2.8,p.x+.025),Math.min(3.15,p.y+(snow?.025:.12)),-3.76],i*6);}geo.attributes.position.needsUpdate=true;}flames.forEach((f,i)=>{f.scale.y=.8+.25*Math.sin(time*5+i*2);f.rotation.z=.1*Math.sin(time*3+i);});light.intensity=2+.3*Math.sin(time*7);},setNight(n){sky.color.set(n?0x263956:0x91b6cb);},setSeason(i){season=i%4;grass.color.set([0x83a45d,0x668553,0xc28a48,0xd7e0e5][i%4]);}};
}
