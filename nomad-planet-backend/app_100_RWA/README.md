# 🏦 RWA 碎片化平台

> **Real World Asset Fractionalization Platform**  
> 基於以太坊的真實世界資產碎片化平台 - 將高價值資產轉換為可交易的代幣

[![Solidity](https://img.shields.io/badge/Solidity-0.8.20-blue)](https://soliditylang.org/)
[![Hardhat](https://img.shields.io/badge/Hardhat-2.19-yellow)](https://hardhat.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](https://opensource.org/licenses/MIT)
[![Tests](https://img.shields.io/badge/tests-16%20passing-brightgreen)](./test)

---

## 📖 目錄

- [專案簡介](#-專案簡介)
- [核心特性](#-核心特性)
- [快速開始](#-快速開始)
- [架構設計](#-架構設計)
- [智能合約](#-智能合約)
- [使用指南](#-使用指南)
- [測試](#-測試)
- [部署](#-部署)
- [文檔](#-文檔)
- [技術棧](#-技術棧)
- [安全性](#-安全性)
- [貢獻](#-貢獻)
- [授權](#-授權)

---

## 🎯 專案簡介

RWA 碎片化平台允許將代表真實世界資產（如房地產、藝術品、收藏品）的 NFT 碎片化為多個 ERC-20 代幣，使得高價值資產可以被部分擁有和自由交易。

### 核心流程

```
鑄造資產 NFT → 鎖定到金庫 → 碎片化為 ERC-20 → 交易碎片代幣 → 收集碎片贖回 NFT
```

### 應用場景

- 🏠 **房地產碎片化** - 將高價房產拆分為可交易份額
- 🎨 **藝術品共有** - 讓更多人參與藝術品投資
- 💎 **奢侈品投資** - 降低高端資產投資門檻
- 📊 **資產流動性** - 提升非流動性資產的交易性

---

## ✨ 核心特性

### 🎨 NFT 資產鑄造
- ERC-721 標準 NFT
- 支援批量鑄造
- IPFS 元數據存儲
- 完整的所有權控制

### 💎 資產碎片化
- 一鍵碎片化 NFT
- 自動創建 ERC-20 代幣
- 靈活的供應量設定
- 安全的金庫鎖定機制

### 🔄 代幣交易
- 標準 ERC-20 代幣
- 可在任何 DEX 交易
- 支援轉帳和授權
- 完整的事件記錄

### 🔓 NFT 贖回
- 收集所有碎片可贖回
- 自動驗證持有量
- 安全的解鎖機制
- 完整的狀態追蹤

---

## 🚀 快速開始

### 前置需求

- Node.js >= 18
- npm 或 yarn
- MetaMask（用於測試）

### 安裝

```bash
# 克隆專案
git clone <your-repository-url>
cd app_100_RWA

# 安裝依賴
npm install

# 編譯合約
npx hardhat compile
```

### 運行測試

```bash
# 執行完整測試套件
npx hardhat test

# 應該看到：16 passing ✅
```

### 本地部署測試

```bash
# 終端 1: 啟動本地區塊鏈
npx hardhat node

# 終端 2: 部署合約
npx hardhat run scripts/01_deploy_asset.ts --network localhost

# 終端 2: 碎片化 NFT（記得先更新腳本中的合約地址）
npx hardhat run scripts/02_fractionize.ts --network localhost
```

### 驗收測試

```bash
# 運行 Day 1 完整驗收測試
npx hardhat run scripts/day1_acceptance.ts --network hardhat
```

📚 **更多詳情**: 查看 [快速開始指南](./docs/QUICKSTART.md)

---

## 🏗 架構設計

### 系統架構

```
┌─────────────────────────────────────────────────────────┐
│                     用戶界面層                           │
│              (Web3 DApp / MetaMask)                     │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────┴────────────────────────────────────┐
│                   智能合約層                             │
├─────────────────┬──────────────────┬────────────────────┤
│   AssetNFT      │  FractionVault   │  FractionToken    │
│   (ERC-721)     │  (金庫管理)       │   (ERC-20)        │
└─────────────────┴──────────────────┴────────────────────┘
                     │
┌────────────────────┴────────────────────────────────────┐
│                  區塊鏈網路層                            │
│         (Ethereum / Arbitrum / Polygon)                 │
└─────────────────────────────────────────────────────────┘
```

### 交互流程

```mermaid
sequenceDiagram
    participant User
    participant AssetNFT
    participant FractionVault
    participant FractionToken
    
    User->>AssetNFT: mint(tokenURI)
    AssetNFT-->>User: NFT Created (tokenId)
    
    User->>AssetNFT: approve(vault, tokenId)
    User->>FractionVault: fractionalize(...)
    FractionVault->>AssetNFT: transferFrom(user, vault, tokenId)
    FractionVault->>FractionToken: deploy & mint
    FractionToken-->>User: Transfer tokens
    
    User->>FractionToken: transfer(buyer, amount)
    
    User->>FractionToken: approve(vault, totalSupply)
    User->>FractionVault: redeem(fractionId)
    FractionVault->>AssetNFT: transferFrom(vault, user, tokenId)
```

---

## 📄 智能合約

### AssetNFT.sol

代表真實世界資產的 ERC-721 NFT 合約。

```solidity
// 鑄造 NFT
function mint(address to, string memory uri) public onlyOwner returns (uint256)

// 批量鑄造
function batchMint(address to, string[] memory uris) public onlyOwner returns (uint256[] memory)
```

**特性**:
- ✅ ERC-721 標準
- ✅ URI 存儲（支援 IPFS）
- ✅ 所有權控制
- ✅ 批量操作

### FractionVault.sol

管理 NFT 碎片化和贖回的金庫合約。

```solidity
// 碎片化 NFT
function fractionalize(
    address nftContract,
    uint256 nftTokenId,
    string memory name,
    string memory symbol,
    uint256 totalSupply
) external returns (uint256 fractionId, address fractionToken)

// 贖回 NFT
function redeem(uint256 fractionId) external
```

**特性**:
- ✅ 安全的 NFT 鎖定
- ✅ 自動創建碎片代幣
- ✅ 贖回機制
- ✅ 重入保護

### FractionToken.sol

代表資產碎片的 ERC-20 代幣合約。

```solidity
// 標準 ERC-20 功能
function transfer(address to, uint256 amount) public returns (bool)
function balanceOf(address account) public view returns (uint256)

// 查詢底層 NFT
function getUnderlyingNFT() external view returns (address nft, uint256 tokenId)
```

**特性**:
- ✅ ERC-20 標準
- ✅ 綁定 NFT 資訊
- ✅ 可交易性
- ✅ 查詢功能

📚 **詳細 API**: 查看 [合約 API 文檔](./docs/API.md)

---

## 📖 使用指南

### 1. 鑄造資產 NFT

```javascript
// 使用 Hardhat 腳本
await assetNFT.mint(ownerAddress, "ipfs://QmXxx.../metadata.json");

// 批量鑄造
await assetNFT.batchMint(ownerAddress, [
  "ipfs://QmAaa.../asset1.json",
  "ipfs://QmBbb.../asset2.json"
]);
```

### 2. 碎片化 NFT

```javascript
// 授權金庫
await assetNFT.approve(vaultAddress, tokenId);

// 碎片化
const tx = await fractionVault.fractionalize(
  assetNFTAddress,
  tokenId,
  "Fractional Asset Token",
  "FAT",
  ethers.parseEther("1000000") // 100萬份
);
```

### 3. 交易碎片代幣

```javascript
// 轉帳碎片代幣
await fractionToken.transfer(buyerAddress, amount);

// 查詢餘額
const balance = await fractionToken.balanceOf(userAddress);
```

### 4. 贖回 NFT

```javascript
// 授權金庫使用碎片代幣
await fractionToken.approve(vaultAddress, totalSupply);

// 贖回 NFT（需要擁有所有碎片）
await fractionVault.redeem(fractionId);
```

📚 **完整示例**: 查看 [使用指南](./docs/USAGE.md)

---

## 🧪 測試

### 測試覆蓋

專案包含完整的測試套件（16 個測試）：

```bash
npx hardhat test
```

```
RWA Fractionalization - Smoke Tests
  AssetNFT
    ✔ 應該正確部署並設定名稱和符號
    ✔ 應該允許擁有者鑄造 NFT
    ✔ 應該允許批量鑄造 NFT
    ✔ 非擁有者不應該能鑄造 NFT
  FractionVault
    ✔ 應該正確部署
    ✔ 應該能夠碎片化 NFT
    ✔ 不應該允許碎片化已經碎片化的 NFT
    ✔ 應該能夠查詢碎片化 ID
  完整流程：碎片化與贖回
    ✔ 應該能夠轉移碎片代幣
    ✔ 擁有所有碎片的用戶應該能夠贖回 NFT
    ✔ 沒有足夠碎片的用戶不應該能夠贖回 NFT
    ✔ 應該能夠查詢底層 NFT 資訊
  FractionToken
    ✔ 應該有正確的名稱、符號和供應量
    ✔ 應該記錄正確的 NFT 資訊
  邊界情況
    ✔ 不應該允許使用 0 供應量碎片化
    ✔ 不應該允許使用無效的 NFT 合約地址

16 passing (785ms)
```

### Gas 報告

```bash
REPORT_GAS=true npx hardhat test
```

📚 **測試指南**: 查看 [測試文檔](./docs/TESTING.md)

---

## 🌐 部署

### 支援的網路

- **Hardhat** - 本地開發
- **Localhost** - 本地 Hardhat 節點
- **Sepolia** - 以太坊測試網
- **Arbitrum Sepolia** - Arbitrum 測試網

### 部署到測試網

1. **設定環境變數**

創建 `.env` 檔案：

```env
PRIVATE_KEY=your_private_key_here
ARBITRUM_SEPOLIA_RPC_URL=https://sepolia-rollup.arbitrum.io/rpc
ARBISCAN_API_KEY=your_arbiscan_api_key
```

2. **部署合約**

```bash
# 部署到 Arbitrum Sepolia
npx hardhat run scripts/01_deploy_asset.ts --network arbitrumSepolia

# 碎片化 NFT（記得更新合約地址）
npx hardhat run scripts/02_fractionize.ts --network arbitrumSepolia
```

3. **驗證合約**

```bash
npx hardhat verify --network arbitrumSepolia <CONTRACT_ADDRESS>
```

### 部署檢查清單

- [ ] 環境變數已設定
- [ ] 錢包有足夠的測試 ETH
- [ ] 合約編譯成功
- [ ] 測試全部通過
- [ ] 記錄部署地址
- [ ] 在區塊瀏覽器驗證

📚 **部署指南**: 查看 [部署文檔](./docs/DEPLOYMENT.md)

---

## 📚 文檔

### 核心文檔

- [快速開始指南](./docs/QUICKSTART.md) - 5分鐘快速入門
- [部署指南](./docs/DEPLOYMENT.md) - 完整部署流程
- [測試指南](./docs/TESTING.md) - Day 1 驗收測試
- [合約 API](./docs/API.md) - 智能合約 API 參考
- [故障排除](./docs/TROUBLESHOOTING.md) - 常見問題解決

### 進階文檔

- [前端指南](./docs/FRONTEND.md) - Web3 DApp 開發
- [IPFS 指南](./docs/IPFS.md) - 使用 IPFS 存儲元數據
- [網路配置](./docs/NETWORKS.md) - 多鏈部署配置

---

## 🛠 技術棧

### 智能合約

- **Solidity** `^0.8.20` - 智能合約語言
- **OpenZeppelin** `^5.0.0` - 標準合約庫
- **Hardhat** `^2.19.0` - 開發環境

### 測試與工具

- **Ethers.js** `^6.9.0` - 以太坊交互庫
- **Chai** - 測試斷言
- **TypeScript** - 類型安全
- **Hardhat Network** - 本地測試網

### 開發工具

```json
{
  "solidity": "^0.8.20",
  "@openzeppelin/contracts": "^5.0.0",
  "hardhat": "^2.19.0",
  "ethers": "^6.9.0",
  "@nomicfoundation/hardhat-toolbox": "^4.0.0"
}
```

---

## 🔒 安全性

### 已實現的安全措施

✅ **標準庫使用**
- OpenZeppelin 審計過的合約
- ERC-721 / ERC-20 標準實現

✅ **訪問控制**
- Ownable 模式
- 函數權限限制

✅ **重入保護**
- ReentrancyGuard
- Checks-Effects-Interactions 模式

✅ **輸入驗證**
- 地址零檢查
- 數量驗證
- 狀態檢查

### 安全建議

⚠️ **重要**: 本專案為 MVP 示範，用於學習和測試目的。

**生產環境部署前必須**:

1. ✅ 進行專業的智能合約審計
2. ✅ 實施多簽錢包管理
3. ✅ 添加緊急暫停機制
4. ✅ 實現治理機制
5. ✅ 添加時間鎖保護
6. ✅ 整合價格預言機
7. ✅ 完善監控和報警

---

## 📊 專案結構

```
app_100_RWA/
├── contracts/              # 智能合約
│   ├── AssetNFT.sol       # ERC-721 資產 NFT
│   ├── FractionToken.sol  # ERC-20 碎片代幣
│   └── FractionVault.sol  # 碎片化金庫
├── scripts/               # 部署腳本
│   ├── 01_deploy_asset.ts
│   ├── 02_fractionize.ts
│   └── day1_acceptance.ts
├── test/                  # 測試檔案
│   └── smoke.spec.ts
├── docs/                  # 文檔
│   ├── QUICKSTART.md
│   ├── DEPLOYMENT.md
│   ├── TESTING.md
│   ├── API.md
│   └── ...
├── frontend/              # 前端（可選）
├── hardhat.config.ts      # Hardhat 配置
├── tsconfig.json          # TypeScript 配置
├── package.json           # 專案依賴
└── README.md              # 本文件
```

---

## 🤝 貢獻

歡迎貢獻！請遵循以下流程：

1. Fork 本專案
2. 創建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 開啟 Pull Request

### 貢獻指南

- 遵循現有的代碼風格
- 添加適當的測試
- 更新相關文檔
- 確保所有測試通過

---

## 📊 開發路線圖

### ✅ Phase 1 - 核心功能 (已完成)

- [x] AssetNFT 合約
- [x] FractionVault 合約
- [x] FractionToken 合約
- [x] 完整測試套件
- [x] 部署腳本
- [x] 文檔

### 🚧 Phase 2 - 增強功能 (規劃中)

- [ ] 前端 DApp 界面
- [ ] KYC/AML 合規功能
- [ ] 治理機制
- [ ] 收益分配
- [ ] 部分贖回功能

### 📋 Phase 3 - 生態整合 (未來)

- [ ] DEX 整合（Uniswap）
- [ ] 價格預言機
- [ ] 跨鏈支援
- [ ] Layer 2 優化
- [ ] DAO 治理

---

## 📄 授權

本專案採用 MIT 授權 - 詳見 [LICENSE](LICENSE) 文件。

---

## 📞 聯繫方式

- **Issues**: [GitHub Issues](../../issues)
- **Discussions**: [GitHub Discussions](../../discussions)

---

## 🙏 致謝

- [OpenZeppelin](https://openzeppelin.com/) - 安全的智能合約庫
- [Hardhat](https://hardhat.org/) - 以太坊開發環境
- [Ethers.js](https://docs.ethers.org/) - 以太坊交互庫

---

## ⚠️ 免責聲明

**本專案僅供教育和研究目的使用。**

- 本合約未經專業審計
- 不建議用於生產環境
- 使用者需自行承擔風險
- 作者不承擔任何損失責任

**在處理真實資產前，請務必諮詢法律和金融專業人士。**

---

<div align="center">

**Built with ❤️ using Solidity, Hardhat, and OpenZeppelin**

[⬆ 回到頂部](#-rwa-碎片化平台)

</div>
