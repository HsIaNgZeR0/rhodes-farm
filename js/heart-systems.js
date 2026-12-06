import { HEART_EVENTS, HEART_LEVELS } from './heart-data.js';
// ───────── 幹員好感劇情（星露谷心事件） ─────────
// s.heart = { 幹員id: { n: 已看幾段, day: 上次看的日子, picks: [每段的選擇] } }
// 對幹員按「聊天」時，若信賴達到下一段門檻且不是同一天，改為播放劇情；看完後才回到一般聊天。
export function installHearts(G, UI) {
  const S = () => G.state;
  G.HEART_EVENTS = HEART_EVENTS; G.HEART_LEVELS = HEART_LEVELS;
  G.initHearts = s => { s.heart ||= {}; };
  const rec = id => { const s = S(); s.heart ||= {}; return s.heart[id] ||= { n: 0, day: 0, picks: [] }; };
  G.heartFor = id => {
    const s = S(), list = HEART_EVENTS[id]; if (!list || id === s.char) return null;
    const r = rec(id), lv = HEART_LEVELS[r.n];
    if (r.n >= list.length || (s.npc[id]?.trust || 0) < lv || r.day === s.day) return null;
    return { ...list[r.n], index: r.n, level: lv };
  };
  // 選擇後結算：記錄、加信賴、寫入相處日誌
  G.heartChoose = (id, c) => {
    const s = S(), ev = G.heartFor(id); if (!ev || !ev.choices[c]) return null;
    const r = rec(id), pick = ev.choices[c], def = G.NPCS.find(n => n.id === id);
    r.n++; r.day = s.day; r.picks.push(c);
    const before = s.npc[id].trust, msgs = G.trustAdd(id, 5);
    msgs.unshift(`與${def.name}的信賴 +${s.npc[id].trust - before}%`);
    const j = s.companions; if (j) { j.journal ||= []; j.journal.push({ day: s.day, id, title: `好感劇情：${ev.title}`, choice: pick.label, note: pick.note }); if (j.journal.length > 40) j.journal.shift(); }
    G.save();
    return { reply: pick.reply, note: pick.note, msgs };
  };
  G.heartHtml = (arg, esc) => {
    const def = G.NPCS.find(n => n.id === arg.id), ev = arg.ev, name = def.name;
    const who = w => w === 'o' ? name : w === 'a' ? G.playerName() : '';
    const shown = ev.lines.slice(0, arg.step + 1).map(([w, t]) => w === 'n' ? `<p class="muted">${esc(t)}</p>` : `<p class="say"><b>${esc(who(w))}</b>：${esc(t)}</p>`).join('');
    const head = `<p class="muted">好感劇情 ${ev.index + 1}／${HEART_EVENTS[arg.id].length}・信賴 ${ev.level}%</p>`;
    if (arg.result) return `${head}${shown}<p class="say"><b>${esc(name)}</b>：${esc(arg.result.reply)}</p><p>${esc(arg.result.note)}</p>${arg.result.msgs.map(m => `<p class="reward">★ ${esc(m)}</p>`).join('')}<div class="row"><button class="primary" data-act="close">結束</button></div>`;
    if (arg.step < ev.lines.length - 1) return `${head}${shown}<div class="row"><button class="primary" data-act="heartnext">繼續</button></div>`;
    return `${head}${shown}<p><b>${esc(ev.ask)}</b></p><div class="row">${ev.choices.map((ch, i) => `<button class="primary" data-act="heartpick" data-c="${i}">${esc(ch.label)}</button>`).join('')}</div>`;
  };
  // 聊天入口改道：有劇情就先播劇情
  const open = UI.open.bind(UI);
  UI.open = (name, arg) => {
    if (name === 'talk' && arg?.def && S()) { const ev = G.heartFor(arg.def.id); if (ev) { arg.talking = true; return open('heart', { id: arg.def.id, ev, step: 0, title: `${arg.def.name}・${ev.title}` }); } }
    return open(name, arg);
  };
}
