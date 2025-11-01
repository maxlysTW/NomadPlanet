# 後端整合指南

## 📋 整合狀態

✅ **已完成整合**

- Self 後端 API 對接
- QR 碼生成與顯示
- 狀態輪詢機制
- 驗證流程完整實現

## 🚀 啟動步驟

### 1. 啟動 Self 後端

```bash
cd /Users/maxlin/Desktop/遊牧星球/app_100_RWA/self-backend
npm install  # 首次運行需要
npm start
```

後端會運行在 `http://localhost:3000`

### 2. 啟動前端

```bash
cd /Users/maxlin/Desktop/遊牧星球/nomad-planet-frontend
npm run dev
```

前端會運行在 `http://localhost:3002`（已配置代理）

## 🔧 配置說明

### 後端環境變數（可選）

在 `app_100_RWA/self-backend/` 創建 `.env` 文件：

```env
PORT=3000
FRONTEND_BASE=http://localhost:3002
VERIFICATION_URL_TEMPLATE=http://localhost:3000/session/{sessionId}

# Self SDK 配置（可選）
SELF_APP_NAME=nomad-planet-rwa
SELF_ENDPOINT=https://playground.self.xyz/api/verify
SELF_MOCK=true
SELF_MIN_AGE=18
```

### 前端配置

前端已配置代理，所有 `/api/*` 請求會自動轉發到後端 `http://localhost:3000`

如需更改後端 URL，修改：

- `vite.config.ts` 中的 proxy target
- 或設置環境變數 `VITE_SELF_API_URL`

## 📡 API 端點

### 後端提供：

1. **POST /api/self/start**
   - 請求：`{ challenge, address, commitment }`
   - 響應：`{ sessionId, verificationUrl }`

2. **GET /api/self/status/:sessionId**
   - 響應：`{ status: 'pending'|'verified'|'failed', identityHash?, verifiedAt? }`

3. **POST /api/self/callback**
   - 請求：`{ sessionId, reputHash?, proof?, publicSignals?, attestationId? }`
   - 用於接收驗證結果

4. **GET /session/:sessionId**
   - 模擬頁面，用於測試

## 🎯 功能流程

1. **用戶連接錢包** → 自動彈出 Self 驗證 Dialog
2. **點擊「開始驗證」** → 前端生成 challenge/commitment，調用 `/api/self/start`
3. **後端返回** → `sessionId` 和 `verificationUrl`
4. **前端生成 QR 碼** → 使用在線 API 生成 QR 圖片
5. **用戶掃描 QR** → 手機打開 `verificationUrl`，完成驗證
6. **後端回調** → Self App 或模擬頁面調用 `/api/self/callback`
7. **前端輪詢** → 每 2 秒檢查狀態，驗證成功後更新 UI

## 🧪 測試流程

### 方法 1：使用模擬頁面

1. 啟動驗證後，複製 `verificationUrl`
2. 在瀏覽器打開該 URL（例如：`http://localhost:3000/session/xxx`）
3. 點擊「Simulate Self verification」按鈕
4. 前端會自動檢測到驗證成功

### 方法 2：使用測試模式

在開發環境下，Dialog 中會顯示「🧪 測試模式」按鈕，可直接跳過驗證。

## 📝 合約地址確認

已使用 `Re_RWA004/app_100_RWA/frontend/config.js` 中的最新地址：

- ✅ SPOD: `0xFa851Efe8426aD3a16fC37bC56860A6aC5733742`
- ✅ AssetRegistry721: `0xe7daAC41801405ccdC64831E1d620df2a692e53d`
- ✅ VaultFactory: `0xAAa4c3245D69126760076EE965066900E7Efd5E4`
- ✅ FixedPriceFractionSale: `0x6e385E9fA3A8Ad838d018C721Bc78dc550aaCf47`（已更新）
- ✅ 質押系統地址已全部整合

## ⚠️ 注意事項

1. **端口衝突**：前端使用 `3002`，後端使用 `3000`，避免衝突
2. **跨域問題**：後端已配置 CORS，前端代理可正常工作
3. **生產環境**：需要將後端部署到 HTTPS，並配置真實的 Self 驗證 Samar

## 🔍 故障排除

### 問題：無法連接到後端

- 確認後端運行在 `localhost:3000`
- 檢查 `vite.config.ts` 中的 proxy 配置

### 問題：QR 碼無法顯示

- 檢查網路連接（QR 碼使用在線 API 生成）
- 可考慮安裝 `qrcode` 庫本地生成

### 問題：驗證狀態不更新

- 檢查後端 session 是否正確建立
- 確認 `/api/self/callback` 是否被正確調用

## 🎉 下一步

- [ ] 安裝本地 QR 碼生成庫（推薦 `qrcode`）
- [ ] 配置真實 Self SDK（生產環境）
- [ ] 添加錯誤重試機制
- [ ] 優化 QR 碼顯示樣式
