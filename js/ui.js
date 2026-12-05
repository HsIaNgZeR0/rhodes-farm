// 介面：HUD、快捷列、各種面板（背包、商店、製造、出貨、委託、對話、日結）、觸控操作。
let G;
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const SVG = {
  hoe: '<svg viewBox="0 0 48 48"><path d="M12 40 L34 12" stroke="#a0734a" stroke-width="5" stroke-linecap="round"/><path d="M28 8 L42 12 L38 20 L30 15 Z" fill="#c9d1d8" stroke="#555c66" stroke-width="2"/></svg>',
  can: '<svg viewBox="0 0 48 48"><rect x="12" y="18" width="20" height="20" rx="3" fill="#2ec4d6" stroke="#1a6c78" stroke-width="2"/><path d="M32 24 L42 16 L44 19 L34 30" fill="#2ec4d6" stroke="#1a6c78" stroke-width="2"/><path d="M14 18 Q22 6 30 18" fill="none" stroke="#1a6c78" stroke-width="3"/><circle cx="43" cy="16" r="2.5" fill="#9fe3ee"/></svg>',
  axe: '<svg viewBox="0 0 48 48"><path d="M14 42 L32 10" stroke="#a0734a" stroke-width="5" stroke-linecap="round"/><path d="M26 8 Q40 6 42 20 L30 18 Z" fill="#c9d1d8" stroke="#555c66" stroke-width="2"/></svg>',
  pick: '<svg viewBox="0 0 48 48"><path d="M16 42 L30 14" stroke="#a0734a" stroke-width="5" stroke-linecap="round"/><path d="M10 14 Q28 2 44 18 Q30 10 10 14 Z" fill="#c9d1d8" stroke="#555c66" stroke-width="2"/></svg>',
  rod: '<svg viewBox="0 0 48 48"><path d="M8 42 L38 6" stroke="#3b3f47" stroke-width="3.5" stroke-linecap="round"/><path d="M8 42 L15 34" stroke="#a0734a" stroke-width="5" stroke-linecap="round"/><circle cx="16" cy="33" r="3.5" fill="#c9d1d8" stroke="#555c66" stroke-width="1.5"/><path d="M38 6 Q44 22 40 36" fill="none" stroke="#e8e8e8" stroke-width="1.2"/><circle cx="40" cy="37" r="2.6" fill="#e0474c"/></svg>',
};
function icon(id, cls = '') {
  const it = G.ITEMS[id];
  if (!it) return '';
  if (it.type === 'tool') return `<span class="ic ${cls}">${SVG[id]}</span>`;
  return `<span class="ic ${cls}"><img src="${G.ICON(it.icon)}" alt="">${it.type === 'seed' ? '<b class="seed">種</b>' : ''}</span>`;
}
const gold = n => `<span class="lmd"><img src="assets/item/GOLD.png" alt="">${n.toLocaleString()}</span>`;
const S = () => G.state;

