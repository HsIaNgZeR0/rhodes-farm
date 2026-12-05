// 中央生活商圈＋宿舍家園；採動森廣場與自訂庭院、星露谷聚落商圈配置。
export const TOWN={hub:[64.5,26.5],arrival:[61.5,28.5],home:[32.5,14.2],mail:[34.6,13.5],board:[58,23],museum:[68,23],festival:[60.5,24.5],yardBoard:[29.5,13.5]};
export const YARD={x0:29,z0:15,x1:40,z1:25};
export const inYard=(x,z)=>x>=YARD.x0&&x<=YARD.x1&&z>=YARD.z0&&z<=YARD.z1;
export const inTown=(x,z)=>x>=44&&x<=78&&z>=10&&z<=37;
export const TOWN_PLANTERS=[[54,24],[72,24],[54,31],[70,30]];
export const TOWN_POLES=[[47,22],[76,22],[47,35],[76,35]];
const stalls={perfumer:[50,19,'s'],gummy:[56,19,'s'],nian:[68,19,'s'],mayer:[73,24,'n'],croissant:[73,30,'n'],eyja:[49,25,'s'],bison:[49,31,'n'],rope:[56,33,'n'],dusk:[65,33,'n'],skadi:[70,33,'n']};
export function configureTown(buildings,spots,merchants,npcs,stations){
 const pos={house:[30,9],craft:[46,13],shop:[56,13],clinic:[68,13]};
 for(const b of buildings){[b.x,b.z]=pos[b.id];b.door=[b.x+b.w/2,b.z+b.d+.1];}
 Object.assign(spots.bin,{x:36,z:12});Object.assign(spots.board,{x:TOWN.board[0],z:TOWN.board[1]});Object.assign(spots.museum,{x:TOWN.museum[0],z:TOWN.museum[1]});
 for(const m of merchants){const [x,z,face]=stalls[m.id];m.m.stall=[x,z];m.m.face=face;m.zone=[x,z+(face==='n'?-1:2),x+2,z+(face==='n'?-1:2)];}
 for(const [i,n]of npcs.filter(n=>!n.m).entries()){
  if(n.id==='kaltsit')n.zone=[68,17,73,18];else if(n.id==='jesica')n.zone=[56,17,61,18];
  else n.zone=i%2?[53,22,58,31]:[66,22,71,31];
 }
 stations.craft.zone=[46,17,50,18];stations.trade.zone=[35,13,38,14];
}
export function applyTownMap(map,T,key,buildings,spots,merchants,legacy){
 const {tiles,objs,blockStatic}=map,moves=[];
 for(const b of legacy.buildings)for(let z=b.z;z<b.z+b.d;z++)for(let x=b.x;x<b.x+b.w;x++)blockStatic.delete(key(x,z));
 for(const p of Object.values(legacy.spots))blockStatic.delete(key(p.x,p.z));
 for(const m of legacy.merchants){const[x,z]=m.m.stall;for(let dz=0;dz<2;dz++)for(let dx=0;dx<3;dx++)blockStatic.delete(key(x+dx,z+dz));}
 const onRoad=(x,z)=>x>=24&&x<=116&&z>=28&&z<=29||x>=26&&x<=100&&z>=40&&z<=41||x>=59&&x<=61&&z>=6&&z<=49||x>=26&&x<=44&&z>=13&&z<=14||x>=42&&x<=43&&z>=13&&z<=29;
 map.decos=map.decos.filter(d=>{let remove=false;for(let dz=0;dz<(d.d||1);dz++)for(let dx=0;dx<(d.w||1);dx++)if(onRoad(d.x+dx,d.z+dz))remove=true;if(remove)for(let dz=0;dz<(d.d||1);dz++)for(let dx=0;dx<(d.w||1);dx++)blockStatic.delete(key(d.x+dx,d.z+dz));return !remove;});
 map.lamps=map.lamps.filter(([x,z])=>!onRoad(x,z));map.benches=map.benches.filter(([x,z])=>!onRoad(x,z));const displaced=[];
 const inside=(x,z)=>inTown(x,z)||(x>=28&&x<=42&&z>=7&&z<=26)||(x>=47&&x<=78&&z>=2&&z<=11);
 // 清除原市集的永久擺設及碰撞，保留原農田與外圍地區。
 for(const k of [...blockStatic]){const[x,z]=k.split(',').map(Number);if(inside(x,z))blockStatic.delete(k);}
 for(const[k,o]of [...objs])if(inside(o.x,o.z)){objs.delete(k);if(o.type==='tree'||o.type==='rock')displaced.push([k,o]);}
 map.decos=map.decos.filter(d=>!inside(d.x,d.z));map.lamps=map.lamps.filter(([x,z])=>!inside(x,z));map.benches=map.benches.filter(([x,z])=>!inside(x,z));
 for(let z=2;z<=37;z++)for(let x=28;x<=78;x++)if(inside(x,z))tiles[z][x]=T.GRASS;
 for(let z=11;z<=36;z++)for(let x=44;x<=78;x++)tiles[z][x]=T.FLOOR;
 const road=(x0,z0,x1,z1)=>{for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
  tiles[z][x]=inTown(x,z)?T.FLOOR:T.PATH;const k=key(x,z),o=objs.get(k);if(o&&(o.type==='tree'||o.type==='rock'))displaced.push([k,o]);objs.delete(k);blockStatic.delete(k);
 }};
 road(24,28,116,29);road(26,40,100,41);road(59,6,61,49);road(26,13,44,14);road(42,13,43,29);
 for(const d of map.decos)for(let dz=0;dz<(d.d||1);dz++)for(let dx=0;dx<(d.w||1);dx++)blockStatic.add(key(d.x+dx,d.z+dz));
 // 家園保留草地，外圍柵欄留北／南／西三個入口。
 for(let z=15;z<=25;z++)for(let x=29;x<=40;x++)tiles[z][x]=T.GRASS;
 for(let x=28;x<=41;x++)for(const z of [14,26])if(!(z===14&&x>=31&&x<=34)&&!(z===26&&x>=34&&x<=36))objs.set(key(x,z),{type:'fence',x,z});
 for(let z=15;z<=25;z++)for(const x of [28,41])if(!(x===28&&z>=19&&z<=20))objs.set(key(x,z),{type:'fence',x,z});
 for(const b of buildings)for(let z=b.z;z<b.z+b.d;z++)for(let x=b.x;x<b.x+b.w;x++)blockStatic.add(key(x,z));
 for(const p of Object.values(spots))blockStatic.add(key(p.x,p.z));
 for(const m of merchants){const[x,z]=m.m.stall;for(let dz=0;dz<2;dz++)for(let dx=0;dx<3;dx++)blockStatic.add(key(x+dx,z+dz));}
 for(let z=25;z<=27;z++)for(let x=63;x<=65;x++)blockStatic.add(key(x,z));
 map.benches.push([54,26],[68,30]);map.lamps.push([45,19],[77,19],[45,34],[77,34],[31,14]);
 for(const[x,z]of [...map.benches,...map.lamps,...TOWN_PLANTERS,...TOWN_POLES]){blockStatic.add(key(x,z));objs.delete(key(x,z));}
 // 因商圈與新道路挪動的天然資源集中到東側礦帶；記錄座標，轉移舊存檔再生時間。
 let cursor=0;const candidates=[];for(let z=16;z<=45;z++)for(let x=80;x<=94;x++)if(z!==28&&z!==29&&z!==40&&z!==41&&Math.hypot(x-86,z-30)>4)candidates.push([x,z]);
 let shuffle=9127;for(let i=candidates.length-1;i>0;i--){shuffle=(Math.imul(shuffle,1664525)+1013904223)>>>0;const j=shuffle%(i+1);[candidates[i],candidates[j]]=[candidates[j],candidates[i]];}
 for(const[old,o]of displaced){let target=null;for(;cursor<candidates.length;cursor++){const[x,z]=candidates[cursor],k=key(x,z);if(!objs.has(k)&&!blockStatic.has(k)&&tiles[z][x]!==T.WATER){target=[x,z];cursor++;break;}}
  if(!target)continue;const[x,z]=target,k=key(x,z);objs.set(k,{...o,x,z,removed:false});if(o.type==='rock')tiles[z][x]=T.SAND;moves.push([old,k]);
 }
 blockStatic.add(key(34,13));blockStatic.add(key(29,12));
 map.townMoves=moves;
}
