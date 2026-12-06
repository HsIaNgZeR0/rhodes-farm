# 開發交接（給協作的 AI 與開發者）

羅德島田園記：明日方舟同人、玩法參考《星露谷物語》與《集合啦！動物森友會》的 2.5D 種田生活遊戲。
純靜態網頁（Three.js r170＋Spine 小人），沒有建置步驟、沒有 npm。

## 必守規則
- **一律使用繁體中文**：介面文字、程式註解、commit 訊息。
- **圖示必須查證**：每個道具的圖示都要對應明日方舟原作中「同名、同用途」的官方圖。查不到合適的官方圖就自己畫 SVG（`data.js` 的 `ICON('svg:…')`），不可以借用名稱或用途不符的圖。
  - 生息演算道具以 `sandbox_perm_table.json` 的 `itemData` 為準，其他道具以 `item_table.json` 為準。
  - 新圖放 `assets/item/<官方 id>.png`，程式用 `ICON(id)` 取用。
- **玩法照抄星露谷／動森，造型換成明日方舟**：例如獸欄＝星露谷畜舍、挖埋沒金屬箱＝動森挖化石。新增玩法時在註解寫明出自哪款遊戲。
- **角色要符合原作**：幹員台詞、喜好不可亂編；寫不準的寧可先不做。
- 操作角色固定為阿米婭，其他幹員都是 NPC。
- GitHub：https://github.com/HsIaNgZeR0/rhodes-farm （main 分支）。GitHub Pages 直接發佈 main 根目錄：https://hsiangzer0.github.io/rhodes-farm/ ，推送到 main 就等於上線，約 1 分鐘生效。
- 推送前先 `git pull --rebase`，避免覆蓋另一邊的提交；不要 force push。
- **使用者已授權：每次完成當次更新並通過必要驗收後，直接 commit 並推送 GitHub 的 main 分支，不需再次詢問。** 推送會同步更新 GitHub Pages；若使用者當次明確要求只留本機，則依當次指示。
- **每次推送前都要換 `index.html` 裡的版本標籤**（`?v=日期-序號`，importmap、main.js、style.css 共用同一個，全部一起換）。GitHub Pages 會讓瀏覽器快取 10 分鐘，不換的話玩家會讀到新舊混雜的檔案。新增 JS 模組時也要加進 importmap。
- commit 結尾附上各自的 Co-Authored-By。

## 檔案結構
| 檔案 | 內容 |
|---|---|
| `index.html` | 入口，載入 `js/main.js` |
| `js/data.js` | 所有資料：道具 `ITEMS`、作物 `CROPS`（含 `seasons`）、礦岩、配方、商店、幹員 `NPCS`（台詞、喜好、商人設定）、蟲魚、獸欄動物、補給委託、節慶、舊存檔轉換表 |
| `js/world.js` | 地圖（80×64 格）生成、3D 場景建構、建築／裝飾／作物／設施模型、季節配色 `setSeason` |
| `js/main.js` | 遊戲邏輯：玩家、工具、NPC、釣魚、捕蟲、設施、獸欄、挖寶、委託、節慶、季節、每日目標、搖樹、金錢石、漂流瓶、流星、信箱、過夜結算 `G.endDay`、存檔 |
| `js/ui.js` | 所有面板（`UI.open(name)` 的 switch）與按鈕動作（`onModalClick` 的 switch）；右上角功能列與終端分類 `CATS`（新增終端分頁要放進某一類，快捷鍵在 `main.js` 的 `HOT`）、任務欄 `drawTracker` |
| `js/look.js` | 畫風：卡通材質 `toon()`、合批 `Batch`、後製描邊 `Post`、天空 `makeSky` |
| `js/chibi.js` | Spine 小人渲染成看板 |
| `js/creatures.js` | 原版生物 Spine 的場景實例、動畫與背包／圖鑑模型預覽 |
| `js/interaction-hints.js` | 可互動、可領取與工具目標的標記、光圈、動作標籤 |
| `js/wheel-config.js` | 自訂輪盤預設、插入、重排與 12 格上限 |
| `css/style.css` | 介面樣式 |
| `assets/item/` | 道具圖示（全部有被引用；不用的要刪掉） |
| `assets/avatar/`、`assets/spine/` | 幹員頭像、基建 Spine 小人 |

