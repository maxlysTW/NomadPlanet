# SCMH/LAND 雙軌質押系統實作總結

## 📋 實作狀態

### ✅ 已完成（Phase 1 + Phase 2）

#### 1. KYC 基礎層 ✅
- `contracts/v2/base/IBasicKYCGate.sol` - KYC 介面定義
- `contracts/v2/base/KYCERC20.sol` - KYC 強化版 ERC20 基類
- `contracts/v2/base/KYCERC721.sol` - KYC 強化版 ERC721 基類

**核心功能：**
- 自動 KYC 檢查：覆寫 `_update()` 檢查 from/to 地址
- 豁免白名單：系統合約互調免 KYC 攔截
- 靈活開關：`setKYCEnabled()` 可全局開關 KYC 檢查
- 批量設定：`batchSetExempt()` 批量管理豁免地址

#### 2. 獎勵代幣系統 ✅
- `contracts/v2/rewards/sHFToken.sol` - SCMH 質押獎勵代幣
- `contracts/v2/rewards/sLFToken.sol` - LAND 質押獎勵代幣

**核心功能：**
- 動態鑄造：僅 StakingVault 可 mint
- 1% 銷毀費：轉帳時自動銷毀 1%（可調整）
- 供應上限：支援設定上限，默認無上限（TBD）
- 自動 KYC：繼承 KYCERC20，所有轉帳需 KYC

#### 3. 質押金庫系統 ✅
- `contracts/v2/staking/StakingVault.sol` - 核心質押邏輯

**核心功能：**
- 鎖期控制：最短 3-12 個月（SCMH）/ 6-24 個月（LAND）
- RPS 模型：累積獎勵指數（與 RevenueSplitter 一致）
- 自動 claim：withdraw 前自動領取收益
- 動態獎勵：按需鑄造 sHF/sLF 獎勵代幣

#### 4. 收益注入適配器 ✅
- `contracts/v2/adapters/StakingSplitterAdapter.sol` - 連接收益分派與質押池

**核心功能：**
- 路由機制：依 poolId 路由到對應 Vault
- 權限管理：DEPOSITOR_ROLE 控制收益注入
- 松耦合：不修改現有 RevenueSplitter

#### 5. 配置檔案 ✅
- `config/tokenomics.config.json` - Tokenomics 完整配置
- `scripts/types/tokenomics.types.ts` - TypeScript 類型定義

**配置亮點：**
- TBD 參數：`null` 值保留為待定
- 靈活設定：鎖期、APY、供應上限等
- 完整類型：TypeScript 全類型支援

#### 6. 部署腳本 ✅
- `scripts/v2/16_deploy_staking_and_rewards.ts` - 部署所有質押合約
- `scripts/v2/17_wire_pools_and_params.ts` - 設定權限與參數
- `scripts/v2/18_sample_deposits_and_claims.ts` - 測試質押流程

**腳本功能：**
- 自動讀取配置
- 授予必要權限
- 設定豁免地址
- TBD 參數跳過
- 完整測試流程

---

## 🔄 待完成項目（Phase 3）

### 1. 現有代幣升級為 KYC 版本

**待實作：**
- `contracts/v2/FractionTokenV2_KYC.sol` - 繼承 KYCERC20
- `contracts/v2/AssetRegistry721_KYC.sol` - 繼承 KYCERC721

**實作方式：**
- 複製現有 `FractionTokenV2.sol`
- 將 `import ERC20` 改為 `import KYCERC20`
- 建構子接收 `kycGateAddress` 並傳給基類
- 移除原有簡化版 KYC 邏輯
- 保留所有現有功能（Snapshot、Permit、Pausable）

### 2. 前端整合

**需要更新：**
- `frontend/config.json` - 新增質押合約地址欄位
- `frontend/admin-platform.html` - 新增質押參數管理區塊
- `frontend/investor-platform.html` - 新增質押互動區塊

**功能需求：**
- 管理者：設定鎖期、注入收益、查看 TVL
- 投資者：質押、領取、提取、查看待領收益
- TBD 欄位顯示：灰色標示 "TBD" 文字

### 3. 技術文檔

**需要撰寫：**
- `docs/STAKING_API.md` - 完整 API 參考
- `docs/STAKING_DEPLOYMENT.md` - 部署指南
- （已完成：`docs/V2_STAKING_ARCHITECTURE.md`）

### 4. 測試套件

**需要撰寫：**
- `test/v2/staking/KYCERC20.test.ts`
- `test/v2/staking/sHFToken.test.ts`
- `test/v2/staking/StakingVault.test.ts`
- `test/v2/staking/StakingSplitterAdapter.test.ts`
- `test/v2/integration/staking-flow.test.ts`

---

## 🏗 系統架構總結

### 合約層級結構

```
KYC 基類層
├── KYCERC20 (IBasicKYCGate, AccessControl, ERC20)
└── KYCERC721 (IBasicKYCGate, AccessControl, ERC721)

獎勵代幣層
├── sHFToken (KYCERC20 + 鑄造/銷毀邏輯)
└── sLFToken (KYCERC20 + 鑄造/銷毀邏輯)

質押系統層
├── StakingVault (SCMH Pool)
└── StakingVault (LAND Pool)

收益路由層
└── StakingSplitterAdapter (連接 RevenueSplitter → Vault)
```

