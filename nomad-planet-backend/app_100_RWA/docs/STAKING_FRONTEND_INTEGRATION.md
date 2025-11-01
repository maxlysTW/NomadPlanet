# 質押系統前端整合指南

## 整合狀態

### ✅ 已完成

1. **配置檔案更新**
   - `frontend/config.json` 已新增質押合約欄位：
     - `sHFToken` - SCMH 質押獎勵代幣
     - `sLFToken` - LAND 質押獎勵代幣
     - `scmhStakingVault` - SCMH 質押池
     - `landStakingVault` - LAND 質押池
     - `stakingAdapter` - 收益路由適配器

### ⏳ 待完成

1. **前端 HTML 更新**
   - `admin-platform.html` - 需要新增質押管理區塊
   - `investor-platform.html` - 需要新增質押互動區塊

2. **JavaScript 實作**
   - 合約 ABI 定義
   - 質押交互邏輯
   - 狀態顯示更新

---

## 前端整合清單

### 管理者平台（admin-platform.html）

#### 需新增的質押管理區塊

**位置：** 在 "系統設定" 標籤頁後新增 "質押管理" 標籤

```html
<button class="tab-button" onclick="switchTab('staking')">質押管理</button>

<!-- 質押管理頁面 -->
<div id="staking-tab" class="tab-panel">
    <div class="admin-grid">
        <!-- SCMH 質押參數設定 -->
        <div class="admin-card">
            <div class="card-header">
                <div class="card-icon">🏠</div>
                <div class="card-title">SCMH 質押參數</div>
            </div>
            <div class="form-group">
                <label>鎖期範圍（月）</label>
                <div class="form-row">
                    <input type="number" id="scmhMinLock" placeholder="3" min="1">
                    <input type="number" id="scmhMaxLock" placeholder="12" min="1">
                </div>
            </div>
            <div class="form-group">
                <label>轉帳銷毀費（%）</label>
                <input type="number" id="scmhTransferFee" placeholder="1" min="0" max="10" step="0.1">
            </div>
            <div class="form-group">
                <label>供應上限</label>
                <input type="text" id="scmhSupplyCap" placeholder="TBD (無上限)">
            </div>
            <button class="btn btn-primary" onclick="updateSCMHParams()">更新參數</button>
        </div>

        <!-- LAND 質押參數設定 -->
        <div class="admin-card">
            <div class="card-header">
                <div class="card-icon">🗺️</div>
                <div class="card-title">LAND 質押參數</div>
            </div>
            <div class="form-group">
                <label>鎖期範圍（月）</label>
                <div class="form-row">
                    <input type="number" id="landMinLock" placeholder="6" min="1">
                    <input type="number" id="landMaxLock" placeholder="24" min="1">
                </div>
            </div>
            <div class="form-group">
                <label>轉帳銷毀費（%）</label>
                <input type="number" id="landTransferFee" placeholder="1" min="0" max="10" step="0.1">
            </div>
            <div class="form-group">
                <label>供應上限</label>
                <input type="text" id="landSupplyCap" placeholder="TBD (無上限)">
            </div>
            <button class="btn btn-primary" onclick="updateLANDParams()">更新參數</button>
        </div>

        <!-- 收益注入管理 -->
        <div class="admin-card">
            <div class="card-header">
                <div class="card-icon">💰</div>
                <div class="card-title">收益注入</div>
            </div>
            <div class="form-group">
                <label>選擇質押池</label>
                <select id="rewardPoolType">
                    <option value="scmh">SCMH 池</option>
                    <option value="land">LAND 池</option>
                </select>
            </div>
            <div class="form-group">
                <label>代幣類型</label>
                <select id="rewardTokenType">
                    <option value="eth">ETH</option>
                    <option value="shf">sHF Token</option>
                    <option value="slf">sLF Token</option>
                </select>
            </div>
            <div class="form-group">
                <label>注入金額</label>
                <input type="number" id="rewardAmount" placeholder="輸入金額" step="0.001" min="0.001">
            </div>
            <button class="btn btn-success" onclick="injectRevenue()">注入收益</button>
        </div>

        <!-- 質押統計 -->
        <div class="admin-card">
            <div class="card-header">
                <div class="card-icon">📊</div>
                <div class="card-title">質押統計</div>
            </div>
            <div class="form-group">
                <label>SCMH 總質押量</label>
                <input type="text" id="scmhTotalStaked" placeholder="0" readonly>
            </div>
            <div class="form-group">
                <label>LAND 總質押量</label>
                <input type="text" id="landTotalStaked" placeholder="0" readonly>
            </div>
            <div class="form-group">
                <label>待領收益總額</label>
                <input type="text" id="totalPendingRewards" placeholder="0" readonly>
            </div>
            <button class="btn btn-info" onclick="refreshStakingStats()">刷新統計</button>
        </div>
    </div>
</div>
```