## 存檔
- 存在瀏覽器 localStorage，key 為 `rhodesFarm.save.v1`，目前存檔版本 `v: 2`。
- **加新欄位時，要在 `G.start` 幫舊存檔補上預設值**，例如 `s.mail ||= []`。
- `wheelSlots` 記錄輪盤道具 ID（初始 8 格，上限 12 格）；舊存檔由 `G.start` 正規化補上。生物模型依原有道具 ID 顯示，不需重新捕獲或轉換數量。
- 如果改了道具 id，要在 `data.js` 的 `MIGRATE`／`REFUND` 加轉換，並把版本號升上去。

## 本機測試
- 在專案資料夾開任一靜態伺服器，例如 `python -m http.server 8803`，再開 http://localhost:8803/ 。
- 主控台有測試掛鉤 `window.RF`：
  - `RF.state`：整份存檔。
  - `RF.player.x / .z`：可直接瞬移。
  - `RF.step(n)`：手動推進 n 個 frame。背景分頁不跑動畫，測試要靠它。
  - 其他：`RF.endDay()` 直接過夜、`RF.addItem(id, n)` 給道具、`RF.holdItem(id)`＋`RF.useTool()` 使用道具、`RF.interact()` 互動。
- 改完至少確認：主控台沒有錯誤，並跑一次 `RF.endDay()`。

## 協作注意
- `main.js` 和 `ui.js` 很大，兩邊同時改同一個檔案很容易衝突。**開工前先 `git pull`／看 `git log`**，並盡量分工到不同區塊，例如一邊改 `data.js`＋新面板、另一邊改 `world.js` 模型。
- 新系統請在 `main.js` 開一個有標題註解的區塊（`// ───────── 名稱 ─────────`），不要散落各處。

## 尚未完成／待辦（2026-12-05）
1. **幹員生日（星露谷）**：需要官方生日資料。PRTS 有機器人驗證，目前查不到；查證後在 `NPCS` 加 `birthday`，當天送禮效果加倍並寄信。
2. **好感劇情事件（星露谷心事件）**：信賴到 25/50/75% 時觸發的短劇情，要依原作人設撰寫。
3. **原作參考圖比對**：建築、地圖造型還沒跟官方圖逐一比對（同樣卡在 PRTS 的驗證頁）。
4. **手機效能**：後製描邊（MSAA＋深度貼圖）在手機上還沒實測，必要時在 `look.js` 的 `Post` 依裝置關閉或降解析度。
5. **冬天的水面**：池塘冬天沒有結冰效果。
6. **擺設物碰撞**：節慶攤位和信箱沒有加進碰撞，玩家可以穿過。
7. **商人、製造站**：只用程式檢查過資料完整，沒有逐一點過所有介面。
8. **README** 的技術描述要跟上目前內容。

