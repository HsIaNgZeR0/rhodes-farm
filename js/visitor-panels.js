// 流浪商人面板：不虛構角色台詞；商品用途沿用已查證的道具資料。
export function visitorPanel(G,who,icon,esc){
 const v=G.VISITORS.find(v=>v.id===who);if(!v)return '<p>找不到這個攤位。</p>';
 const open=G.visitorOpen(v),near=G.visitorNear(v),p=G.visitorSite(v);
 const list=G.visitorStock(v).map(e=>{
  const it=G.ITEMS[e.id],left=e.limit-e.bought,owned=['relic','permit'].includes(it.type)&&G.state.relics.includes(e.id),price=G.visitorPrice(e),can=open&&near&&!owned&&left>0&&G.state.money>=price&&G.canReceive(e.id,1);
  return `<div class="li">${icon(e.id)}<div class="grow"><b>${esc(it.name)}</b><p class="muted">${esc(it.desc||'可從背包的物品說明查看用途。')}</p><small>本次剩餘 ${left}／${e.limit} · ${price} 龍門幣${price!==e.price?'（貴客憑證折扣）':''}</small></div><button data-act="visitorbuy" data-who="${v.id}" data-id="${e.id}" ${can?'':'disabled'}>${owned?'已擁有':!left?'售罄':!open?'尚未營業':!near?'請到攤位旁':G.state.money<price?'金錢不足':!G.canReceive(e.id,1)?'背包已滿':'購買 1 件'}</button></div>`;
 }).join('');
 return `<p class="desc">${esc(v.about)}</p><div class="row left"><b>${esc(G.visitorStatus(v))}</b><span>${esc(v.place)}（${p.x|0}, ${p.z|0}）</span><span>${G.visitorTime(v)}</span><b>${G.state.money} 龍門幣</b></div><p class="muted">每週分兩段不定期來訪，每次只停留一天；本次商品、售價與庫存固定，過夜遇見下一次來訪才換貨。不是每天補貨。遺物與分佈圖購買後自動生效，可在背包查看。</p>${!open?`<p class="say">${G.visitorToday(v)?'今天會在標示時段營業。':'告示牌仍在，今天沒有來訪；可從地圖查看當日其他攤位。'}</p>`:''}<div class="list">${list||'<p class="muted">沒有當日商品，來訪時才會擺出貨物。</p>'}</div><button data-act="open" data-n="map">查看其他流動攤位</button>`;
}
export function visitorLegend(G,esc){
 return `<b class="leghead">流動攤位 · 每日過夜更新</b>${G.VISITORS.map(v=>`<button class="${G.visitorOpen(v)?'ok':''}" data-act="visitoropen" data-who="${v.id}">${esc(v.name)}<small>${esc(v.place)} · ${esc(G.visitorStatus(v))}${G.visitorToday(v)?' · '+G.visitorTime(v):''}</small></button>`).join('')}`;
}
