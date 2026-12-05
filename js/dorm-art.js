import * as THREE from '../vendor/three.module.min.js';
import { Batch,toon } from './look.js';
import { DORM } from './dorm-data.js';
// 開放式剖面室內：保留北牆與低側牆，不用屋頂遮擋玩家和之後的家具。
export function buildDormArt(scene){
 const root=new THREE.Group();scene.add(root);const batch=new Batch(),box=new THREE.BoxGeometry(1,1,1),ball=new THREE.SphereGeometry(.5,8,6);
 const b=(col,x,y,z,w,h,d)=>batch.add(box,col,new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion(),new THREE.Vector3(w,h,d)));
 const dark=0x34434c,wall=0xe1e4db,wood=0x9a7854,cyan=0x59c6cf;
 b(dark,212,-.18,20,24.5,.36,20.5);b(wall,212,1.65,10,24.5,3.3,.25);
 for(const x of [200,224]){b(wall,x,.35,20,.25,.7,20);b(dark,x,.76,20,.3,.08,20);}b(dark,212,.1,30,24.5,.2,.22);
 b(dark,212,.22,10.16,24,.35,.09);b(dark,212,3.25,10.16,24,.12,.18);
 for(const x of [206,212,218]){b(dark,x,1.9,10.17,3.3,1.5,.08);b(cyan,x,1.92,10.23,3.05,1.27,.03);b(wall,x,1.92,10.26,.06,1.3,.04);b(wall,x,1.92,10.27,3.05,.06,.03);}
 // 入口門框與地毯，家具禁放區在 dorm-data 共用。
 for(const x of [210.8,214.2])b(dark,x,1.3,29.85,.16,2.6,.2);b(dark,212.5,2.65,29.85,3.55,.18,.2);b(cyan,212.5,.06,28.7,2.7,.04,1.5);
 // 上下兩座樓梯以不同方向箭頭及青色邊條辨識，從前方互動切層。
 for(const cx of [218.5,221.5]){for(let i=0;i<5;i++){b(i%2?0xa9b3b2:0x98a5a5,cx,.12+i*.15,12.7-i*.36,1.7,.24+i*.3,.38);}b(dark,cx-.95,.75,11.9,.07,1.5,2.6);b(cyan,cx+.95,.75,11.9,.07,1.5,2.6);}
 // 固定床鋪、管理台和收納櫃，其他大面積留白供後續家具系統使用。
 b(wood,204.5,.35,16.5,2.8,.7,2.8);b(0xe8e4d5,204.5,.76,16.5,2.7,.18,2.7);b(0x518c99,204.5,.89,17,2.65,.14,1.6);b(0xf5f1e6,204.5,.9,15.7,2.2,.25,.65);b(dark,204.5,1.1,15,2.9,1.4,.14);
 b(wood,202.5,.6,12.8,2.3,1.2,1.1);b(dark,202.5,1.25,12.8,2.4,.1,1.25);b(cyan,202.5,1.6,12.65,.9,.6,.08);
 b(dark,201.5,.9,19.5,1,1.8,2.8);b(wood,202.02,.9,19.5,.06,1.65,2.55);for(const z of [18.7,19.5,20.3])b(cyan,202.07,1.1,z,.06,.12,.2);
 for(const x of [201,223])for(const z of [10.8,28.8]){b(dark,x,.2,z,.7,.4,.7);batch.add(ball,0x6f9b68,new THREE.Matrix4().compose(new THREE.Vector3(x,.72,z),new THREE.Quaternion(),new THREE.Vector3(.9,.9,.9)));}
 batch.build(root);box.dispose();ball.dispose();
 const floor=new THREE.InstancedMesh(new THREE.PlaneGeometry(.995,.995).rotateX(-Math.PI/2),toon(0xffffff),24*20);let n=0;for(let z=10;z<30;z++)for(let x=200;x<224;x++){floor.setMatrixAt(n,new THREE.Matrix4().makeTranslation(x+.5,.005,z+.5));floor.setColorAt(n,new THREE.Color((x+z)%2?0xd3c4a7:0xe0d2b5));n++;}floor.receiveShadow=true;root.add(floor);
 const cv=document.createElement('canvas');cv.width=768;cv.height=128;const c=cv.getContext('2d'),tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
 const sign=new THREE.Mesh(new THREE.PlaneGeometry(8,1.33),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));sign.position.set(212,3.15,10.35);root.add(sign);
 const labels=[];for(const[text,x,z]of [['管理／擴建',202.5,12.8],['休息',204.5,16.5],['倉庫',202,19.5],['下樓',218.5,12],['上樓',221.5,12]]){const v=document.createElement('canvas');v.width=256;v.height=64;const ctx=v.getContext('2d');ctx.fillStyle='#293f48';ctx.fillRect(0,0,256,64);ctx.fillStyle='#f1eddb';ctx.font='bold 32px sans-serif';ctx.textAlign='center';ctx.fillText(text,128,44);const t=new THREE.CanvasTexture(v);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false}));m.scale.set(text.length>3?2.3:1.4,.5,1);m.position.set(x,1.85,z);root.add(m);labels.push(m);}
 return{root,sign,labels,setFloor(index,total){c.fillStyle='#263b46';c.fillRect(0,0,768,128);c.fillStyle='#55c8cf';c.fillRect(0,115,768,8);c.fillStyle='#f6efda';c.font='bold 54px sans-serif';c.textAlign='center';c.fillText(`羅德島宿舍 · ${index+1} 樓 / ${total} 層`,384,80);tex.needsUpdate=true;}};
}