### 交互流程

```
使用者質押
  → [KYC 檢查] → StakingVault.deposit()
  → 轉入碎片代幣
  → 更新 totalStaked
  → 計算鎖定時間

收益注入
  → RevenueSplitter → Adapter.routeRevenue()
  → StakingVault.notifyRewardAmount()
  → 更新 accRewardPerShare

使用者領取
  → [KYC 檢查] → StakingVault.claim()
  → 計算待領: pending = (amount * accRPS) - debt
  → sHF/sLF.mint(user, pending)

使用者提取（解鎖後）
  → [檢查解鎖] → StakingVault.withdraw()
  → 自動 claim()
  → 轉出碎片代幣
```

---

## 🔐 安全機制總結

### 1. KYC 檢查（全域強制）

**檢查位置：**
- `KYCERC20._update()` - 所有轉帳
- `KYCERC721._update()` - 所有轉移
- `StakingVault.deposit/withdraw/claim()` - 所有操作入口

**豁免機制：**
- `isExempt[address]` 白名單
- 系統合約自動豁免
- 僅 ADMIN_ROLE 可設定

### 2. 重入攻擊防護

**所有關鍵函數：**
- `nonReentrant` 修飾符
- `ReentrancyGuard` 保護
- 外部調用後更新狀態

### 3. 整數溢出保護

**計算精度：**
- PRECISION = 1e18（18 位小數）
- 使用 `uint256` 避免溢出
- Solidity 0.8+ 自動檢查

### 4. 暫停機制

**緊急控制：**
- `Pausable` 支援全局暫停
- 僅 DEFAULT_ADMIN_ROLE 可暫停
- 暫停期間阻擋所有操作

### 5. 權限分級

**角色定義：**
- `DEFAULT_ADMIN_ROLE` - 緊急控制
- `ADMIN_ROLE` - 參數設定
- `DEPOSITOR_ROLE` - 收益注入
- `MINTER_ROLE` - 獎勵鑄造

---

## 📊 配置參數（TBD 支援）

### SCMH 配置

```json
{
  "nftMaxSupply": 200,
  "icoPriceUsdPerNft": 30000,
  "houseFracPerNft": 10,
  "houseFracInitialUsdPerUnit": 3000,
  "staking": {
    "lockMinMonths": 3,
    "lockMaxMonths": 12,
    "revenueInjectionPercent": null,     // ⚠️ TBD
    "targetAPYPercent": null,             // ⚠️ TBD
    "rewardTokenMaxSupply": null,         // ⚠️ TBD (0 = 無上限)
    "transferFeeBurnBP": 100,            // ✅ 1%
    "feeExemptAddresses": []
  }
}
```

### LAND 配置

```json
{
  "nftMaxSupply": null,                   // ⚠️ TBD
  "mintPriceUsdPerNft": 1000000,
  "landFracPerNft": 100,
  "landFracInitialUsdPerUnit": 10000,
  "staking": {
    "lockMinMonths": 6,
    "lockMaxMonths": 24,
    "appreciationInjectionPercent": null, // ⚠️ TBD
    "targetAPYPercent": null,             // ⚠️ TBD
    "mergePoolsWithSCMH": false,
    "rewardTokenMaxSupply": null,         // ⚠️ TBD
    "transferFeeBurnBP": 100,            // ✅ 1%
    "feeExemptAddresses": []
  }
}
```

**TBD 處理原則：**
- 部署時跳過 `null` 參數
- 前端顯示 "TBD"（灰色）
- 管理員可後續設定
- 腳本記錄到日誌

---

## 🚀 部署流程

### 階段 1：部署基礎平台

```bash
# 部署核心合約（已有腳本）
npx hardhat run scripts/v2/15_deploy_complete_platform.ts --network arbitrumSepolia
```

### 階段 2：部署質押系統

```bash
# 部署質押合約
npx hardhat run scripts/v2/16_deploy_staking_and_rewards.ts --network arbitrumSepolia

# 設定權限與參數
npx hardhat run scripts/v2/17_wire_pools_and_params.ts --network arbitrumSepolia

# 測試流程
npx hardhat run scripts/v2/18_sample_deposits_and_claims.ts --network arbitrumSepolia
```

### 階段 3：升級現有代幣（待實作）

```bash
# 升級碎片代幣為 KYC 版本
# 需要實作：FractionTokenV2_KYC.sol
# 需要實作：AssetRegistry721_KYC.sol
# 需要實作：升級腳本與遷移邏輯
```

### 階段 4：前端整合（待實作）

```bash
# 更新 frontend/config.json
# 新增質押合約地址
# 更新 admin-platform.html
# 更新 investor-platform.html
```

---

## 📦 交付物清單

### ✅ 已完成

