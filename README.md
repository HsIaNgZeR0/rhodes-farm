# 羅德島田園記（Rhodes Island Homestead）

明日方舟同人 2.5D 種田生活遊戲（類星露谷／動森）。純靜態網頁，免安裝、免伺服器，存檔在瀏覽器 localStorage（`rhodesFarm.save.v1`）。

## 技術
- 場景：Three.js r170（`vendor/three.module.min.js`），低多邊形地形、建築、樹木、礦岩、作物，日夜與雨天。
- 角色：PRTS 基建 Spine 小人（`assets/spine/<char>/build_<char>.*`，Spine 3.8），由 `js/chibi.js` 畫進 1024² 離屏圖集，再當看板平面放進 3D 場景，能和物件正確遮擋。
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
`.claude/launch.json` 的 `rhodes-farm`（port 8803）。背景分頁不跑 requestAnimationFrame，可在主控台用 `RF.step(n)` 手動推進。

美術素材 © Hypergryph／鷹角網絡，非營利同人作品。