let openName = null, openArg = null;
export const UI = {
  init(g) {
    G = g;
    buildTitle();
    setupTouch();
    $('#modal').addEventListener('click', onModalClick);
    $('#hotbar').addEventListener('click', e => { const b = e.target.closest('[data-slot]'); if (!b) return; S().sel = +b.dataset.slot; UI.hotbar(); });
    $('#btn-menu').addEventListener('click', () => !G.paused && !UI.isOpen() && UI.open('menu'));
    $('#btn-bag').addEventListener('click', () => !G.paused && !UI.isOpen() && UI.open('inv'));
  },
  isOpen: n => n ? openName === n : !!openName,
  current: () => openName,
  loading(v) { $('#loading').hidden = !v; },
  prompt(t) { const p = $('#prompt'); p.textContent = t ? (matchMedia('(pointer: coarse)').matches ? t : '［E］' + t) : ''; p.hidden = !t; },
  toast(ic, text) {
    const el = document.createElement('div'); el.className = 'toast';
    el.innerHTML = (ic ? `<img src="${G.ICON(ic)}" alt="">` : '') + `<span>${esc(text)}</span>`;
    $('#toasts').prepend(el);
    setTimeout(() => el.classList.add('out'), 2200); setTimeout(() => el.remove(), 2600);
    while ($('#toasts').children.length > 5) $('#toasts').lastChild.remove();
  },
  hud(force) {
    const s = S(); if (!s) return;
    const t = Math.floor(s.time), hh = Math.floor(t / 60) % 24, mm = Math.floor(t % 60 / 10) * 10;
    const sig = `${s.day}|${hh}|${mm}|${s.money}|${Math.round(s.sanity)}|${G.maxSan()}|${s.weather}`;
    if (!force && sig === UI._sig) return; UI._sig = sig;
    const wk = G.WEEK?.[(s.day - 1) % 7] || ['週一', '週二', '週三', '週四', '週五', '週六', '週日'][(s.day - 1) % 7];
    $('#hud-day').textContent = `第 ${s.day} 天 · ${wk} · ${s.weather === 'rain' ? '雨' : '晴'}`;
    $('#hud-time').textContent = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
    $('#hud-time').classList.toggle('late', t >= 1440);
    $('#hud-money').innerHTML = gold(s.money);
    const mx = G.maxSan(), pct = Math.max(0, s.sanity / mx * 100);
    $('#san-fill').style.width = pct + '%';
    $('#san-fill').classList.toggle('low', pct < 25);
    $('#san-text').textContent = `${Math.round(s.sanity)}/${mx}`;
  },
  // 釣魚小遊戲：f＝null 時隱藏
  fishGame(f) {
    let el = $('#fishgame');
    if (!f) { if (el) el.hidden = true; return; }
    if (!el) {
      el = document.createElement('div'); el.id = 'fishgame';
      el.innerHTML = `<div class="fg-box"><div class="track"><i class="bar"></i><img class="fish" alt=""></div><div class="prog"><i></i></div></div><p class="fg-tip"></p>`;
      document.body.appendChild(el);
      const on = e => { e.preventDefault(); G.hold = true; }, off = () => { G.hold = false; };
      el.addEventListener('pointerdown', on); el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('pointerleave', off);
      el.addEventListener('contextmenu', e => e.preventDefault());
    }
    el.hidden = false;
    if (el._fish !== f.fish.id) { el._fish = f.fish.id; el.querySelector('.fish').src = G.ICON(G.ITEMS[f.fish.id].icon); el.querySelector('.fg-tip').textContent = (document.body.classList.contains('touch') ? '按住「使用」或此處' : '按住 空白鍵／滑鼠') + '讓綠框上升，罩住魚！'; }
    const bar = el.querySelector('.bar');
    bar.style.height = f.size * 100 + '%'; bar.style.bottom = (f.bar - f.size / 2) * 100 + '%';
    bar.classList.toggle('in', !!f.inside);
    el.querySelector('.fish').style.bottom = `calc(${f.pos * 100}% - ${f.pos * 28}px)`;
    const p = el.querySelector('.prog i'); p.style.height = Math.max(0, Math.min(1, f.prog)) * 100 + '%';
    p.classList.toggle('low', f.prog < .25);
  },
  hotbar() {
    const s = S(); if (!s) return;
    $('#hotbar').innerHTML = s.inv.slice(0, 10).map((sl, i) => `<button class="slot ${i === s.sel ? 'sel' : ''}" data-slot="${i}" aria-label="${sl ? esc(G.ITEMS[sl.id].name) : '空'}"><i class="key">${(i + 1) % 10}</i>${sl ? icon(sl.id) : ''}${sl && sl.n > 1 ? `<i class="n">${sl.n}</i>` : ''}${sl?.id === 'can' ? `<i class="water" style="width:${s.water / (s.tools.can ? 40 : 20) * 100}%"></i>` : ''}</button>`).join('');
    const sl = s.inv[s.sel];
    $('#sel-name').textContent = sl ? G.ITEMS[sl.id].name + (s.tools[sl.id] ? '＋' : '') : '';
    if (openName === 'inv') render();
  },
  open(name, arg) {
    if (name === 'house') name = 'sleep';
    G.joyReset?.();
    openName = name; openArg = arg; ui.giftMode = false; ui.assignMsg = ''; ui.swap = null; ui.tab = ui.tab || 'buy';
    if (name === 'talk') ui.talk = G.talkLine(arg);
    render(); $('#modal').hidden = false;
  },
  close() {
    if (openName === 'talk') G.endTalk();
    const was = openName; openName = null; $('#modal').hidden = true; $('#modal').innerHTML = '';
    if (was === 'summary') UI.hud(true);
  },
};
const ui = { tab: 'buy' };

