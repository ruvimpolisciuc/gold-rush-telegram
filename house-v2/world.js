export function createWorld(T,scene){
const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.9});
function box(w,h,d,x,y,z,m){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);scene.add(o);return o;}
const sky=mat(0x91b6cb),grass=mat(0x668553),wood=mat(0x624631),stone=mat(0x82756b);
// Flat landscape inside the window: no geometry protrudes into the room.
const canvas=document.createElement('canvas');canvas.width=768;canvas.height=480;const ctx=canvas.getContext('2d');const view=new T.CanvasTexture(canvas);view.colorSpace=T.SRGBColorSpace;
const pane=new T.Mesh(new T.PlaneGeometry(2.5,1.65),new T.MeshBasicMaterial({map:view}));pane.position.set(1.6,2.4,-3.89);scene.add(pane);
let dark=false,season=0,time=0;
function landscape(){const grad=ctx.createLinearGradient(0,0,0,480);grad.addColorStop(0,dark?'#192a46':'#8bb8d4');grad.addColorStop(1,dark?'#52627a':'#e2d9bd');ctx.fillStyle=grad;ctx.fillRect(0,0,768,480);for(let j=0;j<3;j++){ctx.fillStyle=(dark?['#34465a','#354c50','#263d3a']:['#9caeac','#78968a',['#789b66','#63865b','#ad8654','#c5d2d8'][season]])[j];ctx.beginPath();ctx.moveTo(0,480);for(let x=0;x<=768;x+=12)ctx.lineTo(x,220+j*65+Math.sin(x*.013+j*2)*35+Math.sin(x*.027)*13);ctx.lineTo(768,480);ctx.fill();}for(let i=0;i<18;i++){const x=15+i*44,y=370+Math.sin(i*2)*23,h=42+(i*37%65);ctx.fillStyle=dark?'#20332f':'#405e48';ctx.fillRect(x-3,y-h*.3,6,h*.3);for(let k=0;k<3;k++){ctx.beginPath();ctx.moveTo(x,y-h+k*h*.2);ctx.lineTo(x-h*(.17+k*.04),y-h*.35+k*h*.16);ctx.lineTo(x+h*(.17+k*.04),y-h*.35+k*h*.16);ctx.fill();}}view.needsUpdate=true;}
landscape();
for(const x of [.32,1.6,2.88])box(.09,1.78,.12,x,2.4,-3.73,wood);
for(const y of [1.55,2.4,3.25])box(2.65,.09,.12,1.6,y,-3.73,wood);
box(2.78,.12,.32,1.6,1.49,-3.65,wood);
const brick=[0x94756a,0x82665c,0xa08778,0x705c54].map(mat),black=mat(0x241c19);
box(1.65,.15,.85,-2.1,.075,-3.4,stone);
box(1.42,1.2,.12,-2.1,.75,-3.76,black);
for(let row=0;row<6;row++){for(const side of [-1,1])box(.29,.18,.57,-2.1+side*.59,.24+row*.19,-3.48,brick[(row+(side+1))%4]);}
for(let i=0;i<6;i++)box(.24,.19,.57,-2.7+i*.24,1.38,-3.48,brick[i%4]);
box(1.65,.13,.73,-2.1,1.54,-3.45,wood);
for(let i=0;i<3;i++){const log=new T.Mesh(new T.CylinderGeometry(.075,.085,.65,10),wood);log.rotation.z=Math.PI/2;log.rotation.y=(i-1)*.23;log.position.set(-2.1,.23+i*.045,-3.42+i*.09);scene.add(log);}
const flames=[];for(let i=0;i<7;i++){const m=new T.Mesh(new T.SphereGeometry(1,10,8),new T.MeshBasicMaterial({color:i%2?0xffcf65:0xe97b32,transparent:true,opacity:.86}));m.scale.set(.065,.18,.055);m.position.set(-2.4+i*.1,.39,-3.36+(i%2)*.07);scene.add(m);flames.push(m);}
const light=new T.PointLight(0xff9a45,1.5,2.5);light.position.set(-2.1,.55,-3.05);scene.add(light);
const clouds=[];for(let i=0;i<3;i++){const cloud=new T.Mesh(new T.SphereGeometry(1,12,8),new T.MeshBasicMaterial({color:0xe2e8e9}));cloud.scale.set(.24,.075,.018);cloud.position.set(.65+i*.75,2.92+i%2*.13,-3.78);scene.add(cloud);clouds.push(cloud);} const count=48,positions=new Float32Array(count*6),drops=Array.from({length:count},()=>({x:.4+Math.random()*2.4,y:1.65+Math.random()*1.45}));const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(positions,3));const rainMat=new T.LineBasicMaterial({color:0xb9d6e8,transparent:true,opacity:.65});const rain=new T.LineSegments(geo,rainMat);rain.frustumCulled=false;scene.add(rain);return {update(dt){time+=dt;const wet=Math.floor(time/90)%3===1;rain.visible=wet;clouds.forEach((cloud,i)=>{cloud.position.x=.65+((time*.025+i*.75)%1.9);});if(wet){const snow=season===3;rainMat.color.set(snow?0xffffff:0xb9d6e8);for(let i=0;i<count;i++){const p=drops[i];p.y-=dt*(snow?.25:2.1);p.x+=dt*(snow?.07:.18);if(p.y<1.65||p.x>2.8){p.y=3.12;p.x=.4+Math.random()*2.4;}positions.set([p.x,p.y,-3.76,Math.min(2.8,p.x+.025),Math.min(3.15,p.y+(snow?.025:.12)),-3.76],i*6);}geo.attributes.position.needsUpdate=true;}flames.forEach((f,i)=>{f.scale.y=.16+.07*Math.sin(time*5+i*2);f.rotation.z=.1*Math.sin(time*3+i);});light.intensity=2+.3*Math.sin(time*7);},setNight(n){if(dark!==n){dark=n;landscape();}},setSeason(i){if(season!==i%4){season=i%4;landscape();}}};
}
