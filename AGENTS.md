# 11_Calendar-Card-App Agent 開發規範

本專案遵循目前有效之全域開發憲法；本檔僅定義專案專屬規則與例外。

---

## 1. 技術棧與前端架構邊界
- **主力架構**：純靜態 Web（HTML5 / ES2020 JavaScript Modules / CSS）標準 PWA（含 `manifest.webmanifest` 與 `sw.js` 離線快取）；家庭共用正式版採 Firebase Authentication／Firestore（專案 `calendar-family-lianghao02`，台灣 `asia-east1`），保留本機儲存模式與選用舊版 GAS 模式。
- **架構純粹性與視覺系列標準**：
  - 本工具對齊 `design-system/mobile-series` 暖紙手帳觸感系（`[data-series-app="calendar"]`，主色寶藍 `#2563EB`／暖紙底 `#FAF5E8`），並受 `design-system/mobile-series/scripts/validate-tokens.mjs` 自動驗證；修改配色或 `manifest.webmanifest` 時須維持對齊。
  - **嚴禁引入 React、Vue 等大型前端 SPA 框架**，維持免編譯、現代瀏覽器原生 ES Modules 即開即用（本機啟動以 `RUN.bat` 或 `py -3 -m http.server` 提供靜態服務）。
  - Service Worker（`sw.js`）啟用清理舊快取時，**只允許刪除符合本專案 `CACHE_PREFIX` 的舊版本**，嚴禁誤刪同來源其他專案快取；`OPTIONAL_ASSETS`（如 `google_api_config.js`）404 缺失不得阻斷安裝。

---

## 2. 業務領域與同步狀態核心邊界 (透明狀態原則)
- **嚴格區分「本機模式」與「雲端同步（Firebase / 選用 GAS）」狀態**：
  - **本機模式**：活動資料僅存放於瀏覽器 Storage，必須明確提示使用者「本機資料不等同雲端備份，清除快取或更換設備不會自動保留」，且強化 `localStorage` 容錯避免損毀阻斷啟動。
  - **雲端同步模式**：必須在 UI 清楚呈現即時同步狀態：
    - ⏳ 同步進行中（請求鎖定中）
    - ✅ 同步成功（時間戳記錄）
    - ❌ 同步失敗（明確回傳原因，如網路異常、權限拒絕、配額超限或鎖定逾時）
- **資安與資料防護底線**：
  - Firebase 家庭成員由可信管理端設定；網頁不得自行授權。核准成員共用行程，非成員、未登入及跨家庭存取一律拒絕。
  - Firebase 設定集中於被 Git 忽略的 `firebase.local.json` 或部署環境變數，正式部署包（`scripts/prepare-pages.mjs`）才注入公開網頁設定，**絕不可包含服務帳戶私鑰或舊 GAS Token**；保留原 GitHub Pages 網址轉導至 Firebase Hosting。
  - **不得自動上傳本機行程**；手動匯入預覽必須明確告知家人共用及分批重試的行為。
  - **嚴禁假性同步成功**：若雲端同步失敗，**絕對不可讓使用者誤以為資料已安全上雲**，必須保留本機資料並提示重新嘗試。
  - **舊版 GAS 選用設定隔離**：`google_api_config.js` 已移出 Git 追蹤（由 `google_api_config.example.js` 建立本機檔），僅存放公開 Web App 部署 URL，**嚴禁硬編碼任何密碼、個人 Access Token 或機密憑證**；`prepare-pages.mjs` 產出之部署包一律覆寫為空物件 `window.GOOGLE_API_CONFIG = {};`。

---

## 3. 核心驗證方式
- 修改 JavaScript、Apps Script、Service Worker 或部署腳本後，必須執行完整檢查與單元測試：
  ```powershell
  npm test
  powershell -ExecutionPolicy Bypass -File scripts\qa.ps1
  ```
  - `npm test` 會依序執行 `scripts/check.mjs`（全目錄語法檢查）與 `node --test tests/*.test.mjs`。
  - 修改 Firestore 安全規則時另執行 `npm run test:rules`（需 Firestore Emulator）。
  - 修改配色變數或 `manifest.webmanifest` 時，於工作區根目錄加跑 `node design-system/mobile-series/scripts/validate-tokens.mjs`。
