# Nomad Planet - RWA Tokenization Platform

遊牧星球是一個革命性的 RWA（Real World Asset）代幣化投資平台，專注於太空艙與土地資產的代幣化投資。

## 專案結構

這是一個 monorepo，包含兩個主要專案：

- **`nomad-planet-backend/`** - 智能合約與後端服務
  - Solidity 智能合約（Hardhat）
  - 部署腳本
  - 合約文檔
  
- **`nomad-planet-frontend/`** - Vue.js 前端應用
  - Vue 3 + TypeScript
  - Element Plus UI
  - Web3 整合（ethers.js）

## 快速開始

### 後端（智能合約）

```bash
cd nomad-planet-backend/app_100_RWA
npm install
npx hardhat compile
npx hardhat test
```

### 前端

```bash
cd nomad-planet-frontend
npm install
npm run dev
```

## 技術棧

### Backend
- Solidity ^0.8.20
- Hardhat
- TypeScript
- OpenZeppelin Contracts

### Frontend
- Vue 3.3+
- TypeScript 5.0+
- Vite 4.0+
- Element Plus 2.3+
- Pinia 2.1+
- ethers.js 6.7+
- Tailwind CSS 3.3+

## 部署

### 智能合約部署

請參考 `nomad-planet-backend/app_100_RWA/docs/DEPLOYMENT.md`

### 前端部署

```bash
cd nomad-planet-frontend
npm run build
# 將 dist/ 目錄部署到靜態託管服務
```

## 文檔

- [Backend 文檔](nomad-planet-backend/app_100_RWA/docs/)
- [Frontend README](nomad-planet-frontend/README.md)

## License

MIT