## 第一梯隊玩法（2026-12-05 加入，出自星露谷／動森）
- **天氣**：`main.js` 的 `rollWeather`（晴／雨／雷雨／強風／冬天下雪），`G.wetWeather()` 判斷雨天類；蟲的 `wind: true` 為強風天限定。
- **作物品質**：`data.js` 依 `QUALITY_BASE` 自動產生 `<id>_q1`（銀星）、`<id>_q2`（金星），`base` 指回原作物；料理、委託也收高品質（先扣一般品質）；圖鑑不收品質變體。肥料 `fert_q`（品質）、`fert_s`（生長）記在 `soil.fert`。
- **加工設施**：`PROCESS`（`m_keg` 發酵槽 3 天、`m_jar` 保存罐 2 天），產物 `drink_<id>`、`jam_<id>`；進度記在 `s.mach[k].proc`。
- **果樹**：`FRUITS`、`tree_<id>` 樹苗（type `sapling`，放在 `s.placed`，年齡記在 `s.mach[k].age`），`TREE_DAYS` 天長成，當季每天結果（樹上最多 3 顆）。
- **羅德島資料室**（動森博物館）：廣場 `SPOTS.museum`，捐贈記在 `s.museum`，里程碑 `MUSEUM_REWARDS`。
- 新道具圖示都是自繪 SVG（`SVG_ICONS.fruit/sapling/fert/keg/jar/drink/preserve`），尚未找到同名官方圖。
- **源石錠期貨**（動森大頭菜）：`main.js` 的「源石錠期貨」區塊，`s.turnip`（週次＝floor(day/7)，週日起算）；週日 12:00 前在雜貨店「期貨」分頁買，週一～週六依上午／下午價格賣，四種走勢，下週日變成 `ori_future_x`；不能進出貨箱。
- 品質作物可交委託、補給委託與做料理：`G.countAny`／`G.removeAny`、`G.craftCount` 都會算 `_q1/_q2`（先扣一般品質）。

## 商店分工（2026-12-05）
- 雜貨店（傑西卡）：基本種子、理智補給、肥料、樹苗、基本家具、期貨；原價收購一切。
- 專門店各自獨賣、收購不重疊：調香師＝進階種子＋花卉，收作物 ×1.25；古米＝料理、食譜、飼料，收肉類／料理／加工品 ×1.3；梅爾＝設施，收破損裝置／裝置／清水 ×1.4；艾雅法拉＝分佈圖，收材料 ×1.25；斯卡蒂＝漁獲 ×1.3；拜松＝每日清單 ×2；暗索＝晶瑩碎片／赤金 ×1.6。
- 熟客（`G.merchantTier`）：信賴 50／100 起商品 −5%／−10%、收購倍率 +0.1／+0.2。
- **新作物與狩獵物**：亞麻（調香師賣種子，乾亞麻×3＝布匹）；絨絨獸、靈絨獸（毛線、皮毛，皮毛×2＋清水×2＝防水革）、啄奔羽獸（蛋、鮮羽末）、香草翼獸、遊砂獸、擬南獸。
- **官方素材來源**：道具圖取自 PRTS 檔案「生息演算_资源_<名>.png」「生息演算_动物_<名>.png」，網址 `https://media.prts.wiki/<md5[0]>/<md5[0:2]>/<檔名>`（md5 為檔名 UTF-8 雜湊），存成 `assets/item/<官方 itemId>.png`。生物 Spine 取自 `torappu.prts.wiki/assets/enemy_spine/<enemyId>/`；落沙晶蹄獸（enemy_7007_xbbird）在 PRTS 沒有模型，所以沒加。
- PRTS 網頁有防機器人驗證，要由使用者在瀏覽器通過後才能查檔名；media 與 torappu 子網域可直接下載。
- **官方家具（3D）**：模型取自 GitHub `lizhiqi233-rgb/Arknights-CN-Unpacker` 的 furniture release（`building/diy/prefabs/furnitures/furni_<套>/objects/Mesh` 的 OBJ ＋ `Texture2D` 的 `TX_<套>_furni_0N.png`）。放在 `assets/furni/fu_*/model.obj`＋貼圖；道具 `fu_*` 帶 `model:{tex,size}`，`world.js` 的 `parseObj/loadFurni/makeFurniModel` 載入（Unity 匯出 x 軸要取負，OBJ 的第一個 g 只有頂點、面都在 `_0`）。PRTS「家具_<名>.png」原圖只當背包圖示 `assets/item/furn_*.png`。向日葵花盆的官方 mesh 只有花籃（花不在模型內）。雜貨店賣 4 件、可頌型錄輪替 3 件。

