export function furniture(T,item,texture=null){
const g=new T.Group(),[w,h,d]=item.size;
const fabric=new T.MeshStandardMaterial({color:texture?0xffffff:item.color,map:texture,roughness:.92});
const wood=new T.MeshStandardMaterial({color:0x755033,roughness:.76});
const cream=new T.MeshStandardMaterial({color:0xe7d9bf,roughness:1});
function box(a,b,c,x,y,z,m){const mesh=new T.Mesh(new T.BoxGeometry(a,b,c),m);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;g.add(mesh);return mesh;}
function legs(y=.16){for(const x of [-w*.39,w*.39])for(const z of [-d*.36,d*.36])box(.09,y,.09,x,y/2,z,wood);}
switch(item.model){
case 'sofa':case 'chair':{
legs();box(w,.24,d,0,.28,0,wood);box(w,.64,.22,0,.68,-d*.38,fabric);
for(const x of [-w*.44,w*.44])box(w*.12,.48,d,x,.56,0,fabric);
const n=item.model==='sofa'?3:1;
for(let i=0;i<n;i++){const a=w*.75/n,x=(i-(n-1)/2)*a;box(a-.025,.2,d*.7,x,.5,.08,fabric);box(a-.025,.46,.17,x,.81,-d*.28,fabric);}
break;}
case 'bed':legs();box(w,.22,d,0,.27,0,wood);box(w*.95,.23,d*.95,0,.49,0,cream);box(w,.85,.12,0,.52,-d*.46,wood);box(w*.94,.09,d*.62,0,.65,d*.14,fabric);for(const x of [-w*.23,w*.23])box(w*.42,.13,.43,x,.66,-d*.28,cream);break;
case 'table':legs(h-.12);box(w,.12,d,0,h-.06,0,wood);break;
case 'cabinet':case 'shelf':legs();box(w,.1,d,0,.2,0,wood);box(w,.1,d,0,h-.05,0,wood);for(const x of [-w*.46,w*.46])box(.09,h-.25,d,x,h/2,0,wood);box(w,h-.25,.06,0,h/2,-d*.45,wood);if(item.model==='shelf'){for(let i=1;i<4;i++)box(w,.07,d,0,h*i/4,0,wood);}else{for(const x of [-w*.24,w*.24]){box(w*.46,h-.32,.07,x,h/2,d*.46,fabric);box(.035,.14,.06,x*.15,h/2,d*.56,wood);}}break;
case 'rug':box(w,h,d,0,h/2,0,fabric);break;
case 'lamp':box(.38,.06,.38,0,.03,0,wood);box(.045,h-.35,.045,0,(h-.35)/2,0,wood);{const m=new T.Mesh(new T.CylinderGeometry(.17,.3,.36,20),fabric);m.position.y=h-.18;g.add(m);}break;
case 'plant':{const pot=new T.Mesh(new T.CylinderGeometry(.24,.17,.35,16),fabric);pot.position.y=.175;g.add(pot);const leaf=new T.MeshStandardMaterial({color:0x48764b});for(let i=0;i<7;i++){const a=i*2.4;const m=new T.Mesh(new T.SphereGeometry(.19,10,8),leaf);m.scale.set(.65,1.4,.55);m.position.set(Math.cos(a)*.16,.5+i*.055,Math.sin(a)*.16);m.rotation.z=Math.sin(a)*.6;g.add(m);}break;}
}
return g;
}
