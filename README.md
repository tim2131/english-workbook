# 英語題本｜English Workbook

英文模擬測驗與分項練習 **PWA**：購買題本、模擬測驗（計時、交卷計分）、練習模式（即時對答案）、成績與弱點分析、會員中心。
手機、平板、桌機各有專屬版面：手機與平板用底部分頁，桌機改成左側導覽＋滿版內容（字、圖示、按鈕依螢幕放大）；可「加入主畫面」像 App 一樣全螢幕使用。

> 作品集專案：介面依據我在公司設計的英語測驗 App（Figma）重製成可實際操作的網站。
> 題目為原創內容，品牌、公司資訊皆為虛構。

## 線上試玩

- 網址：**https://tim-english-workbook.vercel.app**
- 登入頁可以切換三種示範身分，帳密已帶入、直接按「登入」：
  - 考生 `member@example.com`
  - 管理者 `admin@example.com`（管理後台）
  - 補習班 `partner@example.com`（補習班專區）
  - 密碼都是 `Demo1234!`
- 每位訪客都有**獨立的示範資料**（已購題本、作答到一半的考卷、購物車、兌換代碼），互不影響，24 小時後自動清除；會員中心可一鍵重設
- 付款、寄信皆為模擬：結帳頁可勾選「模擬付款失敗」，註冊與忘記密碼會直接提供驗證／重設連結
- 兌換代碼可用 `DEMO-2026-7K4M`

## 功能

| 區塊 | 內容 |
| --- | --- |
| 帳號 | 登入（記住我 30 天）、註冊與信箱驗證、忘記密碼／重設、修改密碼（其他裝置自動登出）、個人資料、偏好設定（字級、自動對答案） |
| 購買 | 題本目錄與篩選、題本介紹、購物車（勾選、刪除、復原、兩本折 30）、結帳（付款方式、發票）、付款失敗、訂單紀錄、兌換代碼 |
| 作答 | 模擬測驗 100 題 75 分鐘（伺服器計時，時間到自動交卷）、題目導覽、標記、每題自動儲存、跨裝置接續；練習模式即時對答案與解析 |
| 聽力 | 用瀏覽器內建語音朗讀錄音稿（男女聲對話），模擬測驗只能播放一次、練習可重播；Part 1 為自繪情境插圖 |
| 分析 | 換算 990 分、分項與題型答對率、與上一次比較、弱點分析、成績趨勢、本週學習統計 |
| 題庫 | 4 本題本、299 題原創題目，每題附中文解析 |
| 管理後台 | 營運總覽（營收、兌換率、待處理事項、近 14 天營收）、訂單與退款（收回題本使用權）、兌換代碼批次（產生、作廢、匯出 CSV）、會員管理（停權／恢復、寄送重設密碼信）、題本管理（價格、上下架）、題庫管理（修改題目、選項分布、還原）、問題回饋回覆、操作紀錄 |
| 補習班專區 | 班級總覽（兌換率、平均分數、活躍度、班級各 Part 答對率）、學生成績與成績單（弱點題型、作答紀錄）、代碼管理（複製、匯出未兌換代碼）；只看得到發給自己單位的代碼與學生 |
| 清單體驗 | 帶筆數的狀態頁籤、搜尋（按 Enter 或「搜尋」才送出）、下拉篩選、「符合 N 筆・清除篩選」、固定格數的頁碼列（最前／上一頁／…／下一頁／最後）；篩選條件存在網址；手機表格變卡片 |

## 技術

- **前端**：Vue 3、Vue Router、Pinia、Vite、TypeScript；PWA（manifest、Service Worker、離線外殼）；頁面轉場（往內推入／返回推回／分頁淡入）、彈窗與抽屜動畫
- **後端**：Node.js、Express 5、TypeScript、Zod 驗證；前後端共用驗證規則與型別（`packages/shared`）
- **資料庫**：MySQL 8（正式環境 TiDB Cloud，TLS 加密連線），參數化查詢、交易、外鍵連鎖刪除
- **部署**：Vercel（前端 CDN＋API 無伺服器函式）＋ TiDB Cloud；Docker 多階段建置，`docker compose up` 可在本機一鍵啟動

## 資安設計

- 密碼 bcrypt 雜湊；連續錯 5 次鎖定 15 分鐘；帳號不存在時也做比對，避免從回應時間猜出帳號
- 登入憑證放 httpOnly cookie（JS 讀不到）；改密碼時讓所有舊憑證失效
- CSRF 雙重提交 token＋來源檢查；Helmet 安全標頭與 CSP；正式環境強制 HTTPS
- 依 IP 限流（API、登入、建立示範環境）；日誌不記錄密碼與 cookie
- 模擬測驗交卷前，API 不會回傳正確答案與解析（不能從瀏覽器開發者工具偷看）
- 每位訪客的資料以沙盒隔離，所有查詢都帶入使用者與沙盒條件

## 本機開發

```bash
cp .env.example .env              # 預設連 mysql://ewb:ewb@127.0.0.1:3306/ewb
npm install
npm run db:setup                  # 建立資料表並寫入題庫
npm run dev                       # 前端 http://localhost:5173（API 在 4100，經 Vite 代理）
npm test                          # API 整合測試 30 組，含三種身分的權限（需要 ewb_test 資料庫）
```

或用 Docker：`docker compose up --build` → http://localhost:4000

### Docker 開發環境（熱更新，不必在主機安裝 Node.js）

```bash
docker compose -f docker-compose.dev.yml up
```

- 網站 http://localhost:5175（Vite，存檔後畫面立即更新）
- API http://localhost:4100/api/health（tsx watch，存檔後自動重啟）
- MySQL `127.0.0.1:3310`（帳號／密碼 `ewb`），另外建好測試用的 `ewb_test`
- 測試：`docker compose -f docker-compose.dev.yml exec api npm test`
- 埠號被占用時可用 `WEB_PORT`、`API_PORT`、`DB_PORT` 改掉

## 專案結構

```
apps/api        Express API（routes、services、db/migrations、db/content 題庫）
apps/web        Vue 3 PWA（pages、components、styles/design.css 與 Figma 同一套設計）
packages/shared 前後端共用：驗證規則、型別、計分方式
```
