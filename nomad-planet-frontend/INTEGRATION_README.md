# Web3 整合說明

本文檔說明已整合的 Web3 功能和如何使用。

## 📦 已完成的整合

### 1. 配置文件 (`src/config/`)

#### `contracts.ts`

- ✅ 合約地址配置（來自建議資料夾的 config.js）
- ✅ 支持測試網和主網
- ✅ 網絡配置管理

#### `abis.ts`

- ✅ 所有合約的 ABI 定義
- ✅ 8 個主要合約的完整 ABI
- ✅ 類型安全的 ABI 映射

### 2. Web3 服務層 (`src/services/web3/`)

#### `provider.ts`

- ✅ Web3 Provider 管理
- ✅ 錢包連接/斷開
- ✅ 合約實例管理
- ✅ 網絡切換功能
- ✅ 事件監聽器

### 3. 類型定義 (`src/types/`)

#### `web3.ts`

- ✅ 完整的 TypeScript 類型定義
- ✅ Web3 狀態類型
- ✅ 合約接口類型
- ✅ 資產和交易類型

### 4. Pinia Store (`src/stores/`)

#### `web3.ts`

- ✅ Web3 全局狀態管理
- ✅ 連接狀態追蹤
- ✅ 網絡檢查
- ✅ 自動重連邏輯

### 5. Composables (`src/composables/`)

#### `useContract.ts`

- ✅ 合約實例工具
- ✅ 以太幣格式化工具

#### `useAssetRegistry.ts`

- ✅ 資產鑄造功能
- ✅ 資產查詢功能
- ✅ NFT 授權功能

## 🚀 如何使用

### 1. 連接錢包

```typescript
import { useWeb3Store } from '@/stores/web3'

const web3Store = useWeb3Store()

// 連接錢包
await web3Store.connect()
```

### 2. 使用資產合約

```typescript
import { useAssetRegistry } from '@/composables/useAssetRegistry'

const { mintAsset, getAsset } = useAssetRegistry()

// 鑄造資產
const result = await mintAsset({
  to: '0x...',
  uri: 'ipfs://...',
  assetType: 'LAND',
  costWei: parseEther('1'),
})

// 查詢資產
const asset = await getAsset(0)
```

### 3. 檢查連接狀態

```typescript
const web3Store = useWeb3Store()

// 檢查是否已連接
if (web3Store.isConnected) {
  console.log('已連接:', web3Store.userAddress)
}
```

## 📋 待完成的功能

### Composables（優先級：高）

- [ ] `useVaultFactory.ts` - 碎片化功能
- [ ] `useFundPool.ts` - 募資功能
- [ ] `useRevenue.ts` - 收益管理
- [ ] `useKYC.ts` - KYC 驗證

### 後端 API（優先級：中）

需要確認後端 API 端點：

- [ ] 資產列表 API
- [ ] 用戶投資記錄 API
- [ ] 收益查詢 API
- [ ] KYC 狀態 API

### UI 組件（優先級：中）

- [ ] 錢包連接按鈕組件
- [ ] 網絡切換組件
- [ ] 交易狀態顯示組件

## 🔧 配置說明

### 環境變量

創建 `.env.local` 文件：

```bash
# 網絡配置
VITE_CHAIN_ID=421614
VITE_RPC_URL=https://sepolia-rollup.arbitrum.io/rpc

# 合約地址（如果使用環境變數）
# VITE_ASSET_REGISTRY=0x...
```

### 切換網絡

在 `src/config/contracts.ts` 中修改：

```typescript
export const getContractAddresses = () => {
  const isMainnet = true // 切換到主網
  return isMainnet ? CONTRACT_ADDRESSES.mainnet : CONTRACT_ADDRESSES.testnet
}
```

## 🐛 故障排除

### MetaMask 未安裝

```
錯誤: 請先安裝 MetaMask
解決: 訪問 https://metamask.io/ 安裝擴展
```

### 網絡不匹配

```
錯誤: 請切換到 Arbitrum Sepolia
解決: Store 會自動提示切換網絡
```

### 合約地址錯誤

```
錯誤: Contract address not found
解決: 檢查 src/config/contracts.ts 中的地址配置
```

## 📚 參考文檔

- 建議資料夾: `建議/RWA_Frontend_Package/`
- 架構文檔: `建議/RWA_Frontend_Package/docs/V2_ARCHITECTURE.md`
- API 文檔: `建議/RWA_Frontend_Package/docs/API.md`
- 整合方案: `建議與整合方案.md`

## 🎯 下一步

1. ✅ 完成基礎 Web3 整合
2. ⏳ 實現碎片化功能
3. ⏳ 實現募資功能
4. ⏳ 創建管理後台頁面
5. ⏳ 創建投資者平台頁面

---

**最後更新**: 2025-01-24
