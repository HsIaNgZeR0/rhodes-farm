import { ICON_METRICS } from './icon-metrics.js';
// 圖標依不透明內容置中；裝飾標籤留在外層，不會跟著圖片移位。
export function itemIconArt(icon,url){
 const [scale,x,y,crop]=ICON_METRICS[icon]||[.9,0,0];
 return `<span class="icon-art" aria-hidden="true"><img src="${url}" alt="" ${icon.startsWith('svg:')?'data-icon-fit="svg"':''} style="transform:translate(${x}%,${y}%) scale(${scale});${crop?'clip-path:inset('+crop.join('% ')+'%);':''}"></span>`;
}
// 自繪 SVG 只在首次載入時量一次透明邊界；同圖快取，不逐幀讀取像素。
const svgFits=new Map();
if(typeof document!=='undefined')document.addEventListener('load',event=>{
 const img=event.target;if(img?.dataset?.iconFit!=='svg')return;
 let fit=svgFits.get(img.src);
 if(!fit){try{const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,64,64);const data=ctx.getImageData(0,0,64,64).data;let x0=64,y0=64,x1=0,y1=0;
 for(let y=0;y<64;y++)for(let x=0;x<64;x++)if(data[(y*64+x)*4+3]>16){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x+1);y1=Math.max(y1,y+1);}
 if(x1<=x0)return;const scale=Math.min(8,.8*64/Math.max(x1-x0,y1-y0)),dx=-((x0+x1)/2-32)/64*scale*100,dy=-((y0+y1)/2-32)/64*scale*100;fit=`translate(${dx}%,${dy}%) scale(${scale})`;svgFits.set(img.src,fit);
 }catch{return;}}
 img.style.transform=fit;
},true);