function panel(title, body, cls = '') {
  return `<div class="panel ${cls}"><header><h2>${title}</h2><button class="x" data-act="close" aria-label="關閉">✕</button></header><div class="body">${body}</div></div>`;
}
function invGrid(filter, act) {
  return `<div class="grid">${S().inv.map((sl, i) => {
    const ok = sl && (!filter || filter(sl));
    return `<button class="slot ${ok ? '' : 'dim'} ${ui.swap === i ? 'sel' : ''}" data-act="${act}" data-i="${i}" ${sl ? `title="${esc(G.ITEMS[sl.id].name)}"` : ''}>${sl ? icon(sl.id) : ''}${sl && sl.n > 1 ? `<i class="n">${sl.n}</i>` : ''}</button>`;
  }).join('')}</div>`;
}
const needHtml = need => need.map(([id, n]) => `<span class="need ${G.count(id) >= n ? 'ok' : 'no'}">${icon(id, 'sm')}${esc(G.ITEMS[id].name)} ${G.count(id)}/${n}</span>`).join('');

const av = id => { const n = G.NPCS.find(x => x.id === id); return `<img class="av" src="assets/avatar/${n.char}.png" alt="" title="${esc(n.name)}">`; };
function assignHtml(id) {
  const s = S();
  const stations = Object.entries(G.STATIONS).map(([k, st]) => {
    const who = Object.keys(s.assign).filter(n => s.assign[n] === k);
    const mine = id && s.assign[id] === k;
    const btn = id ? (mine ? '<span class="tag">派駐中</span>' : `<button data-act="assign" data-id="${id}" data-st="${k}" ${who.length >= 2 ? 'disabled' : ''}>派駐</button>`) : '';
    return `<div class="li"><div class="grow"><b>${esc(st.name)}</b> <span class="muted">${who.length}/2</span><small class="muted">${esc(st.desc)}</small><div class="who">${who.map(n => `<span>${av(n)}${id ? '' : `<button class="mini" data-act="assign" data-id="${n}" data-st="" title="解除派駐">✕</button>`}</span>`).join('') || '<span class="muted">（空）</span>'}</div></div>${btn}</div>`;
  }).join('');
  if (!id) return `<p class="muted">和信賴 ${G.ASSIGN_MIN_TRUST}% 以上的幹員交談，選擇「派駐」即可安排到基建設施；每個設施最多 2 人，派駐中的幹員每天信賴 +1%。</p>${ui.assignMsg ? `<p class="say">${esc(ui.assignMsg)}</p>` : ''}<div class="list">${stations}</div>`;
  const tr = s.npc[id].trust;
  return `${tr < G.ASSIGN_MIN_TRUST ? `<p class="say">信賴達到 ${G.ASSIGN_MIN_TRUST}% 才能派駐（目前 ${tr}%）。</p>` : ''}${ui.assignMsg ? `<p class="say">${esc(ui.assignMsg)}</p>` : ''}<div class="list">${stations}</div>
    <div class="row">${s.assign[id] ? `<button data-act="assign" data-id="${id}" data-st="">解除派駐</button>` : ''}<button data-act="backtalk">返回對話</button></div>`;
}

