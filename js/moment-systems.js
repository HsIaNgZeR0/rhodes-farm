import { MOMENTS, RETURN_GIFT, RETURN_TEXT, MISS_DAYS, MISS_GIFT, MISS_TEXT } from './moment-data.js';
// ───────── 幹員日常小插曲（星露谷好友送禮與來信、動森鄰居回禮） ─────────
// s.moments = { seen:{插曲id:日}, owed:{幹員:送最喜歡禮物的日}, missed:{幹員:寄信時最後聊天日} }
export function installMoments(G, UI) {
  const S = () => G.state, fill = t => t.replaceAll('{p}', G.playerName());
  G.MOMENTS = MOMENTS;
  G.initMoments = s => { s.moments ||= {}; const m = s.moments; m.seen ||= {}; m.owed ||= {}; m.missed ||= {}; };
  const st = () => { G.initMoments(S()); return S().moments; };
  const match = (w = {}, lastTalk) => {
    const s = S(), t = s.time;
    if (w.lowSan && s.sanity >= G.maxSan() * .3) return false;
    if (w.rain && !G.wetWeather()) return false;
    if (w.sun && s.weather !== 'sun') return false;
    if (w.morning && !(t >= 360 && t < 600)) return false;
    if (w.noon && !(t >= 660 && t < 900)) return false;
    if (w.night && t < 1080) return false;
    if (w.season != null && G.season() !== w.season) return false;
    if (w.away && !(lastTalk == null || s.day - lastTalk >= w.away)) return false;
    return true;
  };
  // 依目前狀態挑出該幹員可觸發的插曲（不改狀態，測試與面板共用）
  G.momentFor = (id, lastTalk = S().npc[id]?.talk) => {
    const s = S(), m = st(), trust = s.npc[id]?.trust || 0;
    if (id === s.char) return null; // 玩家操作的幹員不會送自己禮物
    if (m.owed[id] != null && m.owed[id] < s.day) return { id: 'return:' + id, npc: id, gift: RETURN_GIFT, text: RETURN_TEXT, ret: true };
    return MOMENTS.find(e => e.npc === id && trust >= e.trust && (m.seen[e.id] == null || s.day - m.seen[e.id] >= e.cd) && match(e.when, lastTalk)) || null;
  };
  const record = (id, title, note) => { const c = S().companions; if (!c) return; c.journal ||= []; c.journal.push({ day: S().day, id, title, choice: '小插曲', note }); if (c.journal.length > 40) c.journal.shift(); };
  const give = (e, msgs) => {
    const s = S(), m = st(), def = G.NPCS.find(n => n.id === e.npc), [item, n] = e.gift;
    if (e.ret) delete m.owed[e.npc]; else m.seen[e.id] = s.day;
    G.grantItem(item, n);
    msgs.push(`${def.name}送給你 ${G.ITEMS[item].name} ×${n}`);
    record(e.npc, e.ret ? '回禮' : '順手的小禮物', `${def.name}送了${G.ITEMS[item].name}。`);
  };
  // 當天第一次聊天才檢查，插曲台詞取代一般寒暄
  const talk = G.talkLine;
  G.talkLine = a => {
    const s = S(), id = a.def.id, r = s.npc[id], first = r && r.talk !== s.day, last = r?.talk;
    const res = talk(a);
    if (!first) return res;
    const e = G.momentFor(id, last);
    if (!e) return res;
    res.msgs = [...(res.msgs || [])]; give(e, res.msgs); res.text = fill(e.text); G.save();
    return res;
  };
  // 送出「最喜歡」的禮物，記下來等隔天回禮
  const react = G.giftReact;
  G.giftReact = (a, i) => { const res = react(a, i); if (res?.kind === 'love') st().owed[a.def.id] = S().day; return res; };
  // 過夜：信賴高、卻好幾天沒聊天的幹員寄信關心（每段沒見面只寄一次）
  const endDay = G.endDay;
  G.endDay = (...args) => {
    const out = endDay(...args), s = S(), m = st();
    for (const def of G.NPCS) {
      const r = s.npc[def.id]; if (!r || def.id === s.char || r.trust < 50) continue;
      const last = r.talk; if (!last || s.day - last < MISS_DAYS || m.missed[def.id] === last) continue;
      m.missed[def.id] = last; G.sendMail(def.name, MISS_TEXT, MISS_GIFT); break; // 一晚最多一封，避免信箱被灌爆
    }
    return out;
  };
}
