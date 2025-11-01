# Self KYC 身份驗證系統

## 概述

這是一個整合 MetaMask 錢包和 QR 碼掃描的去中心化 KYC（Know Your Customer）身份驗證系統。用戶可以通過手機掃描 QR 碼完成身份驗證，保護隱私的同時滿足合規要求。

## 功能特色

### ✨ 主要功能
- 🔗 **MetaMask 錢包整合**：無縫連接 MetaMask 錢包
- 📱 **QR 碼生成**：生成專屬的身份驗證 QR 碼
- 🔐 **手機掃碼驗證**：使用手機掃描 QR 碼進行身份驗證
- ⛓️ **智能合約整合**：直接與 BasicKYCGate 合約互動
- 🎯 **實時狀態更新**：自動更新 KYC 驗證狀態
- 👑 **權限管理**：支援管理員和一般用戶權限

### 🛡️ 安全特性
- 去中心化身份驗證
- 隱私保護設計
- 智能合約事件監聽
- 交易狀態確認

## 技術架構

### 📁 檔案結構
```
frontend/
├── self-kyc-verification.html     # 主要 KYC 驗證頁面
├── self-kyc-verification.js       # KYC 驗證邏輯模組
├── config-multichain.js           # 多鏈配置檔
├── index.html                     # 主入口頁面（已添加 KYC 入口）
└── package.json                   # 依賴配置
```

### 🔧 技術堆疊
- **前端框架**：原生 HTML/CSS/JavaScript
- **錢包整合**：ethers.js v5.7.2
- **QR 碼生成**：qrcode.js v1.5.3
- **智能合約**：BasicKYCGate.sol (Solidity)
- **區塊鏈網路**：Arbitrum Sepolia 測試網

### 📋 智能合約接口
```solidity
interface IBasicKYCGate {
    function isKYC(address user) external view returns (bool);
    function getKYCStatus(address user) external view returns (bool isKYCed, uint256 expiry, bool isValid);
    function hasKYCRole(address account) external view returns (bool);
    function hasAdminRole(address account) external view returns (bool);
    function grantKYC(address user, uint256 duration) external;
    function revokeKYC(address user) external;
    
    event KYCGranted(address indexed user, uint256 expiry);
    event KYCRevoked(address indexed user);
}
```

## 安裝與部署

### 1. 安裝依賴
```bash
cd frontend
npm install
```

### 2. 啟動開發服務器
```bash
npx http-server . -p 3000
```

### 3. 訪問應用
- 主頁面：http://localhost:3000/index.html
- KYC 驗證：http://localhost:3000/self-kyc-verification.html

## 使用指南

### 📱 用戶操作流程

#### 步驟 1：連接錢包
1. 訪問 Self KYC 驗證頁面
2. 點擊「連接 MetaMask」按鈕
3. 在 MetaMask 中授權連接
4. 確保連接到 Arbitrum Sepolia 測試網

#### 步驟 2：查看 KYC 狀態
- 系統自動顯示當前 KYC 驗證狀態
- 查看到期時間和權限資訊
- 確認是否需要進行驗證

#### 步驟 3：生成 QR 碼
1. 點擊「生成 QR 碼」按鈕
2. 系統生成包含用戶資訊的 QR 碼
3. QR 碼包含以下資訊：
   - 用戶錢包地址
   - 合約地址
   - 時間戳和隨機數
   - 驗證類型

#### 步驟 4：手機掃碼驗證
1. 使用手機掃描生成的 QR 碼
2. 或點擊驗證連結在手機上開啟
3. 在 Self 平台上完成身份驗證流程
4. 等待驗證結果回傳

#### 步驟 5：確認驗證結果
- 系統自動監聽智能合約事件
- 驗證完成後自動更新 KYC 狀態
- 顯示驗證成功通知

### 👨‍💼 管理員功能

#### 模擬驗證（僅限測試）
- 點擊「模擬驗證」按鈕
- 系統直接調用智能合約授予 KYC 狀態
- 適用於開發和測試環境

#### 撤銷 KYC
- 點擊「撤銷 KYC」按鈕
- 系統調用合約撤銷 KYC 狀態
- 需要 KYC 管理員權限

## API 文檔

### SelfKYCVerification 類

#### 構造函數
```javascript
const selfKYC = new SelfKYCVerification();
```

#### 主要方法

##### connectWallet()
連接 MetaMask 錢包
```javascript
const result = await selfKYC.connectWallet();
// 返回: { success: true, account: "0x...", chainId: 421614 }
```

##### checkKYCStatus()
檢查 KYC 狀態
```javascript
const status = await selfKYC.checkKYCStatus();
// 返回: { address, isKYC, isKYCed, expiry, isValid, hasKYCRole, hasAdminRole }
```

##### generateSelfQRCode()
生成驗證 QR 碼
```javascript
const qrResult = await selfKYC.generateSelfQRCode();
// 返回: { qrCodeDataURL, verificationUrl, verificationData }
```