function render() {
  const s = S(), m = $('#modal');
  let h = '';
  switch (openName) {
    case 'intro':
      h = panel('抵達試驗田', `<p class="story">「${esc(G.playerName())}，這片位於本艦停泊點旁的荒地，從今天起就交給你了。」<br><br>博士留下一張字條和一些工具。羅德島需要穩定的補給，而大家也需要一個能喘口氣的地方——<br>翻土、播種、澆水，和幹員們聊聊天，慢慢把這裡經營成大家的家吧。</p>
        <ul class="tips"><li><b>移動</b>：WASD／方向鍵（手機橫放，按住螢幕左半邊拖曳）</li><li><b>使用工具</b>：空白鍵或滑鼠左鍵（對準前方一格）</li><li><b>互動／交談／收成</b>：E 或滑鼠右鍵</li><li><b>轉動視角</b>：滑鼠拖曳（手機在螢幕右半邊滑動）；<b>縮放</b>：滾輪（手機雙指）；Z／C 轉 45°、X 回到預設視角</li><li><b>切換道具</b>：數字鍵 1～0、Q 或 Shift＋滾輪；背包 I；說明 H</li><li>到池塘或噴泉旁使用澆水壺可裝水；作物要<b>每天澆水</b>才會長大</li><li>把收成放進宿舍旁的<b>貿易站出貨箱</b>，隔天早上結算龍門幣</li><li>拿<b>釣竿</b>面向池塘使用可以釣魚；在背包（I）查看<b>技能、圖鑑、基建派駐</b></li></ul>
        <button class="primary wide" data-act="close">開始工作！</button>`, 'narrow');
      break;
    case 'help':
      h = panel('操作說明', `<ul class="tips"><li><b>移動</b>：WASD／方向鍵；手機橫放，按住螢幕<b>左半邊</b>任意位置拖曳（浮動搖桿）</li><li><b>手機按鈕</b>：右下「使用」＝使用工具、「互動」＝交談／收成；右上「全螢幕」可切換全螢幕</li><li><b>使用工具</b>：空白鍵／J／滑鼠左鍵。滑鼠指向身邊的格子可以直接指定目標</li><li><b>互動</b>：E／K／滑鼠右鍵——交談、開門、收成、出貨</li><li><b>轉動視角</b>：按住滑鼠拖曳（左右轉、上下調俯角）；手機在螢幕<b>右半邊</b>滑動</li><li><b>鏡頭遠近</b>：滾輪或 －／＝；手機雙指縮放</li><li><b>Z／C</b>：視角左右轉 45°；<b>X</b>：回到預設視角。移動方向會跟著鏡頭</li><li><b>快捷列</b>：數字鍵 1～0、Q 或 Shift＋滾輪切換</li><li><b>背包</b>：I／Tab；<b>選單</b>：Esc</li></ul>
        <h3>農務</h3><ul class="tips"><li>鋤頭翻土 → 選種子對耕地使用 → 每天澆水 → 成熟後按互動收成</li><li>雨天會自動澆水；自動灌溉裝置每天早上澆上下左右 4 格</li><li>沒種東西又乾著的耕地，過夜可能變回草地</li></ul>
        <h3>理智</h3><ul class="tips"><li>使用工具會消耗理智，吃料理可以回復；理智耗盡時無法使用工具</li><li>凌晨 2:00 前一定要回宿舍睡覺，否則會昏倒並被扣醫療費</li><li>醫療部可以付 100 龍門幣回復 50 理智（每天一次）</li></ul>
        <h3>幹員</h3><ul class="tips"><li>每天交談一次 +3% 信賴；送喜歡的禮物信賴大增</li><li>信賴達 50%／100%／150%／200% 會收到回禮</li><li>委託板上的委託可以直接找本人交付</li><li>信賴 ${G.ASSIGN_MIN_TRUST}% 以上可以<b>派駐</b>到農場（自動澆水）、製造站（每天產出材料）、貿易站（出貨加價）</li></ul>
        <h3>釣魚</h3><ul class="tips"><li>拿釣竿面向池塘使用 → 浮標劇烈晃動時按「使用」→ <b>按住</b>讓綠框上升、放開下降，罩住魚直到進度條滿</li><li>有些魚只在夜晚或雨天比較常出現，技能等級高才釣得到稀有魚</li></ul>
        <h3>家具與休息</h3><ul class="tips"><li>雜貨店「家具」分頁可以買家具，擺在任何空地；舒適度越高，理智上限越高</li><li>坐在廣場或自己擺的長椅上，理智會慢慢回復；戶外烤爐可以直接製作料理</li></ul>
        <h3>技能與圖鑑</h3><ul class="tips"><li>農耕、採礦、採集、釣魚各有等級，升級會提高產量並讓理智上限 +2</li><li>取得新物品會登錄圖鑑，收集達 ${G.DEX_REWARDS.map(r => r.n).join('／')} 種有獎勵</li></ul>`, 'narrow');
      break;
    case 'menu':
      h = panel('選單', `<div class="menu"><button class="primary" data-act="close">繼續遊戲</button><button data-act="open" data-n="help">操作說明</button><button data-act="save">立即存檔</button><button class="danger" data-act="reset">刪除存檔並重新開始</button></div>
        <p class="note">遊戲會在每晚睡覺時與每 30 秒自動存檔（存在這台裝置的瀏覽器內）。<br>美術素材 © Hypergryph／鷹角網絡，取自 PRTS 與 ArknightsGameResource，本作為非營利同人作品。</p>`, 'narrow');
      break;
    case 'inv': {
      const tab = ui.invTab || 'bag';
      const tabs = `<nav class="tabs">${[['bag', '背包'], ['skill', '技能'], ['dex', '圖鑑'], ['base', '基建派駐']].map(([k, n]) => `<button class="${tab === k ? 'on' : ''}" data-act="invtab" data-t="${k}">${n}</button>`).join('')}</nav>`;
      let b = '';
      if (tab === 'bag') {
        const sl = ui.swap != null ? s.inv[ui.swap] : s.inv[s.sel];
        const it = sl && G.ITEMS[sl.id];
        b = `${invGrid(null, 'swap')}
        <div class="detail">${it ? `${icon(sl.id)}<div><b>${esc(it.name)}</b>${it.sell ? ` <span class="muted">售價 ${it.sell}</span>` : ''}${it.comfort ? ` <span class="muted">舒適度 +${it.comfort}</span>` : ''}<p>${esc(it.desc || '')}</p></div>` : '<p class="muted">點一格選取，再點另一格可以交換位置。第一排就是快捷列。</p>'}</div>
        <div class="stats">信賴：${G.npcs.map(a => `<span title="${esc(a.def.name)}"><img src="assets/avatar/${a.def.char}.png" alt="">${s.npc[a.def.id].trust}%</span>`).join('')}</div>`;
      } else if (tab === 'skill') {
        const c = G.comfort();
        b = `<div class="list">${Object.entries(G.SKILLS).map(([k, d]) => {
          const lv = G.skillLv(k), xp = s.skills[k] || 0, lo = G.SKILL_XP[lv - 1] || 0, hi = G.SKILL_XP[lv];
          const pct = hi == null ? 100 : (xp - lo) / (hi - lo) * 100;
          return `<div class="li skill"><b class="lv">Lv.${lv}</b><div class="grow"><b>${esc(d.name)}</b> <span class="muted">${hi == null ? '已滿級' : `${xp}/${hi} 經驗`}</span><div class="xp"><i style="width:${pct}%"></i></div><small class="muted">${esc(d.perk)}</small></div></div>`;
        }).join('')}</div>
        <h3>舒適度 ${c} <span class="muted">→ 理智上限 +${Math.min(40, c * 2)}（最多 +40）</span></h3>
        <p class="muted">在空地擺放家具可以提高舒適度。每升一級技能，理智上限 +2。目前理智上限 ${G.maxSan()}。</p>`;
      } else if (tab === 'dex') {
        const ids = G.dexIds(), n = G.dexCount();
        b = `<h3>已收集 ${n}／${ids.length} 種</h3><div class="miles">${G.DEX_REWARDS.map(r => `<span class="${s.dexGot.includes(r.n) ? 'ok' : n >= r.n ? '' : 'no'}">${r.n} 種：${esc(r.text)}${s.dexGot.includes(r.n) ? ' ✓' : ''}</span>`).join('')}</div>
        <div class="grid dex">${ids.map(id => { const it = G.ITEMS[id], seen = s.seen[id]; return `<button class="slot ${seen ? '' : 'unk'}" data-act="dexinfo" data-id="${id}" title="${seen ? esc(it.name) : '？？？'}">${icon(id)}</button>`; }).join('')}</div>
        <div class="detail">${ui.dex && s.seen[ui.dex] ? `${icon(ui.dex)}<div><b>${esc(G.ITEMS[ui.dex].name)}</b> <span class="muted">第 ${s.seen[ui.dex]} 天首次取得</span><p>${esc(G.ITEMS[ui.dex].desc || '')}</p></div>` : '<p class="muted">收成、採礦、採集、釣魚、製造取得的物品都會登錄進圖鑑。點已登錄的物品看說明。</p>'}</div>`;
      } else {
        b = assignHtml(null);
      }
      h = panel('羅德島終端', tabs + b, 'wide');
      break;
    }
    case 'assign':
      h = panel(`派駐 · ${esc(openArg.def.name)}`, assignHtml(openArg.def.id), 'narrow');
      break;
    case 'sleep':
      h = panel('宿舍', `<p>要休息到明天嗎？<br><span class="muted">今天放進出貨箱的物品會在睡覺後結算。</span></p><div class="row"><button class="primary" data-act="sleep">睡覺</button><button data-act="close">再等等</button></div>`, 'narrow');
      break;
    case 'clinic':
      h = panel('醫療部', `<p>凱爾希從文件中抬起頭。「理智不足？付費治療，一天一次。」</p><p class="muted">花費 100 龍門幣，回復 50 理智。</p>${ui.clinicMsg ? `<p class="say">${esc(ui.clinicMsg)}</p>` : ''}<div class="row"><button class="primary" data-act="heal">接受治療</button><button data-act="close">離開</button></div>`, 'narrow');
      break;
    case 'craft':
      h = panel('製造站', `<div class="list">${s.craftOut?.length ? `<div class="li out"><div class="grow"><b>派駐幹員的產物</b><div class="needs">${s.craftOut.map(([id, n]) => `<span class="need ok">${icon(id, 'sm')}${esc(G.ITEMS[id].name)} ×${n}</span>`).join('')}</div></div><button class="primary" data-act="collect">領取</button></div>` : ''}${G.RECIPES.map((r, i) => `<div class="li">${icon(r.out)}<div class="grow"><b>${esc(G.ITEMS[r.out].name)}</b>${r.n > 1 ? ' ×' + r.n : ''}<div class="needs">${needHtml(r.need)}</div><small class="muted">${esc(G.ITEMS[r.out].desc || '')}</small></div><button ${G.canCraft(r) ? '' : 'disabled'} data-act="craft" data-i="${i}">製造</button></div>`).join('')}</div>`, 'wide');
      break;
    case 'shop': {
      const tabs = `<nav class="tabs">${[['buy', '購買'], ['furn', '家具'], ['sell', '出售'], ['up', '升級工具']].map(([k, n]) => `<button class="${ui.tab === k ? 'on' : ''}" data-act="tab" data-t="${k}">${n}</button>`).join('')}<span class="grow"></span>${gold(s.money)}</nav>`;
      let b = '';
      if (ui.tab === 'buy') b = `<div class="list">${G.SHOP.map(e => { const it = G.ITEMS[e.id], lock = s.day < e.unlock; return `<div class="li ${lock ? 'dim' : ''}">${icon(e.id)}<div class="grow"><b>${esc(it.name)}</b> <span class="muted">${it.price} 龍門幣</span><small class="muted">${lock ? `第 ${e.unlock} 天開始販售` : esc(it.desc)}</small></div>${lock ? '' : `<button data-act="buy" data-id="${e.id}" data-n="1">×1</button><button data-act="buy" data-id="${e.id}" data-n="5">×5</button>`}</div>`; }).join('')}</div>`;
      else if (ui.tab === 'furn') b = `<p class="muted">家具可以擺在任何空地上，提高舒適度（理智上限）。長椅可以坐下回復理智；用十字鎬可以收回。目前舒適度 ${G.comfort()}</p><div class="list">${G.FURNITURE.map(id => { const it = G.ITEMS[id]; return `<div class="li">${icon(id)}<div class="grow"><b>${esc(it.name)}</b> <span class="muted">${it.price} 龍門幣・舒適度 +${it.comfort}</span><small class="muted">${esc(it.desc)}</small></div><button data-act="buy" data-id="${id}" data-n="1">購買</button></div>`; }).join('')}</div>`;
      else if (ui.tab === 'sell') b = `<p class="muted">點選物品賣出 1 個；也可以放進出貨箱等隔天結算（價格相同）。</p>${invGrid(sl => G.ITEMS[sl.id].sell, 'sellone')}`;
      else b = `<div class="list">${Object.entries(G.UPGRADES).map(([t, ups]) => { const lv = s.tools[t], u = ups[lv]; return `<div class="li">${icon(t)}<div class="grow"><b>${esc(G.ITEMS[t].name)}</b>${u ? ` → ${esc(u.name)}<small class="muted">${esc(u.desc)}</small><div class="needs"><span class="need ${s.money >= u.cost ? 'ok' : 'no'}">${u.cost} 龍門幣</span>${needHtml(u.mats)}</div>` : ' <span class="muted">已升到最高</span>'}</div>${u ? `<button data-act="up" data-t="${t}">升級</button>` : ''}</div>`; }).join('')}</div>`;
      h = panel('雜貨店 · 傑西卡代管', tabs + b, 'wide');
      break;
    }
    case 'bin': {
      const total = s.bin.reduce((a, b) => a + G.ITEMS[b.id].sell * b.n, 0);
      h = panel('貿易站出貨箱', `<p class="muted">點背包中的物品放進一整疊（Shift＋點擊只放 1 個）。睡覺後由德克薩斯送出並結算。</p>${invGrid(sl => G.ITEMS[sl.id].sell, 'ship')}
        <h3>箱內 <span class="muted">預計收入</span> ${gold(total)}</h3><div class="binlist">${s.bin.map((b, i) => `<button class="slot" data-act="unship" data-i="${i}" title="取回">${icon(b.id)}<i class="n">${b.n}</i></button>`).join('') || '<span class="muted">空的</span>'}</div>`, 'wide');
      break;
    }
    case 'board':
      h = panel('委託板', `<div class="list">${s.requests.filter(q => !q.done).map(q => { const n = G.NPCS.find(x => x.id === q.npc); return `<div class="li"><img class="av" src="assets/avatar/${n.char}.png" alt=""><div class="grow"><b>${esc(n.name)}</b>：需要 ${icon(q.item, 'sm')}${esc(G.ITEMS[q.item].name)} ×${q.n} <span class="muted">（持有 ${G.count(q.item)}）</span><small class="muted">報酬 ${q.reward} 龍門幣・信賴 +6%・期限到第 ${q.until} 天</small></div></div>`; }).join('') || '<p class="muted">目前沒有委託。明天再來看看吧。</p>'}</div><p class="muted">備齊物品後，直接找委託人交談即可交付。</p>`, 'narrow');
      break;
    case 'talk': {
      const a = openArg, d = a.def, r = s.npc[d.id], q = G.requestFor(d.id);
      const t = ui.talk;
      let body;
      if (ui.giftMode) body = `<p class="muted">選擇要送給${esc(d.name)}的禮物（每天一次）：</p>${invGrid(sl => G.ITEMS[sl.id].type !== 'tool', 'gift')}<div class="row"><button data-act="nogift">算了</button></div>`;
      else body = `<p class="say">${esc(t.text)}</p>${(t.msgs || []).map(x => `<p class="reward">★ ${esc(x)}</p>`).join('')}
        <div class="row">${r.gift !== s.day ? '<button data-act="giftmode">送禮</button>' : ''}${q ? `<button ${G.count(q.item) >= q.n ? '' : 'disabled'} data-act="deliver">交付委託（${esc(G.ITEMS[q.item].name)} ${G.count(q.item)}/${q.n}）</button>` : ''}${d.shop ? '<button data-act="open" data-n="shop">看看商品</button>' : ''}${d.id === 'kaltsit' ? '<button data-act="open" data-n="clinic">接受治療</button>' : ''}${!d.shop && d.id !== 'kaltsit' ? `<button data-act="toassign">派駐${s.assign[d.id] ? '（' + esc(G.STATIONS[s.assign[d.id]].name) + '）' : ''}</button>` : ''}<button data-act="more">聊聊</button><button class="primary" data-act="close">再見</button></div>`;
      h = `<div class="panel talk"><div class="who"><img src="assets/avatar/${d.char}.png" alt=""><b>${esc(d.name)}</b><div class="trust"><i style="width:${r.trust / 2}%"></i></div><small>信賴 ${r.trust}%</small></div><div class="body">${body}</div></div>`;
      break;
    }
    case 'summary': {
      const sm = openArg;
      h = panel(`第 ${sm.day} 天結束`, `${sm.lines.map(l => `<p>${esc(l)}</p>`).join('')}<div class="list">${sm.items.map(e => `<div class="li">${icon(e.id)}<div class="grow">${esc(G.ITEMS[e.id].name)} ×${e.n}</div>${gold(e.v)}</div>`).join('') || '<p class="muted">今天沒有出貨。</p>'}</div><h3>出貨收入 ${gold(sm.total)}</h3><button class="primary wide" data-act="close">迎接第 ${sm.day + 1} 天</button>`, 'narrow');
      break;
    }
  }
  m.innerHTML = h;
}

