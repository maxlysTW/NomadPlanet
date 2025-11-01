# 🏗️ RWA 碎片化平台 V2

> **完整的 LAND/HOUSE 碎片化架構**  
> 基於成本驅動的分片計算 + 募資池 + 收益分配 + KYC 合規

---

## 🎯 系統概述

RWA V2 實現了完整的真實世界資產碎片化生態系統，將標案（LAND/HOUSE）轉換為可交易的碎片代幣，並支援募資、收益分配和合規管理。

### 核心創新

1. **成本驅動的碎片計算** - `供給 = ceil(成本 / 單位價格)`
2. **完整的募資系統** - FundPool 支援多種支付代幣
3. **公平的收益分配** - 基於快照的分潤機制
4. **合規友好** - 鏈上 KYC（不存儲 PII）
5. **跨鏈就緒** - 預留橋接介面，支援 Zircuit 等

---

## 📦 已實現合約（8個）

| 合約 | 功能 | 檔案 |
|------|------|------|
| **AssetRegistry721** | ERC-721 資產註冊表 | `contracts/v2/AssetRegistry721.sol` |
| **VaultFactory** | 碎片化工廠 | `contracts/v2/VaultFactory.sol` |
| **AssetVault** | 資產金庫 | `contracts/v2/AssetVault.sol` |
| **FractionTokenV2** | ERC-20 碎片代幣 | `contracts/v2/FractionTokenV2.sol` |
| **FundPool** | 募資池 | `contracts/v2/FundPool.sol` |
| **RevenueManager** | 收益管理 | `contracts/v2/RevenueManager.sol` |
| **KYCVerifier** | KYC 驗證器 | `contracts/v2/KYCVerifier.sol` |
| BridgeAdapter | 跨鏈橋接（待實現） | - |

---

## 🚀 快速開始

### 1. 環境設置

```bash
# 安裝依賴
npm install

# 複製環境變數範例
cp .env.example .env

# 編輯 .env，填入：
# - PRIVATE_KEY: 你的私鑰（不含0x）
# - ZIRCUIT_TESTNET_RPC_URL: https://zircuit1-testnet.p2pify.com（或使用預設值）
```

### 2. 獲取測試幣

訪問 Zircuit 測試網水龍頭：
- 🚰 https://faucet.testnet.zircuit.com

### 3. 編譯合約

```bash
npx hardhat compile
```

### 4. 部署完整系統

```bash
# 部署到 Zircuit 測試網
npx hardhat run scripts/v2/01_deploy_v2_system.ts --network zircuitTestnet
```

### 5. 鑄造並碎片化資產

```bash
npx hardhat run scripts/v2/02_mint_and_fractionalize.ts --network zircuitTestnet
```

---

## 🏗️ 系統架構

### 角色定義

```
ADMIN          → 治理、參數調整、合約升級
MINTER         → 鑄造資產 NFT
OPERATOR       → 碎片化、配置價格
VERIFIER       → KYC 狀態管理
DEPOSITOR      → 收益入賬
TREASURY       → 資金管理
```

### 資料流

```
標案成立
   ↓
鑄造 NFT (LAND/HOUSE + 成本)
   ↓
碎片化 (自動計算供給)
   ↓
配置 FundPool (價格、支付代幣)
   ↓
投資人購買 (KYC → 支付 → 獲得碎片)
   ↓
運營收益入賬
   ↓
創建快照
   ↓
持有人領取收益
```

### 碎片供給計算

```solidity
// 公式
supply = ceil(costWei / unitPriceWei[assetType])

// 示例 1: LAND
成本: 1.0 ETH
單位價格: 0.01 ETH
供給: ceil(1.0 / 0.01) = 100 份

// 示例 2: HOUSE  
成本: 0.5 ETH
單位價格: 0.001 ETH
供給: ceil(0.5 / 0.001) = 500 份
```

---

## 📊 完整流程示例

### 場景：LAND 標案碎片化

