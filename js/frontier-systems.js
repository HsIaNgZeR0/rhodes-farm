import { FRONTIER,GREEN_BEDS,GREEN_REPAIR,TIMBER_NODES,isGreenBed } from './frontier-data.js';
import { buildFrontierArt } from './frontier-art.js';
// ───────── 溫室、再生林與療養浴場（星露谷功能性地區） ─────────
export function installFrontier(G,UI,{scene,camera,act}){
 const S=()=>G.state,near=a=>Math.hypot(G.player.x-a.x,G.player.z-a.z)<=3;let art=null,visual='';
 G.FRONTIER=FRONTIER;G.GREEN_BEDS=GREEN_BEDS;G.TIMBER_NODES=TIMBER_NODES;G.GREEN_REPAIR=GREEN_REPAIR;
 G.initFrontier=s=>{s.frontier||={};s.frontier.greenhouse??=false;s.frontier.timber||={};s.frontier.spaDay??=0;visual='';};
 const canFarm=G.canFarmTile;G.canFarmTile=(x,z)=>canFarm(x,z)||!!S()?.frontier?.greenhouse&&isGreenBed(x,z);
 G.isGreenBed=isGreenBed;
 G.frontierNear=id=>{const a=FRONTIER.find(a=>a.id===id);return !!a&&near(a);};
 G.frontierBlocked=(x,z)=>TIMBER_NODES.some(([nx,nz],i)=>nx===x&&nz===z&&S()?.frontier?.timber[i]!==S()?.day);
 G.frontierWater=(x,z)=>x>=149&&x<=150&&z>=9&&z<=11;
 G.repairGreenhouse=()=>{
  const s=S();if(!G.frontierNear('greenhouse')||s.frontier.greenhouse)return false;
  if(s.money<GREEN_REPAIR.money||GREEN_REPAIR.need.some(([id,n])=>G.countAny(id)<n)){UI.toast(null,'修復需要 3000 龍門幣、木材 ×60、石料 ×40、鐵礦 ×8。');return false;}
  for(const[id,n]of GREEN_REPAIR.need)G.removeAny(id,n);G.money(-GREEN_REPAIR.money);s.frontier.greenhouse=true;visual='';G.save();UI.toast(null,'溫室已修復，24 格全年種植床開放。');return true;
 };
 G.chopTimber=i=>{
  const s=S(),p=TIMBER_NODES[i];if(!p||Math.hypot(G.player.x-p[0]-.5,G.player.z-p[1]-.5)>2.4)return false;
  if(s.frontier.timber[i]===s.day){UI.toast(null,'這處已伐採，明天會再生。');return false;}
  if(s.hold!=='axe'||s.tools.axe<1){UI.toast(null,'粗木樁需要手持一級以上斧頭。可在製造站升級。');return false;}
  if(!G.canReceive('wood',4)){UI.toast(null,'背包放不下木材 ×4，請先騰出空間。');return false;}if(!G.canAct())return false;
  if(G.addItem('wood',4)!==4)return false;s.frontier.timber[i]=s.day;G.spendSanity(4);G.gainXp('forage',5);act('axe');visual='';G.save();return true;
 };
 G.frontierTool=(x,z)=>{const i=TIMBER_NODES.findIndex(([nx,nz])=>nx===x&&nz===z);if(i<0)return false;G.chopTimber(i);return true;};
 G.spaPreview=()=>{const s=S(),restore=Math.max(0,Math.min(40,G.maxSan()-s.sanity));let reason='';if(!G.frontierNear('spa'))reason='請先走到浴場接待台旁。';else if(s.frontier.spaDay===s.day)reason='今天已完成療養，明天再來。';else if(s.time<360||s.time>1290)reason='接待 06:00～22:00，最晚 21:30 開始。';else if(!restore)reason='目前理智已滿，不需要療養。';else if(s.money<50)reason='需要 50 龍門幣。';return {restore,reason,until:s.time+30};};
 G.restSpa=()=>{const p=G.spaPreview();if(p.reason){UI.toast(null,p.reason);return false;}const s=S();s.frontier.spaDay=s.day;s.sanity=Math.min(G.maxSan(),s.sanity+p.restore);s.time+=30;G.money(-50);G.player.lock=.5;G.save();UI.toast(null,`療養結束：恢復 ${Math.round(p.restore)} 理智，經過 30 分鐘。`);return true;};
 G.frontierInteractions=()=>[...FRONTIER.map(a=>({...a,hintKey:'frontier:'+a.id,label:a.name,run:()=>UI.open('frontier',a.id)})),...TIMBER_NODES.map(([x,z],i)=>({x:x+.5,z:z+.5,hintKey:'timber:'+i,label:S().frontier.timber[i]===S().day?'粗木樁（明日再生）':'伐採粗木樁（斧頭一級）',ready:S().frontier.timber[i]!==S().day,run:()=>G.chopTimber(i)}))];
 G.updateFrontier=()=>{if(!S())return;if(!art)art=buildFrontierArt(scene,G.mapInfo.map);for(const m of art.signs)m.quaternion.copy(camera.quaternion);const sig=S().day+':'+JSON.stringify(S().frontier);if(sig===visual)return;visual=sig;art.stumps.forEach((m,i)=>{m.scale.y=S().frontier.timber[i]===S().day?.18:1;});art.glass.color.setHex(S().frontier.greenhouse?0xa6dce0:0xa6b3b5);};
}
