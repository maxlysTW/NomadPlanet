# 質押系統快速開始指南

## 🚀 部署與使用完整流程

### 步驟 1：部署質押系統

```bash
# 1. 部署所有質押合約到 Arbitrum Sepolia
npx hardhat run scripts/v2/16_deploy_staking_and_rewards.ts --network arbitrumSepolia
```

**輸出範例：**
```
🚀 部署質押系統與獎勵代幣
📍 部署者地址: 0x...
💰 部署者餘額: 0.5 ETH

✅ sHFToken: 0x1234...
✅ sLFToken: 0x5678...
✅ SCMH Vault: 0xabcd...
✅ LAND Vault: 0xef12...
✅ Adapter: 0x3456...
```

### 步驟 2：設定權限與參數

```bash
# 2. 授予權限並設定參數
npx hardhat run scripts/v2/17_wire_pools_and_params.ts --network arbitrumSepolia
```

**自動執行：**
- ✅ 授予 StakingVault 為獎勵代幣的 MINTER_ROLE
- ✅ 設定豁免地址（質押池、Treasury、RevenueSplitter）
- ✅ 設定鎖期參數（從 tokenomics.config.json 讀取）
- ✅ 設定轉帳費率（預設 1%）

### 步驟 3：更新前端配置

開啟 `frontend/config.js`，更新以下地址：

```javascript
CONTRACTS: {
    // ... 現有地址 ...
    
    // 質押系統合約（從步驟 1 的輸出複製）
    sHFToken: '0x1234...',
    sLFToken: '0x5678...',
    scmhStakingVault: '0xabcd...',
    landStakingVault: '0xef12...',
    stakingAdapter: '0x3456...'
}
```

### 步驟 4：授予測試用戶 KYC

```bash
# 使用 Hardhat Console 或自訂腳本
npx hardhat console --network arbitrumSepolia

# 連接 KYC Gate
const kycGate = await ethers.getContractAt(
    "BasicKYCGate", 
    "0x290Ea766Ca99a7adA124c2291257491A9899dA2A"
);

# 授予測試用戶 KYC（1 年）
await kycGate.grantKYC(
    "0x43Cd10Fa65b6eDC4E0cAB4847CF181BD110E01a9",
    365 * 24 * 60 * 60
);
```

### 步驟 5：測試質押流程

#### 5.1 準備碎片代幣

首先需要碎片化的 NFT：
```bash
# 鑄造 NFT
npx hardhat run scripts/v2/02_mint_and_fractionalize.ts --network arbitrumSepolia

# 碎片化（會產生碎片代幣）
# 記錄碎片代幣地址
```

#### 5.2 使用前端介面

**管理者平台（admin-platform.html）：**
1. 開啟 `admin-platform.html`
2. 連接 MetaMask
3. 切換到「質押管理」標籤
4. 設定質押參數（鎖期、費率）
5. 注入收益到質押池

**投資者平台（investor-platform.html）：**
1. 開啟 `investor-platform.html`
2. 連接 MetaMask（已通過 KYC）
3. 切換到「質押系統」標籤
4. 選擇質押池（SCMH / LAND）
5. 輸入質押數量和鎖定期
6. 點擊「質押代幣」
7. 等待交易確認

#### 5.3 管理員注入收益

使用管理者平台或直接調用：

```javascript
// 在瀏覽器控制台執行
const vault = await contracts.scmhStakingVault;
const rewardToken = await contracts.sHF;

// 轉帳獎勵代幣到 Vault
const amount = ethers.utils.parseEther("100");
await rewardToken.transfer(vault.target, amount);

// 注入收益
await vault.notifyRewardAmount(amount);
```

#### 5.4 投資者領取獎勵

```javascript
// 在瀏覽器控制台執行
const vault = await contracts.scmhStakingVault;

// 領取獎勵
await vault.claim();

// 查看待領獎勵
const pending = await vault.pendingReward(userAddress);
console.log("待領獎勵:", ethers.utils.formatEther(pending));
```

#### 5.5 投資者提取質押

```javascript
// 檢查是否解鎖
const userInfo = await vault.getUserInfo(userAddress);
const currentTime = Math.floor(Date.now() / 1000);

if (currentTime >= userInfo.lockedUntil) {
    // 提取質押
    await vault.withdraw(0); // 0 表示全部提取
} else {
    console.log("尚未解鎖");
}
```

---

## 🎯 完整測試流程

### 端到端測試步驟

1. **部署基礎平台**
   ```bash
   npx hardhat run scripts/v2/15_deploy_complete_platform.ts --network arbitrumSepolia
   ```

2. **部署質押系統**
   ```bash
   npx hardhat run scripts/v2/16_deploy_staking_and_rewards.ts --network arbitrumSepolia
   ```

3. **設定權限**
   ```bash
   npx hardhat run scripts/v2/17_wire_pools_and_params.ts --network arbitrumSepolia
   ```

4. **更新前端配置**
   - 複製部署輸出的地址
   - 更新 `frontend/config.js`

5. **授予 KYC**
   - 使用管理者平台授予測試用戶 KYC

6. **測試質押流程**
   - 質押 → 注入收益 → 領取 → 提取

---

## 📋 檢查清單

### 部署前檢查
- [ ] 網路連接正常（Arbitrum Sepolia）
- [ ] 部署者餘額充足（至少 0.1 ETH）
- [ ] Hardhat 配置正確

### 部署時檢查
- [ ] 所有合約部署成功
- [ ] 沒有編譯錯誤
- [ ] 部署地址已記錄

### 部署後檢查
- [ ] 前端配置已更新
- [ ] 權限已正確設定
- [ ] KYC 已授予測試用戶
- [ ] 前端頁面可正常載入

### 功能測試
- [ ] 可以質押代幣
- [ ] 可以注入收益
- [ ] 可以領取獎勵
- [ ] 可以提取質押
- [ ] 解鎖時間正確計算
- [ ] TBD 欄位顯示正確

---

## 🔧 故障排除

### 1. 合約地址為零地址

**問題：** 前端顯示 "質押合約未初始化"

**解決：**
```bash
# 重新部署
npx hardhat run scripts/v2/16_deploy_staking_and_rewards.ts --network arbitrumSepolia

# 複製新地址到 frontend/config.js
```

### 2. KYC 錯誤

**問題：** "KYC required" 錯誤

**解決：**
```bash
# 授予 KYC
const kycGate = await ethers.getContractAt(
    "BasicKYCGate", 
    "0x290Ea766Ca99a7adA124c2291257491A9899dA2A"
);
await kycGate.grantKYC(userAddress, 365 * 24 * 60 * 60);
```

### 3. 權限錯誤

**問題：** "Unauthorized" 錯誤

**解決：**
```bash
# 授予必要權限
npx hardhat run scripts/v2/17_wire_pools_and_params.ts --network arbitrumSepolia
```

### 4. 鎖期不合法

**問題：** "Invalid lock period" 錯誤

**解決：**
- SCMH 池：3-12 月
- LAND 池：6-24 月
- 檢查輸入範圍

---

## 📖 更多文檔

- **架構文檔：** `docs/V2_STAKING_ARCHITECTURE.md`
- **前端整合：** `docs/STAKING_FRONTEND_INTEGRATION.md`
- **實作總結：** `docs/STAKING_IMPLEMENTATION_SUMMARY.md`
- **完整報告：** `docs/STAKING_COMPLETE_REPORT.md`

---

**快速開始指南版本：** v1.0  
**最後更新：** 2024

