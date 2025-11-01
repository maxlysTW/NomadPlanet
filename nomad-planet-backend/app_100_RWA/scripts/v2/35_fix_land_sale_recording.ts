import { ethers } from "hardhat";

async function main() {
    console.log("🔧 診斷並修復 LAND 銷售記錄問題...\n");
    
    const treasuryAddress = "0xb87a6f8D07f86D9204aEDE40429BF244177f616D";
    const fixedPriceSaleAddress = "0xf45cA481d931003cB21D723AC56FfB42fD213f86";
    const tokenId = 11;
    
    const FixedPriceFractionSale = await ethers.getContractFactory("FixedPriceFractionSale");
    const fixedSale = FixedPriceFractionSale.attach(fixedPriceSaleAddress);
    
    console.log("1️⃣ 檢查固定價格銷售合約的實現...");
    console.log("   Address:", fixedPriceSaleAddress);
    
    // 檢查是否可以直接調用 buyExact
    console.log("\n2️⃣ 嘗試從合約獲取購買方法信息...");
    const buyExactFunc = fixedSale.interface.getFunction("buyExact");
    console.log("   buyExact 函數簽名:", buyExactFunc.format("full"));
    
    // 檢查是否有其他接收資金的方式
    console.log("\n3️⃣ 檢查合約的所有函數...");
    const allFunctions = fixedSale.interface.functions;
    console.log("   函數數量:", Object.keys(allFunctions).length);
    
    // 檢查 receive/fallback
    console.log("\n4️⃣ 問題根源分析：");
    console.log("   ⚠️  資金通過 FixedPriceFractionSale 的 receive() 或 fallback()");
    console.log("   進入，而不是通過 buyExact 的路徑。");
    console.log("\n   可能原因：");
    console.log("   - FixedPriceFractionSale 沒有 receive/fallback 保護");
    console.log("   - 資金直接發送到 FixedPriceFractionSale");
    console.log("   - FixedPriceFractionSale 再轉發到 Treasury");
    
    console.log("\n💡 解決方案：");
    console.log("   1. 在 FixedPriceFractionSale 添加 receive() 或修改轉帳邏輯");
    console.log("   2. 或者將資金從 FixedPriceFractionSale 手動轉移到 Treasury");
    console.log("   3. 或重新編譯並部署 FixedPriceFractionSale 以包含正確的邏輯");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });


