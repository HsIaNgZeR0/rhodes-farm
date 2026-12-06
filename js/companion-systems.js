import { PERSONAS,COMPANION_ACTIVITIES,applyPersonas } from './companion-data.js';
import { makePlaced } from './world.js';
// ───────── 日常相處（星露谷心事件／動森鄰居邀約與共同生活） ─────────
export function installCompanions(G,UI,{scene,sitAt}){
 applyPersonas(G.NPCS);const S=()=>G.state;let cornerMesh=null,visual='';G.PERSONAS=PERSONAS;G.COMPANION_ACTIVITIES=COMPANION_ACTIVITIES;
 G.initCompanions=s=>{const added=!s.companions;s.companions||={};const c=s.companions;c.day??=s.day;c.shared||=[];c.memories||={};c.journal||=[];c.corner||={days:[],people:[],done:false,site:null};c.corner.days||=[];c.corner.people||=[];visual='';return added;};
 const daily=()=>{const c=S().companions;if(c.day!==S().day){c.day=S().day;c.shared=[];}return c;};
 G.companionAvailability=id=>{const s=S(),c=daily(),a=G.npcById(id),activity=COMPANION_ACTIVITIES[id];let reason='';if(!activity)reason='這位幹員的共同活動仍在準備中，可以先聊聊。';else if(!a||!a.chibi?.group.visible||Math.hypot(a.x-G.player.x,a.z-G.player.z)>2.6||G.inDorm?.())reason='請先走到這位幹員身旁。';else if(c.shared.includes(id))reason='今天已經一起活動過，明天可以再來。';else if(s.time+activity.minutes>1500)reason='時間有些晚了，明天再一起慢慢聊。';return {allowed:!reason,reason,minutes:activity?.minutes||0};};
 G.companionTalk=id=>{const a=G.npcById(id);if(!a||!a.chibi?.group.visible||G.inDorm?.()||Math.hypot(a.x-G.player.x,a.z-G.player.z)>2.6)return false;a.talking=true;UI.open('talk',a);return true;};
 G.companionProgress=()=>{const c=S().companions.corner;return {days:c.days.length,people:c.people.length,done:c.done,site:c.site};};
 G.shareWith=(id,choice)=>{
  const p=G.companionAvailability(id),activity=COMPANION_ACTIVITIES[id];if(!p.allowed||!Number.isInteger(choice)||!activity?.choices[choice])return false;
  const s=S(),c=daily(),a=G.npcById(id),picked=activity.choices[choice];c.shared.push(id);s.time+=activity.minutes;
  c.memories[id]={day:s.day,choice};c.journal.push({day:s.day,id,title:activity.title,choice: picked.label,note:picked.note});if(c.journal.length>40)c.journal.shift();
  const corner=c.corner;if(!corner.days.includes(s.day)&&corner.days.length<3)corner.days.push(s.day);if(!corner.people.includes(id)&&corner.people.length<3)corner.people.push(id);if(corner.days.length>=3&&corner.people.length>=3)corner.done=true;
  a.companionDay=s.day;a.companionUntil=s.time+15;a.chibi?.setAnim('Sit');G.player.chibi?.setAction('gather');
  const beforeTrust=s.npc[id].trust,msgs=G.trustAdd(id,2),gain=s.npc[id].trust-beforeTrust;if(corner.done&&!corner.announced){corner.announced=true;msgs.push('大家願意一起把廣場的一角布置成休憩角。');}visual='';G.save();return {text:picked.reply,msgs:[`一起度過 ${activity.minutes} 遊戲分鐘 · 信賴 +${gain}%`,...msgs],note:picked.note};
 };
 // 原作對博士的稱呼不套給玩家阿米婭；記憶回應優先於一般寒暄。
 G.talkLine=a=>{const s=S(),r=s.npc[a.def.id],id=a.def.id,p=PERSONAS[id],c=daily();const first=r.talk!==s.day;if(first){r.talk=s.day;G.task('talk');}const msgs=first?G.trustAdd(id,3):[];if(r.chatDay!==s.day){r.chatDay=s.day;r.chatStep=0;}const step=r.chatStep++;let text;
  const memory=c.memories[id],act=COMPANION_ACTIVITIES[id];
  if(p){if(memory&&act&&memory.day<s.day&&s.day-memory.day<=7&&step%3===0)text=act.choices[memory.choice]?.memory;else if(s.sanity<G.maxSan()*.3)text=p.tired;else if(G.wetWeather())text=p.rain;else if(r.trust>=50&&step%3===2)text=p.close;else text=p.lines[(s.day+id.length+step)%p.lines.length];}
  text||=a.def.lines[s.day%a.def.lines.length].replaceAll('{p}',G.playerName());G.save();return {text,msgs};
 };
 const deliver=G.deliver;G.deliver=a=>{const r=deliver(a);if(r&&PERSONAS[a.def.id])r.text=PERSONAS[a.def.id].thanks;return r;};
 G.companionActor=a=>{if(a.companionDay===S().day&&S().time<a.companionUntil&&!a.talking){a.chibi.setAnim('Sit');return true;}return false;};
 G.companionBlocked=(x,z)=>{const c=S()?.companions?.corner,site=c?.done&&c.site;return !!site&&z===site.z&&(x===site.x||x===site.x+1);};
 G.companionInteractions=()=>{const c=S().companions.corner;if(!c.done||!c.site)return [];return [{x:c.site.x+.5,z:c.site.z+1,label:'共同休憩角 · 坐下歇歇',run:()=>sitAt(c.site.x+.5,c.site.z+.72)}];};
 G.updateCompanions=()=>{const c=S()?.companions?.corner;if(!c)return;if(c.done&&!c.site){for(const[x,z]of [[53,29],[52,31],[55,25],[66,31]])if([x,x+1].every(tx=>!G.blocked(tx,z)&&!S().soil[tx+','+z]&&!S().forage[tx+','+z])&&Math.hypot(G.player.x-x-.5,G.player.z-z-.5)>2){c.site={x,z};G.save();break;}}
  const sig=c.done+':'+JSON.stringify(c.site);if(sig===visual)return;visual=sig;if(cornerMesh){cornerMesh.removeFromParent();cornerMesh=null;}if(c.done&&c.site){cornerMesh=makePlaced('d_bench',c.site.x,c.site.z);scene.add(cornerMesh);const pot=makePlaced('d_pot',c.site.x+1,c.site.z);pot.position.sub(cornerMesh.position);cornerMesh.add(pot);}
 };
}
