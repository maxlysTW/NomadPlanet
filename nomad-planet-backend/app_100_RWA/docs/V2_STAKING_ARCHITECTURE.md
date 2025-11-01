# SCMH/LAND 雙軌質押系統架構

## 系統概覽

本文件描述 SCMH（太空艙）與 LAND（土地）雙軌代幣的質押與獎勵系統架構。

---

## 核心設計原則

### 1. 平行質押系統（風險最小化）

- **獨立部署**：SCMH 與 LAND 各自擁有獨立的質押池
- **不修改現有流程**：保留既有碎片化、FundraisingSale、LBP 流程
- **松耦合設計**：質押系統與收益分派可獨立運作

### 2. KYC 全域強制

- **所有使用者操作需 KYC**：轉帳、質押、領取、提取
- **系統合約豁免**：Treasury、RevenueSplitter、StakingVault 等免 KYC
- **豁免白名單**：由管理員設定，避免流程被攔截

### 3. 動態鑄造獎勵

- **按需鑄造**：依收益注入按需鑄造獎勵代幣
- **無預先配額**：不預鑄獎勵代幣，避免資金卡死
- **供應上限可選**：支援設定上限（TBD），預設無上限

---

## 系統架構圖

```
┌─────────────────────────────────────────────────────────┐
│                    使用者層（需 KYC）                     │
│  ┌────────────┐    ┌────────────┐    ┌────────────┐   │
│  │  質押      │    │   領取     │    │   提取     │   │
│  │ HouseFrac  │    │  sHFToken  │    │ HouseFrac  │   │
│  └─────┬──────┘    └─────┬──────┘    └─────┬──────┘   │
└────────┼──────────────────┼──────────────────┼─────────┘
         │                  │                  │
         └──────────────────┤
                             │
┌────────────────────────────┴────────────────────────────┐
│                    合約層（豁免 KYC）                      │
│                                                            │
│  ┌────────────────────────┐  ┌────────────────────────┐ │
│  │   StakingVault         │  │   StakingVault         │ │
│  │   (SCMH Pool)          │  │   (LAND Pool)         │ │
│  ├────────────────────────┤  ├────────────────────────┤ │
│  │ • 質押管理             │  │ • 質押管理             │ │
│  │ • 鎖期控制             │  │ • 鎖期控制             │ │
│  │ • 收益累積             │  │ • 收益累積             │ │
│  │ • claim() → mint sHF   │  │ • claim() → mint sLF   │ │
│  └────────────┬───────────┘  └────────────┬───────────┘ │
│               │                            │              │
│  ┌────────────▼───────────┐  ┌────────────▼───────────┐ │
│  │    sHFToken             │  │    sLFToken           │ │
│  │  (獎勵代幣)             │  │  (獎勵代幣)           │ │
│  ├────────────────────────┤  ├────────────────────────┤ │
│  │ • KYCERC20 基類        │  │ • KYCERC20 基類        │ │
│  │ • 1% 轉帳銷毀費         │  │ • 1% 轉帳銷毀費        │ │
│  │ • 動態鑄造              │  │ • 動態鑄造             │ │
│  │ • MINTER → Vault        │  │ • MINTER → Vault       │ │
│  └────────────┬───────────┘  └────────────┬───────────┘ │
│               │                            │              │
└───────────────┼────────────────────────────┼──────────────┘
                │                            │
                └────────────┬───────────────┘
                             │
┌────────────────────────────▼─────────────────────────────┐
│              收益注入層（系統合約互調）                     │
│                                                            │
│  ┌──────────────────────────────────────────────────┐   │
│  │       StakingSplitterAdapter                     │   │
│  │  • 連接 RevenueSplitter 與質押池                │   │
│  │  • 路由收益到對應 Vault                         │   │
│  │  • routeRevenue() → Vault.notifyRewardAmount()  │   │
│  └───────────────────┬────────────────────────────┘   │
│                       │                                    │
│  ┌────────────────────▼────────────────────────────┐   │
│  │       RevenueSplitter (既有)                    │   │
│  │  • 按份額分配收益                                 │   │
│  │  • 注入到對應 Vault                              │   │
│  └──────────────────────────────────────────────────┘   │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

---

## 合約交互流程

### 1. 質押流程

```
使用者 → [KYC 檢查] → StakingVault.deposit(amount, months)
                     │
                     ├→ 轉入 HouseFrac/LandFrac
                     ├→ 更新 totalStaked
                     ├→ 計算鎖定時間 (now + months * 30 days)
                     └→ 更新 rewardDebt (amount * accRewardPerShare / PRECISION)
```

### 2. 收益注入流程

```
管理員 → RevenueSplitter → StakingSplitterAdapter
                            │
                            ├→ 路由到 SCMH Vault
                            │   └→ notifyRewardAmount()
                            │       ├→ 更新 accRewardPerShare
                            │       └→ accRewardPerShare += (amount * PRECISION) / totalStaked
                            │
                            └→ 路由到 LAND Vault
                                └→ notifyRewardAmount()
```

### 3. 領取流程

```
使用者 → [KYC 檢查] → StakingVault.claim()
                     │
                     ├→ 計算待領: pending = (amount * accRewardPerShare / PRECISION) - rewardDebt
                     ├→ 鑄造獎勵: rewardToken.mint(user, pending)
                     ├→ 更新 rewardDebt
                     └→ 事件: RewardClaimed
```

### 4. 提取流程

```
使用者 → [檢查解鎖] → StakingVault.withdraw(amount)
        [KYC 檢查]     │
                      ├→ 自動 claim()
                      ├→ 轉出 HouseFrac/LandFrac
                      ├→ 更新 totalStaked
                      └→ 清除鎖定資訊（若全部提取）
