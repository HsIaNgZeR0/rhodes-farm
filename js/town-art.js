import * as THREE from '../vendor/three.module.min.js';
import { Batch,toon,gradientMap } from './look.js';
import { TOWN,YARD,TOWN_PLANTERS,TOWN_POLES } from './town-data.js';
// 市集採環形攤位、花台、燈串與彩旗；家園以低柵欄及可換地坪留出自由擺設空間。
export function buildTownArt(scene){
 const root=new THREE.Group();scene.add(root);const batch=new Batch(),box=new THREE.BoxGeometry(1,1,1),sphere=new THREE.SphereGeometry(.5,8,5),cyl=new THREE.CylinderGeometry(.5,.5,1,7),up=new THREE.Vector3(0,1,0);
 const add=(geo,col,x,y,z,sx,sy,sz,q=new THREE.Quaternion(),opts={})=>batch.add(geo,col,new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),q,new THREE.Vector3(sx,sy,sz)),opts);
 const cube=(col,x,y,z,sx,sy,sz)=>add(box,col,x,y,z,sx,sy,sz);
 for(const[x,z]of TOWN_PLANTERS){cube(0x384d55,x+.5,.22,z+.5,.85,.44,.85);add(sphere,0x63955b,x+.5,.6,z+.5,.9,.65,.9);for(let i=0;i<5;i++)add(sphere,[0xeaae75,0xe3a8c4,0xeee0a1][i%3],x+.5+Math.cos(i*1.4)*.3,.83,z+.5+Math.sin(i*1.4)*.3,.15,.15,.15);}
 for(const[x,z]of TOWN_POLES){add(cyl,0x34424d,x+.5,1.95,z+.5,.14,3.9,.14);add(sphere,0xf4dc9d,x+.5,3.95,z+.5,.3,.3,.3,new THREE.Quaternion(),{emissive:0xb68c45,ei:.4});}
 const colors=[0x4fabb1,0xf0ca6d,0xc9787f,0xb2ceb1];const flags=[];
 for(const z of [22.5,35.5]){for(let i=0;i<16;i++){const x=47.5+i*29/15,y=3.8-.45*Math.sin(i/15*Math.PI);flags.push([x,y,z,i]);if(i){const px=47.5+(i-1)*29/15,py=3.8-.45*Math.sin((i-1)/15*Math.PI),a=new THREE.Vector3(px,py,z),b=new THREE.Vector3(x,y,z),d=b.clone().sub(a);add(cyl,0x46525b,(px+x)/2,(py+y)/2,z,.025,d.length(),.025,new THREE.Quaternion().setFromUnitVectors(up,d.normalize()));}}}
 const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute([-.28,0,0,.28,0,0,0,-.45,0],3));fg.computeVertexNormals();const fim=new THREE.InstancedMesh(fg,new THREE.MeshToonMaterial({color:0xffffff,gradientMap,side:THREE.DoubleSide}),flags.length);
 flags.forEach(([x,y,z,i],n)=>{fim.setMatrixAt(n,new THREE.Matrix4().makeTranslation(x,y,z));fim.setColorAt(n,new THREE.Color(colors[i%colors.length]));});root.add(fim);
 function board(text,x,y,z,w=3){const cv=document.createElement('canvas');cv.width=512;cv.height=128;const c=cv.getContext('2d');c.fillStyle='#263f48';c.fillRect(0,0,512,128);c.strokeStyle='#d7bc73';c.lineWidth=9;c.strokeRect(5,5,502,118);c.fillStyle='#f4edda';c.textAlign='center';c.font='bold 46px sans-serif';c.fillText(text,256,78);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,w/4),new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide}));m.position.set(x,y,z);root.add(m);return m;}
 board('羅德島生活市集',63,3.8,22.55,5.2);
 const homeSign=board('我的家園 · 布景管理',TOWN.yardBoard[0],1.55,TOWN.yardBoard[1]-1,2.6);cube(0x70563f,TOWN.yardBoard[0],.65,TOWN.yardBoard[1]-1,.1,1.3,.1);
 const pavers=new THREE.InstancedMesh(new THREE.PlaneGeometry(.96,.96).rotateX(-Math.PI/2),toon(0xffffff),32*19);let pi=0;
 for(let z=18;z<=36;z++)for(let x=46;x<=77;x++){const d=Math.hypot(x+.5-TOWN.hub[0],z+.5-TOWN.hub[1]);pavers.setMatrixAt(pi,new THREE.Matrix4().makeTranslation(x+.5,.045,z+.5));pavers.setColorAt(pi,new THREE.Color(d>5.3&&d<6.5?0xd8c38c:(x+z)%2?0xd5d9d1:0xe3e4d9));pi++;}pavers.receiveShadow=true;root.add(pavers);
 const n=(YARD.x1-YARD.x0+1)*(YARD.z1-YARD.z0+1),floor=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),toon(0xbdc6bd),n);floor.receiveShadow=true;let i=0;for(let z=YARD.z0;z<=YARD.z1;z++)for(let x=YARD.x0;x<=YARD.x1;x++)floor.setMatrixAt(i++,new THREE.Matrix4().makeTranslation(x+.5,.008,z+.5));root.add(floor);
 // 自繪木板與石板接縫，避免地坪格縫露出底層草色。
 const floorMats={};for(const theme of ['wood','stone']){const cv=document.createElement('canvas');cv.width=cv.height=128;const c=cv.getContext('2d');c.fillStyle=theme==='wood'?'#bb9871':'#d7dbd2';c.fillRect(0,0,128,128);c.strokeStyle=theme==='wood'?'#947552':'#b9c1b8';c.lineWidth=2;c.strokeRect(0,0,128,128);if(theme==='wood'){for(let z=32;z<128;z+=32){c.beginPath();c.moveTo(0,z);c.lineTo(128,z);c.stroke();}c.lineWidth=.6;c.strokeStyle='#ac8860';for(let i=0;i<18;i++){const y=(i*47)%128;c.beginPath();c.moveTo((i*13)%40,y);c.bezierCurveTo(40,y-2,80,y+2,120,y);c.stroke();}}const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;floorMats[theme]=new THREE.MeshToonMaterial({color:0xffffff,map:t,gradientMap});}
 batch.build(root);box.dispose();sphere.dispose();cyl.dispose();
 return {homeSign,setTheme(theme){floor.visible=theme!=='grass';if(floorMats[theme])floor.material=floorMats[theme];},root};
}