## 中央商圈與家園（2026-12-06）
- 地圖仍為 128×80。中央生活商圈中心 (64.5,26.5)，常用建築與十座攤位環繞；中段 z28～29、南段 z40～41 通往東側道路。
- 宿舍 (30,9)，門前出生／過夜位置 (32.5,14.2)；家園 x29～40,z15～25，可耕作、擺設、種果樹與放灑水器，地坪可在家園面板切換。
- `js/town-data.js` 統一配置建築、攤位、NPC／派駐範圍和地形；舊生成配置先克隆，維持外圍亂數順序。`town-art.js` 建市集與地坪，`town-systems.js` 管理舊存檔搬遷及家園入口，`town-panels.js` 管理布景面板。
- `s.townLayout=1` 防止重複搬遷，`s.home.theme` 預設 grass，`s.homeRelocated` 記錄衝突擺設搬移。轉換前備份 localStorage `rhodesFarm.save.before-town.v1`，設施、動物、產物、加工進度及農田內容要一起保留。
- 返回廣場、宿舍、信箱、委託板、節慶、噴泉水源都以 `TOWN` 配置為準。不要再寫死舊廣場或宿舍座標。

## 東部功能地區與節奏（2026-12-06）
- 地圖現在是 160×96；舊 128×80 完成後由 `frontier-data.js` 添加東部陸地、道路與碰撞，保持舊資源亂數。`frontier-art.js` 自製低面數溫室／林業／浴場，`frontier-systems.js` 處理功能與補值，`frontier-panels.js` 提供資訊與修復／療養確認。
- `s.frontier` 預設 `{greenhouse:false,timber:{},spaDay:0}`，在 `G.start` 補上。溫室 24 格使用既有 `s.soil`，全年正常生長、不吃雨水；可放灑水器，種植床不能種果樹。不要改動未接入的 settlement 草稿。
- 傳送僅限地圖上的廣場標記，點擊先開 `plazatravel` 確認。已移除所有返回按鈕、實體傳送告示牌、宿舍傳送與郊外傳送；巡訪補給箱保留每週登錄。不要重加其他傳送入口。
- 時間流速 `10/14` 遊戲分鐘／秒，一天約 28 分鐘。新存檔基礎理智 175；舊存檔 `relaxedPace` 一次補上 50 點上限與當前理智，保留升級，不要重複補值。

## 官方家具系列（2026-12-06，Claude）
- `js/furniture-data.js`（自動產生）登錄 200 件 `fx_*` 家具，18 個官方宿舍主題；模型 `assets/furni/fx_*/model.obj`（已依 prefab 變換合併），同系列貼圖共用 `assets/furni/_tex/`。圖示 `assets/item/fx/`：29 張 PRTS 官方圖，其餘由官方模型渲染。
- 互動在 `furniture-systems.js`：`furni.act` = sit／bed／table（擺料理，`s.furniFood`）／cook（開製造）；其餘純擺設。型錄在雜貨店「家具型錄」分頁（`furniture-panels.js`）。

## 多層宿舍（2026-12-06，GPT 起草 dorm-data/dorm-art，Claude 接上系統）
- 室內在地圖外 x200～224、z10～30（`dorm-data.js` 的 `DORM`）。`main.js` 的 `tileAt` 先問 `G.dormTile`，`blocked` 加 `G.dormBlocked`；鏡頭在室內不套地圖邊界，遠距移動直接跳。
- 外面宿舍門＝進屋（`G.buildingDoor`）；室內有出口、管理台（`UI.open('dorm')` 擴建）、床（睡覺面板）、倉庫、上下樓梯。
- 存檔 `s.dorm={floors,cur,store[]}`：目前樓層家具在 `s.placed`，其他樓層收在 `store[i].placed/food`；舒適度含所有樓層。預設 2 層，擴建到 3～5 層依 `DORM_UPGRADES`。
- 室內只能擺家具；`model.size>1` 的家具佔 3×3（`s.foot`），擺放時往面向推一格。