```solidity
// === 階段 1: 部署（一次性）===
// 執行腳本：01_deploy_v2_system.ts
// 結果：所有合約部署完成，單位價格已設定

// === 階段 2: 創建資產 ===
// 1. 鑄造 LAND NFT
AssetRegistry721.mintAsset(
    admin,
    "ipfs://QmLandMetadata",
    ASSET_TYPE_LAND,
    1 ether  // 成本 1 ETH
);
// 返回: tokenId = 0

// 2. 碎片化
VaultFactory.fractionalize(0);
// 結果:
//   - 創建 Vault
//   - 創建 FractionToken (100 份)
//   - NFT 鎖定在 Vault

// === 階段 3: 配置募資 ===
// 設定接受 USDC 支付
FundPool.setAcceptedToken(USDC, true);

// 設定價格：每份 10 USDC
FundPool.setPrice(
    0,      // tokenId
    USDC,   // 支付代幣
    10e6    // 每份 10 USDC
);

// === 階段 4: KYC 設定 ===
KYCVerifier.setKYC(investor1, true);
KYCVerifier.setKYC(investor2, true);

// === 階段 5: 投資人購買 ===
// Investor1 投資 500 USDC，獲得 50 份
USDC.approve(FundPool, 500e6);
FundPool.buy(0, USDC, 500e6, fractionToken);
// 結果: 獲得 50 份碎片代幣

// === 階段 6: 收益分配 ===
// 1. 收到租金 300 USDC
USDC.approve(RevenueManager, 300e6);
RevenueManager.depositRevenue(0, USDC, 300e6);

// 2. 創建快照
RevenueManager.takeSnapshot(0);

// 3. 持有人領取
// Investor1 持有 50%，可領取 150 USDC
RevenueManager.claim(0, USDC);
// 結果: 獲得 150 USDC
```

---

## 🌐 Zircuit 測試網配置

### 網路資訊

```
網路名稱: Zircuit Testnet
RPC URL: https://zircuit1-testnet.p2pify.com
Chain ID: 48899
貨幣符號: ETH
區塊瀏覽器: https://explorer.testnet.zircuit.com
水龍頭: https://faucet.testnet.zircuit.com
```

### 在 MetaMask 中添加

1. 打開 MetaMask
2. 網路 → 添加網路 → 手動添加
3. 填入上述資訊
4. 保存

### 在 Hardhat 中使用

```bash
# 部署
npx hardhat run scripts/v2/01_deploy_v2_system.ts --network zircuitTestnet

# 驗證合約
npx hardhat verify --network zircuitTestnet <CONTRACT_ADDRESS> <CONSTRUCTOR_ARGS>
```

---

## 📚 文檔索引

### 核心文檔

- [V2 架構文檔](./docs/V2_ARCHITECTURE.md) - 完整的架構說明
- [API 參考](./docs/API_V2.md) - 合約 API 詳細說明
- [部署指南](./docs/DEPLOYMENT.md) - 生產環境部署指南
- [測試指南](./docs/TESTING_V2.md) - 測試流程和案例

### 合約文檔

每個合約都有詳細的 NatSpec 註釋：
- `contracts/v2/AssetRegistry721.sol`
- `contracts/v2/VaultFactory.sol`
- `contracts/v2/FractionTokenV2.sol`
- `contracts/v2/FundPool.sol`
- `contracts/v2/RevenueManager.sol`
- `contracts/v2/KYCVerifier.sol`

---

## 🎯 關鍵特性詳解

### 1. 成本驅動碎片化

**傳統方式**：
- 固定供給（如 10,000 份）
- 與實際成本脫鉤

**V2 方式**：
- 根據實際標案成本計算
- `供給 = ceil(成本 / 單位價格)`
- 靈活且公平

**優勢**：
- ✅ 反映真實價值
- ✅ 標準化定價
- ✅ 易於比較不同資產

### 2. 募資池系統

**功能**：
- 接受多種支付代幣（USDC、USDT、DAI 等）
- 靈活的價格配置
- KYC 檢查整合
- 資金直接流向 Treasury

**安全性**：
- 白名單機制
- 重入保護
- 暫停功能

