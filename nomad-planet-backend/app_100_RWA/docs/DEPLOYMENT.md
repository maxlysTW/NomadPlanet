# 🚀 部署指南

完整的部署指南，涵蓋本地、測試網和主網部署。

---

## 📋 目錄

- [部署概覽](#-部署概覽)
- [本地部署](#-本地部署)
- [測試網部署](#-測試網部署)
- [主網部署](#-主網部署)
- [合約驗證](#-合約驗證)
- [部署檢查清單](#-部署檢查清單)

---

## 🎯 部署概覽

### 支援的網路

| 網路 | Chain ID | 用途 | Gas 費用 |
|------|----------|------|----------|
| Hardhat | 31337 | 開發測試 | 免費 |
| Localhost | 31337 | 本地測試 | 免費 |
| Sepolia | 11155111 | 以太坊測試 | 測試幣 |
| Arbitrum Sepolia | 421614 | L2 測試 | 極低 |

### 部署流程

```
1. 配置環境 → 2. 編譯合約 → 3. 運行測試 → 4. 部署合約 → 5. 驗證合約
```

---

## 💻 本地部署

### 方案 A：Hardhat 內建網路（推薦）

適合快速測試和CI/CD。

```bash
# 一鍵驗收測試
npx hardhat run scripts/day1_acceptance.ts --network hardhat
```

優點：
- ✅ 無需額外啟動節點
- ✅ 執行速度快
- ✅ 自動清理狀態

### 方案 B：本地 Hardhat 節點

適合與前端集成測試。

**步驟 1**: 啟動節點

```bash
# 終端 1
npx hardhat node
```

輸出示例：
```
Started HTTP and WebSocket JSON-RPC server at http://127.0.0.1:8545/

Accounts
========
Account #0: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266 (10000 ETH)
Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
...
```

**步驟 2**: 部署合約

```bash
# 終端 2
npx hardhat run scripts/01_deploy_asset.ts --network localhost
```

**步驟 3**: 碎片化（可選）

編輯 `scripts/02_fractionize.ts` 更新地址後：
```bash
npx hardhat run scripts/02_fractionize.ts --network localhost
```

---

## 🌐 測試網部署

### Arbitrum Sepolia（推薦）

Arbitrum Sepolia 提供低 Gas 費用和快速確認。

#### 1. 環境配置

創建 `.env` 檔案：

```env
# 私鑰（不含 0x）
PRIVATE_KEY=your_private_key_without_0x

# Arbitrum Sepolia RPC
ARBITRUM_SEPOLIA_RPC_URL=https://sepolia-rollup.arbitrum.io/rpc

# 驗證 API Key（可選）
ARBISCAN_API_KEY=your_arbiscan_api_key
```

#### 2. 獲取測試 ETH

**官方水龍頭**：
- https://faucet.quicknode.com/arbitrum/sepolia
- https://www.alchemy.com/faucets/arbitrum-sepolia

**橋接**：
- 先在 Sepolia 獲取 ETH：https://sepoliafaucet.com/
- 使用官方橋接：https://bridge.arbitrum.io/?destinationChain=arbitrum-sepolia

#### 3. 部署合約

```bash
npx hardhat run scripts/01_deploy_asset.ts --network arbitrumSepolia
```

**記錄輸出**：
```
🚀 開始部署合約...
📍 部署者地址: 0xYourAddress
💰 部署者餘額: 0.5 ETH

✅ AssetNFT: 0x1234...5678
✅ FractionVault: 0xabcd...ef01
✅ NFT 已鑄造，Token ID: 0
```

#### 4. 碎片化 NFT

1. 編輯 `scripts/02_fractionize.ts`：
```typescript
const ASSET_NFT_ADDRESS = "0x1234...5678";  // 從上面複製
const FRACTION_VAULT_ADDRESS = "0xabcd...ef01";  // 從上面複製
```

2. 執行碎片化：
```bash
npx hardhat run scripts/02_fractionize.ts --network arbitrumSepolia
```

#### 5. 驗證部署

訪問 [Arbiscan Sepolia](https://sepolia.arbiscan.io/)：

**AssetNFT 合約**：
- 搜尋合約地址
- 查看 `Contract` 標籤
- 確認有 `Transfer` 事件

**FractionVault 合約**：
- 查看 `NFTFractionalized` 事件
- 確認碎片代幣地址非零

**FractionToken 合約**：
- 使用事件中的地址搜尋
- 確認 `Transfer` 事件（鑄造）
- 檢查 `totalSupply`

### Sepolia（以太坊測試網）

#### 配置

```env
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_PROJECT_ID
PRIVATE_KEY=your_private_key
ETHERSCAN_API_KEY=your_etherscan_api_key
```

#### 部署

```bash
npx hardhat run scripts/01_deploy_asset.ts --network sepolia
npx hardhat run scripts/02_fractionize.ts --network sepolia
```

---

## 🏭 主網部署

⚠️ **警告**：主網部署涉及真實資產，請謹慎操作！

### 部署前檢查清單

#### 安全審計
- [ ] 完成專業智能合約審計
- [ ] 審查所有審計建議
- [ ] 修復所有高危和中危漏洞
- [ ] 進行滲透測試

#### 代碼質量
- [ ] 所有測試通過（包括邊界情況）
- [ ] Gas 優化完成
- [ ] 代碼凍結（無未完成功能）
- [ ] 文檔完整

#### 運營準備
- [ ] 多簽錢包設置
- [ ] 緊急響應計劃
- [ ] 監控系統就緒
- [ ] 社群溝通準備

#### 法律合規
- [ ] 法律意見書
- [ ] 監管合規檢查
- [ ] KYC/AML 程序
- [ ] 服務條款和隱私政策

### 主網配置

#### Ethereum Mainnet

```env
MAINNET_RPC_URL=https://mainnet.infura.io/v3/YOUR_PROJECT_ID
PRIVATE_KEY=your_mainnet_private_key
ETHERSCAN_API_KEY=your_etherscan_api_key
```

在 `hardhat.config.ts` 中添加：
```typescript
mainnet: {
  url: process.env.MAINNET_RPC_URL || "",
  accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
  chainId: 1,
},
```

#### Arbitrum One

```env
ARBITRUM_RPC_URL=https://arb1.arbitrum.io/rpc
PRIVATE_KEY=your_mainnet_private_key
ARBISCAN_API_KEY=your_arbiscan_api_key
```

配置：
```typescript
arbitrum: {
  url: process.env.ARBITRUM_RPC_URL || "",
  accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
  chainId: 42161,
},
```

### 主網部署流程

#### 1. 最終測試

```bash
# 運行完整測試套件
npx hardhat test

# Gas 報告
REPORT_GAS=true npx hardhat test

# 測試網部署驗證
npx hardhat run scripts/01_deploy_asset.ts --network sepolia
```

#### 2. 準備部署資金

確保部署錢包有足夠的 ETH：
- AssetNFT 部署：~0.02 ETH
- FractionVault 部署：~0.03 ETH
- 總計：~0.05-0.1 ETH（包含 buffer）

#### 3. 部署到主網

```bash
# 部署合約
npx hardhat run scripts/01_deploy_asset.ts --network mainnet

# 記錄所有地址！
```

#### 4. 驗證合約

參見[合約驗證](#-合約驗證)章節。

#### 5. 轉移所有權

**重要**：部署後立即轉移到多簽錢包！

```javascript
// 使用 Hardhat Console
const assetNFT = await ethers.getContractAt("AssetNFT", "0xYourAddress");
await assetNFT.transferOwnership("0xMultisigWalletAddress");

const vault = await ethers.getContractAt("FractionVault", "0xYourAddress");
await vault.transferOwnership("0xMultisigWalletAddress");
```

---

## ✅ 合約驗證

驗證合約源碼可提高透明度和信任度。

### Arbiscan（Arbitrum）

```bash
npx hardhat verify --network arbitrumSepolia <CONTRACT_ADDRESS>
```

### Etherscan（Ethereum）

```bash
npx hardhat verify --network sepolia <CONTRACT_ADDRESS>
```

### 帶建構子參數的驗證

如果合約有建構子參數：

```bash
npx hardhat verify --network arbitrumSepolia \
  <CONTRACT_ADDRESS> \
  "Constructor Arg 1" \
  "Constructor Arg 2"
```

### FractionToken 驗證

FractionToken 由 Vault 動態創建，需要特殊處理：

```bash
npx hardhat verify --network arbitrumSepolia \
  <FRACTION_TOKEN_ADDRESS> \
  "Fractional Asset Token" \
  "FAT" \
  <ASSET_NFT_ADDRESS> \
  <TOKEN_ID> \
  <VAULT_ADDRESS> \
  <TOTAL_SUPPLY>
```

### 驗證失敗排查

如果驗證失敗：

1. **檢查編譯器版本**
   - 確保與部署時一致（0.8.20）

2. **檢查優化設置**
   ```typescript
   optimizer: {
     enabled: true,
     runs: 200,
   }
   ```

3. **重試**
   ```bash
   # 等待幾分鐘後重試
   npx hardhat verify --network arbitrumSepolia <ADDRESS>
   ```

---

## 📝 部署檢查清單

### 部署前

- [ ] 所有測試通過
- [ ] Gas 優化完成
- [ ] 環境變數已設定
- [ ] 錢包有足夠餘額
- [ ] 備份所有密鑰
- [ ] 準備記錄工具

### 部署中

- [ ] 記錄所有交易哈希
- [ ] 記錄所有合約地址
- [ ] 保存部署日誌
- [ ] 驗證部署成功

### 部署後

- [ ] 驗證合約源碼
- [ ] 測試合約功能
- [ ] 轉移所有權（主網）
- [ ] 更新文檔
- [ ] 通知用戶

---

## 📊 Gas 費用估算

### Arbitrum Sepolia（測試網）

| 操作 | Gas | 費用（估算） |
|------|-----|--------------|
| 部署 AssetNFT | 2,000,000 | ~0.001 ETH |
| 部署 FractionVault | 3,000,000 | ~0.002 ETH |
| mint NFT | 150,000 | ~0.0001 ETH |
| fractionalize | 2,500,000 | ~0.002 ETH |

### Ethereum Mainnet

| 操作 | Gas | 費用（30 gwei） |
|------|-----|----------------|
| 部署 AssetNFT | 2,500,000 | ~0.075 ETH |
| 部署 FractionVault | 3,500,000 | ~0.105 ETH |
| mint NFT | 150,000 | ~0.0045 ETH |
| fractionalize | 2,800,000 | ~0.084 ETH |

---

## 🔗 實用連結

### 測試網

- **Arbitrum Sepolia**
  - Explorer: https://sepolia.arbiscan.io/
  - RPC: https://sepolia-rollup.arbitrum.io/rpc
  - Faucet: https://faucet.quicknode.com/arbitrum/sepolia

- **Sepolia**
  - Explorer: https://sepolia.etherscan.io/
  - RPC: https://sepolia.infura.io/v3/YOUR_KEY
  - Faucet: https://sepoliafaucet.com/

### 主網

- **Ethereum**
  - Explorer: https://etherscan.io/
  - Gas Tracker: https://etherscan.io/gastracker

- **Arbitrum One**
  - Explorer: https://arbiscan.io/
  - Bridge: https://bridge.arbitrum.io/

---

## 💡 最佳實踐

### 部署策略

1. **漸進式部署**
   - 先本地 → 測試網 → 主網
   - 每個階段充分測試

2. **使用多簽錢包**
   - Gnosis Safe
   - 至少 2/3 簽名

3. **時間鎖**
   - 重要操作添加延遲
   - 給用戶反應時間

4. **監控和告警**
   - Defender
   - Tenderly
   - 自定義監控

### 安全建議

- ✅ 使用硬體錢包
- ✅ 隔離測試網和主網密鑰
- ✅ 定期備份
- ✅ 使用環境變數管理密鑰
- ✅ 永不提交 `.env` 到 git

---

[⬆ 返回主文檔](../README.md)

