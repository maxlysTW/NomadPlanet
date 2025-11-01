# 🎨 使用您的 IPFS CID 鑄造 NFT

## 📋 您的 CID 資訊

```
CID: bafybeiewwhf4k7ekc5n3emkghb57gptugtt7dznypvdof2atdq5pfo3ccu
```

---

## 🚀 快速使用（3 步驟）

### 步驟 1：打開可視化介面

訪問：http://localhost:8080

確保已連接 MetaMask 並配置好合約地址。

---

### 步驟 2：在「🎨 鑄造 NFT」卡片中使用

**元數據 URI 欄位中輸入：**

```
ipfs://bafybeiewwhf4k7ekc5n3emkghb57gptugtt7dznypvdof2atdq5pfo3ccu
```

**或使用 HTTP Gateway（如果錢包不支援 IPFS 協議）：**

```
https://ipfs.io/ipfs/bafybeiewwhf4k7ekc5n3emkghb57gptugtt7dznypvdof2atdq5pfo3ccu
```

---

### 步驟 3：鑄造 NFT

1. 接收者地址：留空（使用當前地址）
2. 元數據 URI：貼上上面的 IPFS URI
3. 點擊「🎨 鑄造 NFT」
4. 在 MetaMask 中確認交易
5. ✅ 完成！

---

## 📊 使用命令行部署（進階）

### 方法 1：使用部署腳本

編輯 `scripts/01_deploy_asset.ts`，找到這一行：

```typescript
const sampleURI = "ipfs://QmExample123/asset-metadata.json";
```

改為：

```typescript
const sampleURI = "ipfs://bafybeiewwhf4k7ekc5n3emkghb57gptugtt7dznypvdof2atdq5pfo3ccu";
```

然後執行：
```bash
npx hardhat run scripts/01_deploy_asset.ts --network localhost
```

---

### 方法 2：使用 Hardhat Console

```bash
npx hardhat console --network localhost
```

在 console 中執行：
```javascript
const AssetNFT = await ethers.getContractFactory("AssetNFT");
const assetNFT = await AssetNFT.attach("YOUR_CONTRACT_ADDRESS");

const uri = "ipfs://bafybeiewwhf4k7ekc5n3emkghb57gptugtt7dznypvdof2atdq5pfo3ccu";
const tx = await assetNFT.mint("YOUR_ADDRESS", uri);
await tx.wait();

console.log("✅ NFT 鑄造成功！");
```

---

## 🔍 查看您的 IPFS 內容

您可以通過以下方式查看 CID 內容：

### 使用 IPFS Gateway

**公共 Gateway（最常用）：**
```
https://ipfs.io/ipfs/bafybeiewwhf4k7ekc5n3emkghb57gptugtt7dznypvdof2atdq5pfo3ccu
```

**其他 Gateway 選項：**
```
https://gateway.pinata.cloud/ipfs/bafybeiewwhf4k7ekc5n3emkghb57gptugtt7dznypvdof2atdq5pfo3ccu
https://cloudflare-ipfs.com/ipfs/bafybeiewwhf4k7ekc5n3emkghb57gptugtt7dznypvdof2atdq5pfo3ccu
https://dweb.link/ipfs/bafybeiewwhf4k7ekc5n3emkghb57gptugtt7dznypvdof2atdq5pfo3ccu
```

**在瀏覽器中打開任一連結即可查看內容。**

---

## 📝 NFT 元數據標準格式

如果您的 CID 指向 JSON 元數據，標準格式應該是：

```json
{
  "name": "My Real World Asset",
  "description": "A tokenized real estate property",
  "image": "ipfs://QmImageCID...",
  "attributes": [
    {
      "trait_type": "Location",
      "value": "Taipei"
    },
    {
      "trait_type": "Size",
      "value": "100 sqm"
    },
    {
      "trait_type": "Type",
      "value": "Residential"
    }
  ]
}
```

---

## 💡 使用技巧

### ✅ 推薦做法

1. **使用 IPFS 協議格式**（更標準）
   ```
   ipfs://bafybeiewwhf4k7ekc5n3emkghb57gptugtt7dznypvdof2atdq5pfo3ccu
   ```

2. **固定（Pin）您的內容**
   - 使用 Pinata、NFT.Storage 或 Web3.Storage
   - 確保內容不會消失

3. **測試可訪問性**
   - 在鑄造前先通過 Gateway 確認內容可訪問

### ⚠️ 注意事項

- 確保 CID 指向的是 JSON 元數據文件
- 如果是圖片，應該放在元數據的 `image` 欄位中
- 某些錢包可能不支援 IPFS 協議，需要使用 HTTP Gateway

---

## 🎯 完整示例流程

### 在可視化介面中操作：

1. **訪問介面**
   - http://localhost:8080

2. **連接 MetaMask**
   - 點擊「連接 MetaMask」
   - 確認連接

3. **配置合約**（如果還沒配置）
   - 輸入 AssetNFT 和 FractionVault 地址
   - 點擊「保存配置」

4. **鑄造 NFT**
   - 在「🎨 鑄造 NFT」卡片
   - 元數據 URI：`ipfs://bafybeiewwhf4k7ekc5n3emkghb57gptugtt7dznypvdof2atdq5pfo3ccu`
   - 點擊「鑄造 NFT」
   - 確認交易

5. **查看結果**
   - 點擊「🖼️ 我的 NFT」中的「重新載入」
   - 看到新鑄造的 NFT

6. **碎片化**（可選）
   - 在「💎 碎片化 NFT」卡片
   - 輸入 Token ID（通常是 0）
   - 設定碎片參數
   - 執行碎片化

---

## 🔗 有用的連結

- **IPFS 文檔**：https://docs.ipfs.tech/
- **Pinata**（IPFS 固定服務）：https://pinata.cloud/
- **NFT.Storage**（免費 NFT 存儲）：https://nft.storage/
- **IPFS Gateway 檢查器**：https://ipfs.github.io/public-gateway-checker/

---

## 📸 介面操作截圖說明

```
┌─────────────────────────────────────┐
│  🎨 鑄造 NFT                         │
├─────────────────────────────────────┤
│  接收者地址：                        │
│  [留空使用當前地址_____________]     │
│                                     │
│  元數據 URI：                       │
│  ┌─────────────────────────────┐   │
│  │ ipfs://bafybeiewwhf4k7ekc5  │   │
│  │ n3emkghb57gptugtt7dznypvdo  │   │
│  │ f2atdq5pfo3ccu              │   │
│  └─────────────────────────────┘   │
│                                     │
│  [🎨 鑄造 NFT]                      │
│                                     │
│  ✅ NFT 鑄造成功！Token ID: 0       │
└─────────────────────────────────────┘
```

---

## ✨ 成功後

NFT 鑄造成功後，您會擁有一個指向您的 IPFS 內容的 NFT！

**接下來可以：**
- 💎 碎片化這個 NFT
- 🔄 轉移給其他地址
- 📊 查看在區塊瀏覽器上的資訊
- 🖼️ 在 NFT 市場展示

---

**祝您使用順利！** 🚀

有任何問題隨時查看主文檔或提問！