#### 需新增的 JavaScript 函數

```javascript
// 更新 SCMH 質押參數
async function updateSCMHParams() {
    // 1. 讀取表單輸入
    const minLock = parseInt(document.getElementById('scmhMinLock').value);
    const maxLock = parseInt(document.getElementById('scmhMaxLock').value);
    const transferFee = parseFloat(document.getElementById('scmhTransferFee').value);
    const supplyCap = document.getElementById('scmhSupplyCap').value;
    
    // 2. 調用合約設定鎖期
    // await contracts.scmhStakingVault.setLockPeriod(minLock, maxLock);
    
    // 3. 調用 sHFToken 設定費率
    // await contracts.sHF.setTransferFee(transferFee * 100); // 轉換為基點
    
    showStatus('SCMH 質押參數已更新', 'success');
}

// 注入收益
async function injectRevenue() {
    const poolType = document.getElementById('rewardPoolType').value;
    const tokenType = document.getElementById('rewardTokenType').value;
    const amount = document.getElementById('rewardAmount').value;
    
    // 選擇質押池
    const vaultAddress = poolType === 'scmh' 
        ? CONFIG.CONTRACTS.SCMHStakingVault 
        : CONFIG.CONTRACTS.LANDStakingVault;
    
    // 注入收益
    // await contracts.stakingVault.notifyRewardAmount(ethers.utils.parseEther(amount));
    
    showStatus('收益已注入', 'success');
}

// 刷新質押統計
async function refreshStakingStats() {
    // 讀取總質押量、待領收益等
    // const scmhTotal = await contracts.scmhStakingVault.totalStaked();
    // document.getElementById('scmhTotalStaked').value = ethers.utils.formatEther(scmhTotal);
    
    showStatus('統計已刷新', 'success');
}
```

---

### 投資者平台（investor-platform.html）

#### 需新增的質押互動區塊

**位置：** 在 "NFT 碎片投資" 標籤頁新增質押功能

```html
<!-- 質押碎片代幣 -->
<div class="platform-card">
    <div class="card-header">
        <div class="card-icon">🔒</div>
        <div class="card-title">質押碎片代幣</div>
    </div>
    <div class="form-group">
        <label>選擇質押池</label>
        <select id="stakingPoolType">
            <option value="scmh">SCMH 池（3-12 月）</option>
            <option value="land">LAND 池（6-24 月）</option>
        </select>
    </div>
    <div class="form-group">
        <label>質押數量</label>
        <input type="number" id="stakingAmount" placeholder="輸入數量" step="0.001" min="0.001">
    </div>
    <div class="form-group">
        <label>鎖定期（月）</label>
        <input type="number" id="lockingMonths" placeholder="選擇鎖定期" min="3" max="12">
        <small id="lockRangeHint" style="color: #666;">SCMH: 3-12 月 | LAND: 6-24 月</small>
    </div>
    <div class="form-group">
        <label>預估年化報酬</label>
        <input type="text" id="estimatedAPY" placeholder="TBD" readonly style="background-color: #f0f0f0;">
    </div>
    <button class="btn btn-success" onclick="stakeTokens()">質押代幣</button>
</div>

<!-- 查看質押狀態 -->
<div class="platform-card">
    <div class="card-header">
        <div class="card-icon">📈</div>
        <div class="card-title">質押狀態</div>
    </div>
    <div class="form-group">
        <label>質押數量</label>
        <input type="text" id="myStakedAmount" placeholder="0" readonly>
    </div>
    <div class="form-group">
        <label>解鎖時間</label>
        <input type="text" id="unlockTime" placeholder="尚未質押" readonly>
    </div>
    <div class="form-group">
        <label>待領獎勵</label>
        <input type="text" id="myPendingReward" placeholder="0" readonly>
    </div>
    <button class="btn btn-primary" onclick="claimRewards()">領取獎勵</button>
    <button class="btn btn-warning" onclick="withdrawStake()" style="margin-top: 10px;" disabled>提取質押</button>
</div>
```

#### 需新增的 JavaScript 函數

