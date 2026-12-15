import {furniture} from './furniture.js';
export function makePreviews(T){
const cache=new Map();let renderer;
return item=>{
if(cache.has(item.id))return cache.get(item.id);
try{
renderer??=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'});
renderer.setSize(192,144,false);
const scene=new T.Scene(),model=furniture(T,item);
scene.add(model,new T.HemisphereLight(0xfff2df,0x73808d,2));
const light=new T.DirectionalLight(0xffe5c0,3);light.position.set(4,7,5);scene.add(light);
const bounds=new T.Box3().setFromObject(model),center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3());
const span=Math.max(size.x,size.y,size.z)*.85;
const camera=new T.OrthographicCamera(-span*4/3,span*4/3,span,-span,.1,50);
camera.position.copy(center).add(new T.Vector3(5,3.5,5));camera.lookAt(center);
renderer.render(scene,camera);const url=renderer.domElement.toDataURL('image/png');cache.set(item.id,url);
const mats=new Set();model.traverse(o=>{if(o.isMesh){o.geometry.dispose();mats.add(o.material);}});mats.forEach(m=>m.dispose());return url;
}catch{return null;}
};
}