### 3. 收益分配

**機制**：
- 基於 ERC20Snapshot
- Pull 模式（用戶主動領取）
- 支援多種獎勵代幣
- 防止重複領取

**流程**：
```
收益入賬 → 創建快照 → 計算份額 → 用戶領取
```

### 4. KYC 合規

**設計原則**：
- 鏈上只存 KYC 結果（bool）
- 不存儲任何 PII
- 支援批量操作
- 黑名單功能

**整合方式**：
- Self ZK-KYC（零知識證明）
- 中心化 KYC 服務
- Verifiable Credentials

---

## 🔒 安全特性

### 合約層面

- ✅ OpenZeppelin 標準庫
- ✅ AccessControl 權限管理
- ✅ ReentrancyGuard 防重入
- ✅ Pausable 緊急暫停
- ✅ 輸入驗證

### 架構層面

- ✅ 最小權限原則
- ✅ Pull 模式（而非 Push）
- ✅ 事件記錄完整
- ✅ 模塊化設計

### 運營層面

- ✅ 多簽錢包（建議 Gnosis Safe）
- ✅ Timelock 延遲執行
- ✅ 角色分離
- ✅ 監控和告警

---

## 📊 Gas 優化

### 編譯優化

```typescript
// hardhat.config.ts
solidity: {
  version: "0.8.20",
  settings: {
    optimizer: {
      enabled: true,
      runs: 200
    }
  }
}
```

### 設計優化

- 使用 `immutable` 變數
- 批量操作支援
- 事件索引優化
- 避免不必要的存儲

---

## 🧪 測試

### 運行測試

```bash
# 運行所有測試
npx hardhat test

# 運行 V2 測試
npx hardhat test test/v2/*.spec.ts

# Gas 報告
REPORT_GAS=true npx hardhat test
```

### 測試覆蓋

（待實現 - 參考 V1 測試結構）

---

## 🚧 待實現功能

### 高優先級

- [ ] BridgeAdapter 合約
- [ ] 完整測試套件
- [ ] 前端 DApp
- [ ] 驗收測試腳本

### 中優先級

- [ ] 治理合約（TimelockController）
- [ ] 動態定價機制
- [ ] 二級市場支援
- [ ] 收益策略優化

### 低優先級

- [ ] 跨鏈份額鏡像
- [ ] Bonding 曲線
- [ ] NFT 租賃功能
- [ ] 保險機制

---

## 🆘 故障排除

### 部署失敗

**問題**: Transaction reverted  
**解決**:
- 檢查 Gas 餘額
- 確認網路配置
- 查看錯誤訊息

### KYC 檢查失敗

**問題**: "KYC required"  
**解決**:
```javascript
await kycVerifier.setKYC(userAddress, true);
```

### 購買失敗

**問題**: "Token not accepted" 或 "Price not set"  
**解決**:
```javascript
await fundPool.setAcceptedToken(payToken, true);
await fundPool.setPrice(tokenId, payToken, price);
```

---

## 📞 獲取幫助

- 📖 [完整文檔](./docs/V2_ARCHITECTURE.md)
- 🐛 [提交 Issue](../../issues)
- 💬 [討論區](../../discussions)
- 📧 聯繫開發團隊

---

## 🎉 版本歷史

### v0.1 (2025-10-21)

- ✅ 完整的 V2 架構設計
- ✅ 7 個核心合約實現
- ✅ Zircuit 測試網支援
- ✅ 部署腳本完成
- ✅ 架構文檔完整

---

## 📄 授權

MIT License

---

## ⚠️ 免責聲明

**本專案為開發版本，未經專業審計。**

- 僅用於測試和學習目的
- 不建議用於生產環境
- 處理真實資產前請諮詢法律專家
- 使用者需自行承擔風險

---

<div align="center">

**🏗️ RWA V2 - 讓真實世界資產觸手可及**

Built with ❤️ using Solidity, Hardhat, OpenZeppelin & Zircuit

[⬆ 回到頂部](#-rwa-碎片化平台-v2)

</div>

