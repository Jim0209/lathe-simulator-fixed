# 傳統車床操作模擬器 · Conventional Lathe Simulator

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
![three.js](https://img.shields.io/badge/three.js-r160-black)
![Languages](https://img.shields.io/badge/i18n-繁中%20%7C%20简中%20%7C%20English-blue)
![No install](https://img.shields.io/badge/runs%20in-browser-orange)

**[繁體中文](#繁體中文) ｜ [English](#english)**

![Screenshot](docs/screenshot-zh-TW.png)

> 🔗 **線上試用 / Live demo：** `https://samlin0925.github.io/lathe-simulator/`

---

## 繁體中文

### 簡介

一個在瀏覽器裡就能操作的 **3D 傳統車床（普通車床／高速車床）模擬器**，給機械科學生、職訓學員與老師使用。
直接用滑鼠或手指轉動縱向、橫向手輪，扳動主軸操作桿、自動進給桿與半螺帽，就能看到車刀切削工件、切屑飛出、數位顯示器（DRO）讀值變化；也可以選擇 DEMO，讓機台自動做出階級軸、螺桿、西洋棋兵、陀螺等成品。

整個程式只有**一個 HTML 檔**，不用安裝、不需要伺服器，電腦、平板、手機都能用。

### 特色

- **直接操作機器**：拖曳 3D 手輪、點擊操作桿、開關、緊急停止、夾頭扳手、護罩、刀座（換刀）、尾座。
- **真實的操作流程與安全連鎖**：扳手沒取下不能開車、護罩未關主軸無法啟動、旋轉中不能變速或量測、自動進給與半螺帽互鎖；吃刀過深、撞到夾爪或頂心會警告。
- **8 種加工**：外徑、端面、搪孔、車螺紋、錐度、壓花、仿形、切斷，可在同一支工件上接續加工。
- **9 種 DEMO 自動加工**：階級軸、螺桿 M20×2.5、壓花手柄、車床頂心、西洋棋兵、軸套、V 型皮帶輪、圓球把手、陀螺；成品會掉進切屑盤。
- **7 個加工任務與評分**：從入門到進階（外徑、階級軸、端面與切斷、錐度銷、螺桿、軸套、壓花手柄），每題有工程圖與公差，「放大圖 A」會畫出藍色虛線目標輪廓。自己照圖加工，停車後按「交件評分」：依尺寸公差、肩部位置、錐角、牙深、壓花範圍與表面粗糙度給分（超出公差 2 倍內給一半），撞刀、亂牙、扳手沒取下等危險操作每次扣 5 分，並列出改進建議；各任務的最佳成績會保存在瀏覽器。
- **牙標、背隙、小刀台**：在牙標錯誤刻線合上半螺帽會亂牙，可用反轉退回法；手輪換向有背隙死區（機台面板可調），刻度環與 DRO 會差幾格；小刀台有獨立手輪，車螺紋時沿 29.5° 單側進刀、車錐度時沿錐角進給。
- **數位顯示器（DRO）**：X（直徑／半徑）、Z、轉速與切削速度；可歸零、ABS/INC、mm/inch、對刀輸入。
- **切削數據**：切削速度、材料移除率、切削力、所需功率、理論粗糙度、加工時間，並提示是否超出建議值。
- **主軸慣性與音效**：轉速會慢慢爬升／停下；馬達、切削、切削液聲依狀況變化（可關閉）。
- **學習內容**：37 個零件的 3D 介紹、車床規格與種類、車刀幾何、切削劑、安全守則；9 種題型的計算練習與隨堂測驗。
- **單畫面操作台**：下一步提示會帶你完成開機流程，手輪與常用開關都在畫面下方，不用捲動頁面。電腦、平板、手機（直立或橫向）都會依螢幕大小自動調整版面：手機直立時面板改為底部抽屜，橫向時改為右側浮動面板，轉向時會自動收起面板。在手機、平板上按「全螢幕」會收掉瀏覽器網址列（iPhone 的 Safari 不支援，只會放大 3D 畫面）。
- **省電繪圖**：畫面沒有變化時不重繪 3D（閒置約每秒 1 次），最高約 60 fps；不動的機台零件合併繪製，減少約四成繪圖指令；高解析螢幕會限制畫布像素，效能不足時自動降低解析度；切到背景分頁時暫停音效，適合在平板、手機或教室電腦上長時間開著。
- **三種語言**：繁體中文、简体中文（使用中國大陸慣用術語，如卡盤、絲槓、鏜孔）、English，依瀏覽器語系自動切換，其他語系預設英文；右上角可手動切換。

### 快速開始

**線上使用**：開啟 GitHub Pages 網址即可。

**在自己電腦上執行**：

```bash
git clone https://github.com/samlin0925/lathe-simulator.git
cd lathe-simulator
python -m http.server 8000
# 瀏覽器開啟 http://localhost:8000
```

也可以直接雙擊 `index.html` 開啟。程式會從 CDN 載入 three.js 與字型，**第一次開啟需要連網**。3D 畫面需要支援 WebGL 的瀏覽器（Chrome、Edge、Safari、Firefox 的新版本皆可）。

**發布到 GitHub Pages**：Repository → Settings → Pages → Source 選 `Deploy from a branch`，Branch 選 `main`、資料夾 `/ (root)`，儲存後約 1 分鐘即可使用。

### 操作方式

| 動作 | 方法 |
|---|---|
| 轉動手輪 | 拖曳畫面下方的大手輪或 3D 機台上的手輪；游標停在手輪上用滾輪微調（Shift 加快） |
| 操作零件 | 點擊 3D 機台上的操作桿、開關、按鈕、刀座、尾座等 |
| 旋轉／平移／縮放視角 | 拖曳空白處／右鍵拖曳／滾輪（手機：單指旋轉、雙指縮放） |
| 鍵盤 | `←` `→` 縱向移動、`↑` `↓` 進刀／退刀、`[` `]` 小刀台、`Space` 自動車一刀、`Esc` 緊急停止、`R` 裝夾新料、`M` 量測、`L` 零件標示 |

### 語言設定

- 自動：依瀏覽器語系（`zh-TW`、`zh-HK` → 繁中；`zh-CN`、`zh-SG`、`zh` → 简中；`en` → 英文；其他 → 英文）。
- 手動：右上角語言選單；或在網址後加上 `#lang-tw`、`#lang-cn`、`#lang-en`。

### 專案結構

```
lathe-simulator/
├── index.html              ← 發布用的完整程式（直接開啟或部署）
├── src/
│   ├── lathe.src.html      ← 原始碼（繁體中文介面文字）
│   └── i18n/
│       ├── en.json         ← 英文翻譯（key 為繁中原文）
│       └── zh-CN-terms.json← 簡中機械術語對照（卡盤、絲槓、鏜孔…）
├── tools/build.py          ← 產生 index.html（含三語字典）
├── docs/                   ← 截圖
├── CHANGELOG.md          ← 版本更新紀錄
├── LICENSE
└── README.md
```

### 修改文字與翻譯

1. 修改 `src/lathe.src.html`（介面文字以繁體中文撰寫）。
2. 安裝 OpenCC：`pip install opencc-python-reimplemented`
3. 執行 `python tools/build.py`，會重新產生 `index.html`，並列出還沒有英文翻譯的字串。
4. 把缺少的字串加進 `src/i18n/en.json`（含 `${...}` 的範本請保留原樣），再執行一次。
   簡體中文由 OpenCC 自動轉換，再套用 `zh-CN-terms.json` 的術語對照。

### 技術

純 HTML／CSS／JavaScript，3D 使用 [three.js](https://threejs.org/)（WebGL），音效使用 Web Audio API 即時合成，沒有其他相依套件。

### 授權與作者

- 作者：**Sam Lin**（samlin0925@gmail.com）
- 授權：[MIT License](LICENSE)。歡迎使用、修改、再發布或用於教學與商業用途，**但必須保留原作者的版權聲明與授權文字**（程式內「關於」視窗及原始碼開頭的作者資訊請勿移除）。

### 免責聲明

本模擬器為教學用途，切削數值為簡化模型估算，機台外觀為通用造型示意，不代表任何特定品牌。實際加工請依機台手冊、刀具廠商建議與現場師傅指導。

---

## English

### About

A **3D conventional (engine) lathe simulator** that runs in the browser, made for machining students, vocational trainees and teachers.
Turn the carriage and cross-slide handwheels with your mouse or finger, pull the spindle lever, auto-feed lever and half-nut, and watch the tool cut, the chips fly and the digital readout (DRO) change. Or pick a DEMO and let the machine produce a stepped shaft, a threaded rod, a chess pawn, a spinning top and more.

The whole app is **a single HTML file** — no install, no server — and works on desktop, tablet and phone.

### Features

- **Operate the machine directly**: drag the 3D handwheels; click levers, switches, the emergency stop, chuck key, chuck guard, tool post (tool change) and tailstock.
- **Realistic procedure and safety interlocks**: the spindle won't start with the chuck key in or the guard open, no speed changes or measuring while it turns, auto feed and half-nut are interlocked; warnings for excessive depth of cut and crashes into the jaws or tailstock center.
- **8 operations**: OD turning, facing, boring, threading, taper, knurling, profiling and parting — all on the same workpiece.
- **9 automatic DEMOs**: stepped shaft, M20×2.5 threaded rod, knurled handle, lathe center, chess pawn, bushing, V-belt pulley, ball knob and spinning top; the finished part drops into the chip tray.
- **7 machining tasks with grading**: from beginner to advanced (OD turning, stepped shaft, facing and parting, taper pin, threaded rod, bushing, knurled handle). Each task has a drawing with tolerances, and Detail A shows the target profile as a blue dashed line. Machine the part yourself, stop the spindle and press "Submit for grading": points are given for diameters, shoulder positions, taper angle, thread depth, knurl coverage and surface roughness (half points within twice the tolerance). Each unsafe action such as a crash, a split thread or leaving the chuck key in costs 5 points, and the result lists what to improve. Your best score for each task is saved in the browser.
- **Thread dial, backlash, compound rest**: closing the half-nut on the wrong dial line splits the thread (or reverse the spindle to back out with the nut closed); reversing a handwheel has a backlash dead zone (adjustable in the machine panel), so the dial ring and DRO can disagree; the compound rest has its own handwheel and feeds along 29.5° for threads or along the taper angle.
- **Digital readout (DRO)**: X (diameter/radius), Z, spindle speed and cutting speed; zero, ABS/INC, mm/inch and touch-off.
- **Cutting data**: cutting speed, removal rate, cutting force, power, theoretical roughness and machining time, with warnings when you exceed recommended values.
- **Spindle inertia and sound**: the spindle ramps up and coasts down; motor, cutting and coolant sounds react to what you do (can be muted).
- **Learning content**: a 3D guide to 37 lathe parts, specifications and lathe types, tool geometry, cutting fluids, safety rules; calculation practice (9 problem types) and a quiz.
- **Single-screen cockpit**: a "next step" bar walks you through start-up; handwheels and key controls sit under the machine, so you never have to scroll. The layout adapts to desktop, tablet and phone (portrait or landscape): on a portrait phone the panel becomes a bottom drawer, in landscape a floating side panel, and it closes itself when you rotate the device. On phones and tablets, "Full screen" also hides the browser's address bar (not supported by Safari on iPhone, where it only enlarges the 3D view).
- **Power-friendly rendering**: the 3D view is not redrawn while nothing changes (about once a second when idle) and is capped at about 60 fps; static machine parts are merged, cutting draw calls by about 40%; the canvas resolution is limited on high-DPI screens and lowered automatically if the device can't keep up; sound pauses in a background tab — fine to leave open on tablets, phones and classroom PCs.
- **Three languages**: Traditional Chinese, Simplified Chinese (mainland terminology) and English, picked from the browser language with English as the fallback; switch any time from the header.

### Quick start

**Online**: open the GitHub Pages URL.

**Locally**:

```bash
git clone https://github.com/samlin0925/lathe-simulator.git
cd lathe-simulator
python -m http.server 8000
# open http://localhost:8000
```

You can also double-click `index.html`. three.js and the fonts load from a CDN, so **an internet connection is needed the first time**. The 3D view needs a browser with WebGL (any recent Chrome, Edge, Safari or Firefox).

**Publish on GitHub Pages**: Repository → Settings → Pages → Source `Deploy from a branch`, Branch `main`, folder `/ (root)`. It goes live in about a minute.

### Controls

| Action | How |
|---|---|
| Turn a handwheel | Drag the big handwheels under the machine or the ones on the 3D model; hover and scroll for fine steps (Shift = faster) |
| Use a part | Click levers, switches, buttons, the tool post, tailstock, etc. on the 3D machine |
| Orbit / pan / zoom | Drag empty space / right-drag / scroll (phone: one finger orbits, two fingers zoom) |
| Keyboard | `←` `→` carriage, `↑` `↓` feed in/out, `[` `]` compound rest, `Space` auto pass, `Esc` E-stop, `R` new stock, `M` measure, `L` labels |

### Language

- Automatic from the browser (`zh-TW`, `zh-HK` → Traditional; `zh-CN`, `zh-SG`, `zh` → Simplified; `en` → English; anything else → English).
- Manual: the language menu in the header, or add `#lang-tw`, `#lang-cn` or `#lang-en` to the URL.

### Project layout

```
lathe-simulator/
├── index.html              ← the complete app (open or deploy this)
├── src/
│   ├── lathe.src.html      ← source (UI text written in Traditional Chinese)
│   └── i18n/
│       ├── en.json         ← English translations (keyed by the Chinese text)
│       └── zh-CN-terms.json← Simplified Chinese machining terms
├── tools/build.py          ← builds index.html with the three dictionaries
├── docs/                   ← screenshots
├── CHANGELOG.md          ← version history
├── LICENSE
└── README.md
```

### Editing text and translations

1. Edit `src/lathe.src.html` (UI text is written in Traditional Chinese).
2. `pip install opencc-python-reimplemented`
3. Run `python tools/build.py` — it rebuilds `index.html` and lists strings that still need English.
4. Add them to `src/i18n/en.json` (keep any `${...}` placeholders exactly as in the source) and run it again.
   Simplified Chinese is converted automatically by OpenCC, then `zh-CN-terms.json` applies mainland terminology.

### Tech

Plain HTML/CSS/JavaScript. 3D with [three.js](https://threejs.org/) (WebGL); sound synthesized live with the Web Audio API. No other dependencies.

### License and author

- Author: **Sam Lin** (samlin0925@gmail.com)
- License: [MIT](LICENSE). You may use, modify and redistribute it, including in teaching and commercial projects, **as long as the copyright notice and license text are kept** (please keep the author information in the in-app "About" dialog and at the top of the source).

### Disclaimer

This simulator is for teaching. Cutting values come from simplified models and the machine is a generic design that does not represent any brand. For real machining, follow the machine manual, the tool maker's data and your instructor.

---

<p align="center">
  <img src="docs/screenshot-en.png" width="49%" alt="English UI">
  <img src="docs/demo-spinning-top.png" width="49%" alt="DEMO: spinning top">
  <img src="docs/task-grading.png" width="49%" alt="Task grading">
</p>

© 2026 Sam Lin · samlin0925@gmail.com · MIT License
