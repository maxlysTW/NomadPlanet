# 🚀 快速開始指南

5 分鐘快速啟動 RWA 碎片化平台。

---

## 📋 前置需求

確保已安裝：
- ✅ Node.js (v18 或更高)
- ✅ npm 或 yarn
- ✅ Git

檢查版本：
```bash
node --version  # 應該 >= v18
npm --version
```

---

## ⚡ 快速啟動（3步驟）

### 1️⃣ 安裝依賴

```bash
npm install
```

### 2️⃣ 編譯合約

```bash
npx hardhat compile
```

### 3️⃣ 運行測試

```bash
npx hardhat test
```

✅ 如果看到 **`16 passing`**，您的環境已準備就緒！

---

## 🧪 本地測試

### 方案 A：使用 Hardhat 網路（推薦）

一鍵執行驗收測試：

```bash
npx hardhat run scripts/day1_acceptance.ts --network hardhat
```

這會自動：
- 部署所有合約
- 鑄造測試 NFT
- 執行碎片化
- 測試轉帳功能
- 驗證所有功能

### 方案 B：本地持久節點

**終端 1** - 啟動本地區塊鏈：
```bash
npx hardhat node
```

**終端 2** - 部署合約：
```bash
npx hardhat run scripts/01_deploy_asset.ts --network localhost
```

記錄輸出的合約地址：
```
✅ AssetNFT: 0x5FbDB2315678afecb367f032d93F642f64180aa3
✅ FractionVault: 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
```

**終端 2** - 碎片化 NFT：

1. 編輯 `scripts/02_fractionize.ts`：
```typescript
const ASSET_NFT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
const FRACTION_VAULT_ADDRESS = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";
```

2. 執行碎片化：
```bash
npx hardhat run scripts/02_fractionize.ts --network localhost
```

---

## 🌐 部署到測試網

### 準備工作

#### 1. 創建 `.env` 檔案

```bash
# 複製範例檔案
cp .env.example .env
```

編輯 `.env`：
```env
PRIVATE_KEY=你的私鑰（不含0x前綴）
ARBITRUM_SEPOLIA_RPC_URL=https://sepolia-rollup.arbitrum.io/rpc
ARBISCAN_API_KEY=你的_Arbiscan_API_Key（可選）
```

#### 2. 獲取測試 ETH

訪問水龍頭領取測試幣：

**Arbitrum Sepolia**:
- https://faucet.quicknode.com/arbitrum/sepolia
- https://www.alchemy.com/faucets/arbitrum-sepolia

**Sepolia**:
- https://sepoliafaucet.com/
- https://faucet.quicknode.com/ethereum/sepolia

### 部署流程

#### 步驟 1: 部署合約

```bash
npx hardhat run scripts/01_deploy_asset.ts --network arbitrumSepolia
```

**記錄輸出**：
```
✅ AssetNFT: 0xYourAssetNFTAddress
✅ FractionVault: 0xYourFractionVaultAddress
✅ NFT 已鑄造，Token ID: 0
```

#### 步驟 2: 碎片化 NFT

更新 `scripts/02_fractionize.ts` 中的地址：
```typescript
const ASSET_NFT_ADDRESS = "0xYourAssetNFTAddress";
const FRACTION_VAULT_ADDRESS = "0xYourFractionVaultAddress";
```

執行碎片化：
```bash
npx hardhat run scripts/02_fractionize.ts --network arbitrumSepolia
```

**記錄輸出**：
```
✅ 碎片代幣地址: 0xYourFractionTokenAddress
✅ 您的碎片餘額: 1000000.0
```

#### 步驟 3: 在區塊鏈瀏覽器驗證

