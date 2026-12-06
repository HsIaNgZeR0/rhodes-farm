import { STORY } from './story-data.js';
// ───────── 主線「試驗區復興計畫」 ─────────
// s.story = { ch: 目前章節索引, done: [已完成章節 id], best: { '章-目標': 曾達到的最大值 } }
// 進度採「曾經達到」計算（例如當下有幾格作物），達成後不會因收成、出售而倒退。
export function installStory(G, UI) {
  const S = () => G.state;
  G.STORY = STORY;
  G.initStory = s => {
    const fresh = !s.story; s.story ||= { ch: 0, done: [], best: {} }; s.story.done ||= []; s.story.best ||= {};
    if (fresh && G.sendMail) G.sendMail('羅德島後勤部', `【${STORY[0].title}】\n${STORY[0].letter}`);
  };
  const st = () => { const s = S(); if (!s.story) G.initStory(s); return s.story; };
  G.storyChapter = () => STORY[st().ch] || null;
  G.storyGoals = () => {
    const s = S(), c = G.storyChapter(); if (!c) return [];
    const best = st().best;
    return c.goals.map(([text, n, f], i) => { const k = c.id + '-' + i, v = Math.min(n, Math.max(best[k] || 0, Math.floor(f(s, G) || 0))); best[k] = v; return { text, n, got: v, done: v >= n }; });
  };
  // 章節全部達成 → 發獎、寄下一章的信；一次可能連跳多章（舊存檔）
  G.storyCheck = () => {
    const s = S(); if (!s) return false; let moved = false;
    for (let guard = 0; guard < STORY.length; guard++) {
      const c = G.storyChapter(); if (!c || !G.storyGoals().every(g => g.done)) break;
      const r = c.reward, t = st();
      if (r.money) { G.money(r.money); }
      if (r.item) G.grantItem(r.item[0], r.item[1]);
      if (r.san) s.maxSan += r.san;
      t.done.push(c.id); t.ch++; moved = true;
      UI.toast('GOLD', `${c.title} 完成！獲得 ${r.text}`);
      const next = G.storyChapter();
      if (next) G.sendMail?.('羅德島後勤部', `【${next.title}】\n${next.letter}`);
      else G.sendMail?.('羅德島後勤部', '試驗區復興計畫全部完成。謝謝你，這片土地現在是大家的家了。之後就照你喜歡的步調生活吧。');
    }
    if (moved) G.save();
    return moved;
  };
  // 任務欄顯示用：下一個未完成的目標
  G.storyTrack = () => {
    const c = G.storyChapter(); if (!c) return null;
    const goals = G.storyGoals(), g = goals.find(x => !x.done) || goals[0];
    return { title: c.title, text: g.text, got: g.got, n: g.n, sig: c.id + goals.map(x => x.got).join(',') };
  };
  G.storyHtml = esc => {
    const c = G.storyChapter(), t = st();
    const doneList = STORY.filter(x => t.done.includes(x.id)).map(x => `<div class="li dim"><div class="grow"><b>${esc(x.title)}</b></div><span class="tag">完成</span></div>`).join('');
    if (!c) return `<h3>試驗區復興計畫</h3><p>所有章節都完成了。</p><div class="list">${doneList}</div>`;
    return `<h3>試驗區復興計畫・${esc(c.title)}</h3><p class="muted">${esc(c.letter)}</p>
      <div class="list">${G.storyGoals().map(g => `<div class="li ${g.done ? 'dim' : ''}"><div class="grow"><b>${esc(g.text)}</b> <span class="muted">${g.got.toLocaleString()}/${g.n.toLocaleString()}</span><div class="xp"><i style="width:${g.got / g.n * 100}%"></i></div></div>${g.done ? '<span class="tag">完成</span>' : ''}</div>`).join('')}</div>
      <p>本章獎勵：${esc(c.reward.text)}（全部達成後自動發放）</p>${doneList ? `<h3>已完成</h3><div class="list">${doneList}</div>` : ''}`;
  };
  setInterval(() => { if (S() && !G.paused) G.storyCheck(); }, 1500);
}