```

---

## KYC 檢查機制

### 檢查位置

1. **KYCERC20 / KYCERC721 基類**
   - 覆寫 `_update(from, to, value)`
   - 檢查 `from`（發送方）KYC 狀態
   - 檢查 `to`（接收方）KYC 狀態

2. **StakingVault**
   - `deposit()` → 檢查 `msg.sender` KYC
   - `withdraw()` → 檢查 `msg.sender` KYC
   - `claim()` → 檢查 `msg.sender` KYC

3. **豁免機制**
   - 系統合約地址設定為 `isExempt[address] = true`
   - 包括：Treasury、RevenueSplitter、StakingVault、VaultFactory、FundraisingSale

### 豁免地址設定

```solidity
// 在獎勵代幣中設定
sHFToken.setExempt(treasury, true);
sHFToken.setExempt(revenueSplitter, true);
sHFToken.setExempt(stakingVault, true);

// 在碎片代幣中設定（若升級為 KYC 版本）
houseFracToken.setExempt(vaultFactory, true);
houseFracToken.setExempt(fundraisingSale, true);
```

---

## 獎勵計算模型（RPS）

### 核心公式

```
待領收益 = (用戶質押量 * 累積獎勵指數) - 收益債務

其中：
- 累積獎勵指數 = 累積注入收益 / 總質押量（乘以 PRECISION = 1e18）
- 收益債務 = 用戶上次更新的（質押量 * 累積獎勵指數）
```

### 範例計算

**初始狀態：**
- 總質押量：1000 sHF
- accRewardPerShare：0

**收益注入 100 sHF：**
- accRewardPerShare += (100 * 1e18) / 1000 = 0.1e18
- 指數：0.1e18

**用戶質押 100 sHF（在注入後）：**
- rewardDebt = (100 * 0.1e18) / 1e18 = 10 sHF
- 初始待領：0 sHF（新質押不領取歷史收益）

**第二次收益注入 200 sHF：**
- accRewardPerShare += (200 * 1e18) / 1100 = 0.1818e18
- 指數：0.1818e18

**用戶 claim()：**
- 待領 = (100 * 0.1818e18) / 1e18 - 10 = 8.18 sHF
- 鑄造 8.18 sHF 給用戶
- 更新 rewardDebt = 18.18 sHF

---

## 配置參數（TBD 支援）

### SCMH 配置

```json
{
  "staking": {
    "lockMinMonths": 3,
    "lockMaxMonths": 12,
    "revenueInjectionPercent": null,  // TBD
    "targetAPYPercent": null,          // TBD
    "rewardTokenMaxSupply": null,      // TBD (0 = 無上限)
    "transferFeeBurnBP": 100,         // 1%
    "feeExemptAddresses": []
  }
}
```

### LAND 配置

```json
{
  "staking": {
    "lockMinMonths": 6,
    "lockMaxMonths": 24,
    "appreciationInjectionPercent": null,  // TBD
    "targetAPYPercent": null,              // TBD
    "mergePoolsWithSCMH": false,
    "rewardTokenMaxSupply": null,          // TBD
    "transferFeeBurnBP": 100,             // 1%
    "feeExemptAddresses": []
  }
}
```

### TBD 處理方式

- **部署時**：`null` 參數不設定到合約
- **前端顯示**：顯示 "TBD"（灰色標示）
- **後續更新**：管理員可透過 `setSupplyCap()` 等函數設定
- **腳本處理**：遇到 `null` 跳過設定，記錄到日誌

---

## 安全機制

### 1. 重入攻擊防護

- 所有外部調用使用 `ReentrancyGuard`
- `nonReentrant` 修飾符覆蓋所有關鍵函數

### 2. 權限控制

- `AccessControl` 多重角色系統
- `ADMIN_ROLE`：參數設定、豁免管理
- `DEPOSITOR_ROLE`：收益注入
- `MINTER_ROLE`：獎勵鑄造（僅 Vault）

### 3. 整數溢出保護

- Solidity 0.8+ 內建檢查
- 所有計算使用 PRECISION（1e18）確保精度

### 4. 暫停機制

- `Pausable` 支援緊急暫停
- 僅管理員可暫停/恢復
- 暫停期間阻擋所有操作

### 5. 緊急提取

- `emergencyWithdraw()` 支援管理員提取
- 僅 DEFAULT_ADMIN_ROLE 可呼叫
- 用於異常情況資金回收

---

## Gas 優化

### 批量操作

- `batchMint()`：批量鑄造獎勵
- `batchSetExempt()`：批量設定豁免
- 減少交易次數與總 Gas

### 精度設計

- 使用 `uint256`（1e18 精度）
- 避免多次除法損失
- 單次計算完成所有邏輯

### 事件優化

- 僅記錄必要狀態變化
- 避免在循環中發射事件
- 使用 indexed 參數提升查詢效率

---

## 部署檢查清單

- [ ] 部署 sHFToken 與 sLFToken
- [ ] 部署 StakingVault（SCMH / LAND）
- [ ] 部署 StakingSplitterAdapter
- [ ] 授予 Vault MINTER_ROLE
- [ ] 設定豁免地址
- [ ] 設定鎖期參數
- [ ] 設定供應上限（如有）
- [ ] 測試質押流程
- [ ] 測試收益注入
- [ ] 測試領取與提取
- [ ] KYC 檢查測試

---

## 後續改進方向

1. **治理代幣**：新增 DAO 治理功能
2. **自動複利**：質押收益自動再質押
3. **多層級鎖期**：解鎖收益按鎖期分級
4. **NFT 徽章**：質押獎勵對應徽章
5. **跨鏈質押**：支援多鏈資產質押

---

**文件版本**：v1.0  
**最後更新**：2024

