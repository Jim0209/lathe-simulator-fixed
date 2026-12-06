# 更新紀錄 · Changelog

本檔記錄每個版本的重要變更，格式參考 [Keep a Changelog](https://keepachangelog.com/zh-TW/1.1.0/)，版本號採用 [語意化版本](https://semver.org/lang/zh-TW/)。
程式內的版本號在 `src/index.html` 的「關於」視窗（`版本` 欄位），發新版時請一併更新。

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [未發布 Unreleased]

### 新增 Added
- 面板新增「任務」分頁：7 個加工任務（入門、基礎、進階），每題有工程圖、尺寸公差與操作提示，「放大圖 A」以藍色虛線顯示目標輪廓。開始任務會換上指定材料。
  New "Tasks" tab in the panel: 7 machining tasks (beginner, basic, advanced), each with a drawing, tolerances and tips; Detail A shows the target profile as a blue dashed line. Starting a task clamps the specified stock.
- 交件評分：停車後依外徑、內徑、肩部位置、全長（切斷後的成品）、錐角、螺紋牙深、壓花範圍、表面粗糙度給分，超出公差 2 倍內給一半；撞刀、亂牙、吃刀過深、扳手未取下等危險操作每次扣 5 分（最多 30 分），並列出改進建議。各任務最佳成績保存在瀏覽器。
  Grading: after stopping the spindle, points are given for outside and bore diameters, shoulder positions, overall length (of the parted-off piece), taper angle, thread depth, knurl coverage and surface roughness, with half points within twice the tolerance. Each unsafe action (crash, split thread, cut too deep, chuck key left in, …) costs 5 points (30 at most), and the result lists what to improve. The best score for each task is saved in the browser.
- 工件每一段會記錄最後一刀留下的理論表面粗糙度，切削速度低於建議值的 30% 時粗糙度變差。
  Each section of the workpiece now records the theoretical roughness left by the last cut; cutting below 30% of the recommended speed makes it rougher.

### 改進 Changed
- **原始碼改為分資料夾的模組化架構**：原本單一的 `src/lathe.src.html` 拆成 `src/index.html`（頁面結構）、`src/styles/`（11 個樣式表）、`src/js/`（36 個 ES 模組，依 core、i18n、data、sim、render、input、ui、audio、features、app 分類）與 `src/locales/`（翻譯）。`tools/build.py` 改為把這些檔案打包成發布用的單檔 `index.html`，網址、離線雙擊開啟與 GitHub Pages 部署方式都不變；開發時可用新的 `tools/serve.py` 直接執行模組版。
  **Sources are now split into folders and modules**: the single `src/lathe.src.html` became `src/index.html` (markup), `src/styles/` (11 style sheets), `src/js/` (36 ES modules grouped into core, i18n, data, sim, render, input, ui, audio, features and app) and `src/locales/` (translations). `tools/build.py` now bundles them into the single-file `index.html`, so the URL, double-click use and GitHub Pages deployment are unchanged; the new `tools/serve.py` runs the module version for development.
- 預設語言為英文，依瀏覽器語系自動切換繁體中文（`zh-TW`、`zh-HK`、`zh-MO`、`zh-Hant`）或簡體中文；翻譯改在 three.js 載入前套用，英文使用者不會先看到一閃而過的中文畫面。
  English is the default language; Traditional or Simplified Chinese is picked from the browser language. Translations are now applied before three.js loads, so English users no longer see the Chinese UI flash first.
- 新增 `tests/smoke_test.py`：用瀏覽器檢查五種語系的載入、語言選擇、3D 畫面、英文介面是否有漏翻，以及任務評分與 DEMO。
  Added `tests/smoke_test.py`, a browser test that checks loading, language selection, the 3D view and leftover Chinese in the English UI for five browser languages, and runs a task grading and a DEMO.
- 面板分頁按鈕稍微縮窄，英文介面的關閉鈕不再貼到右緣。
  Panel tab buttons are slightly narrower so the close button no longer touches the right edge in English.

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