## 宿舍渲染與效能（2026-12-06）
- 宿舍仍沿用 `s.dorm.cur/store` 和目前層 `s.placed/furniFood`，不要改成另一份家具狀態。`room-renderer.js` 將室內物件重掛到獨立 Scene；所有已放置物及桌面料理移除時須用 `removeFromParent()`，不能假設它們都在戶外 `scene`。
- 同座標家具切層時要比較 `userData.itemId` 與 stage，避免模型不換。換層走原本 dormFloor 以保留床、食物與佔地。宿舍右側 T 管理按鈕是目前操作入口。
- 陰影 1024²，靜止快取、移動／物件變更刷新，附近移動 NPC 仍更新；室內停止戶外視覺工作，原時間與存檔邏輯保留。性能驗收在 `tests/dorm-performance.html`，CPU 指標不等於完整 GPU 幀率。
- 協作最新時間流速已調整為 `4/9` 遊戲分鐘／秒（完整一天約 45 分鐘），效能更新須保留此值；frontier 驗收同步使用 27 秒前進 12 遊戲分鐘。

## 幹員相處與文本查證（2026-12-06）
- `companion-data.js` 校正21位NPC語氣、定義六位幹員活動與平等選項；`companion-systems.js` 處理每日記錄、記憶、日誌、短暫休息與共同休憩角；`companion-panels.js` 提供共同活動與 O 相處記錄。所有新JS須保留在importmap。
- `s.companions` 在 `G.start` 補值，包含 day/shared/memories/journal/corner；日誌最多40筆，休憩角需三個不同日子與三位不同幹員，選址與成果持久保存。活動需近身、每天每位一次，不限制幹員總數，不交道具；選項沒有正解，不扣信賴。
- 原作依據、21位幹員語音ID及六位檔案索引見 `docs/operator-reference.md`。新生活台詞是改寫，不能稱為官方台詞；玩家是阿米婭，不搬用博士專屬稱呼與親密關係。斑點不可元氣搬運工化、傑西卡不可無能化、艾雅法拉不可幼童化；不臆造新禮物偏好。

## 幹員小插曲（2026-12-06，Claude）
- `moment-data.js` 的 `MOMENTS`：每位幹員依信賴、冷卻天數與條件（理智低／雨天／晴天／早上／中午／夜晚／季節／幾天沒聊）在「當天第一次聊天」順手送小禮物，台詞是本作改寫；禮物取自其職業或攤位商品，不代表官方喜好。
- 送「最喜歡」的禮物後，隔天起第一次聊天回禮一次（動森）；信賴 50 以上、5 天沒聊天會寄一封關心信（星露谷），每段未見面只寄一次、一晚最多一封。
- 狀態存在 `s.moments={seen,owed,missed}`，`G.initMoments` 補值；禮物走 `G.grantItem`，滿背包送倉庫；記錄寫入相處日誌。測試在 `tests/moments.html`。

## 主線與加深路線圖（2026-12-06，Claude）
- `story-data.js`／`story-systems.js`：主線「試驗區復興計畫」五章，目標只讀既有存檔欄位、進度只增不減（`s.story.best`），達成自動發獎並寄下一章信；任務面板「主線」分頁、任務欄第一行顯示目前目標。測試 `tests/story.html`。
- 之後的加深順序見 `docs/depth-roadmap.md`。

## 幹員好感劇情（2026-12-06，Claude）
- `heart-data.js`：六位幹員各三段，信賴 25／50／75 依序、隔天才接下一段；`heart-systems.js` 在 `UI.open('talk')` 時改播劇情（`heart` 面板），選擇後信賴 +5 並寫入相處日誌。狀態 `s.heart[id]={n,day,picks}`。新增幹員劇情前先依 `docs/operator-reference.md` 查證。測試 `tests/hearts.html`；`G.UI` 為測試掛鉤。

## 獸欄加深（2026-12-06，Claude）
- `animal-systems.js`：替狩獵物產物（ANIMAL_PRODUCTS）產生 `_q1/_q2` 品質道具；`G.animalQuality` 依好感決定品質，餓肚子不出品質且好感 −2；`s.penLv[k]` Lv1 自動餵食槽（每晚從口袋或倉庫取 1 份口糧）、Lv2 容量 +2（`G.penCap`）；`G.penNight` 在過夜產出前處理餵食與同種繁殖（兩隻好感 ≥60、有空位、6%）。測試 `tests/animals.html`。
