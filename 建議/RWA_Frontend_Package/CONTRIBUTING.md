# 🤝 貢獻指南

感謝您考慮為 RWA 碎片化平台做出貢獻！

---

## 📋 貢獻方式

### 報告問題

如果您發現 bug 或有功能建議：

1. 檢查 [Issues](../../issues) 確保問題未被報告
2. 創建新 Issue 並包含：
   - 清晰的標題和描述
   - 重現步驟（如果是 bug）
   - 預期行為和實際行為
   - 環境信息（Node 版本、OS 等）
   - 相關截圖或錯誤訊息

### 提交代碼

1. **Fork 專案**
   ```bash
   git clone https://github.com/your-username/app_100_RWA.git
   cd app_100_RWA
   ```

2. **創建分支**
   ```bash
   git checkout -b feature/your-feature-name
   # 或
   git checkout -b fix/your-bug-fix
   ```

3. **進行更改**
   - 遵循現有代碼風格
   - 添加測試（如果適用）
   - 更新文檔

4. **測試您的更改**
   ```bash
   npx hardhat compile
   npx hardhat test
   ```

5. **提交更改**
   ```bash
   git add .
   git commit -m "feat: add amazing feature"
   # 或
   git commit -m "fix: resolve issue #123"
   ```

6. **推送到 GitHub**
   ```bash
   git push origin feature/your-feature-name
   ```

7. **創建 Pull Request**
   - 前往原專案頁面
   - 點擊 "New Pull Request"
   - 選擇您的分支
   - 填寫 PR 描述

---

## 📝 代碼規範

### Solidity 代碼

- 使用 Solidity ^0.8.20
- 遵循 [Solidity Style Guide](https://docs.soliditylang.org/en/latest/style-guide.html)
- 添加 NatSpec 註釋
- 確保所有測試通過

```solidity
/**
 * @dev 函數描述
 * @param paramName 參數描述
 * @return returnValue 返回值描述
 */
function exampleFunction(uint256 paramName) public returns (uint256) {
    // 實現
}
```

### TypeScript/JavaScript 代碼

- 使用 TypeScript
- 遵循 ESLint 規則
- 使用有意義的變數名
- 添加註釋說明複雜邏輯

```typescript
// 好的例子
const fractionTokenAddress = await getFractionTokenAddress(fractionId);

// 不好的例子
const addr = await getAddr(id);
```

### 測試

- 為新功能添加測試
- 確保測試覆蓋率不降低
- 使用描述性的測試名稱

```typescript
describe("AssetNFT", function () {
  it("應該允許擁有者鑄造 NFT", async function () {
    // 測試邏輯
  });
});
```

---

## 🔍 提交訊息規範

使用語義化提交訊息：

- `feat:` - 新功能
- `fix:` - Bug 修復
- `docs:` - 文檔更新
- `style:` - 代碼格式（不影響功能）
- `refactor:` - 重構代碼
- `test:` - 添加或修改測試
- `chore:` - 其他更改

**示例**：
```
feat: 添加批量碎片化功能
fix: 修復贖回時的餘額檢查
docs: 更新部署指南
test: 添加邊界情況測試
```

---

## 🧪 測試要求

### 運行測試

```bash
# 運行所有測試
npx hardhat test

# 運行特定測試
npx hardhat test --grep "描述文字"

# 顯示 Gas 報告
REPORT_GAS=true npx hardhat test
```

### 測試覆蓋率

確保您的更改不會降低測試覆蓋率：

```bash
npx hardhat coverage
```

---

## 📚 文檔要求

### 更新文檔

如果您的更改影響：
- 合約 API → 更新 `docs/API.md`
- 使用方式 → 更新 `docs/QUICKSTART.md` 或 `docs/DEPLOYMENT.md`
- 故障排除 → 更新 `docs/TROUBLESHOOTING.md`

### 添加示例

為新功能添加使用示例：

```javascript
// 在相關文檔中添加
// 示例：使用新功能
const result = await contract.newFunction(params);
console.log("結果:", result);
```

---

## 🔒 安全注意事項

### 智能合約安全

如果您的更改涉及智能合約：

- 遵循 [智能合約安全最佳實踐](https://consensys.github.io/smart-contract-best-practices/)
- 避免重入攻擊
- 驗證所有輸入
- 使用 OpenZeppelin 標準庫
- 考慮 Gas 優化

### 私鑰安全

- **永遠不要**提交私鑰或助記詞
- 確保 `.env` 在 `.gitignore` 中
- 使用環境變數管理敏感資訊

---

## ✅ Pull Request 檢查清單

在提交 PR 前，確保：

- [ ] 代碼遵循項目規範
- [ ] 所有測試通過
- [ ] 添加了必要的測試
- [ ] 更新了相關文檔
- [ ] Commit 訊息符合規範
- [ ] 沒有合併衝突
- [ ] PR 描述清晰完整

---

## 📞 獲得幫助

如果您在貢獻過程中遇到問題：

- 💬 在 [Discussions](../../discussions) 提問
- 📧 發送郵件給維護者
- 📖 閱讀 [文檔](./docs/)

---

## 🎉 貢獻者

感謝所有貢獻者！

<!-- 在這裡添加貢獻者徽章 -->

---

## 📄 授權

通過貢獻本專案，您同意您的貢獻將在 MIT 授權下發布。

---

**感謝您的貢獻！** ❤️

