const maps=new WeakMap();
const external=new WeakMap();
export function loadMaterial(T,url){if(!url)return Promise.resolve(null);let cache=external.get(T);if(!cache){cache=new Map();external.set(T,cache);}if(!cache.has(url)){cache.set(url,new Promise(resolve=>{new T.TextureLoader().load(url,t=>{t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;resolve(t);},undefined,()=>{cache.delete(url);resolve(null);});}));}return cache.get(url);}

function surface(T,kind){let cache=maps.get(T);if(!cache){cache={};maps.set(T,cache);}if(cache[kind])return cache[kind];const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const ctx=canvas.getContext('2d');const im=ctx.createImageData(128,128);for(let y=0;y<128;y++)for(let x=0;x<128;x++){const i=(y*128+x)*4;const v=kind==='wood'?205+18*Math.sin(x*.32+Math.sin(y*.045)*2)+8*Math.sin(x*1.9):220+12*Math.cos(x*Math.PI)+12*Math.cos(y*Math.PI);im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255;}ctx.putImageData(im,0,0);const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;cache[kind]=t;return t;}
function rounded(T,a,b,c){const r=Math.min(a,b,c)*.23;const g=new T.BoxGeometry(a,b,c,5,5,5),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),u=Math.max(-a/2+r,Math.min(a/2-r,x)),v=Math.max(-b/2+r,Math.min(b/2-r,y)),w=Math.max(-c/2+r,Math.min(c/2-r,z));const l=Math.hypot(x-u,y-v,z-w)||1;p.setXYZ(i,u+(x-u)*r/l,v+(y-v)*r/l,w+(z-w)*r/l);}g.computeVertexNormals();return g;}
export function furniture(T,item,texture=null){
const g=new T.Group(),[w,h,d]=item.size;
const fabric=new T.MeshStandardMaterial({color:texture?0xffffff:item.color,map:texture||surface(T,'fabric'),roughness:item.finishType==='leather'?.43:.92});
const wood=new T.MeshStandardMaterial({color:0x755033,map:surface(T,'wood'),roughness:.76});
const cream=new T.MeshStandardMaterial({color:0xe7d9bf,roughness:1});
fabric.name='finish';wood.name='wood';cream.name='linen';
function box(a,b,c,x,y,z,m){const mesh=new T.Mesh(m===fabric||m===cream?rounded(T,a,b,c):new T.BoxGeometry(a,b,c),m);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;g.add(mesh);return mesh;}
function legs(y=.16){for(const x of [-w*.39,w*.39])for(const z of [-d*.36,d*.36])box(.09,y,.09,x,y/2,z,wood);}
switch(item.model){
case 'sofa':case 'chair':{
legs();box(w,.24,d,0,.28,0,wood);box(w*.98,.08,d*.98,0,.39,0,fabric);box(w,.64,.22,0,.68,-d*.38,fabric);
for(const x of [-w*.44,w*.44])box(w*.12,.48,d,x,.56,0,fabric);
const n=item.model==='sofa'?3:1;
for(let i=0;i<n;i++){const a=w*.75/n,x=(i-(n-1)/2)*a;box(a-.025,.2,d*.7,x,.5,.08,fabric);box(a-.025,.46,.17,x,.81,-d*.28,fabric);}
break;}
case 'bed':legs();box(w,.22,d,0,.27,0,wood);box(w*.95,.23,d*.95,0,.49,0,cream);box(w,.85,.12,0,.52,-d*.46,wood);box(w*.94,.09,d*.62,0,.65,d*.14,fabric);for(const x of [-w*.23,w*.23])box(w*.42,.13,.43,x,.66,-d*.28,cream);break;
case 'table':legs(h-.12);box(w,.12,d,0,h-.06,0,wood);box(w*.86,.13,.06,0,h-.18,d*.36,wood);box(w*.86,.13,.06,0,h-.18,-d*.36,wood);break;
case 'stool':legs(h-.16);box(w,.16,d,0,h-.08,0,fabric);break;
case 'dresser':legs();box(w,.1,d,0,h-.05,0,wood);box(w,h-.22,d*.85,0,h/2,0,wood);for(let i=0;i<3;i++){const y=.26+i*(h-.22)/3;box(w*.92,(h-.22)/3-.035,.08,0,y,d*.46,fabric);box(.22,.035,.07,0,y,d*.55,wood);}break;
case 'bench':legs(h-.16);box(w,.16,d,0,h-.08,0,fabric);break;
case 'desk':legs(h-.12);box(w,.12,d,0,h-.06,0,wood);box(w*.42,.22,d*.8,w*.24,h-.23,0,wood);box(w*.38,.16,.07,w*.24,h-.23,d*.43,fabric);box(.12,.035,.06,w*.24,h-.23,d*.5,wood);break;
case 'cabinet':case 'shelf':legs();box(w,.1,d,0,.2,0,wood);box(w,.1,d,0,h-.05,0,wood);for(const x of [-w*.46,w*.46])box(.09,h-.25,d,x,h/2,0,wood);box(w,h-.25,.06,0,h/2,-d*.45,wood);if(item.model==='shelf'){for(let i=1;i<4;i++)box(w,.07,d,0,h*i/4,0,wood);}else{for(const x of [-w*.24,w*.24]){box(w*.46,h-.32,.07,x,h/2,d*.46,fabric);box(.035,.14,.06,x*.15,h/2,d*.56,wood);}}break;
case 'rug':box(w,h,d,0,h/2,0,fabric);break;
case 'lamp':box(.38,.06,.38,0,.03,0,wood);box(.045,h-.35,.045,0,(h-.35)/2,0,wood);{const m=new T.Mesh(new T.CylinderGeometry(.17,.3,.36,20),fabric);m.position.y=h-.18;g.add(m);}break;
case 'plant':{const pot=new T.Mesh(new T.CylinderGeometry(.24,.17,.35,16),fabric);pot.position.y=.175;g.add(pot);const leaf=new T.MeshStandardMaterial({color:0x48764b});for(let i=0;i<7;i++){const a=i*2.4;const m=new T.Mesh(new T.SphereGeometry(.19,10,8),leaf);m.scale.set(.65,1.4,.55);m.position.set(Math.cos(a)*.16,.5+i*.055,Math.sin(a)*.16);m.rotation.z=Math.sin(a)*.6;g.add(m);}break;}
}
return g;
}

export async function applyFinish(T,model,item){if(!item.texture)return;const t=await loadMaterial(T,item.texture);if(!t)return;model.traverse(o=>{if(o.isMesh&&o.material.name==='finish'){o.material.map=t;o.material.color.set(0xffffff);o.material.needsUpdate=true;}});}