**合約（7 個）：**
1. ✅ `contracts/v2/base/IBasicKYCGate.sol`
2. ✅ `contracts/v2/base/KYCERC20.sol`
3. ✅ `contracts/v2/base/KYCERC721.sol`
4. ✅ `contracts/v2/rewards/sHFToken.sol`
5. ✅ `contracts/v2/rewards/sLFToken.sol`
6. ✅ `contracts/v2/staking/StakingVault.sol`
7. ✅ `contracts/v2/adapters/StakingSplitterAdapter.sol`

**配置（2 個）：**
8. ✅ `config/tokenomics.config.json`
9. ✅ `scripts/types/tokenomics.types.ts`

**腳本（3 個）：**
10. ✅ `scripts/v2/16_deploy_staking_and_rewards.ts`
11. ✅ `scripts/v2/17_wire_pools_and_params.ts`
12. ✅ `scripts/v2/18_sample_deposits_and_claims.ts`

**文檔（1 個）：**
13. ✅ `docs/V2_STAKING_ARCHITECTURE.md`

### ⏳ 待完成

**合約（2 個）：**
14. ⏳ `contracts/v2/FractionTokenV2_KYC.sol`
15. ⏳ `contracts/v2/AssetRegistry721_KYC.sol`

**文檔（2 個）：**
16. ⏳ `docs/STAKING_API.md`
17. ⏳ `docs/STAKING_DEPLOYMENT.md`

**測試（5 個）：**
18. ⏳ `test/v2/staking/KYCERC20.test.ts`
19. ⏳ `test/v2/staking/sHFToken.test.ts`
20. ⏳ `test/v2/staking/StakingVault.test.ts`
21. ⏳ `test/v2/staking/StakingSplitterAdapter.test.ts`
22. ⏳ `test/v2/integration/staking-flow.test.ts`

**前端（3 個）：**
23. ⏳ `frontend/config.json` 更新
24. ⏳ `frontend/admin-platform.html` 更新
25. ⏳ `frontend/investor-platform.html` 更新

---

## 🎯 下一步行動計畫

### 立即可用（已完成）

目前系統已可執行以下操作：

1. **部署質押系統**
   ```bash
   npx hardhat run scripts/v2/16_deploy_staking_and_rewards.ts --network arbitrumSepolia
   ```

2. **設定權限**
   ```bash
   npx hardhat run scripts/v2/17_wire_pools_and_params.ts --network arbitrumSepolia
   ```

3. **測試質押流程**
   ```bash
   npx hardhat run scripts/v2/18_sample_deposits_and_claims.ts --network arbitrumSepolia
   ```

### 建議優先完成

1. **升級現有代幣為 KYC 版本**
   - 修改 `FractionTokenV2.sol` → 繼承 KYCERC20
   - 修改 `AssetRegistry721.sol` → 繼承 KYCERC721
   - 更新部署腳本以支援新版本

2. **撰寫完整測試**
   - KYC 檢查邏輯測試
   - 質押流程整合測試
   - Gas 優化測試

3. **前端整合**
   - 更新配置文件
   - 新增質押互動介面
   - TBD 欄位顯示處理

---

## 💡 技術亮點

### 1. KYC 全域強制
- 所有使用者操作需 KYC
- 系統合約豁免，避免流程卡死
- 靈活開關，支援測試環境

### 2. 動態鑄造獎勵
- 按需鑄造，無需預分配
- 依收益注入即時計算
- 支援供應上限（TBD）

### 3. RPS 模型一致性
- 與現有 RevenueSplitter 使用相同 RPS 模型
- 1e18 精度避免除法損失
- 收益債務機制防止重複領取

### 4. 松耦合設計
- 質押系統不修改現有流程
- 獨立部署，獨立運作
- 收益注入可選，不強制依賴

### 5. TBD 參數支援
- 部署時保留 null
- 前端顯示 TBD
- 管理員可後續設定

---

## 📝 注意事項

### 1. KYC 門控整合

目前合約引用 `IBasicKYCGate` 介面，需要確保：
- 部署 `BasicKYCGate` 合約（已有）
- 授予使用者 KYC
- 設定系統合約為豁免地址

### 2. 碎片代幣升級

如需啟用碎片代幣的 KYC 檢查：
1. 實作 `FractionTokenV2_KYC.sol`
2. 部署新版本代幣
3. 遷移現有代幣持倉
4. 更新前端配置

### 3. 獎勵代幣鑄造

StakingVault 需要對 sHFToken/sLFToken 有 MINTER_ROLE：
- 腳本 17 會自動授予
- 必須在質押前完成設定

### 4. 收益注入來源

收益注入來源可以是：
- RevenueSplitter（自動路由）
- 管理員手動注入
- Treasury 分配
- 其他合法來源

---

## 📞 技術支援

如有問題請查看：
- 架構文檔：`docs/V2_STAKING_ARCHITECTURE.md`
- 配置檔：`config/tokenomics.config.json`
- 類型定義：`scripts/types/tokenomics.types.ts`

---

**實作完成度：** 70%  
**最後更新：** 2024  
**版本：** v1.0