```javascript
// 質押代幣
async function stakeTokens() {
    const poolType = document.getElementById('stakingPoolType').value;
    const amount = document.getElementById('stakingAmount').value;
    const months = parseInt(document.getElementById('lockingMonths').value);
    
    const vaultAddress = poolType === 'scmh' 
        ? CONFIG.CONTRACTS.SCMHStakingVault 
        : CONFIG.CONTRACTS.LANDStakingVault;
    
    // 調用質押合約
    // const tx = await contracts.stakingVault.deposit(ethers.utils.parseEther(amount), months);
    // await tx.wait();
    
    showStatus('質押成功！', 'success');
    await refreshStakingStatus();
}

// 領取獎勵
async function claimRewards() {
    const poolType = document.getElementById('stakingPoolType').value;
    
    // 調用 claim
    // const tx = await contracts.stakingVault.claim();
    // await tx.wait();
    
    showStatus('獎勵已領取', 'success');
    await refreshStakingStatus();
}

// 提取質押（需解鎖後）
async function withdrawStake() {
    // 檢查是否解鎖
    // const userInfo = await contracts.stakingVault.getUserInfo(userAddress);
    // if (block.timestamp < userInfo.lockedUntil) {
    //     showStatus('尚未解鎖', 'error');
    //     return;
    // }
    
    // 調用 withdraw
    // const tx = await contracts.stakingVault.withdraw(0); // 0 表示全部提取
    // await tx.wait();
    
    showStatus('質押已提取', 'success');
    await refreshStakingStatus();
}

// 刷新質押狀態
async function refreshStakingStatus() {
    // 讀取當前質押資訊
    // const userInfo = await contracts.stakingVault.getUserInfo(userAddress);
    // document.getElementById('myStakedAmount').value = ethers.utils.formatEther(userInfo.amount);
    // document.getElementById('unlockTime').value = new Date(userInfo.lockedUntil * 1000).toLocaleString();
    
    // const pending = await contracts.stakingVault.pendingReward(userAddress);
    // document.getElementById('myPendingReward').value = ethers.utils.formatEther(pending);
}
```

---

## 合約 ABI 定義

需要在 `config.js` 或 HTML 中新增以下 ABI：

### sHFToken / sLFToken ABI

```javascript
const STAKING_REWARD_ABI = [
    "function mint(address to, uint256 amount) external",
    "function balanceOf(address account) external view returns (uint256)",
    "function totalSupply() external view returns (uint256)",
    "function setTransferFee(uint256 newFeeBP) external",
    "function setSupplyCap(uint256 newCap) external"
];
```

### StakingVault ABI

```javascript
const STAKING_VAULT_ABI = [
    "function deposit(uint256 amount, uint256 months) external",
    "function withdraw(uint256 amount) external",
    "function claim() external",
    "function notifyRewardAmount(uint256 amount) external",
    "function pendingReward(address user) external view returns (uint256)",
    "function getUserInfo(address user) external view returns (uint256 amount, uint256 lockedUntil, uint256 rewardDebt, uint256 lockMonths, uint256 pending)",
    "function totalStaked() external view returns (uint256)",
    "function setLockPeriod(uint256 minMonths, uint256 maxMonths) external",
    "function setExemptAddress(address account, bool exempt) external"
];
```

---

## 整合步驟

### 1. 部署質押合約

```bash
# 部署質押系統
npx hardhat run scripts/v2/16_deploy_staking_and_rewards.ts --network arbitrumSepolia

# 設定權限
npx hardhat run scripts/v2/17_wire_pools_and_params.ts --network arbitrumSepolia
```

### 2. 更新前端配置

將部署腳本生成的合約地址填入 `frontend/config.json`：

```json
{
  "contracts": {
    "sHFToken": "0x...實際地址...",
    "sLFToken": "0x...實際地址...",
    "scmhStakingVault": "0x...實際地址...",
    "landStakingVault": "0x...實際地址...",
    "stakingAdapter": "0x...實際地址..."
  }
}
```

### 3. 更新 HTML 檔案

- 在 `admin-platform.html` 新增質押管理標籤與區塊
- 在 `investor-platform.html` 新增質押互動區塊
- 在 JavaScript 中實作相關函數

### 4. 測試功能

1. 連接 MetaMask
2. 管理員：設定質押參數、注入收益
3. 投資者：質押代幣、領取獎勵、提取質押

---

## 注意事項

1. **TBD 參數顯示**
   - 若供應上限為 0，顯示 "TBD (無上限)"
   - 若 APY 為 null，顯示 "TBD"

2. **鎖期驗證**
   - SCMH 池：3-12 月
   - LAND 池：6-24 月
   - 前端需依池類型限制輸入範圍

3. **解鎖檢查**
   - 提取按鈕需檢查 `block.timestamp >= lockedUntil`
   - 未解鎖時顯示 "尚未解鎖" 並禁用按鈕

4. **KYC 檢查**
   - 所有質押相關操作需用戶通過 KYC
   - 若未通過 KYC，顯示錯誤訊息

---

**整合進度：** 配置檔案已更新，HTML 待更新

