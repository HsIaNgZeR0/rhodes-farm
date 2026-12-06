import * as THREE from '../vendor/three.module.min.js';
import { ChibiAtlas } from './chibi.js';
import { realMat } from './look.js';
import { VISITORS,visitorTime } from './visitor-data.js';
import { rng,key } from './world.js';

// ───────── 流浪商人（動森特殊訪客／星露谷旅行貨車） ─────────
export function installVisitors(G,UI,{scene,camera,map,walkable}){
 const S=()=>G.state,sites=new Map(),actors=new Map();let atlas=null,signature='',activeState=null;
 const hash=id=>[...id].reduce((n,c)=>(n*31+c.charCodeAt(0))|0,17);
 G.VISITORS=VISITORS;G.visitorTime=visitorTime;
 G.initVisitors=s=>{
  if(activeState!==s){
   for(const a of actors.values()){
    scene.remove(a.sign);a.sign.traverse(m=>{m.geometry?.dispose();if(m.material){m.material.map?.dispose();m.material.dispose();}});
    if(a.api){scene.remove(a.api.group);a.api.dispose();}a.disposed=true;
   }
   actors.clear();sites.clear();signature='';activeState=s;
  }
  s.visitorSites||={};s.visitors||={week:-1,days:{},stock:{}};G.visitorSync();
 };
 G.visitorSync=()=>{
  const s=S();if(!s)return;const week=Math.floor((s.day-1)/7),old=s.visitors;
  if(old?.week===week&&old.days&&old.stock)return old;
  const days={};for(const v of VISITORS){const R=rng(week*107003+hash(v.id));days[v.id]=[week*7+1+Math.floor(R()*3),week*7+4+Math.floor(R()*4)];}
  if(week===0)days.cannot[0]=1;
  return s.visitors={week,days,stock:{}};
 };
 G.visitorToday=v=>!!G.visitorSync()?.days[v.id]?.includes(S().day);
 G.visitorOpen=v=>G.visitorToday(v)&&S().time>=v.open&&S().time<v.close;
 G.visitorStatus=v=>!G.visitorToday(v)?'今日未來訪':S().time<v.open?'今日稍後抵達':S().time>=v.close?'今日已離開':'正在營業';
 G.visitorSite=v=>sites.get(v.id)||{x:v.x,z:v.z};
 G.visitorBlocked=(x,z)=>[...sites.values()].some(p=>Math.floor(p.x)===x&&Math.floor(p.z)===z);
 const owned=id=>['relic','permit'].includes(G.ITEMS[id]?.type)&&S().relics.includes(id);
 G.visitorStock=v=>{
  const state=G.visitorSync(),k=v.id+':'+S().day;
  if(!G.visitorToday(v))return [];
  if(!state.stock[k]){
   const R=rng(S().day*21001+hash(v.id)),pool=v.pool.filter(e=>G.ITEMS[e.id]&&S().day>=e.minDay&&!owned(e.id)),offers=[];
   while(pool.length&&offers.length<4){const e=pool.splice(Math.floor(R()*pool.length),1)[0];offers.push({...e,price:Math.max(10,Math.round(e.price*(.9+R()*.35)/10)*10),bought:0});}
   state.stock[k]=offers;G.save();
  }
  return state.stock[k];
 };
 G.visitorPrice=e=>Math.max(1,Math.round(e.price*(S().relics.includes('r_trade')?.9:1)));
 G.visitorNear=v=>{const p=G.visitorSite(v);return Math.hypot(p.x-G.player.x,p.z-G.player.z)<=3;};
 G.buyVisitor=(who,id,n=1)=>{
  const v=VISITORS.find(v=>v.id===who);if(!v||!G.visitorOpen(v)||!G.visitorNear(v)){UI.toast(null,'請在商人營業時到攤位旁購買。');return false;}
  const e=G.visitorStock(v).find(e=>e.id===id);
  if(!e||!Number.isSafeInteger(n)||n<1||n>e.limit-e.bought||owned(id)){UI.toast(null,'商品已售罄或已經擁有。');return false;}
  const total=G.visitorPrice(e)*n;
  if(S().money<total){UI.toast(null,'龍門幣不足。');return false;}
  if(!G.canReceive(id,n)){UI.toast(null,'背包放不下，請先騰出空間。');return false;}
  // 加入成功後才扣款與庫存；同步存檔，重開不補貨。
  if(!G.addItem(id,n))return false;
  G.money(-total);e.bought+=n;G.save();UI.toast(G.ITEMS[id].icon,`購入${G.ITEMS[id].name} ×${n}`);return true;
 };
 function sign(v,p){
  const cv=document.createElement('canvas');cv.width=384;cv.height=128;const c=cv.getContext('2d');
  c.fillStyle='#26343c';c.fillRect(0,0,384,128);c.strokeStyle='#'+v.color.toString(16).padStart(6,'0');c.lineWidth=10;c.strokeRect(5,5,374,118);
  c.fillStyle='#fff';c.textAlign='center';c.font='bold 31px sans-serif';c.fillText(v.name,192,52);c.font='24px sans-serif';c.fillText('流動攤位 · 查看來訪告示',192,96);
  const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
  const group=new THREE.Group();group.position.set(p.x,0,p.z);
  const board=new THREE.Mesh(new THREE.PlaneGeometry(2.3,.77),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));board.position.set(0,2.6,0);board.visible=false; // 招牌不顯示（使用者要求）
  const rim=new THREE.Mesh(new THREE.TorusGeometry(.68,.045,5,20),new THREE.MeshBasicMaterial({color:v.color}));rim.rotation.x=-Math.PI/2;rim.position.y=.04;group.add(rim);
  const crate=new THREE.Mesh(new THREE.BoxGeometry(.55,.5,.4),realMat({color:0x7e6046}));crate.position.set(-.7,.25,.05);group.add(crate);
  group.userData.board=board;group.userData.rim=rim;scene.add(group);return group;
 }
 G.prepareVisitorSites=()=>{
  if(sites.size)return;
  for(const v of VISITORS){let p=S().visitorSites[v.id]||null;for(let r=0;r<=5&&!p;r++)for(let dz=-r;dz<=r&&!p;dz++)for(let dx=-r;dx<=r;dx++){
   if(Math.max(Math.abs(dx),Math.abs(dz))!==r)continue;
   const x=v.x+dx,z=v.z+dz;if(walkable(x,z)&&!S().soil[key(Math.floor(x),Math.floor(z))]){p={x,z};break;}
  }
  if(!p)p={x:v.x,z:v.z};S().visitorSites[v.id]=p;sites.set(v.id,p);const g=sign(v,p);actors.set(v.id,{sign:g,api:null,loading:false,error:null});
  }
 };
 G.visitorInteractions=()=>VISITORS.map(v=>{const p=G.visitorSite(v);return {...p,hintKey:'visitor:'+v.id,ready:G.visitorOpen(v),label:`${v.name} · ${G.visitorStatus(v)}`,run:()=>UI.open('visitor',v.id)};});
 G.visitorDawn=sum=>{
  G.visitorSync();signature='';
  const today=VISITORS.filter(G.visitorToday);if(today.length)sum.lines.push('今日流動攤位：'+today.map(v=>`${v.name}（${v.place}，${visitorTime(v)}）`).join('、')+'。');
 };
 G.updateVisitors=(dt,frustum)=>{
  if(!S())return;G.prepareVisitorSites();
  const sig=S().day+':'+VISITORS.map(v=>+G.visitorOpen(v)).join('');
  if(sig!==signature){signature=sig;for(const v of VISITORS){const a=actors.get(v.id),open=G.visitorOpen(v);a.sign.userData.rim.material.color.setHex(open?v.color:0x777777);if(a.api)a.api.show(open);}}
  for(const v of VISITORS){const a=actors.get(v.id),p=G.visitorSite(v),open=G.visitorOpen(v);
   a.sign.userData.board.quaternion.copy(camera.quaternion);
   const nearby=Math.hypot(p.x-G.player.x,p.z-G.player.z)<24;
   if(open&&nearby&&!a.api&&!a.loading&&!a.error){
    if(!atlas)atlas=new ChibiAtlas({size:512,cell:256,fps:24,fitBounds:true,path:id=>({base:`assets/visitors/${id}/`,file:VISITORS.find(v=>v.id===id).file})});
    a.loading=true;atlas.create(v.id,v.height).then(api=>{if(a.disposed){api.dispose();return;}a.api=api;a.loading=false;api.group.position.set(p.x,0,p.z);scene.add(api.group);api.setAnim('Relax');api.show(G.visitorOpen(v));}).catch(e=>{a.error=e.message;console.error('流動商人模型載入失敗',v.name,e);});
   }
   if(a.api){a.api.show(open);a.api.setCulled(!open||!nearby);a.api.mesh.quaternion.copy(camera.quaternion);}
  }
  atlas?.update(dt);
 };
 G.visitorModels=()=>[...actors].map(([id,a])=>({id,ready:!!a.api,error:a.error,visible:!!a.api?.group.visible}));
}
