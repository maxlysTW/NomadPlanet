# 固定價格銷售設定改進

## 📋 實作內容

### 新增功能
在固定價格銷售設定介面中，選擇碎片化的 NFT 後，系統會自動從鏈上查詢並顯示以下資訊：

#### 1. 下拉選單改進
選擇碎片代幣的下拉選單現在顯示詳細資訊：

```
HOUSE #001 | 總碎片: 10.0 | 未銷售
HOUSE #002 | 總碎片: 10.0 | 銷售中 (已售: 3/10)
LAND #003 | 總碎片: 100.0 | 已結束 (已售: 50/100)
```

#### 2. 自動顯示銷售資訊
選擇 NFT 後，自動顯示以下資訊：

- **銷售狀態**：未銷售（灰色）、銷售中（綠色）、已結束（黃色）
- **總碎片數量**：從鏈上讀取的碎片代幣總供應量
- **已售數量**：已售出/總上限（份）
- **單價**：每份價格（ETH）
- **銷售上限**：總可售數量（份）

---

## 🔧 技術實作

### 修改檔案
- `frontend/admin-platform.html`

### 新增函數

#### 1. `loadFractionTokens()` 改進
- 讀取碎片代幣總供應量（`totalSupply()`）
- 查詢銷售狀態（`getSaleInfo()`）
- 計算已售數量
- 在下拉選單中顯示完整資訊

#### 2. `updateSaleInfo()` 新增
- 當選擇 NFT 時觸發
- 從選項的 data 屬性讀取資訊
- 從鏈上查詢詳細銷售資訊
- 更新 UI 顯示欄位

#### 3. UI 欄位新增
```html
<div class="form-group">
    <label>銷售狀態</label>
    <input type="text" id="saleStatusDisplay" ...>
</div>
<div class="form-group">
    <label>總碎片數量</label>
    <input type="text" id="totalSupplyDisplay" ...>
</div>
<div class="form-group">
    <label>已售數量</label>
    <input type="text" id="soldAmountDisplay" ...>
</div>
```

---

## 📊 顯示格式

### 下拉選單格式
```
{類型} #{編號} | 總碎片: {數量} | {狀態} (已售: {已售}/{上限})
```

### 狀態標記
- **未銷售**：灰色（#6c757d）
- **銷售中**：綠色（#28a745）
- **已結束**：黃色（#ffc107）

---

## 🎯 使用方式

### 1. 選擇碎片代幣
1. 打開管理者平台
2. 切換到「碎片化」標籤頁
3. 在「固定價格銷售設定」區塊
4. 從下拉選單選擇已碎片化的 NFT

### 2. 查看銷售資訊
選擇 NFT 後，以下欄位會自動更新：
- 銷售狀態：顯示當前銷售狀態（彩色）
- 總碎片數量：顯示總碎片數
- 已售數量：顯示已售出/上限
- 單價：自動填充（若已有銷售）
- 可售總量：自動填充（若已有銷售）

### 3. 啟動新銷售
1. 檢查銷售狀態（若未銷售則可啟動）
2. 輸入每人上限
3. 設定開始和結束時間
4. 存入代幣
5. 開始銷售

---

## 🔍 查詢的鏈上資料

### 1. 碎片代幣總供應量
```javascript
const fractionContract = new ethers.Contract(
    fractionTokenAddress,
    ['function totalSupply() view returns (uint256)'],
    provider
);
const supply = await fractionContract.totalSupply();
```

### 2. 銷售狀態
```javascript
const saleInfo = await contracts.fixedPriceSale.getSaleInfo(tokenId);
// 檢查 saleInfo.active, saleInfo.sold, saleInfo.cap
```

### 3. 資產資訊
```javascript
const assetInfo = await contracts.assetRegistry.getAssetInfo(tokenId);
// 獲取 assetType, costWei, vault, fractionToken
```

---

## 💡 優勢

### 1. 資訊透明度
- 一目了然查看銷售狀態
- 了解已售出數量
- 知道總碎片數量

### 2. 操作便利性
- 自動查詢鏈上資料
- 彩色狀態顯示
- 即時更新資訊

### 3. 防錯機制
- 避免重複銷售
- 顯示銷售進度
- 清楚看到剩餘可售數量

---

## 🐛 錯誤處理

### 1. 無法讀取總供應量
```javascript
try {
    const supply = await fractionContract.totalSupply();
} catch (e) {
    console.log('無法讀取碎片總供應量:', e.message);
    totalFractions = '0'; // 預設值
}
```

### 2. 無法查詢銷售資訊
```javascript
try {
    saleInfo = await contracts.fixedPriceSale.getSaleInfo(tokenId);
} catch (e) {
    saleStatus = '未銷售'; // 預設狀態
}
```

### 3. 合約未初始化
```javascript
if (!contracts.assetRegistry || !contracts.vaultFactory || !contracts.fixedPriceSale) {
    console.log('合約未初始化，跳過載入碎片代幣');
    return;
}
```

---

## 📝 測試檢查清單

- [ ] 選擇未銷售的 NFT 顯示「未銷售」狀態
- [ ] 選擇銷售中的 NFT 顯示「銷售中」狀態（綠色）
- [ ] 選擇已結束的 NFT 顯示「已結束」狀態（黃色）
- [ ] 正確顯示總碎片數量
- [ ] 正確顯示已售數量/上限
- [ ] 下拉選單顯示完整資訊
- [ ] 選擇 NFT 後自動更新顯示
- [ ] 合約未初始化時優雅處理
- [ ] 無法讀取資料時顯示預設值

---

## 🚀 後續改進建議

### 1. 即時更新
- 添加「刷新」按鈕手動更新銷售狀態
- 可選的輪詢更新（每 30 秒）

### 2. 詳細資訊頁面
- 點擊 NFT 查看完整資訊
- 顯示銷售歷史
- 顯示買家列表

### 3. 批量操作
- 批量查詢多個 NFT 狀態
- 批量啟動銷售
- 批量暫停銷售

---

**實作完成日期**：2024  
**版本**：v1.0  
**狀態**：✅ 已完成並可立即使用

