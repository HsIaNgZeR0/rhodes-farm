import * as THREE from '../vendor/three.module.min.js';
import { EXPEDITIONS } from './expedition-data.js';
import { FRUITS } from './data.js';
import { rng } from './world.js';
import { toon,Batch } from './look.js';
import { buildExpeditionArt } from './expedition-art.js';

// ───────── 郊外巡訪（星露谷採集／動森每日採集與里程） ─────────
export function installExpeditions(G,UI,{scene,camera,act}){
 const S=()=>G.state,drawn=[],nodes=[],fruitMats=[];let built=false,visualDay='';
 G.EXPEDITIONS=EXPEDITIONS;
 G.initExpeditions=s=>{visualDay='';s.exploration||={discovered:{},gathered:{},week:-1,visited:[],claimed:false};s.exploration.discovered||={};s.exploration.gathered||={};s.exploration.visited||=[];s.exploration.claimed??=false;s.exploration.week??=-1;G.expeditionSync();};
 G.expeditionSync=()=>{const e=S().exploration,w=Math.floor((S().day-1)/7);if(e.week!==w){e.week=w;e.visited=[];e.claimed=false;}return e;};
 G.expeditionNear=a=>Math.hypot(G.player.x-a.x,G.player.z-a.z)<=2.6;
 G.expeditionBlocked=(x,z)=>EXPEDITIONS.some(a=>Math.floor(a.x)===x&&Math.floor(a.z)===z);
 G.lowTide=()=>{const t=S().time%1440;return t>=360&&t<600||t>=1080&&t<1320;};
 G.discoverExpedition=id=>{
  const a=EXPEDITIONS.find(a=>a.id===id);if(!a||!G.expeditionNear(a))return false;
  const e=G.expeditionSync();if(!e.discovered[id]){e.discovered[id]=S().day;UI.toast(null,`發現${a.name}，已解鎖地圖傳送。`);G.save();}return true;
 };
 G.recordExpedition=id=>{
  if(!G.discoverExpedition(id))return false;const e=G.expeditionSync();
  if(!e.visited.includes(id)){e.visited.push(id);UI.toast(null,`本週巡訪：${e.visited.length}／3 地區。`);G.save();}return true;
 };
 G.expeditionReward=(id,i)=>{
  if(id==='grove')return {id:Object.entries(FRUITS).find(([,f])=>f.season===G.season())[0],n:1};
  const R=rng(S().day*7927+i*977);return R()<.12&&S().day>=7?{id:'shard',n:1}:R()<.55?{id:'crab',n:1}:{id:'water',n:2};
 };
 G.gatherExpedition=(id,i)=>{
  const a=EXPEDITIONS.find(a=>a.id===id);if(!a||!Number.isInteger(i)||!a.nodes[i])return false;
  const [x,z]=a.nodes[i],k=id+':'+i,e=S().exploration;
  if(Math.hypot(G.player.x-x,G.player.z-z)>2.3)return false;
  if(e.gathered[k]===S().day){UI.toast(null,'這一處今天已採集，明天再來。');return false;}
  if(id==='tide'&&!G.lowTide()){UI.toast(null,'潮水尚高，請在 06:00～10:00 或 18:00～22:00 退潮時再來。');return false;}
  const base=G.expeditionReward(id,i),double=Math.random()<Math.min(1,G.skillLv('forage')*.05+G.perk('forage','yield')+G.foodBonus('forage')),r={...base,n:base.n*(double?2:1)};if(!G.canReceive(r.id,r.n)){UI.toast(null,'背包放不下，資源會保留在原處。');return false;}
  if(!G.canAct())return false;
  if(G.addItem(r.id,r.n)!==r.n)return false;
  e.gathered[k]=S().day;G.spendSanity(2);G.gainXp('forage',4);act('gather');G.save();visualDay='';return true;
 };
 G.claimExpedition=()=>{
  const e=G.expeditionSync();if(e.claimed||!EXPEDITIONS.every(a=>e.visited.includes(a.id))||!EXPEDITIONS.some(G.expeditionNear))return false;
  if(!G.canReceive('fert_s',3)){UI.toast(null,'請先騰出空間領取速效肥料 ×3。');return false;}
  if(G.addItem('fert_s',3)!==3)return false;e.claimed=true;G.money(1200);G.gainXp('forage',25);G.save();UI.toast(null,'本週巡訪完成：1200 龍門幣、速效肥料 ×3。');return true;
 };
 G.travelExpedition=id=>{
  const a=EXPEDITIONS.find(a=>a.id===id);if(!a||!S().exploration.discovered[id]){UI.toast(null,'先親自抵達這個傳送站，才能快速往返。');return false;}
  return G.travelTo(a.x,a.z+1.5,a.name);
 };
 G.expeditionInteractions=()=>[
  ...EXPEDITIONS.map(a=>({...a,hintKey:'expedition:'+a.id,label:`${a.name} · 巡訪／傳送站`,run:()=>{G.recordExpedition(a.id);UI.open('expedition',a.id);}})),
  ...EXPEDITIONS.flatMap(a=>a.nodes.map(([x,z],i)=>({x,z,hintKey:`gather:${a.id}:${i}`,ready:S().exploration.gathered[a.id+':'+i]!==S().day&&(a.id!=='tide'||G.lowTide()),label:S().exploration.gathered[a.id+':'+i]===S().day?'今日已採集':a.id==='grove'?'採集當季野果':G.lowTide()?'採集退潮資源':'潮池（等待退潮）',run:()=>G.gatherExpedition(a.id,i)})))
 ];
 function label(a){const cv=document.createElement('canvas');cv.width=384;cv.height=128;const c=cv.getContext('2d');c.fillStyle='#263d46';c.fillRect(0,0,384,128);c.strokeStyle='#'+a.color.toString(16);c.lineWidth=10;c.strokeRect(5,5,374,118);c.fillStyle='#fff';c.textAlign='center';c.font='bold 34px sans-serif';c.fillText(a.name,192,54);c.font='27px sans-serif';c.fillText('巡訪記錄 · 傳送站',192,103);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;return t;}
 function build(){
  built=true;buildExpeditionArt(scene,G.mapInfo.map);const batch=new Batch(),box=new THREE.BoxGeometry(1,1,1),matrix=new THREE.Matrix4(),q=new THREE.Quaternion();
  const cube=(x,y,z,sx,sy,sz,col)=>{matrix.compose(new THREE.Vector3(x,y,z),q,new THREE.Vector3(sx,sy,sz));batch.add(box,col,matrix);};
  // 棧橋採合批木板與欄杆；不逐幀重建地形或增加獨立動畫圖集。
  for(let z=50;z<=62;z++){cube(109.5,.06,z+.5,2.9,.12,.92,0x9c7956);for(const x of [108.05,110.95])if(z%2===0)cube(x,.55,z+.5,.1,1.05,.1,0x5a4e43);}
  for(const x of [108.05,110.95])cube(x,.9,56.5,.09,.1,13,0xb69972);
  for(const a of EXPEDITIONS){cube(a.x,.65,a.z,.1,1.3,.1,0x344a54);cube(a.x,.09,a.z,1.2,.18,1.2,0x354c55);cube(a.x,.19,a.z+.45,1.1,.04,.06,a.color);
   const board=new THREE.Mesh(new THREE.PlaneGeometry(2.8,.94),new THREE.MeshBasicMaterial({map:label(a),side:THREE.DoubleSide}));board.position.set(a.x,2,a.z);scene.add(board);drawn.push(board);
   a.nodes.forEach(([x,z],i)=>{const root=new THREE.Group();root.position.set(x,0,z);const mat=toon(a.id==='grove'?0x639552:0x87cdd4);
    const body=new THREE.Mesh(a.id==='grove'?new THREE.SphereGeometry(.5,7,5):new THREE.CylinderGeometry(.52,.62,.12,9),mat);body.position.y=a.id==='grove'?.42:.07;root.add(body);
    if(a.id==='tide'){const ring=new THREE.Mesh(new THREE.TorusGeometry(.54,.085,5,10),toon(0x718887));ring.rotation.x=-Math.PI/2;ring.position.y=.12;root.add(ring);}
    const resourceStart=root.children.length;
    const fruit=toon(0xd94c58);if(a.id==='grove')fruitMats.push(fruit);
    for(const dx of [-.22,.05,.25]){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(a.id==='grove'?.12:.14,0),a.id==='grove'?fruit:toon(0xdfd0af));m.position.set(dx,a.id==='grove'?.68:.19,dx*.5);root.add(m);}
    scene.add(root);nodes.push({root,a,i,resources:root.children.slice(resourceStart)});
   });
  }
  batch.build(scene);
 }
 G.updateExpeditions=()=>{
  if(!S())return;if(!built)build();const e=G.expeditionSync();
  for(const a of EXPEDITIONS)if(G.expeditionNear(a))G.discoverExpedition(a.id);
  for(const b of drawn)b.quaternion.copy(camera.quaternion);
  const sig=S().day+':'+G.season()+':'+G.lowTide();if(sig!==visualDay){visualDay=sig;for(const n of nodes){const available=e.gathered[n.a.id+':'+n.i]!==S().day&&(n.a.id!=='tide'||G.lowTide());for(const m of n.resources)m.visible=available;if(n.a.id==='tide')n.root.children[0].material.color.setHex(G.lowTide()?0x87cdd4:0x368bac);}const f=Object.values(FRUITS).find(f=>f.season===G.season());for(const m of fruitMats)m.color.setHex(f.hex);}
 };
}
