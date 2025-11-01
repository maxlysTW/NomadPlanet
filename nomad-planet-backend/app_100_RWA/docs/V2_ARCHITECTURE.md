# 🏗️ RWA V2 完整架構文檔

> **版本**: v0.1  
> **日期**: 2025-10-21  
> **狀態**: 開發中

---

## 📋 目錄

1. [系統概述](#-系統概述)
2. [角色與權限](#-角色與權限)
3. [核心合約](#-核心合約)
4. [業務流程](#-業務流程)
5. [部署指南](#-部署指南)
6. [測試網配置](#-測試網配置)

---

## 🎯 系統概述

RWA V2 是一個完整的真實世界資產碎片化平台，支援將 LAND（土地）和 HOUSE（太空艙）標案轉換為可交易的碎片代幣。

### 核心特性

- ✅ **基於成本的碎片計算** - 根據實際標案成本自動計算碎片供給
- ✅ **募資池系統** - 支援多種支付代幣的投資
- ✅ **收益分配** - 基於快照的公平分潤機制
- ✅ **KYC 合規** - 鏈上 KYC 驗證（不存儲 PII）
- ✅ **多簽治理** - 支援 Gnosis Safe 等多簽錢包
- ✅ **跨鏈就緒** - 預留跨鏈橋接介面

### 系統架構圖

```
┌─────────────────────────────────────────────────────────┐
│                    治理層（多簽）                         │
│              Gnosis Safe + TimelockController            │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────┴────────────────────────────────────┐
│                    核心合約層                            │
├─────────────────┬──────────────────┬────────────────────┤
│ AssetRegistry721│  VaultFactory    │  AssetVault        │
│ (NFT 註冊表)     │  (工廠)          │  (金庫)            │
├─────────────────┼──────────────────┼────────────────────┤
│ FractionTokenV2 │  FundPool        │  RevenueManager    │
│ (碎片代幣)       │  (募資池)        │  (收益管理)        │
├─────────────────┼──────────────────┼────────────────────┤
│ KYCVerifier     │  BridgeAdapter   │  ...               │
│ (KYC 驗證)      │  (跨鏈橋接)      │                    │
└─────────────────┴──────────────────┴────────────────────┘
                     │
┌────────────────────┴────────────────────────────────────┐
│                  區塊鏈層                                │
│   Ethereum / Arbitrum / Zircuit / ...                   │
└─────────────────────────────────────────────────────────┘
```

---

## 👥 角色與權限

### ADMIN（管理員）

**權限**：
- 治理決策
- 合約參數調整
- 緊急暫停/恢復
- 角色管理

**建議實現**：
- Gnosis Safe 多簽錢包（3/5 或 5/7）
- OpenZeppelin TimelockController（48小時延遲）

### MINTER（鑄造者）

**權限**：
- 鑄造資產 NFT（LAND/HOUSE）
- 設定資產元數據

**建議實現**：
- 專用運營錢包
- 需要 ADMIN 授予 MINTER_ROLE

### OPERATOR（操作員）

**權限**：
- 執行碎片化操作
- 配置 FundPool 價格
- 管理收益入賬

### VERIFIER（驗證者）

**權限**：
- 設定 KYC 狀態
- 管理黑名單

### TREASURY_MANAGER（財務管理）

**權限**：
- 管理 FundPool 收款
- 配置收益分配策略

---

## 🔐 核心合約

### 1. AssetRegistry721

**檔案**: `contracts/v2/AssetRegistry721.sol`

**功能**：
- ERC-721 標準 NFT
- 記錄資產類型（LAND/HOUSE）
- 記錄標案成本
- 綁定 Vault 和碎片代幣

**關鍵函數**：
```solidity
// 鑄造資產
function mintAsset(
    address to,
    string calldata uri,
    bytes32 assetType,  // LAND 或 HOUSE
    uint256 costWei     // 標案成本
) external returns (uint256 tokenId)

// 綁定 Vault（由 Factory 調用）
function bindVault(
    uint256 tokenId,
    address vault,
    address fractionToken,
    uint256 supply
) external

// 查詢資產資訊
function getAsset(uint256 tokenId) external view returns (
    bytes32 assetType,
    uint256 costWei,
    address vault,
    address fractionToken,
    bool fractionalized
)
```

### 2. VaultFactory

**檔案**: `contracts/v2/VaultFactory.sol`

**功能**：
- 創建 Vault 和碎片代幣
- 基於成本計算碎片供給
- 管理單位價格配置

**碎片供給計算公式**：
```
supply = ceil(costWei / unitPriceWei[assetType])
```

**關鍵函數**：
```solidity
// 設定單位價格
function setUnitPrice(bytes32 assetType, uint256 priceWei) external

// 碎片化資產
function fractionalize(uint256 tokenId) 
    external 
    returns (address vault, address fractionToken, uint256 supply)
```

**示例**：
```
LAND 成本: 1.0 ETH (10^18 Wei)
單位價格: 0.01 ETH (10^16 Wei)
碎片供給: 1.0 / 0.01 = 100 份
```

### 3. FractionTokenV2

**檔案**: `contracts/v2/FractionTokenV2.sol`

**功能**：
- ERC-20 標準代幣
- 支援 Snapshot（快照）
- 支援 Permit（EIP-2612）
- KYC 檢查

**關鍵特性**：
```solidity
// 支援快照（用於分潤）
function snapshot() external returns (uint256)

// 查詢快照時的餘額
function balanceOfAt(address account, uint256 snapshotId) 
    external view returns (uint256)

// 綁定的 NFT Token ID
uint256 public immutable projectId;
```

### 4. AssetVault

**檔案**: `contracts/v2/AssetVault.sol`

**功能**：
- 持有單一 NFT
- 管理碎片代幣
- 提供贖回功能（可選）

### 5. FundPool

**檔案**: `contracts/v2/FundPool.sol`

**功能**：
- 接收投資
- 兌換碎片代幣
- 支援多種支付代幣
- KYC 檢查

**關鍵函數**：
```solidity
// 設定接受的支付代幣
function setAcceptedToken(address token, bool accepted) external

// 設定價格（每份碎片的成本）
function setPrice(
    uint256 tokenId,
    address payToken,
    uint256 pricePerFraction
) external

// 購買碎片代幣
function buy(
    uint256 tokenId,
    address payToken,
    uint256 payAmount,
    address fractionToken
) external returns (uint256)
```

### 6. RevenueManager

**檔案**: `contracts/v2/RevenueManager.sol`

**功能**：
- 接收運營收益
- 創建快照
- 按持有比例分配
- Pull 模式領取

**關鍵函數**：
```solidity
// 存入收益
function depositRevenue(
    uint256 tokenId,
    address rewardToken,
    uint256 amount
) external

// 創建快照
function takeSnapshot(uint256 tokenId) external returns (uint256)

// 領取收益
function claim(uint256 tokenId, address rewardToken) 
    external returns (uint256)

// 查詢可領取金額
function claimable(
    uint256 tokenId,
    address user,
    address rewardToken
) external view returns (uint256)
```

### 7. KYCVerifier

**檔案**: `contracts/v2/KYCVerifier.sol`

**功能**：
- 管理 KYC 狀態
- 黑名單管理
- 不存儲 PII

**關鍵函數**：
```solidity
// 設定 KYC 狀態
function setKYC(address user, bool status) external

// 批量設定
function batchSetKYC(address[] calldata users, bool status) external

// 檢查 KYC
function isKYCed(address user) external view returns (bool)

// 黑名單管理
function setBlacklist(address user, bool blacklisted) external
```

---

## 🔄 業務流程

### 完整流程圖

```
1. [治理] 設定單位價格
   ↓
2. [MINTER] 鑄造資產 NFT (LAND/HOUSE)
   ↓
3. [OPERATOR] 碎片化資產
   → 創建 Vault
   → 創建 FractionToken
   → 計算並鑄造碎片
   ↓
4. [OPERATOR] 配置 FundPool
   → 設定接受的支付代幣
   → 設定價格
   ↓
5. [VERIFIER] 設定用戶 KYC 狀態
   ↓
6. [投資人] 購買碎片代幣
   → KYC 檢查
   → 支付代幣 → Treasury
   → 獲得碎片代幣
   ↓
7. [DEPOSITOR] 收益入賬
   → depositRevenue()
   ↓
8. [ADMIN] 創建快照
   → snapshot()
   ↓
9. [持有人] 領取收益
   → claim()
```

### LAND 標案示例

```solidity
// 1. 鑄造 LAND NFT
uint256 tokenId = registry.mintAsset(
    admin,
    "ipfs://QmLand123/metadata.json",
    ASSET_TYPE_LAND,
    1 ether  // 成本 1 ETH
);

// 2. 碎片化
// 假設 unitPriceWei[LAND] = 0.01 ETH
// supply = 1 ETH / 0.01 ETH = 100 份
(address vault, address fractionToken, uint256 supply) = 
    factory.fractionalize(tokenId);
// supply = 100

// 3. 配置 FundPool
fundPool.setAcceptedToken(USDC, true);
fundPool.setPrice(
    tokenId,
    USDC,
    10e6  // 每份 10 USDC
);

// 4. 用戶購買
// 投資 1000 USDC，獲得 100 份碎片
fundPool.buy(tokenId, USDC, 1000e6, fractionToken);

// 5. 收益分配
// 收到租金 500 USDC
revenueManager.depositRevenue(tokenId, USDC, 500e6);
revenueManager.takeSnapshot(tokenId);

// 6. 用戶領取
// 持有 10% = 10 份，可領取 50 USDC
revenueManager.claim(tokenId, USDC);
```

---

## 🚀 部署指南

### 前置需求

1. **環境配置**
```bash
# 安裝依賴
npm install

# 複製環境變數
cp .env.example .env

# 編輯 .env，填入：
# - PRIVATE_KEY（你的私鑰）
# - ZIRCUIT_TESTNET_RPC_URL（或使用預設值）
```

2. **獲取測試幣**

訪問 Zircuit 測試網水龍頭：
- https://faucet.testnet.zircuit.com

### 步驟 1：編譯合約

```bash
npx hardhat compile
```

### 步驟 2：部署完整系統

```bash
# 部署到 Zircuit 測試網
npx hardhat run scripts/v2/01_deploy_v2_system.ts --network zircuitTestnet
```

**輸出示例**：
```
🚀 部署 RWA V2 完整系統
========================================
📍 部署者地址: 0x...
💰 部署者餘額: 1.5 ETH
🌐 網路: zircuitTestnet Chain ID: 48899

📦 步驟 1: 部署 AssetRegistry721...
✅ AssetRegistry721: 0x...

📦 步驟 2: 部署 VaultFactory...
✅ VaultFactory: 0x...

⚙️ 步驟 7: 設定單位價格...
✅ LAND 單位價格: 0.01 ETH
✅ HOUSE 單位價格: 0.001 ETH

🎉 部署完成！
```

### 步驟 3: 鑄造並碎片化資產

```bash
npx hardhat run scripts/v2/02_mint_and_fractionalize.ts --network zircuitTestnet
```

### 步驟 4：驗證合約（可選）

```bash
# 驗證 Registry
npx hardhat verify --network zircuitTestnet <REGISTRY_ADDRESS>

# 驗證 Factory
npx hardhat verify --network zircuitTestnet <FACTORY_ADDRESS> <REGISTRY_ADDRESS>
```

---

## 🌐 測試網配置

### Zircuit 測試網

**網路資訊**：
```
網路名稱: Zircuit Testnet
RPC URL: https://zircuit1-testnet.p2pify.com
Chain ID: 48899
貨幣符號: ETH
區塊瀏覽器: https://explorer.testnet.zircuit.com
```

**在 MetaMask 中添加**：
1. 打開 MetaMask
2. 網路 → 添加網路 → 手動添加網路
3. 填入上述資訊

**獲取測試幣**：
- 水龍頭: https://faucet.testnet.zircuit.com

---

## 📊 Gas 估算（Zircuit）

| 操作 | Gas | 說明 |
|------|-----|------|
| 部署 Registry | ~2,500,000 | 一次性 |
| 部署 Factory | ~3,000,000 | 一次性 |
| 部署 FundPool | ~1,500,000 | 一次性 |
| 部署 RevenueManager | ~1,800,000 | 一次性 |
| 部署 KYCVerifier | ~800,000 | 一次性 |
| mint NFT | ~150,000 | 每個資產 |
| fractionalize | ~2,800,000 | 每個資產 |
| buy (FundPool) | ~100,000 | 每筆購買 |
| claim (Revenue) | ~80,000 | 每次領取 |

**總計**（完整系統）：約 10,000,000 Gas

Zircuit 測試網 Gas 費用極低，完整部署成本 < 0.01 ETH

---

## 🔒 安全建議

### 部署前

- [ ] 完整測試所有流程
- [ ] 審查所有權限設定
- [ ] 準備多簽錢包
- [ ] 設定 Timelock 延遲

### 部署後

- [ ] 轉移所有權到多簽
- [ ] 設定緊急聯絡人
- [ ] 部署監控系統
- [ ] 準備緊急響應計劃

### 主網部署前（必須）

- [ ] 專業智能合約審計
- [ ] 法律合規檢查
- [ ] 購買保險（如適用）
- [ ] 滲透測試

---

## 📚 相關文檔

- [快速開始](./QUICKSTART.md)
- [API 參考](./API_V2.md)
- [測試指南](./TESTING_V2.md)
- [安全指南](../frontend/安全連接指南.md)

---

## 🆘 常見問題

### Q: 如何計算碎片供給？

**A**: `供給 = ceil(資產成本 / 單位價格)`

示例：
- LAND 成本 1.5 ETH，單位價格 0.01 ETH
- 供給 = ceil(1.5 / 0.01) = 150 份

### Q: KYC 如何實現？

**A**: KYCVerifier 只存儲 KYC 結果（bool），不存儲個人資料。實際 KYC 流程可以：
1. 使用 Self ZK-KYC（零知識證明）
2. 使用中心化 KYC 服務，鏈上只記錄結果
3. 使用 Verifiable Credentials

### Q: 如何處理跨鏈資產？

**A**: 預留了 BridgeAdapter 介面，可整合：
1. Zircuit 官方橋
2. LayerZero
3. Wormhole
4. 其他橋接方案

---

**文檔版本**: v0.1  
**最後更新**: 2025-10-21  
**維護者**: RWA Development Team

