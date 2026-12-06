import * as THREE from '../vendor/three.module.min.js';
// 宿舍只渲染室內場景；保留同一套家具／桌上料理資料，不複製或搬動玩家物品。
export function installRoomRenderer(G,{scene,hemi,sun,cursor,hints,placedMeshes}){
 const room=new THREE.Scene();room.background=new THREE.Color(0x30444d);G.renderScene=scene;let inside=false;
 const move=(obj,to)=>{if(obj&&obj.parent!==to)to.add(obj);};
 G.resetRoomRenderer=()=>{move(hemi,scene);move(sun,scene);move(sun.target,scene);move(G.player?.chibi?.group,scene);move(cursor,scene);move(hints.group,scene);inside=false;G.renderScene=scene;};
 G.syncRoomRenderer=()=>{
  const active=!!G.inDorm?.();if(!active){if(inside)G.resetRoomRenderer();return;}
  inside=true;G.renderScene=room;move(hemi,room);move(sun,room);move(sun.target,room);move(G.player.chibi.group,room);move(cursor,room);move(hints.group,room);move(G.dormRoot,room);
  for(const[k,m]of placedMeshes){const[x,z]=k.split(',').map(Number);move(m,x>=200&&x<224&&z>=10&&z<30?room:scene);}
  G.syncFurnitureRenderer?.(room);
 };
 G.roomScene=room;
}
