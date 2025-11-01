# 🔧 故障排除指南

常見問題和解決方案。

---

## 📋 目錄

- [安裝問題](#-安裝問題)
- [編譯問題](#-編譯問題)
- [測試問題](#-測試問題)
- [部署問題](#-部署問題)
- [網路問題](#-網路問題)
- [MetaMask 問題](#-metamask-問題)
- [合約互動問題](#-合約互動問題)
- [NFT 問題](#-nft-問題)

---

## 📦 安裝問題

### 問題：`npm install` 失敗

**症狀**：
```
npm ERR! code ERESOLVE
npm ERR! ERESOLVE unable to resolve dependency tree
```

**解決方案**：

#### 方案 1：清除快取
```bash
npm cache clean --force
npm install
```

#### 方案 2：使用 legacy peer deps
```bash
npm install --legacy-peer-deps
```

#### 方案 3：完全重裝
```bash
# Windows PowerShell
Remove-Item -Recurse -Force node_modules
Remove-Item -Force package-lock.json
npm install

# Mac/Linux
rm -rf node_modules package-lock.json
npm install
```

### 問題：Node.js 版本過舊

**症狀**：
```
Error: Hardhat requires Node.js >= 18
```

**解決方案**：

更新 Node.js：
- 訪問 https://nodejs.org/
- 下載並安裝 LTS 版本（v18 或更高）
- 重新啟動終端

檢查版本：
```bash
node --version  # 應該 >= v18
```

---

## 🔨 編譯問題

### 問題：編譯失敗

**症狀**：
```
Error HH600: Compilation failed
```

**解決方案**：

#### 步驟 1：清理編譯結果
```bash
npx hardhat clean
```

#### 步驟 2：重新編譯
```bash
npx hardhat compile
```

#### 步驟 3：檢查 Solidity 版本
確保 `hardhat.config.ts` 中的版本正確：
```typescript
solidity: {
  version: "0.8.20",
  ...
}
```

### 問題：找不到 OpenZeppelin 合約

**症狀**：
```
Error: Cannot find module '@openzeppelin/contracts'
```

**解決方案**：
```bash
npm install @openzeppelin/contracts
```

---

## 🧪 測試問題

### 問題：測試失敗

**症狀**：
```
Error: VM Exception while processing transaction
```

**解決方案**：

#### 步驟 1：查看詳細錯誤
```bash
npx hardhat test --verbose
```

#### 步驟 2：單獨運行失敗的測試
```bash
npx hardhat test --grep "測試名稱"
```

#### 步驟 3：重新編譯並測試
```bash
npx hardhat clean
npx hardhat compile
npx hardhat test
```

### 問題：測試超時

**症狀**：
```
Error: Timeout of 40000ms exceeded
```

**解決方案**：

增加超時時間（在測試文件中）：
```typescript
describe("My Tests", function () {
  this.timeout(60000); // 60 秒

  it("should work", async function () {
    // ...
  });
});
```

---

## 🚀 部署問題

### 問題：Gas 不足

**症狀**：
```
Error: insufficient funds for gas * price + value
```

**解決方案**：

#### 測試網：
1. 檢查餘額：
```javascript
const balance = await ethers.provider.getBalance(address);
console.log(ethers.formatEther(balance));
```

2. 從水龍頭獲取測試幣：
   - Arbitrum Sepolia: https://faucet.quicknode.com/arbitrum/sepolia
   - Sepolia: https://sepoliafaucet.com/

#### 主網：
- 確保錢包有足夠的 ETH（至少 0.1 ETH）

### 問題：Nonce 太高

**症狀**：
```
Error: nonce too high. Expected nonce to be X but got Y
```

**解決方案**：

#### 方案 1：重置 MetaMask 帳戶
Settings → Advanced → Reset Account

#### 方案 2：等待並重試
等待幾分鐘讓網路同步

#### 方案 3：指定 nonce
```javascript
await contract.method({
  nonce: await signer.getNonce()
});
```

### 問題：交易卡住

**症狀**：
交易長時間 pending

**解決方案**：

#### 方案 1：增加 Gas Price
```javascript
await contract.method({
  gasPrice: ethers.parseUnits("50", "gwei")
});
```

#### 方案 2：加速交易
在 MetaMask 中點擊「加速」

#### 方案 3：取消交易
在 MetaMask 中點擊「取消」，然後重新發送

---

## 🌐 網路問題

### 問題：RPC 連接失敗

**症狀**：
```
Error: could not detect network
```

**解決方案**：

#### 步驟 1：檢查 RPC URL
在 `.env` 中：
```env
ARBITRUM_SEPOLIA_RPC_URL=https://sepolia-rollup.arbitrum.io/rpc
```

#### 步驟 2：測試 RPC 連接
```bash
curl -X POST <RPC_URL> \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}'
```

#### 步驟 3：使用備用 RPC
嘗試其他 RPC 提供商：
- Alchemy: https://arb-sepolia.g.alchemy.com/v2/YOUR_KEY
- Infura: https://arbitrum-sepolia.infura.io/v3/YOUR_KEY

### 問題：本地節點連接失敗

**症狀**：
```
Error: connect ECONNREFUSED 127.0.0.1:8545
```

**解決方案**：

#### 步驟 1：確認節點運行
```bash
# 在另一個終端
npx hardhat node
```

#### 步驟 2：檢查端口
確保 8545 端口沒有被佔用

#### 步驟 3：重啟節點
關閉並重新啟動 Hardhat 節點

---

## 🦊 MetaMask 問題

### 問題：無法連接 MetaMask

**症狀**：
點擊連接按鈕沒有反應

**解決方案**：

#### 步驟 1：檢查 MetaMask 安裝
確保已安裝 MetaMask 瀏覽器擴展

#### 步驟 2：解鎖 MetaMask
確保 MetaMask 已解鎖

#### 步驟 3：刷新頁面
刷新瀏覽器頁面

#### 步驟 4：檢查權限
確保網站有權限訪問 MetaMask

### 問題：網路不匹配

**症狀**：
```
Please connect to Arbitrum Sepolia
```

**解決方案**：

#### 添加 Arbitrum Sepolia 網路

在 MetaMask 中：
```
網路名稱: Arbitrum Sepolia
RPC URL: https://sepolia-rollup.arbitrum.io/rpc
Chain ID: 421614
貨幣符號: ETH
區塊瀏覽器: https://sepolia.arbiscan.io
```

#### 添加本地網路

```
網路名稱: Hardhat Local
RPC URL: http://127.0.0.1:8545
Chain ID: 31337
貨幣符號: ETH
```

### 問題：交易被拒絕

**症狀**：
```
Error: User denied transaction signature
```

**解決方案**：

- 檢查 Gas 費用是否合理
- 確認交易詳情正確
- 確保帳戶有足夠餘額

---

## 🔗 合約互動問題

### 問題：合約地址無效

**症狀**：
```
Error: invalid address
```

**解決方案**：

#### 步驟 1：檢查地址格式
確保地址：
- 以 `0x` 開頭
- 長度為 42 字符
- 包含有效的十六進制字符

#### 步驟 2：驗證地址
在區塊鏈瀏覽器搜尋地址

#### 步驟 3：確認網路
確保在正確的網路上

### 問題：函數調用失敗

**症狀**：
```
Error: call revert exception
```

**解決方案**：

#### 步驟 1：檢查權限
確保您是合約擁有者（如需要）

#### 步驟 2：檢查參數
驗證所有參數正確：
```javascript
// 檢查地址
console.log(ethers.isAddress(address)); // 應該是 true

// 檢查數量
console.log(amount > 0); // 應該是 true
```

#### 步驟 3：使用 try-catch
```javascript
try {
  await contract.method();
} catch (error) {
  console.error("Error:", error.message);
}
```

---

## 🖼 NFT 問題

### 問題：NFT 鑄造失敗

**症狀**：
```
Error: Ownable: caller is not the owner
```

**解決方案**：

確保您是合約擁有者：
```javascript
const owner = await assetNFT.owner();
const [signer] = await ethers.getSigners();
console.log("Owner:", owner);
console.log("Signer:", signer.address);
// 兩者應該相同
```

### 問題：找不到 NFT

**症狀**：
```
Error: ERC721: invalid token ID
```

**解決方案**：

#### 步驟 1：檢查 Token ID
```javascript
const nextId = await assetNFT.getNextTokenId();
console.log("下一個 Token ID:", nextId);
// Token ID 從 0 開始
```

#### 步驟 2：驗證 NFT 存在
```javascript
try {
  const owner = await assetNFT.ownerOf(tokenId);
  console.log("NFT 擁有者:", owner);
} catch (error) {
  console.log("NFT 不存在");
}
```

### 問題：NFT 碎片化失敗

**症狀**：
```
Error: ERC721: transfer caller is not owner nor approved
```

**解決方案**：

#### 步驟 1：授權 Vault
```javascript
await assetNFT.approve(vaultAddress, tokenId);
```

#### 步驟 2：確認授權
```javascript
const approved = await assetNFT.getApproved(tokenId);
console.log("已授權給:", approved);
console.log("Vault 地址:", vaultAddress);
// 兩者應該相同
```

#### 步驟 3：檢查所有權
```javascript
const owner = await assetNFT.ownerOf(tokenId);
const [signer] = await ethers.getSigners();
console.log("NFT 擁有者:", owner);
console.log("當前簽名者:", signer.address);
// 兩者應該相同
```

### 問題：碎片化後 NFT 消失

**這是正常的！**

NFT 已經被鎖定在 Vault 中：
```javascript
// 檢查 NFT 現在的擁有者
const owner = await assetNFT.ownerOf(tokenId);
console.log(owner); // 應該是 Vault 地址

// 您現在擁有碎片代幣
const balance = await fractionToken.balanceOf(yourAddress);
console.log("碎片餘額:", ethers.formatEther(balance));
```

---

## 🔍 診斷工具

### 使用 Hardhat Console

```bash
npx hardhat console --network localhost
```

```javascript
// 獲取簽名者信息
const [signer] = await ethers.getSigners();
console.log("地址:", signer.address);
const balance = await ethers.provider.getBalance(signer.address);
console.log("餘額:", ethers.formatEther(balance));

// 連接到合約
const assetNFT = await ethers.getContractAt("AssetNFT", "0xYourAddress");

// 檢查合約狀態
const owner = await assetNFT.owner();
const nextId = await assetNFT.getNextTokenId();
console.log("合約擁有者:", owner);
console.log("下一個 Token ID:", nextId);
```

### 查看交易詳情

```javascript
// 獲取交易收據
const tx = await contract.method();
const receipt = await tx.wait();
console.log("交易哈希:", receipt.hash);
console.log("Gas 使用:", receipt.gasUsed.toString());
console.log("狀態:", receipt.status); // 1 = 成功, 0 = 失敗

// 查看事件
receipt.logs.forEach(log => {
  try {
    const parsed = contract.interface.parseLog(log);
    console.log("事件:", parsed.name);
    console.log("參數:", parsed.args);
  } catch (e) {
    // 不是我們的合約事件
  }
});
```

### 檢查網路狀態

```javascript
// 網路資訊
const network = await ethers.provider.getNetwork();
console.log("網路名稱:", network.name);
console.log("Chain ID:", network.chainId);

// 區塊資訊
const blockNumber = await ethers.provider.getBlockNumber();
console.log("當前區塊:", blockNumber);

// Gas 價格
const gasPrice = await ethers.provider.getFeeData();
console.log("Gas 價格:", ethers.formatUnits(gasPrice.gasPrice, "gwei"), "gwei");
```

---

## 📞 獲取幫助

如果以上方案都無法解決您的問題：

1. **查看完整錯誤日誌**
   ```bash
   npx hardhat test --verbose
   ```

2. **檢查文檔**
   - [Hardhat 文檔](https://hardhat.org/docs)
   - [Ethers.js 文檔](https://docs.ethers.org/)
   - [OpenZeppelin 文檔](https://docs.openzeppelin.com/)

3. **搜尋類似問題**
   - Stack Overflow
   - Hardhat GitHub Issues
   - Ethereum Stack Exchange

4. **提交 Issue**
   在專案 GitHub 頁面提交詳細的 Issue，包括：
   - 問題描述
   - 錯誤訊息
   - 重現步驟
   - 環境信息（Node 版本、OS 等）

---

[⬆ 返回主文檔](../README.md)

