# 遊牧星球 RWA 代幣化平台

## 專案概述

遊牧星球是一個革命性的 RWA（Real World Asset）代幣化投資平台，專注於太空艙與土地資產的代幣化投資。透過區塊鏈技術，讓投資者能夠以低門檻參與太空經濟，共享穩定收益。

## 技術棧

- **前端框架**: Vue 3.3+ with Composition API
- **開發語言**: TypeScript 5.0+
- **構建工具**: Vite 4.0+
- **UI 框架**: Element Plus 2.3+
- **狀態管理**: Pinia 2.1+
- **路由**: Vue Router 4.2+
- **Web3 整合**: ethers.js 6.7+
- **樣式**: Tailwind CSS 3.3+
- **圖表**: ECharts 5.4+
- **國際化**: Vue I18n 9.0+

## 功能特色

### 🌍 多國語言支援

- 中文 (zh-CN) - 默認語言
- 英文 (en-US) - 回退語言
- 日語 (ja-JP)
- 韓語 (ko-KR)
- 西班牙語 (es-ES)

### 🚀 太空科技風格

- 深藍色太空主題
- 霓虹發光效果
- 玻璃擬態設計
- 流暢動畫過渡

### 💼 核心功能模組

- **資產市場**: 太空艙投資機會展示
- **投資組合**: 個人投資管理
- **收益中心**: 收益查詢與提取
- **治理中心**: 去中心化治理投票
- **二級市場**: 代幣交易功能
- **個人中心**: 用戶資料管理

## 快速開始

### 安裝依賴

```bash
npm install
```

### 開發模式

```bash
npm run dev
```

### 構建生產版本

```bash
npm run build
```

### 預覽構建結果

```bash
npm run preview
```

## 專案結構

```
src/
├── components/          # 可重用組件
│   ├── common/         # 通用組件
│   ├── forms/          # 表單組件
│   ├── charts/         # 圖表組件
│   ├── web3/           # Web3 相關組件
│   └── layout/         # 佈局組件
├── views/              # 頁面組件
│   ├── Home/           # 首頁
│   ├── Assets/         # 資產市場
│   ├── Portfolio/      # 投資組合
│   ├── Revenue/        # 收益中心
│   ├── Governance/     # 治理中心
│   ├── Trading/        # 二級市場
│   └── Profile/        # 個人中心
├── stores/             # Pinia 狀態管理
├── services/           # API 服務
├── utils/              # 工具函數
├── types/              # TypeScript 類型定義
├── router/             # 路由配置
├── composables/        # 組合式函數
├── plugins/            # 插件配置
└── locales/            # 多語言文件
```

## 開發指南

### 添加新語言

1. 在 `src/locales/` 目錄下創建新的語言文件
2. 在 `src/plugins/i18n.ts` 中導入新語言
3. 在 `LanguageSwitcher` 組件中添加新語言選項

### 添加新頁面

1. 在 `src/views/` 目錄下創建新頁面組件
2. 在 `src/router/index.ts` 中添加新路由
3. 在導航菜單中添加新頁面連結

### 樣式開發

- 使用 Tailwind CSS 工具類
- 遵循太空科技設計風格
- 保持響應式設計

## 部署

### 環境變量

創建 `.env.local` 文件：

```bash
# 應用配置
VITE_APP_TITLE=遊牧星球
VITE_APP_VERSION=1.0.0

# API 配置
VITE_API_BASE_URL=https://api.nomadplanet.com

# 區塊鏈配置
VITE_CHAIN_ID=1
VITE_RPC_URL=https://mainnet.infura.io/v3/YOUR_PROJECT_ID
VITE_CONTRACT_ADDRESS=0x...

# 國際化配置
VITE_DEFAULT_LOCALE=zh-CN
VITE_FALLBACK_LOCALE=en-US
```

### 構建部署

```bash
npm run build
```

構建完成後，將 `dist` 目錄部署到您的靜態網站託管服務。

## 貢獻指南

1. Fork 本專案
2. 創建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 開啟 Pull Request

## 授權

本專案採用 MIT 授權 - 查看 [LICENSE](LICENSE) 文件了解詳情。

## 聯繫我們

- 專案首頁: [https://nomadplanet.com](https://nomadplanet.com)
- 問題回報: [GitHub Issues](https://github.com/nomadplanet/issues)

---

**遊牧星球** - 探索太空投資的無限可能 🚀
