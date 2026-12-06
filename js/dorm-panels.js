// 宿舍面板（畫面右側「宿舍」按鈕，只在宿舍內可用）：換樓層、倉庫、擴建（動森房屋增建）
export function dormPanel(G, { icon, esc, needHtml, gold }) {
  const s = G.state, d = s.dorm, max = G.DORM.maxFloors, up = G.DORM_UPGRADES.find(u => u.floor === d.floors + 1);
  const floors = Array.from({ length: max }, (_, i) => {
    const open = i < d.floors, n = i === d.cur ? Object.entries(s.placed).filter(([k]) => { const [x, z] = k.split(',').map(Number); return x >= 200; }).length : Object.keys(d.store[i]?.placed || {}).length;
    return `<div class="li"><div class="grow"><b>${i + 1} 樓</b>${i === d.cur ? ' <span class="muted">（你在這層）</span>' : ''}<div class="muted">${open ? `擺了 ${n} 件家具` : '尚未擴建'}</div></div>${open && i !== d.cur ? `<button data-act="dormgo" data-i="${i}">前往</button>` : ''}</div>`;
  }).join('');
  const ok = up && s.money >= up.money && up.need.every(([id, n]) => G.countAny(id) >= n);
  return `<p>羅德島宿舍目前有 <b>${d.floors}</b> 層（最多 ${max} 層）。每層都能自由擺家具，所有樓層的家具都會計入舒適度（目前 ${G.comfort()}）。</p><div class="row"><button data-act="open" data-n="storage">倉庫</button><button data-act="open" data-n="home">家園布景</button><button data-act="dormleave">走出宿舍</button></div>
    <div class="list">${floors}</div>
    ${up ? `<p class="dlabel">擴建到 ${up.floor} 樓</p><div class="needs">${needHtml(up.need)}</div><div class="dprice"><span>費用</span>${gold(up.money)}</div><button class="primary wide" data-act="dormup" ${ok ? '' : 'disabled'}>${ok ? '擴建' : '龍門幣或材料不足'}</button>` : '<p class="muted">已擴建到最高層。</p>'}<button class="wide" data-act="open" data-n="home">家園布景管理（地坪樣式）</button>`;
}
