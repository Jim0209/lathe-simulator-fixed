# 更新紀錄 · Changelog

本檔記錄每個版本的重要變更，格式參考 [Keep a Changelog](https://keepachangelog.com/zh-TW/1.1.0/)，版本號採用 [語意化版本](https://semver.org/lang/zh-TW/)。
程式內的版本號在 `src/index.html` 的「關於」視窗（`版本` 欄位），發新版時請一併更新。

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [未發布 Unreleased]

### 新增 Added
- **作品集**：面板新增「作品」分頁。每支料的每一刀都會自動記錄（加工方式、轉速、進給與切削後的輪廓），可以收藏夾頭上的工件或切斷落下的成品。收藏的作品可用獨立的 3D 檢視旋轉、縮放觀看，並以滑桿或「重播切削過程」逐刀重播當初是怎麼車出來的；顯示全長、最大外徑、最小內孔、表面粗糙度、刀數與切削時間。作品可下載成 `.lathe.json` 檔案再匯入、匯出 STL（可 3D 列印），或產生分享連結（作品資料壓縮在網址裡，不需伺服器），對方開啟連結即可看 3D 模型與重播，並加入自己的作品集。作品集保存在瀏覽器。
  **Parts gallery**: a new "Gallery" tab in the panel. Every pass on the current bar is recorded automatically (operation, speed, feed and the resulting profile), and you can keep the part in the chuck or the piece that was parted off. Kept parts open in their own 3D viewer to rotate and zoom, and a slider or "Replay the machining" steps through how the part was made, pass by pass; the viewer shows overall length, largest OD, smallest bore, surface roughness, number of passes and cutting time. Parts can be downloaded as `.lathe.json` files and imported again, exported as STL (for 3D printing), or shared with a link (the part is compressed into the URL, no server needed); whoever opens the link sees the 3D model and the replay and can add it to their own gallery. The gallery is stored in the browser.
- **互動式教學課程**：面板新增「教學」分頁，讓沒碰過車床的人一步一步學會操作。每一步說明要做什麼、為什麼，鏡頭會轉到要操作的零件，做對了自動進到下一步，做錯會提醒；上方提示列同步顯示目前步驟，完成的課程保存在瀏覽器。先推出 6 課：認識車床（14 步）、安全與開機（14 步：含開機前檢查油位）、手輪與刻度（11 步：DRO 歸零、刻度一格多少、直徑與半徑、背隙）、轉速與進給（13 步：V = πDN／1000、依材料與刀具算轉速選檔位、進給量與理論粗糙度、粗車與精車，步驟中即時顯示計算結果）、對刀與端面車削（15 步：碰端面設 Z0、車端面、試車外徑量測後「對刀設定 X」）、外徑車削（20 步：照圖面粗車兩刀、停車量測、算出精車量，精車到 Ø46 ±0.1、長 40）。
  **Interactive lessons**: a new "Lessons" tab in the panel teaches complete beginners step by step. Each step says what to do and why, turns the camera to the part to use, moves on by itself when done correctly and warns about mistakes; the bar at the top shows the current step, and finished lessons are saved in the browser. Six lessons so far: Lathe parts (14 steps), Safety and start-up (14 steps, including the pre-start oil check), Handwheels and dials (11 steps: zeroing the DRO, dial divisions, diameter vs radius, backlash), Speeds and feeds (13 steps: V = πDN/1000, working out the speed from material and tool and choosing a gear, feed and theoretical roughness, roughing vs finishing, with live calculations in the steps), Touching off and facing (15 steps: touch the face for Z0, face the end, test-cut and measure the OD, then "Set X"), and OD turning (20 steps: two roughing passes to a drawing, stop and measure, work out the finishing cut, and finish to Ø46 ±0.1 × 40 long).
- 面板新增「任務」分頁：9 個加工任務（入門、基礎、進階），每題有工程圖、尺寸公差與操作提示，「放大圖 A」以藍色虛線顯示目標輪廓。開始任務會換上指定材料。
  New "Tasks" tab in the panel: 9 machining tasks (beginner, basic, advanced), each with a drawing, tolerances and tips; Detail A shows the target profile as a blue dashed line. Starting a task clamps the specified stock.
- 交件評分：停車後依外徑、內徑、孔深、肩部位置、全長（切斷後的成品）、錐角、螺紋牙深、壓花範圍、倒角、表面粗糙度給分，超出公差 2 倍內給一半；撞刀、亂牙、吃刀過深、扳手未取下等危險操作每次扣 5 分（最多 30 分），並列出改進建議。各任務最佳成績保存在瀏覽器。
  Grading: after stopping the spindle, points are given for outside and bore diameters, hole depth, shoulder positions, overall length (of the parted-off piece), taper angle, thread depth, knurl coverage, chamfer and surface roughness, with half points within twice the tolerance. Each unsafe action (crash, split thread, cut too deep, chuck key left in, …) costs 5 points (30 at most), and the result lists what to improve. The best score for each task is saved in the browser.
- **尾座鑽孔**：「加工方式」新增中心孔與鑽孔，尾座換上 A 型中心鑽或 Ø3～Ø20 HSS 麻花鑽頭，轉尾座手輪推動套筒進給（行程 120 mm），也可設定鑽孔深度後自動鑽孔。沒有先鑽中心孔，鑽頭會在端面滑動偏擺，把孔鑽歪、鑽大；手動鑽孔每 2～3 倍直徑要把鑽頭退出孔外排屑（啄鑽），否則切屑塞住排屑槽，自動鑽孔會自己啄鑽。中心鑽鑽太深、鑽頭撞到夾頭、套筒伸到極限都會警告；大鑽頭建議先鑽導孔。
  **Tailstock drilling**: the operation list gains center drilling and drilling. The tailstock takes a type A center drill or a Ø3–Ø20 HSS twist drill, fed by turning the tailstock handwheel (120 mm quill travel), or drilled automatically to a set depth. Without a center hole the drill walks on the face and drills an oversize, off-center hole; when drilling by hand the drill must be pulled clear to clear chips every 2–3 diameters (peck drilling) or the flutes clog, and automatic drilling pecks by itself. Center drilling too deep, hitting the chuck and running out of quill travel give warnings; a pilot hole is recommended for large drills.
- **90° 倒角車刀**：「加工方式」新增倒角，選 C0.5～C3，在端面外緣車出 45° 倒角，也可手動車。
  **90° chamfering tool**: the operation list gains chamfering (C0.5–C3), which cuts a 45° chamfer on the outer edge of the face, automatically or by hand.
- 新增任務「鑽孔與倒角」（鋁合金 Ø30 × 60）：中心孔、Ø10 鑽孔深 25 mm、C1 倒角，評分包含孔徑、全徑孔深與倒角；沒先鑽中心孔把孔鑽大時會提示。
  New task "Drilling and chamfering" (aluminium Ø30 × 60): center hole, Ø10 hole 25 mm deep and a C1 chamfer, graded on hole diameter, full-diameter depth and chamfer, with a hint when skipping the center hole made the hole oversize.
- **鉸孔**：「加工方式」新增鉸孔，尾座換上 Ø6～Ø20 H7 HSS 機械鉸刀，轉尾座手輪或自動鉸孔到設定深度。鉸刀只有前端導角切削：底孔要比鉸刀小 0.1～0.3 mm（鑽頭新增 Ø5.8、Ø7.8、Ø9.8、Ø11.8、Ø15.8、Ø19.7），裕量太大孔會鉸大、太小只會摩擦；轉速太高孔會鉸大，進給量不當或沒加切削油孔壁變粗；底孔太小或鉸到孔底會「頂到」並停止。鉸刀在孔內不可反轉，也不能修正鑽歪、鑽大的孔。
  **Reaming**: the operation list gains reaming. The tailstock takes a Ø6–Ø20 H7 HSS machine reamer, fed by the tailstock handwheel or automatically to a set depth. Only the reamer's lead chamfer cuts: the hole must be 0.1–0.3 mm under size (new Ø5.8, Ø7.8, Ø9.8, Ø11.8, Ø15.8 and Ø19.7 drills). Too much allowance or too high a speed reams the hole oversize, too little allowance only rubs, and a wrong feed or no cutting oil leaves a rough wall; a hole that is too small, or reaching the bottom of the hole, stops the reamer. The spindle cannot be reversed with the reamer in the hole, and reaming cannot correct an off-center or oversize hole.
- 新增任務「鉸孔」（S45C Ø30 × 60）：中心孔、Ø9.8 鑽孔、Ø10 H7 鉸孔深 20 mm，評分包含 H7 孔徑（量到 0.001 mm）、鉸孔深度與內孔粗糙度 Ra 1.6。工件現在也記錄內孔粗糙度：鑽孔約 Ra 6.3，搪孔依進給量與刀鼻半徑，鉸孔約 Ra 0.8。
  New task "Reaming" (S45C Ø30 × 60): center hole, Ø9.8 drill, then ream Ø10 H7 to 20 mm deep, graded on the H7 bore size (measured to 0.001 mm), reamed depth and bore roughness Ra 1.6. The workpiece now also records bore roughness: about Ra 6.3 drilled, from feed and nose radius when bored, and about Ra 0.8 reamed.
- DEMO「軸套」與「V 型皮帶輪」改成實際用尾座鑽孔：中心孔 → 導孔 → 鑽孔（啄鑽排屑），再搪孔。
  The "Bushing" and "V-belt pulley" DEMOs now really drill from the tailstock (center hole, pilot hole, then the full drill with pecking) before boring.
- 工件每一段會記錄最後一刀留下的理論表面粗糙度，切削速度低於建議值的 30% 時粗糙度變差。
  Each section of the workpiece now records the theoretical roughness left by the last cut; cutting below 30% of the recommended speed makes it rougher.

### 改進 Changed
- **原始碼改為分資料夾的模組化架構**：原本單一的 `src/lathe.src.html` 拆成 `src/index.html`（頁面結構）、`src/styles/`（11 個樣式表）、`src/js/`（36 個 ES 模組，依 core、i18n、data、sim、render、input、ui、audio、features、app 分類）與 `src/locales/`（翻譯）。`tools/build.py` 改為把這些檔案打包成發布用的單檔 `index.html`，網址、離線雙擊開啟與 GitHub Pages 部署方式都不變；開發時可用新的 `tools/serve.py` 直接執行模組版。
  **Sources are now split into folders and modules**: the single `src/lathe.src.html` became `src/index.html` (markup), `src/styles/` (11 style sheets), `src/js/` (36 ES modules grouped into core, i18n, data, sim, render, input, ui, audio, features and app) and `src/locales/` (translations). `tools/build.py` now bundles them into the single-file `index.html`, so the URL, double-click use and GitHub Pages deployment are unchanged; the new `tools/serve.py` runs the module version for development.
- 預設語言為英文，依瀏覽器語系自動切換繁體中文（`zh-TW`、`zh-HK`、`zh-MO`、`zh-Hant`）或簡體中文；翻譯改在 three.js 載入前套用，英文使用者不會先看到一閃而過的中文畫面。
  English is the default language; Traditional or Simplified Chinese is picked from the browser language. Translations are now applied before three.js loads, so English users no longer see the Chinese UI flash first.
- 新增 `tests/smoke_test.py`：用瀏覽器檢查五種語系的載入、語言選擇、3D 畫面、英文介面是否有漏翻，以及任務評分與 DEMO。
  Added `tests/smoke_test.py`, a browser test that checks loading, language selection, the 3D view and leftover Chinese in the English UI for five browser languages, and runs a task grading and a DEMO.
- 換搪孔刀時，只在端面還沒有孔的情況下才自動預鑽；已用尾座鑽好的孔會保留。
  Switching to the boring bar only pre-drills when the face has no hole yet, so a hole drilled from the tailstock is kept.
- 面板分頁按鈕稍微縮窄，英文介面的關閉鈕不再貼到右緣。
  Panel tab buttons are slightly narrower so the close button no longer touches the right edge in English.

### 修正 Fixed
- 橫向自動進給車端面時，模擬速度高或畫面更新慢的情況下，會在還沒到中心前就判定「已到中心」而脫開，端面中心留下一圈沒車到；現在會先車到中心再脫開。
  When facing with the cross auto feed at a high simulation speed or a low frame rate, the feed could disengage as "reached the center" before getting there, leaving an uncut ring in the middle of the face. It now cuts to the center before disengaging.

## [1.1.2] - 2026-12-05

### 改進 Changed
- 手機、平板按「全螢幕」時改用瀏覽器真正的全螢幕，收掉網址列；用返回鍵離開時按鈕會同步。電腦維持只放大 3D 畫面（Esc 是緊急停止）；iPhone Safari 不支援，只放大 3D 畫面。
  On phones and tablets, "Full screen" now uses the browser's real fullscreen and hides the address bar; leaving with the back gesture keeps the button in sync. Desktop still only enlarges the 3D view (Esc is the emergency stop); Safari on iPhone does not support it and only enlarges the 3D view.
- 很矮的直立手機（高度 600px 以下，例如 360×640 扣掉網址列）操作台再壓縮一級，3D 畫面變大。
  On very short portrait phones (600 px tall or less, e.g. 360×640 minus the address bar) the control dock is compacted further, leaving more room for the 3D view.

### 修正 Fixed
- 扣掉網址列後高度 560px 以下的直立手機被當成橫向，改用右側浮動面板，「細部 A」與座標顯示蓋住上方按鈕；現在依螢幕方向判斷，一律使用直立版面。
  Portrait phones 560 px tall or less (after the address bar) were treated as landscape: they got the floating side panel, and the detail view and readout covered the top buttons. Orientation is now checked, so they always get the portrait layout.
- v1.1.1 在電腦上按「全螢幕」後按 Esc，會同時離開全螢幕並觸發緊急停止；現在電腦不使用瀏覽器全螢幕。
  In v1.1.1, pressing Esc after "Full screen" on a desktop both left fullscreen and triggered the emergency stop; desktops no longer use browser fullscreen.

## [1.1.1] - 2026-12-05

### 改進 Changed
- 3D 機台中不會移動、材質相同的零件合併成單一網格，大幅減少每幀繪圖呼叫次數，低階裝置更順暢。
  Static machine parts sharing a material are merged into one mesh, cutting draw calls per frame.

### 修正 Fixed
- 重建夾爪時釋放舊的幾何資料，避免反覆換料後記憶體持續增加。
  Old jaw geometry is disposed when the jaws are rebuilt, so memory no longer grows after repeated stock changes.

## [1.1.0] - 2026-12-05

### 新增 Added
- **牙標**：在錯誤刻線合上半螺帽會亂牙；可用主軸反轉、半螺帽不放開的方式退回。
  Thread dial: closing the half-nut on the wrong line splits the thread; reverse the spindle to back out.
- **手輪背隙**：換向時有死區（機台面板可調），刻度環與 DRO 會差幾格。
  Handwheel backlash with an adjustable dead zone.
- **小刀台手輪**（`[` `]` 鍵）：車螺紋沿 29.5° 單側進刀，車錐度沿錐角進給。
  Compound rest handwheel (`[` `]` keys), feeding along 29.5° for threads or along the taper angle.

### 改進 Changed
- **單畫面版面**：電腦、平板、手機都不需捲動；手機直立時面板為底部抽屜、橫向為浮動面板，轉向時自動收起；標題列與下方操作列依實際寬度自動精簡。
  Single-screen layout on desktop, tablet and phone (portrait drawer, landscape floating panel); header and dock compact themselves by width.
- **省電繪圖**：畫面無變化時不重繪（閒置約 1 fps，上限約 60 fps）、限制畫布像素、效能不足時自動降解析度、降低陰影更新頻率、背景分頁暫停音效。
  Power-saving rendering: redraw only on change, capped pixel ratio, adaptive resolution, throttled shadows, sound paused in background tabs.
- 更新 README、程式內說明（小刀台按鍵）、英文翻譯與截圖。
  Updated README, in-app help, English translations and screenshots.

## [1.0.0] - 2026-11-28

首次公開發布。 First public release.

### 新增 Added
- 瀏覽器即可執行的單一 HTML 檔 3D 傳統車床模擬器（three.js）。
  Single-file 3D conventional lathe simulator running in the browser.
- 直接操作 3D 機台：手輪、主軸操作桿、自動進給桿、半螺帽、緊急停止、夾頭扳手、護罩、刀座、尾座。
- 安全連鎖：扳手未取下或護罩未關不能開車、旋轉中不能變速或量測、自動進給與半螺帽互鎖、吃刀過深與撞機警告。
- 8 種加工（外徑、端面、搪孔、螺紋、錐度、壓花、仿形、切斷）與 9 種 DEMO 自動加工。
- 數位顯示器（DRO）、切削數據計算、主軸慣性與即時合成音效。
- 學習內容：37 個零件的 3D 介紹、車床規格、車刀幾何、切削劑、安全守則、計算練習與隨堂測驗。
- 繁體中文、簡體中文（大陸術語）、English 三種語言，依瀏覽器語系自動切換；`tools/build.py` 產生多語版本。

[未發布 Unreleased]: https://github.com/samlin0925/lathe-simulator/compare/v1.1.2...HEAD
[1.1.2]: https://github.com/samlin0925/lathe-simulator/compare/v1.1.1...v1.1.2
[1.1.1]: https://github.com/samlin0925/lathe-simulator/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/samlin0925/lathe-simulator/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/samlin0925/lathe-simulator/releases/tag/v1.0.0
