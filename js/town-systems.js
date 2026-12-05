import { TOWN,YARD,inYard,inTown } from './town-data.js';
import { buildTownArt } from './town-art.js';
// ───────── 中央商圈與家園布景（動森庭院／聚落商圈） ─────────
export function installTown(G,UI,{scene,camera,map,walkable}){
 const S=()=>G.state;let art=null,lastTheme='';G.TOWN=TOWN;G.YARD=YARD;G.inYard=inYard;
 G.canFarmTile=(x,z)=>x>=5&&x<=24&&z>=9&&z<=21||inYard(x,z);
 G.nearHome=()=>{const p=G.player;return p.x>=26&&p.x<=43&&p.z>=7&&p.z<=28;};
 const k=(x,z)=>x+','+z,solid=(x,z,s)=>{const t=map.tiles[z]?.[x];return t===undefined||t===3||map.blockStatic.has(k(x,z))||map.objs.has(k(x,z))&&s.removed[k(x,z)]==null;};
 function findSpot(s,n=1,preferred=TOWN.home){
  const r0=(n-1)/2;
  for(let r=0;r<100;r++)for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){
   if(Math.max(Math.abs(dx),Math.abs(dz))!==r)continue;const x=Math.floor(preferred[0])+dx,z=Math.floor(preferred[1])+dz;
   if(inTown(x,z))continue;let good=true;
   for(let oz=-r0;oz<=r0&&good;oz++)for(let ox=-r0;ox<=r0;ox++){const tx=x+ox,tz=z+oz,key=k(tx,tz);if(solid(tx,tz,s)||s.placed[key]||s.foot[key]||s.soil[key]||s.forage[key]||G.expeditionBlocked(tx,tz)){good=false;break;}}
   if(good)return [x,z];
  }return null;
 }
 G.initTown=(s,loaded)=>{
  s.home||={theme:'grass'};if(!['grass','stone','wood'].includes(s.home.theme))s.home.theme='grass';lastTheme='';
  if(s.townLayout===1)return false;
  if(loaded)try{if(!localStorage.getItem('rhodesFarm.save.before-town.v1'))localStorage.setItem('rhodesFarm.save.before-town.v1',JSON.stringify(s));}catch{}
  s.homeRelocated=[];const moved=new Map(map.townMoves);
  for(const[old,next]of moved){if(s.removed[old]!=null){s.removed[next]=Math.max(s.removed[next]||0,s.removed[old]);delete s.removed[old];}if(s.placed[next]||s.foot[next]||s.soil[next])s.removed[next]=9999;}
  if(s.mrock&&moved.has(s.mrock))s.mrock=moved.get(s.mrock);
  for(const field of ['shook','marked'])if(Array.isArray(s[field]))s[field]=s[field].map(key=>moved.get(key)||key);
  // 不拆除玩家設施：搬移本體及同一份產物、動物、加工進度，重建多格佔地。
  for(const[old,id]of Object.entries({...s.placed})){
   const[x,z]=old.split(',').map(Number),n=G.ITEMS[id]?.cap?3:1,r=(n-1)/2;let conflict=false;
   for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++)if(solid(x+dx,z+dz,s))conflict=true;
   if(!conflict)continue;const pos=findSpot(s,n,[35,20]);
   if(!pos){G.dismantle(old);s.homeRelocated.push({id,from:old,to:'回收至口袋或倉庫'});continue;}
   const[nx,nz]=pos,next=k(nx,nz);s.placed[next]=id;delete s.placed[old];
   for(const field of ['mach','pens'])if(s[field][old]){s[field][next]=s[field][old];delete s[field][old];}
   for(const[key,parent]of Object.entries(s.foot))if(parent===old)delete s.foot[key];
   if(n>1)for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++)s.foot[k(nx+dx,nz+dz)]=next;
   s.homeRelocated.push({id,from:old,to:next});
  }
  for(const[old,soil]of Object.entries({...s.soil})){const[x,z]=old.split(',').map(Number);if(!solid(x,z,s))continue;const pos=findSpot(s,1,[20,15]);if(pos){s.soil[k(...pos)]=soil;delete s.soil[old];}}
  for(const[old,id]of Object.entries({...s.forage})){const[x,z]=old.split(',').map(Number);if(!solid(x,z,s)&&!s.placed[old]&&!s.foot[old])continue;const pos=findSpot(s,1,[x,z]);if(pos){s.forage[k(...pos)]=id;delete s.forage[old];}}
  for(const obj of [...(s.treasure||[]),...(s.lured||[]),...(s.bottle?[s.bottle]:[])])if(solid(obj.x,obj.z,s)||s.placed[k(obj.x,obj.z)]||s.foot[k(obj.x,obj.z)]){const p=findSpot(s,1,[obj.x,obj.z]);if(p){obj.x=p[0];obj.z=p[1];}}
  if(Math.hypot(s.px-7.5,s.pz-7.2)<5||!walkable(s.px,s.pz)){[s.px,s.pz]=TOWN.home;}
  s.townLayout=1;return true;
 };
 G.setHomeTheme=theme=>{if(!G.nearHome()||!['grass','stone','wood'].includes(theme))return false;S().home.theme=theme;lastTheme='';G.save();UI.toast(null,'家園地坪已更新，擺設與作物會保留。');return true;};
 G.teleportHome=()=>G.travelTo(...TOWN.home,'宿舍與家園');
 G.townBlocked=(x,z)=>!!G.state&&!!G.festOn()&&Math.abs(x+.5-TOWN.festival[0])<=1&&z>=23&&z<=24;
 G.townInteractions=()=>[{x:TOWN.yardBoard[0],z:TOWN.yardBoard[1],label:'家園布景工作台',run:()=>UI.open('home')}];
 G.updateTown=()=>{
  if(!S())return;if(!art)art=buildTownArt(scene);
  if(lastTheme!==S().home.theme){lastTheme=S().home.theme;art.setTheme(lastTheme);}art.homeSign.quaternion.copy(camera.quaternion);
  let b=document.querySelector('#home-editor');if(!b){b=document.createElement('button');b.id='home-editor';b.textContent='家園布景';b.onclick=()=>UI.open('home');document.querySelector('#hud').append(b);}b.hidden=!G.nearHome();
 };
}