function onModalClick(e) {
  const b = e.target.closest('[data-act]');
  if (!b) { if (e.target.id === 'modal' && openName !== 'summary' && openName !== 'intro') UI.close(); return; }
  const s = S(), act = b.dataset.act, i = +b.dataset.i;
  switch (act) {
    case 'close': UI.close(); return;
    case 'open': UI.close(); UI.open(b.dataset.n); return;
    case 'save': G.save(); UI.toast(null, '已存檔。'); return;
    case 'reset': if (confirm('確定要刪除存檔並重新開始嗎？此動作無法復原。')) G.reset(); return;
    case 'sleep': UI.close(); G.endDay(false); return;
    case 'heal': ui.clinicMsg = G.clinic(); break;
    case 'craft': if (G.craft(G.RECIPES[i])) UI.toast(G.ITEMS[G.RECIPES[i].out].icon, `製造了 ${G.ITEMS[G.RECIPES[i].out].name}`); break;
    case 'tab': ui.tab = b.dataset.t; break;
    case 'invtab': ui.invTab = b.dataset.t; ui.swap = null; break;
    case 'dexinfo': ui.dex = b.dataset.id; break;
    case 'collect': G.collectCraft(); break;
    case 'toassign': { const a = openArg; UI.close(); UI.open('assign', a); return; }
    case 'backtalk': { const a = openArg; UI.close(); UI.open('talk', a); return; }
    case 'assign': ui.assignMsg = G.assignTo(b.dataset.id, b.dataset.st || null); break;
    case 'buy': G.buy(b.dataset.id, +b.dataset.n); break;
    case 'sellone': G.sellSlot(i, 1); break;
    case 'up': G.upgrade(b.dataset.t); G.npcs; UI.hotbar(); break;
    case 'ship': G.ship(i, !e.shiftKey); break;
    case 'unship': G.unship(i); break;
    case 'swap':
      if (ui.swap == null) { if (s.inv[i]) ui.swap = i; }
      else { const a = s.inv[ui.swap]; s.inv[ui.swap] = s.inv[i]; s.inv[i] = a; ui.swap = null; UI.hotbar(); }
      break;
    case 'giftmode': ui.giftMode = true; break;
    case 'nogift': ui.giftMode = false; break;
    case 'gift': { const r = G.giftReact(openArg, i); if (r) { ui.talk = r; ui.giftMode = false; } break; }
    case 'deliver': { const r = G.deliver(openArg); if (r) ui.talk = r; break; }
    case 'more': ui.talk = G.talkLine(openArg); break;
  }
  UI.hud(true); render();
}

