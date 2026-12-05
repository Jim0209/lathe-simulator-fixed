# 更新紀錄 · Changelog

本檔記錄每個版本的重要變更，格式參考 [Keep a Changelog](https://keepachangelog.com/zh-TW/1.1.0/)，版本號採用 [語意化版本](https://semver.org/lang/zh-TW/)。
程式內的版本號在 `src/lathe.src.html` 的「關於」視窗（`版本` 欄位），發新版時請一併更新。

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [未發布 Unreleased]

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

[未發布 Unreleased]: https://github.com/samlin0925/lathe-simulator/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/samlin0925/lathe-simulator/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/samlin0925/lathe-simulator/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/samlin0925/lathe-simulator/releases/tag/v1.0.0
