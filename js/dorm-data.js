// 宿舍擴建參考動森房屋增建、星露谷房屋升級；樓層價格與羅德島布局為本作設計。
export const DORM={x:200,z:10,w:24,d:20,maxFloors:5,spawn:[212.5,27.5],outside:[32.5,14.2]};
export const DORM_UPGRADES=[
 {floor:3,money:12000,need:[['wood',160],['rock',100],['iron',20]]},
 {floor:4,money:28000,need:[['wood',280],['rock',180],['iron',40]]},
 {floor:5,money:55000,need:[['wood',450],['rock',280],['iron',80],['ori2',15]]}
];
export const DORM_POINTS={exit:[212.5,29],up:[221.5,13.5],down:[218.5,13.5],desk:[202.5,13.5],bed:[204.5,16.5],storage:[202.5,19.5]};
export const dormInside=(x,z)=>x>=201&&x<=222&&z>=11&&z<=28;
// 入口、樓梯、管理台及其通行走廊不可擺家具，避免家具堵死房間。
// 只保留入口走道不可擺；管理台、倉庫、樓梯改成畫面右側「宿舍」按鈕，室內全是空地
export const dormReserved=(x,z)=>x>=211&&x<=214&&z>=27;
export const dormFixed=()=>false;
export function dormFootprint(id,x,z,items){const width=items[id]?.model?.size||1,n=width>1?3:1,r=(n-1)/2,out=[];for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++)out.push([x+dx,z+dz]);return out;}
