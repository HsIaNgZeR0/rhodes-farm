// 家具型錄（雜貨店分頁）：依官方宿舍主題一套一套陳列
export function furniCatalogHtml(G, ui, { buyEntry, storeHtml, esc }) {
  const sets = G.FURNI_SETS, cur = sets.find(s => s.id === ui.fxset) || sets[0];
  ui.fxset = cur.id;
  const ids = G.FURNI_IDS.filter(id => G.ITEMS[id].furni.set === cur.id);
  const own = id => G.count(id) + Object.values(G.state.placed).filter(v => v === id).length;
  const have = ids.filter(id => own(id) > 0).length;
  const nav = `<nav class="scats fxsets">${sets.map(s => `<button class="${s.id === cur.id ? 'on' : ''}" data-act="fxset" data-id="${s.id}">${esc(s.name)}</button>`).join('')}</nav>`;
  return nav + `<p class="muted">「${esc(cur.name)}」${esc(cur.desc)}　已收集 ${have}／${ids.length} 件。椅子、床可以休息，桌子能擺料理，烤箱類可以製作料理。</p>`
    + storeHtml('fx', ids.map(id => buyEntry('fx', id, G.priceOf(id), 'buy')), { only: '買得起' });
}
