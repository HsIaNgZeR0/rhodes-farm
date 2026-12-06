import { itemIconArt } from './icon-layout.js';
import { outingPanel,mealPanel,mealConfirmPanel } from './outing-panels.js';
// 介面：HUD、快捷列、各種面板（背包、商店、製造、出貨、委託、對話、日結）、觸控操作。
import { lifePanel, lifeAction, guideHtml } from './life-panels.js';
import { visitorPanel,visitorLegend } from './visitor-panels.js';
import { expeditionPanel,expeditionLegend } from './expedition-panels.js';
import { foodPanel,foodButton,foodInline } from './food-panels.js';
import { frontierPanel,frontierLegend } from './frontier-panels.js';
import { homePanel } from './town-panels.js';
import { furniCatalogHtml } from './furniture-panels.js';
import { companionPanel,companionJournal } from './companion-panels.js';
import { dormPanel } from './dorm-panels.js';
import { hasCreature, creatureIdForIcon } from './creatures.js';
let G;
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const SVG = {
  hoe: '<svg viewBox="0 0 48 48"><path d="M12 40 L34 12" stroke="#a0734a" stroke-width="5" stroke-linecap="round"/><path d="M28 8 L42 12 L38 20 L30 15 Z" fill="#c9d1d8" stroke="#555c66" stroke-width="2"/></svg>',
  can: '<svg viewBox="0 0 48 48"><rect x="12" y="18" width="20" height="20" rx="3" fill="#2ec4d6" stroke="#1a6c78" stroke-width="2"/><path d="M32 24 L42 16 L44 19 L34 30" fill="#2ec4d6" stroke="#1a6c78" stroke-width="2"/><path d="M14 18 Q22 6 30 18" fill="none" stroke="#1a6c78" stroke-width="3"/><circle cx="43" cy="16" r="2.5" fill="#9fe3ee"/></svg>',
  axe: '<svg viewBox="0 0 48 48"><path d="M14 42 L32 10" stroke="#a0734a" stroke-width="5" stroke-linecap="round"/><path d="M26 8 Q40 6 42 20 L30 18 Z" fill="#c9d1d8" stroke="#555c66" stroke-width="2"/></svg>',
  pick: '<svg viewBox="0 0 48 48"><path d="M16 42 L30 14" stroke="#a0734a" stroke-width="5" stroke-linecap="round"/><path d="M10 14 Q28 2 44 18 Q30 10 10 14 Z" fill="#c9d1d8" stroke="#555c66" stroke-width="2"/></svg>',
  rod: '<svg viewBox="0 0 48 48"><path d="M8 42 L38 6" stroke="#3b3f47" stroke-width="3.5" stroke-linecap="round"/><path d="M8 42 L15 34" stroke="#a0734a" stroke-width="5" stroke-linecap="round"/><circle cx="16" cy="33" r="3.5" fill="#c9d1d8" stroke="#555c66" stroke-width="1.5"/><path d="M38 6 Q44 22 40 36" fill="none" stroke="#e8e8e8" stroke-width="1.2"/><circle cx="40" cy="37" r="2.6" fill="#e0474c"/></svg>',
  net: '<svg viewBox="0 0 48 48"><path d="M10 42 L28 20" stroke="#a0734a" stroke-width="4.5" stroke-linecap="round"/><ellipse cx="34" cy="14" rx="10" ry="8" fill="rgba(255,255,255,.35)" stroke="#e8e8e8" stroke-width="2.5" transform="rotate(-40 34 14)"/><path d="M27 10 L41 18 M30 6 L38 22 M26 15 L40 12" stroke="#e8e8e8" stroke-width="1"/></svg>',
  hands: '<svg viewBox="0 0 48 48"><path d="M16 40 Q10 30 12 22 L14 14 Q16 11 18 14 L19 22 L20 10 Q22 7 24 10 L25 21 L26 9 Q28 6 30 9 L31 21 L32 12 Q34 9 36 12 L36 28 Q36 38 28 42 Z" fill="#f2d2b6" stroke="#8a6a52" stroke-width="2" stroke-linejoin="round"/></svg>',
};
// ───────── 右上角功能列（開放世界二遊式：圖示橫排＋快捷鍵） ─────────
const g = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ICO = {
  bag: g('<path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>'),
  quest: g('<rect x="5" y="4" width="14" height="17" rx="1.5"/><path d="M9 4v2h6V4"/><path d="M8.5 11l1.5 1.5 3-3M8.5 16.5h7"/>'),
  crew: g('<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.8-4 3.6-6 7-6s6.2 2 7 6"/>'),
  skill: g('<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>'),
  dex: g('<path d="M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5V19c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5z"/><path d="M12 6v13.5"/>'),
  guide: g('<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>'),
  map: g('<path d="M3.5 6.5l5.5-2 6 2 5.5-2v13l-5.5 2-6-2-5.5 2z"/><path d="M9 4.5v13M15 6.5v13"/>'),
  help: g('<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.4a2.5 2.5 0 0 1 4.8 1c0 1.7-2.4 2-2.4 3.6"/><path d="M12 17h.01"/>'),
  menu: g('<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>'),
  full: g('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
};
// 終端分類：原本十個分頁擠在一排，改成六類，各類底下才有子分頁
export const CATS = [
  { k: 'bag', n: '背包', key: 'I', tabs: [['bag', '口袋'], ['storage', '倉庫'], ['relic', '遺物']] },
  { k: 'quest', n: '任務', key: 'L', tabs: [['story', '主線'], ['today', '每日目標'], ['req', '幹員委託'], ['weekly', '大型委託']] },
  { k: 'crew', n: '幹員', key: 'O', tabs: [['base', '基建派駐'], ['companions', '相處記錄']] },
  { k: 'skill', n: '技能', key: 'U', tabs: [['skill', '技能專精']] },
  { k: 'dex', n: '圖鑑', key: 'N', tabs: [['dex', '收藏圖鑑']] },
  { k: 'guide', n: '指南', key: 'G', tabs: [['nutrition','食品與加工'], ['ranch', '畜養指引'], ['gear', '漁具']] },
];
const catOf = t => CATS.find(c => c.tabs.some(x => x[0] === t)) || CATS[0];
const HUD_BTNS = [...CATS.map(c => [c.k, c.n, c.key]), ['map', '地圖', 'M'], ['help', '說明', 'H'], ['menu', '設定', 'Esc']];
function buildCorner() {
  const c = $('#hud .corner');
  c.innerHTML = HUD_BTNS.map(([k, n, key]) => `<button data-hud="${k}" ${{ bag: 'id="btn-bag"', map: 'id="btn-map"', menu: 'id="btn-menu"' }[k] || ''} title="${n}（${key}）" aria-label="${n}">${ICO[k]}<span class="lb">${n}</span><kbd>${key}</kbd><i class="badge" hidden></i></button>`).join('')
    + `<button id="btn-full" title="全螢幕" aria-label="全螢幕">${ICO.full}<span class="lb">全螢幕</span></button>`;
  c.addEventListener('click', e => { const b = e.target.closest('[data-hud]'); if (b && !G.paused) UI.hudOpen(b.dataset.hud); });
  // 右側按鈕：暫停（凍結畫面與時間）、宿舍管理（只在宿舍內出現，取代室內的管理台／倉庫／樓梯裝置）
  const side = document.createElement('div'); side.id = 'sidebtns';
  side.innerHTML = '<button id="btn-pause" title="暫停（P）">⏸<span>暫停</span></button><button id="btn-dorm" hidden title="宿舍（T）">🏠<span>宿舍</span></button>';
  $('#hud').append(side);
  const ov = document.createElement('div'); ov.id = 'pausefx'; ov.hidden = true; ov.innerHTML = '<b>暫停中</b><small>點右側按鈕或按 P 繼續</small>'; document.body.append(ov);
  UI.togglePause = () => {
    if (ui.frozen) { ui.frozen = false; G.paused = ui.frozenPrev; ov.hidden = true; $('#btn-pause').innerHTML = '⏸<span>暫停</span>'; }
    else { if (G.paused || UI.isOpen()) return; ui.frozen = true; ui.frozenPrev = G.paused; G.paused = true; ov.hidden = false; $('#btn-pause').innerHTML = '▶<span>繼續</span>'; }
  };
  UI.isFrozen = () => !!ui.frozen;
  $('#btn-pause').addEventListener('click', () => UI.togglePause());
  $('#btn-dorm').addEventListener('click', () => { if (!G.paused && G.inDorm?.()) UI.open('dorm'); });
  setInterval(() => { const b = $('#btn-dorm'); if (b) b.hidden = !G.inDorm?.(); }, 300);
  const tr = document.createElement('div'); tr.id = 'tracker'; $('#hud').append(tr);
  tr.addEventListener('click', e => {
    if (G.paused) return;
    if (e.target.closest('[data-fold]')) { ui.trackFold = !ui.trackFold; localStorage.setItem('rhodesFarm.trackFold', ui.trackFold ? '1' : ''); ui.trackSig = ''; UI.hud(true); return; }
    UI.hudOpen('quest');
  });
}
// 任務追蹤（畫面右上，像開放世界遊戲的任務欄）
function drawTracker(s) {
  const T = s.tasks?.list || [], req = s.requests.filter(q => !q.done);
  const story = G.storyTrack?.();
  const sig = T.map(t => t.got).join() + '|' + req.length + '|' + ui.trackFold + '|' + s.day + '|' + (story?.sig || '');
  if (sig === ui.trackSig) return; ui.trackSig = sig;
  const left = T.filter(t => t.got < t.n);
  const qb = $('[data-hud="quest"] .badge'); if (qb) { qb.hidden = !left.length; qb.textContent = left.length; }
  $('#tracker').innerHTML = `<header><b>任務</b><span class="muted">每日 ${T.length - left.length}/${T.length}</span><button data-fold aria-label="${ui.trackFold ? '展開' : '收合'}">${ui.trackFold ? '＋' : '－'}</button></header>`
    + (ui.trackFold ? '' : (story ? `<div class="tq req"><i></i><span>${esc(story.title)}：${esc(story.text)}</span><em>${story.got.toLocaleString()}/${story.n.toLocaleString()}</em></div>` : '') + (left.map(t => `<div class="tq"><i></i><span>${esc(t.text)}</span><em>${t.got}/${t.n}</em></div>`).join('') || '<div class="tq done"><i></i><span>今天的目標都完成了</span></div>')
      + (req.length ? `<div class="tq req"><i></i><span>幹員委託</span><em>${req.length} 件</em></div>` : ''));
}
function icon(id, cls = '') {
  const it = G.ITEMS[id];
  if (!it) return '';
  const guide=G.itemGuide?.(id),hint=esc(guide?`${it.name}｜${guide.rarityName}｜${guide.sources.join('；')}｜${guide.use}`:it.name);
  if (hasCreature(id)) return `<span class="ic creature-ic ${cls}" title="${hint}"><canvas width="96" height="96" data-creature="${id}" role="img" aria-label="${esc(it.name)}"></canvas></span>`;
  if (it.type === 'tool') return `<span class="ic ${cls}" title="${hint}">${SVG[id]}</span>`;
  return `<span class="ic ${cls}" title="${hint}">${itemIconArt(it.icon,G.ICON(it.icon))}${it.type === 'seed' ? '<b class="seed">種</b>' : ''}${it.q ? `<b class="star q${it.q}">★</b>` : ''}</span>`;
}
const gold = n => `<span class="lmd"><img src="assets/item/GOLD.png" alt="">${n.toLocaleString()}</span>`;
const S = () => G.state;

let openName = null, openArg = null;
export const UI = {
  init(g) {
    G = g;
    ui.trackFold = !!localStorage.getItem('rhodesFarm.trackFold');
    buildCorner();
    buildTitle();
    setupTouch();
    $('#modal').addEventListener('click', onModalClick);
    $('#modal').addEventListener('change', e => { const k=e.target.dataset.lifeFilter; if(k) { ui[k]=e.target.value; render(); } });
    setupWheelDrag(); setupStoreDrag();
    $('#hand-btn').addEventListener('click', () => !G.paused && !UI.isOpen() && UI.wheel(!UI.wheelOpen()));
    $('#wheel').addEventListener('click', e => {
      const b = e.target.closest('[data-w]');
      if (b) { const w = G.wheelItems(); G.holdItem(w[+b.dataset.w]); }
      UI.wheel(false);
    });
    $('#wheel').addEventListener('pointermove', e => {
      const b = e.target.closest('[data-w]');
      wheelHover(b ? +b.dataset.w : -1);
    });
    $('#wheel').addEventListener('pointerleave', () => wheelHover(-1));
  },
  // 功能列／快捷鍵：同一個鍵再按一次關閉，按別的分類直接切換
  hudOpen(k) {
    const cat = CATS.find(c => c.k === k);
    if (openName === 'inv' && cat && catOf(ui.invTab || 'bag') === cat) { UI.close(); return; }
    if (openName === k) { UI.close(); return; }
    if (openName && !['inv', 'map', 'help', 'menu'].includes(openName)) return; // 交談、商店中不切換
    if (openName) UI.close();
    if (cat) { ui.invTab = ui.lastTab?.[k] || cat.tabs[0][0]; UI.open('inv'); }
    else UI.open(k);
  },
  isOpen: n => n ? openName === n : !!openName,
  current: () => openName,
  loading(v) { $('#loading').hidden = !v; },
  prompt(t) { const p = $('#prompt'); p.textContent = t ? (matchMedia('(pointer: coarse)').matches ? t : '［E］' + t) : ''; p.hidden = !t; },
  toast(ic, text) {
    const el = document.createElement('div'); el.className = 'toast';
    const creature = ic && creatureIdForIcon(ic);
    el.innerHTML = (creature ? icon(creature) : ic ? `<span class="ic toast-icon">${itemIconArt(ic,G.ICON(ic))}</span>` : '') + `<span>${esc(text)}</span>`;
    $('#toasts').prepend(el);
    setTimeout(() => el.classList.add('out'), 2200); setTimeout(() => el.remove(), 2600);
    while ($('#toasts').children.length > 5) $('#toasts').lastChild.remove();
  },
  hud(force) {
    const s = S(); if (!s) return;
    drawTracker(s);
    const t = Math.floor(s.time), hh = Math.floor(t / 60) % 24, mm = Math.floor(t % 60 / 10) * 10;
    const sig = `${s.day}|${hh}|${mm}|${s.money}|${Math.round(s.sanity)}|${G.maxSan()}|${s.weather}|${G.activeFoodBuffs().map(b=>b.id+':'+Math.ceil(b.until-s.time)).join(',')}|${G.sneakLocked}`;
    if (!force && sig === UI._sig) return; UI._sig = sig;
    const wk = G.WEEK?.[(s.day - 1) % 7] || ['週一', '週二', '週三', '週四', '週五', '週六', '週日'][(s.day - 1) % 7];
    $('#hud-day').textContent = `${G.SEASONS ? G.SEASONS[G.season()] + G.seasonDay() + '日 · ' : ''}第 ${s.day} 天 · ${wk} · ${{ sun: '晴', rain: '雨', storm: '雷雨', wind: '強風', snow: '雪' }[s.weather] || '晴'}`;
    $('#hud-time').textContent = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
    $('#hud-time').classList.toggle('late', t >= 1440);
    $('#hud-money').innerHTML = gold(s.money);
    const mx = G.maxSan(), pct = Math.max(0, s.sanity / mx * 100);
    $('#san-fill').style.width = pct + '%';
    $('#san-fill').classList.toggle('low', pct < 25);
    $('#san-text').textContent = `${Math.round(s.sanity)}/${mx}`;
    let status=$('#life-status'); if(!status){status=document.createElement('button');status.type='button';status.id='life-status';status.setAttribute('aria-label','查看餐點與飲品增益');status.onclick=()=>{ui.invTab='nutrition';UI.open('inv');};$('#hud').append(status);}
    const buffs=G.activeFoodBuffs();status.textContent=[G.sneakLocked?'慢行 · Caps Lock':'',...buffs.map(b=>`${G.foodChannel(G.FOOD_BUFFS[b.id])}：${G.FOOD_BUFFS[b.id].name} · 剩餘 ${Math.ceil(b.until-s.time)} 遊戲分鐘`)].filter(Boolean).join('\n');status.title=buffs.map(b=>G.FOOD_BUFFS[b.id].text).join('；');
  },
  // 釣魚小遊戲：f＝null 時隱藏
  fishGame(f) {
    let el = $('#fishgame');
    if (!f) { if (el) el.hidden = true; return; }
    if (!el) {
      el = document.createElement('div'); el.id = 'fishgame';
      el.innerHTML = `<div class="fg-box"><div class="track"><i class="bar"></i><span class="fish"></span></div><div class="prog"><i></i></div></div><p class="fg-tip"></p>`;
      document.body.appendChild(el);
      const on = e => { e.preventDefault(); G.hold = true; }, off = () => { G.hold = false; };
      el.addEventListener('pointerdown', on); el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('pointerleave', off);
      el.addEventListener('contextmenu', e => e.preventDefault());
    }
    el.hidden = false;
    if (el._fish !== f.fish.id) { el._fish = f.fish.id; el.querySelector('.fish').innerHTML = icon(f.fish.id); el.querySelector('.fg-tip').textContent = (document.body.classList.contains('touch') ? '按住「使用」或此處' : '按住 空白鍵／滑鼠') + '讓綠框上升，罩住魚！'; }
    const bar = el.querySelector('.bar');
    bar.style.height = f.size * 100 + '%'; bar.style.bottom = (f.bar - f.size / 2) * 100 + '%';
    bar.classList.toggle('in', !!f.inside);
    el.querySelector('.fish').style.bottom = `calc(${f.pos * 100}% - ${f.pos * 28}px)`;
    const p = el.querySelector('.prog i'); p.style.height = Math.max(0, Math.min(1, f.prog)) * 100 + '%';
    p.classList.toggle('low', f.prog < .25);
  },
  // 手上拿的東西（動森式：只顯示目前手持，按一下打開工具輪盤）
  hotbar() {
    if (G.inventoryBatchDepth) return;
    const s = S(); if (!s) return;
    const sl = G.selected(), id = sl?.id;
    $('#hand-ic').innerHTML = id ? icon(id) : `<span class="ic">${SVG.hands}</span>`;
    $('#hand-name').textContent = id ? G.ITEMS[id].name + (s.tools[id] ? '＋'.repeat(s.tools[id]) : '') + (sl.n > 1 ? ` ×${sl.n}` : '') : '空手';
    $('#hand-hint').textContent = document.body.classList.contains('touch') ? '點一下切換' : '按住 Q 選擇・放開裝備';
    const wEl = $('#hand-water'); wEl.hidden = id !== 'can'; if (id === 'can') wEl.firstChild.style.height = s.water / G.canCap() * 100 + '%';
    if (UI.wheelOpen()) drawWheel();
    if (openName === 'inv') render();
  },
  wheelOpen: () => !$('#wheel').hidden,
  wheel(open, held = false) {
    const w = $('#wheel');
    if (open) { G.joyReset?.(); ui.wheelHeld = held; ui.wheelHover = -1; ui.wheelPaused = G.paused; drawWheel(); w.hidden = false; G.paused = true; }
    else if (!w.hidden) { w.hidden = true; G.paused = ui.wheelPaused; ui.wheelHeld = false; }
  },
  releaseWheel() {
    if (!UI.wheelOpen() || !ui.wheelHeld) return;
    const index = ui.wheelHover;
    if (index >= 0) G.holdItem(G.wheelItems()[index]);
    UI.wheel(false);
  },
  open(name, arg) {
    if((openName==='talk'||openName==='heart')&&name!=='talk')G.endTalk();
    if (name === 'house') name = 'sleep';
    if (name === 'storage') { ui.invTab = 'storage'; name = 'inv'; }
    G.joyReset?.();
    openName = name; openArg = arg; ui.giftMode = false; ui.assignMsg = ''; ui.swap = null; ui.pick = null; ui.msg = ''; ui.tab = ui.tab || 'buy';
    if (name === 'talk') ui.talk = G.talkLine(arg);
    if (name === 'mail') ui.mail = null;
    render(); $('#modal').hidden = false;
  },
  close() {
    if (openName === 'talk' || openName === 'heart') G.endTalk();
    const was = openName; openName = null; $('#modal').hidden = true; $('#modal').innerHTML = '';
    if (was === 'summary') UI.hud(true);
  },
};
const ui = { tab: 'buy' };

// 工具輪盤：圓形排列
function drawWheel() {
  const s = S(), items = G.wheelItems(), n = items.length, R = Math.min(150, Math.max(105, n * 15));
  const ring = $('#wheel .ring');
  ring.style.setProperty('--r', R + 'px');
  ring.innerHTML = items.map((id, i) => {
    const a = -Math.PI / 2 + i / n * Math.PI * 2, x = Math.cos(a) * R, y = Math.sin(a) * R;
    const on = (s.hold || null) === id, sl = id && s.inv.find(v => v && v.id === id);
    return `<button class="wi ${on ? 'on' : ''} ${id && G.ITEMS[id].type !== 'tool' ? 'item' : ''}" data-w="${i}" style="transform:translate(${x}px,${y}px)">${id ? icon(id) : `<span class="ic">${SVG.hands}</span>`}${sl && sl.n > 1 ? `<i class="n">${sl.n}</i>` : ''}${i < 9 ? `<i class="key">${i + 1}</i>` : ''}</button>`;
  }).join('');
  wheelHover(ui.wheelHover ?? -1);
}
function wheelHover(i) {
  ui.wheelHover = i;
  const id = G.wheelItems()[i], c = $('#wheel .center');
  $('#wheel').querySelectorAll('[data-w]').forEach(b => b.classList.toggle('hovered', +b.dataset.w === i));
  c.querySelector('b').textContent = i < 0 ? '' : id ? G.ITEMS[id].name : '空手';
  c.querySelector('small').textContent = ui.wheelHeld ? (i < 0 ? '移到物品上，放開 Q 裝備' : '放開 Q 裝備') : i < 0 ? '點選物品' : id ? '快捷物品' : '收起道具';
}

// ───────── 背包輪盤配置（動森式快捷工具，自訂拖放） ─────────
function configWheelHtml() {
  const slots = S().wheelSlots, n = slots.length;
  return `<aside class="wheel-config"><h3>快捷輪盤 <small>${n}/${G.WHEEL_MAX} 格</small></h3><p class="muted">把口袋物品拖到輪盤。滿格時自動插入新格；最多 ${G.WHEEL_MAX} 格。也可先選物品，再點輪盤格。</p><div class="config-ring" data-wheel-area>${slots.map((id, i) => `<button class="config-slot ${id && !G.count(id) ? 'dim' : ''}" data-act="wassign" data-wheel-slot="${i}" style="--angle:${i / n * 360}deg" title="${id ? esc(G.ITEMS[id].name) : '空格'}">${id ? icon(id) : '<span class="plus">＋</span>'}<i>${i + 1}</i></button>`).join('')}<span class="config-center">拖入物品<br>自動展開</span></div><div class="row"><button data-act="wclear">移除所選快捷項目</button><button data-act="unhold">收起手持物品</button></div><small class="muted">只設定快捷項目，不移動背包道具。右鍵點輪盤格可直接移除。</small></aside>`;
}
// 倉庫拖曳（動森收納）：口袋 ⇄ 倉庫，口袋格互換位置
function setupStoreDrag() {
  const modal = $('#modal'); let drag = null, ghost = null, over = null;
  const zoneAt = e => { const el = document.elementFromPoint(e.clientX, e.clientY); return el?.closest('[data-sdrop]'); };
  modal.addEventListener('pointerdown', e => {
    const src = e.target.closest('[data-sdrag]'); if (!src || e.button !== 0) return;
    drag = { from: src.dataset.sdrag, id: src.dataset.id, i: src.dataset.i == null ? null : +src.dataset.i, x: e.clientX, y: e.clientY, active: false, pointer: e.pointerId, shift: e.shiftKey };
  });
  addEventListener('pointermove', e => {
    if (!drag || drag.pointer !== e.pointerId) return;
    if (!drag.active && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return;
    if (!drag.active) { drag.active = true; ghost = document.createElement('div'); ghost.className = 'wheel-drag-ghost'; ghost.innerHTML = icon(drag.id); document.body.append(ghost); }
    e.preventDefault(); ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px';
    over?.classList.remove('drop-target'); over = zoneAt(e); over?.classList.add('drop-target');
  }, { passive: false });
  const finish = (e, cancel) => {
    if (!drag) return; const d = drag; drag = null; ghost?.remove(); ghost = null; over?.classList.remove('drop-target'); over = null;
    if (!d.active) return;
    ui.dragged = true; setTimeout(() => ui.dragged = false, 0);
    const z = cancel ? null : zoneAt(e); if (!z) return;
    const to = z.dataset.sdrop, s = S();
    if (d.from === 'bag' && to === 'store') G.store(d.id, d.shift ? 1 : Infinity);
    else if (d.from === 'store' && to === 'bag') G.withdraw(d.id, d.shift ? 1 : Infinity);
    else if (d.from === 'bag' && to === 'bag' && z.dataset.i != null && d.i != null) { const j = +z.dataset.i; [s.inv[d.i], s.inv[j]] = [s.inv[j], s.inv[d.i]]; UI.hotbar?.(); }
    else return;
    render();
  };
  addEventListener('pointerup', e => finish(e)); addEventListener('pointercancel', e => finish(e, true));
}
function setupWheelDrag() {
  const modal = $('#modal'); let drag = null, ghost = null;
  function clearPreview() {
    const ring = modal.querySelector('[data-wheel-area]'); if (!ring) return;
    ring.querySelector('.insert-slot')?.remove();
    ring.querySelectorAll('[data-wheel-slot]').forEach(b => { b.classList.remove('drop-target'); b.style.setProperty('--angle', +b.dataset.wheelSlot / S().wheelSlots.length * 360 + 'deg'); });
  }
  function dropIndex(e) {
    const ring = modal.querySelector('[data-wheel-area]'); if (!ring) return null;
    const rect = ring.getBoundingClientRect(), x = e.clientX - rect.left - rect.width / 2, y = e.clientY - rect.top - rect.height / 2;
    if (Math.hypot(x, y) > rect.width / 2 + 20) return null;
    const angle = (Math.atan2(y, x) + Math.PI / 2 + Math.PI * 2) % (Math.PI * 2);
    return Math.round(angle / (Math.PI * 2) * S().wheelSlots.length) % S().wheelSlots.length;
  }
  modal.addEventListener('pointerdown', e => {
    const source = e.target.closest('[data-drag-item]');
    if (!source || e.button !== 0) return;
    drag = { id: source.dataset.dragItem, x: e.clientX, y: e.clientY, active: false, pointer: e.pointerId };
  });
  addEventListener('pointermove', e => {
    if (!drag || drag.pointer !== e.pointerId) return;
    if (!drag.active && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return;
    if (!drag.active) { drag.active = true; ghost = document.createElement('div'); ghost.className = 'wheel-drag-ghost'; ghost.innerHTML = icon(drag.id); document.body.append(ghost); }
    e.preventDefault(); ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px';
    clearPreview(); const index = dropIndex(e); if (index === null) return;
    const ring = modal.querySelector('[data-wheel-area]'), slots = S().wheelSlots;
    const expand = slots.every(Boolean) && slots.length < G.WHEEL_MAX && !slots.includes(drag.id);
    ring.querySelectorAll('[data-wheel-slot]').forEach(b => {
      const i = +b.dataset.wheelSlot; b.classList.toggle('drop-target', i === index);
      if (expand) b.style.setProperty('--angle', (i >= index ? i + 1 : i) / (slots.length + 1) * 360 + 'deg');
    });
    if (expand) { const plus = document.createElement('span'); plus.className = 'config-slot insert-slot'; plus.style.setProperty('--angle', index / (slots.length + 1) * 360 + 'deg'); plus.textContent = '＋'; ring.append(plus); }
  }, { passive: false });
  function finish(e, cancel = false) {
    if (!drag) return;
    const current = drag; drag = null; ghost?.remove(); ghost = null; clearPreview();
    if (current.active) {
      ui.dragged = true; setTimeout(() => ui.dragged = false, 0);
      const index = cancel ? null : dropIndex(e);
      if (index !== null) G.setWheelSlot(current.id, index);
    }
  }
  addEventListener('pointerup', e => finish(e)); addEventListener('pointercancel', e => finish(e, true));
  addEventListener('blur', e => finish(e, true));
  modal.addEventListener('contextmenu', e => { const slot = e.target.closest('[data-wheel-slot]'); if (slot) { e.preventDefault(); G.clearWheelSlot(+slot.dataset.wheelSlot); } });
}

// ───────── 商店／商人／製造站共用版面（二遊商店式：分類→卡片格→右側詳細與數量） ─────────
const TYPE_CAT = { seed: '種子', crop: '食材', meat: '食材', fish: '食材', food: '料理', feed: '畜牧', animal: '畜牧', machine: '設施', place: '設施', scout: '設施', decor: '家具', gift: '家具', tool: '工具', mat: '材料', sapling: '種子', fert: '種子', artisan: '加工品', future: '期貨' };
const catName = id => TYPE_CAT[G.ITEMS[id]?.type] || '其他';
const CAT_ORDER = ['收購', '種子', '料理', '食材', '加工品', '畜牧', '設施', '家具', '工具', '材料', '配方', '鍛造', '其他'];
const price0 = p => Math.round(p * (S().relics.includes('r_trade') ? .9 : 1)); // 貿易遺物打九折（與 G.buy 相同）
// e：{ key, id, name, tag, ok, lock, cat, detail(st) }
function storeHtml(scope, list, opts = {}) {
  const st = (ui.store ||= {})[scope] ||= { cat: '全部', sel: null, q: 1, only: false };
  const cats = ['全部', ...CAT_ORDER.filter(c => list.some(e => e.cat === c))];
  if (!cats.includes(st.cat)) st.cat = '全部';
  const shown = list.filter(e => (st.cat === '全部' || e.cat === st.cat) && (!st.only || e.ok));
  const sel = shown.find(e => e.key === st.sel) || shown[0];
  if (sel && sel.key !== st.sel) { st.sel = sel.key; st.q = 1; }
  return `<div class="store"><nav class="scats">${cats.map(c => `<button class="${c === st.cat ? 'on' : ''}" data-act="scat" data-s="${scope}" data-t="${c}">${c}<i>${c === '全部' ? list.length : list.filter(e => e.cat === c).length}</i></button>`).join('')}${opts.only ? `<span class="grow"></span><button class="only ${st.only ? 'on' : ''}" data-act="sonly" data-s="${scope}">${st.only ? '☑' : '☐'} ${opts.only}</button>` : ''}</nav>
    <div class="smain"><div class="sgrid">${shown.map(e => `<button class="card ${e === sel ? 'sel' : ''} ${e.lock ? 'lock' : e.ok ? 'ok' : 'no'}" data-act="ssel" data-s="${scope}" data-k="${e.key}" title="${esc(e.name)}">${icon(e.id)}<b>${esc(e.name)}</b><small>${e.tag}</small></button>`).join('') || '<p class="muted">這一類目前沒有東西。</p>'}</div>
    <aside class="sdetail">${sel ? sel.detail(st) : '<p class="muted">選擇左邊的項目。</p>'}</aside></div></div>`;
}
const dHead = (id, sub) => { const it = G.ITEMS[id]; return `<div class="dhead">${icon(id, 'lg')}<div><b>${esc(it.name)}</b><small>${sub}</small></div></div>${it.desc ? `<p class="desc">${esc(it.desc)}</p>` : ''}`; };
const qtyHtml = (scope, st, max) => { st.q = Math.max(1, Math.min(st.q, Math.max(1, max))); return `<div class="qty"><button data-act="sq" data-s="${scope}" data-n="-1" ${st.q <= 1 ? 'disabled' : ''}>－</button><b>${st.q}</b><button data-act="sq" data-s="${scope}" data-n="1" ${st.q >= max ? 'disabled' : ''}>＋</button><button data-act="sq" data-s="${scope}" data-n="5" ${st.q >= max ? 'disabled' : ''}>＋5</button><button data-act="sq" data-s="${scope}" data-n="max" ${st.q >= max ? 'disabled' : ''}>最多</button></div>`; };
// 一般購買項目（雜貨店、商人共用）
function buyEntry(scope, id, unit, act, extra = {}) {
  const it = G.ITEMS[id], one = ['tool', 'decor', 'place'].includes(it.type), p = price0(unit), owned = G.count(id);
  const lock = extra.lock || (it.type === 'tool' && owned ? '已持有' : '');
  return { key: id, id, name: it.name, cat: catName(id), lock, ok: !lock && S().money >= p, tag: lock || `<span class="lmd sm"><img src="assets/item/GOLD.png" alt="">${p}</span>`,
    detail: st => { const max = lock ? 1 : one ? 1 : Math.max(1, Math.min(99, Math.floor(S().money / p))), q = one ? 1 : Math.min(st.q, max);
      return dHead(id, `${catName(id)}・持有 ${owned}${it.comfort ? `・舒適度 +${it.comfort}` : ''}`)
        + `<div class="dprice"><span>單價</span>${gold(p)}</div>${lock ? `<p class="muted">${esc(extra.lockText || lock)}</p>` : `${one ? '' : qtyHtml(scope, st, max)}<div class="dprice total"><span>合計</span>${gold(p * (one ? 1 : st.q))}</div>
        <button class="primary wide" data-act="${act}" data-id="${id}" data-p="${unit}" data-n="${one ? 1 : st.q}" ${S().money >= p * q ? '' : 'disabled'}>${S().money >= p * q ? '購買' : '龍門幣不足'}</button>`}`; } };
}
// 出售：口袋裡能賣的東西做成卡片，右側選數量
function sellHtml(scope, priceOf, act, note) {
  const list = S().inv.map((sl, i) => [sl, i]).filter(([sl]) => sl && priceOf(sl) > 0).map(([sl, i]) => {
    const p = priceOf(sl);
    return { key: 'i' + i + sl.id, id: sl.id, name: G.ITEMS[sl.id].name, cat: catName(sl.id), ok: true, tag: `<span class="lmd sm"><img src="assets/item/GOLD.png" alt="">${p}</span> ×${sl.n}`,
      detail: st => dHead(sl.id, `${catName(sl.id)}・持有 ${sl.n}`) + `<div class="dprice"><span>收購價</span>${gold(p)}</div>${qtyHtml(scope, st, sl.n)}<div class="dprice total"><span>可得</span>${gold(p * st.q)}</div><button class="primary wide" data-act="${act}" data-i="${i}" data-n="${st.q}">出售</button>` };
  });
  return storeHtml(scope, list) + (note ? `<p class="muted">${note}</p>` : '');
}
// 從口袋挑物品（出貨箱、送禮、節慶登記共用）：tag(sl) 卡片小字，detail(sl, i, st) 右側
function pickHtml(scope, filter, tag, detail, opts = {}) {
  const list = S().inv.map((sl, i) => [sl, i]).filter(([sl]) => sl && filter(sl)).map(([sl, i]) => ({ key: 'i' + i + sl.id, id: sl.id, name: G.ITEMS[sl.id].name, cat: catName(sl.id), ok: true, tag: tag(sl),
    detail: st => dHead(sl.id, `${catName(sl.id)}・持有 ${sl.n}`) + detail(sl, i, st) }));
  return list.length ? storeHtml(scope, list, opts) : `<p class="muted">${opts.empty || '口袋裡沒有合適的物品。'}</p>`;
}
const reqHtml = s => `<div class="list">${s.requests.filter(q => !q.done).map(q => { const n = G.NPCS.find(x => x.id === q.npc); return `<div class="li"><img class="av" src="assets/avatar/${n.char}.png" alt=""><div class="grow"><b>${esc(n.name)}</b>：需要 ${icon(q.item, 'sm')}${esc(G.ITEMS[q.item].name)} ×${q.n} <span class="muted">（持有 ${G.countAny(q.item)}）</span><small class="muted">報酬 ${q.reward} 龍門幣・信賴 +6%・期限到第 ${q.until} 天</small></div></div>`; }).join('') || '<p class="muted">目前沒有委託。明天再來看看吧。</p>'}</div><p class="muted">備齊物品後，直接找委託人交談即可交付。</p>`;
function panel(title, body, cls = '') {
  return `<div class="panel ${cls}"><header><h2>${title}</h2><button class="x" data-act="close" aria-label="關閉">✕</button></header><div class="body">${body}</div></div>`;
}
function invGrid(filter, act) {
  return `<div class="grid">${S().inv.map((sl, i) => {
    const ok = sl && (!filter || filter(sl));
    return `<button class="slot ${ok ? '' : 'dim'} ${ui.swap === i ? 'sel' : ''}" data-act="${act}" data-i="${i}" ${sl ? `title="${esc(G.ITEMS[sl.id].name)}"` : ''}>${sl ? icon(sl.id) : ''}${sl && sl.n > 1 ? `<i class="n">${sl.n}</i>` : ''}</button>`;
  }).join('')}</div>`;
}
const needHtml = need => { const count=id=>openName==='craft'||openName==='pen'?G.craftCount(id):G.count(id); return need.map(([id, n]) => `<span class="need ${count(id) >= n ? 'ok' : 'no'}">${icon(id, 'sm')}${esc(G.ITEMS[id].name)} ${count(id)}/${n}</span>`).join(''); };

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
        <ul class="tips"><li><b>移動</b>：WASD／方向鍵；按住 Shift 跑步、Caps Lock 切換慢行（手機橫放，按住螢幕左半邊拖曳，輕推＝慢慢走）</li><li><b>使用工具</b>：空白鍵或滑鼠左鍵（對準前方一格）</li><li><b>互動／交談／收成</b>：E 或滑鼠右鍵</li><li><b>轉動視角</b>：滑鼠拖曳（手機在螢幕右半邊滑動）；<b>縮放</b>：滾輪（手機雙指）；Z／C 轉 45°、X 回到預設視角</li><li><b>切換工具</b>：按住 Q 開啟工具輪盤，放開裝備選中的物品（手機點右邊的手持泡泡）；右上角功能列：背包 I、任務 L、幹員 O、技能 U、圖鑑 N、指南 G、地圖 M、說明 H</li><li>到池塘或噴泉旁使用澆水壺可裝水；作物要<b>每天澆水</b>才會長大</li><li><b>幹員相處</b>：交談時選「一起做點事」，不用交道具；按 O 可查看相處記錄。</li><li>把收成放進宿舍旁的<b>貿易站出貨箱</b>，隔天早上結算龍門幣</li><li>拿<b>釣竿</b>面向池塘使用可以釣魚；在背包（I）查看<b>技能、圖鑑、基建派駐</b></li></ul>
        <button class="primary wide" data-act="close">開始工作！</button>`, 'narrow');
      break;
    case 'help':
      h = panel('操作說明', `<ul class="tips"><li><b>移動</b>：WASD／方向鍵；按住 <b>Shift 跑步</b>、<b>Caps Lock 切換慢行</b>（捕蟲用）；手機橫放，按住螢幕<b>左半邊</b>任意位置拖曳（浮動搖桿）</li><li><b>手機按鈕</b>：右下「使用」＝使用工具、「互動」＝交談／收成；右上「全螢幕」可切換全螢幕</li><li><b>使用工具</b>：空白鍵／J／滑鼠左鍵。滑鼠指向身邊的格子可以直接指定目標</li><li><b>互動</b>：E／K／滑鼠右鍵——交談、開門、收成、出貨</li><li><b>轉動視角</b>：按住滑鼠拖曳（左右轉、上下調俯角）；手機在螢幕<b>右半邊</b>滑動</li><li><b>鏡頭遠近</b>：滾輪或 －／＝；手機雙指縮放</li><li><b>Z／C</b>：視角左右轉 45°；<b>X</b>：回到預設視角。移動方向會跟著鏡頭</li><li><b>工具輪盤</b>：按住 Q 開啟、移到物品、放開裝備（手機點手持泡泡選擇）；數字鍵 1～9、Shift＋滾輪快速切換</li><li><b>右上角功能列</b>：背包 I（或 Tab）、任務 L、幹員 O、技能 U、圖鑑 N、指南 G、地圖 M、說明 H、選單 Esc；同一個鍵再按一次關閉，開著時按別的鍵直接切換。功能列下方的任務欄會顯示還沒完成的每日目標，點一下就能打開</li><li><b>躡手躡腳</b>：Caps Lock 開啟慢行（手機輕推搖桿），捕蟲時不容易嚇跑</li></ul>
        <h3>農務</h3><ul class="tips"><li>鋤頭翻土 → 選種子對耕地使用 → 每天澆水 → 成熟後按互動收成</li><li>雨天會自動澆水；自動灑水器每天早上澆上下左右 4 格，營養液噴灑器澆周圍 8 格</li><li>作物都是生息演算的食材：稻穀、魔甘草、木屑菌、野紅角；森林的灌木叢還能採到羽獸蛋，運氣好有乳香腺</li><li>沒種東西又乾著的耕地，過夜可能變回草地</li></ul>
        <h3>理智</h3><ul class="tips"><li>使用工具會消耗理智，吃餅乾或調味乾糧可以回復，其他料理提供限時增益；理智耗盡時無法使用耗體力的工具</li><li>只有真的有效果的動作才扣理智：揮空、敲不動的岩石、防風林、已經濕的耕地都不會扣</li><li>凌晨 2:00 前一定要回宿舍睡覺，否則會昏倒並被扣醫療費</li><li>醫療部可以付 100 龍門幣回復 50 理智（每天一次）</li></ul>
        <h3>幹員</h3><ul class="tips"><li>每天交談一次 +3% 信賴；送喜歡的禮物信賴大增</li><li>信賴達 50%／100%／150%／200% 會收到回禮</li><li>委託板上的委託可以直接找本人交付</li><li>信賴 ${G.ASSIGN_MIN_TRUST}% 以上可以<b>派駐</b>到農場（自動澆水）、製造站（每天產出材料）、貿易站（出貨加價）</li></ul>
        <h3>釣魚</h3><ul class="tips"><li>拿釣竿面向池塘使用 → 浮標劇烈晃動時按「使用」→ <b>按住</b>讓綠框上升、放開下降，罩住魚直到進度條滿</li><li>有些魚只在夜晚或雨天比較常出現，技能等級高才釣得到稀有魚</li></ul>
        <h3>商人與市集</h3><ul class="tips"><li>沿著大路往東走就是<b>市集</b>，有 10 位商人：調香師（種苗、觀賞植物）、古米（料理、食譜卡）、年（工具升級）、梅爾（灌溉、抽水泵、捕獵籠、設計圖）、艾雅法拉（礦脈分佈圖、尋寶儀）……</li><li>有些商人只在特定日子出現：可頌（週二四六家具型錄）、拜松（週一三五兩倍收購）、暗索（週五六晚上的黑市）、夕（週日廣場畫攤）、斯卡蒂（週三六海邊漁具）</li><li>地圖（M）可以看到今天誰有營業</li></ul>
        <h3>捕蟲與海釣</h3><ul class="tips"><li>拿捕蟲網對著前方的小蟲使用。走太快靠近會把牠們嚇跑，Caps Lock 開啟慢行（按住 Shift 跑步更容易嚇跑）</li><li>草地、農田、森林、礦區、海灘各有不同的蟲，雨天和夜晚還有限定種類</li><li>在南邊海岸或棧橋拋竿可以釣到海洋生物；池塘只有岩殼蟹、反殼龜這類淡水生物，海嗣都在海裡</li></ul>
        <h3>生息演算設施</h3><ul class="tips"><li><b>獸欄</b>：用捕獵籠（放在森林／草原／沙灘／礦區過夜）抓到狩獵物，對著獸欄使用放進去。每天摸摸、餵馴獸口糧，會產出圓圓肉片、帶骨腿肉、蟹鉗、羽獸蛋等食材</li><li><b>蟹蟹抽水泵</b>放在水邊每天採 3 份清水；<b>冶鑄台</b>用清水＋鐵礦石／石材／木材隔夜熔成粗製赤金；種植箱、全自動站每天自動產出。設施頭上浮著圖示就是可以收取了</li><li><b>礦脈分佈圖</b>：巨大岩石、奇異礦脈、澄亮礦脈要先向艾雅法拉買分佈圖才能開採</li></ul>
        <h3>挖寶、委託與節慶</h3><ul class="tips"><li>每天地圖上會埋 3 個<b>埋沒金屬箱</b>，走近時地面會出現裂痕，用鋤頭挖開；熒光棒標出附近 10 格、尋寶儀標出全部</li><li>委託板的<b>補給委託</b>可以分次交東西，交齊一組換設施或遺物；遺物會永久生效（終端的「遺物」分頁）</li><li>每個<b>週日</b> 9:00～16:00 輪流舉辦<b>環廊源石蟲慶典</b>（到廣場噴泉西側登記源石蟲）和<b>海岸釣魚大會</b>（大會時間釣魚自動計分）</li></ul>
        <h3>季節與每天的小驚喜</h3><ul class="tips"><li><b>季節</b>（星露谷）：春夏秋冬各 28 天，景色會跟著變。每種作物有當季，非當季種植長得慢一倍；換季時後勤部會寄信說明</li><li><b>每日目標</b>（動森里程任務）：終端「今日」分頁有 3 個小目標，達成拿龍門幣，全部完成再送駄獸盲盒</li><li><b>今日運勢</b>（星露谷占卜）：運氣好時搖樹、金錢石、漂流瓶都更大方</li><li><b>搖樹</b>（動森）：面向樹按互動，每棵樹每天一次，可能掉樹枝、錢袋、羽獸蛋甚至家具</li><li><b>金錢石</b>（動森）：每天有一顆石頭用十字鎬敲會掉龍門幣，最多 8 下</li><li><b>漂流瓶</b>（動森）：海邊偶爾漂來瓶子，裡面有紙條、料理做法或小禮物</li><li><b>流星</b>（動森）：晴朗的夜晚可能有流星雨，看到流星時按互動許願，隔天海灘會出現晶瑩碎片</li><li><b>信箱</b>（兩者）：宿舍旁的信箱，旗子立起來就是有新信；信賴高的幹員會寄信和小禮物</li></ul>
        <h3>家具與休息</h3><ul class="tips"><li>雜貨店、可頌的型錄、夕的畫攤都能買家具，擺在任何空地；舒適度越高，理智上限越高</li><li>坐在廣場或自己擺的長椅上，理智會慢慢回復；戶外烤爐可以直接製作料理</li></ul>
        <h3>技能與圖鑑</h3><ul class="tips"><li>農耕、採礦、採集、釣魚各有等級，升級會提高產量並讓理智上限 +2</li><li>取得新物品會登錄圖鑑，收集達 ${G.DEX_REWARDS.map(r => r.n).join('／')} 種有獎勵</li></ul>`, 'narrow');
      break;
    case 'menu':
      h = panel('選單／設定', `<div class="menu"><button class="primary" data-act="close">繼續遊戲</button><button data-act="open" data-n="help">操作說明</button><button data-act="save">立即存檔</button><button class="danger" data-act="reset">開始新的生活（刪除存檔）</button></div>
        <p class="note">遊戲會在每晚睡覺時與每 30 秒自動存檔（存在這台裝置的瀏覽器內）。<br>美術素材 © Hypergryph／鷹角網絡，取自 PRTS 與 ArknightsGameResource，本作為非營利同人作品。</p>`, 'narrow');
      break;
    case 'inv': {
      const tab = ui.invTab || 'bag', cat = catOf(tab);
      (ui.lastTab ||= {})[cat.k] = tab;
      const tabs = `<nav class="cats">${CATS.map(c => `<button class="${c === cat ? 'on' : ''}" data-act="invcat" data-t="${c.k}" title="${c.n}（${c.key}）">${ICO[c.k]}<span>${c.n}</span><kbd>${c.key}</kbd></button>`).join('')}</nav>`
        + (cat.tabs.length > 1 ? `<nav class="tabs">${cat.tabs.map(([k, n]) => `<button class="${tab === k ? 'on' : ''}" data-act="invtab" data-t="${k}">${n}</button>`).join('')}</nav>` : '');
      let b = '';
      const life = tab==='companions'?companionJournal(G,esc):tab === 'req' ? null : lifePanel(tab,G,ui,icon,esc);
      if (life !== null) b=life;
      else if (tab === 'req') b = reqHtml(s);
      else if (tab === 'bag') {
        const sl = ui.pick != null ? s.inv[ui.pick] : G.selected();
        const it = sl && G.ITEMS[sl.id];
        const held = sl && s.hold === sl.id;
        b = `<div class="inventory-layout"><section><div class="grid pocket">${s.inv.map((v, i) => `<button class="slot ${v && v.id === sl?.id ? 'sel' : ''} ${v && s.hold === v.id ? 'held' : ''}" data-act="pick" data-i="${i}" ${v ? `data-drag-item="${v.id}" title="${esc(G.ITEMS[v.id].name)}"` : ''}>${v ? icon(v.id) : ''}${v && v.n > 1 ? `<i class="n">${v.n}</i>` : ''}</button>`).join('')}</div>
        <div class="detail">${it ? `${icon(sl.id)}<div class="grow"><b>${esc(it.name)}</b>${it.sell ? ` <span class="muted">售價 ${G.salePrice(sl.id)}</span>` : ''}${it.comfort ? ` <span class="muted">舒適度 +${it.comfort}</span>` : ''}<div>${guideHtml(G,sl.id,esc)}${foodInline(G,sl.id,esc)}</div>
          <div class="row left">${held ? '<span class="tag">手上拿著</span><button data-act="unhold">收起來</button>' : `<button class="primary" data-act="hold" data-id="${sl.id}">拿在手上</button>`}${it.type==='food'||G.FOOD_BUFFS[sl.id]?foodButton(G,sl.id,esc):''}</div></div>` : '<p class="muted">點選口袋裡的東西，可以拿在手上或直接吃掉。按住 Q、移到物品上再放開即可裝備；手機點左下手持圖示。右側可拖曳配置輪盤。</p>'}</div>
        <div class="row left"><button data-act="sortbag">整理口袋</button><button data-act="tolifetab" data-t="storage">倉庫收納</button></div><div class="stats">信賴：${G.npcs.map(a => `<span title="${esc(a.def.name)}"><img src="assets/avatar/${a.def.char}.png" alt="">${s.npc[a.def.id].trust}%</span>`).join('')}</div></section>${configWheelHtml()}</div>`;
      } else if (tab === 'story') {
        b = G.storyHtml(esc);
      } else if (tab === 'today') {
        const [lt, ld] = G.luckText(), T = s.tasks;
        b = `<div class="li"><div class="grow"><b>${G.SEASONS[G.season()]}季・第 ${G.seasonDay()} 天</b> <span class="muted">一季 28 天</span><small class="muted">當季作物：${Object.values(G.CROPS).filter(c => c.seasons?.includes(G.season())).map(c => esc(c.name)).join('、')}（非當季也能種，但長得慢一倍）</small></div></div>
        <div class="li"><div class="grow"><b>今日運勢：${lt}</b><small class="muted">${esc(ld)}</small></div></div>
        <h3>每日目標 ${T ? T.list.filter(t => t.got >= t.n).length : 0}/3 <span class="muted">全部達成可得 ${esc(G.ITEMS.box.name)}</span></h3>
        <div class="list">${(T?.list || []).map(t => `<div class="li ${t.got >= t.n ? 'dim' : ''}"><div class="grow"><b>${esc(t.text)}</b> <span class="muted">${t.got}/${t.n}・獎勵 ${t.r} 龍門幣</span><div class="xp"><i style="width:${t.got / t.n * 100}%"></i></div></div>${t.got >= t.n ? '<span class="tag">完成</span>' : ''}</div>`).join('')}</div>
        <p class="muted">每天還有這些小驚喜：一顆敲了會掉龍門幣的「金錢石」、每棵樹每天可以搖一次、海邊偶爾漂來漂流瓶、晴朗的夜晚可能有流星（看到時按互動許願）、宿舍旁的信箱會收到幹員的信。</p>`;
      } else if (tab === 'relic') {        const all = Object.keys(G.ITEMS).filter(id => G.ITEMS[id].type === 'relic' || G.ITEMS[id].type === 'permit');
        b = `<p class="muted">遺物與分佈圖拿到就會一直生效，不佔口袋。遺物可以從埋沒金屬箱、補給委託取得；分佈圖向艾雅法拉購買。</p><div class="list">${all.map(id => { const it = G.ITEMS[id], got = s.relics.includes(id); return `<div class="li ${got ? '' : 'dim'}">${got ? icon(id) : '<span class="ic unk"></span>'}<div class="grow"><b>${got ? esc(it.name) : '？？？'}</b> <span class="muted">${it.type === 'relic' ? '遺物' : '分佈圖'}</span><small class="muted">${got || it.type === 'permit' ? esc(it.desc) : '尚未取得'}</small></div>${got ? '<span class="tag">生效中</span>' : ''}</div>`; }).join('')}</div>`;
      } else {
        b = assignHtml(null);
      }
      h = panel(`羅德島終端 · ${cat.n}`, tabs + b, 'wide');
      break;
    }
    case 'assign':
      h = panel(`派駐 · ${esc(openArg.def.name)}`, assignHtml(openArg.def.id), 'narrow');
      break;
    case 'sleep':
      h = panel('睡覺', `<p>要在床上休息到明天嗎？<br><span class="muted">今天放進出貨箱的物品會在睡覺後結算。</span></p><div class="row"><button class="primary" data-act="sleep">睡覺</button><button data-act="close">再等等</button></div>`, 'narrow');
      break;
    case 'clinic':
      h = panel('醫療部', `<p>凱爾希從文件中抬起頭。「理智不足？付費治療，一天一次。」</p><p class="muted">花費 100 龍門幣，回復 50 理智。</p>${ui.clinicMsg ? `<p class="say">${esc(ui.clinicMsg)}</p>` : ''}<div class="row"><button class="primary" data-act="heal">接受治療</button><button data-act="close">離開</button></div>`, 'narrow');
      break;
    case 'craft':
      h = panel('製造站', `<p class="muted">材料數量包含口袋與倉庫，製作時自動取料。成品放入口袋。</p><div class="list">${s.craftOut?.length ? `<div class="li out"><div class="grow"><b>派駐幹員的產物</b><div class="needs">${s.craftOut.map(([id, n]) => `<span class="need ok">${icon(id, 'sm')}${esc(G.ITEMS[id].name)} ×${n}</span>`).join('')}</div></div><button class="primary" data-act="collect">領取</button></div>` : ''}</div>${storeHtml('craft', G.RECIPES.map((r, i) => {
        const it = G.ITEMS[r.out], lk = r.lock && !s.unlocked.includes(r.lock), max = lk ? 0 : Math.min(99, ...r.need.map(([id, n]) => Math.floor(G.craftCount(id) / n)));
        const seller = lk ? G.NPCS.find(n => n.id === G.UNLOCKS[r.lock][1]) : null;
        return { key: 'r' + i, id: r.out, name: it.name, cat: catName(r.out), lock: lk ? '未學會' : '', ok: max > 0, tag: lk ? '未學會' : max ? `可做 ${max}` : '材料不足',
          detail: st => dHead(r.out, `${catName(r.out)}・持有 ${G.count(r.out)}${r.n > 1 ? `・每次產出 ${r.n} 個` : ''}`) + `<p class="dlabel">所需材料${lk ? '' : `（×${Math.min(st.q, Math.max(1, max))}）`}</p><div class="needs">${needHtml(r.need)}</div>`
            + (lk ? `<p class="muted">配方由${esc(seller.name)}販售（${G.UNLOCKS[r.lock][0]} 龍門幣）。</p>` : `${max > 1 ? qtyHtml('craft', st, max) : ''}<button class="primary wide" data-act="craftn" data-i="${i}" data-n="${max > 1 ? st.q : 1}" ${max ? '' : 'disabled'}>${max ? '製造' : '材料不足'}</button>`) };
      }), { only: '可製造' })}`, 'wide');
      break;
    case 'shop': {
      if (ui.tab !== 'sell' && ui.tab !== 'future' && ui.tab !== 'furni') ui.tab = 'buy';
      const tabs = `<nav class="tabs">${[['buy', '購買'], ['furni', '家具型錄'], ['sell', '出售'], ['future', '期貨']].map(([k, n]) => `<button class="${ui.tab === k ? 'on' : ''}" data-act="tab" data-t="${k}">${n}</button>`).join('')}<span class="grow"></span>${gold(s.money)}</nav>`;
      let b = '';
      if (ui.tab === 'buy') {
        const list = [...G.SHOP.map(e => buyEntry('shop', e.id, G.priceOf(e.id), 'buy', s.day < e.unlock ? { lock: `第 ${e.unlock} 天`, lockText: `第 ${e.unlock} 天開始販售。` } : {})),
          ...G.FURNITURE.filter(id => !G.SHOP.some(e => e.id === id)).map(id => buyEntry('shop', id, G.priceOf(id), 'buy'))];
        b = storeHtml('shop', list, { only: '買得起' }) + `<p class="muted">家具擺在空地上可以提高舒適度（目前 ${G.comfort()}），用十字鎬收回。工具升級請到市集「年的鍛造鋪」，更多種子在「調香師的花圃」。</p>`;
      } else if (ui.tab === 'furni') {
        b = furniCatalogHtml(G, ui, { buyEntry, storeHtml, esc });
      } else if (ui.tab === 'future') {
        // 動森大頭菜：週日上午買進，週一～週六看行情賣出
        const t = G.turnipSync(), slot = G.turnipSlot(), now = G.turnipPrice(), have = G.count('ori_future');
        const days = ['一', '二', '三', '四', '五', '六'];
        const cells = t.prices.map((p, i) => { const known = slot >= 0 && i <= slot; return `<div class="tp${i === slot ? ' now' : ''}"><small>週${days[i >> 1]}${i & 1 ? '下午' : '上午'}</small><b>${known ? p : '？'}</b>${known ? `<i style="height:${Math.min(100, p / 4)}%"></i>` : ''}</div>`; }).join('');
        const canBuy = G.turnipCanBuy(), bundle = G.TURNIP_BUNDLE, cost = t.buy * bundle;
        b = `<div class="turnip"><p>本週買進價：<b>${t.buy}</b> 龍門幣／份${t.bought ? `　已買 ${t.bought} 份（花費 ${t.spent}）` : ''}</p>
          <p>現在收購價：<b class="${now > t.buy ? 'up' : 'down'}">${slot < 0 ? '週日不收購' : now}</b>　持有 ${have} 份${have && now ? `（可換 ${now * have} 龍門幣）` : ''}</p>
          <div class="tchart">${cells}</div>
          <div class="row">${[1, 5, 10].map(k => `<button ${canBuy && s.money >= cost * k ? '' : 'disabled'} data-act="turnipbuy" data-n="${k}">買 ${bundle * k} 份（${cost * k}）</button>`).join('')}
          <button class="primary" ${have && now ? '' : 'disabled'} data-act="turnipsell">全部賣出</button></div>
          <p class="muted">週日 12:00 前販售，每 ${bundle} 份一組；週一到週六每天上午、下午各換一次價格，走勢有波動、遞減、小高峰、大高峰四種。下週日沒賣掉就會過期。期貨不能放進出貨箱。</p></div>`;
      } else b = sellHtml('shopsell', sl => G.ITEMS[sl.id].sell ? G.salePrice(sl.id) : 0, 'sellone', '也可以放進出貨箱，隔天結算（價格相同）。');
      h = panel('雜貨店 · 傑西卡代管', tabs + b, 'wide');
      break;
    }
    case 'bin': {
      const total = s.bin.reduce((a, b) => a + G.salePrice(b.id) * b.n, 0);
      h = panel('貿易站出貨箱', `<p class="muted">選擇要出貨的物品與數量，睡覺後由德克薩斯送出並結算。</p>${pickHtml('bin', sl => G.ITEMS[sl.id].sell, sl => `${gold(G.salePrice(sl.id))} ×${sl.n}`, (sl, i, st) => `<div class="dprice"><span>單價</span>${gold(G.salePrice(sl.id))}</div>${qtyHtml('bin', st, sl.n)}<div class="dprice total"><span>預計收入</span>${gold(G.salePrice(sl.id) * st.q)}</div><button class="primary wide" data-act="shipn" data-i="${i}" data-n="${st.q}">放進出貨箱</button>`, { empty: '口袋裡沒有可以出貨的東西。' })}
        <h3>箱內 <span class="muted">預計收入</span> ${gold(total)}</h3><div class="binlist">${s.bin.map((b, i) => `<button class="slot" data-act="unship" data-i="${i}" title="取回">${icon(b.id)}<i class="n">${b.n}</i></button>`).join('') || '<span class="muted">空的</span>'}</div>`, 'wide');
      break;
    }
    case 'board': {
      const bt = ui.btab || 'req';
      const tabs = `<nav class="tabs">${[['req', '幹員委託'], ['bundle', '補給委託'], ['weekly', '每週大型委託']].map(([k, n]) => `<button class="${bt === k ? 'on' : ''}" data-act="btab" data-t="${k}">${n}</button>`).join('')}</nav>`;
      let b;
      if (bt === 'weekly') b=lifePanel('weekly',G,ui,icon,esc);
      else if (bt === 'req') b = reqHtml(s);
      else {
        const doneN = G.BUNDLES.filter(x => G.bundleState(x.id).done).length;
        b = `<p class="muted">羅德島各部門的長期補給需求。把東西交到委託板上（可以分次交），交齊一整組就能領到設施或遺物。全部完成（${doneN}/${G.BUNDLES.length}）還有特別獎勵「紀念」。</p><div class="list">${G.BUNDLES.map(x => { const st = G.bundleState(x.id); return `<div class="li bundle ${st.done ? 'dim' : ''}"><div class="grow"><b>${esc(x.name)}</b> ${st.done ? '<span class="tag">已完成</span>' : ''}<small class="muted">獎勵：${esc(x.text)}</small><div class="needs">${x.need.map(([id, n], idx) => { const got = st.got[id] || 0, full = got >= n; return `<button class="need ${full ? 'ok' : G.countAny(id) ? 'can' : 'no'}" ${full || !G.countAny(id) ? 'disabled' : ''} data-act="bgive" data-id="${x.id}" data-i="${idx}" title="${full ? '已交齊' : '點擊交付'}">${icon(id, 'sm')}${esc(G.ITEMS[id].name)} ${got}/${n}</button>`; }).join('')}</div></div></div>`; }).join('')}</div>`;
      }
      h = panel('委託板', tabs + b, bt !== 'req' ? 'wide' : 'narrow');
      break;
    }
    case 'note': {
      const n = openArg;
      h = panel(esc(n.title), `<p class="letter">${esc(n.text).replace(/\n/g, '<br>')}</p>${n.extra ? `<div class="li out">${icon(n.extra.id)}<div class="grow">${esc(n.extra.text)}</div></div>` : ''}<div class="row"><button class="primary" data-act="close">收好</button></div>`, 'narrow');
      break;
    }
    case 'mail': {
      const list = s.mail || [], sel = ui.mail ?? (list.findIndex(m => !m.read) >= 0 ? list.findIndex(m => !m.read) : 0), m0 = list[sel];
      if (m0 && !m0.read) G.readMail(sel);
      h = panel('信箱', list.length ? `<div class="mailbox"><div class="list mails">${list.map((m, i) => `<button class="li ${i === sel ? 'sel' : ''} ${m.read || i === sel ? '' : 'unread'}" data-act="mailsel" data-i="${i}"><div class="grow"><b>${esc(m.from)}</b><small class="muted">第 ${m.day} 天${m.item && !m.got ? '・附有禮物' : ''}</small></div></button>`).join('')}</div>
        <div class="letterbox">${m0 ? `<b>${esc(m0.from)} 的信</b><p class="letter">${esc(m0.text).replace(/\n/g, '<br>')}</p>${m0.item ? `<div class="li out">${icon(m0.item[0])}<div class="grow">${esc(G.ITEMS[m0.item[0]].name)} ×${m0.item[1]}</div>${m0.got ? '<span class="tag">已收下</span>' : `<button class="primary" data-act="mailtake" data-i="${sel}">收下</button>`}</div>` : ''}` : ''}</div></div>` : '<p class="muted">信箱是空的。和幹員的信賴變高後，他們偶爾會寄信來。</p>', 'wide');
      break;
    }
    case 'pen': {      const k = openArg, pid = s.placed[k], def = G.ITEMS[pid], pen = s.pens[k] || [], out = G.machOut(k);
      const animals = s.inv.map((v, i) => [v, i]).filter(([v]) => v && G.ITEMS[v.id].type === 'animal');
      h = panel(esc(def.name), `<p class="muted">${esc(def.desc)} 每天摸摸牠們、餵馴獸口糧，好感越高越容易產出食材。拆卸會退還本體、動物與產物；放不下的送入倉庫。</p><button data-act="penrecover">拆卸並回收全部</button>
        ${out ? `<div class="li out"><div class="grow"><b>今天的產物</b><div class="needs">${Object.entries(out).map(([id, n]) => `<span class="need ok">${icon(id, 'sm')}${esc(G.ITEMS[id].name)} ×${n}</span>`).join('')}</div></div><button class="primary" data-act="pencol">收取</button></div>` : ''}
        <div class="list">${pen.map((a, i) => { const d = G.ANIMALS[a.id]; return `<div class="li">${icon(a.id)}<div class="grow"><b>${esc(d.name)}</b> <span class="hearts" title="好感 ${a.love}">${'♥'.repeat(G.animalHearts(a))}<span class="muted">${'♡'.repeat(5 - G.animalHearts(a))}</span></span> <span class="muted">${{hungry:'肚子餓',happy:'很開心',ok:'普通'}[G.animalMood(a)]}${a.fed === s.day ? '・今天吃飽了' : ''}${a.born ? '・獸欄出生' : ''}</span><div class="xp"><i style="width:${a.love}%"></i></div></div><button ${a.pet === s.day ? 'disabled' : ''} data-act="penpet" data-i="${i}">${a.pet === s.day ? '摸過了' : '摸摸'}</button><button data-act="penrel" data-i="${i}">放回背包</button></div>`; }).join('') || '<p class="muted">獸欄是空的。用捕獵籠抓到狩獵物後，在這裡放進來。</p>'}</div>
        <div class="row left"><button ${pen.length && G.count('feed') ? '' : 'disabled'} data-act="penfeed">餵馴獸口糧（持有 ${G.count('feed')}）</button><span class="muted">${pen.length}/${G.penCap(k)} 隻</span></div>${(()=>{const lv=G.penLv(k),up=G.penUpgradeNext(k);return `<div class="li"><div class="grow"><b>獸欄設施 Lv${lv}</b>${lv>=1?' <span class="tag">自動餵食槽</span>':''}${lv>=2?' <span class="tag">擴建</span>':''}${up?`<small class="muted">下一級「${esc(up.name)}」：${esc(up.text)}</small><div class="needs">${needHtml(up.need)}</div>`:'<small class="muted">已升到最高級。</small>'}</div>${up?`<button class="primary" ${s.money>=up.money&&up.need.every(([id,n])=>G.craftCount(id)>=n)?'':'disabled'} data-act="penup">升級（${up.money.toLocaleString()} 龍門幣）</button>`:''}</div>`;})()}<p class="muted">兩隻同種、好感 60 以上的狩獵物，在獸欄有空位時偶爾會生下小寶寶。好感越高，產物越容易是銀星、金星品質；沒吃飯的話會不開心，產量和好感都會下降。</p>
        ${animals.length && pen.length < G.penCap(k) ? `<h3>放進獸欄</h3><div class="grid">${animals.map(([v, i]) => `<button class="slot" data-act="penadd" data-i="${i}" title="${esc(G.ITEMS[v.id].name)}">${icon(v.id)}${v.n > 1 ? `<i class="n">${v.n}</i>` : ''}</button>`).join('')}</div>` : ''}`, 'narrow');
      break;
    }
    case 'fest': {
      const f = G.festToday(), st = G.festState();
      if (!f) { h = panel('節慶', '<p>今天沒有節慶。</p>', 'narrow'); break; }
      h = panel(esc(f.name), `<p>${esc(f.desc)}</p><h3>目前 ${st.pts} 分</h3><div class="miles">${f.prizes.map(([th, [id, n]]) => `<span class="${st.got.includes(th) ? 'ok' : st.pts >= th ? '' : 'no'}">${th} 分：${icon(id, 'sm')}${esc(G.ITEMS[id].name)} ×${n}${st.got.includes(th) ? ' ✓' : ''}</span>`).join('')}</div>
        ${f.id === 'bugfest' && G.festOn()?.id==='bugfest' ? `<p class="muted">選擇口袋裡的源石蟲登記（整疊一起登記，依售價計分；登記後蟲會交給慶典）：</p>${pickHtml('fest', sl => G.ITEMS[sl.id].fest, sl => `${G.ITEMS[sl.id].sell * sl.n} 分`, (sl, i) => `<div class="dprice total"><span>整疊 ×${sl.n} 可得</span><b>${G.ITEMS[sl.id].sell * sl.n} 分</b></div><button class="primary wide" data-act="festreg" data-i="${i}">登記</button>`, { empty: '口袋裡沒有源石蟲。' })}` : f.id==='bugfest' ? '<p class="muted">登記時間為 09:00～16:00，目前不受理；捕獲物會留在口袋。</p>' : '<p class="muted">大會時間內，在池塘或海邊釣到的每條魚都會依售價自動計分。</p>'}`, 'narrow');
      break;
    }
    case 'talk': {
      const a = openArg, d = a.def, r = s.npc[d.id], q = G.requestFor(d.id);
      const t = ui.talk;
      let body;
      if (ui.giftMode) body = `<p class="muted">選擇要送給${esc(d.name)}的禮物（每位幹員每天一次）：原料基礎＋2%、加工品＋4%、料理＋6%；喜歡再＋2%、最喜歡再＋4%，不喜歡固定－2%。品質與售價不額外加分，信賴上限 200%。工具、設施、藍圖等功能道具不能送。</p>${pickHtml('gift', sl => G.giftPreview(a,sl.id).allowed, sl => {const p=G.giftPreview(a,sl.id);return `×${sl.n} · ${p.label} · 預計信賴 ${p.delta>=0?'+':''}${p.delta}%`;}, (sl, i) => {const p=G.giftPreview(a,sl.id);return `<p class="dlabel">${p.label} · 預計信賴 ${p.delta>=0?'+':''}${p.delta}%</p><button class="primary wide" data-act="gift" data-i="${i}">送給${esc(d.name)}（${p.delta>=0?'+':''}${p.delta}%）</button>`;})}<div class="row"><button data-act="nogift">算了</button></div>`;
      else body = `<p class="say">${esc(t.text)}</p>${(t.msgs || []).map(x => `<p class="reward">★ ${esc(x)}</p>`).join('')}
        <div class="row">${r.gift !== s.day ? '<button data-act="giftmode">送禮</button>' : '<span class="tag">今日已送禮 · 過夜後可再送</span>'}${q ? `<button ${G.countAny(q.item) >= q.n ? '' : 'disabled'} data-act="deliver">交付委託（${esc(G.ITEMS[q.item].name)} ${G.countAny(q.item)}/${q.n}）</button>` : ''}${d.shop ? '<button data-act="open" data-n="shop">看看商品</button>' : ''}${d.m ? (G.merchantOpen(d) ? '<button class="primary" data-act="tomerchant">看看商品</button>' : '') : ''}${d.id === 'kaltsit' ? '<button data-act="open" data-n="clinic">接受治療</button>' : ''}${!d.shop && !d.m && d.id !== 'kaltsit' ? `<button data-act="toassign">派駐${s.assign[d.id] ? '（' + esc(G.STATIONS[s.assign[d.id]].name) + '）' : ''}</button>` : ''}${G.COMPANION_ACTIVITIES[d.id]?'<button data-act="companionopen" data-id="'+d.id+'">一起做點事</button>':''}${G.OUTING_PERSONAS[d.id]?'<button data-act="outingopen" data-id="'+d.id+'">邀請同行／互動</button>':''}<button data-act="mealopen" data-id="${d.id}">一起用餐</button><button data-act="open" data-n="companions">相處記錄</button><button data-act="more">聊聊</button><button class="primary" data-act="close">再見</button></div>`;
      h = `<div class="panel talk"><div class="who"><img src="assets/avatar/${d.char}.png" alt=""><b>${esc(d.name)}</b><div class="trust"><i style="width:${r.trust / 2}%"></i></div><small>信賴 ${r.trust}%</small></div><div class="body">${body}</div></div>`;
      break;
    }
    case 'merchant': {
      const a = openArg, d = a.def, m = d.m;
      const canSell = m.kind === 'buyer' || !!m.buys;
      // 上一位商人停在「出售」時，換到沒有收購的商人要退回商品頁，否則讀不到 m.buys
      const tab = ui.mtab === 'sell' && canSell && m.kind !== 'buyer' ? 'sell' : 'buy';
      const tabs = `<nav class="tabs">${[['buy', m.kind === 'buyer' ? '收購清單' : m.kind === 'upgrade' ? '鍛造' : '商品'], ...(canSell && m.kind !== 'buyer' ? [['sell', '出售']] : [])].map(([k, n]) => `<button class="${tab === k ? 'on' : ''}" data-act="mtab" data-t="${k}">${n}</button>`).join('')}<span class="grow"></span>${gold(s.money)}</nav>`;
      let b = '';
      const sc = 'm_' + d.id;
      if (tab === 'sell') {
        b = sellHtml(sc + 's', sl => { const k = G.buyMult(d, sl.id); return k > 0 ? Math.round(G.salePrice(sl.id) * k) : 0; }, 'msell', `${esc(d.name)}收購：${m.buys.types ? m.buys.types.map(x => ({ crop: '食材', meat: '肉類', fish: '漁獲', mat: '礦物與材料' }[x] || x)).join('、') : ''}${m.buys.ids ? m.buys.ids.map(x => G.ITEMS[x].name).join('、') : ''}，價格 ×${(m.buys.mult + .1 * G.merchantTier(d)).toFixed(2)}${G.merchantTier(d) ? '（熟客加成）' : '；信賴 50／100 起收購價更高、商品打折'}。`);
      } else {
        const list = [];
        if (m.kind === 'buyer') for (const id of G.wanted(d)) {
          const n = G.count(id), v = Math.round(G.salePrice(id) * G.buyMult(d, id));
          list.push({ key: 'w' + id, id, name: G.ITEMS[id].name, cat: '收購', ok: n > 0, tag: `${gold(v)} ×${n}`,
            detail: () => dHead(id, `今日收購・持有 ${n}`) + `<div class="dprice"><span>收購價（×${G.buyMult(d, id)}）</span>${gold(v)}</div><div class="dprice total"><span>全部賣出可得</span>${gold(v * n)}</div><button class="primary wide" data-act="msellid" data-id="${id}" ${n ? '' : 'disabled'}>${n ? '全部賣出' : '身上沒有'}</button>` });
        }
        for (const e of G.merchantStock(d)) list.push(buyEntry(sc, e.id, e.price, 'mbuy'));
        for (const u of m.unlocks || []) {
          const [price] = G.UNLOCKS[u], got = s.unlocked.includes(u), kind = d.id === 'skadi' ? '漁具配方' : m.kind === 'shop' && d.id === 'mayer' ? '設計圖' : '食譜卡', p = price;
          list.push({ key: 'u' + u, id: u, name: G.ITEMS[u].name, cat: '配方', lock: got ? '已學會' : '', ok: !got && s.money >= p, tag: got ? '已學會' : gold(p),
            detail: () => dHead(u, `${kind}・學會後可在製造站製作`) + `<p class="dlabel">所需材料</p><div class="needs">${needHtml(G.RECIPES.find(r => r.lock === u).need)}</div><div class="dprice"><span>價格</span>${gold(p)}</div>${got ? '<p class="muted">已經學會了。</p>' : `<button class="primary wide" data-act="unlock" data-id="${u}" ${s.money >= p ? '' : 'disabled'}>${s.money >= p ? '購買' : '龍門幣不足'}</button>`}` });
        }
        for (const tl of m.upgrades || []) {
          const lv = s.tools[tl] || 0, up = G.UPGRADES[tl][lv], has = G.count(tl) > 0;
          const can = up && has && s.money >= up.cost && up.mats.every(([id, n]) => G.count(id) >= n);
          list.push({ key: 't' + tl, id: tl, name: G.ITEMS[tl].name, cat: '鍛造', lock: up ? '' : '最高階', ok: can, tag: up ? `${lv} 階 → ${lv + 1}` : '最高階',
            detail: () => dHead(tl, `目前 ${lv} 階`) + (up ? `<p class="dlabel">升級為 ${esc(up.name)}</p><p class="desc">${esc(up.desc)}</p><div class="needs">${needHtml(up.mats)}</div><div class="dprice"><span>工錢</span>${gold(up.cost)}</div><button class="primary wide" data-act="up" data-t="${tl}" ${can ? '' : 'disabled'}>${!has ? '身上沒有這個工具' : can ? '升級' : '材料或龍門幣不足'}</button>` : '<p class="muted">已經升到最高階了。</p>') });
        }
        b = `${ui.msg ? `<p class="say">${esc(ui.msg)}</p>` : ''}${list.length ? storeHtml(sc, list, m.kind === 'buyer' ? {} : { only: '買得起' }) : '<p class="muted">今天沒有商品。</p>'}`;
      }
      h = `<div class="panel wide merchant"><header><img class="av" src="assets/avatar/${d.char}.png" alt=""><h2>${esc(m.title)}<small>${esc(d.name)}・${esc(G.scheduleText(d))}</small></h2><button class="x" data-act="close" aria-label="關閉">✕</button></header><div class="body">${tabs}${b}</div></div>`;
      break;
    }
    case 'visitor': {
      const v=G.VISITORS.find(v=>v.id===openArg);
      h=panel((v?.name||'流動商人')+' · 限時攤位',visitorPanel(G,openArg,icon,esc),'wide');
      break;
    }
    case 'plazatravel': {h=panel('傳送至中央廣場？','<p>是否返回中央生活商圈的廣場？免費，不會推進遊戲時間。其他地區目前不開放傳送。</p><div class="row"><button class="primary" data-act="confirmplaza">確認傳送</button><button data-act="open" data-n="map">取消，回到地圖</button></div>','narrow');break;}
    case 'frontier': {h=panel(G.FRONTIER.find(a=>a.id===openArg)?.name||'東部功能地區',frontierPanel(G,openArg,icon,esc),'wide');break;}
    case 'outing': {h=panel('一起散步與家園互動',outingPanel(G,openArg,esc),'wide');break;}
    case 'sharedmeal': {h=panel('一起用餐',mealPanel(G,openArg,esc,icon),'wide');break;}
    case 'mealconfirm': {h=panel('確認分享餐點',mealConfirmPanel(G,openArg,esc,icon),'narrow');break;}
    case 'companion': {h=panel('一起度過一段時間',companionPanel(G,openArg,esc),'wide');break;}
    case 'heart': {h=panel(openArg.title,G.heartHtml(openArg,esc),'narrow');break;}
    case 'companions': {h=panel('相處記錄 · 一起生活',companionJournal(G,esc),'wide');break;}
    case 'companionresult': {h=panel(openArg.name,`<p class="say">${esc(openArg.result.text)}</p><p>${esc(openArg.result.note)}</p>${openArg.result.msgs.map(m=>'<p class="muted">'+esc(m)+'</p>').join('')}<div class="row"><button data-act="companiontalk" data-id="${esc(openArg.id)}">再聊兩句</button><button data-act="open" data-n="companions">查看相處記錄</button><button data-act="close">繼續今天的生活</button></div>`,'narrow');break;}
    case 'dorm': {h=panel('宿舍',dormPanel(G,{icon,esc,needHtml,gold}),'wide');break;}
    case 'home': {h=panel('我的家園 · 自由布景',homePanel(G,ui,icon,esc),'wide');break;}
    case 'food': {h=panel('食用前確認',foodPanel(G,openArg,icon,esc),'narrow');break;}
    case 'expedition': {
      h=panel('郊外巡訪 · '+(G.EXPEDITIONS.find(a=>a.id===openArg)?.name||''),expeditionPanel(G,openArg,icon,esc),'wide');break;
    }
    case 'map': {
      const fac = {}; for (const [, id, ready] of myFacilities()) { const f = fac[id] ||= { n: 0, ready: 0 }; f.n++; if (ready) f.ready++; }
      const facHtml = Object.keys(fac).length ? `<b class="leghead">我的設施</b>${Object.entries(fac).map(([id, f]) => `<span class="${f.ready ? 'ok' : ''}">${icon(id, 'sm')}${esc(G.ITEMS[id].name)} ×${f.n}${f.ready ? ` <small>${f.ready} 個可收取</small>` : ''}</span>`).join('')}<b class="leghead">商人</b>` : '';
      h = panel('羅德島試驗田 · 地圖', `<p class="muted">商店集中在中央環狀市集，宿舍旁是可自由布置的家園。向東新增培育溫室、再生林與療養浴場，多條環路可步行抵達。點擊地圖上的「廣場」可確認返回；其他地區暫不提供傳送。</p><div class="row"><button data-act="open" data-n="home">家園布景</button></div><div class="mapbox"><div class="mapwrap"><div class="map-surface"><canvas id="mapcv" aria-label="區域地圖，可點擊廣場確認傳送"></canvas><button class="map-plaza" data-act="mapplaza" style="left:${64/G.mapInfo.W*100}%;top:${28/G.mapInfo.H*100}%" title="點擊廣場，確認是否傳送" aria-label="地圖上的廣場">廣場</button></div></div><div class="maplegend">${frontierLegend(G,esc)}${expeditionLegend(G,esc)}${visitorLegend(G,esc)}${facHtml}${G.MERCHANTS.map(d => { const op = G.merchantOpen(d); const days = d.m.days.length === 7 ? '每天' : '週' + d.m.days.map(x => '一二三四五六日'[x]).join(''); return `<span class="${op ? 'ok' : 'no'}"><img src="assets/avatar/${d.char}.png" alt="">${esc(d.name)} <small>${op ? '營業中' : days}</small></span>`; }).join('')}</div></div>`, 'wide');
      break;
    }
    case 'museum': {
      // 羅德島資料室（動森博物館）：已捐贈的展品亮起，未捐贈的顯示剪影；口袋裡有可捐的會標出來
      const got = s.museum || [], total = G.museumAll().length, canGive = new Set(s.inv.filter(Boolean).map(v => v.id));
      const groups = G.museumGroups().map(([name, ids]) => `<section class="mgroup"><h3>${name} <span class="muted">${ids.filter(id => got.includes(id)).length}／${ids.length}</span></h3><div class="grid museum">${ids.map(id => {
        const has = got.includes(id), can = !has && canGive.has(id);
        return `<button class="slot ${has ? 'done' : can ? 'can' : 'unk'}" ${can ? `data-act="donate" data-id="${id}"` : ''} title="${esc(has || can || S().seen[id] ? G.ITEMS[id].name : '？？？')}">${icon(id)}${can ? '<i class="n">捐</i>' : ''}</button>`;
      }).join('')}</div></section>`).join('');
      const next = G.MUSEUM_REWARDS.find(r => r.n > got.length);
      h = panel('羅德島資料室 · 收藏展櫃', `<p class="muted">把釣到的魚、捕到的蟲和挖到的礦物捐給資料室，每種一件。亮起的是已收藏的展品，標著「捐」的可以從口袋直接捐贈。</p><div class="row left"><b>收藏 ${got.length}／${total}</b>${next ? `<span class="muted">下一個獎勵：${next.n} 件 → ${esc(next.text)}</span>` : '<span class="tag">全部獎勵已領取</span>'}${canGive.size && G.museumAll().some(id => canGive.has(id) && !got.includes(id)) ? '<button class="primary" data-act="donateall">全部捐贈</button>' : ''}</div>${groups}`, 'wide');
      break;
    }
    case 'summary': {
      const sm = openArg;
      h = panel(`第 ${sm.day} 天結束`, `${sm.lines.map(l => `<p>${esc(l)}</p>`).join('')}<div class="list">${sm.items.map(e => `<div class="li">${icon(e.id)}<div class="grow">${esc(G.ITEMS[e.id].name)} ×${e.n}</div>${gold(e.v)}</div>`).join('') || '<p class="muted">今天沒有出貨。</p>'}</div><h3>出貨收入 ${gold(sm.total)}</h3><button class="primary wide" data-act="close">迎接第 ${sm.day + 1} 天</button>`, 'narrow');
      break;
    }
  }
  m.innerHTML = h;
  if (openName === 'map') drawMap();
}

// 玩家擺放的功能性設施：[格位, 道具id, 是否有產物可收]
const myFacilities = () => Object.entries(S().placed).filter(([, id]) => G.ITEMS[id] && G.ITEMS[id].type !== 'decor').map(([kk, id]) => [kk, id, !!G.machOut(kk)]);
// 地圖：地磚縮圖＋建築、攤位、阿米婭位置
function drawMap() {
  const cv = $('#mapcv'); if (!cv) return;
  const { map, W, H, T, BUILDINGS } = G.mapInfo, k = 8;
  cv.width = W * k; cv.height = H * k;
  const g = cv.getContext('2d');
  const col = { [T.GRASS]: '#6fa556', [T.PATH]: '#d6bd8a', [T.SAND]: '#c7a882', [T.WATER]: '#3a8fc2', [T.FLOOR]: '#d9d9d4' };
  for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) { g.fillStyle = col[map.tiles[z][x]]; g.fillRect(x * k, z * k, k, k); }
  for (const o of map.objs.values()) if (o.type === 'tree' && !o.removed) { g.fillStyle = o.fixed ? '#2f6a3a' : '#3f8a46'; g.beginPath(); g.arc(o.x * k + k / 2, o.z * k + k / 2, k * .42, 0, 7); g.fill(); }
  const s = S();
  for (const kk of Object.keys(s.soil)) { const [x, z] = kk.split(',').map(Number); g.fillStyle = '#7a4f30'; g.fillRect(x * k, z * k, k, k); }
  g.font = 'bold 13px "Noto Sans TC","Microsoft JhengHei",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const label = (txt, x, y, bg) => { const w = g.measureText(txt).width + 10; g.fillStyle = bg; g.fillRect(x - w / 2, y - 9, w, 18); g.fillStyle = '#fff'; g.fillText(txt, x, y); };
  for (const b of BUILDINGS) { g.fillStyle = '#3a3f4a'; g.fillRect(b.x * k, b.z * k, b.w * k, b.d * k); label(b.label, (b.x + b.w / 2) * k, (b.z + b.d / 2) * k, 'rgba(0,0,0,.55)'); }
  for (const d of G.MERCHANTS) {
    const [x, z] = d.m.stall, op = G.merchantOpen(d);
    g.fillStyle = op ? '#' + d.m.color.toString(16).padStart(6, '0') : '#777'; g.fillRect(x * k, z * k, 3 * k, 2 * k);
  }
  const area = [['東側礦帶',87,24], ['我的家園',35,20], ['中央生活商圈',64,22], ['舊礦場', 37, 30], ['海岸', 46, 49], ['南方森林', 12, 49], ['池塘', 11, 31], ['試驗田', 15, 15], ['棧橋', 61, 61]];
  for (const [n, x, z] of area) label(n, x * k, z * k, 'rgba(36,40,47,.7)');
  // 玩家擺放的功能性設施（不含裝飾家具）：圖示＋可收取時的綠框
  for (const [kk, id, ready] of myFacilities()) {
    const [x, z] = kk.split(',').map(Number), cx = (x + .5) * k, cz = (z + .5) * k, r = 11;
    g.fillStyle = ready ? '#7bd88f' : '#1c1f25'; g.strokeStyle = ready ? '#fff' : '#f4c430'; g.lineWidth = 2;
    g.beginPath(); g.arc(cx, cz, r, 0, 7); g.fill(); g.stroke();
    const img = new Image(); img.onload = () => { if (cv.isConnected) g.drawImage(img, cx - 9, cz - 9, 18, 18); }; img.src = G.ICON(G.ITEMS[id].icon);
  }
  for(const v of G.VISITORS){const p=G.visitorSite(v);label((G.visitorOpen(v)?'★ ':'')+v.name,p.x*k,p.z*k,G.visitorOpen(v)?'#946a27':'#565b60');}
  for(const a of G.EXPEDITIONS)label(a.name,a.x*k,a.z*k,G.state.exploration.discovered[a.id]?'#356f63':'#555b60');
  for(const a of G.FRONTIER)label(a.name,a.x*k,a.z*k,'#476d69');
  cv.onclick=e=>{const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,z=(e.clientY-r.top)/r.height*H;if(Math.hypot(x-64,z-28)<4)UI.open('plazatravel');};
  // 阿米婭
  const p = G.player; g.fillStyle = '#f4c430'; g.strokeStyle = '#000'; g.lineWidth = 2;
  g.beginPath(); g.arc(p.x * k, p.z * k, 7, 0, 7); g.fill(); g.stroke();
  label('你在這裡', p.x * k, p.z * k - 16, '#e0474c');
}

function onModalClick(e) {
  if (ui.dragged) return;
  const b = e.target.closest('[data-act]');
  if (!b) { if (e.target.id === 'modal' && openName !== 'summary' && openName !== 'intro') UI.close(); return; }
  const s = S(), act = b.dataset.act, i = +b.dataset.i;
  const handled=lifeAction(act,b,e,G,ui);
  if(handled==='inv'){UI.close();UI.open('inv');return;}
  if(handled){UI.hud(true);render();return;}
  switch (act) {
    case 'wassign': { ui.wheelSelected = +b.dataset.wheelSlot; const item = s.inv[ui.pick]?.id; if (item) G.setWheelSlot(item, ui.wheelSelected); break; }
    case 'wclear': if (ui.wheelSelected != null) G.clearWheelSlot(ui.wheelSelected); else UI.toast(null, '請先點選要移除的輪盤格。'); break;
    case 'visitoropen': UI.close();UI.open('visitor',b.dataset.who);return;
    case 'visitorbuy': G.buyVisitor(b.dataset.who,b.dataset.id,1);break;
    case 'expeditionopen': UI.close();UI.open('expedition',b.dataset.id);return;
    case 'expeditionrecord': G.recordExpedition(b.dataset.id);break;
    case 'expeditionclaim': G.claimExpedition();break;

    case 'hometheme': G.setHomeTheme(b.dataset.id);break;
    case 'homefilter': ui.homeKind=b.dataset.id;break;
    case 'homehold': if(G.nearHome()&&G.holdItem(b.dataset.id)!==false){UI.close();UI.toast(null,'對準家園空格使用擺放；用十字鎬可回收。');}return;
    case 'mapplaza': UI.open('plazatravel');return;
    case 'confirmplaza': G.teleportPlaza();return;
    case 'frontieropen': UI.open('frontier',b.dataset.id);return;
    case 'repairgreenhouse': G.repairGreenhouse();break;
    case 'restspa': G.restSpa();break;
    case 'close': UI.close(); return;
    case 'open': UI.close(); UI.open(b.dataset.n); return;
    case 'save': G.save(); UI.toast(null, '已存檔。'); return;
    case 'reset': if (confirm('確定要刪除存檔並開始新的生活嗎？此動作無法復原。') && confirm('再確認一次：目前的存檔會全部清除。')) G.reset(); return;
    case 'sleep': UI.close(); sleepFx(() => G.endDay(false)); return;
    case 'heal': ui.clinicMsg = G.clinic(); break;
    case 'craft': if (G.craft(G.RECIPES[i])) UI.toast(G.ITEMS[G.RECIPES[i].out].icon, `製造了 ${G.ITEMS[G.RECIPES[i].out].name}`); break;
    case 'tab': ui.tab = b.dataset.t; break;
    case 'dormgo': UI.close(); G.dormFloor(+b.dataset.i); return;
    case 'dormleave': UI.close(); G.dormLeave(); return;
    case 'dormup': G.dormUpgrade(); break;
    case 'fxset': ui.fxset = b.dataset.id; if (ui.store?.fx) ui.store.fx.sel = null; break;
    case 'mtab': ui.mtab = b.dataset.t; ui.msg = ''; break;
    case 'tomerchant': { const a = openArg; UI.close(); ui.mtab = 'buy'; UI.open('merchant', a); return; }
    case 'mbuy': G.buy(b.dataset.id, +b.dataset.n, +b.dataset.p); break;
    case 'msell': G.sellTo(openArg.def, i, +b.dataset.n || 1); break;
    case 'scat': { const st = ui.store[b.dataset.s]; st.cat = b.dataset.t; st.sel = null; break; }
    case 'sonly': { const st = ui.store[b.dataset.s]; st.only = !st.only; st.sel = null; break; }
    case 'ssel': { const st = ui.store[b.dataset.s]; if (st.sel !== b.dataset.k) { st.sel = b.dataset.k; st.q = 1; } break; }
    case 'sq': { const st = ui.store[b.dataset.s], n = b.dataset.n; st.q = n === 'max' ? 999 : Math.max(1, st.q + +n); break; }
    case 'craftn': { const r = G.RECIPES[i]; let k = 0; while (k < +b.dataset.n && G.craft(r)) k++; if (k) UI.toast(G.ITEMS[r.out].icon, `製造了 ${G.ITEMS[r.out].name} ×${k * (r.n || 1)}`); break; }
    case 'msellid': { const id = b.dataset.id; let k; while ((k = s.inv.findIndex(v => v && v.id === id)) >= 0) G.sellTo(openArg.def, k, 999); break; }
    case 'unlock': G.unlock(b.dataset.id); break;
    case 'donate': G.donate(b.dataset.id); break;
    case 'donateall': for (const id of G.museumAll()) G.donate(id); break;
    case 'penrecover': if(s.pens?.[openArg]?.length&&!confirm('欄裡的動物會一起收回背包，好感會歸零。確定回收獸欄？'))break; if(G.dismantle(openArg)){UI.close();return;}break;
    case 'penpet': G.penPet(openArg, i); break;
    case 'penrel': if(confirm('放出後這隻動物的好感會歸零，確定？')) G.penRelease(openArg, i); break;
    case 'penfeed': G.penFeed(openArg); break;
    case 'penup': G.penUpgrade(openArg); break;
    case 'pencol': G.collectMach(openArg); break;
    case 'penadd': G.penAdd(openArg, s.inv[i]?.id); break;
    case 'festreg': G.festRegister(i); break;
    case 'btab': ui.btab = b.dataset.t; break;
    case 'bgive': G.bundleGive(b.dataset.id, i); break;
    case 'mailsel': ui.mail = i; break;
    case 'mailtake': G.takeMail(i); break;
    case 'invtab': ui.invTab = b.dataset.t; ui.swap = null; break;
    case 'invcat': { const c = CATS.find(x => x.k === b.dataset.t); ui.invTab = ui.lastTab?.[c.k] || c.tabs[0][0]; ui.swap = null; break; }
    case 'dexinfo': ui.dex = b.dataset.id; break;
    case 'collect': G.collectCraft(); break;
    case 'toassign': { const a = openArg; UI.close(); UI.open('assign', a); return; }
    case 'backtalk': { const a = openArg; UI.close(); UI.open('talk', a); return; }
    case 'assign': ui.assignMsg = G.assignTo(b.dataset.id, b.dataset.st || null); break;
    case 'buy': G.buy(b.dataset.id, +b.dataset.n); break;
    case 'turnipbuy': G.buyTurnip(+b.dataset.n); break;
    case 'turnipsell': { while (G.count('ori_future') && G.turnipPrice()) { const j = S().inv.findIndex(x => x && x.id === 'ori_future'); G.sellSlot(j, 999); } break; }
    case 'sellone': G.sellSlot(i, +b.dataset.n || 1); break;
    case 'up': G.upgrade(b.dataset.t); G.npcs; UI.hotbar(); break;
    case 'ship': G.ship(i, !e.shiftKey); break;
    case 'shipn': { const n = +b.dataset.n, sl = s.inv[i]; if (!sl) break; if (n >= sl.n) G.ship(i, true); else for (let k = 0; k < n; k++) G.ship(i, false); break; }
    case 'unship': G.unship(i); break;
    case 'pick': ui.pick = s.inv[i] ? i : null; break;
    case 'hold': G.holdItem(b.dataset.id); ui.pick = null; break;
    case 'unhold': G.holdItem(null); break;
    case 'eat': UI.open('food',b.dataset.id);return;
    case 'foodconfirm': if(G.eat(b.dataset.id,true))UI.close();else render();return;
    case 'foodfilter': ui.foodCategory=b.dataset.id;break;
    case 'giftmode': ui.giftMode = true; break;
    case 'nogift': ui.giftMode = false; break;
    case 'gift': { const r = G.giftReact(openArg, i); if (r) { ui.talk = r; ui.giftMode = false; } break; }
    case 'deliver': { const r = G.deliver(openArg); if (r) ui.talk = r; break; }
    case 'outingopen': UI.open('outing',b.dataset.id);return;
    case 'outinginvite': if(!G.inviteOuting(b.dataset.id))UI.toast(null,G.outingAvailability(b.dataset.id).reason);return;
    case 'outingend': G.endOuting();UI.close();return;
    case 'outingrest': G.restWithOuting();return;
    case 'outingtour': {const r=G.tourOuting(),c=G.outingCurrent();if(r&&c)UI.open('companionresult',{id:c.id,name:G.NPCS.find(n=>n.id===c.id).name,result:r});else UI.toast(null,'先帶幹員走進家園；每天可留下一次參觀記錄。');return;}
    case 'mealopen': UI.open('sharedmeal',b.dataset.id);return;
    case 'mealpreview': UI.open('mealconfirm',{id:b.dataset.id,item:b.dataset.item});return;
    case 'mealshare': {const r=G.shareMeal(b.dataset.id,b.dataset.item,true);if(r)UI.open('companionresult',{id:b.dataset.id,name:G.NPCS.find(n=>n.id===b.dataset.id).name,result:r});else UI.toast(null,G.sharedMealPreview(b.dataset.id,b.dataset.item).reason);return;}
    case 'companiontalk': G.companionTalk(b.dataset.id);return;
    case 'companionopen': UI.open('companion',b.dataset.id);return;
    case 'companionshare': {const r=G.shareWith(b.dataset.id,Number(b.dataset.choice));if(r)UI.open('companionresult',{id:b.dataset.id,name:G.NPCS.find(n=>n.id===b.dataset.id).name,result:r});else UI.toast(null,G.companionAvailability(b.dataset.id).reason||'暫時無法進行活動。');return;}
    case 'more': ui.talk = G.talkLine(openArg); break;
    case 'heartnext': openArg.step++; break;
    case 'heartpick': openArg.result = G.heartChoose(openArg.id, Number(b.dataset.c)); if (!openArg.result) { UI.close(); return; } break;
  }
  UI.hud(true); render();
}

// 睡覺短動畫：畫面暗下、飄出 Zzz，天亮後淡出（星露谷上床後的黑幕轉場）
function sleepFx(done) {
  const o = document.createElement('div'); o.className = 'sleepfx';
  o.innerHTML = '<div class="zzz"><span>Z</span><span>z</span><span>z</span></div><p>晚安，阿米婭……</p>';
  document.body.appendChild(o); requestAnimationFrame(() => o.classList.add('on'));
  setTimeout(() => { done(); o.querySelector('p').textContent = '早安！新的一天開始了。'; }, 1400);
  setTimeout(() => o.classList.remove('on'), 2300);
  setTimeout(() => o.remove(), 3000);
}

function buildTitle() {
  const t = $('#title');
  const pick = 'amiya';
  const draw = () => {
    t.innerHTML = `<div class="title-card"><div class="logo"><small>RHODES ISLAND · HOMESTEAD</small><h1>羅德島田園記</h1><p>和阿米婭一起，在本艦旁的試驗田種田、釣魚、採礦，和幹員們一起生活。</p></div>
      <div class="hero"><img src="assets/avatar/char_002_amiya.png" alt=""><div><b>阿米婭</b><small>羅德島公開領導人。今天開始，她也是試驗田的田主。</small></div></div>
      ${G.hasSave() ? '<button class="primary wide" data-t="cont">繼續上次的生活</button>' : ''}
      ${G.hasSave() ? '<small class="note">想重新開始？進遊戲後在右上角「設定」裡操作。</small>' : '<button class="primary wide" data-t="new">開始新的生活</button>'}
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
