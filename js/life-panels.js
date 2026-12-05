// 星露谷的技能專精、料理與漁具，動森的收納整理，以及兩作的收藏查閱。
import { TYPES, RARITIES } from './item-guide.js';
import { nutritionPanel } from './food-panels.js';

export function guideHtml(G, id, esc) {
  const d = G.itemGuide(id); if (!d) return '';
  return `<span class="tag rarity r${d.rarity}">${esc(d.rarityName)}</span> <span class="muted">${esc(d.type)}</span><p>${esc(d.use)}</p><small class="muted">來源：${d.sources.map(esc).join('；')}</small>`;
}

export function lifePanel(tab, G, ui, icon, esc) {
  const s = G.state;
  if(tab==='nutrition')return nutritionPanel(G,ui,icon,esc);
  const row = (id, body, buttons='') => `<div class="li">${icon(id)}<div class="grow"><b>${esc(G.ITEMS[id].name)}</b>${body}</div>${buttons}</div>`;
  const recipe = id => {
    const r=G.RECIPES.find(r=>r.out===id);
    return r ? `<small class="muted">製作：${r.need.map(([id,n])=>`${esc(G.ITEMS[id].name)} ×${n}`).join(' ＋ ')}${r.lock?`；配方向${esc(G.NPCS.find(n=>n.id===G.UNLOCKS[r.lock][1]).name)}學習`:''}</small>` : '';
  };
  if(tab==='storage') {
    const ids=Object.keys(s.storage).sort((a,b)=>G.ITEMS[a].type.localeCompare(G.ITEMS[b].type)||G.ITEMS[a].name.localeCompare(G.ITEMS[b].name,'zh-Hant'));
    // 動森式收納：口袋與倉庫都是格子，拖曳到另一邊即存取；口袋格之間拖曳可換位置
    const slot=(id,n,attrs,cls='')=>`<button class="slot ${cls}" ${attrs} title="${esc(G.ITEMS[id].name)}">${icon(id)}${n>1?`<i class="n">${n}</i>`:''}</button>`;
    const pocket=s.inv.map((v,i)=>v?slot(v.id,v.n,`data-act="${G.ITEMS[v.id].type==='tool'?'':'store'}" data-id="${v.id}" data-i="${i}" data-sdrag="bag" data-sdrop="bag"`,G.ITEMS[v.id].type==='tool'?'tool':''):`<button class="slot" data-i="${i}" data-sdrop="bag"></button>`).join('');
    const cells=ids.map(id=>slot(id,s.storage[id],`data-act="withdraw" data-id="${id}" data-sdrag="store"`)).join('')+'<span class="slot empty"></span>'.repeat(Math.max(0,s.storageCapacity-ids.length));
    return `<div class="row left"><button data-act="storeall">全部存入</button><button data-act="storematch">同類歸位</button><button data-act="sortbag">整理口袋</button>${s.storageCapacity<180?`<button data-act="expandstorage">擴建＋30 格（${1500+(s.storageCapacity-60)*30} 龍門幣）</button>`:'<span class="tag">已擴建至上限</span>'}</div><p class="muted">把物品拖到另一邊即可存取，口袋格之間拖曳可換位置；點擊存取整疊，Shift＋點擊只存取 1 個。工具留在口袋。製造站會自動使用口袋與倉庫的材料。</p><div class="storage-grids"><section><h3>口袋</h3><div class="grid pocket" data-sdrop="bag">${pocket}</div></section><section><h3>倉庫 <span class="muted">${ids.length}／${s.storageCapacity} 格</span></h3><div class="grid storegrid" data-sdrop="store">${cells}</div></section></div>`;
  }
  if(tab==='skill') return `<p class="muted">每升 2 級獲得 1 專精點；第 2／5／8 級可逐階學習。每項技能選擇一條分支，效果累加；重置花費 500 龍門幣並退回點數。</p><div class="list">${Object.entries(G.SKILLS).map(([key,d])=>{
    const lv=G.skillLv(key),p=s.specializations[key],points=Math.floor(lv/2)-p.rank,hi=G.SKILL_XP[lv],lo=G.SKILL_XP[lv-1]||0,xp=s.skills[key]||0;
    return `<section class="skill-tree"><h3>${esc(d.name)} Lv.${lv} · 可用 ${points} 點</h3><div class="xp"><i style="width:${hi==null?100:Math.max(0,Math.min(100,(xp-lo)/(hi-lo)*100))}%"></i></div><small class="muted">${hi==null?'已滿級':`${xp}／${hi} 經驗`} · ${esc(d.perk)}</small><div class="skill-branches">${G.BRANCHES[key].map(b=>`<div class="skill-branch ${p.branch===b.id?'chosen':''}"><b>${esc(b.name)}</b><small class="muted">${esc(b.text)}</small>${b.effects.map((v,i)=>{const learned=p.branch===b.id&&p.rank>i,can=(!p.branch||p.branch===b.id)&&p.rank===i&&points>0&&lv>=G.SKILL_TIERS[i];return `<button data-act="learnskill" data-skill="${key}" data-branch="${b.id}" ${can?'':'disabled'}>${learned?'✓ ':''}第 ${i+1} 階 · Lv.${G.SKILL_TIERS[i]} · ＋${b.id==='reach'?v+' 格':Math.round(v*100)+'%'}</button>`;}).join('')}</div>`).join('')}</div>${p.rank?`<button data-act="resetskill" data-skill="${key}">重置專精（500 龍門幣）</button>`:''}</section>`;
  }).join('')}</div><p class="muted">每級技能仍增加 2 點理智上限；家具舒適度目前 ${G.comfort()}，總理智上限 ${G.maxSan()}。</p>`;
  if(tab==='dex') {
    const all=G.dexIds(),query=(ui.dexQuery||'').toLocaleLowerCase(),ids=all.filter(id=>{
      const d=G.itemGuide(id);return (!ui.dexType||G.ITEMS[id].type===ui.dexType)&&(!ui.dexRarity||d.rarity===+ui.dexRarity)&&(!ui.dexMode||(ui.dexMode==='seen'?s.seen[id]:!s.seen[id]))&&(!query||[d.name,d.use,...d.sources].join(' ').toLocaleLowerCase().includes(query));
    });
    const select=(key,options)=>`<select data-life-filter="${key}" aria-label="${key==='dexType'?'物品類別':key==='dexMode'?'收集狀態':'稀有度'}">${options.map(([v,n])=>`<option value="${v}" ${String(ui[key]||'')===String(v)?'selected':''}>${esc(n)}</option>`).join('')}</select>`;
    return `<h3>已收集 ${G.dexCount()}／${all.length} 種 · 篩選 ${ids.length} 種</h3><div class="miles">${G.DEX_REWARDS.map(r=>`<span class="${s.dexGot.includes(r.n)?'ok':'muted'}">${r.n} 種：${esc(r.text)}${s.dexGot.includes(r.n)?' ✓':''}</span>`).join('')}</div><div class="dex-filters"><input id="dex-search" aria-label="搜尋物品與來源" value="${esc(ui.dexQuery||'')}" placeholder="搜尋名稱、來源或用途"><button data-act="dexsearch">搜尋</button>${select('dexType',[['','全部類別'],...Object.entries(TYPES)])}${select('dexMode',[['','全部收藏'],['seen','已獲得'],['missing','未獲得']])}${select('dexRarity',[['','全部稀有度'],...RARITIES.map((n,i)=>[i+1,n])])}<button data-act="dexclear">清除篩選</button></div><p class="muted">稀有度為本作的取得難度提示。未收集的物品也能查來源；生物模型只更新目前可見的項目。</p><div class="grid dex">${ids.map(id=>`<button class="slot ${s.seen[id]?'':'unk'} ${ui.dex===id?'sel':''}" data-act="dexinfo" data-id="${id}" title="${esc(G.ITEMS[id].name)}">${icon(id)}</button>`).join('')}</div><div class="detail">${ui.dex?`${icon(ui.dex)}<div><b>${esc(G.ITEMS[ui.dex].name)}</b> <small class="muted">${s.seen[ui.dex]?`第 ${s.seen[ui.dex]} 天首次取得`:'尚未取得'}</small><div>${guideHtml(G,ui.dex,esc)}</div></div>`:'<p class="muted">點選物品查看取得方式、用途與稀有度。</p>'}</div>`;
  }
  if(tab==='gear') {
    const g=s.fishingGear;
    return `<h3>出發前準備</h3><p class="muted">裝備魚餌與一件釣具，物品仍留在口袋。只有朝水域有效拋竿才消耗；未裝備也能釣魚。釣具有 30 次耐久，已使用的釣具須用完才能換裝。</p><div class="li"><div class="grow"><b>魚餌：${g.bait?esc(G.ITEMS[g.bait].name):'無'}</b><small class="muted">口袋剩餘 ${G.count(g.bait)}</small></div><button data-act="ungear" data-kind="bait">卸下魚餌</button></div><div class="li"><div class="grow"><b>釣具：${g.tackle?esc(G.ITEMS[g.tackle].name):'無'}</b><small class="muted">${g.tackle?`剩餘 ${30-g.uses}／30 次`:'尚未裝備'}</small></div><button data-act="ungear" data-kind="tackle" ${g.uses?'disabled':''}>卸下釣具</button></div><div class="list">${Object.keys(G.ITEMS).filter(id=>['bait','tackle'].includes(G.ITEMS[id].type)).map(id=>row(id,`<small class="muted">${esc(G.ITEMS[id].desc)} · 口袋 ${G.count(id)}／倉庫 ${G.storageCount(id)}</small>${recipe(id)}`,`<button data-act="equipgear" data-id="${id}" ${G.count(id)?'':'disabled'}>裝備</button>`)).join('')}</div><button data-act="open" data-n="craft">前往製造站</button>`;
  }
  if(tab==='weekly') {
    const offers=G.weeklyOffers(),w=s.weekly,active=G.activeWeekly(),deadline=(w.week+1)*7;
    return `<h3>第 ${w.week+1} 週大型委託 · 第 ${deadline} 天結束前</h3><p class="muted">每週從三件委託選一件，可分次提交口袋與倉庫物資。交齊自動領獎；換週未完成的已交物資會退回倉庫，超過種類格上限時仍保留退件。</p><div class="list">${(active?[active]:offers).map(o=>`<section class="weekly-card"><h3>${esc(o.name)} ${w.done?'✓ 已完成':''}</h3><p>${esc(o.desc)}</p><small class="muted">報酬 ${o.money} 龍門幣 · ${esc(G.SKILLS[o.xp[0]].name)}經驗＋${o.xp[1]}${o.unlock?` · ${esc(G.ITEMS[o.unlock].name)}配方`:''}</small><div class="needs">${o.need.map(([id,n])=>`<button class="need ${(w.progress[id]||0)>=n?'ok':''}" data-act="weeklygive" data-id="${id}" ${!active||w.done||!G.craftCount(id)||(w.progress[id]||0)>=n?'disabled':''}>${icon(id,'sm')}${esc(G.ITEMS[id].name)} ${w.progress[id]||0}／${n}（可交 ${G.craftCount(id)}）</button>`).join('')}</div>${active?'':`<button data-act="weeklyaccept" data-id="${o.id}">接取本週委託</button>`}</section>`).join('')}</div><p class="muted">累計完成 ${s.weeklyHistory.length} 週委託。每週第 1 天（第 1、8、15…天）更新。</p>`;
  }
  if(tab==='ranch')return `<h3>圈養動物：捕獲 → 入欄 → 餵食／撫摸 → 過夜收取</h3><ol class="tips"><li>製作或向梅爾購買捕獵籠，放在森林、草原、沙灘或礦區，過夜捕獲；籠子為一次性消耗。</li><li>一般獸欄住 2 隻小型動物，大型獸欄住 4 隻，且可收容大型動物。把捕獲物拿在手上對獸欄使用，或開獸欄面板放入。</li><li>每天每欄餵 1 份馴獸口糧，並逐隻撫摸增加好感；過夜依機率產出。產物標記出現後互動領取，背包滿時保留。</li><li>大角跳獸、茂密苔生獸與「鉗鉗生風」需要高級捕獵籠及大型獸欄。大型獸欄也可透過畜牧補給委託取得。</li></ol><h3>設施與口糧製作</h3><div class="list">${['m_trap','m_trap2','m_pen','m_pen2','feed'].map(id=>row(id,recipe(id))).join('')}</div><h3>可圈養的 ${Object.keys(G.ANIMALS).length} 種動物</h3><div class="list">${Object.keys(G.ANIMALS).map(id=>row(id,guideHtml(G,id,esc))).join('')}</div>`;
  return null;
}

export function lifeAction(action, b, e, G, ui) {
  const id=b.dataset.id;
  switch(action){
    case 'store':G.store(id,e.shiftKey?1:Infinity);break;
    case 'withdraw':G.withdraw(id,e.shiftKey?1:Infinity);break;
    case 'storeall':G.storeMany(false);break;
    case 'storematch':G.storeMany(true);break;
    case 'sortbag':G.sortInventory();break;
    case 'expandstorage':G.expandStorage();break;
    case 'learnskill':G.learnSkill(b.dataset.skill,b.dataset.branch);break;
    case 'resetskill':G.resetSkill(b.dataset.skill);break;
    case 'equipgear':G.equipFishing(id);break;
    case 'ungear':G.unequipFishing(b.dataset.kind);break;
    case 'weeklyaccept':G.acceptWeekly(id);break;
    case 'weeklygive':G.deliverWeekly(id);break;
    case 'dexsearch':ui.dexQuery=document.getElementById('dex-search').value.trim();break;
    case 'dexclear':for(const k of ['dexQuery','dexType','dexMode','dexRarity'])ui[k]='';break;
    case 'tolifetab':ui.invTab=b.dataset.t;return 'inv';
    default:return false;
  }
  return true;
}
