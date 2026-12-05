// 動森式工具輪盤的個人配置；只記道具 ID，不移動或消耗背包物品。
export const WHEEL_MAX = 12;
export const WHEEL_DEFAULT = ['hoe', 'can', 'axe', 'pick', 'rod', 'net', null, null];
export function normalizeWheel(slots, valid) {
  const seen = new Set();
  const out = (Array.isArray(slots) ? slots : WHEEL_DEFAULT).slice(0, WHEEL_MAX).map(id => {
    if (!id || !valid(id) || seen.has(id)) return null;
    seen.add(id); return id;
  });
  while (out.length < 8) out.push(null);
  return out;
}
export function insertWheel(slots, id, index) {
  const out = [...slots], old = out.indexOf(id);
  index = Math.max(0, Math.min(index, out.length - 1));
  if (old === index) return out;
  if (old >= 0) { out.splice(old, 1); out.splice(index, 0, id); return out; }
  if (!out[index]) { out[index] = id; return out; }
  const empty = out.indexOf(null);
  if (empty >= 0) { out.splice(empty, 1); if (empty < index) index--; }
  else if (out.length >= WHEEL_MAX) return null;
  out.splice(index, 0, id); return out;
}
