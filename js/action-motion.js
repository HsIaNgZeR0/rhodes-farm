// 本作自製骨架疊加動作；沿用原版角色貼圖，不把基建點擊反應當成農務動作。
export function poseAction(slot) {
  const m=slot.motion;if(!m)return;
  const p=m.loop?(m.time%1):Math.min(1,m.time/m.duration),wave=Math.sin(p*Math.PI), swing=Math.sin(p*Math.PI*2);
  const rotate=(name,v)=>{const b=slot.sk.findBone(name);if(b)b.rotation+=v;};
  const heavy=['axe','pick','hoe','net','cast'].includes(m.kind);
  rotate('F_Chest',heavy?-wave*(m.kind==='hoe'?20:m.kind==='net'?7:12):wave*4);
  rotate('F_R_Arm',heavy?(m.kind==='net'?65:m.kind==='pick'?55:45)*swing:m.kind==='eat'?-65*wave:m.kind==='can'?-35: m.kind.startsWith('fish')?-42:-wave*24);
  rotate('F_R_Forearm',heavy?-25*wave:m.kind==='can'?-20:-wave*12);
  rotate('F_L_Arm',heavy?15*wave:-wave*8);
  rotate('F_Head',heavy?wave*5:-wave*3);
}

export function drawAction(r,slot,cell) {
  const m=slot.motion;if(!m||!['axe','pick','hoe','can','net','cast','fishwait','fishreel'].includes(m.kind))return;
  const hand=slot.sk.findBone('F_R_Hand');if(!hand)return;
  const scale=cell/256, face=slot.face, p=m.loop?(m.time%1):Math.min(1,m.time/m.duration);
  const angle=(m.kind==='can'?-.35:m.kind.startsWith('fish')?.9:(m.kind==='net'?.8:m.kind==='hoe'?1.1:1.7)-Math.sin(p*Math.PI)*(m.kind==='net'?1.7:2.2)),len=62*scale;
  const x=hand.worldX,y=hand.worldY,dx=Math.cos(angle)*face,dy=Math.sin(angle),ex=x+dx*len,ey=y+dy*len;
  const color=(red,green,blue)=>new spine.Color(red,green,blue,1),wood=color(.53,.33,.17),metal=color(.75,.83,.87),cyan=color(.15,.69,.76);
  if(m.kind==='can'){r.rect(true,x-8*scale,y-6*scale,25*scale,22*scale,cyan);r.rectLine(true,x+12*scale,y+2*scale,x+34*scale,y-8*scale,5*scale,cyan);return;}
  r.rectLine(true,x,y,ex,ey,4*scale,wood);
  if(m.kind==='net'){r.circle(false,ex,ey,17*scale,metal,16);return;}
  if(['cast','fishwait','fishreel'].includes(m.kind)){r.line(ex,ey,ex+18*scale*face,ey-35*scale,metal);return;}
  r.rectLine(true,ex-dy*12*scale,ey+dx*12*scale,ex+dy*12*scale,ey-dx*12*scale,(m.kind==='axe'?13:5)*scale,metal);
}