訪問 [Arbiscan Sepolia](https://sepolia.arbiscan.io/)：

1. 搜尋 AssetNFT 合約地址
2. 查看 `Transfer` 事件（NFT 鑄造）
3. 搜尋 FractionVault 合約地址
4. 查看 `NFTFractionalized` 事件
5. 搜尋 FractionToken 地址
6. 確認碎片代幣鑄造事件

---

## 🎮 使用 Hardhat Console

與已部署的合約互動：

```bash
# 連接到本地網路
npx hardhat console --network localhost

# 或連接到測試網
npx hardhat console --network arbitrumSepolia
```

### 示例操作

```javascript
// 獲取簽名者
const [signer] = await ethers.getSigners();
console.log("地址:", signer.address);

// 連接到 AssetNFT
const AssetNFT = await ethers.getContractFactory("AssetNFT");
const assetNFT = await AssetNFT.attach("0xYourAssetNFTAddress");

// 查詢 NFT 擁有者
const owner = await assetNFT.ownerOf(0);
console.log("NFT 擁有者:", owner);

// 查詢 Token URI
const uri = await assetNFT.tokenURI(0);
console.log("Token URI:", uri);

// 連接到 FractionVault
const FractionVault = await ethers.getContractFactory("FractionVault");
const vault = await FractionVault.attach("0xYourVaultAddress");

// 查詢碎片化資訊
const info = await vault.getFractionInfo(0);
console.log("碎片化資訊:", info);

// 連接到碎片代幣
const token = await ethers.getContractAt("FractionToken", info.fractionToken);

// 查詢餘額
const balance = await token.balanceOf(signer.address);
console.log("碎片餘額:", ethers.formatEther(balance));
```

---

## 📱 使用 MetaMask

### 添加本地網路

在 MetaMask 中添加 Hardhat 本地網路：

```
網路名稱: Hardhat Local
RPC URL: http://127.0.0.1:8545
Chain ID: 31337
貨幣符號: ETH
```

### 導入測試帳戶

Hardhat 提供的測試帳戶：
```
地址: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
私鑰: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
餘額: 10,000 ETH
```

### 添加碎片代幣到 MetaMask

1. 點擊 MetaMask 底部的「導入代幣」
2. 選擇「自定義代幣」
3. 輸入碎片代幣合約地址
4. 代幣符號和小數位數會自動填入
5. 點擊「添加自定義代幣」

---

## 💡 實用命令速查

```bash
# 編譯
npx hardhat compile

# 清理編譯結果
npx hardhat clean

# 運行測試
npx hardhat test

# 運行特定測試
npx hardhat test --grep "碎片化"

# 顯示 Gas 報告
REPORT_GAS=true npx hardhat test

# 啟動本地節點
npx hardhat node

# 部署到本地
npx hardhat run scripts/01_deploy_asset.ts --network localhost

# 部署到測試網
npx hardhat run scripts/01_deploy_asset.ts --network arbitrumSepolia

# 驗收測試
npx hardhat run scripts/day1_acceptance.ts --network hardhat

# Console
npx hardhat console --network localhost
```

---

## 🐛 常見問題

### Q: `npm install` 失敗

**解決方案**：
```bash
# 清除快取
npm cache clean --force

# 刪除 node_modules 和 lock 檔案
rm -rf node_modules package-lock.json

# 重新安裝
npm install
```

### Q: 編譯失敗

**解決方案**：
```bash
# 清理並重新編譯
npx hardhat clean
npx hardhat compile
```

### Q: 測試失敗

**檢查項目**：
1. 確保依賴正確安裝
2. 檢查 Node.js 版本 >= 18
3. 確認沒有其他 Hardhat 進程運行

```bash
# 重新運行測試
npx hardhat test --verbose
```

### Q: 部署時 Gas 不足

**解決方案**：
- 確保錢包有足夠的測試 ETH（至少 0.1 ETH）
- 從水龍頭獲取更多測試幣

### Q: RPC 連接錯誤

**解決方案**：
- 檢查 `.env` 中的 RPC URL
- 嘗試使用其他 RPC 提供商（Alchemy、Infura）
- 確認網路狀態

### Q: MetaMask 交易卡住

**解決方案**：
```bash
# 重啟 Hardhat 節點
# 在 MetaMask 中重置帳戶（Settings > Advanced > Reset Account）
```

---

## 🎯 下一步

完成快速開始後，您可以：

1. 📖 閱讀[完整部署指南](./DEPLOYMENT.md)
2. 🧪 查看[測試文檔](./TESTING.md)
3. 📚 學習[合約 API](./API.md)
4. 🎨 開發[前端界面](./FRONTEND.md)
5. 🔧 處理[常見問題](./TROUBLESHOOTING.md)

---

## 🎉 成功！

恭喜！您已經成功設置並運行了 RWA 碎片化平台。

接下來可以：
- ✨ 修改合約邏輯
- 🚀 部署到主網
- 🎨 創建 DApp 界面
- 🔗 整合 DeFi 協議

祝開發順利！ 🚀

---

[⬆ 返回主文檔](../README.md)