##### simulateSelfVerification(duration)
模擬 Self 驗證
```javascript
const result = await selfKYC.simulateSelfVerification(365 * 24 * 60 * 60);
// 返回: { success: true, transactionHash, transaction }
```

##### revokeKYC(targetAddress)
撤銷 KYC 狀態
```javascript
const result = await selfKYC.revokeKYC(); // 撤銷自己的 KYC
// 或
const result = await selfKYC.revokeKYC("0x..."); // 撤銷指定地址的 KYC
```

## 配置設定

### 合約配置
在 `config-multichain.js` 中配置合約地址：

```javascript
const MULTICHAIN_CONFIG = {
  arbitrumSepolia: {
    chainId: 421614,
    contracts: {
      BasicKYCGate: '0x290Ea766Ca99a7adA124c2291257491A9899dA2A'
    }
  }
};
```

### QR 碼配置
QR 碼包含的驗證資料格式：

```javascript
{
  type: 'self_kyc_verification',
  userAddress: '0x...',
  chainId: 421614,
  contractAddress: '0x...',
  timestamp: 1698765432,
  nonce: 'abc123def456',
  version: '1.0.0'
}
```

## 安全考量

### 🔒 安全最佳實踐

1. **錢包安全**
   - 用戶需要妥善保管 MetaMask 私鑰
   - 建議使用硬體錢包進行重要操作

2. **QR 碼安全**
   - QR 碼包含敏感資訊，不應分享給他人
   - QR 碼包含時間戳，避免重放攻擊

3. **合約權限**
   - 只有授權的 KYC 管理員才能授予或撤銷 KYC 狀態
   - 智能合約使用 OpenZeppelin 的 AccessControl

4. **網路安全**
   - 確保連接到正確的區塊鏈網路
   - 驗證合約地址的正確性

## 故障排除

### ❌ 常見問題

#### 1. 錢包連接失敗
- **問題**：無法連接 MetaMask
- **解決方案**：
  - 確保已安裝 MetaMask 擴展
  - 檢查 MetaMask 是否已解鎖
  - 嘗試重新整理頁面

#### 2. 網路錯誤
- **問題**：網路 ID 不正確
- **解決方案**：
  - 在 MetaMask 中切換到 Arbitrum Sepolia 測試網
  - 網路 ID: 421614
  - RPC URL: https://sepolia-rollup.arbitrum.io/rpc

#### 3. 合約調用失敗
- **問題**：交易失敗或被拒絕
- **解決方案**：
  - 檢查是否有足夠的 ETH 支付 Gas
  - 確認是否有相應的權限（KYC 管理員）
  - 檢查合約地址是否正確

#### 4. QR 碼無法掃描
- **問題**：手機無法識別 QR 碼
- **解決方案**：
  - 確保 QR 碼圖片清晰
  - 嘗試使用不同的 QR 碼掃描應用
  - 或直接點擊驗證連結

### 🔧 調試技巧

#### 開啟瀏覽器開發者工具
1. 按 F12 或右鍵選擇「檢查」
2. 查看 Console 標籤頁的錯誤訊息
3. 檢查 Network 標籤頁的網路請求

#### 查看詳細錯誤
```javascript
// 在瀏覽器 Console 中執行
selfKYC.checkKYCStatus()
  .then(console.log)
  .catch(console.error);
```

## 開發指南

### 🛠️ 自定義開發

#### 添加新功能
1. 在 `self-kyc-verification.js` 中添加新方法
2. 在 HTML 中添加對應的 UI 元素
3. 綁定事件處理器

#### 整合其他身份驗證服務
```javascript
// 擴展 SelfKYCVerification 類
class CustomKYCVerification extends SelfKYCVerification {
    async integrateWithThirdParty() {
        // 自定義邏輯
    }
}
```

#### 添加新的合約功能
1. 更新 `kycABI` 陣列
2. 添加對應的 JavaScript 方法
3. 更新 UI 界面

### 📊 監控和分析

#### 事件監聽
```javascript
// 監聽所有 KYC 相關事件
selfKYC.kycContract.on('*', (event) => {
    console.log('KYC 事件:', event);
});
```

#### 狀態追蹤
```javascript
// 定期檢查 KYC 狀態
setInterval(async () => {
    const status = await selfKYC.checkKYCStatus();
    console.log('當前 KYC 狀態:', status);
}, 30000); // 每 30 秒檢查一次
```

## 更新日誌

### v1.0.0 (2025-10-31)
- ✨ 初始版本發布
- 🔗 MetaMask 錢包整合
- 📱 QR 碼生成和掃描功能
- ⛓️ BasicKYCGate 智能合約整合
- 🎨 響應式 UI 設計
- 🔧 測試和模擬功能

## 授權條款

MIT License - 詳見 LICENSE 檔案

## 聯繫資訊

如有問題或建議，請聯繫開發團隊：
- 📧 Email: support@rwa-platform.com
- 🐛 Issue Tracker: GitHub Issues
- 📖 文檔: [線上文檔](https://docs.rwa-platform.com)

---

**注意**：這是一個測試版本，僅用於開發和測試環境。在生產環境中使用前，請確保進行充分的安全審計和測試。