// 有界 A*：只在目標變更或路徑被擋時重算，不每幀掃描整張地圖。
export function findOutingPath(start,goal,passable,{budget=1800,width=160,height=96,cost=()=>1}={}){
 const sx=Math.floor(start[0]),sz=Math.floor(start[1]),gx=Math.floor(goal[0]),gz=Math.floor(goal[1]),key=(x,z)=>z*width+x,heap=[],best=new Map();let count=0;
 const push=n=>{heap.push(n);let i=heap.length-1;while(i){const p=(i-1)>>1;if(heap[p].f<=n.f)break;heap[i]=heap[p];i=p;}heap[i]=n;};
 const pop=()=>{const first=heap[0],last=heap.pop();if(heap.length){let i=0;while(i*2+1<heap.length){let c=i*2+1;if(c+1<heap.length&&heap[c+1].f<heap[c].f)c++;if(heap[c].f>=last.f)break;heap[i]=heap[c];i=c;}heap[i]=last;}return first;};
 if(!passable(gx,gz))return null;push({x:sx,z:sz,g:0,f:Math.abs(sx-gx)+Math.abs(sz-gz),parent:null});best.set(key(sx,sz),0);
 while(heap.length&&count++<budget){const n=pop();if(n.g!==best.get(key(n.x,n.z)))continue;if(n.x===gx&&n.z===gz){const out=[];for(let p=n;p.parent;p=p.parent)out.push([p.x+.5,p.z+.5]);return out.reverse();}for(const[dx,dz]of [[1,0],[-1,0],[0,1],[0,-1]]){const x=n.x+dx,z=n.z+dz;if(x<0||z<0||x>=width||z>=height||!passable(x,z))continue;const g=n.g+cost(x,z),k=key(x,z);if(best.has(k)&&best.get(k)<=g)continue;best.set(k,g);push({x,z,g,f:g+Math.abs(x-gx)+Math.abs(z-gz),parent:n});}}
 return null;
}
