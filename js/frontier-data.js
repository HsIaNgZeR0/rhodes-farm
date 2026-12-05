// 功能性地區參考星露谷的溫室、秘密森林與浴場；造型為本作自製羅德島野外設施。
export const FRONTIER_W=160,FRONTIER_H=96;
export const FRONTIER=[
 {id:'greenhouse',name:'生態培育溫室',x:139.5,z:20.5,desc:'修復後開放 24 格全年種植床。所有作物按正常速度成長，仍需澆水；室內不受雨水灌溉。可放灑水器，不能種果樹。'},
 {id:'timber',name:'再生林業區',x:140.5,z:40.5,desc:'六處粗木樁每天恢復。使用一級以上斧頭，對準木樁使用工具；每處產木材 ×4，消耗 4 理智。背包滿時不消耗採集機會。'},
 {id:'spa',name:'野外療養浴場',x:141.5,z:66.5,desc:'每天可療養一次，花費 50 龍門幣與 30 遊戲分鐘，恢復最多 40 理智；06:00～22:00 接待，須在 21:30 前開始。滿理智不扣費、不占用次數。'}
];
export const GREEN_BEDS=Array.from({length:24},(_,i)=>[135+i%8,11+Math.floor(i/8)]);
const beds=new Set(GREEN_BEDS.map(p=>p.join(',')));
export const isGreenBed=(x,z)=>beds.has(x+','+z);
export const GREEN_REPAIR={money:3000,need:[['wood',60],['rock',40],['iron',8]]};
export const TIMBER_NODES=[[136,43],[141,43],[146,43],[136,48],[141,48],[146,48]];
export const FRONTIER_SOLIDS=[{x:148,z:63,w:5,d:5},{x:135,z:61,w:4,d:3},{x:149,z:58,w:4,d:3},{x:149,z:9,w:4,d:3}];
export function expandFrontier(map,T,key,rng){
 const {tiles,objs,blockStatic}=map,R=rng(612061);
 for(let z=0;z<FRONTIER_H;z++)for(let x=0;x<FRONTIER_W;x++)if(x>=128||z>=80)tiles[z][x]=x>=128&&x<=158&&z>=2&&z<=77?(z>=74?T.SAND:T.GRASS):T.WATER;
 const road=(x0,z0,x1,z1)=>{for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){tiles[z][x]=T.PATH;objs.delete(key(x,z));blockStatic.delete(key(x,z));}};
 road(124,18,145,19);road(124,38,145,39);road(121,64,143,65);road(139,20,140,74);road(131,19,132,74);road(155,19,156,74);for(const z of [28,53,73])road(131,z,156,z+1);
 // 溫室外牆三個入口；種植床是原生草地，沿用既有翻土與澆水模型。
 for(let z=8;z<=21;z++)for(let x=133;x<=146;x++)tiles[z][x]=T.FLOOR;
 for(const[x,z]of GREEN_BEDS)tiles[z][x]=T.GRASS;
 for(let z=8;z<=21;z++)for(let x=133;x<=146;x++)if((x===133||x===146||z===8||z===21)&&!((x===133||x===146)&&z>=17&&z<=19)&&!(z===21&&x>=139&&x<=141))blockStatic.add(key(x,z));
 for(const a of FRONTIER_SOLIDS)for(let z=a.z;z<a.z+a.d;z++)for(let x=a.x;x<a.x+a.w;x++)blockStatic.add(key(x,z));
 for(const a of FRONTIER)blockStatic.add(key(Math.floor(a.x),Math.floor(a.z)));
 const safe=(x,z)=>tiles[z][x]===T.GRASS&&!blockStatic.has(key(x,z))&&!FRONTIER.some(a=>Math.hypot(a.x-x-.5,a.z-z-.5)<4)&&!TIMBER_NODES.some(([nx,nz])=>Math.hypot(nx-x,nz-z)<3)&&!(x>=133&&x<=146&&z<=22)&&!(x>=134&&x<=155&&z>=60&&z<=73);
 for(let i=0;i<180;i++){const x=129+Math.floor(R()*28),z=4+Math.floor(R()*68);if(safe(x,z)&&!objs.has(key(x,z)))objs.set(key(x,z),{type:'tree',x,z,pine:z>29&&z<52,s:.85+R()*.3,rot:R()*6.28});}
 // 林區保留交叉步道和木樁周圍空間；不在既有地區搬動玩家設施。
 for(const[x,z]of [[134,40],[149,40],[144,61],[153,61],[144,70],[153,70]])blockStatic.add(key(x,z));
 for(const z of [61,72])for(let x=135;x<=155;x++)if(x<=138||x>=145)blockStatic.add(key(x,z));
 for(const[x,z]of [[134,10],[145,10],[134,15],[145,15],[135,70],[154,70],[145,59]])blockStatic.add(key(x,z));
 map.lamps.push([130,18],[130,38],[130,64],[143,23],[143,55],[154,72]);map.benches.push([144,24],[136,67],[144,70]);
 for(const[x,z]of [...map.lamps,...map.benches])blockStatic.add(key(x,z));
 for(const[x,z]of [...map.lamps,...map.benches])objs.delete(key(x,z));
}
