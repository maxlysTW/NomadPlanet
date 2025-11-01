# RWA 前端項目 - 給前端工程師的說明

## 📦 這個壓縮包包含什麼？

這個壓縮包包含了前端工程師開發和調試所需的所有文件：

- ✅ 完整的 HTML 頁面
- ✅ JavaScript 邏輯代碼
- ✅ 配置文件
- ✅ 技術文檔
- ✅ 項目說明

## 🚀 3 分鐘快速啟動

### 步驟 1：解壓縮
將 `RWA_Frontend_Package.zip` 解壓到任何目錄

### 步驟 2：進入前端目錄
```bash
cd frontend
```

### 步驟 3：啟動服務器
```bash
# 選擇其中一種方式：
npx http-server -p 8080 --cors
# 或
python -m http.server 8080
```

### 步驟 4：打開瀏覽器
訪問：http://localhost:8080/admin-platform-simple.html

**完成！** 🎉

## 📱 可用頁面

解壓後，訪問以下 URL：

- `http://localhost:8080/index.html` - 主入口
- `http://localhost:8080/admin-platform-simple.html` - **簡化管理平台（推薦）**
- `http://localhost:8080/admin-platform.html` - 完整管理平台
- `http://localhost:8080/investor-platform.html` - 投資者平台
- `http://localhost:8080/system-admin.html` - 系統管理

## ⚙️ 需要修改什麼？

### 最可能需要修改的文件：

1. **frontend/config.js** - 配置文件
   - 合約地址
   - 網絡配置
   - RPC URL

2. **frontend/app.js** - 主要邏輯
   - 業務邏輯
   - UI 交互
   - 錯誤處理

3. **HTML 文件** - 頁面結構
   - 添加新功能
   - 修改 UI
   - 調整佈局

## 📖 重要文件說明

| 文件 | 說明 | 重要程度 |
|------|------|----------|
| `frontend/config.js` | 合約地址和網絡配置 | ⭐⭐⭐⭐⭐ |
| `frontend/app.js` | 主要邏輯代碼 | ⭐⭐⭐⭐⭐ |
| `frontend/admin-platform-simple.html` | 簡化管理平台 | ⭐⭐⭐⭐ |
| `frontend/admin-platform.html` | 完整管理平台 | ⭐⭐⭐ |
| `frontend/investor-platform.html` | 投資者平台 | ⭐⭐⭐ |
| `docs/API.md` | API 文檔 | ⭐⭐⭐ |
| `docs/QUICKSTART.md` | 快速開始 | ⭐⭐ |

## ⚠️ 使用前必讀

### 1. 必須安裝 MetaMask
- 下載：https://metamask.io/
- 安裝瀏覽器擴展
- 創建或導入錢包

### 2. 需要測試 ETH
- 訪問：https://faucet.quicknode.com/arbitrum/sepolia
- 申請測試幣
- 等待到賬（通常 1-2 分鐘）

### 3. 連接正確的網絡
- 網絡名稱：Arbitrum Sepolia
- Chain ID：421614
- RPC URL：https://sepolia-rollup.arbitrum.io/rpc

## 📚 詳細文檔

- `部署與啟動指南.md` - 完整的部署說明
- `docs/QUICKSTART.md` - 快速開始指南
- `docs/API.md` - API 接口文檔
- `docs/DEPLOYMENT.md` - 部署詳細說明

## 🐛 遇到問題？

### 常見問題解決：

**Q: 頁面無法連接錢包？**
A: 確認 MetaMask 已安裝並解鎖

**Q: 交易一直失敗？**
A: 檢查錢包餘額和網絡連接

**Q: 合約調用錯誤？**
A: 檢查 config.js 中的合約地址是否正確

**Q: 看不到任何數據？**
A: 確認已連接到 Arbitrum Sepolia 網絡

## 💡 開發建議

1. **先理解整體架構**
   - 閱讀 `docs/V2_ARCHITECTURE.md`
   - 了解合約結構

2. **從簡單的開始**
   - 先使用 `admin-platform-simple.html`
   - 理解基本流程

3. **參考文檔**
   - 查看 `docs/API.md` 了解接口
   - 查看 `docs/QUICKSTART.md` 了解流程

4. **測試為主**
   - 在測試網上充分測試
   - 確認功能正常再部署

## 📞 需要幫助？

如有問題，請聯繫：
- 項目負責人
- 查看文檔：`docs/` 目錄
- 查看代碼註釋

---

**祝您開發順利！** 🚀

**開始編碼前，請先閱讀 `部署與啟動指南.md`！**

