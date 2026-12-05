# 羅德島田園記（Rhodes Island Homestead）

明日方舟同人 2.5D 種田生活遊戲（類星露谷／動森）。純靜態網頁，免安裝、免伺服器，存檔在瀏覽器 localStorage（`rhodesFarm.save.v1`）。

## 技術
- 場景：Three.js r170（`vendor/three.module.min.js`），低多邊形地形、建築、樹木、礦岩、作物，日夜與雨天。
- 角色：PRTS 基建 Spine 小人（`assets/spine/<char>/build_<char>.*`，Spine 3.8），由 `js/chibi.js` 畫進 640² 離屏圖集，再當看板平面放進 3D 場景，能和物件正確遮擋。
  - **注意**：PRTS 給的基建貼圖被縮小過，必須放大回 `.atlas` 標示的 `size`，否則 Spine 3.8 會算錯 UV、肢體散開。新增幹員時記得處理。
- 道具圖示：ArknightsGameResource 官方道具圖（`assets/item/`）；頭像 `assets/avatar/`。

## 檔案
詳細結構、規則、測試方法與待辦見 [AGENTS.md](AGENTS.md)。
- `js/data.js`：道具、作物、礦岩、配方、商店、幹員與台詞、蟲魚、節慶
- `js/world.js`：地圖配置（80×64）與 3D 建構、季節配色
- `js/look.js`：卡通著色、描邊後製、天空
- `js/chibi.js`：Spine 小人圖集渲染
- `js/main.js`：玩家、幹員 AI、農務、設施、季節與每日事件、過夜結算、存檔
- `js/ui.js`、`css/style.css`：介面

## 本機測試
目前操作：**Caps Lock** 切換慢行、按住 **Shift** 跑步；按住 **Q** 開啟輪盤，把滑鼠移到道具後放開 Q 裝備。背包右側可拖入道具配置輪盤，初始 8 格、最多 12 格，滿格時自動插入並移開鄰格。空白處放開 Q 保留原手持。

可互動物件使用青色提示；可收成、採集與領取使用金色；需要工具使用橘色。靠近目標會顯示光圈與動作名稱，純裝飾沒有提示。

生物場景、獸欄、背包、圖鑑、釣魚與捕獲通知使用原版 Spine 模型；既有收藏以道具 ID 直接套用，不必重新捕獲。新增素材的固定來源版本見 `assets/enemy_spine/sources.json`。

效能：樹木按區塊裁切；畫面外的幹員與生物停止圖集更新；收藏模型只更新可見項目。場景使用較小圖集，陰影每秒最多更新 5 次，後製降低取樣與緩衝成本，掉幀時自動調整場景解析度（介面保持原生解析度）。

本機驗收頁：`tests/inventory.html`（滿載交易）、`tests/interaction-gameplay.html`（輪盤／砍樹／53 種模型）、`tests/appearance.html`（光照）、`tests/performance.html`（固定／移動場景耗時與繪製量；不是實際 FPS）。測試會還原原有的本機存檔。

`.claude/launch.json` 的 `rhodes-farm`（port 8803）。背景分頁不跑 requestAnimationFrame，可在主控台用 `RF.step(n)` 手動推進。

美術素材 © Hypergryph／鷹角網絡，非營利同人作品。