function buildTitle() {
  const t = $('#title');
  const pick = 'amiya';
  const draw = () => {
    t.innerHTML = `<div class="title-card"><div class="logo"><small>RHODES ISLAND · HOMESTEAD</small><h1>羅德島田園記</h1><p>和阿米婭一起，在本艦旁的試驗田種田、釣魚、採礦，和幹員們一起生活。</p></div>
      <div class="hero"><img src="assets/avatar/char_002_amiya.png" alt=""><div><b>阿米婭</b><small>羅德島公開領導人。今天開始，她也是試驗田的田主。</small></div></div>
      ${G.hasSave() ? '<button class="primary wide" data-t="cont">繼續上次的生活</button>' : ''}
      <button class="${G.hasSave() ? '' : 'primary'} wide" data-t="new">開始新的生活</button>
      <p class="note">2.5D 立體場景・基建小人 Spine 動畫・存檔保存在這台裝置。<br>美術素材 © Hypergryph／鷹角網絡（PRTS、ArknightsGameResource），非營利同人作品。</p></div>`;
  };
  draw();
  t.addEventListener('click', async e => {
    const b = e.target.closest('[data-t]'); if (!b) return;
    if (b.dataset.t === 'new' && G.hasSave() && !confirm('開始新的生活會覆蓋目前的存檔，確定嗎？')) return;
    goLandscape(false);
    t.hidden = true; $('#hud').hidden = false;
    await G.start(pick, b.dataset.t === 'cont');
  });
}

