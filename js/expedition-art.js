// 新區域自製低面數場景；沿用羅德島的灰白艙體、深色鋼架、青色指示燈與黃黑警戒線。
// 三區各自合批，保留視錐剔除，不新增燈光、動態陰影貼圖或動畫圖集。
import * as THREE from '../vendor/three.module.min.js';
import { rockGeo } from './nature-art.js';
import { Batch } from './look.js';
import { EXPEDITION_SCENERY } from './expedition-data.js';
export function buildExpeditionArt(scene,map){
 const boxes=new THREE.BoxGeometry(1,1,1),cyl=new THREE.CylinderGeometry(.5,.5,1,8),rock=rockGeo(4,.85).clone().scale(1.3,1.3,1.3),cone=new THREE.CylinderGeometry(.85,.42,.9,6);
 const batches=new Map(),dark=0x34424a,wall=0xdce1d9,wood=0x93704c,cyan=0x49c4c8,yellow=0xddb34d;
 const part=(zone,geo,color,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0)=>{if(!batches.has(zone))batches.set(zone,new Batch());const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz));batches.get(zone).add(geo,color,new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),q,new THREE.Vector3(sx,sy,sz)));};
 const text=(name,x,y,z,w)=>{if(1)return new THREE.Object3D(); /* 環境文字招牌一律不顯示（使用者要求） */const cv=document.createElement('canvas');cv.width=512;cv.height=128;const c=cv.getContext('2d');c.fillStyle='#263c47';c.fillRect(0,0,512,128);c.fillStyle='#66ced0';c.fillRect(12,12,9,104);c.fillStyle='#f0f4eb';c.textAlign='center';c.font='bold 39px sans-serif';c.fillText(name,268,60);c.font='26px sans-serif';c.fillStyle='#a9c7cc';c.fillText('羅德島 · 野外調查',268,103);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,w/4),new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide}));m.position.set(x,y,z);scene.add(m);};
 for(const a of EXPEDITION_SCENERY){const zone=a.z<30?'grove':a.z<50?'quarry':'tide',x=a.x+a.w/2,z=a.z+a.d/2;
  const b=(col,dx,y,dz,sx,sy,sz,rx=0,ry=0,rz=0)=>part(zone,boxes,col,x+dx,y,z+dz,sx,sy,sz,rx,ry,rz);
  const pole=(dx,y,dz,h,col=dark,r=.12)=>part(zone,cyl,col,x+dx,y,z+dz,r,h,r);
  if(a.kind==='grove_hut'||a.kind==='coast_hut'){
   const coast=a.kind==='coast_hut',w=a.w-.35,d=a.d-.25;
   b(dark,0,.12,0,w,.24,d);b(wall,0,1.05,0,w,1.7,d);
   b(dark,.65,.95,d/2+.025,.62,1.5,.04);b(cyan,-.7,1.2,d/2+.035,.8,.55,.045);b(dark,-.7,1.2,d/2+.06,.055,.6,.035);
   const roof=coast?0x347d89:0x50775d;
   for(const side of [-1,1])b(roof,0,2.1,side*d/4,w+.6,.15,d/2+.35,side*.22);
   for(const dx of [-w/2+.08,w/2-.08]){b(dark,dx,1,0,.12,1.9,d+.05);b(yellow,dx,.35,d/2+.04,.16,.28,.06);}
   text(coast?'海岸觀測小屋':'林間調查棚',x,1.22,z+d/2+.13,w*.72);
   if(!coast){for(const dx of [-1.7,1.7])pole(dx,.85,2,1.7,wood);b(wood,0,1.7,2,3.6,.12,.22);b(0x708b60,0,1.69,1.5,3.7,.08,1.3,.12);b(wood,0,.54,2,2.3,.12,.4);}
   else {b(dark,0,2.55,0,.1,.9,.1);b(cyan,.45,2.7,0,1,.34,.06);b(wall,0,2.95,0,1.7,.06,.09);}
  }else if(a.kind==='logs'||a.kind==='driftwood'){
   for(let i=0;i<3;i++)part(zone,cyl,a.kind==='logs'?wood:0xb09b77,x,.23+i*.16,z+(i%2)*.18,.32,a.w-.3,.32,0,0,Math.PI/2);
   if(a.kind==='logs')for(const dx of [-1,1])b(dark,dx,.36,0,.08,.6,.6);
  }else if(a.kind==='container'){
   b(dark,0,.12,0,3.85,.24,1.8);b(0x68818a,0,1,0,3.8,1.75,1.7);b(wall,0,1.91,0,3.95,.12,1.85);
   for(let i=-3;i<=3;i++)b(0x455d68,i*.5,1,.87,.055,1.65,.06);
   b(dark,0,1,.9,1.25,1.55,.08);b(cyan,0,1.4,.96,.88,.15,.04);b(yellow,0,.27,.96,3.6,.13,.06);text('採掘設備庫',x,1.9,z+.97,2.1);
  }else if(a.kind==='crane'){
   b(dark,0,.2,0,3.5,.4,2.6);b(yellow,.3,.68,0,1.9,.65,1.8);b(dark,.5,2,0,.32,3.4,.32);
   b(yellow,-.6,3.25,0,4,.23,.32,0,0,-.15);b(dark,-.35,2.73,0,3.3,.1,.13,0,0,-.6);
   b(dark,-1.65,2.45,0,.045,1.65,.045);b(yellow,-1.65,1.62,0,.42,.26,.25);b(dark,1.1,1.2,0,.9,.45,1.4);
   for(const dx of [-1.5,1.5])for(const dz of [-1,1])pole(dx,.25,dz,.45,dark,.4);
   for(let i=0;i<5;i++)b(i%2?dark:yellow,-1.2+i*.55,.43,1.34,.28,.18,.06,0,0,-.35);
  }else if(a.kind==='crusher'){
   b(dark,0,.25,0,2.4,.5,2.4);b(0x637c7d,0,.85,0,1.8,.9,1.8);part(zone,cone,wall,x,1.75,z,1.1,1,1.1);b(yellow,0,1.3,.95,1.8,.13,.09);
   b(dark,0,.6,1,1.1,.18,.7,.15);for(const dx of [-.55,.55])b(wood,dx,.19,1,.12,.4,.13);b(cyan,1,.8,.6,.04,.15,.25);
  }else if(a.kind==='weather'){
   b(dark,0,.12,0,1.6,.24,1.6);pole(0,1.8,0,3.6,dark,.11);b(wall,0,3.3,0,1.8,.07,.1);part(zone,cone,wall,x,2.25,z,.6,.6,.6,0,0,Math.PI/2);
   b(dark,.5,1.2,0,.9,.6,.3,0,0,-.3);b(cyan,.5,1.3,.17,.8,.45,.04,0,0,-.3);pole(-.5,2.7,0,.4,wall,.2);
  }else if(a.kind==='cliff'){
   for(let i=0;i<3;i++){const sx=a.w*(1-i*.18),sz=a.d*(1-i*.16);part(zone,rock,i%2?0x9b9784:0x737b79,x+i*.08,.4+i*.43,z,sx,1.2-i*.15,sz,0,i*.25,0);}
  }else if(a.kind==='wetrocks'){
   for(let i=0;i<6;i++){const dx=Math.sin(i*2.7)*.55,dz=Math.cos(i*2.7)*.55;part(zone,rock,i%2?0x597478:0x75898a,x+dx,.3+(i%2)*.2,z+dz,1.05,.7+(i%3)*.25,.9,0,i*.6,0);}
  }
 }
 // 林間入口門架與指示燈；立柱在道路外側，不縮減通行寬度。
 for(const x of [98.4,101.6])part('grove',boxes,wood,x,1,11.5,.2,2,.2);
 part('grove',boxes,wood,100,2.05,11.5,3.5,.2,.2);text('季節採集林',100,2.13,11.63,2.5);
 // 淺灘泡沫只鋪在水陸交界，讓新小島輪廓和深海分開；共用一張透明貼圖與一個合批。
 const edges=[];for(let z=56;z<=74;z++)for(let x=97;x<=123;x++)if(map.tiles[z]?.[x]===3){for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]])if(map.tiles[z+dz]?.[x+dx]===2)edges.push([x+.5+dx*.27,z+.5+dz*.27,dx,dz]);}
 const cv=document.createElement('canvas');cv.width=cv.height=64;const c=cv.getContext('2d'),gr=c.createRadialGradient(32,32,5,32,32,31);gr.addColorStop(0,'rgba(224,255,248,.65)');gr.addColorStop(1,'rgba(224,255,248,0)');c.fillStyle=gr;c.fillRect(0,0,64,64);
 const foam=new THREE.InstancedMesh(new THREE.PlaneGeometry(.85,.5).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false,opacity:.7}),edges.length);
 edges.forEach(([x,z,dx,dz],i)=>{const q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),dx?Math.PI/2:0);foam.setMatrixAt(i,new THREE.Matrix4().compose(new THREE.Vector3(x,-.145,z),q,new THREE.Vector3(1,1,1)));});foam.computeBoundingSphere();scene.add(foam);
 for(const batch of batches.values())batch.build(scene);
 for(const geo of [boxes,cyl,rock,cone])geo.dispose();
}
