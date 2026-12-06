import * as THREE from '../vendor/three.module.min.js';
import { rockGeo } from './nature-art.js';
import { Batch,toon,gradientMap } from './look.js';
import { FRONTIER,TIMBER_NODES,GREEN_BEDS,FRONTIER_SOLIDS } from './frontier-data.js';
// 三區各自合批，沿用低面數卡通材質；不增加點光源或逐幀粒子。
export function buildFrontierArt(scene,map){
 const root=new THREE.Group();scene.add(root);const box=new THREE.BoxGeometry(1,1,1),cyl=new THREE.CylinderGeometry(.5,.5,1,10),rock=rockGeo(4,.85).clone().scale(1.3,1.3,1.3),batches=new Map(),stumps=[];
 const part=(zone,g,col,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0)=>{if(!batches.has(zone))batches.set(zone,new Batch());batches.get(zone).add(g,col,new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(sx,sy,sz)));};
 const b=(zone,col,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0)=>part(zone,box,col,x,y,z,sx,sy,sz,rx,ry,rz);
 const dark=0x34454c,white=0xd9e0d9,wood=0x92704b,cyan=0x57cbd0;
 const signs=[];function sign(text,x,y,z,w){if(1)return new THREE.Object3D(); /* 環境文字招牌一律不顯示（使用者要求） */const cv=document.createElement('canvas');cv.width=512;cv.height=128;const c=cv.getContext('2d');c.fillStyle='#293f48';c.fillRect(0,0,512,128);c.fillStyle='#66cdd1';c.fillRect(10,10,8,108);c.fillStyle='#f2efdb';c.font='bold 43px sans-serif';c.textAlign='center';c.fillText(text,266,79);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,w/4),new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide}));m.position.set(x,y,z);root.add(m);signs.push(m);}
 // 路面鋪設薄石板，冬季仍可辨識多條通道；以一個實例網格繪製。
 const paths=[];for(let z=2;z<78;z++)for(let x=128;x<159;x++)if(map.tiles[z][x]===1)paths.push([x,z]);const paving=new THREE.InstancedMesh(new THREE.BoxGeometry(.98,.035,.98),toon(0xc4bc9e),paths.length);paths.forEach(([x,z],i)=>paving.setMatrixAt(i,new THREE.Matrix4().makeTranslation(x+.5,.025,z+.5)));paving.receiveShadow=true;root.add(paving);
 for(let z=9;z<=20;z++)for(let x=134;x<=145;x++)if(!GREEN_BEDS.some(([gx,gz])=>gx===x&&gz===z))b('green',(x+z)%2?0xc1ccc4:0xcdd6cd,x+.5,.045,z+.5,.99,.02,.99);
 // 溫室：可透視玻璃、鋼骨框架、開口入口與栽培床，不用不透明屋頂遮住玩家。
 const glass=new THREE.MeshToonMaterial({color:0xa6dce0,gradientMap,transparent:true,opacity:.17,depthWrite:false,side:THREE.DoubleSide});
 for(const x of [133.5,146.5])for(const z of [8.5,12.5,16.5,21.5]){b('green',dark,x,1.65,z,.12,3.3,.12);b('green',0xd7b761,x,.35,z,.2,.45,.2);}
 for(const z of [8.5,21.5]){b('green',dark,140,3.3,z,13.2,.14,.14);b('green',cyan,140,3.15,z,12.9,.09,.06);}
 for(const x of [133.5,146.5]){b('green',dark,x,3.3,15,.14,.14,13);const wall=new THREE.Mesh(new THREE.PlaneGeometry(7.8,2.7),glass);wall.rotation.y=Math.PI/2;wall.position.set(x,1.8,12.4);root.add(wall);}
 for(const z of [8.5,12.5,16.5,21.5])for(const side of [-1,1])b('green',dark,140+side*3.25,3.9,z,6.85,.1,.12,0,0,-side*.18);
 const roof=new THREE.Mesh(new THREE.PlaneGeometry(13.2,13.1),glass);roof.rotation.x=-Math.PI/2;roof.position.set(140,4,15);root.add(roof);
 for(const[x,z]of GREEN_BEDS){b('green',0x624b34,x+.5,.01,z+.5,.94,.025,.94);}
 for(const z of [10.95,13.95])b('green',wood,139,.1,z,8.25,.2,.12);
 b('green',dark,149.8,.85,10.5,1.4,1.7,1.4);b('green',cyan,149.8,1.1,11.22,1,.8,.04);b('green',white,151.4,.65,10.5,1.4,1.3,1.4);b('green',0xd9b257,150.5,1.7,10.5,3.5,.12,1.8);
 for(const [x,w]of [[136,5],[144.5,3.5]]){const panel=new THREE.Mesh(new THREE.PlaneGeometry(w,2.7),glass);panel.position.set(x,1.8,21.5);root.add(panel);}for(const x of [134.4,145.3])for(const z of [10,15.5]){b('green',wood,x,.3,z,.65,.6,.65);part('green',rock,0x6f9d64,x,.9,z,.8,1,.8);}
 sign('生態培育溫室',140,3.7,21.7,4.8);
 // 林區入口、六處可再生粗木樁；採完留下矮切面。
 for(const x of [134,149]){b('forest',wood,x,1.6,40,.25,3.2,.25);b('forest',dark,x,.3,40,.34,.3,.34);}b('forest',wood,141.5,3.1,40,15.4,.23,.24);sign('再生林業區',141.5,3.1,40.2,4.3);
 for(const[x,z]of TIMBER_NODES){const g=new THREE.Group();g.position.set(x+.5,0,z+.5);const body=new THREE.Mesh(new THREE.CylinderGeometry(.47,.62,.7,10),toon(wood));body.position.y=.35;g.add(body);const top=new THREE.Mesh(new THREE.CylinderGeometry(.43,.43,.025,14),toon(0xd5bb85));top.position.y=.715;g.add(top);for(const r of [.15,.3]){const ring=new THREE.Mesh(new THREE.TorusGeometry(r,.012,3,16),toon(0x9b7a50));ring.rotation.x=-Math.PI/2;ring.position.y=.735;g.add(ring);}root.add(g);stumps.push(g);}
 // 療養區：低岩池、木平台、遮棚與更衣艙；浴池本身不可穿越。
 b('spa',wood,145,.06,67,21,.12,12);
 for(let x=134;x<=155;x++)b('spa',0x745a41,x,.13,67,.035,.02,12);
 const pool=new THREE.Mesh(new THREE.CircleGeometry(2.35,20).rotateX(-Math.PI/2),toon(0x7ccbd0,{transparent:true,opacity:.88}));pool.position.set(150.5,.22,65.5);root.add(pool);
 for(let i=0;i<20;i++){const a=i/20*Math.PI*2;part('spa',rock,[0x98a59d,0xb6bcb0,0x818f8b][i%3],150.5+Math.cos(a)*2.4,.27,65.5+Math.sin(a)*2.4,.75,.55,.65);}
 for(const a of FRONTIER_SOLIDS.filter(a=>a.w===4&&a.z>50)){const x=a.x+2,z=a.z+1.5;b('spa',white,x,.85,z,3.6,1.7,2.6);b('spa',dark,x,1.8,z,3.9,.18,2.9);b('spa',dark,x,.9,z+1.32,.8,1.6,.05);b('spa',cyan,x+1,.95,z+1.35,.65,.5,.05);}
 for(const x of [144,153]){b('spa',dark,x,1.8,70,.12,3.6,.12);b('spa',dark,x,1.8,61,.12,3.6,.12);}
 // 遮棚只遮後半，保留鏡頭可見的開放浴池。
 b('spa',0x668b80,148.5,3.62,62,9.5,.12,3);sign('野外療養浴場',141.5,2.1,66.5,4.2);
 for(const a of FRONTIER){b(a.id, dark,a.x,.45,a.z,.8,.9,.65);b(a.id,cyan,a.x,.93,a.z,.65,.04,.5);}
 for(const [x,z]of [[135,70],[154,70],[145,59]]){b('spa',dark,x,.25,z,1.1,.5,.9);part('spa',rock,0x628c6c,x,.7,z,1.25,.75,1.1);}
 for(const z of [61,72])for(let x=135;x<156;x+=2){if(x>=139&&x<=143)continue;b('spa',wood,x,.55,z,.1,1.1,.1);}for(const z of [61,72]){b('spa',wood,137,.9,z,4,.08,.08);b('spa',wood,150,.9,z,10,.08,.08);}
 // 跨海連橋接回潮間帶，兩端可由陸路形成環線。
 for(let x=122;x<=129;x++){b('bridge',wood,x+.5,.07,65, .92,.14,2);for(const z of [64,66])if(x%2===0)b('bridge',dark,x+.5,.6,z,.1,1.2,.1);}for(const z of [64,66])b('bridge',wood,126,.98,z,8,.08,.08);
 for(const [zone,batch]of batches){const group=new THREE.Group();group.name='frontier-'+zone;root.add(group);batch.build(group);}box.dispose();cyl.dispose();rock.dispose();
 return{root,signs,stumps,glass};
}