// 手機：進入全螢幕並鎖定橫向（Android Chrome 支援；iOS 不支援鎖定，會顯示「請橫放」提示）
async function goLandscape(toggle) {
  if (!document.body.classList.contains('touch')) return;
  const el = document.documentElement;
  try {
    if (toggle && document.fullscreenElement) { await document.exitFullscreen(); return; }
    if (!document.fullscreenElement && el.requestFullscreen) await el.requestFullscreen({ navigationUI: 'hide' });
    await screen.orientation?.lock?.('landscape');
  } catch (e) { /* 不支援就靠提示 */ }
}
function setupTouch() {
  const coarse = matchMedia('(pointer: coarse)').matches;
  document.body.classList.toggle('touch', coarse);
  // 搖桿與轉視角由 main.js 在畫布上處理（左半＝浮動搖桿、右半＝轉視角）
  $('#btn-full').addEventListener('click', () => goLandscape(true));
  $('#rotate-ok').addEventListener('click', () => document.body.classList.add('portrait-ok'));
  $('#btn-use').addEventListener('pointerdown', e => { e.preventDefault(); G.hold = true; G.useTool(); });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) $('#btn-use').addEventListener(ev, () => { G.hold = false; });
  $('#btn-talk').addEventListener('pointerdown', e => { e.preventDefault(); G.interact(); });
}
