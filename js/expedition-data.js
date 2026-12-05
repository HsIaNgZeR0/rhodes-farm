// 地區與巡訪玩法：參考星露谷季節採集、礦場，以及動森每日海岸採集。
export const EXPEDITIONS=[
 {id:'grove',name:'季節採集林',x:106.5,z:19.5,color:0x83be6b,desc:'每日可採集三處當季野果，各處一天一次；只提供少量補充，果樹仍能穩定產果。',nodes:[[103.5,16.5],[109.5,22.5],[113.5,15.5]]},
 {id:'quarry',name:'露天採石場',x:116.5,z:39.5,color:0xe0ad62,desc:'用十字鎬開採新增的礦點，礦點三天後恢復。進階礦脈仍需對應分佈圖；到站可登錄本週巡訪。',nodes:[]},
 {id:'tide',name:'潮間帶小島',x:112.5,z:66.5,color:0x65c5d3,desc:'沿棧橋抵達小島。06:00～10:00、18:00～22:00 退潮時，可以採集三處潮池資源，各處一天一次；棧橋不受潮汐影響。',nodes:[[105.5,64.5],[116.5,63.5],[114.5,70.5]]}
];
// 場景外觀與碰撞共用同一份佔地，避免穿過設備或生成礦點於建築內。
export const EXPEDITION_SCENERY=[
 {kind:'grove_hut',x:105,z:12,w:4,d:3,collideD:4}, {kind:'gatepost',x:98,z:11,w:1,d:1}, {kind:'gatepost',x:101,z:11,w:1,d:1}, {kind:'logs',x:115,z:25,w:3,d:1},
 {kind:'crane',x:119,z:32,w:4,d:3}, {kind:'container',x:112,z:31,w:4,d:2}, {kind:'crusher',x:104,z:42,w:3,d:3}, {kind:'cliff',x:102,z:31,w:2,d:3}, {kind:'cliff',x:123,z:35,w:2,d:3}, {kind:'cliff',x:112,z:45,w:3,d:2},
 {kind:'coast_hut',x:117,z:67,w:3,d:2}, {kind:'weather',x:103,z:69,w:2,d:2},
 {kind:'wetrocks',x:100,z:61,w:2,d:2}, {kind:'wetrocks',x:119,z:60,w:2,d:2}, {kind:'driftwood',x:101,z:67,w:2,d:1}
];
export const EXPANSION_W=128,EXPANSION_H=80;
// 舊地圖完全生成後才添加新區，保留原本亂數序列與舊存檔座標。
export function expandExploration(map,T,key,rng){
 const {tiles,objs}=map,R=rng(610207);
 for(let z=0;z<80;z++)for(let x=0;x<128;x++)if(x>=96||z>=64)tiles[z][x]=z>=53?T.WATER:z>=46?T.SAND:T.GRASS;
 for(let z=58;z<=73;z++)for(let x=98;x<=122;x++)if(((x-110)/13)**2+((z-65.5)/9)**2<1)tiles[z][x]=T.SAND;
 const path=(x0,z0,x1,z1)=>{for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){tiles[z][x]=T.PATH;objs.delete(key(x,z));}};
 path(94,6,125,7);path(99,7,100,46);path(100,18,115,19);path(100,38,123,39);path(108,40,110,66);
 for(let z=31;z<=45;z++)for(let x=103;x<=123;x++)if(tiles[z][x]!==T.PATH)tiles[z][x]=T.SAND;
 for(const a of EXPEDITION_SCENERY)for(let z=a.z;z<a.z+(a.collideD||a.d);z++)for(let x=a.x;x<a.x+a.w;x++)map.blockStatic.add(key(x,z));
 const protectedTile=(x,z)=>tiles[z][x]===T.PATH||EXPEDITION_SCENERY.some(a=>x>=a.x-1&&x<a.x+a.w+1&&z>=a.z-1&&z<a.z+(a.collideD||a.d)+1)||EXPEDITIONS.some(a=>Math.hypot(a.x-x-.5,a.z-z-.5)<2.5||a.nodes.some(([nx,nz])=>Math.hypot(nx-x-.5,nz-z-.5)<2));
 for(let i=0;i<90;i++){const x=98+Math.floor(R()*27),z=3+Math.floor(R()*25);if(protectedTile(x,z)||objs.has(key(x,z)))continue;objs.set(key(x,z),{type:'tree',x,z,pine:i%3===0,s:.85+R()*.3,rot:R()*6.28,fixed:false});}
 for(let i=0,n=0;i<160&&n<20;i++){const x=103+Math.floor(R()*21),z=32+Math.floor(R()*13);if(protectedTile(x,z)||objs.has(key(x,z)))continue;const kinds=['big','ori','iron','mn','ketone','deep'];objs.set(key(x,z),{type:'rock',kind:kinds[n%kinds.length],x,z,rot:R()*6.28});n++;}
 for(let z=0;z<46;z++)objs.set(key(127,z),{type:'tree',x:127,z,fixed:true,s:1,pine:true,rot:0});
 for(let x=96;x<127;x++)for(let z=0;z<2;z++)objs.set(key(x,z),{type:'tree',x,z,fixed:true,s:1,rot:0});
 map.lamps.push([98,10],[98,28],[107,46]);
}
