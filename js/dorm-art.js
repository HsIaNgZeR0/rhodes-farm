import * as THREE from '../vendor/three.module.min.js';
import { Batch,toon } from './look.js';
import { DORM } from './dorm-data.js';
import { roundBox } from './nature-art.js';
// 開放式剖面室內：保留北牆與低側牆，不用屋頂遮擋玩家和之後的家具。
export function buildDormArt(scene){
 const root=new THREE.Group();scene.add(root);const batch=new Batch(),box=roundBox,ball=new THREE.SphereGeometry(.5,16,12);
 const b=(col,x,y,z,w,h,d)=>batch.add(box,col,new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion(),new THREE.Vector3(w,h,d)));
 // 動森風室內：暖木色踢腳與窗框、奶油色牆、天空藍窗
 const dark=0x8a6a4c,wall=0xf4ead2,wood=0xb08660,cyan=0x8fd8e6;
 b(dark,212,-.18,20,24.5,.36,20.5);b(wall,212,1.65,10,24.5,3.3,.25);
 for(const x of [200,224]){b(wall,x,1.65,20,.25,3.3,20.25);b(dark,x,.22,20,.3,.35,20.25);b(dark,x,3.25,20,.3,.12,20.25);}b(dark,212,.1,30,24.5,.2,.22);for(const[cx,w]of [[205.4,10.8],[218.6,10.8]]){b(wall,cx,.5,30,w,1,.22);b(dark,cx,1.04,30,w+.1,.08,.3);} // 側牆補到全高、前方矮牆（留入口），避免室內看起來透空
 b(dark,212,.22,10.16,24,.35,.09);b(dark,212,3.25,10.16,24,.12,.18);
 for(const x of [206,212,218]){b(dark,x,1.9,10.17,3.3,1.5,.08);b(cyan,x,1.92,10.23,3.05,1.27,.03);b(wall,x,1.92,10.26,.06,1.3,.04);b(wall,x,1.92,10.27,3.05,.06,.03);}
 // 入口門框與地毯，家具禁放區在 dorm-data 共用。
 for(const x of [210.8,214.2])b(dark,x,1.3,29.85,.16,2.6,.2);b(dark,212.5,2.65,29.85,3.55,.18,.2);b(cyan,212.5,.06,28.7,2.7,.04,1.5);
 for(const x of [201,223])for(const z of [10.8,28.8]){b(dark,x,.2,z,.7,.4,.7);batch.add(ball,0x6f9b68,new THREE.Matrix4().compose(new THREE.Vector3(x,.72,z),new THREE.Quaternion(),new THREE.Vector3(.9,.9,.9)));}
 batch.build(root);box.dispose();ball.dispose();
 const floor=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),toon(0xffffff),24*20);let n=0;for(let z=10;z<30;z++)for(let x=200;x<224;x++){floor.setMatrixAt(n,new THREE.Matrix4().makeTranslation(x+.5,.005,z+.5));floor.setColorAt(n,new THREE.Color((x+z)%2?0xd3c4a7:0xe0d2b5));n++;}floor.receiveShadow=true;root.add(floor);
 const cv=document.createElement('canvas');cv.width=768;cv.height=128;const c=cv.getContext('2d'),tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
 const sign=new THREE.Mesh(new THREE.PlaneGeometry(8,1.33),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));sign.visible=false; // 樓層看板不顯示（使用者覺得醜）
 const labels=[];for(const[text,x,z]of [['管理／擴建',202.5,12.8],['倉庫',202,19.5],['下樓',218.5,12],['上樓',221.5,12]]){const v=document.createElement('canvas');v.width=256;v.height=64;const ctx=v.getContext('2d');ctx.fillStyle='#e0b878';ctx.fillRect(0,0,256,64);ctx.fillStyle='#fff6df';ctx.beginPath();ctx.roundRect(6,6,244,52,16);ctx.fill();ctx.fillStyle='#6b5838';ctx.font='bold 32px sans-serif';ctx.textAlign='center';ctx.fillText(text,128,44);const t=new THREE.CanvasTexture(v);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false}));m.scale.set(text.length>3?2.3:1.4,.5,1);m.position.set(x,1.85,z);labels.push(m);}
 return{root,sign,labels,setFloor(index,total){c.fillStyle='#fff6df';c.fillRect(0,0,768,128);c.fillStyle='#e0b878';c.fillRect(0,115,768,8);c.fillStyle='#6b5838';c.font='bold 54px sans-serif';c.textAlign='center';c.fillText(`羅德島宿舍 · ${index+1} 樓 / ${total} 層`,384,80);tex.needsUpdate=true;}};
}
