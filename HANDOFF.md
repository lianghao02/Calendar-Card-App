# HANDOFF

## 核心元資料 (Metadata)
- **Repository**：lianghao02/Calendar-Card-App
- **Branch**：main
- **Commit SHA**：`1dafee1`（繼 `v1.3.3` `aabcc33` 後之 iOS 安全區、觸控熱區與離線／儲存容錯修補）
- **Skill Version**：v1.0.0
- **Task Type**：FIX / HANDOFF
- **Local Path Hint**：11_Calendar-Card-App

---

## 目前狀態
可交付（`1dafee1` 已提交並推送至 `origin/main`；最新 `npm test` 29/29 通過、暖紙手帳 Design Tokens 跨專案驗證通過；真實手機端已安裝 PWA 之離線更新與 Firebase 實機登入驗收仍保留為已知限制）。

## 本輪目標
對齊 2026-11-22～2026-12-13 最新提交實況（`046f372`、`aabcc33` v1.3.3、`1dafee1`）並更新過時之 `AGENTS.md` 與本交接檔。

## 基準與已確認事實 (Baseline & Confirmed Facts)
- `v1.3.3`（`aabcc33`）：完成 `design-system/mobile-series` 暖紙手帳觸感系對齊（寶藍 `#2563EB`／暖紙底 `#FAF5E8`）、PWA 主題色與 Build 41 快取更新；Firebase 家庭專案 `calendar-family-lianghao02`（`asia-east1`）與正式規則已上線，原 GitHub Pages 已轉導至 Firebase Hosting。
- `1dafee1`（2026-12-13）：補齊 iOS 安全區與觸控熱區，並強化 `sw.js` 離線快取、`js/api.js`／`js/firebase-calendar.js`／`js/legacy-api.js` 與本機 `localStorage` 容錯（`index.html`、`style.css`、`sw.js` 與相關 JS 模組）。

## 已完成 (Completed)
- 修正 `AGENTS.md` 過時內容（由舊莫蘭迪與遷移前規則更新為現行暖紙手帳系列、Firebase 正式上線與 PWA／SW 隔離邊界，並補齊 `npm test`、`npm run test:rules` 與 `validate-tokens.mjs` 驗證指令）。
- 整理並校準 `HANDOFF.md`（移除過時 `v1.3.1` 片段與筆誤，對齊 `1dafee1` 與三色問題分級）。

## 異動檔案 (Changed Files)
- 本輪治理同步：`AGENTS.md`、`HANDOFF.md`（前筆功能修復 `1dafee1` 異動：`index.html`、`style.css`、`sw.js`、`js/api.js`、`js/app.js`、`js/firebase-calendar.js`、`js/legacy-api.js`）。

## 刻意未修改 (Do Not Do / Deliberately Omitted)
- 未更動 Firebase 安全規則、正式雲端資料、既有部署包或業務程式邏輯。

## 尚未完成 (Remaining Work)
- **🔴 阻斷（必須修）**：無。
- **🟡 重要（當次修正）**：無。
- **🟢 改善建議（暫緩）**：真實手機（iOS / Android）已安裝 PWA 的離線更新與 Firebase 正式登入端到端驗收仍待實機補齊；後續若要為 `1dafee1` 同步更新 Firebase Hosting／Release 版本號，可再走 RELEASE 流程。

## 驗證結果 (Validation)
### 已執行測試與結果
- `npm test`（`scripts/check.mjs`＋`node --test tests/*.test.mjs`）：PASS（`29/29` 通過）。
- `powershell -ExecutionPolicy Bypass -File scripts\qa.ps1`：PASS（`git diff --check` 與敏感值掃描通過）。
- `node design-system/mobile-series/scripts/validate-tokens.mjs`：PASS（`11_Calendar-Card-App` canvas/ink/accent/manifest 全數對齊）。
### 尚未驗證項目
- 真實手機已安裝 PWA 的更新／離線實機驗收；本輪未重跑 Firebase Emulator 規則測試（規則檔未變更）或重新部署 Firebase Hosting。
### 已知風險 (Known Risks)
- 原始碼修補（`1dafee1`）須經正式部署才會反映到 Firebase Hosting 與既有已安裝 PWA。

## Git 狀態
- Commit：功能基線 `1dafee1`（本輪治理文件修訂已提交並推送至 `origin/main`）
- Push：是
- Working Tree：Clean
- Branch：main

## 下一步建議動作 (Next Recommended Action)
後續若需將 `1dafee1` 推送上線至 Firebase Hosting，再依 `FIREBASE_SETUP.md` 執行部署與實機驗收。

## 發布狀態 (Release Status)
最近正式版為 `v1.3.3`；`1dafee1` 修補已入 `main`，尚未另行升版發布。
