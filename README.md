# 🐱 3D Cat Game
 
A virtual pet game built with React, React Three Fiber, and custom 3D models. Take care of your cat by feeding, playing, grooming, and letting it sleep!
 
## Features
 
- Interactive 3D cat model with idle, eating, playing, grooming, and sleeping animations
- Real-time stat tracking: hunger, happiness, energy, and cleanliness
- Custom 3D props (fish snack, comb, sleeping cat bed) animated with `useFrame`
- Camera auto-reset for consistent prop positioning during actions
- Responsive layout with CSS Modules for clean, themeable styling
## Tech Stack
 
- **React** (Vite)
- **Three.js** via `@react-three/fiber`
- **@react-three/drei** for model loading and camera controls
- **CSS Modules** for component-scoped styling
- 3D models created with **Meshy**
## Project Structure
 
```
src/
├── App.jsx                 # Main layout (3D scene + UI panels)
├── App.module.css
├── CatModel.jsx             # Cat model + idle/eat/play/groom animations
├── SnackModel.jsx            # Fish snack flying animation
├── CombModel.jsx              # Comb grooming animation
├── SleepModel.jsx               # Cat bed + sleeping cat model
├── CameraReset.jsx                # Resets camera angle per action
├── GameUI.jsx                       # Left side panel (stats, mood)
├── GameUI.module.css
├── ActionBar.jsx                       # Bottom action buttons
├── ActionBar.module.css
├── useGameStore.jsx                       # Game state (Context API)
└── styles/
    └── theme.css                            # Shared CSS variables
public/
├── cat.glb
├── snack.glb
├── comb.glb
└── sleep.glb
```
## 本機執行與驗證

```sh
npm install
npm run dev
npm test
npm run lint
npm run build
```

## 照顧規則與本次改善

- 餵食、玩耍、梳毛在動畫結束後只結算一次；進行中鎖住所有動作。
- 玩耍需要至少 22 點體力。梳毛的 2.8 秒動作與道具動畫同步。
- 睡眠每 5 秒恢復 7 點體力；叫醒不額外加體力，睡眠中僅能叫醒。
- 每 12 次照顧時間更新算一天（正常狀態約 60 秒），動作期間暫停消耗。
- 背景分頁暫停狀態消耗，不補算離線時間。
- 狀態與天數自動保存在目前瀏覽器的 localStorage；重新整理後從待機繼續。
  未完成動作不結算，損壞或不相容的存檔會回到初始狀態。
- 桌面與手機適應排版、鍵盤焦點、可讀取的數值條及動作提示。
- 3D 場景使用本地燈光，不再依賴遠端環境貼圖；限制像素密度降低繪製負擔。
- 3D 載入失敗時顯示重試提示。

## 介面與無損模型壓縮（2026-09-16）

- 手機改為精簡狀態區與四欄操作列，保留更多空間給小橘。
- 狀態條使用不同顏色並加上「偏低」文字；提高次要文字對比。
- 目前動作高亮、顯示進度條，支援偏好減少動態效果。
- 新增「視角歸位」按鈕與「怎麼玩」說明；動作中不可重設鏡頭。
- 清理重複樣式，維持原本房間與模型視覺。

模型採用 [EXT_meshopt_compression](https://github.com/KhronosGroup/glTF/tree/main/extensions/2.0/Vendor/EXT_meshopt_compression) 無損壓縮。
未使用減面、量化、法線濾波、頂點重新排序、貼圖縮圖或 JPEG 重新編碼。

| 模型 | 原始 MB | 壓縮後 MB |
| --- | ---: | ---: |
| 小橘 | 23.53 | 16.29 |
| 梳子 | 11.60 | 8.67 |
| 點心 | 13.49 | 9.83 |
| 睡眠 | 27.45 | 19.21 |
| 合計 | 76.08 | 54.00 |

MB 使用十進位。檔案縮小約 29%，解壓後的 GPU 幾何與貼圖內容不變，
因此不宣稱降低 GPU 記憶體需求或提高渲染幀率。首次載入仍需下載約 54 MB 模型。
目前 drei 載入器內建 Meshopt 解碼支援，毋須外部解碼服務。

原檔備份在 `.model-originals/`（已忽略，不會進入 Git 或網站建置）。
`npm run optimize:models` 可從備份重建；沒有備份的新 checkout 請先取得原檔。
壓縮前後逐一比對每個 buffer view 的完整 bytes，
`scripts/model-verification.json` 保留原始資料雜湊與檔案大小。
`npm test` 會解壓正式模型並驗證幾何、索引、貼圖與材質／場景 metadata 雜湊。
